'use client';
import Link from 'next/link';
import { useState } from 'react';
export default function DemoRequest(){
 const [status,setStatus]=useState(''),[busy,setBusy]=useState(false);
 return <main className="demo-shell guest-shell"><Link href="/commercial">Tellboss hizmeti</Link><h1>Demo talep et</h1><p>Oteliniz adına iletişim kurulabilmesi için gerekli iş bilgilerini bırakın.</p><form onSubmit={async e=>{e.preventDefault();setBusy(true);setStatus('');const data=Object.fromEntries(new FormData(e.currentTarget));try{const r=await fetch('/commercial/api/demo',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(data)});setStatus(r.ok?'Talebiniz kaydedildi.':'Talep kaydedilemedi, tekrar deneyin.');}catch{setStatus('Talep kaydedilemedi, tekrar deneyin.');}finally{setBusy(false);}}}>
 <label htmlFor="hotel">Otel adı</label><input id="hotel" name="hotelName" required maxLength={150}/><label htmlFor="contact">Yetkili adı</label><input id="contact" name="contactName" required maxLength={150}/><label htmlFor="email">İş e-postası</label><input id="email" name="email" type="email" required maxLength={254}/><p>Bilgiler yalnız demo/teklif amacıyla kullanılır; form ödeme veya üyelik oluşturmaz.</p><button disabled={busy||status==='Talebiniz kaydedildi.'}>{busy?'Gönderiliyor…':'Talebi gönder'}</button></form><p role="status">{status}</p></main>;
}
