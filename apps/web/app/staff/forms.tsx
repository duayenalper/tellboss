'use client';

import Link from 'next/link';
import { useActionState, useEffect, useRef, useState } from 'react';
import type { StaffContext, StaffInvitation, StaffMember, OperationDepartment } from '@tellboss/contracts';
import { Action, Feedback, Field } from '../demo/components';
import { loginAction, selectHotelAction, logoutAction, createInvitationAction, renewInvitationAction, acceptInvitationAction, deactivateMembershipAction } from './actions';
import { roleLabels, type ActionState } from './messages';

const initial: ActionState = {};
const date = (value: string) => new Intl.DateTimeFormat('tr-TR', {
  dateStyle: 'short', timeStyle: 'short', timeZone: 'Europe/Istanbul',
}).format(new Date(value));

function Message({ state }: { state: ActionState }) {
  return state.message ? <Feedback kind="error">{state.message}</Feedback> : null;
}

export function LoginForm({ invitedHotelId }: { invitedHotelId?: string } = {}) {
  const [state, action, pending] = useActionState(loginAction, initial);
  return <form action={action} aria-busy={pending}>
    <input type="hidden" name="invitedHotelId" value={invitedHotelId ?? ''} />
    <Field id="login-email" label="E-posta">
      <input id="login-email" name="email" type="email" required maxLength={254} autoComplete="username" />
    </Field>
    <Field id="login-password" label="Parola">
      <input id="login-password" name="password" type="password" required minLength={12} maxLength={128} autoComplete="current-password" />
    </Field>
    <Message state={state} />
    <Action type="submit" disabled={pending}>{pending ? 'Giriş yapılıyor…' : 'Giriş yap'}</Action>
  </form>;
}

export function HotelSelection({ context, destination }: { context: StaffContext; destination?: 'settings' }) {
  const [state, action, pending] = useActionState(selectHotelAction, initial);
  if (!context.memberships.length) return <Feedback kind="empty">Aktif otel üyeliğiniz yok. Yöneticinizle görüşün.</Feedback>;
  return <form action={action} aria-busy={pending}>
    <input type="hidden" name="destination" value={destination ?? ''} />
    <Field id="staff-hotel" label={context.selected ? 'Otel değiştir' : 'Çalışacağınız oteli seçin'}>
      <select id="staff-hotel" name="hotelId" required defaultValue={context.selected?.hotelId ?? ''} key={context.selected?.hotelId ?? 'none'}>
        <option value="" disabled>Otel seçin</option>
        {context.memberships.map((m) => <option key={m.hotelId} value={m.hotelId}>{m.hotelName} · {roleLabels[m.role]}</option>)}
      </select>
    </Field>
    <Message state={state} />
    <Action type="submit" disabled={pending}>{pending ? 'Seçiliyor…' : 'Oteli seç'}</Action>
  </form>;
}

export function LogoutForm() {
  const [state, action, pending] = useActionState(logoutAction, initial);
  return <form action={action}>
    <Message state={state} />
    <Action secondary type="submit" disabled={pending}>{pending ? 'Çıkış yapılıyor…' : 'Çıkış yap'}</Action>
  </form>;
}

function InvitationResult({ state }: { state: ActionState }) {
  const [copied, setCopied] = useState(false);
  useEffect(() => { setCopied(false); }, [state.link]);
  return <>
    <Message state={state} />
    {state.link && <Feedback kind="success">
      <p>Davet bağlantısı hazır. Yalnız hedef personele güvenli bir kanaldan iletin; bağlantı yeniden gösterilmez, gerekirse yenileyin.</p>
      <p><a href={state.link} target="_blank" rel="noreferrer">Davet bağlantısını aç</a></p>
      <Action secondary onClick={async () => {
        try { await navigator.clipboard.writeText(new URL(state.link!, window.location.origin).href); setCopied(true); }
        catch { setCopied(false); }
      }}>{copied ? 'Bağlantı kopyalandı' : 'Davet bağlantısını kopyala'}</Action>
      <p className="hint">Kopyalama çalışmazsa bağlantıya sağ tıklayıp adresini kopyalayın.</p>
    </Feedback>}
  </>;
}

export function CreateInvitationForm({ hotelId, departments }: { hotelId: string; departments: OperationDepartment[] }) {
  const [state, action, pending] = useActionState(createInvitationAction, initial);
  const [role, setRole] = useState<keyof typeof roleLabels>('RECEPTION');
  return <form action={action} aria-busy={pending}>
    <input type="hidden" name="hotelId" value={hotelId} />
    <Field id="invite-email" label="Personelin e-postası">
      <input id="invite-email" name="email" type="email" required maxLength={254} autoComplete="off" />
    </Field>
    <Field id="invite-role" label="Bu oteldeki rol">
      <select id="invite-role" name="role" value={role} onChange={(event) => setRole(event.target.value as keyof typeof roleLabels)}>
        {Object.entries(roleLabels).map(([value, label]) => <option key={value} value={value}>{label}</option>)}
      </select>
    </Field>
    {role === 'DEPARTMENT_STAFF' && <Field id="department-scope" label="Departman kapsamı (zorunlu)" hint="Yalnız bu otelin aktif departmanları seçilebilir.">
      <select required id="department-scope" name="departmentId" aria-describedby="department-scope-hint" defaultValue="">
        <option value="">Departman seçin</option>
        {departments.filter((d) => d.active).map((d) => <option key={d.id} value={d.id}>{d.name}</option>)}
      </select>
    </Field>}
    <Action type="submit" disabled={pending}>{pending ? 'Davet oluşturuluyor…' : 'Davet oluştur'}</Action>
    <InvitationResult state={state} />
  </form>;
}

const invitationStatus = { PENDING: 'Bekliyor', EXPIRED: 'Süresi doldu', ACCEPTED: 'Kabul edildi' };
export function InvitationRow({ invite, canRenew }: { invite: StaffInvitation; canRenew: boolean }) {
  const [state, action, pending] = useActionState(renewInvitationAction, initial);
  return <li className="staff-invite-row">
    <strong>{invite.email}</strong>
    <p>{roleLabels[invite.role]}{invite.departmentScope ? ' · ' + invite.departmentScope : ''}</p>
    <p>Durum: <strong>{invitationStatus[invite.status]}</strong> · Son geçerlilik: {date(invite.expiresAt)} (TR)</p>
    {canRenew && invite.status !== 'ACCEPTED' && <form action={action}>
      <input type="hidden" name="id" value={invite.id} />
      <Action secondary type="submit" disabled={pending}>{pending ? 'Yenileniyor…' : 'Daveti yenile (eski bağlantıyı iptal et)'}</Action>
      <InvitationResult state={state} />
    </form>}
  </li>;
}

export function AcceptInvitationForm() {
  const [token, setToken] = useState<string | null>(null);
  const captured = useRef(false);
  const [state, action, pending] = useActionState(acceptInvitationAction, initial);
  useEffect(() => {
    if (captured.current) return;
    captured.current = true;
    const raw = window.location.hash.slice(1);
    if (raw) {
      setToken(raw);
      // Fragments never reach the web server or referral headers; remove from history.
      window.history.replaceState(null, '', window.location.pathname);
    } else setToken('');
  }, []);
  if (state.accepted) return <Feedback kind="success">Davet kabul edildi. Aynı hesabınızla <Link href={state.acceptanceAdmin && state.acceptanceHotelId ? "/staff/login?invitedHotelId=" + encodeURIComponent(state.acceptanceHotelId) : "/staff/login"}>giriş yapın{state.acceptanceAdmin ? " ve kuruluma devam edin" : ""}</Link>.</Feedback>;
  if (token === null) return <Feedback kind="loading">Davet bağlantısı okunuyor…</Feedback>;
  if (!/^[A-Za-z0-9_-]{43}$/.test(token)) return <Feedback kind="error">Davet bağlantısı eksik veya geçersiz. Yöneticinizin paylaştığı bağlantıyı yeniden açın.</Feedback>;
  return <form action={action} aria-busy={pending}>
    <input type="hidden" name="token" value={token} />
    <Field id="accept-email" label="Davet edilen e-posta">
      <input id="accept-email" name="email" type="email" required maxLength={254} autoComplete="username" />
    </Field>
    <Field id="accept-name" label="Adınız (yalnız yeni hesap için)" hint="Mevcut hesapta adınızı ve parolanızı değiştirmeyiz.">
      <input id="accept-name" name="displayName" maxLength={100} autoComplete="name" aria-describedby="accept-name-hint" />
    </Field>
    <Field id="accept-password" label="Parola" hint="Mevcut hesabınız varsa onun parolasını girin. Yeni hesapta 12–128 karakter seçin.">
      <input id="accept-password" name="password" type="password" required minLength={12} maxLength={128} aria-describedby="accept-password-hint" autoComplete="current-password" />
    </Field>
    <Message state={state} />
    {state.message && <p><Link href="/staff/login">Mevcut hesabımla giriş yap</Link> · Geçersiz veya süresi dolan davet için yöneticinizden yeni bağlantı isteyin.</p>}
    <Action type="submit" disabled={pending}>{pending ? 'Davet kabul ediliyor…' : 'Daveti kabul et'}</Action>
  </form>;
}

export function MembershipRow({ member, hotelId }: { member: StaffMember; hotelId: string }) {
  const [state, action, pending] = useActionState(deactivateMembershipAction, initial);
  const [confirming, setConfirming] = useState(false);
  return <li className="staff-invite-row">
    <strong>{member.displayName}</strong>
    <p>{member.email}</p>
    <p>{roleLabels[member.role]}{member.departmentScope ? ' · ' + member.departmentScope : ''}</p>
    <p>Durum: <span className="activity-state" data-active={member.active}>{member.active ? 'Aktif' : 'Pasif'}</span></p>
    {member.canDeactivate && member.active && !state.deactivated && (
      confirming ? <form action={action}>
        <input type="hidden" name="userId" value={member.userId} />
        <input type="hidden" name="hotelId" value={hotelId} />
        <p>Bu kişinin yalnız bu oteldeki erişimi kaldırılacak. Diğer otel üyelikleri korunur.</p>
        <Action type="submit" disabled={pending}>{pending ? 'Uygulanıyor…' : 'Erişimi kaldır'}</Action>
        <Action secondary disabled={pending} onClick={() => setConfirming(false)}>Vazgeç</Action>
      </form> : <Action secondary onClick={() => setConfirming(true)}>Üyeliği pasifleştir</Action>
    )}
    <Message state={state} />
    {state.deactivated && <Feedback kind="success">Üyelik pasifleştirildi.</Feedback>}
  </li>;
}
