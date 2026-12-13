const $=id=>document.getElementById(id);
const KEY='eigo-drill-v1';
const LS=(k,d)=>{try{return JSON.parse(localStorage.getItem(k))??d}catch(e){return d}};
const setLS=(k,v)=>{try{localStorage.setItem(k,JSON.stringify(v))}catch(e){}};
const shuf=a=>{a=a.slice();for(let i=a.length-1;i>0;i--){const j=Math.random()*(i+1)|0;[a[i],a[j]]=[a[j],a[i]]}return a};
const uniq=a=>[...new Set(a)];
const tk=x=>x.split(/[・、]/).map(t=>t.replace(/[（(].*?[）)]/g,'').replace(/^〜を?|^〜に|^〜と|^〜の/,'').trim()).filter(Boolean);
const ov=(a,b)=>{const A=tk(a);return tk(b).some(t=>A.includes(t))||a===b};
const esc=s=>s;
W.forEach((x,i)=>{x.id='w'+i;x.k='w'});I.forEach((x,i)=>{x.id='i'+i;x.k='i';x.p='熟語'});
const ALL=[...W,...I];
let LV=LS(KEY+'-lv','all');
const LVN=l=>l===25?'準2級':l===9?'大学入試':l+'級';
const UNI=[3,25,2,9];/* 大学入試の範囲：3級・準2級・2級の語＋入試専用の語（英検と重なる） */
const inLv=x=>LV==='all'||(+LV===9?UNI.includes(x.lv):x.lv===+LV);
const T={mean:{name:'英単語の意味',ic:'英',desc:'英単語を見て、日本語の意味を選ぶ'},rev:{name:'意味から英単語',ic:'日',desc:'日本語の意味にあてはまる英単語を選ぶ'},fill:{name:'例文の空欄補充',ic:'空',desc:'例文の（　）に入る英単語を選ぶ'},
 idm:{name:'イディオムの意味',ic:'熟',desc:'熟語を見て、日本語の意味を選ぶ'},idf:{name:'イディオムの穴埋め',ic:'穴',desc:'例文の（　）に入る熟語を選ぶ'},wrong:{name:'復習',ic:'復'}};
const MODES=['mean','rev','fill','idm','idf'];
const blank=e=>e.replace(/\[.*?\]/,'<b>（　　）</b>');
const hl=e=>e.replace(/\[(.*?)\]/,'<b>$1</b>');
const key=e=>(e.match(/\[(.*?)\]/)||[])[1];
const Q=[];
function pickD(correct,pool,n,pref,getT){
 const c=uniq(pool.filter(x=>!ov(getT(x),getT(correct))).map(getT));
 const a=shuf(c.filter(t=>pref(t))),b=shuf(c.filter(t=>!pref(t)));
 return [...a,...b].slice(0,n);
}
const byT=(pool,fn)=>pool;
W.forEach(w=>{
 const same=W.filter(x=>x!==w&&x.p===w.p),sameLv=same.filter(x=>x.lv===w.lv);
 const ex=`${hl(w.e)}<br>${w.j}`;
 const dm=pool=>{const c=pool.filter(x=>!ov(x.m,w.m));return shuf(uniq(c.map(x=>x.m)))};
 const dw=pool=>shuf(uniq(pool.filter(x=>!ov(x.m,w.m)&&x.w!==w.w).map(x=>x.w)));
 const mk=(a,b,c=[])=>uniq([...a,...b,...c]).slice(0,3);
 Q.push({id:w.id+'-m',t:'mean',lv:w.lv,it:w,p:`<span class="ex" style="font-size:26px"><b>${w.w}</b></span><div class="sub">${w.p}詞｜意味は？</div>`.replace('詞詞','詞'),a:w.m,d:mk(dm(sameLv),dm(same),dm(W)),why:`<b>${w.w}</b>＝${w.m}<br>例：${ex}`});
 Q.push({id:w.id+'-r',t:'rev',lv:w.lv,it:w,p:`「<b>${w.m}</b>」を表す英単語は？<div class="sub">${w.p}詞</div>`,a:w.w,d:mk(dw(sameLv),dw(same),dw(W)),why:`<b>${w.w}</b>＝${w.m}<br>例：${ex}`});
 const k=key(w.e),form=k.toLowerCase()!==w.w.toLowerCase();
 Q.push({id:w.id+'-f',t:'fill',lv:w.lv,it:w,p:`<div class="ex">${blank(w.e)}<span class="ja">${w.j}</span></div><div class="sub">（　）に入る語は？${form?'（形は変えて入れます）':''}</div>`,a:w.w,d:mk(dw(sameLv),dw(same),dw(W)),why:`<b>${w.w}</b>＝${w.m}${form?'<br>この文では <b>'+k+'</b> の形になります。':''}<br>${hl(w.e)}<br>${w.j}`});
});
I.forEach(w=>{
 const dm=pool=>shuf(uniq(pool.filter(x=>x!==w&&!ov(x.m,w.m)).map(x=>x.m)));
 const dw=pool=>shuf(uniq(pool.filter(x=>x!==w&&!ov(x.m,w.m)).map(x=>x.w)));
 const sl=I.filter(x=>x.lv===w.lv),mk=(a,b)=>uniq([...a,...b]).slice(0,3);
 const k=key(w.e),form=k.toLowerCase()!==w.w.toLowerCase();
 Q.push({id:w.id+'-m',t:'idm',lv:w.lv,it:w,p:`<span class="ex" style="font-size:24px"><b>${w.w}</b></span><div class="sub">イディオムの意味は？</div>`,a:w.m,d:mk(dm(sl),dm(I)),why:`<b>${w.w}</b>＝${w.m}<br>例：${hl(w.e)}<br>${w.j}`});
 Q.push({id:w.id+'-f',t:'idf',lv:w.lv,it:w,p:`<div class="ex">${blank(w.e)}<span class="ja">${w.j}</span></div><div class="sub">（　）に入る熟語は？${form?'（形は変えて入れます）':''}</div>`,a:w.w,d:mk(dw(sl),dw(I)),why:`<b>${w.w}</b>＝${w.m}${form?'<br>この文では <b>'+k+'</b> の形になります。':''}<br>${hl(w.e)}<br>${w.j}`});
});
const bad=Q.filter(q=>q.d.length<3);if(bad.length)console.warn('少ない選択肢',bad.map(q=>q.id));
const byM={},byW={};ALL.forEach(x=>{(byM[x.m]=byM[x.m]||[]).push(x);(byW[x.w]=byW[x.w]||[]).push(x)});
/* 間違えたときの「何が違うか」 */
function diffNote(q,pick){
 if(pick==null||pick===q.a)return '';
 const asM=q.t==='mean'||q.t==='idm';
 const hit=(asM?(byM[pick]||[]):(byW[pick]||[])).filter(x=>x!==q.it);
 let h=`あなたの答え：<b>${pick}</b><br>`;
 if(hit.length){
  h+=asM?`「${pick}」は <b>${hit.slice(0,2).map(x=>x.w).join('・')}</b> の意味です。`:`この語は「${hit[0].m}」という意味です。`;
  h+=`<br>この問題で問われているのは「${asM?q.it.w:q.it.m}」なので、正解は <b>${q.a}</b>。`;
 }else h+=`「${pick}」は、この問題の正解（<b>${q.a}</b>）とは別のものです。`;
 return `<div class="diff"><b>▼ 何が違う？</b><br>${h}</div>`;
}
/* 進捗 */
let P=LS(KEY,{});
const mastered=id=>(P[id]?.s||0)>=2;
const pool0=()=>Q.filter(q=>inLv(q));
const ofType=t=>pool0().filter(q=>t==='all'?true:t==='wrong'?(P[q.id]?.last==='ng'):q.t===t);
const stat=ids=>({n:ids.length,m:ids.filter(mastered).length});
function home(){
 const all=stat(pool0().map(q=>q.id)),wr=ofType('wrong').length;
 $('app').innerHTML=`
 <header class="top"><div><h1>英単語・イディオム ドリル</h1><div class="sub">英検5級〜2級＋大学入試｜単語${W.length}語・熟語${I.length}個、4択クイズで身につける</div></div>
 <div class="total"><b>${all.m}</b> / ${all.n} 問 習得<div class="bar"><i style="width:${all.m/all.n*100}%"></i></div></div></header>
 <div class="chips">${[['all','ぜんぶ'],[5,'5級'],[4,'4級'],[3,'3級'],[25,'準2級'],[2,'2級'],[9,'大学入試']].map(([v,l])=>`<button class="chip ${String(LV)===String(v)?'on':''}" data-lv="${v}">${l}</button>`).join('')}</div>
 <div class="rule"><b>大学入試</b>は、英検3級〜2級の語＋入試用の語です（英検と重なります。記録は共通）。<br><b>学び方</b>　まず<b>英→日</b>（①）で意味を確認 → <b>日→英</b>（②）→ <b>例文の空欄</b>（③）。熟語は④⑤。2回続けて正解すると「習得」です。</div>
 <div class="row2"><button class="big" data-go="all">ぜんぶ混ぜて10問</button></div>
 <h2>種類をえらぶ</h2><div class="grid">${MODES.map((t,i)=>{const s=stat(ofType(t).map(q=>q.id));
  return `<button class="card" data-go="${t}"><span class="ic">${T[t].ic}</span><span class="tx"><b>${i+1}　${T[t].name}</b><small>${T[t].desc}</small>
  <span class="n">${s.m} / ${s.n} 習得</span><span class="bar"><i style="width:${s.n?s.m/s.n*100:0}%"></i></span></span></button>`}).join('')}
  <button class="card" data-go="wrong" ${wr?'':'disabled'}><span class="ic">復</span><span class="tx"><b>6　復習</b><small>${wr?'まちがえた問題だけを出題（最大10問）':'復習する問題はありません'}</small><span class="n">復習待ち：${wr}問</span></span></button></div>
 <div class="row2"><button class="big ghost" id="lst">単語・熟語の一覧を見る</button></div>
 <div class="tools"><button class="btn" id="exp">記録を書き出す</button><button class="btn" id="imp">記録を読み込む</button><button class="btn" id="rst">記録をリセット</button></div>
 <div id="bk" hidden><div id="bkh" class="sub"></div><textarea id="bkt" rows="4"></textarea><div class="tools"><button class="btn" id="bkok"></button><button class="btn" id="bkx">閉じる</button><span id="bkm"></span></div></div>
 <p class="foot">まちがえた問題は自動で記録され、正解すると記録から消えます。記録は端末のブラウザに保存されます。<br>単語・熟語は英検の頻出レベルを目安にClaudeが選んで作成しました。（形を変えて入れる語には注意書きがあります）</p>`;
 document.querySelectorAll('[data-go]').forEach(b=>b.onclick=()=>start(b.dataset.go));
 document.querySelectorAll('[data-lv]').forEach(b=>b.onclick=()=>{LV=b.dataset.lv;setLS(KEY+'-lv',LV);home()});
 $('lst').onclick=list;backup();
}
function list(){
 const items=ALL.filter(inLv);
 $('app').innerHTML=`<div class="qh"><button class="back" id="bk1">◀ もどる</button><span>一覧（${items.length}）</span><span></span></div>
 <input id="sq" class="sq" placeholder="英語・日本語で検索">
 <div>${items.map(x=>`<div class="wi" data-t="${(x.w+x.m).replace(/"/g,'')}"><div class="wh"><b>${x.w}</b><span class="obj">${x.p}</span><span class="lv">${LVN(x.lv)}</span></div><div class="wm">${x.m}</div></div>`).join('')}</div>`;
 $('bk1').onclick=home;
 $('sq').oninput=e=>{const v=e.target.value.trim().toLowerCase();document.querySelectorAll('.wi').forEach(x=>x.hidden=v&&!x.dataset.t.toLowerCase().includes(v))};
 window.scrollTo(0,0);
}
let run=null;
function start(t){
 const pool=ofType(t);if(!pool.length)return;
 const ng=shuf(pool.filter(q=>!mastered(q.id))),ok=shuf(pool.filter(q=>mastered(q.id)));
 run={t,qs:[...ng,...ok].slice(0,10),i:0,sc:0,miss:[]};show();
}
function show(){
 const q=run.qs[run.i];
 const opts=shuf([q.a,...q.d.slice(0,3)]);
 run.cur={q,opts,done:false};
 $('app').innerHTML=`<div class="qh"><button class="back" id="bk1">◀ もどる</button><span>${run.i+1} / ${run.qs.length}</span><span class="tag">${T[q.t].name}<span class="lv">${LVN(q.lv)}</span></span></div>
 <div class="bar lg"><i style="width:${run.i/run.qs.length*100}%"></i></div>
 <div class="qbox"><div class="qtext">${q.p}</div></div>
 <button class="big think" id="think">まず自分で答えを考えよう<small>考えたらタップして、選択肢を見る</small></button>
 <div class="opts" id="opts" hidden>${opts.map((o,i)=>`<button class="opt" data-i="${i}">${o}</button>`).join('')}</div>
 <div id="fb"></div>`;
 $('think').onclick=()=>{$('think').hidden=true;$('opts').hidden=false;$('opts').scrollIntoView({block:'nearest',behavior:'smooth'})};
 $('bk1').onclick=()=>{if(confirm('ここまでの結果は保存されます。ホームに戻りますか？'))home()};
 document.querySelectorAll('.opt').forEach(b=>b.onclick=()=>answer(+b.dataset.i));
 window.scrollTo(0,0);
}
function answer(i){
 const c=run.cur;if(c.done)return;c.done=true;const q=c.q,ok=c.opts[i]===q.a;
 const p=P[q.id]||{s:0,n:0,w:0};p.n++;if(ok){p.s++;p.last='ok';run.sc++}else{p.s=0;p.w++;p.last='ng';q.pick=c.opts[i];run.miss.push(q)}P[q.id]=p;setLS(KEY,P);
 document.querySelectorAll('.opt').forEach((b,j)=>{b.disabled=true;if(c.opts[j]===q.a)b.classList.add('ok');else if(j===i)b.classList.add('ng')});
 $('fb').innerHTML=`<div class="fb ${ok?'ok':'ng'}"><b>${ok?'○ 正解！':'× 残念'}</b><div>${ok?'':'正解：<b>'+q.a+'</b><br>'}${ok?'':diffNote(q,q.pick)}${q.why}</div></div>
 <button class="big" id="nx">${run.i+1<run.qs.length?'次の問題へ':'結果を見る'}</button>`;
 $('nx').onclick=()=>{run.i++;run.i<run.qs.length?show():result()};
 $('nx').scrollIntoView({block:'nearest',behavior:'smooth'});
}
function result(){
 const n=run.qs.length,s=run.sc;
 $('app').innerHTML=`<h1 class="rt">結果　${s} / ${n}</h1>
 <div class="bar lg"><i style="width:${s/n*100}%"></i></div>
 <p class="sub">${s===n?'全問正解！すばらしい。':s>=n*.7?'よくできました。まちがえた問題をもう一度。':'まずは解説を読んで、もう一度挑戦しましょう。'}</p>
 ${run.miss.length?`<h2>まちがえた問題</h2>${run.miss.map(q=>`<div class="miss"><div class="qtext">${q.p}</div><div class="fb ng"><div>正解：<b>${q.a}</b><br>${diffNote(q,q.pick)}${q.why}</div></div></div>`).join('')}`:''}
 <p class="sub">復習待ち：あと${ofType('wrong').length}問</p>
 <div class="row2"><button class="big" id="again" ${run.t==='wrong'&&!ofType('wrong').length?'disabled':''}>${run.t==='wrong'?'もう一度復習する':'もう10問'}</button>${run.miss.length?'<button class="big ghost" id="redo">まちがえた問題をやり直す</button>':''}<button class="big ghost" id="hm">ホーム</button></div>`;
 $('again').onclick=()=>start(run.t);$('hm').onclick=home;
 if($('redo'))$('redo').onclick=()=>{const m=run.miss,t=run.t;run={t,qs:shuf(m),i:0,sc:0,miss:[]};show()};
 window.scrollTo(0,0);
}
function backup(){
 const b64e=o=>btoa(unescape(encodeURIComponent(JSON.stringify(o))));
 const b64d=t=>JSON.parse(decodeURIComponent(escape(atob(t.replace(/\s+/g,'')))));
 let mode='';
 const open=m=>{mode=m;$('bk').hidden=false;$('bkm').textContent='';
  if(m==='exp'){$('bkh').textContent='この文字列を全部コピーして、メモなどに保存してください。';$('bkt').value=b64e({app:'eigo-drill',v:1,p:P});$('bkt').readOnly=true;$('bkok').textContent='コピーする'}
  else{$('bkh').textContent='書き出した文字列を貼り付けて「読み込む」を押してください。';$('bkt').value='';$('bkt').readOnly=false;$('bkok').textContent='読み込む'}};
 $('exp').onclick=()=>open('exp');$('imp').onclick=()=>open('imp');$('bkx').onclick=()=>{$('bk').hidden=true};
 $('rst').onclick=()=>{if(confirm('学習記録をすべて消します。よろしいですか？')){P={};setLS(KEY,P);home()}};
 $('bkok').onclick=async()=>{
  if(mode==='exp'){try{await navigator.clipboard.writeText($('bkt').value);$('bkm').textContent='コピーしました'}catch(e){$('bkt').select();$('bkm').textContent='選択しました。コピーしてください'}return}
  let o;try{o=b64d($('bkt').value);if(o.app!=='eigo-drill'||!o.p)throw 0}catch(e){$('bkm').textContent='読み込めません。文字列を確認してください。';return}
  let n=0;for(const id of Object.keys(o.p)){const a=P[id],b=o.p[id];if(!a||(b.s||0)>(a.s||0)){P[id]=b;n++}}setLS(KEY,P);$('bkm').textContent=n?`${n}問分の記録を読み込みました`:'新しく追加する記録はありませんでした';
 };
}
home();
if('serviceWorker' in navigator)navigator.serviceWorker.register('sw.js').catch(()=>{});
