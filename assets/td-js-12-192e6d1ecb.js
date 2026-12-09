/* تدبّر — «جوال بني غنمي»: التواصل، الشكاوى والاستفسارات، رسائل التنبيه للمشرفين، مزايا (الشاشة الرئيسية، ذكّرني، شارك).
   وحدة مستقلة (لا تلمس fb.js ولا قواعد Firestore): كل الإرسال روابط wa.me عادية يضغطها المستخدم؛ لا شيء يُرسل تلقائيًا ولا يُحفظ في أي سيرفر.
   متوافقة مع CSP الصارمة: بلا سكربت مضمّن ولا معالجات on* — كل الأحداث بـ addEventListener. */
(function(){'use strict';
const PHONE_LOCAL='0590424447',PHONE_SHOW='059 042 4447',PHONE_INTL='966590424447',LABEL='جوال بني غنمي';
const SITE='https://raed-educational.github.io/tadabbur/',BUILD='mxfxum29',APPV='V12';
const SEASON='مسابقة تدبّر — الموسم الثامن ١٤٤٨هـ';
const arD=s=>String(s).replace(/\d/g,d=>'٠١٢٣٤٥٦٧٨٩'[d]);
const A_=n=>typeof AR==='function'?AR(n):arD(n);
const E_=s=>typeof esc==='function'?esc(s):String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const $_=id=>document.getElementById(id);
const nowMs=()=>typeof now==='function'?now():Date.now();

/* ───── روابط واتساب ───── */
const waLink=(text,toPhone)=>'https://wa.me/'+(toPhone===false?'':PHONE_INTL)+'?text='+encodeURIComponent(text);
const waAnyLink=text=>'https://wa.me/?text='+encodeURIComponent(text);   // بلا رقم: يختار المشرف قائمة البث أو المجموعة داخل واتساب

/* ───── اليوم ───── */
function curDay(){const t=typeof tdTrialDayToday==='function'?tdTrialDayToday():0;if(t)return{k:'t',n:t};const d=typeof ramDay==='function'?ramDay():0;return d?{k:'r',n:d}:{k:'',n:0}}
const ordOf=n=>(typeof window.tdRamOrd==='function'&&window.tdRamOrd(n))||A_(n);
function dayLabel(k,n){if(k==='t')return 'يوم التجربة '+A_(n);if(k==='r')return 'اليوم '+ordOf(n)+' من رمضان';return ''}
function resolve(code){if(!code||code==='a')return curDay();const m=/^([tr])(\d+)$/.exec(code);return m?{k:m[1],n:+m[2]}:{k:'',n:0}}
function qRefs(k,n){let qs=[];try{if(k==='t')qs=S.questions.filter(q=>/^tdq3-/.test(q.id)&&+q.day===n);else if(k==='r'){const d=dayDate(n);qs=S.questions.filter(q=>!q.fromSeed&&qDate(q)===d)}}catch(e){}
  return [...new Set(qs.map(q=>String(q.ref||'').trim()).filter(Boolean))]}
const hm=(t,f)=>{try{return typeof hm12==='function'?hm12(t):t}catch(e){return f}};
function minus1h(hhmm){const [h,m]=String(hhmm||'22:00').split(':').map(Number);const t=((h*60+m-60)%1440+1440)%1440;return String(Math.floor(t/60)).padStart(2,'0')+':'+String(t%60).padStart(2,'0')}
const sett=()=>{try{return S.settings||{}}catch(e){return{}}};

/* ───── رسائل التنبيه للمشرفين ───── */
function composeAlert(kind,code){const {k,n}=resolve(code),lbl=dayLabel(k,n),tr=k==='t'?'🧪 (تجربة) ':'';
  const open=sett().open||'05:00',close=sett().close||'22:00';
  const sub=SEASON+(lbl?' · سؤال '+lbl:'');
  let L;
  if(kind==='main'){const refs=qRefs(k,n);
    L=[tr+'🌙 نزل السؤال على المنصة الآن',sub,refs.length?'📖 '+refs.join(' • '):null,'','توجّه إلى المنصة وسجّل دخولك ثم أجب عن السؤال:',SITE,'','⏰ يُفتح السؤال من '+hm(open,open)+' إلى '+hm(close,close)+' بتوقيت الرياض','— '+LABEL]}
  else if(kind==='closing'){
    L=[tr+'⏳ بقيت ساعة على إغلاق السؤال',sub,'','آخر وقت للإجابة الساعة '+hm(close,close)+' بتوقيت الرياض. ادخل المنصة وأجب قبل انتهاء الوقت:',SITE,'','— '+LABEL]}
  else{
    L=[tr+'🏆 نُشرت نتيجة القرعة',(k==='t'?'قرعة '+lbl:k==='r'?'قرعة '+lbl:'قرعة الليلة')+' — '+SEASON,'','افتح المنصة وشاهد القرعة والفائزين:',SITE+'#lottery','','— '+LABEL]}
  return L.filter(x=>x!==null).join('\n')}
const ALERT_KINDS=[['main','🌙 نزل السؤال على المنصة الآن'],['closing','⏳ قبل الإغلاق بساعة'],['results','🏆 نتيجة القرعة']];

/* ───── الشكاوى والاستفسارات ───── */
const TYPES=[['complaint','شكوى','📣'],['inquiry','استفسار','❓'],['suggestion','اقتراح','💡'],['tech','مشكلة تقنية','🛠️']];
const typeLabel=v=>(TYPES.find(t=>t[0]===v)||TYPES[0])[1];
function parseUA(ua){ua=String(ua||'');let device='جهاز غير معروف',os='',br='غير معروف',bv='';
  if(/iPhone/.test(ua))device='iPhone';else if(/iPad/.test(ua))device='iPad';else if(/iPod/.test(ua))device='iPod';
  else if(/Android/.test(ua)){const m=/Android [\d.]+;\s*([^;)]+)/.exec(ua);device='Android'+(m&&!/^(U|wv|Mobile)$/.test(m[1].trim())?' · '+m[1].trim():'')}
  else if(/Macintosh/.test(ua))device='Mac';else if(/Windows/.test(ua))device='Windows';else if(/Linux/.test(ua))device='Linux';
  let m;if((m=/OS (\d+)[_.](\d+)/.exec(ua))&&/iP(hone|ad|od)/.test(ua))os='iOS '+m[1]+'.'+m[2];else if((m=/Android ([\d.]+)/.exec(ua)))os='Android '+m[1];else if((m=/Windows NT ([\d.]+)/.exec(ua)))os='Windows '+m[1];else if((m=/Mac OS X (\d+)[_.](\d+)/.exec(ua)))os='macOS '+m[1]+'.'+m[2];
  if((m=/(CriOS|Chrome)\/(\d+)/.exec(ua))&&!/Edg|OPR/.test(ua)){br='Chrome';bv=m[2]}else if((m=/FxiOS\/(\d+)/.exec(ua))){br='Firefox';bv=m[1]}else if((m=/EdgiOS?\/(\d+)|Edg\/(\d+)/.exec(ua))){br='Edge';bv=m[1]||m[2]}
  else if((m=/Version\/([\d.]+).*Safari/.exec(ua))){br='Safari';bv=m[1]}else if(/Safari/.test(ua)){br='Safari'}
  return{device,os,browser:br,bver:bv}}
function techInfo(){const w=window,n=navigator;const u=parseUA(n.userAgent);
  let standalone=false;try{standalone=!!(n.standalone||(w.matchMedia&&w.matchMedia('(display-mode: standalone)').matches))}catch(e){}
  let tz='';try{tz=Intl.DateTimeFormat().resolvedOptions().timeZone||''}catch(e){}
  let ts='';try{ts=new Intl.DateTimeFormat('en-GB',{timeZone:'Asia/Riyadh',year:'numeric',month:'2-digit',day:'2-digit',hour:'2-digit',minute:'2-digit',hour12:false}).format(new Date(nowMs()))}catch(e){}
  const night=document.body&&document.body.classList.contains('night');
  return{version:'تدبّر '+APPV+' · بناء '+BUILD,device:u.device+(u.os?' · '+u.os:''),browser:u.browser+(u.bver?' '+u.bver:''),mode:standalone?'تطبيق مثبّت على الشاشة الرئيسية':'متصفح',
    screen:(w.innerWidth||0)+'×'+(w.innerHeight||0)+' (×'+(w.devicePixelRatio||1)+')',lang:(n.language||'')+(tz?' · '+tz:''),online:n.onLine===false?'غير متصل':'متصل',time:ts+' (الرياض)',theme:night?'ليلي':'نهاري',ua:String(n.userAgent||'').slice(0,140)}}
function techLines(t){return['🔧 *حالة تقنية*','الإصدار: '+t.version,'الجهاز: '+t.device,'المتصفح: '+t.browser+' — '+t.mode,'الشاشة: '+t.screen,'اللغة/المنطقة: '+t.lang,'الاتصال: '+t.online,'الوقت: '+t.time,'المظهر: '+t.theme]}
function composeComplaint(o){o=o||{};const ty=typeLabel(o.type),{k,n}=resolve(o.day||'a');const lbl=o.day==='none'?'':dayLabel(k,n);
  const L=['*📩 '+ty+' — '+SEASON+'*','الاسم: '+(String(o.name||'').trim()||'—'),'اليوم: '+(lbl?lbl+(k==='t'?' (تجربة)':''):'غير محدد'),'النوع: '+ty,'────────','الرسالة:',String(o.message||'').trim(),'────────'];
  if(o.tech)L.push(...techLines(o.techInfo||techInfo()));
  return L.join('\n')}
function fabText(){const nm=((typeof me==='function'&&me())||{}).rname;return ['السلام عليكم ورحمة الله وبركاته 🌙','تواصلت معكم من منصة '+SEASON+'.',nm?'الاسم: '+nm:null,'أودّ التواصل بخصوص: '].filter(x=>x!==null).join('\n')}

/* ───── ملف التذكير .ics ───── */
const enc=new TextEncoder();
function foldLine(l){if(enc.encode(l).length<=75)return l;const out=[];let cur='',bytes=0,lim=75;
  for(const ch of l){const b=enc.encode(ch).length;if(bytes+b>lim){out.push(cur);cur=' '+ch;bytes=1+b;lim=75}else{cur+=ch;bytes+=b}}
  out.push(cur);return out.join('\r\n')}
const icsEsc=s=>String(s).replace(/\\/g,'\\\\').replace(/\r?\n/g,'\\n').replace(/;/g,'\\;').replace(/,/g,'\\,');
const p2=n=>String(n).padStart(2,'0');
function stampUTC(ms){const d=new Date(ms);return d.getUTCFullYear()+p2(d.getUTCMonth()+1)+p2(d.getUTCDate())+'T'+p2(d.getUTCHours())+p2(d.getUTCMinutes())+p2(d.getUTCSeconds())+'Z'}
function ramDates(){let rs='2027-02-08';try{if(typeof ramStart==='function')rs=ramStart()||rs}catch(e){}
  const [y,m,d]=rs.split('-').map(Number);return Array.from({length:30},(_,i)=>{const t=new Date(Date.UTC(y,m-1,d+i));return t.getUTCFullYear()+p2(t.getUTCMonth()+1)+p2(t.getUTCDate())})}
function addMin(hhmm,min){const [h,m]=hhmm.split(':').map(Number);const t=h*60+m+min;return p2(Math.floor(t/60)%24)+p2(t%60)+'00'}
function buildICS(opt){opt=Object.assign({open:true,closing:true,draw:false},opt||{});const open=sett().open||'05:00',close=sett().close||'22:00',draw=sett().drawAt||'23:00';
  const dates=ramDates(),stamp=stampUTC(nowMs());const L=['BEGIN:VCALENDAR','VERSION:2.0','PRODID:-//Tadabbur//Ramadan 1448//AR','CALSCALE:GREGORIAN','METHOD:PUBLISH','X-WR-CALNAME:'+icsEsc('تذكير مسابقة تدبّر ١٤٤٨هـ'),'X-WR-TIMEZONE:Asia/Riyadh',
    'BEGIN:VTIMEZONE','TZID:Asia/Riyadh','BEGIN:STANDARD','DTSTART:19700101T000000','TZOFFSETFROM:+0300','TZOFFSETTO:+0300','TZNAME:+03','END:STANDARD','END:VTIMEZONE'];
  const ev=(i,kind,hhmm,minLen,title,desc,alarmTxt)=>{const d=dates[i];const st=hhmm.replace(':','')+'00';
    L.push('BEGIN:VEVENT','UID:td1448-d'+(i+1)+'-'+kind+'@raed-educational.github.io','DTSTAMP:'+stamp,'DTSTART;TZID=Asia/Riyadh:'+d+'T'+st,'DTEND;TZID=Asia/Riyadh:'+d+'T'+addMin(hhmm,minLen),
      'SUMMARY:'+icsEsc(title),'DESCRIPTION:'+icsEsc(desc+'\n'+SITE),'URL:'+SITE,'TRANSP:TRANSPARENT','BEGIN:VALARM','ACTION:DISPLAY','DESCRIPTION:'+icsEsc(alarmTxt),'TRIGGER:PT0S','END:VALARM','END:VEVENT')};
  for(let i=0;i<30;i++){const nm=ordOf(i+1);
    if(opt.open)ev(i,'open',open,15,'🌙 نزل سؤال اليوم '+nm+' — مسابقة تدبّر','توجّه إلى المنصة وسجّل دخولك وأجب عن سؤال اليوم.','نزل السؤال على المنصة الآن');
    if(opt.closing)ev(i,'closing',minus1h(close),30,'⏳ بقيت ساعة على إغلاق سؤال اليوم '+nm,'آخر وقت للإجابة الساعة '+hm(close,close)+' بتوقيت الرياض.','بقيت ساعة على إغلاق السؤال');
    if(opt.draw)ev(i,'draw',draw,30,'🏆 قرعة الليلة — مسابقة تدبّر','القرعة الساعة '+hm(draw,draw)+' — افتح المنصة وشاهد الفائزين.','قرعة تدبّر الآن')}
  L.push('END:VCALENDAR');return L.map(foldLine).join('\r\n')+'\r\n'}
function downloadFile(name,text,type){const blob=new Blob([text],{type});const url=URL.createObjectURL(blob);const a=document.createElement('a');a.href=url;a.download=name;a.rel='noopener';a.hidden=true;document.body.appendChild(a);a.click();setTimeout(()=>{a.remove();URL.revokeObjectURL(url)},4000)}

window.tdContact={subscribeText,waLink,waAnyLink,composeAlert,composeComplaint,techInfo,parseUA,buildICS,foldLine,fabText,PHONE_INTL,PHONE_LOCAL,LABEL,SITE,canAlert:()=>canAlert()};

function subscribeText(){const nm=myName();return ['السلام عليكم ورحمة الله وبركاته 🌙','أرغب في الاشتراك في تنبيه «نزل السؤال على المنصة الآن» — '+SEASON+'.',nm?'الاسم: '+nm:null].filter(x=>x!==null).join('\n')}
function homeCard(){return `<div class="card td-card td-hero td-ct-home" data-ct-home><div class="td-hero-t"><span class="td-hero-ic" aria-hidden="true">📱</span><div><h2>${LABEL}</h2><p>للتواصل، والشكاوى والاستفسارات، وتنبيه نزول السؤال</p></div></div>
  <div class="td-ct-big"><bdi dir="ltr" class="td-ct-numbig" data-ct-num>${PHONE_SHOW}</bdi><button type="button" class="btn sm sec td-ct-copy" data-ct="copynum" aria-label="نسخ رقم ${LABEL}">📋 نسخ</button></div>
  <a class="btn block td-ct-main" data-ct-wa data-ct-home-wa href="${E_(waLink(fabText()))}" target="_blank" rel="noopener noreferrer">${WA_SVG}<span>تواصل عبر ${LABEL}</span></a>
  <a class="btn block sec td-ct-cmp" href="#contact" data-ct-home-form>📝 الشكاوى والاستفسارات</a>
  <a class="btn block gold td-ct-sub" data-ct-sub href="${E_(waLink(subscribeText()))}" target="_blank" rel="noopener noreferrer">🔔 اشترك في تنبيه: نزل السؤال على المنصة الآن</a>
  <p class="small td-ct-hnote">يفتح واتساب برسالة جاهزة ولا يُرسل شيء إلا بعد ضغطك «إرسال».</p></div>`}
function swapHomeQuestion(){const host=$_('home');if(!host||host.querySelector('[data-ct-home]'))return;
  const qc=[...host.querySelectorAll('.card')].find(c=>/سؤال اليوم/.test((c.querySelector('h2,h3')||{}).textContent||''));
  const tmp=document.createElement('div');tmp.innerHTML=homeCard();const card=tmp.firstElementChild;
  if(qc)qc.replaceWith(card);else{const first=[...host.querySelectorAll(':scope > .card')].filter(c=>!c.classList.contains('announce')&&!c.classList.contains('congrats'))[0];if(first)first.insertAdjacentElement('afterend',card);else host.appendChild(card)}}

/* ───── الصلاحية: «نشر الإعلانات» (للمشرف العام أو المشرف الذي لديه الصلاحية) ───── */
function canAlert(){try{if(typeof isAdm!=='function'||!isAdm())return false;if(typeof can==='function'&&!can('tk'))return false;if(typeof window.tdPerm==='function'&&!window.tdPerm('announcements'))return false;return true}catch(e){return false}}

/* ───── الحالة ───── */
const ST={type:'complaint',name:null,day:'a',msg:'',tech:null,techTouched:false,alertDay:'a',edits:{},rem:{open:true,closing:true,draw:false}};
const myName=()=>{try{return(typeof me==='function'&&me()||{}).rname||''}catch(e){return''}};
const standaloneNow=()=>{try{return !!(navigator.standalone||(window.matchMedia&&window.matchMedia('(display-mode: standalone)').matches))}catch(e){return false}};
const WA_SVG='<svg viewBox="0 0 32 32" width="26" height="26" aria-hidden="true" focusable="false"><path fill="#fff" d="M16 3C8.8 3 3 8.7 3 15.8c0 2.5.7 4.8 1.9 6.8L3 29l6.6-1.8c1.9 1 4 1.6 6.4 1.6 7.2 0 13-5.7 13-12.8S23.200 3 16 3zm0 23.300c-2.100 0-4-.6-5.700-1.600l-.4-.2-3.900 1 1-3.800-.3-.4a10 10 0 0 1-1.600-5.500C5.100 10.300 10 5.600 16 5.600s10.900 4.700 10.900 10.200S22 26.300 16 26.300z"/><path fill="#fff" d="M21.800 18.600c-.3-.2-1.900-.9-2.200-1-.3-.1-.5-.2-.7.200-.2.300-.8 1-1 1.200-.2.200-.4.200-.7.100-.3-.2-1.400-.5-2.600-1.600-1-.9-1.600-1.900-1.800-2.200-.2-.3 0-.5.100-.7l.5-.6c.2-.2.200-.4.300-.6.100-.2 0-.4 0-.6-.1-.2-.7-1.700-1-2.300-.2-.6-.5-.5-.7-.5h-.6c-.2 0-.6.100-.9.400-.3.3-1.200 1.200-1.200 2.800s1.200 3.200 1.400 3.500c.2.200 2.300 3.600 5.700 5 .8.300 1.400.5 1.900.7.8.200 1.500.2 2.100.1.600-.1 1.900-.8 2.200-1.500.3-.8.3-1.400.2-1.500-.1-.2-.3-.3-.6-.4z"/></svg>';

/* ───── الزر العائم ───── */
function ensureFab(){if(!document.body)return null;let a=$_('td-ct-fab');if(!a){a=document.createElement('a');a.id='td-ct-fab';a.className='td-ct-fab';a.target='_blank';a.rel='noopener noreferrer';a.setAttribute('aria-label','تواصل عبر '+LABEL);a.title='تواصل عبر '+LABEL;
  a.innerHTML=WA_SVG+'<span>تواصل معنا</span>';document.body.appendChild(a)}return a}
function fabSync(){const a=ensureFab();if(!a)return;a.href=waLink(fabText());
  const vis=id=>{const e=$_(id);return !!(e&&e.offsetHeight>0)};
  const hide=(typeof cur!=='undefined'&&(cur==='contact'||cur==='home'||cur==='tdhub'||cur==='admin'))||vis('dshow')||vis('tv')||document.body.classList.contains('printing')||document.body.classList.contains('printing-ov');
  a.classList.toggle('td-ct-hide',!!hide)}

/* ───── بطاقة الدخول إلى «تواصل معنا» ───── */
function entryCard(){return `<div class="card td-card td-ct-entry" data-ct-entry><div class="td-ct-hd"><span class="td-ct-ic" aria-hidden="true">${WA_SVG}</span><div><h3>تواصل معنا</h3><small>عبر ${LABEL} — الشكاوى والاستفسارات والاقتراحات</small></div></div>
  <div class="td-ct-row"><a class="btn" data-ct-wa href="${E_(waLink(fabText()))}" target="_blank" rel="noopener noreferrer">💬 تواصل عبر ${LABEL}</a><a class="btn sec" href="#contact">📝 الشكاوى والاستفسارات</a></div></div>`}
function injectEntry(id){const host=$_(id);if(!host||host.querySelector('[data-ct-entry]'))return;
  const tmp=document.createElement('div');tmp.innerHTML=entryCard();const card=tmp.firstElementChild;
  const gate=host.querySelector('.adm-gate');const anchor=gate&&gate.closest('.card')?gate.closest('.card'):null;
  if(anchor&&anchor.parentNode===host)host.insertBefore(card,anchor);else host.appendChild(card)}

/* ───── صفحة «تواصل معنا» ───── */
const REMOPTS=[['open','🌙 عند نزول السؤال'],['closing','⏳ قبل الإغلاق بساعة'],['draw','🏆 وقت القرعة']];
function dayOptions(sel,withNone){const cd=curDay();const auto='تلقائي — '+(cd.n?dayLabel(cd.k,cd.n):'اليوم الحالي');
  let h=`<option value="a"${sel==='a'?' selected':''}>${E_(auto)}</option>`;
  if(withNone)h+=`<option value="none"${sel==='none'?' selected':''}>غير محدد</option>`;
  h+='<optgroup label="أيام التجربة">'+[1,2,3].map(n=>`<option value="t${n}"${sel==='t'+n?' selected':''}>${E_(dayLabel('t',n))}</option>`).join('')+'</optgroup>';
  h+='<optgroup label="رمضان">'+Array.from({length:30},(_,i)=>`<option value="r${i+1}"${sel==='r'+(i+1)?' selected':''}>${E_(dayLabel('r',i+1))}</option>`).join('')+'</optgroup>';return h}
function iosGuide(){const ua=navigator.userAgent||'';const ios=/iPhone|iPad|iPod/.test(ua),safari=ios&&!/CriOS|FxiOS|EdgiOS|OPiOS/.test(ua);
  const st=standaloneNow()?'<p class="td-ct-ok">✅ المنصة مثبّتة على شاشتك الرئيسية ويمكنك فتحها كتطبيق.</p>':(ios&&!safari?'<p class="td-ct-warn">⚠️ افتح الرابط من متصفح <b>Safari</b> ليظهر لك خيار الإضافة إلى الشاشة الرئيسية.</p>':'');
  return `<details class="td-ct-det" data-ct-guide><summary>📲 أضف إلى الشاشة الرئيسية (آيفون)</summary>${st}
    <ol class="td-ct-steps"><li>افتح المنصة في <b>Safari</b>.</li><li>اضغط زر المشاركة <span class="td-ct-glyph" aria-hidden="true">⬆️</span> أسفل الشاشة.</li><li>مرّر القائمة واختر <b>«إضافة إلى الشاشة الرئيسية»</b>.</li><li>اضغط <b>«إضافة»</b>، فتظهر أيقونة مسابقة تدبّر كأنها تطبيق.</li></ol>
    <p class="small muted">على أندرويد (Chrome): القائمة ⋮ ثم «تثبيت التطبيق» أو «إضافة إلى الشاشة الرئيسية».</p></details>`}
function renderContact(){const host=$_('contact');if(!host)return;
  if(ST.name===null)ST.name=myName();
  if(ST.tech===null)ST.tech=ST.type==='tech';
  const types=TYPES.map(([v,l,ic])=>`<label class="td-ct-chip${ST.type===v?' on':''}"><input type="radio" name="td-ct-type" value="${v}" data-ct-f="type"${ST.type===v?' checked':''}><span>${ic} ${l}</span></label>`).join('');
  const rem=REMOPTS.map(([k,l])=>`<label class="td-ct-ck"><input type="checkbox" data-ct-rem="${k}"${ST.rem[k]?' checked':''}><span>${l}</span></label>`).join('');
  host.innerHTML=`<div class="card td-card td-hero td-ct-hero"><div class="td-hero-t"><span class="td-hero-ic" aria-hidden="true">💬</span><div><h2>تواصل معنا</h2><p>${LABEL}: <bdi dir="ltr" class="td-ct-num">${PHONE_SHOW}</bdi></p></div></div>
    <a class="btn block td-ct-main" data-ct-wa href="${E_(waLink(fabText()))}" target="_blank" rel="noopener noreferrer">${WA_SVG}<span>تواصل عبر ${LABEL}</span></a></div>
   <div class="card td-card td-ct-form" data-ct-form><div class="td-ct-hd"><span class="td-ct-ic" aria-hidden="true">📝</span><div><h3>الشكاوى والاستفسارات</h3><small>اكتب رسالتك وتُفتح لك في واتساب جاهزة للإرسال إلى ${LABEL}</small></div></div>
    <div class="td-ct-types" role="radiogroup" aria-label="نوع الرسالة">${types}</div>
    <label for="td-ct-name">الاسم</label><input id="td-ct-name" data-ct-f="name" autocomplete="name" placeholder="اسمك" value="${E_(ST.name)}">
    <label for="td-ct-day">اليوم من المسابقة</label><select id="td-ct-day" data-ct-f="day">${dayOptions(ST.day,true)}</select>
    <label for="td-ct-msg">الرسالة</label><textarea id="td-ct-msg" data-ct-f="msg" rows="5" maxlength="700" placeholder="اكتب شكواك أو استفسارك هنا…">${E_(ST.msg)}</textarea>
    <div class="td-ct-cnt small muted"><span data-ct-cnt>${A_(ST.msg.length)}</span> / ${A_(700)}</div>
    <label class="td-ct-ck"><input type="checkbox" data-ct-f="tech"${ST.tech?' checked':''}><span>🔧 إرفاق «حالة تقنية» (الإصدار ونوع الجهاز) لمساعدتنا في حل المشكلة</span></label>
    <details class="td-ct-det td-ct-techd" data-ct-techd${ST.tech?'':' hidden'}><summary>ما الذي سيُرفق؟</summary><pre class="td-ct-pre" data-ct-tp dir="rtl"></pre></details>
    <a class="btn block td-ct-send" data-ct-send data-ct-wa href="#contact" target="_blank" rel="noopener noreferrer">💬 إرسال عبر ${LABEL}</a>
    <p class="small muted td-ct-note">يفتح واتساب برسالة جاهزة، ولا يُرسل شيء إلا بعد ضغطك «إرسال» داخل واتساب. لا يُحفظ شيء في المنصة.</p></div>
   <div class="card td-card td-ct-ideas"><div class="td-ct-hd"><span class="td-ct-ic" aria-hidden="true">✨</span><div><h3>مزايا تسهّل عليك</h3><small>اجعل المسابقة أقرب لك كل يوم</small></div></div>
    ${iosGuide()}
    <details class="td-ct-det" data-ct-remd><summary>🔔 ذكّرني يوميًا (ملف تقويم)</summary><p class="small muted">يُنزَّل ملف تقويم فيه تذكير لكل يوم من أيام رمضان الثلاثين، يعمل على الآيفون بدون أي تطبيق.</p>
     <div class="td-ct-cks">${rem}</div><button type="button" class="btn block" data-ct="ics">⬇️ تنزيل ملف التذكير (.ics)</button>
     <p class="small muted">بعد التنزيل افتح الملف واختر «إضافة الكل» في التقويم.</p></details>
    <div class="td-ct-share"><a class="btn sec block" data-ct="share" href="${E_(waAnyLink(shareText()))}" target="_blank" rel="noopener noreferrer">📤 شارك المسابقة</a></div></div>`;
  syncForm()}
function shareText(){return 'شاركوا معنا في '+SEASON+' 🌙\nسؤال يومي وقرعة كل ليلة — سجّل ودخل وأجب:\n'+SITE}
function formData(){return{type:ST.type,name:ST.name||'',day:ST.day,message:ST.msg,tech:ST.tech}}
function syncForm(){const host=$_('contact');if(!host)return;
  const msg=composeComplaint(formData());const a=host.querySelector('[data-ct-send]');const empty=!ST.msg.trim();
  if(a){a.href=empty?'#contact':waLink(msg);a.classList.toggle('td-ct-off',empty);a.setAttribute('aria-disabled',empty?'true':'false');a.removeAttribute('target');if(!empty){a.target='_blank'}}
  const pre=host.querySelector('[data-ct-tp]');if(pre)pre.textContent=techLines(techInfo()).join('\n');
  const td=host.querySelector('[data-ct-techd]');if(td)td.hidden=!ST.tech;
  const c=host.querySelector('[data-ct-cnt]');if(c)c.textContent=A_(ST.msg.length);
  host.querySelectorAll('.td-ct-chip').forEach(l=>{const i=l.querySelector('input');l.classList.toggle('on',!!(i&&i.checked))})}

/* ───── بطاقة المشرفين «رسالة تنبيه اليوم» ───── */
function alertBlock(kind,title,code,main){const key=code+'|'+kind;const text=ST.edits[key]!=null?ST.edits[key]:composeAlert(kind,code);
  return `<div class="td-ct-msgbox${main?' main':''}" data-ct-box="${kind}"><b class="td-ct-mt">${title}</b>
   <textarea rows="${main?8:6}" data-ct-amsg="${kind}" aria-label="${E_(title)}">${E_(text)}</textarea>
   <div class="td-ct-row"><button type="button" class="btn sm sec" data-ct="copy" data-k="${kind}">📋 نسخ</button><a class="btn sm ${main?'gold':'sec'}" data-ct-asend="${kind}" href="${E_(waAnyLink(text))}" target="_blank" rel="noopener noreferrer">💬 إرسال عبر واتساب</a></div></div>`}
function alertCard(){const code=ST.alertDay;
  const main=ALERT_KINDS[0],others=ALERT_KINDS.slice(1);
  return `<div class="card td-card td-ct-alert" data-ct-alert><div class="td-ct-hd"><span class="td-ct-ic" aria-hidden="true">📣</span><div><h3>رسالة تنبيه اليوم</h3><small>جاهزة للإرسال من ${LABEL} إلى قائمة بث أو مجموعة. لا يُرسل شيء تلقائيًا.</small></div></div>
   <label for="td-ct-aday">اليوم</label><select id="td-ct-aday" data-ct-aday>${dayOptions(code,false)}</select>
   ${alertBlock(main[0],main[1],code,true)}
   <details class="td-ct-det"><summary>رسائل أخرى (قبل الإغلاق، نتيجة القرعة)</summary>${others.map(o=>alertBlock(o[0],o[1],code,false)).join('')}</details>
   <p class="small muted td-ct-note">افتح واتساب من ${LABEL}، ثم اختر قائمة البث أو المجموعة، وأرسل. الرسالة تُفتح جاهزة ويمكنك تعديل نصها قبل الإرسال.</p></div>`}
function injectAlert(){const host=$_('tdhub');if(!host||host.querySelector('[data-ct-alert]'))return;if(!canAlert())return;
  const tmp=document.createElement('div');tmp.innerHTML=alertCard();const card=tmp.firstElementChild;const hero=host.querySelector('.td-hub-hero');
  if(hero)hero.insertAdjacentElement('afterend',card);else host.insertAdjacentElement('afterbegin',card)}

/* ───── الأحداث (addEventListener فقط) ───── */
function toastMsg(t){try{if(typeof toast==='function')toast(t)}catch(e){}}
async function copyText(t){try{if(navigator.clipboard&&navigator.clipboard.writeText){await navigator.clipboard.writeText(t);return true}}catch(e){}
  try{const ta=document.createElement('textarea');ta.value=t;ta.style.cssText='position:fixed;opacity:0;top:0';document.body.appendChild(ta);ta.select();const ok=document.execCommand&&document.execCommand('copy');ta.remove();return !!ok}catch(e){return false}}
document.addEventListener('input',ev=>{const t=ev.target;if(!t||!t.matches)return;
  if(t.matches('[data-ct-f]')){const f=t.dataset.ctF;if(f==='name')ST.name=t.value;else if(f==='msg')ST.msg=t.value;else if(f==='tech'){ST.tech=t.checked;ST.techTouched=true}else if(f==='day')ST.day=t.value;else if(f==='type'&&t.checked){ST.type=t.value;if(!ST.techTouched)ST.tech=t.value==='tech'}
    const tc=document.querySelector('[data-ct-f="tech"]');if(tc)tc.checked=!!ST.tech;syncForm();return}
  if(t.matches('[data-ct-amsg]')){const box=t.closest('[data-ct-box]');ST.edits[ST.alertDay+'|'+t.dataset.ctAmsg]=t.value;const a=box&&box.querySelector('[data-ct-asend]');if(a)a.href=waAnyLink(t.value);return}
  if(t.matches('[data-ct-rem]')){ST.rem[t.dataset.ctRem]=t.checked}});
document.addEventListener('change',ev=>{const t=ev.target;if(!t||!t.matches)return;
  if(t.matches('[data-ct-f="day"],[data-ct-f="type"],[data-ct-f="tech"]'))return;
  if(t.matches('[data-ct-aday]')){ST.alertDay=t.value;const c=t.closest('[data-ct-alert]');if(c){const tmp=document.createElement('div');tmp.innerHTML=alertCard();c.replaceWith(tmp.firstElementChild)}}});
document.addEventListener('click',async ev=>{const el=ev.target.closest&&ev.target.closest('[data-ct],[data-ct-send]');if(!el)return;
  if(el.matches('[data-ct-send]')){if(!ST.msg.trim()){ev.preventDefault();toastMsg('اكتب رسالتك أولاً');const m=$_('td-ct-msg');m&&m.focus()}return}
  const k=el.dataset.ct;
  if(k==='copy'){ev.preventDefault();const ta=el.closest('[data-ct-box]').querySelector('textarea');const ok=await copyText(ta.value);toastMsg(ok?'نُسخت الرسالة ✓':'تعذّر النسخ — حدّد النص وانسخه')}
  else if(k==='copynum'){ev.preventDefault();const ok=await copyText(PHONE_LOCAL);toastMsg(ok?'نُسخ رقم '+LABEL+' ✓':'تعذّر النسخ — الرقم: '+PHONE_SHOW)}
  else if(k==='ics'){ev.preventDefault();const txt=buildICS(ST.rem);if(!(ST.rem.open||ST.rem.closing||ST.rem.draw)){toastMsg('اختر تذكيرًا واحدًا على الأقل');return}downloadFile('tadabbur-1448-reminders.ics',txt,'text/calendar;charset=utf-8');toastMsg('بدأ تنزيل ملف التذكير ✓')}
  else if(k==='share'){if(navigator.share){ev.preventDefault();try{await navigator.share({title:'مسابقة تدبّر',text:shareText().split('\n').slice(0,2).join('\n'),url:SITE})}catch(e){if(e&&e.name!=='AbortError'){try{window.open(waAnyLink(shareText()),'_blank','noopener')}catch(x){}}}}}});

/* حذف بطاقة «📜 شروط المسابقة وآلية التقييم» من الرئيسية فقط (مكرّرة مع تبويب «عن المسابقة»). القائمة نفسها تبقى كما هي هناك. */
function removeHomeRules(){const host=$_('home');if(!host)return;
  host.querySelectorAll('details > summary').forEach(sm=>{if(/شروط المسابقة/.test(sm.textContent||'')){const card=sm.closest('.card')||sm.closest('details');card&&card.remove()}})}

/* نقل قائمة «📜 شروط المسابقة وآلية التقييم» كاملة من بطاقة الرئيسية المحذوفة إلى تبويب «عن المسابقة»، مكان قسم «الشروط» المختصر (بلا تكرار) */
const OFFICIAL_RULES=['المسابقة خاصة بكافة أفراد قبيلة بني غنمي السراة، رجالًا ونساءً.','تتناول المسابقة أجزاء القرآن الكريم، بمعدل جزء واحد يوميًا، ابتداءً من الجزء الأول.','يُطرح سؤالان يوميًا إلكترونيًا.','يُفتح السؤال يوميًا الساعة الخامسة فجرًا، ويُغلق في تمام الساعة العاشرة مساءً.','تُقبل الإجابات عبر الرابط الإلكتروني فقط.','تُتاح المشاركة لمن هم في الصف الأول المتوسط فما فوق، ولا يُسمح بمشاركة من هم دون ذلك.','يُشترط التسجيل بالاسم الرباعي الصريح.','تُجرى قرعة إلكترونية كل ليلة لاختيار عدد من الفائزين.','تُقدّم جوائز نقدية في كل ليلة من ليالي شهر رمضان المبارك.','تُسلّم الجوائز للفائزين يدويًا.','يُشترط للدخول في السحب النهائي المشاركة في جميع أيام المسابقة.'];
const ARNUM=['١','٢','٣','٤','٥','٦','٧','٨','٩','١٠','١١'];
function officialRulesHTML(){return `<div class="td-rl-head"><div class="td-rl-t1">المسابقة الرمضانية «تدبّر»</div><div class="td-rl-t2">لعام ١٤٤٨هـ</div><h3 class="td-rl-t3">شروط المسابقة وآلية المشاركة:</h3></div>
  <ol class="td-rl-list">${OFFICIAL_RULES.map((t,i)=>`<li><span class="td-rl-n" aria-hidden="true">${ARNUM[i]}.</span><span class="td-rl-x">${E_(t)}</span></li>`).join('')}</ol>
  <div class="td-rl-close"><p class="td-rl-motto">مع القرآن نرتقي، وبالتدبّر نحيا.</p><p class="td-rl-dua">نسأل الله للجميع التوفيق والسداد، وأن يجعل القرآن الكريم ربيع قلوبنا ونور صدورنا.</p></div>`}
/* الشروط الرسمية التي أرسلها المستخدم (t248u) مكان القائمة القديمة في تبويب «عن المسابقة» — بالنص كما هو، بلا إعادة صياغة للمشاركين، وبلا الشروط الإضافية التي يضيفها المشرف */
function moveRulesToAbout(){const host=$_('about');if(!host)return;
  if(host.querySelector('[data-ct-rules]'))return;
  const h3=[...host.querySelectorAll('h3')].find(h=>/^\s*الشروط\s*$/.test(h.textContent||''));
  const sec=document.createElement('div');sec.setAttribute('data-ct-rules','');sec.className='td-ct-rules';
  sec.innerHTML=officialRulesHTML();
  if(h3){const rm=[];let n=h3.nextElementSibling;while(n&&n.tagName!=='H3'&&n.tagName!=='H2'){rm.push(n);n=n.nextElementSibling}
    h3.replaceWith(sec);rm.forEach(x=>x.remove())}
  else{const card=host.querySelector('.card');(card||host).appendChild(sec)}
  host.querySelectorAll('ol.rules').forEach(o=>{if(!sec.contains(o))o.remove()})}

/* ───── التسجيل في الواجهة ───── */
function setup(){const main=$_('main');if(!main||setup.done)return;setup.done=1;
  if(!$_('contact')){const s=document.createElement('section');s.id='contact';s.className='section';main.appendChild(s)}
  try{R.contact=()=>{renderContact();fabSync()}}catch(e){console.error('contact route',e)}
  const wrapR=(name,post)=>{try{const o=R[name];if(typeof o!=='function'||o.__ct)return;const w=function(){const r=o.apply(this,arguments);try{post()}catch(e){console.error('contact '+name,e)}return r};w.__ct=1;R[name]=w}catch(e){}};
  wrapR('home',()=>{swapHomeQuestion();removeHomeRules()});try{if(R.home&&R.home.__ct)window.rHome=R.home}catch(e){}wrapR('about',()=>{moveRulesToAbout();injectEntry('about')});wrapR('tdhub',injectAlert);
  const sh=window.show;if(typeof sh==='function'&&!sh.__ct){window.show=function(){const r=sh.apply(this,arguments);try{fabSync()}catch(e){}return r};window.show.__ct=1}
  fabSync();setInterval(()=>{try{fabSync()}catch(e){}},1500);
  try{if(typeof hashId==='function'&&hashId()==='contact')show('contact');else if(typeof cur!=='undefined'&&R[cur])R[cur]()}catch(e){}}
window.tdContactSetup=setup;
if(document.getElementById('main'))setup();else document.addEventListener('DOMContentLoaded',setup);
})();
