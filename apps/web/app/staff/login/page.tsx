import Link from 'next/link';
import { LoginForm } from '../forms';

export default async function LoginPage({ searchParams }: { searchParams: Promise<{ invitedHotelId?: string }> }) {
  const { invitedHotelId } = await searchParams;
  return <main className="demo-shell guest-shell">
    <Link className="back-link" href="/">Tellboss ana sayfası</Link>
    <section className="panel">
      <h1>Personel girişi</h1>
      <p className="muted">Otel üyeliğinize bağlı personel hesabınızla giriş yapın.</p>
      <LoginForm invitedHotelId={typeof invitedHotelId === "string" ? invitedHotelId : undefined} />
      <p className="hint">İlk kez mi katılıyorsunuz? Yöneticinizin paylaştığı davet bağlantısını açın.</p>
    </section>
  </main>;
}
