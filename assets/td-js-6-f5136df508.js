/* تدبّر ١٤٤٨ — قواعد الموسم (t195u):
   نافذة السؤال ٥:٠٠ ص – ١٠:٠٠ م بتوقيت الرياض، تمديد المشرف، السؤال الذهبي كل جمعة،
   ٤ فائزين كل ليلة الساعة ١١، لا تكرار للفائزين إلا في القرعة الختامية، القرعات الخاصة بعناوين الجوائز. */
(function(){'use strict';
const $=id=>document.getElementById(id);
const OPEN='05:00',CLOSE='22:00',DRAW='23:00',WARN='22:50';
const A=n=>typeof AR==='function'?AR(n):String(n);
const mmTxt=n=>{n=Math.round(n);if(n>=60&&n%60===0){const h=n/60;return h===1?'ساعة':h===2?'ساعتين':A(h)+' ساعات'}return A(n)+' '+(n===1?'دقيقة':n===2?'دقيقتين':n<=10?'دقائق':'دقيقة')};
const isFri=d=>!!d&&/^\d{4}-\d{2}-\d{2}$/.test(d)&&new Date(d+'T12:00:00Z').getUTCDay()===5;
window.tdIsFri=isFri;
const nightly=()=>Math.max(1,Math.min(20,Math.round(+S.settings.nightly||4)));
window.tdNightly=nightly;
/* ───── عناوين خانات الفائزين: القرعة الأولى … القرعة الرابعة (وبعدها الخامسة…) ───── */
const Q_ORD_F=["","الأولى","الثانية","الثالثة","الرابعة","الخامسة","السادسة","السابعة","الثامنة","التاسعة","العاشرة","الحادية عشرة","الثانية عشرة","الثالثة عشرة","الرابعة عشرة","الخامسة عشرة","السادسة عشرة","السابعة عشرة","الثامنة عشرة","التاسعة عشرة","العشرون"];
window.tdSlotTitle=i=>'القرعة '+(Q_ORD_F[i+1]||(typeof AR==='function'?AR(i+1):i+1));
window.tdTitles=function(d,n){const T=(d&&d.titles)||[],out=[];n=n==null?Math.max(T.length,(d&&d.winners||[]).length):n;
  for(let i=0;i<n;i++){const s=String(T[i]||'').trim();out.push(s||window.tdSlotTitle(i))}return out};

/* ───── ترحيل الإعدادات مرة واحدة إلى قواعد الموسم ───── */
function migrateRules(){const s=S.settings;let ch=false;
  if(s.rulesV>=2)return;
  if(!(s.rulesV>=1)){
  s.open=OPEN;s.close=CLOSE;s.drawAt=DRAW;if(!s.revealAt||s.revealAt<=CLOSE)s.revealAt='22:30';s.enforce=true;s.excludePrev=true;s.nightly=4;s.perDraw=4;
  if(!s.td||typeof s.td!=='object')s.td={};s.td.rem=Object.assign({},s.td.rem||{},{d1:10,d2:0.5});
  (S.questions||[]).forEach(q=>{if((q.gold===false||q.gold===0)&&isFri(qDate(q)))delete q.gold});
  s.rulesV=1;ch=true}
  /* t196u: افتتاح السؤال الساعة ٥ صباحًا — يشمل الأجهزة التي رُحّلت سابقًا إلى ٦:٠٠ */
  if(!s.open||s.open==='06:00'){s.open=OPEN;ch=true}
  s.rulesV=2;if(ch)try{saveNow()}catch(e){}}
try{migrateRules()}catch(e){console.error('rules migrate',e)}

/* ───── t203u: أسئلة الأيام ١–٣ (سؤالان لكل ليلة) + تصحيح كتابي بالكلمات المفتاحية ───── */
/* مفاتيح الإجابات ليست في الحزمة العامة: تُحمَّل من السيرفر لأجهزة المشرفين فقط (tdApplyKeys) — t206u */
const Q3=[
 {id:'tdq3-1-1',day:1,slot:1,ref:'سورة القصص',
  text:'من خلال تدبرك لأول سورة القصص ما هي العبادة التي لزمها موسى عليه السلام عند خروجه، وفي وجهته، وعند راحته؟'},
 {id:'tdq3-1-2',day:1,slot:2,ref:'سورة العنكبوت',
  text:'من هو النبي الذي أعلى الله مكانته فجعل النبوة في نسله، وآتاه ثواب الدنيا ومنزلة الآخرة؟ مع ذكر رقم الآية التي دلّت على تلك الفضائل واسم السورة.'},
 {id:'tdq3-2-1',day:2,slot:1,ref:'سورة العنكبوت',
  text:'يكفي أهل العلم شرفًا حفظهم للقرآن؛ اذكر رقم الآية التي أشارت إلى هذا واسم السورة.'},
 {id:'tdq3-2-2',day:2,slot:2,ref:'سورة الأحزاب',
  text:'اليقين بوعد الله ورسوله من علامات الإيمان والتسليم؛ اذكر رقم الآية التي دلّت على ذلك واسم السورة.'},
 {id:'tdq3-3-1',day:3,slot:1,ref:'سورة الأحزاب — الآيتان ٣٢ و٣٣',
  text:'في الآيتين ٣٢ و٣٣ من سورة الأحزاب عدة آداب للمرأة المسلمة ينبغي التأدب بها اقتداءً بأمهات المؤمنين رضي الله عنهن؛ اذكر ثلاثةً منها.'},
 {id:'tdq3-3-2',day:3,slot:2,ref:'سورة سبأ وسورة يس',
  text:'لم يسبق النبيَّ صلى الله عليه وسلم إلى قومه نذيرٌ قبله، وفي هذا الجزء آيتان دلّتا على ذلك: آية في سورة سبأ وأخرى في سورة يس؛ اذكر رقميهما.'}
];
function seedQ3(){let ch=false;const s=S.settings;
  if(s.q3v>=1)return;
  Q3.forEach(d=>{if(S.questions.some(q=>q.id===d.id))return;
    const k=(window.__TD_KEYS||{})[d.id]||{};S.questions.push({id:d.id,day:d.day,date:dayDate(d.day),slot:d.slot,type:'fill',ref:d.ref,text:d.text,opts:[],correct:k.correct||'',ansText:k.ansText||'',kw:k.kw||null,diff:'m',timer:0,expl:'',u:Date.now()});ch=true});
  s.q3v=1;try{saveNow()}catch(e){}}
try{seedQ3()}catch(e){console.error('q3 seed',e)}
/* مفاتيح من السيرفر (مشرفون فقط) → تُدمج في الأسئلة ويُعاد تصحيح الإجابات المحلية */
window.tdApplyKeys=function(map){if(!map||typeof map!=='object')return 0;let n=0;
  Object.keys(map).forEach(id=>{const q=S.questions.find(x=>x.id===id),k=map[id]||{};if(!q)return;
    if(typeof k.correct==='string')q.correct=k.correct;if(typeof k.ansText==='string')q.ansText=k.ansText;let kw=k.kw;if(!kw&&typeof k.kwJ==='string'){try{kw=JSON.parse(k.kwJ)}catch(e){}}if(kw&&typeof kw==='object')q.kw=kw;n++});
  if(n){const rg=a=>{const q=qById(a.qid);if(q&&!a.dup)a.correct=gradeSafe(q,a.a)};
    Object.values(S.users).forEach(u=>(u.answers||[]).forEach(rg));try{Object.values(trialState().answers).forEach(l=>(l||[]).forEach(rg))}catch(e){}
    try{saveNow()}catch(e){}}return n};
/* ترتيب أسئلة اليوم: السؤال الأول ثم الثاني */
const slotOf=q=>+((q&&q.slot)||1);
window.tdDayQsOrdered=function(d){return (window.tdDayQs?tdDayQs(d):S.questions.filter(q=>qDate(q)===d)).slice().sort((a,b)=>(/^tdq3-/.test(a.id)?0:1)-(/^tdq3-/.test(b.id)?0:1)||slotOf(a)-slotOf(b))};
/* التصحيح بالكلمات المفتاحية */
const nrm=s=>norm(String(s||''));
const hasNum=(txt,n)=>new RegExp('(^|[^0-9])'+n+'([^0-9]|$)').test(txt);
function kwHit(txt,alts){return alts.some(k=>{k=nrm(k);return /^\d+$/.test(k)?hasNum(txt,k):txt.includes(k)})}
function kwGrade(q,a){const txt=nrm(a),k=q.kw;
  if(k.any)return k.any.some(g=>kwHit(txt,g));
  if(k.all)return k.all.every(g=>kwHit(txt,g));
  if(k.atLeast)return k.atLeast[1].filter(g=>kwHit(txt,g)).length>=k.atLeast[0];
  return false}
{const g0=grade;window.grade=function(q,a){if(q&&q.kw&&q.type==='fill'){if(a==null||String(a).trim()==='')return false;return kwGrade(q,a)||g0(q,a)}return g0(q,a)};
 const c0=correctLabel;window.correctLabel=function(q){if(q&&q.ansText)return q.ansText;if(q&&q.kw&&q.type==='fill')return String(q.correct||'').split('|').join('، ');return c0(q)}}

/* ───── ١) نافذة السؤال + التمديد ───── */
const extOf=d=>Math.max(0,Math.round(+((S.settings.ext||{})[d])||0));
const baseClose=d=>at(d,S.settings.close||CLOSE);
const drawOf=d=>at(d,S.settings.drawAt||DRAW);
const extCap=d=>drawOf(d)-6e4;   // آخر حد للإغلاق: قبل القرعة بدقيقة
window.tdExtMin=extOf;
window.tdCloseAt=t=>{const d=(t&&qDate(t))||dkey(now());return baseClose(d)+extOf(d)*6e4};
window.qWin=function(t){const e=(t&&qDate(t))||dkey(now());return{o:at(e,S.settings.open||OPEN),c:baseClose(e)+extOf(e)*6e4}};
window.tdExtNote=t=>{const d=(t&&qDate(t))||dkey(now()),m=extOf(d);return m?' (مُدّد حتى '+fmtTime(baseClose(d)+m*6e4)+')':''};
function setExt(d,total,why){const s=S.settings;s.ext=s.ext||{};s.extLog=s.extLog||{};const prev=extOf(d);
  total=Math.max(0,Math.round(total));if(total===prev)return false;(s.extLog[d]=s.extLog[d]||[]).push(prev);s.extLog[d]=s.extLog[d].slice(-20);
  if(total)s.ext[d]=total;else delete s.ext[d];
  try{logA('تمديد وقت السؤال',why+' — الإغلاق '+hmOf(baseClose(d)+total*6e4))}catch(e){}saveNow();return true}
const hmOf=ms=>{const x=new Date(ms+3*36e5);return String(x.getUTCHours()).padStart(2,'0')+':'+String(x.getUTCMinutes()).padStart(2,'0')};
window.tdExtend=function(add,o){o=o||{};const d=o.date||dkey(now());add=Math.round(+add||0);if(add<=0)return{ok:false,msg:'أدخل عدد دقائق صحيحًا'};
  let total=extOf(d)+add,c=baseClose(d)+total*6e4,capped=false;const cap=extCap(d);
  if(c>cap){total=Math.max(0,Math.floor((cap-baseClose(d))/6e4));c=baseClose(d)+total*6e4;capped=true}
  if(total===extOf(d))return{ok:false,msg:'وصل الإغلاق إلى الحد الأقصى ('+fmtTime(cap)+') قبل القرعة'};
  if(c>at(d,WARN)&&!o.force){const msg='⚠️ الإغلاق الجديد '+fmtTime(c)+' يتجاوز '+fmtTime(at(d,WARN))+'، أي بعد تنبيه «القرعة ستبدأ بعد ١٠ دقائق».\nسيبقى السؤال مفتوحًا أثناء التنبيه، وتشمل قرعة الساعة ١١ كل من أجاب إجابة صحيحة حتى الإغلاق الفعلي.\n\nهل تريد المتابعة؟';
    if(!(o.confirm||window.confirm)(msg))return{ok:false,msg:'أُلغي التمديد'}}
  setExt(d,total,'+'+mmTxt(total-extOf(d)));return{ok:true,capped,close:c,total,msg:(capped?'وصل التمديد للحد الأقصى — ':'')+'يُغلق السؤال الساعة '+fmtTime(c)}};
window.tdExtUndo=function(d){d=d||dkey(now());const s=S.settings,h=(s.extLog||{})[d]||[];if(!h.length)return false;const prev=h.pop();s.ext=s.ext||{};if(prev)s.ext[d]=prev;else delete s.ext[d];try{logA('تراجع عن تمديد السؤال','الإغلاق '+hmOf(baseClose(d)+prev*6e4))}catch(e){}saveNow();return true};
window.tdExtReset=function(d){d=d||dkey(now());return setExt(d,0,'إلغاء التمديد')};

/* ───── ٢) أسئلة اليوم، المؤهلون، والفائزون السابقون ───── */
function dayQs(d){const all=S.questions.filter(q=>qDate(q)===d),real=all.filter(q=>!q.fromSeed);return real.length?real:all}
window.tdDayQs=dayQs;
const ok_=a=>a&&a.correct&&!a.dup;
/* كل من فاز في أي قرعة (ليلية أو خاصة) قبل الوقت المحدد — القرعة الختامية لا تُحسب ولا تستبعد */
function pastWinners(before,exceptId){const s=new Set();
  S.draws.forEach(d=>{if(d.test||d.kind==='final'||d.kind==='cont'||d.id===exceptId)return;if(before!=null&&!(d.at<before))return;(d.winners||[]).forEach(w=>s.add(cid(w)))});
  ((S.pub||{}).draws||[]).forEach(d=>{if(d.kind==='final'||d.kind==='cont'||d.id===exceptId)return;if(before!=null&&!(d.at<before))return;(d.wp||[]).forEach(w=>s.add(cid(w)))});return s}
window.tdPastWinners=pastWinners;
/* الصحيحون في يوم معيّن (السؤال الأول أو الثاني) — إدخال واحد لكل شخص، حتى الإغلاق الفعلي بعد التمديد */
/* قوائم السيرفر المحفوظة (مشتقة من الإجابات + المفاتيح، لا تحذف ولا تعدّل أي إجابة) — مصدر قرعات الليالي */
const epochDay=d=>{const [y,m,x]=String(d).split('-').map(Number);return Math.floor(Date.UTC(y,m-1,x)/864e5)};
window.tdFbTrialMap=()=>({...TRIAL_MAP});
window.tdFbEnvOf=date=>TRIAL_MAP[date]?'trial':'season1448';
function fbCorrectKeys(d,env){const L=((S.fbLists||{})[env||window.tdFbEnvOf(d)])||{},day=epochDay(d),out=[];
  [1,2].forEach(sl=>{const l=L['correct_'+day+'_'+sl];if(l&&Array.isArray(l.entries))l.entries.forEach(e=>out.push('fb:'+e.u))});return out}
function correctOn(d,until){const ids=new Set(dayQs(d).map(q=>q.id)),gold=new Set(dayQs(d).filter(q=>window.tdIsGold&&tdIsGold(q)).map(q=>q.id)),out=new Set(),g=new Set();
  Object.keys(S.users).forEach(k=>{(S.users[k].answers||[]).forEach(a=>{if(ids.has(a.qid)&&ok_(a)&&(!until||!a.ts||a.ts<=until+2e3)){out.add(cid(k));if(gold.has(a.qid))g.add(cid(k))}})});
  try{if(!TRIAL_MAP[d])fbCorrectKeys(d,'season1448').forEach(k=>out.add(cid(k)))}catch(e){}   /* قوائم التجربة لا تدخل قرعات الموسم أبدًا */
  return{list:[...out].sort(),gold:g}}
window.tdAutoInfo=function(t){const d=qDate(t),until=window.tdCloseAt(t),E=typeof ENT!=='undefined'&&ENT[d];const pw=pastWinners(drawAt(t));let base,gold=new Set();
  if(E&&E.list&&E.list.length)base=[...new Set(E.list.map(n=>n.pid))].sort();else{const r=correctOn(d,until);base=r.list;gold=r.gold}
  const excl=base.filter(x=>pw.has(x)),list=base.filter(x=>!pw.has(x));return{list,excl,gold,all:base.length,closeAt:until}};
window.prevWinners=t=>pastWinners(drawAt(t));
window.autoList=t=>window.tdAutoInfo(t).list;
window.nextAuto=function(){const t=now(),dates=[...new Set(S.questions.map(qDate).filter(Boolean))].sort();
  for(const d of dates){const qs=dayQs(d),q=qs[0];if(!q||drawAt(q)<=t)continue;if(S.draws.some(r=>r.auto&&(r.date===d||qs.some(x=>x.id===r.qid))))continue;return q}return null};
window.verifyAuto=function(d){const q=qById(d.qid);if(!q||!d.list)return false;const{lh,seed}=autoSeed(q,d.list);return lh===d.hash&&seed===d.seed&&pickWinners(d.list,seed,d.winners.length).join()===d.winners.join()};

/* ───── ٣) القرعات الخاصة والختامية ───── */
const POOLS={today:'الصحيحون في سؤال اليوم',allc:'كل من أجاب إجابة صحيحة حتى الآن',all:'جميع المشاركين المسجّلين',final:'القرعة الختامية',cont:'السحب النهائي: المشاركون بدون انقطاع'};
window.tdPools=POOLS;
try{Object.assign(KINDS,{cont:POOLS.cont,today:POOLS.today,allc:POOLS.allc,all:POOLS.all,final:'القرعة الختامية: كل من أجاب صح ولو مرة + من أجاب الثلاثين يومًا متواصلة'})}catch(e){}
function seasonDays(){const t=dkey(now()),rs=typeof ramStart==='function'?ramStart():'';return[...new Set(S.questions.map(qDate).filter(d=>d&&d<=t&&(!rs||d>=rs)))].sort()}
window.tdFinalPool=function(){const days=seasonDays(),c1=new Set(),st=new Set();
  Object.keys(S.users).forEach(k=>{const A_=(S.users[k].answers||[]).filter(a=>!a.dup);if(A_.some(a=>a.correct))c1.add(cid(k));
    const ad=new Set(A_.map(a=>{const q=qById(a.qid);return q&&qDate(q)}).filter(Boolean));if(days.length&&days.every(d=>ad.has(d)))st.add(cid(k))});
  const all=[...new Set([...c1,...st])].sort(),pw=pastWinners(null);
  return{list:all,days:days.length,correct:c1.size,streak:st.size,both:[...st].filter(x=>c1.has(x)).length,streakOnly:[...st].filter(x=>!c1.has(x)).length,prev:all.filter(x=>pw.has(x)).length}};
window.tdIsLastDay=function(){const t=dkey(now()),qd=S.questions.map(qDate).filter(Boolean).sort(),last=qd[qd.length-1];
  if(typeof seasonEnded==='function'&&seasonEnded())return true;return !!last&&t>=last&&(typeof ramDay!=='function'||ramDay()>=29||t>last)};
/* المشاركون بدون انقطاع — قائمة محفوظة على السيرفر (مشتقة)، تُحمَّل في S.fbLists */
window.tdContEnv=()=>(S.settings&&S.settings.contEnv)||'season1448';
window.tdContPool=function(){const env=window.tdContEnv(),c=((S.fbLists||{})[env]||{}).continuous;if(!c||!Array.isArray(c.entries))return{list:[],nights:0,missed:0,mode:(S.settings&&S.settings.contMode)||'night',env,have:false};
  return{list:[...new Set(c.entries.map(e=>'fb:'+e.u))].sort(),nights:(c.nights||[]).length,missed:(c.missed||[]).length,mode:c.mode||'night',env,have:true,at:c.genAtMs||0}};
window.tdContLast=function(){if(window.tdContEnv()==='trial')return dkey(now())>=Object.keys(TRIAL_MAP).sort().pop();return window.tdIsLastDay()};
window.eligible=function(kind,qid){const pw=pastWinners(null);let base=[];
  if(kind==='cont')return window.tdContPool().list;
  if(kind==='final')return window.tdFinalPool().list;
  if(kind==='daily'||kind==='today'){const q=qid&&qById(qid),d=q&&qDate(q)||dkey(now());base=correctOn(d).list}
  else if(kind==='allc')base=[...new Set(Object.keys(S.users).filter(k=>(S.users[k].answers||[]).some(ok_)).map(cid))].sort();
  else if(kind==='all')base=[...new Set(Object.keys(S.users).map(cid))].sort();
  else if(kind==='full'){const days=seasonDays();base=[...new Set(Object.keys(S.users).filter(k=>{const ad=new Set((S.users[k].answers||[]).filter(a=>!a.dup).map(a=>{const q=qById(a.qid);return q&&qDate(q)}));return days.length&&days.every(d=>ad.has(d))}).map(cid))].sort()}
  return base.filter(x=>!pw.has(x))};
window.tdPoolInfo=function(kind,qid){const pw=pastWinners(null);if(kind==='final'){const f=window.tdFinalPool();return{list:f.list,excl:[],f}}
  if(kind==='cont'){const c=window.tdContPool();return{list:c.list,excl:[],c}}
  const list=window.eligible(kind,qid);let base;
  if(kind==='today'||kind==='daily'){const q=qid&&qById(qid),d=q&&qDate(q)||dkey(now());base=correctOn(d).list}
  else if(kind==='allc')base=[...new Set(Object.keys(S.users).filter(k=>(S.users[k].answers||[]).some(ok_)).map(cid))];
  else base=[...new Set(Object.keys(S.users).map(cid))];
  return{list,excl:base.filter(x=>pw.has(x))}};
const ruleTxt=(kind,k,excl)=>kind==='cont'?'السحب النهائي: كل من شارك كل ليلة بدون انقطاع (أجاب سؤالًا واحدًا على الأقل كل ليلة، صحيحًا أو خاطئًا)، ويدخل الفائزون السابقون — '+A(k)+' فائزين':kind==='final'?'القرعة الختامية: كل من أجاب إجابة صحيحة ولو مرة + من أجاب كل الأيام متواصلة (صح أو خطأ)، ويدخل الفائزون السابقون — '+A(k)+' فائزين':
  (POOLS[kind]||'قرعة')+' — '+A(k)+(k>2&&k<11?' فائزين':' فائز')+' — يُستبعد من فاز سابقًا ('+A(excl)+')';
window.tdRuleTxt=ruleTxt;
window.tdSpecialDraw=function(o){o=o||{};if(window.DrawShow&&DrawShow.isBusy())return;const kind=POOLS[o.kind]?o.kind:'today',fin=kind==='final',cont=kind==='cont';
  const k=Math.max(1,Math.min(50,Math.round(+o.k||(fin?4:1))));const titles=(o.titles||[]).slice(0,k).map((s,i)=>String(s||'').trim().slice(0,60)||window.tdSlotTitle(i));
  const q=currentQ(),info=window.tdPoolInfo(kind,q&&q.id),list=info.list;
  if(!list.length){toast(cont?'قائمة «المشاركون بدون انقطاع» فارغة — حدّثها من صفحة الليالي':fin?'لا يوجد مؤهلون للقرعة الختامية بعد':'لا يوجد مؤهلون في هذه الفئة (بعد استبعاد الفائزين السابقين)');return}
  if(fin&&!window.tdIsLastDay()&&!o.force){toast('القرعة الختامية متاحة في آخر يوم من المسابقة');return}
  if(cont&&!window.tdContLast()&&!o.force){toast('هذا السحب متاح في آخر يوم من المسابقة');return}
  const head=cont?'السحب النهائي — المشاركون بدون انقطاع':fin?'القرعة الختامية الكبرى':'قرعة خاصة';
  return DrawShow.play({manual:true,proj:!!o.proj,heading:head,sub:titles.filter(Boolean).join(' • ').slice(0,90)||POOLS[kind],dayLine:cont?'السحب النهائي — المتواصلون بلا انقطاع — مسابقة تدبّر ١٤٤٨':fin?'القرعة الختامية — مسابقة تدبّر ١٤٤٨':'قرعة خاصة'+(tdDrawDay(q)?' — '+tdDrawDay(q).replace(/^قرعة\s*/,''):''),names:list.map(x=>pub(x)),n:list.length,lobby:typeof isAdm==='function'&&isAdm(),
    prepare(){const seed=randHex(32),hash=sha256(seed+'|'+list.join('|')),winners=pickWinners(list,seed,k);
      const d={id:(cont?'c':fin?'f':'s')+randHex(6),kind,special:1,date:dkey(now()),qid:fin?null:(q&&q.id)||null,title:head+(titles.filter(Boolean).length?' — '+titles.filter(Boolean)[0]:''),at:now(),n:list.length,seed,hash,list,winners,k,titles:titles.slice(0,winners.length),excl:info.excl.slice(),rule:ruleTxt(kind,k,info.excl.length),prize:{}};
      if(fin&&info.f)d.pool={days:info.f.days,correct:info.f.correct,streak:info.f.streak,both:info.f.both,streakOnly:info.f.streakOnly,prev:info.f.prev};
      if(cont){d.cont={nights:info.c.nights,missed:info.c.missed,mode:info.c.mode,env:info.c.env};if(info.c.env==='trial'){d.test=1;d.trial=1}}
      S.draws.push(d);try{logA(cont?'السحب النهائي (بدون انقطاع)':fin?'القرعة الختامية':'قرعة خاصة',POOLS[kind]+' — '+winners.length+' من '+list.length)}catch(e){}saveNow();try{localStorage.setItem('tadabbur.nq_seen_'+d.id,'1')}catch(e){}return DrawShow.view(d.id)}})};

/* ───── واجهة المشرف: التمديد ───── */
function extCardHTML(){const d=dkey(now()),q=dayQs(d)[0],m=extOf(d),base=baseClose(d),c=base+m*6e4,o=at(d,S.settings.open||OPEN),h=((S.settings.extLog||{})[d]||[]).length,st=q?qStatus(q):'none';
  return`<div class="card td-card td-adm td-ext-adm" id="td-ext-adm"><div class="td-hd"><span class="td-hd-ic">⏱️</span><div><h3>وقت سؤال اليوم والتمديد</h3><small>يفتح ${esc(fmtTime(o))} ويُغلق ${esc(fmtTime(base))} يوميًا (توقيت الرياض)</small></div></div>
  <div class="td-ext-now ${m?'on':''}"><span>${m?'الإغلاق بعد التمديد':'الإغلاق اليوم'}</span><b>${esc(fmtTime(c))}</b>${m?`<small>+${esc(mmTxt(m))} تمديد</small>`:'<small>بلا تمديد</small>'}<em class="td-ext-st ${st}">${st==='open'?'السؤال مفتوح الآن':st==='soon'?'لم يُفتح بعد':st==='closed'?'السؤال مغلق':'لا يوجد سؤال اليوم'}</em></div>
  <div class="td-ext-btns"><button type="button" class="btn sec" data-td-ext="15">+١٥ دقيقة</button><button type="button" class="btn sec" data-td-ext="30">+٣٠ دقيقة</button><button type="button" class="btn sec" data-td-ext="60">+ساعة</button></div>
  <div class="td-ext-custom"><label for="td-ext-min">مدة مخصّصة بالدقائق</label><div class="td-ext-row"><input id="td-ext-min" type="number" inputmode="numeric" min="1" max="179" placeholder="مثلًا ٢٠"><button type="button" class="btn gold" data-td-ext="custom">إضافة</button></div></div>
  <div class="td-ext-btns two"><button type="button" class="btn sm sec" data-td-ext="undo" ${h?'':'disabled'}>↩️ تراجع عن آخر تمديد</button><button type="button" class="btn sm sec" data-td-ext="reset" ${m?'':'disabled'}>إلغاء التمديد</button></div>
  ${c>at(d,WARN)?`<p class="td-ext-warn" role="alert">⚠️ الإغلاق بعد ${esc(fmtTime(at(d,WARN)))}: سيبقى السؤال مفتوحًا أثناء تنبيه «القرعة ستبدأ بعد ١٠ دقائق».</p>`:''}
  <p class="small muted">يظهر الإغلاق الجديد للمشاركين في صفحة السؤال وفي العدّاد. تشمل قرعة الساعة ١١ كل إجابة صحيحة حتى الإغلاق الفعلي. أقصى إغلاق ${esc(fmtTime(extCap(d)))} (قبل القرعة بدقيقة).</p></div>`}
function adminRules(){const host=$('admin');if(!host||!(typeof isAdm==='function'&&isAdm()))return;const old=$('td-ext-adm');if(old)old.remove();
  const tmp=document.createElement('div');tmp.innerHTML=extCardHTML();const first=host.querySelector('.td-adm');if(first)first.after(tmp.firstChild);else host.prepend(tmp.firstChild)}
window.tdExtCard=adminRules;

/* ───── واجهة المشارك: إظهار التمديد ───── */
function extPill(q){if(!q)return'';const d=qDate(q),m=extOf(d);if(!m)return'';const st=qStatus(q);if(st==='soon')return'';
  return`<div class="td-ext-pill ${st}" role="status"><span aria-hidden="true">⏱️</span><div><b>${st==='closed'?'انتهى الوقت الممدّد':'مُدّد وقت السؤال اليوم'}</b><small>${st==='closed'?'أُغلق السؤال الساعة '+esc(fmtTime(baseClose(d)+m*6e4)):'يُغلق الساعة '+esc(fmtTime(baseClose(d)+m*6e4))+' بدلًا من '+esc(fmtTime(baseClose(d)))}</small></div></div>`}
function questionRules(){const host=$('question'),q=currentQ();if(!host)return;host.querySelectorAll('.td-ext-pill').forEach(n=>n.remove());const h=extPill(q);if(!h)return;const card=host.querySelector('.card');if(card)card.insertAdjacentHTML('afterbegin',h)}
function homeRules(){const host=$('home'),q=currentQ();if(!host)return;host.querySelectorAll('.td-ext-pill').forEach(n=>n.remove());const h=extPill(q);if(!h)return;
  const cards=[...host.querySelectorAll('.card')],qc=cards.find(c=>/سؤال اليوم/.test((c.querySelector('h2,h3')||{}).textContent||''));if(qc)qc.insertAdjacentHTML('afterbegin',h)}

/* ───── التذكير والتشغيل التلقائي للقرعة ───── */
function autoKick(){if(window.DrawShow&&DrawShow.isBusy())return;const d=dkey(now()),q=dayQs(d)[0];if(!q)return;const t=now(),at_=drawAt(q);
  if(t>=at_&&t-at_<20*6e4&&!S.draws.some(r=>r.auto&&r.date===d)){try{runAutoDraws()}catch(e){}}}

/* ───── الربط ───── */
function wrapR(name,post,key){const o=window[name];if(typeof o!=='function'||o.__tdr)return;const w=function(){const r=o.apply(this,arguments);try{post()}catch(e){console.error('rules '+name,e)}return r};w.__tdr=1;Object.keys(o).forEach(k=>{try{w[k]=o[k]}catch(e){}});window[name]=w;if(key&&typeof R!=='undefined')R[key]=w}
function setup(){if(setup.done)return;setup.done=1;
  wrapR('rAdmin',adminRules,'admin');wrapR('rQuestion',questionRules,'question');wrapR('rHome',homeRules,'home');
  document.addEventListener('click',e=>{const b=e.target.closest&&e.target.closest('[data-td-ext]');if(!b)return;const k=b.dataset.tdExt;let r=null;
    if(k==='undo'){if(!window.tdExtUndo())return toast('لا يوجد تمديد للتراجع عنه');toast('تم التراجع عن آخر تمديد')}
    else if(k==='reset'){if(!window.tdExtReset())return;toast('أُلغي التمديد — يُغلق السؤال الساعة '+fmtTime(baseClose(dkey(now()))))}
    else{const v=k==='custom'?+(($('td-ext-min')||{}).value||0):+k;r=window.tdExtend(v);toast(r.msg)}
    adminRules();try{tickHeader()}catch(er){}});
  setInterval(()=>{try{autoKick()}catch(e){}try{if(!document.hidden)tickHeader()}catch(e){}},1000);
  try{tickHeader()}catch(e){}try{if(typeof cur!=='undefined'&&R[cur])R[cur]()}catch(e){}}

/* ───── t203u: عرض سؤالَي الليلة معًا في «السؤال اليومي» ───── */
const SLOT_ORD=['','الأول','الثاني','الثالث','الرابع'];
window.tdSlotLabel=q=>'السؤال '+(SLOT_ORD[slotOf(q)]||AR(slotOf(q)));
const TDQS={};const tdSt=id=>TDQS[id]||(TDQS[id]={sel:null,order:null,t0:0,started:false,iv:null});
const tdIsQ3=q=>/^tdq3-/.test(String(q&&q.id||''));
function tdLegacyIds(qs){const L=new Set();let f=false,c=false,t=false;
  qs.forEach(q=>{if(tdIsQ3(q))return;
    if(q.type==='fill'&&!f){f=true;L.add('fill:'+q.id)}
    if(!c){c=true;L.add('confirm:'+q.id)}
    if(q.timer&&!t){t=true;L.add('timer:'+q.id)}});
  return L}
function tdChoices(q,live){const st=tdSt(q.id);
  const u=q.type==='tf'?['صح','خطأ'].map(o=>({v:o,t:o,lab:o==='صح'?'✓':'✗'})):optsFor(q).map((o,d)=>({v:LET[o],t:q.opts[o],lab:LET[d]}));
  return `<div class="choices" role="radiogroup" aria-label="الخيارات">${u.map(o=>`<button type="button" class="choice" role="radio" aria-checked="${live&&st.sel===o.v}" ${live?`data-ch="${esc(o.v)}"`:'disabled'}><span class="cc" aria-hidden="true">${esc(o.lab)}</span><span>${esc(o.t)}</span></button>`).join('')}</div>`}
function tdOrder(q,live){const st=tdSt(q.id);const e=me();
  const u=live?(st.order||(st.order=seededShuffle(q.opts.map((o,d)=>d),((e&&e.ticket)||'x')+q.id))):q.opts.map((o,d)=>d);
  return `<p class="muted">رتّبي العناصر بالترتيب الصحيح باستخدام الأسهم:</p><ol class="order">${u.map((o,d)=>`<li><b>${AR(d+1)}</b><span>${esc(q.opts[o])}</span>${live?`<button type="button" data-up="${d}" aria-label="تحريك للأعلى" ${d?'':'disabled'}>▲</button><button type="button" data-dn="${d}" aria-label="تحريك للأسفل" ${d<u.length-1?'':'disabled'}>▼</button>`:''}</li>`).join('')}</ol>`}
function tdQBox(q,timed){return timed?`<div class="qbox"><span class="qref">${esc(q.ref||'')}</span>سؤال اليوم مؤقّت: لديك <b>${AR(q.timer)}</b> ثانية للإجابة بعد الضغط على «ابدأ».<br><small class="muted">${TYPES[q.type]} • ${DIFF[q.diff]||''}</small></div>`
  :`<div class="qbox"><span class="qref">${esc(q.ref||'')}</span><div class="qtext">${esc(q.text)}</div>${tdIsQ3(q)?'':`<small class="muted">${TYPES[q.type]} • ${DIFF[q.diff]||''}${q.timer?' • ⏱️ '+AR(q.timer)+' ث':''}</small>`}</div>`}
function tdQBlock(q,o){o=o||{};const L=o.legacy||new Set();const a=o.preview?null:tdMyAns(q),st=o.preview?'open':qStatus(q),S_=tdSt(q.id);
  let body='';
  if(o.preview)body=`<div class="qbox"><span class="qref">${esc(q.ref||'')}</span><div class="qtext">${esc(q.text)}</div></div>`;
  else if(a)body=qView(q,{done:a});
  else if(st==='soon')body=`<p class="center">⏳ يفتح السؤال بعد <b>${left(qWin(q).o)}</b></p>`;
  else if(st==='closed')body=`<p class="center">انتهى وقت الإجابة على هذا السؤال.</p>${qView(q,{done:{},review:1})}`;
  else if(q.timer&&!S_.started)body=tdQBox(q,true)+`<button type="button" class="btn block" data-act="start" data-tdq-start="${esc(q.id)}">ابدأ</button>`;
  else{const cf=L.has('confirm:'+q.id)?' id="confirm-btn"':'';
    body=tdQBox(q,false);
    if(q.timer)body+=`<div class="timer"${L.has('timer:'+q.id)?' id="qtimer"':''} data-tdq-timer="${esc(q.id)}" role="timer" aria-live="off">${AR(q.timer)}</div>`;
    if(q.type==='mcq'||q.type==='tf')body+=tdChoices(q,true);
    else if(q.type==='order')body+=tdOrder(q,true);
    else if(tdIsQ3(q))body+=`<label for="tdq-in-${esc(q.id)}">إجابتك</label><textarea id="tdq-in-${esc(q.id)}" class="tdq-in" rows="2" maxlength="400" autocomplete="off" placeholder="اكتب إجابتك هنا"></textarea>`;
    else{const fid=L.has('fill:'+q.id)?'fillin':'tdq-in-'+q.id;body+=`<label for="${esc(fid)}">إجابتك</label><input id="${esc(fid)}" class="tdq-in" maxlength="120" autocomplete="off" placeholder="اكتبي الكلمة أو التكملة">`}
    body+=`<button type="button" class="btn block"${cf} data-tdq-send="${esc(q.id)}">تأكيد الإجابة</button>`}
  return `<section class="tdq-slot" data-slot="${slotOf(q)}" data-tdq-qid="${esc(q.id)}"><h3 class="tdq-slot-h"><span>${esc(o.label||tdSlotLabel(q))}</span></h3>${body}</section>`}
function tdLabels(qs){const used=new Set(),out=[];
  qs.forEach(q=>{let n=q.slot?+q.slot:0;if(!n||used.has(n)){n=1;while(used.has(n))n++}used.add(n);out.push('السؤال '+(SLOT_ORD[n]||AR(n)))});return out}
function tdRenderDayQs(host,qs,o){o=o||{};const e=me();
  let ext='';if(!o.preview){try{const h=extPill(qs[0]);if(h)ext=h}catch(x){}}
  const head=`<div class="row" style="justify-content:space-between"><h2 style="margin:0">السؤال اليومي</h2>${typeof ttsBtn==='function'&&!o.preview?ttsBtn(qs[0],e):''}${e&&!o.preview?`<small class="muted" style="flex:0 0 auto">المشاركة: ${esc(S.currentUser)}</small>`:''}</div>`;
  const L=tdLegacyIds(qs),labels=tdLabels(qs);
  host.innerHTML=`<div class="card tdq-day">${o.banner||''}${ext}${head}${qs.map((q,i)=>tdQBlock(q,{...o,legacy:L,label:labels[i]})).join('')}${o.preview?'':`<div id="answer-result" class="result" aria-live="polite"></div>`}</div>${!o.preview&&typeof reviewList==='function'?reviewList():''}`;
  if(!o.preview)qs.forEach(q=>{const S_=tdSt(q.id);if(q.timer&&S_.started&&!tdMyAns(q)&&qStatus(q)==='open')tdRunTimer(q)})}
async function tdSendSlot(qid,btn){const q=qById(qid),s=me();if(!q||!s||myAns(q))return;
  if(qStatus(q)!=='open')return toast('السؤال غير متاح الآن');
  const inp=document.getElementById('tdq-in-'+qid),n=inp?inp.value.trim():'';if(!n)return toast('اكتب إجابتك أولاً');
  btn.disabled=true;btn.textContent='جارٍ الإرسال…';
  try{await saveEntry(S.currentUser,s,qRaw(q),n)}catch(c){btn.disabled=false;btn.textContent='تأكيد الإجابة';return toast('تعذّر تأكيد الإجابة. تحقق من الاتصال وأعد المحاولة.')}
  const ok=gradeSafe(q,n);s.answers=(s.answers||[]).concat({qid:q.id,a:n,correct:ok,ts:now(),ms:0});s.lastAnswerDay=dkey(now());saveNow();
  rQuestion();toast('تم استلام إجابتك ✓')
  try{window.tdFbAnswer&&tdFbAnswer(q,n,0)}catch(e){}}
/* إرسال إجابة خانة بحسب نوعها */
async function tdSaveSlot(q,n,btn,timedOut){if(trialDayOfQ(q))return tdSaveSlotTrial(q,n,btn);const s=me();if(!q||!s||tdMyAns(q))return;
  if(!timedOut&&qStatus(q)!=='open')return toast('السؤال غير متاح الآن');
  const S_=tdSt(q.id);if(q.timer&&S_.t0&&now()>S_.t0+q.timer*1e3+1500&&!timedOut)return toast('انتهى الوقت');
  if(btn){if(btn.disabled)return;btn.disabled=true;btn.textContent='جارٍ الإرسال…'}
  try{await saveEntry(S.currentUser,s,qRaw(q),n)}catch(c){
    if(c&&c.dup){s.answers=(s.answers||[]).concat({qid:q.id,a:'',correct:false,ts:now(),dup:1});saveNow();clearInterval(S_.iv);rQuestion();return toast('سبق تسجيل إجابة من رقم جوالك على هذا السؤال (محاولة واحدة لكل رقم).')}
    if(btn){btn.disabled=false;btn.textContent='تأكيد الإجابة'}return toast('تعذّر تأكيد الإجابة. تحقق من الاتصال وأعد المحاولة.')}
  const ok=gradeSafe(q,n);s.answers=(s.answers||[]).concat({qid:q.id,a:n,correct:ok,ts:now(),ms:S_.t0?now()-S_.t0:0});s.lastAnswerDay=dkey(now());
  clearInterval(S_.iv);S_.started=false;saveNow();rQuestion();toast('تم استلام إجابتك ✓')
  try{window.tdFbAnswer&&tdFbAnswer(q,n,0)}catch(e){}}
function tdSlotAnswer(q){const S_=tdSt(q.id);
  if(q.type==='mcq'||q.type==='tf')return S_.sel;
  if(q.type==='order')return (S_.order||q.opts.map((o,d)=>d)).map(c=>LET[c]).join('-');
  const inp=document.getElementById('tdq-in-'+q.id)||(document.querySelector(`.tdq-slot[data-tdq-qid="${CSS.escape(q.id)}"] #fillin`));return inp?inp.value.trim():''}
function tdRunTimer(q){const S_=tdSt(q.id);clearInterval(S_.iv);
  const tick=()=>{const n=Math.max(0,Math.ceil((S_.t0+q.timer*1e3-now())/1e3));const el=document.querySelector(`[data-tdq-timer="${CSS.escape(q.id)}"]`);
    if(el){el.textContent=AR(n);el.classList.toggle('low',n<=10)}
    if(n<=0){clearInterval(S_.iv);const sec=document.querySelector(`.tdq-slot[data-tdq-qid="${CSS.escape(q.id)}"]`);sec&&sec.querySelectorAll('[data-ch],[data-up],[data-dn],input,textarea').forEach(i=>i.disabled=true);
      const v=tdSlotAnswer(q);if(v)tdSaveSlot(q,v,null,true);else{const c=sec&&sec.querySelector('[data-tdq-send]');if(c)c.disabled=true;const r=$('answer-result');if(r)r.textContent='انتهى الوقت ولم تُسجَّل إجابة.'}}};
  S_.iv=setInterval(tick,250);tick()}
document.addEventListener('click',ev=>{
  const host=ev.target.closest&&ev.target.closest('#question .tdq-slot');if(!host)return;
  const q=qById(host.dataset.tdqQid);if(!q)return;const S_=tdSt(q.id);
  const st=ev.target.closest('[data-tdq-start]');
  if(st){ev.preventDefault();ev.stopImmediatePropagation();if(qStatus(q)!=='open'||tdMyAns(q))return;S_.started=true;S_.t0=now();rQuestion();return}
  const ch=ev.target.closest('[data-ch]');
  if(ch&&!ch.disabled){ev.preventDefault();ev.stopImmediatePropagation();S_.sel=ch.dataset.ch;host.querySelectorAll('[data-ch]').forEach(o=>o.setAttribute('aria-checked',o===ch));return}
  const mv=ev.target.closest('[data-up],[data-dn]');
  if(mv&&!mv.disabled){ev.preventDefault();ev.stopImmediatePropagation();const o=+(mv.dataset.up??mv.dataset.dn),p=mv.dataset.up!=null?o-1:o+1;
    const ord=S_.order||(S_.order=q.opts.map((x,d)=>d));[ord[o],ord[p]]=[ord[p],ord[o]];
    const ol=host.querySelector('ol.order');if(ol){const b=document.createElement('div');b.innerHTML=tdOrder(q,true);ol.replaceWith(b.querySelector('ol.order'))}return}
  const b=ev.target.closest('[data-tdq-send]');
  if(b){ev.preventDefault();ev.stopImmediatePropagation();const n=tdSlotAnswer(q);if(!n)return toast(q.type==='mcq'||q.type==='tf'?'اختاري إجابة أولاً':'اكتب إجابتك أولاً');tdSaveSlot(q,n,b)}
},true);
function tdQuestionDay(){const tn=trialDayToday();if(tn&&me()&&$('question')){const tq=trialQs(tn);if(tq.length){try{clearInterval(QS.iv)}catch(e){}
    tdRenderDayQs($('question'),tq,{banner:`<div class="tdq-trial-badge" role="note"><b>تجربة</b><span>يوم التجربة ${AR(tn)} — لا تُحتسب ضمن رمضان</span></div>`});return true}}
  const d=dkey(now()),qs=tdDayQsOrdered(d).filter(q=>!q.fromSeed);
  if(qs.length>1&&me()&&$('question')){try{clearInterval(QS.iv)}catch(e){}tdRenderDayQs($('question'),qs);return true}return false}
function tdWrapDayQs(){const o=R.question;if(typeof o!=='function'||o.__tdq)return;const w=function(){let done=false;try{done=tdQuestionDay()}catch(e){console.error('tdq',e)}if(!done)return o.apply(this,arguments)};w.__tdq=1;R.question=w;window.rQuestion=w}

/* ───── t203u: معاينة أسئلة الأيام (للمشرف فقط، على جهازه فقط، دون تسجيل إجابات) ───── */
const TDQ_DAYS=['','اليوم الأول','اليوم الثاني','اليوم الثالث'];
function tdqDayNo(q){return +q.day||0}
function tdqPreviewDays(){const set=new Set();S.questions.forEach(q=>{if(!q.fromSeed&&tdqDayNo(q)>=1)set.add(tdqDayNo(q))});return [...set].sort((a,b)=>a-b)}
window.tdqPreviewDay=function(n){if(!isAdm())return;n=+n||1;const host=$('tdsched');if(!host)return;
  const qs=tdDayQsOrdered(dayDate(n)).filter(q=>!q.fromSeed);show('tdsched');
  const days=tdqPreviewDays();
  const banner=`<div class="tdq-prev-banner">👁️ <b>معاينة ${esc(TDQ_DAYS[n]||('اليوم '+AR(n)))}</b> — ${esc(dayGregQ(n))}<br>هذه معاينة للمشرف فقط، ولا تُسجَّل فيها أي إجابة ولا يراها المشاركون.</div>
   <div class="tdq-prev-days noprint">${days.map(d=>`<button type="button" class="btn sm ${d===n?'gold':'sec'}" data-tdq-prev="${d}">${esc(TDQ_DAYS[d]||('اليوم '+AR(d)))}</button>`).join('')}<button type="button" class="btn sm sec" data-tdq-prev="back">↩️ رجوع للجدولة</button></div>`;
  if(!qs.length){host.innerHTML=`<div class="card tdq-day">${banner}<p class="center muted">لا توجد أسئلة مجدولة لهذا اليوم.</p></div>`;return}
  tdRenderDayQs(host,qs,{preview:1,banner});
  host.querySelectorAll('.tdq-slot').forEach((sec,i)=>{const q=qs[i];if(!q)return;
    sec.insertAdjacentHTML('beforeend',`<p class="tdq-key"><b>الإجابة الصحيحة:</b> ${esc(correctLabel(q))}</p>`)});
  host.classList.add('tdq-prev-ov');window.scrollTo({top:0,behavior:'instant'})};
const TDQ_GREG=new Intl.DateTimeFormat('ar-SA',{weekday:'long',day:'numeric',month:'long',year:'numeric',timeZone:'Asia/Riyadh',calendar:'gregory'});
function dayGregQ(n){try{return TDQ_GREG.format(new Date(at(dayDate(n),'12:00')))}catch(e){return dayDate(n)}}
function tdqSchedSlots(){const host=$('tdsched');if(!host||!isAdm())return;
  host.querySelectorAll('.td-sd[data-n]').forEach(det=>{const n=+det.dataset.n;const qs=tdDayQsOrdered(dayDate(n)).filter(q=>!q.fromSeed);
    det.querySelectorAll('.tdq-sch-extra').forEach(x=>x.remove());if(qs.length<2)return;
    const first=qs.find(q=>slotOf(q)===1)||qs[0];const form=det.querySelector('.td-sf');
    const lab=document.createElement('p');lab.className='tdq-sch-extra tdq-sch-lab';lab.innerHTML=`<b>${esc(tdSlotLabel(first))}</b>`;
    if(form)form.insertAdjacentElement('beforebegin',lab);
    const extra=qs.filter(q=>q!==first).map(q=>`<div class="tdq-sch-extra tdq-sch-ro"><p class="tdq-sch-lab"><b>${esc(tdSlotLabel(q))}</b></p>
      <div class="qbox"><span class="qref">${esc(q.ref||'')}</span><div class="qtext">${esc(q.text)}</div></div>
      <p class="tdq-key"><b>الإجابة الصحيحة:</b> ${esc(correctLabel(q))}</p>
      <p class="small muted">لتعديله استخدم «تعديل» في قائمة الأسئلة بلوحة الإدارة، أو زر «معاينة» أعلاه لعرض سؤالَي اليوم معًا.</p></div>`).join('');
    (form||lab).insertAdjacentHTML('afterend',extra)})}
function tdqSchedCard(){const host=$('tdsched');if(!host||!isAdm()||host.querySelector('.tdq-sched-card')||host.classList.contains('tdq-prev-ov'))return;
  const days=tdqPreviewDays();if(!days.length)return;
  const rows=days.map(n=>{const qs=tdDayQsOrdered(dayDate(n)).filter(q=>!q.fromSeed);
    return `<div class="tdq-sch-row"><b>${esc(TDQ_DAYS[n]||('اليوم '+AR(n)))}</b><small class="muted">${esc(dayGregQ(n))} · ${qs.length===1?'سؤال واحد':qs.length===2?'سؤالان':AR(qs.length)+' أسئلة'}</small><button type="button" class="btn sm gold" data-tdq-prev="${n}">👁️ معاينة</button></div>`}).join('');
  const card=`<div class="card td-card tdq-sched-card"><div class="td-hd"><span class="td-hd-ic">🌙</span><div><h3 style="margin:0">أسئلة الليالي — سؤالان كل ليلة</h3><small>معاينة كما يراها المشارك، مع الإجابة الصحيحة. المعاينة على جهازك فقط.</small></div></div>${rows}</div>`;
  const list=host.querySelector('.td-sch-list');if(list)list.insertAdjacentHTML('beforebegin',card);else host.insertAdjacentHTML('afterbegin',card)}
{const o=R.tdsched;if(typeof o==='function'&&!o.__tdq){const w=function(){const h=$('tdsched');h&&h.classList.remove('tdq-prev-ov');const r=o.apply(this,arguments);try{tdqSchedCard();tdqSchedSlots()}catch(e){console.error('tdq sched',e)}return r};w.__tdq=1;R.tdsched=w}}
document.addEventListener('click',ev=>{const b=ev.target.closest&&ev.target.closest('[data-tdq-prev]');if(!b)return;ev.preventDefault();const k=b.dataset.tdqPrev;
  if(k==='back'){const h=$('tdsched');h&&h.classList.remove('tdq-prev-ov');R.tdsched();window.scrollTo({top:0,behavior:'instant'})}else tdqPreviewDay(k)});

/* ───── t208u: تجربة ٣ أيام (٩–١١ ديسمبر ٢٠٢٦) منفصلة تمامًا عن رمضان + t206u/t207u: لا حكم ولا إجابة صحيحة للمشاركين ───── */
const TRIAL_MAP={'2026-12-09':1,'2026-12-10':2,'2026-12-11':3};
const TRIAL_END_DATE='2026-12-12';
const trialEndAt=()=>at(TRIAL_END_DATE,'00:00');
function trialState(){if(!S.trial||typeof S.trial!=='object')S.trial={answers:{},draws:[],log:[],stopped:0,wipedAt:0};const t=S.trial;t.answers=t.answers||{};t.draws=t.draws||[];t.log=t.log||[];return t}
function trialEnded(){const t=trialState();return !!t.stopped||now()>=trialEndAt()}
function trialDayToday(){if(trialEnded())return 0;return TRIAL_MAP[dkey(now())]||0}
window.tdTrialDayToday=trialDayToday;
function trialQs(n){return S.questions.filter(q=>/^tdq3-/.test(q.id)&&+q.day===n).sort((a,b)=>slotOf(a)-slotOf(b))}
function trialWipe(why){const t=trialState();const nA=Object.values(t.answers).reduce((s,a)=>s+(a||[]).length,0),nD=t.draws.length;
  S.draws=(S.draws||[]).filter(d=>!d.trial);
  const ended=now()>=trialEndAt();
  S.trial={answers:{},draws:[],log:[],stopped:ended?1:0,wipedAt:ended?now():0,manualWipes:(t.manualWipes||0)+(why==='manual'?1:0),lastWipeAt:now(),why:why||''};
  try{saveNow()}catch(e){}return{answers:nA,draws:nD}}
window.tdTrialWipe=trialWipe;
function trialAutoWipe(){const t=trialState();if(now()>=trialEndAt()&&!t.wipedAt){trialWipe('auto');return true}return false}
try{trialAutoWipe()}catch(e){console.error('trial wipe',e)}
setInterval(()=>{try{if(trialAutoWipe()){try{R[cur]&&R[cur]()}catch(e){}}}catch(e){}},30000);

/* نافذة السؤال في أيام التجربة = يوم التجربة نفسه */
function trialDayOfQ(q){if(!q||!/^tdq3-/.test(q.id))return 0;const n=trialDayToday();return n&&+q.day===n?n:0}
{const w0=window.qWin;window.qWin=function(t){const n=trialDayOfQ(t);if(n){const d=dkey(now());return{o:at(d,S.settings.open||OPEN),c:baseClose(d)+extOf(d)*6e4}}return w0.apply(this,arguments)}}
/* إجابات التجربة في مخزن منفصل */
{const m0=myAns;window.myAns=function(q){const n=trialDayOfQ(q),u=me();if(n&&u){const arr=trialState().answers[S.currentUser]||[];return arr.find(a=>a.qid===q.id)||null}return m0.apply(this,arguments)}}
function trialRecord(user,q,n){const t=trialState();const arr=t.answers[user]||(t.answers[user]=[]);if(arr.some(a=>a.qid===q.id))return false;
  const S_=tdSt(q.id);arr.push({qid:q.id,a:n,correct:gradeSafe(q,n),ts:now(),ms:S_.t0?now()-S_.t0:0,trial:1});try{saveNow()}catch(e){}return true}
/* استبدال الإرسال في أيام التجربة: محلي فقط، في مخزن التجربة */
async function tdSaveSlotTrial(q,n,btn){const s=me();if(!s||tdMyAns(q))return;
  if(qStatus(q)!=='open')return toast('السؤال غير متاح الآن');
  if(btn){if(btn.disabled)return;btn.disabled=true;btn.textContent='جارٍ الإرسال…'}
  trialRecord(S.currentUser,q,n);const S_=tdSt(q.id);clearInterval(S_.iv);S_.started=false;
  rQuestion();toast('تم استلام إجابتك ✓')
  try{window.tdFbAnswer&&tdFbAnswer(q,n,1)}catch(e){}}

/* دمج إجابات السيرفر في جهاز المشرف (env: trial | season1448). rows: [{uid,name,day,slot,a,ts}] parts: {uid:{name,mobile,city,gender}} */
window.tdFbQ=function(env,date,slot){if(env==='trial'){const n=TRIAL_MAP[date];return n?(trialQs(n).find(x=>slotOf(x)===slot)||trialQs(n)[slot-1]||null):null}
  const qs=tdDayQsOrdered(date).filter(x=>!x.fromSeed);return qs.find(x=>+x.slot===slot)||qs[slot-1]||null};
window.tdFbHasKey=q=>!!(q&&(q.kw||q.type==='order'||(q.correct!=null&&q.correct!=='')));
/* تخزين القوائم المحفوظة محليًا لتعمل القرعة دون اتصال. لا تمس S.users[*].answers ولا S.trial.answers */
window.tdFbApplyLists=function(env,map){if(!map||typeof map!=='object')return 0;S.fbLists=S.fbLists||{};const keep={};let n=0;
  Object.keys(map).forEach(id=>{const l=map[id]||{};const g=l.genAt;const ms=g&&g.toMillis?g.toMillis():(+g||0);
    keep[id]={kind:l.kind,day:l.day,slot:l.slot,n:l.n,entries:(l.entries||[]).map(e=>({u:e.u,n:e.n,c:e.c})),missed:(l.missed||[]).map(e=>({u:e.u,n:e.n,c:e.c})),mode:l.mode,nights:l.nights,throughDay:l.throughDay,genAtMs:ms};n++;
    [...(l.entries||[]),...(l.missed||[])].forEach(e=>{const k='fb:'+e.u;if(!S.users[k])S.users[k]={rname:String(e.n||'مشارك').slice(0,60),mobile:'',city:'',gender:'',ticket:'fb-'+String(e.u).slice(0,10),reg:Date.now(),answers:[],fb:1}})});
  S.fbLists[env]=keep;try{saveNow()}catch(e){}return n};
/* تصحيح اسم: العرض المحلي فقط؛ الأصل يبقى في rname0، وعلى السيرفر في displayNames + سجل التدقيق */
window.tdFbSetName=function(uid,name){const u=S.users['fb:'+uid];if(!u)return;if(u.rname0==null)u.rname0=u.rname;u.rname=name;try{saveNow()}catch(e){}};
window.tdFbMerge=function(env,rows,parts){parts=parts||{};let added=0,skipped=0;const iso=d=>new Date(d*864e5).toISOString().slice(0,10);
  (rows||[]).forEach(r=>{const date=iso(r.day),key='fb:'+r.uid,p=parts[r.uid]||{};let q=null;
    if(env==='trial'){const n=TRIAL_MAP[date];if(n)q=trialQs(n).find(x=>slotOf(x)===r.slot)||trialQs(n)[r.slot-1]}
    else{const qs=(typeof tdDayQsOrdered==='function'?tdDayQsOrdered(date):S.questions.filter(x=>qDate(x)===date)).filter(x=>!x.fromSeed);q=qs.find(x=>+x.slot===r.slot)||qs[r.slot-1]}
    if(!q){skipped++;return}
    const u=S.users[key]||(S.users[key]={rname:String(p.name||r.name||'مشارك').slice(0,60),mobile:p.mobile||'',city:p.city||'',gender:p.gender||'',ticket:'fb-'+r.uid.slice(0,10),reg:r.ts||Date.now(),answers:[],fb:1});
    if(p.mobile&&!u.mobile)u.mobile=p.mobile;if(p.city&&!u.city)u.city=p.city;if(p.gender&&!u.gender)u.gender=p.gender;
    const rec={qid:q.id,a:r.a,correct:gradeSafe(q,r.a),ts:r.ts||Date.now(),ms:0,fb:r.id||1};
    if(env==='trial'){const t=trialState(),arr=t.answers[key]||(t.answers[key]=[]);if(arr.some(x=>x.qid===q.id)){skipped++;return}arr.push({...rec,trial:1});added++}
    else{if((u.answers||[]).some(x=>x.qid===q.id)){skipped++;return}u.answers=(u.answers||[]).concat(rec);added++}});
  try{saveNow()}catch(e){}return{added,skipped}};
window.tdFbSlot=function(q){if(!q)return 0;if(trialDayOfQ(q))return slotOf(q)||1;const d=qDate(q);const qs=(typeof tdDayQsOrdered==='function'?tdDayQsOrdered(d):[q]).filter(x=>!x.fromSeed);const i=qs.findIndex(x=>x.id===q.id);return +q.slot||(i>=0?i+1:1)};
window.tdFbTrialDay=q=>trialDayOfQ(q);
function tdMyAns(q){const n=trialDayOfQ(q);if(n&&me()){const arr=trialState().answers[S.currentUser]||[];return arr.find(a=>a.qid===q.id)||null}return myAns(q)}
/* إخفاء الحكم والإجابة الصحيحة عن المشاركين */
const NEUTRAL='<p class="result tdq-neutral">تم استلام إجابتك ✓</p>';
function hideVerdictHTML(html,answered){const d=document.createElement('div');d.innerHTML=html;
  d.querySelectorAll('.choice.right,.choice.wrong').forEach(c=>c.classList.remove('right','wrong'));
  d.querySelectorAll('.dist').forEach(x=>x.remove());
  d.querySelectorAll('p,div').forEach(x=>{if(x.querySelector('p,div'))return;const t=(x.textContent||'').trim();
    if(/^الإجابة الصحيحة\s*:/.test(t)||/^الإجابة\s*:/.test(t))x.remove()});
  d.querySelectorAll('.expl').forEach(x=>x.remove());
  d.querySelectorAll('p.result').forEach(x=>{if(x.classList.contains('tdq-neutral'))return;x.outerHTML=answered?NEUTRAL:''});
  return d.innerHTML}
{const q0=qView;window.qView=qView=function(t,opt){const h=q0.apply(this,arguments);opt=opt||{};
  if(isAdm()||opt.preview==='key'||opt.live)return h;
  const answered=!!(opt.done&&opt.done.a);
  if(!opt.done&&!opt.review)return h;
  return hideVerdictHTML(h,answered)}}
{const r0=reviewList;window.reviewList=reviewList=function(){let h=r0.apply(this,arguments);if(isAdm())return h;
  const d=document.createElement('div');d.innerHTML=h;
  d.querySelectorAll('summary .badge').forEach(b=>{if(/صحيحة/.test(b.textContent))b.remove()});
  return d.innerHTML}}


/* بطاقتي والتقويم والأوسمة والمشاركة والفوائد: إخفاء ما يكشف الصحة عن المشاركين */
function tdHideHome(host){if(!host||isAdm())return;
  host.querySelectorAll('.stat').forEach(st=>{const l=(st.querySelector('span')||{}).textContent||'';if(/إجابات صحيحة|ترتيبي/.test(l))st.remove()});
  host.querySelectorAll('.bdg').forEach(b=>{if(/إجابات صحيحة|إجابة صحيحة|العلامة الكاملة/.test(b.textContent))b.remove()});
  host.querySelectorAll('.cal span').forEach(c=>{if(c.classList.contains('ok')||c.classList.contains('bad')){c.classList.remove('ok','bad');c.classList.add('done');
      const sm=c.querySelector('small');[...c.childNodes].forEach(n=>{if(n!==sm)n.remove()});c.appendChild(document.createTextNode('•'))}});
  host.querySelectorAll('.cal + p, p.small.muted').forEach(p=>{if(/✓ صحيحة • ✗ غير صحيحة/.test(p.textContent))p.textContent='• أجبتُ • – فاتني'})}
/* شروط المسابقة: صياغة لا تعد المشاركين بكشف الإجابة الصحيحة ولا تربط الترتيب بها */
const RULES_FIX=[[/^تظهر الإجابة الصحيحة والفائدة بعد إغلاق السؤال\.?$/,'تظهر فوائد الأسئلة السابقة في صفحة «فوائد» بعد إغلاقها.'],
  [/^الترتيب حسب عدد الإجابات الصحيحة،/,'الترتيب حسب عدد أيام المشاركة،']];
function tdFixRulesText(root){if(!root||isAdm())return;
  root.querySelectorAll('ol.rules li').forEach(li=>{const t=(li.textContent||'').trim();for(const [re,rep] of RULES_FIX){if(re.test(t)){li.textContent=rep;break}}})}
{const o=R.about;if(typeof o==='function'&&!o.__tdrules){const w=function(){const r=o.apply(this,arguments);try{tdFixRulesText($('about'))}catch(e){}return r};w.__tdrules=1;R.about=w}}
function tdHideFawaed(host){if(!host||isAdm())return;
  host.querySelectorAll('#fawaed .qbox:not(.pq)').forEach(b=>{b.querySelectorAll('p').forEach(p=>{if(/^الإجابة\s*:/.test((p.textContent||'').trim()))p.remove()});b.querySelectorAll('.expl,.dist').forEach(x=>x.remove())});
  host.querySelectorAll('#fawaed p.muted.center').forEach(p=>{if(/إجابة كل سؤال وفائدته/.test(p.textContent))p.textContent='أسئلة الأيام السابقة تظهر هنا بعد إغلاقها.'});
  const pr=host.querySelector('#practice');if(pr){const card=pr.closest('.card');card&&card.remove()}}
{const o=R.home;if(typeof o==='function'&&!o.__tdhide){const w=function(){const r=o.apply(this,arguments);try{tdHideHome($('home'))}catch(e){console.error('hide home',e)}try{trialHomeCard($('home'))}catch(e){console.error('trial home',e)}try{tdFixRulesText($('home'))}catch(e){}return r};w.__tdhide=1;R.home=w;window.rHome=w}}
{const o=R.fawaed;if(typeof o==='function'&&!o.__tdhide){const w=function(){const r=o.apply(this,arguments);try{tdHideFawaed($('fawaed'))}catch(e){console.error('hide fawaed',e)}return r};w.__tdhide=1;R.fawaed=w;window.rFawaed=w}}
/* بطاقة المشاركة (صورة): بدون الترتيب وعدد الإجابات الصحيحة للمشاركين */
try{if(typeof shareCard==='function'&&!shareCard.__tdhide){const s0=shareCard;const w=async function(){if(isAdm())return s0.apply(this,arguments);
  const proto=CanvasRenderingContext2D.prototype,f0=proto.fillText;proto.fillText=function(t){if(typeof t==='string'&&(/^الترتيب\s/.test(t)||/إجابة صحيحة|إجابات صحيحة/.test(t)))return;return f0.apply(this,arguments)};
  try{return await s0.apply(this,arguments)}finally{proto.fillText=f0}};w.__tdhide=1;window.shareCard=shareCard=w}}catch(e){console.error('share wrap',e)}

/* الرئيسية في أيام التجربة: بطاقة «سؤال اليوم» تعرض سؤالَي التجربة */
function trialHomeCard(host){const n=trialDayToday();if(!host||!n)return;
  const card=[...host.querySelectorAll('.card')].find(c=>/سؤال اليوم/.test((c.querySelector('h3')||{}).textContent||''));if(!card)return;
  const qs=trialQs(n);if(!qs.length)return;const stt=qStatus(qs[0]),u=me();
  const answered=u&&qs.every(q=>tdMyAns(q));
  const stTxt=stt==='open'?`<span class="badge ok">متاح الآن</span> ${S.settings.enforce?'يُغلق بعد '+left(qWin(qs[0]).c):''}`:stt==='soon'?`<span class="badge blue">قريباً</span> يفتح بعد ${left(qWin(qs[0]).o)}`:'<span class="badge">مغلق</span>';
  card.innerHTML=`<div class="tdq-trial-badge" role="note"><b>تجربة</b><span>يوم التجربة ${AR(n)} — لا تُحتسب ضمن رمضان</span></div><h3 style="margin-top:0">📖 سؤال اليوم</h3>
    ${qs.map(q=>`<p style="margin:6px 0"><b>${esc(tdSlotLabel(q))}</b> — <span class="muted">${esc(q.ref||'')}</span><br>${esc(q.text)}</p>`).join('')}
    <p>${stTxt}</p>${answered?'<p class="result tdq-neutral">تم استلام إجابتك ✓</p>':''}
    <a class="btn block" href="#question">${answered?'عرض إجابتي':'الإجابة على السؤال'}</a>`}
/* قرعة التجربة: مخزن منفصل S.trial.draws */
function trialCorrect(date){const n=TRIAL_MAP[date];if(!n)return[];const ids=new Set(trialQs(n).map(q=>q.id)),out=new Set();
  const A=trialState().answers;Object.keys(A).forEach(k=>{(A[k]||[]).forEach(a=>{if(ids.has(a.qid)&&a.correct&&!a.dup)out.add(cid(k))})});
  try{fbCorrectKeys(date,'trial').forEach(k=>out.add(cid(k)))}catch(e){}return [...out].sort()}
function trialPastWinners(beforeDate){const s=new Set();trialState().draws.forEach(d=>{if(d.date<beforeDate)(d.winners||[]).forEach(w=>s.add(cid(w)))});return s}
function trialRunDraws(force){return[];/* t263u: لا يسحب أي جهاز قرعة التجربة محليًا — النتيجة من القائمة المنشورة (port/trialdraw.js) */
  if(trialEnded())return[];const t=now(),T=trialState(),made=[];
  Object.keys(TRIAL_MAP).forEach(date=>{const at_=at(date,S.settings.drawAt||'23:00');if(at_>t)return;
    if(T.draws.some(d=>d.date===date))return;
    const n=TRIAL_MAP[date],qs=trialQs(n),base=trialCorrect(date),pw=trialPastWinners(date),list=base.filter(x=>!pw.has(x));if(!list.length)return;
    const seed=sha256('tadabbur-trial|'+date+'|'+list.join('|')),k=Math.min(window.tdNightly?tdNightly():4,list.length),winners=pickWinners(list,seed,k);
    const d={id:'trial-'+date,trial:1,auto:1,kind:'daily',qid:qs[0]&&qs[0].id,qids:qs.map(q=>q.id),date,day:n,title:'قرعة التجربة — اليوم '+AR(n)+' (تجربة)',at:at_,n:list.length,seed,hash:sha256(list.join('|')),list,winners,k,prize:{},
      rule:'قرعة التجربة: كل من أجاب إجابة صحيحة في سؤالَي يوم التجربة '+AR(n)+' — '+AR(k)+' فائزين — لا تُحتسب ضمن رمضان'};
    T.draws.push(d);S.draws.push({...d,test:1});T.log.push({at:t,what:'draw',date});made.push(d)});
  if(made.length)try{saveNow()}catch(e){}
  return made}
window.tdTrialRunDraws=trialRunDraws;
setInterval(()=>{try{if(trialDayToday()||trialState().draws.length){const m=trialRunDraws();if(m.length)setTimeout(()=>{try{maybeAuto()}catch(e){}},100)}}catch(e){}},5000);
{const o=R.lottery;if(typeof o==='function'&&!o.__tdtrial){const w=function(){const r=o.apply(this,arguments);try{trialLotteryBadge()}catch(e){console.error('trial lot',e)}return r};w.__tdtrial=1;R.lottery=w}}
/* t260u: قرعة التجربة (٩–١١ ديسمبر ٢٠٢٦) — العدّاد والتنبيهات تستهدف ١١ مساءً ليلة التجربة نفسها؛ وبعد انتهاء التجربة يعود كل شيء لرمضان تلقائيًا */
function trialNextDraw(){if(trialEnded())return null;const t=now();if(t<at('2026-12-09','05:00'))return null;const T=trialState();
  for(const date of Object.keys(TRIAL_MAP).sort()){const n=TRIAL_MAP[date],a=at(date,S.settings.drawAt||'23:00');
    if(a<=t||T.draws.some(d=>d.date===date))continue;const qs=trialQs(n);if(!qs.length)continue;
    return{date,n,at:a,q:Object.assign({},qs[0],{date,trialNight:n})}}
  return null}
window.tdTrialNextDraw=trialNextDraw;
window.tdTrialAnswered=function(){const n=trialDayToday(),qs=n?trialQs(n):[];return !!qs.length&&qs.every(q=>tdMyAns(q))};
{const o=window.nextAuto;if(typeof o==='function'&&!o.__tdtn){const w=function(){const tn=trialNextDraw();return tn?tn.q:o.apply(this,arguments)};w.__tdtn=1;window.nextAuto=w}}
{const o=window.tdAutoInfo;if(typeof o==='function'&&!o.__tdtn){const w=function(t){if(t&&t.trialNight){const base=trialCorrect(t.date),pw=trialPastWinners(t.date);return{list:base.filter(x=>!pw.has(x)),excl:base.filter(x=>pw.has(x)),gold:new Set(),all:base.length,closeAt:window.tdCloseAt?window.tdCloseAt(t):0}}return o.apply(this,arguments)};w.__tdtn=1;window.tdAutoInfo=w}}
{const o=window.tdDrawDay;if(typeof o==='function'&&!o.__tdtn){const w=function(q){if(q&&q.trialNight)return 'قرعة التجربة — يوم التجربة '+AR(q.trialNight)+' (تجربة)';return o.apply(this,arguments)};w.__tdtn=1;window.tdDrawDay=w}}
{const o=window.runAutoDraws;if(typeof o==='function'&&!o.__tdtn){const w=function(){const m=o.apply(this,arguments)||[];try{const tm=trialRunDraws();if(tm.length){tm.forEach(d=>m.push(d));setTimeout(()=>{try{maybeAuto()}catch(e){}},80)}}catch(e){}return m};w.__tdtn=1;window.runAutoDraws=w}}
{const o=window.autoCardHTML;if(typeof o==='function'&&!o.__tdtn){const w=function(){let h=o.apply(this,arguments);try{const tn=trialNextDraw();if(tn&&!/auto-cd/.test(h)){h=h.replace(/(<p class="small dl-sec">[^<]*<\/p>)/,'$1<p class="cd-l">موعد قرعة يوم التجربة '+AR(tn.n)+' بعد</p><div class="cd auto-cd" data-t="'+tn.at+'">'+cdText(tn.at)+'</div>')}}catch(e){}return h};w.__tdtn=1;window.autoCardHTML=w}}
function trialLotteryBadge(){const host=$('lottery');if(!host)return;host.querySelectorAll('.tdq-trial-badge').forEach(x=>x.remove());
  const n=trialDayToday();const hasDraw=trialState().draws.length;
  if(!n&&!(hasDraw&&!trialEnded()))return;
  const lbl=n?`يوم التجربة ${AR(n)}`:'أيام التجربة';
  host.insertAdjacentHTML('afterbegin',`<div class="tdq-trial-badge" role="note"><b>تجربة</b><span>قرعة ${lbl} — لا تُحتسب ضمن رمضان</span></div>`)}

/* أدوات المشرف: بطاقة التجربة + تصفير التجربة */
const trialDateAr=date=>{try{return new Intl.DateTimeFormat('ar-SA',{day:'numeric',month:'long',timeZone:'Asia/Riyadh',calendar:'gregory'}).format(new Date(at(date,'12:00')))}catch(e){return date}};
function trialSupervisorCard(){const host=$('tdhub');if(!host||!isAdm()||host.querySelector('.tdq-trial-ctl'))return;
  const canWipe=!window.tdPerm||tdPerm('resetTrial');
  const T=trialState(),ended=trialEnded();
  const rows=[1,2,3].map(n=>{const date=Object.keys(TRIAL_MAP).find(d=>TRIAL_MAP[d]===n);const ids=new Set(trialQs(n).map(q=>q.id));
    let ans=0;Object.values(T.answers).forEach(a=>{(a||[]).forEach(x=>{if(ids.has(x.qid))ans++})});
    const dr=T.draws.find(d=>d.date===date);
    return `<div><b>${AR(ans)}</b><small>إجابة — يوم التجربة ${AR(n)}</small><small class="muted">${esc(trialDateAr(date))}</small>${dr?'<small class="muted">قُرعة ✓</small>':''}</div>`}).join('');
  const status=ended?(T.wipedAt?'انتهت التجربة وصُفّرت':'انتهت التجربة'):(trialDayToday()?`جارية — يوم التجربة ${AR(trialDayToday())}`:'تبدأ الأربعاء ٩ ديسمبر ٢٠٢٦ الساعة ٥:٠٠ ص');
  const card=`<div class="card td-card tdq-trial-ctl"><div class="td-hd"><span class="td-hd-ic">🧪</span><div><h3 style="margin:0">تجربة ٣ أيام</h3><small class="tdq-trial-dates">٩–١١ ديسمبر ٢٠٢٦</small><small>${esc(status)} · تنتهي وتُصفَّر تلقائيًا السبت ١٢ ديسمبر ٢٠٢٦ الساعة ١٢:٠٠ منتصف الليل (بتوقيت الرياض)</small></div></div>
    <div class="tdq-trial-grid">${rows}</div>
    <p class="small muted">إجابات التجربة وقرعاتها محفوظة في مكان منفصل ولا تدخل في إحصائيات رمضان أو الترتيب أو السلاسل أو القرعة الختامية. أسئلة رمضان لأول ٣ أيام كما هي.</p>
    ${canWipe?'<button type="button" class="btn red block" data-td-trial-wipe>🧹 تصفير التجربة</button>':''}</div>`;
  const hero=host.querySelector('.td-hub-hero');if(hero)hero.insertAdjacentHTML('afterend',card);else host.insertAdjacentHTML('afterbegin',card)}
{const o=R.tdhub;if(typeof o==='function'&&!o.__tdtrial){const w=function(){const r=o.apply(this,arguments);try{trialSupervisorCard()}catch(e){console.error('trial hub',e)}return r};w.__tdtrial=1;R.tdhub=w}}
document.addEventListener('click',ev=>{const b=ev.target.closest&&ev.target.closest('[data-td-trial-wipe]');if(!b)return;ev.preventDefault();if(!isAdm()||(window.tdPerm&&!tdPerm('resetTrial')))return;
  if(!confirm('تصفير التجربة؟\nستُحذف كل إجابات التجربة وقرعاتها وسجلاتها نهائيًا من هذا الجهاز.\nأسئلة رمضان لأول ٣ أيام لن تتأثر.'))return;
  const r=trialWipe('manual');toast(`تم تصفير التجربة 🧹 (حُذف ${AR(r.answers)} إجابة و${AR(r.draws)} قرعة)`);R.tdhub&&R.tdhub()});


/* تذكيرات قرعة التجربة ٢٢:٥٠ و٢٢:٥٩:٣٠ — شريط مستقل لا يكشف الصحة */
function trialReminders(){const n=trialDayToday();const old=document.getElementById('tdq-trial-rem');
  if(!n){old&&old.remove();return}
  const d=dkey(now()),at_=at(d,S.settings.drawAt||'23:00'),t=now(),left=at_-t;
  const m1=10*6e4,m2=3e4;
  if(left<=0||left>m1||trialState().draws.some(x=>x.date===d)){old&&old.remove();return}
  const stage2=left<=m2;const key='tadabbur.td_trial_rem_'+(stage2?'2_':'1_')+d;
  if(localStorage.getItem(key)==='x'){old&&old.remove();return}
  const qs=trialQs(n),answered=me()&&qs.some(q=>tdMyAns(q));
  const html=`<span class="td-rem-ic" aria-hidden="true">${stage2?'🔔':'⏳'}</span><div class="td-rem-tx"><b>${stage2?'قرعة التجربة ستبدأ بعد ثوانٍ من الآن':'قرعة التجربة ستبدأ بعد ١٠ دقائق'}</b><span>تبدأ الساعة ١١:٠٠ م · <i class="td-cd">${leftTxt(left)}</i></span><small>${me()?(answered?'تم استلام إجابتك ✓':'لم تُجب على سؤال اليوم بعد'):''}</small></div><a class="td-rem-go" href="#lottery">القرعة</a><button type="button" class="td-rem-x" data-td-trial-rem-x="${key}" aria-label="إخفاء">✕</button>`;
  let el=old;if(!el){el=document.createElement('div');el.id='tdq-trial-rem';el.className='td-rem trial'+(stage2?' hot':'');const main=$('main');if(!main)return;main.insertAdjacentElement('beforebegin',el)}
  el.classList.toggle('hot',stage2);if(el.dataset.h!==html){el.innerHTML=html;el.dataset.h=html}
  const nk='tadabbur.td_trial_ntf_'+(stage2?'2_':'1_')+d;
  if(localStorage.getItem(nk)!=='1'){localStorage.setItem(nk,'1');try{if(typeof ntfOn==='function'&&ntfOn()&&typeof ntfShow==='function')ntfShow('قرعة تدبّر 🌙',stage2?'قرعة التجربة ستبدأ بعد ثوانٍ من الآن':'القرعة ستبدأ بعد ١٠ دقائق','td-trial-draw','./#lottery')}catch(e){}}}
function leftTxt(ms){const s=Math.max(0,Math.ceil(ms/1000)),m=Math.floor(s/60);return AR(m+':'+String(s%60).padStart(2,'0'))}
setInterval(()=>{try{trialReminders()}catch(e){}},1000);
document.addEventListener('click',ev=>{const b=ev.target.closest&&ev.target.closest('[data-td-trial-rem-x]');if(!b)return;localStorage.setItem(b.dataset.tdTrialRemX,'x');const el=document.getElementById('tdq-trial-rem');el&&el.remove()});
window.tdRulesSetup=setup;
if(document.getElementById('main'))setup();else document.addEventListener('DOMContentLoaded',setup);
tdWrapDayQs();
try{if(typeof cur!=='undefined'&&cur==='question'&&R.question)R.question()}catch(e){console.error('tdq rerender',e)}
})();
