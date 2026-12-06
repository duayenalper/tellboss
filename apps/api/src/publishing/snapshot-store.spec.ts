import { mkdtemp, readFile, rm } from 'node:fs/promises'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { afterEach, describe, expect, it } from 'vitest'
import { LocalSnapshotStore, SNAPSHOT_MANIFEST_SCHEMA } from './snapshot-store'

describe('LocalSnapshotStore', () => {
  let root = ''

  afterEach(async () => {
    if (root) await rm(root, { recursive: true, force: true })
  })

  it('writes immutable revision + manifest and supports rollback', async () => {
    root = await mkdtemp(join(tmpdir(), 'tb-snap-'))
    const store = new LocalSnapshotStore(root)

    const v1 = await store.writeImmutable({
      slug: 'sahil',
      revision: 1,
      menuJson: '{"schema":"tellboss-menu/v1","venueName":"Sahil","v":1}',
    })
    expect(v1.manifest.schema).toBe(SNAPSHOT_MANIFEST_SCHEMA)
    expect(v1.manifest.currentRevision).toBe(1)
    expect(v1.snapshotPath).toBe('/snapshots/sahil/r1/menu.json')

    const raw1 = await readFile(join(root, 'sahil', 'r1', 'menu.json'), 'utf8')
    expect(raw1).toContain('"v":1')

    await store.writeImmutable({
      slug: 'sahil',
      revision: 2,
      menuJson: '{"schema":"tellboss-menu/v1","venueName":"Sahil","v":2}',
    })
    const mid = await store.readManifest('sahil')
    expect(mid?.currentRevision).toBe(2)
    expect(mid?.history).toHaveLength(2)

    const rolled = await store.rollbackToRevision('sahil', 1)
    expect(rolled.manifest.currentRevision).toBe(1)
    expect(rolled.manifest.menuPath).toBe('/snapshots/sahil/r1/menu.json')
    // immutable file still present
    const still = await readFile(join(root, 'sahil', 'r2', 'menu.json'), 'utf8')
    expect(still).toContain('"v":2')
  })

  it('rewriteCurrent overwrites menu and updates checksum without new revision', async () => {
    root = await mkdtemp(join(tmpdir(), 'tb-snap-rw-'))
    const store = new LocalSnapshotStore(root)
    await store.writeImmutable({
      slug: 'cafe',
      revision: 3,
      menuJson: '{"schema":"tellboss-menu/v1","available":true}',
    })
    const patched = await store.rewriteCurrent(
      'cafe',
      '{"schema":"tellboss-menu/v1","available":false}',
    )
    expect(patched.revision).toBe(3)
    expect(patched.manifest.currentRevision).toBe(3)
    const raw = await readFile(join(root, 'cafe', 'r3', 'menu.json'), 'utf8')
    expect(raw).toContain('"available":false')
    expect(patched.contentChecksum).not.toBe('')
  })
})
