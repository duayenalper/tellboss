'use server';
import { redirect } from 'next/navigation';
import { staffApi } from '../api';
export async function manageHotel(form:FormData){
 const operation=String(form.get('operation')??'');
 if(!['transfer','subscription-cancel','closure','offer-accept','billing-request'].includes(operation))redirect('/staff/hotel-management?result=failed');
 const body={hotelId:String(form.get('hotelId')??''),reason:String(form.get('reason')??''),...(['subscription-cancel','billing-request'].includes(operation)?{periodId:String(form.get('periodId')??'')}:{}),...(operation==='billing-request'?{kind:String(form.get('kind')??'')}:{}),...(operation==='offer-accept'?{offerId:String(form.get('offerId')??''),authorized:form.get('authorized')==='on'}:{}),...(operation==='transfer'?{fromUserId:String(form.get('fromUserId')??''),toUserId:String(form.get('toUserId')??'')}:{})};
 const result=await staffApi('hotel-management/'+operation,{method:'POST',body});
 redirect('/staff/hotel-management?result='+(result.ok?'ok':'failed'));
}
