import { describe, expect, it } from 'vitest'
import { resolveCorsOrigins } from './cors-origins'
import { loadEnv } from './env'

describe('browser origin configuration', () => {
  it('defaults only to known loopback frontend origins in development', () => {
    const origins = loadEnv({ NODE_ENV: 'development' }).CORS_ORIGINS
    expect(origins).toEqual([
      'http://127.0.0.1:5173', 'http://127.0.0.1:5174', 'http://127.0.0.1:5175',
      'http://localhost:5173', 'http://localhost:5174', 'http://localhost:5175',
    ])
  })
  it('uses only explicitly configured origins and removes duplicates', () => {
    expect(resolveCorsOrigins(' https://guest.example.invalid, https://guest.example.invalid/, https://operator.example.invalid ', true))
      .toEqual(['https://guest.example.invalid', 'https://operator.example.invalid'])
  })
  it('requires explicit configuration in production', () => {
    expect(() => loadEnv({ NODE_ENV: 'production' })).toThrow('CORS_ORIGINS_required')
  })
  it.each(['*', 'null', 'not-a-url', 'https://guest.example.invalid/path', 'https://guest.example.invalid?q=1', 'http://guest.example.invalid', 'https://guest.example.invalid,'])(
    'rejects malformed or non-HTTPS deployment origin %s',
    origin => expect(() => resolveCorsOrigins(origin, true)).toThrow('CORS_ORIGINS_invalid'),
  )
  it('accepts configured local HTTP and HTTPS preview origins in development', () => {
    expect(resolveCorsOrigins('http://localhost:5174,https://preview.example.invalid', false))
      .toEqual(['http://localhost:5174', 'https://preview.example.invalid'])
  })
  it('does not permit HTTP loopback in production', () => {
    expect(() => resolveCorsOrigins('http://localhost:5174', true)).toThrow('CORS_ORIGINS_invalid')
  })
})
