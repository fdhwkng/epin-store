export async function requestStore(action, body, timeout=12000) {
  const response=await fetch('/api/store?action='+action,{method:body===undefined?'GET':'POST',headers:{'Content-Type':'application/json'},signal:AbortSignal.timeout(timeout),...(body===undefined?{}:{body:JSON.stringify(body)})});
  const data=await response.json();
  if(!response.ok)throw new Error(data.error||'Server xətası');
  return data;
}
export function getCustomerToken(){
  let token=localStorage.getItem('pinaz_customer_token');
  if(!token){token=crypto.randomUUID();localStorage.setItem('pinaz_customer_token',token);}
  return token;
}
