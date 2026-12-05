import Link from 'next/link';
import type { OperationSnapshot } from '@tellboss/contracts';

export function SetupSummary({ snapshot }: { snapshot: OperationSnapshot }) {
  const rooms = snapshot.rooms.filter(room => room.active);
  const categories = snapshot.categories.filter(category => category.active);
  const queue = (id: string | null) => snapshot.setupQueues.find(q => q.departmentId === id);
  const fallback = snapshot.receptionFallback;
  const fallbackCount = queue(fallback?.id ?? null)?.activeRecipients ?? 0;
  const ready = categories.filter(category => (queue(category.effectiveTarget.departmentId)?.activeRecipients ?? 0) > 0);
  const action = (href: string, label: string) => <Link prefetch={false} href={href}>{label}</Link>;
  return <section className="panel" aria-labelledby="setup-heading">
    <h2 id="setup-heading">Kurulum özeti</h2>
    <p>Kaydedilmiş bilgilerden hesaplanır. Süre ve vardiya tercihleri ilk talep için zorunlu değildir.</p>
    <ul>
      <li><strong>Odalar:</strong> {rooms.length ? `${rooms.length} aktif oda · tamam` : <>Aktif oda yok; oda QR ile talep açılamaz. {action('/staff/operations#rooms-heading', 'Oda ekle veya etkinleştir')}</>}</li>
      <li><strong>Kategoriler:</strong> {categories.length ? `${categories.length} aktif kategori · tamam` : <>Aktif kategori yok; misafir hizmet seçemez. {action('/staff/operations#categories-heading', 'Kategori ekle veya etkinleştir')}</>}</li>
      <li><strong>Ekip:</strong> {snapshot.activeMembers} aktif üyelik · {snapshot.pendingInvitations} bekleyen davet. Bekleyen ve pasif üyeler görev alıcısı sayılmaz.</li>
      <li><strong>Resepsiyon yedeği:</strong> {fallback && fallbackCount > 0 ? `${fallback.name} · ${fallbackCount} uygun aktif görevli` : fallback
        ? <>Yedek tanımlı ancak uygun aktif görevli yok. {action('/staff/invitations', 'Resepsiyon ekibini yönet')}</>
        : <>Aktif yedek yok; birincil hedef kaybında talep yönlendirilemez. {action('/staff/operations#departments-heading', 'Resepsiyon yedeği ayarla')}</>}</li>
    </ul>
    <h3>Talep yönlendirmesi</h3>
    {categories.length ? <ul>{categories.map(category => {
      const target = category.effectiveTarget;
      const recipients = queue(target.departmentId);
      return <li key={category.id}>
        <strong>{category.name}:</strong> {target.departmentName ?? 'Hedef yok'}{target.kind === 'FALLBACK' ? ' (resepsiyon yedeği)' : ''}
        {recipients?.activeRecipients ? ` · ${recipients.activeRecipients} uygun aktif görevli · tamam` : <>
          {' · Uygun aktif görevli yok.'}
          {recipients?.pendingRecipients ? ` ${recipients.pendingRecipients} uygun davet kabul bekliyor.` : ''}
          {target.departmentId && fallback && fallbackCount > 0 && fallback.id !== target.departmentId &&
            ` ${fallback.name} yedeğinde ${fallbackCount} uygun aktif görevli var; mevcut hedef otomatik değişmez.`}
          {' '}{!target.departmentId || (!recipients?.pendingRecipients && fallbackCount > 0 && fallback?.id !== target.departmentId) ? action('/staff/operations#categories-heading', 'Hedef yönlendirmeyi düzelt') : action('/staff/invitations', 'Ekip davetlerini yönet')}
        </>}
      </li>;
    })}</ul> : <p>Yönlendirilecek aktif kategori yok.</p>}
    <p><strong>{rooms.length && ready.length ? 'İlk talep için oda ve uygun alıcı bulunan kategori mevcut.' : 'İlk talep için aktif oda ve uygun alıcı bulunan kategori gerekli.'}</strong> {ready.length}/{categories.length} kategori uygun aktif görevliye bağlı.</p>
    <p className="muted">Alıcı sayıları aktif üyelik ve görev yetkisini gösterir; anlık çevrimiçi veya vardiyada olma bilgisi değildir.</p>
  </section>;
}
