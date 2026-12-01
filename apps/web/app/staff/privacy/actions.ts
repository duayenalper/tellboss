'use server';
import { redirect } from 'next/navigation';
import { staffApi } from '../api';
export async function requestDeletion(form:FormData){
 const result=await staffApi('privacy/deletion',{method:'POST',body:{hotelId:String(form.get('hotelId')??''),requestId:String(form.get('requestId')??'')}});
 redirect('/staff/privacy?result='+(result.ok?'requested':'error'));
}
