'use client';
import { useActionState,useEffect,useState } from 'react';
import { useRouter } from 'next/navigation';
import { openSupportAction } from './actions';

function Intent({hotelId,operationKey,onNew}:{hotelId:string;operationKey:string;onNew:()=>void}){
 const [state,action,pending]=useActionState(openSupportAction,{ok:false,message:''});
 const [kind,setKind]=useState('OUTAGE'),[priority,setPriority]=useState('NORMAL'),[impact,setImpact]=useState('');
 const router=useRouter();
 useEffect(()=>{if(state.ok)router.refresh();},[state.ok,router]);
 return <form action={action}><input type="hidden" name="hotelId" value={hotelId}/><input type="hidden" name="operationKey" value={operationKey}/>
 <label htmlFor="kind">Sorun türü</label><select id="kind" name="kind" value={kind} onChange={e=>setKind(e.target.value)} disabled={pending||state.ok}><option value="OUTAGE">Kesinti</option><option value="WRONG_ROOM">Yanlış odaya yönlendirme</option><option value="ACCESS">Erişim sorunu</option><option value="CHANGE">Değişiklik talebi</option></select>
 <label htmlFor="priority">Etki önceliği (yanıt süresi taahhüdü değil)</label><select id="priority" name="priority" value={priority} onChange={e=>setPriority(e.target.value)} disabled={pending||state.ok}><option value="LOW">Düşük</option><option value="NORMAL">Normal</option><option value="HIGH">Yüksek</option><option value="URGENT">Acil</option></select>
 <label htmlFor="impact">Sorunun etkisi ve açıklaması</label><textarea id="impact" name="impact" value={impact} onChange={e=>setImpact(e.target.value)} disabled={pending||state.ok} required maxLength={1000}/><p>Misafir kişisel verisi, parola veya QR anahtarı yazmayın.</p>
 {state.message&&<p role="status">{state.message}</p>}{state.ok?<button type="button" onClick={onNew}>Yeni bildirim</button>:<button disabled={pending}>{pending?'Kaydediliyor…':'Bildirim oluştur'}</button>}</form>;
}
export default function SupportOpenForm({hotelId,initialKey}:{hotelId:string;initialKey:string}){
 const [key,setKey]=useState(initialKey);
 return <Intent key={key} hotelId={hotelId} operationKey={key} onNew={()=>setKey(crypto.randomUUID())}/>;
}
