import { createHash, createHmac, randomBytes, timingSafeEqual } from 'node:crypto';
import { PRODUCTS, SOCIAL_SERVICES } from '../src/data/catalog.js';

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
function parseOrder(row){return {...JSON.parse(row.data),id:row.id,status:row.status,date:new Date(row.created_at).toLocaleString('az-AZ',{timeZone:'Asia/Baku'})};}
const orderSelect='SELECT id, data::text AS data,status,created_at::text AS created_at FROM pinaz_orders';
export default async function handler(req,res){
  res.setHeader('Cache-Control','no-store');
  res.setHeader('X-Content-Type-Options','nosniff');
  try{
    const action=String(req.query.action||'catalog');
    const body=typeof req.body==='string'?JSON.parse(req.body):req.body||{};
    const method=req.method;
    if(action==='catalog'&&method==='GET'){
      const data=await catalog();return res.json({...data,products:data.products.filter(p=>p.active!==false)});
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
      const data=await catalog();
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
      const payload={items,total,paymentLabel:'Ödəniş gözlənilir',paymentMethod:safeText(body.paymentMethod,30)};
      const rows=await query("INSERT INTO pinaz_orders(id,customer_hash,data) VALUES($1,$2,$3::jsonb) RETURNING id,data::text AS data,status,created_at::text AS created_at",[id,ch,JSON.stringify(payload)]);
      return res.status(201).json(parseOrder(rows[0]));
    }
    if(action==='my-orders'&&method==='POST'){
      const rows=await query(orderSelect+' WHERE customer_hash=$1 ORDER BY created_at DESC LIMIT 100',[customerHash(body.token)]);
      return res.json({orders:rows.map(parseOrder)});
    }
    if(!hasSession(req))throw error('Admin girişi tələb olunur',401);
    if(action==='admin'&&method==='GET'){
      const data=await catalog();const rows=await query(orderSelect+' ORDER BY created_at DESC LIMIT 500');return res.json({...data,orders:rows.map(parseOrder)});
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
      const data=JSON.parse(rows[0].data);
      data.note=safeText(body.note,500);
      data.paymentLabel=body.status==='completed'?'Əl ilə təsdiqləndi':body.status==='cancelled'?'Ləğv edildi':'Ödəniş gözlənilir';
      if(Array.isArray(body.items)) data.items=data.items.map((i,n)=>({...i,pins:body.status==='completed'&&Array.isArray(body.items[n]?.pins)?body.items[n].pins.map(p=>safeText(p,150)).filter(Boolean).slice(0,i.quantity):body.status==='completed'?i.pins:[]}));
      await query('UPDATE pinaz_orders SET status=$2,data=$3::jsonb,updated_at=now() WHERE id=$1',[id,body.status,JSON.stringify(data)]);
      return res.json({ok:true});
    }
    return res.status(404).json({error:'Əməliyyat tapılmadı'});
  }catch(e){return res.status(e.status||500).json({error:e.status?e.message:'Server xətası'});}
}
