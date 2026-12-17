import {$,esc,fa,levels,options,api,notice,guard,snapshot,invalidate} from './common.js'
const tabs={questions:'مدیریت سؤال‌ها',generated:'تولید و آرشیو',categories:'دسته‌ها',users:'کاربران',settings:'اتصال هوش مصنوعی',compiler:'کامپایلر C++',team:'مدیران و رمز عبور'}
const call=(p,data,method)=>api('admin'+p,data,method)
const btn=(id,text,primary=false)=>`<button type="button" id="${id}" class="btn ${primary?'btn-primary':''}">${text}</button>`
const bind=(id,fn)=>$('#'+id).onclick=guard(fn)
const input=(name,label,value='',attrs='required')=>`<label>${label}<input name="${name}" value="${esc(value)}" ${attrs}></label>`
const clock=new Intl.DateTimeFormat('fa-IR',{dateStyle:'medium',timeStyle:'short',timeZone:'Asia/Tehran'})
const when=stamp=>clock.format(stamp*1000)
let S,tab,cat,content,renderId=0,editId=0
export async function panel(name,active=()=>true){
  const token=++renderId
  const target=Object.hasOwn(tabs,name)?name:'questions'
  const response=await snapshot('admin?compact=true')
  if(!active()||token!==renderId)return
  tab=target
  S=response
  cat=Object.fromEntries(S.cats.map(c=>[c.id,c.name+' · '+(c.mode==='cpp'?'C++':'فلوچارت')]))
  $('#view').innerHTML=`<section class="shell area"><h1>مدیریت کُدینو</h1><nav class="line tabs">${Object.entries(tabs).filter(([k])=>S.owner||!['compiler','settings'].includes(k)).map(([k,v])=>`<a class="btn ${tab===k?'btn-primary':''}" href="#/${k}">${v}</a>`).join('')}</nav><div id="content"></div></section>`
  content=$('#content')
  if(tab==='team'||(['settings','compiler'].includes(tab)&&!S.owner))team()
  else if(tab==='users')users()
  else if(tab==='categories')categories()
  else if(tab==='settings')await settings()
  else if(tab==='compiler')await compiler()
  else await questions()
}
async function refresh(message){
  invalidate()
  await panel(location.hash.slice(2).split('/')[0])
  notice(message)
}
function categories(){
  content.innerHTML=`<p>دسته‌ای که نامش شامل «فلوچارت» یا Flowchart باشد بوم طراحی را باز می‌کند. برای دسته‌های دیگر ویرایشگر C++ فعال است. تغییر نام یا انتقال، محیط سؤال را هم تغییر می‌دهد.</p><form id="create" class="line">${input('name','نام دسته')}<button class="btn btn-primary">افزودن</button></form>`+S.cats.map(c=>`<div class="box row"><b>${esc(cat[c.id])}</b><div class="line">${btn('e'+c.id,'تغییر نام')}${btn('d'+c.id,'حذف')}</div></div>`).join('')
  $('#create').onsubmit=guard(async e=>{await call('/category/new',{name:e.target.elements.name.value});await refresh('دسته ثبت شد.')})
  S.cats.forEach(c=>{
    bind('e'+c.id,async()=>{const name=prompt('نام دسته',c.name);if(name){await call('/category/'+c.id,{name});await refresh('ویرایش شد.')}})
    bind('d'+c.id,async()=>{if(confirm('دسته حذف شود؟')){await call('/category/'+c.id,null,'DELETE');await refresh('حذف شد.')}})
  })
}
function users(){
  content.innerHTML=S.users.map(u=>`<div class="box row"><div><b>${esc(u.username)}</b> · ${u.active?'فعال':'مسدود'}<p dir="ltr">${esc(u.email)}</p>حل‌شده ${fa(u.done)} از ${fa(S.items.filter(q=>q.live).length)}</div><div class="line">${btn('toggle'+u.id,u.active?'مسدودسازی':'فعال‌سازی')}${btn('reset'+u.id,'پاک کردن پیشرفت')}${btn('delete'+u.id,'حذف حساب')}</div></div>`).join('')||'هنوز کاربری ثبت‌نام نکرده است.'
  S.users.forEach(u=>['toggle','reset','delete'].forEach(action=>bind(action+u.id,async()=>{
    if(confirm($('#'+action+u.id).textContent+' برای '+u.username+' انجام شود؟')){
      await call('/user/'+u.id+'/'+action,{})
      await refresh('تغییر انجام شد.')
    }
  })))
}
async function questions(){
  const ai=tab==='generated'
  content.innerHTML=`<div id="generator"></div><div class="line">${btn('new','+ سؤال دستی',true)}
    <input id="find" placeholder="جست‌وجو در عنوان"><select id="status"><option value="">همهٔ وضعیت‌ها</option><option value="0">پیش‌نویس</option><option value="1">منتشرشده</option></select></div>
    <div class="line bulk"><label><input type="checkbox" id="all"> انتخاب فهرست</label>
    <label>دستهٔ مقصد <select id="destination">${options(cat)}</select></label>
    ${btn('publish','افزودن به مسیر یادگیری',true)}${btn('move','انتقال')}${btn('hide','لغو انتشار')}${btn('delete','حذف')}</div><div id="groups"></div>`
  bind('new',()=>editor())
  function list(){
    $('#all').checked=false
    const rows=S.items.filter(q=>(!ai||q.origin==='ai')&&q.title.includes($('#find').value)&&(!$('#status').value||String(q.live)===$('#status').value))
    const buckets=new Map(S.cats.map(c=>[c.id,[]]))
    for(const row of rows)buckets.get(row.category)?.push(row)
    $('#groups').innerHTML=S.cats.map(c=>{
      const group=buckets.get(c.id)
      return group.length?`<h2>${esc(c.name)}</h2>`+group.map(q=>`<div class="box row"><label><input type="checkbox" name="pick" value="${q.id}"> ${esc(q.title)}</label><small>${when(q.created)}</small><span class="chip">${q.live?'منتشرشده':'پیش‌نویس'}</span>${btn('edit'+q.id,'بررسی و ویرایش')}</div>`).join(''):''
    }).join('')||'<p>سؤالی در این فهرست نیست.</p>'
    rows.forEach(q=>bind('edit'+q.id,async e=>{
      const target=e.currentTarget,token=++editId
      const detail=await call('/question/'+q.id)
      if(target.isConnected&&token===editId)editor(detail)
    }))
  }
  $('#find').oninput=$('#status').onchange=list
  list()
  $('#all').onchange=e=>document.querySelectorAll('[name=pick]').forEach(x=>x.checked=e.target.checked)
  for(const action of ['publish','move','hide','delete'])bind(action,async()=>{
    const ids=Array.from(document.querySelectorAll('[name=pick]:checked'),x=>x.value)
    if(!ids.length)throw Error('حداقل یک سؤال انتخاب کنید.')
    if(confirm($('#'+action).textContent+' برای '+fa(ids.length)+' سؤال؟'+(action==='publish'?' پاسخ‌های آزمون را بررسی کرده‌اید؟':''))){
      await call('/bulk',{ids,action,category:$('#destination').value})
      await refresh('فهرست به‌روز شد.')
    }
  })
  if(ai){
    const element=$('#generator')
    const profiles=(await snapshot('admin/settings')).profiles
    if(!element.isConnected)return
    $('#generator').innerHTML=profiles.length?`<form id="generate" class="box stack"><h2>تولید تمرین بر اساس دسته</h2>
      <textarea required minlength="3" maxlength="1600" name="query" placeholder="موضوع، سطح و محدودیت‌های سؤال"></textarea>
      <label class="scenario-toggle">
        <input type="checkbox" name="scenario" value="true">
        <span><strong>تولید سؤال سناریودار</strong><small>برای هر سؤال یک موقعیت واقعی، یک هدف و یک مسئلهٔ متناسب با دسته بساز.</small></span>
      </label>
      <div class="line"><label>سرویس <select name="profile">${options(Object.fromEntries(profiles.map(p=>[p.id,p.name])))}</select></label>
      <label>دسته <select name="category" required>${options(cat)}</select></label>
      ${input('count','تعداد',1,'type="number" min="1" max="8" required')}<button class="btn btn-primary">تولید</button></div><p id="pending"></p></form>`:'<a href="#/settings">تنظیمات سرویس هوش مصنوعی ←</a>'
    if($('#generate'))$('#generate').onsubmit=guard(async e=>{
      const pending=$('#pending')
      pending.textContent='در انتظار پاسخ مدل…'
      try{
        const payload=Object.fromEntries(new FormData(e.target))
        payload.scenario=e.target.elements.scenario.checked
        const res=await call('/ai/generate',payload)
        for(let n=0;n<120;n++){
          await new Promise(done=>setTimeout(done,1500))
          const job=await call('/jobs/'+res.job)
          if(job.status==='failed')throw Error(job.detail)
          if(job.status==='ready'){
            invalidate()
            const msg=fa(Number(job.detail))+' پیش‌نویس ذخیره شد. پاسخ‌ها را قبل از انتشار بررسی کنید.'
            if(pending.isConnected)await refresh(msg)
            else notice(msg)
            return
          }
        }
        throw Error('دریافت نتیجه طولانی شد. قبل از تولید مجدد آرشیو را بررسی کنید.')
      }finally{pending.textContent=''}
    })
  }
}
function editor(q={}){
  const cases=q.cases||[1,2,3].map(()=>({inputs:[],outputs:[]}))
  content.innerHTML=`<form class="box stack" id="editor">${input('title','عنوان',q.title)}
    <div class="line"><label>دسته <select name="category" required>${options(cat,q.category)}</select></label><label>سطح <select name="level">${options(levels,q.level)}</select></label></div>
    <label>صورت سؤال<textarea required rows="5" name="body">${esc(q.body)}</textarea></label>
    <p>حداقل سه آزمون با ورودی متفاوت بنویسید. ردیف اول نمونهٔ عمومی است. هر خانه آرایهٔ JSON است. برای مثال ورودی <bdi>[2,3]</bdi> و پاسخ <bdi>[5]</bdi> یا <bdi>["زوج"]</bdi>. برای فلوچارت فقط عدد وارد کنید. در C++ عدد و متن کوتاه مجازند. ورودی‌های آرایه در یک ردیف با فاصله ارسال می‌شوند. طول آرایه را در صورت نیاز ابتدا وارد کنید.</p>
    <div id="cases"></div><div class="line">${btn('plus','+ آزمون')}<button class="btn btn-primary">ذخیره</button>${btn('cancel','بازگشت')}</div></form>`
  function append(c){
    const row=document.createElement('div')
    row.className='line'
    row.innerHTML=input('inputs','ورودی',JSON.stringify(c.inputs),'dir="ltr" required')+input('outputs','پاسخ',JSON.stringify(c.outputs),'dir="ltr" required')+'<button type="button" class="btn">حذف ردیف</button>'
    row.querySelector('button').onclick=()=>row.remove()
    $('#cases').append(row)
  }
  cases.forEach(append)
  bind('plus',()=>append({inputs:[],outputs:[]}))
  bind('cancel',()=>panel(tab))
  $('#editor').onsubmit=guard(async e=>{
    const {title,category,level,body}=Object.fromEntries(new FormData(e.target))
    let tests
    try{tests=Array.from($('#cases').children,row=>Object.fromEntries(Array.from(row.querySelectorAll('input'),x=>[x.name,JSON.parse(x.value)])))}
    catch{throw Error('آرایه‌های ورودی و پاسخ را بررسی کنید.')}
    if(q.id&&(body!==q.body||JSON.stringify(tests)!==JSON.stringify(q.cases))&&!confirm('با تغییر متن یا آزمون، حل‌های قبلی حذف و سؤال پیش‌نویس می‌شود. ادامه می‌دهید؟'))return
    await call('/question/'+(q.id||'new'),{title,category,level,body,cases:tests})
    await refresh('سؤال ذخیره شد.')
  })
  scrollTo(0,0)
}
async function settings(){
  const token=renderId
  const data=await snapshot('admin/settings')
  if(tab!=='settings'||token!==renderId)return
  content.innerHTML=`<form class="stack" id="config"><p>برای هر ترکیب کلید، مدل و نشانی یک سرویس بسازید. اولین سرویس پیش‌فرض است. کلید خالی، مقدار قبلی را نگه می‌دارد. برای تغییر نشانی، کلید را دوباره وارد کنید.</p>
    <div id="profiles"></div>${btn('add','+ سرویس جدید')}
    <div class="box stack"><h3>PROXY_URL · ${data.has_proxy?'تنظیم شده':'خالی'}</h3><p>اگر سرور به سرویس دسترسی مستقیم ندارد، نشانی پراکسی مورد اعتماد سرور را وارد کنید. برای نمونه <bdi>http://127.0.0.1:8080</bdi> فقط زمانی درست است که پراکسی روی همان سرور و پورت فعال باشد.</p>
    ${input('proxy','پراکسی جدید','','dir="ltr" type="password" autocomplete="new-password"')}<label><input type="checkbox" name="clear"> حذف پراکسی فعلی</label></div>
    <button class="btn btn-primary">ذخیره در .env</button></form>`
  function append(p){
    const block=document.createElement('div')
    block.className='box stack'
    block.dataset.id=p.id||''
    block.innerHTML=input('name','نام سرویس',p.name)+input('base','Base URL',p.base||'https://api.openai.com/v1','required dir="ltr" type="url"')+
      input('model','Model',p.model,'required dir="ltr"')+input('key','API key','','dir="ltr" autocomplete="new-password" type="password"')+
      '<div class="line"><button type="button" class="btn">حذف سرویس</button>'+(p.id?'<button type="button" class="btn">آزمون تنظیمات ذخیره‌شده</button>':'')+'</div>'
    block.querySelector('button').onclick=()=>block.remove()
    if(p.id)block.querySelectorAll('button')[1].onclick=guard(async()=>{
      notice('در حال بررسی ارتباط…')
      await call('/ai/test',{profile:p.id,count:1,category:'',query:'test'})
      notice('مدل پاسخ داد.')
    })
    $('#profiles').append(block)
  }
  data.profiles.forEach(append)
  bind('add',()=>append({}))
  $('#config').onsubmit=guard(async e=>{
    const profiles=Array.from($('#profiles').children,b=>({id:b.dataset.id,...Object.fromEntries(Array.from(b.querySelectorAll('input'),x=>[x.name,x.value.trim()]))}))
    if(confirm('تنظیمات سرویس‌ها روی فایل .env نوشته شود؟')){
      await call('/settings',{profiles,proxy:e.target.elements.proxy.value.trim(),clear_proxy:e.target.elements.clear.checked})
      await refresh('تنظیمات اعمال شد.')
    }
  })
}

function team(){
  content.innerHTML=`<form id="change" class="box stack narrow"><h2>تغییر رمز شخصی</h2>
    ${input('current','رمز فعلی','','type="password" required autocomplete="current-password"')}
    ${input('new','رمز جدید (۱۲ تا ۱۲۸ نویسه)','','type="password" required minlength="12" maxlength="128" autocomplete="new-password"')}
    <button class="btn btn-primary">تغییر رمز و خروج از همهٔ دستگاه‌ها</button></form>`
  if(S.owner){
    content.insertAdjacentHTML('afterbegin',`<form class="box stack" id="manager"><h2>افزودن مدیر</h2>
    <p>مدیران به سؤال‌ها، دسته‌ها، مدیریت دانشجو و تولید با سرویس‌های ذخیره‌شده دسترسی دارند. فقط مدیر اصلی می‌تواند تنظیمات اتصال و مدیران را تغییر دهد.</p>
    <div class="line">${input('login','نام کاربری','','required dir="ltr" maxlength="30" autocomplete="off"')}
    ${input('password','رمز اولیه (۱۲ تا ۱۲۸ نویسه)','','type="password" required minlength="12" maxlength="128" autocomplete="new-password"')}
    <button class="btn btn-primary">ایجاد مدیر</button></div></form>
    ${S.managers.map(m=>`<div class="box row"><strong>${esc(m.username)}</strong><span>${m.active?'فعال':'مسدود'}</span>
    <div class="line">${btn('toggle'+m.id,m.active?'مسدودسازی':'فعال‌سازی')}${btn('delete'+m.id,'حذف مدیر')}</div></div>`).join('')}`)
    $('#manager').onsubmit=guard(async e=>{
      await call('/managers',Object.fromEntries(new FormData(e.target)))
      await refresh('مدیر اضافه شد. رمز اولیه را محرمانه تحویل دهید و از مدیر بخواهید آن را عوض کند.')
    })
    S.managers.forEach(m=>['toggle','delete'].forEach(action=>bind(action+m.id,async()=>{
      if(!confirm($('#'+action+m.id).textContent+' برای '+m.username+' انجام شود؟'))return
      await call('/managers/'+m.id+'/'+action,{})
      await refresh('تغییر انجام شد.')
    })))
  }
  $('#change').onsubmit=guard(async e=>{
    await call('/password',Object.fromEntries(new FormData(e.target)))
    location.href='/admin'
  })
}

async function compiler(){
  const token=renderId
  const c=await call('/compiler')
  if(token!==renderId)return
  content.innerHTML=`<form id="compilerForm" class="box stack">
    <h2>کامپایلر آنلاین C++</h2>
    <p>اجرای پایه در مرورگر همیشه فعال است. برای کامپایل کامل و ثبت حل، سرویس مورد اعتماد و ایزولهٔ سازگار با Judge0 CE را تنظیم کنید. کد و ورودی برای آن سرویس ارسال می‌شوند. هر آزمون یک درخواست اجرا مصرف می‌کند.</p>
    ${input('base','نشانی پایهٔ HTTPS، بدون مسیر submissions',c.base,'type="url" dir="ltr" required placeholder="https://judge.example.org"')}
    <div class="line"><label>احراز هویت <select name="auth">${options({none:'بدون کلید',token:'X-Auth-Token',rapid:'RapidAPI'},c.auth)}</select></label>
      ${input('language','شناسهٔ زبان C++ در سرویس',c.language,'type="number" min="1" max="100000" required')}
    </div>
    ${input('token',c.has_token?'کلید جدید · خالی برای حفظ کلید قبلی':'کلید سرویس','','type="password" dir="ltr" autocomplete="new-password"')}
    <p>شناسه را از فهرست زبان‌های سرویس خودتان انتخاب کنید. ۵۴ فقط مقدار پیشنهادی اولیه است. پس از ذخیره، آزمون اتصال یک برنامهٔ کوتاه را اجرا می‌کند.</p>
    <div class="line"><button class="btn btn-primary">ذخیره</button>${c.base?btn('testCompiler','آزمون اتصال')+btn('clearCompiler','حذف اتصال'):''}</div>
    <small>تنظیمات در دیتابیس سرور ذخیره می‌شوند. پشتیبان دیتابیس را محرمانه نگه دارید.</small>
  </form>`
  $('#compilerForm').onsubmit=guard(async e=>{
    await call('/compiler',Object.fromEntries(new FormData(e.target)))
    await refresh('اتصال ذخیره شد. حالا آن را آزمایش کنید.')
  })
  if(c.base){
    bind('testCompiler',async()=>{notice('در حال اجرای برنامهٔ آزمایشی…');await call('/compiler/test',{});notice('کامپایل و اجرا با موفقیت انجام شد.')})
    bind('clearCompiler',async()=>{if(confirm('اتصال و کلید حذف شوند؟ اجرای مرورگری فعال می‌ماند.')){await call('/compiler',{clear:true});await refresh('اتصال حذف شد.')}})
  }
}
