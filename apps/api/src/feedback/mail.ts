export type MailMessage = {
  to: string
  subject: string
  text: string
}

export interface MailTransport {
  readonly name: string
  send(message: MailMessage): Promise<{ id: string }>
}

export class ConsoleMailTransport implements MailTransport {
  readonly name = 'console'
  readonly sent: MailMessage[] = []

  async send(message: MailMessage) {
    this.sent.push(message)
    console.log(
      JSON.stringify({
        mail: 'console',
        to: message.to,
        subject: message.subject,
        textPreview: message.text.slice(0, 120),
      }),
    )
    return { id: `console_${this.sent.length}` }
  }
}

export class ResendMailTransport implements MailTransport {
  readonly name = 'resend'

  constructor(
    private readonly apiKey: string,
    private readonly from: string,
  ) {}

  async send(message: MailMessage) {
    const res = await fetch('https://api.resend.com/emails', {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${this.apiKey}`,
        'content-type': 'application/json',
      },
      body: JSON.stringify({
        from: this.from,
        to: [message.to],
        subject: message.subject,
        text: message.text,
      }),
    })
    if (!res.ok) {
      const body = await res.text().catch(() => '')
      throw new Error(`resend_failed_${res.status}:${body.slice(0, 200)}`)
    }
    const json = (await res.json()) as { id?: string }
    return { id: json.id ?? `resend_${Date.now()}` }
  }
}

export function createMailTransport(
  env: NodeJS.ProcessEnv = process.env,
): MailTransport {
  const forced = env.MAIL_TRANSPORT?.toLowerCase()
  const key = env.RESEND_API_KEY
  const from = env.RESEND_FROM ?? 'TellBoss <noreply@tellboss.app>'

  if (forced === 'console') return new ConsoleMailTransport()
  if (forced === 'resend' || key) {
    if (!key) throw new Error('RESEND_API_KEY required for resend transport')
    return new ResendMailTransport(key, from)
  }
  return new ConsoleMailTransport()
}
