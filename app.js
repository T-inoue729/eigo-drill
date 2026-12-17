const $=id=>document.getElementById(id);
const KEY='eigo-drill-v1';
const COPY='© 2026 日南学園高等学校';
const LS=(k,d)=>{try{return JSON.parse(localStorage.getItem(k))??d}catch(e){return d}};
const setLS=(k,v)=>{try{localStorage.setItem(k,JSON.stringify(v))}catch(e){}};
const shuf=a=>{a=a.slice();for(let i=a.length-1;i>0;i--){const j=Math.random()*(i+1)|0;[a[i],a[j]]=[a[j],a[i]]}return a};
const uniq=a=>[...new Set(a)];
const esc=s=>String(s).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
const en=s=>`<span lang="en">${esc(s)}</span>`;
/* 意味の重なり判定（完全一致＋相互包含） */
const STOP=new Set(['する','なる','である','だ']);
const tkc=new Map();
const tk=x=>{let r=tkc.get(x);if(!r){r=x.split(/[・、]/).map(t=>t.replace(/[（(].*?[）)]/g,'').replace(/^〜を?|^〜に|^〜と|^〜の/,'').trim()).filter(Boolean);tkc.set(x,r)}return r};
const ov=(a,b)=>{if(a===b)return true;const A=tk(a),B=tk(b);
 return A.some(x=>B.some(y=>x===y||(Math.min(x.length,y.length)>=2&&!STOP.has(x)&&!STOP.has(y)&&(x.includes(y)||y.includes(x)))))};
const POS={動:'動詞',名:'名詞',形:'形容詞',副:'副詞',前:'前置詞',接:'接続詞',熟語:'熟語'};
const posN=p=>POS[p]||p;
W.forEach((x,i)=>{x.id='w'+i;x.k='w'});I.forEach((x,i)=>{x.id='i'+i;x.k='i';x.p='熟語'});
const ALL=[...W,...I];
let LV=LS(KEY+'-lv','all');
/* レベル名（内部コード 5/4/3/25/2/9 → 表示名） */
const LVN=l=>({5:'Lv1 入門',4:'Lv2 基礎',3:'Lv3 標準',25:'Lv4 応用',2:'Lv5 発展',9:'大学入試'})[l];
const UNI=[3,25,2,9];/* 大学入試の範囲：Lv3〜Lv5の語＋入試専用の語（重なる） */
const inLv=x=>LV==='all'||(+LV===9?UNI.includes(x.lv):x.lv===+LV);
const T={mean:{name:'英単語の意味',ic:'英',desc:'英単語を見て、日本語の意味を選ぶ'},rev:{name:'意味から英単語',ic:'日',desc:'日本語の意味にあてはまる英単語を選ぶ'},fill:{name:'例文の空欄補充',ic:'空',desc:'例文の（　）に入る英単語を選ぶ'},
 idm:{name:'イディオムの意味',ic:'熟',desc:'熟語を見て、日本語の意味を選ぶ'},idf:{name:'イディオムの穴埋め',ic:'穴',desc:'例文の（　）に入る熟語を選ぶ'},wrong:{name:'復習',ic:'復'}};
const MODES=['mean','rev','fill','idm','idf'];
const blank=e=>`<span lang="en">${esc(e).replace(/\[.*?\]/,'<b>（　　）</b>')}</span>`;
const hl=e=>`<span lang="en">${esc(e).replace(/\[(.*?)\]/,'<b>$1</b>')}</span>`;
const plain=e=>e.replace(/[\[\]]/g,'');
const key=e=>(e.match(/\[(.*?)\]/)||[])[1];
const spk=t=>`<button class="spk" data-say="${esc(t)}" aria-label="発音を聞く" title="発音を聞く">🔊</button>`;
/* 「形を変えて入れる」場合の注記 */
function formHint(w,k){
 if(w.k==='i')return /oneself/.test(w.w)?'（oneself には myself / yourself などが入ります）':/one's/.test(w.w)?'（one\'s には my / your / his などが入ります）':'（形は変えて入れます）';
 const l=k.toLowerCase();
 if(/ing$/.test(l))return '（ing形にします）';
 if(w.p==='動'&&/ed$/.test(l))return '（過去形・過去分詞にします）';
 if(w.p==='動'&&!/s$/.test(l))return '（過去形・過去分詞にします）';
 if(/s$/.test(l))return w.p==='動'?'（三人称単数の形にします）':'（複数形にします）';
 return '（形は変えて入れます）';
}
/* 選択肢の候補プール（起動時に一度だけ作る） */
const PL={},PP={};
ALL.forEach(x=>{const a=x.p+'|'+x.lv;(PL[a]=PL[a]||[]).push(x);(PP[x.p]=PP[x.p]||[]).push(x)});
/* 選択肢は出題のたびに作る（起動を速くするため） */
function mkD(q){
 const it=q.it,isW=it.k==='w',useM=q.t==='mean'||q.t==='idm';
 const get=useM?(x=>x.m):(x=>x.w);
 const tiers=isW?[PL[it.p+'|'+it.lv]||[],PP[it.p]||[],W]:[PL[it.p+'|'+it.lv]||[],I];
 const out=[],seen=new Set([q.a]);
 for(const tier of tiers){
  for(const c of shuf(tier)){
   if(c===it)continue;const t=get(c);if(seen.has(t)||c.w===it.w||ov(c.m,it.m))continue;
   out.push(t);seen.add(t);if(out.length>=3)return out;
  }
 }
 return out;
}
const Q=[];
const addQ=o=>{Object.defineProperty(o,'d',{get(){return mkD(this)},enumerable:true});Q.push(o)};
W.forEach(w=>{
 const ex=`${hl(w.e)}<br>${esc(w.j)}`;
 const k=key(w.e),form=k.toLowerCase()!==w.w.toLowerCase(),fh=form?formHint(w,k):'';
 const why=`${en(w.w)}＝${esc(w.m)}`;
 addQ({id:w.id+'-m',t:'mean',lv:w.lv,it:w,a:w.m,p:`<span class="ex" style="font-size:26px"><b lang="en">${esc(w.w)}</b></span>${spk(w.w)}<div class="sub">${posN(w.p)}｜意味は？</div>`,why:`<b>${why}</b><br>例：${ex}`});
 addQ({id:w.id+'-r',t:'rev',lv:w.lv,it:w,a:w.w,p:`「<b>${esc(w.m)}</b>」を表す英単語は？<div class="sub">${posN(w.p)}</div>`,why:`<b>${why}</b><br>例：${ex}`});
 addQ({id:w.id+'-f',t:'fill',lv:w.lv,it:w,a:w.w,p:`<div class="ex">${blank(w.e)}<span class="ja">${esc(w.j)}</span></div><div class="sub">（　）に入る語は？${fh}</div>`,why:`<b>${why}</b>${form?'<br>この文では <b lang="en">'+esc(k)+'</b> の形になります。':''}<br>${hl(w.e)}<br>${esc(w.j)}`});
});
I.forEach(w=>{
 const k=key(w.e),form=k.toLowerCase()!==w.w.toLowerCase(),fh=form?formHint(w,k):'';
 addQ({id:w.id+'-m',t:'idm',lv:w.lv,it:w,a:w.m,p:`<span class="ex" style="font-size:24px"><b lang="en">${esc(w.w)}</b></span>${spk(w.w)}<div class="sub">イディオムの意味は？</div>`,why:`<b>${en(w.w)}＝${esc(w.m)}</b><br>例：${hl(w.e)}<br>${esc(w.j)}`});
 addQ({id:w.id+'-f',t:'idf',lv:w.lv,it:w,a:w.w,p:`<div class="ex">${blank(w.e)}<span class="ja">${esc(w.j)}</span></div><div class="sub">（　）に入る熟語は？${fh}</div>`,why:`<b>${en(w.w)}＝${esc(w.m)}</b>${form?'<br>この文では <b lang="en">'+esc(k)+'</b> の形になります。':''}<br>${hl(w.e)}<br>${esc(w.j)}`});
});
const byM={},byW={};ALL.forEach(x=>{(byM[x.m]=byM[x.m]||[]).push(x);(byW[x.w]=byW[x.w]||[]).push(x)});
const ITQ={};Q.forEach(q=>{(ITQ[q.it.id]=ITQ[q.it.id]||[]).push(q.id)});
/* 発音（端末の音声合成。通信なし） */
const canSay='speechSynthesis' in window;
function say(t){if(!canSay)return;try{speechSynthesis.cancel();const u=new SpeechSynthesisUtterance(t);u.lang='en-US';u.rate=.9;speechSynthesis.speak(u)}catch(e){}}
document.addEventListener('click',e=>{const b=e.target.closest('[data-say]');if(b){e.stopPropagation();say(b.dataset.say)}});
/* 間違えたときの「何が違うか」 */
function diffNote(q,pick){
 if(pick==null||pick===q.a)return '';
 const asM=q.t==='mean'||q.t==='idm';
 const hit=(asM?(byM[pick]||[]):(byW[pick]||[])).filter(x=>x!==q.it);
 let h=`あなたの答え：<b>${asM?esc(pick):en(pick)}</b><br>`;
 if(hit.length){
  h+=asM?`「${esc(pick)}」は <b>${hit.slice(0,2).map(x=>en(x.w)).join('・')}</b> の意味です。`:`この語は「${esc(hit[0].m)}」という意味です。`;
  h+=`<br>この問題で問われているのは「${asM?en(q.it.w):esc(q.it.m)}」なので、正解は <b>${asM?esc(q.a):en(q.a)}</b>。`;
 }else h+=`「${asM?esc(pick):en(pick)}」は、この問題の正解（<b>${asM?esc(q.a):en(q.a)}</b>）とは別のものです。`;
 return `<div class="diff"><b>▼ 何が違う？</b><br>${h}</div>`;
}
/* 進捗（s:連続正解 n:回数 w:誤答回数 last:直近 due:次回出題の目安） */
let P=LS(KEY,{});
const DAYS=[0,1,3,7,14,30];
const mastered=id=>(P[id]?.s||0)>=2;
const pool0=()=>Q.filter(q=>inLv(q));
const ofType=t=>pool0().filter(q=>t==='all'?true:t==='wrong'?(P[q.id]?.last==='ng'):q.t===t);
const stat=ids=>({n:ids.length,m:ids.filter(mastered).length});
const bkAge=()=>{const t=LS(KEY+'-bk',0);return t?Math.floor((Date.now()-t)/864e5):null};
function home(){
 const all=stat(pool0().map(q=>q.id)),wr=ofType('wrong').length,age=bkAge(),hasP=Object.keys(P).length>0;
 const bkMsg=age===null?(hasP?'記録はまだ書き出していません':''):`最終バックアップ：${age===0?'今日':age+'日前'}`;
 const warn=hasP&&(age===null||age>=14);
 $('app').innerHTML=`
 <header class="top"><div><h1>英単語・イディオム ドリル</h1><div class="sub">中学の基礎から大学入試まで｜単語${W.length}語・熟語${I.length}個、4択クイズで身につける</div></div>
 <div class="total"><b>${all.m}</b> / ${all.n} 問 習得<div class="bar"><i style="width:${all.m/all.n*100}%"></i></div></div></header>
 <div class="chips">${[['all','ぜんぶ'],[5,'Lv1 入門'],[4,'Lv2 基礎'],[3,'Lv3 標準'],[25,'Lv4 応用'],[2,'Lv5 発展'],[9,'大学入試']].map(([v,l])=>`<button class="chip ${String(LV)===String(v)?'on':''}" data-lv="${v}">${l}</button>`).join('')}</div>
 <div class="rule"><b>大学入試</b>は、Lv3〜Lv5の語＋入試用の語です（レベルと重なります。記録は共通）。<br><b>学び方</b>　まず<b>英→日</b>（①）で意味を確認 → <b>日→英</b>（②）→ <b>例文の空欄</b>（③）。熟語は④⑤。2回続けて正解すると「習得」です。習得した問題も、時間をおいて少し出題されます。</div>
 <div class="row2"><button class="big" data-go="all">ぜんぶ混ぜて10問</button></div>
 <h2>種類をえらぶ</h2><div class="grid">${MODES.map((t,i)=>{const s=stat(ofType(t).map(q=>q.id));
  return `<button class="card" data-go="${t}"><span class="ic">${T[t].ic}</span><span class="tx"><b>${i+1}　${T[t].name}</b><small>${T[t].desc}</small>
  <span class="n">${s.m} / ${s.n} 習得</span><span class="bar"><i style="width:${s.n?s.m/s.n*100:0}%"></i></span></span></button>`}).join('')}
  <button class="card" data-go="wrong" ${wr?'':'disabled'}><span class="ic">復</span><span class="tx"><b>6　復習</b><small>${wr?'まちがえた問題だけを出題（最大10問）':'復習する問題はありません'}</small><span class="n">復習待ち：${wr}問</span></span></button></div>
 <div class="row2"><button class="big ghost" id="lst">単語・熟語の一覧を見る</button></div>
 <div class="tools"><button class="btn" id="exp">記録を書き出す</button><button class="btn" id="imp">記録を読み込む</button><button class="btn" id="rst">記録をリセット</button></div>
 ${bkMsg?`<div class="bk ${warn?'warn':''}">${bkMsg}${warn?'（スマホの故障や設定の変更に備えて、書き出しておきましょう）':''}</div>`:''}
 <div id="bk" hidden><div id="bkh" class="sub"></div><textarea id="bkt" rows="4"></textarea><div class="tools"><button class="btn" id="bkok"></button><button class="btn" id="bkx">閉じる</button><span id="bkm" aria-live="polite"></span></div></div>
 <p class="foot">まちがえた問題は自動で記録され、正解すると記録から消えます。記録は端末のブラウザに保存されます。<br>単語・熟語は学校英語で出会う頻出レベルを目安にClaudeが選び、例文・訳は本アプリ用に新しく作成しました。（形を変えて入れる語には注意書きがあります）<br>${COPY}</p>`;
 document.querySelectorAll('[data-go]').forEach(b=>b.onclick=()=>start(b.dataset.go));
 document.querySelectorAll('[data-lv]').forEach(b=>b.onclick=()=>{LV=b.dataset.lv;setLS(KEY+'-lv',LV);home()});
 $('lst').onclick=list;backup();
}
/* 一覧：品詞・習得状況で絞り込み、50件ずつ表示 */
let LF={pos:'',st:'',q:'',n:50};
function list(){
 LF={pos:'',st:'',q:'',n:50};
 const poss=uniq(ALL.filter(inLv).map(x=>x.p));
 $('app').innerHTML=`<div class="qh"><button class="back" id="bk1">◀ もどる</button><span id="cnt"></span><span></span></div>
 <input id="sq" class="sq" placeholder="英語・日本語・例文で検索" aria-label="検索">
 <div class="lf"><select id="fp" aria-label="品詞"><option value="">品詞：ぜんぶ</option>${poss.map(p=>`<option value="${p}">${posN(p)}</option>`).join('')}</select>
 <select id="fs" aria-label="習得状況"><option value="">状況：ぜんぶ</option><option value="n">未習得</option><option value="m">習得済み</option></select></div>
 <div id="lw"></div><button class="big ghost more" id="more" hidden>もっと見る</button>`;
 $('bk1').onclick=home;
 $('sq').oninput=e=>{LF.q=e.target.value.trim().toLowerCase();LF.n=50;draw()};
 $('fp').onchange=e=>{LF.pos=e.target.value;LF.n=50;draw()};
 $('fs').onchange=e=>{LF.st=e.target.value;LF.n=50;draw()};
 $('more').onclick=()=>{LF.n+=50;draw()};
 draw();window.scrollTo(0,0);
}
function draw(){
 const items=ALL.filter(inLv).filter(x=>{
  if(LF.pos&&x.p!==LF.pos)return false;
  if(LF.st){const m=ITQ[x.id].every(mastered);if((LF.st==='m')!==m)return false}
  if(LF.q&&!(x.w+x.m+x.e+x.j).toLowerCase().includes(LF.q))return false;return true});
 $('cnt').textContent=`一覧（${items.length}）`;
 $('lw').innerHTML=items.slice(0,LF.n).map(x=>`<div class="wi"><div class="wh"><b lang="en">${esc(x.w)}</b>${spk(x.w)}<span class="obj">${posN(x.p)}</span><span class="lv">${LVN(x.lv)}</span></div><div class="wm">${esc(x.m)}</div><div class="wex">${hl(x.e)}<br>${esc(x.j)}</div></div>`).join('');
 $('more').hidden=items.length<=LF.n;
}
let run=null;
function start(t){
 const pool=ofType(t);if(!pool.length)return;
 const now=Date.now();
 const ng=shuf(pool.filter(q=>!mastered(q.id))).sort((a,b)=>((P[b.id]?.w||0)>0)-((P[a.id]?.w||0)>0));
 const ms=pool.filter(q=>mastered(q.id));
 const due=shuf(ms.filter(q=>(P[q.id].due||0)<=now)),rest=shuf(ms.filter(q=>(P[q.id].due||0)>now));
 const k=t==='wrong'?0:Math.min(2,ms.length);/* 習得済みの復習を2問ほど混ぜる（期限が来たものを優先） */
 const pick=[...ng.slice(0,10-k),...[...due,...rest].slice(0,k)];
 const used=new Set(pick),more=[...ng,...due,...rest].filter(q=>!used.has(q));
 run={t,qs:shuf([...pick,...more].slice(0,10)),i:0,sc:0,miss:[]};show();
}
function show(){
 const q=run.qs[run.i];
 const opts=shuf([q.a,...q.d.slice(0,3)]),eng=q.t==='rev'||q.t==='fill'||q.t==='idf';
 run.cur={q,opts,done:false};
 $('app').innerHTML=`<div class="qh"><button class="back" id="bk1">◀ もどる</button><span>${run.i+1} / ${run.qs.length}</span><span class="tag">${T[q.t].name}<span class="lv">${LVN(q.lv)}</span></span></div>
 <div class="bar lg"><i style="width:${run.i/run.qs.length*100}%"></i></div>
 <div class="qbox"><div class="qtext">${q.p}</div></div>
 <button class="big think" id="think">まず自分で答えを考えよう<small>考えたらタップして、選択肢を見る</small></button>
 <div class="opts" id="opts" hidden>${opts.map((o,i)=>`<button class="opt" data-i="${i}" ${eng?'lang="en"':''}>${esc(o)}</button>`).join('')}</div>
 <div id="fb" aria-live="polite"></div>`;
 $('think').onclick=()=>{$('think').hidden=true;$('opts').hidden=false;$('opts').scrollIntoView({block:'nearest',behavior:'smooth'})};
 $('bk1').onclick=()=>{if(confirm('ここまでの結果は保存されます。ホームに戻りますか？'))home()};
 document.querySelectorAll('.opt').forEach(b=>b.onclick=()=>answer(+b.dataset.i));
 window.scrollTo(0,0);
}
function answer(i){
 const c=run.cur;if(c.done)return;c.done=true;const q=c.q,ok=c.opts[i]===q.a;
 const p=P[q.id]||{s:0,n:0,w:0};p.n++;
 if(ok){p.s++;p.last='ok';p.due=Date.now()+DAYS[Math.min(p.s,DAYS.length-1)]*864e5;run.sc++}else{p.s=0;p.w++;p.last='ng';p.due=0;q.pick=c.opts[i];run.miss.push(q)}
 P[q.id]=p;setLS(KEY,P);
 document.querySelectorAll('.opt').forEach((b,j)=>{b.disabled=true;if(c.opts[j]===q.a)b.classList.add('ok');else if(j===i)b.classList.add('ng')});
 const asM=q.t==='mean'||q.t==='idm',ans=asM?esc(q.a):en(q.a);
 $('fb').innerHTML=`<div class="fb ${ok?'ok':'ng'}"><b>${ok?'○ 正解！':'× 残念'}</b><div>${ok?'':'正解：<b>'+ans+'</b><br>'}${ok?'':diffNote(q,q.pick)}${q.why}<br>${spk(q.it.w)}${spk(plain(q.it.e))}<span class="sub">　単語／例文を聞く</span></div></div>
 <button class="big" id="nx">${run.i+1<run.qs.length?'次の問題へ':'結果を見る'}</button>`;
 $('nx').onclick=()=>{run.i++;run.i<run.qs.length?show():result()};
 $('nx').scrollIntoView({block:'nearest',behavior:'smooth'});
}
function result(){
 const n=run.qs.length,s=run.sc;
 $('app').innerHTML=`<h1 class="rt">結果　${s} / ${n}</h1>
 <div class="bar lg"><i style="width:${s/n*100}%"></i></div>
 <p class="sub">${s===n?'全問正解！すばらしい。':s>=n*.7?'よくできました。まちがえた問題をもう一度。':'まずは解説を読んで、もう一度挑戦しましょう。'}</p>
 ${run.miss.length?`<h2>まちがえた問題</h2>${run.miss.map(q=>`<div class="miss"><div class="qtext">${q.p}</div><div class="fb ng"><div>正解：<b>${q.t==='mean'||q.t==='idm'?esc(q.a):en(q.a)}</b><br>${diffNote(q,q.pick)}${q.why}</div></div></div>`).join('')}`:''}
 <p class="sub">復習待ち：あと${ofType('wrong').length}問</p>
 <div class="row2"><button class="big" id="again" ${run.t==='wrong'&&!ofType('wrong').length?'disabled':''}>${run.t==='wrong'?'もう一度復習する':'もう10問'}</button>${run.miss.length?'<button class="big ghost" id="redo">まちがえた問題をやり直す</button>':''}<button class="big ghost" id="hm">ホーム</button></div>`;
 $('again').onclick=()=>start(run.t);$('hm').onclick=home;
 if($('redo'))$('redo').onclick=()=>{const m=run.miss,t=run.t;run={t,qs:shuf(m),i:0,sc:0,miss:[]};show()};
 window.scrollTo(0,0);
}
function backup(){
 const b64e=o=>{const u=new TextEncoder().encode(JSON.stringify(o));let s='';u.forEach(c=>s+=String.fromCharCode(c));return btoa(s)};
 const b64d=t=>{const s=atob(t.replace(/\s+/g,'')),u=Uint8Array.from(s,c=>c.charCodeAt(0));return JSON.parse(new TextDecoder().decode(u))};
 let mode='';
 const open=m=>{mode=m;$('bk').hidden=false;$('bkm').textContent='';
  if(m==='exp'){$('bkh').textContent='この文字列を全部コピーして、メモなどに保存してください。';$('bkt').value=b64e({app:'eigo-drill',v:1,p:P});$('bkt').readOnly=true;$('bkok').textContent='コピーする'}
  else{$('bkh').textContent='書き出した文字列を貼り付けて「読み込む」を押してください。';$('bkt').value='';$('bkt').readOnly=false;$('bkok').textContent='読み込む'}};
 $('exp').onclick=()=>open('exp');$('imp').onclick=()=>open('imp');$('bkx').onclick=()=>{$('bk').hidden=true};
 $('rst').onclick=()=>{if(confirm('学習記録をすべて消します。よろしいですか？')){P={};setLS(KEY,P);home()}};
 $('bkok').onclick=async()=>{
  if(mode==='exp'){try{await navigator.clipboard.writeText($('bkt').value);$('bkm').textContent='コピーしました'}catch(e){$('bkt').select();$('bkm').textContent='選択しました。コピーしてください'}setLS(KEY+'-bk',Date.now());return}
  let o;try{o=b64d($('bkt').value);if(o.app!=='eigo-drill'||!o.p)throw 0}catch(e){$('bkm').textContent='読み込めません。文字列を確認してください。';return}
  let n=0;for(const id of Object.keys(o.p)){const a=P[id],b=o.p[id];if(!a||(b.s||0)>(a.s||0)){P[id]=b;n++}}setLS(KEY,P);$('bkm').textContent=n?`${n}問分の記録を読み込みました`:'新しく追加する記録はありませんでした';
 };
}
home();
if('serviceWorker' in navigator)navigator.serviceWorker.register('sw.js').catch(()=>{});
