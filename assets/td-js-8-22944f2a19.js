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
  const verdict=r=>{const i=qInfo(env,r.day,r.slot);return i.q&&i.key&&typeof gradeSafe==='function'?!!gradeSafe(i.q,r.a):null};
  D.res=compute({days:D.days,answers:D.rows,verdict,names:D.names,mode});D.map=toListMap(D.res,D.days)}

/* ───── العرض ───── */
const AR_=n=>typeof AR==='function'?AR(n):String(n);
const lists=env=>{const D=NT.D[env];return(D&&D.map)||((S.fbLists||{})[env])||{}};
function nightsHTML(env){const D=NT.D[env];if(!has('viewAnswers'))return'<p class="muted">صفحة الليالي تتطلب صلاحية «عرض الإجابات والتصحيح».</p>';
  if(!D||!D.rows)return'<p class="muted center">اضغط «تحديث وحفظ» لجلب إجابات هذه البيئة من السيرفر.</p>';
  const nightNo=d=>env==='trial'?'يوم التجربة '+AR_(d-D.w.firstDay+1):'الليلة '+AR_(d-D.w.firstDay+1);
  return D.allDays.slice().reverse().map((dd,ix)=>{const d=dd.day;
    return `<div class="card td-fb-card ng-night"><div class="td-fb-hd"><span class="td-fb-ic" aria-hidden="true">🌙</span><div><h3>${nightNo(d)}</h3><small>${iso(d)}</small></div></div>
    ${dd.slots.map(sl=>{const id=d+'_'+sl,i=qInfo(env,d,sl),rs=D.rows.filter(r=>r.day===d&&r.slot===sl);
      const ok=((D.res||{}).correct||{})[id]||[],bad=((D.res||{}).wrong||{})[id]||[],na=((D.res||{}).ungraded||{})[id]||[];const st={};ok.forEach(e=>st[e.u]=1);bad.forEach(e=>st[e.u]=0);
      return `<details class="ng-slot" ${ix===0?'open':''}><summary><span class="ng-q">السؤال ${sl===1?'الأول':'الثاني'}</span><span class="ng-cnt"><b class="ng-okc">✓ ${AR_(ok.length)}</b><b class="ng-badc">✗ ${AR_(bad.length)}</b>${na.length?`<b class="ng-nac">؟ ${AR_(na.length)}</b>`:''}</span></summary>
      <p class="ng-qt">${esc(i.ref?i.ref+' — ':'')}${esc(i.text||'(نص السؤال غير متوفر على هذا الجهاز)')}</p>
      ${!i.key?'<p class="small ng-warn">لا يوجد مفتاح إجابة لهذا السؤال على هذا الجهاز — اضغط «تحميل مفاتيح الإجابات».</p>':''}
      ${rs.length?`<ul class="ng-list">${rs.slice().sort((a,b)=>(st[b.uid]===1)-(st[a.uid]===1)||String(a.name).localeCompare(String(b.name),'ar')).map(r=>{const v=st[r.uid];const nm=D.names[r.uid]||r.name;return `<li class="ng-row ${v===1?'ok':v===0?'bad':'na'}"><span class="ng-ic" aria-hidden="true">${v===1?'✓':v===0?'✗':'؟'}</span><b>${esc(nm)}</b><span class="ng-a">${esc(r.a)}</span><span class="sr">${v===1?'صحيحة':v===0?'خاطئة':'بلا حكم'}</span></li>`}).join('')}</ul>`:'<p class="small muted">لا توجد إجابات.</p>'}</details>`}).join('')}</div>`}).join('')}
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
const TABS=[['nights','🌙 الليالي'],['correct','✅ الصحيحة'],['wrong','❌ الخاطئة'],['cont','🤝 بدون انقطاع']];
function paint(){const el=$('tdnights');if(!el)return;rNights()}
function rNights(){const el=$('tdnights');if(!el)return;
  if(typeof isAdm==='function'&&!isAdm()){el.innerHTML='<div class="card td-card td-lock center"><div class="td-lock-ic">🔒</div><h2>للمشرفين فقط</h2><a class="btn" href="#admin">قسم الإدارة</a></div>';return}
  if(!(has('viewAnswers')||has('draw')||has('export'))){el.innerHTML='<div class="card td-card td-lock center"><div class="td-lock-ic">🔒</div><h2>ليست لديك صلاحية</h2><p class="muted">تحتاج «عرض الإجابات» أو «القرعة» أو «تنزيل النتائج».</p></div>';return}
  if(NT.tab==='nights'&&!has('viewAnswers'))NT.tab='cont';
  const env=NT.env,tabs=TABS.filter(t=>t[0]!=='nights'||has('viewAnswers')).map(([k,l])=>`<button type="button" role="tab" class="td-fb-tab${NT.tab===k?' on':''}" aria-selected="${NT.tab===k}" data-ng="tab" data-tab="${k}">${l}</button>`).join('');
  const body=NT.tab==='nights'?nightsHTML(env):NT.tab==='correct'?listBlock(env,'correct'):NT.tab==='wrong'?listBlock(env,'wrong'):contBlock(env);
  const ex=has('export')?`<div class="row tight"><button type="button" class="btn sm sec" data-ng="csv" data-kind="correct">📄 الصحيحة</button><button type="button" class="btn sm sec" data-ng="csv" data-kind="wrong">📄 الخاطئة</button><button type="button" class="btn sm sec" data-ng="csv" data-kind="cont">📄 بدون انقطاع</button>${has('viewAnswers')?'<button type="button" class="btn sm sec" data-ng="csv" data-kind="all">📄 كل الإجابات بالتصحيح</button>':''}</div>`:'';
  el.innerHTML=`<div class="card td-card td-hero"><div class="td-hero-t"><span class="td-hero-ic">📋</span><div><h2>الليالي والقوائم</h2><p>خاصة بالمشرفين — الصحيح أخضر والخطأ أحمر • الإجابات الخام لا تُحذف ولا تُعدَّل</p></div></div></div>
   <div class="card td-fb-card"><div class="td-fb-envs" role="radiogroup" aria-label="البيئة"><button type="button" role="radio" class="td-fb-tab${env==='trial'?' on':''}" aria-checked="${env==='trial'}" data-ng="env" data-env="trial">🧪 التجربة</button><button type="button" role="radio" class="td-fb-tab${env==='season1448'?' on':''}" aria-checked="${env==='season1448'}" data-ng="env" data-env="season1448">🌙 رمضان ١٤٤٨</button></div>
   <div class="row tight">${has('viewAnswers')?`<button type="button" class="btn" data-ng="refresh"${NT.busy?' disabled':''}>${NT.busy?'جارٍ التحميل…':'🔄 تحديث'+(canWrite()?' وحفظ':'')}</button>`:''}<button type="button" class="btn sec" data-ng="loadlists"${NT.busy?' disabled':''}>⬇️ القوائم المحفوظة</button></div>${ex}
   <p class="td-fb-msg${NT.err?' err':NT.msg?' ok':''}" role="status" aria-live="polite">${esc(NT.err||NT.msg)}</p></div>
   <div class="td-fb-tabs ng-tabs" role="tablist">${tabs}</div><div class="ng-body" id="ng-body">${body}</div>`}
function csv(env,kind){const L=lists(env),D=NT.D[env],E=v=>`"${String(v==null?'':v).replace(/"/g,'""')}"`,out=[];
  if(kind==='correct'||kind==='wrong'){out.push(['list','date','slot','uid','name'].join(','));Object.keys(L).filter(k=>L[k].kind===kind).sort().forEach(k=>L[k].entries.forEach(e=>out.push([kind,iso(L[k].day),L[k].slot,e.u,e.n].map(E).join(','))))}
  else if(kind==='cont'){const c=L.continuous;out.push(['status','uid','name','nights_answered','nights_required'].join(','));if(c){const n=(c.nights||[]).length;c.entries.forEach(e=>out.push(['continuous',e.u,e.n,e.c,n].map(E).join(',')));c.missed.forEach(e=>out.push(['interrupted',e.u,e.n,e.c,n].map(E).join(',')))}}
  else if(kind==='all'&&D&&D.rows){out.push(['date','slot','uid','name','answer','verdict'].join(','));D.rows.forEach(r=>{const id=r.day+'_'+r.slot,v=((D.res.correct[id]||[]).some(e=>e.u===r.uid))?'correct':((D.res.wrong[id]||[]).some(e=>e.u===r.uid))?'wrong':'';out.push([iso(r.day),r.slot,r.uid,(D.names&&D.names[r.uid])||r.name,r.a,v].map(E).join(','))})}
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
  if(k==='tab'){NT.tab=b.dataset.tab;paint();return}
  if(k==='env'){NT.env=b.dataset.env;NT.msg='';NT.err='';paint();return}
  if(k==='refresh'){NT.msg='';NT.err='';await refresh(NT.env,true);return}
  if(k==='loadlists'){if(NT.busy)return;NT.busy=true;NT.msg='';NT.err='';paint();try{const sy=await tdFbSync(NT.env);const m=await sy.listLists();const n=tdFbApplyLists(NT.env,m);NT.msg=n?`حُمّلت ${AR_(n)} قائمة محفوظة ✓`:'لا توجد قوائم محفوظة بعد.'}catch(e){NT.err=tdFbErr(e)}NT.busy=false;paint();return}
  if(k==='csv'){if(!has('export'))return;csv(NT.env,b.dataset.kind);NT.msg='تم التصدير ✓';paint();return}});
document.addEventListener('change',ev=>{const t=ev.target;if(!t||!t.id)return;
  if(t.id==='ng-mode'||t.id==='cd-mode'){S.settings.contMode=t.value==='all'?'all':'night';try{saveNow()}catch(e){}const D=NT.D[NT.env];if(D&&D.rows){recompute(NT.env);NT.msg='تغيّرت الطريقة — اضغط «تحديث وحفظ» لحفظ القائمة الجديدة على السيرفر.';D.saved=0}else NT.msg='تغيّرت الطريقة — اضغط «تحديث وحفظ» لإعادة بناء القائمة.';
    if(t.id==='cd-mode'){try{R.lottery()}catch(e){}}else paint()}
  if(t.id==='cd-env'){S.settings.contEnv=t.value==='trial'?'trial':'season1448';try{saveNow()}catch(e){}try{R.lottery()}catch(e){}}});
function setup(){const main=$('main');if(!main||setup.done)return;setup.done=1;if(!$('tdnights')){const s=document.createElement('section');s.id='tdnights';s.className='section';main.appendChild(s)}
  R.tdnights=rNights;try{STAFF.add('tdnights')}catch(e){}
  if((location.hash||'').replace(/^#/,'')==='tdnights'&&typeof show==='function')show('tdnights')}
setup();
})();
