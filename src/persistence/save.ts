import { storage } from '../config'

export interface Snapshot<T> {
  /** World-only reference to local photos. The blobs never enter the save. */
  albumId?: string
  schemaVersion: number
  revision: number
  savedAt: number
  data: T
}

// Implementations commit atomically only when the stored revision matches.
// null means first write. Read failures must never be treated as a new world.
export interface SaveRepository<T> {
  readonly readOnly?: boolean
  readonly damaged?: string | undefined
  checkpoint?(): Promise<Snapshot<T> | null>
  replace?(data: T, expectedRevision: number | null, albumId?: string): Promise<Snapshot<T>>
  load(): Promise<Snapshot<T> | null>
  commit(data: T, expectedRevision: number | null): Promise<Snapshot<T>>
  backup(): Promise<Snapshot<T> | null>
}

type Validator<T> = (data: unknown) => data is T
type Migration = (data: unknown) => unknown

export function decode<T>(
  raw: unknown,
  valid: Validator<T>,
  migrations: ReadonlyMap<number, Migration> = new Map(),
  current: number = storage.schemaVersion,
): Snapshot<T> {
  if (!raw || typeof raw !== 'object') throw new Error('Invalid snapshot')
  const { schemaVersion, revision, savedAt, data } = raw as Record<string, unknown>
  if (typeof revision !== 'number' || !Number.isSafeInteger(revision) || revision < 1 ||
      typeof savedAt !== 'number' || !Number.isSafeInteger(savedAt) || savedAt < 0 ||
      typeof schemaVersion !== 'number' || !Number.isSafeInteger(schemaVersion) ||
      schemaVersion < 1 || schemaVersion > current) throw new Error('Invalid metadata')

  let value = data
  for (let version = schemaVersion; version < current; version++) {
    const migrate = migrations.get(version)
    if (!migrate) throw new Error('Missing migration')
    value = migrate(value)
  }
  if (!valid(value)) throw new Error('Invalid data')
  return { schemaVersion: current, revision, savedAt, data: value }
}
