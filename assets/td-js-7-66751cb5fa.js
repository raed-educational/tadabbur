/* تدبّر ١٤٤٨ — ربط السيرفر (Firebase، مجاني):
   ١) دخول المشرف العام والمشرفين بالبريد وكلمة المرور (إلى جانب الرقم السري المحلي)
   ٢) «إدارة المشرفين» للمشرف العام: دعوة / إلغاء / إيقاف / تفعيل / حذف (حتى ١٠)
   ٣) مزامنة إجابات المشاركين (إنشاء فقط) — بيئة التجربة منفصلة عن رمضان ١٤٤٨
   ٤) مفاتيح الإجابات تأتي من السيرفر لأجهزة المشرفين فقط
   الحماية الحقيقية في قواعد Firestore؛ هذا الملف واجهة فقط. */
(function(){'use strict';
const $=id=>document.getElementById(id);
const FB_SRC='assets/td-fb-da93fa7074.js';
const HOSTS=['raed-educational.github.io','tadabbur-1448.web.app','tadabbur-1448.firebaseapp.com'];
const LS={q:'tadabbur.fbq',staff:'tadabbur.fb_staff',reg:'tadabbur.fbreg.',on:'tadabbur.fb_on'};
const fbOn=()=>HOSTS.includes(location.hostname)||localStorage.getItem(LS.on)==='1';
const rDay=(ms=Date.now())=>Math.floor((ms+108e5)/864e5);
const escH=s=>String(s==null?'':s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const MAX_SUP=10;
/* صلاحيات المشرفين — قابلة للتوسعة: أضف الاسم هنا وفي PERMS() بقواعد Firestore و sync.js */
const PERMS=[['viewAnswers','عرض الإجابات والتصحيح'],['draw','القرعة ونشر الفائزين'],['export','تنزيل النتائج (Excel/CSV)'],['resetTrial','تصفير التجربة'],
  ['editContent','تعديل الأسئلة والمحتوى'],['participants','المشاركون وتعديل الأسماء'],['stats','الإحصائيات'],['announcements','نشر الإعلانات للمشاركين']];
const PERM_AR=Object.fromEntries(PERMS);
/* ما تحتاجه كل صلاحية لتعمل على الجهاز (مثلًا القرعة تحتاج رؤية الإجابات لتحديد الصحيحة) */
const PERM_NEEDS={draw:['viewAnswers'],resetTrial:['viewAnswers']};
/* صلاحيات الواجهة المحلية المقابلة (can(...)) */
const PERM_CAPS={viewAnswers:['rep'],draw:['draw','prize','live','poster'],export:['exp'],editContent:['q','ith','imp','daily','athri'],participants:['u'],stats:['rep'],announcements:['tk']};
const fixPerms=m=>{const o={};PERMS.forEach(([k])=>{if(m&&m[k]===true)o[k]=true});Object.keys(o).forEach(k=>(PERM_NEEDS[k]||[]).forEach(n=>o[n]=true));return o};

/* ───── تحميل حزمة Firebase (ملف محلي، بلا CDN) عند الحاجة فقط ───── */
let SDKP=null;const SY={};
function loadSdk(){if(window.TadabburSync)return Promise.resolve(window.TadabburSync);if(SDKP)return SDKP;
  SDKP=new Promise((res,rej)=>{const s=document.createElement('script');s.src=FB_SRC;s.async=true;
    s.onload=()=>window.TadabburSync?res(window.TadabburSync):rej(new Error('sdk'));s.onerror=()=>{SDKP=null;rej(new Error('sdk-load'))};document.head.appendChild(s)});return SDKP}
async function sync(env){env=env||'season1448';const T=await loadSdk();return SY[env]||(SY[env]=T.create({env,appName:'tadabbur'}))}

/* ───── حالة الحساب ───── */
const FB={role:null,perms:{},email:'',uid:'',busy:false,editing:null,msg:'',err:'',tab:'login',paste:null,list:null,env:'trial'};
window.TDFB=FB;window.tdFbSync=(env)=>sync(env);window.tdFbErr=e=>errMsg(e);
const role0=window.role;
window.role=function(){if(FB.role==='owner')return'super';if(FB.role==='supervisor')return'fbsup';return role0.apply(this,arguments)};
function setCaps(){const c=new Set();Object.keys(FB.perms||{}).forEach(k=>(PERM_CAPS[k]||[]).forEach(x=>c.add(x)));try{ROLES.fbsup={t:'مشرف (حساب بريد)',s:[...c]}}catch(e){}}
setCaps();
/* صلاحية مشرف البريد؛ المشرف العام ودخول الرقم السري المحلي = كل الصلاحيات */
const hasP=p=>FB.role==='owner'||(FB.role==='supervisor'&&!!FB.perms[p]);
window.tdFbHas=hasP;
window.tdPerm=p=>FB.role==='supervisor'?!!FB.perms[p]:true;
const roleAr=r=>r==='owner'?'المشرف العام':r==='supervisor'?'مشرف':'';
function rerender(){try{if(typeof cur!=='undefined'&&cur==='admin'&&typeof rAdmin==='function')rAdmin()}catch(e){console.error('fb rerender',e)}}
function say(msg,err){FB.msg=err?'':msg;FB.err=err?msg:'';const b=$('td-fb-msg');if(b){b.textContent=msg||'';b.className='td-fb-msg'+(err?' err':msg?' ok':'')}}
function busy(on){FB.busy=on;document.querySelectorAll('[data-fb]').forEach(b=>{if(b.tagName==='BUTTON')b.disabled=!!on})}
const ERR={'auth/invalid-credential':'البريد أو كلمة المرور غير صحيحة.','auth/wrong-password':'البريد أو كلمة المرور غير صحيحة.','auth/user-not-found':'البريد أو كلمة المرور غير صحيحة.',
  'auth/invalid-email':'صيغة البريد غير صحيحة.','auth/too-many-requests':'محاولات كثيرة. انتظر قليلًا ثم أعد المحاولة.','auth/network-request-failed':'تعذّر الاتصال بالسيرفر. تحقق من الإنترنت.',
  'auth/email-already-in-use':'هذا البريد مسجّل مسبقًا — استخدم «دخول» أو «نسيت كلمة المرور».','auth/weak-password':'كلمة المرور ضعيفة.','auth/expired-action-code':'انتهت صلاحية الرابط. اطلب رابطًا جديدًا.',
  'auth/invalid-action-code':'الرابط غير صالح أو استُخدم من قبل. اطلب رابطًا جديدًا.','auth/multi-factor-auth-required':'هذا الحساب يتطلب التحقق بخطوتين.','permission-denied':'لا تملك صلاحية لهذه العملية.',
  'sdk-load':'تعذّر تحميل أدوات السيرفر. تحقق من الإنترنت.','already-invited':'هذا البريد مدعو مسبقًا.'};
const errMsg=e=>ERR[e&&(e.code||e.message)]||'تعذّرت العملية. حاول مرة أخرى.';
const pwRules=p=>({len:p.length>=8,up:/[A-Z]/.test(p),low:/[a-z]/.test(p),num:/\d/.test(p),sym:/[^A-Za-z0-9]/.test(p)});
const pwOk=p=>Object.values(pwRules(p)).every(Boolean);
const emailOk=e=>/^[a-z0-9._%+\-]+@[a-z0-9.\-]+\.[a-z]{2,}$/i.test(String(e||'').trim());

/* استخراج رمز الرابط من أي نص ملصوق (مطابق لصفحة set-password) */
function variants(text){const out=[],seen={};const add=v=>{if(v&&!seen[v]){seen[v]=1;out.push(v)}};
  const dec=s=>{try{return decodeURIComponent(s)}catch(e){return s}},ent=s=>s.replace(/&amp;/gi,'&').replace(/&#38;/g,'&').replace(/&#x26;/gi,'&').replace(/&quot;/gi,'"');
  const t=String(text||'').replace(/[\r\n\t ]+/g,'');add(t);const d=ent(t);add(d);const p=dec(d);add(p);add(dec(p));
  out.slice().forEach(v=>{const m=v.match(/[?&](?:q|url|u)=(https?[^&\s]+)/i);if(m){add(m[1]);add(dec(m[1]));add(ent(dec(m[1])))}});return out}
function parseLink(text){const vs=variants(text);let code=null,mode=null;const dec=s=>{try{return decodeURIComponent(s)}catch(e){return s}};
  const P=(v,n)=>{const m=v.match(new RegExp('[?&#]'+n+'=([^&#\\s"\'<>]+)','i'));return m?m[1]:null};
  for(let i=0;i<vs.length&&!code;i++){const c=P(vs[i],'oobCode');if(c)code=dec(c);const mo=P(vs[i],'mode');if(mo&&!mode)mode=mo}
  if(!code){const b=String(text||'').trim();if(/^[A-Za-z0-9_\-]{20,}$/.test(b))code=b}return{code,mode}}
window.tdFbParseLink=parseLink;

/* ───── تحديد الصلاحية بعد الدخول ───── */
async function resolveRole(sy,{accept=true}={}){
  let st=await sy.getStaff();let r=st.role;
  if(!r&&accept){const a=await sy.acceptInvite();if(a==='accepted'){st=await sy.getStaff();r=st.role}else{FB.role=null;FB.perms={};setCaps();return a}}
  FB.role=r||null;FB.perms=r?st.perms||{}:{};setCaps();const u=sy.auth.currentUser;FB.email=u&&u.email||'';FB.uid=u&&u.uid||'';
  if(r){localStorage.setItem(LS.staff,'1');if(hasP('viewAnswers'))loadKeys(true)}return r||'none'}
async function restore(){if(!localStorage.getItem(LS.staff))return;
  try{const sy=await sync('season1448');if(sy.auth.authStateReady)await sy.auth.authStateReady();const u=sy.auth.currentUser;
    if(!u||u.isAnonymous){localStorage.removeItem(LS.staff);return}
    const r=await resolveRole(sy,{accept:false});if(r==='none'){FB.role=null}rerender()}catch(e){console.warn('fb restore',e&&e.code)}}

/* ───── واجهة الدخول ───── */
const TABS=[['login','دخول'],['invite','تفعيل دعوة'],['reset','نسيت كلمة المرور'],['paste','لصق رابط البريد']];
function pwMeter(id){return `<ul class="td-fb-pw" id="${id}-meter" aria-live="polite"><li data-k="len">٨ أحرف أو أكثر</li><li data-k="up">حرف كبير A-Z</li><li data-k="low">حرف صغير a-z</li><li data-k="num">رقم</li><li data-k="sym">رمز مثل ! @ #</li></ul>`}
function panel(){const t=FB.tab;
  if(t==='login')return `<label for="fb-email">البريد الإلكتروني</label><input type="email" id="fb-email" dir="ltr" autocomplete="username" inputmode="email" placeholder="name@example.com">
    <label for="fb-pw">كلمة المرور</label><input type="password" id="fb-pw" dir="ltr" autocomplete="current-password" placeholder="••••••••">
    <button type="button" class="btn block" data-fb="signin">دخول</button>`;
  if(t==='invite')return `<p class="small muted">للمشرف الذي وصلته دعوة من المشرف العام: استخدم نفس البريد المدعو، واختر كلمة مرور خاصة بك.</p>
    <label for="fb-iemail">البريد المدعو</label><input type="email" id="fb-iemail" dir="ltr" autocomplete="username" inputmode="email" placeholder="name@example.com">
    <label for="fb-ipw">كلمة مرور جديدة</label><input type="password" id="fb-ipw" dir="ltr" autocomplete="new-password" data-fb-meter="fb-ipw">${pwMeter('fb-ipw')}
    <label for="fb-ipw2">تأكيد كلمة المرور</label><input type="password" id="fb-ipw2" dir="ltr" autocomplete="new-password">
    <button type="button" class="btn block" data-fb="signup">إنشاء الحساب وإرسال رابط التأكيد</button>
    <p class="small muted">بعدها افتح بريدك، انسخ رابط التأكيد كاملًا، ثم الصقه في «لصق رابط البريد».</p>`;
  if(t==='reset')return `<label for="fb-remail">البريد الإلكتروني</label><input type="email" id="fb-remail" dir="ltr" autocomplete="username" inputmode="email" placeholder="name@example.com">
    <button type="button" class="btn block" data-fb="reset">إرسال رابط تغيير كلمة المرور</button>
    <p class="small muted">إذا لم يفتح الرابط من البريد على الآيفون: اضغط مطولًا على الرابط ← «نسخ الرابط»، ثم الصقه في «لصق رابط البريد».</p>`;
  if(t==='paste'){if(FB.paste&&FB.paste.mode==='resetPassword')return `<p class="small">تغيير كلمة المرور للحساب: <b dir="ltr">${escH(FB.paste.email||'')}</b></p>
      <label for="fb-npw">كلمة المرور الجديدة</label><input type="password" id="fb-npw" dir="ltr" autocomplete="new-password" data-fb-meter="fb-npw">${pwMeter('fb-npw')}
      <label for="fb-npw2">تأكيد كلمة المرور</label><input type="password" id="fb-npw2" dir="ltr" autocomplete="new-password">
      <button type="button" class="btn block" data-fb="newpw">حفظ كلمة المرور</button><button type="button" class="btn sec block" data-fb="paste-clear">إلغاء</button>`;
    return `<label for="fb-link">الصق الرابط الذي وصلك في البريد</label><textarea id="fb-link" dir="ltr" rows="4" autocomplete="off" spellcheck="false" placeholder="https://…"></textarea>
      <button type="button" class="btn block" data-fb="paste">متابعة</button>
      <p class="small muted">يعمل مع رابط تأكيد البريد ورابط تغيير كلمة المرور، حتى لو تغيّر شكل الرابط عند النسخ.</p>`}
  return ''}
function fbLoginCard(){
  const tabs=TABS.map(([k,l])=>`<button type="button" role="tab" class="td-fb-tab${FB.tab===k?' on':''}" aria-selected="${FB.tab===k}" data-fb="tab" data-tab="${k}">${l}</button>`).join('');
  return `<div class="card td-fb-card" id="td-fb-login"><div class="td-fb-hd"><span class="td-fb-ic" aria-hidden="true">🔐</span><div><h2>لوحة الإدارة</h2><small>دخول المشرف العام والمشرفين بالبريد الإلكتروني</small></div></div>
    <div class="td-fb-tabs" role="tablist">${tabs}</div><div class="td-fb-panel" id="td-fb-panel">${panel()}</div>
    <p id="td-fb-msg" class="td-fb-msg${FB.err?' err':FB.msg?' ok':''}" role="status" aria-live="polite">${escH(FB.err||FB.msg)}</p></div>`}
const lh0=window.loginHTML;
window.loginHTML=function(){const loc=lh0.apply(this,arguments).replace('<h2>لوحة الإدارة</h2>','<h3 style="margin-top:0">الدخول المحلي بالرقم السري</h3><p class="small muted">لهذا الجهاز فقط — لا يفتح بيانات السيرفر</p>').replace('class="card center"','class="card center td-fb-local"');
  return fbLoginCard()+loc};

/* ───── لوحة المشرف (بعد الدخول بالبريد) ───── */
const STATUS={pending:['بانتظار التفعيل','wait'],active:['نشط','on'],suspended:['موقوف','off'],revoked:['ملغاة','rev']};
function supRows(){const L=FB.list;if(!L)return `<p class="small muted">جارٍ التحميل…</p>`;
  const bySup={};L.supervisors.forEach(s=>{if(s.email)bySup[s.email]=s});
  const rows=[];const seen=new Set();
  L.invites.forEach(i=>{const s=bySup[i.id];seen.add(i.id);let st=i.status==='revoked'?'revoked':s?(s.active?'active':'suspended'):i.status==='accepted'?'revoked':'pending';rows.push({email:i.id,name:(s&&s.name)||i.name||'',st,uid:s&&s.uid||s&&s.id||'',perms:(s?s.perms:i.perms)||{}})});
  L.supervisors.forEach(s=>{if(s.email&&seen.has(s.email))return;rows.push({email:s.email||'',name:s.name||'',st:s.active?'active':'suspended',uid:s.uid||s.id,perms:s.perms||{}})});
  const order={active:0,pending:1,suspended:2,revoked:3};rows.sort((a,b)=>order[a.st]-order[b.st]||a.email.localeCompare(b.email));
  if(!rows.length)return `<p class="small muted">لا يوجد مشرفون بعد. أضف أول مشرف بالأعلى.</p>`;
  return `<ul class="td-fb-list">${rows.map(r=>{const [lab,cls]=STATUS[r.st];const e=escH(r.email),u=escH(r.uid);
    const acts=r.st==='pending'?`<button type="button" class="btn sm sec" data-fb="revoke" data-email="${e}">إلغاء الدعوة</button>`
      :r.st==='active'?`<button type="button" class="btn sm sec" data-fb="suspend" data-uid="${u}">إيقاف</button><button type="button" class="btn sm red" data-fb="remove" data-uid="${u}">حذف</button>`
      :r.st==='suspended'?`<button type="button" class="btn sm" data-fb="activate" data-uid="${u}">تفعيل</button><button type="button" class="btn sm red" data-fb="remove" data-uid="${u}">حذف</button>`
      :`<button type="button" class="btn sm sec" data-fb="reinvite" data-email="${e}" data-name="${escH(r.name)}">إعادة الدعوة</button>`;
    const ed=FB.editing===r.email;const pe=r.st==='revoked'?'':`<button type="button" class="btn sm sec" data-fb="perms-edit" data-email="${e}">${ed?'إغلاق':'الصلاحيات'}</button>`;
    const editor=ed?`<div class="td-fb-pedit"><fieldset class="td-fb-perms"><legend>صلاحيات ${escH(r.name||r.email)}</legend>${permBoxes('e:'+r.email,r.perms)}</fieldset><button type="button" class="btn sm" data-fb="perms-save" data-email="${e}" data-uid="${u}">حفظ الصلاحيات</button></div>`:'';
    return `<li class="td-fb-row" data-row="${e}"><div class="td-fb-who"><b>${escH(r.name||'—')}</b><small dir="ltr">${e}</small></div><span class="td-fb-st ${cls}">${lab}</span>${permChips(r.perms)}<div class="td-fb-acts">${pe}${acts}</div>${editor}</li>`}).join('')}</ul>`}
function permBoxes(id,m){return PERMS.map(([k,l])=>`<label class="td-fb-perm"><input type="checkbox" data-fb-perm="${k}" data-fb-pg="${escH(id)}"${m&&m[k]?' checked':''}><span>${l}</span></label>`).join('')+
  '<small class="muted td-fb-perm-note">القرعة وتصفير التجربة تحتاجان «عرض الإجابات والتصحيح» وتُفعّلها تلقائيًا.</small>'}
const readPerms=id=>{const o={};document.querySelectorAll(`[data-fb-perm][data-fb-pg="${CSS.escape(id)}"]`).forEach(c=>{if(c.checked)o[c.dataset.fbPerm]=true});return fixPerms(o)};
const permChips=m=>{const ks=PERMS.filter(([k])=>m&&m[k]);return ks.length?`<div class="td-fb-chips">${ks.map(([k,l])=>`<span class="td-fb-chip">${l}</span>`).join('')}</div>`:'<div class="td-fb-chips"><span class="td-fb-chip none">بلا صلاحيات بعد</span></div>'};
function ownerCard(){const L=FB.list;const used=L?L.invites.filter(i=>i.status!=='revoked').length:0;
  return `<div class="card td-fb-card td-fb-owner" id="td-fb-owner"><div class="td-fb-hd"><span class="td-fb-ic" aria-hidden="true">👥</span><div><h3>إدارة المشرفين</h3><small>${L?`${AR(used)} من ${AR(MAX_SUP)} دعوات مستخدمة`:'…'}</small></div><button type="button" class="btn sm sec" data-fb="refresh" style="margin-inline-start:auto;flex:0 0 auto">تحديث</button></div>
    <div class="td-fb-inv"><label for="fb-new-email">بريد المشرف الجديد</label><input type="email" id="fb-new-email" dir="ltr" inputmode="email" autocomplete="off" placeholder="name@example.com">
      <label for="fb-new-name">اسم المشرف</label><input type="text" id="fb-new-name" maxlength="60" autocomplete="off" placeholder="مثال: أبو محمد">
      <fieldset class="td-fb-perms" id="fb-new-perms"><legend>الصلاحيات</legend>${permBoxes('new',{})}</fieldset>
      <button type="button" class="btn block" data-fb="invite"${used>=MAX_SUP?' disabled':''}>➕ دعوة مشرف</button></div>
    ${supRows()}
    <details class="td-fb-how"><summary>كيف يفعّل المشرف حسابه؟</summary><ol class="small"><li>تدعوه هنا ببريده.</li><li>يفتح المنصة ← لوحة الإدارة ← «تفعيل دعوة» ويكتب بريده وكلمة مرور خاصة به.</li><li>يصله رابط تأكيد؛ ينسخه ويلصقه في «لصق رابط البريد».</li><li>يدخل من «دخول» — يصبح مشرفًا تلقائيًا.</li></ol>
      <button type="button" class="btn sm sec" data-fb="copy-how">نسخ التعليمات لإرسالها</button></details>
    <p class="small muted">الإيقاف يمنع الدخول فورًا ويمكن التراجع عنه. الحذف يلغي الصلاحية ويحرّر مقعدًا؛ حساب البريد نفسه يُحذف من لوحة Firebase إن أردت.</p></div>`}
function serverCard(){const env=FB.env;const q=JSON.parse(localStorage.getItem(LS.q)||'[]');
  return `<div class="card td-fb-card" id="td-fb-server"><div class="td-fb-hd"><span class="td-fb-ic" aria-hidden="true">☁️</span><div><h3>السيرفر — الإجابات</h3><small>${escH(roleAr(FB.role))}: <span dir="ltr">${escH(FB.email)}</span></small></div><button type="button" class="btn sm sec" data-fb="signout" style="margin-inline-start:auto;flex:0 0 auto">خروج</button></div>
    <div class="td-fb-envs" role="radiogroup" aria-label="البيئة"><button type="button" role="radio" class="td-fb-tab${env==='trial'?' on':''}" aria-checked="${env==='trial'}" data-fb="env" data-env="trial">🧪 التجربة</button><button type="button" role="radio" class="td-fb-tab${env==='season1448'?' on':''}" aria-checked="${env==='season1448'}" data-fb="env" data-env="season1448">🌙 رمضان ١٤٤٨</button></div>
    ${FB.role==='supervisor'?`<p class="small muted">صلاحياتك:</p>${permChips(FB.perms)}`:''}
    ${hasP('viewAnswers')||hasP('export')?`<div class="row tight">${hasP('viewAnswers')?'<button type="button" class="btn" data-fb="pull">⬇️ جلب الإجابات</button>':''}${hasP('export')?'<button type="button" class="btn sec" data-fb="csv">📄 تصدير CSV</button>':''}${hasP('viewAnswers')?'<button type="button" class="btn sec" data-fb="keys">🔑 تحميل مفاتيح الإجابات</button>':''}</div>`:''}
    ${hasP('viewAnswers')||hasP('draw')||hasP('export')?'<div class="row tight"><a class="btn gold" href="#tdnights">📋 صفحة الليالي والقوائم</a></div>':''}
    ${hasP('editContent')?'<div class="row tight"><button type="button" class="btn sm sec" data-fb="saveq">💾 حفظ الأسئلة على السيرفر</button><button type="button" class="btn sm sec" data-fb="restoreq">⤵️ استعادة الأسئلة من السيرفر</button></div>':''}
    ${hasP('editContent')?`<div class="row tight"><label class="small" for="fb-ext" style="margin:0">تمديد اليوم على السيرفر</label><select id="fb-ext" style="max-width:120px">${[0,5,10,15,20,30,45,59].map(m=>`<option value="${m}">${m?AR(m)+' دقيقة':'بدون'}</option>`).join('')}</select><button type="button" class="btn sm sec" data-fb="extend">حفظ</button></div>`:''}
    ${hasP('editContent')?`<div class="row tight"><button type="button" class="btn sm sec" data-fb="upkeys">⬆️ رفع مفاتيح أسئلة هذا الجهاز</button>${env==='season1448'?'<button type="button" class="btn sm sec" data-fb="season-window">ضبط أيام رمضان على السيرفر</button>':''}</div>`:''}
    ${hasP('resetTrial')&&env==='trial'?'<div class="row tight"><button type="button" class="btn sm red" data-fb="wipe-server">🧹 تصفير التجربة على السيرفر</button></div>':''}
    ${hasP('stats')?`<details class="td-fb-sec" data-sec="stats"${FB.open==='stats'?' open':''}><summary>📊 الإحصائيات</summary><button type="button" class="btn sm sec" data-fb="stats-load">عرض</button><div id="fb-stats">${FB.statsHTML||''}</div></details>`:''}
    ${hasP('participants')?`<details class="td-fb-sec" data-sec="parts"${FB.open==='parts'?' open':''}><summary>👥 المشاركون</summary><button type="button" class="btn sm sec" data-fb="parts-load">تحميل القائمة</button><div id="fb-parts">${FB.partsHTML||''}</div></details>`:''}
    ${hasP('announcements')?`<details class="td-fb-sec" data-sec="ann"${FB.open==='ann'?' open':''}><summary>📢 الإعلانات للمشاركين</summary><label for="fb-ann">نص الإعلان</label><textarea id="fb-ann" rows="3" maxlength="500"></textarea><button type="button" class="btn sm" data-fb="ann-publish">نشر الإعلان</button><button type="button" class="btn sm sec" data-fb="ann-load">الإعلانات المنشورة</button><div id="fb-anns">${FB.annHTML||''}</div></details>`:''}
    ${!Object.keys(FB.perms||{}).length&&FB.role==='supervisor'?'<p class="small muted">لا توجد صلاحيات لحسابك بعد. اطلب من المشرف العام تحديدها.</p>':''}
    <p id="td-fb-msg" class="td-fb-msg${FB.err?' err':FB.msg?' ok':''}" role="status" aria-live="polite">${escH(FB.err||FB.msg)}</p>
    ${q.length?`<p class="small muted">إجابات بانتظار الإرسال من هذا الجهاز: ${AR(q.length)}</p>`:''}</div>`}
const ra0=window.rAdmin;
window.rAdmin=function(){const r=ra0.apply(this,arguments);try{if(FB.role){const host=$('admin');if(host){
  host.insertAdjacentHTML('afterbegin',(FB.role==='owner'?ownerCard():'')+serverCard());if(FB.role==='owner'&&!FB.list&&!FB.listing)loadList()}}}catch(e){console.error('fb admin',e)}return r};
try{if(R.admin===ra0)R.admin=window.rAdmin}catch(e){}
try{const lo=ACT['logout-admin'];ACT['logout-admin']=function(){if(FB.role)signOutAll();return lo&&lo.apply(this,arguments)}}catch(e){}

async function loadList(){FB.listing=1;try{const sy=await sync('season1448');FB.list=await sy.listSupervisors()}catch(e){say(errMsg(e),1)}FB.listing=0;
  const c=$('td-fb-owner');if(c){c.outerHTML=ownerCard()}}
async function loadKeys(silent){try{let n=0;for(const env of ['trial','season1448']){const sy=await sync(env);const m=await sy.listKeys();n+=window.tdApplyKeys?tdApplyKeys(m):0}
  if(!silent)say(n?`تم تحميل مفاتيح ${AR(n)} سؤال ✓`:'لا توجد مفاتيح على السيرفر بعد.');return n}catch(e){if(!silent)say(errMsg(e),1);return 0}}
async function signOutAll(){try{const sy=await sync('season1448');await sy.signOut()}catch(e){}FB.role=null;FB.perms={};setCaps();FB.email='';FB.list=null;localStorage.removeItem(LS.staff)}
function download(name,text){const b=new Blob([text],{type:'text/csv;charset=utf-8'});const a=document.createElement('a');a.href=URL.createObjectURL(b);a.download=name;document.body.appendChild(a);a.click();setTimeout(()=>{URL.revokeObjectURL(a.href);a.remove()},1500)}
async function serverDays(sy){const w=await sy.getWindow();if(!w)return[];const to=Math.min(w.lastDay,rDay());const d=[];for(let x=w.firstDay;x<=to;x++)d.push(x);return d}

/* ───── الأحداث (بلا معالجات مضمّنة) ───── */
const tsMs=t=>t&&t.toMillis?t.toMillis():t&&t.seconds?t.seconds*1e3:+t||0;
async function act(k,b){const v=id=>{const e=$(id);return e?e.value:''};
  if(k==='tab'){FB.tab=b.dataset.tab;FB.paste=null;say('');rerender();return}
  if(k==='env'){FB.env=b.dataset.env;say('');rerender();return}
  if(k==='paste-clear'){FB.paste=null;rerender();return}
  if(FB.busy)return;busy(true);
  try{
    if(k==='signin'){const e=v('fb-email').trim(),p=v('fb-pw');if(!emailOk(e)||!p){say('اكتب البريد وكلمة المرور.',1);return}
      say('جارٍ الدخول…');const sy=await sync('season1448');await sy.supervisorSignIn(e,p);const cu=sy.auth.currentUser;if(cu&&cu.reload)await cu.reload().catch(()=>{});const r=(cu&&cu.emailVerified===false)?'unverified':await resolveRole(sy);
      if(r==='owner'||r==='supervisor'){say('');try{sessionStorage.setItem('tadabbur.nq_adm','')}catch(x){}rerender();toast(`أهلًا ${roleAr(r)} ✓`);return}
      if(r==='unverified'){say('بريدك لم يُؤكَّد بعد. افتح رسالة التأكيد وانسخ الرابط والصقه في «لصق رابط البريد»، أو اضغط لإعادة الإرسال.',1);
        const m=$('td-fb-msg');m&&m.insertAdjacentHTML('afterend','<button type="button" class="btn sm sec" data-fb="resend">إعادة إرسال رابط التأكيد</button>');return}
      await sy.signOut();say(r==='revoked'?'أُلغيت دعوة هذا الحساب. تواصل مع المشرف العام.':'هذا الحساب لا يملك صلاحية الإشراف. تواصل مع المشرف العام.',1);return}
    if(k==='resend'){const sy=await sync('season1448');await sy.sendVerification();say('أُرسل رابط تأكيد جديد إلى بريدك ✓');return}
    if(k==='signup'){const e=v('fb-iemail').trim(),p=v('fb-ipw'),p2=v('fb-ipw2');
      if(!emailOk(e))return say('اكتب البريد المدعو بشكل صحيح.',1);if(!pwOk(p))return say('كلمة المرور: ٨ أحرف أو أكثر وفيها حرف كبير وحرف صغير ورقم ورمز.',1);if(p!==p2)return say('كلمتا المرور غير متطابقتين.',1);
      const sy=await sync('season1448');await sy.signUpSupervisor(e,p);await sy.signOut();FB.tab='paste';rerender();
      say('تم إنشاء الحساب ✓ أرسلنا رابط تأكيد إلى بريدك. انسخ الرابط والصقه هنا، ثم ادخل من «دخول».');return}
    if(k==='reset'){const e=v('fb-remail').trim();if(!emailOk(e))return say('اكتب البريد بشكل صحيح.',1);const sy=await sync('season1448');
      try{await sy.sendPasswordReset(e)}catch(x){if(x&&x.code!=='auth/user-not-found')throw x}
      FB.tab='paste';rerender();say('إن كان البريد مسجّلًا فسيصلك رابط تغيير كلمة المرور. انسخ الرابط والصقه هنا.');return}
    if(k==='paste'){const {code,mode}=parseLink(v('fb-link'));if(!code)return say('لم أجد رمز الرابط. انسخ الرابط كاملًا من البريد ثم الصقه.',1);
      const sy=await sync('season1448');let m=mode;
      if(!m){try{const i=await sy.checkActionCode(code);m=i.operation==='PASSWORD_RESET'?'resetPassword':i.operation==='VERIFY_EMAIL'?'verifyEmail':i.operation}catch(x){throw x}}
      if(m==='verifyEmail'){await sy.applyActionCode(code);FB.tab='login';rerender();say('تم تأكيد بريدك ✓ ادخل الآن من «دخول».');return}
      if(m==='resetPassword'){const email=await sy.verifyResetCode(code);FB.paste={mode:m,code,email};rerender();return}
      return say('هذا الرابط من نوع غير مدعوم هنا.',1)}
    if(k==='newpw'){const p=v('fb-npw'),p2=v('fb-npw2');if(!pwOk(p))return say('كلمة المرور: ٨ أحرف أو أكثر وفيها حرف كبير وحرف صغير ورقم ورمز.',1);if(p!==p2)return say('كلمتا المرور غير متطابقتين.',1);
      const sy=await sync('season1448');await sy.confirmReset(FB.paste.code,p);FB.paste=null;FB.tab='login';rerender();say('تم حفظ كلمة المرور الجديدة ✓ ادخل الآن.');return}
    if(k==='signout'){await signOutAll();say('');rerender();toast('تم الخروج');return}
    /* المشرف العام */
    if(['invite','revoke','reinvite','suspend','activate','remove','refresh','copy-how','perms-edit','perms-save'].includes(k)&&FB.role!=='owner')return say('هذه العملية للمشرف العام فقط.',1);
    const NEED={saveq:'editContent',restoreq:'editContent',pull:'viewAnswers',keys:'viewAnswers',csv:'export',extend:'editContent',upkeys:'editContent','season-window':'editContent','wipe-server':'resetTrial','stats-load':'stats','parts-load':'participants','part-rename':'participants','ann-publish':'announcements','ann-load':'announcements','ann-del':'announcements'};
    if(NEED[k]&&!hasP(NEED[k]))return say('ليست لديك صلاحية «'+PERM_AR[NEED[k]]+'».',1);
    const sy=await sync(['saveq','restoreq','pull','csv','extend','season-window','wipe-server','stats-load','parts-load','part-rename','ann-publish','ann-load','ann-del'].includes(k)?FB.env:'season1448');
    if(k==='perms-edit'){FB.editing=FB.editing===b.dataset.email?null:b.dataset.email;const c=$('td-fb-owner');if(c)c.outerHTML=ownerCard();return}
    if(k==='perms-save'){const pm=readPerms('e:'+b.dataset.email);await sy.setPerms({uid:b.dataset.uid||null,email:b.dataset.email,perms:pm});FB.editing=null;FB.list=null;await loadList();say('حُفظت الصلاحيات ✓');return}
    if(k==='saveq'){const r=window.tdFbSaveQuestions?await tdFbSaveQuestions(sy,FB.env):0;say(`حُفظت ${AR(r)} سؤال على السيرفر (بدون المفاتيح) ✓`);return}
    if(k==='restoreq'){const r=window.tdFbRestoreQuestions?await tdFbRestoreQuestions(sy):0;say(r?`استُعيد ${AR(r)} سؤال ناقص ✓`:'لا توجد أسئلة ناقصة على هذا الجهاز.');return}
    if(k==='wipe-server'){if(!confirm('تصفير التجربة على السيرفر؟ ستُحذف كل إجابات التجربة ومشاركيها وقرعاتها نهائيًا. أسئلة التجربة تبقى.'))return;await sy.wipeTrial();say('صُفّرت التجربة على السيرفر ✓');return}
    if(k==='stats-load'){const L=await sy.listStats();const s0=L.find(x=>x.id==='summary');FB.open='stats';
      FB.statsHTML=s0?`<div class="stats"><div class="stat"><b>${AR(s0.answers||0)}</b><span>إجابة</span></div><div class="stat"><b>${AR(s0.participants||0)}</b><span>مشارك</span></div><div class="stat"><b>${AR(s0.days||0)}</b><span>يوم</span></div></div>`:'<p class="small muted">لا توجد إحصائيات بعد (تُحدَّث عند جلب الإجابات).</p>';
      const h=$('fb-stats');if(h)h.innerHTML=FB.statsHTML;return}
    if(k==='parts-load'){const L=await sy.listParticipants();let DN={};try{DN=await sy.listDisplayNames()}catch(x){}FB.open='parts';
      FB.partsHTML=L.length?`<ul class="td-fb-list">${L.map(x=>`<li class="td-fb-row"><div class="td-fb-who"><input type="text" maxlength="60" value="${escH(DN[x.uid||x.id]||x.name)}" data-orig="${escH(DN[x.uid||x.id]||x.name)}" data-fb-pname="${escH(x.uid||x.id)}" aria-label="اسم المشارك"><small dir="ltr">${escH(x.mobile||'')} ${escH(x.city||'')}</small></div><button type="button" class="btn sm sec" data-fb="part-rename" data-uid="${escH(x.uid||x.id)}">حفظ الاسم</button></li>`).join('')}</ul>`:'<p class="small muted">لا يوجد مشاركون بعد.</p>';
      const h=$('fb-parts');if(h)h.innerHTML=FB.partsHTML;return}
    if(k==='part-rename'){const i=document.querySelector(`[data-fb-pname="${CSS.escape(b.dataset.uid)}"]`);const n=i?i.value.trim():'';if(!n)return say('اكتب الاسم.',1);
      /* الأصل لا يُعدَّل أبدًا: يُكتب الاسم المصحَّح في displayNames والتاريخ في سجل التدقيق */
      await sy.setDisplayName(b.dataset.uid,n,(i&&i.dataset.orig)||'');window.tdFbSetName&&tdFbSetName(b.dataset.uid,n);say('حُفظ الاسم المصحَّح ✓ (الاسم الأصلي محفوظ)');return}
    if(k==='ann-publish'){const t=v('fb-ann').trim();if(!t)return say('اكتب نص الإعلان.',1);await sy.publishAnnouncement('a'+Date.now().toString(36),t);const e=$('fb-ann');if(e)e.value='';say('نُشر الإعلان ✓');busy(false);return act('ann-load',b)}
    if(k==='ann-load'){const L=(await sy.listAnnouncements()).sort((a,c)=>tsMs(c.at)-tsMs(a.at));FB.open='ann';
      FB.annHTML=L.length?`<ul class="td-fb-list">${L.map(x=>`<li class="td-fb-row"><div class="td-fb-who">${escH(x.text)}</div><button type="button" class="btn sm red" data-fb="ann-del" data-id="${escH(x.id)}">حذف</button></li>`).join('')}</ul>`:'<p class="small muted">لا توجد إعلانات.</p>';
      const h=$('fb-anns');if(h)h.innerHTML=FB.annHTML;return}
    if(k==='ann-del'){if(!confirm('حذف هذا الإعلان؟'))return;await sy.deleteAnnouncement(b.dataset.id);say('حُذف الإعلان ✓');busy(false);return act('ann-load',b)}
    if(k==='refresh'){FB.list=null;await loadList();return}
    if(k==='invite'){const e=v('fb-new-email').trim().toLowerCase(),n=v('fb-new-name').trim();if(!emailOk(e))return say('اكتب بريد المشرف بشكل صحيح.',1);if(!n)return say('اكتب اسم المشرف.',1);
      await sy.inviteSupervisor(e,n,readPerms('new'));FB.list=null;await loadList();say(`تمت دعوة ${n} ✓ أرسل له التعليمات ليفعّل حسابه.`);return}
    if(k==='reinvite'){const r0=FB.list&&FB.list.invites.find(i=>i.id===b.dataset.email);await sy.inviteSupervisor(b.dataset.email,b.dataset.name||'مشرف',(r0&&r0.perms)||{});FB.list=null;await loadList();say('أُعيدت الدعوة ✓');return}
    if(k==='revoke'){if(!confirm('إلغاء دعوة '+b.dataset.email+'؟'))return;await sy.revokeInvite(b.dataset.email);FB.list=null;await loadList();say('أُلغيت الدعوة ✓');return}
    if(k==='suspend'||k==='activate'){if(k==='suspend'&&!confirm('إيقاف هذا المشرف؟ لن يستطيع الدخول حتى تعيد تفعيله.'))return;await sy.setSupervisorActive(b.dataset.uid,k==='activate');FB.list=null;await loadList();say(k==='activate'?'تم التفعيل ✓':'تم الإيقاف ✓');return}
    if(k==='remove'){if(!confirm('حذف هذا المشرف نهائيًا من الإشراف؟'))return;await sy.removeSupervisor(b.dataset.uid);FB.list=null;await loadList();say('تم الحذف ✓');return}
    if(k==='copy-how'){const t='دعوة للإشراف على مسابقة تدبّر:\n١) افتح '+location.origin+location.pathname+'#admin\n٢) اختر «تفعيل دعوة» واكتب بريدك هذا وكلمة مرور خاصة بك.\n٣) انسخ رابط التأكيد من بريدك والصقه في «لصق رابط البريد».\n٤) ادخل من «دخول».';
      try{await navigator.clipboard.writeText(t);say('نُسخت التعليمات ✓')}catch(x){say(t)}return}
    /* المشرفون (والمشرف العام) */
    if(k==='keys'){await loadKeys(false);return}
    if(k==='pull'){say('جارٍ الجلب…');const days=await serverDays(sy);if(!days.length)return say('لا توجد أيام مفتوحة على السيرفر لهذه البيئة بعد.',1);
      await loadKeys(true);let rows=[];for(const d of days)rows=rows.concat(await sy.listAnswers(d));
      const parts={};try{(await sy.listParticipants()).forEach(p=>{parts[p.uid||p.id]=p})}catch(x){}
      const r=window.tdFbMerge?tdFbMerge(FB.env,rows,parts):{added:0,skipped:0};
      try{await sy.saveStats('summary',{answers:rows.length,participants:new Set(rows.map(x=>x.uid)).size,days:days.length})}catch(x){}say(`تم الجلب ✓ إجابات جديدة: ${AR(r.added)} — موجودة مسبقًا: ${AR(r.skipped)}`);try{R.tdhub&&cur==='tdhub'&&R.tdhub()}catch(x){}return}
    if(k==='csv'){const d=rDay();const t=await sy.exportCsv(d);download(`tadabbur-${FB.env}-${new Date(d*864e5).toISOString().slice(0,10)}.csv`,t);say('تم التصدير ✓');return}
    if(k==='extend'){const w=await sy.getWindow();if(!w)return say('لا توجد نافذة لهذه البيئة على السيرفر.',1);await sy.extendToday(+v('fb-ext')||0,w);say('حُفظ التمديد على السيرفر ✓');return}
    if(k==='upkeys'){let n=0;const qs=S.questions.filter(q=>(q.correct||q.kw)&&!q.fromSeed);
      for(const env of ['trial','season1448']){const s2=await sync(env);for(const q of qs){const d={correct:String(q.correct||''),ansText:String(q.ansText||'')};if(q.kw)d.kwJ=JSON.stringify(q.kw);await s2.saveKeyById(q.id,d);n++}}
      say(`رُفعت مفاتيح ${AR(qs.length)} سؤال ✓`);return}
    if(k==='season-window'){const rs=typeof ramStart==='function'?ramStart():null;if(!rs)return say('حدّد بداية رمضان في الإعدادات أولًا.',1);
      const f=rDay(Date.parse(rs+'T12:00:00Z')),w=(await sy.getWindow())||{};if(!confirm('ضبط أيام رمضان على السيرفر من '+rs+' لمدة ٣٠ يومًا؟'))return;
      await sy.saveWindow({enabled:true,firstDay:f,lastDay:f+29,extra:w.extra||{}});say('ضُبطت أيام رمضان ✓');return}
  }catch(e){console.warn('fb',k,e&&e.code);say(errMsg(e),1)}finally{busy(false)}}
document.addEventListener('click',ev=>{const b=ev.target.closest&&ev.target.closest('[data-fb]');if(!b||b.tagName!=='BUTTON')return;ev.preventDefault();act(b.dataset.fb,b)});
document.addEventListener('change',ev=>{const c=ev.target;if(!c||!c.dataset||!c.dataset.fbPerm||!c.checked)return;
  (PERM_NEEDS[c.dataset.fbPerm]||[]).forEach(n=>{const d=document.querySelector(`[data-fb-perm="${n}"][data-fb-pg="${CSS.escape(c.dataset.fbPg)}"]`);if(d)d.checked=true})});
document.addEventListener('input',ev=>{const i=ev.target;if(!i||!i.dataset||!i.dataset.fbMeter)return;const r=pwRules(i.value);const m=$(i.dataset.fbMeter+'-meter');
  m&&m.querySelectorAll('li').forEach(li=>li.classList.toggle('ok',!!r[li.dataset.k]))});
document.addEventListener('keydown',ev=>{if(ev.key!=='Enter')return;const t=ev.target;if(t&&(t.id==='fb-pw'||t.id==='fb-email')){ev.preventDefault();const b=document.querySelector('[data-fb="signin"]');b&&b.click()}});

/* ───── مزامنة إجابات المشاركين (إنشاء فقط) ───── */
const qGet=()=>{try{return JSON.parse(localStorage.getItem(LS.q)||'[]')}catch(e){return[]}};
const qSet=a=>{try{localStorage.setItem(LS.q,JSON.stringify(a.slice(-60)))}catch(e){}};
window.tdFbAnswer=function(q,n,isTrial){if(!fbOn()||!q)return;const s=(typeof me==='function'&&me())||{};
  const env=isTrial?'trial':'season1448';const it={env,day:rDay(),slot:window.tdFbSlot?tdFbSlot(q):(+q.slot||1),a:String(n).slice(0,500),qid:q.id,
    name:String(s.rname||S.currentUser||'مشارك').slice(0,60),mobile:s.mobile||'',city:s.city||'',gender:s.gender||'',t:Date.now()};
  if(it.slot<1||it.slot>2)return;const a=qGet().filter(x=>!(x.env===env&&x.qid===q.id&&x.day===it.day));a.push(it);qSet(a);flush()};
let flushing=false;
async function flush(){if(flushing||!fbOn())return;const a=qGet();if(!a.length)return;flushing=true;let keep=[];
  try{for(const it of a){try{const sy=await sync(it.env);
      if(!localStorage.getItem(LS.reg+it.env)){await sy.registerParticipant(it.name,{mobile:it.mobile,city:it.city,gender:it.gender});localStorage.setItem(LS.reg+it.env,'1')}
      const r=await sy.submitAnswer({name:it.name,slot:it.slot,text:it.a,day:it.day});
      if(r.status==='closed'){toast('تعذّر تسجيل إجابتك على السيرفر: انتهى وقت الإرسال.');console.warn('fb closed',it.qid)}
    }catch(e){keep.push(it);console.warn('fb submit',e&&e.code)}}}
  finally{const now_=qGet();keep=keep.concat(now_.filter(x=>!a.includes(x)&&!a.some(y=>y.t===x.t&&y.qid===x.qid)));qSet(keep);flushing=false;
    if(keep.length)toast('سيُعاد إرسال إجابتك للسيرفر تلقائيًا عند توفر الاتصال.')}}
window.tdFbFlush=flush;
/* إعلانات المشرفين للمشاركين: قراءة عامة خفيفة بلا تحميل الحزمة */
const ANN_URL=env=>'https://firestore.googleapis.com/v1/projects/tadabbur-1448/databases/(default)/documents/envs/'+env+'/announcements?pageSize=20';
async function loadAnnouncements(){if(!fbOn())return;let out=[];
  for(const env of ['trial','season1448']){try{const r=await fetch(ANN_URL(env),{credentials:'omit',cache:'no-store'});if(!r.ok)continue;const j=await r.json();
    (j.documents||[]).forEach(d=>{const f=d.fields||{};const t=f.text&&f.text.stringValue;const at=Date.parse((f.at&&f.at.timestampValue)||d.createTime||0);const until=f.until&&Date.parse(f.until.timestampValue);
      if(t&&(!until||until>Date.now()))out.push({t,at})})}catch(e){}}
  out.sort((a,b)=>b.at-a.at);window.__tdAnn=out.slice(0,2);paintAnn()}
function paintAnn(){const L=window.__tdAnn||[];const host=$('home');let el=$('td-ann');if(!host||!L.length){el&&el.remove();return}
  if(!el){el=document.createElement('div');el.id='td-ann';el.className='card td-fb-ann';el.setAttribute('role','status');host.insertAdjacentElement('afterbegin',el)}
  el.innerHTML=L.map(a=>`<p><span aria-hidden="true">📢</span> ${escH(a.t)}</p>`).join('')}
{const o=R.home;if(typeof o==='function'){R.home=function(){const r=o.apply(this,arguments);try{paintAnn()}catch(e){}return r}}}
setTimeout(loadAnnouncements,1500);
window.addEventListener('online',()=>flush());
setInterval(()=>{if(qGet().length)flush()},60000);
if(qGet().length)setTimeout(flush,3000);
restore();
rerender();
})();
