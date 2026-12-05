import { existsSync,readFileSync,writeFileSync,realpathSync } from 'node:fs';
import { dirname,resolve,sep } from 'node:path';
import { loadEnvFile } from 'node:process';
import { PrismaClient } from '@prisma/client';
import { CommercialError,offerOperator } from './commercial';
import { billingOperator } from './billing';
function outside(p:string){
 const root=realpathSync(resolve(__dirname,'../../..'));
 if(!p||resolve(p)!==p||!existsSync(dirname(p)))throw new CommercialError('Mutlak özel dosya yolu gerekli.');
 const parent=realpathSync(dirname(p));
 if(parent===root||parent.startsWith(root+sep)||existsSync(p)&&realpathSync(p)!==p)throw new CommercialError('Dosya repo dışında olmalı.');
 return p;
}
async function main(){
 if(existsSync('.env'))loadEnvFile('.env');
 const [action,id,email,file]=process.argv.slice(2).filter(x=>x!=='--');
 if(!['leads','draft','target','show','publish','withdraw','cost','costs','billing','bind','period','payment','cancel'].includes(action)||!id||!email)throw new CommercialError('commercial:manage -- ACTION ID OPERATOR_EMAIL [PRIVATE_JSON]');
 const input=['draft','target','cost','bind','period','payment'].includes(action)?JSON.parse(readFileSync(outside(file),'utf8')):null;
 if(action==='publish'&&existsSync(outside(file)))throw new CommercialError('Yeni özel davet dosyası gerekli.');
 const db=new PrismaClient();
 try{
  const result=['billing','bind','period','payment','cancel'].includes(action)?await billingOperator(db,action,id,email,input):await offerOperator(db,action,id,email,input);
  if('token' in result&&typeof result.token==='string'){
   const {token,...safe}=result;
   try{writeFileSync(outside(file),JSON.stringify({key:token})+'\n',{mode:0o600,flag:'wx'});}catch{throw new CommercialError('Sunuldu ancak anahtar dosyası yazılamadı; teklif geri çekilip yeni sürüm oluşturulmalı.');}
   console.log(JSON.stringify(safe));
  }else console.log(JSON.stringify(result));
 }finally{await db.$disconnect();}
}
main().catch(e=>{console.error(e instanceof CommercialError?e.message:'Ticari işlem tamamlanamadı.');process.exitCode=1;});
