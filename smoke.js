/* 動作確認: node smoke.js  (Playwright が必要。ローカルサーバーを自動で起動します) */
const http=require('http'),fs=require('fs'),path=require('path');
const {chromium}=require('playwright');
const root=__dirname;
const types={'.html':'text/html','.js':'text/javascript','.css':'text/css','.png':'image/png','.webmanifest':'application/manifest+json'};
const srv=http.createServer((q,r)=>{let f=path.join(root,q.url.split('?')[0]);if(f.endsWith('/'))f+='index.html';fs.readFile(f,(e,d)=>{if(e){r.writeHead(404);r.end();return}r.writeHead(200,{'content-type':types[path.extname(f)]||'application/octet-stream'});r.end(d)})});
const ok=(c,m)=>{console.log((c?'OK  ':'NG  ')+m);if(!c)process.exitCode=1};
(async()=>{await new Promise(r=>srv.listen(0,r));const url='http://localhost:'+srv.address().port+'/';
const b=await chromium.launch();const ctx=await b.newContext({viewport:{width:390,height:844}});const p=await ctx.newPage();
const errs=[];p.on('pageerror',e=>errs.push(e.message));
await p.goto(url);await p.waitForSelector('[data-a=list]');
ok(true,'起動');
await p.click('[data-a=list]');
ok(await p.locator('button[data-a=solve]').count()>=6,'サンプル問題が6問ある');
// 仕訳を解く
await p.click('button[data-a=solve]:has-text("I-1")');
const accs=await p.$$('[data-a=acc]');await accs[0].click();await p.click('[data-a=accp][data-j="仕入"]');
await p.click('[data-a=calc]');for(const k of ['4','5','0','0','0','0'])await p.click('[data-a=ck2][data-j="'+k+'"]');await p.click('[data-a=ck2][data-j=ok]');
const a2=await p.$$('[data-a=acc]');await a2[1].click();await p.click('[data-a=accp][data-j="買掛金"]');
const cs=await p.$$('[data-a=calc]');await cs[1].click();for(const k of ['4','5','0','0','0','0'])await p.click('[data-a=ck2][data-j="'+k+'"]');await p.click('[data-a=ck2][data-j=ok]');
await p.click('[data-a=chk]');
ok((await p.innerText('.hd2')).includes('結果')&&(await p.innerText('#pb')).includes('正解'),'仕訳の答え合わせが正解になる');
await p.click('[data-a=back]');
// 保存の確認(リロード後も残る)
await p.waitForTimeout(600);await p.reload();await p.waitForSelector('[data-a=list]');
await p.click('[data-a=list]');
ok((await p.innerText('main')).includes('正解'),'リロード後も解答履歴が残る(IndexedDB)');
const sw=await p.evaluate(async()=>{const r=await navigator.serviceWorker.getRegistration();return !!r});
ok(sw,'Service Worker が登録される');
ok(errs.length==0,'JSエラーなし '+errs.join(' / '));
await b.close();srv.close()})();
