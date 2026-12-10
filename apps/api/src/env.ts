import { z } from 'zod'
import { resolveCorsOrigins } from './cors-origins'

const EnvSchema = z.object({
  NODE_ENV: z.enum(['development', 'test', 'production']).default('development'),
  API_PORT: z.coerce.number().int().positive().default(3000),
  CORS_ORIGINS: z.string().optional(),
  DATABASE_URL: z.string().min(1).optional(),
  MAIL_TRANSPORT: z.enum(['console', 'resend']).optional(),
  RESEND_API_KEY: z.string().optional(),
  RESEND_FROM: z.string().optional(),
  FEEDBACK_NOTIFY_TO: z.string().email().optional(),
})

export type Env = Omit<z.infer<typeof EnvSchema>, 'CORS_ORIGINS'> & { CORS_ORIGINS: string[] }

export function loadEnv(raw: NodeJS.ProcessEnv = process.env): Env {
  const parsed = EnvSchema.safeParse(raw)
  if (!parsed.success) {
    console.error(parsed.error.flatten())
    throw new Error('Invalid environment')
  }
  return {
    ...parsed.data,
    CORS_ORIGINS: resolveCorsOrigins(parsed.data.CORS_ORIGINS, parsed.data.NODE_ENV === 'production'),
  }
}
