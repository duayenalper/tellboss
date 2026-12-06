import { Injectable, OnModuleDestroy, OnModuleInit } from '@nestjs/common'
import { PrismaClient } from '@prisma/client'

@Injectable()
export class PrismaService extends PrismaClient implements OnModuleInit, OnModuleDestroy {
  async onModuleInit() {
    // Connect lazily via isReady(); do not crash boot if DB is down.
  }

  async onModuleDestroy() {
    await this.$disconnect()
  }

  async isReady(): Promise<boolean> {
    if (!process.env.DATABASE_URL) return false
    try {
      await this.$queryRaw`SELECT 1`
      return true
    } catch {
      return false
    }
  }
}
