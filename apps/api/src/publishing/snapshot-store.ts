import { createHash } from 'node:crypto'
import { mkdir, readFile, writeFile } from 'node:fs/promises'
import { dirname, join, relative } from 'node:path'

export const SNAPSHOT_MANIFEST_SCHEMA = 'tellboss-snapshot-manifest/v1' as const

export type SnapshotManifest = {
  schema: typeof SNAPSHOT_MANIFEST_SCHEMA
  slug: string
  currentRevision: number
  /** Absolute or root-relative URL/path to menu JSON for current revision. */
  menuPath: string
  contentChecksum: string
  publishedAt: string
  history: Array<{
    revision: number
    menuPath: string
    contentChecksum: string
    publishedAt: string
  }>
}

export type WriteSnapshotInput = {
  slug: string
  revision: number
  menuJson: string
  publishedAt?: Date
}

export type WriteSnapshotResult = {
  revision: number
  manifestPath: string
  snapshotPath: string
  contentChecksum: string
  manifest: SnapshotManifest
}

/** CDN/R2 contract — local fs implements the same shape for MVP. */
export interface SnapshotStore {
  writeImmutable(input: WriteSnapshotInput): Promise<WriteSnapshotResult>
  /** Point manifest at an existing immutable revision (rollback). */
  rollbackToRevision(slug: string, revision: number): Promise<WriteSnapshotResult>
  /**
   * Overwrite current revision menu.json (sold_out live patch).
   * Revision number stays; checksum + publishedAt update.
   */
  rewriteCurrent(slug: string, menuJson: string): Promise<WriteSnapshotResult>
  readManifest(slug: string): Promise<SnapshotManifest | null>
}

export function checksumUtf8(content: string): string {
  return createHash('sha256').update(content, 'utf8').digest('hex')
}

/**
 * Writes under `{root}/{slug}/r{rev}/menu.json` and updates `{root}/{slug}/manifest.json`.
 * Guest PWA can serve `{root}` as static `/snapshots`.
 */
export class LocalSnapshotStore implements SnapshotStore {
  constructor(private readonly rootDir: string) {}

  private slugDir(slug: string) {
    return join(this.rootDir, slug)
  }

  private manifestFile(slug: string) {
    return join(this.slugDir(slug), 'manifest.json')
  }

  private revisionMenuFile(slug: string, revision: number) {
    return join(this.slugDir(slug), `r${revision}`, 'menu.json')
  }

  private toPublicPath(absPath: string): string {
    const rel = relative(this.rootDir, absPath).split('\\').join('/')
    return `/snapshots/${rel}`
  }

  async readManifest(slug: string): Promise<SnapshotManifest | null> {
    try {
      const raw = await readFile(this.manifestFile(slug), 'utf8')
      return JSON.parse(raw) as SnapshotManifest
    } catch {
      return null
    }
  }

  async writeImmutable(input: WriteSnapshotInput): Promise<WriteSnapshotResult> {
    const publishedAt = (input.publishedAt ?? new Date()).toISOString()
    const contentChecksum = checksumUtf8(input.menuJson)
    const snapshotPathAbs = this.revisionMenuFile(input.slug, input.revision)
    await mkdir(dirname(snapshotPathAbs), { recursive: true })
    await writeFile(snapshotPathAbs, input.menuJson, 'utf8')

    const prev = await this.readManifest(input.slug)
    const history = prev?.history ? [...prev.history] : []
    const entry = {
      revision: input.revision,
      menuPath: this.toPublicPath(snapshotPathAbs),
      contentChecksum,
      publishedAt,
    }
    history.push(entry)

    const manifest: SnapshotManifest = {
      schema: SNAPSHOT_MANIFEST_SCHEMA,
      slug: input.slug,
      currentRevision: input.revision,
      menuPath: entry.menuPath,
      contentChecksum,
      publishedAt,
      history,
    }

    const manifestPathAbs = this.manifestFile(input.slug)
    await writeFile(manifestPathAbs, `${JSON.stringify(manifest, null, 2)}\n`, 'utf8')

    return {
      revision: input.revision,
      manifestPath: this.toPublicPath(manifestPathAbs),
      snapshotPath: entry.menuPath,
      contentChecksum,
      manifest,
    }
  }

  async rollbackToRevision(slug: string, revision: number): Promise<WriteSnapshotResult> {
    const prev = await this.readManifest(slug)
    if (!prev) throw new Error('manifest_not_found')
    const hit = prev.history.find((h) => h.revision === revision)
    if (!hit) throw new Error('revision_not_found')

    const publishedAt = new Date().toISOString()
    const manifest: SnapshotManifest = {
      ...prev,
      currentRevision: revision,
      menuPath: hit.menuPath,
      contentChecksum: hit.contentChecksum,
      publishedAt,
    }
    const manifestPathAbs = this.manifestFile(slug)
    await writeFile(manifestPathAbs, `${JSON.stringify(manifest, null, 2)}\n`, 'utf8')

    return {
      revision,
      manifestPath: this.toPublicPath(manifestPathAbs),
      snapshotPath: hit.menuPath,
      contentChecksum: hit.contentChecksum,
      manifest,
    }
  }

  async rewriteCurrent(slug: string, menuJson: string): Promise<WriteSnapshotResult> {
    const prev = await this.readManifest(slug)
    if (!prev) throw new Error('manifest_not_found')
    const revision = prev.currentRevision
    const publishedAt = new Date().toISOString()
    const contentChecksum = checksumUtf8(menuJson)
    const snapshotPathAbs = this.revisionMenuFile(slug, revision)
    await mkdir(dirname(snapshotPathAbs), { recursive: true })
    await writeFile(snapshotPathAbs, menuJson, 'utf8')

    const menuPath = this.toPublicPath(snapshotPathAbs)
    const history = prev.history.map((h) =>
      h.revision === revision
        ? { ...h, menuPath, contentChecksum, publishedAt }
        : h,
    )
    if (!history.some((h) => h.revision === revision)) {
      history.push({ revision, menuPath, contentChecksum, publishedAt })
    }

    const manifest: SnapshotManifest = {
      schema: SNAPSHOT_MANIFEST_SCHEMA,
      slug,
      currentRevision: revision,
      menuPath,
      contentChecksum,
      publishedAt,
      history,
    }
    const manifestPathAbs = this.manifestFile(slug)
    await writeFile(manifestPathAbs, `${JSON.stringify(manifest, null, 2)}\n`, 'utf8')

    return {
      revision,
      manifestPath: this.toPublicPath(manifestPathAbs),
      snapshotPath: menuPath,
      contentChecksum,
      manifest,
    }
  }
}

/** Future Cloudflare R2 adapter — same interface, object keys instead of paths. */
export type R2SnapshotStoreConfig = {
  bucket: string
  publicBaseUrl: string
  /** Injected S3-compatible client in P04+ when credentials exist. */
  putObject?: (key: string, body: string, contentType: string) => Promise<void>
  getObject?: (key: string) => Promise<string | null>
}

export class R2SnapshotStore implements SnapshotStore {
  constructor(private readonly config: R2SnapshotStoreConfig) {
    if (!config.putObject || !config.getObject) {
      // Interface reserved; local adapter covers MVP acceptance.
    }
  }

  async readManifest(): Promise<SnapshotManifest | null> {
    throw new Error('r2_adapter_not_wired')
  }

  async writeImmutable(): Promise<WriteSnapshotResult> {
    throw new Error('r2_adapter_not_wired')
  }

  async rollbackToRevision(): Promise<WriteSnapshotResult> {
    throw new Error('r2_adapter_not_wired')
  }

  async rewriteCurrent(): Promise<WriteSnapshotResult> {
    throw new Error('r2_adapter_not_wired')
  }
}
