// Use the bundled JSCPP interpreter only in a disposable classic worker.
importScripts('/js/jscpp.js')
self.onmessage=({data:{code,stdin}})=>{
  let stdout=''
  try{
    if(code.length>24000||stdin.length>8000)throw Error('متن برنامه یا ورودی بیش از حد طولانی است.')
    if(/#\s*include\s*[<"](bits\/|vector|map|set|unordered_|algorithm|queue|stack)/.test(code))
      throw Error('این کتابخانه در اجرای مرورگری پشتیبانی نمی‌شود. از اجرای آنلاین استفاده کنید.')
    const exit=JSCPP.run(code,stdin.endsWith('\n')?stdin:stdin+'\n',{
      stdio:{write(chunk){
        stdout+=chunk
        if(stdout.length>16000)throw Error('حجم خروجی زیاد شد. حلقه‌ها را بررسی کنید.')
      }},maxTimeout:3000
    })
    if(exit)throw Error('Exit code: '+exit)
    self.postMessage({ok:true,stdout})
  }catch(err){
    self.postMessage({ok:false,error:'اجرای مرورگری ناموفق بود. کد، ورودی و امکانات پشتیبانی‌شده را بررسی کنید.',diagnostic:String(err.message||err).slice(0,1800)})
  }
}
