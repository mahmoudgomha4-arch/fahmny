/* يولّد قاعدة البيانات من محتوى المشروع: node tools/export-db.js */
const vm=require('vm'),fs=require('fs');
const {S}=vm.runInNewContext(fs.readFileSync('js/data.js','utf8')+'\n'+fs.readFileSync('js/extra.js','utf8')+';({S})',{});
const ids=['python','cyber','it','physics','math','english'],G='الفرقة الأولى',SEM='الفصل الأول',DAY='2026-12-19';
const col=[['#0a45ff','#5ad1ff'],['#6d28d9','#e11d9a'],['#047857','#65a30d'],['#c2410c','#f59e0b'],['#be123c','#fb7185'],['#0f4c5c','#5aa9a0']];
const db={platformSettings:{name:'Fahmny',version:1,grades:[G],semesters:['الفصل الأول','الفصل الثاني'],createdAt:DAY},
 subjects:{},lessons:{},faq:{},questions:{},exams:{},books:{},
 achievements:{first_quiz:{title:'أول اختبار',desc:'أكمل أول اختبار لك',xp:50},streak3:{title:'3 أيام متتالية',desc:'ذاكر 3 أيام ورا بعض',xp:100},perfect:{title:'درجة كاملة',desc:'احصل على 100% في اختبار',xp:150},bookworm:{title:'قارئ نهم',desc:'اقرأ 3 كتب',xp:100}},
 notifications:{welcome:{title:'أهلاً بك في مكتبة Fahmny',body:'تصفح الملازم وبنوك الأسئلة وكمّل قراءتك من حيث توقفت.',target:'all',createdAt:DAY+'T00:00:00Z'}},
 aiSettings:{provider:'anthropic',model:'claude-sonnet-5-5',enabled:false}};
S.forEach((s,i)=>{const id=ids[i],n=s.sm.length;
 db.subjects[id]={title:s.t,code:s.c,order:i,grade:G,semester:SEM,color1:col[i][0],color2:col[i][1],desc:`${s.t}: ${n} دروس مختصرة و${s.qa.length} أسئلة محلولة و${s.qz.length} سؤال اختبار.`};
 db.lessons[id]=Object.fromEntries(s.sm.map((x,k)=>['l'+(k+1),{title:x[0],body:x[1],order:k+1}]));
 db.faq[id]=Object.fromEntries(s.qa.map((x,k)=>['f'+(k+1),{q:x[0],a:x[1],order:k+1}]));
 db.questions[id]=Object.fromEntries(s.qz.map((x,k)=>['q'+(k+1),{type:x[1].length==2?'tf':'mcq',text:x[0],options:x[1],correct:x[2],lesson:'l'+((x[3]||0)+1),order:k+1}]));
 db.exams[id]={title:'اختبار '+s.t,subjectId:id,grade:G,semester:SEM,questionCount:s.qz.length};
 const B=(type,title,desc,pages,o)=>db.books[id+'-'+type]={title:s.t+' — '+title,author:'فريق Fahmny',subjectId:id,type,grade:G,semester:SEM,year:'2026',desc,pages,addedAt:DAY,downloadable:false,pdfUrl:'',reads:0,ratingSum:0,ratingCount:0,order:i*2+o};
 B('notes','ملزمة الشرح',`ملزمة مختصرة تشرح ${n} موضوعات رئيسية في ${s.t} مع ${s.qa.length} أسئلة محلولة.`,n+s.qa.length,0);
 B('bank','بنك الأسئلة',`${s.qz.length} أسئلة متنوعة (اختيار من متعدد وصح وخطأ) مع الإجابة الصحيحة ورابط للدرس المرتبط بكل سؤال.`,s.qz.length,1)});
const A=(k)=>({'.read':k});
const own={'$uid':{'.read':"auth!=null&&auth.uid===$uid||root.child('admins/'+auth.uid).exists()",'.write':'auth!=null&&auth.uid===$uid'}};
const rules={rules:{'.read':false,'.write':false,platformSettings:A(true),subjects:A(true),lessons:A(true),faq:A(true),books:A(true),exams:A(true),achievements:A(true),questions:A('auth!=null'),notifications:A('auth!=null'),users:own,readingProgress:own,favorites:own,results:own,aiSettings:{'.read':false,'.write':false}}};
fs.writeFileSync('database/fahmny-database.json',JSON.stringify(db,null,2));
fs.writeFileSync('database/database.rules.json',JSON.stringify(rules,null,2));
fs.writeFileSync('js/db-seed.js','/* نسخة محلية من قاعدة البيانات (مولّدة تلقائياً من tools/export-db.js) */\nconst SEED='+JSON.stringify(db)+';\n');
console.log(Object.keys(db.books).length,'books');
