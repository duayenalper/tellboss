'use client';

import { useActionState, useEffect, useState } from 'react';
import type { OperationDepartment, OperationKind } from '@tellboss/contracts';
import { Action, Feedback, Field } from '../../demo/components';
import { saveOperationAction } from '../actions';
import type { ActionState } from '../messages';

type InitialRecord = {
  id: string; label: string; active: boolean;
  isReception?: boolean; primaryDepartmentId?: string | null;
};
const initialState: ActionState = {};
const labels: Record<OperationKind, string> = { rooms: 'Oda kodu', departments: 'Departman adı', categories: 'Kategori adı' };

export function OperationForm({ hotelId, kind, record, revision, departments = [] }: {
  hotelId: string; kind: OperationKind; revision: string; record?: InitialRecord; departments?: OperationDepartment[];
}) {
  const [state, action, pending] = useActionState(saveOperationAction, initialState);
  const [expectedRevision] = useState(revision);
  const prefix = kind + '-' + (record?.id ?? 'new');
  const [label, setLabel] = useState(record?.label ?? '');
  const [active, setActive] = useState(String(record?.active ?? true));
  const [isReception, setIsReception] = useState(record?.isReception ?? false);
  const [primaryDepartmentId, setPrimaryDepartmentId] = useState(record?.primaryDepartmentId ?? '');
  useEffect(() => {
    setLabel(record?.label ?? '');
    setActive(String(record?.active ?? true));
    setIsReception(record?.isReception ?? false);
    setPrimaryDepartmentId(record?.primaryDepartmentId ?? '');
  }, [record?.id, record?.label, record?.active, record?.isReception, record?.primaryDepartmentId]);
  useEffect(() => {
    if (!record && state.saved) {
      setLabel(''); setActive('true'); setIsReception(false); setPrimaryDepartmentId('');
    }
  }, [state, record]);
  return <form action={action} aria-busy={pending}>
    <input type="hidden" name="hotelId" value={hotelId} />
    <input type="hidden" name="expectedRevision" value={expectedRevision} />
    <input type="hidden" name="kind" value={kind} />
    <input type="hidden" name="id" value={record?.id ?? ''} />
    <Field id={prefix + '-label'} label={labels[kind]}>
      <input id={prefix + '-label'} name="label" required maxLength={100} value={label} onChange={(e) => setLabel(e.target.value)} />
    </Field>
    <Field id={prefix + '-active'} label="Durum">
      <select id={prefix + '-active'} name="active" value={active} onChange={(e) => setActive(e.target.value)}>
        <option value="true">Aktif</option><option value="false">Pasif</option>
      </select>
    </Field>
    {kind === 'departments' && <label className="check-field">
      <input type="checkbox" name="isReception" checked={isReception} onChange={(e) => setIsReception(e.target.checked)} />
      Resepsiyon yedeği olarak ayarla
    </label>}
    {kind === 'categories' && <Field id={prefix + '-primary'} label="Birincil departman">
      <select id={prefix + '-primary'} name="primaryDepartmentId" value={primaryDepartmentId} onChange={(e) => setPrimaryDepartmentId(e.target.value)}>
        <option value="">Eşleme yok (resepsiyon yedeği)</option>
        {departments.filter((d) => d.active || d.id === record?.primaryDepartmentId).map((d) =>
          <option key={d.id} value={d.id}>{d.name}{d.active ? '' : ' (pasif, mevcut eşleme)'}</option>)}
      </select>
    </Field>}
    {state.message && <Feedback kind="error">{state.message}</Feedback>}
    {state.saved && <Feedback kind="success">Kayıt kaydedildi.</Feedback>}
    <Action type="submit" disabled={pending}>{pending ? 'Kaydediliyor…' : record ? 'Değişiklikleri kaydet' : 'Oluştur'}</Action>
  </form>;
}
