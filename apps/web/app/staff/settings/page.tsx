import Link from 'next/link';
import { redirect } from 'next/navigation';
import { Feedback } from '../../demo/components';
import { staffContext, staffOperations, confirmStaffScope } from '../api';
import { SetupSummary } from './setup-summary';
import { RefreshSetup } from './refresh';
import { HotelSelection } from '../forms';
import { errorMessage, roleLabels } from '../messages';
import { settingsSections } from './navigation';

export const dynamic = 'force-dynamic';

export default async function HotelSettingsPage() {
  const result = await staffContext();
  if (!result.ok && result.status === 401) redirect('/staff/login');
  if (!result.ok) return <main className="demo-shell guest-shell">
    <h1>Otel Ayarları</h1><Feedback kind="error">{errorMessage(result.code)}</Feedback>
    <Link className="action" href="/staff/settings" prefetch={false}>Yeniden dene</Link>
    <p><Link href="/staff">Personel alanına dön</Link></p>
  </main>;
  const context = result.value;
  const sections = settingsSections(context);
  const setup = context.selected && context.permissions.includes('operations.manage')
    ? await staffOperations(context.selected.hotelId) : null;
  if (setup && context.selected) await confirmStaffScope(context.selected.hotelId, 'operations.manage');

  return <main className="demo-shell guest-shell" key={context.selected?.hotelId ?? 'no-hotel'}>
    <Link className="back-link" href="/staff" prefetch={false}>Personel alanına dön</Link>
    <h1>Otel Ayarları</h1>
    {context.selected ? <>
      <p>Seçili otel: <strong>{context.selected.hotelName}</strong></p>
      <p>Rol: {roleLabels[context.selected.role]}</p>
      {sections.length === 0 && <Feedback kind="error">Seçili otelde bu ayarları yönetme yetkiniz yok.</Feedback>}
    </> : <Feedback kind={context.accessLost ? 'error' : 'empty'}>{context.accessLost
      ? 'Önceki otel üyeliğiniz artık aktif değil.'
      : 'Ayarları görmek için önce aktif bir otel seçin.'}</Feedback>}
    <section className="panel"><HotelSelection context={context} destination="settings" /></section>
    {setup && <RefreshSetup />}
    {setup && (setup.ok ? <SetupSummary snapshot={setup.value} /> :
      <section className="panel"><h2>Kurulum özeti</h2><Feedback kind="error">Kurulum bilgileri okunamadı. {errorMessage(setup.code)}</Feedback><Link prefetch={false} href="/staff/settings">Yeniden dene</Link></section>)}
    {sections.filter(section => section.title !== 'Kurulum özeti' || !setup).map(section => <section className="panel" key={section.title}>
      <h2>{section.title}</h2><p>{section.description}</p>
      {section.links.map((link, index) => <p key={link.href}>
        <Link className={index === 0 ? 'action' : 'action action-secondary'} href={link.href} prefetch={false}>{link.label}</Link>
      </p>)}
    </section>)}
  </main>;
}
