'use server';
import { redirect } from 'next/navigation';
import { staffApi } from '../../api';

export async function savePilot(form: FormData) {
  const text=(key:string)=>String(form.get(key)??'');
  const operation=text('operation'), hotelId=text('hotelId');
  if(!['contacts','draft','approve'].includes(operation))redirect('/staff/settings/pilot?result=failed');
  const body=operation==='contacts'?{hotelId,primaryContactUserId:text('primary')||null,backupContactUserId:text('backup')||null,expectedUpdatedAt:text('expectedUpdatedAt')||null}
    :operation==='draft'?{hotelId,expectedVersion:Number(text('version')),floor:text('floor'),roomIds:form.getAll('roomIds').map(String),shiftNames:form.getAll('shiftNames').map(String),
      startsOn:text('startsOn'),endsOn:text('endsOn'),responsibleUserId:text('responsibleUserId')}
    :{hotelId,version:Number(text('version')),authorized:form.get('authorized')==='on'};
  const result=await staffApi('hotel-management/pilot/'+operation,{method:'POST',body});
  if(!result.ok&&result.status===401)redirect('/staff/login');
  if(!result.ok&&result.status===403)redirect('/staff');
  redirect('/staff/settings/pilot?result='+(result.ok?'ok':result.status===409?'conflict':'failed'));
}
