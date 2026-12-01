export async function POST(request:Request,{params}:{params:Promise<{action:string}>}){
 const {action}=await params;
 if(!['demo','offer','accept'].includes(action))return Response.json({code:'INVALID_INPUT'},{status:404});
 try{
  const response=await fetch(new URL('/commercial/'+action,process.env.API_URL??'http://127.0.0.1:3001'),{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(await request.json()),cache:'no-store',signal:AbortSignal.timeout(10000)});
  return Response.json(await response.json(),{status:response.status,headers:{'Cache-Control':'no-store'}});
 }catch{return Response.json({code:'DATABASE_UNAVAILABLE'},{status:503,headers:{'Cache-Control':'no-store'}});}
}
