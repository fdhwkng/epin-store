import { createHash, createHmac, randomBytes, timingSafeEqual } from 'node:crypto';
import { PRODUCTS, SOCIAL_SERVICES } from '../src/data/catalog.js';
import { settings, publicSettings, adminSettings, validateSettings, epointReady, createEpointPayment, verifyEpoint, confirmPayment, fulfillOrder, encryptCode, fingerprint, sanitizeOrder } from '../server/payments.js';

const database = process.env.PINAZ_DATABASE_URL;
const secret = process.env.PINAZ_SESSION_SECRET;
const password = process.env.PINAZ_ADMIN_PASSWORD;
const hash = s => createHash('sha256').update(String(s)).digest('hex');
const sign = s => createHmac('sha256', secret).update(s).digest('hex');
const equal = (a,b) => timingSafeEqual(Buffer.from(hash(a)),Buffer.from(hash(b)));
const statuses = ['pending','processing','completed','cancelled'];
const money = n => Math.round(Number(n)*100)/100;
const safeText = (s,max=180) => String(s ?? '').trim().slice(0,max);
const error = (message,status=400) => Object.assign(new Error(message),{status});
async function query(sql,params=[]){
  if(!database) throw error('Məlumat bazası konfiqurasiya edilməyib',503);
  const url = new URL(database);
  const response = await fetch('https://'+url.hostname+'/sql',{method:'POST',headers:{'Content-Type':'application/json','Neon-Connection-String':database,'Neon-Raw-Text-Output':'true'},body:JSON.stringify({query:sql,params:params.map(x=>x===null?null:String(x))})});
  if(!response.ok) throw error('Məlumat bazası əməliyyatı uğursuz oldu',503);
  return (await response.json()).rows;
}
async function catalog(){
  const rows = await query('SELECT data::text AS data FROM pinaz_catalog WHERE id=1');
  return rows.length ? JSON.parse(rows[0].data) : {products:PRODUCTS,services:SOCIAL_SERVICES};
}
function validateCatalog(input){
  if(!Array.isArray(input?.products)||input.products.length>250||!Array.isArray(input.services)) throw error('Kataloq məlumatları yanlışdır');
  const ids=new Set(), pkgIds=new Set();
  const products=input.products.map(p=>{
    const id=safeText(p.id,80), name=safeText(p.name), category=safeText(p.category,40);
    if(!/^[a-z0-9-]+$/.test(id)||ids.has(id)||!name||!['mobile','pc','subscriptions','software'].includes(category)) throw error('Məhsul ID, ad və kateqoriyasını yoxlayın');
    ids.add(id);
    if(!Array.isArray(p.packages)||!p.packages.length||p.packages.length>100) throw error('Hər məhsulda ən azı bir paket olmalıdır');
    const packages=p.packages.map(k=>{
      const kid=safeText(k.id,80), label=safeText(k.label), price=Number(k.price), oldPrice=Number(k.oldPrice||k.price);
      const stock=k.stock===null||k.stock===''||k.stock===undefined?null:Number(k.stock);
      if(!/^[a-z0-9-]+$/.test(kid)||pkgIds.has(id+':'+kid)||!label||!Number.isFinite(price)||price<=0||price>100000||!Number.isFinite(oldPrice)||oldPrice<0||stock!==null&&(!Number.isSafeInteger(stock)||stock<0)) throw error('Paket məlumatları yanlışdır');
      pkgIds.add(id+':'+kid);return {id:kid,label,price:money(price),oldPrice:money(oldPrice),bonus:safeText(k.bonus),stock};
    });
    return {id,name,category,publisher:safeText(p.publisher),deliveryType:safeText(p.deliveryType),deliveryBadge:safeText(p.deliveryBadge),region:safeText(p.region),requiresPlayerId:!!p.requiresPlayerId,playerIdLabel:safeText(p.playerIdLabel)||'Oyunçu ID',playerIdPlaceholder:safeText(p.playerIdPlaceholder),image:safeText(p.image,500)||'/images/hero-banner.jpg',description:safeText(p.description,1500),rating:Math.max(0,Math.min(5,Number(p.rating)||0)),reviewsCount:Math.max(0,Number(p.reviewsCount)||0),popularRank:Math.max(1,Number(p.popularRank)||100),active:p.active!==false,packages};
  });
  const services=SOCIAL_SERVICES.map(s=>{const e=input.services.find(x=>x.id===s.id); const rate=Number(e?.ratePer1k??s.ratePer1k);if(!Number.isFinite(rate)||rate<=0||rate>100000)throw error('Servis qiyməti yanlışdır');return {...s,ratePer1k:money(rate)}});
  return {products,services};
}
function hasSession(req){
  if(!secret)return false;
  const token=(req.headers.cookie||'').split(';').map(s=>s.trim()).find(s=>s.startsWith('pinaz_admin='))?.split('=')[1];
  if(!token)return false;
  const [payload,signature]=token.split('.');
  return !!signature && Number(payload)>Date.now()&&equal(signature,sign(payload));
}
function customerHash(token){
  if(typeof token!=='string'||!/^[a-f0-9-]{36}$/i.test(token))throw error('Sifariş sessiyası etibarsızdır');
  return hash(token);
}
const orderSelect='SELECT id, data::text AS data,status,created_at::text AS created_at,payment_confirmed_at::text AS payment_confirmed_at FROM pinaz_orders';
const parseOrder=(row,admin=false)=>sanitizeOrder(row,{admin});
function parseBody(req){if(typeof req.body==='string'){try{return JSON.parse(req.body)}catch{return Object.fromEntries(new URLSearchParams(req.body))}}return req.body||{};}
const paidPending = async (rows,max=2)=>{for(const row of rows.filter(r=>r.status==='processing'&&r.payment_confirmed_at).slice(0,max)){try{await fulfillOrder(query,row.id,{allowNewSupplier:true,maxLines:50})}catch{}}};
const inventorySummary=()=>query('SELECT product_id AS "productId",package_id AS "packageId",count(*) FILTER(WHERE order_id IS NULL)::text AS available,count(*) FILTER(WHERE order_id IS NOT NULL)::text AS delivered FROM pinaz_inventory_codes GROUP BY product_id,package_id');
async function startPayment(id,ch){
  const row=(await query(orderSelect+' WHERE id=$1 AND customer_hash=$2',[id,ch]))[0];
  if(!row)throw error('Sifariş tapılmadı',404);const data=JSON.parse(row.data);
  if(row.status!=='pending'||data.paymentMethod!=='epoint'||row.payment_confirmed_at)throw error('Bu sifariş üçün yeni ödəniş başlatmaq olmaz',409);
  const config=await settings(query);if(!config.epoint||!epointReady())throw error('Kart ödənişi aktiv deyil',503);
  if(data.paymentUrl)return {url:data.paymentUrl};
  const locked=await query("UPDATE pinaz_orders SET fulfillment_lease=now()+interval '1 minute' WHERE id=$1 AND (fulfillment_lease IS NULL OR fulfillment_lease<now()) RETURNING id",[id]);
  if(!locked.length)throw error('Ödəniş hazırlanır. Bir az sonra yenidən yoxlayın.',409);
  try{
    const fresh=(await query(orderSelect+' WHERE id=$1',[id]))[0],current=JSON.parse(fresh.data);
    if(current.paymentUrl)return {url:current.paymentUrl};
    const payment=await createEpointPayment({id,total:current.total});
    await query("UPDATE pinaz_orders SET data=data || $2::jsonb,updated_at=now() WHERE id=$1",[id,JSON.stringify({paymentTransaction:payment.transaction,paymentUrl:payment.url})]);
    return {url:payment.url};
  }finally{await query('UPDATE pinaz_orders SET fulfillment_lease=NULL WHERE id=$1',[id]);}
}

export default async function handler(req,res){
  res.setHeader('Cache-Control','no-store');
  res.setHeader('X-Content-Type-Options','nosniff');
  try{
    const action=String(req.query.action||'catalog');
    const body=parseBody(req);
    const method=req.method;
    if(action==='catalog'&&method==='GET'){
      const [data,config]=await Promise.all([catalog(),settings(query)]);return res.json({...data,products:data.products.filter(p=>p.active!==false),payment:publicSettings(config)});
    }
    if(action==='payment-options'&&method==='GET')return res.json(publicSettings(await settings(query)));
    if(action==='epoint-callback'&&method==='POST'){
      const event=verifyEpoint(body);
      if(event.status!=='success')return res.json({ok:true});
      const id='#'+String(event.order_id).replace(/^#/,'');
      await confirmPayment(query,id,'epoint',event);
      try{await fulfillOrder(query,id,{allowNewSupplier:true,maxLines:50})}catch{}
      return res.json({ok:true});
    }
    if(action==='payment-start'&&method==='POST'){
      return res.json(await startPayment(safeText(body.id,40),customerHash(body.token)));
    }
    if(action==='login'&&method==='POST'){
      if(!secret||!password)throw error('Admin girişi konfiqurasiya edilməyib',503);
      const ip=String(req.headers['x-forwarded-for']||req.socket?.remoteAddress||'unknown').split(',')[0].trim();
      const key=hash(ip);
      const attempts=await query("INSERT INTO pinaz_login_limits (key,attempts,expires_at) VALUES ($1,1,now()+interval '15 minutes') ON CONFLICT(key) DO UPDATE SET attempts=CASE WHEN pinaz_login_limits.expires_at<now() THEN 1 ELSE pinaz_login_limits.attempts+1 END,expires_at=CASE WHEN pinaz_login_limits.expires_at<now() THEN now()+interval '15 minutes' ELSE pinaz_login_limits.expires_at END RETURNING attempts::text",[key]);
      if(Number(attempts[0].attempts)>10)throw error('Çox sayda cəhd. 15 dəqiqə sonra yenidən yoxlayın.',429);
      if(typeof body.password!=='string'||!equal(body.password,password))throw error('Parol yanlışdır',401);
      await query('DELETE FROM pinaz_login_limits WHERE key=$1',[key]);
      const expiry=String(Date.now()+8*3600000);res.setHeader('Set-Cookie','pinaz_admin='+expiry+'.'+sign(expiry)+'; Path=/; HttpOnly; Secure; SameSite=Strict; Max-Age=28800');
      return res.json({ok:true});
    }
    if(action==='logout'&&method==='POST'){
      res.setHeader('Set-Cookie','pinaz_admin=; Path=/; HttpOnly; Secure; SameSite=Strict; Max-Age=0');return res.json({ok:true});
    }
    if(action==='orders'&&method==='POST'){
      const ch=customerHash(body.token);
      if(!Array.isArray(body.items)||!body.items.length||body.items.length>50)throw error('Səbət boşdur və ya həddən böyükdür');
      const [data,config]=await Promise.all([catalog(),settings(query)]);
      const paymentMethod=body.paymentMethod==='epoint'?'epoint':'whatsapp';
      if(paymentMethod==='epoint'&&(!config.epoint||!epointReady()))throw error('Kart ödənişi aktiv deyil');
      if(paymentMethod==='whatsapp'&&(!config.manual||!config.whatsapp))throw error('WhatsApp ödənişi aktiv deyil');
      const items=body.items.map(i=>{
        const qty=Number(i.quantity), target=safeText(i.target,500);
        if(!Number.isSafeInteger(qty)||qty<1||qty>100)throw error('Say düzgün deyil');
        const p=data.products.find(x=>x.id===i.productId&&x.active!==false);
        if(p){
          const k=p.packages.find(x=>x.id===i.packageId);
          if(!k||k.stock!==null&&k.stock!==undefined&&k.stock<qty||p.requiresPlayerId&&!target)throw error('Paket, stok və ya oyunçu ID-sini yoxlayın');
          return {productId:p.id,packageId:k.id,title:p.name,subtitle:k.label,unitPrice:k.price,quantity:qty,target,requiresPlayerId:p.requiresPlayerId,pins:[]};
        }
        const s=data.services.find(x=>x.id===i.productId);
        const volume=Number(i.serviceQuantity);
        if(!s||!Number.isSafeInteger(volume)||volume<s.min||volume>s.max||!target||qty!==1)throw error('Servis məlumatları düzgün deyil');
        return {productId:s.id,title:s.name,subtitle:volume.toLocaleString('az-AZ')+' ədəd',unitPrice:money(volume*s.ratePer1k/1000),quantity:1,serviceQuantity:volume,target,pins:[]};
      });
      const total=money(items.reduce((s,i)=>s+i.unitPrice*i.quantity,0)*(body.promoCode==='PINAZ10'?0.9:1));
      const id='#PIN-'+randomBytes(5).toString('hex').toUpperCase();
      if(!Number.isFinite(total)||total<=0||total>100000)throw error('Sifariş məbləği düzgün deyil');
      const payload={items,total,paymentState:'pending',paymentLabel:'Ödəniş gözlənilir',paymentMethod};
      const rows=await query("INSERT INTO pinaz_orders(id,customer_hash,data) VALUES($1,$2,$3::jsonb) RETURNING id,data::text AS data,status,created_at::text AS created_at,payment_confirmed_at::text AS payment_confirmed_at",[id,ch,JSON.stringify(payload)]);
      return res.status(201).json(parseOrder(rows[0]));
    }
    if(action==='my-orders'&&method==='POST'){
      const ch=customerHash(body.token);
      let rows=await query(orderSelect+' WHERE customer_hash=$1 ORDER BY created_at DESC LIMIT 100',[ch]);
      await paidPending(rows,1);
      rows=await query(orderSelect+' WHERE customer_hash=$1 ORDER BY created_at DESC LIMIT 100',[ch]);
      return res.json({orders:rows.map(r=>parseOrder(r)),payment:publicSettings(await settings(query))});
    }
    if(!hasSession(req))throw error('Admin girişi tələb olunur',401);
    if(action==='admin'&&method==='GET'){
      const data=await catalog();const rows=await query(orderSelect+' ORDER BY created_at DESC LIMIT 500');
      return res.json({...data,orders:rows.map(r=>parseOrder(r,true)),payment:adminSettings(await settings(query)),inventory:await inventorySummary()});
    }
    if(action==='payment-settings'&&method==='POST'){
      const config=validateSettings(body);
      await query("INSERT INTO pinaz_payment_settings(id,data) VALUES(1,$1::jsonb) ON CONFLICT(id) DO UPDATE SET data=EXCLUDED.data",[JSON.stringify(config)]);
      return res.json(adminSettings(config));
    }
    if(action==='inventory-add'&&method==='POST'){
      const productId=safeText(body.productId,80),packageId=safeText(body.packageId,80);
      const cat=await catalog(),p=cat.products.find(p=>p.id===productId&&!p.requiresPlayerId);
      if(!p?.packages.some(k=>k.id===packageId))throw error('E-pin məhsulu və paketi seçin');
      if(!Array.isArray(body.codes)||body.codes.length<1||body.codes.length>500)throw error('1–500 kod daxil edin');
      const codes=[...new Set(body.codes.map(x=>safeText(x,500)).filter(Boolean))];
      if(!codes.length)throw error('Kod daxil edin');
      const encoded=codes.map(code=>({encrypted:encryptCode(code),fingerprint:fingerprint(code)}));
      const rows=await query("WITH source AS (SELECT value FROM jsonb_array_elements($3::jsonb)) INSERT INTO pinaz_inventory_codes(product_id,package_id,encrypted_code,fingerprint) SELECT $1,$2,value->>'encrypted',value->>'fingerprint' FROM source ON CONFLICT(fingerprint) DO NOTHING RETURNING id",[productId,packageId,JSON.stringify(encoded)]);
      return res.json({added:rows.length,skipped:codes.length-rows.length,inventory:await inventorySummary()});
    }
    if(action==='payment-approve'&&method==='POST'){
      const id=safeText(body.id,40);await confirmPayment(query,id,'manual');
      await fulfillOrder(query,id,{allowNewSupplier:true,maxLines:50});
      return res.json({ok:true});
    }
    if(action==='fulfillment-refresh'&&method==='POST'){
      const id=safeText(body.id,40);
      await fulfillOrder(query,id,{allowNewSupplier:true,maxLines:50});return res.json({ok:true});
    }
    if(action==='save-catalog'&&method==='POST'){
      const data=validateCatalog(body);
      await query('INSERT INTO pinaz_catalog(id,data) VALUES(1,$1::jsonb) ON CONFLICT(id) DO UPDATE SET data=EXCLUDED.data,updated_at=now()',[JSON.stringify(data)]);
      return res.json(data);
    }
    if(action==='order-status'&&method==='POST'){
      if(!statuses.includes(body.status))throw error('Status düzgün deyil');
      const id=safeText(body.id,40);
      const rows=await query(orderSelect+' WHERE id=$1',[id]);if(!rows.length)throw error('Sifariş tapılmadı',404);
      const row=rows[0], data=JSON.parse(row.data);
      if(row.status==='completed'||row.status==='cancelled')throw error('Bağlanmış sifariş dəyişdirilə bilməz',409);
      if(body.status==='completed'&&!row.payment_confirmed_at)throw error('Əvvəlcə ödənişi təsdiqləyin',409);
      if(row.payment_confirmed_at&&body.status==='cancelled')throw error('Ödənilmiş sifarişin geri qaytarılmasını ayrıca yoxlayın',409);
      if(row.payment_confirmed_at&&body.status==='pending')throw error('Təsdiqlənmiş ödəniş gözləməyə qaytarıla bilməz',409);
      if(body.status==='processing'&&!row.payment_confirmed_at)throw error('Əvvəlcə ödənişi təsdiqləyin',409);
      const locked=await query("UPDATE pinaz_orders SET fulfillment_lease=now()+interval '1 minute' WHERE id=$1 AND (fulfillment_lease IS NULL OR fulfillment_lease<now()) RETURNING id",[id]);
      if(!locked.length)throw error('Çatdırılma prosesi davam edir; bir az sonra yeniləyin',409);
      try{
        const fresh=(await query(orderSelect+' WHERE id=$1',[id]))[0],current=JSON.parse(fresh.data);
        if(fresh.status==='completed'||fresh.status==='cancelled')throw error('Sifariş artıq bağlanıb',409);
        if(fresh.payment_confirmed_at&&['cancelled','pending'].includes(body.status))throw error('Ödənilmiş sifariş dəyişdirilə bilməz',409);
        current.note=safeText(body.note,500);
        if(body.status==='completed'){
          current.items=current.items.map((i,n)=>{
            if(i.fulfilled)return i;
            if(i.supplierNumber)throw error('Təchizatçı sifarişi hələ yoxlanılmalıdır',409);
            if(i.requiresPlayerId||!i.packageId){
              if(body.items?.[n]?.manualDelivered!==true)throw error('Bütün yükləmələrin çatdırıldığını təsdiqləyin');
              return {...i,fulfilled:true,fulfillmentError:''};
            }
            const pins=(body.items?.[n]?.pins||[]).map(p=>safeText(p,500)).filter(Boolean);
            if(pins.length!==i.quantity||new Set(pins).size!==pins.length)throw error('Hər e-pin üçün düzgün sayda unikal kod daxil edin');
            return {...i,encryptedPins:pins.map(encryptCode),pins:[],fulfilled:true,fulfillmentError:''};
          });
        }
        await query('UPDATE pinaz_orders SET status=$2,data=$3::jsonb,updated_at=now() WHERE id=$1',[id,body.status,JSON.stringify(current)]);
      }finally{await query('UPDATE pinaz_orders SET fulfillment_lease=NULL WHERE id=$1',[id]);}
      return res.json({ok:true});
    }
    return res.status(404).json({error:'Əməliyyat tapılmadı'});
  }catch(e){return res.status(e.status||500).json({error:e.status?e.message:'Server xətası'});}
}
