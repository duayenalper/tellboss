import 'reflect-metadata'
import { NestFactory } from '@nestjs/core'
import { AppModule } from './app.module'
import { loadEnv } from './env'

async function bootstrap() {
  const env = loadEnv()
  const app = await NestFactory.create(AppModule, { logger: ['error', 'warn', 'log'] })
  await app.listen(env.API_PORT)
  console.log(`tellboss-api listening on :${env.API_PORT}`)
}

bootstrap()
