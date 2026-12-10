/* t284u/t285u: (١) إخفاء صفحة «فوائد» عن المشاركين + نشر فوائد المشرفين في الصفحة الرئيسية — مخزّنة في مستند واحد
   envs/<env>/announcements/tdfawaed (قراءة عامة، كتابة للمشرفين بصلاحية «نشر الإعلانات» عبر الحزمة المحصّنة — بلا تعديل قواعد).
   (٢) الشريط العلوي: فائزو آخر قرعة (الأسماء الرباعية) من القائمة المنشورة المشتركة والبذرة نفسها على كل الأجهزة. */
(function(){'use strict';
const $=id=>document.getElementById(id);
const esc=s=>String(s==null?'':s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const AR_=n=>typeof AR==='function'?AR(n):String(n);
const staff=()=>{try{return typeof isAdm==='function'&&isAdm()}catch(e){return false}};
const fbOn=()=>{try{return ['raed-educational.github.io','tadabbur-1448.web.app','tadabbur-1448.firebaseapp.com'].includes(location.hostname)||localStorage.getItem('tadabbur.fb_on')==='1'}catch(e){return false}};

/* ───────── ١) إخفاء «فوائد» عن المشاركين ───────── */
function hideFawaedNav(){const a=$('nav-fawaed');if(!a)return;const hide=!staff();a.hidden=hide;a.setAttribute('aria-hidden',hide?'true':'false')}
function guardFawaed(){if(staff())return;const h=(location.hash||'').replace(/^#/,'');if(h==='fawaed'){try{history.replaceState(null,'','#home')}catch(e){}if(typeof show==='function')show('home')}}
function relabelHome(){if(staff())return;document.querySelectorAll('a[href="#fawaed"]').forEach(a=>{if(a.id==='nav-fawaed')return;if(/الفائدة/.test(a.textContent))a.textContent=a.textContent.replace(/\s*والفائدة/,'');a.setAttribute('href','#question')});
  document.querySelectorAll('p').forEach(p=>{if(/اطّلع على الإجابة والفائدة/.test(p.textContent))p.childNodes.forEach(n=>{if(n.nodeType===3&&/والفائدة/.test(n.nodeValue))n.nodeValue=n.nodeValue.replace(/\s*والفائدة/,'')})})}

/* ───────── فوائد المشرفين في الصفحة الرئيسية (t285u) ─────────
   خانة «🌿 إضافة فائدة» الموجودة في الإدارة ← المحتوى اليومي تبقى للمشرفين والمالك فقط،
   ويُضاف بجانبها زر «🏠 إضافة في الصفحة الرئيسية» ينشر الفائدة للجميع في الرئيسية (للقراءة فقط).
   التخزين: مستند واحد envs/<env>/announcements/tdfawaed (قراءة عامة، كتابة للمالك/المشرف بصلاحية «نشر الإعلانات») — بلا تعديل قواعد. */
const PFX='⟦فوائد⟧';
const NOTE_ID='tdfawaed';
const LS_CACHE='tadabbur.fwHome.';
const TTL=10*60e3;
const TRIAL={'2026-12-09':1,'2026-12-10':2,'2026-12-11':3};
const dk=ms=>{const d=new Date(ms+3*36e5);return d.toISOString().slice(0,10)};
function curEnv(){try{const t=dk(typeof now==='function'?now():Date.now());if(t<'2026-12-12')return 'trial';
  if(window.tdFbEnv&&/^(trial|season1448)$/.test(tdFbEnv()))return tdFbEnv()}catch(e){}
  return 'season1448'}
function notesEnvForAdmin(){try{if(window.TDFB&&TDFB.env)return TDFB.env}catch(e){}return curEnv()}
let NOTES={env:null,items:[],at:0,busy:false};
function cacheGet(env){try{const c=JSON.parse(localStorage.getItem(LS_CACHE+env)||'null');return c&&Array.isArray(c.items)?c:null}catch(e){return null}}
function cacheSet(env,items){try{localStorage.setItem(LS_CACHE+env,JSON.stringify({items,at:Date.now()}))}catch(e){}}
function parseDoc(text){if(typeof text!=='string'||!text.startsWith(PFX))return null;try{const j=JSON.parse(text.slice(PFX.length));return Array.isArray(j.n)?j.n:[]}catch(e){return []}}
const DOC_URL=(env)=>`https://firestore.googleapis.com/v1/projects/tadabbur-1448/databases/(default)/documents/envs/${env}/announcements/${NOTE_ID}`;
async function fetchNotes(env,force){const c=cacheGet(env);if(c&&!force&&Date.now()-c.at<TTL){NOTES={env,items:c.items,at:c.at};paintHomeFw();return}
  if(!fbOn()||NOTES.busy)return;NOTES.busy=true;
  try{const r=await fetch(DOC_URL(env),{credentials:'omit',cache:'no-store'});
    let items=[];if(r.ok){const j=await r.json();const t=j.fields&&j.fields.text&&j.fields.text.stringValue;items=parseDoc(t)||[]}
    else if(r.status!==404){NOTES.busy=false;return}
    NOTES={env,items,at:Date.now()};cacheSet(env,items);paintHomeFw();injectAdmin()}catch(e){}finally{NOTES.busy=false}}
function visibleNotes(){const t=Date.now();return (NOTES.items||[]).filter(n=>n&&n.x&&!n.off&&(!n.until||n.until>t)).sort((a,b)=>(b.at||0)-(a.at||0))}
/* بطاقة بنفس شكل «فوائد يومية» الموجود (fw / qbox) — للقراءة فقط */
function fwHomeHTML(n){return `<div class="qbox fw hot td-fwh-item">${n.t?`<b>${esc(n.t)}</b>`:''}<div class="fw-t">${esc(n.x).replace(/\n/g,'<br>')}</div></div>`}
function paintHomeFw(){const host=$('home');if(!host)return;const L=visibleNotes();let el=$('td-fw-home');
  if(!L.length){el&&el.remove();return}
  if(!el){el=document.createElement('div');el.id='td-fw-home';el.className='card fw-card td-fw-home';el.setAttribute('aria-label','فوائد من المشرفين');
    const ann=$('td-ann');if(ann&&ann.parentElement===host)ann.insertAdjacentElement('afterend',el);else host.insertAdjacentElement('afterbegin',el)}
  const html=`<h2 class="center" style="margin-top:0">🌿 فوائد من المشرفين</h2>`+L.slice(0,5).map(fwHomeHTML).join('');
  if(el.innerHTML!==html)el.innerHTML=html}
/* إخفاء مستند الفوائد من بطاقة «📢 الإعلانات» في الرئيسية */
const isFwDoc=t=>/^⟦(فوائد|ملاحظات)⟧/.test(String(t||''));
function stripNotesFromAnn(){const ann=$('td-ann');if(ann){[...ann.querySelectorAll('p')].forEach(p=>{if(/⟦(فوائد|ملاحظات)⟧/.test(p.textContent))p.remove()});if(!ann.querySelector('p'))ann.remove()}
  if(!Array.isArray(window.__tdAnn))return;const f=window.__tdAnn.filter(a=>!isFwDoc(a.t));if(f.length!==window.__tdAnn.length)window.__tdAnn=f}
try{const h=$('home');if(h&&window.MutationObserver){let b2=false;new MutationObserver(()=>{if(b2)return;b2=true;try{stripNotesFromAnn();paintHomeFw()}catch(e){}setTimeout(()=>{b2=false},0)}).observe(h,{childList:true,subtree:true})}}catch(e){}

/* لوحة الإدارة: داخل قسم «📅 المحتوى اليومي (أسئلة • فوائد)» الموجود */
const canPost=()=>{try{return staff()&&(!window.tdPerm||tdPerm('announcements'))}catch(e){return false}};
const canDaily=()=>{try{return staff()&&(typeof can!=='function'||can('daily')||can('q'))}catch(e){return false}};
function panelHTML(){const env=notesEnvForAdmin();const items=(NOTES.env===env?NOTES.items:((cacheGet(env)||{}).items||[]))||[];
  return `<div class="td-fwh-adm" id="td-fwh-adm">
   <div class="row tight"><button type="button" class="btn sm" data-fwh="publish-box">🏠 إضافة في الصفحة الرئيسية</button></div>
   <p class="small muted">«إضافة الفائدة» تحفظها في صفحة الفوائد (للمشرفين). «إضافة في الصفحة الرئيسية» تنشر ما كتبته في خانة الفائدة أعلاه للجميع في الصفحة الرئيسية — للقراءة فقط.</p>
   <p class="td-fb-msg" id="td-fwh-msg" role="status"></p>
   <div id="td-fwh-list"><b class="small">🏠 فوائد ظاهرة في الصفحة الرئيسية:</b>${items.length?items.slice().sort((a,b)=>(b.at||0)-(a.at||0)).map(n=>`<div class="td-note-row${n.off?' off':''}"><span>${n.t?'<b>'+esc(n.t)+'</b> — ':''}${esc(n.x)}</span><span class="row tight"><button type="button" class="btn sm sec" data-fwh="${n.off?'show':'hide'}" data-id="${esc(n.id)}">${n.off?'إظهار':'إخفاء'}</button><button type="button" class="btn sm red" data-fwh="del" data-id="${esc(n.id)}">حذف</button></span></div>`).join(''):'<p class="small muted">لا توجد فوائد في الصفحة الرئيسية بعد.</p>'}</div>
  </div>`}
const msg=(t,err)=>{const m=$('td-fwh-msg');if(m){m.textContent=t;m.classList.toggle('err',!!err)}};
async function saveNotes(env,items){const sy=await tdFbSync(env);const text=PFX+JSON.stringify({v:1,n:items});
  if(text.length>500)throw new Error('الفوائد في الرئيسية كثيرة — احذف فائدة قديمة أولًا (الحد ٥٠٠ حرف للمستند).');
  await sy.publishAnnouncement(NOTE_ID,text);NOTES={env,items,at:Date.now()};cacheSet(env,items)}
function injectAdmin(){const host=$('admin');if(!host)return;
  host.querySelectorAll('.td-notes-adm').forEach(x=>x.remove());   /* إزالة لوحة «ملاحظات المشرفين» المنفصلة إن وُجدت */
  const sec=host.querySelector('details[data-sec="daily"]');const old=host.querySelector('#td-fwh-adm');
  if(!sec||!canDaily()){old&&old.remove();return}
  const tmp=document.createElement('div');tmp.innerHTML=panelHTML();const nw=tmp.firstElementChild;
  /* أزرار «🏠 للرئيسية» بجانب كل فائدة محفوظة */
  sec.querySelectorAll('[data-fw-del]').forEach(del=>{const row=del.closest('.item');if(!row||row.querySelector('[data-fwh="publish-saved"]'))return;
    const bt=document.createElement('button');bt.type='button';bt.className='btn sm sec';bt.dataset.fwh='publish-saved';bt.dataset.id=del.dataset.fwDel;bt.textContent='🏠 للرئيسية';del.insertAdjacentElement('beforebegin',bt)});
  if(!canPost()){nw.querySelector('[data-fwh="publish-box"]').disabled=true;nw.querySelector('p.small.muted').textContent='النشر في الصفحة الرئيسية يحتاج صلاحية «نشر الإعلانات».'}
  if(old){const m=old.querySelector('#td-fwh-msg');const mt=m&&m.textContent,me=m&&m.classList.contains('err');old.replaceWith(nw);if(mt)msg(mt,me)}
  else{const add=sec.querySelector('[data-act="fw-add"]');if(add)add.insertAdjacentElement('afterend',nw);else sec.appendChild(nw)}}
document.addEventListener('click',async ev=>{const b=ev.target.closest&&ev.target.closest('[data-fwh]');if(!b)return;ev.preventDefault();
  if(!canPost())return msg('ليست لديك صلاحية النشر في الصفحة الرئيسية (صلاحية «نشر الإعلانات»).',1);
  const env=notesEnvForAdmin();const k=b.dataset.fwh;
  try{let items=((NOTES.env===env?NOTES.items:((cacheGet(env)||{}).items||[]))||[]).slice();
    if(k==='publish-box'||k==='publish-saved'){
      let t='',x='';
      if(k==='publish-box'){t=(($('fw-t')||{}).value||'').trim();x=(($('fw-x')||{}).value||'').trim()}
      else{const f=((typeof S!=='undefined'&&S.fawaed)||[]).find(a=>a.id===b.dataset.id);if(f){t=String(f.t||'').trim();x=String(f.txt||'').trim()}}
      if(x.length<3)return msg('اكتب نص الفائدة في خانة «نص الفائدة» أولًا.',1);
      if(items.some(n=>!n.off&&n.x===x&&(n.t||'')===t))return msg('هذه الفائدة موجودة في الصفحة الرئيسية بالفعل.');
      items.push({id:'f'+Date.now().toString(36),t:t.slice(0,80),x:x.slice(0,400),at:Date.now()});
      msg('جارٍ النشر…');await saveNotes(env,items);msg('أُضيفت الفائدة في الصفحة الرئيسية للجميع ✓');paintHomeFw()}
    else if(k==='hide'||k==='show'){items=items.map(n=>n.id===b.dataset.id?{...n,off:k==='hide'}:n);await saveNotes(env,items);msg(k==='hide'?'أُخفيت الفائدة من الصفحة الرئيسية ✓':'ظهرت الفائدة في الصفحة الرئيسية ✓');paintHomeFw()}
    else if(k==='del'){if(!confirm('حذف هذه الفائدة من الصفحة الرئيسية؟'))return;items=items.filter(n=>n.id!==b.dataset.id);await saveNotes(env,items);msg('حُذفت الفائدة من الصفحة الرئيسية ✓');paintHomeFw()}
    injectAdmin()}catch(e){msg('تعذّر الحفظ: '+(e&&e.message||e),1)}});
function rerenderAdmin(){injectAdmin()}

/* ───────── ٢) الشريط العلوي: فائزو آخر قرعة ───────── */
const ORD_M=['الأول','الثاني','الثالث','الرابع','الخامس','السادس','السابع','الثامن','التاسع','العاشر'];
const ORD_F=['الأولى','الثانية','الثالثة','الرابعة','الخامسة','السادسة','السابعة','الثامنة','التاسعة','العاشرة','الحادية عشرة','الثانية عشرة','الثالثة عشرة','الرابعة عشرة','الخامسة عشرة','السادسة عشرة','السابعة عشرة','الثامنة عشرة','التاسعة عشرة','العشرون','الحادية والعشرون','الثانية والعشرون','الثالثة والعشرون','الرابعة والعشرون','الخامسة والعشرون','السادسة والعشرون','السابعة والعشرون','الثامنة والعشرون','التاسعة والعشرون','الثلاثون'];
function latestDrawn(){const X=window.tdTrialDrawShared;if(!X)return null;let best=null;const t=typeof now==='function'?now():Date.now();
  const all=['2026-12-09','2026-12-10','2026-12-11'];const d0=Date.UTC(2027,1,8);for(let i=0;i<30;i++)all.push(new Date(d0+i*864e5).toISOString().slice(0,10));
  for(const d of all){const draw=typeof at==='function'?at(d,(S.settings&&S.settings.drawAt)||'23:00'):0;if(t<draw)continue;const P=X.pubOf(d);if(P&&Array.isArray(P.list)&&P.list.length)best={date:d,P}}
  return best}
function winnerNames(date,P){const X=window.tdTrialDrawShared;const w=X.computeWinners(date,P.list,P.seed,P.k)||[];
  return w.map(k=>{const n=(P.names&&P.names[k])||((S.users&&S.users[k])||{}).rname||'';return String(n).replace(/\s+/g,' ').trim()}).filter(Boolean)}
function winnersTickerText(){const L=latestDrawn();if(!L)return'';const names=winnerNames(L.date,L.P);if(!names.length)return'';
  const tr=!!TRIAL[L.date];const n=tr?TRIAL[L.date]:Math.round((Date.parse(L.date)-Date.UTC(2027,1,8))/864e5)+1;
  const lbl=tr?'يوم التجربة '+(ORD_M[n-1]||AR_(n)):'الليلة '+(ORD_F[n-1]||AR_(n));
  return `🏆 فائزو ${lbl}: `+names.join(' ✦ ')}
let lastTk='';
function applyWinnersTicker(){const txt=winnersTickerText();const el=$('ticker');if(!el)return;
  if(!txt){if(lastTk){lastTk='';try{tickerSync()}catch(e){}}return}
  el.hidden=false;const label='  '+txt;
  const spans=[...el.querySelectorAll('.tk-in span')];
  if(spans.length&&spans.every(s=>s.textContent===label)){lastTk=txt;return}
  let inn=el.querySelector('.tk-in');if(!inn){inn=document.createElement('div');inn.className='tk-in';el.appendChild(inn)}
  inn.textContent='';for(let i=0;i<4;i++){const s=document.createElement('span');s.textContent=label;if(i===0)s.id='tk-txt';else s.setAttribute('aria-hidden','true');inn.appendChild(s)}
  el.classList.add('td-tk-winners');lastTk=txt;
  requestAnimationFrame(()=>{const w=inn.scrollWidth||el.offsetWidth*2;inn.style.animationDuration=Math.max(16,Math.round(w/38))+'s'})}

/* ───────── ربط ───────── */
function refreshAll(){hideFawaedNav();guardFawaed();relabelHome();stripNotesFromAnn();paintHomeFw();applyWinnersTicker()}
for(const key of ['home']){const o=R[key];if(typeof o==='function'){const w=function(){const r=o.apply(this,arguments);try{refreshAll()}catch(e){}return r};R[key]=w}}
{const o=R.admin;if(typeof o==='function'){const w=function(){const r=o.apply(this,arguments);try{hideFawaedNav();rerenderAdmin()}catch(e){}return r};R.admin=w}}
{const o=window.tickerSync;if(typeof o==='function'){window.tickerSync=function(){const r=o.apply(this,arguments);try{applyWinnersTicker()}catch(e){}return r}}}
{const o=window.navSync;if(typeof o==='function'){window.navSync=function(){const r=o.apply(this,arguments);try{hideFawaedNav()}catch(e){}return r}}}
window.addEventListener('hashchange',()=>setTimeout(refreshAll,0));
window.addEventListener('td-ann-painted',()=>{try{stripNotesFromAnn();paintHomeFw()}catch(e){}});
document.addEventListener('visibilitychange',()=>{if(!document.hidden)fetchNotes(curEnv())});
setInterval(()=>{applyWinnersTicker()},5e3);
/* مؤقتات الشريط الأصلية (مسجّلة قبل هذا الملف) تعيد النص الافتراضي: نعيد الفائزين كلما تغيّر محتوى الشريط */
try{const tk=$('ticker');if(tk&&window.MutationObserver){let busy=false;new MutationObserver(()=>{if(busy)return;busy=true;try{applyWinnersTicker()}catch(e){}setTimeout(()=>{busy=false},0)}).observe(tk,{childList:true,subtree:true,characterData:true})}}catch(e){}
setTimeout(()=>{refreshAll();fetchNotes(curEnv())},1200);
setInterval(()=>{if(!document.hidden)fetchNotes(curEnv())},TTL);
window.tdNotes={fetchNotes,winnersTickerText,latestDrawn,paintHomeFw};
})();
