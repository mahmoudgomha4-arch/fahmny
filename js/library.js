/* مكتبة Fahmny: عرض الكتب، التفاصيل، القارئ. تقرأ من Firebase وتسقط على النسخة المحلية */
const $=s=>document.querySelector(s),J=(k,d)=>{try{return JSON.parse(localStorage.getItem(k))??d}catch(e){return d}},W=(k,v)=>{try{localStorage.setItem(k,JSON.stringify(v))}catch(e){}};
const esc=t=>String(t).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
const toast=m=>{const t=$('#toast');t.textContent=m;t.classList.add('on');clearTimeout(toast.t);toast.t=setTimeout(()=>t.classList.remove('on'),2200)};
const setTheme=t=>{document.documentElement.dataset.theme=t;W('fh_theme',t)};setTheme((localStorage.getItem('fh_theme')||'').replace(/"/g,'')==='dark'?'dark':'light');
const RM=matchMedia('(prefers-reduced-motion:reduce)').matches;
let D={},st={tab:'all',q:'',sub:'',grade:'',sem:'',year:''},rd=null;
const arr=o=>o?Object.entries(o).map(([id,v])=>({id,...v})):[];
async function get(n){try{const r=await fetch(FB.url+'/'+n+'.json');if(!r.ok)throw 0;const j=await r.json();if(!j)throw 0;return[j,1]}catch(e){return[n.split('/').reduce((o,k)=>o&&o[k],SEED),0]}}
const bk=id=>D.books.find(b=>b.id===id),sb=b=>D.sub[b.subjectId]||{};
const cover=b=>`<div class="bk" style="--c1:${sb(b).color1||'#0a45ff'};--c2:${sb(b).color2||'#5ad1ff'}"><div class="bk-in"><b>${esc(sb(b).code||'')}</b><span>${esc(b.title)}</span><em>${b.type==='bank'?'بنك أسئلة':'ملزمة شرح'}</em></div></div>`;
const reads=b=>(b.reads||0)+(J('fh_reads',{})[b.id]||0);
const rate=b=>{const m=J('fh_rate',{})[b.id]||0,n=(b.ratingCount||0)+(m?1:0);return{avg:n?((b.ratingSum||0)+m)/n:0,n,m}};
const fmt=d=>new Date(d).toLocaleDateString('ar-EG',{year:'numeric',month:'long',day:'numeric'});
const count=(el,n)=>{if(RM)return el.textContent=n;const t0=performance.now();(function f(t){const p=Math.min(1,(t-t0)/900);el.textContent=Math.round(n*p);p<1&&requestAnimationFrame(f)})(t0)};
const EM={all:'مفيش كتب مطابقة للبحث',new:'مفيش كتب جديدة في آخر 30 يوم',top:'لسه محدش قرأ كتب. كن أول قارئ!',fav:'مفضلتك فاضية، اضغط ♡ على أي كتاب',recent:'لسه ما قرأتش أي كتاب'};

const FP=[[5,60,92,-14,0,.6],[13,16,74,10,2,1.2],[26,68,62,8,0,.8],[33,6,54,-8,3,1.5],[57,74,70,-10,1,.9],[65,10,84,14,0,.7],[77,58,96,-12,0,.5],[87,18,64,9,2,1.4],[91,72,56,-6,3,1.6],[46,88,58,12,2,1.1]];
const hero=()=>$('#float').innerHTML=FP.map((p,i)=>`<div class="fb" style="--x:${p[0]};--y:${p[1]};--w:${p[2]};--r:${p[3]};--b:${p[4]};--d:${p[5]};--i:${i}">${cover(D.books[i%D.books.length])}</div>`).join('');
addEventListener('pointermove',e=>{const h=$('#hero');h.style.setProperty('--mx',(e.clientX/innerWidth*2-1).toFixed(3));h.style.setProperty('--my',(e.clientY/innerHeight*2-1).toFixed(3))},{passive:true});

const card=b=>{const f=J('fh_favs',[]).includes(b.id);return`<div class="card" tabindex="0" role="button" data-id="${b.id}" aria-label="${esc(b.title)}">${cover(b)}<button class="fav${f?' on':''}" data-fav="${b.id}" aria-pressed="${f}" aria-label="مفضلة">${f?'♥':'♡'}</button><h3>${esc(b.title)}</h3><p>${esc(sb(b).code||'')} · ${b.pages} صفحات</p></div>`};
function render(){const F=J('fh_favs',[]),R=J('fh_last',{});
 let L=D.books.filter(b=>(!st.sub||b.subjectId===st.sub)&&(!st.grade||b.grade===st.grade)&&(!st.sem||b.semester===st.sem)&&(!st.year||b.year===st.year)&&(!st.q||(b.title+b.author+sb(b).title+b.desc).toLowerCase().includes(st.q)));
 if(st.tab==='new')L=L.filter(b=>Date.now()-new Date(b.addedAt)<2592e6);
 if(st.tab==='top')L=L.filter(b=>reads(b)>0).sort((a,b)=>reads(b)-reads(a));
 if(st.tab==='fav')L=L.filter(b=>F.includes(b.id));
 if(st.tab==='recent')L=L.filter(b=>R[b.id]).sort((a,b)=>R[b.id]-R[a.id]);
 $('#grid').innerHTML=L.length?L.map(card).join(''):`<div class="empty"><b>📭</b><h3>${EM[st.tab]}</h3></div>`;
 const io='IntersectionObserver'in window&&new IntersectionObserver(es=>es.forEach(e=>{if(e.isIntersecting){e.target.classList.add('in');io.unobserve(e.target)}}),{threshold:.1});
 document.querySelectorAll('#grid .card').forEach(c=>io?io.observe(c):c.classList.add('in'))}

function toggleFav(id){const F=J('fh_favs',[]),i=F.indexOf(id);i<0?F.push(id):F.splice(i,1);W('fh_favs',F);toast(i<0?'اتضاف للمفضلة ♥':'اتشال من المفضلة');render();if(!$('#modal').hidden)openBook(id)}
const lock=on=>document.body.classList.toggle('lock',on);
function openBook(id){const b=bk(id),r=rate(b),f=J('fh_favs',[]).includes(id),sim=D.books.filter(x=>x.id!==id).sort((x,y)=>(y.subjectId===b.subjectId)-(x.subjectId===b.subjectId)).slice(0,4);
 $('#mb').innerHTML=`<div class="det"><div class="dc">${cover(b)}</div><div><h2>${esc(b.title)}</h2><p class="mut">${esc(b.author)} · ${esc(sb(b).title||'')}</p><div class="tags"><span>${esc(b.grade)}</span><span>${esc(b.semester)}</span><span>${esc(b.year)}</span><span>${b.pages} صفحات</span></div><p>${esc(b.desc)}</p><p class="mut">أُضيف ${fmt(b.addedAt)} · قُرئ ${reads(b)} مرة</p><div class="rt">${[1,2,3,4,5].map(i=>`<button class="st${i<=Math.round(r.avg)?' on':''}" data-s="${i}" data-id="${id}" aria-label="${i} نجوم">★</button>`).join('')}<small>${r.n?r.avg.toFixed(1)+' ('+r.n+' تقييم)':'لا توجد تقييمات بعد'}${r.m?' · تقييمك '+r.m:''}</small></div><div class="acts"><button class="lb-btn" data-read="${id}">قراءة الكتاب</button>${b.downloadable&&b.pdfUrl?`<a class="lb-btn ghost" href="${esc(b.pdfUrl)}" download>تحميل</a>`:`<button class="lb-btn ghost" disabled>التحميل غير متاح</button>`}<button class="lb-btn ghost" data-fav="${id}">${f?'♥ في المفضلة':'♡ أضف للمفضلة'}</button></div></div></div><h3>كتب مشابهة</h3><div class="sim">${sim.map(x=>`<div class="card" tabindex="0" role="button" data-id="${x.id}">${cover(x)}<h3>${esc(x.title)}</h3></div>`).join('')}</div>`;
 $('#modal').hidden=false;lock(1);$('#mx').focus()}
const closeModal=()=>{$('#modal').hidden=true;lock(!$('#reader').hidden)};

async function pages(b){const L=arr(D.les[b.subjectId]).sort((a,c)=>a.order-c.order);
 if(b.type==='bank'){const[Q]=await get('questions/'+b.subjectId);return arr(Q).sort((a,c)=>a.order-c.order).map((q,i)=>({t:'سؤال '+(i+1),h:`<h3>${q.text}</h3><ol class="op">${q.options.map((o,k)=>`<li class="${k==q.correct?'ok':''}">${esc(o)}${k==q.correct?' ✅':''}</li>`).join('')}</ol><p class="mut">راجع درس: ${esc((D.les[b.subjectId][q.lesson]||{}).title||'')}</p>`}))}
 return[...L.map(l=>({t:'شرح',h:`<h2>${l.title}</h2><div>${l.body}</div>`})),...arr(D.faq[b.subjectId]).sort((a,c)=>a.order-c.order).map(f=>({t:'سؤال وجواب',h:`<h3>${f.q}</h3><p>${f.a}</p>`}))]}
async function read(id){const b=bk(id),R=J('fh_last',{}),rr=J('fh_reads',{});R[id]=Date.now();rr[id]=(rr[id]||0)+1;W('fh_last',R);W('fh_reads',rr);
 closeModal();$('#reader').hidden=false;lock(1);$('#reader').classList.toggle('night',J('fh_night',false));$('#reader').style.setProperty('--fs',J('fh_fs',19)+'px');$('#rt').textContent=b.title;
 if(b.pdfUrl){$('#rb').innerHTML=`<iframe src="${esc(b.pdfUrl)}" title="${esc(b.title)}"></iframe>`;$('#rf').hidden=true;return}
 $('#rf').hidden=false;$('#rb').innerHTML='<div class="empty">جاري التحميل…</div>';const p=await pages(b);
 rd={b,p,i:Math.min(J('fh_page',{})[id]||0,p.length-1)};draw()}
function draw(){const{p,i,b}=rd;$('#rb').innerHTML=`<article class="pg"><small>${p[i].t}</small>${p[i].h}</article>`;$('#rn').textContent=`${i+1} / ${p.length}`;$('#bar').style.width=(i+1)/p.length*100+'%';$('#prev').disabled=!i;$('#next').disabled=i==p.length-1;const P=J('fh_page',{});P[b.id]=i;W('fh_page',P);$('#rb').scrollTop=0;if(i==p.length-1&&p.length>1)toast('وصلت لآخر صفحة 🎉')}
const go=d=>{if(rd&&!$('#reader').hidden&&rd.i+d>=0&&rd.i+d<rd.p.length){rd.i+=d;draw()}};
const closeReader=()=>{$('#reader').hidden=true;rd=null;lock(0);cont();render()};
function cont(){const R=J('fh_last',{}),id=Object.keys(R).sort((a,b)=>R[b]-R[a])[0],b=id&&bk(id),el=$('#cont');el.hidden=!b;if(b){el.textContent=`كمّل القراءة: ${b.title} (ص ${(J('fh_page',{})[id]||0)+1})`;el.onclick=()=>read(id)}}

document.addEventListener('click',e=>{const t=e.target,f=t.closest('[data-fav]'),s=t.closest('.st'),r=t.closest('[data-read]'),c=t.closest('.card[data-id]');
 if(f){e.stopPropagation();return toggleFav(f.dataset.fav)}
 if(s){const m=J('fh_rate',{});m[s.dataset.id]=+s.dataset.s;W('fh_rate',m);toast('شكراً على تقييمك ★');return openBook(s.dataset.id)}
 if(r)return read(r.dataset.read);if(c)return openBook(c.dataset.id);
 if(t.id==='modal')closeModal()});
document.addEventListener('keydown',e=>{const c=e.target.closest&&e.target.closest('.card[data-id]');
 if(e.key==='Enter'&&c)return openBook(c.dataset.id);
 if(e.key==='Escape')return $('#reader').hidden?closeModal():closeReader();
 if(e.key==='ArrowLeft')go(1);if(e.key==='ArrowRight')go(-1)});
let tx=0;$('#rb').addEventListener('touchstart',e=>tx=e.touches[0].clientX,{passive:true});$('#rb').addEventListener('touchend',e=>{const d=e.changedTouches[0].clientX-tx;if(Math.abs(d)>70)go(d>0?1:-1)});
$('#mx').onclick=closeModal;$('#rx').onclick=closeReader;$('#next').onclick=()=>go(1);$('#prev').onclick=()=>go(-1);
const fsz=d=>{const v=Math.min(30,Math.max(14,J('fh_fs',19)+d));W('fh_fs',v);$('#reader').style.setProperty('--fs',v+'px')};$('#fp').onclick=()=>fsz(2);$('#fm').onclick=()=>fsz(-2);
$('#nt').onclick=()=>{const n=!J('fh_night',false);W('fh_night',n);$('#reader').classList.toggle('night',n)};
$('#thm').onclick=()=>setTheme(document.documentElement.dataset.theme==='dark'?'light':'dark');
$('#tabs').onclick=e=>{const b=e.target.closest('button');if(!b)return;document.querySelectorAll('#tabs button').forEach(x=>x.classList.toggle('on',x===b));st.tab=b.dataset.t;render()};
$('#q').oninput=e=>{st.q=e.target.value.trim().toLowerCase();render()};
[['fsub','sub'],['fgr','grade'],['fsem','sem'],['fyr','year']].forEach(([i,k])=>$('#'+i).onchange=e=>{st[k]=e.target.value;render()});

(async function init(){
 $('#grid').innerHTML=Array(8).fill('<div class="card skl"><div class="bk"></div><h3></h3></div>').join('');
 const R=await Promise.all(['subjects','books','lessons','faq'].map(get)),live=R.every(x=>x[1]),[s,b,l,f]=R.map(x=>x[0]);
 D.sub=Object.fromEntries(arr(s).map(x=>[x.id,x]));D.books=arr(b).sort((x,y)=>y.addedAt.localeCompare(x.addedAt)||x.order-y.order);D.les=l;D.faq=f;
 const opt=(id,all,vals)=>$('#'+id).innerHTML=`<option value="">${all}</option>`+vals.map(v=>`<option value="${esc(v[0])}">${esc(v[1])}</option>`).join('');
 const U=k=>[...new Set(D.books.map(x=>x[k]))].map(v=>[v,v]);
 opt('fsub','كل المواد',Object.entries(D.sub).map(([i,x])=>[i,x.title]));opt('fgr','كل الصفوف',U('grade'));opt('fsem','كل الفصول',U('semester'));opt('fyr','كل السنوات',U('year'));
 hero();count($('#n1'),D.books.length);count($('#n2'),Object.keys(D.sub).length);count($('#n3'),D.books.reduce((a,x)=>a+x.pages,0));
 $('#status').textContent=live?'🟢 متصل بقاعدة بيانات Fahmny':'🟡 نسخة محلية. استورد ملف الـ JSON في Firebase لتفعيل الاتصال';
 render();cont()})();
