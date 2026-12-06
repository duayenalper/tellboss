import { Inject, Injectable, Logger } from '@nestjs/common'
import { PrismaService } from '../prisma/prisma.service'
import {
  ConsoleMailTransport,
  createMailTransport,
  type MailTransport,
} from './mail'

export const MAIL_TRANSPORT = Symbol('MAIL_TRANSPORT')

export function defaultMailTransport(): MailTransport {
  return createMailTransport()
}

@Injectable()
export class FeedbackNotifyService {
  private readonly log = new Logger(FeedbackNotifyService.name)

  constructor(
    @Inject(PrismaService) private readonly prisma: PrismaService,
    @Inject(MAIL_TRANSPORT) private readonly mail: MailTransport,
  ) {}

  /** Process one received feedback → email → notified. Returns false if skipped. */
  async notifyOne(feedbackId: string): Promise<boolean> {
    const row = await this.prisma.feedbackMessage.findUnique({
      where: { id: feedbackId },
      include: { venue: true },
    })
    if (!row || row.status !== 'received') return false

    const to = await this.resolveRecipient(row.venueId, row.venue.organizationId)
    if (!to) {
      this.log.warn(`no_recipient feedback=${feedbackId} venue=${row.venue.slug}`)
      return false
    }

    const rating = row.rating != null ? `${row.rating}/5` : '—'
    const subject = `[TellBoss] Yeni geri bildirim — ${row.venue.name}`
    const text = [
      `Mekan: ${row.venue.name} (${row.venue.slug})`,
      `Puan: ${rating}`,
      row.servicePointId ? `ServicePoint: ${row.servicePointId}` : null,
      row.contactEmail ? `Misafir e-posta: ${row.contactEmail}` : null,
      '',
      row.body,
      '',
      `id: ${row.id}`,
      `at: ${row.createdAt.toISOString()}`,
    ]
      .filter((line) => line != null)
      .join('\n')

    await this.mail.send({ to, subject, text })
    await this.prisma.feedbackMessage.update({
      where: { id: row.id },
      data: { status: 'notified' },
    })
    return true
  }

  /** Drain backlog of received messages (worker entry). */
  async drain(limit = 50): Promise<{ processed: number; skipped: number }> {
    const rows = await this.prisma.feedbackMessage.findMany({
      where: { status: 'received' },
      orderBy: { createdAt: 'asc' },
      take: Math.min(Math.max(limit, 1), 200),
      select: { id: true },
    })
    let processed = 0
    let skipped = 0
    for (const row of rows) {
      try {
        const ok = await this.notifyOne(row.id)
        if (ok) processed += 1
        else skipped += 1
      } catch (err) {
        skipped += 1
        this.log.error(
          `notify_failed id=${row.id} err=${err instanceof Error ? err.message : String(err)}`,
        )
      }
    }
    return { processed, skipped }
  }

  private async resolveRecipient(venueId: string, organizationId: string) {
    if (process.env.FEEDBACK_NOTIFY_TO) return process.env.FEEDBACK_NOTIFY_TO

    const venueOwner = await this.prisma.staffMembership.findFirst({
      where: { organizationId, venueId, role: 'owner' },
      include: { staffUser: true },
    })
    if (venueOwner?.staffUser.email) return venueOwner.staffUser.email

    const orgOwner = await this.prisma.staffMembership.findFirst({
      where: { organizationId, venueId: null, role: 'owner' },
      include: { staffUser: true },
    })
    return orgOwner?.staffUser.email ?? null
  }
}

/** Unit-test helper: console transport with capture. */
export function createCapturingMail(): ConsoleMailTransport {
  return new ConsoleMailTransport()
}
