'use client';
import { useActionState,useState } from 'react';
import { importOperations,type ImportState } from './actions';
const initial:ImportState={text:''};
export default function ImportForm({hotelId}:{hotelId:string}){
 const [state,action,pending]=useActionState(importOperations,initial);
 const [text,setText]=useState('');
 const canApply=state.text===text&&!!state.previewHash&&!state.applied&&state.rows?.every(r=>r.status!=='INVALID');
 return <form action={action}><input type="hidden" name="hotelId" value={hotelId}/><input type="hidden" name="previewHash" value={state.previewHash??''}/>
  <label htmlFor="file">CSV dosyası (UTF-8)</label><input id="file" type="file" accept=".csv,text/csv" onChange={async e=>{const file=e.target.files?.[0];if(file&&file.size<=60000)setText((await file.text()).replace(/\r\n?/g,'\n'));}}/>
  <label htmlFor="text">Satırlar (room,304 veya department,Kat hizmetleri)</label><textarea id="text" name="text" maxLength={60000} rows={8} value={text} onChange={e=>setText(e.target.value.replace(/\r\n?/g,'\n'))} required/>
  <p>Hatalı veya dosyada yinelenen satırı satır numarasıyla düzeltin, yeniden önizleyin. Mevcut odalar ve kartlar değişmez.</p><button name="intent" value="preview" disabled={pending}>Önizle</button>{canApply&&<button name="intent" value="apply" disabled={pending}>Onayla ve aktar</button>}
  {pending&&<p role="status">İşleniyor…</p>}{state.error&&<p role="alert">{state.error}</p>}
  {state.rows&&state.text===text&&<ul>{state.rows.map(r=><li key={r.line}>{r.line}. {r.kind} · {r.label} · {r.status==='NEW'?'Yeni':r.status==='EXISTING'?'Mevcut':'Hatalı'} — {r.message}</li>)}</ul>}
  {state.applied&&<p role="status">Aktarım tamamlandı: {state.created} yeni kayıt.</p>}</form>;
}
