import Link from 'next/link';
import type { Metadata } from 'next';
import { AcceptInvitationForm } from '../forms';

export const metadata: Metadata = { title: 'Personel daveti · Tellboss', referrer: 'no-referrer' };
export default function InvitePage() {
  return <main className="demo-shell guest-shell">
    <Link className="back-link" href="/staff/login">Personel girişine dön</Link>
    <section className="panel">
      <h1>Personel davetini kabul et</h1>
      <p className="muted">Davet edildiğiniz e-postayı ve hesabınızın parolasını kullanın. Mevcut hesabınız başka otelde olsa da aynı kimliğe üyelik eklenir.</p>
      <AcceptInvitationForm />
    </section>
  </main>;
}
