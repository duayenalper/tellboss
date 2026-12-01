'use server';
import { redirect } from 'next/navigation';
import { staffApi } from '../../api';
export async function supportAction(form:FormData){
 const action=form.get('action')==='confirm'?'confirm':'open';
 const body={hotelId:String(form.get('hotelId')??''),operationKey:String(form.get('operationKey')??''),...(action==='open'?{kind:form.get('kind'),priority:form.get('priority'),impact:form.get('impact')}:{caseId:form.get('caseId'),expectedVersion:Number(form.get('expectedVersion'))})};
 const result=await staffApi('hotel-management/support/'+action,{method:'POST',body});
 redirect('/staff/hotel-management/support?result='+(result.ok?'ok':result.status===409?'conflict':'failed'));
}

export type SupportOpenState={ok:boolean;message:string};
export async function openSupportAction(_:SupportOpenState,form:FormData):Promise<SupportOpenState>{
 const body={hotelId:String(form.get('hotelId')??''),operationKey:String(form.get('operationKey')??''),kind:form.get('kind'),priority:form.get('priority'),impact:form.get('impact')};
 const result=await staffApi('hotel-management/support/open',{method:'POST',body});
 return {ok:result.ok,message:result.ok?'Bildirim kaydedildi.':result.status===409?'Girdileri ve mevcut bildirimi kontrol edin.':'Onay alınamadı; girdiler korunuyor, aynı gönderimi yeniden deneyin.'};
}
