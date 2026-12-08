/* تدبّر — حزمة التطويرات: التذكيرات، الترتيب، شهادة الشكر، سلسلة الأيام، إحصائيات المشرف، ملخص الموسم،
   أسرع إجابة صحيحة، السؤال الذهبي، كشف المشرف. كل المفاتيح tadabbur.* ولا شيء يُرسل خارج الجهاز. */
(function(){
const LS={g:k=>{try{return localStorage.getItem(k)}catch(e){return null}},s:(k,v)=>{try{localStorage.setItem(k,v)}catch(e){}},d:k=>{try{localStorage.removeItem(k)}catch(e){}}};
const sleep=ms=>new Promise(r=>setTimeout(r,ms));
const reduced=()=>{try{return matchMedia('(prefers-reduced-motion: reduce)').matches}catch(e){return false}};
const isNight=()=>document.body.classList.contains('night');
const K={rem:'tadabbur.td_rem',snap:'tadabbur.td_snap',ms:'tadabbur.td_ms_',push:'tadabbur.td_push_sub'};


/* القرعة الموزونة: قد تحوي القائمة اسمًا مرتين (السؤال الذهبي). الاختيار حتمي، وعند الفوز تُزال كل نسخ الفائز. للقوائم العادية السلوك مطابق للأصل. */
window.pickWinners=function(t,e,s){const n=t.slice(),a=[];for(let i=0;i<s&&n.length;i++){const r=sha256(e+':'+i),l=Number(BigInt('0x'+r)%BigInt(n.length)),w=n[l];a.push(w);for(let j=n.length-1;j>=0;j--)if(n[j]===w)n.splice(j,1)}return a};

/* ───── إعدادات المشرف (تُحفظ داخل إعدادات المنصة نفسها) ───── */
const DEF={rem:{on:1,d1:10,d2:0.5,q:1,qMin:120},board:{pub:1,priv:'initial'},sum:{on:0},gold:{auto:0,n:3}};
function TD(){const s=S.settings;if(!s.td||typeof s.td!=='object')s.td={};for(const k in DEF){if(!s.td[k]||typeof s.td[k]!=='object')s.td[k]={};for(const j in DEF[k])if(s.td[k][j]===undefined)s.td[k][j]=DEF[k][j]}return s.td}
const saveTD=()=>{S.settings.setAt=now();saveNow()};
const ADM=()=>{try{return isAdm()}catch(e){return false}};

/* ───── أسماء بحسب الخصوصية ───── */
const toks=n=>String(n||'').trim().split(/\s+/).filter(Boolean);
const famInit=w=>{w=String(w).replace(/^ال/,'');return(w[0]||'')+'.'};
function fullOf(key){try{const u=S.users[key];if(u)return u.rname||key}catch(e){}return pub(key)}
function dispName(key,mode){const full=fullOf(key),t=toks(full);mode=mode||TD().board.priv;if(mode==='full'||t.length<2)return full;
  return mode==='fl'?t[0]+' '+t[t.length-1]:t[0]+' '+famInit(t[t.length-1])}
const PRIV={initial:'الاسم الأول + حرف العائلة (محمد ب.)',fl:'الاسم الأول + العائلة (محمد البلوي)',full:'الاسم كاملًا'};
const genderOf=u=>u&&(u.gender==='m'||u.gender==='f')?u.gender:'';

/* ───── السؤال الذهبي ───── */
let _ga={k:'',v:new Set()};
function goldAutoDays(){const g=TD().gold;if(!g.auto)return new Set();const k=g.n+'|'+(typeof ramStart==='function'?ramStart():'');if(_ga.k===k)return _ga.v;
  const a=[];for(let n=1;n<=30;n++){const d=dayDate(n);a.push([sha256('tadabbur-gold|1448|'+d),d])}a.sort((x,y)=>x[0]<y[0]?-1:1);_ga={k,v:new Set(a.slice(0,Math.max(0,Math.min(30,+g.n||0))).map(x=>x[1]))};return _ga.v}
/* السؤال الذهبي: تلقائيًا كل جمعة (بتوقيت الرياض/أم القرى)، ويبقى التعليم اليدوي: true يفرض الذهبي، false يلغيه */
const isFriD=d=>!!d&&/^\d{4}-\d{2}-\d{2}$/.test(d)&&new Date(d+'T12:00:00Z').getUTCDay()===5;
const isGold=q=>!!q&&(q.gold===true||q.gold===1||(q.gold!==false&&q.gold!==0&&(isFriD(qDate(q))||(TD().gold.auto&&goldAutoDays().has(qDate(q))))));
const gw=q=>isGold(q)?2:1;
const goldShown=q=>!!q&&ADM()&&isGold(q);
window.tdIsGold=isGold;window.tdGoldW=gw;

/* ───── زمن الإجابة (من فتح السؤال حتى الإرسال) ───── */
const tdMs=(a,q)=>{if(!a)return 0;if(a.tm!=null)return Math.max(0,+a.tm);return q?Math.max(0,a.ts-qWin(q).o):0};
function tdDur(ms){ms=Math.max(0,Math.round(ms));const s=ms/1000;if(s<60)return AR(s.toFixed(1)).replace('.','٫')+' ث';
  const h=Math.floor(s/3600),m=Math.floor(s%3600/60),sc=Math.floor(s%60),f=Math.floor(ms%1000/100);
  return (h?AR(h)+' س ':'')+(h||m?AR(m)+' د ':'')+AR(sc)+(f?'٫'+AR(f):'')+' ث'}
function fastestFor(q,limit){if(!q)return[];const rows=[];Object.keys(S.users).forEach(k=>{const u=S.users[k];const a=(u.answers||[]).find(x=>x.qid===q.id&&!x.dup);if(a&&a.correct&&!a.legacy)rows.push({key:k,ms:tdMs(a,q),ts:a.ts})});
  rows.sort((x,y)=>x.ms-y.ms||x.ts-y.ts);return rows.slice(0,limit||10).map((r,i)=>({...r,rank:i+1}))}
function lastClosedQ(){const L=S.questions.filter(q=>qDate(q)&&revealed(q)).sort((a,b)=>(qDate(a)||'').localeCompare(qDate(b)||''));return L[L.length-1]||null}
const qLabel=q=>q?((q.day>=1&&q.day<=30)?'اليوم '+tdRamOrd(q.day):(qDate(q)||'')):'';
function tdTickets(u){return(u.answers||[]).reduce((s,a)=>s+(a.correct&&!a.dup?gw(qById(a.qid)):0),0)}
window.tdFastest=fastestFor;window.tdMs=tdMs;window.tdDur=tdDur;window.tdTickets=tdTickets;

/* ───── ترتيب موزون: النقاط (الذهبي ×٢) ثم أقل زمن إجمالي ثم الأسبق تسجيلًا ───── */
window._standings=function(t){const arr=Object.entries(S.users).map(([name,u])=>{let ok=0,sc=0,tt=0,g=0,n=0;
  (u.answers||[]).forEach(r=>{if(t&&!inRange(r,t))return;n++;if(r.correct){const q=qById(r.qid),w=gw(q);ok++;sc+=w;if(w>1)g++;if(q&&!r.legacy)tt+=tdMs(r,q)}});
  return{name,ok,sc,g,n,t:tt,reg:u.reg||0,city:u.city}}).sort((a,b)=>b.sc-a.sc||a.t-b.t||a.reg-b.reg);arr.forEach((s,i)=>s.rank=i+1);return arr};
try{_st.k=null}catch(e){}

/* ───── سلسلة الأيام ───── */
const MS=[{n:3,t:'بداية الشعلة',c:['#f0b27a','#a85d1b'],ic:'🔥'},{n:7,t:'أسبوع متواصل',c:['#e8edf2','#8e9aa8'],ic:'🏅'},{n:10,t:'العشرة المنيرة',c:['#ffe9a3','#c9a227'],ic:'✨'},{n:20,t:'ثبات العشرين',c:['#9fe3ee','#1f8fa6'],ic:'💎'},{n:30,t:'تمام الشهر',c:['#fff2b8','#d4af37'],ic:'👑'}];
function qDays(){const today=dkey(now());return[...new Set(S.questions.map(q=>qDate(q)).filter(Boolean))].filter(d=>d<=today).sort()}
function tdStreak(u){const done=new Set();(u&&u.answers||[]).forEach(a=>{if(a.dup)return;const q=qById(a.qid),d=q&&qDate(q);if(d)done.add(d)});
  const ds=qDays(),today=dkey(now());let best=0,run=0;ds.forEach(d=>{if(done.has(d)){run++;best=Math.max(best,run)}else run=0});
  let cur=0,i=ds.length-1;if(i>=0&&ds[i]===today&&!done.has(today)){const q=currentQ();if(q&&qStatus(q)==='open')i--}
  for(;i>=0&&done.has(ds[i]);i--)cur++;
  const todayQ=ds[ds.length-1]===today?currentQ():null,pending=!!(todayQ&&!done.has(today)&&qStatus(todayQ)==='open');
  return{cur,best,pending,done:done.size}}
const msTier=n=>{let t=null;MS.forEach(m=>{if(n>=m.n)t=m});return t};
const msNext=n=>MS.find(m=>m.n>n)||null;
function flameSVG(c,size,id,glow){c=c||['#ffd7a0','#d4af37'];id=id||('f'+Math.random().toString(36).slice(2,7));
  return`<svg class="td-flame" width="${size}" height="${size}" viewBox="0 0 64 64" aria-hidden="true"><defs><linearGradient id="${id}g" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="${c[0]}"/><stop offset="1" stop-color="${c[1]}"/></linearGradient><linearGradient id="${id}f" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#fff3b0"/><stop offset=".55" stop-color="#ffb02e"/><stop offset="1" stop-color="#e8590c"/></linearGradient><mask id="${id}m"><rect width="64" height="64" fill="#000"/><circle cx="32" cy="34" r="25" fill="#fff"/><circle cx="40" cy="28" r="21" fill="#000"/></mask></defs>
  <circle cx="32" cy="32" r="30" fill="none" stroke="url(#${id}g)" stroke-width="2.4" opacity=".9"/><circle cx="32" cy="32" r="27" fill="rgba(0,0,0,.14)"/>
  <rect width="64" height="64" fill="url(#${id}g)" mask="url(#${id}m)"/>
  <path d="M37 9c1 8 10 13 10 25a12 12 0 0 1-24 0c0-7 4-10 6-16 1 4 4 6 6 6 1-6-1-10 2-15z" fill="url(#${id}f)"${glow?' filter="drop-shadow(0 0 4px rgba(255,170,40,.9))"':''}/><path d="M35 33c1 4 5 5 5 9a5 5 0 0 1-10 0c0-3 3-4 5-9z" fill="#fff6c9" opacity=".92"/></svg>`}
window.tdFlame=flameSVG;
/* أوسمة تُضاف إلى نظام الأوسمة الحالي (٣ و٧ و١٥ موجودة أصلًا) */
try{[[10,'🔥','١٠ أيام متتالية'],[20,'💎','٢٠ يومًا متتالية'],[30,'👑','شهر كامل متواصل']].forEach(([n,i,t])=>{if(!BADGES.some(b=>b.k==='st'+n))BADGES.push({k:'st'+n,i,t,f:s=>s.st>=n})})}catch(e){}

/* ───── واجهة مساعدة: ورقة سفلية (Sheet) ───── */
function sheet(id,html,cls){close_(id);const el=document.createElement('div');el.id=id;el.className='td-sheet '+(cls||'');el.setAttribute('role','dialog');el.setAttribute('aria-modal','true');
  el.innerHTML='<div class="td-sh-bg" data-tdx></div><div class="td-sh-box"><button type="button" class="td-sh-x" data-tdx aria-label="إغلاق">✕</button>'+html+'</div>';
  el.addEventListener('click',e=>{if(e.target.closest('[data-tdx]'))close_(id)});document.body.appendChild(el);requestAnimationFrame(()=>el.classList.add('on'));return el}
function close_(id){const el=document.getElementById(id);if(el)el.remove()}
const slug=s=>String(s||'').replace(/[^\u0600-\u06FFa-zA-Z0-9]+/g,'-').replace(/^-|-$/g,'');
async function saveBlob(blob,name,{share=true,title}={}){const file=new File([blob],name,{type:blob.type});
  if(share&&navigator.canShare&&navigator.share){try{if(navigator.canShare({files:[file]})){await navigator.share({files:[file],title:title||name});return'share'}}catch(e){if(e&&e.name==='AbortError')return'abort'}}
  const a=document.createElement('a');a.href=URL.createObjectURL(blob);a.download=name;a.hidden=true;document.body.appendChild(a);a.click();setTimeout(()=>{URL.revokeObjectURL(a.href);a.remove()},4000);return'download'}
const b64u=o=>btoa(unescape(encodeURIComponent(JSON.stringify(o)))).replace(/\+/g,'-').replace(/\//g,'_').replace(/=+$/,'');
const unb64u=s=>JSON.parse(decodeURIComponent(escape(atob(String(s).replace(/-/g,'+').replace(/_/g,'/')))));
const siteUrl=()=>{try{return SITE_URL}catch(e){return location.origin+location.pathname}};
const hmOf=ms=>{const d=new Date(ms+3*36e5);return String(d.getUTCHours()).padStart(2,'0')+':'+String(d.getUTCMinutes()).padStart(2,'0')};

/* ───── ١) التذكيرات ───── */
const rp=()=>{let o={};try{o=JSON.parse(LS.g(K.rem)||'{}')}catch(e){}return{b:o.b!==0,d1:o.d1!==0,d2:o.d2!==0,q:o.q!==0}};
const rpSet=(k,v)=>{const o=rp();o[k]=v?1:0;LS.s(K.rem,JSON.stringify(o))};
const today=()=>dkey(now());
const xKey=(t,d)=>'tadabbur.td_rx_'+t+'_'+(d||today());
const mm=n=>n<1?AR(Math.round(n*60))+' ثانية':AR(n)+' '+(n===1?'دقيقة':n===2?'دقيقتين':n<=10?'دقائق':'دقيقة');
function drawTarget(){if(typeof tdTrialDayToday==='function'&&tdTrialDayToday())return null;const q=nextAuto();if(!q||qDate(q)!==today())return null;const at=drawAt(q);return at>now()?{q,at}:null}
function remState(){const R_=TD().rem;if(!R_.on)return null;const t=now(),p=rp(),me_=me(),out={};
  const dt=drawTarget();
  if(dt){const left=dt.at-t,m1=R_.d1*6e4,m2=R_.d2*6e4;
    if(left<=m1){const ans=me_&&myAns(currentQ()),cq=currentQ();
      out.draw={left,at:dt.at,stage:left<=m2?2:1,answered:!!ans,sub:me_?(ans?(isAdm()?'سؤال اليوم مجاب ✓ — كل من أجاب إجابة صحيحة داخل القرعة.':'تم استلام إجابتك ✓'):'لم تُجب على سؤال اليوم'+(cq&&qStatus(cq)==='open'?' — ما زال متاحًا':'')+'.'):'تُعلن النتيجة هنا مباشرة.',open:!!(me_&&!ans&&cq&&qStatus(cq)==='open')}}}
  const cq=currentQ();
  if(R_.q&&me_&&cq&&qStatus(cq)==='open'&&!myAns(cq)&&S.settings.enforce){const c=qWin(cq).c,left=c-t;if(left>0&&left<=R_.qMin*6e4)out.q={left,at:c}}
  return out}
let bannerEl=null;
function renderBanner(){if(!document.body)return;const main=document.getElementById('main');if(!main)return;
  let st=null;try{st=remState()}catch(e){}
  const p=rp();let html='';
  if(st&&p.b){
    if(st.draw&&LS.g(xKey('draw'))!=='1'){const d=st.draw;html+=`<div class="td-rem ${d.stage===2?'hot':''}" data-t="draw"><span class="td-rem-ic" aria-hidden="true">${d.stage===2?'🔔':'⏳'}</span><div class="td-rem-tx"><b>${d.stage===2?'القرعة ستبدأ بعد ثوانٍ من الآن':'القرعة ستبدأ بعد '+mm(TD().rem.d1)}</b><span>تبدأ الساعة ${esc(hm12(hmOf(d.at)))} · <i class="td-cd">${cdTxt(d.left)}</i></span><small>${esc(d.sub)}</small></div>${d.open?'<a class="td-rem-go" href="#question">أجب الآن</a>':'<a class="td-rem-go" href="#lottery">القرعة</a>'}<button type="button" class="td-rem-x" data-td-dis="draw" aria-label="إخفاء">✕</button></div>`}
    if(st.q&&LS.g(xKey('q'))!=='1'){const q=st.q;html+=`<div class="td-rem q" data-t="q"><span class="td-rem-ic" aria-hidden="true">📖</span><div class="td-rem-tx"><b>لم تُجب على سؤال اليوم بعد</b><span>يُغلق بعد <i class="td-cd">${cdTxt(q.left)}</i></span></div><a class="td-rem-go" href="#question">أجب الآن</a><button type="button" class="td-rem-x" data-td-dis="q" aria-label="إخفاء">✕</button></div>`}}
  let el=document.getElementById('td-rem-host');
  if(!html){if(el)el.remove();return}
  if(!el){el=document.createElement('div');el.id='td-rem-host';el.setAttribute('role','status');el.setAttribute('aria-live','polite');main.parentNode.insertBefore(el,main)}
  if(el.dataset.k!==html.replace(/<i class="td-cd">[^<]*<\/i>/g,'')){el.dataset.k=html.replace(/<i class="td-cd">[^<]*<\/i>/g,'');el.innerHTML=html}
  else{const cds=el.querySelectorAll('.td-cd'),vals=[];if(st&&st.draw&&p.b&&LS.g(xKey('draw'))!=='1')vals.push(st.draw.left);if(st&&st.q&&p.b&&LS.g(xKey('q'))!=='1')vals.push(st.q.left);cds.forEach((c,i)=>{if(vals[i]!=null)c.textContent=cdTxt(vals[i])})}}
function cdTxt(ms){ms=Math.max(0,ms);const s=Math.ceil(ms/1000),h=Math.floor(s/3600),m=Math.floor(s%3600/60),c=s%60,P=n=>String(n).padStart(2,'0');return AR((h?h+':':'')+P(m)+':'+P(c))}
/* إشعارات الجهاز (أفضل جهد: تصل والتطبيق مفتوح أو في الخلفية القريبة؛ لا جدولة والتطبيق مغلق بلا سيرفر) */
function notify(title,body,tag,url){try{if(typeof ntfOn==='function'&&ntfOn())ntfShow(title,body,tag,url||'./#question')}catch(e){}}
function remTick(){const R_=TD().rem;LS.s('tadabbur.nq_draw_remind_'+today(),'1');   // نمنع التنبيه القديم الثابت (٣٠ دقيقة) فيحلّ محلّه هذا القابل للضبط
  if(!R_.on)return;const p=rp(),t=now();let st;try{st=remState()}catch(e){return}if(!st)return;
  if(st.draw){const d=st.draw;
    if(p.d1&&t>=d.at-R_.d1*6e4&&LS.g(xKey('n1'))!=='1'){LS.s(xKey('n1'),'1');if(!(p.d2&&t>=d.at-R_.d2*6e4)||R_.d1===R_.d2){notify('قرعة تدبّر 🌙','القرعة ستبدأ بعد '+mm(R_.d1),'td-draw30','./#lottery');try{toast('⏳ القرعة ستبدأ بعد '+mm(R_.d1))}catch(e){}}}
    if(p.d2&&t>=d.at-R_.d2*6e4&&LS.g(xKey('n2'))!=='1'){LS.s(xKey('n2'),'1');notify('قرعة تدبّر 🔔','القرعة ستبدأ بعد ثوانٍ من الآن','td-draw5','./#lottery');try{toast('🔔 القرعة ستبدأ بعد ثوانٍ من الآن')}catch(e){}}}
  if(st.q&&p.q&&LS.g(xKey('nq'))!=='1'){LS.s(xKey('nq'),'1');notify('تذكير: سؤال اليوم 📖','لم تُجب بعد — يُغلق بعد '+left(st.q.at),'td-qremind','./#question')}}
function openRemSheet(){const R_=TD().rem,p=rp(),on=typeof ntfOn==='function'&&ntfOn(),ios=typeof isIOS==='function'&&isIOS(),sa=typeof standalone==='function'&&standalone(),supp='Notification' in window;
  const sw=(k,l,sub)=>`<label class="td-sw"><span><b>${l}</b>${sub?`<small>${sub}</small>`:''}</span><input type="checkbox" data-td-rp="${k}" ${p[k]?'checked':''}><i></i></label>`;
  const el=sheet('td-sheet-rem',`<div class="td-sh-hd"><span class="td-sh-ic">🔔</span><h3>تذكيراتي</h3><p>${R_.on?'اختر ما تريد أن نذكّرك به قبل القرعة.':'المشرفون أوقفوا التذكيرات حاليًا.'}</p></div>
   ${R_.on?`<div class="td-sw-list">${sw('d1','قبل القرعة بـ '+mm(R_.d1),'شريط في أعلى الصفحة وإشعار عند الإمكان')}${sw('d2','قبل القرعة بـ '+mm(R_.d2),'تنبيه أخير قبل السحب')}${R_.q?sw('q','إن لم أُجب على سؤال اليوم','قبل إغلاق السؤال بـ '+mm(R_.qMin)):''}${sw('b','الشريط داخل المنصة','يظهر في أعلى الصفحة عندما تكون مفتوحة')}</div>
   <div class="td-st ${on?'ok':''}"><b>${on?'✅ إشعارات الجهاز مفعّلة':'إشعارات الجهاز غير مفعّلة'}</b>${on?'':`<button type="button" class="btn sm gold" data-td-act="ntf-on">${supp?'🔔 تفعيل إشعارات الجهاز':'غير مدعومة في هذا المتصفح'}</button>`}${on?'<button type="button" class="btn sm sec" data-td-act="ntf-off">إيقاف</button>':''}</div>
   <div class="td-note"><b>بصراحة عن حدود الجوال:</b><ul>${ios&&!sa?'<li>على الآيفون: أضف المنصة للشاشة الرئيسية أولًا (مشاركة ← إضافة إلى الشاشة الرئيسية) ثم افتحها من هناك وفعّل الإشعارات (يلزم iOS ١٦٫٤ أو أحدث).</li>':''}<li>الإشعارات تصلك والمنصة مفتوحة أو في الخلفية القريبة. لا تستطيع المنصة إيقاظ نفسها والتطبيق مغلق تمامًا قبل ربط السيرفر.</li><li>للتنبيه المضمون حتى والتطبيق مغلق: أضف تذكير القرعة إلى تقويم جوالك.</li></ul></div>
   <div class="row"><button type="button" class="btn gold" data-td-act="ics">📅 أضف تذكير القرعة للتقويم</button></div>`:''}`);
  return el}
window.tdOpenRem=openRemSheet;
window.nqDrawReminder=function(){const R_=TD().rem,start=ramStart().replace(/-/g,''),hm=(S.settings.drawAt||'23:00').replace(':','');
  const trg=m=>m>=1?'-PT'+Math.round(m)+'M':'-PT'+Math.max(1,Math.round(m*60))+'S';
  const al=[R_.d1,R_.d2].filter((v,i,a)=>v>0&&a.indexOf(v)===i).map(m=>['BEGIN:VALARM','TRIGGER:'+trg(m),'ACTION:DISPLAY','DESCRIPTION:'+(m>=1?'القرعة ستبدأ بعد '+Math.round(m)+' دقائق':'القرعة ستبدأ بعد ثوانٍ من الآن'),'END:VALARM']).flat();
  const oh=(S.settings.open||'05:00').replace(':',''),ch=(S.settings.close||'22:00').replace(':','');
  const L=['BEGIN:VCALENDAR','VERSION:2.0','PRODID:-//tadabbur//ar','BEGIN:VEVENT','UID:tadabbur-draw-1448@tadabbur','DTSTAMP:'+new Date().toISOString().replace(/[-:]/g,'').slice(0,15)+'Z','DTSTART;TZID=Asia/Riyadh:'+start+'T'+hm+'00','RRULE:FREQ=DAILY;COUNT=30','DURATION:PT15M','SUMMARY:قرعة تدبّر 🌙 (٤ فائزين)',...al,'END:VEVENT',
    'BEGIN:VEVENT','UID:tadabbur-q-1448@tadabbur','DTSTAMP:'+new Date().toISOString().replace(/[-:]/g,'').slice(0,15)+'Z','DTSTART;TZID=Asia/Riyadh:'+start+'T'+oh+'00','DTEND;TZID=Asia/Riyadh:'+start+'T'+ch+'00','RRULE:FREQ=DAILY;COUNT=30','SUMMARY:سؤال تدبّر اليومي 📖','DESCRIPTION:يُفتح السؤال الساعة ٥ صباحًا ويُغلق الساعة ١٠ مساءً','BEGIN:VALARM','TRIGGER:PT0M','ACTION:DISPLAY','DESCRIPTION:سؤال اليوم متاح الآن','END:VALARM','END:VEVENT','END:VCALENDAR'];
  dl('tadabbur-draw-reminder.ics',L.join('\r\n'),'text/calendar')};
/* تهيئة الدفع الخارجي لاحقًا (لا يعمل قبل وجود سيرفر ومفتاح VAPID) */
window.TD_PUSH={vapid:null,ready:()=>!!(window.TD_PUSH.vapid&&'serviceWorker' in navigator&&'PushManager' in window),
  async subscribe(){if(!this.ready())return null;const reg=await navigator.serviceWorker.ready;const key=Uint8Array.from(atob(this.vapid.replace(/-/g,'+').replace(/_/g,'/')),c=>c.charCodeAt(0));const sub=await reg.pushManager.subscribe({userVisibleOnly:true,applicationServerKey:key});LS.s(K.push,JSON.stringify(sub));return sub}};

/* ───── أدوات الرسم على Canvas (شهادة، ملخص، صورة الترتيب) ───── */
const FONT_B='Amiri, "Noto Naskh Arabic", serif',FONT_T='Tajawal, "Noto Kufi Arabic", system-ui, sans-serif',FONT_D='TdDiwani, Amiri, serif';
let fontsP=null;
function loadFonts(){if(fontsP)return fontsP;fontsP=(async()=>{try{if(window.FontFace&&!document.fonts.check('40px TdDiwani')){const f=new FontFace('TdDiwani','url(assets/diwani.ttf)',{display:'swap'});await Promise.race([f.load().then(x=>document.fonts.add(x)),sleep(3500)])}}catch(e){}
  try{await Promise.race([Promise.all([document.fonts.load('700 40px Amiri'),document.fonts.load('400 40px Amiri'),document.fonts.load('700 30px Tajawal'),document.fonts.load('900 30px Tajawal'),document.fonts.load('40px TdDiwani'),document.fonts.ready]),sleep(3500)])}catch(e){}})();return fontsP}
function mk(w,h){const c=document.createElement('canvas');c.width=w;c.height=h;const x=c.getContext('2d');x.direction='rtl';x.textBaseline='alphabetic';return{c,x}}
function fitFont(x,text,maxW,px,minPx,fam,wt){let s=px;do{x.font=(wt||'700')+' '+s+'px '+fam;if(x.measureText(text).width<=maxW||s<=minPx)break;s-=2}while(s>minPx);return s}
function T(x,text,px,cx,y,color,{fam=FONT_B,wt='700',maxW=900,minPx=20,align='center',shadow=null,stroke=null}={}){fitFont(x,text,maxW,px,minPx,fam,wt);x.textAlign=align;x.fillStyle=color;x.direction='rtl';
  if(shadow){x.save();x.shadowColor=shadow[0];x.shadowBlur=shadow[1];x.shadowOffsetY=shadow[2]||0;x.fillText(text,cx,y);x.restore()}else x.fillText(text,cx,y);return x.measureText(text).width}
function wrapLines(x,text,maxW){const words=String(text).split(/\s+/),lines=[];let cur='';words.forEach(w=>{const t=cur?cur+' '+w:w;if(x.measureText(t).width>maxW&&cur){lines.push(cur);cur=w}else cur=t});if(cur)lines.push(cur);return lines}
const img=src=>new Promise(res=>{const i=new Image();i.onload=()=>res(i);i.onerror=()=>res(null);i.src=src});
async function logoImgs(){const L=$$('.logos-row img').slice(0,2).map(i=>i.currentSrc||i.src);const a=await Promise.all(L.map(img));return a.filter(Boolean)}
function rr(x,X,Y,W,H,r){x.beginPath();x.moveTo(X+r,Y);x.arcTo(X+W,Y,X+W,Y+H,r);x.arcTo(X+W,Y+H,X,Y+H,r);x.arcTo(X,Y+H,X,Y,r);x.arcTo(X,Y,X+W,Y,r);x.closePath()}
function goldGrad(x,x0,y0,x1,y1){const g=x.createLinearGradient(x0,y0,x1,y1);g.addColorStop(0,'#fff2b8');g.addColorStop(.35,'#e7c873');g.addColorStop(.6,'#b8912a');g.addColorStop(1,'#f3dc8f');return g}
function crescent(x,cx,cy,r,fill){const t=document.createElement('canvas');t.width=t.height=Math.ceil(r*2.6);const c=t.getContext('2d'),m=t.width/2;c.fillStyle=fill;c.beginPath();c.arc(m,m,r,0,Math.PI*2);c.fill();c.globalCompositeOperation='destination-out';c.beginPath();c.arc(m+r*.38,m-r*.12,r*.82,0,Math.PI*2);c.fill();x.drawImage(t,cx-m,cy-m)}
function star8(x,cx,cy,R,r,fill){x.save();x.fillStyle=fill;x.beginPath();for(let i=0;i<16;i++){const a=Math.PI/8*i-Math.PI/2,rad=i%2?r:R;x[i?'lineTo':'moveTo'](cx+Math.cos(a)*rad,cy+Math.sin(a)*rad)}x.closePath();x.fill();x.restore()}
function pngBlob(c){return new Promise(res=>c.toBlob(res,'image/png'))}
function hijriParts(ms){const h=hij(ms);const M=['','محرم','صفر','ربيع الأول','ربيع الآخر','جمادى الأولى','جمادى الآخرة','رجب','شعبان','رمضان','شوال','ذو القعدة','ذو الحجة'];return AR(h.d)+' '+M[h.m]+' '+AR(h.y)+' هـ'}
const gregFmt=new Intl.DateTimeFormat('ar-SA',{day:'numeric',month:'long',year:'numeric',timeZone:'Asia/Riyadh',calendar:'gregory'});
const gregParts=ms=>gregFmt.format(new Date(ms)).replace(/\s*م\s*$/,'')+' م';

/* ───── ٢) صفحة «ترتيب المتسابقين» ───── */
const RK={tab:'all',n:20,qid:null};
const hh=name=>sha256('td|'+name).slice(0,8);
const myH=()=>S.currentUser?hh(S.currentUser):'';
const rangeOf=t=>t==='week'?weekRange():t==='day'?[today(),today()]:null;
function loadSnap(){try{const o=JSON.parse(LS.g(K.snap)||'null');return o&&o.v===1&&Array.isArray(o.rows)?o:null}catch(e){return null}}
function makeSnap(){const rows=standings(null).filter(r=>r.n>0).slice(0,50).map(r=>({h:hh(r.name),n:dispName(r.name),sc:r.sc,ok:r.ok,g:r.g,t:Math.round(r.t)}));
  const q=lastClosedQ();return{v:1,at:now(),priv:TD().board.priv,rows,fast:q?{q:qLabel(q),gold:isGold(q)?1:0,rows:fastestFor(q,10).map(r=>({h:hh(r.key),n:dispName(r.key),ms:Math.round(r.ms)}))}:null}}
function ingestSnapFromHash(){const m=/[?&]s=([^&]+)/.exec(location.hash||'');if(!m)return false;try{const o=unb64u(m[1]);if(o&&o.v===1&&Array.isArray(o.rows)){LS.s(K.snap,JSON.stringify(o));try{history.replaceState(null,'','#ranking')}catch(e){}return true}}catch(e){}return false}
function boardData(){const adm=ADM(),snap=loadSnap(),useSnap=!adm&&!SUPABASE_URL&&snap&&!(Object.keys(S.users).length>3);
  if(useSnap){const me_=myH();return{src:'snap',at:snap.at,rows:snap.rows.map(r=>({...r,name:r.n,me:r.h===me_})),fast:snap.fast&&{q:snap.fast.q,gold:snap.fast.gold,rows:snap.fast.rows.map(r=>({...r,name:r.n,me:r.h===me_}))}}}
  const rows=standings(rangeOf(RK.tab)).filter(r=>r.n>0).map(r=>({h:hh(r.name),name:dispName(r.name),sc:r.sc,ok:r.ok,g:r.g,t:r.t,me:r.name===S.currentUser,key:r.name}));
  const qs=S.questions.filter(q=>qDate(q)&&(revealed(q)||(adm&&qStatus(q)!=='soon'))).sort((a,b)=>(qDate(a)||'').localeCompare(qDate(b)||''));
  const q=qs.find(x=>x.id===RK.qid)||qs[qs.length-1]||null;
  return{src:'local',rows,qs,fq:q,fast:q?{q:qLabel(q),open:!revealed(q),gold:isGold(q)&&(ADM()||revealed(q)),rows:fastestFor(q,10).map(r=>({h:hh(r.key),name:dispName(r.key),ms:r.ms,me:r.key===S.currentUser}))}:null}}
function podiumHTML(rows){const P=[rows[1],rows[0],rows[2]],cl=['s','g','b'],rk=[2,1,3];
  return`<div class="td-pod">${P.map((r,i)=>r?`<div class="td-pc r${rk[i]} ${r.me?'me':''}"><div class="td-medal ${cl[i]}"><span>${AR(rk[i])}</span>${rk[i]===1?'<i class="td-crown">👑</i>':''}</div><div class="td-pn">${esc(r.name)}</div><div class="td-ps"><b>${AR(r.sc)}</b> نقطة</div><div class="td-pt">${r.ok!==r.sc?AR(r.ok)+' صحيحة · ':''}${tdDur(r.t/Math.max(1,r.ok))} للإجابة</div><div class="td-pb"></div></div>`:'<div class="td-pc empty"></div>').join('')}</div>`}
function fastHTML(d){const f=d.fast;let h=`<div class="card td-card td-fast"><div class="td-hd"><span class="td-hd-ic">⚡</span><div><h3>أسرع إجابة صحيحة</h3><small>${f?esc(f.q):'—'}${f&&f.gold?' · <b class="td-goldtag">✦ ذهبي</b>':''}</small></div></div>`;
  if(d.src==='local'&&d.qs&&d.qs.length>1){h+=`<label class="sr" for="td-fq">اختر اليوم</label><select id="td-fq" class="td-sel">${d.qs.slice().reverse().map(q=>`<option value="${q.id}" ${d.fq&&q.id===d.fq.id?'selected':''}>${esc(qLabel(q))}${isGold(q)&&ADM()?' ✦':''}</option>`).join('')}</select>`}
  if(!f){h+='<p class="muted center small">تظهر القائمة بعد إغلاق سؤال اليوم.</p></div>';return h}
  if(f.open)h+='<p class="small td-adm-note">للمشرفين فقط: السؤال ما زال مفتوحًا، وتُنشر القائمة للمشاركين بعد إغلاقه.</p>';
  if(!f.rows.length)h+='<p class="muted center small">لا توجد إجابات صحيحة مسجّلة بعد.</p>';
  else h+='<ol class="td-fl">'+f.rows.map((r,i)=>`<li class="${i===0?'first':''} ${r.me?'me':''}"><span class="td-fr">${AR(i+1)}</span><span class="td-fn">${esc(r.name)}${i===0?' <em class="td-fbadge">⚡ الأسرع</em>':''}${r.me?' <em class="td-me">أنا</em>':''}</span><span class="td-ft">${tdDur(r.ms)}</span></li>`).join('')+'</ol>';
  return h+'<p class="small muted td-foot">الزمن من فتح السؤال حتى إرسال الإجابة.</p></div>'}
function rRanking(){ingestSnapFromHash();const el=$('ranking');if(!el)return;if(!gateStaff(el,'ترتيب المتسابقين'))return;const adm=true,B=TD().board;
  const d=boardData(),sparse=!adm&&d.src==='local'&&!SUPABASE_URL&&d.rows.length<=1;
  let h=`<div class="card td-card td-hero"><div class="td-hero-t"><span class="td-hero-ic" aria-hidden="true">🏆</span><div><h2>ترتيب المتسابقين</h2><p>الموسم الثامن ١٤٤٨هـ</p></div></div>`;
  if(d.src==='local')h+=`<div class="tabs td-tabs" role="tablist">${[['all','الموسم'],['week','هذا الأسبوع'],['day','اليوم']].map(([k,l])=>`<button role="tab" aria-selected="${RK.tab===k}" data-td-tab="${k}">${l}</button>`).join('')}</div>`;
  else h+=`<p class="small td-snap">آخر تحديث من المشرفين: ${esc(greg.format(new Date(d.at)))} · ${esc(fmtTime(d.at))}</p>`;
  h+='</div>';
  if(adm)h+=`<div class="card td-card td-ctl noprint"><div class="td-hd"><span class="td-hd-ic">🛡️</span><div><h3>تحكّم المشرف</h3><small>${B.pub?'الترتيب ظاهر للمشاركين':'الترتيب مخفي عن المشاركين'}</small></div></div>
    <label for="td-priv" class="td-lab">طريقة عرض الأسماء</label><select id="td-priv" class="td-sel" data-td-board="priv">${Object.entries(PRIV).map(([k,v])=>`<option value="${k}" ${B.priv===k?'selected':''}>${v}</option>`).join('')}</select>
    <div class="row td-btns"><button type="button" class="btn sm gold" data-td-act="rank-img">🖼️ صورة الترتيب</button><button type="button" class="btn sm sec" data-td-act="rank-link">🔗 رابط الترتيب</button><button type="button" class="btn sm sec" data-td-act="kashf">📗 كشف المشرف</button></div>
    <p class="small muted">الترتيب خاص بالمشرفين. شارك «صورة الترتيب» أو «رابط الترتيب» مع المشاركين عند الحاجة. بدون سيرفر يُحسب الترتيب من البيانات المحفوظة في هذا الجهاز.</p></div>`;
  if(sparse){const mine=standings(null).find(r=>r.name===S.currentUser);
    h+=`<div class="card td-card center"><div class="td-lock-ic">🌙</div><h3>سيظهر الترتيب العام هنا</h3><p class="muted">يعلن المشرفون الترتيب بعد كل جولة. استمر في الإجابة كل يوم.</p>${mine&&mine.n?`<div class="stats"><div class="stat"><b>${AR(mine.sc)}</b><span>نقاطي</span></div><div class="stat"><b>${AR(mine.ok)}/${AR(mine.n)}</b><span>إجابات صحيحة</span></div></div>`:''}</div>`;
  }else if(!d.rows.length){h+='<div class="card td-card center"><p class="muted">لا توجد نتائج في هذه الفترة بعد.</p></div>'}
  else{h+=`<div class="card td-card td-board">${podiumHTML(d.rows)}`;
    const me_=d.rows.findIndex(r=>r.me);
    if(me_>=0)h+=`<div class="td-mine"><span>ترتيبي</span><b>${AR(me_+1)}</b><span>من ${AR(d.rows.length)} · ${AR(d.rows[me_].sc)} نقطة</span></div>`;
    h+='<div class="td-list">'+d.rows.slice(3,RK.n).map((r,i)=>`<div class="td-row ${r.me?'me':''}"><span class="td-rk">${AR(i+4)}</span><span class="td-nm">${esc(r.name)}${r.me?' <em class="td-me">أنا</em>':''}${r.g?` <em class="td-gt" title="إجابات ذهبية">✦${AR(r.g)}</em>`:''}</span><span class="td-sc"><b>${AR(r.sc)}</b><small>نقطة</small></span></div>`).join('')+'</div>';
    if(d.rows.length>RK.n)h+=`<button type="button" class="btn sec block" data-td-act="rank-more">عرض المزيد (${AR(d.rows.length-RK.n)})</button>`;
    h+='<p class="small muted td-foot">الترتيب بعدد النقاط (السؤال الذهبي = نقطتان)، وعند التساوي الأقل زمنًا في الإجابات الصحيحة، ثم الأسبق تسجيلًا.</p></div>'}
  if(!sparse)h+=fastHTML(d);
  el.innerHTML=h}
window.rRanking=rRanking;
async function rankImage(){await loadFonts();const d=boardData(),rows=d.rows.slice(0,10),W=1080,H=1350,{c,x}=mk(W,H);
  const g=x.createLinearGradient(0,0,0,H);g.addColorStop(0,'#1F6F8B');g.addColorStop(1,'#0d3f52');x.fillStyle=g;x.fillRect(0,0,W,H);
  x.strokeStyle=goldGrad(x,0,0,W,H);x.lineWidth=8;rr(x,34,34,W-68,H-68,34);x.stroke();x.lineWidth=2;rr(x,52,52,W-104,H-104,24);x.stroke();
  const L=await logoImgs();L.forEach((im,i)=>{const s=110;x.save();x.beginPath();x.arc(i?W-170:170,150,s/2+6,0,7);x.fillStyle='rgba(255,255,255,.95)';x.fill();x.clip();x.drawImage(im,(i?W-170:170)-s/2,150-s/2,s,s);x.restore()});
  T(x,'ترتيب المتسابقين',84,W/2,168,goldGrad(x,300,90,780,190),{fam:FONT_D,wt:'400',maxW:520});T(x,'مسابقة تدبّر — الموسم الثامن ١٤٤٨هـ',36,W/2,226,'#f0e6c8',{fam:FONT_T,wt:'700',maxW:760});
  const med=['#f3d375','#d7dde6','#d79a63'];let y=300;
  rows.forEach((r,i)=>{const h=i<3?104:84;x.fillStyle=i<3?'rgba(255,255,255,.17)':'rgba(255,255,255,.09)';rr(x,96,y,W-192,h-12,24);x.fill();
    if(i<3){x.fillStyle=med[i];x.beginPath();x.arc(W-160,y+(h-12)/2,34,0,7);x.fill();T(x,AR(i+1),40,W-160,y+(h-12)/2+14,'#3a2a05',{fam:FONT_T,wt:'900'})}else T(x,AR(i+1),36,W-160,y+(h-12)/2+13,'#e7c873',{fam:FONT_T,wt:'900'});
    T(x,r.name,i<3?46:40,W-225,y+(h-12)/2+14,'#fff',{fam:FONT_B,wt:'700',align:'right',maxW:560});
    T(x,AR(r.sc)+' نقطة',34,168,y+(h-12)/2+12,'#f6e7b8',{fam:FONT_T,wt:'800',align:'left',maxW:240});y+=h});
  if(!rows.length)T(x,'لا توجد نتائج بعد',44,W/2,640,'#fff',{fam:FONT_T});
  T(x,'قبيلة بني غنمي',32,W/2,H-82,'#e7c873',{fam:FONT_T,wt:'700'});return pngBlob(c)}

/* ───── ٣) شهادة شكر وتقدير ───── */
async function certCanvas(o){await loadFonts();const W=1240,H=1754,{c,x}=mk(W,H),G=goldGrad(x,0,0,W,H),f=o.g==='f';
  const bg=x.createLinearGradient(0,0,0,H);bg.addColorStop(0,'#fffaf0');bg.addColorStop(.5,'#fbf3dc');bg.addColorStop(1,'#f6ebcb');x.fillStyle=bg;x.fillRect(0,0,W,H);
  /* زخرفة خفيفة: نجوم ثمانية متكررة */
  x.save();x.globalAlpha=.06;for(let yy=70;yy<H;yy+=120)for(let xx=(yy/120%2?60:0)+60;xx<W;xx+=120)star8(x,xx,yy,22,9,'#1F6F8B');x.restore();
  const vg=x.createRadialGradient(W/2,H/2,H*.25,W/2,H/2,H*.75);vg.addColorStop(0,'rgba(255,255,255,0)');vg.addColorStop(1,'rgba(184,145,42,.16)');x.fillStyle=vg;x.fillRect(0,0,W,H);
  /* الإطار الذهبي */
  x.strokeStyle=G;x.lineWidth=16;rr(x,44,44,W-88,H-88,30);x.stroke();x.strokeStyle='#1F6F8B';x.lineWidth=4;rr(x,76,76,W-152,H-152,18);x.stroke();x.strokeStyle=G;x.lineWidth=2.5;rr(x,92,92,W-184,H-184,10);x.stroke();
  [[92,92],[W-92,92],[92,H-92],[W-92,H-92]].forEach(([cx,cy])=>{x.fillStyle='#fffaf0';x.beginPath();x.arc(cx,cy,34,0,7);x.fill();x.strokeStyle=G;x.lineWidth=4;x.beginPath();x.arc(cx,cy,34,0,7);x.stroke();star8(x,cx,cy,24,10,G);star8(x,cx,cy,9,4,'#1F6F8B')});
  /* الترويسة: شريط فيروزي بالشعارين */
  const hx=170,hw=W-340,hy=150,hhh=210,hg=x.createLinearGradient(0,hy,0,hy+hhh);hg.addColorStop(0,'#27829f');hg.addColorStop(1,'#175a73');
  x.save();x.shadowColor='rgba(13,63,82,.35)';x.shadowBlur=26;x.shadowOffsetY=10;x.fillStyle=hg;rr(x,hx,hy,hw,hhh,36);x.fill();x.restore();x.strokeStyle=G;x.lineWidth=5;rr(x,hx,hy,hw,hhh,36);x.stroke();
  const L=await logoImgs();L.forEach((im,i)=>{const cx=i?hx+hw-120:hx+120,cy=hy+hhh/2,s=130;x.save();x.fillStyle='#fff';x.beginPath();x.arc(cx,cy,s/2+8,0,7);x.fill();x.strokeStyle=G;x.lineWidth=4;x.stroke();x.beginPath();x.arc(cx,cy,s/2,0,7);x.clip();x.drawImage(im,cx-s/2,cy-s/2,s,s);x.restore()});
  T(x,'مسابقة تدبّر',92,W/2,hy+104,G,{fam:FONT_D,wt:'400',maxW:520,shadow:['rgba(0,0,0,.4)',8,3]});
  T(x,'الموسم الثامن ١٤٤٨ هـ',36,W/2,hy+160,'#f6e7b8',{fam:FONT_T,wt:'700',maxW:470});
  T(x,'بسم الله الرحمن الرحيم',52,W/2,425,'#0d4f5e',{fam:FONT_B,maxW:700});
  /* العنوان بخط الديواني */
  T(x,'شهادة شكر وتقدير',172,W/2,595,G,{fam:FONT_D,wt:'400',maxW:900,shadow:['rgba(120,90,20,.45)',14,5]});
  x.strokeStyle=G;x.lineWidth=3;[[250,560],[W-560,W-250]].forEach(([a,b])=>{x.beginPath();x.moveTo(a,652);x.lineTo(b,652);x.stroke()});star8(x,W/2,652,22,9,G);star8(x,W/2-44,652,8,3,G);star8(x,W/2+44,652,8,3,G);
  T(x,'تتقدّم إدارة المسابقة بخالص الشكر والتقدير إلى',42,W/2,735,'#35505c',{fam:FONT_T,wt:'700',maxW:900});
  /* اللوحة المزخرفة لاسم الفائز */
  const nx=150,ny=775,nw=W-300,nh=170;x.save();x.shadowColor='rgba(184,145,42,.35)';x.shadowBlur=24;x.shadowOffsetY=8;x.fillStyle='#fffdf6';rr(x,nx,ny,nw,nh,40);x.fill();x.restore();x.strokeStyle=G;x.lineWidth=6;rr(x,nx,ny,nw,nh,40);x.stroke();x.strokeStyle='#1F6F8B';x.lineWidth=2;rr(x,nx+16,ny+16,nw-32,nh-32,28);x.stroke();
  T(x,o.name,112,W/2,ny+nh/2+36,'#0d4f5e',{fam:FONT_B,maxW:nw-120,minPx:46});
  /* النص */
  const body=[`وذلك ${f?'لفوزها':'لفوزه'} ${o.prize?'بـ«'+o.prize+'» ':''}في ${o.dayLine||'قرعة مسابقة تدبّر'}${o.ord?'':''}، و${f?'لمشاركتها المتميزة ومواظبتها':'لمشاركته المتميزة ومواظبته'} على الإجابة في مسابقة تدبّر.`,`نسأل الله أن يتقبّل ${f?'منها':'منه'} ويجعل القرآن ربيع ${f?'قلبها':'قلبه'} ونور ${f?'صدرها':'صدره'}، وأن يبارك في ${f?'عملها':'عمله'} وعلمها${f?'':'ه'}.`.replace('وعلمها'+(f?'':'ه'),f?'وعلمها':'وعلمه')];
  x.fillStyle='#2c4350';x.font='700 41px '+FONT_B;x.textAlign='center';let by=1018;body.forEach(p=>{const ls=wrapLines(x,p,W-400);ls.forEach(l=>{x.fillText(l,W/2,by);by+=62});by+=12});
  /* التاريخ */
  T(x,'التاريخ: '+hijriParts(o.at),38,W/2,by+34,'#0d4f5e',{fam:FONT_T,wt:'800',maxW:900});T(x,'الموافق '+gregParts(o.at),34,W/2,by+84,'#6a5a2a',{fam:FONT_T,wt:'700',maxW:900});
  /* الختم والتوقيع */
  const sy=1500;x.save();x.shadowColor='rgba(0,0,0,.25)';x.shadowBlur=18;x.shadowOffsetY=6;x.fillStyle=goldGrad(x,W/2-90,sy-90,W/2+90,sy+90);x.beginPath();x.arc(W/2,sy,84,0,7);x.fill();x.restore();x.strokeStyle='#fff2b8';x.lineWidth=3;x.beginPath();x.arc(W/2,sy,73,0,7);x.stroke();x.strokeStyle='rgba(120,85,10,.6)';x.lineWidth=2;x.beginPath();x.arc(W/2,sy,65,0,7);x.stroke();
  crescent(x,W/2+5,sy+3,42,'#6b4a06');star8(x,W/2-18,sy-20,13,5,'#6b4a06');
  x.strokeStyle='#8a6d1f';x.lineWidth=3;x.beginPath();x.moveTo(W-470,sy+22);x.lineTo(W-190,sy+22);x.stroke();T(x,'المشرفون',52,W-330,sy+82,'#0d4f5e',{fam:FONT_D,wt:'400',maxW:300});T(x,'مسابقة تدبّر',28,W-330,sy+124,'#6a5a2a',{fam:FONT_T,wt:'700',maxW:300});
  x.beginPath();x.moveTo(190,sy+22);x.lineTo(470,sy+22);x.stroke();T(x,'قبيلة بني غنمي',42,330,sy+82,'#0d4f5e',{fam:FONT_D,wt:'400',maxW:300});T(x,'الموسم الثامن ١٤٤٨ هـ',26,330,sy+124,'#6a5a2a',{fam:FONT_T,wt:'700',maxW:300});
  return c}
const isMe=key=>{const u=me();return!!u&&(key===S.currentUser||(u.pid&&key===u.pid))};
function certInfo(id,wi){const v=window.DrawShow&&DrawShow.view(id);if(!v)return null;wi=wi||0;const key=v.wkeys[wi],q=v.qid&&qById(v.qid);
  let name=v.wnames[wi]||pub(key);if(S.users[key])name=fullOf(key);else if(isMe(key))name=fullOf(S.currentUser);
  const D=v.draw||{},prize=(window.tdTitles?tdTitles(D,Math.max(wi+1,(D.winners||[]).length))[wi]:(D.titles||[])[wi])||'';return{key,name,g:DrawShow.gOf(key,v.draw),prize,dayLine:D.kind==='final'?'القرعة الختامية لمسابقة تدبّر':D.special?(tdDrawDay(q)?'القرعة الخاصة — '+tdDrawDay(q):'القرعة الخاصة لمسابقة تدبّر'):(tdDrawDay(q)||'قرعة مسابقة تدبّر'),at:v.at}}
window.tdCanCert=(v,wi)=>{if(!v)return false;if(v.draw&&v.draw.test)return false;return ADM()};
async function openCert(o){const el=sheet('td-sheet-cert','<div class="td-sh-hd"><span class="td-sh-ic">🎓</span><h3>شهادة شكر وتقدير</h3></div><div class="td-cert-box"><div class="td-spin">جارٍ تجهيز الشهادة…</div></div>','td-cert-sheet');
  try{const cv=await certCanvas(o),blob=await pngBlob(cv),url=URL.createObjectURL(blob),nm='tadabbur-certificate-'+slug(o.name)+'.png';
    const link=siteUrl().replace(/#.*$/,'')+'#tdcert?c='+b64u({n:o.name,g:o.g,d:o.dayLine,a:o.at,p:o.prize||''});
    el.querySelector('.td-cert-box').innerHTML=`<img class="td-cert-img" src="${url}" alt="شهادة شكر وتقدير لـ ${esc(o.name)}" width="1240" height="1754"><div class="td-cert-act"><button type="button" class="btn gold" data-td-cert="dl">⬇️ تحميل الصورة (PNG)</button><button type="button" class="btn" data-td-cert="share">📤 مشاركة</button>${ADM()?'<button type="button" class="btn sm sec" data-td-cert="link">🔗 نسخ رابط الشهادة للفائز</button>':''}</div><p class="small muted center">على الآيفون: «مشاركة» ثم «حفظ الصورة» أو «حفظ في الملفات».</p>`;
    el.__cert={blob,nm,link,o};el.querySelector('.td-cert-act').addEventListener('click',async e=>{const b=e.target.closest('[data-td-cert]');if(!b)return;const k=b.dataset.tdCert;
      if(k==='dl'){const r=await saveBlob(blob,nm,{share:false});toast('بدأ تحميل الشهادة')}else if(k==='share'){const r=await saveBlob(blob,nm,{share:true,title:'شهادة شكر وتقدير — مسابقة تدبّر'});if(r==='download')toast('بدأ تحميل الشهادة')}
      else if(k==='link'){try{await navigator.clipboard.writeText(link);toast('نُسخ رابط الشهادة، أرسله للفائز')}catch(er){if(navigator.share)navigator.share({url:link,title:'شهادة شكر وتقدير'}).catch(()=>{});else prompt('انسخ الرابط',link)}}})}
  catch(e){console.error(e);el.querySelector('.td-cert-box').innerHTML='<p class="center">تعذّر إنشاء الشهادة.</p>'}}
window.tdCert=(id,wi)=>{const o=certInfo(id,wi);if(!o)return toast('تعذّر العثور على القرعة');openCert(o)};
window.tdCertFor=openCert;
function rCertPage(){const el=$('tdcert');const m=/[?&]c=([^&]+)/.exec(location.hash||'');let o=null;if(m)try{const j=unb64u(m[1]);o={name:String(j.n||'').slice(0,80),g:j.g,dayLine:String(j.d||'').slice(0,80),prize:String(j.p||'').slice(0,60),at:+j.a||now()}}catch(e){}
  if(!o||!o.name){el.innerHTML='<div class="card td-card center"><p class="muted">رابط الشهادة غير صالح.</p></div>';return}
  el.innerHTML=`<div class="card td-card center"><div class="td-hd" style="justify-content:center"><span class="td-hd-ic">🎓</span><div><h2 style="margin:0">شهادة شكر وتقدير</h2><small>${esc(o.name)}</small></div></div><div class="td-cert-box"><div class="td-spin">جارٍ تجهيز الشهادة…</div></div></div>`;
  certCanvas(o).then(pngBlob).then(blob=>{const url=URL.createObjectURL(blob),nm='tadabbur-certificate-'+slug(o.name)+'.png';const b=el.querySelector('.td-cert-box');b.innerHTML=`<img class="td-cert-img" src="${url}" alt="الشهادة" width="1240" height="1754"><div class="td-cert-act"><button type="button" class="btn gold" data-k="dl">⬇️ تحميل الصورة</button><button type="button" class="btn" data-k="sh">📤 مشاركة</button></div>`;b.querySelector('[data-k=dl]').onclick=()=>saveBlob(blob,nm,{share:false});b.querySelector('[data-k=sh]').onclick=async()=>{if(await saveBlob(blob,nm,{share:true})==='download')toast('بدأ التحميل')}})}

/* ───── ٤) سلسلة الأيام: بطاقة + احتفال هادئ ───── */
function miniBadges(best,cur){return MS.map(m=>{const on=best>=m.n;return`<div class="td-mb ${on?'on':''}" title="${m.t}">${on?flameSVG(m.c,46,'mb'+m.n):`<span class="td-mb-lock">🔒</span>`}<b>${AR(m.n)}</b><small>${on?m.t:'يوم'}</small></div>`}).join('')}
function streakCard(u,{compact}={}){const s=tdStreak(u),tier=msTier(Math.max(s.cur,0)),nx=msNext(s.cur),prev=tier?tier.n:0,pct=nx?Math.round((s.cur-prev)/(nx.n-prev)*100):100;
  return`<div class="card td-card td-streak ${s.cur?'on':''}"><div class="td-st-top"><div class="td-st-badge">${flameSVG(tier?tier.c:['#c9d3da','#7e8e99'],92,'sb',!!s.cur)}</div><div class="td-st-tx"><small>سلسلة الأيام</small><div class="td-st-n"><b>${AR(s.cur)}</b><span>${s.cur===1?'يوم':s.cur===2?'يومان':s.cur<=10?'أيام':'يومًا'} متتالية</span></div><div class="td-st-sub">${tier?`وسام «${tier.t}»`:'ابدأ سلسلتك بإجابة اليوم'} · أفضل سلسلة <b>${AR(s.best)}</b></div></div></div>
  ${nx?`<div class="td-st-bar" role="progressbar" aria-valuemin="0" aria-valuemax="${nx.n}" aria-valuenow="${s.cur}"><i style="width:${pct}%"></i></div><p class="small td-st-next">باقي <b>${AR(nx.n-s.cur)}</b> ${nx.n-s.cur<=2?(nx.n-s.cur===1?'يوم':'يومان'):'أيام'} على وسام «${nx.t}»</p>`:'<p class="small td-st-next">ما شاء الله، أكملت السلسلة الكاملة 👑</p>'}
  ${s.pending?'<p class="td-st-warn">🔥 أجب على سؤال اليوم قبل إغلاقه لتحافظ على سلسلتك.</p>':''}
  ${compact?'':`<div class="td-mbs">${miniBadges(s.best,s.cur)}</div>`}</div>`}
function celebrate(m,n){if(document.getElementById('td-cel')||(window.DrawShow&&DrawShow.isBusy()))return;const el=document.createElement('div');el.id='td-cel';el.setAttribute('role','dialog');el.setAttribute('aria-modal','true');
  const sp=reduced()?'':Array.from({length:22},(_,i)=>`<i style="--x:${(i*37+9)%100}%;--d:${(i%7)*.35}s;--s:${6+(i%4)*3}px"></i>`).join('');
  el.innerHTML=`<div class="td-cel-bg"></div><div class="td-cel-sp">${sp}</div><div class="td-cel-box"><div class="td-cel-badge">${flameSVG(m.c,150,'cel',true)}</div><h3>ما شاء الله!</h3><p><b>${AR(n)}</b> ${n<=10?'أيام':'يومًا'} متواصلة</p><p class="td-cel-t">وسام «${m.t}»</p><button type="button" class="btn gold" data-tdx>أكمل بإذن الله</button></div>`;
  el.addEventListener('click',e=>{if(e.target.closest('[data-tdx]')||e.target.classList.contains('td-cel-bg')){el.classList.remove('on');setTimeout(()=>el.remove(),350)}});document.body.appendChild(el);requestAnimationFrame(()=>el.classList.add('on'));try{if(navigator.vibrate&&!reduced()&&navigator.userActivation&&navigator.userActivation.hasBeenActive)navigator.vibrate([25,40,25])}catch(e){}}
function streakCheck(){if(!ADM())return;const u=me();if(!u)return;const s=tdStreak(u),key=K.ms+hh(S.currentUser),seen=+LS.g(key)||0;let hit=null;MS.forEach(m=>{if(s.cur>=m.n&&m.n>seen)hit=m});
  if(hit){LS.s(key,String(hit.n));setTimeout(()=>celebrate(hit,s.cur),700)}}
window.tdStreak=tdStreak;window.tdCelebrate=celebrate;

/* ───── الصفحة الرئيسية: سلسلة + اختصارات (لا تكرّر ما فيها) ───── */
function goldBanner(q){return`<div class="td-gold-banner" role="note"><span class="td-gb-orn" aria-hidden="true">✦</span><div><b>السؤال الذهبي ✦</b><small>إجابتك الصحيحة اليوم تُحسب مرتين: نقطتان في الترتيب وفرصتان في القرعة</small></div><span class="td-gb-orn" aria-hidden="true">✦</span></div>`}
function homeExtras(){const host=$('home');if(!host)return;host.querySelectorAll('.td-hx').forEach(n=>n.remove());
  const ntfB=host.querySelector('[data-act=ntf]');if(ntfB){const on=typeof ntfOn==='function'&&ntfOn();ntfB.textContent=on?'🔔 تذكيراتي (مفعّلة)':'🔔 تذكيراتي قبل القرعة'}
  if(!ADM())return;
  const cards=[...host.querySelectorAll(':scope > .card')];
  const q=currentQ();if(q&&goldShown(q)){const qc=cards.find(c=>/سؤال اليوم/.test((c.querySelector('h3')||{}).textContent||''));if(qc&&!qc.querySelector('.td-gold-banner')){qc.classList.add('td-gold-card');qc.insertAdjacentHTML('afterbegin',goldBanner(q))}}
  const tmp=document.createElement('div');tmp.className='td-hx';
  tmp.innerHTML=`<div class="card td-card td-quick"><div class="td-q-grid"><a class="td-q gold" href="#tdhub"><span>🛠️</span><b>أدوات الموسم</b></a><button type="button" class="td-q" data-td-act="rem"><span>🔔</span><b>التذكيرات</b></button></div></div>`;
  if(cards[0])cards[0].after(tmp);else host.appendChild(tmp)}
function certMine(){const w=(typeof myWins==='function'?myWins():[]).filter(x=>!x.test);if(!w.length)return toast('لا توجد شهادة بعد');const d=w[w.length-1];const v=window.DrawShow&&DrawShow.view(d.id);const wi=v?Math.max(0,v.wkeys.findIndex(isMe)):0;
  if(v)return tdCert(d.id,wi);const q=d.qid&&qById(d.qid);openCert({name:fullOf(S.currentUser),g:genderOf(me())||'n',dayLine:tdDrawDay(q)||'قرعة مسابقة تدبّر',at:d.at||now()})}

/* ───── أسرع إجابة + ذهبي في صفحة السؤال ───── */
function questionExtras(){const host=$('question'),q=currentQ();if(!host||!q||!me()||!ADM())return;const card=host.querySelector('.card');if(!card)return;
  if(goldShown(q)&&qStatus(q)!=='soon'){card.classList.add('td-gold-card');if(!card.querySelector('.td-gold-banner'))card.insertAdjacentHTML('afterbegin',goldBanner(q))}
  const a=myAns(q);if(!a||a.dup||a.legacy)return;const ms=tdMs(a,q),rev=revealed(q),fl=rev?fastestFor(q,200):[],rk=fl.findIndex(r=>r.key===S.currentUser);
  let h=`<div class="card td-card td-mytime"><div class="td-hd"><span class="td-hd-ic">⏱️</span><div><h3>زمن إجابتك</h3><small>من فتح السؤال حتى إرسالك</small></div></div><div class="td-bigtime">${tdDur(ms)}</div>`;
  if(rev&&rk>=0)h+=`<p class="td-fr-note">${rk===0?'⚡ أنت <b>الأسرع</b> في الإجابة الصحيحة اليوم!':'ترتيبك بين أسرع الإجابات الصحيحة: <b>'+AR(rk+1)+'</b> من '+AR(fl.length)}</p>`;
  else if(!rev)h+='<p class="small muted">تظهر قائمة «أسرع إجابة صحيحة» بعد إغلاق السؤال.</p>';
  if(isGold(q)&&goldShown(q))h+='<p class="td-gold-note">✦ سؤال ذهبي: إن كانت إجابتك صحيحة تُحتسب مرتين.</p>';
  h+='</div>';const rc=$('answer-result');(host.querySelector('.card')).insertAdjacentHTML('afterend',h);
  if(rev){const top=fastestFor(q,10);if(top.length){const box=document.createElement('div');box.innerHTML=fastHTML({src:'local',qs:null,fq:q,fast:{q:qLabel(q),gold:isGold(q),rows:top.map(r=>({name:dispName(r.key),ms:r.ms,me:r.key===S.currentUser}))}});host.querySelector('.td-mytime').after(box.firstChild)}}
  setTimeout(streakCheck,500)}

/* ───── ٦) ملخص نهاية الموسم ───── */
const VERSES=[['﴿كِتَابٌ أَنزَلْنَاهُ إِلَيْكَ مُبَارَكٌ لِّيَدَّبَّرُوا آيَاتِهِ وَلِيَتَذَكَّرَ أُولُو الْأَلْبَابِ﴾','سورة ص — الآية ٢٩'],['﴿وَقُل رَّبِّ زِدْنِي عِلْمًا﴾','سورة طه — الآية ١١٤'],['﴿وَلَقَدْ يَسَّرْنَا الْقُرْآنَ لِلذِّكْرِ فَهَلْ مِن مُّدَّكِرٍ﴾','سورة القمر — الآية ١٧']];
const sumAvailable=()=>ADM();
function sumData(key){const u=S.users[key]||{},all=standings(null),mine=all.find(r=>r.name===key)||{rank:0,sc:0,ok:0,n:0},s=tdStreak(u);
  return{key,name:dispName(key,'fl'),n:mine.n||0,ok:mine.ok||0,sc:mine.sc||0,best:s.best,rank:mine.rank||0,total:all.filter(r=>r.n>0).length||all.length,qs:S.questions.filter(q=>qDate(q)&&qDate(q)<=today()).length}}
async function sumCanvas(d){await loadFonts();const W=1080,H=1350,{c,x}=mk(W,H),G=goldGrad(x,0,0,W,H),v=VERSES[parseInt(hh(d.key),16)%VERSES.length];
  const g=x.createLinearGradient(0,0,W,H);g.addColorStop(0,'#2a86a3');g.addColorStop(.55,'#1F6F8B');g.addColorStop(1,'#0c3d50');x.fillStyle=g;x.fillRect(0,0,W,H);
  x.save();x.globalAlpha=.07;for(let yy=60;yy<H;yy+=110)for(let xx=(yy/110%2?55:0)+55;xx<W;xx+=110)star8(x,xx,yy,20,8,'#fff');x.restore();
  x.strokeStyle=G;x.lineWidth=9;rr(x,34,34,W-68,H-68,38);x.stroke();x.lineWidth=2;rr(x,54,54,W-108,H-108,26);x.stroke();
  const L=await logoImgs();L.forEach((im,i)=>{const cx=i?W-165:165,s=104;x.save();x.fillStyle='#fff';x.beginPath();x.arc(cx,160,s/2+6,0,7);x.fill();x.beginPath();x.arc(cx,160,s/2,0,7);x.clip();x.drawImage(im,cx-s/2,160-s/2,s,s);x.restore()});
  crescent(x,W/2+8,116,34,G);T(x,'رحلتي مع تدبّر',104,W/2,236,G,{fam:FONT_D,wt:'400',maxW:620,shadow:['rgba(0,0,0,.35)',10,4]});T(x,'ملخص الموسم الثامن ١٤٤٨ هـ',36,W/2,290,'#f0e6c8',{fam:FONT_T,wt:'700',maxW:700});
  x.fillStyle='rgba(255,255,255,.1)';rr(x,110,330,W-220,128,34);x.fill();x.strokeStyle='rgba(231,200,115,.8)';x.lineWidth=2;rr(x,110,330,W-220,128,34);x.stroke();T(x,d.name,84,W/2,418,'#fff',{fam:FONT_B,maxW:W-300,minPx:44});
  const tiles=[['أجبتُ على',AR(d.n),'سؤالًا'],['إجاباتي الصحيحة',AR(d.ok),d.n?'بنسبة '+AR(Math.round(d.ok/d.n*100))+'٪':'—'],['أفضل سلسلة',AR(d.best),d.best===1?'يوم متتالٍ':'أيام متتالية'],['ترتيبي',AR(d.rank||'—'),d.rank?'من '+AR(d.total):'—']];
  tiles.forEach((t,i)=>{const col=i%2,row=Math.floor(i/2),tw=430,th=232,tx=col?W-110-tw:110,ty=500+row*(th+26);const gg=x.createLinearGradient(0,ty,0,ty+th);gg.addColorStop(0,'rgba(255,255,255,.2)');gg.addColorStop(1,'rgba(255,255,255,.07)');x.fillStyle=gg;rr(x,tx,ty,tw,th,34);x.fill();x.strokeStyle=G;x.lineWidth=3;rr(x,tx,ty,tw,th,34);x.stroke();
    T(x,t[0],34,tx+tw/2,ty+56,'#f6e7b8',{fam:FONT_T,wt:'800',maxW:tw-50});T(x,t[1],108,tx+tw/2,ty+160,'#fff',{fam:FONT_T,wt:'900',maxW:tw-60});T(x,t[2],32,tx+tw/2,ty+208,'#cfe7ef',{fam:FONT_T,wt:'700',maxW:tw-50})});
  x.fillStyle='rgba(7,30,42,.45)';rr(x,110,1020,W-220,142,34);x.fill();x.strokeStyle='rgba(231,200,115,.7)';x.lineWidth=2;rr(x,110,1020,W-220,142,34);x.stroke();
  x.font='700 40px '+FONT_B;x.textAlign='center';x.fillStyle='#fff';const ls=wrapLines(x,v[0],W-300);ls.slice(0,2).forEach((l,i)=>x.fillText(l,W/2,1078+i*56-(ls.length>1?6:-10)));T(x,v[1],26,W/2,1141,'#e7c873',{fam:FONT_T,wt:'700'});
  T(x,'تقبّل الله منا ومنكم صالح الأعمال',44,W/2,1224,'#f6e7b8',{fam:FONT_B,maxW:W-200});T(x,'قبيلة بني غنمي · مسابقة تدبّر',28,W/2,H-72,'rgba(255,255,255,.75)',{fam:FONT_T,wt:'700'});return c}
const SUM={key:null};
async function rSummary(){const el=$('tdsum'),u=me(),adm=ADM();
  if(!gateStaff(el,'ملخص الموسم'))return;
  if(!adm){el.innerHTML='<div class="card td-card center"><p class="muted">سجّل مشاركتك أولًا لعرض ملخصك.</p><a class="btn" href="#question">التسجيل</a></div>';return}
  const keys=Object.keys(S.users);if(!SUM.key||!S.users[SUM.key])SUM.key=S.currentUser&&S.users[S.currentUser]?S.currentUser:(standings(null)[0]||{}).name||keys[0];
  if(!adm)SUM.key=S.currentUser;if(!SUM.key){el.innerHTML='<div class="card td-card center"><p class="muted">لا توجد مشاركات لمعاينة الملخص.</p></div>';return}
  el.innerHTML=`<div class="card td-card center td-sum"><div class="td-hd" style="justify-content:center"><span class="td-hd-ic">🌙</span><div><h2 style="margin:0">ملخصك الموسمي</h2><small>${adm&&!seasonEnded()&&!TD().sum.on?'معاينة للمشرفين — يظهر للمشاركين بعد نهاية الموسم أو عند تفعيله':'بطاقة جاهزة للحفظ والمشاركة'}</small></div></div>
    ${adm?`<label for="td-sum-u" class="td-lab">المشارك</label><select id="td-sum-u" class="td-sel">${standings(null).map(r=>`<option value="${esc(r.name)}" ${r.name===SUM.key?'selected':''}>${esc(fullOf(r.name))}</option>`).join('')}</select>`:''}
    <div class="td-cert-box"><div class="td-spin">جارٍ تجهيز البطاقة…</div></div></div>`;
  const cv=await sumCanvas(sumData(SUM.key)),blob=await pngBlob(cv),url=URL.createObjectURL(blob),nm='tadabbur-summary-'+slug(fullOf(SUM.key))+'.png',b=el.querySelector('.td-cert-box');if(!b)return;
  b.innerHTML=`<img class="td-sum-img" src="${url}" alt="ملخص الموسم" width="1080" height="1350"><div class="td-cert-act"><button type="button" class="btn gold" data-k="dl">⬇️ تحميل الصورة</button><button type="button" class="btn" data-k="sh">📤 مشاركة</button></div>${adm?`<label class="td-sw"><span><b>إظهار الملخص للمشاركين الآن</b><small>وإلا يظهر تلقائيًا بعد انتهاء الموسم</small></span><input type="checkbox" data-td-sum ${TD().sum.on?'checked':''}><i></i></label>`:''}`;
  b.querySelector('[data-k=dl]').onclick=()=>saveBlob(blob,nm,{share:false});b.querySelector('[data-k=sh]').onclick=async()=>{if(await saveBlob(blob,nm,{share:true,title:'ملخصي في مسابقة تدبّر'})==='download')toast('بدأ التحميل')}}

/* ───── ٥) إحصائيات المشرف (رسوم SVG) ───── */
const SX=(n,l)=>n==null?0:n;
function sortedQs(){return S.questions.filter(q=>qDate(q)&&qDate(q)<=today()).sort((a,b)=>(qDate(a)||'').localeCompare(qDate(b)||''))}
function qStats(q){let n=0,ok=0;Object.values(S.users).forEach(u=>(u.answers||[]).forEach(a=>{if(a.qid===q.id&&!a.dup){n++;if(a.correct)ok++}}));return{q,n,ok}}
function barChart(rows,{w=340,h=190,color='g',fmt=v=>AR(v),max}={}){const p={l:12,r:12,t:26,b:34},iw=w-p.l-p.r,ih=h-p.t-p.b,M=max||Math.max(1,...rows.map(r=>r.v)),bw=Math.min(26,iw/rows.length*.66),st=iw/rows.length;
  const gid='bg'+Math.random().toString(36).slice(2,6);
  return`<svg class="td-svg" viewBox="0 0 ${w} ${h}" role="img" aria-label="رسم بياني"><defs><linearGradient id="${gid}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#f3dc8f"/><stop offset="1" stop-color="#b8912a"/></linearGradient></defs>
  ${[0,.5,1].map(f=>`<line x1="${p.l}" x2="${w-p.r}" y1="${p.t+ih*(1-f)}" y2="${p.t+ih*(1-f)}" class="td-grid"/>`).join('')}
  ${rows.map((r,i)=>{const x=w-p.r-st*(i+1)+(st-bw)/2,bh=Math.max(2,ih*r.v/M),y=p.t+ih-bh;return`<g><rect class="td-bar" style="--i:${i}" x="${x}" y="${y}" width="${bw}" height="${bh}" rx="5" fill="url(#${gid})"/>${rows.length<=16||i%2===0?`<text x="${x+bw/2}" y="${y-6}" class="td-bv">${fmt(r.v)}</text>`:''}<text x="${x+bw/2}" y="${h-14}" class="td-bl">${esc(r.l)}</text></g>`}).join('')}</svg>`}
function lineChart(rows,{w=340,h=190}={}){const p={l:30,r:14,t:20,b:34},iw=w-p.l-p.r,ih=h-p.t-p.b,n=rows.length,gid='lg'+Math.random().toString(36).slice(2,6);
  if(!n)return'<p class="muted small center">لا بيانات بعد</p>';const X=i=>n===1?w-p.r-iw/2:w-p.r-iw*i/(n-1),Y=v=>p.t+ih*(1-v/100);
  const pts=rows.map((r,i)=>[X(i),Y(r.v)]),path=pts.map((q,i)=>(i?'L':'M')+q[0].toFixed(1)+' '+q[1].toFixed(1)).join(' ');
  return`<svg class="td-svg" viewBox="0 0 ${w} ${h}" role="img" aria-label="نسبة الصحة"><defs><linearGradient id="${gid}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#1F6F8B" stop-opacity=".45"/><stop offset="1" stop-color="#1F6F8B" stop-opacity="0"/></linearGradient></defs>
  ${[0,50,100].map(v=>`<line x1="${p.l}" x2="${w-p.r}" y1="${Y(v)}" y2="${Y(v)}" class="td-grid"/><text x="${p.l-6}" y="${Y(v)+4}" class="td-ax">${AR(v)}٪</text>`).join('')}
  <path d="${path} L${pts[n-1][0]} ${p.t+ih} L${pts[0][0]} ${p.t+ih}Z" fill="url(#${gid})"/><path d="${path}" class="td-line"/>
  ${pts.map((q,i)=>`<circle cx="${q[0]}" cy="${q[1]}" r="4.5" class="td-dot ${rows[i].gold?'gold':''}"/>${n<=14||i%3===0?`<text x="${q[0]}" y="${q[1]-10}" class="td-bv">${AR(rows[i].v)}</text>`:''}<text x="${q[0]}" y="${h-14}" class="td-bl">${esc(rows[i].l)}</text>`).join('')}</svg>`}
function donut(parts){const tot=parts.reduce((s,p)=>s+p.v,0)||1,R_=52,C=2*Math.PI*R_;let off=0;
  const arcs=parts.map(p=>{const len=C*p.v/tot,el=`<circle r="${R_}" cx="70" cy="70" fill="none" stroke="${p.c}" stroke-width="22" stroke-dasharray="${len} ${C-len}" stroke-dashoffset="${-off}" transform="rotate(-90 70 70)" class="td-arc"/>`;off+=len;return el}).join('');
  return`<div class="td-donut"><svg viewBox="0 0 140 140" role="img" aria-label="توزيع الجنس"><circle r="${R_}" cx="70" cy="70" fill="none" stroke="rgba(128,150,160,.18)" stroke-width="22"/>${arcs}<text x="70" y="68" class="td-dn">${AR(tot===1&&!parts[0].v?0:parts.reduce((s,p)=>s+p.v,0))}</text><text x="70" y="88" class="td-dl">مشارك</text></svg><ul>${parts.map(p=>`<li><i style="background:${p.c}"></i>${p.t}<b>${AR(p.v)}</b><small>${AR(Math.round(p.v/tot*100))}٪</small></li>`).join('')}</ul></div>`}
function rTdStats(){const el=$('tdstats');if(!ADM()){el.innerHTML='';return}
  const users=Object.entries(S.users),qs=sortedQs(),qst=qs.map(qStats),tot=qst.reduce((s,r)=>s+r.n,0),okT=qst.reduce((s,r)=>s+r.ok,0),draws=S.draws.filter(d=>!d.test).length+(((S.pub||{}).draws||[]).length&&!S.draws.length?((S.pub||{}).draws||[]).length:0);
  const lab=q=>q.day?AR(q.day):AR(qs.indexOf(q)+1);const g={m:0,f:0,n:0};users.forEach(([k,u])=>g[genderOf(u)||'n']++);
  const strk=users.map(([k,u])=>({k,...tdStreak(u)})).filter(r=>r.best>0).sort((a,b)=>b.best-a.best||b.cur-a.cur).slice(0,8);
  const city={};users.forEach(([k,u])=>{const c=(u.city||'').trim();if(c)city[c]=(city[c]||0)+1});const cities=Object.entries(city).sort((a,b)=>b[1]-a[1]).slice(0,5),cm=Math.max(1,...cities.map(c=>c[1]));
  const golds=S.questions.filter(isGold).length;
  el.innerHTML=`<div class="card td-card td-hero"><div class="td-hero-t"><span class="td-hero-ic">📊</span><div><h2>إحصائيات المشرف</h2><p>نظرة شاملة على المسابقة — الموسم الثامن</p></div></div><div class="row td-btns noprint"><button type="button" class="btn sm gold" data-td-act="kashf">📗 كشف المشرف</button><button type="button" class="btn sm sec" data-tdcall="print">🖨️ طباعة</button></div></div>
  <div class="td-kpis"><div class="td-kpi"><span>👥</span><b>${AR(users.length)}</b><small>مشارك</small></div><div class="td-kpi"><span>📝</span><b>${AR(tot)}</b><small>إجابة</small></div><div class="td-kpi"><span>🎯</span><b>${AR(tot?Math.round(okT/tot*100):0)}٪</b><small>نسبة الصحة</small></div><div class="td-kpi"><span>📅</span><b>${AR(qs.length)}</b><small>سؤال منشور</small></div><div class="td-kpi"><span>🎁</span><b>${AR(draws)}</b><small>قرعة</small></div><div class="td-kpi gold"><span>✦</span><b>${AR(golds)}</b><small>سؤال ذهبي</small></div></div>
  <div class="card td-card"><div class="td-hd"><span class="td-hd-ic">📈</span><div><h3>المشاركون كل يوم</h3><small>عدد من أجاب على كل سؤال</small></div></div>${qst.length?barChart(qst.map(r=>({v:r.n,l:lab(r.q)}))):'<p class="muted center small">لا أسئلة منشورة بعد.</p>'}</div>
  <div class="card td-card"><div class="td-hd"><span class="td-hd-ic">🎯</span><div><h3>نسبة الإجابات الصحيحة</h3><small>لكل سؤال (النقطة الذهبية = سؤال ذهبي)</small></div></div>${lineChart(qst.filter(r=>r.n).map(r=>({v:Math.round(r.ok/r.n*100),l:lab(r.q),gold:isGold(r.q)})))}</div>
  <div class="card td-card"><div class="td-hd"><span class="td-hd-ic">🧑‍🤝‍🧑</span><div><h3>الذكور والإناث</h3><small>حسب ما سُجّل في التسجيل</small></div></div>${donut([{t:'ذكور',v:g.m,c:'#1F6F8B'},{t:'إناث',v:g.f,c:'#d4af37'},{t:'غير محدد',v:g.n,c:'#9aa9b2'}])}</div>
  <div class="card td-card"><div class="td-hd"><span class="td-hd-ic">🔥</span><div><h3>أعلى السلاسل</h3><small>أطول أيام متتالية</small></div></div>${strk.length?'<ol class="td-fl">'+strk.map((r,i)=>`<li class="${i===0?'first':''}"><span class="td-fr">${AR(i+1)}</span><span class="td-fn">${esc(fullOf(r.k))}</span><span class="td-ft">🔥 ${AR(r.best)} ${r.best>10?'يومًا':'أيام'}</span></li>`).join('')+'</ol>':'<p class="muted center small">لا سلاسل بعد.</p>'}</div>
  ${cities.length?`<div class="card td-card"><div class="td-hd"><span class="td-hd-ic">📍</span><div><h3>المدن الأكثر مشاركة</h3></div></div>${cities.map(([c,n])=>`<div class="td-hbar"><span>${esc(c)}</span><i><u style="width:${Math.round(n/cm*100)}%"></u></i><b>${AR(n)}</b></div>`).join('')}</div>`:''}`}

/* ───── ٩) كشف المشرف: Excel منسّق + CSV ───── */
function xcol(i){return colL(i)}
function xlsxStyled(sheets){const XE=t=>xe(t);
  const sheetXml=([name,rows,widths,freezeX],si)=>{const cols=widths.map((w,i)=>`<col min="${i+1}" max="${i+1}" width="${w}" customWidth="1"/>`).join('');
    const body=rows.map((r,ri)=>`<row r="${ri+1}"${ri===0?' ht="34" customHeight="1"':''}>${r.map((c,ci)=>{const ref=xcol(ci)+(ri+1);let v=c,s=ri===0?1:2;if(c&&typeof c==='object'&&!Array.isArray(c)){v=c.v;s=c.s}
      if(ri===0)s=1;if(typeof v==='number'&&isFinite(v))return`<c r="${ref}" s="${s===2?3:s}"><v>${v}</v></c>`;return`<c r="${ref}" s="${s}" t="inlineStr"><is><t xml:space="preserve">${XE(v)}</t></is></c>`}).join('')}</row>`).join('');
    return[`xl/worksheets/sheet${si+1}.xml`,`<?xml version="1.0" encoding="UTF-8" standalone="yes"?><worksheet xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main"><sheetPr><tabColor rgb="FFD4AF37"/></sheetPr><sheetViews><sheetView rightToLeft="1" workbookViewId="0"${si===0?' tabSelected="1"':''}><pane ${freezeX?`xSplit="${freezeX}" `:''}ySplit="1" topLeftCell="${xcol((freezeX||0))}2" activePane="${freezeX?'bottomRight':'bottomLeft'}" state="frozen"/></sheetView></sheetViews><sheetFormatPr defaultRowHeight="22"/><cols>${cols}</cols><sheetData>${body}</sheetData><pageMargins left=".4" right=".4" top=".5" bottom=".5" header=".3" footer=".3"/><pageSetup orientation="landscape" fitToHeight="0"/></worksheet>`]};
  const styles='<?xml version="1.0" encoding="UTF-8" standalone="yes"?><styleSheet xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main"><fonts count="4"><font><sz val="11"/><name val="Arial"/></font><font><b/><sz val="12"/><color rgb="FFFFFFFF"/><name val="Arial"/></font><font><b/><sz val="11"/><color rgb="FF0D4F5E"/><name val="Arial"/></font><font><b/><sz val="11"/><color rgb="FF7A5A00"/><name val="Arial"/></font></fonts><fills count="7"><fill><patternFill patternType="none"/></fill><fill><patternFill patternType="gray125"/></fill><fill><patternFill patternType="solid"><fgColor rgb="FF1F6F8B"/></patternFill></fill><fill><patternFill patternType="solid"><fgColor rgb="FFFFF1C9"/></patternFill></fill><fill><patternFill patternType="solid"><fgColor rgb="FFE3F4E6"/></patternFill></fill><fill><patternFill patternType="solid"><fgColor rgb="FFFDE4E4"/></patternFill></fill><fill><patternFill patternType="solid"><fgColor rgb="FFEAF4F8"/></patternFill></fill></fills><borders count="2"><border><left/><right/><top/><bottom/><diagonal/></border><border><left style="thin"><color rgb="FFD4AF37"/></left><right style="thin"><color rgb="FFD4AF37"/></right><top style="thin"><color rgb="FFD4AF37"/></top><bottom style="thin"><color rgb="FFD4AF37"/></bottom><diagonal/></border></borders><cellStyleXfs count="1"><xf numFmtId="0" fontId="0" fillId="0" borderId="0"/></cellStyleXfs><cellXfs count="9"><xf numFmtId="0" fontId="0" fillId="0" borderId="0" xfId="0"/><xf numFmtId="0" fontId="1" fillId="2" borderId="1" xfId="0" applyFont="1" applyFill="1" applyBorder="1" applyAlignment="1"><alignment horizontal="center" vertical="center" wrapText="1" readingOrder="2"/></xf><xf numFmtId="0" fontId="0" fillId="0" borderId="1" xfId="0" applyBorder="1" applyAlignment="1"><alignment horizontal="right" vertical="center" readingOrder="2"/></xf><xf numFmtId="0" fontId="0" fillId="0" borderId="1" xfId="0" applyBorder="1" applyAlignment="1"><alignment horizontal="center" vertical="center"/></xf><xf numFmtId="0" fontId="0" fillId="4" borderId="1" xfId="0" applyFill="1" applyBorder="1" applyAlignment="1"><alignment horizontal="center" vertical="center" readingOrder="2"/></xf><xf numFmtId="0" fontId="0" fillId="5" borderId="1" xfId="0" applyFill="1" applyBorder="1" applyAlignment="1"><alignment horizontal="center" vertical="center" readingOrder="2"/></xf><xf numFmtId="0" fontId="3" fillId="3" borderId="1" xfId="0" applyFont="1" applyFill="1" applyBorder="1" applyAlignment="1"><alignment horizontal="center" vertical="center"/></xf><xf numFmtId="0" fontId="2" fillId="6" borderId="1" xfId="0" applyFont="1" applyFill="1" applyBorder="1" applyAlignment="1"><alignment horizontal="right" vertical="center" readingOrder="2"/></xf><xf numFmtId="0" fontId="2" fillId="6" borderId="1" xfId="0" applyFont="1" applyFill="1" applyBorder="1" applyAlignment="1"><alignment horizontal="center" vertical="center"/></xf></cellXfs></styleSheet>';
  const files=[["[Content_Types].xml",`<?xml version="1.0" encoding="UTF-8" standalone="yes"?><Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types"><Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/><Default Extension="xml" ContentType="application/xml"/><Override PartName="/xl/workbook.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.sheet.main+xml"/><Override PartName="/xl/styles.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.styles+xml"/>${sheets.map((n,a)=>`<Override PartName="/xl/worksheets/sheet${a+1}.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.worksheet+xml"/>`).join('')}</Types>`],
   ["_rels/.rels",'<?xml version="1.0" encoding="UTF-8" standalone="yes"?><Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships"><Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/officeDocument" Target="xl/workbook.xml"/></Relationships>'],
   ["xl/workbook.xml",`<?xml version="1.0" encoding="UTF-8" standalone="yes"?><workbook xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main" xmlns:r="http://schemas.openxmlformats.org/officeDocument/2006/relationships"><bookViews><workbookView/></bookViews><sheets>${sheets.map(([n],a)=>`<sheet name="${XE(n.replace(/[\[\]:*?\/\\]/g,' ').slice(0,31))}" sheetId="${a+1}" r:id="rId${a+1}"/>`).join('')}</sheets></workbook>`],
   ["xl/_rels/workbook.xml.rels",`<?xml version="1.0" encoding="UTF-8" standalone="yes"?><Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships">${sheets.map((n,a)=>`<Relationship Id="rId${a+1}" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/worksheet" Target="worksheets/sheet${a+1}.xml"/>`).join('')}<Relationship Id="rId${sheets.length+1}" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/styles" Target="styles.xml"/></Relationships>`],
   ["xl/styles.xml",styles],...sheets.map(sheetXml)];return zipStore(files)}
function kashfData(){const qs=S.questions.filter(q=>qDate(q)).sort((a,b)=>(qDate(a)||'').localeCompare(qDate(b)||'')),all=standings(null),rank={};all.forEach(r=>rank[r.name]=r);
  const wins={};const addW=k=>{wins[k]=(wins[k]||0)+1};S.draws.filter(d=>!d.test).forEach(d=>d.winners.forEach(addW));
  ((S.pub||{}).draws||[]).forEach(d=>(d.wp?[].concat(d.wp):[]).forEach(p=>{const k=byPid(p);if(k&&!S.draws.some(x=>x.id===d.id))addW(k)}));
  const dayHd=q=>q.day?'يوم '+q.day:qDate(q),sec=ms=>Math.round(ms/100)/10;
  const hdr=['م','الاسم','الجنس','الجوال','المدينة','الترتيب','عدد الإجابات','الإجابات الصحيحة','النقاط','بونص الذهبي (نقاط إضافية)','إجمالي زمن الصحيحات (ث)','متوسط زمن الإجابة (ث)','أفضل سلسلة (يوم)','فوز بالقرعة',...qs.map(dayHd)];
  const rows=[hdr],det=[['م','الاسم','اليوم','التاريخ','السؤال','الإجابة','صحيحة؟','الزمن من الفتح (ث)','سؤال ذهبي؟','النقاط']];let di=0;
  all.forEach((r,i)=>{const u=S.users[r.name]||{},gd=genderOf(u),tm=[],cells=[];
    qs.forEach(q=>{const a=(u.answers||[]).find(x=>x.qid===q.id&&!x.dup);if(!a){cells.push({v:'—',s:3});return}const ms=tdMs(a,q),ok=!!a.correct,g=isGold(q);tm.push(ms);
      cells.push({v:(ok?'✓ ':'✗ ')+sec(ms)+' ث'+(g&&ok?' ✦':''),s:ok?(g?6:4):5});
      let ans=a.a;if(q.type==='mcq'){const ix=LET.indexOf(a.a);ans=a.a+(ix>=0&&q.opts&&q.opts[ix]?' — '+q.opts[ix]:'')}
      det.push([++di,fullOf(r.name),q.day||'',qDate(q),q.text,ans,{v:ok?'نعم':'لا',s:ok?4:5},sec(ms),{v:g?'ذهبي ✦':'عادي',s:g?6:3},ok?(g?2:1):0])});
    const cor=r.ok,bonus=r.g,tot=(u.answers||[]).filter(a=>a.correct&&!a.dup).reduce((s,a)=>s+tdMs(a,qById(a.qid)),0);
    rows.push([i+1,{v:fullOf(r.name),s:7},gd==='m'?'ذكر':gd==='f'?'أنثى':'—',u.mobile||'',u.city||'',r.rank,r.n,cor,{v:r.sc,s:8},{v:bonus,s:bonus?6:3},sec(tot),tm.length?sec(tm.reduce((a,b)=>a+b,0)/tm.length):'—',tdStreak(u).best,wins[r.name]||0,...cells])});
  const drs=[['اليوم','التاريخ','الفائز','الجنس','عدد الداخلين','سؤال ذهبي؟','وقت القرعة']];
  S.draws.filter(d=>!d.test).sort((a,b)=>a.at-b.at).forEach(d=>{const q=qById(d.qid),k=d.winners[0],u=S.users[k]||{};drs.push([q&&q.day?q.day:'',d.date||(q?qDate(q):''),d.winners.map(fullOf).join('، '),genderOf(u)==='m'?'ذكر':genderOf(u)==='f'?'أنثى':'—',d.n||(d.list?new Set(d.list).size:''),isGold(q)?{v:'ذهبي ✦',s:6}:'عادي',greg.format(new Date(d.at))+' '+fmtTime(d.at)])});
  return{hdr,rows,det,drs,qs,csvRows:rows.map(r=>r.map(c=>c&&typeof c==='object'?c.v:c))}}
function kashfXlsx(){const D=kashfData();return xlsxStyled([['الكشف',D.rows,[6,28,9,14,14,9,10,11,9,14,14,14,11,10,...D.qs.map(()=>14)],2],['تفاصيل الإجابات',D.det,[6,28,8,12,50,28,10,14,12,8],2],['القرعات',D.drs,[8,12,34,9,12,12,26],0]])}
async function kashfExport(kind){if(!ADM())return toast('للمشرفين فقط');const stamp=dkey(now());
  if(kind==='csv'){const D=kashfData(),txt=csv(D.csvRows),blob=new Blob([txt],{type:'text/csv;charset=utf-8'});return saveBlob(blob,'tadabbur-kashf-'+stamp+'.csv',{share:true,title:'كشف المشرف — مسابقة تدبّر'})}
  const blob=kashfXlsx();return saveBlob(new Blob([blob],{type:'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet'}),'tadabbur-kashf-'+stamp+'.xlsx',{share:true,title:'كشف المشرف — مسابقة تدبّر'})}
function kashfSheet(){const el=sheet('td-sheet-kashf',`<div class="td-sh-hd"><span class="td-sh-ic">📗</span><h3>كشف المشرف</h3><p>كل المشاركين: الاسم والجنس وإجابة كل يوم وصحتها وزمنها والنقاط وبونص الذهبي والفوز بالقرعة.</p></div>
  <div class="td-kf"><button type="button" class="btn gold block" data-td-kf="xlsx">📗 Excel (.xlsx) — مشاركة أو حفظ</button><button type="button" class="btn sec block" data-td-kf="csv">📄 نسخة CSV احتياطية</button></div>
  <div class="td-note"><ul><li>على الآيفون تُفتح ورقة المشاركة، اختر «حفظ في الملفات» أو افتح الملف في Excel / Numbers.</li><li>الأسماء وأرقام الجوال تظهر كاملة للمشرفين فقط، فاحفظ الملف في مكان آمن.</li></ul></div>`);return el}
window.tdKashf=kashfSheet;window.tdKashfData=kashfData;window.tdKashfXlsx=kashfXlsx;

/* ───── ١٠) جدولة الأسئلة الثلاثين مرة واحدة ───── */
const SCH={open:null};
const dayHij=n=>{const ms=at(dayDate(n),'12:00');return longDate.format(new Date(ms))};
const dayGreg=n=>greg.format(new Date(at(dayDate(n),'12:00')));
const dayQ=n=>{const l=S.questions.filter(q=>q.day===n&&!q.reserve&&!q.fromFeed);const r=l.filter(q=>!q.fromSeed);const c=r.length?r:l;return c.find(q=>+q.slot===1)||c[0]||S.questions.find(q=>q.day===n)};
function schStatus(q){if(!q||!q.text)return'empty';if(q.type==='order')return'ok';const needOpt=q.type==='mcq',okc=!!String(q.correct||'').trim(),opts=!needOpt||((q.opts||[]).length>=2);return opts&&okc&&q.expl?'ok':opts&&okc?'part':'part'}
const ST={ok:['مكتمل','ok'],part:['ناقص','part'],empty:['فارغ','empty']};
const SCH_TYPES={mcq:'اختيار من متعدد',tf:'صح أو خطأ',fill:'إكمال/كتابة'};
function schDay(n){const q=dayQ(n),st=schStatus(q),[stl,stc]=ST[st],isT=dayDate(n)===today(),past=dayDate(n)<today(),ord=q&&q.type==='order';
  const type=q?q.type:'mcq';
  return`<details class="td-sd ${stc} ${isT?'today':''}" data-n="${n}" ${SCH.open===n?'open':''}><summary><span class="td-sd-n">${AR(n)}</span><span class="td-sd-d"><b>${esc(dayHij(n))}</b><small>${esc(dayGreg(n))}</small></span><span class="td-sd-chips">${isT?'<em class="td-chip now">اليوم</em>':past?'<em class="td-chip past">انقضى</em>':''}${q&&isGold(q)?'<em class="td-chip gold">✦ ذهبي</em>':''}<em class="td-chip ${stc}">${stl}</em></span></summary>
  ${ord?`<p class="small muted">هذا السؤال من نوع «ترتيب»، عدّله من قسم الأسئلة في لوحة الإدارة.</p>`:`<div class="td-sf">
  <label for="sch-${n}-type">نوع السؤال</label><select id="sch-${n}-type" data-sch-type="${n}">${Object.entries(SCH_TYPES).map(([k,v])=>`<option value="${k}" ${type===k?'selected':''}>${v}</option>`).join('')}</select>
  <label for="sch-${n}-ref">المرجع (السورة/الآية)</label><input id="sch-${n}-ref" maxlength="160" value="${esc(q&&q.ref||'')}" placeholder="مثال: البقرة: ٢٥٥">
  <label for="sch-${n}-text">نص السؤال</label><textarea id="sch-${n}-text" rows="2" maxlength="800">${esc(q&&q.text||'')}</textarea>
  <div data-opts-w class="${type==='mcq'?'':'hidden'}"><label for="sch-${n}-opts">الخيارات (سطر لكل خيار: أ ثم ب ثم ج…)</label><textarea id="sch-${n}-opts" rows="3">${esc((q&&q.opts||[]).join('\n'))}</textarea></div>
  <label for="sch-${n}-cor" data-cor-l>${type==='mcq'?'الإجابة الصحيحة (حرف الخيار: أ، ب، ج، د)':type==='tf'?'الإجابة الصحيحة (صح أو خطأ)':'الإجابة الصحيحة (يمكن عدة صيغ مفصولة بـ |)'}</label><input id="sch-${n}-cor" value="${esc(q&&q.correct||'')}">
  <label for="sch-${n}-expl">الشرح / الفائدة (تظهر بعد الإغلاق)</label><textarea id="sch-${n}-expl" rows="2" maxlength="1200">${esc(q&&q.expl||'')}</textarea>
  <label class="td-sw td-sw-gold"><span><b>✦ السؤال الذهبي</b><small>تلقائي يوم الجمعة — الإجابة الصحيحة تُحسب مرتين — مخفي عن المشاركين</small></span><input type="checkbox" id="sch-${n}-gold" ${(q?isGold(q):isFriD(dayDate(n)))?'checked':''}><i></i></label></div>`}</details>`}
function rSched(){const el=$('tdsched');if(!ADM()){el.innerHTML='';return}
  let ok=0,part=0;for(let n=1;n<=30;n++){const s=schStatus(dayQ(n));if(s==='ok')ok++;else if(s==='part')part++}
  el.innerHTML=`<div class="card td-card td-hero"><div class="td-hero-t"><span class="td-hero-ic">📅</span><div><h2>جدولة الأسئلة</h2><p>املأ أسئلة الأيام الثلاثين مرة واحدة؛ كل سؤال يُنشر تلقائيًا في يومه</p></div></div>
   <div class="td-prog"><div class="td-prog-b"><i style="width:${Math.round(ok/30*100)}%"></i></div><div class="td-prog-t"><b>${AR(ok)}</b> مكتمل · <b>${AR(part)}</b> ناقص · <b>${AR(30-ok-part)}</b> فارغ من ${AR(30)}</div></div>
   <div class="row td-btns noprint"><button type="button" class="btn gold" data-td-act="sch-save">💾 حفظ الكل</button><button type="button" class="btn sec" data-td-act="sch-import">📥 استيراد Excel / CSV</button></div>
   <div class="row td-btns noprint"><button type="button" class="btn sm sec" data-td-act="sch-tpl-x">⬇️ قالب Excel</button><button type="button" class="btn sm sec" data-td-act="sch-tpl-c">⬇️ قالب CSV</button><button type="button" class="btn sm sec" data-td-act="sch-fill">⏭️ افتح أول يوم فارغ</button></div>
   <input type="file" id="td-sch-file" accept=".xlsx,.csv,text/csv,application/vnd.openxmlformats-officedocument.spreadsheetml.sheet" hidden><p class="small muted" id="td-sch-msg" role="status"></p></div>
   <div class="td-sch-list">${Array.from({length:30},(_,i)=>schDay(i+1)).join('')}</div>
   <div class="card td-card td-sticky noprint"><button type="button" class="btn gold block" data-td-act="sch-save">💾 حفظ كل الأيام</button></div>`;}
const LETN={'ا':'أ','أ':'أ','ب':'ب','ج':'ج','د':'د','ه':'هـ','هـ':'هـ','و':'و','a':'أ','b':'ب','c':'ج','d':'د','e':'هـ','f':'و','1':'أ','2':'ب','3':'ج','4':'د','5':'هـ','6':'و'};
function readDay(n){const g=id=>{const e=document.getElementById('sch-'+n+'-'+id);return e?e.value.trim():null};const text=g('text');if(text===null)return null;
  const type=g('type')||'mcq';return{type,ref:g('ref')||'',text,opts:(g('opts')||'').split('\n').map(s=>s.trim().replace(/^[أابجدهـو]+\s*[-–\)\.]\s*/,'')).filter(Boolean),correct:g('cor')||'',expl:g('expl')||'',gold:!!(document.getElementById('sch-'+n+'-gold')||{}).checked}}
function schSave(){if(!ADM())return;const errs=[];let saved=0,changed=0;
  for(let n=1;n<=30;n++){const d=readDay(n);if(!d)continue;const ex=dayQ(n);if(!d.text){continue}
    let cor=d.correct;if(d.type==='mcq'){if(d.opts.length<2||d.opts.length>6){errs.push('اليوم '+AR(n)+': أدخل من ٢ إلى ٦ خيارات');continue}cor=cor.replace(/\s/g,'');const lt=LETN[toEn(cor).toLowerCase()]||LETN[cor];if(!lt||LET.indexOf(lt)<0||LET.indexOf(lt)>=d.opts.length){errs.push('اليوم '+AR(n)+': الإجابة الصحيحة يجب أن تكون حرف أحد الخيارات (أ، ب، ج…)');continue}cor=lt}
    else if(d.type==='tf'){if(!['صح','خطأ'].includes(cor)){errs.push('اليوم '+AR(n)+': الإجابة صح أو خطأ');continue}}else if(!cor){errs.push('اليوم '+AR(n)+': اكتب الإجابة الصحيحة');continue}
    const rec={day:n,type:d.type,ref:d.ref,text:d.text,opts:d.type==='mcq'?d.opts:[],correct:cor,expl:d.expl,gold:d.gold};
    if(ex){const before=JSON.stringify([ex.type,ex.ref,ex.text,ex.opts,ex.correct,ex.expl,!!ex.gold]);Object.assign(ex,rec,{u:now()});delete ex.fromSeed;if(ex.raw)delete ex.raw;if(JSON.stringify([ex.type,ex.ref,ex.text,ex.opts,ex.correct,ex.expl,!!ex.gold])!==before)changed++}
    else{S.questions.push({id:'q'+randHex(5),diff:'m',timer:0,...rec,u:now()});changed++}saved++}
  if(changed){try{logA('جدولة الأسئلة','حُفظ '+changed+' يوم')}catch(e){}saveNow()}
  const msg=$('td-sch-msg');rSched();const m2=$('td-sch-msg');if(m2)m2.innerHTML=errs.length?'⚠️ '+errs.map(esc).join('<br>⚠️ '):'';
  toast(errs.length?('حُفظ '+AR(changed)+' وتعذّر '+AR(errs.length)+' — راجع التنبيهات'):('✅ حُفظ '+AR(changed)+' يومًا'+(saved>changed?' (والباقي دون تغيير)':'')));if(errs.length){const f=document.querySelector('.td-sd');}}
/* قوالب وقراءة الملفات */
const TPL_H=['اليوم (١-٣٠)','النوع (اختيار/صح/إكمال)','المرجع','السؤال','الخيارات مفصولة بـ |','الإجابة الصحيحة','الشرح / الفائدة','ذهبي (نعم/لا)','التاريخ (للاطلاع فقط)'];
function tplRows(){const r=[TPL_H];for(let n=1;n<=30;n++){const q=typeof dayQ==='function'?dayQ(n):null;r.push([String(n),q&&q.text?(q.type==='tf'?'صح':q.type==='fill'?'إكمال':'اختيار'):'',q&&q.ref||'',q&&q.text||'',q&&q.type==='mcq'?(q.opts||[]).join('|'):'',q&&q.correct||'',q&&q.expl||'',q&&q.gold?'نعم':'',dayHij(n)+' — '+dayGreg(n)])}return r}
function tplHelp(){return[['تعليمات تعبئة قالب الأسئلة'],['١) املأ ورقة «الأسئلة»: صف لكل يوم من ١ إلى ٣٠. الصفوف الفارغة تُتجاهل ولا تمسح شيئًا.'],['٢) النوع: اختيار / صح / إكمال. في «الاختيار» اكتب الخيارات مفصولة بـ | والإجابة الصحيحة حرف الخيار (أ، ب، ج…).'],['٣) في «صح» اكتب الإجابة: صح أو خطأ. في «الإكمال» يمكن كتابة عدة صيغ مقبولة مفصولة بـ |.'],['٤) ذهبي: اكتب «نعم» ليصبح سؤال ذلك اليوم ذهبيًا (يخفى عن المشاركين حتى يُعرض).'],['٥) عمود «التاريخ» للاطلاع فقط ولا يُقرأ.'],['٦) احفظ الملف ثم استورده من «جدولة الأسئلة»، راجع الأيام ثم اضغط «حفظ الكل».'],[''],['مثال (اختيار)'],['الفاتحة: ٥','ما دلالة تقديم «إِيَّاكَ» على «نَعْبُدُ»؟','الاهتمام فقط|الحصر والاختصاص|الإطالة','ب']]}
function tplXlsx(){return new Blob([xlsxStyled([['الأسئلة',tplRows().map((r,i)=>i?r.map(v=>({v,s:2})):r),[12,22,22,50,44,18,40,14,34],0],['تعليمات وأمثلة',tplHelp().map((r,i)=>i?r.map(v=>({v,s:2})):r),[110,50,44,12],0]])],{type:'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet'})}
async function inflate(u8){const ds=new DecompressionStream('deflate-raw'),w=ds.writable.getWriter();w.write(u8);w.close();return new Uint8Array(await new Response(ds.readable).arrayBuffer())}
async function readXlsxRows(buf){const u8=new Uint8Array(buf),dv=new DataView(buf);let e=u8.length-22;while(e>=0&&dv.getUint32(e,true)!==0x06054b50)e--;if(e<0)throw new Error('zip');
  const cnt=dv.getUint16(e+10,true);let p=dv.getUint32(e+16,true);const files={},td=new TextDecoder();
  for(let i=0;i<cnt;i++){const meth=dv.getUint16(p+10,true),csz=dv.getUint32(p+20,true),nl=dv.getUint16(p+28,true),el=dv.getUint16(p+30,true),cl=dv.getUint16(p+32,true),lo=dv.getUint32(p+42,true),nm=td.decode(u8.subarray(p+46,p+46+nl));p+=46+nl+el+cl;
    const lnl=dv.getUint16(lo+26,true),lel=dv.getUint16(lo+28,true),st=lo+30+lnl+lel,raw=u8.subarray(st,st+csz);if(/^xl\/(sharedStrings|worksheets\/sheet1)\.xml$/.test(nm)||nm==='xl/workbook.xml')files[nm]=td.decode(meth===0?raw:await inflate(raw))}
  const ss=[];if(files['xl/sharedStrings.xml'])for(const m of files['xl/sharedStrings.xml'].matchAll(/<si>([\s\S]*?)<\/si>/g))ss.push([...m[1].matchAll(/<t[^>]*>([\s\S]*?)<\/t>/g)].map(x=>x[1]).join(''));
  const unx=s=>s.replace(/&#x([0-9a-fA-F]+);/g,(m,h)=>String.fromCodePoint(parseInt(h,16))).replace(/&#(\d+);/g,(m,d)=>String.fromCodePoint(+d)).replace(/&lt;/g,'<').replace(/&gt;/g,'>').replace(/&quot;/g,'"').replace(/&apos;/g,"'").replace(/&amp;/g,'&'),sh=files['xl/worksheets/sheet1.xml']||'',rows=[];
  for(const rm of sh.matchAll(/<row[^>]*>([\s\S]*?)<\/row>/g)){const r=[];for(const cm of rm[1].matchAll(/<c ([^>]*?)(?:\/>|>([\s\S]*?)<\/c>)/g)){const at_=cm[1],body=cm[2]||'',ref=/r="([A-Z]+)\d+"/.exec(at_),t=/t="(\w+)"/.exec(at_);let ci=0;for(const ch of ref[1])ci=ci*26+ch.charCodeAt(0)-64;ci--;let v='';
      if(t&&t[1]==='s'){const m=/<v>(\d+)<\/v>/.exec(body);v=m?ss[+m[1]]||'':''}else if(t&&t[1]==='inlineStr'){v=[...body.matchAll(/<t[^>]*>([\s\S]*?)<\/t>/g)].map(x=>x[1]).join('')}else{const m=/<v>([\s\S]*?)<\/v>/.exec(body);v=m?m[1]:''}r[ci]=unx(String(v))}rows.push(r.map(x=>x==null?'':x))}return rows}
function applyRows(rows){const head=rows[0]||[],hasHead=/يوم|day/i.test(head.join(' '));const data=hasHead?rows.slice(1):rows;let n=0,bad=0;
  const TM={اختيار:'mcq',صح:'tf',اكمال:'fill',إكمال:'fill',mcq:'mcq',tf:'tf',fill:'fill'};
  data.forEach(c=>{const day=+toEn(String(c[0]||'').trim())||0;const hasQ=!!(c[3]||'').toString().trim();if(day<1||day>30||!hasQ){if((day<1||day>30)&&c.some(x=>String(x||'').trim())||(day>=1&&day<=30&&!hasQ&&[1,2,4,5,6].some(i=>String(c[i]||'').trim())))bad++;return}
    const t=String(c[1]||'اختيار'),tk=Object.keys(TM).find(k=>t.includes(k)),type=TM[tk]||'mcq',set=(id,v)=>{const e=document.getElementById('sch-'+day+'-'+id);if(e)e.value=v};
    if(!document.getElementById('sch-'+day+'-text')){bad++;return}
    set('type',type);set('ref',String(c[2]||''));set('text',String(c[3]||''));set('opts',String(c[4]||'').split('|').map(s=>s.trim()).filter(Boolean).join('\n'));set('cor',String(c[5]||''));set('expl',String(c[6]||''));
    const gold=document.getElementById('sch-'+day+'-gold');if(gold)gold.checked=/نعم|yes|1|true|ذهب/i.test(String(c[7]||''));
    const d=document.querySelector('.td-sd[data-n="'+day+'"]');if(d){d.classList.add('draft');const o=d.querySelector('[data-opts-w]');if(o)o.classList.toggle('hidden',type!=='mcq')}n++});
  const msg=$('td-sch-msg');if(msg)msg.innerHTML=n?`📥 عُبّئت <b>${AR(n)}</b> يومًا من الملف${bad?' · تُجوهل '+AR(bad)+' سطر غير صالح':''}. راجعها ثم اضغط «حفظ الكل».`:'لم تُقرأ أسئلة صالحة من الملف. استخدم القالب.';toast(n?'عُبّئت '+AR(n)+' يومًا — اضغط حفظ الكل':'لم تُقرأ أسئلة صالحة')}
async function schImport(file){try{let rows;if(/\.xlsx$/i.test(file.name)){if(!('DecompressionStream' in window))return toast('قراءة Excel تحتاج متصفحًا حديثًا (iOS ١٦٫٤+). احفظ الملف بصيغة CSV.');rows=await readXlsxRows(await file.arrayBuffer())}else{let t=await file.text();t=t.replace(/^\uFEFF/,'');rows=parseCSV(t)}applyRows(rows)}catch(e){console.error(e);toast('تعذّرت قراءة الملف. جرّب القالب أو صيغة CSV.')}}
window.tdSchedImport=schImport;window.tdTplXlsx=tplXlsx;

/* ───── ١١) ثيم مراحل رمضان ───── */
const STG={rahma:{n:'الرحمة',t:'العشر الأولى',ic:'🌿'},maghfira:{n:'المغفرة',t:'العشر الوسطى',ic:'🌙'},itq:{n:'العتق من النار',t:'العشر الأواخر',ic:'✨'}};
const STK='tadabbur.td_stage_prev';
function stageNow(){const prev=ADM()?LS.g(STK):null;if(prev&&STG[prev])return prev;const d=ramDay();return d?(d<=10?'rahma':d<=20?'maghfira':'itq'):''}
function applyStage(){const s=stageNow();if((document.body.dataset.stage||'')!==s)document.body.dataset.stage=s;
  let el=document.getElementById('td-stage');
  const host=document.querySelector('#tdhub.section.active .td-hub-hero, #tdhub .td-hub-hero');
  if(!s||!ADM()||!host){if(el)el.remove();return}
  if(!el){el=document.createElement('div');el.id='td-stage';el.setAttribute('role','note')}
  if(el.parentElement!==host)host.appendChild(el);
  const g=STG[s],prev=LS.g(STK)&&LS.g(STK)!=='auto',d=ramDay(),html=`<span class="td-stg-ic" aria-hidden="true">${g.ic}</span><b>${g.t}</b><i>·</i><span>${g.n}</span>${prev?'<em>معاينة</em>':(d?`<small>اليوم ${AR(d)}</small>`:'')}`;if(el.dataset.k!==html){el.dataset.k=html;el.innerHTML=html}}
window.tdStage=applyStage;


/* ───── مركز أدوات المشرف (قسم الإدارة) ───── */
const HUB={tab:'board'};
const HUB_TABS=[
  ['board','🏆','الترتيب'],
  ['fast','⚡','أسرع إجابة'],
  ['streaks','🔥','السلاسل'],
  ['stats','📊','الإحصائيات'],
  ['certs','🎓','الشهادات'],
  ['sum','🌙','ملخص الموسم'],
  ['gold','✦','السؤال الذهبي'],
  ['sched','📅','الجدولة'],
  ['kashf','📗','الكشف'],
  ['stages','🎨','معاينة المراحل'],
  ['rem','🔔','التذكيرات']
];
function gateStaff(el,title){if(!el)return false;if(ADM())return true;el.innerHTML=`<div class="card td-card td-lock center"><div class="td-lock-ic">🔒</div><h2>${title||'للمشرفين فقط'}</h2><p class="muted">هذه الصفحة خاصة بالمشرفين. ادخل من «الإدارة» برقم السر.</p><a class="btn" href="#admin">قسم الإدارة</a></div>`;return false}
function rHub(){const el=$('tdhub');if(!el)return;if(!gateStaff(el,'أدوات الموسم'))return;
  if(!HUB_TABS.some(t=>t[0]===HUB.tab))HUB.tab='board';
  const tabs=HUB_TABS.map(([k,ic,l])=>`<button type="button" role="tab" aria-selected="${HUB.tab===k}" data-td-hub="${k}"><span aria-hidden="true">${ic}</span> ${l}</button>`).join('');
  el.innerHTML=`<div class="card td-card td-hero td-hub-hero"><div class="td-hero-t"><span class="td-hero-ic">🛠️</span><div><h2>أدوات الموسم</h2><p>خاصة بالمشرفين — شارك الصور والروابط مع المشاركين عند الحاجة</p></div></div>
    <div class="td-hub-tabs" role="tablist">${tabs}</div></div><div id="td-hub-body" class="td-hub-body"></div>`;
  fillHub();applyStage()}
function fillHub(){const body=$('td-hub-body');if(!body||!ADM())return;const k=HUB.tab;
  const take=(id,render)=>{const host=$(id);if(!host)return;const keep=host.getAttribute('id');host.setAttribute('id',keep+'-park');const tmp=document.createElement('div');tmp.id=keep;tmp.hidden=true;document.body.appendChild(tmp);try{render();body.replaceChildren(...[...tmp.children])}finally{tmp.remove();host.setAttribute('id',keep)}};
  if(k==='board')return take('ranking',rRanking);
  if(k==='fast'){RK.tab=RK.tab||'all';body.innerHTML=fastHTML(boardData());return}
  if(k==='streaks'){body.innerHTML=hubStreaks();return}
  if(k==='stats')return take('tdstats',rTdStats);
  if(k==='certs'){body.innerHTML=hubCerts();return}
  if(k==='sum')return take('tdsum',()=>{rSummary()});
  if(k==='gold'){body.innerHTML=hubGold();return}
  if(k==='sched')return take('tdsched',rSched);
  if(k==='kashf'){body.innerHTML=`<div class="card td-card"><div class="td-hd"><span class="td-hd-ic">📗</span><div><h3>كشف المشرف</h3><small>ملف Excel منسّق أو نسخة CSV، يُشارك من جهازك</small></div></div><p class="muted">يضم الاسم والجنس وإجابة كل يوم وصحتها وزمنها والنقاط وبونص الذهبي والفوز بالقرعة.</p><div class="td-kf"><button type="button" class="btn gold block" data-td-kf="xlsx">📗 Excel (.xlsx) — مشاركة أو حفظ</button><button type="button" class="btn sec block" data-td-kf="csv">📄 نسخة CSV احتياطية</button></div></div>`;return}
  if(k==='stages'){body.innerHTML=hubStages();applyStage();return}
  if(k==='rem'){body.innerHTML=hubRem();return}
}
function hubStreaks(){const rows=Object.entries(S.users).map(([k,u])=>{const s=tdStreak(u);return{key:k,name:dispName(k,'fl'),...s}}).sort((a,b)=>b.cur-a.cur||b.best-a.best);
  const top=rows.filter(r=>r.best>0).slice(0,20);
  return`<div class="card td-card"><div class="td-hd"><span class="td-hd-ic">🔥</span><div><h3>سلاسل الأيام</h3><small>أطول المواظبات الحالية وأفضل رقم بلغه المشارك</small></div></div>
    ${top.length?'<ol class="td-fl">'+top.map((r,i)=>`<li class="${i===0?'first':''}"><span class="td-fr">${AR(i+1)}</span><span class="td-fn">${esc(r.name)}</span><span class="td-ft">${AR(r.cur)} الآن · أفضل ${AR(r.best)}</span></li>`).join('')+'</ol>':'<p class="muted center">لا سلاسل بعد.</p>'}</div>`}
function hubCerts(){const draws=(S.draws||[]).filter(d=>!d.test).slice().reverse();
  if(!draws.length)return`<div class="card td-card center"><div class="td-hd-ic">🎓</div><h3>الشهادات</h3><p class="muted">بعد إجراء قرعة تظهر هنا أزرار إنشاء شهادة لكل فائز، ثم تشاركها معه.</p></div>`;
  return`<div class="card td-card"><div class="td-hd"><span class="td-hd-ic">🎓</span><div><h3>شهادات الشكر</h3><small>أنشئ الشهادة من جهازك ثم أرسلها للفائز</small></div></div>
    <ul class="td-fl">`+draws.map(d=>{const v=window.DrawShow&&DrawShow.view(d.id);if(!v)return'';
      return v.wkeys.map((k,i)=>`<li><span class="td-fn">${esc(v.wnames[i]||pub(k))}<small class="muted"> · ${esc(v.title||d.date||'')}</small></span><button type="button" class="btn sm gold" data-act="td-cert" data-id="${esc(v.id)}" data-w="${i}">🎓 شهادة</button></li>`).join('')}).join('')+`</ul></div>`}
function hubGold(){const T=TD();
  const sw=(p,v,l,sub)=>`<label class="td-sw td-sw-gold"><span><b>${l}</b>${sub?`<small>${sub}</small>`:''}</span><input type="checkbox" data-td-set="${p}" ${v?'checked':''}><i></i></label>`;
  const num=(p,v,min,max,l)=>`<label class="td-num"><span><b>${l}</b></span><input type="number" inputmode="numeric" min="${min}" max="${max}" value="${v}" data-td-set="${p}"></label>`;
  return`<div class="card td-card"><div class="td-hd"><span class="td-hd-ic">✦</span><div><h3>السؤال الذهبي</h3><small>الإجابة الصحيحة تُحسب مرتين في الترتيب وفي فرص القرعة، دون أن يظهر للمشاركين أنه ذهبي</small></div></div>
    <p class="small muted">علّم أي يوم كذهبي من «الجدولة» أو محرر السؤال، أو فعّل المفاجأة ليختار النظام أيامًا سرًّا.</p>
    ${sw('gold.auto',T.gold.auto,'أيام ذهبية مفاجئة (تلقائية)','يختار النظام أيامًا بحسب إعدادك ولا يعلمها المشاركون')}
    ${num('gold.n',T.gold.n,1,10,'عدد الأيام الذهبية المفاجئة')}
    <div class="td-gds"><b class="small">الأيام الذهبية:</b> ${goldDaysList()||'<span class="muted small">لا يوجد</span>'}</div>
    <a class="btn sec" href="#tdhub" data-td-hub="sched">فتح الجدولة لتعليم يوم</a></div>`}
function hubStages(){const sp=LS.g(STK)||'auto';
  return`<div class="card td-card"><div class="td-hd"><span class="td-hd-ic">🎨</span><div><h3>معاينة مراحل رمضان</h3><small>لمسة لونية خفيفة: الرحمة، المغفرة، العتق — والهيدر والشعارات كما هي</small></div></div>
    <div class="td-seg" role="group" aria-label="معاينة المرحلة">${[['auto','تلقائي'],['rahma','الرحمة'],['maghfira','المغفرة'],['itq','العتق']].map(([k,l])=>`<button type="button" data-td-stage="${k}" aria-pressed="${sp===k}">${l}</button>`).join('')}</div>
    <p class="small muted">المعاينة على جهازك فقط. المشاركون يرون اللمسة اللونية دون شارة المرحلة.</p></div>`}
function hubRem(){const T=TD();
  const sw=(p,v,l,sub)=>`<label class="td-sw"><span><b>${l}</b>${sub?`<small>${sub}</small>`:''}</span><input type="checkbox" data-td-set="${p}" ${v?'checked':''}><i></i></label>`;
  const num=(p,v,min,max,l)=>`<label class="td-num"><span><b>${l}</b></span><input type="number" inputmode="numeric" min="${min}" max="${max}" value="${v}" data-td-set="${p}"></label>`;
  return`<div class="card td-card"><div class="td-hd"><span class="td-hd-ic">🔔</span><div><h3>التذكيرات قبل القرعة</h3><small>التذكير يظهر للمشاركين والمشرفين معًا</small></div></div>
    ${sw('rem.on',T.rem.on,'تفعيل التذكيرات للمشاركين','شريط داخل المنصة + إشعارات الجهاز عند الإمكان')}
    ${num('rem.d1',T.rem.d1,1,180,'التذكير الأول (دقيقة قبل القرعة)')}
    ${num('rem.d2',T.rem.d2,1,60,'التذكير الأخير (دقيقة قبل القرعة)')}
    ${sw('rem.q',T.rem.q,'تذكير من لم يُجب على سؤال اليوم')}
    ${num('rem.qMin',T.rem.qMin,10,600,'قبل إغلاق السؤال بـ (دقيقة)')}
    <p class="small muted">على الآيفون لا يعمل التنبيه والتطبيق مغلق؛ ملف التقويم هو الضمان. الدفع الخارجي جاهز في الكود وينتظر ربط السيرفر.</p>
    <div class="row td-btns"><button type="button" class="btn" data-td-act="rem">فتح تذكيراتي</button></div></div>`}
window.rHub=rHub;

/* ───── لوحة المشرف: أدوات وإعدادات الإضافات ───── */
function goldDaysList(){const set=new Map();S.questions.forEach(q=>{if(q.gold&&qDate(q))set.set(qDate(q),'يدوي')});goldAutoDays().forEach(d=>{if(!set.has(d))set.set(d,'مفاجأة')});
  return[...set.entries()].sort().map(([d,t])=>{const n=Math.round((at(d,'12:00')-at(ramStart(),'12:00'))/864e5)+1;return`<span class="td-gd">${n>=1&&n<=30?'اليوم '+tdRamOrd(n):esc(d)} <small>${t}</small></span>`}).join('')}
function adminExtras(){const host=$('admin');if(!host||!ADM())return;host.querySelectorAll('.td-adm').forEach(n=>n.remove());
  const html=`<div class="card td-card td-adm"><div class="td-hd"><span class="td-hd-ic">🛠️</span><div><h3>أدوات الموسم</h3><small>الترتيب، أسرع إجابة، السلاسل، الإحصائيات، الشهادات، الملخص، السؤال الذهبي، الجدولة، الكشف، ومعاينة المراحل</small></div></div>
    <a class="btn gold block" href="#tdhub">فتح أدوات الموسم</a>
    <p class="small muted">هذه الأدوات للمشرفين فقط. شارك صور الترتيب والشهادات والملخص مع المشاركين عند الحاجة. التذكير قبل القرعة يبقى ظاهرًا للجميع.</p></div>`;
  const tmp=document.createElement('div');tmp.innerHTML=html;host.prepend(tmp.firstChild)}
const goldField=t=>`<label class="td-sw td-sw-gold"><span><b>✦ السؤال الذهبي</b><small>تلقائي كل يوم جمعة، ويمكنك تعليمه يدويًا في أي يوم. الإجابة الصحيحة تُحسب مرتين (نقطتان وفرصتان في القرعة) — مخفي عن المشاركين</small></span><input type="checkbox" id="f-gold" ${t&&isGold(t)?'checked':''} data-tdtouch="1"><i></i></label>`;

/* ───── ربط كل شيء ───── */

function tdStickyH(){const n=document.querySelector('.navwrap');const h=n?Math.ceil(n.getBoundingClientRect().height):0;document.documentElement.style.setProperty('--td-sticky-h',(h||120)+'px');const sec=document.querySelector('main .section.active')||document.querySelector('main .section,main section,#home');if(sec){const y=Math.round(sec.getBoundingClientRect().top+window.scrollY);if(y>0)document.documentElement.style.setProperty('--td-header-y',y+'px')}return h}
function tdDrawBusy(){if(window.DrawShow)return true;if(document.documentElement.classList.contains('ds-lock')||document.body.classList.contains('ds-lock'))return true;const d=document.getElementById('dshow');return !!(d&&d.offsetHeight>0)}
function tdAfterShow(){tdStickyH();if(tdDrawBusy())return;const pin=()=>{if(tdDrawBusy())return;try{window.scrollTo({top:0,left:0,behavior:'instant'})}catch(e){try{window.scrollTo({top:0,left:0,behavior:'auto'})}catch(e2){window.scrollTo(0,0)}}};pin();setTimeout(pin,50);setTimeout(pin,250);setTimeout(pin,600)}
function tdLazyImgs(){document.querySelectorAll('img[src*="imsakiya"]').forEach(img=>{if(!img.hasAttribute('loading'))img.setAttribute('loading','lazy');if(!img.hasAttribute('decoding'))img.setAttribute('decoding','async')})}
function tdSwPrompt(){if(!('serviceWorker' in navigator)||window.SW_ON===0)return;let offered=0,pending=0;const offer=()=>{if(tdDrawBusy()){pending=1;return}if(offered||document.getElementById('td-sw-bar'))return;offered=1;pending=0;const bar=document.createElement('div');bar.id='td-sw-bar';bar.setAttribute('role','status');bar.innerHTML='<span>تحديث جديد متوفر</span><button type="button" id="td-sw-reload">تحديث الآن</button>';document.body.appendChild(bar);const b=document.getElementById('td-sw-reload');if(b)b.onclick=()=>location.reload()};const had=!!navigator.serviceWorker.controller;navigator.serviceWorker.addEventListener('controllerchange',()=>{if(had)offer()});navigator.serviceWorker.getRegistration().then(reg=>{if(!reg||!had)return;const watch=sw=>{if(!sw)return;sw.addEventListener('statechange',()=>{if(sw.state==='installed'||sw.state==='activating'||sw.state==='activated')offer()})};if(reg.waiting||reg.installing) {if(reg.waiting)offer();watch(reg.installing)}reg.addEventListener('updatefound',()=>watch(reg.installing))}).catch(()=>{});setInterval(()=>{if(pending&&!offered){pending=0;offer()}},2000)}
function setup(){const main=$('main');if(!main||setup.done)return;setup.done=1;
  ['ranking','tdstats','tdsum','tdcert','tdsched','tdhub'].forEach(id=>{if(!$(id)){const s=document.createElement('section');s.id=id;s.className='section';main.appendChild(s)}});
  Object.assign(R,{ranking:rRanking,tdstats:rTdStats,tdsum:rSummary,tdcert:rCertPage,tdsched:rSched,tdhub:rHub});
  ['ranking','tdstats','tdsum','tdcert','tdsched','tdhub'].forEach(id=>STAFF.add(id));
  /* لا نضيف عناصر إلى شريط التنقل الرئيسي — يبقى: الرئيسية، عن المسابقة، السؤال اليومي، فوائد، إثراء، القرعة */
  const wrap=(name,post)=>{const o=window[name];if(typeof o!=='function'||o.__td)return;const w=function(){const r=o.apply(this,arguments);try{post()}catch(e){console.error('td '+name,e)}return r};w.__td=1;window[name]=w;return w};
  const h=wrap('rHome',homeExtras);if(h)R.home=h;
  const q=wrap('rQuestion',questionExtras);if(q)R.question=q;else if(R.question&&!R.question.__td){const o=R.question,w=function(){const r=o.apply(this,arguments);try{questionExtras()}catch(e){console.error(e)}return r};w.__td=1;R.question=w;window.rQuestion=w}
  const a=wrap('rAdmin',()=>{adminExtras();applyStage()});if(a)R.admin=a;
  if(typeof window.prizeHTML==='function'&&!window.prizeHTML.__td){const o=window.prizeHTML;window.prizeHTML=function(){return o.apply(this,arguments).replace(/<input data-pn="([^"]*)\|([^"]*)"/g,(m,id,nm)=>`<button type="button" class="btn sm sec td-cert-b" data-act="td-cert" data-id="${id}" data-w="0" aria-label="شهادة شكر">🎓 شهادة</button>`+m)};window.prizeHTML.__td=1}
  if(typeof window.qForm==='function'&&!window.qForm.__td){const o=window.qForm;window.qForm=function(t){return o.apply(this,arguments).replace('<div class="row"><button class="btn" data-act="q-save">',goldField(t)+'<div class="row"><button class="btn" data-act="q-save">')};window.qForm.__td=1}
  if(typeof window.readQForm==='function'&&!window.readQForm.__td){const o=window.readQForm;window.readQForm=function(){const r=o.apply(this,arguments);const fg=document.getElementById('f-gold');if(r&&r[0]&&fg){if(fg.dataset.touched)r[0].gold=!!fg.checked;else if(r[0].gold===undefined&&fg.checked&&!isFriD(qDate(r[0])))r[0].gold=true}return r};window.readQForm.__td=1}
  const sb=window.submit;if(typeof sb==='function'&&!sb.__td){window.submit=async function(t,e){const r=await sb.apply(this,arguments);try{const u=me(),aa=u&&t&&(u.answers||[]).find(x=>x.qid===t.id&&!x.dup);if(aa&&aa.tm==null&&!aa.pend&&!aa.legacy){aa.tm=Math.max(0,aa.ts-qWin(t).o);saveNow();if(cur==='question'&&ADM())R.question()}}catch(er){}return r};window.submit.__td=1}
  Object.assign(ACT,{ntf:()=>openRemSheet(),'td-cert':b=>tdCert(b.dataset.id,+b.dataset.w||0),'td-kashf':kashfSheet});
  const id=hashId();if(R[id]&&['ranking','tdstats','tdsum','tdcert','tdsched','tdhub'].includes(id))show(id);else if(typeof rerender==='function')rerender();
  const sh=window.show;if(typeof sh==='function'&&!sh.__tdTop){window.show=function(){const r=sh.apply(this,arguments);try{tdAfterShow()}catch(e){}return r};window.show.__tdTop=1}
  tdStickyH();tdLazyImgs();tdSwPrompt();tdAfterShow();try{if('scrollRestoration' in history)history.scrollRestoration='manual'}catch(e){};
  try{const n=document.querySelector('.navwrap');if(n&&window.ResizeObserver){new ResizeObserver(()=>tdStickyH()).observe(n)}}catch(e){}
  window.addEventListener('resize',()=>{try{tdStickyH()}catch(e){}});
  window.addEventListener('hashchange',()=>{try{tdAfterShow()}catch(e){}});
  applyStage();renderBanner();setInterval(()=>{try{applyStage();renderBanner()}catch(e){}},1000);setInterval(()=>{try{remTick()}catch(e){}},1000);remTick()}

document.addEventListener('click',async e=>{const t=e.target,c=s=>t.closest&&t.closest(s);let b;
  if(b=c('[data-td-dis]')){LS.s(xKey(b.dataset.tdDis),'1');renderBanner();return}
  if(b=c('[data-td-hub]')){HUB.tab=b.dataset.tdHub;if(hashId()!=='tdhub'){location.hash='#tdhub';setTimeout(rHub,80)}else rHub();return}
  if(b=c('[data-td-tab]')){RK.tab=b.dataset.tdTab;RK.n=20;if(hashId()==='tdhub')rHub();else rRanking();return}
  if(b=c('[data-td-stage]')){LS.s(STK,b.dataset.tdStage);applyStage();$$('[data-td-stage]').forEach(x=>x.setAttribute('aria-pressed',x===b?'true':'false'));return}
  if(b=c('[data-td-kf]')){const k=b.dataset.tdKf;b.disabled=true;try{const r=await kashfExport(k);if(r==='download')toast('بدأ تحميل الكشف')}finally{b.disabled=false}return}
  if(b=c('[data-td-act]')){const k=b.dataset.tdAct;
    if(k==='rem')openRemSheet();else if(k==='cert-mine')certMine();else if(k==='kashf')kashfSheet();
    else if(k==='ntf-on'||k==='ntf-off'){try{await ntfEnable()}catch(er){}setTimeout(()=>{if(document.getElementById('td-sheet-rem'))openRemSheet()},300)}
    else if(k==='ics'){nqDrawReminder();toast('تم تجهيز ملف التقويم، افتحه لإضافته')}
    else if(k==='rank-more'){RK.n+=20;rRanking()}
    else if(k==='rank-img'){b.disabled=true;try{const bl=await rankImage();const r=await saveBlob(bl,'tadabbur-ranking-'+dkey(now())+'.png',{share:true,title:'ترتيب المتسابقين — مسابقة تدبّر'});if(r==='download')toast('بدأ تحميل الصورة')}finally{b.disabled=false}}
    else if(k==='rank-link'){const url=siteUrl().replace(/#.*$/,'')+'#ranking?s='+b64u(makeSnap());try{if(navigator.share)await navigator.share({title:'ترتيب المتسابقين — مسابقة تدبّر',url});else{await navigator.clipboard.writeText(url);toast('نُسخ رابط الترتيب')}}catch(er){try{await navigator.clipboard.writeText(url);toast('نُسخ رابط الترتيب')}catch(e2){prompt('انسخ الرابط',url)}}}
    else if(k==='sch-save')schSave();
    else if(k==='sch-import'){const f=$('td-sch-file');f&&f.click()}
    else if(k==='sch-tpl-x'){saveBlob(tplXlsx(),'tadabbur-questions-template.xlsx',{share:true})}
    else if(k==='sch-tpl-c'){saveBlob(new Blob([csv(tplRows())],{type:'text/csv;charset=utf-8'}),'tadabbur-questions-template.csv',{share:true})}
    else if(k==='sch-fill'){let n=1;for(;n<=30;n++)if(schStatus(dayQ(n))==='empty')break;if(n>30)return toast('كل الأيام مملوءة 👌');SCH.open=n;rSched();const d=document.querySelector('.td-sd[data-n="'+n+'"]');d&&d.scrollIntoView({block:'center'})}
    return}});
document.addEventListener('change',async e=>{const t=e.target;if(!t||!t.matches)return;
  if(t.matches('[data-td-rp]')){rpSet(t.dataset.tdRp,t.checked);renderBanner();return}
  if(t.matches('[data-td-set]')){const p=t.dataset.tdSet.split('.'),T=TD();let v=t.type==='checkbox'?(t.checked?1:0):t.type==='number'?Math.max(+t.min||0,Math.min(+t.max||9999,Math.round(+t.value)||0)):t.value;if(p[0]==='rem'&&p[1]==='d2'){v=Math.min(v,T.rem.d1)}T[p[0]][p[1]]=v;saveTD();if(p[0]==='gold')adminExtras();renderBanner();toast('حُفظ');return}
  if(t.matches('[data-td-board]')){const k=t.dataset.tdBoard;TD().board[k]=t.type==='checkbox'?(t.checked?1:0):t.value;saveTD();if(hashId()==='tdhub')rHub();else rRanking();return}
  if(t.matches('[data-td-sum]')){TD().sum.on=t.checked?1:0;saveTD();toast(t.checked?'الملخص ظاهر للمشاركين':'الملخص مخفي');return}
  if(t.id==='td-fq'){RK.qid=t.value;if(hashId()==='tdhub')rHub();else rRanking();return}
  if(t.id==='td-sum-u'){SUM.key=t.value;if(hashId()==='tdhub')rHub();else rSummary();return}
  if(t.matches('[data-sch-type]')){const n=t.dataset.schType,w=t.closest('.td-sf');w.querySelector('[data-opts-w]').classList.toggle('hidden',t.value!=='mcq');w.querySelector('[data-cor-l]').textContent=t.value==='mcq'?'الإجابة الصحيحة (حرف الخيار: أ، ب، ج، د)':t.value==='tf'?'الإجابة الصحيحة (صح أو خطأ)':'الإجابة الصحيحة (يمكن عدة صيغ مفصولة بـ |)';return}
  if(t.id==='td-sch-file'){const f=t.files&&t.files[0];t.value='';if(f)schImport(f)}});
window.tdSetup=setup;setup();
if(!setup.done)document.addEventListener('DOMContentLoaded',setup);
})();
