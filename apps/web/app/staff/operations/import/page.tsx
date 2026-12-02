import Link from 'next/link';
import { redirect } from 'next/navigation';
import { staffContext } from '../../api';
import ImportForm from './form';
export const dynamic='force-dynamic';
export default async function ImportPage(){
 const result=await staffContext();if(!result.ok||!result.value.selected||!result.value.permissions.includes('operations.manage'))redirect('/staff');
 return <main className="demo-shell home-shell" key={result.value.selected.hotelId}><Link href="/staff/operations">Operasyon tanımları</Link><h1>Oda ve departman aktarımı</h1><p>{result.value.selected.hotelName}</p><p>Mevcut kayıt ve resepsiyon yedeği değişmez. Hatalı bir satır varsa hiçbir kayıt yazılmaz.</p><ImportForm key={result.value.selected.hotelId} hotelId={result.value.selected.hotelId}/></main>;
}
