(()=>{var Je=["start","end","process","io","decision"],te={start:"شروع",end:"پایان",process:"پردازش",io:"ورودی/خروجی",decision:"شرط"},Ze=120,ta=240,ea=220;function ee(t){return String(t||"").toLowerCase().replace(/ي/g,"ی").replace(/ك/g,"ک").replace(/\u200c/g," ").replace(/[۰-۹]/g,e=>String(e.charCodeAt(0)-1776)).replace(/\s+/g," ").trim()}function dt(t,e=0){let s=Number.parseInt(t,10);return Number.isFinite(s)?s:e}function ve(t){if(!t||typeof t!="object"||Array.isArray(t))return{graph:null,error:"ساختار فلوچارت معتبر نیست."};let e=t.nodes,s=t.edges===void 0?[]:t.edges;if(!Array.isArray(e)||!Array.isArray(s))return{graph:null,error:"فهرست بلوک‌ها یا اتصال‌ها معتبر نیست."};if(e.length>Ze)return{graph:null,error:"تعداد بلوک‌ها بیش از حد مجاز است."};if(s.length>ta)return{graph:null,error:"تعداد اتصال‌ها بیش از حد مجاز است."};let n=[],a=new Set;for(let f of e){if(!f||typeof f!="object")return{graph:null,error:"یکی از بلوک‌ها معتبر نیست."};let o=String(f.id||"").slice(0,40),c=String(f.type||"");if(!o||a.has(o))return{graph:null,error:"شناسه‌ی بلوک‌ها باید یکتا باشد."};if(!Je.includes(c))return{graph:null,error:"نوع یکی از بلوک‌ها پشتیبانی نمی‌شود."};a.add(o),n.push({id:o,type:c,x:Math.max(-4e3,Math.min(8e3,dt(f.x))),y:Math.max(-4e3,Math.min(8e3,dt(f.y))),text:String(f.text||"").trim().slice(0,ea)})}let l=[],r=new Set;for(let f of s){if(!f||typeof f!="object")return{graph:null,error:"یکی از اتصال‌ها معتبر نیست."};let o=String(f.id||"").slice(0,40),c=String(f.from||""),d=String(f.to||"");if(!o||r.has(o))return{graph:null,error:"شناسه‌ی اتصال‌ها باید یکتا باشد."};if(!a.has(c)||!a.has(d))return{graph:null,error:"یکی از اتصال‌ها به بلوک ناموجود اشاره می‌کند."};if(c===d)return{graph:null,error:"اتصال یک بلوک به خودش مجاز نیست."};r.add(o),l.push({id:o,from:c,to:d,label:String(f.label||"").trim().slice(0,30)})}return{graph:{nodes:n,edges:l},error:null}}function sa(t){let e=new Map(t.nodes.map(a=>[a.id,a])),s=new Map,n=new Map;for(let a of t.edges)s.has(a.from)||s.set(a.from,[]),n.has(a.to)||n.set(a.to,[]),s.get(a.from).push(a),n.get(a.to).push(a);return{nodes:e,outgoing:s,incoming:n}}function kt(t,e){return t.get(e)||[]}function We(t,e){let s=new Set(t),n=[...t];for(;n.length;){let a=n.shift();for(let l of kt(e,a))s.has(l.to)||(s.add(l.to),n.push(l.to))}return s}function Ke(t,e){let l=new Map([...t.keys()].map(f=>[f,0]));function r(f){l.set(f,1);for(let o of kt(e,f)){let c=l.get(o.to);if(c===1||c===0&&r(o.to))return!0}return l.set(f,2),!1}for(let f of t.keys())if(l.get(f)===0&&r(f))return!0;return!1}function aa(t,e){if(!t)return!1;let s=new Map;for(let r of e)s.has(r.from)||s.set(r.from,new Set),s.has(r.to)||s.set(r.to,new Set),s.get(r.from).add(r.to),s.get(r.to).add(r.from);let n=t.keys().next().value,a=new Set([n]),l=[n];for(;l.length;){let r=l.shift();for(let f of s.get(r)||[])a.has(f)||(a.add(f),l.push(f))}return a.size===t.size}function na(t){let e=t.map(a=>ee(a.label));if(e.length<2||e.some(a=>!a)||new Set(e).size<2)return!1;let s=new Set(["بله","yes","true","درست","1"]),n=new Set(["خیر","نه","no","false","نادرست","0"]);return e.some(a=>s.has(a))&&e.some(a=>n.has(a))}function ia(t,e,s,n,a){let l=t.type,r=t.params&&typeof t.params=="object"?t.params:{},f=[...s.values()].filter(d=>d.type==="start"),o=[...s.values()].filter(d=>d.type==="end"),c=[...s.values()].filter(d=>d.type==="decision");if(l==="start_end"){let d=f.length===1&&o.length>=1;return{ok:d,message:d?"":"دقیقاً یک شروع و حداقل یک پایان لازم است."}}if(l==="required_types"){let d=[];for(let[u,v]of Object.entries(r)){if(!Je.includes(u))continue;let b=[...s.values()].filter(g=>g.type===u).length;b<dt(v)&&d.push(`${te[u]}: ${b} از ${v}`)}return{ok:!d.length,message:d.length?`کمبود بلوک‌ها: ${d.join("، ")}`:""}}if(l==="connectivity"){let d=[];f.length||d.push("بلوک شروع ندارد");for(let u of s.values())u.type!=="start"&&!kt(a,u.id).length&&d.push(`«${u.text.slice(0,20)||te[u.type]}» ورودی ندارد`),u.type!=="end"&&!kt(n,u.id).length&&d.push(`«${u.text.slice(0,20)||te[u.type]}» خروجی ندارد`);return{ok:!d.length,message:d.slice(0,4).join("؛ ")}}if(l==="path_start_end"){if(!f.length||!o.length)return{ok:!1,message:"برای بررسی مسیر، شروع و پایان لازم است."};let d=We(f.map(v=>v.id),n),u=o.some(v=>d.has(v.id));return{ok:u,message:u?"":"هیچ مسیری از شروع به پایان نمی‌رسد."}}if(l==="decision_branches"){let d=c.filter(u=>new Set(kt(n,u.id).map(v=>v.to)).size<2);return{ok:!d.length,message:d.length?`این شرط‌ها دو مسیر جدا ندارند: ${d.slice(0,3).map(u=>`«${u.text.slice(0,20)}»`).join("، ")}`:""}}if(l==="decision_labels"){let d=c.filter(u=>!na(kt(n,u.id)));return{ok:!d.length,message:d.length?`مسیرهای این شرط‌ها برچسب بله/خیر ندارند: ${d.slice(0,3).map(u=>`«${u.text.slice(0,20)}»`).join("، ")}`:""}}if(l==="all_branches_end"){if(!o.length)return{ok:!1,message:"بلوک پایان وجود ندارد."};let d=new Set(o.map(v=>v.id)),u=[];for(let v of c)for(let b of kt(n,v.id))[...We([b.to],n)].some(y=>d.has(y))||u.push(`مسیر «${b.label||"بدون برچسب"}» شرط «${v.text.slice(0,16)}»`);return{ok:!u.length,message:u.length?`این مسیرها به پایان نمی‌رسند: ${u.slice(0,3).join("، ")}`:""}}if(l==="has_cycle"){let d=Ke(s,n);return{ok:d,message:d?"":"الگوریتم هیچ حلقه یا مسیر بازگشتی ندارد."}}if(l==="no_cycle"){let d=!Ke(s,n);return{ok:d,message:d?"":"الگوریتم بدون نیاز حلقه دارد؛ مسیر بازگشتی را حذف کنید."}}if(l==="no_orphan"){let d=aa(s,e.edges);return{ok:d,message:d?"":"برخی بلوک‌ها به شبکه‌ی اصلی متصل نیستند."}}if(l==="node_text"){let d=[...s.values()].filter(u=>["process","io","decision"].includes(u.type)&&u.text.trim().length<1);return{ok:!d.length,message:d.length?`این بلوک‌ها متن ندارند: ${d.slice(0,4).map(u=>`«${te[u.type]}»`).join("، ")}`:""}}if(l==="keywords"){let d=ee([...s.values()].map(C=>C.text).join(" ")),u=(Array.isArray(r.any)?r.any:[]).map(ee).filter(Boolean),v=(Array.isArray(r.all)?r.all:[]).map(ee).filter(Boolean),b=Math.max(0,dt(r.min,1)),g=new Set(u.filter(C=>d.includes(C))),y=v.filter(C=>!d.includes(C));if(!y.length&&(u.length?g.size>=b:!0))return{ok:!0,message:""};let q=[];return y.length&&q.push(`واژه‌های غایب: ${y.slice(0,4).join("، ")}`),u.length&&g.size<b&&q.push(`دست‌کم ${b} واژه از مفاهیم کلیدی لازم است.`),{ok:!1,message:q.join(" ")}}if(l==="min_nodes"){let d=dt(r.count,1),u=s.size>=d;return{ok:u,message:u?"":`حداقل ${d} بلوک لازم است (فعلی: ${s.size}).`}}if(l==="max_nodes"){let d=dt(r.count,Ze),u=s.size<=d;return{ok:u,message:u?"":`حداکثر ${d} بلوک مجاز است (فعلی: ${s.size}).`}}return{ok:!0,message:""}}function Qe(t,e,s){let{nodes:n,outgoing:a,incoming:l}=sa(t),r=(e&&Array.isArray(e.criteria)?e.criteria:[]).filter(g=>g&&typeof g=="object"),f=[],o=0,c=0;for(let g of r){let y=Math.max(1,Math.min(20,dt(g.weight,1)));c+=y;let{ok:x,message:q}=ia(g,t,n,a,l);x&&(o+=y),f.push({id:String(g.id||g.type||"criterion").slice(0,40),type:g.type,label:String(g.label||g.type||"معیار").slice(0,120),weight:y,passed:!!x,message:q})}let d=c?Math.round(o*1e3/c)/10:0,u=Math.max(0,Math.min(100,dt(e&&e.pass_score,70))),v=c?Math.round(s*o/c):0,b=f.filter(g=>!g.passed&&g.message).map(g=>g.message);return{score:Math.max(0,Math.min(s,v)),max_score:s,percent:d,passed:d>=u,pass_score:u,criteria:f,errors:b,earned_weight:o,total_weight:c}}var N=window.__CODINO_SNAPSHOT__||{},ra="این قابلیت در این نسخه‌ی نمایشی در دسترس نیست. کد و پیشرفت شما در همین مرورگر ذخیره می‌شود.",R={users:"ca_offline_users_v1",session:"ca_offline_session_v1",flows:"ca_offline_flows_v1",flowsReady:"ca_offline_flows_ready_v1",guestSolved:"ca_guest_solved",guestBookmarks:"ca_guest_bookmarks",user:t=>`ca_offline_user_v1_${t}`},rs={easy:"آسان",medium:"متوسط",hard:"سخت",advanced:"پیشرفته",final:"جامع"},ge=Array.isArray(N.levels)?N.levels:[],at=new Map((N.problems||[]).map(t=>[t.id,t])),Ot=Array.isArray(N.criteria)?N.criteria:[],oa=new Set(Ot.map(t=>t.type));function tt(t,e){try{let s=localStorage.getItem(t);return s?JSON.parse(s):e}catch{return e}}function ut(t,e){try{return localStorage.setItem(t,JSON.stringify(e)),!0}catch{return!1}}function la(t,e=""){try{return localStorage.getItem(t)??e}catch{return e}}function ts(t,e){try{localStorage.setItem(t,e)}catch{}}function J(t){return JSON.parse(JSON.stringify(t))}function Q(){return Math.floor(Date.now()/1e3)}function nt(t,e){return String(t||"").replace(/[\x00-\x08\x0b\x0c\x0e-\x1f]/g,"").trim().slice(0,e)}function S(t,e){return new Response(JSON.stringify(e),{status:t,headers:{"Content-Type":"application/json; charset=utf-8"}})}function $e(t=8){let e=new Uint8Array(t);if(window.crypto?.getRandomValues)window.crypto.getRandomValues(e);else for(let s=0;s<t;s+=1)e[s]=Math.floor(Math.random()*256);return[...e].map(s=>s.toString(16).padStart(2,"0")).join("")}function es(t){let e=2166136261;for(let s=0;s<t.length;s+=1)e^=t.charCodeAt(s),e=Math.imul(e,16777619);return(e>>>0).toString(16).padStart(8,"0").repeat(4)}async function we(t,e){let s=`${e}:${t}`;if(window.crypto?.subtle&&window.TextEncoder)try{let n=await window.crypto.subtle.digest("SHA-256",new TextEncoder().encode(s));return[...new Uint8Array(n)].map(a=>a.toString(16).padStart(2,"0")).join("")}catch{return es(s)}return es(s)}var be=null;function rt(){let t=tt(R.users,null);return t&&typeof t=="object"?t:{}}function os(t){ut(R.users,t)}function ls(t){return Object.values(t).reduce((e,s)=>Math.max(e,Number(s.id)||0),0)+1}async function ca(){let t=rt();if(t.admin?.role==="admin")return;let e=$e(8);t.admin={id:ls(t),username:"admin",display_name:"مدیر Codino",role:"admin",salt:e,pass_hash:await we("admin12345",e),created_at:Q()},os(t)}function da(){tt(R.flowsReady,!1)||(ut(R.flows,J(N.flows||[])),ut(R.flowsReady,!0))}function pa(){return be||(be=(async()=>{da(),await ca()})()),be}function ke(){let t=la(R.session,"");if(!t)return null;let e=rt()[t];return e?{id:e.id,username:e.username,display_name:e.display_name,role:e.role}:null}function pt(){let t=ke();return t?{user:t}:{error:S(401,{error:"برای این کار باید وارد حساب خود شوید."})}}function ua(){let t=ke();return t?t.role!=="admin"?{error:S(403,{error:"این بخش فقط برای مدیر سامانه در دسترس است."})}:{user:t}:{error:S(401,{error:"برای این کار باید وارد حساب خود شوید."})}}function ha(t){return{username:t,solved:{},bookmarks:[],drafts:{},state:null,flowDrafts:{},flowProgress:{},flowAttempts:{},nextAttemptId:1,activity:[],created_at:Q()}}function G(t){let e=R.user(t),s=tt(e,null);if(!s||typeof s!="object"){let n=ha(t);return ut(e,n),n}return s.solved||(s.solved={}),s.bookmarks||(s.bookmarks=[]),s.drafts||(s.drafts={}),s.flowDrafts||(s.flowDrafts={}),s.flowProgress||(s.flowProgress={}),s.flowAttempts||(s.flowAttempts={}),s.nextAttemptId||(s.nextAttemptId=1),s.activity||(s.activity=[]),s}function it(t,e){ut(R.user(t),e)}function fa(t){return G(t).solved||{}}function ma(){let t=tt(R.guestSolved,[]),e={};if(Array.isArray(t))for(let s of t)e[s]=1;return e}function va(){let t=tt(R.guestBookmarks,[]);return new Set(Array.isArray(t)?t:[])}function re(t){return t?fa(t.username):ma()}function ye(t){return t?new Set(G(t.username).bookmarks||[]):va()}function se(t,e,s=null,n=null){t.activity.unshift({kind:e,problem_id:s,detail:n,created_at:Q()}),t.activity=t.activity.slice(0,60)}function ae(t,e,s){let n=e[t.id]||null;return{id:t.id,chapter:t.chapter,title:t.title,difficulty:t.difficulty,difficulty_label:rs[t.difficulty]||t.difficulty,points:t.points,topics:t.topics,languages:t.languages,solved:!!n,solved_at:n,bookmarked:!!s?.has(t.id)}}function ga(t){let e=re(t),s=Se(t),n=St({publishedOnly:!0}),a={};for(let l of N.chapters||[]){if(l.id==="flowchart"){let o=n.filter(c=>s[c.id]?.solved_at).length;a[l.id]={solved:o,total:n.length,percent:n.length?Math.round(o*1e3/n.length)/10:0};continue}let r=(N.problems||[]).filter(o=>o.chapter===l.id),f=r.filter(o=>e[o.id]).length;a[l.id]={solved:f,total:r.length,percent:r.length?Math.round(f*1e3/r.length)/10:0}}return a}function ss(t){let e=0;ge.forEach((l,r)=>{t>=l.threshold&&(e=r)});let s=ge[e]||{threshold:0,name:"تازه‌کار",tagline:""},n=ge[e+1]||null,a=n?Math.round((t-s.threshold)*1e3/(n.threshold-s.threshold))/10:100;return{name:s.name,tagline:s.tagline,index:e,next:n?.name||null,next_points:n?.threshold??null,progress:Math.max(0,Math.min(100,a))}}function Se(t){return t?G(t.username).flowProgress||{}:{}}function xe(t,e={}){return{id:t.id,title:t.title,statement:t.statement,difficulty:t.difficulty,difficulty_label:rs[t.difficulty]||t.difficulty,points:t.points,sort_order:t.sort_order,published:t.published!==!1,active:t.active!==!1,percent:e.percent||0,best_score:e.best_score||0,max_score:e.max_score||t.points,attempts:e.attempts||0,solved:!!e.solved_at,solved_at:e.solved_at||null,last_attempt_at:e.updated_at||null}}function ba(t,e){let s=Se(e)[t.id]||{},n=e&&G(e.username).flowDrafts?.[t.id]||null,a=e?(G(e.username).flowAttempts?.[t.id]||[]).slice(0,10).map(cs):[];return{...xe(t,s),statement:t.statement,spec:t.spec||{},draft:n,history:a}}function cs(t){return{id:t.id,exercise_id:t.exercise_id,score:t.score,max_score:t.max_score,percent:t.percent,passed:!!t.passed,criteria:t.criteria||[],errors:t.errors||[],created_at:t.created_at}}function St({publishedOnly:t=!1,includeInactive:e=!1}={}){let s=tt(R.flows,[]);return(Array.isArray(s)?s:[]).filter(n=>t?n.published!==!1&&n.active!==!1:!0).filter(n=>e?!0:n.active!==!1).sort((n,a)=>n.sort_order-a.sort_order||n.created_at-a.created_at)}function ne(t,e=!1){return St({publishedOnly:e,includeInactive:!e}).find(s=>s.id===t)||null}function as(t){let e=rt(),s=[];for(let a of Object.values(e)){if(a.role!=="student")continue;let l=G(a.username),r=Object.keys(l.solved||{}).length,f=Object.keys(l.solved||{}).reduce((d,u)=>d+(at.get(u)?.points||0),0),o=Object.values(l.flowProgress||{}).filter(d=>d.solved_at),c=o.reduce((d,u)=>d+(u.best_score||0),0);s.push({user_id:a.id,display_name:a.display_name,username:a.username,points:f+c,solved:r,flow_solved:o.length,flow_points:c})}s.sort((a,l)=>l.points-a.points||l.solved-a.solved||l.flow_solved-a.flow_solved||a.user_id-l.user_id);let n=null;return s.forEach((a,l)=>{a.rank=l+1,t&&a.user_id===t.id&&(n=a)}),{entries:s.slice(0,10),total_students:s.length,me:n}}function ns(t){let e=rt(),s=0,n=0,a=0,l=new Set,r=0;for(let f of Object.values(e)){let o=G(f.username),c=o.flowAttempts?.[t]||[];c.length&&l.add(f.username);for(let d of c)s+=1,a+=d.percent||0,d.passed&&(n+=1);o.flowProgress?.[t]?.solved_at&&(r+=1)}return{attempts:s,students:l.size,avg_percent:s?Math.round(a*10/s)/10:0,passed_attempts:n,solved_students:r}}function ya(t){let e=[];for(let s of Object.values(rt())){let n=G(s.username);for(let a of n.flowAttempts?.[t]||[])e.push({id:a.id,score:a.score,max_score:a.max_score,percent:a.percent,passed:!!a.passed,created_at:a.created_at,username:s.username,display_name:s.display_name})}return e.sort((s,n)=>n.created_at-s.created_at).slice(0,80)}function $a(t,e){for(let s of Object.values(rt())){let a=(G(s.username).flowAttempts?.[t]||[]).find(l=>l.id===Number(e));if(a)return{...J(a),username:s.username,display_name:s.display_name,data:a.data||{}}}return null}function wa(t){if(!t||typeof t!="object")return{spec:null,error:"تعریف معیارهای ارزیابی معتبر نیست."};let e=t.criteria;if(!Array.isArray(e)||!e.length)return{spec:null,error:"حداقل یک معیار ارزیابی لازم است."};if(e.length>30)return{spec:null,error:"تعداد معیارها بیش از حد مجاز است."};let s=[];for(let a of e){if(!a||typeof a!="object")return{spec:null,error:"یکی از معیارها معتبر نیست."};let l=String(a.type||"");if(!oa.has(l))return{spec:null,error:`نوع معیار «${l}» پشتیبانی نمی‌شود.`};let r=Number.parseInt(a.weight??1,10);if(!Number.isFinite(r))return{spec:null,error:"وزن معیارها باید عدد باشد."};if(r<1||r>20)return{spec:null,error:"وزن هر معیار باید بین ۱ تا ۲۰ باشد."};let f=a.params&&typeof a.params=="object"?a.params:{},o={};for(let[d,u]of Object.entries(f))if(["io","process","decision","start","end"].includes(d)){let v=Number.parseInt(u,10);if(!Number.isFinite(v))return{spec:null,error:"مقدار تعداد بلوک‌ها معتبر نیست."};o[d]=Math.max(0,Math.min(30,v))}else if(d==="count"){let v=Number.parseInt(u,10);if(!Number.isFinite(v))return{spec:null,error:"تعداد بلوک معتبر نیست."};o[d]=Math.max(0,Math.min(120,v))}else if(d==="min"){let v=Number.parseInt(u,10);if(!Number.isFinite(v))return{spec:null,error:"حداقل تعداد واژه معتبر نیست."};o[d]=Math.max(0,Math.min(20,v))}else if(["any","all"].includes(d)){let v=typeof u=="string"?[u]:u;if(!Array.isArray(v))return{spec:null,error:"فهرست واژه‌های کلیدی معتبر نیست."};o[d]=v.map(b=>nt(b,40)).filter(Boolean).slice(0,20)}let c=Ot.find(d=>d.type===l);s.push({id:nt(a.id||l,40)||l,type:l,label:nt(a.label||c?.label||l,120),weight:r,...Object.keys(o).length?{params:o}:{}})}let n=Number.parseInt(t.pass_score??70,10);return{spec:{pass_score:Math.max(0,Math.min(100,Number.isFinite(n)?n:70)),criteria:s},error:null}}function is(t){let e=nt(t.title,120),s=nt(t.statement,4e3),n=String(t.difficulty||"easy");if(e.length<3)return{payload:null,error:"عنوان تمرین باید حداقل ۳ کاراکتر باشد."};if(s.length<5)return{payload:null,error:"صورت سؤال باید حداقل ۵ کاراکتر باشد."};if(!["easy","medium","hard"].includes(n))return{payload:null,error:"سطح دشواری معتبر نیست."};let a=Number.parseInt(t.points??20,10),l=Number.parseInt(t.sort_order??0,10);if(!Number.isFinite(a)||!Number.isFinite(l))return{payload:null,error:"امتیاز یا ترتیب نمایش معتبر نیست."};if(a<5||a>200)return{payload:null,error:"امتیاز تمرین باید بین ۵ تا ۲۰۰ باشد."};if(l<0||l>9999)return{payload:null,error:"ترتیب نمایش معتبر نیست."};let{spec:r,error:f}=wa(t.spec);if(f)return{payload:null,error:f};let o=nt(t.id||"",40).toLowerCase();return o&&!/^[a-z0-9][a-z0-9_-]{2,39}$/.test(o)?{payload:null,error:"شناسه‌ی تمرین باید با حروف انگلیسی، عدد، خط تیره یا زیرخط باشد."}:{payload:{id:o,title:e,statement:s,difficulty:n,points:a,sort_order:l,published:!!(t.published??!0),active:!!(t.active??!0),spec:r},error:null}}async function xa(t,e,s,n){var r,f;await pa();let a=e.split("/").filter(Boolean).map(o=>{try{return decodeURIComponent(o)}catch{return o}}),l=ke();if(a[0]==="auth"){if(t==="POST"&&a[1]==="register"){let o=nt(n?.username,32).toLowerCase(),c=nt(n?.display_name,40),d=String(n?.password||"");if(!/^[a-z0-9_.-]{3,32}$/.test(o))return S(400,{error:"نام کاربری باید ۳ تا ۳۲ کاراکتر و شامل حروف انگلیسی، عدد، نقطه، خط تیره یا زیرخط باشد."});if(c.length<2)return S(400,{error:"نام نمایشی باید حداقل ۲ کاراکتر باشد."});if(d.length<8)return S(400,{error:"رمز عبور باید حداقل ۸ کاراکتر باشد."});let u=rt();if(u[o])return S(409,{error:"این نام کاربری قبلاً ثبت شده است."});let v=$e(8),b={id:ls(u),username:o,display_name:c,role:"student",salt:v,pass_hash:await we(d,v),created_at:Q()};u[o]=b,os(u);let g=G(o);return se(g,"join",null,"به Codino پیوست"),it(o,g),ts(R.session,o),S(201,{user:{id:b.id,username:o,display_name:c,role:"student"}})}if(t==="POST"&&a[1]==="login"){let o=nt(n?.username,32).toLowerCase(),c=String(n?.password||""),d=rt()[o];if(!d)return S(401,{error:"نام کاربری یا رمز عبور درست نیست."});if(await we(c,d.salt||"")!==d.pass_hash)return S(401,{error:"نام کاربری یا رمز عبور درست نیست."});ts(R.session,o);let v=G(o);return se(v,"login",null,"ورود به حساب"),it(o,v),S(200,{user:{id:d.id,username:o,display_name:d.display_name,role:d.role}})}if(t==="POST"&&a[1]==="logout"){try{localStorage.removeItem(R.session)}catch{}return S(200,{ok:!0})}}if(t==="GET"&&a[0]==="health")return S(200,{status:"offline",offline:!0,execution:!1});if(t==="GET"&&a[0]==="meta"){let o=St({publishedOnly:!0}),c=J(N.meta||{});return c.offline=!0,c.execution_backend="offline",c.flowcharts={...c.flowcharts||{},count:o.length,total_points:o.reduce((d,u)=>d+u.points,0),criteria:Ot},S(200,c)}if(t==="GET"&&a[0]==="chapters"&&a.length===1){let o=ga(l),c=(N.chapters||[]).map(d=>({...J(d),progress:o[d.id]}));return S(200,{chapters:c,stats:N.stats,progress:{solved:Object.values(o).reduce((d,u)=>d+u.solved,0),total:N.stats?.problem_count||N.problems?.length||0}})}if(t==="GET"&&a[0]==="chapters"&&a.length===2){let o=N.chapterDetails?.[a[1]];if(!o)return S(404,{error:"فصل پیدا نشد."});let c=re(l),d=ye(l),u=(N.problems||[]).filter(b=>b.chapter===a[1]),v=u.filter(b=>c[b.id]).length;return S(200,{chapter:J(o.chapter),sections:J(o.sections||[]),examples:J(o.examples||[]),problems:u.map(b=>ae(b,c,d)),progress:{solved:v,total:u.length,percent:u.length?Math.round(v*1e3/u.length)/10:0}})}if(t==="GET"&&a[0]==="problems"&&a.length===1){let o=re(l),c=ye(l),d=nt(s.get("q")||"",80).toLowerCase(),u=s.get("chapter")||"",v=s.get("difficulty")||"",b=s.get("status")||"",g=[];for(let y of N.problems||[]){if(d&&!y.title.toLowerCase().includes(d)&&!y.topics.join(" ").toLowerCase().includes(d)||u&&y.chapter!==u||v&&y.difficulty!==v)continue;let x=!!o[y.id];b==="solved"&&!x||b==="unsolved"&&x||b==="bookmarked"&&!c.has(y.id)||g.push(ae(y,o,c))}return S(200,{problems:g,total:g.length,solved_count:g.filter(y=>y.solved).length})}if(t==="GET"&&a[0]==="problems"&&a.length===2){let o=N.problemDetails?.[a[1]];if(!o)return S(404,{error:"تمرین پیدا نشد."});let c=re(l),d=ye(l),u=J(o.problem);if(u.solved=!!c[u.id],u.solved_at=c[u.id]||null,u.bookmarked=d.has(u.id),u.drafts={},l){let v=G(l.username).drafts||{};for(let b of["py","cpp"]){let g=v[`${u.id}:${b}`];g&&(u.drafts[b]=g)}}return S(200,{problem:u})}if(t==="GET"&&a[0]==="problems"&&a[2]==="solution"){let o=N.solutions?.[a[1]];return o?S(200,o):S(404,{error:"تمرین پیدا نشد."})}if(a[0]==="problems"&&a[2]==="draft"){let o=pt();if(o.error)return o.error;if(!at.has(a[1]))return S(404,{error:"تمرین پیدا نشد."});let c=G(o.user.username);if(t==="GET"){let d=s.get("language")||"py";return S(200,{code:c.drafts?.[`${a[1]}:${d}`]||""})}if(t==="PUT"){let d=n?.language,u=String(n?.code||"");return!["py","cpp"].includes(d)||u.length>12e4?S(400,{error:"درخواست نامعتبر است."}):(c.drafts||(c.drafts={}),c.drafts[`${a[1]}:${d}`]=u,it(o.user.username,c),S(200,{ok:!0}))}}if(t==="POST"&&a[0]==="bookmarks"&&a.length===2){let o=pt();if(o.error)return o.error;if(!at.has(a[1]))return S(404,{error:"تمرین پیدا نشد."});let c=G(o.user.username),d=new Set(c.bookmarks||[]),u=!d.has(a[1]);return u?d.add(a[1]):d.delete(a[1]),c.bookmarks=[...d],se(c,"bookmark",a[1],u?"ذخیره":"حذف از ذخیره‌ها"),it(o.user.username,c),S(200,{bookmarked:u})}if(t==="POST"&&a[0]==="state"){let o=pt();if(o.error)return o.error;let c=G(o.user.username),d=at.has(n?.problem_id)?n.problem_id:null,u=(N.chapters||[]).some(v=>v.id===n?.chapter_id)?n.chapter_id:null;return c.state={problem_id:d,chapter_id:u,last_problem_id:d,last_chapter_id:u,updated_at:Q()},it(o.user.username,c),S(200,{ok:!0})}if(t==="POST"&&a[0]==="sync-guest"){let o=pt();if(o.error)return o.error;let c=G(o.user.username),d=tt(R.guestSolved,[]),u=tt(R.guestBookmarks,[]),v=0;for(let y of Array.isArray(d)?d.slice(0,500):[])at.has(y)&&!c.solved[y]&&(c.solved[y]=Q(),v+=1);let b=new Set(c.bookmarks||[]),g=0;for(let y of Array.isArray(u)?u.slice(0,500):[])at.has(y)&&!b.has(y)&&(b.add(y),g+=1);return c.bookmarks=[...b],v&&se(c,"sync",null,`${v} تمرین از حالت مهمان منتقل شد`),it(o.user.username,c),S(200,{added:v,bookmarks_added:g})}if(t==="GET"&&a[0]==="me"){if(!l)return S(200,{user:null});let o=G(l.username),c=o.solved||{},d=Object.keys(c).reduce((y,x)=>y+(at.get(x)?.points||0),0),u=Object.values(o.flowProgress||{}).filter(y=>y.solved_at),v=u.reduce((y,x)=>y+(x.best_score||0),0),b=St({publishedOnly:!0}).length,g=d+v;return S(200,{user:l,stats:{solved:Object.keys(c).length,points:g,problem_points:d,flow_points:v,flow_solved:u.length,flow_total:b,level:ss(g)},solved:Object.keys(c).sort(),flow_solved:u.map(y=>y.exercise_id).sort(),bookmarks:[...o.bookmarks||[]].sort(),state:o.state||null})}if(t==="GET"&&a[0]==="dashboard"){let o=pt();if(o.error)return o.error;let c=G(o.user.username),d=c.solved||{},u=N.problems?.length||0,v=Object.keys(d),b=v.reduce((w,A)=>w+(at.get(A)?.points||0),0),g=St({publishedOnly:!0}).map(w=>xe(w,c.flowProgress?.[w.id])),y=g.filter(w=>w.solved),x=y.reduce((w,A)=>w+(A.best_score||0),0),q=b+x,C=u+g.length,L=v.length+y.length,j=as(o.user),lt=(N.chapters||[]).map(w=>{let A=(N.problems||[]).filter(V=>V.chapter===w.id),I=A.filter(V=>d[V.id]);return{id:w.id,title:w.title,order:w.order,icon:w.icon,level:w.level,solved:I.length,total:A.length,percent:A.length?Math.round(I.length*1e3/A.length)/10:0,points:I.reduce((V,st)=>V+st.points,0)}}),H=v.map(w=>({problem:at.get(w),at:d[w]})).filter(w=>w.problem).sort((w,A)=>A.at-w.at).slice(0,12).map(({problem:w,at:A})=>({id:w.id,title:w.title,chapter:w.chapter,chapter_title:(N.chapters||[]).find(I=>I.id===w.chapter)?.title||"",difficulty:w.difficulty,points:w.points,solved_at:A})),W=(c.bookmarks||[]).map(w=>at.get(w)).filter(Boolean).map(w=>ae(w,d,new Set([w.id]))),O=[];for(let w of N.chapters||[]){let A=(N.problems||[]).find(I=>I.chapter===w.id&&!d[I.id]);if(A&&O.push(ae(A,d,new Set)),O.length>=4)break}let Z=new Set;for(let w of c.activity||[])w.created_at&&Z.add(new Date(w.created_at*1e3).toISOString().slice(0,10));for(let w of Object.values(d))w&&Z.add(new Date(w*1e3).toISOString().slice(0,10));let yt=0,_=new Date;for(_.setHours(0,0,0,0),Z.has(_.toISOString().slice(0,10))||_.setDate(_.getDate()-1);Z.has(_.toISOString().slice(0,10));)yt+=1,_.setDate(_.getDate()-1);return S(200,{user:o.user,stats:{solved:v.length,unsolved:u-v.length,total:u,percent:u?Math.round(v.length*1e3/u)/10:0,overall_solved:L,overall_total:C,overall_percent:C?Math.round(L*1e3/C)/10:0,rank:j.me?.rank??null,students:j.total_students,points:q,problem_points:b,flow_points:x,flow_solved:y.length,flow_total:g.length,flow_percent:g.length?Math.round(y.length*1e3/g.length)/10:0,level:ss(q),submissions:0,accepted:0,streak:yt,bookmarks:W.length},chapters:lt,recent:[],solved_list:H,bookmarks:W,activity:(c.activity||[]).slice(0,30),state:c.state||null,recommendations:O,flowcharts:g,flow_recommendations:g.filter(w=>!w.solved).slice(0,3),leaderboard:j})}if(t==="GET"&&a[0]==="leaderboard")return S(200,as(l));if(t==="GET"&&a[0]==="flowcharts"&&a[1]==="meta")return S(200,{criteria:Ot,node_types:(N.nodeTypes||[]).map(o=>({type:o.type,label:o.label})),difficulties:[{value:"easy",label:"آسان"},{value:"medium",label:"متوسط"},{value:"hard",label:"سخت"}]});if(t==="GET"&&a[0]==="flowcharts"&&a.length===1){let o=Se(l),c=St({publishedOnly:!0}).map(d=>xe(d,o[d.id]));return S(200,{exercises:c,stats:{total:c.length,solved:c.filter(d=>d.solved).length,points:c.filter(d=>d.solved).reduce((d,u)=>d+(u.best_score||0),0),max_points:c.reduce((d,u)=>d+u.points,0)}})}if(a[0]==="flowcharts"&&a.length>=2&&a[1]!=="meta"){let o=ne(a[1],!0);if(!o)return S(404,{error:"تمرین فلوچارت پیدا نشد."});if(t==="GET"&&a.length===2)return S(200,ba(o,l));if(a[2]==="draft"){let c=pt();if(c.error)return c.error;let d=G(c.user.username);if(t==="GET")return S(200,{data:d.flowDrafts?.[o.id]||null,updated_at:d.flowDrafts?.[o.id]?Q():null});if(t==="PUT"){let{graph:u,error:v}=ve(n?.data);return v?S(400,{error:v}):JSON.stringify(u).length>25e4?S(400,{error:"حجم فلوچارت بیش از حد مجاز است."}):(d.flowDrafts||(d.flowDrafts={}),d.flowDrafts[o.id]=u,it(c.user.username,d),S(200,{ok:!0}))}}if(t==="GET"&&a[2]==="attempts"){let c=pt();if(c.error)return c.error;let d=G(c.user.username);return S(200,{attempts:(d.flowAttempts?.[o.id]||[]).slice(0,20).map(cs)})}if(t==="POST"&&a[2]==="submit"){let c=pt();if(c.error)return c.error;let{graph:d,error:u}=ve(n?.data);if(u)return S(400,{error:u});if(JSON.stringify(d).length>25e4)return S(400,{error:"حجم فلوچارت بیش از حد مجاز است."});let v=Qe(d,o.spec,o.points),b=G(c.user.username),g=b.nextAttemptId||1;b.nextAttemptId=g+1;let y={id:g,exercise_id:o.id,user_id:c.user.id,data:J(d),score:v.score,max_score:v.max_score,percent:v.percent,passed:v.passed,criteria:v.criteria,errors:v.errors,created_at:Q()};b.flowAttempts||(b.flowAttempts={}),(r=b.flowAttempts)[f=o.id]||(r[f]=[]),b.flowAttempts[o.id].unshift(y);let x=b.flowProgress?.[o.id],q={user_id:c.user.id,exercise_id:o.id,best_score:Math.max(x?.best_score||0,v.score),max_score:v.max_score,percent:Math.max(x?.percent||0,v.percent),attempts:(x?.attempts||0)+1,solved_at:x?.solved_at||(v.passed?Q():null),last_attempt_id:g,updated_at:Q()};return b.flowProgress||(b.flowProgress={}),b.flowProgress[o.id]=q,it(c.user.username,b),S(200,{result:v,attempt_id:g,progress:J(q),first_solve:v.passed&&q.attempts===1})}}if(a[0]==="admin"&&a[1]==="flowcharts"){let o=ua();if(o.error)return o.error;if(t==="GET"&&a.length===2){let c=St({includeInactive:!0}).map(d=>({...J(d),stats:ns(d.id)}));return S(200,{exercises:c,criteria:Ot})}if(t==="POST"&&a.length===2){let{payload:c,error:d}=is(n||{});if(d)return S(400,{error:d});if(c.id||(c.id=`flow-${$e(4)}`),ne(c.id))return S(409,{error:"تمرینی با این شناسه از قبل وجود دارد."});let u=Q(),v={...c,created_at:u,updated_at:u},b=tt(R.flows,[]);return b.push(v),ut(R.flows,b),S(201,{exercise:J(v)})}if(a.length===3){let c=ne(a[2]);if(!c)return S(404,{error:"تمرین فلوچارت پیدا نشد."});if(t==="PUT"){let{payload:d,error:u}=is({...c,...n||{}});if(u)return S(400,{error:u});d.id=a[2];let v=tt(R.flows,[]),b=v.findIndex(g=>g.id===a[2]);return v[b]={...v[b],...d,updated_at:Q()},ut(R.flows,v),S(200,{exercise:J(v[b])})}if(t==="DELETE"){let d=tt(R.flows,[]).filter(u=>u.id!==a[2]);ut(R.flows,d);for(let u of Object.values(rt())){let v=G(u.username);delete v.flowDrafts?.[a[2]],delete v.flowProgress?.[a[2]],delete v.flowAttempts?.[a[2]],it(u.username,v)}return S(200,{ok:!0})}}if(t==="GET"&&a.length===4&&a[3]==="submissions"){let c=ne(a[2]);return c?S(200,{exercise:J(c),stats:ns(a[2]),submissions:ya(a[2])}):S(404,{error:"تمرین فلوچارت پیدا نشد."})}if(t==="GET"&&a.length===5&&a[3]==="attempts"){let c=$a(a[2],a[4]);return c?S(200,{attempt:c}):S(404,{error:"این تلاش پیدا نشد."})}}return t==="POST"&&["run","submit"].includes(a[0])?S(503,{error:ra}):S(404,{error:"این مسیر در نسخه‌ی آفلاین پشتیبانی نمی‌شود."})}var ie=window.fetch?window.fetch.bind(window):null;window.fetch=async function(e,s={}){let n;try{n=new URL(typeof e=="string"?e:e.url,window.location.href)}catch{return ie?ie(e,s):S(400,{error:"نشانی نامعتبر"})}let a=n.pathname;if(!a.startsWith("/api/")){let f=a.replace(/^\/[A-Za-z]:\//,"/");f.startsWith("/api/")&&(a=f)}if(!a.startsWith("/api/"))return ie?ie(e,s):S(404,{error:"مسیر پیدا نشد."});let l=String(s.method||e.method||"GET").toUpperCase(),r=null;if(s.body!==void 0&&s.body!==null)try{r=typeof s.body=="string"?JSON.parse(s.body):s.body}catch{r=s.body}try{return await xa(l,a.replace(/^\/api/,""),n.searchParams,r)}catch(f){return console.error("[offline api]",f),S(500,{error:"خطای داخلی در نسخه‌ی آفلاین رخ داد."})}};window.CODINO_OFFLINE=!0;var ka="/api";async function D(t,e={}){let s={credentials:"same-origin",headers:{Accept:"application/json"},...e};s.body!==void 0&&typeof s.body!="string"&&(s.headers["Content-Type"]="application/json",s.body=JSON.stringify(s.body));let n;try{n=await fetch(ka+t,s)}catch{throw new Error("ارتباط با سرور برقرار نشد. اتصال خود را بررسی کنید.")}let a=null;try{a=await n.json()}catch{}if(!n.ok){let l=new Error(a&&a.error||`خطای سرور (${n.status})`);throw l.status=n.status,l.data=a,l}return a}var E={get:t=>D(t),post:(t,e)=>D(t,{method:"POST",body:e}),put:(t,e)=>D(t,{method:"PUT",body:e}),del:t=>D(t,{method:"DELETE"}),me:()=>D("/me"),meta:()=>D("/meta"),chapters:()=>D("/chapters"),chapter:t=>D(`/chapters/${encodeURIComponent(t)}`),problems:(t={})=>{let e=new URLSearchParams;Object.entries(t).forEach(([n,a])=>{a!=null&&a!==""&&e.set(n,a)});let s=e.toString();return D("/problems"+(s?"?"+s:""))},problem:t=>D(`/problems/${encodeURIComponent(t)}`),solution:t=>D(`/problems/${encodeURIComponent(t)}/solution`),run:t=>D("/run",{method:"POST",body:t}),submit:t=>D("/submit",{method:"POST",body:t}),bookmark:t=>D(`/bookmarks/${encodeURIComponent(t)}`,{method:"POST",body:{}}),saveDraft:(t,e,s)=>D(`/problems/${encodeURIComponent(t)}/draft`,{method:"PUT",body:{language:e,code:s}}),state:t=>D("/state",{method:"POST",body:t}),dashboard:()=>D("/dashboard"),flowcharts:()=>D("/flowcharts"),flowchart:t=>D(`/flowcharts/${encodeURIComponent(t)}`),flowMeta:()=>D("/flowcharts/meta"),saveFlowDraft:(t,e)=>D(`/flowcharts/${encodeURIComponent(t)}/draft`,{method:"PUT",body:{data:e}}),flowAttempts:t=>D(`/flowcharts/${encodeURIComponent(t)}/attempts`),submitFlow:(t,e)=>D(`/flowcharts/${encodeURIComponent(t)}/submit`,{method:"POST",body:{data:e}}),adminFlowcharts:()=>D("/admin/flowcharts"),adminCreateFlow:t=>D("/admin/flowcharts",{method:"POST",body:t}),adminUpdateFlow:(t,e)=>D(`/admin/flowcharts/${encodeURIComponent(t)}`,{method:"PUT",body:e}),adminDeleteFlow:t=>D(`/admin/flowcharts/${encodeURIComponent(t)}`,{method:"DELETE"}),adminFlowSubmissions:t=>D(`/admin/flowcharts/${encodeURIComponent(t)}/submissions`),adminFlowAttempt:(t,e)=>D(`/admin/flowcharts/${encodeURIComponent(t)}/attempts/${encodeURIComponent(e)}`),login:(t,e)=>D("/auth/login",{method:"POST",body:{username:t,password:e}}),register:(t,e,s)=>D("/auth/register",{method:"POST",body:{username:t,display_name:e,password:s}}),logout:()=>D("/auth/logout",{method:"POST",body:{}}),syncGuest:t=>D("/sync-guest",{method:"POST",body:t}),health:()=>D("/health")};function Tt(t){return t&&t.message||"خطای نامشخص"}var F={theme:"ca_theme",guestSolved:"ca_guest_solved",guestBookmarks:"ca_guest_bookmarks",draft:(t,e)=>`ca_draft_${t}_${e}`,last:"ca_last_position",language:"ca_language",fontSize:"ca_editor_font",split:"ca_split_ratio"};function zt(t,e){try{let s=localStorage.getItem(t);return s?JSON.parse(s):e}catch{return e}}function _e(t,e){try{localStorage.setItem(t,JSON.stringify(e))}catch{}}function Nt(t,e=""){try{return localStorage.getItem(t)??e}catch{return e}}function jt(t,e){try{localStorage.setItem(t,e)}catch{}}var $={user:null,stats:null,state:null,solved:new Set,bookmarks:new Set,meta:null,ready:!1,listeners:new Set,on(t){return this.listeners.add(t),()=>this.listeners.delete(t)},emit(){this.listeners.forEach(t=>{try{t(this)}catch{}})},get isGuest(){return!this.user},async init(){this.applyTheme();let[t,e]=await Promise.allSettled([E.me(),E.meta()]);return e.status==="fulfilled"&&(this.meta=e.value),t.status==="fulfilled"&&t.value.user?(this.user=t.value.user,this.stats=t.value.stats,this.state=t.value.state,this.solved=new Set(t.value.solved||[]),this.bookmarks=new Set(t.value.bookmarks||[])):this.loadGuest(),this.ready=!0,this.emit(),this},loadGuest(){this.user=null,this.stats=null,this.state=null,this.solved=new Set(zt(F.guestSolved,[])),this.bookmarks=new Set(zt(F.guestBookmarks,[]))},clearGuestProgress(){try{localStorage.removeItem(F.guestSolved),localStorage.removeItem(F.guestBookmarks)}catch{}},setUser(t,e,s,n,a){this.user=t,this.stats=e||null,this.state=a||null,this.solved=new Set(s||[]),this.bookmarks=new Set(n||[]),this.emit()},async refresh(){try{let t=await E.me();t.user?(this.user=t.user,this.stats=t.stats,this.state=t.state,this.solved=new Set(t.solved||[]),this.bookmarks=new Set(t.bookmarks||[])):this.loadGuest()}catch{}this.emit()},guestSolvedList(){return[...this.solved]},markSolved(t){t&&(this.solved.add(t),this.isGuest&&_e(F.guestSolved,[...this.solved]),this.emit())},toggleBookmark(t){return this.bookmarks.has(t)?this.bookmarks.delete(t):this.bookmarks.add(t),this.isGuest&&_e(F.guestBookmarks,[...this.bookmarks]),this.emit(),this.bookmarks.has(t)},isSolved(t){return this.solved.has(t)},isBookmarked(t){return this.bookmarks.has(t)},getDraft(t,e){return Nt(F.draft(t,e),"")},setDraft(t,e,s){jt(F.draft(t,e),s)},clearLocalDraft(t,e){try{localStorage.removeItem(F.draft(t,e))}catch{}},pendingGuest(){return{solved:zt(F.guestSolved,[]),bookmarks:zt(F.guestBookmarks,[])}},lastPosition(){return zt(F.last,null)},setLastPosition(t,e){let s={problem_id:t||null,chapter_id:e||null,at:Date.now()};this.state={...this.state||{},problem_id:s.problem_id,chapter_id:s.chapter_id,last_problem_id:s.problem_id,last_chapter_id:s.chapter_id,at:s.at},_e(F.last,s),this.isGuest||E.state({problem_id:t,chapter_id:e}).catch(()=>{})},get theme(){return Nt(F.theme,"light")},set theme(t){jt(F.theme,t),this.applyTheme(),this.emit()},applyTheme(){document.documentElement.dataset.theme=this.theme;let t=document.querySelector('meta[name="theme-color"]');t&&(t.content=this.theme==="dark"?"#090b1a":"#5b4bff")},toggleTheme(){this.theme=this.theme==="dark"?"light":"dark"},get language(){return Nt(F.language,"py")},set language(t){jt(F.language,t)},get fontSize(){return Number(Nt(F.fontSize,"14"))||14},set fontSize(t){jt(F.fontSize,String(t))},get splitRatio(){return Math.min(.7,Math.max(.3,Number(Nt(F.split,"0.47"))||.47))},set splitRatio(t){jt(F.split,String(t))}};var ds={home:'<path d="M3 10.5 12 3l9 7.5"/><path d="M5 9.5V21h14V9.5"/><path d="M9 21v-6h6v6"/>',path:'<circle cx="6" cy="6" r="2.5"/><circle cx="18" cy="18" r="2.5"/><path d="M8.5 6H14a4 4 0 0 1 0 8H9a4 4 0 0 0 0 8h.5"/>',grid:'<rect x="3" y="3" width="7" height="7" rx="2"/><rect x="14" y="3" width="7" height="7" rx="2"/><rect x="3" y="14" width="7" height="7" rx="2"/><rect x="14" y="14" width="7" height="7" rx="2"/>',dashboard:'<path d="M3 13h8V3H3zM13 21h8V11h-8zM3 21h8v-5H3zM13 8h8V3h-8z"/>',search:'<circle cx="11" cy="11" r="7"/><path d="m20 20-3.5-3.5"/>',check:'<path d="m4.5 12.5 5 5 10-11"/>',checkCircle:'<circle cx="12" cy="12" r="9"/><path d="m8 12 2.7 2.7L16.5 9"/>',circle:'<circle cx="12" cy="12" r="9"/>',bookmark:'<path d="M6 3.5h12a1 1 0 0 1 1 1V21l-7-4.5L5 21V4.5a1 1 0 0 1 1-1Z"/>',code:'<path d="m8 7-5 5 5 5"/><path d="m16 7 5 5-5 5"/><path d="m13.5 4-3 16"/>',play:'<path d="M7 4.5v15l13-7.5z" fill="currentColor" stroke="none"/>',send:'<path d="M21 3 10 14"/><path d="M21 3 14.5 21 10 14 3 9.5z"/>',copy:'<rect x="9" y="9" width="12" height="12" rx="2.5"/><path d="M15 6V5a2 2 0 0 0-2-2H5a2 2 0 0 0-2 2v8a2 2 0 0 0 2 2h1"/>',trash:'<path d="M4 7h16"/><path d="M9 7V4.5h6V7"/><path d="M6 7l1 13.5h10L18 7"/><path d="M10 11v6M14 11v6"/>',save:'<path d="M5 3.5h11l4 4V20a1.5 1.5 0 0 1-1.5 1.5h-13A1.5 1.5 0 0 1 4 20V5a1.5 1.5 0 0 1 1-1.5Z"/><path d="M8 3.5V9h7V3.5"/><path d="M8 21v-6h8v6"/>',refresh:'<path d="M20 11a8 8 0 1 0-2.3 6.4"/><path d="M20 4v7h-7"/>',chevronLeft:'<path d="m14.5 5-7 7 7 7"/>',chevronRight:'<path d="m9.5 5 7 7-7 7"/>',chevronDown:'<path d="m5 9 7 7 7-7"/>',arrowLeft:'<path d="M20 12H4"/><path d="m10 6-6 6 6 6"/>',arrowRight:'<path d="M4 12h16"/><path d="m14 6 6 6-6 6"/>',clock:'<circle cx="12" cy="12" r="9"/><path d="M12 7v5.2l3.2 2"/>',layers:'<path d="m12 3 9 5-9 5-9-5z"/><path d="m3 12 9 5 9-5"/><path d="m3 16 9 5 9-5"/>',sparkles:'<path d="m12 3 1.8 4.7L18.5 9.5l-4.7 1.8L12 16l-1.8-4.7L5.5 9.5l4.7-1.8z"/><path d="m19 15 .9 2.1 2.1.9-2.1.9L19 21l-.9-2.1-2.1-.9 2.1-.9z"/>',trophy:'<path d="M8 4h8v6a4 4 0 0 1-8 0z"/><path d="M8 5H4.5v2A3.5 3.5 0 0 0 8 10.5M16 5h3.5v2A3.5 3.5 0 0 1 16 10.5"/><path d="M12 14v4"/><path d="M8.5 21h7"/>',flame:'<path d="M12 3c.5 3-2.5 4.5-2.5 7.5A2.5 2.5 0 0 0 12 13a2.5 2.5 0 0 0 2.5-2.5c2 1.5 3 3.5 3 5.5a5.5 5.5 0 0 1-11 0C6.5 11 9.5 9 12 3Z"/>',target:'<circle cx="12" cy="12" r="9"/><circle cx="12" cy="12" r="5"/><circle cx="12" cy="12" r="1.4" fill="currentColor"/>',book:'<path d="M4 5.5A2.5 2.5 0 0 1 6.5 3H20v15H6.5A2.5 2.5 0 0 0 4 20.5z"/><path d="M4 20.5A2.5 2.5 0 0 1 6.5 18H20v3H6.5A2.5 2.5 0 0 1 4 20.5Z"/>',terminal:'<rect x="3" y="4" width="18" height="16" rx="2.5"/><path d="m7 9 3 3-3 3M12.5 15H17"/>',warning:'<path d="M12 3 2.8 20h18.4z"/><path d="M12 9v5"/><path d="M12 17.2v.3"/>',info:'<circle cx="12" cy="12" r="9"/><path d="M12 11v5"/><path d="M12 7.8v.3"/>',x:'<path d="M6 6l12 12M18 6 6 18"/>',user:'<circle cx="12" cy="8" r="4"/><path d="M4.5 21a7.5 7.5 0 0 1 15 0"/>',users:'<circle cx="9" cy="8" r="3.5"/><path d="M2.5 20a6.5 6.5 0 0 1 13 0"/><path d="M16 4.8a3.5 3.5 0 0 1 0 6.4M18 14.4a6.5 6.5 0 0 1 3.5 5.6"/>',logout:'<path d="M14 4H6a2 2 0 0 0-2 2v12a2 2 0 0 0 2 2h8"/><path d="M17 8l4 4-4 4"/><path d="M21 12H9"/>',lock:'<rect x="4.5" y="10" width="15" height="11" rx="2.5"/><path d="M8 10V7a4 4 0 0 1 8 0v3"/>',key:'<circle cx="8" cy="15" r="4.5"/><path d="m11.5 11.5 8-8"/><path d="m16 7 2.5 2.5M19 4l2.5 2.5"/>',chart:'<path d="M4 20V4"/><path d="M4 20h16"/><path d="M8 16v-4M12.5 16V8M17 16v-6"/>',lightbulb:'<path d="M9 18h6"/><path d="M10 21h4"/><path d="M12 3a6 6 0 0 0-3.5 10.9c.6.5 1 1.2 1 2h5c0-.8.4-1.5 1-2A6 6 0 0 0 12 3Z"/>',eye:'<path d="M2.5 12S6 5.5 12 5.5 21.5 12 21.5 12 18 18.5 12 18.5 2.5 12 2.5 12Z"/><circle cx="12" cy="12" r="3"/>',eyeOff:'<path d="M4 4l16 16"/><path d="M9.9 5.9A9.6 9.6 0 0 1 12 5.5c6 0 9.5 6.5 9.5 6.5a15 15 0 0 1-3.3 4M6.5 7.6A15.6 15.6 0 0 0 2.5 12S6 18.5 12 18.5c1 0 1.9-.2 2.8-.5"/>',cpu:'<rect x="7" y="7" width="10" height="10" rx="2"/><path d="M10 2.5V5M14 2.5V5M10 19v2.5M14 19v2.5M2.5 10H5M2.5 14H5M19 10h2.5M19 14h2.5"/>',shield:'<path d="M12 3 4.5 6v5.5c0 4.6 3.1 8.2 7.5 9.5 4.4-1.3 7.5-4.9 7.5-9.5V6z"/><path d="m8.8 12 2.2 2.2 4.4-4.4"/>',zap:'<path d="M13 2.5 4.5 13.5H11L10 21.5l8.5-11H12z"/>',menu:'<path d="M4 7h16M4 12h16M4 17h16"/>',flow:'<rect x="8" y="2.5" width="8" height="5" rx="1.5"/><path d="M12 7.5v3"/><path d="m12 10.5 4 4-4 4-4-4z"/><path d="M12 18.5v3"/>',route:'<circle cx="6" cy="19" r="3"/><circle cx="18" cy="5" r="3"/><path d="M9 19h6a3 3 0 0 0 0-6H9a3 3 0 0 1 0-6h3"/>',scale:'<path d="M12 3v18M7 21h10"/><path d="M4 7h16"/><path d="m6.5 7-3 6h6zM17.5 7l-3 6h6z"/>',braces:'<path d="M8 3.5H6.5A2 2 0 0 0 4.5 5.5v4a2.5 2.5 0 0 1-2.5 2.5 2.5 2.5 0 0 1 2.5 2.5v4a2 2 0 0 0 2 2H8"/><path d="M16 3.5h1.5a2 2 0 0 1 2 2v4a2.5 2.5 0 0 0 2.5 2.5 2.5 2.5 0 0 0-2.5 2.5v4a2 2 0 0 1-2 2H16"/>',shuffle:'<path d="M3 7h3.5c1.5 0 2.5.8 3.5 2.2l4 5.6c1 1.4 2 2.2 3.5 2.2H21"/><path d="M3 17h3.5c1.5 0 2.5-.8 3.5-2.2l1.2-1.7M14 9.8l1.5-2.1c1-1.4 2-2.2 3.5-2.2H21"/><path d="m18 4 3 3-3 3M18 14l3 3-3 3"/>',database:'<ellipse cx="12" cy="5.5" rx="8" ry="3"/><path d="M4 5.5v6c0 1.7 3.6 3 8 3s8-1.3 8-3v-6"/><path d="M4 11.5v6c0 1.7 3.6 3 8 3s8-1.3 8-3v-6"/>',compass:'<circle cx="12" cy="12" r="9"/><path d="m15.5 8.5-2 5-5 2 2-5z"/>',history:'<path d="M3.5 12a8.5 8.5 0 1 0 2.6-6.1"/><path d="M3.5 4.5V9H8"/><path d="M12 7.5V12l3.2 2"/>',award:'<circle cx="12" cy="9" r="6"/><path d="m8.5 14-1.5 7 5-2.5 5 2.5-1.5-7"/>',star:'<path d="m12 3 2.8 5.7 6.2.9-4.5 4.4 1 6.2-5.5-3-5.5 3 1-6.2L3 9.6l6.2-.9z"/>',hash:'<path d="M4 9h16M4 15h16M10 3 8 21M16 3l-2 18"/>',plus:'<path d="M12 5v14M5 12h14"/>',undo:'<path d="m9 14-5-5 5-5"/><path d="M4 9h9a6 6 0 0 1 0 12h-1"/>',redo:'<path d="m15 14 5-5-5-5"/><path d="M20 9h-9a6 6 0 0 0 0 12h1"/>',zoomIn:'<circle cx="11" cy="11" r="7"/><path d="m20 20-3.5-3.5M11 8v6M8 11h6"/>',zoomOut:'<circle cx="11" cy="11" r="7"/><path d="m20 20-3.5-3.5M8 11h6"/>',maximize:'<path d="M8 3H5a2 2 0 0 0-2 2v3M16 3h3a2 2 0 0 1 2 2v3M8 21H5a2 2 0 0 1-2-2v-3M16 21h3a2 2 0 0 0 2-2v-3"/>',connect:'<circle cx="6" cy="6" r="2.5"/><circle cx="18" cy="18" r="2.5"/><path d="M8.5 6H14a4 4 0 0 1 0 8H9a4 4 0 0 0 0 8h.5"/>',edit:'<path d="M12 20h9"/><path d="M16.5 3.5a2.1 2.1 0 0 1 3 3L7 19l-4 1 1-4z"/>',settings:'<circle cx="12" cy="12" r="3"/><path d="M19.4 15a1.7 1.7 0 0 0 .3 1.9l.1.1a2 2 0 1 1-2.8 2.8l-.1-.1a1.7 1.7 0 0 0-1.9-.3 1.7 1.7 0 0 0-1 1.5V21a2 2 0 1 1-4 0v-.1a1.7 1.7 0 0 0-1.1-1.5 1.7 1.7 0 0 0-1.9.3l-.1.1a2 2 0 1 1-2.8-2.8l.1-.1a1.7 1.7 0 0 0 .3-1.9 1.7 1.7 0 0 0-1.5-1H3a2 2 0 1 1 0-4h.1a1.7 1.7 0 0 0 1.5-1.1 1.7 1.7 0 0 0-.3-1.9l-.1-.1a2 2 0 1 1 2.8-2.8l.1.1a1.7 1.7 0 0 0 1.9.3H9a1.7 1.7 0 0 0 1-1.5V3a2 2 0 1 1 4 0v.1a1.7 1.7 0 0 0 1 1.5 1.7 1.7 0 0 0 1.9-.3l.1-.1a2 2 0 1 1 2.8 2.8l-.1.1a1.7 1.7 0 0 0-.3 1.9V9a1.7 1.7 0 0 0 1.5 1H21a2 2 0 1 1 0 4h-.1a1.7 1.7 0 0 0-1.5 1z"/>'};function i(t,e=""){let s=ds[t]||ds.circle;return`<svg class="${e}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${s}</svg>`}function m(t){return String(t??"").replaceAll("&","&amp;").replaceAll("<","&lt;").replaceAll(">","&gt;").replaceAll('"',"&quot;").replaceAll("'","&#39;")}var Sa=["۰","۱","۲","۳","۴","۵","۶","۷","۸","۹"];function p(t){return t==null?"—":String(t).replace(/\d/g,e=>Sa[Number(e)])}function Ct(t){if(!t)return"";let e=Math.round((Date.now()-t*1e3)/1e3),s=Math.abs(e),n=new Intl.RelativeTimeFormat("fa",{numeric:"auto"});return s<60?n.format(-e,"second"):s<3600?n.format(-Math.round(e/60),"minute"):s<86400?n.format(-Math.round(e/3600),"hour"):s<86400*30?n.format(-Math.round(e/86400),"day"):Le(t)}function Le(t,e=!1){if(!t)return"";try{return new Intl.DateTimeFormat("fa-IR",{year:"numeric",month:"long",day:"numeric",...e?{hour:"2-digit",minute:"2-digit"}:{}}).format(new Date(t*1e3))}catch{return String(t)}}var Me={easy:"آسان",medium:"متوسط",hard:"سخت",advanced:"پیشرفته",final:"جامع"},Ee={accepted:{label:"پاسخ درست",cls:"ok"},wrong_answer:{label:"پاسخ نادرست",cls:"fail"},runtime_error:{label:"خطای زمان اجرا",cls:"fail"},time_limit:{label:"محدودیت زمان",cls:"fail"},compile_error:{label:"خطای کامپایل",cls:"fail"},skipped:{label:"اجرا نشد",cls:""}};function K(t){return`<span class="diff ${m(t)}">${Me[t]||m(t)}</span>`}var _a=0;function k(t,e="",s="info",n=4200){let a=document.getElementById("toasts");if(!a)return;let l=document.createElement("div");l.className=`toast ${s}`;let r=s==="success"?"checkCircle":s==="error"||s==="warn"?"warning":"info";l.innerHTML=`${i(r)}<div><b>${m(t)}</b>${e?`<span>${m(e)}</span>`:""}</div>`,a.appendChild(l);let f=++_a;l.dataset.id=f;let o=()=>{l.classList.add("out"),setTimeout(()=>l.remove(),220)};l.addEventListener("click",o),setTimeout(o,n)}function et(t,{wide:e=!1,closable:s=!0}={}){let n=document.getElementById("modal-root"),a=document.createElement("div");a.className="modal-backdrop",a.innerHTML=`
    <div class="modal ${e?"wide":""}" role="dialog" aria-modal="true">
      ${s?`<button class="modal-close" aria-label="بستن">${i("x")}</button>`:""}
      ${t}
    </div>`,n.appendChild(a),document.body.classList.add("no-scroll");let l=!1,r=()=>{l||(l=!0,document.body.classList.remove("no-scroll"),a.remove(),document.removeEventListener("keydown",f),o?.())},f=d=>{d.key==="Escape"&&s&&r()};document.addEventListener("keydown",f),a.addEventListener("click",d=>{d.target===a&&s&&r()}),a.querySelector(".modal-close")?.addEventListener("click",r);let o,c=new Promise(d=>{o=d});return setTimeout(()=>{a.querySelector("input, button, textarea, select")?.focus()},30),{el:a.querySelector(".modal"),backdrop:a,close:r,whenClosed:c}}function Bt({title:t,message:e,confirmText:s="تأیید",cancelText:n="انصراف",danger:a=!1}){return new Promise(l=>{let r=et(`
      <h2>${m(t)}</h2>
      <p class="modal-sub">${m(e)}</p>
      <div class="row" style="justify-content:flex-end;margin-top:8px">
        <button class="btn btn-outline" data-act="cancel">${m(n)}</button>
        <button class="btn ${a?"btn-danger":"btn-primary"}" data-act="ok">${m(s)}</button>
      </div>`),f=!1,o=c=>{f||(f=!0,r.close(),l(c))};r.el.querySelector('[data-act="cancel"]').addEventListener("click",()=>o(!1)),r.el.querySelector('[data-act="ok"]').addEventListener("click",()=>o(!0)),r.whenClosed.then(()=>{f||l(!1)})})}async function Gt(t,e="کپی شد"){try{if(navigator.clipboard&&window.isSecureContext)await navigator.clipboard.writeText(t);else{let s=document.createElement("textarea");s.value=t,s.style.cssText="position:fixed;opacity:0;pointer-events:none",document.body.appendChild(s),s.select(),document.execCommand("copy"),s.remove()}return k(e,"","success",2e3),!0}catch{return k("کپی نشد","دسترسی به حافظه موقت مرورگر ممکن نشد.","error"),!1}}function oe(t,e=500){let s=null,n=(...a)=>{clearTimeout(s),s=setTimeout(()=>t(...a),e)};return n.flush=(...a)=>{clearTimeout(s),t(...a)},n.cancel=()=>clearTimeout(s),n}function Rt(t=3,e=150){return Array.from({length:t},()=>`<div class="skeleton" style="height:${e}px;border-radius:18px"></div>`).join("")}function z(t){document.title=t?`${t} | Codino`:"Codino | مسیر یادگیری مبانی برنامه‌نویسی"}function ps(t){return t?`
    <div class="lvl">
      <div class="lvl-head"><span>${m(t.name)}</span><b>${p(t.progress)}٪</b></div>
      <div class="progress"><span style="width:${t.progress}%"></span></div>
      <small>${t.next?`تا سطح «${m(t.next)}»: ${p(t.next_points)} امتیاز`:"به بالاترین سطح رسیده‌اید"}</small>
    </div>`:""}function Y(t){let e=String(t||"");return e.startsWith("flow-")?`#/flowchart/${encodeURIComponent(e)}`:`#/problem/${encodeURIComponent(e)}`}function X(t){return`#/chapter/${encodeURIComponent(t)}`}function ht(t){return`#/flowchart/${encodeURIComponent(t)}`}var La={flowchart:"flow","data-types":"hash",io:"terminal",conditionals:"scale",loops:"refresh",arrays:"grid",functions:"braces","parameter-passing":"shuffle",recursion:"layers",pointers:"target",structures:"database"};function _t(t,e=""){let s=typeof t=="string"?t:t?.id;return i(La[s]||"book",e)}function le(t){return String(t||"؟").trim().slice(0,1).toUpperCase()}var Lt=null;function ft({mode:t="login",reason:e="",onSuccess:s=null}={}){Lt&&(Lt.close(),Lt=null);let n=et(`
    <h2 id="auth-title">${t==="login"?"خوش برگشتی":"ساخت حساب جدید"}</h2>
    <p class="modal-sub" id="auth-sub">${e?m(e):t==="login"?"برای ادامه‌ی مسیر وارد حساب خودت شو.":"پیشرفتت را برای همیشه ذخیره کن."}</p>
    <div class="auth-tabs" role="tablist">
      <button type="button" data-auth-mode="login" class="${t==="login"?"active":""}">ورود</button>
      <button type="button" data-auth-mode="register" class="${t==="register"?"active":""}">ثبت‌نام</button>
    </div>
    <div class="form-error" id="auth-error" hidden></div>
    <form id="auth-form" novalidate>
      <div class="form-field" data-register-only ${t==="login"?"hidden":""}>
        <label for="auth-display">نام نمایشی</label>
        <input id="auth-display" name="display_name" autocomplete="name" placeholder="مثلاً سارا محمدی" maxlength="40">
      </div>
      <div class="form-field">
        <label for="auth-username">نام کاربری</label>
        <input id="auth-username" name="username" autocomplete="username" placeholder="sara" dir="ltr" maxlength="32" required>
        <small>حروف انگلیسی کوچک، عدد، نقطه، خط تیره یا زیرخط — ۳ تا ۳۲ کاراکتر.</small>
      </div>
      <div class="form-field">
        <label for="auth-password">رمز عبور</label>
        <input id="auth-password" name="password" type="password" autocomplete="current-password" placeholder="حداقل ۸ کاراکتر" minlength="8" required dir="ltr">
      </div>
      <button class="btn btn-primary btn-block" type="submit" id="auth-submit">${t==="login"?"ورود به حساب":"ساخت حساب"}</button>
    </form>
    <p class="form-note" id="auth-note">${t==="login"?'حساب نداری؟ <a href="#" data-switch="register">ثبت‌نام کن</a>':'قبلاً ثبت‌نام کرده‌ای؟ <a href="#" data-switch="login">وارد شو</a>'}</p>
  </div>`,{});Lt=n;let a=n.el.querySelector("#auth-error"),l=n.el.querySelector("#auth-form"),r=n.el.querySelector("#auth-submit"),f=n.el.querySelector("[data-register-only]"),o=n.el.querySelector("#auth-title"),c=n.el.querySelector("#auth-sub"),d=n.el.querySelector("#auth-note"),u=n.el.querySelector("#auth-password"),v=t,b=x=>{v=x,n.el.querySelectorAll("[data-auth-mode]").forEach(q=>{q.classList.toggle("active",q.dataset.authMode===x)}),f.hidden=x==="login",o.textContent=x==="login"?"خوش برگشتی":"ساخت حساب جدید",c.textContent=x==="login"?"برای ادامه‌ی مسیر وارد حساب خودت شو.":"پیشرفتت را برای همیشه ذخیره کن.",r.textContent=x==="login"?"ورود به حساب":"ساخت حساب",d.innerHTML=x==="login"?'حساب نداری؟ <a href="#" data-switch="register">ثبت‌نام کن</a>':'قبلاً ثبت‌نام کرده‌ای؟ <a href="#" data-switch="login">وارد شو</a>',u.autocomplete=x==="login"?"current-password":"new-password",a.hidden=!0,g()};function g(){d.querySelector("[data-switch]")?.addEventListener("click",x=>{x.preventDefault(),b(x.currentTarget.dataset.switch)})}g(),n.el.querySelectorAll("[data-auth-mode]").forEach(x=>{x.addEventListener("click",()=>b(x.dataset.authMode))});let y=x=>{a.textContent=x,a.hidden=!1};l.addEventListener("submit",async x=>{x.preventDefault(),a.hidden=!0;let q=l.username.value.trim().toLowerCase(),C=l.password.value,L=l.display_name?.value.trim()||"";if(v==="register"&&L.length<2){y("نام نمایشی باید حداقل ۲ کاراکتر باشد.");return}if(!/^[a-z0-9_.-]{3,32}$/.test(q)){y("نام کاربری باید ۳ تا ۳۲ کاراکتر و فقط شامل حروف انگلیسی کوچک، عدد، نقطه، خط تیره یا زیرخط باشد.");return}if(C.length<8){y("رمز عبور باید حداقل ۸ کاراکتر باشد.");return}let j=$.isGuest?$.pendingGuest():{solved:[],bookmarks:[]};r.classList.add("is-loading"),r.disabled=!0;try{if(v==="login"?await E.login(q,C):await E.register(q,L,C),j.solved.length||j.bookmarks.length)try{await E.syncGuest({solved:j.solved,bookmarks:j.bookmarks}),$.clearGuestProgress()}catch{}if(await $.refresh(),$.isGuest)throw new Error("ورود انجام نشد؛ دوباره تلاش کنید.");n.close(),Lt=null,k(v==="login"?"خوش برگشتی!":"حسابت ساخته شد",v==="login"?`${$.user.display_name}، ادامه بده.`:"از این به بعد پیشرفتت ذخیره می‌شود.","success"),s?.($.user)}catch(lt){y(lt.message||"عملیات انجام نشد."),r.classList.remove("is-loading"),r.disabled=!1}}),n.whenClosed.then(()=>{Lt===n&&(Lt=null)})}async function us(){if($.isGuest)return;let t=$.pendingGuest();if(!(!t.solved.length&&!t.bookmarks.length))try{await E.syncGuest(t),$.clearGuestProgress(),await $.refresh()}catch{}}function Ma(t,e){if(!$.isGuest)return t;let s=new Map;for(let n of e)s.has(n.chapter)||s.set(n.chapter,[]),s.get(n.chapter).push(n.id);return t.map(n=>{let a=s.get(n.id)||[],l=a.filter(r=>$.solved.has(r)).length;return{...n,problem_count:a.length||n.problem_count,progress:{solved:l,total:a.length||n.problem_count,percent:a.length?Math.round(l*1e3/a.length)/10:0}}})}async function Ut(){let[t,e]=await Promise.all([E.chapters(),$.isGuest?E.problems({}).catch(()=>null):Promise.resolve(null)]),s=t.chapters;e&&(s=Ma(s,e.problems));let n=s.reduce((l,r)=>l+r.progress.solved,0),a=s.reduce((l,r)=>l+r.progress.total,0);return{chapters:s,stats:t.stats,progress:{solved:n,total:a,percent:a?Math.round(n*1e3/a)/10:0},allProblems:e?.problems||null}}function hs(t){let e=$.state||$.lastPosition(),s=e?.problem_id||e?.last_problem_id||null,n=e?.chapter_id||e?.last_chapter_id||null;if(s){let l=t.find(r=>r.id===n);return{problemId:s,chapter:l,label:"ادامه از جایی که رها کردی",detail:l?`${l.title} — تمرین ${s}`:`تمرین ${s}`}}let a=t.find(l=>l.progress.percent<100)||t[0];return{problemId:a?.first_problem,chapter:a,label:"شروع مسیر یادگیری",detail:a?`${a.title} — از اولین تمرین`:""}}var Ea=0;function Ce(t=""){let e=`mascot-${++Ea}`;return`<svg class="mascot-svg ${t}" viewBox="0 0 128 128" fill="none" aria-hidden="true" focusable="false">
    <defs>
      <linearGradient id="${e}" x1="38" y1="80" x2="92" y2="113" gradientUnits="userSpaceOnUse">
        <stop stop-color="var(--mascot-body)"/>
        <stop offset="1" stop-color="var(--mascot-body-2)"/>
      </linearGradient>
    </defs>
    <ellipse class="m-shadow" cx="64" cy="119" rx="29" ry="5"/>
    <g class="m-float">
      <ellipse class="m-foot" cx="49" cy="115" rx="9" ry="4.4"/>
      <ellipse class="m-foot" cx="79" cy="115" rx="9" ry="4.4"/>
      <path class="m-arm" d="M41 88c-7 2-12 7-13 13"/>
      <path class="m-arm" d="M87 88c7 2 12 7 13 13"/>
      <path class="m-body" d="M38 84c0-8.5 6.5-14 15-14h22c8.5 0 15 5.5 15 14v13c0 8-6.5 13-15 13H53c-8.5 0-15-5-15-13V84Z" fill="url(#${e})"/>
      <path class="m-scarf" d="M46 84h36v7.5c0 4.2-3.4 6.5-7.5 6.5h-21c-4.1 0-7.5-2.3-7.5-6.5V84Z"/>
      <path class="m-scarf-tail" d="M78 91l7 13 6-3-6-12Z"/>
      <rect class="m-head" x="28" y="27" width="72" height="62" rx="29"/>
      <path class="m-band" d="M31 57c0-21 14-33 33-33s33 12 33 33"/>
      <rect class="m-cup" x="19" y="52" width="13" height="23" rx="6.5"/>
      <rect class="m-cup" x="96" y="52" width="13" height="23" rx="6.5"/>
      <path class="m-mic" d="M102 73c0 10-7 14-16 15"/>
      <circle class="m-mic-dot" cx="84" cy="88" r="3.2"/>
      <ellipse class="m-eye" cx="51" cy="58" rx="4.1" ry="5.3"/>
      <ellipse class="m-eye" cx="77" cy="58" rx="4.1" ry="5.3"/>
      <circle class="m-shine" cx="52.4" cy="56" r="1.3"/>
      <circle class="m-shine" cx="78.4" cy="56" r="1.3"/>
      <circle class="m-blush" cx="39" cy="67" r="4.6"/>
      <circle class="m-blush" cx="89" cy="67" r="4.6"/>
      <path class="m-smile" d="M57 68.5c4.2 4.6 9.8 4.6 14 0"/>
      <path class="m-book" d="M47 96c5.4-3.1 11.6-3.1 17 0 5.4-3.1 11.6-3.1 17 0v12c-5.4-3.1-11.6-3.1-17 0-5.4-3.1-11.6-3.1-17 0V96Z"/>
      <path class="m-book-spine" d="M64 96v12"/>
      <path class="m-book-line" d="M53 100h6M69 100h6M53 103h5M70 103h5"/>
      <circle class="m-spark" cx="105" cy="28" r="2.4"/>
      <circle class="m-spark" cx="22" cy="36" r="1.8"/>
    </g>
  </svg>`}function Ta(t=[]){return t.length?`<div class="mascot-note-links">${t.map(e=>`
    <a class="btn btn-sm ${e.ghost?"btn-ghost":"btn-outline"}" href="${m(e.href)}">
      ${i(e.icon||"arrowLeft")} ${m(e.label)}
    </a>`).join("")}</div>`:""}function ot({title:t="کودی می‌گوید",text:e="",points:s=[],links:n=[],compact:a=!1,className:l=""}={}){return`<div class="mascot-note ${a?"mascot-note-compact":""} ${l}">
    <div class="mascot-note-art" aria-hidden="true">
      ${Ce("mascot-note-svg")}
      <span class="mascot-note-name">کودی</span>
    </div>
    <div class="mascot-note-bubble">
      <b class="mascot-note-title">${m(t)}</b>
      ${e?`<p>${m(e)}</p>`:""}
      ${s.length?`<ul>${s.map(r=>`<li>${i("check")}<span>${m(r)}</span></li>`).join("")}</ul>`:""}
      ${Ta(n)}
    </div>
  </div>`}function Ca(){let t=document.querySelector("#title-text")||document.querySelector(".flow-topbar h1")||document.querySelector(".chapter-hero h1")||document.querySelector("h1");return t?t.textContent.replace(/\s+/g," ").trim().slice(0,64):""}var Te={home:{title:"سلام! من کودی‌ام",intro:"راهنمای کوچک تو در Codino. قرار نیست از اول همه‌چیز را بدانی؛ فقط قدم اول را بردار.",tips:["از «مسیر یادگیری» شروع کن؛ فصل‌ها به ترتیب روی هم ساخته شده‌اند.","در هر فصل اول درس‌نامه، بعد مثال‌ها و بعد تمرین‌ها را ببین.","تمرین‌های فلوچارت هم امتیاز دارند و در داشبورد و رتبه‌بندی حساب می‌شوند."],links:[{href:"#/path",label:"شروع مسیر یادگیری",icon:"route"},{href:"#/chapter/flowchart",label:"فصل فلوچارت",icon:"flow",ghost:!0}]},path:{title:"مسیر را قدم‌به‌قدم برو",intro:"هر فصل روی فصل قبلی سوار می‌شود. اگر جایی گیر کردی، عقب‌تر برنگرد؛ درس‌نامه و مثال‌های همان فصل را دوباره ببین.",tips:["روی فصل‌های ناتمام تمرکز کن؛ نوار پیشرفت هر فصل وضعیتت را نشان می‌دهد.","تمرین‌های آسان را اول حل کن تا مفهوم جا بیفتد.","فصل فلوچارت را جدی بگیر؛ پایه‌ی تفکر الگوریتمی است."],links:[{href:"#/problems",label:"دیدن همه‌ی تمرین‌ها",icon:"grid"}]},chapter:{title:"قبل از حل تمرین",intro:"این فصل را کامل بخوان، مثال‌های حل‌شده را ببین و بعد سراغ تمرین‌ها برو.",tips:["درس‌نامه را تا انتها بخوان؛ جدول‌های مقایسه و اشتباه‌های رایج را رد نکن.","خروجی مثال‌ها را قبل از دیدن جواب حدس بزن.","اگر تمرینی گیر کرد، از تب راهنما استفاده کن؛ اول خودت تلاش کن."]},problems:{title:"تمرین مناسب را پیدا کن",intro:"می‌توانی با جست‌وجو، فصل، زبان یا وضعیت حل‌شدن، تمرین‌ها را فیلتر کنی. از آسان شروع کن.",tips:["تمرین‌های حل‌نشده را علامت بزن و به ترتیب انجام بده.","با دکمه‌ی ذخیره، تمرین‌های مهم را برای بعد نگه دار.","اگر تازه شروع کرده‌ای، فیلتر «آسان» را انتخاب کن."]},problem:{title:"قبل از کدنویسی",intro:"صورت مسئله و نمونه‌ها را با دقت بخوان؛ ورودی و خروجی را روی کاغذ برای یک نمونه‌ی کوچک اجرا کن.",tips:["ورودی دلخواه را در جعبه‌ی stdin بگذار و اول «اجرای کد» را بزن.","اگر پاسخ اشتباه بود، تست‌های ناموفق را ببین و همان حالت را بازسازی کن.","تب راهنما قدم‌به‌قدم جلو می‌رود؛ فقط وقتی گیر کردی بازش کن."]},flowcharts:{title:"کارگاه فلوچارت",intro:"اینجا با بلوک‌های گرافیکی الگوریتم می‌سازی. هر تمرین معیارهای مشخصی دارد و ارزیابی آن قاعده‌محور است.",tips:["برای شروع یک تمرین، روی کارت آن کلیک کن.","همه‌ی تمرین‌ها را می‌توانی چند بار ارزیابی کنی؛ بهترین امتیاز ثبت می‌شود.","مهم‌ترین معیارها: شروع و پایان درست، اتصال کامل و مسیرهای شرطی."]},flowchart:{title:"فلوچارت را این‌طوری بساز",intro:"از بلوک «شروع» آغاز کن، عملیات را به ترتیب وصل کن و با «پایان» تمام کن. برای شرط‌ها دو مسیر بله/خیر بگذار.",tips:["برای اتصال، از نقطه‌ی کناری بلوک مبدأ بکش و روی مقصد رها کن.","هر شرط باید حداقل دو خروجی با برچسب متفاوت داشته باشد.","پیش‌نویس خودکار ذخیره می‌شود؛ لازم نیست نگران از دست رفتن کار باشی.","با ارزیابی، امتیاز و ایرادهای دقیق را ببین و اصلاح کن."],links:[{href:"#/chapter/flowchart",label:"بازگشت به فصل فلوچارت",icon:"arrowRight"}]},dashboard:{title:"پیشرفتت را ببین",intro:"اینجا امتیاز تمرین‌های کدنویسی و فلوچارت‌ها یک‌جا حساب می‌شوند. رتبه هم بر اساس همین امتیازهاست.",tips:["نوار پیشرفت هر فصل نشان می‌دهد کجا عقب‌تری.","امتیاز فلوچارت فقط یک بار برای بهترین نتیجه ثبت می‌شود.","با دیدن تاریخچه‌ی ارسال‌ها می‌فهمی کدام تمرین را باید دوباره کار کنی."]},admin:{title:"مدیریت تمرین‌های فلوچارت",intro:"از اینجا تمرین بساز، معیارهای وزن‌دار را تنظیم کن و پاسخ دانشجوها را ببین.",tips:["مجموع وزن معیارها باید دقیق و قابل فهم باشد.","تمرین را فقط وقتی آماده است «منتشرشده» کن.","برای بررسی کیفیت، پیش‌نمایش تمرین و ارسال‌های دانشجوها را ببین."]},about:{title:"درباره‌ی Codino",intro:"Codino یک مسیر فارسی برای یادگیری مبانی برنامه‌نویسی است: درس، مثال، تمرین، اجرای واقعی کد و کارگاه فلوچارت.",tips:["نسخه‌ی کامل، اجرای واقعی کد و داوری خودکار دارد.","نسخه‌ی نمایشی هم بدون نصب، برای مرور و تمرین در دسترس است.","طراحی و توسعه توسط نرگس عیدانی انجام شده است."]},notfound:{title:"این صفحه را پیدا نکردم",intro:"شاید نشانی اشتباه باشد یا صفحه جابه‌جا شده باشد. از صفحه‌ی اصلی دوباره شروع کن.",tips:["از منوی بالا به خانه یا مسیر یادگیری برو."],links:[{href:"#/",label:"صفحه‌ی اصلی",icon:"home"}]}};function Aa(){let t=document.body.dataset.page||"home",e=Ca(),s=Te[t]||Te.home;t==="chapter"&&e&&e.includes("فلوچارت")&&(s=Te.flowcharts);let a=["chapter","problem","flowchart"].includes(t)&&e?e:s.title;return{...s,title:a}}var Ae=!1,Mt=!1,ce=0;function qe(){let t=document.getElementById("guide-panel"),e=document.getElementById("guide-body");if(!t||!e)return;let s=Aa(),n=s.tips||[];if(n.length>1){let a=n.map((l,r)=>n[(r+ce)%n.length]);s.tips=a}e.innerHTML=`
    <span class="guide-kicker">${i("sparkles")} راهنمای صفحه</span>
    <h3>${m(s.title)}</h3>
    <p class="guide-intro">${m(s.intro)}</p>
    <ul class="guide-tips">
      ${(s.tips||[]).map(a=>`<li>${i("checkCircle")}<span>${m(a)}</span></li>`).join("")}
    </ul>
    ${(s.links||[]).length?`<div class="guide-links">${s.links.map(a=>`
      <a class="btn btn-sm ${a.ghost?"btn-ghost":"btn-outline"}" href="${m(a.href)}">
        ${i(a.icon||"arrowLeft")} ${m(a.label)}
      </a>`).join("")}</div>`:""}
    <div class="guide-foot">
      <span>${i("lightbulb")} هر وقت گیر کردی، همین‌جام.</span>
      ${n.length>1?`<button class="btn btn-sm btn-ghost" id="guide-next">${i("refresh")} نکته‌ی بعدی</button>`:""}
    </div>`,e.querySelector("#guide-next")?.addEventListener("click",()=>{ce=(ce+1)%n.length,qe()}),e.querySelectorAll("a").forEach(a=>a.addEventListener("click",At))}function qa(){let t=document.getElementById("guide-panel"),e=document.getElementById("guide-fab");!t||!e||(Mt=!0,qe(),t.hidden=!1,e.setAttribute("aria-expanded","true"),e.classList.add("active"),document.body.classList.add("guide-open"))}function At(){let t=document.getElementById("guide-panel"),e=document.getElementById("guide-fab");!t||!e||(Mt=!1,t.hidden=!0,e.setAttribute("aria-expanded","false"),e.classList.remove("active"),document.body.classList.remove("guide-open"))}function fs(){let t=document.getElementById("guide-root");if(!t||Ae)return;Ae=!0,t.innerHTML=`
    <button class="guide-fab" id="guide-fab" type="button" aria-expanded="false" aria-controls="guide-panel" aria-label="باز کردن راهنمای Codino">
      <span class="guide-fab-art" aria-hidden="true">${Ce("guide-fab-svg")}</span>
      <span class="guide-fab-text"><b>راهنما</b><small>کودی کنارته</small></span>
      <span class="guide-fab-badge" aria-hidden="true">${i("sparkles")}</span>
    </button>
    <section class="guide-panel" id="guide-panel" hidden aria-label="راهنمای Codino">
      <div class="guide-panel-head">
        <span class="guide-panel-avatar" aria-hidden="true">${Ce("guide-panel-svg")}</span>
        <div class="guide-panel-id"><b>کودی</b><small>راهنمای Codino</small></div>
        <button class="guide-close" id="guide-close" type="button" aria-label="بستن راهنما">${i("x")}</button>
      </div>
      <div class="guide-panel-body" id="guide-body"></div>
    </section>`;let e=document.getElementById("guide-fab");e.addEventListener("click",()=>{Mt?At():qa()}),document.getElementById("guide-close")?.addEventListener("click",At),document.addEventListener("click",s=>{!Mt||document.getElementById("guide-panel")?.contains(s.target)||e.contains(s.target)||At()}),document.addEventListener("keydown",s=>{s.key==="Escape"&&Mt&&At()})}function ms(){Ae&&Mt&&(ce=0,qe())}function vs(){Mt&&At()}var Ia=`<span class="c"># مجموع اعداد ۱ تا n</span>
n = <span class="f">int</span>(<span class="f">input</span>())
total = <span class="n">0</span>
<span class="k">for</span> i <span class="k">in</span> <span class="f">range</span>(<span class="n">1</span>, n + <span class="n">1</span>):
    total += i
<span class="f">print</span>(total)`;function Pa(t){let e=t.progress||{solved:0,total:t.problem_count,percent:0};return`
    <a class="card card-hover ch-card" href="${X(t.id)}">
      <span class="ch-num">${p(t.order)}</span>
      <div class="ch-card-top">
        <span class="ch-ico">${i({flow:"flow","data-types":"hash",io:"terminal",conditionals:"scale",loops:"refresh",arrays:"grid",functions:"braces","parameter-passing":"shuffle",recursion:"layers",pointers:"target",structures:"database"}[t.id]||"book")}</span>
        <div><h3>${m(t.title)}</h3><p class="ch-sub">${m(t.subtitle||"")}</p></div>
      </div>
      <p class="ch-desc">${m(t.description||"")}</p>
      <div class="ch-meta">
        <span>${i("book")}${p(t.problem_count)} تمرین</span>
        <span>${i("clock")}${p(t.minutes)} دقیقه</span>
      </div>
      <div class="progress"><span style="width:${e.percent}%"></span></div>
      <div class="ch-card-foot"><span>${e.solved?`${p(e.solved)} از ${p(e.total)} حل شده`:"شروع نشده"}</span><b>${p(e.percent)}٪</b></div>
    </a>`}function gs(t,e){let s=e.stats||{},n=e.chapters,a=s.problem_count||n.reduce((r,f)=>r+f.problem_count,0),l=s.test_count||397;t.innerHTML=`
    <section class="hero">
      <div class="shell hero-grid">
        <div class="hero-copy">
          <span class="eyebrow">${i("sparkles")} یادگیری تعاملی مبانی برنامه‌نویسی</span>
          <h1>از فلوچارت تا ساختمان داده؛<br>برنامه‌نویسی را <em>واقعاً</em> تمرین کن.</h1>
          <p class="hero-lead">
            Codino یک مسیر یادگیری مرحله‌به‌مرحله‌ی ۱۱ فصلی برای مبانی برنامه‌نویسی است:
            درس‌نامه‌ی فارسی، مثال‌های حل‌شده، ${p(a)} تمرین متنوع، ویرایشگر حرفه‌ای،
            اجرای واقعی کد در محیط ایزوله و داوری خودکار با پایتون و C++.
          </p>
          <div class="hero-actions">
            <a class="btn btn-primary btn-lg" href="#/path">${i("route")} شروع مسیر یادگیری</a>
            <a class="btn btn-lg" href="#/problems">${i("grid")} مرور تمرین‌ها</a>
          </div>
          <div class="hero-stats">
            <div class="hero-stat"><b>${p(n.length)}</b><span>فصل مرحله‌به‌مرحله</span></div>
            <div class="hero-stat"><b>${p(a)}</b><span>تمرین با داوری خودکار</span></div>
            <div class="hero-stat"><b>${p(l)}</b><span>تست ارزیابی</span></div>
            <div class="hero-stat"><b>${p(2)}</b><span>زبان: پایتون و C++</span></div>
          </div>
          <div class="hero-badges">
            <span>${i("check")} بدون نیاز به نصب</span>
            <span>${i("check")} اجرای واقعی، نه شبیه‌سازی</span>
            <span>${i("check")} پیشرفت ماندگار</span>
          </div>
        </div>
        <div class="hero-visual">
          <div class="mock-window">
            <div class="mock-bar"><span class="mock-dot"></span><span class="mock-dot"></span><span class="mock-dot"></span><span class="mock-title">main.py — Codino</span></div>
            <div class="mock-code">${Ia}</div>
            <div class="mock-out">${i("terminal")} <span>ورودی: 10 &nbsp;→&nbsp;</span> <b>55</b> <span style="margin-inline-start:auto">${i("clock")} ۱۲ms</span></div>
          </div>
          <div class="mock-pill">
            <span class="ok-ico">${i("check")}</span>
            <div>همه‌ی تست‌ها پاس شد<small>۳ از ۳ تست · ۱۰۰٪</small></div>
          </div>
        </div>
      </div>
    </section>

    <section class="section-tight home-mascot">
      <div class="shell">
        ${ot({title:"سلام، من کودی‌ام!",text:"راهنمای کوچک تو در Codino. قرار نیست از اول همه‌چیز را بدانی؛ فقط قدم اول را بردار و مسیر را قدم‌به‌قدم جلو برو.",points:["از فصل‌ها به ترتیب شروع کن؛ هر درس روی درس قبلی سوار می‌شود.","کد مثال‌ها را خودت اجرا کن و خروجی را حدس بزن.","در تمرین‌ها گیر کردی؟ تب راهنما و همین راهنمای کنار صفحه کمکت می‌کند."],links:[{href:"#/path",label:"شروع مسیر یادگیری",icon:"route"},{href:"#/chapter/flowchart",label:"فصل فلوچارت",icon:"flow",ghost:!0}]})}
      </div>
    </section>

    <section class="section">
      <div class="shell">
        <div class="section-head">
          <div><span class="eyebrow">${i("zap")} تجربه‌ی واقعی</span><h2>چیزی شبیه یک کلاس برنامه‌نویسی، اما در مرورگر</h2>
          <p>همه‌ی اجزای لازم برای یادگیری مؤثر در یکجا: درس، مثال، تمرین، اجرا و بازخورد.</p></div>
        </div>
        <div class="grid-4">
          <div class="card feature-card"><span class="feature-ico">${i("terminal")}</span><h3>اجرای واقعی کد</h3><p>کد پایتون و C++ در محیط ایزوله با محدودیت زمان و حافظه اجرا می‌شود؛ همان چیزی که در عمل اتفاق می‌افتد.</p></div>
          <div class="card feature-card"><span class="feature-ico">${i("shield")}</span><h3>داوری خودکار</h3><p>هر ارسال روی مجموعه‌ی کامل تست‌ها ارزیابی می‌شود و نتیجه‌ی هر تست، خطاها و زمان اجرا را می‌بینی.</p></div>
          <div class="card feature-card"><span class="feature-ico">${i("route")}</span><h3>مسیر مرحله‌به‌مرحله</h3><p>یازده فصل از فلوچارت تا ساختمان‌ها، با تمرین‌های آسان، متوسط، سخت و جامع در هر فصل.</p></div>
          <div class="card feature-card"><span class="feature-ico">${i("chart")}</span><h3>پیشرفت ماندگار</h3><p>حل‌شده‌ها، ارسال‌ها، یادداشت‌ها و تمرین‌های ذخیره‌شده در حساب شما نگه داشته می‌شود.</p></div>
        </div>
      </div>
    </section>

    <section class="section section-alt">
      <div class="shell">
        <div class="section-head">
          <div><span class="eyebrow">${i("book")} نقشه‌ی راه</span><h2>یازده فصل، از پایه تا ساختارها</h2>
          <p>ترتیب فصل‌ها طوری چیده شده که هر مفهوم روی مفهوم قبلی سوار شود.</p></div>
          <a class="btn btn-outline" href="#/path">مشاهده‌ی مسیر کامل ${i("arrowLeft")}</a>
        </div>
        <div class="chapter-grid">${n.map(Pa).join("")}</div>
      </div>
    </section>

    <section class="section">
      <div class="shell">
        <div class="section-head">
          <div><span class="eyebrow">${i("compass")} چطور کار می‌کند؟</span><h2>یادگیری در چهار گام</h2>
          <p>لازم نیست از قبل چیزی بدانید؛ فقط شروع کنید.</p></div>
        </div>
        <div class="steps">
          <div class="card step"><h3>فصل را انتخاب کن</h3><p>در مسیر یادگیری، فصل مناسب سطح فعلی‌ات را باز کن و درس‌نامه را بخوان.</p></div>
          <div class="card step"><h3>مثال‌ها را ببین</h3><p>هر مفهوم با کد پایتون و C++ و خروجی واقعی نشان داده می‌شود.</p></div>
          <div class="card step"><h3>تمرین را حل کن</h3><p>در ویرایشگر کد بنویس، ورودی دلخواه بده و اجرا کن؛ سپس ارسال کن تا داوری شود.</p></div>
          <div class="card step"><h3>پیشرفتت را ببین</h3><p>با هر راه‌حل درست، امتیاز و سطح می‌گیری و می‌توانی مسیر را ادامه دهی.</p></div>
        </div>
      </div>
    </section>

    <section class="section-tight">
      <div class="shell">
        <div class="cta-band">
          <div>
            <h2>امروز اولین تمرین را حل کن</h2>
            <p>حتی بدون ثبت‌نام می‌توانی کد بنویسی و اجرا کنی. برای ماندگاری پیشرفت، یک حساب بساز.</p>
          </div>
          <a class="btn btn-lg" href="${$.isGuest?"#/path":"#/dashboard"}">${$.isGuest?"ورود به مسیر یادگیری":"رفتن به داشبورد"} ${i("arrowLeft")}</a>
        </div>
      </div>
    </section>`,z(null)}async function Ie(t){z(null),t.innerHTML=`<div class="shell" style="padding-top:40px"><div class="chapter-grid">${Rt(6,190)}</div></div>`;try{let e=await Ut();gs(t,e)}catch(e){t.innerHTML=`<div class="shell"><div class="empty" style="margin-top:40px">${i("warning")}<h3>بارگذاری صفحه ممکن نشد</h3><p>${m(e.message)}</p><div class="row" style="justify-content:center;margin-top:14px"><button class="btn btn-primary" id="home-retry">تلاش دوباره</button></div></div></div>`,t.querySelector("#home-retry")?.addEventListener("click",async()=>{t.innerHTML=`<div class="shell" style="padding-top:40px"><div class="chapter-grid">${Rt(6,190)}</div></div>`;try{gs(t,await Ut())}catch(s){k("خطا",s.message,"error"),Ie(t)}})}return()=>{}}function Ha(t,e){let{chapters:s,progress:n}=e,a=hs(s),l=s.findIndex(r=>r.progress.percent<100);t.innerHTML=`
    <div class="shell">
      <div class="page-head">
        <div class="crumbs"><a href="#/">خانه</a>${i("chevronLeft")}<span>مسیر یادگیری</span></div>
        <span class="eyebrow">${i("route")} نقشه‌ی راه</span>
        <h1>مسیر یادگیری مبانی برنامه‌نویسی</h1>
        <p>یازده فصل را به ترتیب طی کن. هر فصل شامل درس‌نامه، مثال‌های اجراشده و تمرین‌های داوری‌شده است. لازم نیست همه‌چیز را از قبل بدانی؛ فقط قدم بعدی را بردار.</p>
      </div>

      <div class="section-tight">
        <div class="resume-card">
          <span class="ring" style="--p:${n.percent};--size:58px;--ring:6px"><b>${p(n.percent)}٪</b></span>
          <div class="resume-txt">
            <h3>${m(a.label)}</h3>
            <p>${m(a.detail||"از اولین تمرین شروع کن؛ داوری خودکار مسیر را نشانت می‌دهد.")}</p>
          </div>
          ${a.problemId?`<a class="btn btn-primary" href="${Y(a.problemId)}">${i("play")} ادامه‌ی یادگیری</a>`:""}
          <div class="resume-txt" style="flex:none;min-width:150px;text-align:center">
            <b style="font-size:1.25rem;font-variant-numeric:tabular-nums">${p(n.solved)} / ${p(n.total)}</b>
            <p>تمرین حل‌شده</p>
          </div>
        </div>
        ${$.isGuest?`<div class="solution-warn" style="margin-bottom:22px">${i("info")}<p>الان در حالت مهمان هستی. کد اجرا می‌شود و پیشرفت در همین مرورگر ذخیره می‌ماند؛ برای ماندگاری روی حساب، <a href="#" data-auth="register">ثبت‌نام کن</a>.</p></div>`:""}
      </div>

      <div class="timeline">
        ${s.map((r,f)=>{let o=r.progress,c=o.percent>=100,d=f===l;return`
            <div class="path-item ${c?"done":""} ${d?"active":""}">
              <span class="path-index">${c?i("check"):p(r.order)}</span>
              <a class="card card-hover path-card" href="${X(r.id)}">
                <span class="ch-ico">${_t(r)}</span>
                <div>
                  <div class="row" style="gap:8px;margin-bottom:3px">
                    <h3>${m(r.title)}</h3>
                    ${c?'<span class="badge badge-success">کامل شده</span>':d?'<span class="badge badge-brand">در حال یادگیری</span>':""}
                    ${r.lang_note?'<span class="badge">فقط C++</span>':""}
                  </div>
                  <p class="ch-sub">${m(r.subtitle||"")}</p>
                  <div class="ch-meta" style="margin:9px 0 0">
                    <span>${i("book")}${p(r.problem_count)} تمرین</span>
                    <span>${i("clock")}${p(r.minutes)} دقیقه</span>
                    <span>${i("layers")}${p(r.topics_count)} سرفصل</span>
                  </div>
                </div>
                <div class="path-progress">
                  <div class="progress ${c?"success":""}"><span style="width:${o.percent}%"></span></div>
                  <small>${p(o.solved)} از ${p(o.total)} · ${p(o.percent)}٪</small>
                </div>
                <div class="path-actions">
                  <span class="btn btn-sm ${d?"btn-primary":"btn-outline"}">${c?"مرور":d?"ادامه":"شروع"}${i("chevronLeft")}</span>
                </div>
              </a>
            </div>`}).join("")}
      </div>

      <div class="section-tight">
        <div class="cta-band">
          <div><h2>پیشرفتت را ذخیره کن</h2><p>با یک حساب، حل‌شده‌ها، ارسال‌ها و تمرین‌های ذخیره‌شده در همه‌ی نشست‌ها باقی می‌مانند.</p></div>
          <a class="btn btn-lg" href="#/dashboard">${$.isGuest?"ساخت حساب":"داشبورد من"} ${i("arrowLeft")}</a>
        </div>
      </div>
    </div>`,z("مسیر یادگیری")}async function bs(t){z("مسیر یادگیری"),t.innerHTML=`<div class="shell" style="padding-top:34px"><div class="skeleton" style="height:120px;margin-bottom:22px;border-radius:20px"></div><div class="stack">${Rt(5,120)}</div></div>`;try{Ha(t,await Ut())}catch(e){t.innerHTML=`<div class="shell"><div class="empty" style="margin-top:40px">${i("warning")}<h3>مسیر بارگذاری نشد</h3><p>${m(e.message)}</p><div class="row" style="justify-content:center;margin-top:14px"><a class="btn btn-primary" href="#/">بازگشت به خانه</a></div></div></div>`,k("خطا در بارگذاری",e.message,"error")}return()=>{}}function Da(t,e=150){let s=String(t||"").replace(/\s+/g," ").trim();return s.length>e?`${s.slice(0,e)}…`:s}function ys(t,e){let s=!!t.solved,n=Math.max(0,Math.min(100,Number(t.percent)||0));return`
    <a class="flow-ex-card ${s?"solved":""}" href="${ht(t.id)}">
      <div class="fec-top">
        <span class="fec-num">${p(String(e+1).padStart(2,"0"))}</span>
        ${K(t.difficulty)}
        <span class="fec-state ${s?"solved":""}">
          ${i(s?"checkCircle":"circle")} ${s?"حل‌شده":"حل نشده"}
        </span>
      </div>
      <h3>${m(t.title)}</h3>
      <p>${m(Da(t.statement||""))}</p>
      <div class="fec-tags">
        <span class="tag">${i("star")} ${p(t.points)} امتیاز</span>
        ${t.attempts?`<span class="tag">${i("history")} ${p(t.attempts)} تلاش</span>`:""}
        ${s?`<span class="tag">${p(t.best_score)} از ${p(t.max_score)}</span>`:""}
      </div>
      ${t.attempts?`
        <div class="fec-progress">
          <div class="progress ${s?"success":""}"><span style="width:${n}%"></span></div>
          <small>${p(n)}٪</small>
        </div>`:""}
      <div class="fec-foot">
        <span class="fec-go">${i(s?"refresh":"play")} ${s?"ویرایش و تلاش دوباره":"ورود به کارگاه طراحی"}</span>
        ${i("chevronLeft")}
      </div>
    </a>`}var Oa=["easy","medium","hard","advanced","final"],za={easy:"تمرین‌های آسان",medium:"تمرین‌های متوسط",hard:"تمرین‌های سخت",advanced:"تمرین‌های پیشرفته",final:"تمرین جامع فصل"},Na={easy:"برای گرم کردن و تثبیت مفهوم",medium:"ترکیب چند مفهوم از همین فصل",hard:"چالش بیشتر با همان ابزارها",advanced:"مسائل عمیق‌تر و ترکیبی",final:"جمع‌بندی کامل فصل در یک مسئله"};function ja(t,e){return`
    <div class="card example-card" data-example="${e}">
      <div class="example-head">
        <h3>${i("code")} ${m(t.title)}</h3>
        <p>${m(t.body)}</p>
      </div>
      <div class="code-tabs">
        <button class="code-tab active" data-ex="${e}" data-lang="py">Python</button>
        <button class="code-tab" data-ex="${e}" data-lang="cpp">C++</button>
      </div>
      <div class="code-body">
        <button class="copy-fab" data-copy-ex="${e}" data-lang="py">${i("copy")} کپی</button>
        <pre class="example-code" data-code="${e}" data-lang="py">${m(t.py||"")}</pre>
        <pre class="example-code" data-code="${e}" data-lang="cpp" hidden>${m(t.cpp||"")}</pre>
      </div>
      ${t.output?`<div class="example-out"><b>خروجی نمونه</b><pre>${m(t.output)}</pre></div>`:""}
    </div>`}function Ba(t,e){let s=$.isSolved(t.id)||t.solved;return`
    <a class="exercise-row" href="${Y(t.id)}">
      <span class="ex-status ${s?"done":""}">${s?i("check"):i("circle")}</span>
      <span class="ex-main">
        <b>${m(t.title)}</b>
        <small>${(t.topics||[]).slice(0,3).map(m).join(" · ")}</small>
      </span>
      <span class="ex-side">
        ${t.languages&&t.languages.length===1?`<span class="tag">${t.languages[0]==="cpp"?"C++":"Python"}</span>`:""}
        ${K(t.difficulty)}
        <span class="tag" style="min-width:44px;text-align:center">${p(t.points)} امتیاز</span>
      </span>
    </a>`}function Ga(t,e,s){let{chapter:n,sections:a,examples:l,problems:r}=e,f=r.filter(g=>$.isSolved(g.id)||g.solved).length,o=$.isGuest?{solved:f,total:r.length,percent:r.length?Math.round(f*1e3/r.length)/10:0}:e.progress,c=r.find(g=>!$.isSolved(g.id)&&!g.solved)||r[0],d=s.chapters.findIndex(g=>g.id===n.id),u=s.chapters[d-1],v=s.chapters[d+1],b=Oa.map(g=>({key:g,items:r.filter(y=>y.difficulty===g)})).filter(g=>g.items.length);t.innerHTML=`
    <div class="shell">
      <div class="page-head" style="padding-bottom:0">
        <div class="crumbs">
          <a href="#/">خانه</a>${i("chevronLeft")}
          <a href="#/path">مسیر یادگیری</a>${i("chevronLeft")}
          <span>${m(n.title)}</span>
        </div>
      </div>

      <div class="chapter-hero">
        <span class="ch-ico">${_t(n)}</span>
        <div style="flex:1;min-width:240px">
          <div class="row" style="gap:9px;margin-bottom:6px">
            <span class="badge badge-brand">فصل ${p(n.order)}</span>
            <span class="badge">${i("clock")}${p(n.minutes)} دقیقه</span>
            <span class="badge">${i("book")}${p(r.length)} تمرین</span>
            <span class="badge">${m(n.level)}</span>
            ${n.lang_note?'<span class="badge badge-warn">فقط C++</span>':""}
          </div>
          <h1>${m(n.title)}</h1>
          <p>${m(n.description)}</p>
        </div>
        <div class="hero-side">
          <span class="ring" style="--p:${o.percent};--size:76px;--ring:8px"><b>${p(o.percent)}٪</b></span>
          <div>
            <div style="font-size:.78rem;color:var(--text-3);margin-bottom:6px">${p(o.solved)} از ${p(o.total)} تمرین</div>
            ${c?`<a class="btn btn-primary btn-sm" href="${Y(c.id)}">${i("play")} ${o.solved?"ادامه‌ی تمرین‌ها":"شروع فصل"}</a>`:""}
          </div>
        </div>
      </div>

      ${n.lang_note?`<div class="solution-warn" style="margin-bottom:22px">${i("info")}<p>${m(n.lang_note)}</p></div>`:""}

      ${ot({title:`کودی: قبل از شروع «${n.title}»`,text:`این فصل ${p(a.length)} سرفصل دارد. اول درس‌نامه را کامل بخوان، بعد مثال‌های حل‌شده را با کد پایتون و C++ مقایسه کن و در آخر سراغ تمرین‌ها برو.`,points:["جدول‌های مقایسه و بخش «اشتباه‌های رایج» را رد نکن.","خروجی مثال‌ها را قبل از دیدن جواب حدس بزن.","برای هر تمرین، اول خودت تلاش کن؛ بعد راهنما را باز کن."],links:c?[{href:Y(c.id),label:"شروع اولین تمرین",icon:"play"}]:[]})}

      <div class="chapter-layout">
        <div class="chapter-main">
          <div class="row" style="justify-content:space-between;margin-bottom:14px">
            <h2 style="margin:0;font-size:1.25rem">${i("book")} درس‌نامه‌ی فصل</h2>
            <span class="badge">${p(a.length)} سرفصل</span>
          </div>
          ${a.map((g,y)=>`
            <section class="card theory-section" id="theory-${y}">
              <h2><span class="num">${p(y+1)}</span>${m(g.title)}</h2>
              <div class="prose">${g.html}</div>
            </section>`).join("")}

          <div class="row" style="justify-content:space-between;margin:28px 0 14px">
            <h2 style="margin:0;font-size:1.25rem">${i("code")} مثال‌های حل‌شده</h2>
            <span class="badge">${p(l.length)} مثال</span>
          </div>
          <div class="stack">${l.map(ja).join("")}</div>

          <div id="exercises" class="exercise-block">
            <h2>${i("target")} تمرین‌های فصل <span class="count">${p(r.length)} تمرین · ${p(r.reduce((g,y)=>g+y.points,0))} امتیاز</span></h2>
            ${n.lang_note?'<p class="muted" style="font-size:.85rem">تمرین‌های این فصل در C++ داوری می‌شوند؛ نسخه‌ی پایتون برای تمرین اختیاری در ویرایشگر است.</p>':""}
            ${b.map(g=>`
              <div style="margin-top:22px">
                <div class="row" style="justify-content:space-between;margin-bottom:9px">
                  <h3 style="margin:0;font-size:.95rem;display:flex;align-items:center;gap:8px">${K(g.key)} ${za[g.key]}</h3>
                  <span class="badge">${p(g.items.length)} تمرین</span>
                </div>
                <p class="dim" style="font-size:.76rem;margin:0 0 10px">${Na[g.key]}</p>
                <div class="exercise-list">${g.items.map(y=>Ba(y,n)).join("")}</div>
              </div>`).join("")}
          </div>

          <div class="row" style="justify-content:space-between;margin-top:34px;flex-wrap:wrap;gap:10px">
            <div>${u?`<a class="btn btn-outline" href="${X(u.id)}">${i("chevronRight")} ${m(u.title)}</a>`:""}</div>
            <div>${v?`<a class="btn btn-primary" href="${X(v.id)}">فصل بعد: ${m(v.title)} ${i("chevronLeft")}</a>`:`<a class="btn btn-primary" href="#/path">بازگشت به مسیر ${i("arrowLeft")}</a>`}</div>
          </div>
        </div>

        <aside class="chapter-toc card">
          <h4>در این فصل</h4>
          <ol>
            ${a.map((g,y)=>`<li><a href="#theory-${y}" data-scroll="theory-${y}">${p(y+1)}. ${m(g.title)}</a></li>`).join("")}
            <li><a href="#exercises" data-scroll="exercises">${i("target")} تمرین‌های فصل</a></li>
          </ol>
          <div class="toc-outcomes">
            <h4>پس از این فصل می‌توانی</h4>
            <ul style="list-style:none;padding:0;margin:0">
              ${(n.outcomes||[]).map(g=>`<li>${i("check")}<span>${m(g)}</span></li>`).join("")}
            </ul>
          </div>
        </aside>
      </div>
    </div>`,z(n.title),$s(t,l)}function $s(t,e){let s=new Map(e.map((n,a)=>[a,n]));t.querySelectorAll("[data-ex]").forEach(n=>{n.addEventListener("click",()=>{let a=Number(n.dataset.ex),l=n.dataset.lang,r=t.querySelector(`[data-example="${a}"]`);r.querySelectorAll(".code-tab").forEach(o=>o.classList.toggle("active",o===n)),r.querySelectorAll(".example-code").forEach(o=>{o.hidden=o.dataset.lang!==l});let f=r.querySelector("[data-copy-ex]");f&&(f.dataset.lang=l)})}),t.querySelectorAll("[data-copy-ex]").forEach(n=>{n.addEventListener("click",()=>{let a=s.get(Number(n.dataset.copyEx));if(!a)return;let l=n.dataset.lang||"py";Gt(l==="cpp"?a.cpp||"":a.py||"","کد مثال کپی شد")})}),t.querySelectorAll("[data-scroll]").forEach(n=>{n.addEventListener("click",a=>{a.preventDefault(),document.getElementById(n.dataset.scroll)?.scrollIntoView({behavior:"smooth",block:"start"})})})}function Ra(t,e,s,n){let{chapter:a,sections:l}=e,r=n?.exercises||[],f=n?.stats||{total:r.length,solved:0,points:0,max_points:0},o=r.length?Math.round(f.solved*1e3/r.length)/10:0,c=s.chapters.findIndex(b=>b.id===a.id),d=s.chapters[c-1],u=s.chapters[c+1],v=r.find(b=>!b.solved)||r[0];t.innerHTML=`
    <div class="shell">
      <div class="page-head" style="padding-bottom:0">
        <div class="crumbs">
          <a href="#/">خانه</a>${i("chevronLeft")}
          <a href="#/path">مسیر یادگیری</a>${i("chevronLeft")}
          <span>${m(a.title)}</span>
        </div>
      </div>

      <div class="chapter-hero">
        <span class="ch-ico">${_t(a)}</span>
        <div style="flex:1;min-width:240px">
          <div class="row" style="gap:9px;margin-bottom:6px">
            <span class="badge badge-brand">فصل ${p(a.order)}</span>
            <span class="badge">${i("clock")}${p(a.minutes)} دقیقه</span>
            <span class="badge">${i("flow")}${p(r.length)} تمرین فلوچارت</span>
            <span class="badge">${m(a.level)}</span>
          </div>
          <h1>${m(a.title)}</h1>
          <p>${m(a.description)}</p>
        </div>
        <div class="hero-side">
          <span class="ring" style="--p:${o};--size:76px;--ring:8px"><b>${p(o)}٪</b></span>
          <div>
            <div style="font-size:.78rem;color:var(--text-3);margin-bottom:6px">${p(f.solved)} از ${p(r.length)} تمرین</div>
            ${v?`<a class="btn btn-primary btn-sm" href="${ht(v.id)}">${i("play")} ${f.solved?"ادامه‌ی کارگاه":"شروع کارگاه"}</a>`:""}
          </div>
        </div>
      </div>

      ${ot({title:"کودی: درس‌نامه‌ی تصویری فلوچارت",text:"در این فصل خبری از کد نیست؛ فقط بلوک‌های گرافیکی. اول درس‌نامه را بخوان، بعد در کارگاه فلوچارت، الگوریتم هر تمرین را با بلوک‌ها بساز و ارزیابی کن.",points:["هر شرط باید دو مسیر «بله» و «خیر» داشته باشد.","هر مسیر باید به بلوک «پایان» برسد.","پیش‌نویس کارگاه خودکار ذخیره می‌شود؛ می‌توانی چند بار تلاش کنی."]})}

      <div class="chapter-layout">
        <div class="chapter-main">
          <div class="row" style="justify-content:space-between;margin-bottom:14px">
            <h2 style="margin:0;font-size:1.25rem">${i("book")} درس‌نامه‌ی فصل</h2>
            <span class="badge">${p(l.length)} سرفصل</span>
          </div>
          ${l.map((b,g)=>`
            <section class="card theory-section" id="theory-${g}">
              <h2><span class="num">${p(g+1)}</span>${m(b.title)}</h2>
              <div class="prose">${b.html}</div>
            </section>`).join("")}

          <div id="exercises" class="exercise-block">
            <h2>${i("flow")} کارگاه فلوچارت <span class="count">${p(r.length)} تمرین · ${p(f.max_points)} امتیاز</span></h2>
            <p class="muted" style="font-size:.85rem">هر تمرین را با کشیدن بلوک‌ها بساز؛ سامانه ساختار و منطق فلوچارت را ارزیابی می‌کند. برای ثبت امتیاز وارد حساب خود شوید.</p>
            ${r.length?`<div class="flow-card-grid" style="margin-top:16px">${r.map((b,g)=>ys(b,g)).join("")}</div>`:`<div class="empty">${i("flow")}<h3>هنوز تمرینی منتشر نشده است</h3><p>به‌زودی تمرین‌های کارگاه اضافه می‌شوند.</p></div>`}
          </div>

          <div class="row" style="justify-content:space-between;margin-top:34px;flex-wrap:wrap;gap:10px">
            <div>${d?`<a class="btn btn-outline" href="${X(d.id)}">${i("chevronRight")} ${m(d.title)}</a>`:""}</div>
            <div>${u?`<a class="btn btn-primary" href="${X(u.id)}">فصل بعد: ${m(u.title)} ${i("chevronLeft")}</a>`:`<a class="btn btn-primary" href="#/path">بازگشت به مسیر ${i("arrowLeft")}</a>`}</div>
          </div>
        </div>

        <aside class="chapter-toc card">
          <h4>در این فصل</h4>
          <ol>
            ${l.map((b,g)=>`<li><a href="#theory-${g}" data-scroll="theory-${g}">${p(g+1)}. ${m(b.title)}</a></li>`).join("")}
            <li><a href="#exercises" data-scroll="exercises">${i("flow")} کارگاه فلوچارت</a></li>
          </ol>
          <div class="toc-outcomes">
            <h4>پس از این فصل می‌توانی</h4>
            <ul style="list-style:none;padding:0;margin:0">
              ${(a.outcomes||[]).map(b=>`<li>${i("check")}<span>${m(b)}</span></li>`).join("")}
            </ul>
          </div>
        </aside>
      </div>
    </div>`,z(a.title),$s(t,[])}async function ws(t,e){let s=e.id;z("فصل"),t.innerHTML='<div class="shell" style="padding-top:34px"><div class="skeleton" style="height:150px;margin-bottom:22px;border-radius:22px"></div><div class="skeleton" style="height:380px;border-radius:18px"></div></div>';try{let n=s==="flowchart",[a,l,r]=await Promise.all([E.chapter(s),E.chapters(),n?E.flowcharts():Promise.resolve(null)]),f={chapters:l.chapters};n?Ra(t,a,f,r):Ga(t,a,f)}catch(n){t.innerHTML=`<div class="shell"><div class="empty" style="margin-top:40px">${i("warning")}<h3>فصل بارگذاری نشد</h3><p>${m(n.message)}</p><div class="row" style="justify-content:center;margin-top:14px"><a class="btn btn-primary" href="#/path">بازگشت به مسیر</a></div></div></div>`,n.status!==404&&k("خطا در بارگذاری",n.message,"error")}return()=>{}}var P={q:"",chapter:"",difficulty:"",status:"all"},qt=[],Pe=[];function Ua(t,e){let s=$.isSolved(t.id)||t.solved,n=$.isBookmarked(t.id)||t.bookmarked;return`
    <div class="problem-item" data-id="${m(t.id)}">
      <a class="pi-check ${s?"solved":""}" href="#/problem/${encodeURIComponent(t.id)}" aria-label="${s?"حل شده":"حل نشده"}">${s?i("check"):i("circle")}</a>
      <a class="pi-main" href="#/problem/${encodeURIComponent(t.id)}">
        <b>${m(t.title)}</b>
        <span class="pi-topics">${(t.topics||[]).slice(0,3).map(a=>`<span class="tag">${m(a)}</span>`).join("")}</span>
      </a>
      <div class="pi-side">
        <a class="ch-label" href="${X(t.chapter)}">${m(e||"")}</a>
        ${t.languages&&t.languages.length===1?'<span class="tag">C++</span>':""}
        ${K(t.difficulty)}
        <span class="tag tnum nowrap">${p(t.points)} امتیاز</span>
        <button class="bm-btn ${n?"on":""}" data-bookmark="${m(t.id)}" title="${n?"حذف از ذخیره‌ها":"ذخیره‌ی تمرین"}" aria-label="ذخیره">
          ${i("bookmark")}
        </button>
      </div>
    </div>`}function Fa(t){let e=P.q.trim().toLowerCase();if(e&&!`${t.title} ${(t.topics||[]).join(" ")} ${t.id}`.toLowerCase().includes(e)||P.chapter&&t.chapter!==P.chapter||P.difficulty&&t.difficulty!==P.difficulty)return!1;let s=$.isSolved(t.id)||t.solved;return!(P.status==="solved"&&!s||P.status==="unsolved"&&s||P.status==="bookmarked"&&!($.isBookmarked(t.id)||t.bookmarked))}function Va(t){let e=new Map(Pe.map(s=>[s.id,s.title]));return t.map(s=>Ua(s,e.get(s.chapter))).join("")}function mt(t){let e=qt.filter(Fa),s=e.filter(l=>$.isSolved(l.id)||l.solved).length,n=t.querySelector("#problem-results"),a=t.querySelector("#result-summary");if(!(!t.isConnected||!n)){if(a&&(a.innerHTML=`<b>${p(e.length)}</b> تمرین${P.q||P.chapter||P.difficulty||P.status!=="all"?" مطابق فیلتر":""} · <span class="badge badge-success">${p(s)} حل شده</span>`),!e.length){n.innerHTML=`
      <div class="empty">${i("search")}<h3>تمرینی پیدا نشد</h3><p>عبارت جست‌وجو یا فیلترها را تغییر بده.</p>
      <div class="row" style="justify-content:center;margin-top:14px"><button class="btn btn-outline" id="reset-filters">${i("refresh")} پاک کردن فیلترها</button></div></div>`,n.querySelector("#reset-filters")?.addEventListener("click",()=>{P.q="",P.chapter="",P.difficulty="",P.status="all";let l=t.querySelector("#search");l&&(l.value=""),t.querySelector("#f-chapter").value="",t.querySelector("#f-difficulty").value="",t.querySelectorAll("[data-status]").forEach(r=>r.classList.toggle("active",r.dataset.status==="all")),mt(t)});return}n.innerHTML=`<div class="problem-list">${Va(e)}</div>`,Ya(t)}}function Ya(t){t.querySelectorAll("[data-bookmark]").forEach(e=>{e.addEventListener("click",async s=>{s.preventDefault();let n=e.dataset.bookmark;if($.isGuest){let a=$.toggleBookmark(n);e.classList.toggle("on",a);let l=qt.find(r=>r.id===n);l&&(l.bookmarked=a),k(a?"ذخیره شد":"از ذخیره‌ها حذف شد",a?"این تمرین در مرورگر ذخیره شد.":"","success",2200),P.status==="bookmarked"&&!a&&mt(t);return}try{await E.bookmark(n);let a=$.toggleBookmark(n);e.classList.toggle("on",a);let l=qt.find(r=>r.id===n);l&&(l.bookmarked=a),k(a?"ذخیره شد":"از ذخیره‌ها حذف شد","","success",2e3),P.status==="bookmarked"&&!a&&mt(t)}catch(a){k("ذخیره نشد",a.message,"error")}})})}function de(){let t=new URLSearchParams;P.q&&t.set("q",P.q),P.chapter&&t.set("chapter",P.chapter),P.difficulty&&t.set("difficulty",P.difficulty),P.status!=="all"&&t.set("status",P.status);let e=t.toString();history.replaceState(null,"",`#/problems${e?"?"+e:""}`)}function Xa(t){let e=Pe.map(r=>`<option value="${m(r.id)}">${p(r.order)}. ${m(r.title)}</option>`).join(""),s=qt.filter(r=>$.isSolved(r.id)||r.solved).length;t.innerHTML=`
    <div class="shell">
      <div class="page-head">
        <div class="crumbs"><a href="#/">خانه</a>${i("chevronLeft")}<span>بانک تمرین‌ها</span></div>
        <span class="eyebrow">${i("grid")} ${p(qt.length)} تمرین</span>
        <h1>بانک تمرین‌های برنامه‌نویسی</h1>
        <p>همه‌ی تمرین‌های یازده فصل در یک‌جا. بر اساس فصل، سطح دشواری یا وضعیت حل شدن فیلتر کن؛ ${$.isGuest?"پیشرفت مهمان در همین مرورگر ذخیره می‌شود.":`<b>${p(s)}</b> تمرین را حل کرده‌ای.`}</p>
      </div>

      <div class="section-tight">
        <div class="filter-bar">
          <div class="search-box">
            ${i("search")}
            <input id="search" type="search" placeholder="جست‌وجو در عنوان، موضوع یا شناسه…" value="${m(P.q)}" autocomplete="off">
          </div>
          <select class="select" id="f-chapter" aria-label="فیلتر فصل">
            <option value="">همه‌ی فصل‌ها</option>
            ${e}
          </select>
          <select class="select" id="f-difficulty" aria-label="فیلتر دشواری">
            <option value="">همه‌ی سطوح</option>
            <option value="easy">آسان</option>
            <option value="medium">متوسط</option>
            <option value="hard">سخت</option>
            <option value="advanced">پیشرفته</option>
            <option value="final">جامع</option>
          </select>
          <div class="segmented" role="group" aria-label="وضعیت">
            <button data-status="all" class="${P.status==="all"?"active":""}">همه</button>
            <button data-status="solved" class="${P.status==="solved"?"active":""}">حل شده</button>
            <button data-status="unsolved" class="${P.status==="unsolved"?"active":""}">حل نشده</button>
            <button data-status="bookmarked" class="${P.status==="bookmarked"?"active":""}">ذخیره‌ها</button>
          </div>
        </div>

        <div class="row" style="justify-content:space-between;margin-bottom:14px">
          <div id="result-summary" class="muted" style="font-size:.85rem"></div>
          <a class="btn btn-sm btn-outline" href="#/path">${i("route")} مسیر یادگیری</a>
        </div>
        <div id="problem-results"></div>
      </div>
    </div>`;let n=t.querySelector("#f-chapter"),a=t.querySelector("#f-difficulty");n.value=P.chapter,a.value=P.difficulty;let l=oe(r=>{P.q=r,de(),mt(t)},160);t.querySelector("#search").addEventListener("input",r=>l(r.target.value)),n.addEventListener("change",r=>{P.chapter=r.target.value,de(),mt(t)}),a.addEventListener("change",r=>{P.difficulty=r.target.value,de(),mt(t)}),t.querySelectorAll("[data-status]").forEach(r=>{r.addEventListener("click",()=>{P.status=r.dataset.status,t.querySelectorAll("[data-status]").forEach(f=>f.classList.toggle("active",f===r)),de(),mt(t)})}),mt(t),z("بانک تمرین‌ها")}async function He(t,e){z("بانک تمرین‌ها"),e?.query&&(P.q=e.query.get("q")||"",P.chapter=e.query.get("chapter")||"",P.difficulty=e.query.get("difficulty")||"",P.status=e.query.get("status")||"all"),t.innerHTML=`<div class="shell" style="padding-top:34px"><div class="skeleton" style="height:90px;margin-bottom:22px;border-radius:18px"></div><div class="stack">${Array.from({length:6},()=>'<div class="skeleton" style="height:62px;border-radius:12px"></div>').join("")}</div></div>`;try{let[s,n]=await Promise.all([E.problems({}),E.chapters()]);qt=s.problems,Pe=n.chapters,Xa(t)}catch(s){t.innerHTML=`<div class="shell"><div class="empty" style="margin-top:40px">${i("warning")}<h3>تمرین‌ها بارگذاری نشد</h3><p>${m(s.message)}</p><div class="row" style="justify-content:center;margin-top:14px"><button class="btn btn-primary" id="retry">تلاش دوباره</button></div></div></div>`,t.querySelector("#retry")?.addEventListener("click",()=>He(t)),k("خطا در بارگذاری",s.message,"error")}return()=>{}}var pe=null,xs=!1;function Wa(){return pe||(pe=new Promise((t,e)=>{if(window.monaco)return t(window.monaco);if(!window.require)return e(new Error("Monaco loader unavailable"));window.MonacoEnvironment={getWorkerUrl:()=>"/vendor/monaco/vs/base/worker/workerMain.js"},window.require.config({paths:{vs:"/vendor/monaco/vs"}});let s=setTimeout(()=>e(new Error("Monaco load timeout")),2e4);try{window.require(["vs/editor/editor.main"],()=>{clearTimeout(s),window.monaco?t(window.monaco):e(new Error("Monaco unavailable"))},n=>{clearTimeout(s),e(n||new Error("Monaco failed"))})}catch(n){clearTimeout(s),e(n)}}),pe)}var Ka=[["inp","input()","خواندن یک خط از ورودی"],["inp","input().split()","خواندن و جدا کردن توکن‌های یک خط"],["pr","print()","چاپ مقدار"],["int","int()","تبدیل به عدد صحیح"],["float","float()","تبدیل به عدد اعشاری"],["range","range()","تولید دنباله"],["len","len()","طول شیء"],["sum","sum()","مجموع"],["map","map()","اعمال تابع روی عناصر"],["sor","sorted()","مرتب‌سازی"],["enumerate","enumerate()","پیمایش با اندیس"],["def",`def name(args):
    pass`,"تعریف تابع"],["for",`for i in range(n):
    pass`,"حلقه for"],["while",`while condition:
    pass`,"حلقه while"],["if",`if condition:
    pass`,"شرط"],["elif",`elif condition:
    pass`,"شرط دیگر"],["else",`else:
    pass`,"در غیر این صورت"],["try",`try:
    pass
except Exception as e:
    pass`,"مدیریت خطا"],["sys","import sys","ماژول sys"],["read","sys.stdin.read().split()","خواندن کل ورودی"]],Ja=[["main",`#include <iostream>
using namespace std;

int main() {
    
    return 0;
}`,"ساختار کامل برنامه C++"],["cin","cin >> x;","خواندن از ورودی"],["cout","cout << x << endl;","چاپ خروجی"],["for",`for (int i = 0; i < n; i++) {
    
}`,"حلقه for"],["while",`while (condition) {
    
}`,"حلقه while"],["if",`if (condition) {
    
}`,"شرط"],["else",`else {
    
}`,"در غیر این صورت"],["ll","long long x = 0;","تعریف عدد صحیح بزرگ"],["vec","vector<int> v(n);","آرایه پویا"],["sort","sort(a, a + n);","مرتب‌سازی"],["str",`string s;
getline(cin, s);`,"خواندن خط کامل"],["setprecision","cout << fixed << setprecision(2) << x << endl;","چاپ اعشاری"]];function Za(t){if(xs)return;xs=!0;let e=(s,n,a)=>{t.languages.registerCompletionItemProvider(s,{triggerCharacters:[".",">",":"],provideCompletionItems(l,r){let f=l.getWordUntilPosition(r),o={startLineNumber:r.lineNumber,endLineNumber:r.lineNumber,startColumn:f.startColumn,endColumn:f.endColumn};return{suggestions:n.map(([c,d,u],v)=>({label:c,insertText:d,documentation:{value:u},kind:d.includes(`
`)?t.languages.CompletionItemKind.Snippet:a,insertTextRules:d.includes(`
`)?t.languages.CompletionItemInsertTextRule.InsertAsSnippet:void 0,detail:s==="python"?"Python":"C++",range:o,sortText:String(v).padStart(3,"0")}))}}})};e("python",Ka,t.languages.CompletionItemKind.Function),e("cpp",Ja,t.languages.CompletionItemKind.Keyword)}function ks(t){return document.documentElement.dataset.theme==="dark"?"vs-dark":"vs"}async function Ss(t,e={}){let{value:s="",language:n="py",fontSize:a=14,onChange:l=null,onRun:r=null,onSave:f=null}=e,o=y=>{t.innerHTML="";let x=document.createElement("div");x.className="editor-fallback",x.style.display="block";let q=document.createElement("div");q.style.cssText="font-size:.75rem;color:var(--text-3);direction:rtl;margin-bottom:8px",q.textContent=window.CODINO_OFFLINE?"ویرایشگر کد — کد را بنویسید و ذخیره کنید":"ویرایشگر ساده (حالت جایگزین) — "+(y||"ویرایشگر پیشرفته بارگذاری نشد");let C=document.createElement("textarea");return C.value=s,C.spellcheck=!1,C.setAttribute("aria-label","ویرایشگر کد"),C.addEventListener("input",()=>l?.(C.value)),C.addEventListener("keydown",L=>{if(L.ctrlKey&&L.key==="Enter"&&(L.preventDefault(),L.shiftKey?f?.():r?.()),L.key==="Tab"){L.preventDefault();let j=C.selectionStart;C.setRangeText("    ",j,C.selectionEnd,"end"),l?.(C.value)}}),x.append(q,C),t.appendChild(x),{fallback:!0,getValue:()=>C.value,setValue:L=>{C.value=L},setLanguage:()=>{},setFontSize:()=>{},focus:()=>C.focus(),layout:()=>{},dispose:()=>{C.remove()},editor:null}},c;try{c=await Wa()}catch(y){return o(y?.message)}Za(c),t.innerHTML='<div id="monaco" style="position:absolute;inset:0"></div>';let d=t.querySelector("#monaco"),u=c.editor.create(d,{value:s,language:n==="cpp"?"cpp":"python",theme:ks(c),fontSize:a,fontFamily:'"Cascadia Code", "JetBrains Mono", Consolas, "Courier New", monospace',fontLigatures:!0,lineNumbers:"on",lineNumbersMinChars:3,glyphMargin:!1,folding:!0,minimap:{enabled:!1},scrollBeyondLastLine:!1,automaticLayout:!0,tabSize:4,insertSpaces:!0,detectIndentation:!1,autoIndent:"full",autoClosingBrackets:"always",autoClosingQuotes:"always",autoClosingOvertype:"always",autoSurround:"languageDefined",formatOnType:!0,suggestOnTriggerCharacters:!0,quickSuggestions:{other:!0,comments:!1,strings:!1},wordBasedSuggestions:"currentDocument",suggestSelection:"first",acceptSuggestionOnEnter:"on",bracketPairColorization:{enabled:!0},guides:{bracketPairs:!0,indentation:!0},smoothScrolling:!0,cursorBlinking:"smooth",cursorSmoothCaretAnimation:"on",renderLineHighlight:"all",padding:{top:12,bottom:12},fixedOverflowWidgets:!0,scrollbar:{verticalScrollbarSize:10,horizontalScrollbarSize:10},overviewRulerBorder:!1,renderWhitespace:"selection",ariaLabel:"ویرایشگر کد"}),v=null,b=u.onDidChangeModelContent(()=>{let y=u.getValue();l?.(y),f&&(clearTimeout(v),v=setTimeout(()=>f(y,{silent:!0}),1200))});u.addCommand(c.KeyMod.CtrlCmd|c.KeyCode.Enter,()=>r?.()),u.addCommand(c.KeyMod.CtrlCmd|c.KeyMod.Shift|c.KeyCode.Enter,()=>f?.());let g=new MutationObserver(()=>{c.editor.setTheme(ks(c))});return g.observe(document.documentElement,{attributes:!0,attributeFilter:["data-theme"]}),{fallback:!1,editor:u,monaco:c,getValue:()=>u.getValue(),setValue:y=>{let x=u.getModel();if(x){let q=u.getPosition();x.setValue(y),q&&u.setPosition(q)}},setLanguage:y=>{let x=u.getModel();x&&c.editor.setModelLanguage(x,y==="cpp"?"cpp":"python")},setFontSize:y=>u.updateOptions({fontSize:y}),getFontSize:()=>u.getOption(c.editor.EditorOption.fontSize),focus:()=>u.focus(),layout:()=>u.layout(),dispose:()=>{g.disconnect(),b.dispose(),clearTimeout(v);let y=u.getModel();u.dispose(),y?.dispose()}}}var _s="ca_hints_";function Qa(t){return t==="cpp"?"C++":"Python"}function De(t,e,s){return Math.min(s,Math.max(e,t))}function Es(t,e){return e==="cpp"?t.starter_cpp:t.starter_py}function Ls(t,e){return t.drafts?.[e]||$.getDraft(t.id,e)||Es(t,e)}function Ms(t){return Ee[t]?.label||t}async function Ts(t,e){let s=e.id;z("تمرین"),t.innerHTML='<div class="shell" style="padding-top:34px"><div class="skeleton" style="height:64px;margin-bottom:18px;border-radius:14px"></div><div class="skeleton" style="height:520px;border-radius:18px"></div></div>';let n;try{n=await E.problem(s)}catch(h){return t.innerHTML=`<div class="shell"><div class="empty" style="margin-top:40px">${i("warning")}<h3>تمرین بارگذاری نشد</h3><p>${m(h.message)}</p><div class="row" style="justify-content:center;margin-top:14px"><a class="btn btn-primary" href="#/problems">بازگشت به بانک تمرین‌ها</a></div></div></div>`,()=>{}}let a=n.problem,l=a.languages||["py","cpp"],r=l.includes($.language)?$.language:l[0],f=$.isSolved(a.id)||a.solved,o=$.isBookmarked(a.id)||a.bookmarked,c=new Map,u=Math.min(Number(sessionStorage.getItem(_s+a.id)||0)||0,a.hints?.length||0),v=null,b=!1,g=!1,y=null,x="desc",q="output",C=null,L=!1;z(a.title);let j=!!window.CODINO_OFFLINE,lt=$.splitRatio;t.innerHTML=`
    <div class="shell workspace" id="problem-ws">
      <div class="ws-topbar">
        <div class="ws-title">
          <div class="crumbs">
            <a href="#/">خانه</a>${i("chevronLeft")}
            <a href="#/path">مسیر یادگیری</a>${i("chevronLeft")}
            <a href="${X(a.chapter)}">${m(a.chapter_title)}</a>${i("chevronLeft")}
            <span>${m(a.id)}</span>
          </div>
          <h1>
            <span id="title-text">${m(a.title)}</span>
            <span id="solved-badge">${f?`<span class="badge badge-success">${i("check")} حل شده</span>`:""}</span>
          </h1>
          <div class="ws-meta">
            <span>${i("book")} <a href="${X(a.chapter)}">${m(a.chapter_title)}</a></span>
            ${K(a.difficulty)}
            <span>${i("star")} ${p(a.points)} امتیاز</span>
            <span>${i("target")} تمرین ${p(a.position)} از ${p(a.chapter_problem_count)}</span>
            <span>${i("clock")} ${p(a.time_limit)} ثانیه</span>
            <span>${i("cpu")} ${p(a.memory_limit)} مگابایت</span>
            <span>${i("shield")} ${p(a.test_count)} تست</span>
          </div>
        </div>
        <div class="ws-tools">
          ${a.prev?`<a class="btn btn-sm btn-outline" href="${Y(a.prev.id)}" title="${m(a.prev.title)}">${i("chevronRight")} قبلی</a>`:""}
          ${a.next?`<a class="btn btn-sm btn-outline" href="${Y(a.next.id)}" title="${m(a.next.title)}">بعدی ${i("chevronLeft")}</a>`:""}
          <button class="btn btn-sm btn-outline" id="bookmark-btn">${i("bookmark")} <span>${o?"ذخیره شده":"ذخیره"}</span></button>
        </div>
      </div>

      <div class="ws-grid" id="ws-grid" style="--split:${Math.round(lt*100)}%">
        <section class="ws-pane problem-pane" aria-label="صورت مسئله">
          <div class="pane-tabs" role="tablist">
            <button class="pane-tab active" data-ptab="desc">توضیحات</button>
            <button class="pane-tab" data-ptab="hints">راهنما ${a.hints?.length?`<span class="badge" style="padding:0 6px;margin-inline-start:4px">${p(a.hints.length)}</span>`:""}</button>
            <button class="pane-tab" data-ptab="solution">راه‌حل</button>
          </div>
          <div class="pane-body" id="pane-body"></div>
        </section>

        <div class="splitter" id="splitter" role="separator" aria-orientation="vertical" aria-label="تغییر اندازه‌ی پنل‌ها" title="برای تغییر اندازه بکشید"></div>

        <section class="ws-pane editor-pane" aria-label="ویرایشگر کد">
          <div class="editor-top">
            <div class="lang-switch" id="lang-switch" role="group" aria-label="زبان برنامه‌نویسی">
              <button data-lang="py" class="${r==="py"?"active":""}" ${l.includes("py")?"":"disabled"}>Python</button>
              <button data-lang="cpp" class="${r==="cpp"?"active":""}" ${l.includes("cpp")?"":"disabled"}>C++</button>
            </div>
            <span class="dim" id="draft-state" style="font-size:.72rem"></span>
            <div class="editor-tools">
              <button class="tool-btn" id="font-down" title="کوچک‌تر کردن فونت">A−</button>
              <button class="tool-btn" id="font-up" title="بزرگ‌تر کردن فونت">A+</button>
              <button class="tool-btn" id="copy-code" title="کپی کد">${i("copy")}</button>
              <button class="tool-btn" id="clear-code" title="پاک کردن">${i("trash")}</button>
              <button class="tool-btn" id="reset-code" title="بازگشت به کد اولیه">${i("refresh")}</button>
              <button class="tool-btn" id="save-code" title="ذخیره‌ی کد">${i("save")}</button>
            </div>
          </div>
          <div class="editor-host" id="editor-host">
            <div class="editor-loading"><div class="spinner"></div><span>ویرایشگر در حال بارگذاری…</span></div>
          </div>
          <div class="editor-actions">
            ${j?`<div class="offline-code-note">${i("info")} در این نسخه‌ی نمایشی، کد را می‌نویسید و ذخیره می‌کنید؛ اجرای خودکار و داوری در نسخه‌ی کامل نصب‌شده انجام می‌شود.</div>`:""}
            <button class="btn btn-outline" id="run-btn" ${j?'disabled title="اجرای خودکار کد در این نسخه فعال نیست"':""}>${i("play")} اجرای کد</button>
            <button class="btn btn-primary" id="submit-btn" ${j?'disabled title="داوری خودکار در این نسخه فعال نیست"':""}>${i("send")} ارسال پاسخ</button>
            <span class="dim" id="action-state" style="font-size:.72rem;margin-inline-start:auto">${j?"نسخه‌ی نمایشی · کدنویسی و ذخیره":"Ctrl+Enter اجرا · Ctrl+Shift+Enter ذخیره"}</span>
          </div>
          <div class="stdin-box" id="stdin-box">
            <div class="stdin-head" id="stdin-head" role="button" tabindex="0" aria-expanded="false">
              ${i("terminal")} ورودی سفارشی (stdin)
              <span class="chev">${i("chevronDown")}</span>
            </div>
            <div class="stdin-body">
              <textarea id="stdin" spellcheck="false" placeholder="ورودی برنامه را اینجا بنویسید…">${m(a.samples?.[0]?.input||"")}</textarea>
              <p class="stdin-hint">این متن هنگام اجرا به‌عنوان ورودی برنامه استفاده می‌شود. می‌توانید از نمونه‌ها بارگذاری کنید.</p>
            </div>
          </div>
          <div class="console">
            <div class="console-head">
              <button class="console-tab active" data-ctab="output">خروجی</button>
              <button class="console-tab" data-ctab="stderr">خطاها</button>
              <button class="console-tab" data-ctab="tests">تست‌ها</button>
              <span class="console-status"><span class="dot" id="status-dot"></span><span id="console-status-text">آماده</span></span>
            </div>
            <div class="console-body" id="console-body"><span class="console-empty">برای دیدن خروجی، کد را اجرا کن یا پاسخ را ارسال کن.</span></div>
            <div class="verdict-bar info" id="verdict-bar" hidden></div>
          </div>
        </section>
      </div>
    </div>`;let H=h=>t.querySelector(h),W=H("#pane-body"),O=H("#console-body"),Z=H("#verdict-bar"),yt=H("#status-dot"),_=H("#console-status-text"),w=H("#action-state"),A=H("#stdin-box"),I=H("#stdin"),V=H("#draft-state");function st(){let h=a.samples||[];W.innerHTML=`
      ${f?`<div class="solved-banner">${i("checkCircle")} این تمرین را قبلاً حل کرده‌ای. می‌توانی دوباره امتحان کنی یا راه‌حل را ببینی.</div>`:""}
      ${f?"":ot({compact:!0,title:"کودی: قبل از کدنویسی",text:j?"صورت مسئله و نمونه‌ها را با دقت بخوان، ورودی را روی کاغذ برای یک نمونه‌ی کوچک اجرا کن و بعد کد را در ویرایشگر بنویس. تب «راهنما» هم قدم‌به‌قدم کمکت می‌کند.":"صورت مسئله و نمونه‌ها را بخوان، ورودی دلخواه را در جعبه‌ی stdin بگذار و اول «اجرای کد» را بزن. اگر منطق را فهمیدی، پاسخ را ارسال کن؛ تب «راهنما» هم قدم‌به‌قدم کمکت می‌کند.",className:"problem-mascot-note"})}
      <div class="prose statement-block">${a.statement}</div>

      <div class="io-grid">
        <div class="io-box"><b>ورودی</b>${a.input_format}</div>
        <div class="io-box"><b>خروجی</b>${a.output_format}</div>
      </div>

      <div class="constraints-box">
        <b>${i("info")} محدودیت‌ها</b>
        ${a.constraints}
      </div>

      ${h.length?`
        <div class="samples">
          <h3 style="font-size:.92rem;margin:18px 0 10px">نمونه‌های ورودی و خروجی</h3>
          ${h.map((M,T)=>`
            <div class="sample">
              <div class="sample-head">
                <span>نمونه ${p(T+1)}</span>
                <button class="btn btn-sm btn-ghost" data-load-sample="${T}">${i("play")} بارگذاری در ورودی</button>
              </div>
              <div class="sample-cols">
                <div class="sample-col"><b>ورودی</b><pre>${m(M.input)}</pre></div>
                <div class="sample-col"><b>خروجی</b><pre>${m(M.output)}</pre></div>
              </div>
            </div>`).join("")}
        </div>`:""}

      <p class="dim" style="font-size:.76rem;margin-top:16px">
        ${i("shield")} پاسخ شما روی ${p(a.test_count)} تست ارزیابی می‌شود؛ محدودیت زمان ${p(a.time_limit)} ثانیه و حافظه ${p(a.memory_limit)} مگابایت است.
        ${l.length===1?`این تمرین فقط با ${Qa(l[0])} قابل ارسال است.`:"می‌توانی بین پایتون و C++ جابه‌جا شوی."}
      </p>`,W.querySelectorAll("[data-load-sample]").forEach(M=>{M.addEventListener("click",()=>{let T=h[Number(M.dataset.loadSample)];T&&(I.value=T.input,A.classList.add("open"),H("#stdin-head").setAttribute("aria-expanded","true"),k("ورودی نمونه بارگذاری شد","حالا می‌توانی کد را اجرا کنی.","info",2400))})})}function Ne(){let h=a.hints||[],M=h.length?Math.round(u/h.length*100):0;W.innerHTML=`
      <div class="statement-block">
        <h3 style="font-size:.95rem">راهنماهای مرحله‌به‌مرحله</h3>
        <p class="muted" style="font-size:.85rem">هر راهنما یک قدم به حل مسئله نزدیک‌ترت می‌کند. سعی کن قبل از دیدن راهنمای بعدی، خودت فکر کنی.</p>
      </div>
      ${h.length?`
        <div class="row" style="justify-content:space-between;margin-bottom:10px">
          <span class="badge badge-brand">${p(u)} از ${p(h.length)} راهنما</span>
          <div class="progress" style="width:120px"><span style="width:${M}%"></span></div>
        </div>
        <div class="hint-list">
          ${h.slice(0,u).map((T,B)=>`
            <div class="hint-item"><span class="hint-n">${p(B+1)}</span><div>${T}</div></div>`).join("")}
        </div>
        ${u<h.length?`
          <div class="hint-locked">
            <p>${u===0?"تا حالا راهنمایی باز نکرده‌ای.":"راهنمای بعدی چیزی را لو می‌دهد؛ اگر واقعاً گیر کرده‌ای بازش کن."}</p>
            <button class="btn btn-primary" id="reveal-hint">${i("lightbulb")} نمایش راهنمای ${p(u+1)}</button>
          </div>`:`<div class="solution-warn" style="margin-top:14px">${i("checkCircle")}<p>همه‌ی راهنماها را دیده‌ای. حالا کد را کامل کن و ارسال کن.</p></div>`}
      `:`<div class="empty">${i("info")}<h3>راهنمایی ثبت نشده</h3><p>برای این تمرین راهنمای جداگانه‌ای در نظر گرفته نشده است.</p></div>`}`,H("#reveal-hint")?.addEventListener("click",()=>{u=Math.min(h.length,u+1);try{sessionStorage.setItem(_s+a.id,String(u))}catch{}Ne()})}function Wt(){if(!v){W.innerHTML=`
        <div class="solution-warn">${i("warning")}<p>راه‌حل را قبل از تلاش جدی باز نکن. اول خودت کد بزن؛ اگر حل شد که عالی، اگر گیر کردی راه‌حل را ببین و دوباره از صفر بنویس.</p></div>
        <div class="hint-locked">
          <p>راه‌حل شامل توضیح الگوریتم و کد مرجع است.</p>
          <button class="btn btn-outline" id="load-solution" ${b?"disabled":""}>${b?'<span class="spinner" style="width:15px;height:15px"></span>':i("eye")} نمایش راه‌حل</button>
        </div>`,H("#load-solution")?.addEventListener("click",Fs);return}W.innerHTML=`
      <div class="statement-block">
        <h3 style="font-size:.95rem;display:flex;gap:7px;align-items:center">${i("lightbulb")} توضیح راه‌حل</h3>
        <div class="prose">${v.explanation||v.explanation===""?v.explanation:a.explanation||""}</div>
      </div>
      ${v.hints?.length?`<div class="hint-list" style="margin-bottom:16px">${v.hints.map((h,M)=>`<div class="hint-item"><span class="hint-n">${p(M+1)}</span><div>${h}</div></div>`).join("")}</div>`:""}
      <div class="solution-warn">${i("info")}<p>این یک پیاده‌سازی مرجع است؛ راه‌حل‌های دیگر هم می‌توانند درست باشند. کد را در ذهن تحلیل کن، نه فقط کپی.</p></div>
      <div class="card" style="overflow:hidden">
        <div class="code-tabs" id="solution-tabs">
          ${v.solution_py?`<button class="code-tab ${r!=="cpp"?"active":""}" data-sol-lang="py">Python</button>`:""}
          ${v.solution_cpp?`<button class="code-tab ${r==="cpp"?"active":""}" data-sol-lang="cpp">C++</button>`:""}
        </div>
        <div class="code-body">
          <button class="copy-fab" data-copy-solution>${i("copy")} کپی</button>
          ${v.solution_py?`<pre class="example-code" data-sol-code="py" ${r==="cpp"?"hidden":""}>${m(v.solution_py)}</pre>`:""}
          ${v.solution_cpp?`<pre class="example-code" data-sol-code="cpp" ${r==="cpp"?"":"hidden"}>${m(v.solution_cpp)}</pre>`:""}
        </div>
      </div>
      <button class="btn btn-outline btn-sm" id="use-solution" style="margin-top:12px">${i("copy")} قرار دادن در ویرایشگر</button>`,W.querySelectorAll("[data-sol-lang]").forEach(h=>{h.addEventListener("click",()=>{let M=h.dataset.solLang;W.querySelectorAll("[data-sol-lang]").forEach(T=>T.classList.toggle("active",T===h)),W.querySelectorAll("[data-sol-code]").forEach(T=>{T.hidden=T.dataset.solCode!==M})})}),W.querySelector("[data-copy-solution]")?.addEventListener("click",()=>{let h=[...W.querySelectorAll("[data-sol-code]")].find(M=>!M.hidden);Gt(h?.textContent||"","راه‌حل کپی شد")}),H("#use-solution")?.addEventListener("click",()=>{let h=r==="cpp"?v.solution_cpp||v.solution_py:v.solution_py||v.solution_cpp;h&&(y?.setValue(h),c.set(r,h),$.setDraft(a.id,r,h),xt(!0),k("راه‌حل در ویرایشگر قرار گرفت","حالا می‌توانی آن را اجرا کنی.","info",2600),me("desc"))})}function me(h){x=h,t.querySelectorAll("[data-ptab]").forEach(M=>{M.classList.toggle("active",M.dataset.ptab===h)}),h==="desc"?st():h==="hints"?Ne():Wt()}async function Fs(){if(!(v||b)){b=!0,Wt();try{v=await E.solution(a.id)}catch(h){b=!1,k("راه‌حل بارگذاری نشد",Tt(h),"error"),Wt();return}b=!1,Wt()}}function ct(h){q=h,t.querySelectorAll("[data-ctab]").forEach(M=>{M.classList.toggle("active",M.dataset.ctab===h)}),C&&Kt(C)}function $t(h,M){yt.className="dot "+h,_.textContent=M}function wt(h,M){Z.hidden=!1,Z.className=`verdict-bar ${h}`,Z.innerHTML=M}function In(h){return`<div class="meta">${m(h)}</div>`}function Kt(h){if(h.type==="run"){if(q==="tests"){O.className="console-body",O.innerHTML='<div class="console-empty">برای این اجرا داوری انجام نشده است. دکمه‌ی «ارسال پاسخ» را بزن تا همه‌ی تست‌ها بررسی شوند.</div>';return}if(q==="stderr"){O.className="console-body stderr",O.textContent=h.stderr||"خطایی ثبت نشد.";return}O.className="console-body";let M=h.stdout||(h.compile_error?"":"برنامه خروجی‌ای تولید نکرد.");O.textContent=M+(h.stdout?`
`:"")+(h.timed_out&&!h.stderr?`
⏱ زمان اجرا به پایان رسید.`:""),h.stderr&&!h.compile_error&&(O.textContent+=`
${h.stderr}`),h.compile_error&&(O.textContent=h.stderr||"خطای کامپایل");return}if(q==="output"){let M=h.results?.find(T=>T.status==="accepted");O.className="console-body",O.textContent=h.verdict==="accepted"?`همه‌ی ${h.total} تست با موفقیت پاس شد.

زمان کل: ${h.time_ms} میلی‌ثانیه
امتیاز این تمرین: ${a.points}`:h.results?.length?h.results.map(T=>`تست ${T.index+1}: ${Ms(T.status)}`).join(`
`):"نتیجه‌ای برای نمایش نیست.",h.verdict==="compile_error"&&(O.className="console-body stderr",O.textContent=h.compile_message||h.message||"کد کامپایل نشد.");return}if(q==="stderr"){let M=(h.results||[]).filter(T=>T.stderr);O.className="console-body stderr",O.textContent=h.verdict==="compile_error"?h.compile_message||"خطای کامپایل":M.length?M.map(T=>`— تست ${T.index+1} (${Ms(T.status)})
${T.stderr}`).join(`

`):"خطای زمان اجرا ثبت نشده است.";return}Ys(h)}function Vs(h){return!h.input&&!h.expected&&!h.actual&&!h.stderr?"":`<div class="test-detail" hidden>
      ${h.input!==void 0?`<div><b>ورودی</b><pre>${m(h.input)}</pre></div>`:""}
      ${h.expected!==void 0?`<div><b>انتظار</b><pre>${m(h.expected)}</pre></div>`:""}
      ${h.actual!==void 0?`<div><b>خروجی شما</b><pre>${m(h.actual||"(خالی)")}</pre></div>`:""}
      ${h.stderr?`<div><b>خطا</b><pre>${m(h.stderr)}</pre></div>`:""}
    </div>`}function Ys(h){O.className="console-body tests";let M=h.results||[];if(!M.length){O.innerHTML=`<div class="console-empty">${h.verdict==="compile_error"?"کد کامپایل نشد؛ ابتدا خطاها را برطرف کن.":"نتیجه‌ی تستی موجود نیست."}</div>`;return}O.innerHTML=`
      <div class="test-list">
        <div class="row" style="justify-content:space-between;margin-bottom:4px;font-size:.76rem;color:var(--text-3)">
          <span>${p(h.passed)} از ${p(h.total)} تست پاس شد</span>
          <span>${p(h.time_ms)} میلی‌ثانیه</span>
        </div>
        ${M.map(T=>{let B=Ee[T.status]||{label:T.status,cls:""};return`
            <div class="test-block" data-test="${T.index}">
              <div class="test-row ${B.cls}" data-toggle-test="${T.index}">
                <span class="t-n">${T.status==="accepted"?i("check"):p(T.index+1)}</span>
                <span>${T.sample?"تست نمونه":"تست پنهان"} ${p(T.index+1)}</span>
                ${T.time_ms?`<span class="t-time">${p(T.time_ms)}ms</span>`:""}
                <span class="t-status">${B.label}</span>
              </div>
              ${Vs(T)}
            </div>`}).join("")}
      </div>`,O.querySelectorAll("[data-toggle-test]").forEach(T=>{T.addEventListener("click",()=>{let B=T.parentElement.querySelector(".test-detail");B&&(B.hidden=!B.hidden)})})}let Xs=()=>{let h=y?y.getValue():c.get(r)||"";c.set(r,h),$.setDraft(a.id,r,h),$.isGuest?V.textContent="ذخیره در مرورگر":E.saveDraft(a.id,r,h).then(()=>{let M=new Date,T=String(M.getHours()).padStart(2,"0"),B=String(M.getMinutes()).padStart(2,"0");V.textContent=`ذخیره شد ${p(`${T}:${B}`)}`}).catch(()=>{V.textContent="ذخیره نشد"})},je=oe(()=>xt(!0),1400);function xt(h){Xs(),h||k("کد ذخیره شد","پیش‌نویس شما نگه داشته شد.","success",2200)}function Ws(h,{keepCode:M=!0}={}){if(h===r)return;if(M&&y){let B=r,Dt=y.getValue();c.set(B,Dt),$.setDraft(a.id,B,Dt),$.isGuest||E.saveDraft(a.id,B,Dt).catch(()=>{})}r=h,$.language=h;let T=c.get(r)??Ls(a,r);c.set(r,T),y?.setValue(T),y?.setLanguage(r),t.querySelectorAll("[data-lang]").forEach(B=>{B.classList.toggle("active",B.dataset.lang===r)}),V.textContent="",je()}t.querySelectorAll("[data-lang]").forEach(h=>{h.addEventListener("click",()=>{h.disabled||(Ws(h.dataset.lang),y?.focus())})});for(let h of l)c.set(h,Ls(a,h));Ss(H("#editor-host"),{value:c.get(r),language:r,fontSize:$.fontSize,onChange:h=>{c.set(r,h),$.setDraft(a.id,r,h)},onSave:()=>xt(!0),onRun:()=>Ve()}).then(h=>{if(L){h.dispose();return}y=h,h.fallback&&!j&&k("ویرایشگر ساده فعال شد","نسخه‌ی پیشرفته بارگذاری نشد؛ می‌توانی کد را همین‌جا بنویسی.","warn",5e3),V.textContent=$.isGuest?"ذخیره در مرورگر":""}).catch(()=>{V.textContent=""});let Be=H("#ws-grid"),Ht=H("#splitter"),Jt=!1,Ge=h=>{window.innerWidth<=1080||(Jt=!0,Ht.classList.add("dragging"),document.body.classList.add("resizing"),Ht.setPointerCapture?.(h.pointerId),h.preventDefault())},Re=h=>{if(!Jt)return;let M=Be.getBoundingClientRect(),T=De((M.right-h.clientX)/M.width,.3,.7);Be.style.setProperty("--split",`${Math.round(T*100)}%`),$.splitRatio=T,y?.layout()},Zt=()=>{Jt&&(Jt=!1,Ht.classList.remove("dragging"),document.body.classList.remove("resizing"),y?.layout())};Ht.addEventListener("pointerdown",Ge),window.addEventListener("pointermove",Re),window.addEventListener("pointerup",Zt),window.addEventListener("pointercancel",Zt);let Ue=H("#run-btn"),Fe=H("#submit-btn");function Qt(h,M=""){g=h,Ue.disabled=h,Fe.disabled=h,h?($t("busy",M),w.textContent=M):w.textContent="Ctrl+Enter اجرا · Ctrl+Shift+Enter ذخیره"}function Ks(h){C={type:"run",...h};let M=h.compile_error||h.timed_out||!h.ok&&h.stderr;if(h.compile_error){$t("err","خطای کامپایل"),wt("failed",`${i("warning")} <span>کد کامپایل نشد</span>`),ct("stderr");return}$t(M?"err":"ok",M?"پایان با خطا":"اجرا شد");let T=!h.timed_out&&(h.exit_code<0||h.exit_code>=3221225472);wt(M?"failed":"info",`${i(M?"warning":"terminal")} <span>${M?"برنامه با خطا یا محدودیت تمام شد":"اجرا با موفقیت انجام شد"}</span>
       <small style="margin-inline-start:auto">${p(h.time_ms)} میلی‌ثانیه · ${h.timed_out?"محدودیت زمان":T?"توقف غیرمنتظره":`کد خروج ${p(h.exit_code)}`}</small>`),ct("output"),Kt(C)}async function Ve(){if(!g){if(j){k("اجرای خودکار در این نسخه فعال نیست","می‌توانید کد را بنویسید و ذخیره کنید تا بعداً ادامه دهید.","info",4800);return}if(!y){k("ویرایشگر آماده نیست","کمی صبر کن و دوباره تلاش کن.","warn");return}Qt(!0,"در حال اجرا…"),q="output",ct("output"),O.className="console-body",O.innerHTML='<div class="console-empty">در حال اجرا…</div>',Z.hidden=!0;try{let h=await E.run({language:r,code:y.getValue(),stdin:I.value});Ks(h)}catch(h){$t("err","خطا در اجرا"),wt("failed",`${i("warning")} <span>${m(Tt(h))}</span>`),O.className="console-body stderr",O.textContent=Tt(h)}finally{Qt(!1)}}}function Js(h){if(C={type:"submit",...h},h.verdict==="accepted"){let T=!f;if($t("ok","پذیرفته شد"),wt("accepted",`${i("checkCircle")} <span>${m(h.message||"پاسخ درست")}</span>
        <small style="margin-inline-start:auto">${p(h.passed)} از ${p(h.total)} تست · ${p(h.time_ms)}ms</small>`),ct("tests"),Kt(C),T){f=!0,$.markSolved(a.id),H("#solved-badge").innerHTML=`<span class="badge badge-success">${i("check")} حل شده</span>`,x==="desc"&&st();let B=$.isGuest?!0:h.first_solve,Dt=$.isGuest?a.points:h.points_awarded||0,Qs=B?`+${p(Dt)} امتیاز`:"قبلاً حل شده بود";k("آفرین! پاسخ درست بود",`${h.message} ${Qs}`,"success",5200),$.isGuest||$.refresh(),B&&a.next&&wt("accepted",`${i("checkCircle")} <span>پاسخ درست! ${m(h.message)}</span>
            <a class="btn btn-sm btn-success" style="margin-inline-start:auto" href="${Y(a.next.id)}">تمرین بعدی ${i("chevronLeft")}</a>`)}else k("پاسخ درست بود","این تمرین قبلاً در پیشرفت شما ثبت شده است.","success",3600);return}$t("err","پاسخ نادرست");let M={wrong_answer:"پاسخ چند تست با خروجی مورد انتظار متفاوت است.",runtime_error:"برنامه در زمان اجرا متوقف شد؛ پیام خطا را ببین.",time_limit:"زمان اجرا از محدودیت بیشتر شد؛ احتمالاً حلقه بی‌پایان داری.",compile_error:"کد کامپایل نشد؛ خطاهای نحوی را برطرف کن."};wt("failed",`${i("warning")} <span>${m(M[h.verdict]||h.message||"پاسخ نادرست")}</span>
      <small style="margin-inline-start:auto">${p(h.passed)} از ${p(h.total)} تست</small>`),ct("tests"),Kt(C),h.verdict==="compile_error"&&ct("stderr"),h.hint&&k("یک راهنما برایت داریم",h.hint.replace(/<[^>]+>/g,"").slice(0,120),"info",6e3)}async function Zs(){if(!g){if(j){k("داوری خودکار در این نسخه فعال نیست","پاسخ شما ذخیره می‌شود؛ در نسخه‌ی کامل روی همه‌ی تست‌ها داوری می‌شود.","info",4800);return}if(!y){k("ویرایشگر آماده نیست","","warn");return}Qt(!0,"در حال داوری…"),O.className="console-body",O.innerHTML='<div class="console-empty">در حال ارسال و ارزیابی روی همه‌ی تست‌ها…</div>',Z.hidden=!0,q="tests",ct("tests");try{let h=await E.submit({problem_id:a.id,language:r,code:y.getValue()});Js(h),xt(!0)}catch(h){$t("err","ارسال نشد"),wt("failed",`${i("warning")} <span>${m(Tt(h))}</span>`),O.className="console-body stderr",O.textContent=Tt(h)}finally{Qt(!1)}}}Ue.addEventListener("click",Ve),Fe.addEventListener("click",Zs);let Ye=()=>{let h=A.classList.toggle("open");H("#stdin-head").setAttribute("aria-expanded",String(h))};H("#stdin-head").addEventListener("click",Ye),H("#stdin-head").addEventListener("keydown",h=>{(h.key==="Enter"||h.key===" ")&&(h.preventDefault(),Ye())}),H("#bookmark-btn").addEventListener("click",async h=>{let M=h.currentTarget,T=()=>{Xe(),M.innerHTML=`${i("bookmark")} <span>${o?"ذخیره شده":"ذخیره"}</span>`,M.classList.toggle("btn-primary",o),M.classList.toggle("btn-outline",!o)};if($.isGuest){o=$.toggleBookmark(a.id),T(),k(o?"ذخیره شد":"حذف شد","","success",2e3);return}try{await E.bookmark(a.id),o=$.toggleBookmark(a.id),T(),k(o?"ذخیره شد":"از ذخیره‌ها حذف شد","","success",2e3)}catch(B){k("ذخیره نشد",B.message,"error")}});function Xe(){let h=H("#bookmark-btn");h&&(h.classList.toggle("btn-primary",o),h.classList.toggle("btn-outline",!o))}return Xe(),H("#copy-code").addEventListener("click",()=>Gt(y?.getValue()||"","کد کپی شد")),H("#save-code").addEventListener("click",()=>xt(!1)),H("#clear-code").addEventListener("click",async()=>{await Bt({title:"پاک کردن کد؟",message:"کل کد این تمرین پاک می‌شود. پیش‌نویس فعلی از بین می‌رود.",confirmText:"پاک کن",danger:!0})&&(y?.setValue(""),y?.focus(),c.set(r,""),$.setDraft(a.id,r,""),xt(!0))}),H("#reset-code").addEventListener("click",async()=>{if(await Bt({title:"بازگشت به کد اولیه؟",message:"کد فعلی با قالب اولیه‌ی این زبان جایگزین می‌شود.",confirmText:"بازنشانی"})){let h=Es(a,r)||"";y?.setValue(h),c.set(r,h),$.setDraft(a.id,r,h),xt(!0)}}),H("#font-up").addEventListener("click",()=>{let h=De((y?.getFontSize?.()||$.fontSize)+1,11,22);$.fontSize=h,y?.setFontSize(h)}),H("#font-down").addEventListener("click",()=>{let h=De((y?.getFontSize?.()||$.fontSize)-1,11,22);$.fontSize=h,y?.setFontSize(h)}),t.querySelectorAll("[data-ptab]").forEach(h=>{h.addEventListener("click",()=>me(h.dataset.ptab))}),t.querySelectorAll("[data-ctab]").forEach(h=>{h.addEventListener("click",()=>ct(h.dataset.ctab))}),me("desc"),$.setLastPosition(a.id,a.chapter),()=>{L=!0,je.cancel();try{if(y){let h=y.getValue();c.set(r,h),$.setDraft(a.id,r,h),$.isGuest||E.saveDraft(a.id,r,h).catch(()=>{})}}catch{}Ht.removeEventListener("pointerdown",Ge),window.removeEventListener("pointermove",Re),window.removeEventListener("pointerup",Zt),window.removeEventListener("pointercancel",Zt),document.body.classList.remove("resizing"),y?.dispose()}}function tn(t,e){if(!e?.length)return null;let s=0;e.forEach((l,r)=>{t>=l.threshold&&(s=r)});let n=e[s],a=e[s+1];return{name:n.name,tagline:n.tagline,progress:a?Math.round((t-n.threshold)*100/(a.threshold-n.threshold)):100,next:a?.name||null,next_points:a?.threshold??null}}function vt(t,e,s,n=""){return`
    <div class="card stat-card">
      <div class="s-top"><span class="s-ico">${i(t)}</span><span class="s-label">${e}</span></div>
      <b>${s}${n?` <small>${n}</small>`:""}</b>
    </div>`}function As(t){return t.map(e=>`
    <div class="chapter-progress-row">
      <span class="cpr-name"><a href="${X(e.id)}">${m(e.title)}</a></span>
      <div class="progress ${e.percent>=100?"success":""}"><span style="width:${e.percent}%"></span></div>
      <small>${p(e.solved)}/${p(e.total)}</small>
    </div>`).join("")}function qs(t){return t.length?t.map(e=>`
    <div class="bookmark-mini">
      ${i("bookmark")}
      <a href="${Y(e.id)}">${m(e.title)}</a>
      ${K(e.difficulty)}
    </div>`).join(""):'<p class="dim" style="font-size:.82rem;margin:0">هنوز تمرینی ذخیره نکرده‌ای. در صفحه‌ی هر تمرین روی «ذخیره» بزن.</p>'}function Is(t){return t.length?`<div class="reco-grid">${t.map(e=>`
    <a class="reco-card" href="${Y(e.id)}">
      <b>${m(e.title)}</b>
      <small>${m(e.chapter_title||"")} · ${p(e.points)} امتیاز</small>
    </a>`).join("")}</div>`:'<p class="dim" style="font-size:.82rem;margin:0">همه‌ی تمرین‌ها را حل کرده‌ای؛ فوق‌العاده است!</p>'}function en(t){return`
    <a class="flow-mini ${t.solved?"solved":""}" href="${ht(t.id)}">
      <span class="fm-state">${i(t.solved?"checkCircle":"circle")}</span>
      <span class="fm-main">
        <b>${m(t.title)}</b>
        <small>${p(t.points)} امتیاز${t.attempts?` · ${p(t.attempts)} تلاش`:""}</small>
      </span>
      <span class="fm-score">${t.solved?`${p(t.best_score)} / ${p(t.max_score)}`:`<span class="diff ${m(t.difficulty)}">${Me[t.difficulty]||""}</span>`}</span>
    </a>`}function sn(t,e){let s=e.percent||0,n=t.slice(0,5);return`
    <div class="card dash-card">
      <h3>${i("flow")} کارگاه فلوچارت <span class="spacer"></span><a href="#/chapter/flowchart" style="font-size:.76rem;font-weight:600">همه‌ی تمرین‌ها ${i("chevronLeft")}</a></h3>
      <div class="flow-dash-head">
        <div class="progress ${s>=100?"success":""}"><span style="width:${s}%"></span></div>
        <small>${p(e.solved)} از ${p(e.total)} · ${p(s)}٪</small>
      </div>
      ${n.length?`<div class="flow-mini-list">${n.map(en).join("")}</div>`:'<p class="dim" style="font-size:.82rem;margin:0">هنوز تمرین فلوچارتی منتشر نشده است.</p>'}
    </div>`}function an(t){return t?.entries?.length?`
    <div class="card dash-card">
      <h3>${i("trophy")} جدول رتبه‌ها</h3>
      ${t.me?`<div class="lb-me"><span>رتبه‌ی شما</span><b>${p(t.me.rank)}</b><small>از ${p(t.total_students)} دانشجو</small></div>`:""}
      <div class="lb-list">
        ${t.entries.slice(0,7).map(e=>`
          <div class="lb-row ${t.me&&e.user_id===t.me.user_id?"me":""}">
            <span class="lb-rank">${p(e.rank)}</span>
            <span class="lb-name">${m(e.display_name)}</span>
            <span class="lb-points">${p(e.points)}</span>
          </div>`).join("")}
      </div>
    </div>`:""}async function Cs(t){t.innerHTML=`<div class="shell" style="padding-top:34px"><div class="skeleton" style="height:120px;margin-bottom:20px;border-radius:22px"></div><div class="stack">${'<div class="skeleton" style="height:64px;border-radius:12px"></div>'.repeat(4)}</div></div>`;let e=[],s=[],n=[],a=$.meta?.levels||[];try{let[b,g,y]=await Promise.all([E.problems({}),E.chapters(),E.flowcharts().catch(()=>({exercises:[]}))]);e=b.problems,s=g.chapters,n=y.exercises||[]}catch(b){k("خطا در بارگذاری",b.message,"error")}let l=e.filter(b=>$.isSolved(b.id)),r=l.reduce((b,g)=>b+g.points,0),f=e.filter(b=>$.isBookmarked(b.id)),o=tn(r,a),c=e.length||($.meta?.stats?.problem_count??103),d=c?Math.round(l.length*1e3/c)/10:0,u=s.map(b=>{let g=e.filter(x=>x.chapter===b.id),y=g.filter(x=>$.isSolved(x.id)).length;return{...b,solved:y,total:g.length,percent:g.length?Math.round(y*1e3/g.length)/10:0}}),v=s.map(b=>{let g=e.find(y=>y.chapter===b.id&&!$.isSolved(y.id));return g?{...g,chapter_title:b.title}:null}).filter(Boolean).slice(0,4);t.innerHTML=`
    <div class="shell">
      <div class="page-head" style="padding-bottom:4px">
        <div class="crumbs"><a href="#/">خانه</a>${i("chevronLeft")}<span>داشبورد</span></div>
        <span class="eyebrow">${i("dashboard")} پیشرفت من</span>
        <h1>داشبورد یادگیری</h1>
      </div>

      <div class="dash-hero" style="margin-top:18px">
        <span class="avatar" style="background:linear-gradient(135deg,#64748b,#94a3b8)">م</span>
        <div>
          <h1>سلام، مهمان</h1>
          <p>الان در حالت مهمان هستی؛ پیشرفتت فقط در همین مرورگر ذخیره می‌شود.</p>
          <div class="row" style="margin-top:10px">
            <button class="btn btn-primary btn-sm" data-open-auth="register">${i("user")} ساخت حساب رایگان</button>
            <button class="btn btn-outline btn-sm" data-open-auth="login">ورود</button>
          </div>
        </div>
        ${o?`
          <div class="lvl">
            <div class="lvl-head"><span>${m(o.name)}</span><b>${p(o.progress)}٪</b></div>
            <div class="progress"><span style="width:${o.progress}%"></span></div>
            <small>${p(r)} امتیاز از تمرین‌های حل‌شده</small>
          </div>`:""}
      </div>

      <div class="stat-cards">
        ${vt("checkCircle","تمرین حل‌شده",p(l.length),`از ${p(c)}`)}
        ${vt("target","درصد پیشرفت",p(d),"٪")}
        ${vt("star","امتیاز",p(r))}
        ${vt("bookmark","ذخیره‌شده",p(f.length))}
      </div>

      <div class="dash-grid">
        <div>
          <div class="card dash-card">
            <h3>${i("chart")} پیشرفت فصل‌ها</h3>
            ${u.length?As(u):'<p class="dim">داده‌ای موجود نیست.</p>'}
          </div>
          <div class="card dash-card">
            <h3>${i("sparkles")} پیشنهاد بعدی</h3>
            ${Is(v)}
          </div>
          <div class="card dash-card flow-cta-card">
            <h3>${i("flow")} کارگاه فلوچارت</h3>
            <p>الگوریتم‌ها را با بلوک‌های گرافیکی طراحی کنید و ارزیابی ساختاری بگیرید. ${n.length?`${p(n.length)} تمرین آماده است.`:""}</p>
            <a class="btn btn-primary btn-block" href="#/chapter/flowchart">${i("play")} ورود به کارگاه فلوچارت</a>
          </div>
          <div class="card dash-card">
            <h3>${i("checkCircle")} تمرین‌های حل‌شده</h3>
            ${l.length?`<div class="bookmark-mini-list">${l.slice(0,12).map(b=>`
              <div class="bookmark-mini"><span class="tl-ico solved">${i("check")}</span><a href="${Y(b.id)}">${m(b.title)}</a>${K(b.difficulty)}</div>`).join("")}</div>`:'<p class="dim" style="font-size:.84rem;margin:0">هنوز تمرینی حل نکرده‌ای. از مسیر یادگیری شروع کن.</p>'}
          </div>
        </div>
        <div>
          <div class="card dash-card">
            <h3>${i("bookmark")} تمرین‌های ذخیره‌شده</h3>
            ${qs(f)}
          </div>
          <div class="card dash-card">
            <h3>${i("lightbulb")} چرا حساب بسازم؟</h3>
            <ul class="prose" style="font-size:.84rem;padding-inline-start:18px;margin:0;color:var(--text-2)">
              <li>پیشرفت روی همه‌ی دستگاه‌ها می‌ماند.</li>
              <li>ارسال‌ها و فعالیت‌ها ثبت می‌شوند.</li>
              <li>پیش‌نویس کدها در حساب ذخیره می‌شود.</li>
              <li>می‌توانی مسیر را از همان‌جا که رها کردی ادامه بدهی.</li>
            </ul>
            <button class="btn btn-primary btn-block" style="margin-top:14px" data-open-auth="register">${i("user")} ساخت حساب</button>
          </div>
        </div>
      </div>
    </div>`,t.querySelectorAll("[data-open-auth]").forEach(b=>{b.addEventListener("click",()=>ft({mode:b.dataset.openAuth,onSuccess:()=>ue(t)}))}),z("داشبورد")}function nn(t){let e={accepted:["badge-success","پاسخ درست"],wrong_answer:["badge-danger","نادرست"],runtime_error:["badge-danger","خطای اجرا"],time_limit:["badge-danger","محدودیت زمان"],compile_error:["badge-danger","خطای کامپایل"]},[s,n]=e[t]||["badge",t];return`<span class="badge ${s}">${m(n)}</span>`}function rn(t,e){let s=t.problem_id?e.get(t.problem_id):null,a={solved:{icon:"check",cls:"solved",text:"را حل کردی"},review:{icon:"refresh",cls:"solved",text:"را دوباره حل کردی"},attempt:{icon:"warning",cls:"attempt",text:"را امتحان کردی"},bookmark:{icon:"bookmark",cls:"",text:"را ذخیره کردی"},join:{icon:"user",cls:"",text:"به Codino پیوستی"},login:{icon:"key",cls:"",text:"وارد حساب شدی"},sync:{icon:"refresh",cls:"",text:"پیشرفت مهمان منتقل شد"}}[t.kind]||{icon:"info",cls:"",text:""},l=s?`<a href="${Y(s.id)}">${m(s.title)}</a> ${a.text}`:a.text,r={wrong_answer:"پاسخ نادرست",runtime_error:"خطای زمان اجرا",time_limit:"محدودیت زمان",compile_error:"خطای کامپایل"},o=["attempt","sync"].includes(t.kind)&&t.detail?r[t.detail]||t.detail:"";return`
    <div class="tl-item">
      <span class="tl-ico ${a.cls}">${i(a.icon)}</span>
      <div class="tl-main"><b>${l}</b>${o?`<small>${m(p(o))}</small>`:""}</div>
      <span class="tl-time">${Ct(t.created_at)}</span>
    </div>`}async function on(t,e){let s=new Map;try{(await E.problems({})).problems.forEach(c=>s.set(c.id,c))}catch{}let n=e.stats,a=e.user,l=e.state?.last_problem_id,r=l&&s.get(l),f=n.submissions?Math.round(n.accepted/n.submissions*100):0;t.innerHTML=`
    <div class="shell">
      <div class="page-head" style="padding-bottom:4px">
        <div class="crumbs"><a href="#/">خانه</a>${i("chevronLeft")}<span>داشبورد</span></div>
        <span class="eyebrow">${i("dashboard")} پیشرفت من</span>
        <h1>داشبورد یادگیری</h1>
      </div>

      <div class="dash-hero" style="margin-top:18px">
        <span class="avatar">${m(le(a.display_name))}</span>
        <div>
          <h1>سلام، ${m(a.display_name)}</h1>
          <p>@${m(a.username)} · سطح فعلی: <b>${m(n.level.name)}</b> · ${p(n.overall_solved??n.solved)} مورد از ${p(n.overall_total??n.total)} حل‌شده</p>
          <div class="hero-rank-line">
            ${i("trophy")} رتبه‌ی شما <b>${p(n.rank??"—")}</b> از ${p(n.students??"—")} دانشجو
            <span class="dot-sep">·</span> ${i("flow")} ${p(n.flow_solved)} فلوچارت حل‌شده
          </div>
          ${r?`<div class="row" style="margin-top:10px"><a class="btn btn-sm btn-primary" href="${Y(r.id)}">${i("play")} ادامه‌ی ${m(r.title)}</a></div>`:""}
        </div>
        ${ps(n.level)}
      </div>

      <div class="stat-cards">
        ${vt("checkCircle","کل مسائل حل‌شده",p(n.overall_solved??n.solved),`از ${p(n.overall_total??n.total)}`)}
        ${vt("target","درصد پیشرفت",p(n.overall_percent??n.percent),"٪")}
        ${vt("star","امتیاز",p(n.points))}
        ${vt("flame","روزهای پیوسته",p(n.streak),"روز")}
      </div>

      <div class="dash-grid">
        <div>
          <div class="card dash-card">
            <h3>${i("chart")} پیشرفت فصل‌ها <span class="spacer"></span><a href="#/path" style="font-size:.76rem;font-weight:600">مسیر کامل ${i("chevronLeft")}</a></h3>
            ${As(e.chapters)}
          </div>

          ${sn(e.flowcharts||[],{solved:n.flow_solved||0,total:n.flow_total||0,percent:n.flow_percent||0})}

          <div class="card dash-card">
            <h3>${i("history")} آخرین ارسال‌ها</h3>
            ${e.recent.length?`
              <div class="table-wrap">
                <table class="data-table">
                  <thead><tr><th>تمرین</th><th>زبان</th><th>نتیجه</th><th>تست</th><th>زمان</th><th>تاریخ</th></tr></thead>
                  <tbody>
                    ${e.recent.map(o=>`
                      <tr>
                        <td><a href="${Y(o.problem_id)}">${m(o.title)}</a></td>
                        <td><span class="tag">${o.language==="cpp"?"C++":"Python"}</span></td>
                        <td>${nn(o.verdict)}</td>
                        <td class="tnum">${p(o.passed)}/${p(o.total)}</td>
                        <td class="tnum">${p(o.time_ms)}ms</td>
                        <td class="dim" style="font-size:.74rem;white-space:nowrap">${Ct(o.created_at)}</td>
                      </tr>`).join("")}
                  </tbody>
                </table>
              </div>`:'<p class="dim" style="font-size:.84rem;margin:0">هنوز پاسخی ارسال نکرده‌ای. یک تمرین انتخاب کن و اولین کدت را بفرست.</p>'}
          </div>

          <div class="card dash-card">
            <h3>${i("sparkles")} پیشنهاد بعدی</h3>
            ${Is(e.recommendations)}
          </div>

          ${e.solved_list.length?`
            <div class="card dash-card">
              <h3>${i("checkCircle")} آخرین تمرین‌های حل‌شده</h3>
              ${e.solved_list.map(o=>`
                <div class="bookmark-mini">
                  <span class="tl-ico solved">${i("check")}</span>
                  <a href="${Y(o.id)}">${m(o.title)}</a>
                  <span class="tag">${m(o.chapter_title)}</span>
                  <span class="dim" style="font-size:.7rem;white-space:nowrap">${Ct(o.solved_at)}</span>
                </div>`).join("")}
            </div>`:""}
        </div>

        <div>
          ${an(e.leaderboard)}
          <div class="card dash-card">
            <h3>${i("award")} کارنامه</h3>
            <div class="chapter-progress-row" style="grid-template-columns:1fr auto">
              <span class="cpr-name">کل ارسال‌ها</span><b class="tnum">${p(n.submissions)}</b>
            </div>
            <div class="chapter-progress-row" style="grid-template-columns:1fr auto">
              <span class="cpr-name">پاسخ‌های درست</span><b class="tnum" style="color:var(--success)">${p(n.accepted)}</b>
            </div>
            <div class="chapter-progress-row" style="grid-template-columns:1fr auto">
              <span class="cpr-name">نرخ موفقیت</span><b class="tnum">${p(f)}٪</b>
            </div>
            <div class="chapter-progress-row" style="grid-template-columns:1fr auto">
              <span class="cpr-name">تمرین‌های ذخیره‌شده</span><b class="tnum">${p(n.bookmarks)}</b>
            </div>
            <div class="progress" style="margin-top:10px"><span style="width:${f}%"></span></div>
          </div>

          <div class="card dash-card">
            <h3>${i("history")} فعالیت اخیر</h3>
            ${e.activity.length?`<div class="timeline-list">${e.activity.slice(0,12).map(o=>rn(o,s)).join("")}</div>`:'<p class="dim" style="font-size:.83rem;margin:0">فعالیتی ثبت نشده است.</p>'}
          </div>

          <div class="card dash-card">
            <h3>${i("bookmark")} ذخیره‌شده‌ها</h3>
            ${qs(e.bookmarks)}
          </div>
        </div>
      </div>
    </div>`,z("داشبورد")}async function ue(t){if(z("داشبورد"),$.isGuest)return await Cs(t),()=>{};t.innerHTML=`<div class="shell" style="padding-top:34px"><div class="skeleton" style="height:130px;margin-bottom:20px;border-radius:22px"></div><div class="stack">${'<div class="skeleton" style="height:80px;border-radius:14px"></div>'.repeat(4)}</div></div>`;try{let e=await E.dashboard();await on(t,e)}catch(e){if(e.status===401)return $.loadGuest(),await Cs(t),()=>{};t.innerHTML=`<div class="shell"><div class="empty" style="margin-top:40px">${i("warning")}<h3>داشبورد بارگذاری نشد</h3><p>${m(e.message)}</p><div class="row" style="justify-content:center;margin-top:14px"><button class="btn btn-primary" id="retry-dash">تلاش دوباره</button></div></div></div>`,t.querySelector("#retry-dash")?.addEventListener("click",()=>ue(t)),k("خطا در بارگذاری",e.message,"error")}return()=>{}}var ln=[{q:"آیا برای اجرای کد باید چیزی نصب کنم؟",a:"نه. کد شما روی سرور و داخل یک محیط ایزوله اجرا می‌شود و نتیجه در همان مرورگر نمایش داده می‌شود. فقط به یک مرورگر مدرن و اینترنت نیاز دارید."},{q:"پایتون بهتر است یا C++؟",a:"برای شروع، پایتون ساده‌تر است؛ چون تمرکز روی منطق برنامه‌نویسی می‌ماند. C++ برای درک عمیق‌تر حافظه، اشاره‌گرها و ساختارها ضروری است. توصیه می‌کنیم تمرین‌های هر فصل را در هر دو زبان، هر جا که پشتیبانی می‌شود، امتحان کنید."},{q:"داوری چگونه انجام می‌شود؟",a:"هر پاسخ روی مجموعه‌ای از تست‌ها اجرا می‌شود. خروجی برنامه با خروجی مرجع مقایسه می‌شود و نتیجه‌ی هر تست، زمان اجرا و پیام خطاها به شما نشان داده می‌شود. تعداد تلاش‌ها محدود نیست."},{q:"پیشرفت من کجا ذخیره می‌شود؟",a:"بدون حساب، پیشرفت در حافظه‌ی همان مرورگر ذخیره می‌شود. با ساخت حساب، حل‌شده‌ها، ارسال‌ها، پیش‌نویس کدها و تمرین‌های ذخیره‌شده روی سرور نگه‌داری می‌شوند و در دستگاه‌های دیگر هم در دسترس‌اند."},{q:"اگر جوابم درست باشد ولی داوری قبول نکند چه کنم؟",a:"اول خروجی نمونه را دقیق مقایسه کنید: فاصله‌های اضافه، خط جدید انتهایی و قالب اعداد مهم هستند. اگر باز هم مطمئن بودید، از دکمه‌ی «اجرای کد» با ورودی دلخواه استفاده کنید و خروجی را ببینید. در صورت نیاز، راهنمای همان تمرین را باز کنید."},{q:"آیا راه‌حل‌ها را می‌توانم ببینم؟",a:"بله، پس از تلاش جدی می‌توانید راه‌حل مرجع و توضیح الگوریتم را ببینید. پیشنهاد می‌کنیم اول خودتان کد بزنید؛ دیدن راه‌حل قبل از تلاش، یادگیری را کم‌اثر می‌کند."}];function cn(t,e){let{chapters:s,meta:n}=e,a=n?.stats||{},l=a.problem_count||s.reduce((o,c)=>o+c.problem_count,0),r=a.test_count||0,f=s.reduce((o,c)=>o+(c.topics_count||0),0);t.innerHTML=`
    <div class="shell">
      <div class="page-head">
        <div class="crumbs"><a href="#/">خانه</a>${i("chevronLeft")}<span>درباره Codino</span></div>
        <span class="eyebrow">${i("compass")} درباره‌ی ما</span>
        <h1>یادگیری برنامه‌نویسی، بدون شبیه‌سازی و بدون میان‌بر</h1>
        <p>Codino یک محیط آموزشی تعاملی برای مبانی برنامه‌نویسی است: درس‌نامه‌ی فارسی، مثال‌های اجراشده، تمرین‌های طبقه‌بندی‌شده، ویرایشگر حرفه‌ای، اجرای واقعی کد و داوری خودکار.</p>
      </div>

      <div class="stat-cards" style="margin-top:22px">
        <div class="card stat-card"><div class="s-top"><span class="s-ico">${i("book")}</span><span class="s-label">فصل</span></div><b>${p(s.length)}</b></div>
        <div class="card stat-card"><div class="s-top"><span class="s-ico">${i("target")}</span><span class="s-label">تمرین</span></div><b>${p(l)}</b></div>
        <div class="card stat-card"><div class="s-top"><span class="s-ico">${i("shield")}</span><span class="s-label">تست داوری</span></div><b>${p(r)}</b></div>
        <div class="card stat-card"><div class="s-top"><span class="s-ico">${i("code")}</span><span class="s-label">سرفصل آموزشی</span></div><b>${p(f)}</b></div>
      </div>

      <div class="dash-grid" style="margin-top:22px">
        <div>
          <div class="card dash-card">
            <h3>${i("sparkles")} چرا Codino؟</h3>
            <div class="prose" style="font-size:.9rem">
              <p>بسیاری از منابع آموزش برنامه‌نویسی، فقط کد نشان می‌دهند؛ اما یادگیری واقعی وقتی اتفاق می‌افتد که خودتان بنویسید، اجرا کنید، خطا ببینید و اصلاح کنید. Codino دقیقاً همین چرخه را در مرورگر فراهم می‌کند.</p>
              <ul>
                <li><b>اجرای واقعی:</b> کد پایتون و C++ در محیط ایزوله با محدودیت زمان و حافظه اجرا می‌شود؛ نه شبیه‌سازی جاوااسکریپتی.</li>
                <li><b>داوری شفاف:</b> نتیجه‌ی هر تست، ورودی/خروجی نمونه، پیام خطا و زمان اجرا را می‌بینید.</li>
                <li><b>مسیر پیوسته:</b> فصل‌ها با ترتیب منطقی چیده شده‌اند تا هر مفهوم روی مفهوم قبلی ساخته شود.</li>
                <li><b>تمرین بدون ترس:</b> تعداد تلاش‌ها نامحدود است؛ شکست بخشی از یادگیری است.</li>
                <li><b>پیشرفت ماندگار:</b> حساب کاربری، حل‌شده‌ها، ارسال‌ها و پیش‌نویس‌ها را نگه می‌دارد.</li>
              </ul>
            </div>
          </div>

          <div class="card dash-card">
            <h3>${i("shield")} محیط اجرا چگونه امن است؟</h3>
            <div class="prose" style="font-size:.9rem">
              <p>اجرای کد کاربران همیشه پرخطر است. Codino از یک لایه‌ی اجرای ایزوله استفاده می‌کند:</p>
              <ul>
                <li>محدودیت زمان اجرا و حافظه برای جلوگیری از حلقه‌های بی‌پایان و مصرف بیش از حد منابع.</li>
                <li>محدودیت حجم خروجی و ورودی برای جلوگیری از تولید داده‌ی انبوه.</li>
                <li>قطع خودکار پردازه‌ها پس از پایان یا نقض محدودیت.</li>
                <li>محدودیت نرخ درخواست‌ها در سطح API برای حفظ پایداری سرویس.</li>
              </ul>
              <p>در محیط عملیاتی می‌توان اجرای کد را به سرویس‌های اختصاصی داوری (مانند Judge0) نیز سپرد؛ Codino از این حالت پشتیبانی می‌کند.</p>
            </div>
          </div>

          <div class="card dash-card">
            <h3>${i("route")} فصل‌ها</h3>
            <div class="stack" style="gap:8px">
              ${s.map(o=>`
                <a class="bookmark-mini" href="${X(o.id)}" style="padding:10px 12px">
                  <span class="ch-ico" style="width:32px;height:32px;border-radius:9px">${_t(o)}</span>
                  <span style="flex:1">
                    <b style="display:block;font-size:.88rem">${p(o.order)}. ${m(o.title)}</b>
                    <small style="color:var(--text-3);font-size:.74rem">${m(o.subtitle||"")}</small>
                  </span>
                  <span class="badge">${p(o.problem_count)} تمرین</span>
                </a>`).join("")}
            </div>
          </div>
        </div>

        <div>
          <div class="card dash-card">
            <h3>${i("info")} پرسش‌های متداول</h3>
            ${ln.map((o,c)=>`
              <details class="faq-item" ${c===0?"open":""}>
                <summary>${m(o.q)}</summary>
                <p>${m(o.a)}</p>
              </details>`).join("")}
          </div>

          <div class="card dash-card">
            <h3>${i("cpu")} مشخصات فنی</h3>
            <div class="chapter-progress-row" style="grid-template-columns:1fr auto">
              <span class="cpr-name">زبان‌های داوری</span><b>Python · C++</b>
            </div>
            <div class="chapter-progress-row" style="grid-template-columns:1fr auto">
              <span class="cpr-name">موتور اجرا</span><b>${m(n?.execution_backend==="judge0"?"Judge0":"محیط ایزوله محلی")}</b>
            </div>
            <div class="chapter-progress-row" style="grid-template-columns:1fr auto">
              <span class="cpr-name">نسخه محتوا</span><b>${m(n?.content_version||"—")}</b>
            </div>
            <div class="chapter-progress-row" style="grid-template-columns:1fr auto">
              <span class="cpr-name">ویرایشگر</span><b>Monaco</b>
            </div>
          </div>

          <div class="cta-band" style="display:block">
            <h2 style="font-size:1.1rem">آماده‌ی شروع هستی؟</h2>
            <p style="margin-bottom:14px">از فصل اول شروع کن یا مستقیم سراغ بانک تمرین‌ها برو.</p>
            <div class="row">
              <a class="btn" href="#/path">${i("route")} مسیر یادگیری</a>
              <a class="btn" href="#/problems">${i("grid")} تمرین‌ها</a>
            </div>
          </div>
        </div>
      </div>
    </div>`,z("درباره ما")}async function Ps(t){z("درباره ما"),t.innerHTML='<div class="shell" style="padding-top:34px"><div class="skeleton" style="height:120px;margin-bottom:20px;border-radius:22px"></div><div class="skeleton" style="height:380px;border-radius:18px"></div></div>';try{let[e,s]=await Promise.all([E.chapters(),$.meta?Promise.resolve($.meta):E.meta().catch(()=>null)]);s&&!$.meta&&($.meta=s),cn(t,{chapters:e.chapters,meta:s})}catch(e){t.innerHTML=`<div class="shell"><div class="empty" style="margin-top:40px">${i("warning")}<h3>صفحه بارگذاری نشد</h3><p>${m(e.message)}</p><div class="row" style="justify-content:center;margin-top:14px"><a class="btn btn-primary" href="#/">بازگشت به خانه</a></div></div></div>`,k("خطا در بارگذاری",e.message,"error")}return()=>{}}var U={start:{label:"شروع",w:148,h:56,padX:26,padY:8},end:{label:"پایان",w:148,h:56,padX:26,padY:8},process:{label:"پردازش",w:172,h:66,padX:14,padY:10},io:{label:"ورودی/خروجی",w:184,h:66,padX:30,padY:10},decision:{label:"شرط",w:172,h:106,padX:28,padY:34}};var gt={n:{ax:.5,ay:0,dx:0,dy:-1},s:{ax:.5,ay:1,dx:0,dy:1},e:{ax:1,ay:.5,dx:1,dy:0},w:{ax:0,ay:.5,dx:-1,dy:0}},Hs=0;function Et(t){return Hs+=1,`${t}${Date.now().toString(36)}${Hs.toString(36)}`}function It(t,e,s){return Math.min(s,Math.max(e,t))}function Ds(t,e=0){let s=Number(t);return Number.isFinite(s)?s:e}function he(t){let e=[],s=new Set;(Array.isArray(t?.nodes)?t.nodes:[]).slice(0,120).forEach(f=>{if(!f||typeof f!="object")return;let o=U[f.type]?f.type:null;if(!o)return;let c=String(f.id||"").slice(0,40)||Et("n");s.has(c)&&(c=Et("n")),s.add(c),e.push({id:c,type:o,x:It(Ds(f.x),-4e3,8e3),y:It(Ds(f.y),-4e3,8e3),text:String(f.text||"").slice(0,220)})});let a=new Set(e.map(f=>f.id)),l=[],r=new Set;return(Array.isArray(t?.edges)?t.edges:[]).slice(0,240).forEach(f=>{if(!f||typeof f!="object")return;let o=String(f.from||""),c=String(f.to||"");if(!a.has(o)||!a.has(c)||o===c)return;let d=String(f.id||"").slice(0,40)||Et("e");r.has(d)&&(d=Et("e")),r.add(d),l.push({id:d,from:o,to:c,label:String(f.label||"").slice(0,30)})}),{nodes:e,edges:l}}function dn(t,e,s){return t==="start"||t==="end"?`<ellipse class="flow-shape" cx="${e/2}" cy="${s/2}" rx="${e/2-1}" ry="${s/2-1}"/>`:t==="decision"?`<path class="flow-shape" d="M${e/2} 1 L${e-1} ${s/2} L${e/2} ${s-1} L1 ${s/2} Z"/>`:t==="io"?`<path class="flow-shape" d="M26 1 L${e-1} 1 L${e-26} ${s-1} L1 ${s-1} Z"/>`:`<rect class="flow-shape" x="1" y="1" width="${e-2}" height="${s-2}" rx="12"/>`}function Os(t,e){let s=U[t.type],n=gt[e];return{x:t.x+s.w*n.ax,y:t.y+s.h*n.ay}}function pn(t,e){let s=e.x+U[e.type].w/2-(t.x+U[t.type].w/2),n=e.y+U[e.type].h/2-(t.y+U[t.type].h/2),a,l;Math.abs(s)>=Math.abs(n)?(a=s>=0?"e":"w",l=s>=0?"w":"e"):(a=n>=0?"s":"n",l=n>=0?"n":"s");let r=Os(t,a),f=Os(e,l),o=It(Math.hypot(s,n)*.32,34,90),c={x:r.x+gt[a].dx*o,y:r.y+gt[a].dy*o},d={x:f.x+gt[l].dx*o,y:f.y+gt[l].dy*o},u=(r.x+3*c.x+3*d.x+f.x)/8,v=(r.y+3*c.y+3*d.y+f.y)/8;return{d:`M${r.x} ${r.y} C${c.x} ${c.y} ${d.x} ${d.y} ${f.x} ${f.y}`,mx:u,my:v}}var Pt=class{constructor(e,s={}){this.root=e,this.opts=s,this.data=he(s.data),this.readOnly=!!s.readOnly,this.selected=null,this.zoom=1,this.pan={x:70,y:50},this.undoStack=[],this.redoStack=[],this.drag=null,this.panning=null,this.linking=null,this.textBefore=null,this.destroyed=!1,this.onPointerMove=this.onPointerMove.bind(this),this.onPointerUp=this.onPointerUp.bind(this),this.onWheel=this.onWheel.bind(this),this.onKeyDown=this.onKeyDown.bind(this),this.build(),this.render(),this.applyTransform(),requestAnimationFrame(()=>{this.destroyed||this.fit()})}build(){this.root.innerHTML=`
      <svg class="flow-svg" xmlns="http://www.w3.org/2000/svg" tabindex="0" aria-label="بوم طراحی فلوچارت">
        <defs>
          <pattern id="flow-grid" width="24" height="24" patternUnits="userSpaceOnUse">
            <path d="M24 0H0V24" fill="none" stroke="var(--flow-grid, rgba(100,116,139,.16))" stroke-width="1"/>
          </pattern>
          <marker id="flow-arrow" viewBox="0 0 12 12" refX="10.5" refY="6"
                  markerWidth="7" markerHeight="7" orient="auto-start-reverse">
            <path d="M1 1 L11 6 L1 11 Z" fill="var(--flow-arrow, #64748b)"/>
          </marker>
        </defs>
        <g class="flow-world">
          <rect class="flow-grid-rect" x="-8000" y="-8000" width="24000" height="24000" fill="url(#flow-grid)"/>
          <g class="flow-content"></g>
          <g class="flow-overlay"></g>
        </g>
      </svg>
      <div class="flow-empty" hidden>
        <span></span>
        <h3>بوم خالی است</h3>
        <p>از نوار ابزار یک بلوک اضافه کنید تا شروع کنید.</p>
      </div>`,this.svg=this.root.querySelector(".flow-svg"),this.world=this.root.querySelector(".flow-world"),this.content=this.root.querySelector(".flow-content"),this.overlay=this.root.querySelector(".flow-overlay"),this.emptyEl=this.root.querySelector(".flow-empty"),this.svg.addEventListener("pointerdown",e=>this.onPointerDown(e)),this.svg.addEventListener("wheel",this.onWheel,{passive:!1}),window.addEventListener("pointermove",this.onPointerMove),window.addEventListener("pointerup",this.onPointerUp),window.addEventListener("pointercancel",this.onPointerUp),this.svg.addEventListener("keydown",this.onKeyDown)}destroy(){this.destroyed=!0,window.removeEventListener("pointermove",this.onPointerMove),window.removeEventListener("pointerup",this.onPointerUp),window.removeEventListener("pointercancel",this.onPointerUp),this.root.innerHTML=""}snapshot(){return JSON.stringify(this.getData())}getData(){return{nodes:this.data.nodes.map(e=>({...e})),edges:this.data.edges.map(e=>({...e}))}}setData(e){this.data=he(e),this.selected=null,this.undoStack=[],this.redoStack=[],this.render(),this.emitChange(),this.emitSelect(),requestAnimationFrame(()=>{this.destroyed||this.fit()})}setReadOnly(e){this.readOnly=!!e,this.svg.classList.toggle("readonly",this.readOnly)}emitChange(){this.opts.onChange?.(this.getData(),{canUndo:this.undoStack.length>0,canRedo:this.redoStack.length>0,nodes:this.data.nodes.length,edges:this.data.edges.length})}emitSelect(){let e=this.selected;if(!e){this.opts.onSelect?.(null);return}if(e.kind==="node"){let l=this.data.nodes.find(r=>r.id===e.id);if(!l){this.selected=null,this.opts.onSelect?.(null);return}this.opts.onSelect?.({kind:"node",node:{...l},incoming:this.data.edges.filter(r=>r.to===l.id).length,outgoing:this.data.edges.filter(r=>r.from===l.id).length,branchEdges:this.data.edges.filter(r=>r.from===l.id)});return}let s=this.data.edges.find(l=>l.id===e.id);if(!s){this.selected=null,this.opts.onSelect?.(null);return}let n=this.data.nodes.find(l=>l.id===s.from),a=this.data.nodes.find(l=>l.id===s.to);this.opts.onSelect?.({kind:"edge",edge:{...s},from:n,to:a})}pushHistory(e){!e||e===this.snapshot()||(this.undoStack.push(e),this.undoStack.length>80&&this.undoStack.shift(),this.redoStack=[])}mutate(e){if(this.readOnly)return!1;let s=this.snapshot();return e(),s===this.snapshot()?!1:(this.pushHistory(s),this.render(),this.emitChange(),this.emitSelect(),!0)}select(e){this.selected=e&&e.kind&&e.id?{kind:e.kind,id:e.id}:null,this.render(),this.emitSelect()}render(){if(this.destroyed)return;let e=this.selected,s=this.data.edges.map(a=>{let l=this.data.nodes.find(u=>u.id===a.from),r=this.data.nodes.find(u=>u.id===a.to);if(!l||!r)return"";let f=pn(l,r),o=e?.kind==="edge"&&e.id===a.id,c=m(a.label),d=It(c.length*8+18,30,150);return`
        <g class="flow-edge ${o?"selected":""}" data-edge="${m(a.id)}">
          <path class="flow-edge-hit" d="${f.d}"/>
          <path class="flow-edge-line" d="${f.d}" marker-end="url(#flow-arrow)"/>
          ${c?`
            <g class="flow-edge-tag">
              <rect x="${f.mx-d/2}" y="${f.my-11}" width="${d}" height="22" rx="11"/>
              <text x="${f.mx}" y="${f.my+4}">${c}</text>
            </g>`:""}
        </g>`}).join(""),n=this.data.nodes.map(a=>{let l=U[a.type],r=e?.kind==="node"&&e.id===a.id,f=m(a.text).replace(/\n/g,"<br>"),o=m(l.label);return`
        <g class="flow-node type-${a.type} ${r?"selected":""}"
           data-node="${m(a.id)}" transform="translate(${a.x} ${a.y})">
          ${dn(a.type,l.w,l.h)}
          <foreignObject x="${l.padX}" y="${l.padY}" width="${l.w-l.padX*2}" height="${l.h-l.padY*2}">
            <div xmlns="http://www.w3.org/1999/xhtml" class="flow-node-label">${f||`<span class="flow-placeholder">${o}</span>`}</div>
          </foreignObject>
          <g class="flow-ports">
            ${Object.keys(gt).map(c=>`
              <circle class="flow-port" data-port="${c}" data-node="${m(a.id)}"
                      cx="${l.w*gt[c].ax}" cy="${l.h*gt[c].ay}" r="7">
                <title>کشیدن اتصال</title>
              </circle>`).join("")}
          </g>
        </g>`}).join("");this.content.innerHTML=s+n,this.emptyEl.hidden=this.data.nodes.length>0,this.svg.classList.toggle("is-linking",!!this.linking)}applyTransform(){this.world.setAttribute("transform",`translate(${this.pan.x} ${this.pan.y}) scale(${this.zoom})`),this.opts.onZoom?.(this.zoom,this.pan)}renderGhost(e){if(!this.linking){this.overlay.innerHTML="";return}let s=this.data.nodes.find(r=>r.id===this.linking.from);if(!s){this.overlay.innerHTML="";return}let n=U[s.type],a=s.x+n.w/2,l=s.y+n.h/2;this.overlay.innerHTML=`
      <path class="flow-ghost-line" d="M${a} ${l} L${e.x} ${e.y}"/>
      <circle class="flow-ghost-dot" cx="${e.x}" cy="${e.y}" r="5"/>`}clientToWorld(e,s){let n=this.svg.getBoundingClientRect();return{x:(e-n.left-this.pan.x)/this.zoom,y:(s-n.top-this.pan.y)/this.zoom}}centerWorld(){let e=this.svg.getBoundingClientRect();return this.clientToWorld(e.left+e.width/2,e.top+e.height/2)}fit(){if(!this.svg||this.destroyed)return;let e=this.svg.getBoundingClientRect(),s=e.width||700,n=e.height||460;if(!this.data.nodes.length){this.zoom=1,this.pan={x:s/2-140,y:n/2-90},this.applyTransform();return}let a=1/0,l=1/0,r=-1/0,f=-1/0;this.data.nodes.forEach(d=>{let u=U[d.type];a=Math.min(a,d.x),l=Math.min(l,d.y),r=Math.max(r,d.x+u.w),f=Math.max(f,d.y+u.h)});let o=Math.max(120,r-a),c=Math.max(90,f-l);this.zoom=It(Math.min((s-90)/o,(n-90)/c),.35,1.15),this.pan={x:(s-o*this.zoom)/2-a*this.zoom,y:(n-c*this.zoom)/2-l*this.zoom},this.applyTransform()}zoomBy(e,s,n){let a=this.svg.getBoundingClientRect(),l=s??a.left+a.width/2,r=n??a.top+a.height/2,f=this.clientToWorld(l,r),o=It(this.zoom*e,.25,2.4);o!==this.zoom&&(this.zoom=o,this.pan={x:l-a.left-f.x*this.zoom,y:r-a.top-f.y*this.zoom},this.applyTransform())}onWheel(e){e.preventDefault();let s=e.deltaY<0?1.1:.9;this.zoomBy(s,e.clientX,e.clientY)}onPointerDown(e){if(e.button!==0)return;let s=e.target,n=s.closest?.(".flow-port"),a=s.closest?.(".flow-node"),l=s.closest?.(".flow-edge");if(n){if(e.preventDefault(),this.readOnly)return;let r=n.dataset.node;if(this.linking?.from===r){this.linking=null,this.overlay.innerHTML="",this.render();return}this.linking={from:r,startX:e.clientX,startY:e.clientY,moved:!1},this.renderGhost(this.clientToWorld(e.clientX,e.clientY)),this.svg.classList.add("is-linking");return}if(a){let r=a.dataset.node;if(this.linking){e.preventDefault();let c=this.linking.from;this.linking=null,this.overlay.innerHTML="",r!==c?this.createEdge(c,r):this.render();return}if(e.preventDefault(),this.select({kind:"node",id:r}),this.readOnly)return;let f=this.data.nodes.find(c=>c.id===r);if(!f)return;let o=this.clientToWorld(e.clientX,e.clientY);this.drag={id:r,offsetX:o.x-f.x,offsetY:o.y-f.y,before:this.snapshot(),moved:!1};return}if(l){e.preventDefault(),this.select({kind:"edge",id:l.dataset.edge});return}this.linking?(this.linking=null,this.overlay.innerHTML="",this.render()):this.select(null),this.panning={startX:e.clientX,startY:e.clientY,pan:{...this.pan}}}onPointerMove(e){if(this.linking){this.linking.moved=Math.hypot(e.clientX-this.linking.startX,e.clientY-this.linking.startY)>5,this.renderGhost(this.clientToWorld(e.clientX,e.clientY));return}if(this.drag){let s=this.clientToWorld(e.clientX,e.clientY),n=this.data.nodes.find(r=>r.id===this.drag.id);if(!n)return;let a=Math.round(s.x-this.drag.offsetX),l=Math.round(s.y-this.drag.offsetY);if(a===n.x&&l===n.y)return;n.x=a,n.y=l,this.drag.moved=!0,this.render(),this.emitChange();return}this.panning&&(this.pan={x:this.panning.pan.x+(e.clientX-this.panning.startX),y:this.panning.pan.y+(e.clientY-this.panning.startY)},this.applyTransform())}onPointerUp(e){if(this.linking){let s=document.elementFromPoint?.(e.clientX,e.clientY)?.closest?.(".flow-node");if(s&&s.dataset.node!==this.linking.from){let n=this.linking.from,a=s.dataset.node;this.linking=null,this.overlay.innerHTML="",this.createEdge(n,a);return}if(this.linking.moved){this.linking=null,this.overlay.innerHTML="",this.render();return}this.render();return}if(this.drag){let s=this.drag;this.drag=null,s.moved&&(this.pushHistory(s.before),this.emitChange());return}this.panning&&(this.panning=null)}onKeyDown(e){if(this.readOnly)return;let s=e.target;if(!(s instanceof HTMLElement&&/^(INPUT|TEXTAREA|SELECT)$/.test(s.tagName))){if(e.key==="Delete"||e.key==="Backspace"){if(!this.selected)return;e.preventDefault(),this.deleteSelection();return}if((e.ctrlKey||e.metaKey)&&e.key.toLowerCase()==="z"){e.preventDefault(),e.shiftKey?this.redo():this.undo();return}if((e.ctrlKey||e.metaKey)&&e.key.toLowerCase()==="y"){e.preventDefault(),this.redo();return}e.key==="Escape"&&(this.linking=null,this.overlay.innerHTML="",this.select(null))}}addNode(e="process"){if(this.readOnly||!U[e])return;if(e==="start"&&this.data.nodes.some(f=>f.type==="start")){let f=this.data.nodes.find(o=>o.type==="start");this.select({kind:"node",id:f.id}),this.opts.onNotice?.("هر فلوچارت فقط یک بلوک «شروع» دارد؛ همان بلوک انتخاب شد.","warn");return}let s=this.centerWorld(),n=U[e],a=this.data.nodes.length,l={x:Math.round(s.x-n.w/2+a%4*18),y:Math.round(s.y-n.h/2+a%4*14)};for(let f=0;f<16&&this.data.nodes.some(c=>Math.abs(c.x-l.x)<44&&Math.abs(c.y-l.y)<34);f+=1)l.x+=34,l.y+=28;let r={id:Et("n"),type:e,x:l.x,y:l.y,text:e==="start"?"شروع":e==="end"?"پایان":""};this.mutate(()=>{this.data.nodes.push(r)}),this.select({kind:"node",id:r.id}),this.opts.onNotice?.(`بلوک «${U[e].label}» اضافه شد. متن آن را در پنل کنار ویرایش کنید.`,"info",2400)}beginLink(e){if(!(this.readOnly||!this.data.nodes.find(n=>n.id===e))){if(this.linking?.from===e){this.linking=null,this.overlay.innerHTML="",this.render();return}this.linking={from:e,startX:0,startY:0,moved:!1},this.svg.classList.add("is-linking"),this.opts.onNotice?.("حالا روی بلوک مقصد کلیک کنید تا فلش ساخته شود.","info",3200)}}createEdge(e,s){if(this.readOnly||!e||!s||e===s)return;if(this.data.edges.some(r=>r.from===e&&r.to===s)){this.opts.onNotice?.("این اتصال از قبل وجود دارد.","warn"),this.render();return}let a=this.data.nodes.find(r=>r.id===e),l={id:Et("e"),from:e,to:s,label:""};if(this.mutate(()=>{this.data.edges.push(l)}),a?.type==="decision"){let r=this.data.edges.filter(o=>o.from===e),f=new Set(r.map(o=>o.label.trim()));!l.label||f.size<2}this.select({kind:"edge",id:l.id})}deleteSelection(){if(this.readOnly||!this.selected)return;let e=this.selected;this.mutate(()=>{e.kind==="node"?(this.data.nodes=this.data.nodes.filter(s=>s.id!==e.id),this.data.edges=this.data.edges.filter(s=>s.from!==e.id&&s.to!==e.id)):this.data.edges=this.data.edges.filter(s=>s.id!==e.id)}),this.selected=null,this.emitSelect()}beginTextEdit(){this.readOnly||(this.textBefore=this.snapshot())}endTextEdit(){if(!this.textBefore)return;let e=this.textBefore;this.textBefore=null,e!==this.snapshot()&&(this.pushHistory(e),this.emitChange())}setNodeText(e,s){if(this.readOnly)return;let n=this.data.nodes.find(l=>l.id===e);if(!n)return;let a=String(s).slice(0,220);n.text!==a&&(n.text=a,this.render(),this.emitChange())}setNodeType(e,s){if(this.readOnly||!U[s])return;let n=this.data.nodes.find(a=>a.id===e);if(!(!n||n.type===s)){if(s==="start"&&this.data.nodes.some(a=>a.id!==e&&a.type==="start")){this.opts.onNotice?.("فقط یک بلوک شروع مجاز است.","warn");return}this.mutate(()=>{n.type=s,!n.text&&(s==="start"||s==="end")&&(n.text=U[s].label)}),this.select({kind:"node",id:e})}}setEdgeLabel(e,s){if(this.readOnly)return;let n=this.data.edges.find(l=>l.id===e);if(!n)return;let a=String(s).slice(0,30);n.label!==a&&(n.label=a,this.render(),this.emitChange())}reverseEdge(e){if(this.readOnly)return;let s=this.data.edges.find(n=>n.id===e);s&&(this.mutate(()=>{let n=s.from;s.from=s.to,s.to=n}),this.select({kind:"edge",id:e}))}duplicateSelected(){if(this.readOnly||this.selected?.kind!=="node")return;let e=this.data.nodes.find(a=>a.id===this.selected.id);if(!e)return;let s=U[e.type],n={...e,id:Et("n"),x:e.x+s.w+30,y:e.y+24,text:e.text?`${e.text} (کپی)`:""};this.mutate(()=>{this.data.nodes.push(n)}),this.select({kind:"node",id:n.id})}clear(){this.readOnly||!this.data.nodes.length||(this.mutate(()=>{this.data.nodes=[],this.data.edges=[]}),this.selected=null,this.emitSelect())}undo(){if(this.readOnly||!this.undoStack.length)return;let e=this.undoStack.pop();this.redoStack.push(this.snapshot()),this.data=he(JSON.parse(e)),this.selected=null,this.render(),this.emitChange(),this.emitSelect()}redo(){if(this.readOnly||!this.redoStack.length)return;let e=this.redoStack.pop();this.undoStack.push(this.snapshot()),this.data=he(JSON.parse(e)),this.selected=null,this.render(),this.emitChange(),this.emitSelect()}stats(){let e={start:0,end:0,process:0,io:0,decision:0};return this.data.nodes.forEach(s=>{e[s.type]+=1}),{counts:e,nodes:this.data.nodes.length,edges:this.data.edges.length}}};var zs="ca_flow_draft_";function un(t){let n="";return t==="start"||t==="end"?n='<ellipse cx="23" cy="12" rx="21" ry="9"/>':t==="decision"?n='<path d="M23 2 43 12 23 22 3 12Z"/>':t==="io"?n='<path d="M12 3h31L34 21H3Z"/>':n='<rect x="5" y="4" width="36" height="16" rx="4"/>',`<svg viewBox="0 0 46 24" class="flow-shape-preview" aria-hidden="true">${n}</svg>`}function hn(t){let e=t?.criteria||[];return e.length?`<div class="flow-criteria-chips">${e.map(s=>`
    <span class="flow-criterion-chip" title="وزن ${p(s.weight)}">
      ${i("checkCircle")} ${m(s.label)}
      <b>${p(s.weight)}</b>
    </span>`).join("")}</div>`:""}function fn(){return{nodes:[{id:"seed-start",type:"start",x:150,y:40,text:"شروع"},{id:"seed-end",type:"end",x:150,y:260,text:"پایان"}],edges:[]}}function bt(t,e){if(!t)return;let s={saved:{text:$.isGuest?"ذخیره در این مرورگر":"همه‌چیز ذخیره شد",cls:"ok"},local:{text:"ذخیره محلی (مهمان)",cls:"ok"},dirty:{text:"تغییرات ذخیره‌نشده",cls:"dirty"},saving:{text:"در حال ذخیره…",cls:"saving"},error:{text:"ذخیره نشد",cls:"error"}},n=s[e]||s.saved;t.innerHTML=`${i(e==="error"?"warning":e==="saving"?"refresh":"save")}<span>${n.text}</span>`,t.className=`flow-save-state ${n.cls}`}function mn(t){return`
    <label class="form-label" for="fp-type">نوع بلوک</label>
    <select id="fp-type" class="input">
      ${Object.entries(U).map(([e,s])=>`
        <option value="${e}" ${t.type===e?"selected":""}>${m(s.label)}</option>`).join("")}
    </select>`}function vn(t){if(!t)return`
      <div class="flow-props-empty">
        ${i("flow")}
        <h3>یک بلوک را انتخاب کنید</h3>
        <p>با کلیک روی هر بلوک، متن و نوع آن را اینجا ویرایش کنید. با انتخاب یک فلش، برچسب شاخه (مثل «بله» یا «خیر») را تغییر دهید.</p>
        <ul class="flow-tips">
          <li>برای ساخت اتصال، از نقطه‌های کناری بلوک مبدأ بکشید و روی بلوک مقصد رها کنید.</li>
          <li>برای جابه‌جایی، بلوک را بگیرید و بکشید؛ فلش‌ها خودکار به‌روز می‌شوند.</li>
          <li>با <kbd>Ctrl</kbd> + <kbd>Z</kbd> آخرین تغییر را برمی‌گردانید.</li>
        </ul>
      </div>`;if(t.kind==="node"){let{node:r,incoming:f,outgoing:o,branchEdges:c}=t,d=r.type==="decision"?`
      <div class="flow-prop-note">
        ${i("scale")}
        <p>هر شرط باید حداقل دو خروجی با برچسب‌های متفاوت (مثلاً «بله» و «خیر») داشته باشد. اکنون ${p(c.length)} خروجی دارد.</p>
      </div>`:"";return`
      <div class="flow-prop-head">
        <span class="flow-type-badge type-${r.type}">${m(U[r.type].label)}</span>
        <span class="dim">${p(f)} ورودی · ${p(o)} خروجی</span>
      </div>
      ${mn(r)}
      <label class="form-label" for="fp-text">متن بلوک</label>
      <textarea id="fp-text" class="input flow-textarea" maxlength="220" rows="4"
        placeholder="توضیح کوتاه این مرحله…">${m(r.text)}</textarea>
      <div class="flow-prop-count"><span>${p(r.text.length)}</span> / ۲۲۰ کاراکتر</div>
      ${d}
      <div class="flow-prop-actions">
        <button class="btn btn-sm btn-primary" data-prop="connect">${i("connect")} اتصال به بلوک دیگر</button>
        <button class="btn btn-sm btn-outline" data-prop="duplicate">${i("copy")} کپی</button>
        <button class="btn btn-sm btn-ghost flow-danger" data-prop="delete">${i("trash")} حذف</button>
      </div>`}let{edge:e,from:s,to:n}=t,a=s?.text||U[s?.type]?.label||"بلوک",l=n?.text||U[n?.type]?.label||"بلوک";return`
    <div class="flow-prop-head">
      <span class="flow-type-badge type-edge">${i("connect")} اتصال</span>
    </div>
    <div class="flow-edge-route">
      <span>${m(a)}</span>
      <b>←</b>
      <span>${m(l)}</span>
    </div>
    <label class="form-label" for="fp-label">برچسب مسیر (اختیاری)</label>
    <input id="fp-label" class="input" maxlength="30" value="${m(e.label)}" placeholder="مثلاً بله / خیر">
    ${s?.type==="decision"?`
      <div class="flow-quick-labels">
        <button class="btn btn-sm btn-outline" data-label="بله">بله</button>
        <button class="btn btn-sm btn-outline" data-label="خیر">خیر</button>
        <button class="btn btn-sm btn-ghost" data-label="">بدون برچسب</button>
      </div>`:""}
    <div class="flow-prop-actions">
      <button class="btn btn-sm btn-outline" data-prop="reverse">${i("refresh")} معکوس کردن جهت</button>
      <button class="btn btn-sm btn-ghost flow-danger" data-prop="delete">${i("trash")} حذف اتصال</button>
    </div>`}function gn(t,e){let s=t.passed;return`
    <div class="flow-result-head ${s?"pass":"fail"}">
      <span class="flow-result-ico">${i(s?"checkCircle":"warning")}</span>
      <div>
        <h2>${s?"تمرین با موفقیت ارزیابی شد":"هنوز به معیارهای قبولی نرسیده‌اید"}</h2>
        <p>${s?"فلوچارت شما منطق اصلی مسئله را پوشش می‌دهد.":"فلوچارت را بر اساس موارد مشخص‌شده اصلاح کنید و دوباره ارسال کنید."}</p>
      </div>
      <div class="flow-result-score">
        <b>${p(t.score)}</b><span>از ${p(t.max_score)}</span>
        <small>${p(t.percent)}٪</small>
      </div>
    </div>
    <div class="flow-result-meta">
      <span>معیار قبولی: ${p(t.pass_score)}٪</span>
      <span>امتیاز کسب‌شده: ${p(Math.round(t.earned_weight*100/Math.max(1,t.total_weight)))}٪ وزن</span>
    </div>
    ${t.errors?.length?`
      <div class="solution-warn">${i("warning")}
        <div><b>موارد نیازمند اصلاح</b><ul>${t.errors.map(n=>`<li>${m(p(n))}</li>`).join("")}</ul></div>
      </div>`:""}
    <div class="flow-criteria-results">
      ${(t.criteria||[]).map(n=>`
        <div class="flow-criterion-result ${n.passed?"pass":"fail"}">
          <span class="fcr-ico">${i(n.passed?"check":"x")}</span>
          <div class="fcr-main">
            <b>${m(n.label)}</b>
            ${n.message?`<small>${m(p(n.message))}</small>`:`<small>${n.passed?"این معیار برآورده شد.":"این معیار برآورده نشد."}</small>`}
          </div>
          <span class="fcr-weight">${p(n.passed?n.weight:0)} / ${p(n.weight)}</span>
        </div>`).join("")}
    </div>
    <div class="row" style="justify-content:flex-end;margin-top:16px">
      <button class="btn btn-outline" data-close>بازگشت به ویرایشگر</button>
      <button class="btn btn-primary" data-close>${i("refresh")} تلاش دوباره</button>
    </div>`}async function Ns(t,{id:e}){z("تمرین فلوچارت"),t.innerHTML=`
    <div class="shell">
      <div class="skeleton" style="height:100px;border-radius:18px;margin-top:20px"></div>
      <div class="skeleton" style="height:480px;border-radius:18px;margin-top:18px"></div>
    </div>`;let s;try{s=await E.flowchart(e)}catch(_){return t.innerHTML=`
      <div class="shell"><div class="empty" style="margin-top:50px">
        ${i("flow")}<h3>تمرین فلوچارت پیدا نشد</h3>
        <p>${m(_.message)}</p>
        <div class="row" style="justify-content:center;margin-top:14px">
          <a class="btn btn-primary" href="#/chapter/flowchart">${i("grid")} بازگشت به فصل فلوچارت</a>
        </div>
      </div></div>`,()=>{}}z(s.title);let n=s.draft&&Array.isArray(s.draft.nodes)&&s.draft.nodes.length?s.draft:(()=>{try{let _=localStorage.getItem(zs+e),w=_?JSON.parse(_):null;return w&&Array.isArray(w.nodes)&&w.nodes.length?w:null}catch{return null}})()||fn(),a=Array.isArray(s.history)?s.history.slice():[],l=!!s.solved;t.innerHTML=`
    <div class="shell flow-page">
      <div class="ws-topbar flow-topbar">
        <a class="btn btn-sm btn-ghost" href="#/chapter/flowchart">${i("arrowRight")} بازگشت به فصل فلوچارت</a>
        <div class="ws-title">
          <h1>${m(s.title)}</h1>
          <div class="ws-meta">
            ${K(s.difficulty)}
            <span>${i("star")} ${p(s.points)} امتیاز</span>
            <span>${i("hash")} تمرین ${p(s.sort_order)}</span>
            <span class="flow-solved-chip ${l?"solved":""}" id="flow-solved-chip">
              ${i(l?"checkCircle":"circle")} ${l?"حل‌شده":"در حال یادگیری"}
            </span>
          </div>
        </div>
        <div class="ws-tools">
          <span class="flow-save-state" id="flow-save-state"></span>
          <button class="btn btn-sm btn-outline" id="flow-history">${i("history")} تاریخچه</button>
          <button class="btn btn-sm btn-outline" id="flow-save">${i("save")} ذخیره</button>
          <button class="btn btn-sm btn-primary" id="flow-submit">${i("send")} ارزیابی و ثبت</button>
        </div>
      </div>

      <div class="flow-brief card">
        <div class="flow-brief-main">
          <span class="eyebrow">${i("book")} صورت مسئله</span>
          <p>${m(s.statement)}</p>
          ${ot({compact:!0,title:"کودی: مسیر ساخت فلوچارت",text:"با بلوک «شروع» آغاز کن، عملیات را به ترتیب وصل کن و با «پایان» تمام کن. هر شرط باید دو مسیر «بله» و «خیر» داشته باشد؛ برای حلقه، مسیر را به بلوک قبلی برگردان.",className:"flow-mascot-note"})}
          ${hn(s.spec)}
        </div>
        <div class="flow-brief-side">
          <div><b>${p(s.points)}</b><span>امتیاز کامل</span></div>
          <div><b>${p(s.spec?.pass_score??70)}٪</b><span>حد قبولی</span></div>
          <div><b>${p(a.length)}</b><span>تلاش ثبت‌شده</span></div>
        </div>
      </div>

      <div class="flow-layout">
        <aside class="flow-tool card">
          <div class="flow-tool-group">
            <h4>افزودن بلوک</h4>
            <div class="flow-tool-grid">
              ${["start","end","process","io","decision"].map(_=>`
                <button class="flow-tool-btn" data-add="${_}" title="افزودن ${U[_].label}">
                  ${un(_)}<span>${U[_].label}</span>
                </button>`).join("")}
            </div>
          </div>
          <div class="flow-tool-group">
            <h4>ویرایش</h4>
            <div class="flow-tool-list">
              <button class="flow-tool-action" id="flow-undo" title="واگرد (Ctrl+Z)">${i("undo")} واگرد</button>
              <button class="flow-tool-action" id="flow-redo" title="ازنو (Ctrl+Y)">${i("redo")} ازنو</button>
              <button class="flow-tool-action" id="flow-duplicate" title="کپی بلوک انتخاب‌شده">${i("copy")} کپی بلوک</button>
              <button class="flow-tool-action flow-danger" id="flow-delete" title="حذف انتخاب">${i("trash")} حذف</button>
              <button class="flow-tool-action" id="flow-clear" title="پاک کردن بوم">${i("x")} پاک کردن بوم</button>
            </div>
          </div>
          <div class="flow-tool-group">
            <h4>نمایش</h4>
            <div class="flow-zoom-row">
              <button class="flow-tool-action" id="flow-zoom-out" title="کوچک‌نمایی">${i("zoomOut")}</button>
              <span id="flow-zoom-label">۱۰۰٪</span>
              <button class="flow-tool-action" id="flow-zoom-in" title="بزرگ‌نمایی">${i("zoomIn")}</button>
            </div>
            <button class="flow-tool-action" id="flow-fit">${i("maximize")} نمایش کامل</button>
          </div>
          <div class="flow-tool-stats" id="flow-stats"></div>
        </aside>

        <section class="flow-canvas-panel card">
          <div class="flow-canvas-head">
            <span class="flow-canvas-hint" id="flow-hint">${i("connect")} اتصال: از نقطه‌های بلوک مبدأ به مقصد بکشید.</span>
            <span class="flow-counts" id="flow-counts"></span>
          </div>
          <div class="flow-canvas" id="flow-canvas"></div>
          <div class="flow-canvas-foot">
            <span>${i("info")} فقط از بلوک‌های استاندارد استفاده کنید؛ ورود کد یا تصویر لازم نیست.</span>
            <button class="btn btn-sm btn-ghost" id="flow-help">${i("lightbulb")} راهنمای سریع</button>
          </div>
        </section>

        <aside class="flow-props card" id="flow-props"></aside>
      </div>
    </div>`;let r=t.querySelector("#flow-canvas"),f=t.querySelector("#flow-props"),o=t.querySelector("#flow-save-state"),c=t.querySelector("#flow-stats"),d=t.querySelector("#flow-counts"),u=t.querySelector("#flow-zoom-label"),v=t.querySelector("#flow-undo"),b=t.querySelector("#flow-redo"),g=null,y=!1,x=!1,q=!1,C=0,L=new Pt(r,{data:n,onNotice:(_,w="info",A=3e3)=>k(w==="warn"?"توجه":"فلوچارت",_,w,A),onZoom:_=>{u&&(u.textContent=`${p(Math.round(_*100))}٪`)},onChange:(_,w)=>{q=!0,v.disabled=!w.canUndo,b.disabled=!w.canRedo,d.innerHTML=`${i("layers")} ${p(w.nodes)} بلوک · ${i("connect")} ${p(w.edges)} اتصال`,c.innerHTML=`
        <div class="flow-stat-line"><span>بلوک‌ها</span><b>${p(w.nodes)}</b></div>
        <div class="flow-stat-line"><span>اتصال‌ها</span><b>${p(w.edges)}</b></div>`,g&&clearTimeout(g),bt(o,"dirty"),g=setTimeout(()=>H(),1300)},onSelect:_=>j(_)});function j(_){f.innerHTML=vn(_);let w=f.querySelector("#fp-text");w&&(w.addEventListener("focus",()=>L.beginTextEdit()),w.addEventListener("input",()=>{L.setNodeText(_.node.id,w.value);let I=f.querySelector(".flow-prop-count span");I&&(I.textContent=p(w.value.length))}),w.addEventListener("blur",()=>L.endTextEdit()));let A=f.querySelector("#fp-label");A&&(A.addEventListener("focus",()=>L.beginTextEdit()),A.addEventListener("input",()=>L.setEdgeLabel(_.edge.id,A.value)),A.addEventListener("blur",()=>L.endTextEdit())),f.querySelectorAll("[data-label]").forEach(I=>{I.addEventListener("click",()=>{L.beginTextEdit(),L.setEdgeLabel(_.edge.id,I.dataset.label),L.endTextEdit(),A&&(A.value=I.dataset.label)})}),f.querySelectorAll("[data-prop]").forEach(I=>{I.addEventListener("click",()=>{let V=I.dataset.prop;V==="delete"?L.deleteSelection():V==="duplicate"?L.duplicateSelected():V==="reverse"?L.reverseEdge(_.edge.id):V==="connect"&&L.beginLink(_.node.id)})}),f.querySelector("#fp-type")?.addEventListener("change",I=>{L.setNodeType(_.node.id,I.target.value)})}function lt(){q=!1}async function H(_=!1){g&&(clearTimeout(g),g=null);let w=L.getData();if($.isGuest){try{localStorage.setItem(zs+e,JSON.stringify(w)),bt(o,"local"),lt(),_&&k("ذخیره شد","پیش‌نویس در همین مرورگر نگه داشته شد.","success",2200)}catch{bt(o,"error"),_&&k("ذخیره نشد","حافظه مرورگر در دسترس نیست.","error")}return}if(y){x=!0;return}y=!0,bt(o,"saving");try{await E.saveFlowDraft(e,w),bt(o,"saved"),lt(),_&&k("ذخیره شد","پیش‌نویس فلوچارت روی حساب شما ذخیره شد.","success",2400)}catch(A){bt(o,"error");let I=Date.now();I-C>6e3&&(C=I,k("ذخیره نشد",A.message,"error",4200))}finally{y=!1,x&&(x=!1,H())}}bt(o,$.isGuest?"local":"saved");async function W(){let _=t.querySelector("#flow-submit");if(_.classList.contains("is-loading"))return;let w=L.getData();if(!w.nodes.length){k("فلوچارت خالی است","ابتدا بلوک‌ها را اضافه کنید.","warn");return}if(w.nodes.length<2){k("فلوچارت ناقص است","دست‌کم یک شروع و یک پایان لازم است.","warn");return}_.classList.add("is-loading");try{let A=await E.submitFlow(e,w);q=!1,bt(o,"saved");let I=A.result;if(I.passed){let st=t.querySelector("#flow-solved-chip");st&&(st.classList.add("solved"),st.innerHTML=`${i("checkCircle")} حل‌شده`)}a.unshift({id:A.attempt_id,score:I.score,max_score:I.max_score,percent:I.percent,passed:I.passed,created_at:Math.floor(Date.now()/1e3),criteria:I.criteria,errors:I.errors});let V=et(gn(I,s),{wide:!0});V.el.querySelectorAll("[data-close]").forEach(st=>st.addEventListener("click",()=>V.close())),k(I.passed?"ارزیابی موفق":"نتیجه ارزیابی",I.passed?`امتیاز ${p(I.score)} از ${p(I.max_score)} ثبت شد.`:"موارد نیازمند اصلاح را ببینید و دوباره تلاش کنید.",I.passed?"success":"warn",5e3),$.refresh().catch(()=>{})}catch(A){A.status===401?ft({mode:"login",onSuccess:()=>W()}):k("ارسال نشد",A.message,"error",4600)}finally{_.classList.remove("is-loading")}}async function O(){let _=a;if(!$.isGuest)try{_=(await E.flowAttempts(e)).attempts||_,a.length=0,a.push(..._)}catch(A){k("تاریخچه بارگذاری نشد",A.message,"error")}if($.isGuest){let A=et(`
        <h2>${i("history")} تاریخچه تلاش‌ها</h2>
        <p class="modal-sub">در حالت مهمان، تلاش‌ها روی سرور ثبت نمی‌شوند. برای نگه‌داشتن تاریخچه و امتیازها وارد حساب خود شوید.</p>
        <div class="row" style="justify-content:flex-end">
          <button class="btn btn-outline" data-close>بستن</button>
          <button class="btn btn-primary" data-login>${i("user")} ورود / ثبت‌نام</button>
        </div>`);A.el.querySelector("[data-close]").addEventListener("click",()=>A.close()),A.el.querySelector("[data-login]").addEventListener("click",()=>{A.close(),ft({mode:"login",onSuccess:()=>O()})});return}let w=et(`
      <h2>${i("history")} تاریخچه تلاش‌ها</h2>
      <p class="modal-sub">${_.length?`${p(_.length)} تلاش ثبت‌شده برای این تمرین`:"هنوز تلاشی ثبت نشده است."}</p>
      ${_.length?`<div class="table-wrap"><table class="data-table">
        <thead><tr><th>#</th><th>امتیاز</th><th>درصد</th><th>نتیجه</th><th>زمان</th></tr></thead>
        <tbody>${_.map((A,I)=>`
          <tr>
            <td class="tnum">${p(_.length-I)}</td>
            <td class="tnum">${p(A.score)} / ${p(A.max_score)}</td>
            <td class="tnum">${p(A.percent)}٪</td>
            <td>${A.passed?`<span class="badge badge-success">${i("check")} قبول</span>`:`<span class="badge badge-danger">${i("x")} نیازمند اصلاح</span>`}</td>
            <td class="dim" style="font-size:.74rem">${Ct(A.created_at)}</td>
          </tr>`).join("")}</tbody>
      </table></div>`:""}
      <div class="row" style="justify-content:flex-end;margin-top:14px">
        <button class="btn btn-outline" data-close>بستن</button>
      </div>`,{wide:!0});w.el.querySelector("[data-close]").addEventListener("click",()=>w.close())}let Z=()=>{let _=et(`
      <h2>${i("lightbulb")} راهنمای سریع ویرایشگر</h2>
      <div class="flow-help-grid">
        <div><b>۱. بلوک اضافه کنید</b><p>از نوار ابزار شکل‌ها، شروع، پایان، پردازش، ورودی/خروجی یا شرط را اضافه کنید.</p></div>
        <div><b>۲. متن بنویسید</b><p>روی بلوک کلیک کنید و در پنل راست متن آن را بنویسید؛ عملیات و شرط‌ها باید واضح باشند.</p></div>
        <div><b>۳. وصل کنید</b><p>از نقطه کناری بلوک مبدأ بکشید و روی بلوک مقصد رها کنید. جهت فلش همان مسیر اجراست.</p></div>
        <div><b>۴. شاخه‌ها را برچسب بزنید</b><p>روی فلش خروجی شرط کلیک کنید و «بله» یا «خیر» را انتخاب کنید. برای حلقه، مسیر را به بلوک قبلی برگردانید.</p></div>
        <div><b>۵. جابه‌جا و بزرگ‌نمایی</b><p>بلوک‌ها را بکشید؛ با چرخ ماوس یا دکمه‌های نمایش، بوم را بزرگ و کوچک کنید.</p></div>
        <div><b>۶. ارزیابی کنید</b><p>دکمه «ارزیابی و ثبت» نمره و ایرادها را نشان می‌دهد؛ می‌توانید اصلاح کنید و دوباره بفرستید.</p></div>
      </div>
      <div class="row" style="justify-content:flex-end;margin-top:16px"><button class="btn btn-primary" data-close>فهمیدم</button></div>`);_.el.querySelector("[data-close]").addEventListener("click",()=>_.close())};t.querySelectorAll("[data-add]").forEach(_=>{_.addEventListener("click",()=>L.addNode(_.dataset.add))}),t.querySelector("#flow-undo").addEventListener("click",()=>L.undo()),t.querySelector("#flow-redo").addEventListener("click",()=>L.redo()),t.querySelector("#flow-duplicate").addEventListener("click",()=>L.duplicateSelected()),t.querySelector("#flow-delete").addEventListener("click",()=>L.deleteSelection()),t.querySelector("#flow-clear").addEventListener("click",()=>{L.getData().nodes.length&&window.confirm("همه‌ی بلوک‌ها و اتصال‌های بوم پاک شوند؟")&&L.clear()}),t.querySelector("#flow-fit").addEventListener("click",()=>L.fit()),t.querySelector("#flow-zoom-in").addEventListener("click",()=>L.zoomBy(1.18)),t.querySelector("#flow-zoom-out").addEventListener("click",()=>L.zoomBy(.85)),t.querySelector("#flow-save").addEventListener("click",()=>H(!0)),t.querySelector("#flow-submit").addEventListener("click",()=>W()),t.querySelector("#flow-history").addEventListener("click",O),t.querySelector("#flow-help").addEventListener("click",Z),v.disabled=!0,b.disabled=!0,d.innerHTML=`${i("layers")} ${p(L.getData().nodes.length)} بلوک · ${i("connect")} ${p(L.getData().edges.length)} اتصال`,c.innerHTML=`
    <div class="flow-stat-line"><span>بلوک‌ها</span><b>${p(L.getData().nodes.length)}</b></div>
    <div class="flow-stat-line"><span>اتصال‌ها</span><b>${p(L.getData().edges.length)}</b></div>`,j(null);let yt=_=>{q&&(_.preventDefault(),_.returnValue="")};return window.addEventListener("beforeunload",yt),()=>{g&&clearTimeout(g),q&&H(),window.removeEventListener("beforeunload",yt),L.destroy()}}var bn=[{value:"easy",label:"آسان"},{value:"medium",label:"متوسط"},{value:"hard",label:"سخت"}],yn=[{key:"start",label:"شروع"},{key:"end",label:"پایان"},{key:"process",label:"پردازش"},{key:"io",label:"ورودی/خروجی"},{key:"decision",label:"شرط"}];function $n(t={}){return t&&typeof t=="object"?t:{}}function Bs(t,e){let s=$n(e);if(t==="required_types")return`<div class="crit-param-grid">${yn.map(n=>`
      <label class="crit-param"><span>${n.label}</span>
        <input class="input" type="number" min="0" max="30" value="${Number(s[n.key])||0}" data-param="${n.key}">
      </label>`).join("")}</div>
      <p class="crit-help">حداقل تعداد لازم از هر نوع بلوک؛ صفر یعنی لازم نیست.</p>`;if(t==="keywords"){let n=Array.isArray(s.any)?s.any.join("، "):"",a=Array.isArray(s.all)?s.all.join("، "):"";return`
      <div class="crit-param-wide">
        <label class="crit-param"><span>دست‌کم یکی از واژه‌ها (با کاما)</span>
          <input class="input" type="text" value="${m(n)}" data-param="any" placeholder="جمع، مجموع، sum"></label>
        <label class="crit-param"><span>همه‌ی این واژه‌ها (اختیاری)</span>
          <input class="input" type="text" value="${m(a)}" data-param="all" placeholder="فاکتوریل، حلقه"></label>
        <label class="crit-param"><span>حداقل تعداد تطابق از فهرست اول</span>
          <input class="input" type="number" min="0" max="20" value="${Number(s.min)||0}" data-param="min"></label>
      </div>
      <p class="crit-help">جست‌وجو بدون حساسیت به فاصله و نیم‌فاصله انجام می‌شود.</p>`}return t==="min_nodes"||t==="max_nodes"?`<div class="crit-param-grid">
      <label class="crit-param"><span>تعداد بلوک</span>
        <input class="input" type="number" min="0" max="120" value="${Number(s.count)||0}" data-param="count"></label>
    </div>`:'<p class="crit-help">این معیار پارامتر اضافه ندارد و به‌صورت خودکار بررسی می‌شود.</p>'}function Gs(t,e,s){let n=t.type||"start_end";return`
    <div class="crit-row" data-crit-row>
      <div class="crit-row-head">
        <span class="crit-index">${p(e+1)}</span>
        <select class="input crit-type" data-crit-type>
          ${s.map(a=>`<option value="${a.type}" ${a.type===n?"selected":""}>${m(a.label)}</option>`).join("")}
        </select>
        <label class="crit-weight">وزن
          <input class="input" type="number" min="1" max="20" value="${Number(t.weight)||1}" data-crit-weight>
        </label>
        <button type="button" class="icon-btn crit-remove" data-crit-remove title="حذف معیار">${i("trash")}</button>
      </div>
      <div class="crit-params" data-crit-params>${Bs(n,t.params)}</div>
    </div>`}function wn(t,e){let s=!!t,n=t?.spec||{},a=Array.isArray(n.criteria)&&n.criteria.length?n.criteria:[{type:"start_end",label:"وجود یک شروع و حداقل یک پایان",weight:2}];return`
    <h2>${i("flow")} ${s?"ویرایش تمرین فلوچارت":"تمرین فلوچارت جدید"}</h2>
    <p class="modal-sub">${s?"تغییرات پس از ذخیره بلافاصله برای دانشجویان اعمال می‌شود.":"عنوان، صورت مسئله و معیارهای ارزیابی را تعیین کنید."}</p>
    <form id="admin-flow-form" class="admin-form">
      <div class="admin-form-grid">
        <label class="admin-field"><span>عنوان تمرین</span>
          <input class="input" name="title" maxlength="120" required value="${m(t?.title||"")}" placeholder="مثلاً بزرگ‌ترین دو عدد"></label>
        <label class="admin-field"><span>شناسه (اختیاری)</span>
          <input class="input" name="id" maxlength="40" value="${m(t?.id||"")}" ${s?"disabled":""} placeholder="flow-max-two">
          <small>حروف انگلیسی، عدد، خط تیره یا زیرخط؛ خالی بگذارید تا خودکار ساخته شود.</small></label>
      </div>
      <label class="admin-field"><span>صورت مسئله</span>
        <textarea class="input" name="statement" rows="4" maxlength="4000" required placeholder="الگوریتمی طراحی کنید که…">${m(t?.statement||"")}</textarea></label>
      <div class="admin-form-grid four">
        <label class="admin-field"><span>سطح</span>
          <select class="input" name="difficulty">
            ${bn.map(l=>`<option value="${l.value}" ${t?.difficulty===l.value?"selected":""}>${l.label}</option>`).join("")}
          </select></label>
        <label class="admin-field"><span>امتیاز (۵ تا ۲۰۰)</span>
          <input class="input" type="number" name="points" min="5" max="200" value="${Number(t?.points)||20}"></label>
        <label class="admin-field"><span>ترتیب نمایش</span>
          <input class="input" type="number" name="sort_order" min="0" max="9999" value="${Number(t?.sort_order)||0}"></label>
        <label class="admin-field"><span>حد قبولی (٪)</span>
          <input class="input" type="number" name="pass_score" min="0" max="100" value="${Number(n.pass_score)||70}"></label>
      </div>
      <div class="admin-toggle-row">
        <label class="admin-switch"><input type="checkbox" name="published" ${t?.published!==!1?"checked":""}><span></span> منتشرشده برای دانشجویان</label>
        <label class="admin-switch"><input type="checkbox" name="active" ${t?.active!==!1?"checked":""}><span></span> فعال (قابل مشاهده)</label>
      </div>

      <div class="admin-section-head">
        <div><h3>${i("scale")} معیارهای ارزیابی</h3>
          <p>هر معیار وزن دارد؛ نمره‌ی نهایی = امتیاز تمرین × نسبت وزن معیارهای موفق.</p></div>
        <button type="button" class="btn btn-sm btn-outline" id="add-criterion">${i("plus")} افزودن معیار</button>
      </div>
      <div class="crit-list" id="crit-list">
        ${a.map((l,r)=>Gs(l,r,e)).join("")}
      </div>

      <div class="row" style="justify-content:flex-end;margin-top:18px">
        <button type="button" class="btn btn-outline" data-cancel>انصراف</button>
        <button type="submit" class="btn btn-primary">${i("save")} ${s?"ذخیره تغییرات":"ساخت تمرین"}</button>
      </div>
    </form>`}function xn(t,e){let s=new Map(e.map(n=>[n.type,n]));return[...t.querySelectorAll("[data-crit-row]")].map(n=>{let a=n.querySelector("[data-crit-type]").value,l=Math.max(1,Math.min(20,Number(n.querySelector("[data-crit-weight]").value)||1)),r={};return n.querySelectorAll("[data-param]").forEach(f=>{let o=f.dataset.param;if(o==="any"||o==="all"){let c=f.value.split(/[,،]/).map(d=>d.trim()).filter(Boolean).slice(0,20);c.length&&(r[o]=c)}else{let c=Number(f.value);Number.isFinite(c)&&c>0&&(r[o]=Math.floor(c))}}),{type:a,label:s.get(a)?.label||a,weight:l,...Object.keys(r).length?{params:r}:{}}})}function js(t){t.querySelectorAll("[data-crit-row]").forEach((e,s)=>{let n=e.querySelector(".crit-index");n&&(n.textContent=p(s+1))})}function kn(t,e){let s=t.stats||{};return`
    <div class="admin-flow-row ${t.published?"":"draft"}">
      <div class="afr-order">${p(e+1)}</div>
      <div class="afr-main">
        <div class="afr-title">
          <b>${m(t.title)}</b>
          <code dir="ltr">${m(t.id)}</code>
        </div>
        <div class="afr-meta">
          ${K(t.difficulty)}
          <span class="tag">${i("star")} ${p(t.points)} امتیاز</span>
          <span class="tag">${i("hash")} ترتیب ${p(t.sort_order)}</span>
          <span class="badge ${t.published?"badge-success":"badge-warn"}">${t.published?"منتشرشده":"پیش‌نویس"}</span>
          ${t.active?"":'<span class="badge badge-danger">غیرفعال</span>'}
        </div>
        <p class="afr-statement">${m(t.statement)}</p>
      </div>
      <div class="afr-stats">
        <div><b>${p(s.attempts||0)}</b><span>تلاش</span></div>
        <div><b>${p(s.students||0)}</b><span>دانشجو</span></div>
        <div><b>${p(s.solved_students||0)}</b><span>حل‌شده</span></div>
        <div><b>${p(s.avg_percent||0)}٪</b><span>میانگین</span></div>
      </div>
      <div class="afr-actions">
        <a class="btn btn-sm btn-ghost" href="${ht(t.id)}" title="مشاهده به‌عنوان دانشجو">${i("eye")}</a>
        <button class="btn btn-sm btn-outline" data-edit="${m(t.id)}">${i("edit")} ویرایش</button>
        <button class="btn btn-sm btn-outline" data-subs="${m(t.id)}">${i("users")} ارسال‌ها</button>
        <button class="btn btn-sm btn-ghost flow-danger" data-del="${m(t.id)}" title="حذف">${i("trash")}</button>
      </div>
    </div>`}function Sn(t){return t.length?`<div class="table-wrap"><table class="data-table">
    <thead><tr><th>دانشجو</th><th>امتیاز</th><th>درصد</th><th>نتیجه</th><th>زمان</th><th></th></tr></thead>
    <tbody>${t.map(e=>`
      <tr>
        <td><b>${m(e.display_name)}</b><small class="dim" dir="ltr">@${m(e.username)}</small></td>
        <td class="tnum">${p(e.score)} / ${p(e.max_score)}</td>
        <td class="tnum">${p(e.percent)}٪</td>
        <td>${e.passed?`<span class="badge badge-success">${i("check")} قبول</span>`:`<span class="badge badge-danger">${i("x")} نیازمند اصلاح</span>`}</td>
        <td class="dim" style="font-size:.74rem;white-space:nowrap">${Le(e.created_at,!0)}</td>
        <td><button class="btn btn-sm btn-outline" data-attempt="${e.id}">${i("eye")} فلوچارت</button></td>
      </tr>`).join("")}</tbody>
  </table></div>`:`<div class="empty" style="padding:26px">${i("history")}<h3>هنوز ارسالی ثبت نشده</h3><p>دانشجویان پس از ارسال فلوچارت اینجا دیده می‌شوند.</p></div>`}async function Oe(t){if(z("مدیریت فلوچارت‌ها"),!$.user)return t.innerHTML=`
      <div class="shell"><div class="empty" style="margin-top:50px">
        ${i("lock")}<h3>ورود مدیر لازم است</h3>
        <p>برای مدیریت تمرین‌های فلوچارت با حساب مدیر وارد شوید.</p>
        <div class="row" style="justify-content:center;margin-top:14px">
          <a class="btn btn-primary" href="#/">بازگشت به خانه</a>
        </div>
      </div></div>`,()=>{};if($.user.role!=="admin")return t.innerHTML=`
      <div class="shell"><div class="empty" style="margin-top:50px">
        ${i("shield")}<h3>دسترسی محدود</h3>
        <p>این بخش فقط برای مدیر سامانه در دسترس است.</p>
        <div class="row" style="justify-content:center;margin-top:14px">
          <a class="btn btn-primary" href="#/chapter/flowchart">${i("flow")} کارگاه فلوچارت</a>
        </div>
      </div></div>`,()=>{};t.innerHTML=`<div class="shell" style="padding-top:30px"><div class="skeleton" style="height:110px;border-radius:20px"></div><div class="stack" style="margin-top:18px">${'<div class="skeleton" style="height:110px;border-radius:16px"></div>'.repeat(3)}</div></div>`;let e;try{e=await E.adminFlowcharts()}catch(o){return t.innerHTML=`<div class="shell"><div class="empty" style="margin-top:50px">${i("warning")}<h3>پنل مدیریت بارگذاری نشد</h3><p>${m(o.message)}</p><div class="row" style="justify-content:center;margin-top:14px"><button class="btn btn-primary" id="admin-retry">${i("refresh")} تلاش دوباره</button></div></div></div>`,t.querySelector("#admin-retry")?.addEventListener("click",()=>Oe(t)),()=>{}}let s=e.criteria||[],n=e.exercises||[];function a(){let o=n.length,c=n.filter(v=>v.published).length,d=n.reduce((v,b)=>v+(b.stats?.attempts||0),0),u=n.reduce((v,b)=>v+(b.stats?.solved_students||0),0);t.innerHTML=`
      <div class="shell admin-page">
        <div class="page-head" style="padding-bottom:4px">
          <div class="crumbs"><a href="#/">خانه</a>${i("chevronLeft")}<a href="#/chapter/flowchart">کارگاه فلوچارت</a>${i("chevronLeft")}<span>مدیریت</span></div>
          <span class="eyebrow">${i("settings")} پنل مدیر</span>
          <h1>مدیریت تمرین‌های فلوچارت</h1>
          <p class="page-sub">تمرین بسازید، معیارهای ارزیابی و وزن‌ها را تعیین کنید و ارسال‌های دانشجویان را بررسی کنید.</p>
        </div>

        <div class="admin-stats">
          <div class="card admin-stat">${i("flow")}<b>${p(o)}</b><span>تمرین</span></div>
          <div class="card admin-stat">${i("eye")}<b>${p(c)}</b><span>منتشرشده</span></div>
          <div class="card admin-stat">${i("send")}<b>${p(d)}</b><span>ارسال</span></div>
          <div class="card admin-stat">${i("checkCircle")}<b>${p(u)}</b><span>حل‌شده</span></div>
        </div>

        <div class="admin-toolbar">
          <div class="row" style="gap:8px">
            <button class="btn btn-primary" id="admin-new">${i("plus")} تمرین جدید</button>
            <a class="btn btn-outline" href="#/chapter/flowchart">${i("flow")} نمای دانشجو</a>
          </div>
          <span class="dim">${p(n.length)} تمرین ثبت‌شده</span>
        </div>

        <div class="admin-flow-list">
          ${n.length?n.map((v,b)=>kn(v,b)).join(""):`
            <div class="empty">${i("flow")}<h3>هنوز تمرینی نساخته‌اید</h3><p>با دکمه «تمرین جدید» اولین تمرین فلوچارت را بسازید.</p></div>`}
        </div>
      </div>`,t.querySelector("#admin-new").addEventListener("click",()=>l(null)),t.querySelectorAll("[data-edit]").forEach(v=>{v.addEventListener("click",()=>{let b=n.find(g=>g.id===v.dataset.edit);b&&l(b)})}),t.querySelectorAll("[data-subs]").forEach(v=>{v.addEventListener("click",()=>r(v.dataset.subs))}),t.querySelectorAll("[data-del]").forEach(v=>{v.addEventListener("click",async()=>{let b=n.find(y=>y.id===v.dataset.del);if(!(!b||!await Bt({title:"حذف تمرین فلوچارت",message:`تمرین «${b.title}» همراه با پیش‌نویس‌ها، تلاش‌ها و نمرات دانشجویان حذف می‌شود. این کار قابل بازگشت نیست.`,confirmText:"حذف قطعی",danger:!0})))try{await E.adminDeleteFlow(b.id),n=n.filter(y=>y.id!==b.id),k("حذف شد","تمرین و داده‌های مرتبط آن پاک شد.","success"),a()}catch(y){k("حذف نشد",y.message,"error")}})})}function l(o){let c=!!o,d=et(wn(o,s),{wide:!0}),u=d.el.querySelector("#admin-flow-form"),v=d.el.querySelector("#crit-list");d.el.querySelector("[data-cancel]").addEventListener("click",()=>d.close());function b(g){g.querySelector("[data-crit-remove]").addEventListener("click",()=>{if(v.querySelectorAll("[data-crit-row]").length<=1){k("حداقل یک معیار لازم است","","warn",2600);return}g.remove(),js(v)}),g.querySelector("[data-crit-type]").addEventListener("change",y=>{g.querySelector("[data-crit-params]").innerHTML=Bs(y.target.value,{})})}v.querySelectorAll("[data-crit-row]").forEach(b),d.el.querySelector("#add-criterion").addEventListener("click",()=>{let g=document.createElement("div");g.innerHTML=Gs({type:"start_end",weight:1},v.querySelectorAll("[data-crit-row]").length,s).trim();let y=g.firstElementChild;v.appendChild(y),b(y),js(v),y.scrollIntoView({block:"nearest",behavior:"smooth"})}),u.addEventListener("submit",async g=>{g.preventDefault();let y=u.querySelector('button[type="submit"]');if(y.classList.contains("is-loading"))return;let x=new FormData(u),q=xn(v,s);if(!q.length){k("معیار ارزیابی لازم است","حداقل یک معیار اضافه کنید.","error");return}let C={id:c?o.id:String(x.get("id")||"").trim(),title:String(x.get("title")||"").trim(),statement:String(x.get("statement")||"").trim(),difficulty:String(x.get("difficulty")||"easy"),points:Number(x.get("points"))||20,sort_order:Number(x.get("sort_order"))||0,published:!!x.get("published"),active:!!x.get("active"),spec:{pass_score:Number(x.get("pass_score")??70),criteria:q}};if(C.title.length<3){k("عنوان کوتاه است","حداقل ۳ کاراکتر وارد کنید.","error");return}if(C.statement.length<5){k("صورت مسئله کوتاه است","حداقل ۵ کاراکتر وارد کنید.","error");return}y.classList.add("is-loading");try{c?await E.adminUpdateFlow(o.id,C):await E.adminCreateFlow(C),d.close(),k(c?"ذخیره شد":"ساخته شد",c?"تغییرات تمرین اعمال شد.":"تمرین جدید به فهرست اضافه شد.","success",3e3),await f()}catch(L){k("ذخیره نشد",L.message,"error",5e3)}finally{y.classList.remove("is-loading")}})}async function r(o){let c;try{c=await E.adminFlowSubmissions(o)}catch(x){k("ارسال‌ها بارگذاری نشد",x.message,"error");return}let d=c.stats||{},u=et(`
      <h2>${i("users")} ارسال‌های «${m(c.exercise.title)}»</h2>
      <p class="modal-sub">${p(d.students||0)} دانشجو · ${p(d.attempts||0)} تلاش · میانگین ${p(d.avg_percent||0)}٪</p>
      <div class="admin-sub-stats">
        <span>${i("checkCircle")} ${p(d.solved_students||0)} دانشجوی حل‌کرده</span>
        <span>${i("award")} ${p(d.passed_attempts||0)} ارسال قبول</span>
      </div>
      <div id="admin-subs-table">${Sn(c.submissions||[])}</div>
      <div id="attempt-preview" class="admin-attempt-preview" hidden>
        <div class="aap-head">
          <b id="aap-title">پیش‌نمایش فلوچارت</b>
          <button class="btn btn-sm btn-ghost" id="aap-close">${i("x")} بستن پیش‌نمایش</button>
        </div>
        <div class="admin-attempt-canvas" id="attempt-canvas"></div>
        <div id="attempt-criteria" class="aap-criteria"></div>
      </div>
      <div class="row" style="justify-content:flex-end;margin-top:16px">
        <button class="btn btn-outline" data-close>بستن</button>
      </div>`,{wide:!0}),v=null,b=u.el.querySelector("#attempt-preview"),g=u.el.querySelector("#attempt-canvas");async function y(x){try{let C=(await E.adminFlowAttempt(o,x)).attempt;u.el.querySelector("#aap-title").innerHTML=`فلوچارت ${m(C.display_name)} · ${p(C.score)} از ${p(C.max_score)} · ${p(C.percent)}٪`,b.hidden=!1,v&&v.destroy(),v=new Pt(g,{data:C.data,readOnly:!0}),u.el.querySelector("#attempt-criteria").innerHTML=`
          <div class="aap-crit-list">
            ${(C.criteria||[]).map(L=>`
              <span class="aap-crit ${L.passed?"pass":"fail"}">${i(L.passed?"check":"x")} ${m(L.label)}</span>`).join("")}
          </div>`,b.scrollIntoView({block:"nearest",behavior:"smooth"})}catch(q){k("پیش‌نمایش بارگذاری نشد",q.message,"error")}}u.el.querySelectorAll("[data-attempt]").forEach(x=>{x.addEventListener("click",()=>y(x.dataset.attempt))}),u.el.querySelector("#aap-close").addEventListener("click",()=>{b.hidden=!0,v&&(v.destroy(),v=null)}),u.el.querySelector("[data-close]").addEventListener("click",()=>u.close()),u.whenClosed.then(()=>{v&&v.destroy()})}async function f(){try{n=(await E.adminFlowcharts()).exercises||[],a()}catch(o){k("به‌روزرسانی نشد",o.message,"error")}}return a(),()=>{}}function _n(){return location.replace("#/chapter/flowchart"),()=>{}}var Ln=[{name:"home",pattern:/^\/?$/,page:Ie},{name:"path",pattern:/^\/path\/?$/,page:bs,nav:"path"},{name:"chapter",pattern:/^\/chapter\/([^/]+)\/?$/,page:ws,nav:"path",param:"id"},{name:"problems",pattern:/^\/problems\/?$/,page:He,nav:"problems"},{name:"problem",pattern:/^\/problem\/([^/]+)\/?$/,page:Ts,nav:"problems",param:"id",workspace:!0},{name:"flowcharts",pattern:/^\/flowcharts\/?$/,page:_n},{name:"flowchart",pattern:/^\/flowchart\/([^/]+)\/?$/,page:Ns,nav:"path",param:"id",workspace:!0},{name:"admin",pattern:/^\/admin\/?$/,page:Oe,nav:"admin"},{name:"dashboard",pattern:/^\/dashboard\/?$/,page:ue,nav:"dashboard"},{name:"about",pattern:/^\/about\/?$/,page:Ps}],Ft=document.getElementById("view"),fe=null,ze=0;function Mn(){let t=location.hash.replace(/^#/,"")||"/",[e,s=""]=t.split("?");return{path:decodeURI(e)||"/",query:new URLSearchParams(s)}}function En(t,e){t.innerHTML=`
    <div class="shell">
      <div class="empty" style="margin-top:60px">
        ${i("compass")}
        <h3>این صفحه پیدا نشد</h3>
        <p>مسیر <code dir="ltr">${m(e)}</code> وجود ندارد یا جابه‌جا شده است.</p>
        <div class="row" style="justify-content:center;margin-top:16px">
          <a class="btn btn-primary" href="#/">${i("home")} صفحه اصلی</a>
          <a class="btn btn-outline" href="#/problems">${i("grid")} بانک تمرین‌ها</a>
        </div>
      </div>
    </div>`,z("صفحه پیدا نشد")}function Rs(t){document.querySelectorAll(".main-nav a[data-nav]").forEach(e=>{let s=e.dataset.nav===t;e.classList.toggle("active",s),s?e.setAttribute("aria-current","page"):e.removeAttribute("aria-current")})}function Vt(){let t=document.getElementById("main-nav"),e=document.getElementById("mobile-toggle");t&&(t.classList.remove("open"),e?.setAttribute("aria-expanded","false"),e?.setAttribute("aria-label","باز کردن منو"))}async function Xt(){let t=++ze,{path:e,query:s}=Mn();if(vs(),typeof fe=="function")try{fe()}catch{}fe=null;let n=Ln.find(r=>r.pattern.test(e));if(!n){document.body.dataset.page="notfound",Rs(null),Vt(),En(Ft,e),window.scrollTo(0,0);return}document.body.dataset.page=n.name,document.body.classList.toggle("workspace-mode",!!n.workspace),Rs(n.nav||null),Vt(),z(n.name==="home"?null:"…");let a=e.match(n.pattern),l={query:s,path:e};n.param&&a&&(l[n.param]=decodeURIComponent(a[1]));try{let r=await n.page(Ft,l);if(t!==ze){if(typeof r=="function")try{r()}catch{}return}fe=r}catch(r){if(t!==ze)return;Ft.innerHTML=`
      <div class="shell">
        <div class="empty" style="margin-top:60px">
          ${i("warning")}
          <h3>بارگذاری صفحه ممکن نشد</h3>
          <p>${m(r?.message||"خطای نامشخص")}</p>
          <div class="row" style="justify-content:center;margin-top:16px">
            <button class="btn btn-primary" id="route-retry">${i("refresh")} تلاش دوباره</button>
            <a class="btn btn-outline" href="#/">${i("home")} صفحه اصلی</a>
          </div>
        </div>
      </div>`,Ft.querySelector("#route-retry")?.addEventListener("click",Xt),k("خطا",r?.message||"بارگذاری صفحه ممکن نشد","error"),z("خطا")}ms(),window.scrollTo(0,0)}function Tn(){document.querySelectorAll("[data-admin-only]").forEach(t=>{t.hidden=$.user?.role!=="admin"})}function Yt(){let t=document.getElementById("auth-slot");if(t){if(Tn(),$.user){let e=$.user.display_name||$.user.username;t.innerHTML=`
      <div class="user-menu">
        <button class="user-chip" id="user-chip" aria-haspopup="true" aria-expanded="false" aria-label="منوی حساب کاربری">
          <span class="avatar">${m(le(e))}</span>
          <span class="user-name">${m(e)}</span>
          ${i("chevronDown","chip-chev")}
        </button>
        <div class="user-dropdown" id="user-dropdown" role="menu">
          <a role="menuitem" href="#/dashboard">${i("dashboard")} داشبورد من</a>
          <a role="menuitem" href="#/chapter/flowchart">${i("flow")} فصل فلوچارت</a>
          ${$.user.role==="admin"?`<a role="menuitem" href="#/admin">${i("settings")} مدیریت فلوچارت‌ها</a>`:""}
          <a role="menuitem" href="#/problems?status=solved">${i("checkCircle")} حل‌شده‌ها</a>
          <a role="menuitem" href="#/problems?status=bookmarked">${i("bookmark")} ذخیره‌شده‌ها</a>
          <button role="menuitem" id="logout-btn" type="button">${i("logout")} خروج از حساب</button>
        </div>
      </div>`;let s=t.querySelector("#user-chip"),n=t.querySelector("#user-dropdown");s.addEventListener("click",a=>{a.stopPropagation();let l=n.classList.toggle("open");s.setAttribute("aria-expanded",String(l))}),t.querySelector("#logout-btn").addEventListener("click",Cn);return}t.innerHTML=`
    <button class="btn btn-sm btn-outline guest-register" type="button" data-open-auth="register">ثبت‌نام</button>
    <button class="btn btn-sm btn-primary" type="button" data-open-auth="login">ورود</button>`,t.querySelectorAll("[data-open-auth]").forEach(e=>{e.addEventListener("click",()=>{ft({mode:e.dataset.openAuth,onSuccess:Us})})})}}function Us(){Yt(),Xt()}async function Cn(){try{await E.logout()}catch{}$.loadGuest(),Yt(),k("خارج شدی","پیشرفت مهمان در این مرورگر فعال است.","info",3e3),Xt()}function An(){document.getElementById("theme-toggle")?.addEventListener("click",()=>{$.toggleTheme();let s=document.getElementById("theme-toggle"),n=$.theme==="dark";s?.setAttribute("aria-label",n?"استفاده از پوسته روشن":"استفاده از پوسته تاریک")});let t=document.getElementById("mobile-toggle"),e=document.getElementById("main-nav");t?.addEventListener("click",s=>{s.stopPropagation();let n=e.classList.toggle("open");t.setAttribute("aria-expanded",String(n)),t.setAttribute("aria-label",n?"بستن منو":"باز کردن منو")}),document.addEventListener("click",s=>{e?.classList.contains("open")&&!e.contains(s.target)&&!t?.contains(s.target)&&Vt()}),e?.querySelectorAll("a").forEach(s=>s.addEventListener("click",Vt)),document.addEventListener("click",s=>{let n=document.getElementById("user-chip"),a=document.getElementById("user-dropdown");a?.classList.contains("open")&&!a.contains(s.target)&&!n?.contains(s.target)&&(a.classList.remove("open"),n?.setAttribute("aria-expanded","false"))}),document.addEventListener("click",s=>{let n=s.target.closest?.("[data-auth]");n&&(s.preventDefault(),ft({mode:n.dataset.auth||"login",onSuccess:Us}))}),document.addEventListener("keydown",s=>{if(s.key!=="/"||s.ctrlKey||s.metaKey||s.altKey)return;let n=s.target;if(n instanceof HTMLElement&&/^(INPUT|TEXTAREA|SELECT)$/.test(n.tagName))return;let a=document.getElementById("search");a&&(s.preventDefault(),a.focus())}),window.addEventListener("hashchange",()=>{Vt(),Xt()}),window.addEventListener("online",()=>k("اتصال برقرار شد","","success",2200)),window.addEventListener("offline",()=>k("اتصال اینترنت قطع شد","برای ادامه، اتصال خود را بررسی کنید.","warn",4500)),$.on(()=>Yt())}async function qn(){if(Ft){An(),fs(),$.applyTheme();try{await $.init()}catch(t){k("خطا در اتصال",t?.message||"ارتباط با سرور برقرار نشد.","error",6e3)}if(Yt(),!$.isGuest){try{await us()}catch{}Yt()}location.hash||history.replaceState(null,"","#/"),Xt()}}qn();})();
