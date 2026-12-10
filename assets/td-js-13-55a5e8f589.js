/* قرعة واحدة للجميع — التجربة (٩–١١ ديسمبر ٢٠٢٦) ورمضان ١٤٤٨ (٣٠ ليلة).
   • بعد إغلاق السؤال (١٠ مساءً) تُنشر «قائمة المؤهلين» (أسماء فقط، كل شخص مرة واحدة) في envs/<env>/winners/<env>-DATE بـ publishAt = ١١ مساءً:
     تلقائيًا من مهمة GitHub (.github/autodraw)، أو من جهاز مشرف لديه صلاحية «القرعة» (احتياط).
   • الساعة ١١: كل جهاز يقرأ القائمة نفسها ويحسب الفائزين الأربعة حسابًا حتميًا من بذرة مشتقة من القائمة ⇒ نفس العجلة ونفس الأسماء ونفس الفائزين.
   • إن لم تُنشر القائمة: «جاري تجهيز القرعة» — لا يسحب أي جهاز لوحده. */
(function(){'use strict';
const TM={'2026-12-09':1,'2026-12-10':2,'2026-12-11':3};
const RAM0='2027-02-08';
const addD=(d,n)=>{const [y,m,x]=d.split('-').map(Number);return new Date(Date.UTC(y,m-1,x+n)).toISOString().slice(0,10)};
const RAMD=Array.from({length:30},(_,i)=>addD(RAM0,i));
const DATES=Object.keys(TM).sort().concat(RAMD);
const isTrial=d=>!!TM[d];const envOf=d=>isTrial(d)?'trial':'season1448';const nOf=d=>TM[d]||(RAMD.indexOf(d)+1);const docId=d=>envOf(d)+'-'+d;
const epochDay=d=>{const [y,m,x]=String(d).split('-').map(Number);return Math.floor(Date.UTC(y,m-1,x)/864e5)};
const tState=()=>{if(!S.trial||typeof S.trial!=='object')S.trial={answers:{},draws:[],log:[],stopped:0,wipedAt:0};const t=S.trial;t.answers=t.answers||{};t.draws=t.draws||[];return t};
const tEnded=()=>!!tState().stopped||now()>=at('2026-12-12','00:00');
const fbOn=()=>{try{return ['raed-educational.github.io','tadabbur-1448.web.app','tadabbur-1448.firebaseapp.com'].includes(location.hostname)||localStorage.getItem('tadabbur.fb_on')==='1'}catch(e){return false}};
/* رمضان: القرعة المشتركة تعمل متى كان الاتصال بالسيرفر مفعّلًا (الموقع الحقيقي)؛ دونه يبقى السحب المحلي القديم */
const active=d=>{try{return isTrial(d)?(!tEnded()&&now()>=at('2026-12-09','05:00')):fbOn()}catch(e){return false}};
/* قاعدة الدخول الجديدة: السؤالان (أو السؤال الوحيد إن كان واحدًا) صحيحان — تسري من 2026-12-11 (التجربة ٣) وكل رمضان؛ الليالي ١–٢ المنشورة لا تتغير */
const bothRequired=d=>String(d)>='2026-12-11';
const trialQsN=n=>S.questions.filter(q=>/^tdq3-/.test(q.id)&&+q.day===n).sort((a,b)=>(+a.slot||1)-(+b.slot||1));
const qsOf=d=>isTrial(d)?trialQsN(TM[d]):((window.tdDayQsOrdered?tdDayQsOrdered(d):S.questions.filter(q=>qDate(q)===d)).filter(q=>!q.fromSeed));
const drawAtD=date=>at(date,S.settings.drawAt||'23:00');
const closeAtD=date=>at(date,S.settings.close||'22:00');
const staffDrawer=()=>{try{return !!(window.tdFbHas&&tdFbHas('draw'))}catch(e){return false}};
const fbStaffFlag=()=>{try{return !!localStorage.getItem('tadabbur.fb_staff')}catch(e){return false}};

/* ───── المخزن المحلي للقوائم المنشورة ───── */
function store(d){if(isTrial(d)){const t=tState();if(!t.pub||typeof t.pub!=='object')t.pub={};return t.pub}if(!S.shared||typeof S.shared!=='object')S.shared={pub:{}};if(!S.shared.pub)S.shared.pub={};return S.shared.pub}
function pubOf(date){const p=store(date)[date];return p&&Array.isArray(p.list)?p:null}
function resultOf(date){return isTrial(date)?((tState().draws||[]).find(d=>d.trial&&d.date===date&&d.shared)||null):((S.draws||[]).find(d=>d.shared&&d.date===date&&!d.test)||null)}
function hasResult(date){return !!resultOf(date)}
function pendingNight(){const t=now();let last=null;
  for(const date of DATES){if(active(date)&&drawAtD(date)<=t&&t-drawAtD(date)<24*36e5&&!hasResult(date))last={date,n:nOf(date)}}
  return last}

/* ───── الحساب الحتمي ───── */
function computeWinners(date,list,seed,k){const kk=Math.min(k||4,list.length);return pickWinners(list.slice(),seed,kk)}
function seedOf(date,list){const lh=sha256(list.join('|'));return{lh,seed:sha256('tadabbur-trial-shared|'+date+'|'+lh)}}
function rememberNames(names){if(!names)return;Object.keys(names).forEach(k=>{const nm=String(names[k]||'').slice(0,60);if(!nm)return;
  const u=S.users[k];if(!u)S.users[k]={rname:nm,mobile:'',city:'',gender:'',ticket:'fb-'+k.slice(3,13),reg:Date.now(),answers:[],fb:1};else if(!u.rname||u.rname==='مشارك'||(/^fb:/.test(k)&&nm.split(' ').length>String(u.rname).trim().split(/\s+/).length))u.rname=nm})}   /* الاسم المنشور من السيرفر (الرباعي) هو المعتمد */

function adopt(date,doc){if(!doc||!DATES.includes(date))return false;const w=doc.winners;const P=(w&&typeof w==='object'&&!Array.isArray(w))?w:null;if(!P||!Array.isArray(P.list))return false;
  const list=[...new Set(P.list.map(String))].sort();const s=seedOf(date,list);
  const seed=s.seed;   // البذرة مشتقة من القائمة: أي جهاز يصل لنفسها
  const k=Math.min(+P.k||4,list.length)||0;const st=store(date);const prev=st[date];
  st[date]={list,names:P.names&&typeof P.names==='object'?P.names:{},seed,hash:s.lh,k,excl:+P.excl||0,publishedAt:+P.publishedAt||0};
  rememberNames(st[date].names);
  let changed=!prev||JSON.stringify(prev.list)!==JSON.stringify(list);
  if(now()>=drawAtD(date))changed=materialize(date)||changed;
  if(changed){try{saveNow()}catch(e){}}
  return changed}
function materialize(date){const P=pubOf(date);if(!P||!active(date))return false;
  const winners=computeWinners(date,P.list,P.seed,P.k);const n=nOf(date);const qs=qsOf(date);const T=tState();
  const old=resultOf(date);
  if(old&&JSON.stringify(old.winners)===JSON.stringify(winners)&&JSON.stringify(old.list)===JSON.stringify(P.list))return false;
  const tr=isTrial(date);
  const d={id:tr?'trial-'+date:'sh-'+date,shared:1,auto:1,kind:'daily',qid:qs[0]&&qs[0].id,qids:qs.map(q=>q.id),date,day:n,
    title:tr?'قرعة التجربة — اليوم '+AR(n)+' (تجربة)':'قرعة الساعة ١١ — اليوم '+(window.tdRamOrd?tdRamOrd(n):AR(n)),at:drawAtD(date),
    n:new Set(P.list).size,seed:P.seed,hash:P.hash,list:P.list.slice(),winners,k:winners.length,prize:{},exclN:P.excl||0,
    rule:(tr?'قرعة التجربة: ':'قرعة الليلة: ')+(bothRequired(date)?'كل من أجاب السؤالين إجابة صحيحة (أو السؤال الوحيد إن كان واحدًا) (إدخال واحد لكل شخص)':'كل من أجاب إجابة صحيحة في سؤالَي اليوم (إدخال واحد لكل شخص)')+' — '+AR(winners.length)+' فائزين، يخرج كل فائز من العجلة فور فوزه — يُستبعد من فاز سابقًا'};
  if(tr){d.trial=1;T.draws=T.draws.filter(x=>x.date!==date);T.draws.push(d);S.draws=(S.draws||[]).filter(x=>!(x.trial&&x.date===date));S.draws.push({...d,test:1})}
  else{S.draws=(S.draws||[]).filter(x=>!(x.shared&&x.date===date));S.draws.push(d)}
  return true}

/* ───── الاتصال بالسيرفر ───── */
const SYS={};async function sy(env){if(SYS[env])return SYS[env];if(!window.tdFbSync)throw new Error('no-fb');SYS[env]=await tdFbSync(env);return SYS[env]}
/* حماية وقت القرعة: كل طلب له مهلة (لا يعلق الجهاز على طلب معلّق)، وتسجيل الدخول المجهول يتباعد بعشوائية عند الفشل (حدّ المصادقة لكل شبكة) */
const TMO=15000;
const withTimeout=(p,ms,msg)=>Promise.race([p,new Promise((_,rej)=>setTimeout(()=>rej(new Error(msg||'timeout')),ms))]);
const AUTH={n:0,due:0};
async function ensureSignedIn(env){const s=await withTimeout(sy(env),TMO,'sdk-timeout');try{if(s.auth&&s.auth.authStateReady)await withTimeout(s.auth.authStateReady(),TMO,'auth-timeout')}catch(e){}
  if(!(s.auth&&s.auth.currentUser)){
    if(Date.now()<AUTH.due)throw new Error('auth-wait');
    try{await withTimeout(s.signInParticipant(),TMO,'auth-timeout');AUTH.n=0}
    catch(e){AUTH.n++;AUTH.due=Date.now()+Math.min(30e3*Math.pow(2,AUTH.n-1),300e3)*(0.75+Math.random()*0.5);throw e}}
  return s}
async function readDoc(date){const s=await ensureSignedIn(envOf(date));return await withTimeout(s.getWinners(docId(date)),TMO,'read-timeout')}

/* ───── جهاز المشرف (احتياط): تجهيز القائمة ونشرها ───── */
const PUB={busy:false,last:0,msg:'',err:''};
async function prepareAndPublish(date,manual){if(PUB.busy)return;PUB.busy=true;PUB.err='';
  try{const env=envOf(date);const s=await sy(env);const n=nOf(date),qs=qsOf(date);if(qs.length<1)throw new Error('لا توجد أسئلة لهذا اليوم');
    try{const keys=await s.listKeys();if(window.tdApplyKeys)tdApplyKeys(keys)}catch(e){}
    if(!manual&&!pubOf(date)){try{const ex=await withTimeout(s.getWinners(docId(date)),TMO,'read-timeout');if(ex&&ex.winners&&Array.isArray(ex.winners.list)&&ex.winners.list.length&&adopt(date,ex)){PUB.msg='القائمة منشورة مسبقًا (من المهمة التلقائية) ✓ ('+AR(ex.winners.list.length)+' مؤهلًا)';refreshUI();return}}catch(e){}}   /* المهمة التلقائية نشرتها؟ اعتمدها بقراءة واحدة بدل مسح كل الإجابات */
    const missing=qs.filter(q=>!(window.tdFbHasKey?tdFbHasKey(q):(q.correct||q.kw)));
    if(missing.length)throw new Error('مفاتيح التصحيح غير محمّلة على هذا الجهاز');
    const rows=await s.listAnswers(epochDay(date));
    let dn={};try{dn=await s.listDisplayNames()}catch(e){}
    const byUid={};rows.forEach(r=>{const k='fb:'+r.uid;(byUid[k]=byUid[k]||[]).push(r)});
    const names={},correct=new Set();
    Object.keys(byUid).forEach(k=>{const rs=byUid[k];const nm=(dn[k.slice(3)]&&String(dn[k.slice(3)]))||rs[0].name||'مشارك';names[k]=String(nm).slice(0,60);
      const okOfSlot=sl=>{const q=qs.find(x=>(+x.slot||1)===sl);if(!q)return false;return rs.some(r=>(+r.slot||1)===sl&&gradeSafe(q,r.a))};
      const slots=[...new Set(qs.map((x,i)=>+x.slot||(i+1)))];
      const ok=bothRequired(date)?(slots.length>0&&slots.every(okOfSlot)):rs.some(r=>{const q=qs.find(x=>(+x.slot||1)===+r.slot)||qs[(+r.slot||1)-1];return q&&gradeSafe(q,r.a)});if(ok)correct.add(k)});   /* t23u: من ليلة التجربة ٣ (2026-12-11) — دخول القرعة لمن أجاب كل أسئلة اليوم إجابة صحيحة */
    const prevW=new Set();for(const pd of DATES){if(pd>=date||envOf(pd)!==env)continue;const r=resultOf(pd);if(r)(r.winners||[]).forEach(w=>prevW.add(w));else{const pp=pubOf(pd);if(pp&&now()>=drawAtD(pd))computeWinners(pd,pp.list,pp.seed,pp.k).forEach(w=>prevW.add(w))}}
    const base=[...correct].sort();const list=[...new Set(base.filter(x=>!prevW.has(x)))];const excl=base.length-list.length;
    const nm={};list.forEach(k=>nm[k]=names[k]);
    const sd=seedOf(date,list);
    const payload={v:1,list,names:nm,seed:sd.seed,hash:sd.lh,k:Math.min(window.tdNightly?tdNightly():4,Math.max(list.length,1)),date,day:n,excl,publishedAt:now()};
    const existing=pubOf(date);
    if(existing&&JSON.stringify(existing.list)===JSON.stringify(list)&&!manual){PUB.msg='القائمة منشورة ✓ ('+AR(list.length)+' مؤهلًا)';return}
    await s.publishWinners(docId(date),payload,drawAtD(date));
    adopt(date,{winners:payload});PUB.msg='نُشرت قائمة المؤهلين ✓ ('+AR(list.length)+' مؤهلًا)';PUB.at=now();
  }catch(e){PUB.err=(e&&e.message)||String(e)}
  finally{PUB.busy=false;PUB.last=now();paintStatus()}}
window.tdTrialPublish=prepareAndPublish;

/* ───── كل الأجهزة: قراءة القائمة المنشورة ───── */
const RD={busy:false,last:{},miss:{},err:{},due:{}};
/* بداية موزّعة: كل جهاز يبدأ أول قراءة بعد ١١:٠٠ بتأخير عشوائي ٠–٦ ثوانٍ كي لا تصطدم مئات الأجهزة في الثانية نفسها */
const JIT=(window.__tdJit!=null?+window.__tdJit:Math.floor(Math.random()*6000));
const rj=ms=>Math.round(ms*(0.75+Math.random()*0.5));   /* ±٢٥٪ عشوائية على كل انتظار */
async function fetchNight(date){if(RD.busy)return;RD.busy=true;let ms;
  try{const doc=await readDoc(date);
    if(doc){RD.miss[date]=0;RD.err[date]=0;const ch=adopt(date,doc);if(ch)refreshUI()}
    else{RD.miss[date]=(RD.miss[date]||0)+1;ms=readInterval(date)}}
  catch(e){RD.err[date]=(RD.err[date]||0)+1;RD.miss[date]=(RD.miss[date]||0)+1;ms=errInterval(date)}   /* خطأ شبكة/سيرفر: تراجع أُسّي، لا عاصفة إعادة محاولات */
  finally{RD.busy=false;RD.last[date]=Date.now();RD.due[date]=Date.now()+rj(ms||readInterval(date))}}
const near=()=>DATES.filter(d=>active(d)&&now()>=closeAtD(d)-1&&now()<drawAtD(d)+30*36e5);
/* توفير القراءات: بعد اعتماد النتيجة لا نعيد قراءة المستند (لا يتغير بعد ١١ مساءً)، وعند غياب القائمة يتباعد الطلب تدريجيًا،
   والجهاز غير الظاهر (تبويب بالخلفية) لا يطلب شيئًا */
const BACKOFF=[6e3,10e3,15e3,20e3,30e3,45e3,60e3,90e3,120e3];
const ERRBACK=[10e3,20e3,40e3,80e3,120e3,180e3];
function nightsToFetch(){const t=now();if(typeof document!=='undefined'&&document.hidden)return[];return near().filter(date=>{const draw=drawAtD(date);if(t<draw+JIT)return false;if(hasResult(date))return false;return true})}
function readInterval(date){const miss=RD.miss[date]||0;return BACKOFF[Math.min(miss,BACKOFF.length-1)]}
function errInterval(date){const e=RD.err[date]||1;return ERRBACK[Math.min(e-1,ERRBACK.length-1)]}
function tick(){const t=now();
  if(staffDrawer()&&!(typeof document!=='undefined'&&document.hidden)){for(const date of near()){if(pubOf(date)&&t>=closeAtD(date))continue;   /* القائمة منشورة بعد الإغلاق: لا داعي لإعادة قراءة كل الإجابات */
      const iv=t<drawAtD(date)?300e3:600e3;   /* جهاز الإشراف احتياط فقط (المهمة التلقائية تنشر): كل دقيقتين قبل ١١ وكل ٥ دقائق بعدها */
      if(t<drawAtD(date)+2*36e5&&Date.now()-(PUB.last||0)>iv){prepareAndPublish(date,false);break}}}
  for(const date of nightsToFetch()){if(Date.now()>=(RD.due[date]||0)){fetchNight(date);break}}
  let ch=false;for(const date of near()){if(t>=drawAtD(date)&&pubOf(date)&&!hasResult(date))ch=materialize(date)||ch}
  if(ch){try{saveNow()}catch(e){}refreshUI();setTimeout(()=>{try{maybeAuto()}catch(e){}},80)}
  paintStatus()}
function refreshUI(){try{if(typeof UI!=='undefined'&&UI)return}catch(e){}
  try{if(cur==='lottery'&&window.rLottery)rLottery();else if(cur==='home'&&window.rHome)rHome()}catch(e){}}

/* ───── لا يسحب أي جهاز قرعة الليلة من بياناته المحلية (تجربة ولا رمضان) ───── */
window.tdTrialRunDraws=function(){return[]};
const prevRun=window.runAutoDraws;
window.runAutoDraws=function(){if(!fbOn()&&typeof prevRun==='function')return prevRun.apply(this,arguments);let made=[];try{for(const date of near()){if(now()>=drawAtD(date)&&pubOf(date)&&!hasResult(date)&&materialize(date))made.push(resultOf(date))}if(made.length){try{saveNow()}catch(e){}setTimeout(()=>{try{maybeAuto()}catch(e){}},80)}}catch(e){}return made};

/* ───── بطاقة الحالة ───── */
function statusHTML(){const t=now();const pend=pendingNight();const drawer=staffDrawer();let h='';
  if(pend){h+=`<div class="td-td-wait" role="status"><b>⏳ جاري تجهيز القرعة</b><span>تُسحب القرعة من القائمة المنشورة من جهاز الإشراف، وستظهر النتيجة هنا للجميع في نفس اللحظة.</span></div>`}
  if(drawer){const date=near().find(d=>t>=closeAtD(d)&&t<drawAtD(d)+6*36e5);
    if(date){const P=pubOf(date);
      h+=`<div class="td-td-sup noprint"><b>🛡️ جهاز الإشراف — قرعة ${isTrial(date)?'يوم التجربة ':'اليوم '}${AR(nOf(date))}</b>
        <span>${P?'✅ قائمة المؤهلين منشورة: '+AR(P.list.length)+' مؤهلًا'+(P.excl?' (مستبعدون لفوزهم سابقًا: '+AR(P.excl)+')':''):'⏳ لم تُنشر قائمة المؤهلين بعد'}</span>
        ${PUB.err?`<span class="err">⚠️ ${esc(PUB.err)}</span>`:''}
        <button type="button" class="btn sm" data-td-td-pub="${date}" ${PUB.busy?'disabled':''}>${PUB.busy?'جارٍ التجهيز…':'🔄 تجهيز ونشر قائمة المؤهلين الآن'}</button></div>`}}
  return h}
function paintStatus(){const host=document.getElementById('lottery');if(!host)return;
  host.querySelectorAll('.td-td-box').forEach(x=>x.remove());
  if(pendingNight())host.querySelectorAll('.auto-cd').forEach(c=>{const l=c.previousElementSibling;if(l&&l.classList.contains('cd-l'))l.remove();c.remove()});
  const h=statusHTML();if(!h)return;
  const box=document.createElement('div');box.className='td-td-box';box.innerHTML=h;
  const card=host.querySelector('.auto-card');if(card)card.insertAdjacentElement('afterend',box);else host.insertAdjacentElement('afterbegin',box)}
document.addEventListener('click',e=>{const b=e.target.closest&&e.target.closest('[data-td-td-pub]');if(!b)return;e.preventDefault();prepareAndPublish(b.dataset.tdTdPub,true)});

{const o=R.lottery;if(typeof o==='function'&&!o.__tdtd){const w=function(){const r=o.apply(this,arguments);try{paintStatus()}catch(e){}return r};w.__tdtd=1;R.lottery=w;window.rLottery=w}}
{const o=window.autoCardHTML;if(typeof o==='function'&&!o.__tdtd){const w=function(){let h=o.apply(this,arguments);try{if(pendingNight())h=h.replace(/<p class="cd-l">[^<]*<\/p>\s*<div class="cd auto-cd"[^>]*>(?:\s*<b>[^<]*<\/b>:?)*\s*<small>[^<]*<\/small>\s*<\/div>/,'')}catch(e){}return h};w.__tdtd=1;window.autoCardHTML=w}}

const css=document.createElement('style');css.id='td-trialdraw-css';
css.textContent='.td-td-box{margin:10px 0}.td-td-wait,.td-td-sup{border:1px solid #d4af37;border-radius:14px;padding:12px 14px;text-align:center;display:flex;flex-direction:column;gap:6px;background:rgba(212,175,55,.08)}.td-td-wait b{font-size:1.15rem;color:var(--teal,#1f6f6a)}.td-td-sup{margin-top:8px}.td-td-sup .err{color:#b3261e}';
document.head.appendChild(css);
setInterval(()=>{try{tick()}catch(e){}},5000);
setTimeout(()=>{try{tick()}catch(e){}},2500);
try{document.addEventListener('visibilitychange',()=>{if(!document.hidden)setTimeout(()=>{try{tick()}catch(e){}},300+Math.random()*2500)})}catch(e){}   /* عودة التبويب للواجهة: التقاط القرعة فورًا (بتشتيت عشوائي) */
window.tdTrialDrawShared={pubOf,resultOf,pendingNight,adopt,computeWinners,seedOf,tick};
})();
