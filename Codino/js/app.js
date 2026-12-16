import {$,esc,fa,levels,options,api,notice,guard,snapshot,invalidate} from './common.js'

const view=$('#view'),isAdmin=location.pathname==='/admin'
let S,epoch=0,done=new Set(),names=new Map()
const solved=q=>done.has(q.id)
const category=q=>names.get(q.category)
const empty='<div class="box muted">هنوز تمرینی منتشر نشده است.</div>'
const page=(title,body)=>view.innerHTML=`<section class="shell area"><h1>${title}</h1>${body}</section>`
const link=q=>S.user&&!S.user.admin?'/studio/'+q.id:'#/login/'+q.id
const cards=items=>items.length?`<div class="tiles">${items.map(q=>`<a class="box lift task-card ${solved(q)?'complete':q.mode==='cpp'?'program':'diagram'}" href="${link(q)}"><span class="chip">${esc(category(q))}</span><h3>${esc(q.title)}</h3><div class="row"><span class="skill-level ${q.level}">${levels[q.level]}</span><b>${solved(q)?'✓ حل شده':q.mode==='cpp'?'کدنویسی C++ ←':'طراحی فلوچارت ←'}</b></div></a>`).join('')}</div>`:empty
function chapters(){
  const totals=new Map(S.cats.map(c=>[c.id,{size:0,solved:0}]))
  for(const q of S.items){
    const group=totals.get(q.category)
    if(group){group.size++;if(solved(q))group.solved++}
  }
  return S.cats.length?`<div class="tiles">${S.cats.map(c=>{
    const group=totals.get(c.id)
    const pct=group.size?Math.round(100*group.solved/group.size):0
    return `<a class="box lift chapter-tile" href="#/path/${c.id}"><div class="row"><h3>${esc(c.name)}</h3><b>${fa(pct)}٪</b></div><progress value="${pct}" max="100"></progress></a>`
  }).join('')}</div>`:empty
}
function dashboard(){
  const counts={}
  S.items.filter(solved).forEach(q=>counts[q.category]=(counts[q.category]||0)+1)
  const next=S.items.filter(q=>!solved(q)).sort((a,b)=>(counts[b.category]||0)-(counts[a.category]||0)).slice(0,3)
  page('داشبورد من',`<div class="box summary"><h2>${fa(S.solved.length)} از ${fa(S.items.length)} تمرین حل شده</h2><p>با هر پاسخ پذیرفته‌شده، پیشرفت فصل به‌روز می‌شود.</p></div>
    <h2>پیشرفت فصل‌ها</h2>${chapters()}${next.length?`<h2>${S.solved.length?'پیشنهاد بر اساس فصل‌های پرتمرین شما':'برای شروع'}</h2>${cards(next)}`:''}`)
}
function bank(){
  page('بانک تمرین‌ها',`<div class="line"><input id="search" placeholder="جست‌وجوی عنوان یا دسته" aria-label="جست‌وجو"><select id="level" aria-label="سطح سختی"><option value="">همهٔ سطوح</option>${options(levels)}</select></div><div id="results"></div>`)
  function refresh(){
    const rows=S.items.filter(q=>(!$('#level').value||q.level===$('#level').value)&&(q.title+' '+category(q)).includes($('#search').value.trim()))
    $('#results').innerHTML=rows.length||!S.items.length?cards(rows):'تمرینی با این شرایط پیدا نشد.'
  }
  $('#level').onchange=$('#search').oninput=refresh
  refresh()
}
function home(){
  view.innerHTML=`<section class="welcome"><div class="shell launch">
    <div class="welcome-copy">
      <span class="welcome-label"><span aria-hidden="true">✦</span> کارگاه تعاملی برنامه‌نویسی</span>
      <h1>از اولین ایده<br>تا <em>اولین برنامه</em></h1>
      <p>با کودی همراه شو. مسیر حل مسئله را با فلوچارت بکش، با <bdi>C++</bdi> کد بنویس و نتیجه را همان‌جا ببین.</p>
      <div class="welcome-actions"><a class="btn btn-primary btn-lg" href="#/path">شروع یادگیری <span aria-hidden="true">←</span></a><a class="btn btn-lg" href="#/problems">بانک تمرین‌ها</a></div>
    </div>
    <div class="welcome-friend">
      <div class="bubble" aria-live="polite">سلام، من کودی‌ام!</div>
      <button type="button" class="character" title="یک نکته از کودی" aria-label="یک نکته از کودی">
        <span class="char-dash" aria-hidden="true"></span>
        <svg class="mascot-svg" viewBox="0 0 128 128" fill="none" role="img" aria-label="کودی با هدفون و کتابش">    <defs>
      <linearGradient id="kodiSuit" x1="38" y1="80" x2="92" y2="113" gradientUnits="userSpaceOnUse">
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
      <path class="m-body" d="M38 84c0-8.5 6.5-14 15-14h22c8.5 0 15 5.5 15 14v13c0 8-6.5 13-15 13H53c-8.5 0-15-5-15-13V84Z" fill="url(#kodiSuit)"/>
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
</svg>
      </button>
    </div>
    <div class="welcome-demo">
      <div class="lesson-window" dir="ltr">
        <div class="lesson-header">
          <span class="traffic" aria-hidden="true"><i></i><i></i><i></i></span>
          <strong>main.cpp</strong>
          <button type="button" id="replay" title="نمایش دوباره" aria-label="نمایش دوبارهٔ تایپ کد"><svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M3 10a9 9 0 1 1 1 7M3 4v6h6"/></svg></button>
        </div>
        <div class="lesson-code"><pre id="lineNos" aria-hidden="true"></pre><pre id="typing" aria-hidden="true"></pre><pre class="screen-code" id="forReader"></pre></div>
        <div class="lesson-console">
          <label hidden id="demoInput">input <input id="demoN" type="number" min="-9999" max="9999" value="7" step="1" aria-label="عدد صحیح"></label>
          <span class="demo-out" hidden>output <b aria-live="polite"></b></span>
        </div>
      </div>
      <div class="switch-demo" role="group" aria-label="انتخاب مثال">
        <button id="helloDemo" aria-pressed="true">چاپ نام</button>
        <button id="numberDemo" aria-pressed="false">زوج یا فرد</button>
      </div>
    </div>
  </div></section>
  <section class="shell explore">
    <div class="explore-heading"><h2>امروز چی تمرین کنیم؟</h2><a href="#/problems">دیدن تمرین‌ها ←</a></div>
    <div class="explore-grid">
      <a href="#/path" class="explore-card lilac"><span class="art-mark"><svg viewBox="0 0 48 48"><rect x="14" y="4" width="20" height="9" rx="4"/><path d="M24 13v5m0 0-11 8 11 8 11-8-11-8ZM13 26H7v11m28-11h6v11"/><rect x="2" y="37" width="10" height="7" rx="2"/><rect x="36" y="37" width="10" height="7" rx="2"/></svg></span>
        <div><h3>مسیر یادگیری</h3><p>یک فصل انتخاب کن و از اولین تمرینش شروع کن.</p></div><span class="go" aria-hidden="true">←</span></a>
      <a href="#/problems" class="explore-card mint"><span class="art-mark"><svg viewBox="0 0 48 48"><path d="m15 13-11 11 11 11M33 13l11 11-11 11M28 7l-8 34"/></svg></span>
        <div><h3>بانک تمرین‌ها</h3><p>مسئلهٔ بعدی را با توجه به سطح خودت پیدا کن.</p></div><span class="go" aria-hidden="true">←</span></a>
      <a href="#/dashboard" class="explore-card apricot"><span class="art-mark"><svg viewBox="0 0 48 48"><path d="M5 40h38M10 34v-8m13 8V20m13 14V14M6 19l12-9 7 2 13-8m-7 0h7v7"/></svg></span>
        <div><h3>داشبورد من</h3><p>پیشرفتت را ببین و تمرین پیشنهادی بگیر.</p></div><span class="go" aria-hidden="true">←</span></a>
    </div>
  </section>`
  const code=$('#typing'),num=$('#demoN'),out=$('.demo-out'),reader=$('#forReader')
  const hints=['سلام، من کودی‌ام!','از یه تمرین ساده شروع کن.','مثال دوم رو هم ببین!','عدد ورودی رو عوض کن.']
  let hint=0
  $('.character').onclick=()=>{
    hint=(hint+1)%hints.length
    $('.bubble').textContent=hints[hint]
    if(hint===3&&!odd)play(true)
  }
  let odd=false,frame
  const update=()=>{
    const n=num.valueAsNumber
    out.querySelector('b').textContent=odd?(Number.isInteger(n)&&Math.abs(n)<=9999?(n%2===0?'Even':'Odd'):'—'):'Codino'
  }
  num.oninput=update
  function play(useNumbers){
    cancelAnimationFrame(frame)
    odd=useNumbers
    $('#helloDemo').setAttribute('aria-pressed',String(!odd))
    $('#numberDemo').setAttribute('aria-pressed',String(odd))
    $('#demoInput').hidden=!odd
    out.hidden=true
    const body=odd?[['t','int '],['','n;\n  cin >> n;\n  cout << (n % 2 == 0\n      ? '],['s','"Even"'],['',' : '],['s','"Odd"'],['',');']]:[['f','cout'],['',' << '],['s','"Codino"'],['',';']]
    const tokens=[['k','#include '],['s','<iostream>\n'],['k','using namespace '],['','std;\n\n'],['t','int '],['f','main'],['','() {\n  '],...body,['','\n  '],['k','return '],['n','0'],['',';\n}']]
    reader.textContent=tokens.map(t=>t[1]).join('')
    $('#lineNos').textContent=reader.textContent.split('\n').map((_,i)=>i+1).join('\n')
    code.replaceChildren()
    code.classList.add('writing')
    const spans=tokens.map(([cls])=>{const el=document.createElement('span');el.className=cls;code.append(el);return el})
    const reduced=matchMedia('(prefers-reduced-motion: reduce)').matches
    let start
    function tick(t){
      if(!code.isConnected)return
      start??=t
      let remaining=reduced?Infinity:Math.floor((t-start)/20)
      tokens.forEach(([,str],i)=>{
        const part=str.slice(0,Math.max(0,remaining))
        if(spans[i].textContent!==part)spans[i].textContent=part
        remaining-=str.length
      })
      if(remaining<0)frame=requestAnimationFrame(tick)
      else{code.classList.remove('writing');update();out.hidden=false}
    }
    frame=requestAnimationFrame(tick)
  }
  $('#helloDemo').onclick=()=>play(false)
  $('#numberDemo').onclick=()=>play(true)
  $('#replay').onclick=()=>play(odd)
  play(false)
}
function login(register=false,id=''){
  const title=isAdmin?'ورود مدیر':register?'ثبت‌نام':'ورود'
  view.innerHTML=`<section class="shell access"><form id="login" class="box stack narrow">
    <div class="login-intro"><span aria-hidden="true">${isAdmin?'◆':'✦'}</span><h1>${title}</h1></div>
    <label>${register||isAdmin?'نام کاربری':'نام کاربری یا ایمیل'}<input name="login" dir="ltr" required autocomplete="username" ${register?'pattern="[A-Za-z][A-Za-z0-9_\\x2d]{2,29}"':''}></label>
    ${register?`<small>۳ تا ۳۰ نویسه، شروع با حرف انگلیسی، سپس حروف انگلیسی، عدد، خط تیره یا زیرخط</small><label>ایمیل<input name="email" type="email" dir="ltr" required autocomplete="email"></label>`:''}
    <label>رمز عبور<input name="password" type="password" dir="ltr" required maxlength="128" autocomplete="${register?'new':'current'}-password" ${register?'minlength="8"':''}></label>
    ${register?'<small>۸ تا ۱۲۸ نویسه، ترجیحاً یک عبارت طولانی و منحصربه‌فرد، متفاوت از نام کاربری و ایمیل</small>':''}
    <button id="showPass" class="show-pass" type="button" aria-pressed="false">نمایش رمز</button>
    <button class="btn btn-primary">${title}</button>
    ${isAdmin?'<a href="/">بازگشت به سایت</a>':`<a href="#/${register?'login':'register'}/${esc(id)}">${register?'حساب دارید؟ ورود':'حساب ندارید؟ ثبت‌نام'}</a>`}</form></section>`
  const toggle=$('#showPass'),field=$('#login [name=password]')
  toggle.onclick=()=>{
    const show=field.type==='password'
    field.type=show?'text':'password'
    toggle.setAttribute('aria-pressed',String(show))
    toggle.textContent=show?'پنهان کردن':'نمایش رمز'
  }
  $('#login').onsubmit=guard(async e=>{
    await api('auth/'+(isAdmin?'admin':register?'register':'login'),Object.fromEntries(new FormData(e.target)))
    if(isAdmin)return location.replace('/admin')
    if(/^[a-f0-9]{24}$/.test(id))return location.assign('/studio/'+id)
    if(location.hash==='#/dashboard')navigate()
    else location.hash='/dashboard'
  })
}
async function route(current){
  const [name,id]=location.hash.slice(2).split('/')
  document.body.classList.toggle('access-page',!isAdmin&&['register','login'].includes(name))
  $('#main-nav').classList.remove('open')
  $('#mobile-toggle').setAttribute('aria-expanded','false')
  document.querySelectorAll('[data-nav]').forEach(a=>a.classList.toggle('active',a.dataset.nav===(name||'home')))
  if(isAdmin)document.body.classList.add('management')
  const landing=!isAdmin&&!name
  document.body.classList.toggle('at-home',landing)
  $('#help').hidden=true
  $('#kodi').setAttribute('aria-expanded','false')
  if(landing)home()
  const data=await snapshot(isAdmin?'state?session_only=true':'state')
  if(current!==epoch)return
  if(!isAdmin&&S!==data){
    done=new Set(data.solved)
    names=new Map(data.cats.map(c=>[c.id,c.name]))
  }
  S=data
  const user=S.user
  $('#auth-slot').innerHTML=user?`<b>${esc(user.username)}</b><button class="btn btn-sm" id="logout">خروج</button>`:isAdmin?'':'<a class="btn btn-primary" href="#/login">ورود / ثبت‌نام</a>'
  if(user)$('#logout').onclick=guard(async()=>{await api('logout',{});location.replace(isAdmin?'/admin':'/');if(!isAdmin&&!location.hash)navigate()})
  if(isAdmin){
    document.body.classList.add('management')
    $('.brand').href='/'
    if(!user?.admin)return login()
    const {panel}=await import('./admin.js')
    if(current===epoch)await panel(name,()=>current===epoch)
    return
  }
  if(landing)return
  if(name==='path'){
    const c=S.cats.find(c=>c.id===id)
    c?page(esc(c.name),cards(S.items.filter(q=>q.category===id))):page('مسیر یادگیری',chapters())
  }else if(name==='dashboard')user&&!user.admin?dashboard():login()
  else if(name==='problems')bank()
  else if(name==='about')page('درباره ما','<div class="box">کُدینو برای تمرین تفکر الگوریتمی ساخته شده است. با فلوچارت مسیر تصمیم‌ها را ببینید و با C++ راه‌حل خود را پیاده کنید.</div>')
  else if(['login','register'].includes(name))login(name==='register',id)
  else home()
}
$('#mobile-toggle').onclick=e=>e.currentTarget.setAttribute('aria-expanded',$('#main-nav').classList.toggle('open'))
const root=document.documentElement
try{root.dataset.theme=localStorage.codino_theme||'light'}catch{}
$('#theme-toggle').onclick=()=>{root.dataset.theme=root.dataset.theme==='light'?'dark':'light';try{localStorage.codino_theme=root.dataset.theme}catch{}}
$('#kodi').onclick=()=>{
  const help=$('#help')
  help.hidden=!help.hidden
  $('#kodi').setAttribute('aria-expanded',!help.hidden)
  help.textContent=location.hash.includes('dashboard')?'درصد هر فصل از تمرین‌های منتشرشده محاسبه می‌شود. پیشنهادها با حل‌های شما تغییر می‌کنند.':'من کودی‌ام. از مسیر یادگیری یک تمرین انتخاب کن. ورودی نمونه را امتحان کن، برای فلوچارت از بلوک‌ها و برای بقیهٔ تمرین‌ها از ویرایشگر C++ استفاده کن.'
}
function navigate(){
  const current=++epoch
  window.scrollTo({top:0,left:0,behavior:'instant'})
  view.setAttribute('aria-busy','true')
  const timer=setTimeout(()=>{
    if(current===epoch)document.body.classList.add('route-wait')
  },130)
  route(current).then(()=>{
    if(current!==epoch||matchMedia('(prefers-reduced-motion: reduce)').matches)return
    view.firstElementChild?.animate?.([{opacity:.82,transform:'translateY(3px)'},{opacity:1,transform:'none'}],{duration:145,easing:'ease-out'})
  }).catch(err=>{
    if(current!==epoch)return
    if(isAdmin||!view.firstElementChild){
      view.innerHTML='<div class="shell area"><button class="btn" id="retry">تلاش دوباره</button></div>'
      $('#retry').onclick=navigate
    }
    notice(err.message)
  }).finally(()=>{
    clearTimeout(timer)
    if(current===epoch){
      document.body.classList.remove('route-wait')
      view.removeAttribute('aria-busy')
    }
  })
}
window.addEventListener('hashchange',navigate)
window.addEventListener('pageshow',e=>{if(e.persisted){invalidate();navigate()}})
window.addEventListener('pagehide',()=>{invalidate();epoch++})
document.addEventListener('visibilitychange',()=>{if(document.hidden)invalidate()})
navigate()
