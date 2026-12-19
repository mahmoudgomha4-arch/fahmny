
const $=s=>document.querySelector(s);
const ld=(k,d)=>{try{return JSON.parse(localStorage.getItem(k))||d}catch(e){return d}};
const sv=(k,v)=>{try{localStorage.setItem(k,JSON.stringify(v))}catch(e){}};
const esc=t=>t.replace(/[&<>]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;'}[c]));
const toast=m=>{const t=$('#toast');t.textContent=m;t.classList.add('on');setTimeout(()=>t.classList.remove('on'),2200)};


/* ===== الدخول ===== */
const ph=v=>/^01\d{9}$/.test(v);
$('#tl').onclick=()=>sw(0);$('#ts').onclick=()=>sw(1);
function sw(n){$('#fl').classList.toggle('hide',!!n);$('#fs').classList.toggle('hide',!n);$('#tl').classList.toggle('on',!n);$('#ts').classList.toggle('on',!!n)}
$('#fg').onclick=()=>$('#fm').classList.remove('hide');
$('#fx').onclick=()=>$('#fm').classList.add('hide');
$('#fgo').onclick=()=>{if(!ph($('#fp').value.trim()))return toast('اكتب رقم هاتف صحيح (11 رقم)');$('#fm').classList.add('hide');toast('استعادة الحساب هتتفعل بعد ربط Firebase. حالياً أنشئ حساب جديد')};
const hs=async(p,w)=>{try{const b=await crypto.subtle.digest('SHA-256',new TextEncoder().encode('fh:'+p+':'+w));return[...new Uint8Array(b)].map(x=>x.toString(16).padStart(2,'0')).join('')}catch(e){return w}};
$('#bs').onclick=async()=>{const n=$('#sn').value.trim(),p=$('#sp').value.trim(),c=$('#sc').value.trim(),w=$('#sw').value;
 if(!n||!c)return toast('اكتب الاسم والكود الجامعي');if(!ph(p))return toast('رقم الهاتف لازم يكون 11 رقم');if(w.length<6)return toast('كلمة المرور 6 أحرف على الأقل');
 const u=ld('fh_users',{});if(u[p])return toast('الرقم ده مسجل قبل كده، سجّل دخول');u[p]={n,c,w:await hs(p,w)};sv('fh_users',u);enter(n)};
$('#bl').onclick=async()=>{const p=$('#lp').value.trim(),w=$('#lw').value;if(!ph(p))return toast('اكتب رقم هاتف صحيح (11 رقم)');if(!w)return toast('اكتب كلمة المرور');
 const u=ld('fh_users',{})[p];if(!u)return toast('مفيش حساب بالرقم ده، أنشئ حساب جديد');
 if(u.w!==await hs(p,w)&&u.w!==w)return toast('كلمة المرور غير صحيحة');enter(u.n)};
function enter(n){sv('fh_cur',n);const w=$('#wel');w.textContent='مرحباً بكم في Fahmny '+(n==='يا طالب'?'يا طالب':'يا '+n);w.classList.remove('hide');setTimeout(()=>{w.classList.add('hide');home()},1800)}
$('#out').onclick=()=>{try{localStorage.removeItem('fh_cur')}catch(e){}clearInterval(T);$('#app').classList.add('hide');$('#auth').classList.remove('hide')};

/* ===== لوحة التحكم ===== */
const SL=['python','cyber','it','physics','math','english'];S.forEach((s,i)=>s.img='assets/img/subjects/'+SL[i]+'.svg');
let cur,T,pt=1500,pi=null,H=[['a','أهلاً! أنا مساعد Fahmny. اسألني في أي مادة من المواد الستة.']];
const fmt=n=>String(n/60|0).padStart(2,'0')+':'+String(n%60).padStart(2,'0');
/* ===== النشاط والإنجاز ===== */
const day=(d=new Date())=>d.getFullYear()+'-'+d.getMonth()+'-'+d.getDate();
function logAct(k,s,pc){const a=ld('fh_log',[]);a.unshift({t:Date.now(),k,s,pc});sv('fh_log',a.slice(0,40))}
function streak(){const ds=new Set(ld('fh_log',[]).map(x=>day(new Date(x.t))));let n=0,d=new Date();if(!ds.has(day(d)))d.setDate(d.getDate()-1);while(ds.has(day(d))){n++;d.setDate(d.getDate()-1)}return n}
const ago=t=>{const m=(Date.now()-t)/6e4|0;return m<1?'الآن':m<60?'من '+m+' دقيقة':m<1440?'من '+(m/60|0)+' ساعة':'من '+(m/1440|0)+' يوم'};
function home(){clearInterval(T);$('#auth').classList.add('hide');$('#app').classList.remove('hide');
 const nm=ld('fh_cur',''),guest=nm==='يا طالب',p=ld('fh_prog',{}),v=Object.values(p),n=v.reduce((a,x)=>a+x.n,0),avg=v.length?Math.round(v.reduce((a,x)=>a+x.best,0)/v.length):0,
 lg=ld('fh_log',[]),sk=streak(),td=lg.some(x=>x.k==='quiz'&&day(new Date(x.t))===day()),h=new Date().getHours(),gr=h<12?'صباح الخير':h<18?'أهلاً':'مساء الخير',
 L=ld('fh_lastsub',null),w=S.map((s,i)=>[i,p[s.t]?p[s.t].best:-1]).sort((a,b)=>a[1]-b[1])[0],
 rec=w[1]<0?`ابدأ أول اختبار في «${S[w[0]].t}»`:w[1]<70?`راجع «${S[w[0]].t}»، أفضل نتيجة ليك ${w[1]}%`:'مستواك ممتاز! أعد اختبار أي مادة لتثبّت معلوماتك';
 $('#un').textContent=nm;
 $('#mn').innerHTML=`<section class="hi"><h2>${gr} ${guest?'يا طالب':'يا '+esc(nm)}،<br>جاهز تذاكر النهاردة؟</h2><div class="chips"><span>🔥 ${sk} ${sk===1?'يوم':'أيام'} متتالية</span><span>🎯 هدف اليوم: ${td?1:0}/1 اختبار</span></div></section>`+
 `<div class="st"><div><b>${n}</b><span>اختبار أنهيته</span></div><div><b>${v.length?avg+'%':'—'}</b><span>متوسط أفضل نتائجك</span></div><div><b>${v.length}/${S.length}</b><span>مواد بدأتها</span></div></div>`+
 `<div class="go2"><div class="cc"><small>كمّل من حيث وقفت</small><h3>${L?S[L.i].t:'لسه ما بدأتش'}</h3><button class="btn s" id="cn">${L?'كمّل '+['الشرح','الأسئلة','الاختبار','المساعد'][L.k]:'ابدأ بأول مادة'}</button></div><div class="cc"><small>توصية لك</small><h3>${rec}</h3><button class="btn s" id="rc">افتح المادة</button></div></div>`+
 `<div class="in"><input id="q" placeholder="ابحث في كل الشروحات والأسئلة..."><i class="fa-solid fa-magnifying-glass"></i></div><div class="sr" id="sr"></div><div class="pomo"><div><b>جلسة تركيز</b><br><small>25 دقيقة مذاكرة بدون تشتيت</small></div><span class="pt" id="pt">${fmt(pt)}</span><button id="pb2">${pi?'إيقاف':'ابدأ'}</button></div><h3 class="sec">المواد الدراسية</h3><div class="grid">`+
 S.map((s,i)=>{const b=p[s.t],pc=b?b.best:0;return `<div class="sub" style="--i:${i}" data-n="${i}" tabindex="0" role="button"><img src="${s.img}" alt=""><div class="tx"><h3>${s.t}</h3><small>${s.c} · ${s.sm.length} دروس · ${s.qz.length} سؤال</small><div class="pb"><i style="width:${pc}%"></i></div><em>${b?'أفضل نتيجة '+pc+'%':'لم تبدأ الاختبار بعد'}</em></div></div>`}).join('')+
 `</div><a class="lbn" href="library.html"><b>📚 المكتبة</b><span>${S.length*2} كتاب: ملزمة شرح وبنك أسئلة لكل مادة</span><i>←</i></a><h3 class="sec">آخر نشاط</h3>`+
 (lg.length?'<ul class="act">'+lg.slice(0,4).map(x=>`<li><span>${x.k==='quiz'?'اختبار':'دراسة'} ${S[x.s].t}${x.k==='quiz'?' — '+x.pc+'%':''}</span><small>${ago(x.t)}</small></li>`).join('')+'</ul>':'<div class="c2">لسه مفيش نشاط، ابدأ أول اختبار وهيظهر هنا.</div>');
 $('#q').oninput=e=>srch(e.target.value);$('#pb2').onclick=pomo;
 $('#cn').onclick=()=>{if(L){open_(L.i);tab(L.k)}else open_(0)};$('#rc').onclick=()=>{open_(w[0]);if(w[1]<0)tab(2)};
 document.querySelectorAll('.sub').forEach(e=>{e.onclick=()=>open_(+e.dataset.n);e.onkeydown=ev=>{if(ev.key==='Enter')open_(+e.dataset.n)}});scrollTo(0,0)}
function srch(q){q=q.trim().toLowerCase();const r=$('#sr'),h=[];if(!q){r.innerHTML='';return}
 S.forEach((s,i)=>{s.sm.forEach(x=>{if((x[0]+x[1]).toLowerCase().includes(q))h.push([i,0,x[0],s.t])});s.qa.forEach(x=>{if((x[0]+x[1]).toLowerCase().includes(q))h.push([i,1,x[0].replace(/<[^>]+>/g,''),s.t])})});
 r.innerHTML=h.length?h.slice(0,8).map(x=>`<button class="hit" data-i="${x[0]}" data-k="${x[1]}"><b>${x[2]}</b><small>${x[3]}</small></button>`).join(''):'<p class="nof">مفيش نتيجة، جرّب كلمة تانية.</p>';
 r.querySelectorAll('.hit').forEach(b=>b.onclick=()=>{open_(+b.dataset.i);tab(+b.dataset.k)})}
function pomo(){const b=$('#pb2');if(pi){clearInterval(pi);pi=null;b.textContent='ابدأ';return}b.textContent='إيقاف';
 pi=setInterval(()=>{pt--;const e=$('#pt');if(e)e.textContent=fmt(pt);if(pt<=0){clearInterval(pi);pi=null;pt=1500;toast('خلصت الجلسة! خد استراحة 5 دقايق');const b2=$('#pb2'),e2=$('#pt');if(b2)b2.textContent='ابدأ';if(e2)e2.textContent=fmt(pt)}},1000)}
function open_(n){cur=S[n];$('#mn').innerHTML=`<button id="bk" class="bk"><i class="fa-solid fa-arrow-right"></i> رجوع</button><div class="ban"><div><h2>${cur.t}</h2><small>${cur.c}</small></div><img src="${cur.img}" alt=""></div><div class="nav">${[['الشرح المبسط','fa-book-open'],['الأسئلة المحلولة','fa-circle-question'],['الاختبار','fa-stopwatch'],['المساعد الذكي','fa-robot']].map((x,k)=>`<button data-k="${k}"><i class="fa-solid ${x[1]}"></i> ${x[0]}</button>`).join('')}</div><div id="tc"></div>`;
 $('#bk').onclick=()=>{clearInterval(T);home()};document.querySelectorAll('.nav button').forEach(b=>b.onclick=()=>tab(+b.dataset.k));tab(0);scrollTo(0,0);const a=ld('fh_log',[])[0];if(!(a&&a.k==='study'&&a.s===n&&Date.now()-a.t<6e5))logAct('study',n)}
function tab(k){clearInterval(T);if(cur)sv('fh_lastsub',{i:S.indexOf(cur),k});document.querySelectorAll('.nav button').forEach((b,i)=>b.classList.toggle('on',i===k));const el=$('#tc');
 if(k===0){el.innerHTML=cur.sm.map(x=>`<div class="c2"><h3>${x[0]}</h3><p>${x[1]}</p></div>`).join('')+'<button class="btn s" id="pdf"><i class="fa-solid fa-file-pdf"></i> معاينة / تحميل ملخص PDF</button>';$('#pdf').onclick=pdf}
 else if(k===1)el.innerHTML=cur.qa.map(x=>`<details><summary>${x[0]}</summary><p>${x[1]}</p></details>`).join('');
 else if(k===2)quiz(el);else mountChat(el)}
function pdf(){const w=window.open('','_blank');if(!w)return toast('اسمح بالنوافذ المنبثقة لفتح الملخص');
 w.document.write(`<html dir="rtl"><head><meta charset="utf-8"><title>${cur.t}</title><link href="https://fonts.googleapis.com/css2?family=IBM+Plex+Sans+Arabic:wght@400;700&display=swap" rel="stylesheet"><style>body{font-family:'IBM Plex Sans Arabic',sans-serif;padding:36px;line-height:2;color:#071641}h1{direction:ltr;text-align:right;margin:0}.br{font-weight:700;color:#0a45ff;direction:ltr;text-align:right;border-bottom:3px solid #0a45ff;padding-bottom:6px;margin-bottom:10px}h3{margin:22px 0 0;border-inline-start:6px solid #0a45ff;padding-inline-start:10px}code{direction:ltr;background:#eaf1ff;color:#0a45ff;padding:0 6px;border-radius:5px}</style></head><body><div class="br">Fahmny — فهمني</div><h1>${cur.t}</h1>`+cur.sm.map(x=>`<h3>${x[0]}</h3><p>${x[1]}</p>`).join('')+'</body></html>');w.document.close();setTimeout(()=>w.print(),800)}
/* ===== الاختبار ===== */
function quiz(el){let left=180;const N=cur.qz.length;
 el.innerHTML=`<div class="qbar"><div class="timer" id="tm">03:00</div><div class="pg"><i id="pgf"></i></div><small id="pgt">0/${N}</small></div>`+cur.qz.map((q,n)=>`<div class="q"><p>${n+1}. ${q[0]}</p>${q[1].map((o,k)=>`<label><input type="radio" name="q${n}" value="${k}"><span>${o}</span></label>`).join('')}</div>`).join('')+'<button class="btn" id="fin">إنهاء الاختبار</button>';
 el.onchange=()=>{if(!$('#pgf'))return;const d=cur.qz.filter((_,n)=>document.querySelector(`input[name=q${n}]:checked`)).length;$('#pgf').style.width=d/N*100+'%';$('#pgt').textContent=d+'/'+N};
 $('#fin').onclick=fin;
 T=setInterval(()=>{left--;$('#tm').textContent=fmt(left);$('#tm').classList.toggle('low',left<=30);if(left<=0)fin()},1000);
 function fin(){clearInterval(T);let sc=0;const weak=new Set();
  const rv=cur.qz.map((q,n)=>{const a=document.querySelector(`input[name=q${n}]:checked`),ok=a&&+a.value===q[2];if(ok)sc++;else weak.add(q[3]);
   return `<div class="q"><i class="fa-solid ${ok?'fa-circle-check ok':'fa-circle-xmark no'}"></i> ${q[0]}<br><small>الإجابة الصحيحة: <b>${q[1][q[2]]}</b>${a&&!ok?' — إجابتك: '+q[1][+a.value]:a?'':' — لم تُجب'}</small></div>`}).join('');
  const pc=Math.round(sc/N*100),pr=ld('fh_prog',{}),o=pr[cur.t]||{best:0,n:0};pr[cur.t]={best:Math.max(o.best,pc),n:o.n+1};sv('fh_prog',pr);logAct('quiz',S.indexOf(cur),pc);
  const wk=weak.size?'<div class="weak"><b>نقاط الضعف:</b><br>'+[...weak].map(i=>`• لديك ضعف في «${cur.sm[i][0]}»، ننصحك بمراجعة هذا الجزء في الشرح المبسط`).join('<br>')+'</div>':'<div class="weak"><b>ممتاز!</b> لا توجد نقاط ضعف.</div>';
  el.innerHTML=`<div class="c2 res"><div class="big">${pc}%</div><h3>نتيجتك: ${sc} من ${N}</h3><p>${pc===100?'أداء كامل، كمّل بنفس المستوى!':pc>=60?'تمام، قربت تتقنها.':'محتاج مراجعة بسيطة وترجع أقوى.'}</p></div>${wk}${rv}<button class="btn s" id="re"><i class="fa-solid fa-rotate-right"></i> إعادة الاختبار</button>`;$('#re').onclick=()=>tab(2);scrollTo(0,0)}}
if('serviceWorker' in navigator&&location.protocol.startsWith('http'))navigator.serviceWorker.register('sw.js').catch(()=>{});

/* ===== الشات ===== */
function mountChat(el){el.innerHTML='<div class="c2"><div class="msgs"></div><div class="cin"><input placeholder="اكتب سؤالك هنا..."><button><i class="fa-solid fa-paper-plane"></i></button></div></div>';
 const m=el.querySelector('.msgs'),i=el.querySelector('input'),r=()=>{m.innerHTML=H.map(x=>`<div class="b ${x[0]}">${x[1]}</div>`).join('');m.scrollTop=m.scrollHeight},
 s=()=>{const v=i.value.trim();if(!v)return;H.push(['u',esc(v)]);i.value='';r();setTimeout(()=>{H.push(['a',reply(v)]);r()},500)};
 el.querySelector('button').onclick=s;i.onkeydown=e=>{if(e.key==='Enter')s()};r()}
$('#fab').onclick=()=>{const s=$('#sheet');s.classList.toggle('hide');if(!s.classList.contains('hide'))mountChat($('#sc2'))};
$('#sx').onclick=()=>$('#sheet').classList.add('hide');

if(ld('fh_cur',''))home();
