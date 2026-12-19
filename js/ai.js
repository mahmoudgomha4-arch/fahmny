/* ===== مساعد Fahmny الذكي: يرد ويتحكم في الموقع ===== */
const AIK='fh_ai',aiH=[];
const cfg=()=>{const s=ld(AIK,{});return{provider:s.provider||CFG.provider,key:s.key||CFG.key,model:s.model||CFG.model,proxy:s.proxy||CFG.proxy}};
const hasKey=()=>{const c=cfg();return !!(c.proxy||(c.key&&!/ضع/.test(c.key)))};
const aiDef=p=>({gemini:'gemini-3.5-flash',openai:'gpt-4o-mini'}[p]||'claude-sonnet-5-5');
const setTheme=t=>{document.documentElement.dataset.theme=t;sv('fh_theme',t)};setTheme(ld('fh_theme','light'));
const aiFmt=t=>esc(t).replace(/\*\*(.+?)\*\*/g,'<b>$1</b>').replace(/`([^`]+)`/g,'<code>$1</code>').replace(/\n/g,'<br>');

/* الأوامر اللي يقدر المساعد ينفذها */
function aiAct(a){const n=+a.subject;
 switch(a.do){
  case'home':case'progress':home();break;
  case'open':if(S[n]){open_(n);tab(+a.tab||0)}break;
  case'search':home();$('#q').value=a.q||'';srch(a.q||'');break;
  case'focus':home();if(!!pi!==(a.on!==false))pomo();break;
  case'theme':setTheme(a.mode==='dark'?'dark':'light');break;
  case'logout':$('#out').click();break}}

/* سياق الطالب للموديل */
function aiSys(){const p=ld('fh_prog',{}),home_=!!$('#mn .grid');
 return 'أنت مساعد Fahmny لطلاب IT بجامعة أسيوط التكنولوجية. اتكلم بالعامية المصرية المبسطة، باختصار وتشجيع، واشرح خطوة بخطوة.\n'+
 'أنت تتحكم في الموقع. ردك نص عادي قصير (3 جمل بحد أقصى) بدون JSON. لو محتاج تتحكم في الموقع أضف في آخر الرد سطر جديد يبدأ بـ ::: ثم مصفوفة JSON للأوامر، مثال: :::[{"do":"home"}]\n'+
 'الأوامر: {"do":"open","subject":رقم,"tab":0 شرح|1 أسئلة|2 اختبار|3 مساعد} ، {"do":"home"} ، {"do":"search","q":"كلمة"} ، {"do":"focus","on":true|false} ، {"do":"theme","mode":"dark|light"} ، {"do":"logout"}\n'+
 'نفّذ أوامر فقط لما الطالب يطلبها أو تفيده.\nالمواد:\n'+S.map((s,i)=>i+': '+s.t+' ('+s.c+')').join('\n')+
 '\nالمكان الآن: '+(home_?'الصفحة الرئيسية':'مادة '+(cur?cur.t:''))+
 '\nنتائج الطالب: '+(Object.entries(p).map(([k,v])=>k+' '+v.best+'%').join('، ')||'لم يبدأ اختبارات')+
 (!home_&&cur?'\nمحتوى المادة: '+cur.sm.map(x=>x[0]+': '+x[1].replace(/<[^>]+>/g,' ')).join(' | ').slice(0,1200):'')}

const aiSplit=t=>{const i=t.indexOf(':::');let a=[];if(i>=0){try{a=JSON.parse(t.slice(i+3).trim())}catch(e){}}return{r:(i<0?t:t.slice(0,i)).replace(/:{1,2}$/,'').trim(),a:Array.isArray(a)?a:[]}};

async function aiCall(msgs,on){msgs=[...msgs];while(msgs[0]&&msgs[0].role!=='user')msgs.shift();
 const c=cfg(),sys=aiSys(),J={'Content-Type':'application/json'},signal=AbortSignal.timeout(40000);let r,j;
 if(c.proxy){r=await fetch(c.proxy,{method:'POST',headers:J,body:JSON.stringify({system:sys,messages:msgs}),signal});j=await r.json();return j.text}
 if(c.provider==='gemini'){const g=[];msgs.forEach(m=>{const o=m.role==='assistant'?'model':'user',l=g[g.length-1];l&&l.role===o?l.parts[0].text+='\n'+m.content:g.push({role:o,parts:[{text:m.content}]})});
  const gc={maxOutputTokens:900};if(/^gemini-3/.test(c.model))gc.thinkingConfig={thinkingLevel:'MINIMAL'};
  r=await fetch('https://generativelanguage.googleapis.com/v1beta/models/'+encodeURIComponent(c.model)+':streamGenerateContent?alt=sse',{method:'POST',headers:{...J,'x-goog-api-key':c.key},body:JSON.stringify({systemInstruction:{parts:[{text:sys}]},contents:g,generationConfig:gc}),signal});
  if(!r.ok){j=await r.json().catch(()=>({}));throw Error(j.error?.message||r.status)}
  const rd=r.body.getReader(),dc=new TextDecoder();let buf='',out='';
  const ev=l=>{if(!l.startsWith('data:'))return;try{out+=(JSON.parse(l.slice(5)).candidates?.[0]?.content?.parts||[]).map(x=>x.thought?'':x.text||'').join('');on&&on(out)}catch(e){}};
  for(;;){const{done,value}=await rd.read();if(done)break;buf+=dc.decode(value,{stream:true});const ls=buf.split('\n');buf=ls.pop();ls.forEach(ev)}
  ev(buf);return out}
 if(c.provider==='openai'){r=await fetch('https://api.openai.com/v1/chat/completions',{method:'POST',headers:{...J,Authorization:'Bearer '+c.key},body:JSON.stringify({model:c.model,messages:[{role:'system',content:sys},...msgs]}),signal});j=await r.json();if(!r.ok)throw Error(j.error?.message||r.status);return j.choices[0].message.content}
 r=await fetch('https://api.anthropic.com/v1/messages',{method:'POST',headers:{...J,'x-api-key':c.key,'anthropic-version':'2023-06-01','anthropic-dangerous-direct-browser-access':'true'},body:JSON.stringify({model:c.model,max_tokens:1000,system:sys,messages:msgs}),signal});
 j=await r.json();if(!r.ok)throw Error(j.error?.message||r.status);return j.content.map(x=>x.text||'').join('')}

/* الوضع التجريبي (بدون مفتاح): يفهم الأوامر ويتحكم في الموقع */
const SK=[['python|بايثون|برمجة',0],['cyber|امن|أمن|سيبر',1],['essentials|اساسيات|أساسيات',2],['physics|فيزياء',3],['math|رياضيات',4],['english|انجليزي|إنجليزي|لغات',5]];
const CMD=/افتح|روح|وديني|ابدأ|ابدا|شغل|اعرض|وريني|ابحث عن|دور على|وقف|ارجع|رجعني|فعل|الوضع (ال)?(داكن|فاتح)|سجل خروج/;
function aiLocal(v,cmd){if(cmd&&!CMD.test(v.toLowerCase()))return null;const q=v.toLowerCase(),A=[],sub=SK.find(k=>new RegExp(k[0]).test(q));let r,h=0;
 if(/داكن|دارك|ليلي|dark/.test(q)){A.push({do:'theme',mode:'dark'});r='فعّلت الوضع الداكن 🌙'}
 else if(/فاتح|نهاري|light/.test(q)){A.push({do:'theme',mode:'light'});r='رجعت الوضع الفاتح ☀️'}
 else if(/تركيز|بومودورو|pomodoro/.test(q)){const on=!/وقف|ايقاف|إيقاف/.test(q);A.push({do:'focus',on});r=on?'بدأت جلسة تركيز 25 دقيقة، بالتوفيق!':'وقفت الجلسة.'}
 else if(/ابحث عن|دور على/.test(q)){const w=q.split(/ابحث عن|دور على/)[1].trim();A.push({do:'search',q:w});r='دورت لك على «'+w+'»'}
 else if(/تقدم|نتيجت|مستوا/.test(q)){const p=ld('fh_prog',{});A.push({do:'progress'});r=Object.keys(p).length?'نتائجك: '+Object.entries(p).map(([k,x])=>k+' '+x.best+'%').join('، '):'لسه ما بدأتش أي اختبار، جرب تبدأ واحد!'}
 else if(/الرئيسية|home/.test(q)){A.push({do:'home'});r='رجعتك للصفحة الرئيسية.'}
 else if(/خروج|سجل خروج/.test(q)){A.push({do:'logout'});r='تمام، بسجلك خروج.'}
 else if(sub){const t=/اختبار|امتحن|quiz/.test(q)?2:/اسئلة|أسئلة/.test(q)?1:0;A.push({do:'open',subject:sub[1],tab:t});r='فتحت لك '+S[sub[1]].t+(['',' على الأسئلة المحلولة',' على الاختبار'][t])}
 else{if(cmd)return null;r=reply(v);h=1}
 return{r,a:A,h}}

/* الشات (يستبدل الشات القديم) */
function mountChat(el){const on=hasKey();
 el.innerHTML='<div class="c2"><small class="ai-st">'+(on?'🟢 الذكاء الاصطناعي متصل':'🟡 وضع تجريبي بدون مفتاح — أضف مفتاح API من زر ⚙ في الأعلى')+'</small><div class="msgs"></div><div class="cin"><input placeholder="اسأل أو اطلب: افتح اختبار الفيزياء"><button aria-label="إرسال"><i class="fa-solid fa-paper-plane"></i></button></div></div>';
 const m=el.querySelector('.msgs'),i=el.querySelector('input'),r=()=>{m.innerHTML=H.map(x=>`<div class="b ${x[0]}">${x[1]}</div>`).join('');m.scrollTop=m.scrollHeight};
 const done=(o,raw)=>{H.pop();H.push(['a',o.h?o.r:aiFmt(o.r)]);aiH.push({role:'assistant',content:raw||o.r});i.disabled=false;r();o.a.forEach(aiAct);i.focus()};
 async function s(){const v=i.value.trim();if(!v||i.disabled)return;H.push(['u',esc(v)]);aiH.push({role:'user',content:v});i.value='';
  const L=aiLocal(v,1);if(L){H.push(['a','']);return done(L)}
  i.disabled=true;H.push(['a','<span class="typing">بفكر…</span>']);r();
  if(!hasKey())return done(aiLocal(v));
  try{const t=await aiCall(aiH.slice(-8),x=>{const q=aiSplit(x).r;if(q){H[H.length-1][1]=aiFmt(q);r()}});done(aiSplit(t),t)}
  catch(e){done({r:'⚠️ '+esc(e.name==='TimeoutError'?'الرد اتأخر، جرّب تاني':e.message)+'<br>راجع المفتاح من ⚙ الإعدادات.',a:[],h:1})}}
 el.querySelector('button').onclick=s;i.onkeydown=e=>{if(e.key==='Enter')s()};r()}

/* الإعدادات والوضع الداكن */
$('#gear').onclick=()=>{const c=cfg();$('#stp').value=c.provider;$('#stk').value=/ضع/.test(c.key)?'':c.key;$('#stmod').value=c.model;$('#stm').classList.remove('hide')};
$('#stcl').onclick=()=>$('#stm').classList.add('hide');
$('#stsv').onclick=()=>{const p=$('#stp').value;sv(AIK,{provider:p,key:$('#stk').value.trim(),model:$('#stmod').value.trim()||aiDef(p)});$('#stm').classList.add('hide');toast(hasKey()?'تم الحفظ، المساعد متصل ✅':'تم الحفظ (لسه بدون مفتاح)')};
$('#thm').onclick=()=>setTheme(document.documentElement.dataset.theme==='dark'?'light':'dark');
$('#stp').onchange=e=>{const m=$('#stmod');if(!m.value||['gemini-3.5-flash','gpt-4o-mini','claude-sonnet-5-5'].includes(m.value))m.value=aiDef(e.target.value)};
