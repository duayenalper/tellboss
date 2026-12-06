import { afterEach, describe, expect, it, vi } from 'vitest'
import { HealthService } from './health.service'

describe('HealthService', () => {
  const prev = process.env.DATABASE_URL

  afterEach(() => {
    if (prev === undefined) delete process.env.DATABASE_URL
    else process.env.DATABASE_URL = prev
  })

  it('reports degraded when DATABASE_URL missing', async () => {
    delete process.env.DATABASE_URL
    const prisma = { $queryRaw: vi.fn() }
    const health = new HealthService(prisma as never)
    const report = await health.readyReport()
    expect(report.ok).toBe(false)
    expect(report.db).toBe(false)
    expect(report.status).toBe('degraded')
    expect(report.checks.env.ok).toBe(false)
    expect(prisma.$queryRaw).not.toHaveBeenCalled()
  })

  it('reports ready when db ping succeeds', async () => {
    process.env.DATABASE_URL = 'postgresql://example'
    const prisma = { $queryRaw: vi.fn().mockResolvedValue([{ '?column?': 1 }]) }
    const health = new HealthService(prisma as never)
    const report = await health.readyReport()
    expect(report.ok).toBe(true)
    expect(report.db).toBe(true)
    expect(report.status).toBe('ready')
    expect(report.checks.database.ok).toBe(true)
    expect(typeof report.checks.database.latencyMs).toBe('number')
    expect(report.uptimeSec).toBeGreaterThanOrEqual(0)
  })

  it('live always ok', () => {
    const health = new HealthService({ $queryRaw: vi.fn() } as never)
    expect(health.live().status).toBe('ok')
    expect(health.live().service).toBe('tellboss-api')
  })
})
