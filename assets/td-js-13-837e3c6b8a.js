/* t263u: قرعة التجربة الواحدة للجميع (٩–١١ ديسمبر ٢٠٢٦).
   • بعد إغلاق السؤال (١٠ مساءً): جهاز المالك/المشرف (صلاحية «القرعة») المسجَّل دخوله يسحب إجابات التجربة من السيرفر تلقائيًا،
     يصحّحها بمفاتيح التجربة، وينشر «قائمة المؤهلين» (أسماء فقط) + بذرة ثابتة في envs/trial/winners/trial-DATE (publishAt = ١١ مساءً).
   • الساعة ١١: كل جهاز يقرأ القائمة المنشورة ويحسب الفائزين الأربعة حسابًا حتميًا من البذرة نفسها ⇒ نفس العجلة ونفس الأسماء ونفس الفائزين.
   • إن لم تُنشر القائمة: «جاري تجهيز القرعة» — لا يسحب أي جهاز لوحده. */
(function(){'use strict';
const TM={'2026-12-09':1,'2026-12-10':2,'2026-12-11':3};
const DATES=Object.keys(TM).sort();
const docId=date=>'trial-'+date;
const epochDay=d=>{const [y,m,x]=String(d).split('-').map(Number);return Math.floor(Date.UTC(y,m-1,x)/864e5)};
const tState=()=>{if(!S.trial||typeof S.trial!=='object')S.trial={answers:{},draws:[],log:[],stopped:0,wipedAt:0};const t=S.trial;t.answers=t.answers||{};t.draws=t.draws||[];return t};
const tEnded=()=>!!tState().stopped||now()>=at('2026-12-12','00:00');
const trialOn=()=>{try{return !tEnded()&&now()>=at('2026-12-09','05:00')}catch(e){return false}};
const trialQsN=n=>S.questions.filter(q=>/^tdq3-/.test(q.id)&&+q.day===n).sort((a,b)=>(+a.slot||1)-(+b.slot||1));
const drawAtD=date=>at(date,S.settings.drawAt||'23:00');
const closeAtD=date=>at(date,S.settings.close||'22:00');
const staffDrawer=()=>{try{return !!(window.tdFbHas&&tdFbHas('draw'))}catch(e){return false}};
const staffReader=()=>{try{return !!(window.tdFbHas&&(tdFbHas('draw')||tdFbHas('viewAnswers')))}catch(e){return false}};
const fbStaffFlag=()=>{try{return !!localStorage.getItem('tadabbur.fb_staff')}catch(e){return false}};

/* ───── المخزن المحلي للقوائم المنشورة (ذاكرة فقط للعرض؛ يُحفظ ليستمر بعد إعادة الفتح) ───── */
function store(){const t=tState();if(!t.pub||typeof t.pub!=='object')t.pub={};return t.pub}
function pubOf(date){const p=store()[date];return p&&Array.isArray(p.list)?p:null}
function resultOf(date){return (tState().draws||[]).find(d=>d.trial&&d.date===date&&d.shared)||null}
function hasResult(date){return !!resultOf(date)}
/* ليلة تجاوزت ١١ مساءً بلا نتيجة منشورة بعد */
function pendingNight(){if(!trialOn())return null;const t=now();let last=null;
  for(const date of DATES){if(drawAtD(date)<=t&&!hasResult(date))last={date,n:TM[date]}}
  return last}

/* ───── الحساب الحتمي للفائزين (نفس الخوارزمية على كل الأجهزة) ───── */
function computeWinners(date,list,seed,k){const kk=Math.min(k||4,list.length);return pickWinners(list.slice(),seed,kk)}
function seedOf(date,list){const lh=sha256(list.join('|'));return{lh,seed:sha256('tadabbur-trial-shared|'+date+'|'+lh)}}

function rememberNames(names){if(!names)return;Object.keys(names).forEach(k=>{const nm=String(names[k]||'').slice(0,60);if(!nm)return;
  const u=S.users[k];if(!u)S.users[k]={rname:nm,mobile:'',city:'',gender:'',ticket:'fb-'+k.slice(3,13),reg:Date.now(),answers:[],fb:1};else if(!u.rname||u.rname==='مشارك')u.rname=nm})}

/* اعتماد قائمة منشورة: تُحفظ، وإذا حان موعد القرعة تُحسب النتيجة */
function adopt(date,doc){if(!doc||!TM[date])return false;const w=doc.winners;const P=(w&&typeof w==='object'&&!Array.isArray(w))?w:null;if(!P||!Array.isArray(P.list))return false;
  const list=[...new Set(P.list.map(String))].sort();const s=seedOf(date,list);
  const seed=(typeof P.seed==='string'&&P.seed===s.seed)?P.seed:s.seed;   // البذرة مشتقة من القائمة: أي جهاز يصل لنفسها
  const k=Math.min(+P.k||4,list.length)||0;const st=store();const prev=st[date];
  st[date]={list,names:P.names&&typeof P.names==='object'?P.names:{},seed,hash:s.lh,k,excl:+P.excl||0,publishedAt:+P.publishedAt||0};
  rememberNames(st[date].names);
  let changed=!prev||JSON.stringify(prev.list)!==JSON.stringify(list);
  if(now()>=drawAtD(date))changed=materialize(date)||changed;
  if(changed){try{saveNow()}catch(e){}}
  return changed}
function materialize(date){const P=pubOf(date);if(!P||tEnded())return false;const T=tState();
  const winners=computeWinners(date,P.list,P.seed,P.k);const n=TM[date];const qs=trialQsN(n);
  const old=T.draws.find(d=>d.date===date);
  if(old&&old.shared&&JSON.stringify(old.winners)===JSON.stringify(winners)&&JSON.stringify(old.list)===JSON.stringify(P.list))return false;
  const d={id:'trial-'+date,trial:1,shared:1,auto:1,kind:'daily',qid:qs[0]&&qs[0].id,qids:qs.map(q=>q.id),date,day:n,title:'قرعة التجربة — اليوم '+AR(n)+' (تجربة)',at:drawAtD(date),
    n:new Set(P.list).size,seed:P.seed,hash:P.hash,list:P.list.slice(),winners,k:winners.length,prize:{},exclN:P.excl||0,
    rule:'قرعة التجربة: كل من أجاب إجابة صحيحة في سؤالَي يوم التجربة '+AR(n)+' — '+AR(winners.length)+' فائزين — لا تُحتسب ضمن رمضان'};
  T.draws=T.draws.filter(x=>x.date!==date);T.draws.push(d);
  S.draws=(S.draws||[]).filter(x=>!(x.trial&&x.date===date));S.draws.push({...d,test:1});
  return true}

/* ───── الاتصال بالسيرفر ───── */
let SY=null;async function sy(){if(SY)return SY;if(!window.tdFbSync)throw new Error('no-fb');SY=await tdFbSync('trial');return SY}
async function ensureSignedIn(){const s=await sy();try{if(s.auth&&s.auth.authStateReady)await s.auth.authStateReady()}catch(e){}
  if(!(s.auth&&s.auth.currentUser)){try{await s.signInParticipant()}catch(e){}}return s}
async function readDoc(date){const s=await ensureSignedIn();return await s.getWinners(docId(date))}

/* ───── جهاز المالك/المشرف: تجهيز القائمة ونشرها ───── */
const PUB={busy:false,last:0,msg:'',err:''};
async function prepareAndPublish(date,manual){if(PUB.busy)return;PUB.busy=true;PUB.err='';
  try{const s=await sy();const n=TM[date],qs=trialQsN(n);if(qs.length<1)throw new Error('لا توجد أسئلة تجربة لهذا اليوم');
    try{const keys=await s.listKeys();if(window.tdApplyKeys)tdApplyKeys(keys)}catch(e){}
    const missing=qs.filter(q=>!(window.tdFbHasKey?tdFbHasKey(q):(q.correct||q.kw)));
    if(missing.length)throw new Error('مفاتيح تصحيح أسئلة التجربة غير محمّلة على هذا الجهاز');
    const day=epochDay(date);const rows=await s.listAnswers(day);
    let dn={};try{dn=await s.listDisplayNames()}catch(e){}
    const byUid={};rows.forEach(r=>{const k='fb:'+r.uid;(byUid[k]=byUid[k]||[]).push(r)});
    const names={},correct=new Set();
    Object.keys(byUid).forEach(k=>{const rs=byUid[k];const nm=(dn[k.slice(3)]&&String(dn[k.slice(3)]))||rs[0].name||'مشارك';names[k]=String(nm).slice(0,60);
      const ok=rs.some(r=>{const q=qs.find(x=>(+x.slot||1)===+r.slot);return q&&gradeSafe(q,r.a)});if(ok)correct.add(k)});
    /* استبعاد فائزي ليالي التجربة السابقة (من القوائم المنشورة سابقًا) */
    const prevW=new Set();for(const pd of DATES){if(pd>=date)continue;const r=resultOf(pd);if(r)(r.winners||[]).forEach(w=>prevW.add(w));else{const pp=pubOf(pd);if(pp&&now()>=drawAtD(pd))computeWinners(pd,pp.list,pp.seed,pp.k).forEach(w=>prevW.add(w))}}
    const base=[...correct].sort();const list=base.filter(x=>!prevW.has(x));const excl=base.length-list.length;
    const nm={};list.forEach(k=>nm[k]=names[k]);
    const sd=seedOf(date,list);
    const payload={v:1,list,names:nm,seed:sd.seed,hash:sd.lh,k:Math.min(window.tdNightly?tdNightly():4,Math.max(list.length,1)),date,day:n,excl,publishedAt:now()};
    const existing=pubOf(date);
    if(existing&&JSON.stringify(existing.list)===JSON.stringify(list)&&!manual){PUB.msg='القائمة منشورة ✓ ('+AR(list.length)+' مؤهلًا)';return}
    await s.publishWinners(docId(date),payload,drawAtD(date));
    adopt(date,{winners:payload});PUB.msg='نُشرت قائمة المؤهلين لقرعة يوم التجربة '+AR(n)+' ✓ ('+AR(list.length)+' مؤهلًا)';PUB.at=now();
  }catch(e){PUB.err=(e&&e.message)||String(e)}
  finally{PUB.busy=false;PUB.last=now();paintStatus()}}
window.tdTrialPublish=prepareAndPublish;

/* ───── كل الأجهزة: قراءة القائمة المنشورة ───── */
const RD={busy:false,last:{}};
async function fetchNight(date){if(RD.busy)return;RD.busy=true;
  try{const doc=await readDoc(date);if(doc){const ch=adopt(date,doc);if(ch)refreshUI()}}catch(e){}
  finally{RD.busy=false;RD.last[date]=Date.now()}}
function nightsToFetch(){const t=now(),out=[];for(const date of DATES){const draw=drawAtD(date);
    if(t<closeAtD(date))continue;                     // قبل إغلاق السؤال لا قائمة
    if(hasResult(date)&&t>draw+3600e3)continue;        // نتيجة معتمدة وقديمة
    if(t<draw)continue;                                     // قبل ١١ لا تُقرأ القائمة (publishAt = ١١ مساءً) حتى لا تُعرف الأسماء قبل الدوران
    out.push(date)}
  return out}
function tick(){if(!trialOn())return;const t=now();
  /* المشرف: تجهيز ونشر تلقائي بعد الإغلاق (وقبل/بعد ١١ إن لم تُنشر) */
  if(staffDrawer()){for(const date of DATES){if(t>=closeAtD(date)&&t<drawAtD(date)+6*36e5&&Date.now()-(PUB.last||0)>60e3){prepareAndPublish(date,false);break}}}
  for(const date of nightsToFetch()){const iv=t<drawAtD(date)?60e3:15e3;if(Date.now()-(RD.last[date]||0)>iv){fetchNight(date);break}}
  /* حان الموعد ولدينا القائمة: اعتمد النتيجة */
  let ch=false;for(const date of DATES){if(t>=drawAtD(date)&&pubOf(date)&&!hasResult(date))ch=materialize(date)||ch}
  if(ch){try{saveNow()}catch(e){}refreshUI();setTimeout(()=>{try{maybeAuto()}catch(e){}},80)}
  paintStatus()}
function refreshUI(){try{if(typeof UI!=='undefined'&&UI)return}catch(e){}
  try{if(cur==='lottery'&&window.rLottery)rLottery();else if(cur==='home'&&window.rHome)rHome()}catch(e){}}

/* ───── لا يسحب أي جهاز قرعة التجربة من بياناته المحلية ───── */
window.tdTrialRunDraws=function(){return[]};

/* ───── بطاقة الحالة ───── */
function statusHTML(){if(!trialOn())return '';const t=now();const pend=pendingNight();const drawer=staffDrawer();
  let h='';
  if(pend){h+=`<div class="td-td-wait" role="status"><b>⏳ جاري تجهيز القرعة</b><span>قرعة التجربة — يوم التجربة ${AR(pend.n)} تُسحب من القائمة المنشورة من جهاز الإشراف، وستظهر النتيجة هنا للجميع في نفس اللحظة.</span></div>`}
  if(drawer){const date=DATES.find(d=>t>=closeAtD(d)&&t<drawAtD(d)+6*36e5);
    if(date){const P=pubOf(date);const n=TM[date];
      h+=`<div class="td-td-sup noprint"><b>🛡️ جهاز الإشراف — قرعة يوم التجربة ${AR(n)}</b>
        <span>${P?'✅ قائمة المؤهلين منشورة: '+AR(P.list.length)+' مؤهلًا'+(P.excl?' (مستبعدون لفوزهم سابقًا: '+AR(P.excl)+')':''):'⏳ لم تُنشر قائمة المؤهلين بعد'}</span>
        ${PUB.err?`<span class="err">⚠️ ${esc(PUB.err)}</span>`:''}
        <button type="button" class="btn sm" data-td-td-pub="${date}" ${PUB.busy?'disabled':''}>${PUB.busy?'جارٍ التجهيز…':'🔄 تجهيز ونشر قائمة المؤهلين الآن'}</button></div>`}}
  else if(fbStaffFlag()&&!drawer&&DATES.some(d=>t>=closeAtD(d)&&t<drawAtD(d))){h+=`<div class="td-td-sup noprint"><span>لتجهيز قائمة القرعة يلزم حساب مشرف لديه صلاحية «القرعة».</span></div>`}
  return h}
function paintStatus(){const host=document.getElementById('lottery');if(!host)return;
  host.querySelectorAll('.td-td-box').forEach(x=>x.remove());
  if(pendingNight())host.querySelectorAll('.auto-cd').forEach(c=>{const l=c.previousElementSibling;if(l&&l.classList.contains('cd-l'))l.remove();c.remove()});
  const h=statusHTML();if(!h)return;
  const box=document.createElement('div');box.className='td-td-box';box.innerHTML=h;
  const card=host.querySelector('.auto-card');if(card)card.insertAdjacentElement('afterend',box);else host.insertAdjacentElement('afterbegin',box)}
document.addEventListener('click',e=>{const b=e.target.closest&&e.target.closest('[data-td-td-pub]');if(!b)return;e.preventDefault();prepareAndPublish(b.dataset.tdTdPub,true)});

/* ───── ربط العرض ───── */
{const o=R.lottery;if(typeof o==='function'&&!o.__tdtd){const w=function(){const r=o.apply(this,arguments);try{paintStatus()}catch(e){}return r};w.__tdtd=1;R.lottery=w;window.rLottery=w}}
{const o=window.autoCardHTML;if(typeof o==='function'&&!o.__tdtd){const w=function(){let h=o.apply(this,arguments);try{const pend=pendingNight();
    if(pend){h=h.replace(/<p class="cd-l">[^<]*<\/p>\s*<div class="cd auto-cd"[^>]*>(?:\s*<b>[^<]*<\/b>:?)*\s*<small>[^<]*<\/small>\s*<\/div>/,'');}}catch(e){}return h};w.__tdtd=1;window.autoCardHTML=w}}

const css=document.createElement('style');css.id='td-trialdraw-css';
css.textContent='.td-td-box{margin:10px 0}.td-td-wait,.td-td-sup{border:1px solid #d4af37;border-radius:14px;padding:12px 14px;text-align:center;display:flex;flex-direction:column;gap:6px;background:rgba(212,175,55,.08)}.td-td-wait b{font-size:1.15rem;color:var(--teal,#1f6f6a)}.td-td-sup{margin-top:8px}.td-td-sup .err{color:#b3261e}';
document.head.appendChild(css);

setInterval(()=>{try{tick()}catch(e){}},5000);
setTimeout(()=>{try{tick()}catch(e){}},2500);
window.tdTrialDrawShared={pubOf,resultOf,pendingNight,adopt,computeWinners,seedOf,tick};
})();
