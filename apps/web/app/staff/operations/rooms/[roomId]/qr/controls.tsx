'use client';

import { useActionState, useEffect, useState } from 'react';
import type { RoomQrInput } from '@tellboss/contracts';
import { Action, Feedback } from '../../../../../demo/components';
import { changeRoomQrAction } from '../../../../actions';
import type { ActionState } from '../../../../messages';

const initialState: ActionState = {};
export function PrintRoomCard() {
  return <Action onClick={() => window.print()}>Yazdır / Yeniden yazdır</Action>;
}

export function RoomQrControls({ hotelId, roomId, roomActive, hasCard, keyConfigured }: {
  hotelId: string; roomId: string; roomActive: boolean; hasCard: boolean; keyConfigured: boolean;
}) {
  const [state, formAction, pending] = useActionState(changeRoomQrAction, initialState);
  const [confirm, setConfirm] = useState<RoomQrInput['action'] | null>(null);
  useEffect(() => { if (state.qrMessage) setConfirm(null); }, [state]);
  return <section className="panel qr-management">
    <h2>{hasCard ? "Anahtar yönetimi" : "Kart oluşturma"}</h2>
    {!roomActive && <Feedback kind="error">Oda pasif. Yeni kart için önce odayı etkinleştirin; önceki kart geçersizdir.</Feedback>}
    {!keyConfigured && <Feedback kind="error">QR şifreleme anahtarı yapılandırılmadı. Yerel kurulumda pnpm room-qr:key çalıştırıp API'yi yeniden başlatın.</Feedback>}
    {!hasCard && roomActive && <form action={formAction}>
      <input type="hidden" name="hotelId" value={hotelId} /><input type="hidden" name="roomId" value={roomId} />
      <input type="hidden" name="action" value="create" />
      <Action type="submit" disabled={pending || !keyConfigured}>{pending ? 'İşleniyor…' : 'QR kartı oluştur'}</Action>
    </form>}
    {hasCard && <>
      <p className="hint">Önizleme ve yeniden yazdırma kartı değiştirmez. Yenileme veya iptal eski baskıyı kullanılamaz yapar.</p>
      {confirm === null ? <div className="qr-action-row">
        <Action secondary disabled={pending || !roomActive || !keyConfigured} onClick={() => setConfirm('rotate')}>QR’ı yenile</Action>
        <Action secondary disabled={pending} onClick={() => setConfirm('revoke')}>İptal et</Action>
      </div> : <form action={formAction}>
        <input type="hidden" name="hotelId" value={hotelId} /><input type="hidden" name="roomId" value={roomId} />
        <input type="hidden" name="action" value={confirm} />
        <p>{confirm === 'rotate' ? 'Eski kart hemen geçersiz olacak; yeni baskıyı odaya yerleştirin.' : 'Kart hemen geçersiz olacak. Yeni kart oluşturulana kadar misafir resepsiyona yönlendirilir.'}</p>
        <div className="qr-action-row">
          <Action type="submit" disabled={pending}>{confirm === 'rotate' ? 'Yenilemeyi onayla' : 'İptali onayla'}</Action>
          <Action secondary disabled={pending} onClick={() => setConfirm(null)}>Vazgeç</Action>
        </div>
      </form>}
    </>}
    {state.message && <Feedback kind="error">{state.message}</Feedback>}
    {state.qrMessage && <Feedback kind="success">{state.qrMessage}</Feedback>}
  </section>;
}
