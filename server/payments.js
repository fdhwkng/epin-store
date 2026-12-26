import { createHash, createHmac, createCipheriv, createDecipheriv, randomBytes, timingSafeEqual } from 'node:crypto';
export const epointReady=()=>!!(process.env.PINAZ_EPOINT_PUBLIC_KEY&&process.env.PINAZ_EPOINT_PRIVATE_KEY);
export const supplierReady=()=>!!process.env.PINAZ_KINGSHOP_API_KEY;
export const siteOrigin=()=>process.env.PINAZ_SITE_ORIGIN||'https://epin-store-zeta.vercel.app';
export const money=n=>Math.round(Number(n)*100)/100;
const err=(message,status=400)=>Object.assign(new Error(message),{status});
const text=(s,max=100)=>String(s??'').trim().slice(0,max);
const key=()=>createHash('sha256').update('pinaz-inventory-v1:'+process.env.PINAZ_SESSION_SECRET).digest();
export function encryptCode(value){
  const iv=randomBytes(12), cipher=createCipheriv('aes-256-gcm',key(),iv);
  const enc=Buffer.concat([cipher.update(value,'utf8'),cipher.final()]);
  return [iv,cipher.getAuthTag(),enc].map(b=>b.toString('base64url')).join('.');
}
export function decryptCode(value){
  const [iv,tag,enc]=String(value).split('.').map(s=>Buffer.from(s,'base64url'));
  const cipher=createDecipheriv('aes-256-gcm',key(),iv);cipher.setAuthTag(tag);
  return Buffer.concat([cipher.update(enc),cipher.final()]).toString('utf8');
}
export const fingerprint=value=>createHmac('sha256',key()).update(value).digest('hex');
const defaults={whatsapp:'',manual:true,epoint:false,supplier:false,mappings:{}};
export async function settings(query){
  const rows=await query('SELECT data::text AS data FROM pinaz_payment_settings WHERE id=1');return {...defaults,...(rows.length?JSON.parse(rows[0].data):{})};
}
export function publicSettings(data){return {whatsapp:data.whatsapp,manual:!!data.manual&&!!data.whatsapp,epoint:!!data.epoint&&epointReady()};}
export function adminSettings(data){return {...data,epointReady:epointReady(),supplierReady:supplierReady(),callbackUrl:siteOrigin()+'/api/store?action=epoint-callback'};}
export function validateSettings(body){
  const phone=String(body.whatsapp||'').replace(/\D/g,'');
  if(phone&&!/^[1-9]\d{7,14}$/.test(phone))throw err('WhatsApp nömrəsini beynəlxalq formatda yazın');
  if(body.epoint&&!epointReady())throw err('Epoint açarları serverdə hələ konfiqurasiya edilməyib');
  if(body.supplier&&!supplierReady())throw err('KingShop açarı serverdə hələ konfiqurasiya edilməyib');
  const mappings={};for(const [id,m] of Object.entries(body.mappings||{}).slice(0,1000)){
    if(!/^[a-z0-9-]+\/[a-z0-9-]+$/.test(id))continue;
    const productId=Number(m.productId),maxUnitCost=Number(m.maxUnitCost),targetField=text(m.targetField,60);
    if(!m.productId&&!m.maxUnitCost)continue;
    if(!Number.isSafeInteger(productId)||productId<1||!Number.isFinite(maxUnitCost)||maxUnitCost<=0||maxUnitCost>100000||targetField&&!/^[a-zA-Z0-9_-]+$/.test(targetField))throw err('Təchizatçı xəritələndirməsini yoxlayın');
    mappings[id]={productId,maxUnitCost:money(maxUnitCost),targetField};
  }
  return {whatsapp:phone,manual:body.manual!==false,epoint:!!body.epoint,supplier:!!body.supplier,mappings};
}
const signEpoint=data=>createHash('sha1').update(process.env.PINAZ_EPOINT_PRIVATE_KEY+data+process.env.PINAZ_EPOINT_PRIVATE_KEY).digest('base64');
export async function createEpointPayment(order){
  if(!epointReady())throw err('Kart ödənişi aktiv deyil',503);
  const url=new URL(siteOrigin());const origin=url.origin;
  const payload={public_key:process.env.PINAZ_EPOINT_PUBLIC_KEY,amount:Number(order.total).toFixed(2),currency:'AZN',language:'az',order_id:order.id.replace(/^#/,''),description:'PinAz '+order.id,success_redirect_url:origin+'/?payment=return',error_redirect_url:origin+'/?payment=return'};
  const data=Buffer.from(JSON.stringify(payload)).toString('base64');
  const response=await fetch('https://epoint.az/api/1/request',{method:'POST',headers:{'Content-Type':'application/x-www-form-urlencoded'},body:new URLSearchParams({data,signature:signEpoint(data)}),signal:AbortSignal.timeout(15000)});
  const result=await response.json();
  if(!response.ok||result.status!=='success'||!result.transaction||!result.redirect_url)throw err('Ödəniş keçidi yaradıla bilmədi. Admin ilə əlaqə saxlayın.',502);
  const link=new URL(result.redirect_url);if(link.protocol!=='https:')throw err('Təhlükəsiz ödəniş keçidi alınmadı',502);
  return {transaction:String(result.transaction),url:link.toString()};
}
export function verifyEpoint(body){
  if(!epointReady())throw err('Ödəniş aktiv deyil',503);
  const data=body.data, signature=body.signature;
  if(typeof data!=='string'||data.length>40000||typeof signature!=='string')throw err('İmza yoxdur',401);
  const a=Buffer.from(signEpoint(data)),b=Buffer.from(signature);
  if(a.length!==b.length||!timingSafeEqual(a,b))throw err('İmza yanlışdır',401);
  const result=JSON.parse(Buffer.from(data,'base64').toString('utf8'));
  if(!result.order_id||!result.transaction)throw err('Ödəniş məlumatı natamamdır');
  return result;
}
const getOrder=async(query,id)=>(await query('SELECT id, data::text AS data,status,payment_confirmed_at::text AS payment_confirmed_at FROM pinaz_orders WHERE id=$1',[id]))[0];
export async function confirmPayment(query,id,source,details={}){
  const row=await getOrder(query,id);if(!row)throw err('Sifariş tapılmadı',404);
  const data=JSON.parse(row.data);
  if(source==='epoint'){
    if(data.paymentMethod!=='epoint'||!data.paymentTransaction||data.paymentTransaction!==String(details.transaction)||Math.round(Number(data.total)*100)!==Math.round(Number(details.amount)*100))throw err('Ödəniş identifikatoru və ya məbləğ uyğun gəlmir',409);
    if(details.currency!=null&&!['AZN','944'].includes(String(details.currency).toUpperCase()))throw err('Valyuta uyğun gəlmir',409);
  }else if(data.paymentMethod==='epoint')throw err('Epoint ödənişi bank təsdiqi ilə qəbul edilir',409);
  if(row.payment_confirmed_at)return;
  if(row.status==='cancelled'||row.status==='completed')throw err('Sifariş artıq bağlanıb',409);
  const patch={paymentState:'confirmed',paymentLabel:source==='epoint'?'Kart ödənişi təsdiqləndi':'Ödəniş admin tərəfindən təsdiqləndi',paymentSource:source};
  await query("UPDATE pinaz_orders SET data=data || $2::jsonb,status='processing',payment_confirmed_at=now(),updated_at=now() WHERE id=$1 AND payment_confirmed_at IS NULL AND status IN ('pending','processing')",[id,JSON.stringify(patch)]);
}
async function lock(query,id){
  return (await query("UPDATE pinaz_orders SET fulfillment_lease=now()+interval '5 minutes' WHERE id=$1 AND payment_confirmed_at IS NOT NULL AND status='processing' AND (fulfillment_lease IS NULL OR fulfillment_lease<now()) RETURNING id",[id])).length>0;
}
async function saveOrderData(query,id,data,status='processing'){
  await query('UPDATE pinaz_orders SET data=$2::jsonb,status=$3,updated_at=now() WHERE id=$1',[id,JSON.stringify(data),status]);
}
async function allocateLocal(query,orderId,n,item){
  const existing=await query('SELECT encrypted_code FROM pinaz_inventory_codes WHERE order_id=$1 AND line_no=$2 ORDER BY id',[orderId,n]);
  if(existing.length===item.quantity)return existing.map(x=>x.encrypted_code);
  if(existing.length)throw err('Qismən ayrılmış kodlar admin yoxlaması tələb edir',409);
  const rows=await query('WITH picked AS (SELECT id FROM pinaz_inventory_codes WHERE product_id=$1 AND package_id=$2 AND order_id IS NULL ORDER BY id LIMIT $3::int FOR UPDATE SKIP LOCKED), claimed AS (UPDATE pinaz_inventory_codes SET order_id=$4,line_no=$5::int WHERE id IN (SELECT id FROM picked) AND (SELECT count(*) FROM picked)=$3::int RETURNING encrypted_code) SELECT encrypted_code FROM claimed',[item.productId,item.packageId,item.quantity,orderId,n]);
  return rows.map(x=>x.encrypted_code);
}
async function king(path,body){
  if(!supplierReady())throw err('Təchizatçı giriş məlumatı yoxdur',503);
  const res=await fetch('https://kingshop.az/api/v1'+path,{method:body?'POST':'GET',headers:{Authorization:'Bearer '+process.env.PINAZ_KINGSHOP_API_KEY,Accept:'application/json',...(body?{'Content-Type':'application/json'}:{})},...(body?{body:JSON.stringify(body)}:{}),signal:AbortSignal.timeout(12000)});
  const p=await res.json();
  if(!res.ok||p.success!==true)throw err('KingShop: '+text(p.code||'request_failed',80),502);
  return p.data;
}
async function fulfillSupplier(item,mapping,id,n,totalRatio){
  let result;
  if(item.supplierNumber)result=await king('/orders/'+encodeURIComponent(item.supplierNumber));
  else{
    const info=await king('/products/'+mapping.productId+'?quantity='+item.quantity+'&lang=az');
    if(info.available===false)throw err('Təchizatçıda məhsul mövcud deyil',409);
    if(item.requiresPlayerId&&info.kind!=='topup'||!item.requiresPlayerId&&info.kind!=='epin')throw err('Təchizatçı məhsul növü uyğun deyil');
    const required=Array.isArray(info.fields)?info.fields.map(f=>typeof f==='string'?f:f.field_name||f.name||f.key).filter(Boolean):[];
    const fields={};
    if(item.requiresPlayerId){
      if(required.length!==1||required[0]!==mapping.targetField||!item.target)throw err('Təchizatçı sahələri əl ilə yoxlanmalıdır');
      fields[mapping.targetField]=item.target;
    }else if(required.length)throw err('Kod məhsulu əlavə sahələr tələb edir');
    const maxTotal=Math.floor(Math.min(mapping.maxUnitCost*item.quantity,item.unitPrice*item.quantity*totalRatio)*100)/100;
    if(maxTotal<=0||!Number.isFinite(Number(info.quote?.total))||Number(info.quote?.total)<=0||Number(info.quote?.total)>maxTotal)throw err('Təchizatçı qiyməti limitdən artıqdır');
    result=await king('/orders',{reference:id.replace(/^#/,'')+'-'+n,product_id:mapping.productId,quantity:item.quantity,fields,max_total:maxTotal});
  }
  item.supplierNumber=String(result.number||item.supplierNumber||'');
  item.supplierStatus=String(result.status||'processing');
  if(result.status==='completed'){
    if(item.requiresPlayerId)item.fulfilled=true;
    else if(Array.isArray(result.codes)&&result.codes.length===item.quantity&&result.codes.every(c=>typeof c==='string'&&c.trim())){item.encryptedPins=result.codes.map(c=>encryptCode(c));item.fulfilled=true;}
    else item.fulfillmentError='Təchizatçı kod sayı uyğun deyil';
  }else if(['refunded','partial'].includes(result.status))item.fulfillmentError='Təchizatçı sifarişi '+result.status+' — admin yoxlamalıdır';
  else item.fulfillmentError='';
}
export async function fulfillOrder(query,id,{allowNewSupplier=false,maxLines=3}={}){
  if(!await lock(query,id))return;
  try{
    const row=await getOrder(query,id);const data=JSON.parse(row.data);
    const config=await settings(query);
    const subtotal=data.items.reduce((s,i)=>s+Number(i.unitPrice)*Number(i.quantity),0);
    const totalRatio=subtotal>0?Math.min(1,Number(data.total)/subtotal):0;
    let processed=0;const deadline=Date.now()+35000;
    const start=Number(data.fulfillmentCursor||0)%data.items.length;
    for(let j=0;j<data.items.length;j++){
      const n=(start+j)%data.items.length;
      const item=data.items[n];if(item.fulfilled||processed>=maxLines||Date.now()>deadline)continue;
      processed++;data.fulfillmentCursor=(n+1)%data.items.length;
      try{
        const mapping=item.supplierMapping||config.mappings[item.productId+'/'+item.packageId];
        if(item.supplierNumber&&mapping){
          await fulfillSupplier(item,mapping,id,n,totalRatio);
        }else if(!item.requiresPlayerId&&item.packageId){
          const allocated=await allocateLocal(query,id,n,item);
          if(allocated.length===item.quantity){item.encryptedPins=allocated;item.fulfilled=true;item.fulfillmentError='';}
          else if(config.supplier&&mapping&&allowNewSupplier){item.supplierMapping=mapping;await saveOrderData(query,id,data);await fulfillSupplier(item,mapping,id,n,totalRatio);}
          else item.fulfillmentError='Hazır e-pin stoku kifayət deyil';
        }else if(config.supplier&&mapping&&allowNewSupplier&&item.packageId){item.supplierMapping=mapping;await saveOrderData(query,id,data);await fulfillSupplier(item,mapping,id,n,totalRatio);}
        else item.fulfillmentError='Əl ilə çatdırılma tələb olunur';
      }catch(e){item.fulfillmentError=text(e.message,160);}
      await saveOrderData(query,id,data);
    }
    if(data.items.every(i=>i.fulfilled))await saveOrderData(query,id,data,'completed');
  }finally{await query('UPDATE pinaz_orders SET fulfillment_lease=NULL WHERE id=$1',[id]);}
}
export function sanitizeOrder(row,{admin=false}={}){
  const data=JSON.parse(row.data);
  const items=data.items.map(i=>{
    const {encryptedPins,supplierMapping,supplierNumber,fulfillmentError,fulfilled,supplierStatus,...rest}=i;
    const pins=row.status==='completed'?(encryptedPins||[]).length?encryptedPins.map(decryptCode):(rest.pins||[]):[];
    return {...rest,pins,...(admin?{supplierNumber,supplierStatus,fulfillmentError,fulfilled:!!fulfilled}:{})};
  });
  const {paymentUrl,paymentTransaction,checkoutKey,fulfillmentCursor,...rest}=data;
  return {...rest,items,id:row.id,status:row.status,paymentState:row.payment_confirmed_at?'confirmed':data.paymentState||'pending',date:new Date(row.created_at).toLocaleString('az-AZ',{timeZone:'Asia/Baku'}),...(admin?{paymentTransaction,paymentSource:data.paymentSource}:{}),...(paymentUrl&&row.status==='pending'?{paymentUrl}:{})};
}
