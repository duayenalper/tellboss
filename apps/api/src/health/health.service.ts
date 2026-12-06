import { Inject, Injectable } from '@nestjs/common'
import { PrismaService } from '../prisma/prisma.service'

export type HealthCheck = {
  ok: boolean
  detail?: string
  latencyMs?: number
}

@Injectable()
export class HealthService {
  private readonly startedAt = Date.now()

  constructor(@Inject(PrismaService) private readonly prisma: PrismaService) {}

  live() {
    return {
      status: 'ok' as const,
      service: 'tellboss-api',
      uptimeSec: this.uptimeSec(),
    }
  }

  async readyReport() {
    const db = await this.checkDb()
    const env = this.checkEnv()
    const ok = db.ok && env.ok
    return {
      status: ok ? ('ready' as const) : ('degraded' as const),
      ok,
      /** Backward-compat for CI grep `"db":true` */
      db: db.ok,
      checks: {
        database: db,
        env,
      },
      uptimeSec: this.uptimeSec(),
      node: process.version,
      time: new Date().toISOString(),
    }
  }

  private uptimeSec() {
    return Math.floor((Date.now() - this.startedAt) / 1000)
  }

  private checkEnv(): HealthCheck {
    if (!process.env.DATABASE_URL?.trim()) {
      return { ok: false, detail: 'DATABASE_URL_missing' }
    }
    return { ok: true }
  }

  private async checkDb(): Promise<HealthCheck> {
    if (!process.env.DATABASE_URL?.trim()) {
      return { ok: false, detail: 'DATABASE_URL_missing' }
    }
    const t0 = Date.now()
    try {
      await this.prisma.$queryRaw`SELECT 1`
      return { ok: true, latencyMs: Date.now() - t0 }
    } catch (err) {
      return {
        ok: false,
        latencyMs: Date.now() - t0,
        detail: err instanceof Error ? err.message.slice(0, 120) : 'db_unreachable',
      }
    }
  }
}
