// Version 1. Die private Website prüft den Zugang vor diesem Handler.
// Keine Zuordnung zum Konto. In der Tabelle steht nur der Hash des Löschcodes.
const answer = (value,status=200) => Response.json(value,{
 status,headers:{'Cache-Control':'private, no-store','X-Content-Type-Options':'nosniff'}
});
const reject = status => answer({ok:false},status);
const receiptPattern = /^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;

export async function gameRequest(request,db){
 if(request.method!=='POST')return reject(405);
 const h=request.headers,origin=h.get('origin');
 if(h.get('x-november')!=='spiel-v1' ||
    (h.has('sec-fetch-site') && h.get('sec-fetch-site')!=='same-origin') ||
    (origin && new URL(request.url).origin!==origin))return reject(403);
 if(h.get('content-type')?.split(';')[0].trim().toLowerCase()!=='application/json')return reject(415);
 if(Number(h.get('content-length'))>512)return reject(413);
 let body;
 try{
  const reader=request.body.getReader(),bytes=new Uint8Array(512);
  let length=0;
  for(;;){
   const {value,done}=await reader.read();
   if(done)break;
   if(length+value.length>512){await reader.cancel();return reject(413)}
   bytes.set(value,length);length+=value.length;
  }
  body=JSON.parse(new TextDecoder().decode(bytes.subarray(0,length)));
 }catch{return reject(400)}
 if(!body||typeof body!=='object'||Array.isArray(body))return reject(400);
 const {action,receipt,codes}=body, keys=Object.keys(body).sort().join(',');
 try{
  if(action==='stats'&&keys==='action'){
   const rows=await db.prepare('SELECT motte,gezeit,halo,COUNT(*) AS n FROM november_runden_v1 GROUP BY motte,gezeit,halo').all();
   // Only marginal counts for each question may leave the server.
   const counts=Array.from({length:3},()=>Array(8).fill(0));
   let total=0;
   for(const {motte,gezeit,halo,n} of rows.results){
    total+=n;
    const r=[motte,gezeit,halo];
    r.forEach((v,i)=>{counts[i][v+(i && (v>>1)===(r[i-1]>>1)?4:0)]+=n});
   }
   return answer({total,counts});
  }
  if(typeof receipt!=='string'||receipt.length!==36||!receiptPattern.test(receipt))return reject(400);
  const bytes=await crypto.subtle.digest('SHA-256',new TextEncoder().encode(receipt.toLowerCase()));
  const id=Array.from(new Uint8Array(bytes),n=>n.toString(16).padStart(2,'0')).join('');
  if(action==='delete'&&keys==='action,receipt'){
   await db.prepare('DELETE FROM november_runden_v1 WHERE receipt=?').bind(id).run();
   return answer({ok:true});
  }
  if(action==='save'&&keys==='action,codes,receipt'&&Array.isArray(codes)&&codes.length===3&&
     codes.every(x=>Number.isInteger(x)&&x>=0&&x<=3)){
   await db.prepare('INSERT INTO november_runden_v1 (receipt,motte,gezeit,halo) VALUES (?,?,?,?) ON CONFLICT(receipt) DO NOTHING').bind(id,...codes).run();
   return answer({ok:true});
  }
  return reject(400);
 }catch{return reject(503)}
}
