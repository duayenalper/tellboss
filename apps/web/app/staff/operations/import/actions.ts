'use server';
import type { OperationsImportResult } from '@tellboss/contracts';
import { revalidatePath } from 'next/cache';
import { staffApi } from '../../api';
export type ImportState={error?:string;text:string}&Partial<OperationsImportResult>;
export async function importOperations(_:ImportState,form:FormData):Promise<ImportState>{
 const text=String(form.get('text')??'').replace(/\r\n?/g,'\n'),apply=form.get('intent')==='apply';
 const result=await staffApi<OperationsImportResult>('operation-import',{method:'POST',body:{hotelId:String(form.get('hotelId')??''),text,apply,previewHash:String(form.get('previewHash')??'')}});
 if(result.ok&&result.value.applied)revalidatePath('/staff/operations');
 return result.ok?{...result.value,text}:{text,error:'Önizleme veya aktarım başarısız. Tekrar deneyin.'};
}
