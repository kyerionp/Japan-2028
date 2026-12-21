(function(){
"use strict";
var D=window.__DATA__, LINES=D.lines, ST=D.st;
/* ---------- storage (this phone only) ---------- */
var store={get:function(k,d){try{var v=localStorage.getItem('jp28:'+k);return v==null?d:JSON.parse(v);}catch(e){return d;}},
           set:function(k,v){try{localStorage.setItem('jp28:'+k,JSON.stringify(v));}catch(e){}}};
/* ---------- helpers ---------- */
function esc(s){return String(s==null?'':s).replace(/[&<>"]/g,function(c){return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c];});}
function pad(n){return (n<10?'0':'')+n;}
function ru(k,r){return r?'<span class="ru" lang="ja"><span class="rt">'+esc(r)+'</span><span class="rk">'+esc(k)+'</span></span>':'<span lang="ja">'+esc(k)+'</span>';}
function sign(s){if(!s)return '';return '<span class="sign"><span class="kj">'+ru(s.jp,s.kana)+'</span><span class="ro">'+esc(s.ro)+'</span></span>';}
function lb(key,letter,num,small){var L=LINES[key];if(!L)return '';return '<span class="lb '+L.shape+(small?' xs':'')+'" style="--lc:var('+L.var+')"><b>'+esc(letter)+'</b>'+(num?'<i>'+esc(num)+'</i>':'')+'</span>';}
function mapUrl(q){return 'https://www.google.com/maps/search/?api=1&query='+encodeURIComponent(q);}
function icon(n){return '<svg aria-hidden="true"><use href="#i-'+n+'"/></svg>';}
var R={rain:'☔ Rain',tired:'😴 Tired',late:'⏰ Late',ahead:'⏩ Ahead',bored:'🥱 Bored',closed:'🚫 Closed'};
var ORDER=['rain','tired','late','bored','ahead','closed'];
var DOW=['Sun','Mon','Tue','Wed','Thu','Fri','Sat'];
function toast(t){var x=document.getElementById('toast');x.textContent=t;x.classList.add('show');clearTimeout(toast.t);toast.t=setTimeout(function(){x.classList.remove('show');},2400);}
function copy(text,label){
  function ok(){toast(text.length>40?(label||'Copied'):(label||'Copied')+': '+text);}
  try{if(navigator.clipboard&&navigator.clipboard.writeText){navigator.clipboard.writeText(text).then(ok,fallback);return;}}catch(e){}
  fallback();
  function fallback(){var ta=document.createElement('textarea');ta.value=text;ta.setAttribute('readonly','');ta.style.position='fixed';ta.style.opacity='0';document.body.appendChild(ta);ta.select();
    try{document.execCommand('copy');ok();}catch(e){toast('Copy failed. Long-press to copy.');}document.body.removeChild(ta);}
}

/* ---------- the date, in Tokyo ---------- */
function tokyoDate(){
  var q=(location.search.match(/[?&]at=([0-9-]{10})/)||[])[1];
  if(q) return q;
  try{return new Intl.DateTimeFormat('en-CA',{timeZone:'Asia/Tokyo',year:'numeric',month:'2-digit',day:'2-digit'}).format(new Date());}
  catch(e){var n=new Date();return n.getFullYear()+'-'+pad(n.getMonth()+1)+'-'+pad(n.getDate());}
}
var TODAY=tokyoDate();
var START='2028-04-05', END='2028-04-15';
var PHASE=TODAY<START?'before':(TODAY>END?'after':'during');
var CUR=PHASE==='before'?5:(PHASE==='after'?15:+TODAY.slice(8,10));
function daysUntil(){var a=new Date(TODAY+'T00:00:00Z'),b=new Date(START+'T00:00:00Z');return Math.round((b-a)/864e5);}
function dayObj(n){for(var i=0;i<D.days.length;i++)if(D.days[i].d===n)return D.days[i];return null;}
function dkey(n){return '2028-04-'+pad(n);}
function dayNum(n){return n-4;}
function dow(n){return DOW[new Date(Date.UTC(2028,3,n)).getUTCDay()];}

/* ---------- daruma eyes: none before the trip, left during, both after ---------- */
function daruma(n,extra){
  var both=(PHASE==='after')||(n===15&&PHASE!=='before');
  var left=PHASE!=='before';
  return '<use href="#daruma" width="100" height="112"/>'+(left?'<use href="#d-pupil-l" width="100" height="112"/>':'')+(both?'<use href="#d-pupil-r" width="100" height="112"/>':'')+(extra||'');
}
function scene(n){
  return document.getElementById('scene-tpl').innerHTML.replace('<!--DARUMA-->',daruma(n));
}

/* ---------- day view (Today and any day) ---------- */
function doneList(n){return store.get('done:'+n,[]);}
function nextIdx(d){var dl=doneList(d.d);for(var i=0;i<d.stops.length;i++)if(dl.indexOf(i)<0)return i;return -1;}

function essentials(d){
  var i=nextIdx(d);
  if(i<0) return '<div class="essentials one"><div><span>All stops done</span><b>'+esc(d.homeBy)+'</b></div></div>';
  var s=d.stops[i], st=s.st?ST[s.st]:null, ride=s.ride||[null,'',''];
  var L=ride[0]?LINES[ride[0]]:null;
  var c1='<div><span>'+(L?esc(L.en)+' '+'<span lang="ja">'+esc(L.jp)+'</span> · ':'')+esc(ride[1])+'</span><b>'+esc(ride[2])+'</b></div>';
  var c2='<div><span>'+(st?'Get off':'Next')+'</span><b>'+(st?ru(st.jp,st.kana)+' '+esc(st.ro):esc(s.name.split(/[:→+]/)[0]))+'</b></div>';
  var c3='<div><span>Exit · <span lang="ja">出口</span></span><b>'+(s.exit?ru(s.exit[0],s.exit[1])+'<small>'+esc(s.exit[2])+'</small>':'—')+'</b></div>';
  var c4=s.stamp==='goshuin'?'<div><span>Stamps · <span lang="ja">御朱印</span></span><b>~9:00–16:30</b></div>':
         '<div><span>Today</span><b>'+esc(d.homeBy)+'</b></div>';
  return '<div class="essentials">'+c1+c2+c3+c4+'</div>';
}

function ticket(d,s,i,plan,w,wi,chosen,isNext,used){
  var stub=plan?'<span>Plan</span>':'<span>Swap</span>';
  var tag='';
  if(!plan) tag='<span class="why why-tag">'+w.t.map(function(t){return R[t];}).join(' · ')+'</span>';
  else if(s.fits&&s.fits.length) tag='<span class="why ok-tag">✓ '+s.fits.map(function(r){return R[r].split(' ')[1]+'-safe';}).join(', ')+'</span>';
  var body;
  if(plan){
    var st=s.st?ST[s.st]:null;
    var where='';
    if(st){where='<div class="where">'+st.b.map(function(b){return lb(b[0],b[1],b[2]);}).join('')+'<span><span lang="ja">'+esc(st.jp)+'</span> '+esc(st.ro)+(s.exit?' · '+esc(s.exit[2]):'')+(st.v?' <span class="verify">verify</span>':'')+'</span></div>';}
    else if(s.ride&&s.ride[1]) where='<div class="where"><span>'+esc(s.ride[1])+(s.ride[2]?' · '+esc(s.ride[2]):'')+'</span></div>';
    body='<h3>'+esc(s.name)+(s.verify?' <span class="verify">verify</span>':'')+'</h3>'+where+'<p class="note">'+esc(s.text)+'</p>'+
      '<div class="acts">'+(s.map?'<a class="btn sm" href="'+mapUrl(s.map)+'" target="_blank" rel="noopener">Map</a>':'')+
      (s.stamp?'<a class="btn sm quiet stamp-chip" href="#stamps">'+(s.stamp==='goshuin'?'御朱印 Goshuin':'駅スタンプ Station stamp')+'</a>':'')+'</div>';
  }else{
    body='<h3>'+esc(w.n)+'</h3><div class="where"><span>↳ '+esc(w.h)+'</span></div><p class="note">'+esc(w.p)+'</p>'+
      '<div class="acts">'+(w.m?'<a class="btn sm" href="'+mapUrl(w.m)+'" target="_blank" rel="noopener">Map</a>':'')+(chosen?'<button class="btn sm" data-unswap="'+d.d+':'+i+'">Back to plan</button>':'<button class="btn sm pine" data-swap="'+d.d+':'+i+':'+wi+'">Use this</button>')+'</div>';
  }
  var sg=plan?s.sign:(w.sign||null), ic=plan?s.icon:(w.icon||s.icon);
  return '<article class="ticket'+(plan?'':' swap')+(chosen?' chosen':'')+'" data-why="'+(plan?'plan':w.t.join(' '))+'">'+
    '<div class="main"><div class="pict">'+icon(ic)+(sg?sign(sg):'<span class="sign"><span class="ro">'+(plan?'':'Plan B')+'</span></span>')+tag+'</div>'+body+'</div>'+
    '<div class="stub">'+stub+'<b class="slot">'+esc(s.slot)+'</b></div>'+(used?'<span class="cancel">USED</span>':'')+'</article>';
}

function deck(d,s,i,isNext,used){
  var ch=store.get('swap:'+d.d+':'+i,null);
  var cards=[ticket(d,s,i,true,null,null,false,isNext,used&&ch==null)];
  s.swaps.forEach(function(w,wi){cards.push(ticket(d,s,i,false,w,wi,ch===wi,isNext,used&&ch===wi));});
  var n=cards.length;
  var foot='<div class="deck-foot">'+(n>1?'<span class="count">1/'+n+'</span><span class="dots">'+cards.map(function(_,k){return '<i class="'+(k?'':'on')+'"></i>';}).join('')+'</span><span class="hint">'+(ch!=null?'Swap chosen':'Swipe for swaps →')+'</span>':'<span class="hint">No swaps needed</span>')+
    (isNext?'<button class="btn sm primary done-btn" data-done="'+d.d+':'+i+'">✓ Done</button>':'')+
    (used?'<button class="btn sm quiet done-btn" data-undo="'+d.d+':'+i+'">Undo</button>':'')+'</div>';
  return '<div class="deck" data-fits="'+(s.fits||[]).join(' ')+'" data-day="'+d.d+'" data-stop="'+i+'" data-chosen="'+(ch==null?'':ch+1)+'"><div class="track">'+cards.join('')+'</div>'+foot+'</div>';
}

function carry(d){
  var items=d.carry||[]; if(!items.length) return '';
  var key='carry:'+d.d, got=store.get(key,[]), started=store.get('start:'+d.d,false);
  if(started) return '<button class="carry-mini" data-reopen="'+d.d+'">✓ Packed for the day · tap to reopen the list</button>';
  return '<section class="carry"><h3>Before you leave</h3><p class="small muted" style="margin:0 0 6px">Tick what\'s in the bag. Saved on this phone.</p>'+
    items.map(function(t,k){var on=got.indexOf(k)>=0;return '<button class="carry-item'+(on?' on':'')+'" data-carry="'+d.d+':'+k+'"><span class="box">'+(on?'✓':'')+'</span>'+esc(t)+'</button>';}).join('')+
    '<button class="btn primary" data-start="'+d.d+'" style="margin-top:10px;width:100%">Start the day</button></section>';
}

function renderDay(n,isToday){
  var d=dayObj(n); var h='';
  var meta=dow(n).toUpperCase()+' · APR '+n+' · '+d.city.toUpperCase();
  if(!isToday) h+='<a class="back" href="#days">← All days</a>';
  h+='<header class="hero"><div class="emb"><span class="sun">'+dayNum(n)+'</span><b>'+esc(meta)+'</b></div><h2>'+esc(d.title)+'</h2><div class="hero-jp" lang="ja">'+esc(d.jp)+'</div>'+scene(n)+'</header>';
  if(isToday&&PHASE==='before') h+='<div class="callout plan-b"><span class="mon">⏳</span><p><b>'+daysUntil()+' days to go.</b> This is Day 1. During the trip, Today opens on the real date in Tokyo.</p></div>';
  if(isToday&&PHASE==='after') h+='<div class="callout"><span class="mon">✓</span><p><b>Wish granted.</b> Both of the daruma\'s eyes are painted. Welcome home.</p></div>';
  if(isToday) h+=todayStampSlot();
  h+='<div class="daynote"><span class="status '+d.status+'">'+d.status+'</span> '+esc(d.note)+'</div>';
  h+=carry(d);
  var reasons=ORDER.filter(function(r){return d.stops.some(function(s){return s.swaps.some(function(w){return w.t.indexOf(r)>=0;});});});
  h+='<div class="essentials-wrap">'+essentials(d)+'</div>'+(reasons.length?'<div class="pin"><div class="reasons"><span class="lbl">Why swap?</span><button class="chip on" data-r="all"><i>Plan</i></button>'+reasons.map(function(r){return '<button class="chip" data-r="'+r+'"><i>'+R[r]+'</i></button>';}).join('')+'</div></div>':'');
  var nx=nextIdx(d), dl=doneList(n);
  h+='<div class="timeline" style="--lc:var('+d.lineVar+')">'+d.stops.map(function(s,i){var used=dl.indexOf(i)>=0;return '<div class="stop'+(i===nx?' now':'')+(used?' done':'')+'"><i class="pin-dot"></i>'+deck(d,s,i,i===nx,used)+'</div>';}).join('')+'</div>';
  h+=recharge(d);
  h+='<div class="callout plan-b home"><span class="mon">➜</span><p><b>Getting home.</b> '+esc(d.home)+'</p></div>';
  var v=document.getElementById('view'); v.innerHTML='<section class="dayview">'+h+'</section>';
  wireDecks(v);
}

function wireDecks(root){
  root.querySelectorAll('.deck').forEach(function(dk){
    var t=dk.querySelector('.track'),cnt=dk.querySelector('.count'),dots=[].slice.call(dk.querySelectorAll('.dots i')),n=t.children.length;
    function idx(){var w=t.children[0].getBoundingClientRect().width+10;return Math.max(0,Math.min(n-1,Math.round(t.scrollLeft/w)));}
    t.addEventListener('scroll',function(){if(!cnt)return;var i=idx();cnt.textContent=(i+1)+'/'+n;dots.forEach(function(x,j){x.classList.toggle('on',j===i);});},{passive:true});
    dk.goto=function(i){var c=t.children[i];if(c)t.scrollLeft=c.offsetLeft-t.offsetLeft-2;};
    if(dk.dataset.chosen) dk.goto(+dk.dataset.chosen);
  });
}
function applyReason(r){
  document.querySelectorAll('#view .deck').forEach(function(dk){
    var hint=dk.querySelector('.hint'); if(!hint) return;
    var cards=[].slice.call(dk.querySelectorAll('.ticket'));
    cards.forEach(function(c){c.classList.remove('suggested');});
    if(r==='all'){dk.goto(dk.dataset.chosen?+dk.dataset.chosen:0);hint.className='hint';hint.textContent=dk.dataset.chosen?'Swap chosen':(cards.length>1?'Swipe for swaps →':'No swaps needed');return;}
    var k=-1;cards.forEach(function(c,j){if(k<0&&j>0&&c.dataset.why.split(' ').indexOf(r)>=0)k=j;});
    if(k>0){dk.goto(k);cards[k].classList.add('suggested');hint.className='hint fit';hint.textContent=R[r].split(' ').slice(1).join(' ')+' swap shown';}
    else if((dk.dataset.fits||'').split(' ').indexOf(r)>=0){dk.goto(0);hint.className='hint fit';hint.textContent='✓ Plan already works';}
    else{dk.goto(0);hint.className='hint';hint.textContent='Keep the plan';}
  });
}

/* ---------- Days ---------- */
function renderDays(){
  var groups=[['Tokyo','東京',[5,6,7,8,9,10]],['Osaka + Nara','大阪・奈良',[11,12,13]],['Tokyo, last night','東京',[14,15]]];
  var h='<h1 class="view-title">Days</h1>';
  groups.forEach(function(g){
    h+='<h4 class="group">'+esc(g[0])+' <span lang="ja">'+g[1]+'</span></h4><div class="daylist">';
    g[2].forEach(function(n){var d=dayObj(n);var isT=(n===CUR&&PHASE==='during');
      h+='<a class="dayrow'+(isT?' today':'')+'" href="#day-'+pad(n)+'"><span class="sun">'+dayNum(n)+'</span><span class="t"><b>'+dow(n).toUpperCase()+' · APR '+n+(isT?' · TODAY':'')+'</b><span>'+esc(d.title)+'</span><span class="jp" lang="ja">'+esc(d.jp)+'</span></span><span class="status '+d.status+'">'+d.status+'</span></a>';});
    h+='</div>';
  });
  document.getElementById('view').innerHTML='<section class="days-view">'+h+'</section>';
}

/* ---------- Stamps ---------- */
/* Kids' names or initials are typed in on the phone and kept there, never in the published guide.
   Ticks are stored under fixed slots A and B, so renaming keeps them. */
var KIDS=['A','B'];
function kidName(k){var n=store.get('kids',{});return n[k]||('Kid '+k);}
function renderStamps(){
  var got=store.get('stamps',{}), rally=store.get('rally',{});
  function count(k){var c=0;Object.keys(got).forEach(function(id){if(got[id]&&got[id].indexOf(k)>=0)c++;});return c;}
  function row(s,type,i){
    var id=type+i, g=got[id]||[], any=g.length>0;
    return '<div class="srow'+(any?' got':'')+'"><span class="ring'+(s[0].length>4?' long':'')+'" lang="ja" style="transform:rotate('+(any?[-4,3,-2,4,-3,2,-4,3,-2][i%9]:0)+'deg)">'+esc(s[0])+'</span>'+
      '<span class="sinfo"><b>'+esc(s[2])+'</b><span lang="ja">'+esc(s[1])+'</span><span class="muted">Apr '+s[3]+(s[4]?' · '+esc(s[4]):'')+(s[5]?' · optional':'')+(s[6]?' <span class="verify">verify</span>':'')+'</span></span>'+
      '<span class="kids">'+KIDS.map(function(k){var on=g.indexOf(k)>=0;return '<button class="kid'+(on?' on':'')+'" data-stamp="'+id+':'+k+'" aria-pressed="'+on+'">'+(on?'✓ ':'')+esc(kidName(k))+'</button>';}).join('')+'</span></div>';
  }
  var h='<header class="stamps-head"><svg class="sd" viewBox="0 0 100 112" aria-hidden="true"><g class="mascot-d" style="filter:url(#block)">'+daruma(CUR)+'</g></svg><div><h1 class="view-title">Stamps</h1><p class="muted" style="margin:0">'+KIDS.map(function(k){return esc(kidName(k))+' '+count(k);}).join(' · ')+' collected. Tap a name when they get one.</p></div></header>';
  h+='<h4 class="group">Goshuin <span lang="ja">御朱印</span> · temples and shrines</h4><p class="small muted">Pray first, then ask for the stamp. Cash, ¥300–500 each, windows about 9:00–16:30.</p><div class="slist">'+D.goshuin.map(function(s,i){return row(s,'g',i);}).join('')+'</div>';
  h+='<section class="rally"><h3><svg viewBox="0 0 100 112" width="26" height="29" aria-hidden="true"><use href="#daruma" width="100" height="112"/></svg> Katsuō-ji daruma rally <span lang="ja">勝尾寺</span></h3><p class="small muted" style="margin:0 0 8px">Six stamps on one postcard, included with ¥500 admission. Apr 12. <span class="verify">verify</span></p>'+
    KIDS.map(function(k){var r=rally[k]||[];return '<div class="rally-row"><b>'+esc(kidName(k))+'</b>'+[0,1,2,3,4,5].map(function(j){var on=r.indexOf(j)>=0;return '<button class="rdot'+(on?' on':'')+'" data-rally="'+k+':'+j+'" aria-pressed="'+on+'" aria-label="'+esc(kidName(k))+' stamp '+(j+1)+'">'+(on?'✓':(j+1))+'</button>';}).join('')+'</div>';}).join('')+'</section>';
  h+='<h4 class="group">Station stamps <span lang="ja">駅スタンプ</span></h4><p class="small muted">Free, one notebook each. Not every station has one, so treat them as a bonus.</p><div class="slist">'+D.eki.map(function(s,i){return row(s,'e',i);}).join('')+'</div>';
  var named=store.get('kids',null);
  var names='<details class="kidnames"'+(named?'':' open')+'><summary>'+(named?'Change names':'Who is collecting? Add their names')+'</summary><div class="row">'+
    KIDS.map(function(k){return '<label class="small">Collector '+k+'<input data-kid="'+k+'" maxlength="10" value="'+esc(named&&named[k]||'')+'" placeholder="Name or initials"></label>';}).join('')+'</div></details>';
  h=named?h+names:h.replace('</header>','</header>'+names);
  h+='<p class="small muted saved">Ticks and names save on this phone only.</p>';
  document.getElementById('view').innerHTML='<section class="stamps-view">'+h+'</section>';
}

/* ---------- Help ---------- */
function bedKey(){if(PHASE==='during'&&CUR>=11&&CUR<=13)return 'osaka';return 'ueno';}
function lodgeCard(key,isTonight){
  var L=D.lodge[key], f=store.get('lodge:'+key,{});
  return '<section class="lodge'+(isTonight?' tonight':'')+'"><div class="lodge-head">'+(isTonight?'<span class="tag-tonight">Tonight</span>':'')+'<h3>'+ru(L.jp,L.kana)+' '+esc(L.title)+'</h3><span class="muted small">'+esc(L.nights)+'</span></div>'+
    '<p class="small muted" style="margin:0 0 8px">'+esc(L.status)+'. '+esc(L.near)+'</p>'+
    '<label>Name<input data-lodge="'+key+':name" value="'+esc(f.name||L.name)+'"></label>'+
    '<label>Address in Japanese (for drivers)<textarea rows="2" data-lodge="'+key+':ja" placeholder="Paste from the booking once confirmed">'+esc(f.ja||'')+'</textarea></label>'+
    '<label>Address in English<textarea rows="2" data-lodge="'+key+':en" placeholder="Paste from the booking">'+esc(f.en||'')+'</textarea></label>'+
    '<label>Notes (door code, host phone)<input data-lodge="'+key+':note" value="'+esc(f.note||'')+'"></label>'+
    '<div class="row"><button class="btn primary" data-driver="'+key+'">Show to driver</button><button class="btn" data-copyaddr="'+key+'">Copy address</button></div>'+
    '<p class="small muted" style="margin:8px 0 0">These fields save on this phone only. They never go into the published guide.</p></section>';
}
function renderHelp(){
  var k=bedKey(), other=k==='ueno'?'osaka':'ueno';
  var h='<h1 class="view-title">Help</h1>';
  h+='<h4 class="group">Tonight\'s bed</h4>'+lodgeCard(k,true)+lodgeCard(other,false);
  h+='<h4 class="group">Emergency <span lang="ja">緊急</span></h4><div class="elist">'+D.emergency.map(function(e){return '<button class="erow" data-copy="'+esc(e[0])+'" data-label="'+esc(e[3])+'"><b class="num">'+esc(e[0])+'</b><span><b>'+esc(e[3])+'</b>'+(e[1]?' '+ru(e[1],e[2]):'')+'<span class="muted">'+esc(e[4])+'</span></span><span class="copy">Copy</span></button>';}).join('')+'</div>'+
    '<p class="small muted">Tap a number to copy it, then paste in the Phone app. Links can\'t dial from inside the guide. Embassy and hotline numbers: re-check before the trip.</p>';
  h+='<h4 class="group">Sign words</h4><div class="gloss">'+D.gloss.map(function(g){return '<div><span class="kj">'+ru(g[0],g[1])+'</span><span class="en">'+esc(g[2])+'</span><span class="ro">'+esc(g[3])+'</span></div>';}).join('')+'</div>';
  h+='<h4 class="group">Getting around</h4><div class="around">'+D.around.map(function(a){return '<div class="panel"><h3>'+a[0]+'</h3><p class="small" style="margin:6px 0 0">'+a[1]+'</p></div>';}).join('')+'</div>';
  var M=D.meta||{}, standalone=(window.navigator.standalone===true)||(window.matchMedia&&matchMedia('(display-mode: standalone)').matches);
  h+='<h4 class="group">Works with no signal</h4><div class="panel offline install">'+(standalone?
    '<h3>✓ Home-screen app</h3><p class="small" style="margin:6px 0 10px">This copy opens with no signal. Open it once a week with signal before the trip so it picks up changes.</p>':
    '<h3>Put it on your home screen</h3><ol class="small">'+(M.appUrl?'<li>Open <b>'+esc(M.appUrl)+'</b> in Safari.</li>':'<li>Open the guide\'s home-screen link in Safari.</li>')+
    '<li>Tap the Share button (the square with an arrow), then <b>Add to Home Screen</b>.</li><li>Open it from the new daruma icon once, with signal. After that it opens offline, and Near me can use GPS.</li></ol>'+
    '<p class="small" style="margin:0 0 10px">Same steps on a second phone. Ticks, swaps and addresses save on each phone separately.</p>'+(M.appUrl?'<button class="btn sm" data-copy="'+esc(M.appUrl)+'" data-label="Link">Copy the link</button>':''))+
    '<p class="small" style="margin:10px 0">Paper backup: this text, pasted into Notes once the addresses are filled in.</p><button class="btn" data-cardtext="1">Copy help card text</button>'+
    '<p class="small muted" style="margin:10px 0 0">Guide '+esc(M.version||'')+' · updated '+esc(M.built||'')+'</p></div>';
  document.getElementById('view').innerHTML='<section class="help-view">'+h+'</section>';
}

/* ---------- print sheet ---------- */
function buildPrint(){
  var h='<h1>Japan 2028 · Help card</h1>';
  ['ueno','osaka'].forEach(function(k){var L=D.lodge[k],f=store.get('lodge:'+k,{});
    h+='<div class="p-lodge"><h2>'+esc(L.jp)+' '+esc(L.title)+' · '+esc(L.nights)+'</h2><p><b>'+esc(f.name||L.name)+'</b></p><p class="p-ja" lang="ja">'+(f.ja?esc(f.ja):'住所: ______________________________')+'</p><p>'+(f.en?esc(f.en):'Address: ______________________________')+'</p><p>'+esc(L.near)+'</p>'+(f.note?'<p>'+esc(f.note)+'</p>':'')+'</div>';});
  h+='<h2>Emergency</h2><ul>'+D.emergency.map(function(e){return '<li><b>'+esc(e[0])+'</b> '+esc(e[3])+(e[1]?' ('+esc(e[1])+')':'')+'</li>';}).join('')+'</ul>';
  h+='<h2>Sign words</h2><p>'+D.gloss.map(function(g){return '<b lang="ja">'+esc(g[0])+'</b> '+esc(g[2]);}).join(' · ')+'</p>';
  document.getElementById('print').innerHTML=h;
}

/* ---------- driver card ---------- */
function showDriver(key){
  var L=D.lodge[key],f=store.get('lodge:'+key,{});
  var o=document.getElementById('driver');
  o.querySelector('.ja').innerHTML=f.ja?esc(f.ja):'<span class="muted" style="font-size:20px">Add the Japanese address in Help first.</span>';
  o.querySelector('.en').textContent=(f.name||L.name)+(f.en?' · '+f.en:'');
  o.classList.add('show');
}

/* ---------- Near me: hand-picked spots, sorted by distance (GPS works with no signal) ---------- */
var KIND={stamp:'🔴 Stamps',food:'🍡 Food',anime:'🎮 Anime + games',ninja:'🥷 Ninja + samurai',culture:'⛩️ Culture',rest:'🪑 Rest'};
var KIND_ORDER=['stamp','food','anime','ninja','culture','rest'];
var KIND_ICON={stamp:'torii',food:'onigiri',anime:'gemu',play:'gemu',ninja:'shuriken',culture:'tera',rest:'bench'};
function kindOf(s){return s.k==='play'?'anime':s.k;}
function distM(a,b){var R=6371000,t=Math.PI/180,dLa=(b.lat-a.lat)*t,dLo=(b.lng-a.lng)*t;
  var x=Math.sin(dLa/2)*Math.sin(dLa/2)+Math.cos(a.lat*t)*Math.cos(b.lat*t)*Math.sin(dLo/2)*Math.sin(dLo/2);return 2*R*Math.asin(Math.sqrt(x));}
function bearing(a,b){var t=Math.PI/180,y=Math.sin((b.lng-a.lng)*t)*Math.cos(b.lat*t),x=Math.cos(a.lat*t)*Math.sin(b.lat*t)-Math.sin(a.lat*t)*Math.cos(b.lat*t)*Math.cos((b.lng-a.lng)*t);
  return (Math.atan2(y,x)/t+360)%360;}
var DIRS=[['N','↑'],['NE','↗'],['E','→'],['SE','↘'],['S','↓'],['SW','↙'],['W','←'],['NW','↖']];
function dirOf(a,b){return DIRS[Math.round(bearing(a,b)/45)%8];}
function howFar(m){
  if(m<90) return 'Right here';
  var w=Math.max(2,Math.round(m*1.25/75));
  if(m<=1600) return '~'+w+' min walk';
  if(m<=2500) return '~'+w+' min walk, or a short train';
  return (m/1000).toFixed(m<10000?1:0)+' km · take a train';
}
function areaPos(name){for(var i=0;i<D.areas.length;i++)if(D.areas[i][0]===name)return {lat:D.areas[i][1],lng:D.areas[i][2],src:'area',label:name};return null;}
function defaultArea(){return store.get('near:area',null)||(PHASE==='during'?D.dayArea[String(CUR)]:null)||'Ueno';}
/* where we are: GPS fix if we have a recent one in Japan, else the chosen area */
var FRAMED=(function(){try{return window.top!==window;}catch(e){return true;}})();
var HERE=null, GEO={state:FRAMED?'framed':'idle'};
function inJapan(p){return p.lat>24&&p.lat<46&&p.lng>122&&p.lng<154;}
function locate(done){
  if(!navigator.geolocation){GEO={state:'none'};return done&&done();}
  GEO={state:'busy'};
  navigator.geolocation.getCurrentPosition(function(p){
    var pos={lat:p.coords.latitude,lng:p.coords.longitude,acc:Math.round(p.coords.accuracy),src:'gps',t:Date.now()};
    store.set('geo:on',true);
    if(inJapan(pos)){HERE=pos;store.set('geo:last',pos);GEO={state:'ok'};}
    else GEO={state:'away',acc:pos.acc};
    done&&done();
  },function(err){GEO={state:err&&err.code===1?'denied':'fail'};done&&done();},{enableHighAccuracy:true,timeout:15000,maximumAge:60000});
}
function here(){
  if(HERE&&HERE.src==='gps'&&Date.now()-HERE.t<15*60000) return HERE;
  return areaPos(defaultArea());
}
function stampNeed(id){var got=store.get('stamps',{})[id]||[];return KIDS.filter(function(k){return got.indexOf(k)<0;}).map(kidName);}
function tokyoHour(){try{return +new Intl.DateTimeFormat('en-GB',{timeZone:'Asia/Tokyo',hour:'2-digit',hour12:false}).format(new Date());}catch(e){return 12;}}
function sorted(pos){return D.near.map(function(s){return {s:s,m:distM(pos,s)};}).sort(function(a,b){return a.m-b.m;});}
function nearestStamp(pos){
  var list=sorted(pos);
  for(var i=0;i<list.length;i++){var s=list[i].s;if(s.stamp&&stampNeed(s.stamp).length)return list[i];}
  return null;
}
function stampBanner(pos,compact){
  var n=nearestStamp(pos);
  if(!n) return '<div class="stampbar done"><span class="seal">✓</span><p><b>Every stamp on the list is collected.</b> The daruma approves.</p></div>';
  var s=n.s, need=stampNeed(s.stamp), d=dirOf(pos,s), goshuin=s.stamp.charAt(0)==='g', hr=tokyoHour();
  var closed=goshuin&&PHASE==='during'&&(hr<9||hr>=17), soon=goshuin&&PHASE==='during'&&hr===16;
  return '<a class="stampbar" href="#near"><span class="seal" lang="ja">'+esc(s.jp.slice(0,2))+'</span><p><span class="eyebrow">'+(n.m<=2500?'Stamp nearby':'Nearest stamp')+'</span><b>'+esc(s.n)+'</b>'+
    '<span>'+(pos.src==='gps'?(n.m<90?'Right here':'<span class="dir" aria-hidden="true">'+d[1]+'</span> '+esc(howFar(n.m))+' '+d[0]):'From '+esc(pos.label)+': '+esc(howFar(n.m)))+' · '+esc(need.join(' and '))+(need.length>1?' still need it':' still needs it')+'</span>'+
    (closed?'<span class="warn">Stamp window is likely closed now (about 9:00–16:30)</span>':(soon?'<span class="warn">Stamp window closes around 16:30. Go now if you want it.</span>':''))+'</p>'+(compact?'<span class="go">›</span>':'')+'</a>';
}
function spotCard(x,pos){
  var s=x.s, d=dirOf(pos,s), k=kindOf(s), need=s.stamp?stampNeed(s.stamp):null;
  var dist=pos.src==='gps'?(x.m<90?esc(howFar(x.m)):'<span class="dir" aria-hidden="true">'+d[1]+'</span> '+esc(howFar(x.m))+' <span class="muted">'+d[0]+'</span>'):esc(howFar(x.m))+' <span class="muted">from '+esc(pos.label)+'</span>';
  return '<article class="spot k-'+k+(need&&!need.length?' collected':'')+'"><div class="spot-top">'+icon(s.ic||KIND_ICON[s.k])+
    '<span class="sign"><span class="kj">'+ru(s.jp,s.kana)+'</span><span class="ro">'+esc(s.ro)+'</span></span><span class="spot-dist">'+dist+'</span></div>'+
    '<h3>'+esc(s.n)+(s.v?' <span class="verify">verify</span>':'')+'</h3>'+
    '<p class="inside"><b>Inside:</b> '+esc(s.in)+'</p><p class="kidline"><b>For the kids:</b> '+esc(s.kids)+'</p>'+
    (s.h?'<p class="small muted" style="margin:0">'+esc(s.h)+'</p>':'')+
    (need?'<p class="needline">'+(need.length?'🔴 '+esc(need.join(' and '))+(need.length>1?' still need':' still needs')+' this stamp':'✓ Both collectors have this stamp')+'</p>':'')+
    '<div class="acts"><a class="btn sm" href="'+mapUrl(s.n+' '+s.jp)+'" target="_blank" rel="noopener">Map</a>'+(s.stamp?'<a class="btn sm quiet stamp-chip" href="#stamps">Stamps</a>':'')+'</div></article>';
}
function renderNear(){
  var pos=here(), f=store.get('near:filter','all'), more=store.get('near:more',false);
  var h='<h1 class="view-title">Near me</h1>';
  var status;
  if(GEO.state==='busy') status='<span class="gps busy">📍 Finding you…</span>';
  else if(pos.src==='gps') status='<span class="gps ok">📍 GPS · within ~'+(pos.acc>999?'1 km+':pos.acc+' m')+'</span><button class="btn sm quiet" data-locate="1">Refresh</button>';
  else if(GEO.state==='away') status='<span class="gps">You\'re not in Japan yet. Showing spots around <b>'+esc(pos.label)+'</b>.</span>';
  else if(GEO.state==='denied') status='<span class="gps">Location is off for this app. Showing <b>'+esc(pos.label)+'</b>. Turn it on in Settings, or pick an area.</span>';
  else if(GEO.state==='fail'||GEO.state==='none') status='<span class="gps">No GPS fix. Showing <b>'+esc(pos.label)+'</b>. Step outside and try again.</span><button class="btn sm" data-locate="1">Try again</button>';
  else if(GEO.state==='framed') status='<span class="gps">GPS only works in the home-screen app (see Help). Showing <b>'+esc(pos.label)+'</b>; pick your area below.</span>';
  else status='<button class="btn primary" data-locate="1">📍 Use my location</button><span class="gps">Or showing <b>'+esc(pos.label)+'</b>.</span>';
  h+='<div class="gpsrow">'+status+'</div>';
  h+=stampBanner(pos,false);
  h+='<details class="areas"'+(pos.src==='gps'?'':' open')+'><summary>Pick an area instead</summary><div class="reasons wrap">'+D.areas.map(function(a){return '<button class="chip'+(pos.src!=='gps'&&pos.label===a[0]?' on':'')+'" data-area="'+esc(a[0])+'"><i>'+esc(a[0])+'</i></button>';}).join('')+'</div></details>';
  h+='<div class="pin"><div class="reasons"><span class="lbl">Show</span><button class="chip'+(f==='all'?' on':'')+'" data-nf="all"><i>All</i></button>'+KIND_ORDER.map(function(k){return '<button class="chip'+(f===k?' on':'')+'" data-nf="'+k+'"><i>'+KIND[k]+'</i></button>';}).join('')+'</div></div>';
  var list=sorted(pos).filter(function(x){return f==='all'||kindOf(x.s)===f;});
  var close=list.filter(function(x){return x.m<=2500;});
  var show=more?list:(close.length>=4?close:list.slice(0,6));
  h+='<div class="spots">'+show.map(function(x){return spotCard(x,pos);}).join('')+'</div>';
  if(show.length<list.length) h+='<button class="btn" data-nmore="1" style="width:100%">Show '+(list.length-show.length)+' farther spots</button>';
  h+='<p class="small muted">Walking times are straight-line estimates. Hours are rough: check the map before you walk over. The map button needs signal; the distances and arrows don\'t.</p>';
  document.getElementById('view').innerHTML='<section class="near-view">'+h+'</section>';
}
/* ---------- Recharge card on each day ---------- */
function recharge(d){
  var r=d.rest; if(!r) return '';
  return '<section class="recharge"><h3><svg aria-hidden="true"><use href="#i-bench"/></svg> Recharge stop</h3><p class="small muted" style="margin:0 0 6px">For the last stretch home: sit, cool down, one small fun thing.</p>'+
    '<div class="rrow"><span class="rk">🪑 Sit</span><span>'+esc(r.sit)+'</span></div>'+
    '<div class="rrow"><span class="rk">🍧 Snack</span><span>'+esc(r.snack)+'</span></div>'+
    '<div class="rrow"><span class="rk">🎯 Fun</span><span>'+esc(r.play)+'</span></div>'+
    (r.near?'<a class="btn sm quiet" href="#near" data-goarea="'+esc(r.near)+'">More rest spots near '+esc(r.near)+' →</a>':'')+'</section>';
}
/* Today: stamp banner. Uses GPS only if it was allowed before, so opening the app never pops a prompt. */
function todayStampSlot(){
  if(PHASE!=='during') return '<a class="stampbar quiet" href="#near"><span class="seal">📍</span><p><b>Near me</b><span>Stamps and fun spots around you, with what\'s inside.</span></p><span class="go">›</span></a>';
  return '<div id="todaystamp">'+stampBanner(here(),true)+'</div>';
}
function refreshTodayStamp(){var el=document.getElementById('todaystamp');if(el)el.innerHTML=stampBanner(here(),true);}

/* ---------- routing ---------- */
function route(){
  var hsh=(location.hash||'#today').slice(1), tab='today';
  var m=hsh.match(/^day-(\d\d)$/);
  if(m&&dayObj(+m[1])){tab='days';renderDay(+m[1],false);store.set('lastDay',+m[1]);}
  else if(hsh==='days'){tab='days';renderDays();}
  else if(hsh==='stamps'){tab='stamps';renderStamps();}
  else if(hsh==='help'){tab='help';renderHelp();}
  else if(hsh==='near'){tab='near';if(GEO.state==='idle'&&store.get('geo:on',false))locate(function(){if(location.hash==='#near')rerenderKeepScroll();});renderNear();}
  else {renderDay(CUR,true);}
  document.querySelectorAll('.app-tabs button').forEach(function(b){b.classList.toggle('on',b.dataset.tab===tab);b.setAttribute('aria-current',b.dataset.tab===tab?'page':'false');});
  window.scrollTo(0,0);
}
function rerenderKeepScroll(){var y=window.scrollY;route();window.scrollTo(0,y);}

/* ---------- events ---------- */
document.addEventListener('click',function(e){
  var b=e.target.closest('button,a'); if(!b) return;
  var ds=b.dataset;
  if(ds.tab){var tg='#'+ds.tab;if(location.hash===tg)route();else location.hash=tg;return;}
  if(ds.r){var bar=b.parentNode;bar.querySelectorAll('.chip').forEach(function(x){x.classList.toggle('on',x===b);});applyReason(ds.r);return;}
  if(ds.done){var p=ds.done.split(':'),dl=store.get('done:'+p[0],[]);if(dl.indexOf(+p[1])<0)dl.push(+p[1]);store.set('done:'+p[0],dl);rerenderKeepScroll();toast('Stop done. Next one is up.');return;}
  if(ds.undo){var q=ds.undo.split(':'),ul=store.get('done:'+q[0],[]).filter(function(x){return x!==+q[1];});store.set('done:'+q[0],ul);rerenderKeepScroll();return;}
  if(ds.swap){var s=ds.swap.split(':');store.set('swap:'+s[0]+':'+s[1],+s[2]);rerenderKeepScroll();toast('Swapped. The plan is one swipe back.');return;}
  if(ds.unswap){var u=ds.unswap.split(':');try{localStorage.removeItem('jp28:swap:'+u[0]+':'+u[1]);}catch(x){}rerenderKeepScroll();return;}
  if(ds.carry){var c=ds.carry.split(':'),g=store.get('carry:'+c[0],[]),k=+c[1];g=g.indexOf(k)>=0?g.filter(function(x){return x!==k;}):g.concat([k]);store.set('carry:'+c[0],g);rerenderKeepScroll();return;}
  if(ds.start){store.set('start:'+ds.start,true);rerenderKeepScroll();return;}
  if(ds.reopen){store.set('start:'+ds.reopen,false);rerenderKeepScroll();return;}
  if(ds.stamp){var t=ds.stamp.split(':'),all=store.get('stamps',{}),arr=all[t[0]]||[],add=arr.indexOf(t[1])<0;arr=add?arr.concat([t[1]]):arr.filter(function(x){return x!==t[1];});all[t[0]]=arr;store.set('stamps',all);rerenderKeepScroll();if(add)wobble();return;}
  if(ds.rally){var r=ds.rally.split(':'),ra=store.get('rally',{}),ar=ra[r[0]]||[],j=+r[1],ad=ar.indexOf(j)<0;ar=ad?ar.concat([j]):ar.filter(function(x){return x!==j;});ra[r[0]]=ar;store.set('rally',ra);rerenderKeepScroll();if(ad)wobble();return;}
  if(ds.locate){locate(function(){if(location.hash==='#near')rerenderKeepScroll();});rerenderKeepScroll();return;}
  if(ds.area){HERE=null;store.set('near:area',ds.area);rerenderKeepScroll();return;}
  if(ds.nf){store.set('near:filter',ds.nf);store.set('near:more',false);rerenderKeepScroll();return;}
  if(ds.nmore){store.set('near:more',true);rerenderKeepScroll();return;}
  if(ds.goarea){HERE=null;store.set('near:area',ds.goarea);store.set('near:filter','rest');store.set('near:more',false);}
  if(ds.copy){copy(ds.copy,ds.label);return;}
  if(ds.driver){showDriver(ds.driver);return;}
  if(ds.copyaddr){var f=store.get('lodge:'+ds.copyaddr,{});var a=f.ja||f.en;if(a)copy(a,'Address');else toast('Add the address first');return;}
  if(ds.closedriver){document.getElementById('driver').classList.remove('show');return;}
  if(ds.cardtext){var lines=['JAPAN 2028 · HELP CARD',''];['ueno','osaka'].forEach(function(k){var L=D.lodge[k],f=store.get('lodge:'+k,{});lines.push(L.jp+' '+L.title+' ('+L.nights+')',(f.name||L.name),(f.ja||'住所: (add after booking)'),(f.en||''),L.near,'');});
    lines.push('EMERGENCY');D.emergency.forEach(function(e){lines.push(e[0]+'  '+e[3]+(e[1]?' '+e[1]:''));});lines.push('','SIGN WORDS');D.gloss.forEach(function(g){lines.push(g[0]+' ('+g[1]+') '+g[2]);});
    copy(lines.join('\n'),'Help card copied');return;}
});
document.addEventListener('change',function(e){var el=e.target;if(!el.dataset||!el.dataset.kid)return;var n=store.get('kids',{});n[el.dataset.kid]=el.value.trim();store.set('kids',n);rerenderKeepScroll();});
document.addEventListener('input',function(e){var el=e.target;if(!el.dataset||!el.dataset.lodge)return;var p=el.dataset.lodge.split(':'),f=store.get('lodge:'+p[0],{});f[p[1]]=el.value;store.set('lodge:'+p[0],f);});
function wobble(){var m=document.querySelector('.stamps-head .mascot-d');if(!m)return;m.classList.remove('wobble');void m.getBoundingClientRect();m.classList.add('wobble');}
window.addEventListener('hashchange',route);
window.__guide={buildPrint:buildPrint,PHASE:PHASE,CUR:CUR,TODAY:TODAY};
route();
if(PHASE==='during'&&store.get('geo:on',false)){
  var askGeo=function(){locate(function(){if(location.hash==='#near')rerenderKeepScroll();else refreshTodayStamp();});};
  try{navigator.permissions.query({name:'geolocation'}).then(function(r){if(r.state==='granted')askGeo();},function(){});}catch(e){}
}
/* offline: the home-screen app caches itself (does nothing inside Claude) */
try{if('serviceWorker' in navigator&&(location.protocol==='https:'||location.hostname==='localhost')&&window.top===window)navigator.serviceWorker.register('sw.js').catch(function(){});}catch(e){}
})();
