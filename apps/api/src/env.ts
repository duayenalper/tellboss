import { z } from 'zod'

const EnvSchema = z.object({
  NODE_ENV: z.enum(['development', 'test', 'production']).default('development'),
  API_PORT: z.coerce.number().int().positive().default(3000),
  DATABASE_URL: z.string().min(1).optional(),
})

export type Env = z.infer<typeof EnvSchema>

export function loadEnv(raw: NodeJS.ProcessEnv = process.env): Env {
  const parsed = EnvSchema.safeParse(raw)
  if (!parsed.success) {
    console.error(parsed.error.flatten())
    throw new Error('Invalid environment')
  }
  return parsed.data
}
