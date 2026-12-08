/* تدبّر ١٤٤٨ — صفحة «الليالي والقوائم» للمشرفين (صلاحية viewAnswers):
   كل ليلة بسؤاليها وتحتهما إجابات كل مشارك: الصحيح أخضر والخطأ أحمر، مع العدّ. الحكم من مفاتيح السيرفر.
   ثلاث قوائم مشتقة تُحفظ على السيرفر (الإجابات الخام لا تُمسّ ولا تُحذف أبدًا):
     • ملف الإجابات الصحيحة (لكل ليلة وسؤال) — مصدر قرعات الليالي
     • الإجابات الخاطئة (لكل ليلة وسؤال)
     • المشاركون بدون انقطاع — مصدر السحب النهائي. الافتراضي: أجاب سؤالًا واحدًا على الأقل كل ليلة (إعداد للمشرف: كل الأسئلة). */
(function(){'use strict';
const $=id=>document.getElementById(id);
const esc=s=>String(s==null?'':s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const iso=d=>new Date(d*864e5).toISOString().slice(0,10);
const rDay=(ms=Date.now())=>Math.floor((ms+108e5)/864e5);
const msOfDay=(ms=Date.now())=>(ms+108e5)%864e5;
const has=p=>window.tdFbHas?tdFbHas(p):true;
const canWrite=()=>has('draw')||has('editContent');
const NT={env:'trial',tab:'nights',busy:false,msg:'',err:'',D:{}};   // D[env]={rows,days,res,names,sQ,saved,at}
window.TDNT=NT;

/* ───── الحساب (دالة نقية قابلة للاختبار) ───── */
function compute(o){const correct={},wrong={},ungraded={},per={};const mode=o.mode==='all'?'all':'night';
  (o.answers||[]).forEach(r=>{const id=r.day+'_'+r.slot,nm=(o.names&&o.names[r.uid])||r.name||'مشارك',v=o.verdict(r);
    const B=v===true?correct:v===false?wrong:ungraded;(B[id]=B[id]||[]).push({u:r.uid,n:nm});
    const p=per[r.uid]||(per[r.uid]={u:r.uid,n:nm,slots:{}});(p.slots[r.day]=p.slots[r.day]||new Set()).add(r.slot)});
  const entries=[],missed=[],days=o.days||[];
  Object.values(per).forEach(p=>{let c=0;days.forEach(d=>{const g=p.slots[d.day];if(g&&(mode==='all'?d.slots.every(s=>g.has(s)):g.size>0))c++});
    (days.length&&c===days.length?entries:missed).push({u:p.u,n:p.n,c})});
  const byN=(a,b)=>String(a.n).localeCompare(String(b.n),'ar')||String(a.u).localeCompare(String(b.u));entries.sort(byN);missed.sort((a,b)=>b.c-a.c||byN(a,b));
  Object.keys(correct).concat(Object.keys(wrong)).forEach(k=>{});
  return{correct,wrong,ungraded,continuous:{mode,nights:days.map(d=>d.day),entries,missed}}}
window.tdFbCompute=compute;
function toListMap(res,days){const m={},now_=Date.now();
  days.forEach(d=>d.slots.forEach(sl=>{const id=d.day+'_'+sl;
    m['correct_'+id]={kind:'correct',day:d.day,slot:sl,entries:(res.correct[id]||[]),n:(res.correct[id]||[]).length,genAtMs:now_};
    m['wrong_'+id]={kind:'wrong',day:d.day,slot:sl,entries:(res.wrong[id]||[]),n:(res.wrong[id]||[]).length,genAtMs:now_}}));
  const c=res.continuous;m.continuous={kind:'continuous',mode:c.mode,nights:c.nights,throughDay:c.nights.length?Math.max(...c.nights):0,entries:c.entries,missed:c.missed,n:c.entries.length,genAtMs:now_};return m}
const listItems=m=>Object.keys(m).map(id=>{const l=m[id];const d={kind:l.kind,n:l.n,entries:l.entries.map(e=>({u:e.u,n:String(e.n).slice(0,60),...(e.c!=null?{c:e.c}:{})}))};
  if(l.kind==='continuous'){d.mode=l.mode;d.nights=l.nights;d.throughDay=l.throughDay;d.missed=l.missed.map(e=>({u:e.u,n:String(e.n).slice(0,60),c:e.c}))}else{d.day=l.day;d.slot=l.slot}return{id,data:d}});

/* ───── جلب من السيرفر ───── */
function qInfo(env,day,slot){const q=window.tdFbQ?tdFbQ(env,iso(day),slot):null;const D=NT.D[env]||{};const sq=(D.sQ||{})[day+'_'+slot];
  return{q,text:q?q.text:(sq&&sq.text)||'',ref:q?q.ref:(sq&&sq.ref)||'',exists:!!(q||sq),key:window.tdFbHasKey?tdFbHasKey(q):false}}
async function refresh(env,persist){if(NT.busy)return;NT.busy=true;paint();
  try{const sy=await tdFbSync(env);const w=await sy.getWindow();if(!w){NT.err='لا توجد نافذة أيام لهذه البيئة على السيرفر بعد.';return}
    if(has('viewAnswers')){try{const m=await sy.listKeys();window.tdApplyKeys&&tdApplyKeys(m)}catch(e){}}
    const today=rDay(),to=Math.min(w.lastDay,today),rows=[];
    for(let d=w.firstDay;d<=to;d++)rows.push(...await sy.listAnswers(d));
    let names={};try{names=await sy.listDisplayNames()}catch(e){}
    const sQ={};try{(await sy.listQuestions()).forEach(x=>{sQ[x.id]=x})}catch(e){}
    const D=NT.D[env]={rows,w,names,sQ,at:Date.now(),today,to};
    buildDays(env);recompute(env);
    if(persist&&canWrite()){try{await sy.saveLists(listItems(D.map));D.saved=Date.now();tdFbApplyLists(env,D.map);NT.msg='تم التحديث وحُفظت القوائم على السيرفر ✓';}catch(e){NT.err='حُسبت القوائم لكن تعذّر حفظها: '+tdFbErr(e)}}
    else NT.msg=persist?'حُسبت القوائم (ليست لديك صلاحية حفظها: تحتاج «القرعة» أو «تعديل المحتوى»).':'تم التحديث.'
  }catch(e){NT.err=tdFbErr(e)}finally{NT.busy=false;paint()}}
function buildDays(env){const D=NT.D[env];const days=[],all=[];
  for(let d=D.w.firstDay;d<=D.to;d++){const slots=[1,2].filter(s=>qInfo(env,d,s).exists);const hasAns=D.rows.some(r=>r.day===d);if(!slots.length&&!hasAns)continue;
    all.push({day:d,slots:slots.length?slots:[1,2]});
    const closed=d<D.today||(d===D.today&&msOfDay()>=22*36e5+6e4*((D.w.extra||{})[d]||0));if(closed&&slots.length)days.push({day:d,slots})}
  D.allDays=all;D.days=days}
function recompute(env){const D=NT.D[env];if(!D)return;const mode=(S.settings&&S.settings.contMode)||'night';
  const verdict=r=>{const i=qInfo(env,r.day,r.slot);if(i.q&&i.key&&typeof gradeSafe==='function')return !!gradeSafe(i.q,r.a);
    /* بلا مفتاح على هذا الجهاز: الحكم من القوائم المحفوظة على السيرفر (مشتقة من المفاتيح وقت التوليد) */
    const L=((S.fbLists||{})[env])||{},id=r.day+'_'+r.slot,c=L['correct_'+id],w=L['wrong_'+id];if(c&&(c.entries||[]).some(e=>e.u===r.uid))return true;if(w&&(w.entries||[]).some(e=>e.u===r.uid))return false;return null};
  D.res=compute({days:D.days,answers:D.rows,verdict,names:D.names,mode});D.map=toListMap(D.res,D.days)}

/* ───── العرض ───── */
const AR_=n=>typeof AR==='function'?AR(n):String(n);
const lists=env=>{const D=NT.D[env];return(D&&D.map)||((S.fbLists||{})[env])||{}};
const nightNo=(env,D,d)=>env==='trial'?'يوم التجربة '+AR_(d-D.w.firstDay+1):'الليلة '+AR_(d-D.w.firstDay+1);
function dayCard(env,D,dd,open){const d=dd.day;
  return `<div class="card td-fb-card ng-night" data-day="${d}"><div class="td-fb-hd"><span class="td-fb-ic" aria-hidden="true">🌙</span><div><h3>${nightNo(env,D,d)}</h3><small>${iso(d)}</small></div></div>
    ${dd.slots.map(sl=>{const id=d+'_'+sl,i=qInfo(env,d,sl),rs=D.rows.filter(r=>r.day===d&&r.slot===sl);
      const ok=((D.res||{}).correct||{})[id]||[],bad=((D.res||{}).wrong||{})[id]||[],na=((D.res||{}).ungraded||{})[id]||[];const st={};ok.forEach(e=>st[e.u]=1);bad.forEach(e=>st[e.u]=0);
      return `<details class="ng-slot" ${open?'open':''}><summary><span class="ng-q">السؤال ${sl===1?'الأول':'الثاني'}</span><span class="ng-cnt"><b class="ng-okc">✓ ${AR_(ok.length)}</b><b class="ng-badc">✗ ${AR_(bad.length)}</b>${na.length?`<b class="ng-nac">؟ ${AR_(na.length)}</b>`:''}</span></summary>
      <p class="ng-qt">${esc(i.ref?i.ref+' — ':'')}${esc(i.text||'(نص السؤال غير متوفر على هذا الجهاز)')}</p>
      ${!i.key&&na.length?'<p class="small ng-warn">لا يوجد مفتاح إجابة لهذا السؤال على هذا الجهاز — اضغط «تحميل مفاتيح الإجابات».</p>':''}
      ${rs.length?`<ul class="ng-list">${rs.slice().sort((a,b)=>(st[b.uid]===1)-(st[a.uid]===1)||String(a.name).localeCompare(String(b.name),'ar')).map(r=>{const v=st[r.uid];const nm=D.names[r.uid]||r.name;return `<li class="ng-row ${v===1?'ok':v===0?'bad':'na'}"><span class="ng-ic" aria-hidden="true">${v===1?'✓':v===0?'✗':'؟'}</span><b>${esc(nm)}</b><span class="ng-a">${esc(r.a)}</span><span class="sr">${v===1?'صحيحة':v===0?'خاطئة':'بلا حكم'}</span></li>`}).join('')}</ul>`:'<p class="small muted">لا توجد إجابات.</p>'}</details>`}).join('')}</div>`}
function needLoad(D){return(!D||!D.rows)?(has('viewAnswers')?'<p class="muted center">اضغط «تحديث» لجلب إجابات هذه البيئة من السيرفر.</p>':'<p class="muted">يتطلب صلاحية «عرض الإجابات والتصحيح».</p>'):''}
function nightsHTML(env){const D=NT.D[env];if(!has('viewAnswers'))return'<p class="muted">صفحة الليالي تتطلب صلاحية «عرض الإجابات والتصحيح».</p>';
  if(!D||!D.rows)return needLoad(D);
  return D.allDays.slice().reverse().map((dd,ix)=>dayCard(env,D,dd,ix===0)).join('')}
/* ───── الأرشيف: أي يوم بالاختيار (للمشرفين فقط، قراءة فقط) ───── */
function archiveHTML(env){const D=NT.D[env];if(!has('viewAnswers'))return'<p class="muted">الأرشيف يتطلب صلاحية «عرض الإجابات والتصحيح».</p>';if(!D||!D.rows)return needLoad(D);
  if(!D.allDays.length)return'<p class="muted center">لا توجد أيام مسجّلة بعد.</p>';
  const cur=NT['day_'+env]&&D.allDays.some(x=>x.day===NT['day_'+env])?NT['day_'+env]:D.allDays[D.allDays.length-1].day;NT['day_'+env]=cur;
  const dd=D.allDays.find(x=>x.day===cur),ix=D.allDays.indexOf(dd);
  const cnt=d=>D.rows.filter(r=>r.day===d).length;
  const tot=D.rows.length,parts=new Set(D.rows.map(r=>r.uid)).size;
  return `<div class="stats"><div class="stat"><b>${AR_(D.allDays.length)}</b><span>أيام مسجّلة</span></div><div class="stat"><b>${AR_(tot)}</b><span>إجابة محفوظة</span></div><div class="stat"><b>${AR_(parts)}</b><span>مشارك</span></div></div>
   <label for="ng-day">اختر اليوم</label><select id="ng-day">${D.allDays.map(x=>`<option value="${x.day}"${x.day===cur?' selected':''}>${nightNo(env,D,x.day)} — ${iso(x.day)} (${AR_(cnt(x.day))} إجابة)</option>`).join('')}</select>
   <div class="row tight"><button type="button" class="btn sm sec" data-ng="dayprev"${ix<=0?' disabled':''}>→ اليوم السابق</button><button type="button" class="btn sm sec" data-ng="daynext"${ix>=D.allDays.length-1?' disabled':''}>اليوم التالي ←</button>
   </div>${has('export')?'<div class="row tight ng-rep"><button type="button" class="btn sm" data-ng="pdf" data-kind="day">🖨️ PDF لهذا اليوم</button><button type="button" class="btn sm" data-ng="xlsx" data-kind="day">📊 Excel لهذا اليوم</button><button type="button" class="btn sm sec" data-ng="pdf" data-kind="season">🖨️ PDF الموسم</button><button type="button" class="btn sm sec" data-ng="xlsx" data-kind="season">📊 Excel الموسم (ورقة لكل يوم)</button><button type="button" class="btn sm sec" data-ng="csv" data-kind="day">CSV اليوم</button><button type="button" class="btn sm sec" data-ng="csv" data-kind="season">CSV الموسم</button></div>':''}
   <p class="small muted">أرشيف مسابقة تدبّر ١٤٤٨ — سجلات محفوظة على السيرفر، للقراءة فقط، لا تُحذف ولا تُعدَّل.</p>`+dayCard(env,D,dd,true)}
/* ───── سجل مشارك عبر كل الأيام ───── */
function partsOf(env){const D=NT.D[env],m={};D.rows.forEach(r=>{m[r.uid]=D.names[r.uid]||m[r.uid]||r.name||'مشارك'});return Object.keys(m).map(u=>({u,n:m[u]})).sort((a,b)=>String(a.n).localeCompare(String(b.n),'ar')||a.u.localeCompare(b.u))}
function verdictOfRow(D,r){const id=r.day+'_'+r.slot;if(((D.res.correct||{})[id]||[]).some(e=>e.u===r.uid))return 1;if(((D.res.wrong||{})[id]||[]).some(e=>e.u===r.uid))return 0;return null}
function personHTML(env){const D=NT.D[env];if(!has('viewAnswers'))return'<p class="muted">سجل المشارك يتطلب صلاحية «عرض الإجابات والتصحيح».</p>';if(!D||!D.rows)return needLoad(D);
  const P=partsOf(env);if(!P.length)return'<p class="muted center">لا مشاركين بعد.</p>';
  const cur=P.some(x=>x.u===NT['pid_'+env])?NT['pid_'+env]:P[0].u;NT['pid_'+env]=cur;
  const mine=D.rows.filter(r=>r.uid===cur);let ok=0,bad=0;mine.forEach(r=>{const v=verdictOfRow(D,r);if(v===1)ok++;else if(v===0)bad++});
  const days=D.allDays;const nights=days.filter(dd=>mine.some(r=>r.day===dd.day)).length;
  return `<label for="ng-pid">المشارك</label><select id="ng-pid">${P.map(x=>`<option value="${esc(x.u)}"${x.u===cur?' selected':''}>${esc(x.n)}</option>`).join('')}</select>
   <div class="stats"><div class="stat"><b>${AR_(ok)}</b><span>صحيحة ✓</span></div><div class="stat"><b>${AR_(bad)}</b><span>خاطئة ✗</span></div><div class="stat"><b>${AR_(nights)} من ${AR_(days.length)}</b><span>ليالٍ شارك فيها</span></div></div>
   ${has('export')?'<div class="row tight"><button type="button" class="btn sm" data-ng="csv" data-kind="part">📄 تصدير سجل هذا المشارك</button></div>':''}
   ${days.map(dd=>`<div class="card td-fb-card ng-pday"><div class="td-fb-hd"><span class="td-fb-ic" aria-hidden="true">🌙</span><div><h3>${nightNo(env,D,dd.day)}</h3><small>${iso(dd.day)}</small></div></div><ul class="ng-list">${dd.slots.map(sl=>{const r=mine.find(x=>x.day===dd.day&&x.slot===sl);const v=r?verdictOfRow(D,r):undefined;
     return `<li class="ng-row ${r?(v===1?'ok':v===0?'bad':'na'):'na'}"><span class="ng-ic" aria-hidden="true">${r?(v===1?'✓':v===0?'✗':'؟'):'—'}</span><b>السؤال ${sl===1?'الأول':'الثاني'}</b><span class="ng-a">${r?esc(r.a):'لم يُجب'}</span><span class="sr">${r?(v===1?'صحيحة':v===0?'خاطئة':'بلا حكم'):'لم يجب'}</span></li>`}).join('')}</ul></div>`).join('')}`}
/* ───── تقارير: PDF (صفحة طباعة A4) و Excel حقيقي — بصلاحية التصدير ───── */
function dayData(env,D,dd){return{day:dd.day,date:iso(dd.day),no:dd.day-D.w.firstDay+1,slots:dd.slots.map(sl=>{const i=qInfo(env,dd.day,sl),rs=D.rows.filter(r=>r.day===dd.day&&r.slot===sl).sort((a,b)=>String(D.names[a.uid]||a.name).localeCompare(String(D.names[b.uid]||b.name),'ar'));
  const o={sl,ref:i.ref||'',text:i.text||'',ok:[],bad:[],na:[]};rs.forEach(r=>{const v=verdictOfRow(D,r),e={u:r.uid,n:D.names[r.uid]||r.name||'مشارك',a:r.a};(v===1?o.ok:v===0?o.bad:o.na).push(e)});return o})}}
const envLabel=env=>env==='trial'?'تجربة':'رمضان ١٤٤٨';
function sumRow(d){const t=k=>d.slots.reduce((s,x)=>s+x[k].length,0);return{ok:t('ok'),bad:t('bad'),na:t('na')}}
function buildXlsx(env,days){const D=NT.D[env],T='أرشيف مسابقة تدبّر ١٤٤٨ — '+envLabel(env);const data=days.map(dd=>dayData(env,D,dd));
  const sheets=[];const sum=[[{v:T,s:'title'}],[],[{v:'اليوم',s:'hd'},{v:'التاريخ',s:'hd'},{v:'إجابات س١ ✓',s:'hd'},{v:'إجابات س١ ✗',s:'hd'},{v:'إجابات س٢ ✓',s:'hd'},{v:'إجابات س٢ ✗',s:'hd'},{v:'إجمالي الإجابات',s:'hd'},{v:'المشاركون',s:'hd'}]];
  data.forEach(d=>{const g=n=>(d.slots.find(x=>x.sl===n)||{ok:[],bad:[]}),a=g(1),b=g(2),us=new Set();d.slots.forEach(x=>['ok','bad','na'].forEach(k=>x[k].forEach(e=>us.add(e.u))));
    sum.push([{v:d.no,s:'num'},d.date,{v:a.ok.length,s:'ok'},{v:a.bad.length,s:'bad'},{v:b.ok.length,s:'ok'},{v:b.bad.length,s:'bad'},{v:d.slots.reduce((s,x)=>s+x.ok.length+x.bad.length+x.na.length,0),s:'num'},{v:us.size,s:'num'}])});
  sheets.push({name:'ملخص',widths:[10,14,14,14,14,14,16,14],rows:sum,merges:['A1:H1']});
  data.forEach(d=>{const rows=[[{v:T+' — '+nightNo(env,D,d.day)+' — '+d.date,s:'title'}],[]];
    d.slots.forEach(x=>{rows.push([{v:'السؤال '+(x.sl===1?'الأول':'الثاني')+(x.ref?' — '+x.ref:''),s:'sub'},{v:x.text,s:'sub'},{v:'✓ '+x.ok.length+'   ✗ '+x.bad.length+(x.na.length?'   ؟ '+x.na.length:''),s:'sub'}]);
      rows.push([{v:'المشارك',s:'hd'},{v:'الإجابة',s:'hd'},{v:'الحكم',s:'hd'}]);
      x.ok.forEach(e=>rows.push([{v:e.n,s:'ok'},{v:e.a,s:'ok'},{v:'صحيحة ✓',s:'ok'}]));x.bad.forEach(e=>rows.push([{v:e.n,s:'bad'},{v:e.a,s:'bad'},{v:'خاطئة ✗',s:'bad'}]));x.na.forEach(e=>rows.push([{v:e.n,s:'na'},{v:e.a,s:'na'},{v:'بلا حكم',s:'na'}]));
      if(!x.ok.length&&!x.bad.length&&!x.na.length)rows.push([{v:'لا توجد إجابات',s:'na'}]);rows.push([])});
    sheets.push({name:'يوم '+d.no,widths:[30,46,18],rows,merges:['A1:C1']})});
  if(days.length>1||true){const P=partsOf(env),cols=[];data.forEach(d=>d.slots.forEach(x=>cols.push([d,x])));
    const rows=[[{v:'سجل المشاركين — '+T,s:'title'}],[],[{v:'المشارك',s:'hd'},...cols.map(([d,x])=>({v:'ي'+d.no+' س'+x.sl,s:'hd'})),{v:'صحيحة',s:'hd'},{v:'خاطئة',s:'hd'}]];
    P.forEach(p=>{let ok=0,bad=0;const cells=cols.map(([d,x])=>{const f=(k,a)=>x[k].find(e=>e.u===p.u);const o=f('ok'),b=f('bad'),n=f('na');if(o){ok++;return{v:o.a,s:'ok'}}if(b){bad++;return{v:b.a,s:'bad'}}if(n)return{v:n.a,s:'na'};return{v:'—',s:'na'}});rows.push([{v:p.n,s:'txt'},...cells,{v:ok,s:'ok'},{v:bad,s:'bad'}])});
    sheets.push({name:'سجل المشاركين',widths:[26,...cols.map(()=>22),10,10],rows})}
  return tdXlsx.build(sheets)}
function printHTML(env,days){const D=NT.D[env],T='أرشيف مسابقة تدبّر ١٤٤٨';const data=days.map(dd=>dayData(env,D,dd));
  return `<div class="pr-doc" dir="rtl">`+data.map((d,ix)=>{const s=sumRow(d);
   return `<section class="pr-page"><div class="pr-hd"><img src="assets/logo1.webp" alt="" class="pr-logo"><div><h1>مسابقة تدبّر — الموسم الثامن ١٤٤٨ هـ</h1><h2>${T} — ${envLabel(env)}</h2></div><img src="assets/logo2.webp" alt="" class="pr-logo"></div>
    <div class="pr-day"><b>${nightNo(env,D,d.day)}</b><span>${d.date}</span><span class="pr-c ok">✓ صحيحة ${AR_(s.ok)}</span><span class="pr-c bad">✗ خاطئة ${AR_(s.bad)}</span>${s.na?`<span class="pr-c na">؟ ${AR_(s.na)}</span>`:''}</div>
    ${d.slots.map(x=>`<div class="pr-q"><div class="pr-qh"><b>السؤال ${x.sl===1?'الأول':'الثاني'}</b>${x.ref?`<span>${esc(x.ref)}</span>`:''}<span class="pr-c ok">✓ ${AR_(x.ok.length)}</span><span class="pr-c bad">✗ ${AR_(x.bad.length)}</span></div><p class="pr-qt">${esc(x.text)}</p>
     <table class="pr-t"><thead><tr><th style="width:6%">#</th><th style="width:30%">المشارك</th><th>الإجابة</th><th style="width:14%">الحكم</th></tr></thead><tbody>${
      [...x.ok.map(e=>['ok','✓ صحيحة',e]),...x.bad.map(e=>['bad','✗ خاطئة',e]),...x.na.map(e=>['na','؟ بلا حكم',e])].map((r,i)=>`<tr class="${r[0]}"><td>${AR_(i+1)}</td><td>${esc(r[2].n)}</td><td>${esc(r[2].a)}</td><td>${r[1]}</td></tr>`).join('')||'<tr class="na"><td colspan="4">لا توجد إجابات</td></tr>'}</tbody></table></div>`).join('')}
    <div class="pr-ft">أرشيف رسمي للقراءة فقط — ${ix+1}/${data.length} — للمشرفين فقط</div></section>`}).join('')+`</div>`}
window.tdFbPrint=function(env,days,opt){if(!has('export'))return false;const D=NT.D[env];if(!D||!D.rows)return false;let h=document.getElementById('td-print');if(!h){h=document.createElement('div');h.id='td-print';document.body.appendChild(h)}
  h.innerHTML=printHTML(env,days);document.body.classList.add('td-printing');
  const done=()=>{document.body.classList.remove('td-printing');const e=document.getElementById('td-print');if(e)e.innerHTML='';window.removeEventListener('afterprint',done)};
  if(opt&&opt.noPrint)return true;window.addEventListener('afterprint',done);setTimeout(()=>{try{window.print()}catch(e){done()}},150);return true};
function curDays(env,kind){const D=NT.D[env];if(!D||!D.allDays)return[];if(kind==='season')return D.allDays;const d=D.allDays.find(x=>x.day===NT['day_'+env]);return d?[d]:[]}
window.tdFbXlsx=function(env,kind){if(!has('export'))return false;const days=curDays(env,kind);if(!days.length)return false;const bytes=buildXlsx(env,days);window.__lastXlsx=bytes;tdXlsx.download(bytes,`tadabbur-1448-${env}-${kind==='season'?'season':'day'+(days[0].day-NT.D[env].w.firstDay+1)}.xlsx`);return true};
function listBlock(env,kind){const L=lists(env),ids=Object.keys(L).filter(k=>L[k].kind===kind).sort((a,b)=>L[b].day-L[a].day||L[a].slot-L[b].slot);
  if(!ids.length)return`<p class="muted center">لا توجد قوائم محفوظة بعد. اضغط «تحديث وحفظ»${has('viewAnswers')?'':' (أو اطلب من مشرف لديه الصلاحية)'}.</p>`;
  const D=NT.D[env];const when=(D&&D.saved)||(L[ids[0]]||{}).genAtMs;
  return `<p class="small muted">${D&&D.saved?'✓ محفوظة على السيرفر':'القائمة المخزّنة على هذا الجهاز'}${when?' — '+new Date(when).toLocaleString('ar-SA',{timeZone:'Asia/Riyadh'}):''} • مشتقة من الإجابات + المفاتيح ويمكن إعادة توليدها.</p>`+
   ids.map(id=>{const l=L[id];return `<details class="ng-slot ng-${kind}" ${id===ids[0]?'open':''}><summary><span class="ng-q">${iso(l.day)} — السؤال ${l.slot===1?'الأول':'الثاني'}</span><span class="ng-cnt"><b class="${kind==='correct'?'ng-okc':'ng-badc'}">${AR_(l.n)}</b></span></summary>
     ${l.entries.length?`<ul class="ng-list">${l.entries.map(e=>`<li class="ng-row ${kind==='correct'?'ok':'bad'}"><span class="ng-ic" aria-hidden="true">${kind==='correct'?'✓':'✗'}</span><b>${esc(e.n)}</b></li>`).join('')}</ul>`:'<p class="small muted">لا أحد.</p>'}</details>`}).join('')}
function contBlock(env){const c=lists(env).continuous;const mode=(S.settings&&S.settings.contMode)||'night';
  const sel=`<label for="ng-mode">طريقة حساب «بدون انقطاع»</label><select id="ng-mode"><option value="night"${mode==='night'?' selected':''}>أجاب سؤالًا واحدًا على الأقل كل ليلة (الافتراضي)</option><option value="all"${mode==='all'?' selected':''}>أجاب كل أسئلة كل ليلة</option></select>`;
  if(!c)return sel+`<p class="muted center">لا توجد قائمة بعد. اضغط «تحديث وحفظ».</p>`;
  const nn=(c.nights||[]).length;
  return sel+`<div class="stats"><div class="stat"><b>${AR_(c.entries.length)}</b><span>بدون انقطاع</span></div><div class="stat"><b>${AR_(c.missed.length)}</b><span>انقطعوا</span></div><div class="stat"><b>${AR_(nn)}</b><span>ليالٍ محسوبة</span></div></div>
   <p class="small muted">هذه القائمة هي مصدر «السحب النهائي — المشاركون بدون انقطاع» في صفحة القرعة. تشمل صحيح الإجابة وخاطئها.</p>
   <h4 class="ng-h ok">✓ المؤهلون للسحب النهائي</h4>${c.entries.length?`<ul class="ng-list">${c.entries.map(e=>`<li class="ng-row ok"><span class="ng-ic" aria-hidden="true">✓</span><b>${esc(e.n)}</b><span class="ng-a">${AR_(e.c)} من ${AR_(nn)} ليالٍ</span></li>`).join('')}</ul>`:'<p class="small muted">لا أحد حتى الآن.</p>'}
   <h4 class="ng-h bad">✗ انقطعوا (ليسوا في السحب النهائي)</h4>${c.missed.length?`<ul class="ng-list">${c.missed.map(e=>`<li class="ng-row bad"><span class="ng-ic" aria-hidden="true">✗</span><b>${esc(e.n)}</b><span class="ng-a">${AR_(e.c)} من ${AR_(nn)} ليالٍ — فاته ${AR_(nn-e.c)}</span></li>`).join('')}</ul>`:'<p class="small muted">لا أحد.</p>'}`}
const TABS=[['nights','🌙 الليالي'],['correct','✅ الصحيحة'],['wrong','❌ الخاطئة'],['cont','🤝 بدون انقطاع'],['archive','📚 الأرشيف'],['person','👤 سجل مشارك']];
function paint(){const el=$('tdnights');if(!el)return;rNights()}
function rNights(){const el=$('tdnights');if(!el)return;
  if(typeof isAdm==='function'&&!isAdm()){el.innerHTML='<div class="card td-card td-lock center"><div class="td-lock-ic">🔒</div><h2>للمشرفين فقط</h2><a class="btn" href="#admin">قسم الإدارة</a></div>';return}
  if(!(has('viewAnswers')||has('draw')||has('export'))){el.innerHTML='<div class="card td-card td-lock center"><div class="td-lock-ic">🔒</div><h2>ليست لديك صلاحية</h2><p class="muted">تحتاج «عرض الإجابات» أو «القرعة» أو «تنزيل النتائج».</p></div>';return}
  if(['nights','archive','person'].includes(NT.tab)&&!has('viewAnswers'))NT.tab='cont';
  const env=NT.env,tabs=TABS.filter(t=>!['nights','archive','person'].includes(t[0])||has('viewAnswers')).map(([k,l])=>`<button type="button" role="tab" class="td-fb-tab${NT.tab===k?' on':''}" aria-selected="${NT.tab===k}" data-ng="tab" data-tab="${k}">${l}</button>`).join('');
  const body=NT.tab==='nights'?nightsHTML(env):NT.tab==='archive'?archiveHTML(env):NT.tab==='person'?personHTML(env):NT.tab==='correct'?listBlock(env,'correct'):NT.tab==='wrong'?listBlock(env,'wrong'):contBlock(env);
  const ex=has('export')?`<div class="row tight"><button type="button" class="btn sm sec" data-ng="csv" data-kind="correct">📄 الصحيحة</button><button type="button" class="btn sm sec" data-ng="csv" data-kind="wrong">📄 الخاطئة</button><button type="button" class="btn sm sec" data-ng="csv" data-kind="cont">📄 بدون انقطاع</button>${has('viewAnswers')?'<button type="button" class="btn sm sec" data-ng="csv" data-kind="all">📄 كل الإجابات بالتصحيح</button>':''}</div>`:'';
  el.innerHTML=`<div class="card td-card td-hero"><div class="td-hero-t"><span class="td-hero-ic">📋</span><div><h2>الليالي والقوائم</h2><p>خاصة بالمشرفين — الصحيح أخضر والخطأ أحمر • الإجابات الخام لا تُحذف ولا تُعدَّل</p></div></div></div>
   <div class="card td-fb-card"><div class="td-fb-envs" role="radiogroup" aria-label="البيئة"><button type="button" role="radio" class="td-fb-tab${env==='trial'?' on':''}" aria-checked="${env==='trial'}" data-ng="env" data-env="trial">🧪 التجربة</button><button type="button" role="radio" class="td-fb-tab${env==='season1448'?' on':''}" aria-checked="${env==='season1448'}" data-ng="env" data-env="season1448">🌙 رمضان ١٤٤٨</button></div>
   <div class="row tight">${has('viewAnswers')?`<button type="button" class="btn" data-ng="refresh"${NT.busy?' disabled':''}>${NT.busy?'جارٍ التحميل…':'🔄 تحديث'+(canWrite()?' وحفظ':'')}</button>`:''}<button type="button" class="btn sec" data-ng="loadlists"${NT.busy?' disabled':''}>⬇️ القوائم المحفوظة</button></div>${ex}
   <p class="td-fb-msg${NT.err?' err':NT.msg?' ok':''}" role="status" aria-live="polite">${esc(NT.err||NT.msg)}</p></div>
   <div class="td-fb-tabs ng-tabs" role="tablist">${tabs}</div><div class="ng-body" id="ng-body">${body}</div>`}
function csv(env,kind){const L=lists(env),D=NT.D[env],E=v=>`"${String(v==null?'':v).replace(/"/g,'""')}"`,out=[];
  if(kind==='correct'||kind==='wrong'){out.push(['list','date','slot','uid','name'].join(','));Object.keys(L).filter(k=>L[k].kind===kind).sort().forEach(k=>L[k].entries.forEach(e=>out.push([kind,iso(L[k].day),L[k].slot,e.u,e.n].map(E).join(','))))}
  else if(kind==='cont'){const c=L.continuous;out.push(['status','uid','name','nights_answered','nights_required'].join(','));if(c){const n=(c.nights||[]).length;c.entries.forEach(e=>out.push(['continuous',e.u,e.n,e.c,n].map(E).join(',')));c.missed.forEach(e=>out.push(['interrupted',e.u,e.n,e.c,n].map(E).join(',')))}}
  else if((kind==='all'||kind==='season'||kind==='day'||kind==='part')&&D&&D.rows){const rows=kind==='day'?D.rows.filter(r=>r.day===NT['day_'+env]):kind==='part'?D.rows.filter(r=>r.uid===NT['pid_'+env]):D.rows;out.push(['day_no','date','slot','uid','name','answer','verdict'].join(','));rows.slice().sort((a,b)=>a.day-b.day||a.slot-b.slot||String(a.uid).localeCompare(String(b.uid))).forEach(r=>{const id=r.day+'_'+r.slot,v=((D.res.correct[id]||[]).some(e=>e.u===r.uid))?'correct':((D.res.wrong[id]||[]).some(e=>e.u===r.uid))?'wrong':'';out.push([r.day-D.w.firstDay+1,iso(r.day),r.slot,r.uid,(D.names&&D.names[r.uid])||r.name,r.a,v].map(E).join(','))})}
  const b=new Blob(['\ufeff'+out.join('\r\n')],{type:'text/csv;charset=utf-8'}),a=document.createElement('a');a.href=URL.createObjectURL(b);a.download=`tadabbur-${env}-${kind}.csv`;document.body.appendChild(a);a.click();setTimeout(()=>{URL.revokeObjectURL(a.href);a.remove()},1500);NT.last_csv=out.length-1;return out.length-1}
window.tdFbCsv=csv;

/* ───── حفظ/استعادة الأسئلة على السيرفر (بدون المفاتيح) ───── */
window.tdFbSaveQuestions=async function(sy,env){const items=[];const dates=env==='trial'?Object.keys(tdFbTrialMap()).sort():[...new Set(S.questions.filter(q=>!q.fromSeed).map(qDate).filter(Boolean))].sort();
  const e0=Math.floor;dates.forEach(date=>{const [y,m,d]=date.split('-').map(Number),day=Math.floor(Date.UTC(y,m-1,d)/864e5);[1,2].forEach(sl=>{const q=tdFbQ(env,date,sl);if(!q)return;
    items.push({day,slot:sl,data:{type:String(q.type||'fill'),text:String(q.text||'').slice(0,2000),options:(q.opts||[]).map(String),ref:String(q.ref||'').slice(0,200),qid:String(q.id)}})})});
  if(items.length)await sy.saveQuestionsBatch(items);return items.length};
window.tdFbRestoreQuestions=async function(sy){let n=0;const L=await sy.listQuestions();
  L.forEach(x=>{if(!x.qid||S.questions.some(q=>q.id===x.qid))return;S.questions.push({id:x.qid,date:iso(x.day),day:0,slot:x.slot,type:x.type||'fill',ref:x.ref||'',text:x.text,opts:x.options||[],correct:'',diff:'m',timer:0,expl:'',u:Date.now(),restored:1});n++});
  if(n)try{saveNow()}catch(e){}return n};

/* ───── الأحداث ───── */
document.addEventListener('click',async ev=>{const b=ev.target.closest&&ev.target.closest('[data-ng]');if(!b||b.tagName!=='BUTTON')return;ev.preventDefault();const k=b.dataset.ng;
  if(k==='tab'){NT.tab=b.dataset.tab;paint();const D=NT.D[NT.env];if(['archive','person'].includes(NT.tab)&&(!D||!D.rows)&&has('viewAnswers'))await refresh(NT.env,false);return}
  if(k==='dayprev'||k==='daynext'){const D=NT.D[NT.env];if(!D||!D.allDays)return;const i=D.allDays.findIndex(x=>x.day===NT['day_'+NT.env])+(k==='daynext'?1:-1);if(D.allDays[i]){NT['day_'+NT.env]=D.allDays[i].day;paint()}return}
  if(k==='env'){NT.env=b.dataset.env;NT.msg='';NT.err='';paint();return}
  if(k==='refresh'){NT.msg='';NT.err='';await refresh(NT.env,true);return}
  if(k==='loadlists'){if(NT.busy)return;NT.busy=true;NT.msg='';NT.err='';paint();try{const sy=await tdFbSync(NT.env);const m=await sy.listLists();const n=tdFbApplyLists(NT.env,m);NT.msg=n?`حُمّلت ${AR_(n)} قائمة محفوظة ✓`:'لا توجد قوائم محفوظة بعد.'}catch(e){NT.err=tdFbErr(e)}NT.busy=false;paint();return}
  if(k==='pdf'){if(has('export'))tdFbPrint(NT.env,curDays(NT.env,b.dataset.kind));return}
  if(k==='xlsx'){if(has('export')&&tdFbXlsx(NT.env,b.dataset.kind)){NT.msg='تم إنشاء ملف Excel ✓';paint()}return}
  if(k==='csv'){if(!has('export'))return;csv(NT.env,b.dataset.kind);NT.msg='تم التصدير ✓';paint();return}});
document.addEventListener('change',ev=>{const t=ev.target;if(!t||!t.id)return;
  if(t.id==='ng-day'){NT['day_'+NT.env]=+t.value;paint();return}
  if(t.id==='ng-pid'){NT['pid_'+NT.env]=t.value;paint();return}
  if(t.id==='ng-mode'||t.id==='cd-mode'){S.settings.contMode=t.value==='all'?'all':'night';try{saveNow()}catch(e){}const D=NT.D[NT.env];if(D&&D.rows){recompute(NT.env);NT.msg='تغيّرت الطريقة — اضغط «تحديث وحفظ» لحفظ القائمة الجديدة على السيرفر.';D.saved=0}else NT.msg='تغيّرت الطريقة — اضغط «تحديث وحفظ» لإعادة بناء القائمة.';
    if(t.id==='cd-mode'){try{R.lottery()}catch(e){}}else paint()}
  if(t.id==='cd-env'){S.settings.contEnv=t.value==='trial'?'trial':'season1448';try{saveNow()}catch(e){}try{R.lottery()}catch(e){}}});
function setup(){const main=$('main');if(!main||setup.done)return;setup.done=1;if(!$('tdnights')){const s=document.createElement('section');s.id='tdnights';s.className='section';main.appendChild(s)}
  R.tdnights=rNights;try{STAFF.add('tdnights')}catch(e){}
  if((location.hash||'').replace(/^#/,'')==='tdnights'&&typeof show==='function')show('tdnights')}
setup();
})();
