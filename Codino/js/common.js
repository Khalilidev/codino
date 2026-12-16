export const $=s=>document.querySelector(s)
export const esc=v=>String(v??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]))
export const fa=n=>n.toLocaleString('fa-IR')
export const levels={easy:'آسان',medium:'متوسط',hard:'سخت'}
export const options=(obj,selected)=>Object.entries(obj).map(([v,t])=>`<option value="${esc(v)}" ${v===selected?'selected':''}>${esc(t)}</option>`).join('')
// Only keep short-lived, in-memory snapshots. Job polling and edits always bypass them.
const snapshots=new Map()
export function invalidate(){snapshots.clear()}
export function snapshot(path){
  const cached=snapshots.get(path)
  if(cached && cached.until>performance.now())return cached.promise
  const entry={until:Infinity}
  entry.promise=api(path).then(data=>{
    entry.until=performance.now()+12000
    return data
  },err=>{
    if(snapshots.get(path)===entry)snapshots.delete(path)
    throw err
  })
  snapshots.set(path,entry)
  return entry.promise
}
export async function api(path,data,method=data?'POST':'GET'){
  let r
  try{
    r=await fetch('/api/'+path,{method,headers:{'Content-Type':'application/json','X-Codino':'1'},body:data?JSON.stringify(data):undefined})
  }catch{throw Error('ارتباط با سرور برقرار نشد. اتصال را بررسی کنید.')}
  const result=await r.json().catch(()=>null)
  if(r.status===401||r.status===403||(r.ok && method!=='GET'))invalidate()
  if(!r.ok || result===null)throw Error(result?.detail||'سرور پاسخ معتبر نداد. دوباره تلاش کنید.')
  return result
}
export function notice(message){
  const t=$('#toasts')
  t.textContent=message
  t.hidden=false
  clearTimeout(notice.timer)
  notice.timer=setTimeout(()=>t.hidden=true,6500)
}
export function guard(fn){
  return async e=>{
    e?.preventDefault()
    const b=e?.submitter||e?.currentTarget
    if(b?.tagName==='BUTTON')b.disabled=true
    try{await fn(e)}catch(err){notice(err.message)}
    finally{if(b?.tagName==='BUTTON')b.disabled=false}
  }
}
