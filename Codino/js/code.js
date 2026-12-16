import {api,$,esc} from './common.js'
const initial=`#include <iostream>
using namespace std;

int main() {
    // Read input with cin, write output with cout.

    return 0;
}`
export function workshop(id,q){
  const key='codino:cpp:'+q.owner+':'+id+':'+q.revision
  const sample=q.sample.inputs.join(' '), expected=q.sample.outputs.join('\n')
  const main=$('.studio-shell')
  document.title=q.title+' | Codino'
  $('.brand-text small').textContent='کارگاه کدنویسی'
  main.className='cpp-layout'
  main.innerHTML=`<article class="card brief">
      <span class="topic">${esc(q.category)}</span>
      <h1>${esc(q.title)}</h1><p class="statement">${esc(q.body)}</p>
      <h3>ورودی نمونه</h3><pre dir="ltr">${esc(sample)}</pre>
      <h3>خروجی مورد انتظار</h3><pre dir="ltr">${esc(expected)}</pre>
      <details><summary>راهنمای اجرا</summary><p>در ورودی، داده‌ها را به ترتیب بنویس. برای خواندن از cin و چاپ از cout استفاده کن. با Ctrl + Enter هم می‌توانی برنامه را اجرا کنی.</p>
      <p>اجرای مرورگر با JSCPP برای مبانی، آرایه‌های ساده و تابع‌هاست. پشتیبانی از استاندارد جدید و STL کامل نیست.</p></details>
      <a href="/#/problems">بازگشت به بانک تمرین‌ها ←</a>
    </article>
    <section class="cpp-pane">
      <div class="editor">
        <div class="bar"><strong dir="ltr">main.cpp</strong><span id="saveState"></span><button id="resetCode">بازنشانی</button></div>
        <div class="source" dir="ltr"><pre id="numbers" aria-hidden="true"></pre>
        <textarea aria-label="کد C++" dir="ltr" spellcheck="false" autocapitalize="off" autocomplete="off" wrap="off" id="source" maxlength="24000"></textarea></div>
      </div>
      <div class="card actions">
        <button id="runCpp" class="primary">▶ اجرای مرورگری</button><button id="stopCpp" hidden>توقف</button>
        ${q.remote?'<button id="online">اجرای آنلاین</button><button id="grade">ارسال و ثبت حل</button>':''}
        <small>${q.remote?'در اجرای آنلاین و ثبت حل، کد به سرویس کامپایل مدیر ارسال می‌شود.':'اجرای آزمایشی در مرورگر فعال است. برای ثبت حل، مدیر باید کامپایلر آنلاین را تنظیم کند.'}</small>
      </div>
      <div class="io">
        <div class="card"><div class="bar"><label for="inputCpp">ورودی دلخواه</label><button id="useExample">درج نمونه</button></div><textarea dir="ltr" id="inputCpp" placeholder="stdin" maxlength="8000" spellcheck="false"></textarea></div>
        <div class="card"><div class="bar"><b>خروجی</b><span id="verdict" role="status"></span></div><pre id="outputCpp" dir="auto"></pre></div>
      </div>
    </section>`
  main.hidden=false
  const source=$('#source'),input=$('#inputCpp'),out=$('#outputCpp'),verdict=$('#verdict'),numbers=$('#numbers')
  let busy=false,worker,cancel,serial=0,timer
  try{document.documentElement.dataset.theme=localStorage.codino_theme||'light'}catch{}
  $('#themeToggle').onclick=()=>{
    const root=document.documentElement
    root.dataset.theme=root.dataset.theme==='light'?'dark':'light'
    try{localStorage.codino_theme=root.dataset.theme}catch{}
  }
  input.value=sample
  source.value=initial
  try{
    const saved=JSON.parse(localStorage.getItem(key))
    if(typeof saved?.code==='string'){source.value=saved.code;input.value=saved.stdin??sample}
  }catch{}
  function persist(){
    clearTimeout(timer)
    try{
      localStorage.setItem(key,JSON.stringify({code:source.value,stdin:input.value}))
      $('#saveState').textContent='ذخیره در مرورگر'
    }catch{$('#saveState').textContent='ذخیره انجام نشد'}
  }
  function lines(){
    numbers.textContent=source.value.split('\n').map((_,i)=>i+1).join('\n')
    numbers.scrollTop=source.scrollTop
  }
  function edited(){
    serial++
    lines()
    clearTimeout(timer)
    timer=setTimeout(persist,350)
    if(!busy){out.textContent='';verdict.textContent=''}
  }
  lines()
  source.oninput=input.oninput=edited
  source.onscroll=()=>numbers.scrollTop=source.scrollTop
  source.onkeydown=e=>{
    if(e.key==='Tab'&&!e.shiftKey&&source.value.length<=23996){
      e.preventDefault()
      source.setRangeText('    ',source.selectionStart,source.selectionEnd,'end')
      edited()
    }
    if(e.key==='Enter'&&(e.ctrlKey||e.metaKey)){e.preventDefault();run('local')}
  }
  $('#useExample').onclick=()=>{input.value=sample;edited()}
  $('#resetCode').onclick=()=>{
    if(confirm('کد فعلی با قالب اولیه جایگزین شود؟')){source.value=initial;edited();persist()}
  }
  function local(code,stdin){
    return new Promise((resolve,reject)=>{
      worker=new Worker('/js/cpp-worker.js')
      const timeout=setTimeout(()=>cancel('اجرا بیش از حد طول کشید. حلقه‌ها را بررسی کنید.'),5500)
      cancel=message=>{clearTimeout(timeout);reject(Error(message))}
      worker.onmessage=e=>{clearTimeout(timeout);resolve(e.data)}
      worker.onerror=()=>cancel('اجراکنندهٔ مرورگر بارگذاری نشد یا حافظه کافی نبود.')
    }).finally(()=>{worker?.terminate();worker=null;cancel=null})
  }
  async function remote(mode,code,stdin){
    const {job}=await api('cpp/'+id+'/'+mode,{code,stdin:mode==='run'?stdin:'',revision:q.revision})
    for(let n=0;n<160;n++){
      await new Promise(r=>setTimeout(r,1000))
      const data=await api('cpp-result/'+job)
      if(!data.pending)return data
    }
    throw Error('مهلت دریافت نتیجه تمام شد. وضعیت را در داشبورد بررسی کن.')
  }
  async function run(mode){
    if(busy)return
    const code=source.value,stdin=input.value,version=serial
    if(!code.trim()){verdict.textContent='ابتدا کد بنویس.';return}
    busy=true
    persist()
    const buttons=main.querySelectorAll('.actions button:not(#stopCpp)')
    buttons.forEach(b=>b.disabled=true)
    $('#stopCpp').hidden=mode!=='local'
    verdict.textContent=mode==='submit'?'بررسی آزمون‌ها…':'در حال اجرا…'
    out.textContent=''
    try{
      const result=await (mode==='local'?local(code,stdin):remote(mode,code,stdin))
      if(version!==serial){verdict.textContent=result.passed?'نسخهٔ ارسالی پذیرفته شد.':'کد یا ورودی تغییر کرد. دوباره اجرا کن.';return}
      if(!result.ok){
        verdict.textContent='ناموفق'
        out.textContent=[result.error,result.diagnostic].filter(Boolean).join('\n')
      }else if(result.passed){
        verdict.textContent='✓ پذیرفته شد'
        out.textContent='همهٔ آزمون‌ها درست بود. حل در داشبورد ثبت شد.'
      }else{
        const trim=x=>x.trim().replace(/\s+/g,' ')
        verdict.textContent=trim(stdin)===trim(sample)&&trim(result.stdout)===trim(expected)?'✓ مطابق نمونه':'اجرا شد'
        out.textContent=result.stdout||'برنامه چیزی چاپ نکرد.'
        if(result.diagnostic)out.textContent+='\n'+result.diagnostic
      }
    }catch(err){verdict.textContent='اجرا متوقف شد';out.textContent=err.message}
    finally{busy=false;$('#stopCpp').hidden=true;buttons.forEach(b=>b.disabled=false)}
  }
  $('#runCpp').onclick=()=>run('local')
  $('#stopCpp').onclick=()=>cancel?.('اجرا توسط شما متوقف شد.')
  if(q.remote){
    $('#online').onclick=()=>run('run')
    $('#grade').onclick=()=>run('submit')
  }
  window.addEventListener('pagehide',()=>{persist();cancel?.('توقف اجرا')})
}
