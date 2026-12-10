import 'reflect-metadata'
import { NestFactory } from '@nestjs/core'
import cookieParser from 'cookie-parser'
import { AppModule } from './app.module'
import { loadEnv } from './env'

async function bootstrap() {
  const env = loadEnv()
  const app = await NestFactory.create(AppModule, { logger: ['error', 'warn', 'log'] })
  app.use(cookieParser())
  app.enableCors({
    origin: env.CORS_ORIGINS,
    credentials: true,
  })
  await app.listen(env.API_PORT)
  console.log(`tellboss-api listening on :${env.API_PORT}`)
}

bootstrap()
