/* IndexedDB への保存(キー 'D' にアプリの全データを1つのオブジェクトで保存) */
const DB=(()=>{
  const NAME='bookkeeping',STORE='kv';let dbp=null;
  const open=()=>new Promise((res,rej)=>{const r=indexedDB.open(NAME,1);r.onupgradeneeded=()=>r.result.createObjectStore(STORE);r.onsuccess=()=>res(r.result);r.onerror=()=>rej(r.error)});
  const db=()=>dbp||(dbp=open());
  const tx=async(mode,fn)=>{const d=await db();return new Promise((res,rej)=>{const t=d.transaction(STORE,mode),q=fn(t.objectStore(STORE));t.oncomplete=()=>res(q.result);t.onerror=()=>rej(t.error);t.onabort=()=>rej(t.error)})};
  return{get:k=>tx('readonly',s=>s.get(k)),put:(k,v)=>tx('readwrite',s=>s.put(v,k))};
})();

const K='bk1',VER='0.6.0',$=s=>document.querySelector(s),p=n=>String(n).padStart(2,'0');
const uid=()=>Math.random().toString(36).slice(2,9);
const blankAns=()=>({t:'journal',h:'',unit:'円',multi:false,opts:[{x:'',ok:true},{x:'',ok:false},{x:'',ok:false}],j:{d:[{a:'',v:''}],c:[{a:'',v:''}]},num:'',ta:'',td:[{a:'',v:''},{a:'',v:''}],tc:[{a:'',v:''}],tr:{rows:[{a:'',d:'',c:''}],sum:false}});
const Q=(n,lv,tg,tx,mats,ans)=>({id:uid(),n,lv,tg,tx,mats,parts:[{...blankAns(),...ans}]});
const sample=()=>({id:uid(),n:'サンプル問題',us:[{id:uid(),n:'I 出題画面の確認',qs:[
Q('I-1 仕入の仕訳','基本','3','次の取引を仕訳しなさい。\n商品450,000円を掛けで仕入れた。',[],{t:'journal',j:{d:[{a:'仕入',v:'450000'}],c:[{a:'買掛金',v:'450000'}]}}),
Q('I-2 売上原価','基本','3','当期の売上原価を求めなさい。',[{t:'text',x:'期首商品棚卸高 40,000円\n当期仕入高 450,000円\n期末商品棚卸高 50,000円'}],{t:'number',num:'440000'}),
Q('I-3 決算整理（単一選択）','基本','2','売上原価を計算するため、期首商品棚卸高を仕入勘定に振り替える仕訳として正しいものを選びなさい。',[],{t:'choice',multi:false,opts:[{x:'(借)仕入 (貸)繰越商品',ok:true},{x:'(借)繰越商品 (貸)仕入',ok:false},{x:'(借)売上原価 (貸)仕入',ok:false}]}),
Q('I-4 貸倒引当金（複数選択）','応用','2','貸倒引当金について、正しいものをすべて選びなさい。',[],{t:'choice',multi:true,opts:[{x:'債権の期末残高に貸倒実績率を乗じて設定する',ok:true},{x:'差額補充法では、設定額と残高との差額だけを繰り入れる',ok:true},{x:'貸倒引当金は負債の勘定として表示する',ok:false},{x:'貸倒引当金繰入は貸借対照表の項目である',ok:false}]}),
Q('I-5 仕入勘定','応用','5','決算整理後の仕入勘定を完成させなさい。',[{t:'text',x:'期首商品棚卸高 40,000円\n当期仕入高(買掛金180,000円・現金60,000円)\n期末商品棚卸高 50,000円\n売上原価は損益勘定へ振り替える'}],{t:'t',ta:'仕入',td:[{a:'買掛金',v:'180000'},{a:'現金',v:'60000'},{a:'繰越商品',v:'40000'}],tc:[{a:'繰越商品',v:'50000'},{a:'損益',v:'230000'}]}),
Q('I-6 決算整理後残高試算表','応用','10','決算整理事項にもとづき、決算整理後残高試算表の空欄を埋めなさい。',[{t:'text',x:'決算整理事項\n(1) 期末商品棚卸高は50,000円である。\n(2) 売掛金の期末残高に対し2%の貸倒引当金を設定する（差額補充法）。'},{t:'trial',sum:true,rows:[{a:'現金',d:'120000',c:''},{a:'売掛金',d:'300000',c:''},{a:'繰越商品',d:'40000',c:''},{a:'買掛金',d:'',c:'180000'},{a:'資本金',d:'',c:'230000'},{a:'売上',d:'',c:'900000'},{a:'仕入',d:'850000',c:''}]}],{t:'trial',tr:{sum:true,rows:[
{a:'現金',d:'120000',c:'',aa:false,ad:false,ac:false},{a:'売掛金',d:'300000',c:'',aa:false,ad:false,ac:false},{a:'繰越商品',d:'50000',c:'',aa:false,ad:true,ac:false},{a:'買掛金',d:'',c:'180000',aa:false,ad:false,ac:false},{a:'貸倒引当金',d:'',c:'6000',aa:true,ad:false,ac:true},{a:'資本金',d:'',c:'230000',aa:false,ad:false,ac:false},{a:'売上',d:'',c:'900000',aa:false,ad:false,ac:false},{a:'仕入',d:'840000',c:'',aa:false,ad:true,ac:false},{a:'貸倒引当金繰入',d:'6000',c:'',aa:true,ad:true,ac:false}]}})
]}]});
let D={exam:{n:'',d:''},theme:'dark',vids:[],ses:[],run:null,tree:null,seedV:0,hs:[],ex:{},calc:[]},V='home',cur=0,msg='';
let UI={pm:false,op:{},at:'u',wo:'n',tp:'7',td:0,aq:'',gh:4,gm:0},E=null,S=null,NM=null,MT=null,mg=false,IM={v:'',e:'',m:'',items:[],u:''},IMD={ids:[],f:'all',cut:{}},tab='q',ri=0,sh=null,lastV='';
const BK={imd:'list',dr:'list',watch:'home',set:'home',exam:'set',bgm:'set',bk:'set',ghs:'bk',aq:'an'};
let svT=null;
const flush=()=>{clearTimeout(svT);svT=null;DB.put('D',D).catch(()=>{msg='保存に失敗しました。空き容量を確認してください';render()})};
const save=()=>{clearTimeout(svT);svT=setTimeout(flush,250)};
addEventListener('visibilitychange',()=>{if(document.hidden&&svT)flush();if(!document.hidden)setTimeout(()=>{try{ghAuto()}catch(e){}},1500)});addEventListener('pagehide',()=>{if(svT)flush()});
async function boot(){let sv=null;try{sv=await DB.get('D')}catch(e){}
if(!sv){try{sv=JSON.parse(localStorage.getItem(K)||'null')}catch(e){}}
D={...D,...(sv||{})};if(!D.tree)D.tree=[];if(D.seedV!==2){D.tree.push(sample());D.seedV=2}mig();D.hs=D.hs||[];D.ex=D.ex||{};D.eo=D.eo||{};D.calc=D.calc||[];D.gh={repo:'',tok:'',auto:true,last:0,sig:'',err:'',try:0,rev:0,...(D.gh||{})};
if(!sv)flush();
try{navigator.storage&&navigator.storage.persist&&navigator.storage.persist()}catch(e){}
theme();render();setInterval(tick,1000);setTimeout(ghAuto,3000)}
const esc=s=>String(s??'').replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
const f=s=>p(s/3600|0)+':'+p(s/60%60|0)+':'+p(Math.floor(s)%60),mm=s=>p(s/60|0)+':'+p(Math.floor(s)%60);
const hm=t=>{const d=new Date(t);return p(d.getHours())+':'+p(d.getMinutes())};
const dayKey=t=>{const d=new Date(t-144e5);return d.getFullYear()*1e4+(d.getMonth()+1)*100+d.getDate()};
const elapsed=()=>{const r=D.run;return r.acc+(r.mode=='run'?(Date.now()-r.t0)/1e3:0)};
const secOf=k=>D.ses.filter(s=>dayKey(s.s)==k).reduce((a,s)=>a+s.sec,0)+(D.run&&dayKey(D.run.st)==k?elapsed():0);
const today=()=>secOf(dayKey(Date.now()));
const days=()=>{if(!D.exam.d)return null;const n=new Date();return Math.ceil((new Date(D.exam.d+'T00:00:00')-new Date(n.getFullYear(),n.getMonth(),n.getDate()))/864e5)};
function theme(){const dk=D.theme=='dark'||(D.theme=='device'&&matchMedia('(prefers-color-scheme: dark)').matches);document.documentElement.dataset.theme=dk?'dark':'light'}
/* ---- 汎用 ---- */
const ACC='現金,当座預金,普通預金,受取手形,売掛金,有価証券,商品,繰越商品,貸付金,前払金,前払費用,未収収益,仮払金,建物,備品,車両運搬具,土地,ソフトウェア,支払手形,買掛金,借入金,未払金,未払費用,前受金,前受収益,預り金,仮受金,貸倒引当金,減価償却累計額,資本金,繰越利益剰余金,売上,受取利息,受取配当金,有価証券利息,仕入,売上原価,給料,広告宣伝費,支払家賃,支払利息,租税公課,減価償却費,貸倒引当金繰入,貸倒損失,棚卸減耗損,商品評価損,支払保険料,雑費,雑益,雑損'.split(',');
$('#acc').innerHTML=ACC.map(a=>`<option value="${a}">`).join('');
const AG=[['資産','現金,当座預金,普通預金,受取手形,売掛金,有価証券,商品,繰越商品,貸付金,前払金,前払費用,未収収益,仮払金,建物,備品,車両運搬具,土地,ソフトウェア'],['負債','支払手形,買掛金,借入金,未払金,未払費用,前受金,前受収益,預り金,仮受金'],['評価勘定','貸倒引当金,減価償却累計額'],['純資産','資本金,繰越利益剰余金'],['収益','売上,受取利息,受取配当金,有価証券利息,雑益'],['費用','仕入,売上原価,給料,広告宣伝費,支払家賃,支払利息,租税公課,減価償却費,貸倒引当金繰入,貸倒損失,棚卸減耗損,商品評価損,支払保険料,雑費,雑損']];let AP='',AF='資産',CA=null,AS=0,TE=false,TK='tx',TR=null,AN={n:'',g:'資産'},TS=null,XB={v:'',e:'',m:''};
const agl=g=>[...AG.find(x=>x[0]==g)[1].split(',').map(n=>({n,c:0})),...(D.acc||[]).filter(x=>x.g==g).map(x=>({n:x.n,c:1}))];
const accRefresh=()=>{$('#acc').innerHTML=[...ACC,...(D.acc||[]).map(x=>x.n)].map(x=>`<option value="${esc(x)}">`).join('')};
const R={get D(){return D},get E(){return E},get S(){return S},get NM(){return NM},get AN(){return AN},get TS(){return TS},get XB(){return XB},get IM(){return IM},get TR(){return TR},get UI(){return UI}};
const res=a=>a.reduce((o,k)=>o[k],R),getP=q=>res(q.split('.')),setP=(q,v)=>{const a=q.split('.'),k=a.pop();res(a)[k]=v};
const clone=o=>JSON.parse(JSON.stringify(o));
const reid=o=>{if(o.id)o.id=uid();(o.us||[]).forEach(reid);(o.qs||[]).forEach(reid)};
const num=v=>Number(String(v??'').replace(/[,，円\s]/g,''))||0;
const fm=v=>{if(v===''||v==null)return '';const n=Number(String(v).replace(/,/g,''));return isNaN(n)?esc(v):n.toLocaleString('en-US')};
const mig=()=>{D.drafts=D.drafts||[];delete D.stk;D.tpl=D.tpl||{tx:[],mat:[]};D.tpl.tx=D.tpl.tx||[];D.tpl.mat=D.tpl.mat||[];D.acc=D.acc||[];accRefresh();D.goal=D.goal||240;D.tree.forEach(m=>m.us.forEach(u=>u.qs.forEach(q=>{if(q.ex==null)q.ex='';if(q.lv==null)q.lv='基本';if(!q.parts){q.parts=[{...blankAns(),...(q.ans||{})}];delete q.ans}q.parts.forEach(a=>{if(a.h==null)a.h='';if(a.unit==null)a.unit='円'})})))};
const allQ=()=>D.tree.flatMap(m=>m.us.flatMap(u=>u.qs.map(q=>({m,u,q}))));
const fq=id=>allQ().find(x=>x.q.id==id);
const nq=m=>m.us.reduce((a,u)=>a+u.qs.length,0);
function loc(k,id){for(const m of D.tree){if(k=='m'&&m.id==id)return{a:D.tree,i:D.tree.indexOf(m),o:m};for(const u of m.us){if(k=='u'&&u.id==id)return{a:m.us,i:m.us.indexOf(u),o:u,m};for(const q of u.qs)if(k=='q'&&q.id==id)return{a:u.qs,i:u.qs.indexOf(q),o:q,u,m}}}}
const lastOf=id=>{const h=D.hs.filter(x=>x.q==id);return h.length?h[h.length-1]:null};
const H=(t,r='')=>`<div style="display:flex;align-items:center;gap:8px;margin:0 0 16px -12px"><button data-a="back" class="ic" aria-label="戻る">‹</button><h1 style="margin:0;font-size:22px;flex:1">${t}</h1>${r}</div>`;
const P=(q,v,o={})=>o.ac?`<button data-a="acc" data-i="${q}" class="ib" style="${o.s||''}">${v?esc(v):`<span class="g" style="font-size:16px">${o.ph||'勘定科目'}</span>`}</button>`:`<input data-p="${q}" value="${esc(v)}"${o.ph?` placeholder="${o.ph}"`:''}${o.ac?' list="acc"':''}${o.n?' inputmode="decimal"':''}${o.rr?' data-rr="1"':''}${o.s?` style="${o.s}"`:''}>`;
const lab=(t,m)=>`<div class="g" style="margin:${m||'18px 0 6px'}">${t}</div>`;
const seg=(path,cur,items)=>`<div class="sg">${items.map(([v,t])=>`<button data-a="sv" data-i="${path}" data-j="${v}" class="${cur==v?'on':''}">${t}</button>`).join('')}</div>`;
const tgl=(path,on,label)=>`<button data-a="tg" data-i="${path}" style="display:flex;align-items:center;justify-content:space-between;width:100%;min-height:52px;margin-top:8px"><span>${label}</span><span class="tg ${on?'on':''}"><i></i></span></button>`;
const sumOf=(rows,k)=>rows.reduce((a,r)=>a+num(r[k]),0);
/* ---- ホーム・ストップウォッチ・設定(従来) ---- */
function graph(){const a=[];for(let i=6;i>=0;i--){const t=Date.now()-i*864e5,d=new Date(t-144e5);a.push({l:(d.getMonth()+1)+'/'+d.getDate(),w:'日月火水木金土'[d.getDay()],h:secOf(dayKey(t))/3600})}
const m=Math.max(1,Math.ceil(Math.max(...a.map(x=>x.h)))),X=i=>36+i*47.6,Y=h=>190-h/m*170;
return `<svg viewBox="0 0 342 236" width="100%" fill="var(--gr)" font-size="11" role="img" aria-label="直近7日間の学習時間">`+[0,m/2,m].map(v=>`<line x1="26" y1="${Y(v)}" x2="338" y2="${Y(v)}" stroke="var(--ln)"/><text x="0" y="${Y(v)+4}">${+v.toFixed(1)}h</text>`).join('')+`<polyline fill="none" stroke="var(--bl)" stroke-width="2.5" points="${a.map((x,i)=>X(i)+','+Y(x.h)).join(' ')}"/>`+a.map((x,i)=>`<circle cx="${X(i)}" cy="${Y(x.h)}" r="4" fill="var(--bl)"/><text x="${X(i)}" y="212" text-anchor="middle">${x.l}</text><text x="${X(i)}" y="228" text-anchor="middle">(${x.w})</text>`).join('')+'</svg>'}
const SK=()=>' class="stk"';
const home=()=>{const d=days(),ids=new Set(allQ().map(x=>x.q.id)),an=new Set(D.hs.filter(h=>ids.has(h.q)).map(h=>h.q)).size;return `<div${SK()} style="display:flex;justify-content:space-between;align-items:center"><h1 style="margin:0;font-size:28px;position:relative;top:-4px">ホーム</h1><button data-a="set" class="ic" aria-label="設定"><svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><circle cx="12" cy="12" r="3"/><path d="M10.3 2h3.4l.5 2.7 1.7.7 2.3-1.6 2.4 2.4-1.6 2.3.7 1.7 2.3.5v3.4l-2.3.5-.7 1.7 1.6 2.3-2.4 2.4-2.3-1.6-1.7.7-.5 2.7h-3.4l-.5-2.7-1.7-.7-2.3 1.6-2.4-2.4 1.6-2.3-.7-1.7-2.3-.5v-3.4l2.3-.5.7-1.7-1.6-2.3 2.4-2.4 2.3 1.6 1.7-.7z" stroke-linejoin="round"/></svg></button></div>
<div class="top"><div style="display:flex;gap:36px;align-items:flex-end;flex-wrap:wrap"><div>${d!=null&&d>=0?`<div class="g">${esc(D.exam.n)||'試験'}</div><div style="font-size:18px;white-space:nowrap">あと<span class="n big">${d}</span>日</div>`:'<button data-a="exam" class="g" style="text-decoration:underline">試験日を設定する</button>'}</div><div><div class="g">解答数 / 問題数</div><div class="n" style="font-size:36px;line-height:1.2">${an}<span class="g" style="font-size:22px"> / ${ids.size}</span></div></div></div>
<div><div class="g">今日の学習時間</div><div id="td" class="n big">${f(today())}</div><button data-a="start" class="bt pr" style="width:160px;height:44px;border-radius:22px;font-size:15px;margin-top:8px">${D.run?'計測画面へ':'計測する'}</button></div></div>
<h2>学習履歴</h2>${graph()}${bgm()}`};
const hist=s=>s.length?`<div style="margin-top:24px"><div class="g">今日のストップウォッチ履歴</div>${s.map(x=>`<div style="display:flex;justify-content:space-between;margin-top:4px"><span>${hm(x.s)} – ${hm(x.e)}</span><span class="n">${f(x.sec)}</span></div>`).join('')}</div>`:'';
const bgm=()=>`<div style="display:flex;justify-content:space-between;align-items:center;margin-top:32px"><h2 style="margin:0">BGM</h2><button data-a="bgm" class="g" style="color:var(--bl);font-size:15px;height:36px;padding:0 4px">編集</button></div>${D.vids.length?`<div style="display:flex;gap:12px;margin-top:12px"><div style="width:200px;height:200px;flex:none;border-radius:12px;background:var(--sf);overflow:hidden"><div id="bgs" style="width:200px;height:200px"></div></div><div style="flex:1;height:200px;overflow-y:auto">${D.vids.map((v,i)=>`<button data-a="pick" data-i="${i}" class="vr ${i==cur?'bl':''}">${i==cur?'▶ ':''}${esc(v.name)}</button>`).join('')}</div></div>`:'<button data-a="bgm" class="g" style="text-decoration:underline;margin-top:12px">動画を登録する</button>'}`;
const watch=()=>{const r=D.run,b=r.mode=='break',st=b?['休憩中','gn']:['計測中','bl'];
return H('ストップウォッチ')+`<div style="text-align:center;margin-top:20px"><div class="${st[1]}" style="font-size:14px">● ${st[0]}</div><div id="tm" class="n" style="font-size:84px;line-height:1;margin-top:12px"></div></div>
<div class="bar" style="margin-top:32px"><i style="background:var(${b?'--gn':'--bl'})"></i></div>
<div style="margin-top:32px;display:grid;gap:12px"><button data-a="${b?'resume':'brk'}" class="bt pr">${b?'再開':'休憩'}</button>${b?'':'<button data-a="end" class="bt">終了して記録</button>'}</div>
${b?`<div style="text-align:center;margin-top:24px"><div class="g">今日の学習時間</div><div id="td" class="n" style="font-size:32px">${f(today())}</div></div>`:hist(D.ses.filter(s=>!s.q&&dayKey(s.s)==dayKey(Date.now())).slice(-2))}`};
const lnk=(a,t,d,v)=>`<button data-a="${a}" class="row"><div style="flex:1"><div style="font-size:17px">${t}</div><div class="g">${d}</div></div><span class="g" style="font-size:14px">${v||''}</span>›</button>`;
const set=()=>H('設定')+lnk('exam','試験の登録','試験名と試験日を設定',esc(D.exam.n))+lnk('theme','外観','タップで切り替え',{dark:'ダーク',light:'ライト',device:'デバイス設定'}[D.theme])+lnk('goal','学習時間の目標','1日の目標。分析のグラフに点線で表示',gt(D.goal))+lnk('bgm','動画BGM登録','勉強中に流す動画を登録・編集',D.vids.length+'本')+lnk('bk','バックアップ・復元','GitHubへの自動バックアップと復元',D.gh&&D.gh.last?fmtT(D.gh.last).split(' ')[0]:'')+`<div class="g" style="position:fixed;left:0;right:0;bottom:calc(24px + env(safe-area-inset-bottom,0px));text-align:center;font-size:12px">バージョン v${VER}_${(D.gh&&D.gh.rev)||0}</div>`;
const exam=()=>H('試験の登録')+`<div class="g">試験名</div>${P('D.exam.n',D.exam.n,{ph:'税理士試験'})}<div class="g" style="margin-top:20px">試験日</div><input type="date" data-p="D.exam.d" value="${D.exam.d}">`;
const bgmv=()=>H('動画BGM')+`<div class="g">登録済み（${D.vids.length}本）。名前は自由に書き換えられます</div>`+D.vids.map((v,i)=>`<div class="row"><input data-p="D.vids.${i}.name" value="${esc(v.name)}" aria-label="動画の名前" style="flex:1"><button data-a="up" data-i="${i}" class="ic" aria-label="上へ">↑</button><button data-a="del" data-i="${i}" class="ic" aria-label="削除">×</button></div>`).join('')+`<div class="g" style="margin-top:28px">動画を追加</div><div style="display:flex;gap:12px;margin-top:8px"><input id="url" placeholder="YouTubeのURLを貼り付け"><button data-a="add" class="bt pr" style="width:90px;flex:none;height:44px">追加</button></div><div id="msg" class="g" style="margin-top:8px">${msg}</div>`;
let gbusy=0,GM='',GE=0,GR=null;
const setM=(t,e)=>{GM=t;GE=e?1:0};
const rr=()=>{if(['bk','ghs','set','home'].includes(V))render()};
const pay=()=>({exam:D.exam,theme:D.theme,vids:D.vids,ses:D.ses,tree:D.tree,hs:D.hs,calc:D.calc,drafts:D.drafts,goal:D.goal,tpl:D.tpl,acc:D.acc});
const pjson=rev=>JSON.stringify({app:'bookkeeping',ver:VER,rev:rev||0,at:new Date().toISOString(),data:pay()});
const vT=x=>x&&x.ver?'（v'+x.ver+'_'+(x.rev||0)+'）':'';
const sigOf=()=>{const x=JSON.stringify(pay());let h=5381;for(let i=0;i<x.length;i++)h=(h*33^x.charCodeAt(i))>>>0;return h+':'+x.length};
const fmtT=t=>{const d=new Date(t);return (d.getMonth()+1)+'/'+d.getDate()+' '+p(d.getHours())+':'+p(d.getMinutes())};
const ghOk=()=>!!(D.gh&&/^[\w.-]+\/[\w.-]+$/.test((D.gh.repo||'').trim())&&(D.gh.tok||'').trim());
const GH=(path,o={})=>fetch('https://api.github.com/repos/'+D.gh.repo.trim()+path,{...o,headers:{Authorization:'Bearer '+D.gh.tok.trim(),Accept:'application/vnd.github+json','X-GitHub-Api-Version':'2022-11-28',...(o.headers||{})}});
const b64=x=>{const b=new TextEncoder().encode(x);let r='';for(let i=0;i<b.length;i+=0x8000)r+=String.fromCharCode.apply(null,b.subarray(i,i+0x8000));return btoa(r)};
const ghStat=n=>n==401?'トークンが正しくないか、期限が切れています':n==403?'権限がありません（Contents の Read and write が必要です）':n==404?'リポジトリが見つかりません（名前とトークンの対象を確認してください）':'GitHubとの通信に失敗しました（'+n+'）';
const errT=e=>e instanceof TypeError?'通信できませんでした。電波を確認してください':(e&&e.message)||'失敗しました';
const pickD=x=>{const d=x&&x.app==='bookkeeping'&&x.data?x.data:x;if(!d||!Array.isArray(d.tree))throw new Error('バックアップの形式が正しくありません');return d};
async function ghCheck(){const r=await GH('');if(!r.ok)throw new Error(ghStat(r.status));const j=await r.json();if(!j.private)throw new Error('公開リポジトリには保存できません。非公開（Private）のリポジトリを指定してください');if(j.permissions&&!j.permissions.push)throw new Error('書き込み権限がありません（Contents の Read and write が必要です）')}
async function ghSave(){if(gbusy)return;if(!ghOk()){setM('リポジトリ名とトークンを入力してください',1);rr();return}gbusy=1;setM('確認中…');rr();
try{await ghCheck();D.gh.repo=D.gh.repo.trim();D.gh.tok=D.gh.tok.trim();D.gh.err='';D.gh.try=0;setM('接続できました。設定を保存しました');save()}catch(e){setM(errT(e),1)}gbusy=0;rr()}
let CF=null;
async function ghBackup(force,auto){if(gbusy)return;if(!ghOk()){setM('先に「接続の設定」を行ってください',1);rr();return}gbusy=1;rr();
try{let sha,rr0=0,rx=null;const g=await GH('/contents/backup.json');if(g.ok){sha=(await g.json()).sha;const rw=await GH('/contents/backup.json',{headers:{Accept:'application/vnd.github.raw+json'}});if(!rw.ok)throw new Error(ghStat(rw.status));try{rx=JSON.parse(await rw.text())}catch(e){rx=null}rr0=(rx&&rx.rev)||0}else if(g.status!=404)throw new Error(ghStat(g.status));
if(sha&&!force&&rr0!==(D.gh.rev||0)){const when=rx&&rx.at?fmtT(Date.parse(rx.at)):'';if(auto){D.gh.err='別の端末のバックアップが新しくなっています（'+when+' v'+((rx&&rx.ver)||'?')+'_'+rr0+'）。「GitHubから復元」で取り込んでください。'}else{CF={t:rx&&rx.at?Date.parse(rx.at):0,v:vT(rx)};sh='cfl'}gbusy=0;save();rr();return}
const nr=Math.max(rr0,D.gh.rev||0)+1,sig=sigOf();
const r=await GH('/contents/backup.json',{method:'PUT',body:JSON.stringify({message:'backup #'+nr+' '+fmtT(Date.now()),content:b64(pjson(nr)),...(sha?{sha}:{})})});if(!r.ok)throw new Error(ghStat(r.status));
D.gh.rev=nr;D.gh.last=Date.now();D.gh.sig=sig;D.gh.err='';D.gh.try=0;setM('')}catch(e){D.gh.err=errT(e)}gbusy=0;save();rr()}
function ghAuto(){const g=D.gh;if(!g||!g.auto||!ghOk()||gbusy||V=='solve'||S&&V=='solve')return;if(dayKey(g.last||0)===dayKey(Date.now()))return;if(Date.now()-(g.try||0)<6e5)return;if(sigOf()===g.sig)return;g.try=Date.now();ghBackup(false,true)}
async function ghRestoreAsk(){if(gbusy)return;if(!ghOk()){setM('先に「接続の設定」を行ってください',1);rr();return}gbusy=1;setM('バックアップを確認中…');rr();
try{const c=await GH('/commits?path=backup.json&per_page=1');if(!c.ok)throw new Error(ghStat(c.status));const cj=await c.json();if(!cj.length)throw new Error('バックアップがまだありません');
const r=await GH('/contents/backup.json',{headers:{Accept:'application/vnd.github.raw+json'}});if(!r.ok)throw new Error(ghStat(r.status));
const rx=JSON.parse(await r.text()),d=pickD(rx);GR={t:new Date(cj[0].commit.committer.date).getTime(),d,src:'gh',rev:rx.rev||0,v:vT(rx)};sh='rest';setM('')}catch(e){setM(e instanceof SyntaxError?'バックアップの形式が正しくありません':errT(e),1)}gbusy=0;rr()}
function applyRestore(){if(!GR)return;['exam','theme','vids','ses','tree','hs','calc','drafts','goal','tpl','acc'].forEach(k=>{if(GR.d[k]!==undefined)D[k]=GR.d[k]});D.hs=D.hs||[];D.calc=D.calc||[];D.tree=D.tree||[];mig();cur=0;curInit=0;theme();D.gh.sig=sigOf();const f=GR.src=='file';if(!f)D.gh.rev=GR.rev||0;setM(f?'読み込みました':'復元しました');GR=null;sh=null;save()}
async function fExport(){const nm='bookkeeping-'+new Date().toISOString().slice(0,10)+'.json',f=new File([pjson()],nm,{type:'application/json'});
try{if(navigator.canShare&&navigator.canShare({files:[f]})){await navigator.share({files:[f],title:nm});setM('書き出しました');rr();return}}catch(e){if(e&&e.name==='AbortError')return}
const u=URL.createObjectURL(f),a=document.createElement('a');a.href=u;a.download=nm;document.body.appendChild(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(u),2e3);setM('書き出しました');rr()}
function fImport(){const i=document.createElement('input');i.type='file';i.accept='.json,application/json';i.onchange=async()=>{const f=i.files[0];if(!f)return;try{const x=JSON.parse(await f.text()),d=pickD(x);GR={t:x.at?new Date(x.at).getTime():f.lastModified,d,src:'file',v:vT(x)};sh='rest';setM('')}catch(e){setM(e instanceof SyntaxError?'読み込めませんでした（ファイルの形式が違います）':errT(e),1)}rr()};i.click()}
const brow=(a,t,c)=>`<button data-a="${a}" class="row" style="padding:0"><span style="flex:1;${c?'color:'+c:''}">${t}</span></button>`;
const gsec=t=>`<div class="g" style="margin:24px 0 4px">${t}</div>`;
const gmsg=()=>GM?`<div style="margin-top:12px;font-size:13px;${GE?'color:#f87171':'color:var(--gr)'}">${esc(GM)}</div>`:'';
const bk=()=>{const g=D.gh,st=!ghOk()?'未設定':g.auto?'オン':'オフ';return H('バックアップ・復元')+gsec('GitHubへの自動バックアップ')
+`<button data-a="ghs" class="row" style="padding:0"><span style="flex:1">接続の設定</span><span class="g">${st}</span><span class="g">›</span></button>`
+`<div class="row"><span style="flex:1">前回のバックアップ</span><span class="g">${g.last?fmtT(g.last):'まだありません'}</span></div>`
+(g.err?`<div style="margin-top:8px;font-size:13px;color:#f87171">${esc(g.err)}</div>`:'')
+brow('gnow',gbusy?'処理中…':'今すぐバックアップ','var(--bl)')+brow('grest','GitHubから復元')
+gsec('ファイルで書き出し・復元')+brow('fex','ファイルに書き出す')+brow('fim','ファイルから読み込む')+gmsg()};
const ghsv=()=>H('接続の設定')+lab('バックアップ先のリポジトリ','0 0 6px')+`<input data-p="D.gh.repo" value="${esc(D.gh.repo)}" placeholder="ユーザー名/リポジトリ名" autocapitalize="none" autocorrect="off" spellcheck="false">`
+lab('アクセストークン','20px 0 6px')+`<input type="password" data-p="D.gh.tok" value="${esc(D.gh.tok)}" placeholder="github_pat_…" autocomplete="off" autocapitalize="none" spellcheck="false"><div class="g" style="margin-top:8px;font-size:12px">そのリポジトリだけの Contents (Read and write) 権限で作ったものを貼り付けます</div>`
+tgl('D.gh.auto',D.gh.auto,'自動でバックアップする').replace('style="display:flex','style="padding:0;display:flex')+`<button data-a="gsave" class="bt pr" style="margin-top:24px">接続を確認して保存</button>`+gmsg();
const nav=()=>`<nav class="nav">${[['home','ホーム','M3 11l9-8 9 8v10H3z'],['list','問題一覧','M8 6h13M8 12h13M8 18h13M3 6h1M3 12h1M3 18h1'],['an','分析','M4 20V10M10 20V4M16 20v-7M22 20H2']].map(x=>`<button data-a="${x[0]}" class="${V==x[0]?'on':''}"><svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" aria-hidden="true"><path d="${x[2]}"/></svg>${x[1]}</button>`).join('')}</nav>`;
/* ---- 問題一覧 ---- */
const dots=b=>b?`<button data-a="menu" data-i="${b[0]}" data-j="${b[1]}" class="ic" aria-label="操作メニュー" style="font-size:22px;color:var(--gr)">⋯</button>`:'';
let XOFF=true; // 解説を2つの欄に分けるまで、AI入力を一時停止（false で再開）
function list(){const nd=D.drafts.length,nx=xT().length,bx=(t,sub,on)=>`<div style="font-size:14px;color:${on?'var(--bl)':'var(--gr)'};font-weight:700;white-space:nowrap">${t}</div><div class="g" style="font-size:11.5px;margin-top:1px;white-space:nowrap">${sub}</div>`,bs='flex:1;min-width:0;display:flex;align-items:center;gap:6px;padding:9px 12px;border-radius:14px;background:var(--sf);text-align:left',bar=mg?`<div style="display:flex;gap:8px;margin-top:6px"><button data-a="dr" style="${bs}"><div style="flex:1;min-width:0">${bx('下書き',nd+' / '+DMAX+'件',nd>0)}</div><span class="g">›</span></button><button data-a="xg" style="${bs}${XOFF?';opacity:.5':''}"${XOFF?' disabled':''}><div style="flex:1;min-width:0">${bx('解説をAIで入力','未入力 '+nx+'問',nx>0&&!XOFF)}</div><span class="g">›</span></button></div>`:nd?`<button data-a="dr" style="display:flex;align-items:center;gap:10px;width:100%;min-height:52px;padding:0 14px;border-radius:14px;background:var(--sf);margin-top:6px;text-align:left"><span style="flex:1;font-size:15px">下書き</span><span class="g" style="font-size:13px">${nd} / ${DMAX}件</span><span class="g">›</span></button>`:'';let h=`<div${SK()}><div style="display:flex;justify-content:space-between;align-items:center"><h1 style="margin:0;font-size:28px;position:relative;top:-4px">${mg?'問題管理':'問題一覧'}</h1><button data-a="mg" class="bl" style="height:44px;padding:0 4px;font-size:16px">${mg?'完了':'管理'}</button></div>${bar}</div><div style="margin-top:12px">`;
const hd=(id,pad,t,c,k)=>`<div class="row" style="padding-left:${pad}px"><button data-a="tgl" data-i="${id}" data-j="${k}" style="flex:1;display:flex;align-items:center;gap:10px;min-height:64px;text-align:left"><span class="g" style="width:14px">${k=='u'?(D.eo[id]?'⌄':'›'):(D.ex[id]?'›':'⌄')}</span><span style="flex:1;font-size:17px">${esc(t)}</span><span class="g" style="font-size:14px">${c}問</span></button>${mg?dots([k,id]):''}</div>`;
D.tree.forEach(m=>{h+=hd(m.id,0,m.n,nq(m),'m');if(D.ex[m.id])return;
m.us.forEach(u=>{h+=hd(u.id,16,u.n,u.qs.length,'u');if(!D.eo[u.id])return;
u.qs.forEach(q=>{const l=lastOf(q.id),g=+q.tg,ic=l?(l.ok?'<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="var(--gn)" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" aria-label="前回正解" style="flex:none"><path d="M5 12.5l4.5 4.5L19 7.5"/></svg>':'<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="#f87171" stroke-width="2.4" stroke-linecap="round" aria-label="前回不正解" style="flex:none"><path d="M6 6l12 12M18 6L6 18"/></svg>'):'<span style="width:18px;flex:none"></span>';
h+=`<div class="row" style="padding-left:44px"><button data-a="${mg?'menu':'solve'}" data-i="${mg?'q':q.id}" data-j="${q.id}" style="flex:1;min-width:0;min-height:56px;text-align:left;display:flex;gap:8px;align-items:center">${mg?'':ic}<span class="ell" style="flex:1;min-width:0">${esc(q.n)}</span>${mg||(!q.lv&&!g)?'':`<span class="tag ${q.lv=='応用'?'ap':''}">${esc(q.lv||'')}${q.lv&&g?'<i>/</i>':''}${g?`<b>${g}</b>分`:''}</span>`}</button>${mg?dots(['q',q.id]):''}</div>`});
if(mg)h+=`<button data-a="qnew" data-i="${u.id}" class="lk" style="margin:6px 0 6px 44px">＋ 問題を追加</button><br>`});
if(mg)h+=`<button data-a="newu" data-i="${m.id}" class="lk" style="margin:6px 0 6px 16px">＋ 単元を追加</button><br>`});
if(mg)h+=`<button data-a="newm" class="lk" style="margin-top:8px">＋ 教材を追加</button>`;
if(!D.tree.length)h+='<div class="g">教材がありません。「管理」から追加できます</div>';
return h+'</div>'}
/* ---- 資料の表示(共通) ---- */
const MN={text:'資料',trial:'試算表',t:'T字表',table:'表'},MF={text:'文章',trial:'決算整理前残高試算表',t:'T字表',table:'表'};
function matHtml(m){const t=`<div class="g" style="margin:20px 0 6px;display:flex;justify-content:space-between"><span>${esc(m.h||MF[m.t])}</span>${m.t=='trial'?`<span>単位：${esc(m.unit||'円')}</span>`:''}</div>`;
if(m.t=='text')return t+`<div style="white-space:pre-wrap;line-height:1.7;font-size:15px">${esc(m.x)}</div>`;
if(m.t=='trial'){const c2=(a,d,c,s)=>`<div style="padding:5px 0;border-bottom:1px solid var(--ln)${s||''}"><div>${a}</div><div style="display:flex;gap:6px;margin-top:2px"><div class="n" style="flex:1;min-height:20px;text-align:right">${d}</div><div class="n" style="flex:1;min-height:20px;text-align:right">${c}</div></div></div>`;
return t+`<div style="font-size:14px"><div class="g" style="padding:2px 0 6px;font-size:12px">勘定科目<div style="display:flex;gap:6px;margin-top:2px"><span style="flex:1;text-align:right">借方</span><span style="flex:1;text-align:right">貸方</span></div></div>${m.rows.map(r=>c2(esc(r.a),fm(r.d),fm(r.c))).join('')}${m.sum?c2('合計',fm(sumOf(m.rows,'d')),fm(sumOf(m.rows,'c'))):''}</div>`}
if(m.t=='t'){const sd=(rs)=>rs.map(r=>`<div style="padding:5px 0;border-bottom:1px solid var(--ln)"><div style="overflow-wrap:anywhere">${esc(r.a)}</div><div class="n" style="text-align:right;margin-top:2px">${fm(r.v)}</div></div>`).join('')+(m.sum?`<div style="padding:5px 0"><div class="g">合計</div><div class="n" style="text-align:right">${fm(sumOf(rs,'v'))}</div></div>`:'');
return t+`<div style="text-align:center;font-weight:700;margin-bottom:6px">${esc(m.a)}</div><div style="display:flex;border-top:2px solid var(--tx)"><div style="flex:1;padding-right:8px;border-right:2px solid var(--tx);font-size:14px"><div class="g" style="padding:4px 0">借方</div>${sd(m.d)}</div><div style="flex:1;padding-left:8px;font-size:14px"><div class="g" style="padding:4px 0">貸方</div>${sd(m.c)}</div></div>`}
fit(m);return t+`<table class="mt">${m.cells.slice(0,m.nr).map((r,i)=>`<tr>${r.slice(0,m.nc).map(c=>i==0&&m.hd?`<th style="color:var(--tx);font-weight:700;text-align:left">${esc(c)}</th>`:`<td style="text-align:left">${esc(c)}</td>`).join('')}</tr>`).join('')}</table>`}
function fit(m){while(m.cells.length<m.nr)m.cells.push([]);m.cells.forEach(r=>{while(r.length<m.nc)r.push('')})}
const newMat=t=>({text:{t:'text',x:''},trial:{t:'trial',h:'決算整理前残高試算表',unit:'円',rows:[{a:'',d:'',c:''}],sum:true},t:{t:'t',a:'',d:[{a:'',v:''}],c:[{a:'',v:''}],sum:false},table:{t:'table',nc:3,nr:3,hd:true,cells:[]}})[t];
/* ---- 問題の追加・編集 ---- */
const aRow=(path,i,r,k)=>`<div class="ar" style="align-items:flex-start"><span class="mv" style="margin-top:11px"><button data-a="aup" data-i="${path}" data-j="${i}" aria-label="上へ">▲</button><button data-a="adn" data-i="${path}" data-j="${i}" aria-label="下へ">▼</button></span>${k=='trial'?`<div style="flex:1;min-width:0;display:grid;gap:4px">${P(path+'.'+i+'.a',r.a,{ac:1,ph:'勘定科目'})}<div style="display:flex;gap:6px">${P(path+'.'+i+'.d',r.d,{n:1,rr:1,ph:'借方',s:'flex:1;text-align:right'})}${P(path+'.'+i+'.c',r.c,{n:1,rr:1,ph:'貸方',s:'flex:1;text-align:right'})}</div></div>`:`${P(path+'.'+i+'.a',r.a,{ac:1,ph:'勘定科目',s:'flex:6'})}${P(path+'.'+i+'.v',r.v,{n:1,rr:1,ph:'金額',s:'flex:4;text-align:right'})}`}<button data-a="adel" data-i="${path}" data-j="${i}" aria-label="行を削除" style="width:28px;height:44px;color:var(--gr);font-size:20px">×</button></div>`;
const avRow=(path,i,r,lbl,x)=>`<div class="ar">${lbl!==undefined?`<div class="g" style="width:32px">${lbl}</div>`:''}${P(path+'.'+i+'.a',r.a,{ac:1,ph:'勘定科目',s:'flex:6'})}${P(path+'.'+i+'.v',r.v,{n:1,ph:'金額',s:'flex:4;text-align:right'})}${x=='x'?`<button data-a="adel" data-i="${path}" data-j="${i}" aria-label="この行を削除" style="width:28px;height:44px;flex:none;color:var(--gr);font-size:20px">×</button>`:x=='sp'?'<span style="width:28px;flex:none"></span>':''}</div>`;
const trCell=(A,pi,i,r,k,ph)=>{const key='a'+k,on=r[key],st=`${k=='a'?'':'flex:1;text-align:right;'}${on?'outline:2px solid var(--bl);outline-offset:-2px;':''}`;
if(UI.pm)return `<button data-a="cell" data-i="${pi}.${i}" data-j="${key}" aria-label="解答欄の切り替え" style="${k=='a'?'width:100%;':''}${st}height:44px;border-radius:12px;background:var(--sf);padding:0 10px;font-size:16px;overflow:hidden;white-space:nowrap;text-align:${k=='a'?'left':'right'}">${esc(k=='a'?r.a:fm(r[k]))||'<span class="g">'+ph+'</span>'}</button>`;
return P(A+'.tr.rows.'+i+'.'+k,r[k],{ac:k=='a',n:k!='a',ph,s:st+'height:44px;padding:0 10px;font-size:16px'})};


const trEdit=(a,A,pi)=>{const t=a.tr,RW=A+'.tr.rows';return `<div style="display:flex;justify-content:space-between;align-items:center"><button data-a="trimp" data-i="${pi}" class="lk">資料の試算表から科目を取り込む</button><span class="g" style="font-size:12px">単位：${esc(t.unit||'円')}</span></div>`+tgl('UI.pm',UI.pm,'解答欄を選ぶ')+`<div class="g" style="margin:8px 0 10px">${UI.pm?'青枠のマスが、演習で空欄になります。もう一度タップで解除できます':'「解答欄を選ぶ」をオンにすると、マスごとに解答欄を指定できます'}</div>
<div class="g" style="padding:0 36px 6px">勘定科目<div style="display:flex;gap:6px;margin-top:2px"><span style="flex:1;text-align:right;padding-right:10px">借方</span><span style="flex:1;text-align:right;padding-right:10px">貸方</span></div></div>`+t.rows.map((r,i)=>`<div class="ar" style="align-items:flex-start"><span class="mv" style="margin-top:11px"><button data-a="aup" data-i="${RW}" data-j="${i}" aria-label="上へ">▲</button><button data-a="adn" data-i="${RW}" data-j="${i}" aria-label="下へ">▼</button></span><div style="flex:1;min-width:0;display:grid;gap:4px">${trCell(A,pi,i,r,'a','勘定科目')}<div style="display:flex;gap:6px">${trCell(A,pi,i,r,'d','借方')}${trCell(A,pi,i,r,'c','貸方')}</div></div><button data-a="adel" data-i="${RW}" data-j="${i}" aria-label="行を削除" style="width:28px;height:44px;color:var(--gr);font-size:20px">×</button></div>`).join('')+`<button data-a="aadd" data-i="${RW}" class="lk">＋ 行を追加</button>`+tgl(A+'.tr.sum',t.sum,'合計行を表示')+(t.sum?`<div style="margin-top:8px;padding:0 36px 0 36px"><div class="g">合計</div><div style="display:flex;gap:6px"><span class="n" style="flex:1;text-align:right;padding-right:10px">${fm(sumOf(t.rows,'d'))}</span><span class="n" style="flex:1;text-align:right;padding-right:10px">${fm(sumOf(t.rows,'c'))}</span></div></div>`:'')};
const DH='決算整理後残高試算表',UNITS=['円','千円','百万円','％','個','回','年','か月','日',''],DMAX=10;
const PT=[['journal','仕訳','借方・貸方の科目と金額'],['trial','試算表','空欄になった行を入力'],['t','T字表','勘定の借方・貸方を入力'],['number','数値','金額や数を入力'],['choice','選択','選択肢から選ぶ']],PN=Object.fromEntries(PT.map(x=>[x[0],x[1]]));
const TRI='<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" aria-hidden="true"><path d="M4 7h16M9 7V4h6v3M6 7l1 13h10l1-13"/></svg>';
function partEd(a,i,n){const A='E.q.parts.'+i,co=UI.co&&UI.co[i],ic=co?'M9 6l6 6-6 6':'M6 9l6 6 6-6';
let b=`<div style="background:var(--pn);border-radius:16px;padding:6px 14px ${co?6:14}px;margin-bottom:14px"><div style="display:flex;align-items:center;gap:8px;height:44px"><div style="font-size:15px;font-weight:700;flex:none">解答${i+1}</div><button data-a="pty" data-i="${i}" style="flex:none;font-size:13px;color:var(--bl);border:1px solid var(--ln);border-radius:14px;padding:3px 10px">${PN[a.t]} ▾</button><div style="flex:1"></div><button data-a="pdel" data-i="${i}" aria-label="この解答欄を削除" ${n<2?'disabled':''} style="width:36px;height:36px;color:var(--gr);${n<2?'opacity:.35':''}">${TRI}</button><button data-a="pco" data-i="${i}" aria-label="開閉" style="width:28px;height:36px;color:var(--gr)"><svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" aria-hidden="true"><path d="${ic}"/></svg></button></div>`;
if(!co){b+=lab('見出し（任意）','6px 0 6px')+P(A+'.h',a.h,{ph:'例: 決算整理仕訳'});
if(a.t=='choice')b+=lab('選択方式','14px 0 6px')+seg(A+'.multi',a.multi,[[false,'単一選択'],[true,'複数選択']])+lab('選択肢（正しいものをタップ）','14px 0 8px')+a.opts.map((o,k)=>`<div class="ar"><button data-a="ck" data-i="${i}.${k}" aria-label="正解にする" style="width:30px;height:30px;flex:none;border-radius:${a.multi?'8':'15'}px;${o.ok?'background:var(--bl);color:var(--onb)':'border:2px solid var(--gr)'};font-weight:700">${o.ok?'✓':''}</button>${P(A+'.opts.'+k+'.x',o.x,{ph:'選択肢'+(k+1)})}<button data-a="adel" data-i="${A}.opts" data-j="${k}" aria-label="削除" style="width:28px;color:var(--gr);font-size:20px">×</button></div>`).join('')+`<button data-a="aadd" data-i="${A}.opts" class="lk" style="margin-left:38px">＋ 選択肢を追加</button>`;
if(a.t=='journal'){const xs=a.j.d.length>1||a.j.c.length>1,m=rs=>rs.length>1?'x':xs?'sp':undefined;b+=lab('正解','14px 0 8px')+a.j.d.map((r,k)=>avRow(A+'.j.d',k,r,k?'':'借方',m(a.j.d))).join('')+a.j.c.map((r,k)=>avRow(A+'.j.c',k,r,k?'':'貸方',m(a.j.c))).join('')+`<div style="display:flex;gap:20px;padding-left:40px"><button data-a="aadd" data-i="${A}.j.d" class="lk">＋ 借方を追加</button><button data-a="aadd" data-i="${A}.j.c" class="lk">＋ 貸方を追加</button></div>`}
if(a.t=='number')b+=`<div class="g" style="display:flex;gap:8px;margin:14px 0 8px"><div style="flex:3">正解（数値）</div><div style="flex:1.1">単位</div></div>`+`<div style="display:flex;gap:8px;align-items:center">${P(A+'.num',a.num,{n:1,ph:'44550',s:'text-align:right;flex:3'})}<button data-a="pun" data-i="${i}" aria-label="単位を選ぶ" style="flex:1.1;height:44px;border:1px solid var(--ln);border-radius:12px;background:var(--sf);display:flex;align-items:center;justify-content:space-between;padding:0 12px;min-width:0">${esc(a.unit??'円')||'なし'}<span class="g" style="font-size:12px">▾</span></button></div><div class="g" style="margin-top:10px">数字を直接入れてください。単位は、出題・結果の画面にも表示されます</div>`;
if(a.t=='trial')b+=lab('正解','14px 0 8px')+trEdit(a,A,i);
if(a.t=='t')b+=lab('勘定科目','14px 0 8px')+P(A+'.ta',a.ta,{ac:1,ph:'仕入'})+lab('借方','16px 0 8px')+a.td.map((r,k)=>avRow(A+'.td',k,r)).join('')+`<button data-a="aadd" data-i="${A}.td" class="lk">＋ 行を追加</button>`+lab('貸方','12px 0 8px')+a.tc.map((r,k)=>avRow(A+'.tc',k,r)).join('')+`<button data-a="aadd" data-i="${A}.tc" class="lk">＋ 行を追加</button>`}
return b+'</div>'}
function edit(){const q=E.q,units=allQ().length||1;q.parts.forEach(a=>{a.tr=a.tr||{rows:[{a:'',d:'',c:''}],sum:false}});
const us=D.tree.flatMap(m=>m.us.map(u=>[u.id,m.n+' ＞ '+u.n]));
let b=H(E.isNew?'問題を追加':'問題を編集',`<button data-a="esave" class="bl" style="height:44px;padding:0 4px;font-weight:700">保存</button>`)+dline()+`<div class="tabs"><button data-a="etab" data-i="q" class="${tab=='q'?'on':''}">問題</button><button data-a="etab" data-i="a" class="${tab=='a'?'on':''}">解答</button></div>`;
if(tab=='q'){b+=(E.isNew?`<button data-a="igo" style="width:100%;height:48px;border:1px solid var(--ln);border-radius:12px;color:var(--bl);font-size:15px;display:flex;align-items:center;justify-content:center;gap:8px;margin-top:4px"><svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M3 8h4l2-3h6l2 3h4v11H3z"/><circle cx="12" cy="13" r="3.5"/></svg>写真・PDFから取り込む</button>`:'')+lab('所属','14px 0 6px')+`<select data-p="E.uid">${us.map(([id,t])=>`<option value="${id}"${id==E.uid?' selected':''}>${esc(t)}</option>`).join('')}</select>`
+lab('問題名')+P('E.q.n',q.n,{ph:'例: II-1 原価率(1)'})+`<div style="height:12px"></div>`+`<div style="display:flex;gap:8px;align-items:center"><div style="flex:1">${seg('E.q.lv',q.lv,[['基本','基本'],['応用','応用'],['','未設定']])}</div><div style="display:flex;align-items:center;gap:6px;background:var(--sf);border-radius:12px;height:42px;padding:0 10px;flex:none"><span class="g">目安</span><input data-p="E.q.tg" value="${esc(q.tg)}" inputmode="numeric" placeholder="未設定" style="width:64px;height:32px;padding:0 6px;text-align:right;background:var(--bg);border-radius:8px"><span class="g">分</span></div></div>`
+`<div style="display:flex;justify-content:space-between;align-items:center;margin:18px 0 6px"><span class="g">問題文</span><span style="display:flex;gap:18px"><button data-a="tpl" data-i="tx" class="lk" style="padding:0">テンプレート</button><button data-a="paste" class="lk" style="padding:0">貼り付けて取り込む</button></span></div><textarea data-p="E.q.tx" rows="5" placeholder="問題文を入力">${esc(q.tx)}</textarea>`
+lab(`資料（${q.mats.length}）`,'22px 0 4px')+q.mats.map((m,i)=>`<div class="row" style="min-height:56px"><button data-a="mopen" data-i="${i}" style="flex:1;display:flex;align-items:center;min-height:56px;text-align:left"><span style="flex:1;font-size:16px">${MN[m.t]}</span><span class="g">›</span></button><span class="mv" style="width:32px"><button data-a="aup" data-i="E.q.mats" data-j="${i}" aria-label="上へ">▲</button><button data-a="adn" data-i="E.q.mats" data-j="${i}" aria-label="下へ">▼</button></span></div>`).join('')
+`<button data-a="shw" data-i="pick" class="lk" style="margin-top:8px">＋ 資料を追加</button>`}
else{
b+=`<div style="text-align:right;margin:8px 0"><button data-a="shw" data-i="view" style="height:36px;padding:0 14px;border:1px solid var(--ln);border-radius:18px;color:var(--bl);font-size:13px">問題を見る</button></div>`+q.parts.map((a,i)=>partEd(a,i,q.parts.length)).join('')+`<button data-a="shw" data-i="padd" style="width:100%;height:48px;border:1px dashed var(--lt);border-radius:24px;color:var(--bl);font-size:15px;margin:2px 0 24px">＋ 解答欄を追加</button>`+lab('解説','8px 0 6px')+`<textarea data-p="E.q.ex" rows="5">${esc(q.ex)}</textarea><div style="height:12px"></div>`}
return b+`<div class="g" style="color:var(--bl);margin-top:12px">${msg}</div><div class="bb"><button data-a="prev" class="bt">プレビュー</button><button data-a="esave" class="bt pr">保存</button></div>`}
function resv(){const m=E.q.mats[ri],b=`E.q.mats.${ri}`;let h=H('資料を編集：'+(m.t=='text'?'文章':MN[m.t]),'<button data-a="back" class="bl" style="height:44px;padding:0 4px;font-weight:700">完了</button>');
h+=lab('見出し（任意）','0 0 6px')+P(b+'.h',m.h||'',{ph:MF[m.t]})+`<div style="height:18px"></div>`;
if(m.t=='text')h+=lab('本文','0 0 6px')+`<textarea data-p="${b}.x" rows="9">${esc(m.x)}</textarea><div class="g" style="margin-top:8px">改行して、(1)(2)のように書けます</div>`;
if(m.t=='trial')h+=lab('単位','0 0 6px')+seg(b+'.unit',m.unit||'円',[['円','円'],['千円','千円'],['百万円','百万円']])+`<div class="g" style="margin:6px 0 16px">出題・結果の画面では、表の右上に「単位：千円」と表示されます（初期は「円」）</div>`+`<div class="g" style="padding:0 36px 6px">勘定科目<div style="display:flex;gap:6px;margin-top:2px"><span style="flex:1;text-align:right;padding-right:12px">借方</span><span style="flex:1;text-align:right;padding-right:12px">貸方</span></div></div>`+m.rows.map((r,i)=>aRow(b+'.rows',i,r,'trial')).join('')+`<button data-a="aadd" data-i="${b}.rows" class="lk">＋ 行を追加</button>`+tgl(b+'.sum',m.sum,'合計行を表示')+(m.sum?`<div style="margin-top:8px;padding:0 36px"><div class="g">合計</div><div style="display:flex;gap:6px"><span class="n" data-sum="${b}.rows|d" style="flex:1;text-align:right;padding-right:12px">${fm(sumOf(m.rows,'d'))}</span><span class="n" data-sum="${b}.rows|c" style="flex:1;text-align:right;padding-right:12px">${fm(sumOf(m.rows,'c'))}</span></div></div>`:'');
if(m.t=='t')h+=lab('勘定科目','0 0 6px')+P(b+'.a',m.a,{ac:1,ph:'仕入'})+lab('借方','16px 0 8px')+m.d.map((r,i)=>aRow(b+'.d',i,r,'t')).join('')+`<button data-a="aadd" data-i="${b}.d" class="lk">＋ 行を追加</button>`+lab('貸方','12px 0 8px')+m.c.map((r,i)=>aRow(b+'.c',i,r,'t')).join('')+`<button data-a="aadd" data-i="${b}.c" class="lk">＋ 行を追加</button>`+tgl(b+'.sum',m.sum,'合計行を表示');
if(m.t=='table'){fit(m);const st=(l,k)=>`<div style="display:flex;justify-content:space-between;align-items:center;min-height:52px"><span>${l}</span><span style="display:flex;align-items:center;gap:12px"><button data-a="tbs" data-i="${k}" data-j="-1" class="ic" style="width:40px">−</button><span class="n" style="min-width:20px;text-align:center">${m[k]}</span><button data-a="tbs" data-i="${k}" data-j="1" class="ic" style="width:40px">＋</button></span></div>`;
h+=st('列の数','nc')+st('行の数','nr')+tgl(b+'.hd',m.hd,'1行目を見出しにする')+`<div style="margin-top:16px">`+m.cells.slice(0,m.nr).map((r,ri2)=>`<div class="ar">${r.slice(0,m.nc).map((c,ci)=>P(`${b}.cells.${ri2}.${ci}`,c,{s:'flex:1'+(ri2==0&&m.hd?';font-weight:700':'')})).join('')}</div>`).join('')+`</div>`}
return h+`<button data-a="tsm" class="bt" style="margin-top:28px">この資料をテンプレートに保存</button><button data-a="mrm" class="bt" style="margin-top:12px;color:#f87171">この資料を削除</button>`}
/* ---- 演習 ---- */
const rows=n=>Array.from({length:Math.max(1,n)},()=>({a:'',v:''}));
const eSnap=()=>JSON.stringify([E.uid,E.q]);
function dsave(){if(!E||!E.snap||(V!='edit'&&V!='res'))return;const ch=eSnap()!==E.snap;let d=E.did&&D.drafts.find(x=>x.id==E.did);
if(!ch){if(d){D.drafts=D.drafts.filter(x=>x!==d);E.did=null;save()}return}
if(!d){if(D.drafts.length>=DMAX){UI.dn=1;return}d={id:uid(),snap:E.snap};E.did=d.id;D.drafts.push(d)}
Object.assign(d,{uid:E.uid,isNew:E.isNew,q:clone(E.q),tab,t:Date.now()});UI.dn=0;UI.dt=Date.now();save()}
const dtxt=()=>UI.dn?'下書きがいっぱいのため、自動保存できません':E&&E.did?`✓ 下書きを自動保存しました（${p(new Date(UI.dt).getHours())}:${p(new Date(UI.dt).getMinutes())}）`:'';
const dline=()=>`<div id="dst" class="g" style="font-size:11px;margin:-8px 0 6px;min-height:14px">${dtxt()}</div>`;
const dwhen=t=>{const d=new Date(t),k=dayKey(t),n=dayKey(Date.now());return k==n?'今日 '+p(d.getHours())+':'+p(d.getMinutes()):k==dayKey(Date.now()-864e5)?'昨日 '+p(d.getHours())+':'+p(d.getMinutes()):fmtT(t)};
function drv(){const un=id=>{const x=D.tree.flatMap(m=>m.us.map(u=>[u.id,m.n+' ＞ '+u.n])).find(y=>y[0]==id);return x?x[1]:'（所属なし）'};
return H('下書き',`<span class="g" style="font-size:13px">${D.drafts.length} / ${DMAX}件</span>`)+`<div class="g" style="font-size:12px;line-height:1.6;margin:-6px 0 6px">問題を作っている途中の内容は、自動で下書きに残ります。タップすると、続きから作れます。保存すると、下書きからは消えます。</div>`+(D.drafts.length?D.drafts.slice().sort((a,b)=>b.t-a.t).map(d=>`<div class="row" style="min-height:72px"><button data-a="dopen" data-i="${d.id}" style="flex:1;min-width:0;text-align:left;padding:10px 0"><div style="display:flex;align-items:center;font-size:16px;font-weight:700;white-space:nowrap;overflow:hidden"><span style="${d.q.n?'':'color:var(--gr);'}overflow:hidden;text-overflow:ellipsis">${esc(d.q.n)||'（問題名なし）'}</span>${d.isNew?'':'<span class="bl" style="font-size:11px;border:1px solid var(--ln);border-radius:8px;padding:0 6px;margin-left:8px;flex:none">編集中</span>'}</div><div class="g" style="font-size:12px;margin-top:3px;overflow:hidden;text-overflow:ellipsis;white-space:nowrap">${esc(un(d.uid))}</div><div class="g" style="font-size:12px;margin-top:1px">${d.tab=='a'?(d.q.parts.length>1?'解答'+d.q.parts.length+'つ':'解答タブまで入力'):'問題タブを入力中'} ・ ${dwhen(d.t)}</div></button><button data-a="ddel" data-i="${d.id}" aria-label="この下書きを削除" class="ic" style="color:var(--gr)">${TRI}</button></div>`).join(''):`<div class="g" style="margin-top:24px">下書きはありません</div>`)}
const mkP=a=>(a.tr=a.tr||{rows:[{a:'',d:'',c:''}],sum:false},{tr:a.tr.rows.map(()=>({a:'',d:'',c:''})),sel:[],j:{d:rows(1),c:rows(1)},num:'',td:rows(a.td.length),tc:rows(a.tc.length)});
const mkS=(q,pv)=>({q,pv,ps:q.parts.map(mkP),done:false,ok:null,st:Date.now()});
const side=r=>r.filter(x=>x.a&&num(x.v)).map(x=>x.a.trim()+'|'+num(x.v)).sort().join(',');
function judge(a,S){if(a.t=='choice'){const c=a.opts.map((o,i)=>o.ok?i:-1).filter(i=>i>=0).join(),s=[...S.sel].sort().join();return c==s}
if(a.t=='journal')return side(S.j.d)==side(a.j.d)&&side(S.j.c)==side(a.j.c);
if(a.t=='number')return S.num!==''&&num(S.num)==num(a.num);
if(a.t=='trial')return a.tr.rows.every((r,i)=>(!r.aa||S.tr[i].a.trim()==r.a.trim())&&(!r.ad||num(S.tr[i].d)==num(r.d))&&(!r.ac||num(S.tr[i].c)==num(r.c)));
return side(S.td)==side(a.td)&&side(S.tc)==side(a.tc)}






const qSec=()=>S.done?S.fin:(Date.now()-S.st)/1e3;
function recQ(){if(!S||S.pv||S.rec)return;S.rec=1;const sec=S.done?S.fin:qSec();if(sec>=1)D.ses.push({s:S.st,e:S.st+sec*1e3,sec:Math.floor(sec),q:S.q.id,qn:S.q.n})}
/* ---- 電卓 ---- */
const OPR=/[+−×÷]/,tok=e=>e.match(/\d+\.?\d*|\.\d+|[+−×÷]/g)||[];
const CALCB=(path,v,o={})=>`<button data-a="calc" data-i="${path}" class="ib" style="text-align:right;${o.s||''}">${v!==''&&v!=null?fm(v):`<span class="g" style="font-size:${o.fs||16}px">${o.ph||'金額'}</span>`}</button>`;
function cval(e){const t=tok(e);while(t.length&&OPR.test(t[t.length-1]))t.pop();if(t[0]=='−'&&t.length>1)t.splice(0,2,'-'+t[1]);if(!t.length||OPR.test(t[0]))return null;
const ns=[parseFloat(t[0])],ps=[];for(let i=1;i<t.length;i+=2){ps.push(t[i]);ns.push(parseFloat(t[i+1]))}
const r=[ns[0]],o=[];ps.forEach((p,i)=>{const x=ns[i+1];if(p=='×')r[r.length-1]*=x;else if(p=='÷')r[r.length-1]=x==0?NaN:r[r.length-1]/x;else{o.push(p);r.push(x)}});
let v=r[0];o.forEach((p,i)=>{v=p=='+'?v+r[i+1]:v-r[i+1]});return Math.round(v*1e6)/1e6}
const hasOp=e=>tok(e).slice(1).some(x=>OPR.test(x));
const fmV=v=>Number.isFinite(v)?v.toLocaleString('en-US',{maximumFractionDigits:6}):'エラー';
const fmN=s=>{const m=/^(\d*)(\.\d*)?$/.exec(s);if(!m)return s;return(m[1]?Number(m[1]).toLocaleString('en-US'):(m[2]?'0':''))+(m[2]||'')};
const fmE=e=>{let s='';tok(e).forEach((x,i)=>{s+=OPR.test(x)?(i==0?x:` ${x} `):fmN(x)});return s.replace(/\s*[+−×÷]$/,m=>/^\s/.test(m)?'':m).trim()};
function calcEq(){const C=CA;if(!hasOp(C.e))return;const v=cval(C.e);if(v==null||!Number.isFinite(v)){C.e='';C.f=false;C.err=1;return}
C.xl=fmE(C.e);D.calc.unshift({q:S&&S.q?S.q.n:'',e:C.xl,r:fmV(v),v:String(v),t:Date.now()});D.calc.length=Math.min(D.calc.length,50);C.e=String(v).replace('-','−');C.f=true}
function ckey(k){const C=CA;C.err=0;const t=tok(C.e),l=t.length&&!OPR.test(t[t.length-1])?t[t.length-1]:'';
if(/^(\d|00|\.)$/.test(k)){if(C.f){C.e='';C.f=false;return ckey(k)}
if(k=='.'){if(l.includes('.'))return;if(!l)k='0.'}else if(k=='00'&&(!l||l=='0'))return;else if(l=='0'){C.e=C.e.slice(0,-1)}
if(l.replace('.','').length>=13)return;C.e+=k}
else if('+−×÷'.includes(k)){C.f=false;if(!C.e){if(k=='−')C.e='−';return}if(/[+−×÷]$/.test(C.e)){if(C.e.length>1)C.e=C.e.slice(0,-1)+k;return}C.e+=k}
else if(k=='C'){C.e='';C.f=false}
else if(k=='⌫'){C.e=C.f?'':C.e.slice(0,-1);C.f=false}
else if(k=='='){calcEq()}
else if(k=='ok'){if(hasOp(C.e))calcEq();if(C.err)return;const v=C.e?cval(C.e):null;if(C.e&&v==null)return;setP(C.p,v==null?'':String(v));if(S&&S.cd)delete S.cd[C.p];sh=null}}
function calcSheet(){const C=CA;
const tabs=`<div style="display:flex">${[['c','電卓'],['h','履歴']].map(([k,t])=>`<button data-a="cta" data-i="${k}" style="height:44px;margin-right:18px;font-size:17px;${C.tab==k?'font-weight:700;border-bottom:2px solid var(--bl)':'color:var(--gr)'}">${t}</button>`).join('')}</div>`;
let b;
if(C.tab=='h'){b=D.calc.length?`<div style="flex:1;min-height:0;overflow-y:auto">${D.calc.map((h,i)=>`<button data-a="chr" data-i="${i}" style="display:flex;gap:10px;align-items:center;width:100%;padding:12px 0;border-bottom:1px solid var(--ln);text-align:left"><div class="g" style="flex:none;width:92px;font-size:12px;line-height:1.4;overflow-wrap:anywhere">${esc(h.q)}</div><div style="flex:1;min-width:0;text-align:right"><div class="g" style="font-size:13px">${esc(h.e)} ＝</div><div class="n" style="font-size:24px;font-weight:300;line-height:1.3">${h.r}</div></div></button>`).join('')}</div>`:`<div class="g" style="padding:24px 0;text-align:center">履歴はまだありません</div>`}
else{const v=cval(C.e),big=C.err?'エラー':C.e===''?'0':(C.f||hasOp(C.e))?fmV(v):fmE(C.e),xl=C.f?(C.xl||''):hasOp(C.e)?fmE(C.e):'';
const K=(t,k,c,sp)=>`<button data-a="ck2" data-j="${k}" class="ck ${c||''}"${sp?` style="grid-column:span ${sp}"`:''}>${t}</button>`;
b=`<div style="text-align:right;margin:4px 0 14px;flex:none"><div class="g n" style="font-size:14px;height:20px">${esc(xl)}</div><div class="n" style="font-size:36px;font-weight:300;line-height:1.3">${big}</div></div><div style="display:grid;grid-template-columns:repeat(4,1fr);gap:8px;margin-top:auto">${K(7,7)}${K(8,8)}${K(9,9)}${K('÷','÷','op')}${K(4,4)}${K(5,5)}${K(6,6)}${K('×','×','op')}${K(1,1)}${K(2,2)}${K(3,3)}${K('−','−','op')}${K(0,0)}${K('00','00')}${K('.','.')}${K('＋','+','op')}${K('C','C')}${K('⌫','⌫')}${K('=','=','',2)}${K('決定','ok','ok',4)}</div>`}
return `<div style="display:flex;flex-direction:column;height:min(500px,72vh)"><div style="display:flex;justify-content:space-between;align-items:center">${tabs}<button data-a="shx" class="bl" style="height:44px;padding:0 4px">閉じる</button></div>${b}</div>`}
/* ---- 結果(案ア) ---- */
const RD='#f87171',fa=v=>v?fm(v):'—';
const mk=(ok,s)=>ok?`<span class="gn" style="margin-right:${s?4:6}px;font-size:${s?12:13}px">✓</span>`:`<span style="color:${RD};margin-right:${s?4:6}px;font-size:${s?12:13}px">×</span>`;
function pairUp(U,Cc){const nz=x=>x.a||num(x.v),cl=x=>({a:(x.a||'').trim(),v:num(x.v)});U=U.filter(nz).map(cl);Cc=Cc.filter(nz).map(cl);
const pu=U.map(()=>null),uc=Cc.map(()=>false);
U.forEach((u,i)=>{const j=Cc.findIndex((c,j)=>!uc[j]&&c.a==u.a&&c.v==u.v);if(j>=0){pu[i]=j;uc[j]=true}});
U.forEach((u,i)=>{if(pu[i]!=null)return;const j=Cc.findIndex((c,j)=>!uc[j]&&c.a==u.a);if(j>=0){pu[i]=j;uc[j]=true}});
const ru=U.map((_,i)=>i).filter(i=>pu[i]==null),rc=Cc.map((_,j)=>j).filter(j=>!uc[j]),ps=[];
ru.forEach(i=>rc.forEach(j=>ps.push([Math.abs(U[i].v-Cc[j].v),i,j])));ps.sort((a,b)=>a[0]-b[0]||a[1]-b[1]||a[2]-b[2]);
ps.forEach(([d,i,j])=>{if(pu[i]==null&&!uc[j]){pu[i]=j;uc[j]=true}});
const out=U.map((u,i)=>pu[i]==null?{u,c:null,k:'extra'}:{u,c:Cc[pu[i]],k:(u.a==Cc[pu[i]].a&&u.v==Cc[pu[i]].v)?'ok':'ng'});
Cc.forEach((c,j)=>{if(!uc[j])out.push({u:null,c,k:'miss'})});return out}
const DASH='background:none;border:1.5px dashed var(--gr);color:var(--gn)';
function resJ(lbl,ps){const bx=(inner,fl,st)=>`<div style="box-sizing:border-box;border-radius:12px;background:var(--sf);font-size:15px;padding:0 14px;height:44px;display:flex;align-items:center;min-width:0;flex:${fl};${fl==4?'justify-content:flex-end;':''}${st||''}">${inner}</div>`,L=`<div class="g" style="width:32px;flex:none">${lbl}</div>`;
return ps.map(p=>{
if(p.k=='miss')return `<div class="ar">${L}${bx('✓ '+esc(p.c.a),6,DASH)}${bx(fm(p.c.v),4,DASH)}</div>`;
if(p.k=='extra')return `<div class="ar">${L}${bx(mk(0)+`<s>${esc(p.u.a)||'未選択'}</s>`,6,'color:'+RD)}${bx(`<s>${fa(p.u.v)}</s>`,4,'color:'+RD)}</div>`;
const ao=p.u.a==p.c.a,vo=p.u.v==p.c.v,ok=ao&&vo;
return `<div class="ar" style="margin-bottom:${ok?8:3}px">${L}${bx(mk(ao)+(esc(p.u.a)||'未選択'),6,ao?'':'color:'+RD)}${bx(fa(p.u.v),4,vo?'':'color:'+RD)}</div>`+(ok?'':`<div style="display:flex;gap:8px;margin-bottom:8px;font-size:14px;color:var(--gn)"><div style="width:32px;flex:none"></div><div style="flex:6;padding:0 14px;min-width:0">${ao?'':'✓ '+esc(p.c.a)}</div><div style="flex:4;padding:0 14px;text-align:right;min-width:0">${vo?'':fm(p.c.v)}</div></div>`)}).join('')}
function resTcol(lbl,ps,left){const cell=(a,v,st)=>`<div style="box-sizing:border-box;background:var(--sf);border-radius:12px;padding:8px 10px;${st||''}"><div style="font-size:13px;overflow-wrap:anywhere">${a}</div><div class="n" style="text-align:right;font-size:14px;margin-top:2px">${v}</div></div>`;
return `<div style="flex:1;min-width:0;padding:8px ${left?'8px 0 0':'0 0 8px'};${left?'border-right:1.5px solid var(--lt)':''}"><div class="g" style="margin-bottom:6px">${lbl}</div>`+ps.map(p=>{
if(p.k=='miss')return `<div style="margin-bottom:8px">${cell('✓ '+esc(p.c.a),fm(p.c.v),DASH)}</div>`;
if(p.k=='extra')return `<div style="margin-bottom:8px">${cell(mk(0,1)+`<s>${esc(p.u.a)||'未選択'}</s>`,`<s>${fa(p.u.v)}</s>`,'color:'+RD)}</div>`;
const ok=p.k=='ok';return `<div style="margin-bottom:8px">${cell(mk(ok,1)+(esc(p.u.a)||'未選択'),fa(p.u.v),ok?'':'color:'+RD)}`+(ok?'':`<div style="padding:4px 10px 0;font-size:12px;color:var(--gn)"><div style="overflow-wrap:anywhere">✓ ${esc(p.c.a)}</div><div class="n" style="text-align:right;font-size:13px">${fm(p.c.v)}</div></div>`)+'</div>'}).join('')+'</div>'}
function resTrial(a,S){const t=a.tr,rs=t.rows.map((r,i)=>[r,i]).filter(([r])=>r.aa||r.ad||r.ac);
const ac=(r,i)=>{if(!r.aa)return `<div style="padding:0 6px">${esc(r.a)}</div>`;const u=S.tr[i].a.trim(),ok=u==r.a.trim();return `<div style="padding:0 6px;${ok?'':'color:'+RD}">${mk(ok,1)}${esc(u)||'未選択'}${ok?'':`<div style="font-size:12px;color:var(--gn)">✓ ${esc(r.a)}</div>`}</div>`};
const am=(r,i,k)=>{const v=r[k];if(!r['a'+k])return `<div style="flex:1"></div>`.replace('<div style="flex:1">',`<div class="n" style="flex:1;min-width:0;text-align:right;padding:0 6px">${v===''||v==null?'':fm(v)}`);const u=S.tr[i][k],ok=num(u)==num(v);return `<div class="n" style="flex:1;min-width:0;text-align:right;padding:0 6px;${ok?'':'color:'+RD}">${mk(ok,1)}${fa(num(u))}${ok?'':`<div style="font-size:12px;color:var(--gn)">✓ ${fm(v)}</div>`}</div>`};
return `<div style="font-size:14px"><div class="g" style="padding:4px 6px 6px;font-size:12px">勘定科目<div style="display:flex;gap:6px;margin-top:2px"><span style="flex:1;text-align:right">借方</span><span style="flex:1;text-align:right">貸方</span></div></div>`+rs.map(([r,i])=>`<div style="padding:5px 0;border-bottom:1px solid var(--ln)">${ac(r,i)}<div style="display:flex;gap:6px;margin-top:2px">${am(r,i,'d')}${am(r,i,'c')}</div></div>`).join('')+'</div>'}
const hdRow=(a,i,n,o)=>{const un=a.t=='trial'?`単位：${esc((a.tr&&a.tr.unit)||'円')}`:'';const left=n>1?`<b>解答${i+1}</b>${a.h?`<span>${esc(a.h)}</span>`:`<span class="g" style="font-size:12px;border:1px solid var(--ln);border-radius:10px;padding:1px 8px">${PN[a.t]}</span>`}`:(a.h?`<b>${esc(a.h)}</b>`:'');if(!left&&!un)return '';return `<div style="display:flex;align-items:center;gap:6px;margin-bottom:10px">${o!==undefined?mk(o):''}${left}<span style="flex:1"></span><span class="g" style="font-size:12px">${un}</span></div>`};
function resPart(a,S,ok){let b='';let _x=`<div style="display:flex;align-items:center;gap:10px;margin:2px 0 12px"><div style="width:28px;height:28px;border-radius:14px;background:${ok?'var(--gn)':RD};color:#08111f;display:flex;align-items:center;justify-content:center;font-weight:700">${ok?'✓':'×'}</div><div style="font-size:17px;font-weight:700;color:${ok?'var(--gn)':RD}">${ok?'正解':'不正解'}</div></div>`;
if(a.t=='choice')b+=a.opts.map((o,i)=>{const on=S.sel.includes(i),r=a.multi?8:14;let bd='1px solid transparent',bx='border:2px solid var(--gr)',tx='',op='';
if(on&&o.ok){bd='1px solid var(--gn)';bx='background:var(--gn);color:var(--onb)';tx='✓'}else if(on){bd='1px solid '+RD;bx=`background:${RD};color:var(--onb)`;tx='×'}else if(o.ok){bd='1.5px dashed var(--gn)';bx='border:2px dashed var(--gn);color:var(--gn)';tx='✓'}else op='opacity:.55;';
return `<div style="display:flex;gap:12px;align-items:center;margin-bottom:8px;padding:12px 14px;border-radius:12px;background:var(--sf);border:${bd};${op}"><span style="width:28px;height:28px;flex:none;border-radius:${r}px;box-sizing:border-box;${bx};display:flex;align-items:center;justify-content:center;font-weight:700">${tx}</span><span style="flex:1;line-height:1.5">${esc(o.x)||'(空欄)'}</span></div>`}).join('');
if(a.t=='journal')b+=resJ('借方',pairUp(S.j.d,a.j.d))+'<div style="height:1px;background:var(--lt);margin:10px 0 12px"></div>'+resJ('貸方',pairUp(S.j.c,a.j.c));
if(a.t=='number'){const u=S.num;b+=`<div style="display:flex;gap:8px"><div style="flex:3;min-width:0;box-sizing:border-box;border-radius:12px;background:var(--sf);padding:0 14px;height:44px;display:flex;align-items:center;justify-content:flex-end;${ok?'':'color:'+RD}">${mk(ok)}${u===''?'未入力':fm(u)}</div><div style="flex:1;line-height:44px">${esc(a.unit??'円')}</div></div>`+(ok?'':`<div style="display:flex;gap:8px;margin-top:4px;color:var(--gn);font-size:14px"><div style="flex:3;text-align:right;padding:0 14px">✓ ${fm(a.num)}</div><div style="flex:1"></div></div>`)}
if(a.t=='trial')b+=resTrial(a,S);
if(a.t=='t')b+=`<div style="text-align:center;font-weight:700;font-size:16px;padding-bottom:8px;border-bottom:1.5px solid var(--lt)">${esc(a.ta)}</div><div style="display:flex">${resTcol('借方',pairUp(S.td,a.td),1)}${resTcol('貸方',pairUp(S.tc,a.tc),0)}</div>`;
return b}
function resHtml(){const P_=S.q.parts,ok=S.ok,n=P_.length,k=S.oks.filter(Boolean).length;let b=`<div style="display:flex;align-items:center;gap:10px;margin:2px 0 ${n>1&&!ok?6:12}px"><div style="width:28px;height:28px;border-radius:14px;background:${ok?'var(--gn)':RD};color:#08111f;display:flex;align-items:center;justify-content:center;font-weight:700">${ok?'✓':'×'}</div><div style="font-size:17px;font-weight:700;color:${ok?'var(--gn)':RD}">${ok?'正解':'不正解'}</div></div>`;
if(n>1&&!ok)b+=`<div class="g" style="margin:0 0 14px">${n}つの解答欄のうち、${k}つが正解です</div>`;
return b+P_.map((a,i)=>{const o=S.oks[i],body=hdRow(a,i,n,n>1?o:undefined)+resPart(a,S.ps[i],o);return n>1?`<div style="margin-bottom:18px">${body}</div>`:body}).join('')+(S.q.ex?`<div style="height:1px;background:var(--lt);margin:6px 0 12px"></div><div class="g" style="margin-bottom:8px">解説</div><div style="font-size:14px;line-height:1.8;white-space:pre-wrap">${esc(S.q.ex).replace(/\*\*(.+?)\*\*/g,'<b style="color:var(--bl)">$1</b>')}</div>`:'')}
/* ---- 演習 ---- */
function solPart(a,s,pi){const B='S.ps.'+pi,OL='outline:2px solid var(--bl);outline-offset:-2px;';let h='',lbl='解答';
if(a.t=='choice'){lbl=a.multi?'解答':'解答（1つ選ぶ）';h=a.opts.map((o,i)=>{const on=s.sel.includes(i);return `<button data-a="pk" data-i="${pi}.${i}" style="display:flex;gap:12px;align-items:center;width:100%;margin-bottom:8px;padding:12px 14px;border-radius:12px;background:var(--sf);border:1px solid ${on?'var(--bl)':'transparent'};text-align:left"><span style="width:28px;height:28px;flex:none;border-radius:${a.multi?'8':'14'}px;box-sizing:border-box;${on?'background:var(--bl);color:var(--onb)':'border:2px solid var(--gr)'};display:flex;align-items:center;justify-content:center;font-weight:700">${on?'✓':''}</span><span style="flex:1;line-height:1.5">${esc(o.x)||'(空欄)'}</span></button>`}).join('')}
if(a.t=='journal'){const xs=s.j.d.length>1||s.j.c.length>1,jr=(sd,lb)=>{const rs=s.j[sd],path=`${B}.j.${sd}`;return rs.map((r,i)=>`<div class="ar"><div class="g" style="width:32px;flex:none">${lb}</div>${P(`${path}.${i}.a`,r.a,{ac:1,ph:'勘定科目',s:'flex:6'})}${CALCB(`${path}.${i}.v`,r.v,{s:'flex:4'})}${rs.length>1?`<button data-a="adel" data-i="${path}" data-j="${i}" aria-label="この行を削除" style="width:28px;height:44px;flex:none;color:var(--gr);font-size:20px">×</button>`:xs?'<span style="width:28px;flex:none"></span>':''}</div>`).join('')};
h=jr('d','借方')+jr('c','貸方')+`<div style="display:flex;gap:20px;padding-left:40px;margin-top:4px"><button data-a="aadd" data-i="${B}.j.d" class="lk">＋ 借方を追加</button><button data-a="aadd" data-i="${B}.j.c" class="lk">＋ 貸方を追加</button></div>`}
if(a.t=='number'){lbl='解答（数値）';h=`<div style="display:flex;gap:8px;align-items:center">${CALCB(B+'.num',s.num,{s:'flex:3'})}<span style="flex:1">${esc(a.unit??'円')}</span></div><div class="g" style="margin-top:10px">金額の欄をタップすると、電卓が開きます</div>`}
if(a.t=='trial'){const t=a.tr,acc=(r,i)=>r.aa?P(`${B}.tr.${i}.a`,s.tr[i].a,{ac:1,ph:'解答',s:OL}):`<div style="padding:0 6px;min-height:22px">${esc(r.a)}</div>`,
amt=(r,i,k)=>r['a'+k]?CALCB(`${B}.tr.${i}.${k}`,s.tr[i][k],{ph:'解答',s:'flex:1;'+OL}):`<div class="n" style="flex:1;min-width:0;text-align:right;padding:0 6px;min-height:22px">${fm(r[k])}</div>`;
h=`<div style="font-size:14px"><div class="g" style="padding:2px 6px 6px;font-size:12px">勘定科目<div style="display:flex;gap:6px;margin-top:2px"><span style="flex:1;text-align:right">借方</span><span style="flex:1;text-align:right">貸方</span></div></div>`+t.rows.map((r,i)=>`<div style="padding:5px 0;border-bottom:1px solid var(--ln)">${acc(r,i)}<div style="display:flex;gap:6px;margin-top:2px">${amt(r,i,'d')}${amt(r,i,'c')}</div></div>`).join('')+(t.sum?`<div style="padding:5px 0"><div style="padding:0 6px">合計</div><div style="display:flex;gap:6px;margin-top:2px"><div class="n" style="flex:1;text-align:right;padding:0 6px">${fm(sumOf(t.rows,'d'))}</div><div class="n" style="flex:1;text-align:right;padding:0 6px">${fm(sumOf(t.rows,'c'))}</div></div></div>`:'')+'</div>'}
if(a.t=='t'){const col=(k,rs,lb,left)=>`<div style="flex:1;min-width:0;padding:8px ${left?'8px 0 0':'0 0 8px'};${left?'border-right:1.5px solid var(--lt)':''}"><div class="g" style="margin-bottom:6px">${lb}</div>`+rs.map((r,i)=>`<div style="display:grid;gap:4px;margin-bottom:8px">${P(`${B}.t${k}.${i}.a`,r.a,{ac:1,ph:'相手科目',s:'font-size:13px;height:40px;padding:0 10px'})}${CALCB(`${B}.t${k}.${i}.v`,r.v,{s:'height:40px;padding:0 10px;font-size:14px'})}</div>`).join('')+`<button data-a="aadd" data-i="${B}.t${k}" class="lk">＋ 行を追加</button></div>`;
h=`<div style="text-align:center;font-weight:700;font-size:16px;padding-bottom:8px;border-bottom:1.5px solid var(--lt)">${esc(a.ta)}</div><div style="display:flex">${col('d',s.td,'借方',1)}${col('c',s.tc,'貸方',0)}</div>`}
return{h,lbl}}
function solve(){const q=S.q,l=S.pv?null:fq(q.id),n=q.parts.length;let h='',lbl='解答';
const cr=l?`${esc(l.m.n)} ＞ ${esc(l.u.n)} ・ ${l.u.qs.findIndex(x=>x.id==q.id)+1} / ${l.u.qs.length}`:'プレビュー';
const top=`<div style="line-height:1.7;font-size:15px;white-space:pre-wrap">${esc(q.tx)}</div>`+q.mats.map(matHtml).join('');
if(S.done){h=resHtml();lbl='結果'}
else{const rs=q.parts.map((a,i)=>solPart(a,S.ps[i],i));
if(n==1){h=hdRow(q.parts[0],0,1)+rs[0].h;lbl=rs[0].lbl}else h=rs.map((r,i)=>`<div style="margin-bottom:22px">${hdRow(q.parts[i],i,n)}${r.h}</div>`).join('')}
const nx=l?(l.u.qs[l.u.qs.findIndex(x=>x.id==q.id)+1]):null;
const bar=S.done?`<button data-a="again" class="bt">もう一度</button>${S.pv?'':`<button data-a="next" class="bt pr">${nx?'次の問題へ':'問題一覧へ'}</button>`}`:`<button data-a="chk" class="bt pr">答え合わせ</button>`;
return `<div class="sh2"><button data-a="back" class="ic" aria-label="戻る">‹</button><div style="flex:1;min-width:0"><div style="font-weight:700;font-size:17px;overflow:hidden;text-overflow:ellipsis;white-space:nowrap">${esc(q.n)||'問題'}</div><div class="g" style="font-size:11px;overflow:hidden;text-overflow:ellipsis;white-space:nowrap">${cr}</div></div><div id="qt" class="n" style="font-size:15px;white-space:nowrap"></div></div>
<div id="pt" class="pn" style="flex:0 1 auto;padding:4px 24px 14px">${top}</div><div class="hd2"><i></i><span class="hl">${lbl}</span></div><div id="pb" class="pn" style="flex:1 0 38%;background:var(--pn);padding:14px 24px 12px">${h}</div><div class="bq">${bar}</div>`}














/* ---- シート ---- */
const xT=()=>allQ().filter(x=>!x.q.ex).map(x=>x.q);
const mTx=m=>m.t=='text'?(m.x||''):m.t=='trial'?'勘定科目 / 借方 / 貸方\n'+m.rows.map(r=>[r.a,r.d,r.c].join(' / ')).join('\n')+(m.unit?'（単位：'+m.unit+'）':''):m.t=='t'?'勘定科目：'+m.a+'\n借方：'+m.d.map(r=>r.a+' '+r.v).join('、')+'\n貸方：'+m.c.map(r=>r.a+' '+r.v).join('、'):m.cells.slice(0,m.nr).map(r=>r.slice(0,m.nc).join(' | ')).join('\n');
const aTx=a=>{const u=a.unit||'円';if(a.t=='journal')return '仕訳　借方：'+a.j.d.map(r=>r.a+' '+r.v).join('、')+'　貸方：'+a.j.c.map(r=>r.a+' '+r.v).join('、');if(a.t=='number')return '数値　'+a.num+u;if(a.t=='choice')return '選択　正解：'+a.opts.filter(o=>o.ok).map(o=>o.x).join('、');if(a.t=='t')return 'T字表　勘定科目：'+a.ta+'　借方：'+a.td.map(r=>r.a+' '+r.v).join('、')+'　貸方：'+a.tc.map(r=>r.a+' '+r.v).join('、');return '試算表　'+a.tr.rows.map(r=>[r.a,r.d,r.c].join(' / ')).join('；')};
const xPrompt=()=>{const L=xT().slice(0,10);return `あなたは税理士試験（簿記論）の解説者です。次の${L.length}問について、それぞれ解説を作ってください。

【書き方】
・分類が「基本」の問題：2〜3文で、要点だけ。何をどの勘定で処理するか、答えの根拠だけを書く。背景説明や別解は不要。
・分類が「応用」の問題：最初に計算に必要な数字を一覧で整理し、次に手順を1ステップずつ、各ステップで何を求めているかを添えて示す。ゆっくり丁寧に。手順は【STEP1】【STEP2】のように、【STEPn】（nは1からの数字。隅付き括弧も含めてこのとおりに書く）の見出しで区切る。\n・文体は「だ・である調」にする。詳しさは落とさず、言い回しを短くして文字数を減らす（前置き・まとめ・繰り返しは書かない）。
・答えにそのまま使う数字（最終的な答えの数値や、答えの欄にそのまま入る金額）だけを、**でくくる（例：**32,500**円）。くくるのは答えに直接使う数字だけにする。\n・**以外の装飾の記号（#、*、- など）は使わず、改行と空行だけで読みやすく書く。用語・勘定科目名は問題文と答えのとおりにする。

【返答の形式】
コード枠の中に、次の形のJSONだけを書いてください。キーは各問題のIDをそのまま、値は解説の文章です（改行は\\nで表す）。
{"ID": "解説の文章"}

【問題】
`+L.map(q=>`--- ID: ${q.id} ／ 分類: ${q.lv||'基本'} ／ 問題名: ${q.n}\n問題文: ${q.tx}\n`+q.mats.map(m=>`資料（${m.h||MF[m.t]}）:\n${mTx(m)}\n`).join('')+q.parts.map((a,i)=>`答え${q.parts.length>1?i+1:''}: ${aTx(a)}`).join('\n')).join('\n\n')};
const xParse=()=>{const t=XB.v.trim();if(!t)return{n:0,m:{},e:''};const s=t.indexOf('{'),e=t.lastIndexOf('}');let o;try{o=JSON.parse(t.slice(s,e+1))}catch(x){return{n:0,m:{},e:'読み込めませんでした。コード枠の中身（{ から } まで）全体を貼り付けてください'}}const ids=new Map(allQ().map(x=>[x.q.id,x.q])),m={};for(const k in o)if(ids.has(k)&&!ids.get(k).ex&&typeof o[k]=='string'&&o[k].trim())m[k]=o[k].trim();const n=Object.keys(m).length;return{n,m,e:n?'':'取り込める問題が見つかりませんでした（すでに解説がある問題は上書きしません）'}};
/* ---- 写真・PDF取り込み（v0.6.0） ---- */
const IMP=`あなたは簿記（税理士試験・簿記論）の問題集を読み取るアシスタントです。添付の写真またはPDFに写っている問題を、すべて、問題ごとに分けて、次のJSON形式だけで返してください。説明文は付けず、コード枠の中にJSONだけを書いてください。

{
  "問題": [
    {
      "問題名": "1-1 原価率(1)",
      "分類": "基本",
      "目安時間": 3,
      "問題文": "…",
      "資料": [
        {"種類": "文章", "見出し": "資料", "本文": "…"},
        {"種類": "試算表", "見出し": "決算整理前残高試算表", "単位": "円", "行": [{"科目": "繰越商品", "借方": 8620, "貸方": null}]},
        {"種類": "T字勘定", "見出し": "", "科目": "仕入", "借方": [{"科目": "買掛金", "金額": 1000}], "貸方": [{"科目": "損益", "金額": 1000}]},
        {"種類": "表", "見出し": "", "行": [["見出し1", "見出し2"], ["…", "…"]]}
      ],
      "解答欄": [
        {"形式": "仕訳", "見出し": "(1)", "借方": [{"科目": "仕入", "金額": 450000}], "貸方": [{"科目": "買掛金", "金額": 450000}]},
        {"形式": "数値", "見出し": "売上原価", "単位": "円", "正解": null},
        {"形式": "選択", "複数選択": false, "選択肢": [{"文": "…", "正解": false}]},
        {"形式": "T字勘定", "見出し": "", "科目": "仕入", "借方": [{"科目": "…", "金額": null}], "貸方": [{"科目": "…", "金額": null}]},
        {"形式": "試算表", "単位": "円", "行": [{"科目": "…", "借方": null, "貸方": null, "空欄": ["借方"]}]}
      ],
      "途中で切れている": false
    }
  ]
}

【ルール】
・問題に(1)(2)などの小問がある場合は、小問ごとに別の問題に分け、問題名は「問題番号-小問番号 タイトル」にする（例：「1-1 原価率(1)」「1-2 原価率(2)」）。共通の資料は、分けた各問題に同じ内容をそれぞれ入れる。
・1枚に複数の問題があるときも、問題ごとに分ける。
・目安時間は分の整数。全体の目安時間を小問の数で割り、端数は切り上げる（例：8分で3問なら、1問3分）。書かれていなければ null。
・分類は「基本」か「応用」。「基礎」と書かれていれば「基本」にする。書かれていなければ null。
・資料の見出しは、隅付き括弧【】を付けない（「【資料】」は「資料」）。
・答えが写っていない場合は、金額や正解を null、選択肢の正解を false にする。推測で埋めない。
・読み取れない部分は空欄（空の文字）にして、推測で埋めない。
・金額・数値は、カンマや「円」を付けず、数字だけにする。
・試算表の解答欄は、解答者が記入する欄を「空欄」に挙げる（"科目"、"借方"、"貸方" のうち該当するもの）。
・ページの端で切れている問題は、「途中で切れている」を true にする。
・ページ番号が写っていれば、番号順に読み取る。`;
const imSt=v=>v==null?'':String(v),imNz=v=>v==null?'':String(v).replace(/[,，円\s]/g,''),imH=h=>imSt(h).replace(/[【】]/g,'').trim();
const imRows=(l,k)=>{const r=(Array.isArray(l)?l:[]).map(x=>({a:imSt(x&&x['科目']).trim(),v:imNz(x&&x['金額'])}));return r.length?r:rows(k||1)};
function imMat(m){const k=m&&m['種類'],h=imH(m&&m['見出し']);
if(k=='文章')return {t:'text',x:imSt(m['本文']),...(h?{h}:{})};
if(k=='試算表')return {t:'trial',h,unit:m['単位']==null?'円':imSt(m['単位']),rows:(Array.isArray(m['行'])&&m['行'].length?m['行']:[{}]).map(r=>({a:imSt(r['科目']).trim(),d:imNz(r['借方']),c:imNz(r['貸方'])})),sum:false};
if(k=='T字勘定')return {t:'t',h,a:imSt(m['科目']).trim(),d:imRows(m['借方']),c:imRows(m['貸方']),sum:false};
if(k=='表'){const R=(Array.isArray(m['行'])?m['行']:[]).map(r=>(Array.isArray(r)?r:[r]).map(imSt)),nc=Math.max(1,...R.map(r=>r.length));return {t:'table',h,hd:true,nc,nr:Math.max(1,R.length),cells:R.map(r=>r.concat(Array(nc-r.length).fill('')))}}
return null}
function imAns(a){const f=a&&a['形式'],h=imH(a&&a['見出し']),b={...blankAns(),h};
if(f=='仕訳')return {...b,t:'journal',j:{d:imRows(a['借方']),c:imRows(a['貸方'])}};
if(f=='数値')return {...b,t:'number',num:imNz(a['正解']),unit:a['単位']==null?'円':imSt(a['単位'])};
if(f=='選択'){const o=(Array.isArray(a['選択肢'])?a['選択肢']:[]).map(x=>({x:imSt(x&&x['文']),ok:!!(x&&x['正解'])}));return {...b,t:'choice',multi:!!a['複数選択'],opts:o.length?o:blankAns().opts}}
if(f=='T字勘定')return {...b,t:'t',ta:imSt(a['科目']).trim(),td:imRows(a['借方'],2),tc:imRows(a['貸方'])};
if(f=='試算表')return {...b,t:'trial',tr:{sum:false,unit:a['単位']==null?'円':imSt(a['単位']),rows:(Array.isArray(a['行'])&&a['行'].length?a['行']:[{}]).map(r=>{const e=Array.isArray(r['空欄'])?r['空欄']:[];return {a:imSt(r['科目']).trim(),d:imNz(r['借方']),c:imNz(r['貸方']),aa:e.includes('科目'),ad:e.includes('借方'),ac:e.includes('貸方')}})}};
return null}
const imDesc=q=>{const c={};q.parts.forEach(a=>{const n={journal:'仕訳',number:'数値',choice:'選択',t:'T字表',trial:'試算表'}[a.t];c[n]=(c[n]||0)+1});return '解答欄 '+Object.entries(c).map(([k,v])=>k+'×'+v).join('・')+' ・ '+(q.mats.length?'資料'+q.mats.length+'件':'資料なし')};
function imParse(){const t=IM.v,i=t.indexOf('{'),j=t.lastIndexOf('}');if(!t.trim())return {n:0,e:''};if(i<0||j<i)return {n:0,e:'{ から } までの内容が見つかりません'};
let o;try{o=JSON.parse(t.slice(i,j+1))}catch(x){return {n:0,e:'JSONの形が正しくありません'}}
if(!o||!Array.isArray(o['問題'])||!o['問題'].length)return {n:0,e:'「問題」の一覧が見つかりません'};
const items=[];for(let k=0;k<o['問題'].length;k++){const r=o['問題'][k],w=`${k+1}件目の問題`;if(!r||typeof r!='object')return {n:0,e:w+'が読み取れません'};
const ms=[],ps=[];
if(r['資料']!=null&&!Array.isArray(r['資料']))return {n:0,e:`読み込めなかった場所：${w}の「資料」`};
for(let x=0;x<(r['資料']||[]).length;x++){const m=imMat(r['資料'][x]);if(!m)return {n:0,e:`読み込めなかった場所：${w}の「資料」の${x+1}つ目（種類が読み取れません）`};ms.push(m)}
if(r['解答欄']!=null&&!Array.isArray(r['解答欄']))return {n:0,e:`読み込めなかった場所：${w}の「解答欄」`};
for(let x=0;x<(r['解答欄']||[]).length;x++){const a=imAns(r['解答欄'][x]);if(!a)return {n:0,e:`読み込めなかった場所：${w}の「解答欄」の${x+1}つ目（形式が読み取れません）`};ps.push(a)}
if(!ps.length)ps.push(blankAns());
const lv0=imSt(r['分類']).trim(),lv=lv0=='応用'?'応用':lv0=='基本'||lv0=='基礎'?'基本':'',tg=+r['目安時間']>0?String(Math.ceil(+r['目安時間'])):'';
const q={id:uid(),n:imSt(r['問題名']).trim(),lv,tg,tx:imSt(r['問題文']),mats:ms,parts:ps,ex:''};
items.push({q,cut:r['途中で切れている']===true,sel:r['途中で切れている']!==true})}
return {n:items.length,cut:items.filter(x=>x.cut).length,items}}
const imUs=()=>D.tree.flatMap(m=>m.us.map(u=>[u.id,m.n+' ＞ '+u.n]));
const ansMiss=a=>a.t=='journal'?[...a.j.d,...a.j.c].some(r=>!r.a.trim()||!String(r.v).trim()):a.t=='number'?!String(a.num).trim():a.t=='choice'?!a.opts.some(o=>o.ok):a.t=='t'?!a.ta.trim()||[...a.td,...a.tc].some(r=>!r.a.trim()||!String(r.v).trim()):a.t=='trial'?!a.tr.rows.some(r=>r.aa||r.ad||r.ac):false;
const imTodo=q=>{const b=[];if(q.parts.some(ansMiss))b.push('答え未入力');if(IMD.cut[q.id])b.push('途中で切れている');return b};
function imdv(){const L=IMD.ids.map(id=>loc('q',id)).filter(Boolean).map(l=>l.o),td=L.filter(q=>imTodo(q).length),fl=IMD.f=='todo'?td:L.slice().sort((a,b)=>!!imTodo(b).length-!!imTodo(a).length),u=L[0]&&loc('q',L[0].id),un=u?(D.tree.find(m=>m.us.includes(u.u))||{n:''}).n+' ＞ '+u.u.n:'';
const sg=`<div class="sg" style="margin:12px 0 4px"><button data-a="imf" data-i="all" class="${IMD.f=='all'?'on':''}">すべて ${L.length}</button><button data-a="imf" data-i="todo" class="${IMD.f=='todo'?'on':''}">要確認 ${td.length}</button></div>`;
return `<div style="display:flex;align-items:center;justify-content:space-between;margin:0 0 4px"><h1 style="margin:0;font-size:22px">取り込み完了</h1><button data-a="imc" class="bl" style="height:44px;padding:0 4px">閉じる</button></div><div class="g" style="line-height:1.6">${L.length}問を ${esc(un)} に取り込みました。<br>「›」から各問題を開いて、内容を確認・修正できます。</div>${sg}<div class="g" style="font-size:12px;margin:8px 0 0">確認済み ${L.length-td.length} / ${L.length}問</div>`
+fl.map(q=>{const b=imTodo(q),d=!b.length,g=+q.tg;return `<button data-a="ied" data-i="${q.id}" style="display:flex;align-items:center;gap:12px;width:100%;min-height:76px;border-bottom:1px solid var(--ln);text-align:left;${d?'opacity:.6':''}"><span style="flex:none;width:22px;height:22px;border-radius:11px;${d?'background:rgba(74,222,128,.2);color:var(--gn);display:flex;align-items:center;justify-content:center;font-size:13px;font-weight:700':''}">${d?'✓':''}</span><span style="flex:1;min-width:0"><div class="ell" style="font-size:15px;font-weight:700">${esc(q.n||'（問題名なし）')}</div><div class="g" style="font-size:12px;margin-top:3px">${q.lv||'未設定'}${g?' ・ 目安 '+g+'分':''} ・ ${esc(imDesc(q).split(' ・ ')[0])}</div>${b.length?`<div style="margin-top:6px">${b.map(x=>`<span style="display:inline-block;font-size:11px;color:#f59e0b;border:1px solid #f59e0b;border-radius:6px;padding:1px 6px;margin-right:6px;white-space:nowrap">${x}</span>`).join('')}</div>`:''}</span><span class="g" style="font-size:20px;padding:0 4px">›</span></button>`}).join('')
+`<div class="g" style="font-size:12px;line-height:1.6;padding:12px 0">橙色の目印は、入力すると消えます。分類の「未設定」は目印にしません。あとで直す場合は、問題一覧（管理）の「…」から編集できます。</div><button data-a="imc" class="bt pr" style="margin:8px 0 24px">問題一覧へ</button>`}
const vEnd=()=>E&&E.from=='imd'?'imd':E&&E.fd&&D.drafts.length?'dr':'list';
function sheet(){let c='';const t=MT&&loc(MT.k,MT.id),nm=t?t.o.n:'';
if(sh=='menu')c=`<div style="font-weight:700;font-size:17px;margin-bottom:8px">${esc(nm)}</div>`+[['medit','編集'],['mmove','移動・並び替え'],['mdup','複製'],['mdel','削除']].map(([a,l])=>`<button data-a="${a}" class="it" ${a=='mdel'?'style="color:#f87171"':''}>${l}</button>`).join('')+`<button data-a="shx" class="it g">キャンセル</button>`;
if(sh=='move')c=`<div style="font-weight:700;font-size:17px;margin-bottom:8px">${esc(nm)}</div><button data-a="mu" class="it" ${t.i==0?'disabled style="opacity:.35"':''}>↑ 上へ移動</button><button data-a="md" class="it" ${t.i==t.a.length-1?'disabled style="opacity:.35"':''}>↓ 下へ移動</button><div class="g" style="margin-top:10px">同じ階層の中で順番を入れ替えます</div><button data-a="shx" class="bt pr" style="margin-top:16px">閉じる</button>`;
if(sh=='del')c=`<div style="font-weight:700;font-size:17px">「${esc(nm)}」を削除</div><div class="g" style="margin:10px 0 20px">${MT.k=='q'?'この問題':'この中の問題すべて'}と、解答履歴も削除されます。元には戻せません。</div><div style="display:flex;gap:12px"><button data-a="shx" class="bt">キャンセル</button><button data-a="mdel2" class="bt" style="background:#b91c1c;color:#fff">削除する</button></div>`;
if(sh=='name')c=`<div style="font-weight:700;font-size:17px;margin-bottom:12px">${{ren:'名前を変更',newm:'教材を追加',newu:'単元を追加'}[NM.mode]}</div><input data-p="NM.v" value="${esc(NM.v)}" placeholder="名前"><div style="display:flex;gap:12px;margin-top:20px"><button data-a="shx" class="bt">キャンセル</button><button data-a="nmok" class="bt pr">保存</button></div>`;
if(sh=='ptp'||sh=='padd'){const cu=sh=='ptp'?E.q.parts[E.pt].t:'';c=`<div style="display:flex;justify-content:space-between;align-items:center"><div style="font-weight:700;font-size:17px">${sh=='ptp'?'解答欄の形式':'追加する解答欄の形式'}</div><button data-a="shx" class="bl" style="height:44px;padding:0 4px">閉じる</button></div>`+PT.map(([k,t,d])=>`<button data-a="ptsel" data-i="${k}" class="it" style="padding:10px 0"><div style="display:flex;justify-content:space-between"><span>${t}</span><span class="bl">${k==cu?'✓':''}</span></div><div class="g" style="font-size:12px">${d}</div></button>`).join('')}
if(sh=='unit'){const cu=E.q.parts[E.pu].unit??'円';c=`<div style="display:flex;justify-content:space-between;align-items:center"><div style="font-weight:700;font-size:17px">単位を選ぶ</div><button data-a="shx" class="bl" style="height:44px;padding:0 4px">閉じる</button></div><div style="max-height:56vh;overflow-y:auto">`+UNITS.map(u=>`<button data-a="usel" data-i="${u}" class="it" style="display:flex;justify-content:space-between"><span>${u||'単位なし'}</span><span class="bl">${u===cu?'✓':''}</span></button>`).join('')+`</div><div style="display:flex;gap:8px;align-items:center;margin-top:10px"><input data-p="UI.uc" value="${esc(UI.uc||'')}" placeholder="その他（例: 人）"><button data-a="ucok" class="bt pr" style="flex:none;width:84px">決定</button></div>`}
if(sh=='dleave')c=`<div style="font-weight:700;font-size:17px">入力中の内容があります</div><div class="g" style="margin:8px 0 18px;line-height:1.7">下書きに残すと、あとで「問題一覧 ＞ 下書き」から続きを作れます。</div><button data-a="dkeep" class="bt pr" style="width:100%;margin-bottom:10px">下書きに残して戻る</button><button data-a="ddrop" class="bt" style="width:100%;color:#f87171;margin-bottom:6px">破棄して戻る</button><button data-a="shx" class="it" style="text-align:center;color:var(--gr)">編集を続ける</button>`;
if(sh=='dfull')c=`<div style="font-weight:700;font-size:17px">下書きがいっぱいです</div><div class="g" style="margin:10px 0 20px;line-height:1.7">下書きは${DMAX}件までです。新しい問題を作るには、不要な下書きを1件以上、削除してください。</div><div style="display:flex;gap:12px"><button data-a="shx" class="bt">閉じる</button><button data-a="dr" class="bt pr">下書きを開く</button></div>`;
if(sh=='ddc')c=`<div style="font-weight:700;font-size:17px">この下書きを削除しますか？</div><div class="g" style="margin:10px 0 20px">元には戻せません。</div><div style="display:flex;gap:12px"><button data-a="shx" class="bt">キャンセル</button><button data-a="ddy" class="bt" style="color:#f87171">削除</button></div>`;
if(sh=='pick')c=`<div style="font-weight:700;font-size:17px;margin-bottom:8px">資料の種類を選ぶ</div>`+[['text','資料','決算整理事項などを、文章で入れます'],['trial','決算整理前残高試算表','勘定科目と借方・貸方の残高を表で入れます'],['t','T字表','勘定ごとの借方・貸方を左右に並べます'],['table','表','行と列を自由に決めて入れます']].map(([k,t,d])=>`<button data-a="madd" data-i="${k}" class="it" style="padding:10px 0"><div>${t}</div><div class="g">${d}</div></button>`).join('')+`<button data-a="tpl" data-i="mat" class="it" style="color:var(--bl)">テンプレートから選ぶ ›</button><button data-a="shx" class="it g">キャンセル</button>`;
if(sh=='view')c=`<div style="display:flex;justify-content:space-between;align-items:center"><div style="font-weight:700;font-size:17px">問題と資料</div><button data-a="shx" class="bl" style="height:44px">閉じる</button></div><div style="line-height:1.7;font-size:15px;white-space:pre-wrap">${esc(E.q.tx)||'<span class="g">問題文はまだありません</span>'}</div>`+E.q.mats.map(matHtml).join('');
if(sh=='acc'){const cv=getP(AP),ce=!!(E&&(V=='edit'||V=='res')),ed=ce&&TE,gs=AG.map(g=>g[0]),ls=agl(AF),tg='<span style="font-size:11px;color:var(--bl);border:1px solid var(--bl);border-radius:8px;padding:0 6px;margin-left:8px">追加</span>';c=`<div style="display:flex;justify-content:space-between;align-items:center"><div style="font-weight:700;font-size:17px">${ed?'勘定科目を編集':'勘定科目を選ぶ'}</div><span style="display:flex;gap:10px">${ce&&!ed?'<button data-a="tex" class="bl" style="height:44px;padding:0 4px">編集</button>':''}<button data-a="${ed?'tex':'shx'}" class="bl" style="height:44px;padding:0 4px">${ed?'完了':'閉じる'}</button></span></div><div class="chs" style="display:flex;gap:8px;overflow-x:auto;margin:6px -24px 6px;padding:0 24px">${gs.map(g=>`<button data-a="afl" data-i="${g}" style="flex:none;height:34px;padding:0 14px;border-radius:17px;font-size:13px;background:${g==AF?'var(--bl)':'var(--ln)'};color:${g==AF?'var(--onb)':'inherit'}">${g}</button>`).join('')}</div><div style="height:min(400px,48vh);overflow-y:auto">${ls.map(x=>ed?`<div style="display:flex;justify-content:space-between;align-items:center;width:100%;min-height:48px;border-bottom:1px solid var(--ln);font-size:15px"><span>${esc(x.n)}${x.c?tg:''}</span>${x.c?`<button data-a="accd" data-j="${esc(x.n)}" style="height:34px;padding:0 14px;border-radius:17px;background:var(--ln);color:#f87171;font-size:13px">削除</button>`:''}</div>`:`<button data-a="accp" data-j="${esc(x.n)}" style="display:flex;justify-content:space-between;align-items:center;width:100%;min-height:48px;border-bottom:1px solid var(--ln);font-size:15px;text-align:left;color:${x.n==cv?'var(--bl)':'inherit'}"><span>${esc(x.n)}${x.c?tg:''}</span><span>${x.n==cv?'✓':''}</span></button>`).join('')}${ed?'':'<button data-a="accp" data-j="" class="it g" style="margin-top:6px">選択を解除</button>'}</div>${ce&&!ed?'<div style="border-top:1px solid var(--ln);margin-top:6px"><button data-a="aaa" class="it" style="color:var(--bl);border:0">＋ 勘定科目を追加</button></div>':''}`}
if(sh=='ig'){const stp=(i,t,d,x='')=>`<div style="display:flex;gap:12px;padding:12px 0;border-bottom:1px solid var(--ln)"><div style="flex:none;width:26px;height:26px;border-radius:13px;background:var(--ln);color:var(--bl);font-size:13px;font-weight:700;display:flex;align-items:center;justify-content:center">${i}</div><div style="flex:1;min-width:0"><div style="font-size:15px;font-weight:700">${t}</div><div class="g" style="font-size:13px;line-height:1.6;margin-top:2px">${d}</div>${x}</div></div>`;c=`<div style="display:flex;justify-content:space-between;align-items:center"><div style="font-weight:700;font-size:17px">写真・PDFから取り込む</div><button data-a="shx" class="bl" style="height:44px;padding:0 4px">閉じる</button></div>`+stp(1,'依頼文をコピー','Claudeに渡す「読み取りの指示」です。1枚に複数の問題があっても、問題ごとに分けて返してもらえます。',`<button data-a="imcp" class="bt pr" style="height:40px;width:auto;padding:0 18px;margin-top:10px;font-size:14px">依頼文をコピー</button>${IM.m?`<div style="color:var(--gn);font-size:13px;margin-top:8px">${IM.m}</div>`:''}`)+stp(2,'Claudeに写真・PDFと一緒に送る','Claudeアプリを開き、問題の写真かPDFを添付して、コピーした依頼文を貼り付けて送信します。真上から、影が入らないように撮ると読み間違いが減ります。')+stp(3,'返答をコピーして戻る','Claudeの返答（コード枠の中身）をコピーし、このアプリで貼り付けます。',`<button data-a="imp0" class="bt" style="height:40px;width:auto;padding:0 18px;margin-top:10px;font-size:14px">返答を貼り付けて取り込む</button>`)+`<div class="g" style="font-size:12px;line-height:1.6;padding:12px 0">取り込み前に、問題ごとに確認できます。答えが写っていない場合は空欄になります。</div>`}
if(sh=='ip'){const r=imParse();c=`<div style="display:flex;justify-content:space-between;align-items:center"><div style="font-weight:700;font-size:17px">返答を貼り付け</div><button data-a="shw" data-i="ig" class="bl" style="height:44px;padding:0 4px">戻る</button></div><div class="g" style="font-size:13px;line-height:1.6;margin:8px 0 10px">Claudeの返答を、ここに貼り付けます。</div><textarea data-p="IM.v" rows="9" placeholder="ここに貼り付け" style="font-size:12px;font-family:ui-monospace,Menlo,monospace">${esc(IM.v)}</textarea>`+(r.n?`<div style="margin-top:10px;font-size:14px"><span style="color:var(--gn);font-weight:700">✓</span> 問題${r.n}件を読み取りました${r.cut?`（${r.cut}件は途中で切れています）`:''}</div>`:'')+`<div style="display:flex;gap:12px;margin-top:16px"><button data-a="${IM.v?'imx':'impaste'}" class="bt">${IM.v?'消す':'貼り付け'}</button><button data-a="imok" class="bt pr" ${IM.v.trim()?'':'disabled style="opacity:.4"'}>確認へ</button></div>`}
if(sh=='ie')c=`<div style="display:flex;justify-content:space-between;align-items:center"><div style="font-weight:700;font-size:17px">読み込めませんでした</div><button data-a="shx" class="bl" style="height:44px;padding:0 4px">閉じる</button></div><div style="font-size:14px;line-height:1.7;margin:12px 0 6px">貼り付けた内容を読み込めませんでした。</div><div class="g" style="font-size:13px;line-height:1.7">Claudeの返答のうち、コード枠の中身（{ から } まで）全体をコピーして、もう一度貼り付けてください。</div>${IM.e?`<div style="font-size:13px;color:#f87171;line-height:1.6;margin-top:12px">${esc(IM.e)}</div>`:''}<button data-a="imp0" class="bt pr" style="margin-top:20px">もう一度貼り付ける</button>`;
if(sh=='ic'){const it=IM.items,n=it.filter(x=>x.sel).length,u=imUs().find(x=>x[0]==IM.u);c=`<div style="display:flex;justify-content:space-between;align-items:center"><div style="font-weight:700;font-size:17px">読み取り結果の確認</div><button data-a="imp0" class="bl" style="height:44px;padding:0 4px">戻る</button></div><button data-a="imu" style="display:flex;justify-content:space-between;align-items:center;width:100%;padding:10px 14px;border-radius:12px;background:var(--bg);margin-top:8px;text-align:left"><div><div class="g" style="font-size:12px">取り込み先（所属）</div><div style="font-size:14px;margin-top:2px">${esc(u?u[1]:'（選択してください）')}</div></div><span class="g">›</span></button><div class="g" style="font-size:13px;line-height:1.6;margin:12px 0 0">${it.length}件の問題を検出しました。取り込む問題にチェックを付けてください。</div><div style="max-height:min(380px,46vh);overflow-y:auto">${it.map((x,k)=>`<button data-a="imt" data-i="${k}" style="display:flex;align-items:center;gap:12px;width:100%;min-height:72px;border-bottom:1px solid var(--ln);text-align:left;${x.cut&&!x.sel?'opacity:.6':''}"><span style="flex:none;width:24px;height:24px;box-sizing:border-box;border-radius:7px;${x.sel?'background:var(--bl);color:var(--onb);display:flex;align-items:center;justify-content:center;font-size:15px;font-weight:700':'border:2px solid var(--lt)'}">${x.sel?'✓':''}</span><span style="flex:1;min-width:0"><div style="font-size:15px;font-weight:700">${esc(x.q.n||'（問題名なし）')}<span class="g" style="font-weight:400;font-size:12px;margin-left:8px">${x.q.lv||'未設定'}${x.q.tg?' / '+x.q.tg+'分':''}</span></div><div class="g" style="font-size:12px;margin-top:3px">${esc(imDesc(x.q))}</div>${x.cut?'<div style="font-size:12px;color:#f87171;margin-top:3px">途中で切れています。'+(x.sel?'このまま取り込みます':'取り込み対象から外しています')+'</div>':''}</span></button>`).join('')}</div><div class="g" style="font-size:12px;line-height:1.6;padding:12px 0">取り込んだ問題は、問題編集画面で内容や答えを直せます。答えが写っていない場合は空欄です。</div><div style="display:flex;gap:12px"><button data-a="shx" class="bt">キャンセル</button><button data-a="imgo" class="bt pr" ${n&&u?'':'disabled style="opacity:.4"'}>${n}問を取り込む</button></div>`}
if(sh=='iu')c=`<div style="display:flex;justify-content:space-between;align-items:center"><div style="font-weight:700;font-size:17px">取り込み先を選ぶ</div><button data-a="shw" data-i="ic" class="bl" style="height:44px;padding:0 4px">戻る</button></div><div style="max-height:min(420px,52vh);overflow-y:auto;margin-top:6px">${imUs().map(([id,t])=>`<button data-a="imus" data-i="${id}" style="display:flex;align-items:center;gap:10px;width:100%;min-height:52px;border-bottom:1px solid var(--ln);text-align:left"><span style="flex:1;font-size:15px">${esc(t)}</span>${id==IM.u?'<span style="color:var(--bl);font-weight:700">✓</span>':''}</button>`).join('')}</div>`;
if(sh=='xg'){const n=xT().length,k=Math.min(n,10),stp=(i,t,d,x='')=>`<div style="display:flex;gap:12px;padding:12px 0;border-bottom:1px solid var(--ln)"><div style="flex:none;width:26px;height:26px;border-radius:13px;background:var(--ln);color:var(--bl);font-size:13px;font-weight:700;display:flex;align-items:center;justify-content:center">${i}</div><div style="flex:1;min-width:0"><div style="font-size:15px;font-weight:700">${t}</div><div class="g" style="font-size:13px;line-height:1.6;margin-top:2px">${d}</div>${x}</div></div>`;c=`<div style="display:flex;justify-content:space-between;align-items:center"><div style="font-weight:700;font-size:17px">解説をAIで入力</div><button data-a="shx" class="bl" style="height:44px;padding:0 4px">閉じる</button></div><div style="padding:10px 14px;border-radius:12px;background:var(--bg);margin-top:8px;font-size:14px;line-height:1.6">解説が未入力の問題 <b>${n}問</b><div class="g" style="font-size:12px;margin-top:2px">すでに解説がある問題は含みません。</div></div>`+(n?stp(1,'依頼文をコピー','未入力の問題の問題文・資料・答えをまとめた文章です。10問を超える場合は、10問ずつに分かれます。',`<button data-a="xcp" class="bt pr" style="height:40px;width:auto;padding:0 18px;margin-top:10px;font-size:14px">依頼文をコピー（${k}問分）</button>${XB.m?`<div style="color:var(--gn);font-size:13px;margin-top:8px">${XB.m}</div>`:''}`)+stp(2,'Claudeに送る','Claudeアプリで依頼文を貼り付けて送信します。')+stp(3,'返答をコピーして戻る','Claudeの返答（コード枠の中身）をコピーし、このアプリで貼り付けます。',`<button data-a="xpo" class="bt" style="height:40px;width:auto;padding:0 18px;margin-top:10px;font-size:14px">返答を貼り付けて取り込む</button>`):`<div class="g" style="padding:20px 0">未入力の問題はありません</div>`)+`<div style="height:12px"></div>`}
if(sh=='xp'){const r=xParse();c=`<div style="display:flex;justify-content:space-between;align-items:center"><div style="font-weight:700;font-size:17px">返答を貼り付け</div><button data-a="xg" class="bl" style="height:44px;padding:0 4px">戻る</button></div><div class="g" style="font-size:13px;line-height:1.6;margin:8px 0 10px">Claudeの返答のコード枠の中身を、ここに貼り付けます。</div><textarea data-p="XB.v" rows="9" placeholder="ここに貼り付け" style="font-size:12px;font-family:ui-monospace,Menlo,monospace">${esc(XB.v)}</textarea>`+(r.n?`<div style="margin-top:10px;font-size:14px"><span style="color:var(--gn);font-weight:700">✓</span> ${r.n}問分の解説を読み取りました</div>`:XB.v.trim()&&r.e?`<div style="margin-top:10px;font-size:13px;color:var(--rd,#f87171);line-height:1.6">${r.e}</div>`:'')+`<div style="display:flex;gap:12px;margin-top:16px"><button data-a="xpaste" class="bt">${XB.v?'貼り付け直す':'貼り付け'}</button><button data-a="xok" class="bt pr" ${r.n?'':'disabled style="opacity:.4"'}>${r.n?r.n+'問を確認':'確認へ'}</button></div>`}
if(sh=='xc'){const r=xParse(),qs=allQ().filter(x=>r.m[x.q.id]);c=`<div style="display:flex;justify-content:space-between;align-items:center"><div style="font-weight:700;font-size:17px">解説の取り込み確認</div><button data-a="xp0" class="bl" style="height:44px;padding:0 4px">戻る</button></div><div class="g" style="font-size:13px;line-height:1.6;margin:8px 0 2px">${r.n}問の解説を取り込みます。すでに解説がある問題は上書きしません。</div><div style="max-height:min(360px,44vh);overflow-y:auto">${qs.map(x=>`<div style="padding:12px 0;border-bottom:1px solid var(--ln)"><div style="font-size:14px;font-weight:700">${esc(x.q.n)}</div><div class="g ell" style="font-size:12px;margin-top:3px">${esc(r.m[x.q.id].split('\n')[0])}</div></div>`).join('')}</div><div style="display:flex;gap:12px;margin-top:14px"><button data-a="shx" class="bt">キャンセル</button><button data-a="xapply" class="bt pr">取り込む</button></div>`}
if(sh=='accA')c=`<div style="display:flex;justify-content:space-between;align-items:center"><div style="font-weight:700;font-size:17px">勘定科目を追加</div><button data-a="acb" class="bl" style="height:44px;padding:0 4px">キャンセル</button></div><div class="g" style="margin:10px 0 6px">名称</div><input data-p="AN.n" value="${esc(AN.n)}" placeholder="例：貯蔵品"><div class="g" style="margin:16px 0 8px">区分</div><div style="display:flex;gap:8px;flex-wrap:wrap">${AG.map(g=>g[0]).map(g=>`<button data-a="ang" data-i="${g}" style="height:34px;padding:0 14px;border-radius:17px;font-size:13px;background:${g==AN.g?'var(--bl)':'var(--ln)'};color:${g==AN.g?'var(--onb)':'inherit'}">${g}</button>`).join('')}</div>${AN.e?`<div style="color:#f87171;margin-top:10px;font-size:13px">${AN.e}</div>`:''}<button data-a="aok" class="bt pr" style="margin-top:20px">追加</button>`;
if(sh=='tpl'){const k=TK,L=D.tpl[k],tx=k=='tx',ti=tx?'問題文テンプレート':'資料テンプレート',TT={text:'文章',trial:'試算表',t:'T字表',table:'表'},sm=m=>m.t=='trial'?m.rows.length+'行':m.t=='t'?Math.max(m.d.length,m.c.length)+'行':m.t=='table'?m.nr+'行×'+m.nc+'列':(m.x||'').length+'文字',can=tx&&E&&E.q.tx.trim();c=`<div style="display:flex;justify-content:space-between;align-items:center"><div style="font-weight:700;font-size:17px">${TE?ti+'を編集':ti}</div><span style="display:flex;gap:10px">${!TE&&L.length?'<button data-a="tex" class="bl" style="height:44px;padding:0 4px">編集</button>':''}<button data-a="${TE?'tex':'shx'}" class="bl" style="height:44px;padding:0 4px">${TE?'完了':'閉じる'}</button></span></div><div style="max-height:min(380px,46vh);overflow-y:auto;margin-top:6px">${L.length?L.map(t=>{const sub=tx?esc(t.x.replace(/\s+/g,' ')):esc((t.m.h||MF[t.m.t])+' ・ '+sm(t.m)),tag=tx?'':`<span style="flex:none;width:52px;text-align:center;font-size:11px;color:var(--bl);border:1px solid var(--bl);border-radius:8px;padding:2px 0">${TT[t.m.t]}</span>`,body=`<span style="display:flex;flex-direction:column;min-width:0;flex:1;gap:2px"><span class="ell" style="font-size:15px">${esc(t.n)}</span><span class="ell g" style="font-size:12px">${sub}</span></span>`;return TE?`<div style="display:flex;align-items:center;gap:10px;min-height:56px;border-bottom:1px solid var(--ln)">${tag}${body}<button data-a="trn" data-i="${t.id}" aria-label="名前を変更" style="flex:none;width:34px;height:34px;color:var(--bl)"><svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 20h9"/><path d="M16.5 3.5a2.1 2.1 0 013 3L7 19l-4 1 1-4z"/></svg></button><button data-a="tdl" data-i="${t.id}" style="flex:none;height:34px;padding:0 14px;border-radius:17px;background:var(--ln);color:#f87171;font-size:13px">削除</button></div>`:`<button data-a="tpu" data-i="${t.id}" style="display:flex;align-items:center;gap:10px;width:100%;min-height:56px;border-bottom:1px solid var(--ln);text-align:left">${tag}${body}<span class="g" style="flex:none">›</span></button>`}).join(''):`<div class="g" style="padding:22px 0;line-height:1.7">${tx?'テンプレートはまだありません':'テンプレートはまだありません。資料編集画面の「この資料をテンプレートに保存」で追加できます'}</div>`}</div>${tx&&!TE?`<div style="border-top:1px solid var(--ln);margin-top:6px"><button data-a="tsv" class="it" ${can?'':'disabled'} style="color:var(--bl);border:0;${can?'':'opacity:.35'}">＋ 今の問題文をテンプレートに保存</button></div>`:''}`}
if(sh=='tplS')c=`<div style="display:flex;justify-content:space-between;align-items:center"><div style="font-weight:700;font-size:17px">${TS.k=='tx'?'問題文':'資料'}をテンプレートに保存</div><button data-a="tsc" class="bl" style="height:44px;padding:0 4px">キャンセル</button></div><div class="g" style="margin:10px 0 6px">テンプレート名</div><input data-p="TS.v" value="${esc(TS.v)}" placeholder="例：決算整理事項（標準）"><button data-a="tsok" class="bt pr" style="margin-top:20px">保存</button>`;
if(sh=='tplR')c=`<div style="display:flex;justify-content:space-between;align-items:center"><div style="font-weight:700;font-size:17px">名前を変更</div><button data-a="trc" class="bl" style="height:44px;padding:0 4px">キャンセル</button></div><input data-p="TR.v" value="${esc(TR.v)}" placeholder="テンプレート名" style="margin-top:10px"><button data-a="trok" class="bt pr" style="margin-top:20px">保存</button>`;
if(sh=='mdr'){const m=E.q.mats[ri];c=`<div style="font-weight:700;font-size:17px">「${esc(m.h||MF[m.t])}」を削除</div><div class="g" style="margin:10px 0 20px">この資料を削除します。元には戻せません。</div><div style="display:flex;gap:12px"><button data-a="shx" class="bt">キャンセル</button><button data-a="mdr2" class="bt" style="color:#f87171">削除</button></div>`}
if(sh=='calc')c=calcSheet();
if(sh=='goal')c=`<div style="display:flex;justify-content:space-between;align-items:center"><div style="font-weight:700;font-size:17px">学習時間の目標</div><button data-a="shx" class="bl" style="height:44px;padding:0 4px">閉じる</button></div><div class="dial"><div class="db"></div><div class="dc" id="dh"><div class="sp"></div>${[...Array(13).keys()].map(h=>`<div><b>${h}</b> 時間</div>`).join('')}<div class="sp"></div></div><div class="dc" id="dm"><div class="sp"></div>${[0,30].map(m=>`<div><b>${m}</b> 分</div>`).join('')}<div class="sp"></div></div></div><button data-a="gok" class="bt pr" style="margin-top:20px">決定</button>`;
if(sh=='dinfo'){const o='<svg width="12" height="12" viewBox="0 0 12 12" style="vertical-align:-1px;margin-right:2px"><circle cx="6" cy="6" r="4.8" fill="none" stroke="currentColor" stroke-width="1"/></svg>',x='<svg width="12" height="12" viewBox="0 0 12 12" style="vertical-align:-1px"><path d="M1.5 1.5l9 9M10.5 1.5l-9 9" stroke="currentColor" stroke-width="1" fill="none"/></svg>';return `<div class="ov" data-a="shx"></div><div style="position:fixed;left:24px;right:24px;top:18%;background:var(--sf);border-radius:20px;padding:24px;z-index:6;max-width:520px;margin:0 auto"><div style="font-weight:700;font-size:17px">定着度の計算</div><div class="g" style="margin-top:10px;font-size:14px;line-height:1.7">直近4回の正答率 × 時間係数。最後に解いてから日数が経つほど下がります。</div><div style="margin-top:12px;font-size:14px">${[['3日以内','×100%'],['7日以内','×90%'],['14日以内','×75%'],['30日以内','×60%'],['31日以上','×40%']].map(r=>`<div style="display:flex;justify-content:space-between;padding:6px 0;border-bottom:1px solid var(--ln)"><span>${r[0]}</span><span class="n">${r[1]}</span></div>`).join('')}</div><div class="g" style="margin-top:12px;font-size:13px;line-height:1.7">例：直近4回が3${o}1${x}（75%）で、12日前に解いた問題は 75% × 75% ≒ 56%。1回も解いていない問題は0%です。単元・教材は、配下の問題の平均です。</div><div style="margin-top:10px;font-size:13px"><span style="color:var(--gn)">●</span>80%以上 　<span style="color:var(--bl)">●</span>60〜79% 　<span style="color:#f87171">●</span>60%未満</div><button data-a="shx" class="bt pr" style="margin-top:20px;height:48px">閉じる</button></div>`}
if(sh=='cfl'&&CF)return `<div class="ov" data-a="shx"></div><div style="position:fixed;left:24px;right:24px;top:30%;background:var(--sf);border-radius:20px;padding:24px;z-index:6;max-width:520px;margin:0 auto"><div style="font-weight:700;font-size:17px;line-height:1.5">別の端末のバックアップが新しくなっています</div><div class="g" style="margin-top:8px;font-size:14px;line-height:1.6">${CF.t?fmtT(CF.t)+' の':''}バックアップ${CF.v||''}があります。このまま保存すると、そのバックアップは上書きされます。</div><div style="display:flex;flex-direction:column;gap:10px;margin-top:22px"><button data-a="cfr" class="bt pr" style="height:50px">GitHubから復元</button><button data-a="cfo" class="bt" style="height:50px;color:#f87171">上書きして保存</button><button data-a="shx" class="lk" style="height:50px;color:var(--gr);font-size:15px">キャンセル</button></div></div>`;
if(sh=='rest'&&GR){const f=GR.src=='file';return `<div class="ov" data-a="shx"></div><div style="position:fixed;left:24px;right:24px;top:36%;background:var(--sf);border-radius:20px;padding:24px;z-index:6;max-width:520px;margin:0 auto"><div style="font-weight:700;font-size:17px">${f?'ファイルから読み込みますか？':'GitHubから復元しますか？'}</div><div class="g" style="margin-top:10px;font-size:14px;line-height:1.6">${fmtT(GR.t)} ${f?'のファイル':'のバックアップ'}${GR.v||''}${f?'を読み込みます':'を復元します'}。現在のデータは上書きされます。</div><div style="display:flex;gap:12px;margin-top:24px"><button data-a="shx" class="bt" style="height:48px">キャンセル</button><button data-a="rest2" class="bt" style="height:48px;color:#f87171">${f?'読み込む':'復元する'}</button></div></div>`}
if(sh=='leave')return `<div class="ov" data-a="shx"></div><div style="position:fixed;left:24px;right:24px;top:36%;background:var(--sf);border-radius:20px;padding:24px;z-index:6;max-width:520px;margin:0 auto"><div style="font-weight:700;font-size:17px">出題を終了しますか？</div><div class="g" style="margin-top:10px;font-size:14px;line-height:1.6">入力した解答は記録されません。</div><div style="display:flex;gap:12px;margin-top:24px"><button data-a="shx" class="bt" style="height:48px">続ける</button><button data-a="leave2" class="bt pr" style="height:48px">終了する</button></div></div>`;
if(sh=='rec'){const e=Math.floor(D.run.acc);c=`<div style="font-weight:700;font-size:17px;text-align:center">${e/3600|0}時間${e/60%60|0}分${e%60}秒を記録しますか？</div><div style="display:grid;gap:12px;margin-top:20px"><button data-a="recok" class="bt pr">記録する</button><button data-a="recno" class="bt" style="color:#f87171">記録せずホームへ</button><button data-a="rcx" class="bt">キャンセル（計測を再開）</button></div>`}
return `<div class="ov" data-a="${sh=='rec'?'rcx':'shx'}"></div><div class="sh${sh=='calc'?' cs':''}">${c}</div>`}
/* ---- 分析・学習時間目標(v0.4.0) ---- */
const MSD=864e5,gt=g=>{g=g||240;const h=g/60|0,m=g%60;return h?h+'時間'+(m?m+'分':''):m+'分'};
const dnum=t=>{const x=new Date(t-144e5);return Math.floor(Date.UTC(x.getFullYear(),x.getMonth(),x.getDate())/MSD)};
const dsince=t=>Math.max(0,dnum(Date.now())-dnum(t));
const dago=n=>n==0?'今日':n==1?'昨日':n+'日前';
const tco=n=>n<=3?1:n<=7?.9:n<=14?.75:n<=30?.6:.4;
const hsOf=id=>D.hs.filter(h=>h.q==id);
const r4=id=>{const h=hsOf(id).slice(-4);return h.length?h.filter(x=>x.ok).length/h.length:null};
const teiF=q=>{const h=hsOf(q.id);return h.length?r4(q.id)*tco(dsince(h[h.length-1].t)):0};
const rtF=q=>{const g=+q.tg;if(!g)return null;const h=hsOf(q.id);return h.length?h.reduce((a,x)=>a+x.sec/(g*60),0)/h.length:null};
const avg=a=>a.length?a.reduce((x,y)=>x+y,0)/a.length:null;
const pcn=v=>Math.round(v*100),col=v=>v>=80?'var(--gn)':v>=60?'var(--bl)':'#f87171';
const teiAvg=qs=>pcn(avg(qs.map(teiF))||0),rtAvg=qs=>{const v=avg(qs.map(rtF).filter(x=>x!=null));return v==null?null:pcn(v)};
const isOp=(id,lv)=>UI.op[id]??(lv==0);
const trow=(id,nm,qs,lv)=>{const pc=teiAvg(qs),rt=rtAvg(qs),c=col(pc),op=isOp(id,lv);return `<button data-a="aco" data-i="${id}" data-j="${lv}" class="ar" style="padding-left:${lv*18}px"><span class="g" style="width:14px;font-size:12px;flex:none">${op?'▾':'▸'}</span><div style="flex:1;min-width:0"><div class="ell" style="font-size:${lv?16:17}px;${lv?'':'font-weight:700'}">${esc(nm)}</div><div class="g" style="font-size:12px">目安比 ${rt==null?'–':rt+'%'}</div><div class="pb"><i style="width:${Math.min(100,pc)}%;background:${c}"></i></div></div><span class="tn" style="color:${c};font-weight:700;font-size:16px">${pc}%</span><span style="width:10px"></span></button>`};
const qrow=q=>{const h=hsOf(q.id).length,pc=pcn(teiF(q));return `<button data-a="aq" data-i="${q.id}" class="ar" style="padding-left:36px"><div class="ell" style="flex:1;font-size:15px">${esc(q.n)}</div>${h?`<span class="tn" style="color:${col(pc)};font-weight:700">${pc}%</span>`:'<span class="g" style="font-size:13px">未解答</span>'}<span class="g" style="width:10px;text-align:right">›</span></button>`};
function anU(){const qs=allQ().map(x=>x.q),ids=new Set(qs.map(q=>q.id)),n=D.hs.filter(h=>ids.has(h.q)).length,pc=teiAvg(qs),rt=rtAvg(qs),st=(l,v,c)=>`<div style="flex:1"><div class="g" style="font-size:12px">${l}</div><div class="tn" style="font-size:22px;font-weight:700;${c?'color:'+c:''}">${v}</div></div>`;
return `<div style="display:flex;margin:16px 0 8px">${st('解答数',n+'回')}${st('定着度',pc+'%',col(pc))}${st('目安比',rt==null?'–':rt+'%')}</div>`+(D.tree.length?D.tree.map(m=>{const mo=isOp(m.id,0);return trow(m.id,m.n,m.us.flatMap(u=>u.qs),0)+(mo?m.us.map(u=>trow(u.id,u.n,u.qs,1)+(isOp(u.id,1)?u.qs.map(qrow).join(''):'')).join(''):'')}).join(''):'<div class="g" style="margin-top:24px">問題がまだありません</div>')}
function anW(){const r=allQ().map(x=>({...x,h:hsOf(x.q.id)})).filter(x=>x.h.length&&r4(x.q.id)<.5).map(x=>{const ng=x.h.filter(y=>!y.ok);return{...x,ng:ng.length,ok:x.h.length-ng.length,lw:ng.length?ng[ng.length-1].t:0,ll:x.h[x.h.length-1].t}});
const rc=UI.wo=='r';r.sort((a,b)=>rc?b.lw-a.lw:b.ng-a.ng||b.lw-a.lw);
return seg('UI.wo',UI.wo,[['n','不正解が多い順'],['r','最近不正解の順']]).replace('class="sg"','class="sg" style="margin-top:12px"')+(r.length?r.map(x=>`<button data-a="aq" data-i="${x.q.id}" class="ar"><div style="flex:1;min-width:0"><div class="ell" style="font-weight:700;font-size:16px">${esc(x.q.n)}</div><div class="g ell" style="font-size:12px">${esc(x.m.n)} ＞ ${esc(x.u.n)}</div><div class="g" style="font-size:12px">${rc?'最後に不正解':'最後に解いた日'} ${dago(dsince(rc?x.lw:x.ll))}</div></div><div style="text-align:right;font-size:13px"><div style="color:#f87171">不正解 ${x.ng}回</div><div class="g">正解 ${x.ok}回</div></div><span class="g" style="width:10px;text-align:right">›</span></button>`).join(''):'<div class="g" style="margin-top:24px">苦手な問題はありません</div>')}
const dkey=x=>x.getFullYear()*1e4+(x.getMonth()+1)*100+x.getDate();
const dtot=arr=>{const m=arr.filter(s=>!s.q),q=arr.filter(s=>s.q),ms=m.reduce((a,s)=>a+s.sec,0),qs=q.reduce((a,s)=>a+s.sec,0);let qn=0;q.forEach(s=>{let ov=0;m.forEach(x=>{ov+=Math.max(0,Math.min(s.e,x.e)-Math.max(s.s,x.s))/1e3});qn+=Math.max(0,s.sec-ov)});return{m:ms,q:qs,t:ms+qn}};
const hmm=s=>{const m=Math.round(s/60);return (m/60|0)+':'+p(m%60)};
function anT(){const by={};D.ses.forEach(s=>{const k=dayKey(s.s);(by[k]=by[k]||[]).push(s)});const tp=+UI.tp||7,tg=(D.goal||240)/60,b=new Date(Date.now()-144e5),b0=new Date(b.getFullYear(),b.getMonth(),b.getDate()),hrs=k=>dtot(by[k]||[]).t/3600;let it=[];
if(tp==12){const mo=new Date(b0.getFullYear(),b0.getMonth(),b0.getDate()-(b0.getDay()+6)%7);for(let i=11;i>=0;i--){const st=new Date(mo.getFullYear(),mo.getMonth(),mo.getDate()-7*i);let h=0;for(let j=0;j<7;j++)h+=hrs(dkey(new Date(st.getFullYear(),st.getMonth(),st.getDate()+j)));it.push({k:0,l:(st.getMonth()+1)+'/'+st.getDate(),h})}}
else for(let i=tp-1;i>=0;i--){const x=new Date(b0.getFullYear(),b0.getMonth(),b0.getDate()-i),k=dkey(x);it.push({k,l:(x.getMonth()+1)+'/'+x.getDate(),h:hrs(k),d:x})}
const lim=tp==12?tg*7:tg,n=it.length,W=342,top=24,bs=168,mx=Math.max(lim*1.15,...it.map(x=>x.h),1),Y=h=>bs-h/mx*(bs-top),sl=W/n,bw=tp==7?26:tp==30?5:18,tot=it.reduce((a,x)=>a+x.h,0),sel=tp==12?0:(it.some(x=>x.k==UI.td)?UI.td:it[n-1].k);
let sv=`<svg viewBox="0 0 ${W} 200" width="100%" role="img" aria-label="学習時間のグラフ" font-size="11" fill="var(--gr)"><line x1="0" x2="${W}" y1="${bs}" y2="${bs}" stroke="var(--ln)"/>`;
it.forEach((x,i)=>{const cx=sl*i+sl/2,on=tp==12||x.k==sel;if(x.h>0)sv+=`<rect x="${cx-bw/2}" y="${Y(x.h)}" width="${bw}" height="${bs-Y(x.h)}" rx="${tp==30?1.5:3}" fill="${x.h>=lim?'var(--gn)':'var(--bl)'}" opacity="${on?1:.5}"/>`+(tp==7?`<text x="${cx}" y="${Y(x.h)-5}" text-anchor="middle">${x.h.toFixed(1)}</text>`:'');
const lb=tp==7||(n-1-i)%(tp==30?5:2)==0;if(lb){const s=tp!=12&&x.k==sel;if(s)sv+=`<rect x="${cx-20}" y="176" width="40" height="18" rx="9" fill="#2a2d35"/>`;sv+=`<text x="${cx}" y="189" text-anchor="middle" ${s?'fill="#fff"':''}>${x.l}</text>`}
if(tp!=12)sv+=`<rect data-a="atd" data-i="${x.k}" x="${sl*i}" y="0" width="${sl}" height="200" fill="transparent"/>`});
sv+=`<line x1="0" x2="${W}" y1="${Y(lim)}" y2="${Y(lim)}" stroke="var(--gr)" stroke-dasharray="4 4" opacity=".7"/></svg>`;
const av=tp==7?tot/7:tp==30?tot/30*7:tot/12,sm=(l,v,pd)=>`<div style="padding-left:${pd}px"><span class="g" style="font-size:13px">${l}</span> <span class="tn" style="font-size:20px;font-weight:700">${v.toFixed(1)}</span><span style="font-size:13px">時間</span></div>`;
let o=seg('UI.tp',UI.tp,[['7','7日'],['30','30日'],['12','12週']]).replace('class="sg"','class="sg" style="margin-top:10px"')+`<div style="display:flex;align-items:center;margin:16px 0 14px">${sm('合計',tot,0)}<span style="width:1px;height:28px;background:var(--ln);margin:0 14px 0 14px"></span>${sm(tp==7?'1日平均':'週平均',av,0)}</div><div class="g" style="font-size:12px">学習時間（時間）</div>${sv}`;
if(tp!=12){const ss=(by[sel]||[]).slice().sort((a,b)=>a.s-b.s),t=dtot(ss),dd=new Date(Math.floor(sel/1e4),Math.floor(sel/100)%100-1,sel%100),th=t.t/3600;
o+=`<div style="display:flex;align-items:baseline;gap:10px;margin:14px 0 6px;padding-top:10px;border-top:1px solid var(--ln)"><b>${dd.getMonth()+1}/${dd.getDate()}（${'日月火水木金土'[dd.getDay()]}）</b><span class="tn" style="font-weight:700;${th>=tg?'color:var(--gn)':''}">${th.toFixed(1)}時間</span><span class="g" style="flex:1;text-align:right;font-size:12px">計測 ${hmm(t.m)} ・ 問題 ${hmm(t.q)}</span></div><div class="dl">`+(ss.length?ss.map(s=>`<div style="display:flex;align-items:center;gap:12px;min-height:38px;padding-right:13px;border-bottom:1px solid var(--ln)"><span class="tn" style="display:flex;flex:none;font-size:14px"><span style="width:40px;text-align:right">${hm(s.s)}</span><span style="width:16px;text-align:center">–</span><span style="width:40px">${hm(s.e)}</span></span><span class="g ell" style="flex:1;min-width:0;font-size:13px">${s.q?esc(s.qn||''):''}</span><span class="g" style="font-size:12px;flex:none">${s.q?'問題':'計測'}</span><span class="tn" style="width:30px;text-align:right;font-weight:700;font-size:14px;flex:none">${hmm(s.sec)}</span></div>`).join(''):'<div class="g" style="margin-top:16px;font-size:13px">この日の記録はありません</div>')+'</div>'}
return o}
const an=()=>`<div${SK()}><h1 style="margin:0;font-size:28px">分析</h1></div>`+seg('UI.at',UI.at,[['u','単元'],['w','苦手'],['t','時間']]).replace('class="sg"','class="sg" style="margin-top:12px"')+(UI.at=='w'?anW():UI.at=='t'?anT():anU());
function aqv(){const x=fq(UI.aq);if(!x)return H('問題の履歴')+'<div class="g">問題が見つかりません</div>';const{m,u,q}=x,h=hsOf(q.id),pc=pcn(teiF(q)),c=col(pc),r=r4(q.id),rt=rtF(q),cd=(l,v)=>`<div style="flex:1;background:var(--sf);border-radius:14px;padding:12px 14px"><div class="g" style="font-size:12px">${l}</div><div class="tn" style="font-size:20px;font-weight:700;margin-top:2px">${v}</div></div>`,rv=h.slice().reverse();
return `<div style="display:flex;align-items:center;gap:8px;margin:0 0 16px -12px"><button data-a="back" class="ic" aria-label="戻る">‹</button><div style="flex:1;min-width:0"><div class="ell" style="font-size:20px;font-weight:700">${esc(q.n)}</div><div class="g ell" style="font-size:12px">${esc(m.n)} ＞ ${esc(u.n)}</div></div>${h.length?`<span class="tn" style="color:${c};font-size:21px;font-weight:700">${pc}%</span>`:'<span class="g" style="font-size:14px">未解答</span>'}<button data-a="dinfo" aria-label="定着度の説明" style="width:22px;height:22px;display:flex;align-items:center;justify-content:center;flex:none"><span style="width:16px;height:16px;border:1px solid var(--gr);border-radius:50%;color:var(--gr);font:italic 11px/14px serif;text-align:center">i</span></button></div>`
+`<div style="display:flex;gap:10px">${cd('解答回数',h.length+'回')}${cd('直近4回の正答率',r==null?'–':pcn(r)+'%')}</div><div style="display:flex;gap:10px;margin-top:10px">${cd('最後に解いた',h.length?dago(dsince(h[h.length-1].t)):'–')}${cd('解答時間÷目安時間',rt==null?'–':pcn(rt)+'%')}</div>`
+`<h2>解答履歴</h2>`+(rv.length?rv.map((y,i)=>`<div style="display:flex;align-items:center;min-height:44px;${i==4?'border-top:3px double #5a5e66':i?'border-top:1px solid var(--ln)':''}"><span class="tn g" style="flex:1">${fmtT(y.t).replace(/^(\d+)\/(\d+)/,(_,a,b)=>p(a)+'/'+p(b))}</span><b style="color:${y.ok?'var(--gn)':'#f87171'};margin-right:14px">${y.ok?'正解':'不正解'}</b><span class="tn" style="width:44px;text-align:right">${mm(y.sec)}</span></div>`).join(''):'<div class="g">まだ解答していません</div>')
+`<button data-a="aqs" class="bt pr" style="margin-top:24px">この問題を解く</button>`}
let gT=null;document.addEventListener('scroll',e=>{const t=e.target;if(!t||!t.classList||!t.classList.contains('dc'))return;const i=Math.round(t.scrollTop/48);if(t.id=='dh')UI.gh=Math.max(0,Math.min(12,i));else UI.gm=i>0?30:0;clearTimeout(gT);gT=setTimeout(()=>{const m=$('#dm');if(UI.gh==0&&UI.gm==0){UI.gm=30;m&&m.scrollTo({top:48,behavior:'smooth'})}else if(UI.gh==12&&UI.gm==30){UI.gm=0;m&&m.scrollTo({top:0,behavior:'smooth'})}},200)},true);
const dial0=()=>{const h=$('#dh'),m=$('#dm');if(h)h.scrollTop=UI.gh*48;if(m)m.scrollTop=UI.gm?48:0};

/* ---- 描画 ---- */
const VIEWS={imd:imdv,an,aq:aqv,dr:drv,home,watch,set,exam,bgm:bgmv,bk,ghs:ghsv,list,edit,res:resv,solve};
let bgId='',bgP=null,ytQ=[],ytBad=0;
function ytLoad(cb){if(window.YT&&YT.Player)return cb();ytQ.push(cb);if(document.getElementById('ytapi'))return;const sc=document.createElement('script');sc.id='ytapi';sc.src='https://www.youtube.com/iframe_api';sc.onerror=()=>{ytBad=1;ytQ.splice(0).forEach(f=>f())};document.head.appendChild(sc);window.onYouTubeIframeAPIReady=()=>{ytQ.splice(0).forEach(f=>f())}}
function bgNext(){const n=D.vids.length;if(!n||!bgP)return;if(n<2){try{bgP.seekTo(0);bgP.playVideo()}catch(e){}return}let j;do{j=Math.random()*n|0}while(j==cur);cur=j;if(V=='home')render();else bgSync()}
function bgMake(h){if(bgP||!$('#bgp'))return;if(ytBad||!(window.YT&&YT.Player)){h.innerHTML='<iframe src="https://www.youtube.com/embed/'+bgId+'" width="200" height="200" style="border:0" allow="autoplay;encrypted-media" title="BGM"></iframe>';return}
bgP=new YT.Player('bgp',{width:200,height:200,videoId:bgId,playerVars:{playsinline:1},events:{onStateChange:e=>{if(e.data===0)bgNext()}}})}
function bgSync(){const id=D.vids[cur]?D.vids[cur].id:'';let h=$('#bgh');
if(!id){if(bgP){try{bgP.destroy()}catch(e){}bgP=null}if(h)h.remove();bgId='';return}
const sl=V=='home'?$('#bgs'):null;
if(!h){if(!sl)return;h=document.createElement('div');h.id='bgh';h.style.cssText='position:absolute;width:200px;height:200px;border-radius:12px;overflow:hidden;z-index:1;background:var(--sf)';document.body.appendChild(h);bgId=id;h.innerHTML='<div id="bgp"></div>';ytLoad(()=>bgMake(h))}
else if(bgId!=id){bgId=id;if(bgP&&bgP.loadVideoById)bgP.loadVideoById(id);else{const f=h.querySelector('iframe');if(f)f.src='https://www.youtube.com/embed/'+id}}
if(sl){const r=sl.getBoundingClientRect();h.style.left=(r.left+window.scrollX)+'px';h.style.top=(r.top+window.scrollY)+'px';h.style.pointerEvents=''}else{h.style.left='-400px';h.style.top='0px';h.style.pointerEvents='none'}}
window.addEventListener('resize',()=>bgSync());
let curInit=0,bgFrom='home';
function render(){if(E&&(V=='edit'||V=='res')){try{dsave()}catch(e){}}
if(!curInit&&D.vids.length){curInit=1;cur=Math.random()*D.vids.length|0}const y=window.scrollY,same=lastV==V+tab;const n=['home','list','edit','dr','an'].includes(V);
const cs0=$('#m .chs'),csl=cs0?cs0.scrollLeft:0,sp=V=='solve'&&$('#pt')?[$('#pt').scrollTop,$('#pb').scrollTop]:null;$('#m').className=n?'nv':V=='solve'?'sv':'';$('#m').innerHTML=VIEWS[V]()+(['home','list','an'].includes(V)?nav():'')+(sh?sheet():'');
if(V=='solve'&&S.ph)$('#pt').style.flex='0 0 '+S.ph+'px';if(sp&&same){$('#pt').scrollTop=sp[0];$('#pb').scrollTop=sp[1]}lastV=V+tab;if(same)window.scrollTo(0,y);else window.scrollTo(0,0);bgSync();if(sh=='goal')dial0();if(sh=='acc'){const cs=$('#m .chs');if(cs){if(AS){const b=cs.querySelector('[data-i="'+AF+'"]');if(b)cs.scrollLeft=Math.max(0,b.getBoundingClientRect().left-cs.getBoundingClientRect().left+cs.scrollLeft-24);AS=0}else cs.scrollLeft=csl}}tick()}
function tick(){if(V=='watch'&&D.run){const r=D.run,e=elapsed();let t,w,c='';
if(r.mode=='break'){const m=600-(Date.now()-r.bs)/1e3;if(m>0){t=mm(Math.ceil(m));w=m/6}else{t='<span style="position:relative">'+mm(-m)+'<span style="position:absolute;right:100%">+</span></span>';w=0;c='gn'}}
else{t=f(e);w=Math.max(0,100-e/15);c=e>=1500?'bl':''}
const tm=$('#tm');tm.innerHTML=t;tm.className='n '+c;$('.bar i').style.width=w+'%'}
if(V=='solve'&&S&&$('#qt')){const e=qSec(),g=+S.q.tg||0,o=!S.done&&g&&e>g*60;$('#qt').innerHTML=`<span style="color:${S.done?'var(--gr)':o?'#fb923c':'inherit'}">${mm(e)}</span>`+(g?`<span class="g" style="font-size:11px">/${g}:00</span>`:'')}
if($('#td'))$('#td').textContent=f(today())}
const push=(s,e,sec)=>{if(sec>=1)D.ses.push({s,e,sec:Math.floor(sec)})};
function act(a,i,j){const r=D.run;msg='';
if(a=='back'){if(V=='watch'&&r){if(r.mode=='run'){r.acc=elapsed();r.t0=0;r.mode='pause';sh='rec'}else if(r.mode=='break'){D.run=null;sh=null;V='home'}}
else if(V=='solve'&&S&&!S.done&&!S.pv&&sh!='leave'){sh='leave'}
else if(V=='edit'&&E&&E.snap&&eSnap()!==E.snap&&sh!='dleave'){sh='dleave'}
else{if(V=='solve')recQ();GM='';sh=null;V=V=='solve'?(S.from?S.from:S.pv?'edit':'list'):V=='res'?'edit':V=='edit'?vEnd():V=='bgm'?bgFrom:(BK[V]||'home')}}
else if(['home','list','an','set','exam','bgm','bk','ghs'].includes(a)){if(a=='bk'||a=='ghs')GM='';if(a=='bgm')bgFrom=V=='home'?'home':'set';V=a;sh=null}
else if(a=='start'){if(!D.run){D.run={st:Date.now(),acc:0,t0:Date.now(),mode:'run'};}else if(D.run.mode=='pause'){D.run.t0=Date.now();D.run.mode='run'}V='watch'}
else if(a=='resume'){if(r.mode=='break')D.run={st:Date.now(),acc:0,t0:Date.now(),mode:'run'};else{r.t0=Date.now();r.mode='run'}}
else if(a=='brk'){push(r.st,Date.now(),elapsed());D.run={st:Date.now(),acc:0,t0:0,mode:'break',bs:Date.now()}}
else if(a=='end'){r.acc=elapsed();r.t0=0;r.mode='pause';sh='rec'}
else if(a=='rcx'){r.t0=Date.now();r.mode='run';sh=null}
else if(a=='recok'){push(r.st,Date.now(),r.acc);D.run=null;sh=null;V='home'}
else if(a=='recno'){D.run=null;sh=null;V='home'}
else if(a=='aco')UI.op[i]=!isOp(i,+j);
else if(a=='aq'){UI.aq=i;V='aq';sh=null}
else if(a=='aqs'){const x=fq(UI.aq);if(x){S=mkS(x.q,false);S.from='aq';V='solve'}}
else if(a=='atd')UI.td=+i;
else if(a=='dinfo')sh='dinfo';
else if(a=='goal'){const g=D.goal||240;UI.gh=g/60|0;UI.gm=g%60?30:0;sh='goal'}
else if(a=='gok'){D.goal=Math.max(30,Math.min(720,UI.gh*60+UI.gm));sh=null}
else if(a=='theme'){D.theme={dark:'light',light:'device',device:'dark'}[D.theme];theme()}
else if(a=='pick')cur=+i;
else if(a=='add'){const m=/(?:youtu\.be\/|v=|embed\/|shorts\/)([\w-]{11})/.exec($('#url').value);if(m)D.vids.push({id:m[1],name:'動画'+(D.vids.length+1)});else msg='URLを読み取れませんでした'}
else if(a=='del')D.vids.splice(+i,1);
else if(a=='up'&&+i>0)[D.vids[i-1],D.vids[i]]=[D.vids[i],D.vids[i-1]];
else if(a=='gnow')ghBackup();else if(a=='cfo'){sh=null;ghBackup(true)}else if(a=='cfr'){sh=null;ghRestoreAsk()}else if(a=='grest')ghRestoreAsk();else if(a=='gsave')ghSave();else if(a=='fex')fExport();else if(a=='fim')fImport();else if(a=='rest2')applyRestore();
/* 問題一覧 */
else if(a=='tgl'){if(j=='u')D.eo[i]=!D.eo[i];else D.ex[i]=!D.ex[i]}
else if(a=='mg')mg=!mg;
else if(a=='shx')sh=null;
else if(a=='tex')TE=!TE;
else if(a=='igo'){IM={v:'',e:'',m:'',items:[],u:E?E.uid:''};sh='ig'}
else if(a=='imcp'){navigator.clipboard.writeText(IMP).then(()=>{IM.m='コピーしました。Claudeに貼り付けて送ってください';render()}).catch(()=>{IM.m='コピーできませんでした';render()});return}
else if(a=='imp0')sh='ip';
else if(a=='impaste'){navigator.clipboard.readText().then(t=>{IM.v=t;render()}).catch(()=>{render()});return}
else if(a=='imx')IM.v='';
else if(a=='imok'){const r=imParse();if(r.n){IM.items=r.items;sh='ic'}else{IM.e=r.e||'';sh='ie'}}
else if(a=='imt'){const x=IM.items[+i];if(x)x.sel=!x.sel}
else if(a=='imu')sh='iu';
else if(a=='imus'){IM.u=i;sh='ic'}
else if(a=='imgo'){const u=loc('u',IM.u),L=IM.items.filter(x=>x.sel);if(u&&L.length){L.forEach(x=>u.o.qs.push(x.q));D.eo[u.o.id]=true;const m=D.tree.find(m=>m.us.includes(u.o));if(m)D.ex[m.id]=false;IMD={ids:L.map(x=>x.q.id),f:'all',cut:Object.fromEntries(L.filter(x=>x.cut).map(x=>[x.q.id,1]))};IM={v:'',e:'',m:'',items:[],u:''};E=null;sh=null;V='imd';save()}}
else if(a=='ied'){const l=loc('q',i);if(l){E={uid:l.u.id,isNew:false,q:clone(l.o),from:'imd'};E.snap=eSnap();const ed=D.drafts.find(x=>!x.isNew&&x.q.id==l.o.id);if(ed)E.did=ed.id;UI.co={};UI.dn=0;delete IMD.cut[i];tab='q';V='edit';sh=null}}
else if(a=='imf')IMD.f=i;
else if(a=='imc'){V='list';sh=null}
else if(a=='xg'){if(XOFF)return;XB.m='';sh='xg'}
else if(a=='xcp'){const t=xPrompt();navigator.clipboard.writeText(t).then(()=>{XB.m='コピーしました。Claudeに貼り付けて送ってください';render()}).catch(()=>{XB.m='コピーできませんでした';render()});return}
else if(a=='xpo'){XB.v='';sh='xp'}
else if(a=='xpaste'){navigator.clipboard.readText().then(t=>{XB.v=t;render()}).catch(()=>{render()});return}
else if(a=='xok'){if(xParse().n)sh='xc'}
else if(a=='xp0')sh='xp';
else if(a=='xapply'){const r=xParse();allQ().forEach(x=>{if(r.m[x.q.id])x.q.ex=r.m[x.q.id]});XB={v:'',e:'',m:''};sh=null}
else if(a=='aaa'){AN={n:'',g:AF};sh='accA'}
else if(a=='acb')sh='acc';
else if(a=='ang'){AN.g=i;AN.e=''}
else if(a=='aok'){const n=AN.n.trim();if(!n)AN.e='名称を入力してください';else if(AG.some(g=>g[1].split(',').includes(n))||D.acc.some(x=>x.n==n))AN.e='同じ名前の勘定科目がすでにあります';else{D.acc.push({n,g:AN.g});AF=AN.g;accRefresh();sh='acc';AS=1}}
else if(a=='accd'){D.acc=D.acc.filter(x=>x.n!=j);accRefresh()}
else if(a=='tpl'){TK=i;TE=false;sh='tpl'}
else if(a=='tsv'){if(E&&E.q.tx.trim()){TS={k:'tx',v:''};sh='tplS'}}
else if(a=='tsm'){const m=E.q.mats[ri];TS={k:'mat',v:m.h||MF[m.t]};sh='tplS'}
else if(a=='tsc'){if(TS.k=='tx'){TK='tx';TE=false;sh='tpl'}else sh=null}
else if(a=='tsok'){const n=TS.v.trim();if(n){if(TS.k=='tx'){D.tpl.tx.push({id:uid(),n,x:E.q.tx});TK='tx';TE=false;sh='tpl'}else{D.tpl.mat.push({id:uid(),n,m:clone(E.q.mats[ri])});sh=null}}}
else if(a=='tpu'){const t=D.tpl[TK].find(x=>x.id==i);if(t){if(TK=='tx'){E.q.tx=t.x;sh=null}else{E.q.mats.push(clone(t.m));ri=E.q.mats.length-1;sh=null;V='res'}}}
else if(a=='trn'){const t=D.tpl[TK].find(x=>x.id==i);if(t){TR={id:i,v:t.n};sh='tplR'}}
else if(a=='trc')sh='tpl';
else if(a=='trok'){const n=TR.v.trim(),t=D.tpl[TK].find(x=>x.id==TR.id);if(n&&t){t.n=n;sh='tpl'}}
else if(a=='tdl')D.tpl[TK]=D.tpl[TK].filter(x=>x.id!=i);
else if(a=='mdr2'){E.q.mats.splice(ri,1);sh=null;V='edit'}
else if(a=='acc'){AP=i;const cv=getP(i),g=AG.find(x=>x[1].split(',').includes(cv))||(D.acc||[]).find(x=>x.n==cv)&&AG.find(x=>x[0]==D.acc.find(y=>y.n==cv).g);AF=g?g[0]:'資産';TE=false;AS=1;sh='acc'}
else if(a=='accp'){setP(AP,j||'');sh=null}
else if(a=='shw')sh=i;
else if(a=='menu'){MT={k:i,id:j};sh='menu'}
else if(a=='medit'){const l=loc(MT.k,MT.id);if(MT.k=='q'){E={uid:l.u.id,isNew:false,q:clone(l.o)};E.snap=eSnap();const ed=D.drafts.find(x=>!x.isNew&&x.q.id==l.o.id);if(ed)E.did=ed.id;UI.co={};UI.dn=0;tab='q';V='edit';sh=null}else{NM={mode:'ren',v:l.o.n};sh='name'}}
else if(a=='mmove')sh='move';
else if(a=='mu'||a=='md'){const l=loc(MT.k,MT.id),k=a=='mu'?l.i-1:l.i+1;if(k>=0&&k<l.a.length)[l.a[l.i],l.a[k]]=[l.a[k],l.a[l.i]]}
else if(a=='mdup'){const l=loc(MT.k,MT.id),c=clone(l.o);reid(c);c.n+='（コピー）';l.a.splice(l.i+1,0,c);sh=null}
else if(a=='mdel')sh='del';
else if(a=='mdel2'){const l=loc(MT.k,MT.id),ids=new Set(MT.k=='q'?[l.o.id]:MT.k=='u'?l.o.qs.map(q=>q.id):l.o.us.flatMap(u=>u.qs.map(q=>q.id)));D.hs=D.hs.filter(h=>!ids.has(h.q));l.a.splice(l.i,1);sh=null}
else if(a=='newm'){NM={mode:'newm',v:''};sh='name'}
else if(a=='newu'){NM={mode:'newu',id:i,v:''};sh='name'}
else if(a=='nmok'){const v=NM.v.trim();if(v){if(NM.mode=='ren')loc(MT.k,MT.id).o.n=v;else if(NM.mode=='newm')D.tree.push({id:uid(),n:v,us:[]});else loc('m',NM.id).o.us.push({id:uid(),n:v,qs:[]});sh=null}}
else if(a=='qnew'){if(D.drafts.length>=DMAX)sh='dfull';else{E={uid:i,isNew:true,q:{id:uid(),n:'',lv:'基本',tx:'',mats:[],parts:[blankAns()]}};E.snap=eSnap();UI.co={};UI.dn=0;tab='q';V='edit'}}
/* 編集 */
else if(a=='etab')tab=i;
else if(a=='sv'){setP(i,j=='true'?true:j=='false'?false:j)}
else if(a=='tg')setP(i,!getP(i));
else if(a=='ck'){const[pi,k]=i.split('.').map(Number),pt=E.q.parts[pi],o=pt.opts;if(pt.multi)o[k].ok=!o[k].ok;else o.forEach((x,n)=>x.ok=n==k)}
else if(a=='pun'){E.pu=+i;UI.uc='';sh='unit'}
else if(a=='usel'){E.q.parts[E.pu].unit=i;sh=null}
else if(a=='ucok'){const v=(UI.uc||'').trim();if(v)E.q.parts[E.pu].unit=v;sh=null}
else if(a=='dr'){V='dr';sh=null}
else if(a=='dopen'){const d=D.drafts.find(x=>x.id==i);if(d){const ok=loc('u',d.uid);E={uid:ok?d.uid:(D.tree[0]&&D.tree[0].us[0]?D.tree[0].us[0].id:d.uid),isNew:d.isNew,q:clone(d.q),did:d.id,snap:d.snap,fd:1};UI.co={};UI.dn=0;UI.dt=d.t;tab=d.tab||'q';sh=null;V='edit'}}
else if(a=='ddel'){UI.dd=i;sh='ddc'}
else if(a=='ddy'){D.drafts=D.drafts.filter(x=>x.id!=UI.dd);sh=null;save()}
else if(a=='dkeep'){dsave();if(eSnap()!==E.snap&&!E.did){sh=null;msg='下書きがいっぱいのため、残せません。下書きを整理してください'}else{sh=null;V=vEnd()}}
else if(a=='ddrop'){D.drafts=D.drafts.filter(x=>x.id!=E.did);E.did=null;E.snap=null;sh=null;V=vEnd();save()}
else if(a=='pco'){UI.co=UI.co||{};UI.co[i]=!UI.co[i]}
else if(a=='pdel'){if(E.q.parts.length>1){E.q.parts.splice(+i,1);UI.co={}}}
else if(a=='pty'){E.pt=+i;sh='ptp'}
else if(a=='ptsel'){if(sh=='ptp'){const pt=E.q.parts[E.pt];pt.t=i;if(i=='trial'&&!pt.h)pt.h=DH}else{E.q.parts.push({...blankAns(),t:i,h:i=='trial'?DH:''});UI.co={}}sh=null}
else if(a=='aadd'){const k=i.split('.').pop();getP(i).push(k=='rows'?{a:'',d:'',c:''}:k=='opts'?{x:'',ok:false}:{a:'',v:''})}
else if(a=='aup'||a=='adn'){const ar=getP(i),x=+j,y=a=='aup'?x-1:x+1;if(y>=0&&y<ar.length)[ar[x],ar[y]]=[ar[y],ar[x]]}
else if(a=='adel')getP(i).splice(+j,1);
else if(a=='madd'){E.q.mats.push(newMat(i));ri=E.q.mats.length-1;sh=null;V='res'}
else if(a=='mopen'){ri=+i;V='res'}
else if(a=='mrm')sh='mdr';
else if(a=='cell'){const[pi,ri2]=i.split('.'),r=E.q.parts[pi].tr.rows[ri2];r[j]=!r[j]}
else if(a=='trimp'){const m=E.q.mats.find(x=>x.t=='trial');if(!m)msg='問題タブの資料に、試算表がありません';else{E.q.parts[+i].tr={rows:m.rows.map(r=>({a:r.a,d:r.d,c:r.c,aa:false,ad:false,ac:false})),sum:m.sum,unit:m.unit||'円'};msg='資料の試算表から取り込みました。解答欄にするマスを選んでください';UI.pm=true}}
else if(a=='tbs'){const m=E.q.mats[ri];m[i]=Math.min(8,Math.max(1,m[i]+ +j))}
else if(a=='paste'){navigator.clipboard.readText().then(t=>{E.q.tx=t;render()}).catch(()=>{msg='貼り付けできませんでした。問題文の欄に直接貼り付けてください';render()});return}
else if(a=='esave'){if(!E.q.n.trim()){msg='問題名を入力してください';tab='q'}else{const q=clone(E.q),nu=loc('u',E.uid);if(E.isNew)nu.o.qs.push(q);else{const l=loc('q',q.id);if(!l)nu.o.qs.push(q);else if(l.u.id==E.uid)l.a[l.i]=q;else{l.a.splice(l.i,1);nu.o.qs.push(q)}}if(E.did)D.drafts=D.drafts.filter(x=>x.id!=E.did);E.did=null;E.snap=null;V=E.from=='imd'?'imd':'list'}}
/* 演習 */
else if(a=='solve'){S=mkS(fq(i).q,false);V='solve'}
else if(a=='prev'){S=mkS(E.q,true);V='solve'}
else if(a=='pk'){const[pi,k]=i.split('.').map(Number),m=S.q.parts[pi].multi,s=S.ps[pi];s.sel=m?(s.sel.includes(k)?s.sel.filter(x=>x!=k):[...s.sel,k]):[k]}
else if(a=='chk'){S.fin=qSec();S.oks=S.q.parts.map((a,i)=>judge(a,S.ps[i]));S.ok=S.oks.every(Boolean);S.done=true;recQ();if(!S.pv)D.hs.push({q:S.q.id,t:Date.now(),ok:S.ok,sec:Math.floor(S.fin)})}
else if(a=='next'){const l=loc('q',S.q.id),n=l&&l.a[l.i+1];if(n)S=mkS(n,false);else V='list'}
else if(a=='again'){const fr=S.from;S=mkS(S.q,S.pv);S.from=fr}
else if(a=='leave2'){recQ();sh=null;V=S.from||'list'}
else if(a=='calc'){const v=String(getP(i)??'').replace(/[,，円\s]/g,''),e=v&&!isNaN(Number(v))?String(Number(v)).replace('-','−'):'';const d=S&&S.cd&&S.cd[i];CA=d?{p:i,e:d.e,f:d.f,xl:d.xl,tab:'c'}:{p:i,e,f:e!=='',tab:'c'};sh='calc'}
else if(a=='ck2'){ckey(j);if(S&&CA&&j!='ok'){S.cd=S.cd||{};S.cd[CA.p]={e:CA.e,f:CA.f,xl:CA.xl}}}
else if(a=='cta')CA.tab=i;
else if(a=='chr'){const h=D.calc[+i];CA.e=String(h.v).replace('-','−');CA.f=true;CA.xl=h.e;CA.tab='c';if(S){S.cd=S.cd||{};S.cd[CA.p]={e:CA.e,f:CA.f,xl:CA.xl}}}
else if(a=='afl')AF=i;
save();render()}
document.addEventListener('click',e=>{const a=e.target.closest('[data-a]');if(a&&!a.disabled)act(a.dataset.a,a.dataset.i,a.dataset.j)});
document.addEventListener('input',e=>{const t=e.target,q=t.dataset&&t.dataset.p;if(!q)return;setP(q,t.value);save();if(E&&(V=='edit'||V=='res')){dsave();const ds=$('#dst');if(ds)ds.textContent=dtxt()}document.querySelectorAll('[data-sum]').forEach(el=>{const[pp,k]=el.dataset.sum.split('|');el.textContent=fm(sumOf(getP(pp),k))})});
let dr=null;document.addEventListener('pointerdown',e=>{const h=e.target.closest('.hd2');if(h){dr={y:e.clientY,h:$('#pt').offsetHeight};$('#m').classList.add('dg');try{h.setPointerCapture(e.pointerId)}catch(x){}}});
document.addEventListener('pointermove',e=>{if(!dr)return;S.ph=Math.max(60,Math.min($('#m').clientHeight-220,dr.h+e.clientY-dr.y));$('#pt').style.flex='0 0 '+S.ph+'px'});
document.addEventListener('pointerup',()=>{dr=null;$('#m').classList.remove('dg')});document.addEventListener('pointercancel',()=>{dr=null;$('#m').classList.remove('dg')});document.addEventListener('touchmove',e=>{if(dr)e.preventDefault()},{passive:false});
matchMedia('(prefers-color-scheme: dark)').addEventListener('change',theme);
(()=>{const o=document.createElement('div');o.id='bxo';document.body.appendChild(o)})();boot();
