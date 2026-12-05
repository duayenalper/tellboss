import Link from 'next/link';
import { redirect } from 'next/navigation';
import type { Metadata } from 'next';
import QRCode from 'qrcode';
import { Feedback } from '../../../../../demo/components';
import { staffContext, staffRoomQr, staffOperations, confirmStaffScope } from '../../../../api';
import { errorMessage } from '../../../../messages';
import { guestRoomUrl } from '../../../../room-qr-url';
import { PrintRoomCard, RoomQrControls } from './controls';
import { RoomPresentation } from './presentation';

export const dynamic = 'force-dynamic';
export const metadata: Metadata = { title: 'Oda QR kartı · Tellboss', referrer: 'no-referrer' };

export default async function RoomQrPage({ params }: { params: Promise<{ roomId: string }> }) {
  const { roomId } = await params;
  const context = await staffContext();
  if (!context.ok && context.status === 401) redirect('/staff/login');
  if (!context.ok) return <main className="demo-shell guest-shell"><h1>Oda QR kartı</h1><Feedback kind="error">{errorMessage(context.code)}</Feedback></main>;
  if (!context.value.selected) redirect('/staff');
  if (!context.value.permissions.includes('operations.manage')) return <main className="demo-shell guest-shell"><h1>Oda QR kartı</h1><Feedback kind="error">Seçili otelde yönetici yetkisi gerekiyor.</Feedback><Link href="/staff">Personel alanı</Link></main>;
  const hotelId = context.value.selected.hotelId;
  const [result, operations] = await Promise.all([staffRoomQr(hotelId, roomId), staffOperations(hotelId)]);
  if (!result.ok && result.status === 401) redirect('/staff/login');
  if (!result.ok && result.status === 403) redirect('/staff');
  if (!result.ok) return <main className="demo-shell guest-shell"><h1>Oda QR kartı</h1><Feedback kind="error">{errorMessage(result.code)}</Feedback><Link href="/staff/operations">Operasyon tanımlarına dön</Link></main>;
  const card = result.value;
  const url = card.activeCard?.key ? guestRoomUrl(card.activeCard.key) : null;
  const image = url ? await QRCode.toDataURL(url, { errorCorrectionLevel: 'M', margin: 4, width: 480 }) : null;
  await confirmStaffScope(hotelId, 'operations.manage');
  return <main className="demo-shell guest-shell qr-page" key={hotelId + ":" + roomId}>
    <div className="qr-management">
      <Link className="back-link" prefetch={false} href="/staff/operations">Operasyon tanımlarına dön</Link>
      <h1>Oda QR kartı</h1>
      <p>{card.hotelName} · Oda {card.roomCode}</p>
      {card.activeCard ? <p>Durum: Aktif kart</p> : <p>Durum: Aktif kart yok</p>}
      {card.activeCard && !card.activeCard.key && <Feedback kind="error">Mevcut kart şifreleme anahtarıyla açılamadı. Doğru anahtarı geri yükleyin veya yeni QR üretmek için kartı yenileyin.</Feedback>}
      {card.activeCard?.key && !url && <Feedback kind="error">GUEST_WEB_ORIGIN geçerli bir web adresi değil. Yapılandırmayı düzeltip web sunucusunu yeniden başlatın.</Feedback>}
    </div>
    {image && url && <>
      <article id="room-qr-print" className="room-qr-card" aria-label="Basılabilir oda QR kartı">
        <p className="brand">Tellboss<span className="brand-dot">.</span></p>
        <h2>{card.hotelName}</h2>
        <p className="room-qr-label">Oda / Room {card.roomCode}</p>
        {/* Application-generated PNG with a four-module quiet zone. */}
        <img src={image} width={480} height={480} alt="Odaya özel talep açılışı QR kodu" className="room-qr-image" />
        <p>Telefonunuzun kamerasıyla kodu okutun. Odanıza ait talep sayfası açılır.</p>
        <p lang="en">Scan the code with your phone camera to open your room’s request page.</p>
        <p>Varsayılan dil / Default language: {card.guestLanguage === "en" ? "English" : "Türkçe"}</p>
        {card.receptionInstruction && <p>{card.receptionInstruction}</p>}
      </article>
      <div className="qr-management panel">
        <PrintRoomCard />
        <p className="hint">Yazdırma görünümünde yalnız oda kartı yer alır.</p>
        <p><a href={url} target="_blank" rel="noreferrer">Misafir açılışını kontrol et</a></p>
      </div>
    </>}
    <RoomPresentation key={JSON.stringify([hotelId, roomId, card.guestLanguage, card.receptionInstruction])} hotelId={hotelId} card={{ roomId: card.roomId, hotelName: card.hotelName, roomCode: card.roomCode, roomActive: card.roomActive, guestLanguage: card.guestLanguage, receptionInstruction: card.receptionInstruction }} operations={operations.ok ? operations.value : null} />
    <RoomQrControls key={hotelId + ':' + roomId} hotelId={hotelId} roomId={roomId} roomActive={card.roomActive} hasCard={Boolean(card.activeCard)} keyConfigured={card.keyConfigured} />
  </main>;
}
