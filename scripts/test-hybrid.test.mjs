import assert from 'node:assert/strict'
import { test } from 'node:test'
import { mkdirSync, rmSync, mkdtempSync, readFileSync, writeFileSync, unlinkSync, rmdirSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { args, isolatedProbe, detect, location, rendererType, slowTicks, verifiedProject } from './test-environment.mjs'
import { allocate, classify, counts, failureGroup, forecast, repeatWalk, stopWalk } from './test-hybrid.mjs'
import { batches, prepare, checkWalkGroup } from './test-browser.mjs'
import { checkResume, combine, guard, handoff, portableSource, resolveCases, retryAllowed } from './test-handoff.mjs'
import { selectTests } from './test-strategy.mjs'
import { localPlan, runStorage, validateMode } from './test-lifecycle.mjs'
import { unitDependencies } from './test-impact.mjs'
import { measure, perfContext } from './test-performance.mjs'
import { digest, distHash, fingerprint, json, receipts, verifyCoverage } from './test-runtime.mjs'

const trace = json('docs/evidence/09.4/stabilization/trace.json')
const swift = trace.events.find(e => e.event === 'ready').renderer
const gpu = 'ANGLE (Intel, Intel(R) Iris(R) Xe Graphics Direct3D11)'
const machine = (renderer = swift, host = 'cloud', options = {}) =>
  detect({environment:host,...options},['chromium'],false,async () => ({renderer}))
const item = (file, ...titles) => ({project:'chromium',file:file+'.spec.ts',titles,tags:[],id:titles.join('-')})
const pilot = [item('loading','spawn waits'),item('fishing','P08 C01'),item('contact','mouse','PB-02 harvest')]
const saving = [item('inventory','07B SAVE-01 aborted'),item('inventory','SAVE-01 deposit'),item('fishing','FISH-05')]
const selected = [...pilot,...saving,item('movement','keyboard','PA-01'),item('camera','PA-02'),
  item('scene','667x375','renders WebGL2'),item('surroundings','vertical clearance'),
  item('depth','full garden'),{...item('future','stress'),tags:['@performance']}]

test('Cloud host markers are independent of desktop OS, CI and generic Codex invocation', () => {
  assert.equal(location({CODEX_ENVIRONMENT_ID:'x'},'linux').host,'cloud')
  assert.equal(location({CI:'true'},'win32').host,'cloud')
  assert.equal(location({CODEX_THREAD_ID:'x',CI:'false'},'win32').host,'local')
  assert.equal(location({},'linux').host,'unknown')
  assert.equal(location({},'linux','local').host,'local')
  assert.throws(() => location({},'linux','bogus'))
})

test('docs, dev and unit-only selections omit all browser probes', async () => {
  let n = 0
  const probe = async () => { n++; return {renderer:gpu} }
  for (const host of ['local','cloud','unknown']) {
    const result = await detect({environment:host},[],false,probe)
    assert.equal(result.profile,'static/unit')
    assert.deepEqual(result.browsers,{})
  }
  assert.equal(n,0)
  await detect({},[],true,probe)
  assert.equal(n,1)
  assert.ok(readFileSync('playwright.config.ts','utf8').includes(args.map(s => "'" + s + "'").join(', ')))
})

test('software wins over vendor words, manual hints and API names', async () => {
  for (const label of [swift,'Mesa llvmpipe (LLVM)','softpipe','ANGLE (Intel, SwiftShader)','Microsoft Basic Render Driver'])
    assert.equal(rendererType(label),'software')
  for (const label of ['ANGLE','Vulkan','WebKit WebGL',undefined]) assert.equal(rendererType(label),'unknown')
  assert.equal((await machine(gpu,'local')).hardware,true)
  assert.equal((await machine(gpu,'cloud')).hardware,false)
  assert.equal((await machine(swift,'local',{renderer:'hardware'})).hardware,false)
  assert.equal((await machine(gpu,'local',{renderer:'software'})).hardware,false)
  assert.equal((await machine(gpu,'local',{diagnostic:true})).hardware,false)
  const unknown = await detect({environment:'local'},['chromium'],false,async () => {throw Error('not installed')})
  assert.equal(unknown.renderer,'unknown')
  for (const tier of ['P1','P2','P3']) await assert.rejects(measure({tier},{machine:unknown}),/verified local/)
})

test('preserve risk floors for documents, assets, unknown code, phase and release', () => {
  const docs = ['docs/evidence/check.mp4','AGENTS.md']
  assert.equal(selectTests({files:docs,task:'sub-phase'}).tier,'T0')
  const image = selectTests({ files:['src/render/highlandPine.webp'] })
  assert.equal(image.functional,'T2 Fast')
  assert.equal(image.performance.tier,'P1')
  assert.ok(image.unit.includes('tests/unit/graphics.test.ts'))
  assert.ok(image.smoke.some(([,name]) => name === 'SAVE-01'))
  assert.equal(selectTests({files:docs,task:'release'}).tier,'T3')
  assert.equal(selectTests({files:['src/mystery.ts']}).tier,'T3')
  for (const file of ['scripts/test-browser.mjs','scripts/test-probe.mjs'])
    assert.equal(selectTests({files:[file]}).tier,'T2')
  assert.equal(selectTests({files:['src/render/water.ts'],task:'phase'}).performance.tier,'P2')
})

test('D107 groups retain the authoritative ID set and run critical paths independently', async () => {
  const rows = allocate(selected,await machine())
  assert.deepEqual(rows.map(t => t.id),selected.map(t => t.id))
  assert.equal(forecast(rows).probes.length,3)
  const groups = batches(rows)
  assert.equal(groups[0].stage,'pilot')
  assert.deepEqual(groups.find(g => g.stage === 'integrity').batch.map(t => t.id),saving.map(t => t.id))
  assert.ok(rows.filter(t => !t.run).every(t => t.requireHardware))
  assert.ok(rows.filter(t => t.group === 'timing').every(t => !t.run))
  const gated = allocate(selected,await machine(),{hardwareOnly:true})
  assert.ok(gated.every(t => !t.run && t.requireHardware))
  const local = allocate(selected,await machine(gpu,'local'))
  assert.ok(local.every(t => t.run && !t.requireHardware))
  assert.equal(batches(local).flatMap(t => t.batch).length,selected.length)
  const chrome = allocate([{...pilot[0],project:'chrome'}],await machine(gpu,'local'))
  assert.equal(chrome[0].result,'UNVERIFIED')
})

test('D107 exact control plus two distinct walk timeouts stops only unattempted walks', async () => {
  assert.ok(slowTicks(trace,swift))
  const rows = allocate(selected,await machine())
  const [a,b] = rows.filter(t => t.pilot && t.group === 'walk')
  const failure = failureGroup({error:'page.waitForFunction: Timeout 12000ms exceeded.\n at walk (tests/browser/support.ts:84)'})
  assert.equal(failure,'walk-timeout')
  Object.assign(a,{result:'FAIL',failure})
  assert.equal(repeatWalk([a,a]),false)
  assert.equal(stopWalk(rows,trace,swift),false)
  Object.assign(b,{result:'FAIL',failure})
  assert.equal(stopWalk(rows,{...trace,errors:['shader']},swift),false)
  assert.equal(stopWalk(rows,trace,gpu),false)
  assert.equal(stopWalk(rows,{...trace,events:trace.events.filter(e => e.event !== 'keydown')},swift),false)
  assert.equal(stopWalk(rows,{...trace,events:trace.events.map(e => ({...e,z:0}))},swift),false)
  assert.equal(stopWalk(rows,trace,swift),true)
  assert.equal(counts(rows).FAIL,2)
  assert.equal(counts(rows).BLOCKED_ENVIRONMENT,2)
  assert.ok(rows.filter(r => r.group === 'integrity' || r.group === 'shader').every(t => t.run))
  assert.equal(rows.find(t => t.file === 'camera.spec.ts').result,'DEFERRED_HARDWARE')
  assert.ok(!batches(rows).some(t => t.stage === 'followup'))
})

test('data failures and diagnostic output are never promoted or relabelled', () => {
  assert.equal(failureGroup({error:'wrong inventory in walk'}),'assertion-or-runner')
  assert.equal(failureGroup({error:'Timeout 15000ms at waitForWorld'}),'readiness-timeout')
  assert.equal(failureGroup({error:'Timeout not visible footer'}),'hud-timeout')
  assert.equal(classify('passed',true),'UNVERIFIED')
  assert.equal(classify('failed',true),'FAIL')
  assert.equal(classify('timedOut'),'FAIL')
  assert.equal(classify('skipped'),'UNVERIFIED')
  const report = { cases:pilot,finished:pilot.map(t => ({id:t.id,status:'failed'})) }
  verifyCoverage(pilot,report)
  assert.throws(() => verifyCoverage(pilot,{...report,finished:[...report.finished,report.finished[0]]}))
})

test('retry guard is persistent, per input and bounded even with a new reason', async () => {
  const dir = mkdtempSync(join(tmpdir(),'hybrid-'))
  const file = join(dir,'ledger.json')
  try {
    let calls = 0
    const fail = () => {calls++;throw Error('first failure')}
    for (const reason of ['', '', 'input', 'input', 'GPU', 'another'])
      await assert.rejects(guard(file,reason).check('walk','build','run',fail))
    assert.equal(calls,3)
    assert.ok(!guard(file).blocked('save','build'))
    assert.ok(!guard(file).blocked('walk','updated'))
    assert.ok(retryAllowed({time:0,attempts:['']},'',86400000))
  } finally { unlinkSync(file); rmdirSync(dir) }
})

test('unit dependency cache follows transitive imports, not siblings, and falls back on unknown reads', () => {
  const tree = { 'src/a.ts':"import './b'",'src/b.ts':'','src/c.ts':'',
    'tests/unit/a.test.ts':"import '../../src/a'",'tests/unit/b.test.ts':"void import(moduleName)" }
  const [a,b] = Object.keys(tree).slice(-2)
  const deps = unitDependencies([a,b],Object.keys(tree),p => tree[p])
  assert.deepEqual(deps.get(a),['src/a.ts','src/b.ts',a])
  assert.equal(deps.get(b),null)
})

test('browser cache forecast includes only runnable keys on the current environment', async () => {
  const suite = [item('inventory','SAVE-01'),item('movement','PA-01')]
  const options = { machine:await machine() }
  const old = prepare(suite,options,'swift')
  const cache = { reusable:(id,key) => old.keys.get(id) === key }
  assert.equal(prepare(suite,options,'swift',cache).preview.reusable,2)
  assert.equal(prepare(suite,options,'xe',cache).preview.reusable,0)
  assert.equal(prepare(suite,{...options,local:true,name:'SAVE-01'},'swift',cache).preview.reusable,0)
})

test('portable queue deduplicates exact IDs only and does not import Cloud PASS', async () => {
  const rows = allocate(selected,await machine())
  rows[0].result = 'PASS'
  rows[3].result = 'CACHED_PASS'
  rows[4].result = 'FAIL'
  const meta = {session:'one',source:'same',tier:'T2',measurement:{tier:'P2',base:'a'.repeat(40),route:'dock'}}
  const first = handoff(rows,meta)
  const second = handoff(rows,{...meta,session:'two'})
  const merged = combine([first,second],'same')
  assert.equal(merged.cases.length,rows.length-1)
  assert.ok(merged.cases.some(t => t.id === rows[0].id))
  assert.ok(merged.cases.find(t => t.id === rows[4].id).urgent)
  assert.equal(resolveCases(selected,merged).length,merged.cases.length)
  assert.throws(() => resolveCases(selected.slice(1),merged))
  assert.throws(() => combine([first],'different'))
  assert.throws(() => combine([{...first,cases:[]}],'same'))
  assert.throws(() => combine([first,handoff(rows,{...meta,measurement:{...meta.measurement,route:'garden'}})],'same'))
})

test('handoff source normalizes Windows text line endings but detects content changes', () => {
  const dir = mkdtempSync(join(tmpdir(),'hybrid-source-'))
  const path = join(dir,'game.ts')
  try {
    writeFileSync(path,'const a = 1\n')
    const hash = portableSource([path])
    writeFileSync(path,'const a = 1\r\n')
    assert.equal(portableSource([path]),hash)
    writeFileSync(path,'const a = 2\n')
    assert.notEqual(portableSource([path]),hash)
  } finally { unlinkSync(path); rmdirSync(dir) }
})

test('a third walk can complete the pair after a touch teardown failure, with only one control', async () => {
  const env = await machine()
  const run = mkdtempSync(join(tmpdir(),'walk-control-'))
  const cost = { run }
  const rows = allocate(selected,env)
  const [first,touch] = rows.filter(t => t.group === 'walk' && t.pilot)
  const extra = rows.find(t => t.group === 'walk' && !t.pilot && t.run)
  Object.assign(first,{ result:'FAIL',failure:'walk-timeout' })
  Object.assign(touch,{ result:'FAIL',failure:'other-timeout' })
  let calls = 0
  const control = () => { calls++; return trace }
  try {
    assert.equal(await checkWalkGroup(rows,env,cost,'pilot',control),false)
    Object.assign(extra,{ result:'FAIL',failure:'walk-timeout' })
    assert.equal(await checkWalkGroup(rows,env,cost,'followup',control),true)
    assert.equal(await checkWalkGroup(rows,env,cost,'followup',control),false)
    assert.equal(calls,1)
    assert.equal(cost.stopWalk,true)
    assert.equal(counts(rows).FAIL,3)
    assert.equal(counts(rows).BLOCKED_ENVIRONMENT,1)
    assert.ok(batches(rows).some(b => b.stage === 'integrity'))
  } finally {
    unlinkSync(join(run,'control.json'))
    rmdirSync(run)
  }
})

const desktop = ['chromium','chrome','edge']
const scene = project => ({ ...item('scene','1366x768','renders WebGL2 without overflow'), project, id:project+'-scene' })
const local = {environment:'local'}
const probe = (renderer = gpu, version = '1.0') => ({renderer,webgl2:true,version})
const hardwareOnly = {hardwareOnly:true}

for (const projects of [['chromium'],['chrome'],['edge'],['chrome','edge'],desktop]) {
  test('P0 hardware queue probes and runs exactly ' + projects.join('+'), async () => {
    const calls = []
    const env = await detect(local,[...projects,projects[0]],false,p => { calls.push(p); return probe() })
    assert.deepEqual(calls,projects)
    assert.equal(env.profile,'local-hardware')
    assert.equal(env.hardware,true)
    const rows = allocate(projects.map(scene),env,hardwareOnly)
    assert.ok(rows.every(t => t.verified && t.run && !t.requireHardware))
    assert.deepEqual(batches(rows).map(b => b.batch.map(t => t.project)),projects.map(p => [p]))
    assert.equal(forecast(rows).hardware,0)
  })
}

test('targeted project flags cannot narrow acceptance or silently fall back to Chromium', () => {
  const suite = ['tests/browser/scene.spec.ts']
  const plan = project => localPlan({mode:'targeted',suite,project},suite)
  assert.deepEqual(plan(['chrome,edge','chrome']).projects,['chrome','edge'])
  assert.deepEqual(plan().projects,['chromium'])
  for (const value of ['msedge','chrome,','constructor','__proto__']) assert.throws(() => plan([value]))
  for (const mode of ['final','dev','delta']) assert.throws(() => validateMode({mode,project:['chrome'],session:'x'}))
  assert.throws(() => localPlan({mode:'targeted',suite:['tests/unit/x.test.ts'],project:['chrome']},['tests/unit/x.test.ts']))
  assert.throws(() => validateMode({mode:'targeted',resume:true}))
})

test('mixed renderers retain guarded Chromium pilots and independent hardware groups', async () => {
  const env = await detect({...local,renderer:'hardware'},desktop,false,p =>
    probe({chromium:swift,chrome:gpu,edge:'Mesa llvmpipe (Intel)'}[p]))
  assert.equal(env.profile,'mixed')
  assert.equal(env.renderer,'mixed')
  const rows = allocate([...pilot,...desktop.map(scene)],env)
  assert.deepEqual(batches(rows).map(g => g.stage),['pilot','independent','functional'])
  assert.ok(rows.filter(t => t.pilot).every(t => t.requireHardware && t.project === 'chromium'))
  assert.equal(rows.at(-1).result,'DEFERRED_HARDWARE')
  const queue = allocate(desktop.map(scene),env,hardwareOnly)
  assert.deepEqual(queue.map(t => t.run),[false,true,false])
  assert.deepEqual(forecast(queue).projects.edge,{required:1,now:0,hardware:1})
  const inverse = await detect(local,desktop,false,p => probe(p === 'chrome' ? 'softpipe' : gpu))
  assert.deepEqual(allocate(desktop.map(scene),inverse,hardwareOnly).map(t => t.run),[true,false,true])
})

test('unknown, failed and masked probes cannot borrow a sibling GPU or a manual hint', async () => {
  for (const failure of [null, {renderer:null},probe('WebKit WebGL'),{...probe(),webgl2:false},new Error('missing')]) {
    const env = await detect({...local,renderer:'hardware'},['edge','chrome'],false,p => {
      if (p === 'chrome') return probe()
      if (failure instanceof Error) throw failure
      return failure
    })
    const [edge,chrome] = allocate(['edge','chrome'].map(scene),env,hardwareOnly)
    assert.ok(!edge.run && edge.requireHardware && edge.result === 'UNVERIFIED')
    assert.ok(chrome.run && !chrome.requireHardware)
  }
  for (const options of [{renderer:'software'},{renderer:'unknown'},{environment:'cloud'},
    {environment:'unknown'},{diagnostic:true}]) {
    const env = await detect({...local,...options},desktop,false,() => probe())
    assert.ok(allocate(desktop.map(scene),env,hardwareOnly).every(t => !t.run && t.requireHardware))
  }
})

test('P1–P3 are bound to verified Chromium even with hardware Chrome and Edge', async () => {
  for (const renderer of [swift,null,'missing']) {
    const calls = []
    const env = await detect(local,['chrome','edge'],true,p => {
      calls.push(p)
      if (p === 'chromium' && renderer === 'missing') throw Error('missing')
      return probe(p === 'chromium' ? renderer : gpu)
    })
    assert.deepEqual(calls,['chrome','edge','chromium'])
    assert.ok(verifiedProject(env,'edge') && !verifiedProject(env,'chromium'))
    for (const tier of ['P1','P2','P3']) {
      assert.equal(perfContext({tier},{machine:env}),null)
      await assert.rejects(measure({tier},{machine:env}),/verified local Chromium/)
    }
  }
  const env = await detect(local,['edge','chromium'],true,p => probe(p === 'edge' ? swift : gpu))
  const context = perfContext({tier:'P1',route:'dock',seconds:30},{machine:env},{base:'base'},'build','dist')
  assert.equal(context.env.FARM_EXPECTED_GPU,gpu)
})

test('hardware cache isolates project, version, renderer, workers and scope', async () => {
  const options = { ...hardwareOnly, functionalWorkers:2,
    machine:await detect(local,desktop,false,() => probe()) }
  const cases = desktop.map(scene)
  const old = prepare(cases,options,'build')
  const cache = { reusable:(id,key) => old.keys.get(id) === key }
  const reuse = changes => prepare(cases,{...options,...changes},'build',cache).preview.reusable
  assert.equal(reuse({}),3)
  assert.equal(reuse({functionalWorkers:1}),0)
  assert.equal(reuse({local:true}),0)
  assert.equal(new Set(old.keys.values()).size,3)
  for (const changed of [probe(gpu,'2.0'),probe('NVIDIA RTX'),probe(swift),probe(null)]) {
    const machine = await detect(local,desktop,false,p => p === 'edge' ? changed : probe())
    assert.equal(reuse({machine}),2)
  }
  const chrome = await detect(local,['chrome'],false,() => probe())
  assert.equal(prepare([scene('chrome')],{...options,machine:chrome},'build',cache).preview.reusable,1)
  assert.equal(prepare(cases,{...options,machine:await machine()},'build',{reusable:() => true}).preview.reusable,0)
})

test('partial queue preserves unverified and failed priorities without transferring PASS', async () => {
  const cases = desktop.map(scene)
  const meta = {session:'first',tier:'T2',source:'same'}
  const input = handoff(cases.map(t => ({...t,result:t.project === 'edge' ? 'FAIL' : 'UNVERIFIED'})),meta)
  const selected = resolveCases(cases,combine([input,input],'same'))
  const env = await detect(local,desktop,false,p => probe({chromium:swift,chrome:gpu,edge:null}[p]))
  const rows = allocate(selected,env,hardwareOnly)
  const chrome = rows.find(t => t.project === 'chrome')
  assert.ok(chrome.run)
  chrome.result = 'PASS'
  const remaining = handoff(rows,{...meta,session:'second'})
  assert.equal(remaining.cases.length,2)
  assert.deepEqual(remaining.cases.map(t => t.project),['edge','chromium'])
  assert.ok(remaining.cases[0].urgent)
  assert.equal(remaining.cases[0].result,'UNVERIFIED')
  assert.equal(input.cases[0].result,'FAIL')
  assert.equal(combine([remaining],'same').cases.length,2)
})

test('resume requires the same queue, observed project inputs, dist and intact checkpoint', () => {
  const state = {key:'project-set',queue:true,active:true,state:{dist:'build'}}
  const checkpoint = {...state,checksum:digest([],state)}
  const resume = {resume:true,key:state.key,queue:true,dist:'build'}
  checkResume(checkpoint,resume)
  for (const changes of [{queue:false},{resume:false},{fresh:true},{key:'changed GPU'},{dist:'changed'}])
    assert.throws(() => checkResume(checkpoint,{...resume,...changes}))
  assert.throws(() => checkResume({...checkpoint,active:false},resume),/Damaged/)
  assert.throws(() => checkResume(null,resume))
})

test('Vite SSR cannot drift the parent fingerprint on success, failure or interruption', async () => {
  const dir = mkdtempSync(join(tmpdir(),'probe-'))
  const module = join(dir,'vite.mjs')
  const original = process.env.NODE_ENV
  const setMode = value => {
    if (value === undefined) delete process.env.NODE_ENV
    else process.env.NODE_ENV = value
  }
  try {
    writeFileSync(module,`
      import { createServer } from '${import.meta.resolve('vite')}'
      const initial = process.env.NODE_ENV
      const server = await createServer({ configFile:false, server:{middlewareMode:true,hmr:false,ws:false},
        optimizeDeps:{noDiscovery:true} })
      await server.close()
      process.send({ changed:process.env.NODE_ENV !== initial }, () => {
        if (process.argv[2] === 'fail') process.exitCode = 1
        if (process.argv[2] === 'interrupt') process.kill(process.pid,'SIGKILL')
      })
    `)
    const keys = new Set()
    for (const value of [undefined,'development','production']) {
      setMode(value)
      const hash = fingerprint().tests
      keys.add(hash)
      const dist = distHash()
      assert.equal((await isolatedProbe(['ok'],{module})).changed,value === undefined)
      for (const cause of ['fail','interrupt'])
        await assert.rejects(isolatedProbe([cause],{module}),/failed or interrupted/)
      assert.equal(fingerprint().tests,hash)
      assert.equal(distHash(),dist)
    }
    assert.equal(keys.size,3)
  } finally {
    setMode(original)
    rmSync(dir,{recursive:true})
  }
})

test('diagnostics cannot reuse or evict acceptance receipts or replace checkpoints', () => {
  const {receiptFile,resumable} = runStorage({diagnostic:true})
  assert.equal(receiptFile,null)
  assert.equal(resumable,false)
  const cache = receipts(receiptFile,false,'.')
  cache.passed(['case'],'key')
  cache.commit()
  assert.deepEqual(receipts(receiptFile,false,'.').pending(['case'],'key'),['case'])
  assert.equal(runStorage({}).resumable,true)
})

test('real source, dependency, build, suite and dist changes still revoke PASS', () => {
  const cwd = process.cwd()
  const dir = mkdtempSync(join(tmpdir(),'receipt-'))
  try {
    process.chdir(dir)
    for (const path of ['node_modules','src','tests','public','scripts','dist']) mkdirSync(path)
    const files = ['src/a.ts','node_modules/.package-lock.json','package-lock.json','vite.config.ts',
      'playwright.config.ts','scripts/test-probe.mjs','tests/a.test.ts','dist/index.html']
    for (const path of [...files,'index.html','package.json','tsconfig.json','eslint.config.js']) writeFileSync(path,'a')
    const key = () => digest([],[fingerprint().tests,distHash()])
    const cache = receipts('pass.json',false,dir)
    cache.passed(['case'],key())
    cache.commit()
    for (const path of files) {
      assert.equal(cache.reusable('case',key()),true)
      writeFileSync(path,'b')
      assert.equal(cache.reusable('case',key()),false,path)
      writeFileSync(path,'a')
    }
  } finally {
    process.chdir(cwd)
    rmSync(dir,{recursive:true})
  }
})
