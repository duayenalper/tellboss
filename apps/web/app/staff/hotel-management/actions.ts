'use server';
import { redirect } from 'next/navigation';
import { staffApi } from '../api';
export async function manageHotel(form:FormData){
 const operation=form.get('operation')==='transfer'?'transfer':'closure';
 const body={hotelId:String(form.get('hotelId')??''),reason:String(form.get('reason')??''),...(operation==='transfer'?{fromUserId:String(form.get('fromUserId')??''),toUserId:String(form.get('toUserId')??'')}:{})};
 const result=await staffApi('hotel-management/'+operation,{method:'POST',body});
 redirect('/staff/hotel-management?result='+(result.ok?'ok':'failed'));
}
