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

// --- GitHubバックアップ(GitHubはモックに差し替え) ---
const gh={file:null,sha:0,priv:true,puts:0};
await ctx.route('https://api.github.com/**',r=>{const q=r.request(),u=new URL(q.url()),pth=u.pathname,J=(o,st=200)=>r.fulfill({status:st,contentType:'application/json',body:JSON.stringify(o)});
if(pth==='/repos/me/backup')return J({private:gh.priv,permissions:{push:true}});
if(pth==='/repos/me/backup/commits')return gh.file?J([{commit:{committer:{date:'2026-12-13T04:05:00Z'}}}]):J([]);
if(pth==='/repos/me/backup/contents/backup.json'){
 if(q.method()==='PUT'){const b=JSON.parse(q.postData());if(gh.file&&b.sha!==String(gh.sha))return J({},422);gh.file=Buffer.from(b.content,'base64').toString('utf8');gh.sha++;gh.puts++;return J({content:{sha:String(gh.sha)}},201)}
 if(!gh.file)return J({},404);
 if((q.headers()['accept']||'').includes('raw'))return r.fulfill({status:200,contentType:'text/plain',body:gh.file});
 return J({sha:String(gh.sha)})}
return J({},404)});
await p.click('[data-a=home]');await p.click('[data-a=set]');await p.click('[data-a=bk]');
ok((await p.innerText('main')).includes('まだありません'),'バックアップ画面(前回: まだありません)');
await p.click('[data-a=ghs]');await p.fill('[data-p="D.gh.repo"]','me/backup');await p.fill('[data-p="D.gh.tok"]','github_pat_TEST');
gh.priv=false;await p.click('[data-a=gsave]');await p.waitForTimeout(300);
ok((await p.innerText('main')).includes('公開リポジトリには保存できません'),'公開リポジトリは拒否される');
gh.priv=true;await p.click('[data-a=gsave]');await p.waitForTimeout(300);
ok((await p.innerText('main')).includes('接続できました'),'接続の確認に成功');
await p.click('[data-a=back]');await p.click('[data-a=gnow]');await p.waitForTimeout(400);
let bj=gh.file&&JSON.parse(gh.file);
ok(bj&&bj.app==='bookkeeping'&&Array.isArray(bj.data.tree),'GitHubに backup.json が保存される');
ok(JSON.parse(gh.file).rev===1,'1回目のバックアップは番号 _1');
ok(!gh.file.includes('github_pat_TEST')&&!gh.file.includes('"gh"'),'トークンはバックアップに含まれない');
ok(!(await p.innerText('main')).includes('まだありません'),'前回のバックアップ日時が表示される');
await p.click('[data-a=gnow]');await p.waitForTimeout(400);ok(gh.puts===2,'2回目の保存(sha付きの上書き)が成功');
ok(JSON.parse(gh.file).rev===2,'2回目は番号 _2');
await p.evaluate(()=>{D.exam.n='変更後'});
await p.click('[data-a=grest]');await p.waitForTimeout(400);
ok((await p.innerText('body')).includes('現在のデータは上書きされます'),'復元の確認ダイアログが出る');
await p.click('[data-a=rest2]');await p.waitForTimeout(200);
ok(await p.evaluate(()=>D.exam.n!=='変更後'),'GitHubから復元できる');
const [dl]=await Promise.all([p.waitForEvent('download'),p.click('[data-a=fex]')]);
const fp=await dl.path();ok(JSON.parse(fs.readFileSync(fp,'utf8')).data.tree.length>0,'ファイルに書き出せる');
await p.evaluate(()=>{D.exam.n='別の値'});
const [fc]=await Promise.all([p.waitForEvent('filechooser'),p.click('[data-a=fim]')]);await fc.setFiles(fp);await p.waitForTimeout(300);
ok((await p.innerText('body')).includes('現在のデータは上書きされます'),'ファイル読み込みの確認ダイアログが出る');
await p.click('[data-a=rest2]');await p.waitForTimeout(200);ok(await p.evaluate(()=>D.exam.n!=='別の値'),'ファイルから読み込める');
// 他の端末が先にバックアップした場合
const other=()=>{const x=JSON.parse(gh.file);x.rev=50;x.at='2026-12-13T05:50:00Z';gh.file=JSON.stringify(x);gh.sha++};
other();const before=gh.puts;
await p.click('[data-a=gnow]');await p.waitForTimeout(500);
ok((await p.innerText('body')).includes('別の端末のバックアップが新しくなっています')&&gh.puts===before,'他の端末が新しいと確認が出て、上書きしない');
await p.click('button[data-a=shx]');ok(gh.puts===before,'キャンセルすると何も変わらない');
await p.evaluate(()=>{D.gh.last=Date.now()-3*864e5;D.exam.n='自動2';ghAuto()});await p.waitForTimeout(500);
ok(gh.puts===before&&(await p.innerText('main')).includes('別の端末のバックアップが新しくなっています'),'自動バックアップは止まり、赤字で知らせる');
await p.click('[data-a=gnow]');await p.waitForTimeout(400);await p.click('[data-a=cfo]');await p.waitForTimeout(500);
ok(gh.puts===before+1&&JSON.parse(gh.file).rev===51,'「上書きして保存」で番号が引き継がれて _51 になる');
other();await p.click('[data-a=gnow]');await p.waitForTimeout(400);await p.click('[data-a=cfr]');await p.waitForTimeout(500);
ok((await p.innerText('body')).includes('現在のデータは上書きされます'),'「GitHubから復元」で復元の確認に進む');
await p.click('[data-a=rest2]');await p.waitForTimeout(200);
ok(await p.evaluate(()=>D.gh.rev)===50,'復元すると番号を引き継ぐ(_50)');
await p.evaluate(()=>{V='set';render()});ok((await p.innerText('main')).includes('v0.2.1_50'),'設定画面に「v0.2.1_50」と表示される');
await p.evaluate(()=>{D.gh.last=Date.now()-3*864e5;D.exam.n='自動テスト';ghAuto()});await p.waitForTimeout(500);
ok(gh.puts===before+2&&JSON.parse(gh.file).data.exam.n==='自動テスト','自動バックアップ(日付が変わり、変更があれば実行)');
await p.evaluate(()=>{D.gh.last=Date.now()-3*864e5;ghAuto()});await p.waitForTimeout(300);ok(gh.puts===before+2,'変更がなければ自動バックアップしない');
ok(errs.length==0,'JSエラーなし '+errs.join(' / '));
await b.close();srv.close()})();
