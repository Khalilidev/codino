// Real JS API client and store. The isolated TestClient answers over stdio.
const fs=require("fs"),vm=require("vm"),assert=require("node:assert/strict");
const readline=require("node:readline").createInterface({input:process.stdin});
const base=__dirname+"/../../Codino/";
global.window=global;global.self=global;
global.localStorage={getItem(){return null},setItem(){}};
global.fetch=(url,opts)=>new Promise(resolve=>{
  readline.once("line",line=>{const r=JSON.parse(line);resolve({ok:r.status===200,status:r.status,text:async()=>r.text})});
  console.log(JSON.stringify([url,opts]));
});
require(base+"js/common.js");require(base+"js/data.js");
const {api,store}=CodinoCommon;
(async()=>{
 const r=await api("/api/state");
 assert.equal(r.catalog.problems.length,94);assert.equal(r.catalog.flows.length,6);
 assert(!r.catalog.judgeTests);
 const id=r.catalog.problems[0].id;
 store.connect(r.user,r.progress);
 store.setLastPosition(id,"data-types","test");
 store.toggleBookmark(id,"test");
 await store.pending;
 const data=await api("/api/state");assert(data.progress.bookmarks.includes(id));
 assert.equal(data.progress.lastPosition.problem_id,id);
 assert.equal(data.progress.version,2);
 global.importScripts=(...paths)=>paths.forEach(p=>vm.runInThisContext(fs.readFileSync(base+p,"utf8")));
 require(base+"js/code.js");require(base+"js/flow-canvas.js");
 global.document={querySelector(){return null},querySelectorAll(){return []}};
 const js=fs.readFileSync(base+"js/app.js","utf8");
 // Expose closure helpers for this headless test only, without mounting an HTML page.
 vm.runInThisContext(js.replace("  boot();","  globalThis.testBridge={refreshState,getChapterExercises,getAllAdminManagedQuestions};"));
 await testBridge.refreshState();
 assert.equal(testBridge.getChapterExercises("flowchart").length,6);
 assert.equal(testBridge.getAllAdminManagedQuestions().length,100);
 assert(testBridge.getChapterExercises("data-types").some(p=>p.id===id));
 let value;global.postMessage=x=>value=x;
 require(base+"js/python-worker.js");
 await self.onmessage({data:{code:"print(int(input())+1)",stdin:"4"}});
 assert.equal(value.stdout.trim(),"5");
 readline.close();
})().catch(e=>{console.error(e);process.exit(1)});
