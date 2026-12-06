import { describe, expect, it } from 'vitest'
import { ConsoleMailTransport, createMailTransport } from './mail'

describe('mail transport', () => {
  it('defaults to console without RESEND_API_KEY', () => {
    const t = createMailTransport({ MAIL_TRANSPORT: undefined, RESEND_API_KEY: undefined })
    expect(t.name).toBe('console')
  })

  it('forces console even when key present', () => {
    const t = createMailTransport({
      MAIL_TRANSPORT: 'console',
      RESEND_API_KEY: 're_test',
    })
    expect(t.name).toBe('console')
  })

  it('console transport records messages', async () => {
    const t = new ConsoleMailTransport()
    const r = await t.send({ to: 'a@b.co', subject: 'Hi', text: 'Body' })
    expect(r.id).toBe('console_1')
    expect(t.sent[0]?.to).toBe('a@b.co')
  })
})
