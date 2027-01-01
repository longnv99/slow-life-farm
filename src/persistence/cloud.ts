import { albumFor, exportWorld, importWorld, type CloudLink, type WorldRepository } from './world'
import type { Farm } from '../farm/farm'
import type { Snapshot } from './save'
import type { PlayRequest } from '../ui/play'

type Save = Snapshot<Farm>
type Remote = {save:Save; version:number}
type Action = 'create'|'join'|'invite'|'sync'|'unlink'
type Reply = {version:number; save?:string; token:string; code:string}
type Notice = 'synced'|'pending'|'offline'|'retry'|'invalid'|'revoked'|'unavailable'|'limited'|'changed'

class CloudError extends Error {
  constructor(readonly notice:Notice) { super(notice) }
}

async function send(action:Action, fields:Record<string,unknown>):Promise<Reply> {
  const body = JSON.stringify({action,...fields})
  const abort = new AbortController()
  const timer = setTimeout(()=>abort.abort(),10000)
  try {
    const response = await fetch('/api/cloud',{
      method:'POST', mode:'same-origin', redirect:'error', credentials:'same-origin', cache:'no-store',
      headers:{'Content-Type':'application/json'}, body, signal:abort.signal,
      keepalive:document.hidden && new Blob([body]).size < 60000,
    })
    if (!response.ok) {
      if (action==='unlink' && response.status===401 &&
          response.headers.get('content-type')?.startsWith('application/json') &&
          JSON.stringify(await response.json())==='{}') return {} as Reply
      throw new CloudError(response.status===401 ? 'revoked' :
        response.status===404 && action==='join' ? 'invalid' :
        response.status===409 ? 'changed' : response.status===429 ? 'limited' :
        response.status===413 || response.status===400 ? 'retry' : 'unavailable')
    }
    const reply:Reply = await response.json()
    if ((action==='create' || action==='join') && !/^[a-f0-9]{74}$/.test(reply.token) ||
        (action==='create' || action==='invite') && !/^[A-F0-9]{24}$/.test(reply.code) ||
        (action==='create' || action==='join' || action==='sync') &&
          (!Number.isSafeInteger(reply.version) || reply.version<1)) throw new CloudError('retry')
    return reply
  } finally {
    clearTimeout(timer)
  }
}

function remote(reply:Reply):Remote {
  try {
    if (typeof reply.save==='string') return {version:reply.version,save:importWorld(reply.save)}
  } catch { /* Never apply or acknowledge a malformed/future save. */ }
  throw new CloudError('retry')
}

function acknowledged(token:string, version:number, save:Save):CloudLink {
  return {token,version,revision:save.revision,albumId:albumFor(save)}
}

// Only committed snapshots leave IndexedDB. No timer, network failure or
// delayed server response participates in the local autosave transaction.
export class CloudSync {
  private store:WorldRepository|undefined
  private link:CloudLink|null = null
  private lastAttempt = 0
  private wakeRequested = false
  private connecting:Promise<void>|undefined
  private readyForPlay:Promise<void>|undefined
  private finishCheck:(()=>void)|undefined
  busy = false
  applying = false
  ready = false
  canPull = true
  notice:Notice = 'synced'
  code = ''
  conflict:Remote|undefined
  deferred = false
  hasBackup = false
  constructor(private play:PlayRequest) {}

  get linked() { return !!this.link }
  get pending() { return this.link && this.link.revision !== this.play.session.savedRevision }
  get available() {
    const {session,wake} = this.play
    return this.ready && !wake.suspended && session.status==='ready' && session.canReplace && !session.creative
  }

  // Re-read credentials after the browser restores a page from its back cache.
  connect(store:WorldRepository) {
    this.connecting = this.readLink(store)
  }

  private async readLink(store:WorldRepository) {
    if (store.readOnly || this.play.session.status!=='ready') return
    this.store = store
    try {
      const link = await store.link()
      if (this.store!==store) return
      this.link = link
      this.conflict = undefined
      this.code = ''
      this.ready = true
      this.hasBackup = await store.hasCloudBackup().catch(()=>false)
      this.play.refresh()
      if (link) void this.sync()
    } catch {
      this.notice = 'retry'
      this.play.refresh()
    }
  }

  watch() {
    if (!this.linked) return
    const wake = () => {
      if (document.hidden) return
      if (this.busy) this.wakeRequested = true
      else void this.sync()
    }
    const visibility = () => {
      if (document.hidden) {
        this.code = ''
        if (this.link) void this.play.session.flush().then(()=>this.sync(true))
      } else wake()
    }
    window.addEventListener('online',wake)
    document.addEventListener('visibilitychange',visibility)
    // Coalesce frequent local commits. A continuous stream of autosaves
    // cannot indefinitely postpone a push. No idle background polling.
    const timer = setInterval(()=>{
      if (document.hidden || !navigator.onLine || this.notice==='revoked') return
      if ((this.pending || ['offline','unavailable','changed'].includes(this.notice)) &&
          Date.now()-this.lastAttempt >= (this.notice==='limited' ? 120000 : 30000)) void this.sync()
    },5000)
    return () => {
      clearInterval(timer)
      window.removeEventListener('online',wake)
      document.removeEventListener('visibilitychange',visibility)
    }
  }

  async beforePlay() {
    // Allow an in-flight pull to finish on a fast connection. Slow or
    // unreachable servers must not prevent local play.
    await this.connecting
    if (navigator.onLine && this.readyForPlay) await Promise.race([
      this.readyForPlay, new Promise<void>(resolve=>setTimeout(resolve,1200)),
    ])
  }

  private async run(task:(store:WorldRepository)=>Promise<void>) {
    if (this.busy || !this.available || !this.store) return
    this.busy = true
    this.readyForPlay = new Promise(resolve=>{this.finishCheck=resolve})
    this.lastAttempt = Date.now()
    this.play.refresh()
    try {
      await this.play.session.flush()
      if (this.available) await task(this.store)
    } catch (error) {
      this.notice = error instanceof CloudError ? error.notice :
        this.link && (error instanceof TypeError || !navigator.onLine) ? 'offline':'unavailable'
    } finally {
      this.busy = false
      this.finishCheck?.()
      this.readyForPlay = this.finishCheck = undefined
      this.play.refresh()
      if (this.wakeRequested) {
        this.wakeRequested = false
        if (!document.hidden) void this.sync()
      }
    }
  }

  private async update(store:WorldRepository, next:CloudLink|null, backup?:Save) {
    if (this.store!==store || this.play.wake.suspended) throw new CloudError('changed')
    await store.changeLink(this.link,next,backup)
    this.link = next
    if (backup) this.hasBackup = true
    this.conflict = undefined
    this.deferred = false
    this.notice = 'synced'
  }

  private async local(store:WorldRepository) {
    const current = await store.load()
    if ((current?.revision ?? null)!==this.play.session.savedRevision || !this.available)
      throw new CloudError('changed')
    return current
  }

  invite() {
    return this.run(async store=>{
      this.code = ''
      const local = await this.local(store)
      if (!local || this.conflict) throw new CloudError('retry')
      if (!this.link) {
        const reply = await send('create',{save:exportWorld(local)})
        await this.update(store,acknowledged(reply.token,reply.version,local))
        this.code = reply.code
      } else {
        await this.exchange(store,local)
        if (this.conflict || this.deferred) return
        this.code = (await send('invite',{token:this.link.token})).code
      }
    })
  }

  join(code:string) {
    return this.run(async store=>{
      if (this.link || this.play.entered) return
      if (!/^[A-F0-9]{24}$/.test(code)) throw new CloudError('invalid')
      const reply = await send('join',{code})
      const incoming = remote(reply)
      // If the app is closed at this point the next launch checks both
      // copies again. A pending join never authorizes an automatic push.
      await this.update(store,{token:reply.token,version:0,revision:0,albumId:''})
      await this.reconcile(store,await this.local(store),incoming,false)
    })
  }

  unlink() {
    return this.run(async store=>{
      if (!this.link) return
      await send('unlink',{token:this.link.token})
      await this.update(store,null)
      this.code = ''
    })
  }

  sync(onlyDirty=false) {
    if (!this.link || this.conflict || (onlyDirty && !this.pending)) return
    return this.run(async store=>this.exchange(store,await this.local(store)))
  }

  private async exchange(store:WorldRepository, local:Save|null) {
    if (!this.link || this.store!==store) return
    const link = this.link
    const dirty = !!local && local.revision!==link.revision
    // A new game, imported JSON, or restored checkpoint must never silently
    // replace the linked farm, even if no other device has played since.
    const replaced = !local || !link.version || albumFor(local)!==link.albumId ||
      (dirty && ((await store.checkpoint())?.revision ?? 0) >= link.revision)
    const push = !replaced && dirty
    const version = replaced ? 0 : link.version
    const reply = await send('sync',{token:link.token,version,...(push ? {save:exportWorld(local)} : {})})
    if (reply.version<link.version) throw new CloudError('retry')
    if (reply.save!==undefined) {
      await this.reconcile(store,await this.local(store),remote(reply),!replaced)
      return
    }
    if (!local || replaced || reply.version!==version+Number(push)) throw new CloudError('retry')
    if (push) await this.update(store,acknowledged(link.token,reply.version,local))
    this.notice = 'synced'
  }

  private async reconcile(store:WorldRepository, local:Save|null, incoming:Remote, canAdvance:boolean) {
    const link = this.link!
    // A previous upload can have succeeded even if its response was lost.
    if (local && albumFor(local)===albumFor(incoming.save) &&
        JSON.stringify(local.data)===JSON.stringify(incoming.save.data)) {
      await this.update(store,acknowledged(link.token,incoming.version,local))
    } else if (local && (!canAdvance || local.revision!==link.revision)) {
      this.conflict = incoming
      this.deferred = false
      this.notice = 'synced'
    } else await this.receive(store,local,incoming,false)
  }

  private async receive(store:WorldRepository, local:Save|null, incoming:Remote, keepLocal:boolean) {
    const {session} = this.play
    if (!this.canPull || this.play.entered || this.play.starting || !session.writable ||
        !this.available || this.store!==store || document.hidden) {
      this.deferred = true
      return
    }
    this.applying = true
    try {
      const expected = this.link!
      const saved = await store.receive(incoming.save,local?.revision ?? null,{expected,version:incoming.version,keepLocal})
      this.link = acknowledged(expected.token,incoming.version,saved)
      if (keepLocal) this.hasBackup = true
      this.conflict = undefined
      this.deferred = false
      this.notice = 'synced'
      await session.load(async()=>store)
    } finally { this.applying = false }
  }

  resolve(useLocal:boolean) {
    return this.run(async store=>{
      const chosen = this.conflict
      const link = this.link
      const local = await this.local(store)
      if (!chosen || !local || !link || this.play.entered || this.play.starting || !this.canPull) return
      if (useLocal) {
        await store.changeLink(link,link,chosen.save,true)
      }
      // Revalidate the exact cloud version the player saw, even for pulls.
      const reply = await send('sync',{token:link.token,version:chosen.version,
        ...(useLocal ? {save:exportWorld(local)} : {})})
      if (reply.save!==undefined) {
        this.conflict = remote(reply)
        throw new CloudError('changed')
      }
      if (reply.version!==chosen.version+Number(useLocal)) throw new CloudError('retry')
      if (useLocal) await this.update(store,acknowledged(link.token,reply.version,local),chosen.save)
      else await this.receive(store,local,chosen,true)
    })
  }

  backup() { return this.store?.cloudBackup() }
}
