/* تدبّر — حفل القرعة: عدّ تنازلي، عجلة ثلاثية الأبعاد، بطاقة الفائز بقصاصات ذهبية، وضع العرض، سجل القرعات.
   خوارزمية الاختيار لم تتغير (pickWinners بالبذرة) — هذا الملف يعرض النتيجة فقط. */
(function(){
'use strict';
const KS='tadabbur.draw_snd',KV='tadabbur.draw_vib',DEAD={dead:1};
const lsGet=k=>{try{return localStorage.getItem(k)}catch(e){return null}},lsSet=(k,v)=>{try{localStorage.setItem(k,v)}catch(e){}};
const sndOn=()=>lsGet(KS)!=='0',vibOn=()=>lsGet(KV)!=='0';
const reduced=()=>{try{return matchMedia('(prefers-reduced-motion: reduce)').matches}catch(e){return false}};
const sleep=ms=>new Promise(r=>setTimeout(r,ms));
const eio=u=>u<.5?4*u*u*u:1-Math.pow(-2*u+2,3)/2;
const GL={m:{w:'الفائز',c:'مبارك للفائز',l:'آخر فائز'},f:{w:'الفائزة',c:'مبارك للفائزة',l:'آخر فائزة'},n:{w:'الفائز/ة',c:'مبارك للفائز/ة',l:'آخر فائز/ة'}};
const hasSB=()=>!!(typeof SUPABASE_URL!=='undefined'&&SUPABASE_URL);
function gOf(key,d){if(d&&d.g&&d.g[key])return d.g[key];let u=S.users[key];if(!u&&typeof byPid==='function'){const k=byPid(key);if(k)u=S.users[k]}return u&&(u.gender==='m'||u.gender==='f')?u.gender:'n'}
window.tdGenderPick=old=>{const r=document.querySelector('input[name=gender]:checked');return r?r.value:(old&&old.gender)||''};
window.tdLastWord=d=>GL[gOf(d&&d.winners&&d.winners[0],d)].l;
const RAM_ORD=["","الأول","الثاني","الثالث","الرابع","الخامس","السادس","السابع","الثامن","التاسع","العاشر","الحادي عشر","الثاني عشر","الثالث عشر","الرابع عشر","الخامس عشر","السادس عشر","السابع عشر","الثامن عشر","التاسع عشر","العشرون","الحادي والعشرون","الثاني والعشرون","الثالث والعشرون","الرابع والعشرون","الخامس والعشرون","السادس والعشرون","السابع والعشرون","الثامن والعشرون","التاسع والعشرون","الثلاثون"];
const tdRamOrd=n=>{n=Math.round(+n);return (n>=1&&n<=30)?RAM_ORD[n]:''};
function tdDrawDay(q){const n=(q&&q.day>=1&&q.day<=30)?+q.day:(typeof ramDay==='function'?ramDay():0);if(n>=1&&n<=30)return 'قرعة اليوم '+tdRamOrd(n)+' من رمضان';
  const d=q&&(q.date||(typeof qDate==='function'?qDate(q):''));if(d){try{return 'قرعة '+greg.format(new Date(d+'T12:00:00'))}catch(e){return 'قرعة '+d}}return ''}
window.tdDrawDay=tdDrawDay;window.tdRamOrd=tdRamOrd;


/* ───── الصوت (اختياري، متوقف افتراضيًا) والاهتزاز ───── */
const AU={c:null,m:null,d:null};
function auInit(){try{if(!AU.c){const C=window.AudioContext||window.webkitAudioContext;if(!C)return false;const c=AU.c=new C();AU.m=c.createGain();AU.m.gain.value=.55;AU.m.connect(c.destination);
  const dl=c.createDelay(.8);dl.delayTime.value=.27;const fb=c.createGain();fb.gain.value=.33;const lp=c.createBiquadFilter();lp.type='lowpass';lp.frequency.value=2300;dl.connect(lp);lp.connect(fb);fb.connect(dl);const wet=c.createGain();wet.gain.value=.5;lp.connect(wet);wet.connect(AU.m);AU.d=dl}
  if(window.__tdTap&&!AU.tapped){AU.tapped=1;try{window.__tdTap(AU.c,AU.m)}catch(e){}}if(AU.c.state==='suspended')AU.c.resume();return true}catch(e){return false}}
function bell(f,t,dur,vol){const c=AU.c;[[1,1,1],[2.76,.26,.45],[5.4,.09,.25]].forEach(([m,a,k])=>{const o=c.createOscillator(),g=c.createGain();o.type='sine';o.frequency.value=f*m;g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(vol*a,t+.012);g.gain.exponentialRampToValueAtTime(.0001,t+dur*k);o.connect(g);g.connect(AU.m);if(AU.d)g.connect(AU.d);o.start(t);o.stop(t+dur*k+.05)})}
let lastTick=0;
const sTick=sp=>{if(!sndOn()||!auInit())return;const c=AU.c,t=c.currentTime;if(t-lastTick<.026)return;lastTick=t;const slow=Math.max(0,Math.min(1,1-sp/60)),o=c.createOscillator(),g=c.createGain();o.type='triangle';o.frequency.setValueAtTime(1500+Math.random()*120-slow*260,t);o.frequency.exponentialRampToValueAtTime(900,t+.04);g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(.05+slow*.12,t+.0025);g.gain.exponentialRampToValueAtTime(.0001,t+.045+slow*.05);o.connect(g);g.connect(AU.m);o.start(t);o.stop(t+.12)};
const noiseBuf=()=>{const c=AU.c;if(AU.nb)return AU.nb;const b=c.createBuffer(1,c.sampleRate*1.2,c.sampleRate),d=b.getChannelData(0);for(let i=0;i<d.length;i++)d[i]=Math.random()*2-1;return AU.nb=b};
const sWhoosh=()=>{if(!sndOn()||!auInit())return;const c=AU.c,t=c.currentTime,n=c.createBufferSource(),f=c.createBiquadFilter(),g=c.createGain();n.buffer=noiseBuf();f.type='bandpass';f.Q.value=1.4;f.frequency.setValueAtTime(260,t);f.frequency.exponentialRampToValueAtTime(2600,t+1.1);g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(.1,t+.5);g.gain.linearRampToValueAtTime(0,t+1.25);n.connect(f);f.connect(g);g.connect(AU.m);n.start(t);n.stop(t+1.3)};
const sPop=()=>{if(!sndOn()||!auInit())return;const c=AU.c,t=c.currentTime,n=c.createBufferSource(),f=c.createBiquadFilter(),g=c.createGain();n.buffer=noiseBuf();f.type='highpass';f.frequency.value=1800;g.gain.setValueAtTime(.22,t);g.gain.exponentialRampToValueAtTime(.0001,t+.35);n.connect(f);f.connect(g);g.connect(AU.m);n.start(t);n.stop(t+.4)};
const sKnock=(vol=.28,lp=420,dur=.24)=>{if(!sndOn()||!auInit())return;const c=AU.c,t=c.currentTime,n=c.createBufferSource(),f=c.createBiquadFilter(),g=c.createGain();n.buffer=noiseBuf();f.type='lowpass';f.Q.value=.7;f.frequency.setValueAtTime(lp,t);f.frequency.exponentialRampToValueAtTime(Math.max(80,lp*.28),t+dur);g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(vol,t+.01);g.gain.exponentialRampToValueAtTime(.0001,t+dur);n.connect(f);f.connect(g);g.connect(AU.m);n.start(t);n.stop(t+dur+.06)};
const sCount=n=>sKnock(n?.3:.4,n?520:260,n?.2:.32);
const sThunk=()=>sKnock(.42,220,.36);
const sWin=()=>{sKnock(.34,200,.4);if(!sndOn()||!auInit())return;const c=AU.c,t=c.currentTime,n=c.createBufferSource(),f=c.createBiquadFilter(),g=c.createGain();n.buffer=noiseBuf();f.type='bandpass';f.Q.value=.9;f.frequency.setValueAtTime(400,t);f.frequency.exponentialRampToValueAtTime(1600,t+.7);g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(.08,t+.12);g.gain.linearRampToValueAtTime(0,t+.9);n.connect(f);f.connect(g);g.connect(AU.m);n.start(t);n.stop(t+1)};
const vib=p=>{try{if(vibOn()&&navigator.vibrate)navigator.vibrate(p)}catch(e){}};
const AP={g:null,tEnd:0};
function pinkBuf(){if(AU.pb)return AU.pb;const c=AU.c,n=c.sampleRate*2,b=c.createBuffer(1,n,c.sampleRate),d=b.getChannelData(0);let b0=0,b1=0,b2=0,b3=0,b4=0,b5=0,b6=0;for(let i=0;i<n;i++){const w=Math.random()*2-1;b0=.99886*b0+w*.0555179;b1=.99332*b1+w*.0750759;b2=.969*b2+w*.153852;b3=.8665*b3+w*.3104856;b4=.55*b4+w*.5329522;b5=-.7616*b5-w*.016898;d[i]=(b0+b1+b2+b3+b4+b5+b6+w*.5362)*.11;b6=w*.115926}return AU.pb=b}
function clapLib(){if(AU.cb)return AU.cb;const c=AU.c,sr=c.sampleRate,out=[];for(let k=0;k<5;k++){const n=Math.ceil(sr*.1),b=c.createBuffer(1,n,sr),d=b.getChannelData(0),late=.008+.01*Math.random();for(let i=0;i<n;i++){const t=i/sr,e1=Math.exp(-t*(200+80*Math.random()))*(t<.0018?t/.0018:1),t2=t-late,e2=t2>0?Math.exp(-t2*(150+50*Math.random()))*(t2<.0018?t2/.0018:1):0;d[i]=(Math.random()*2-1)*(e1+e2*.55)}out.push(b)}return AU.cb=out}
function sApplauseStop(){if(!AP.g||!AU.c)return;const t=AU.c.currentTime;try{AP.g.gain.cancelScheduledValues(t);AP.g.gain.setValueAtTime(Math.max(.0001,AP.g.gain.value),t);AP.g.gain.exponentialRampToValueAtTime(.0001,t+.22)}catch(e){}AP.tEnd=t+.22}
window.sApplause=sApplause;function sApplause(){if(!sndOn()||!auInit())return;sApplauseStop();const c=AU.c,t0=c.currentTime,dur=5.6,master=c.createGain();master.gain.setValueAtTime(1,t0);master.gain.setValueAtTime(1,t0+dur-1);master.gain.linearRampToValueAtTime(0,t0+dur);master.connect(AU.m);if(AU.d){const wet=c.createGain();wet.gain.value=.32;master.connect(wet);wet.connect(AU.d)}AP.g=master;AP.tEnd=t0+dur+.3;
  NS.ducked=1;nsRamp(NS_VOL.applause,1.15);
  const rise=()=>{if(!sndOn()||!NS.g)return;NS.ducked=0;nsRamp(NS_VOL.card,1.4)};
  setTimeout(rise,Math.round((dur-.15)*1000));
  /* تشجيع خفيف: طبقات ضجيج مفلترة بتردّدات صوت بشري، بلا نغمة ثابتة */
  const pink=pinkBuf();
  [[400,1,.07],[720,1.15,.09],[1180,1.2,.08],[1750,1,.055],[2450,.85,.03]].forEach(([freq,Q,vol],i)=>{
    const src=c.createBufferSource();src.buffer=pink;src.loop=true;
    const bp=c.createBiquadFilter();bp.type='bandpass';bp.frequency.value=freq;bp.Q.value=Q;
    const lp=c.createBiquadFilter();lp.type='lowpass';lp.frequency.value=3800;
    const g=c.createGain();g.gain.setValueAtTime(0,t0);
    g.gain.linearRampToValueAtTime(vol,t0+.4+.08*i);
    g.gain.linearRampToValueAtTime(vol*1.2,t0+1.4);
    g.gain.setValueAtTime(vol,t0+2.6);
    g.gain.linearRampToValueAtTime(0,t0+dur);
    src.connect(bp);bp.connect(lp);lp.connect(g);g.connect(master);
    src.start(t0);src.stop(t0+dur+.05);
  });
  /* تصفيق: طقطقات قصيرة بكثافة تتزايد ثم تهدأ */
  const lib=clapLib();
  let t=0.02,nClap=0;
  while(t<dur-.2&&nClap<420){
    let rate;if(t<.2)rate=9;else if(t<1.05)rate=9+46*((t-.2)/.85);else if(t<2.5)rate=55;else rate=Math.max(4,55*Math.exp(-(t-2.5)/1.2));
    const dt=(0.55+Math.random()*0.85)/rate;t+=dt;nClap++;
    const when=t0+t,buf=lib[nClap%lib.length],src=c.createBufferSource();src.buffer=buf;src.playbackRate.value=.88+.28*Math.random();
    const bp=c.createBiquadFilter();bp.type='bandpass';bp.frequency.value=1400+1600*Math.random();bp.Q.value=.7+1.1*Math.random();
    const hp=c.createBiquadFilter();hp.type='highpass';hp.frequency.value=400;
    const g=c.createGain();const near=Math.random();const peak=(t<2.5?.32:.18)*(0.45+near*0.85);
    g.gain.setValueAtTime(0,when);g.gain.linearRampToValueAtTime(peak,when+.004);g.gain.exponentialRampToValueAtTime(.0001,when+.08);
    const pan=c.createStereoPanner?c.createStereoPanner():null;if(pan)pan.pan.setValueAtTime((Math.random()*2-1)*(.25+0.6*(1-near)),when);
    src.connect(hp);hp.connect(bp);bp.connect(g);if(pan){g.connect(pan);pan.connect(master)}else g.connect(master);
    src.start(when);src.stop(when+.12);
  }
}


/* ───── نشيد الحفل (ملفك، يُشغَّل بعد لمسة المشرف) ───── */
const NS_DEF='assets/nasheed.m4a',NS_DB='tadabbur.draw_ns',NS={el:null,src:null,g:null,bound:0,obj:null,mode:'bg',ducked:0,buf:null,raw:null,rawU:'',bs:null,t0:0,off:0,usingBuf:0,decQ:null};
const NS_VOL={bg:.22,duck:.11,card:.28,applause:.10};
function nsIdb(){return new Promise((res,rej)=>{const r=indexedDB.open(NS_DB,1);r.onupgradeneeded=()=>r.result.createObjectStore('f');r.onsuccess=()=>res(r.result);r.onerror=()=>rej(r.error)})}
async function nsCustom(){try{const db=await nsIdb();return await new Promise((res,rej)=>{const q=db.transaction('f','readonly').objectStore('f').get('nasheed');q.onsuccess=()=>res(q.result||null);q.onerror=()=>rej(q.error)})}catch(e){return null}}
async function nsSave(blob){const db=await nsIdb();await new Promise((res,rej)=>{const q=db.transaction('f','readwrite').objectStore('f').put(blob,'nasheed');q.onsuccess=res;q.onerror=()=>rej(q.error)});if(NS.obj){try{URL.revokeObjectURL(NS.obj)}catch(e){}}NS.obj=null;if(NS.el){NS.el.removeAttribute('src');NS.el.load()}}
async function nsReset(){try{const db=await nsIdb();await new Promise((res,rej)=>{const q=db.transaction('f','readwrite').objectStore('f').delete('nasheed');q.onsuccess=res;q.onerror=()=>rej(q.error)})}catch(e){}if(NS.obj){try{URL.revokeObjectURL(NS.obj)}catch(e){}}NS.obj=null;if(NS.el){NS.el.src=NS_DEF;NS.el.load()}}
async function nsUrl(){const b=await nsCustom();if(b){if(NS.obj)try{URL.revokeObjectURL(NS.obj)}catch(e){}return NS.obj=URL.createObjectURL(b)}return NS_DEF}
function nsMakeEl(){if(NS.el)return NS.el;const el=NS.el=new Audio();el.loop=true;el.preload='auto';el.setAttribute('playsinline','');el.setAttribute('webkit-playsinline','');el.crossOrigin='anonymous';el.setAttribute('aria-hidden','true');el.style.cssText='position:absolute;width:0;height:0;opacity:0;pointer-events:none';(document.body||document.documentElement).appendChild(el);return el}
function nsSet(u){const el=nsMakeEl();if(el.getAttribute('data-u')===u)return;el.src=u;el.setAttribute('data-u',u);el.load()}
async function nsPrepare(){try{nsSet(NS_DEF);const u=await nsUrl();if(u!==NS_DEF)nsSet(u)}catch(e){nsSet(NS_DEF)}}

function nsEnsureGain(){if(!AU.c)return;if(!NS.g){NS.g=AU.c.createGain();NS.g.gain.value=0;NS.g.connect(AU.m)}}
function nsRamp(v,dur){if(!NS.g||!AU.c)return;const t=AU.c.currentTime,g=NS.g.gain,from=Math.max(1e-4,+g.value||1e-4),to=Math.max(0,v)<=0?1e-4:v;try{g.cancelScheduledValues(t);g.setValueAtTime(from,t);g.linearRampToValueAtTime(to,t+Math.max(.8,dur||1.2))}catch(e){g.value=v}NS.mode=v}
function nsDuck(){if(sndOn()){NS.ducked=1;nsRamp(NS_VOL.duck,1.35)}}
function nsRise(){if(sndOn()){NS.ducked=0;nsRamp(NS_VOL.card,1.6)}}
function nsHalt(){if(NS.bs){try{if(AU.c&&NS.t0&&NS.buf)NS.off=(NS.off+(AU.c.currentTime-NS.t0))%(NS.buf.duration||1)}catch(e){}try{NS.bs.onended=null;NS.bs.stop()}catch(e){}try{NS.bs.disconnect()}catch(e){}NS.bs=null}try{NS.el&&NS.el.pause()}catch(e){}}
function nsFadeOut(){nsRamp(0,1.3);setTimeout(()=>{try{nsHalt()}catch(e){}},1400)}
function nsMute(on){if(on){sApplauseStop();nsRamp(0,.4);nsHalt()}else nsStart()}
function nsStartBuf(){if(!NS.buf||!AU.c)return false;nsEnsureGain();if(NS.bs){try{NS.bs.onended=null;NS.bs.stop()}catch(e){}try{NS.bs.disconnect()}catch(e){}NS.bs=null}
  const src=AU.c.createBufferSource();src.buffer=NS.buf;src.loop=true;src.connect(NS.g);const d=NS.buf.duration||1,off=((NS.off%d)+d)%d;try{src.start(0,off)}catch(e){return false}
  NS.t0=AU.c.currentTime;NS.bs=src;NS.usingBuf=1;try{NS.el&&NS.el.pause()}catch(e){}return true}
function nsConnect(){if(NS.bound||!AU.c||!NS.el)return;try{NS.src=AU.c.createMediaElementSource(NS.el);nsEnsureGain();NS.src.connect(NS.g);NS.bound=1}catch(e){}}
async function nsDecode(u){if(!AU.c)return null;try{if(!NS.raw||NS.rawU!==u){const r=await fetch(u,{cache:'force-cache'});NS.raw=await r.arrayBuffer();NS.rawU=u}NS.buf=await AU.c.decodeAudioData(NS.raw.slice(0));return NS.buf}catch(e){return null}}
async function nsPrepare(){try{nsSet(NS_DEF);const u=await nsUrl();if(u!==NS_DEF)nsSet(u);if(AU.c)await nsDecode(u);else{try{const r=await fetch(u,{cache:'force-cache'});NS.raw=await r.arrayBuffer();NS.rawU=u}catch(e){}}}catch(e){nsSet(NS_DEF)}}
function nsPlaySync(){if(!sndOn()||!auInit())return;nsEnsureGain();const go=()=>{if(!NS.ducked)nsRamp(NS_VOL.bg,1.2)};if(NS.buf){nsStartBuf();go();return}
  nsConnect();const el=NS.el;if(el){try{const p=el.play();if(p&&p.catch)p.catch(()=>{})}catch(e){}}go();
  if(!NS.decQ){const u=(el&&el.getAttribute('data-u'))||NS_DEF;NS.decQ=nsDecode(u).then(()=>{NS.decQ=null;if(NS.buf&&sndOn()){try{if(el&&!el.paused)NS.off=el.currentTime||0}catch(e){}nsStartBuf()}}).catch(()=>{NS.decQ=null})}}
async function nsStart(){if(!sndOn())return;if(!auInit())return;await nsPrepare();nsPlaySync()}
window.__tdNS=NS;
window.tdNsSave=nsSave;window.tdNsReset=nsReset;window.tdNsStart=nsStart;


/* ───── القصاصات الذهبية (Canvas) ───── */
function Fx(cv){const x=cv.getContext('2d'),COL=['#fff6d5','#f6e7b8','#e7c873','#d9b45a','#b8912a','#e7c873','#9fd3e6'];let W=0,H=0,P=[],raf=0,last=0,em=[];
  const size=()=>{const d=Math.min(window.devicePixelRatio||1,2);W=cv.clientWidth;H=cv.clientHeight;cv.width=Math.round(W*d);cv.height=Math.round(H*d);x.setTransform(d,0,0,d,0,0)};size();
  const cap=()=>W<500?200:360;
  function add(px,py,vx,vy,o){if(P.length>cap())return;P.push(Object.assign({x:px,y:py,vx,vy,r:Math.random()*6.28,vr:(Math.random()-.5)*9,s:4+Math.random()*7,c:COL[Math.random()*COL.length|0],k:Math.random()*10|0,l:0,life:3.4+Math.random()*2.6,ph:Math.random()*6.28,fl:5+Math.random()*8},o||{}))}
  function burst(px,py,n,spread,pw,dir){for(let i=0;i<n;i++){const a=(dir==null?-Math.PI/2:dir)+(Math.random()-.5)*spread,s=pw*(.5+Math.random()*.6);add(px,py,Math.cos(a)*s,Math.sin(a)*s)}}
  function tick(ts){const dt=Math.min(.05,(ts-last)/1000||.016);last=ts;x.clearRect(0,0,W,H);
    em=em.filter(e=>{if(ts<e.t0)return true;if(ts>e.t1)return false;e.acc+=e.rate*dt;while(e.acc>=1){e.acc--;e.f()}return true});
    for(let i=P.length-1;i>=0;i--){const p=P[i];p.l+=dt;if(p.l>p.life||p.y>H+40){P.splice(i,1);continue}
      p.vy+=(p.g==null?520:p.g)*dt;p.vx-=p.vx*1.7*dt;p.vy-=p.vy*(p.g===0?1.2:.95)*dt;p.ph+=p.fl*dt;p.x+=p.vx*dt+Math.sin(p.ph*.6)*14*dt;p.y+=p.vy*dt;p.r+=p.vr*dt;
      const a=Math.min(1,(p.life-p.l)/(p.life*.3));x.save();x.translate(p.x,p.y);x.rotate(p.r);x.globalAlpha=Math.max(0,a);x.fillStyle=p.c;const k=p.k;
      if(k<6){x.scale(1,Math.cos(p.ph));x.fillRect(-p.s/2,-p.s*.9,p.s,p.s*1.8)}
      else if(k<8){x.beginPath();x.arc(0,0,p.s*.42,0,6.3);x.fill()}
      else if(k<9){const s=p.s*.8;x.beginPath();x.moveTo(0,-s);x.lineTo(s*.55,0);x.lineTo(0,s);x.lineTo(-s*.55,0);x.closePath();x.fill()}
      else{const r=p.s*.95;x.beginPath();x.arc(0,0,r,.25*Math.PI,1.75*Math.PI,false);x.arc(r*.4,0,r*.78,1.65*Math.PI,.35*Math.PI,true);x.closePath();x.fill()}
      x.restore()}
    raf=(P.length||em.length)?requestAnimationFrame(tick):0}
  const run=()=>{if(!raf){last=performance.now();raf=requestAnimationFrame(tick)}};
  return{size,
    celebrate(){const n=W<500?1:1.6,t=performance.now();
      burst(0,H,70*n|0,1.1,1150,-Math.PI/2+.45);burst(W,H,70*n|0,1.1,1150,-Math.PI/2-.45);burst(W/2,H*.9,50*n|0,1.6,980);
      [650,1400].forEach((d,i)=>setTimeout(()=>{burst(0,H*.8,40*n|0,1,1000,-Math.PI/2+.5);burst(W,H*.8,40*n|0,1,1000,-Math.PI/2-.5);if(i)burst(W/2,H*.35,50*n|0,6.28,520,0)},d));
      em.push({t0:t+300,t1:t+6500,rate:16,acc:0,f:()=>add(Math.random()*W,-12,(Math.random()-.5)*60,60+Math.random()*80)});run()},
    sparkle(on){if(!on){em=em.filter(e=>!e.sp);return}const t=performance.now();em.push({sp:1,t0:t,t1:t+1e5,rate:20,acc:0,f:()=>add(W*(.12+Math.random()*.76),H*(.42+Math.random()*.2),(Math.random()-.5)*30,-30-Math.random()*50,{k:6,s:3+Math.random()*4,life:1.8+Math.random(),g:0,vr:0})});run()},
    stop(){em=[];P=[];if(raf)cancelAnimationFrame(raf);raf=0;x.clearRect(0,0,W,H)}}}

/* ───── قياس النص وملاءمته ───── */
const mc=document.createElement('canvas').getContext('2d'),wc={};
function wPer(s){if(wc[s]!=null)return wc[s];mc.font='700 100px Amiri, serif';const w=mc.measureText(s).width/100;if(Object.keys(wc).length>800)for(const k in wc)delete wc[k];return wc[s]=w||s.length*.5}
const fitPx=(s,maxW,maxPx,minPx)=>Math.max(minPx,Math.min(maxPx,maxW/wPer(s)));
function bigName(el,name,maxW,maxPx){const words=name.split(' ');let html=esc(name),px=fitPx(name,maxW*.96,maxPx,16);
  if(words.length>=3&&px<maxPx*.86){let best=null;for(let i=1;i<words.length;i++){const a=words.slice(0,i).join(' '),b=words.slice(i).join(' '),w=Math.max(wPer(a),wPer(b));if(!best||w<best.w)best={a,b,w}}
    const p2=Math.min(maxPx,maxW*.96/best.w);if(p2>px*1.06){px=p2;html=esc(best.a)+'<br>'+esc(best.b)}}
  el.innerHTML=html;el.style.fontSize=Math.floor(px)+'px'}

/* ───── تحويل القرعة إلى «عرض» موحّد ───── */
function viewLocal(d){const list=d.list||[];return{id:d.id,auto:!!d.auto,title:d.title||'',at:d.at,n:d.n||new Set(list).size,names:[...new Set([...new Set(list)].map(x=>pub(x)))],wkeys:d.winners.slice(),wnames:d.winners.map(w=>pub(w)),hash:d.hash,seed:d.seed,list,draw:d,qid:d.qid,verify:()=>d.auto?verifyAuto(d):verifyDraw(d)}}
function viewPub(l){const list=l.list||[];return{id:l.id,auto:true,title:l.title||'',at:l.at,n:l.n||new Set(list).size,names:[...new Set([...new Set(list)].map(x=>pub(x)))],wkeys:[l.wp||l.w],wnames:(l.wl&&l.wl.length?l.wl:[l.w]),hash:l.hash,seed:l.seed,list:l.list,draw:l,qid:l.qid,verify:()=>verifyPub(l)}}
function latestView(){const l=lastAuto();if(!l)return null;if(l.loc){const d=S.draws.find(x=>x.id===l.id);return d?viewLocal(d):null}return viewPub(l)}
function viewById(id){const d=S.draws.find(x=>x.id===id);if(d)return viewLocal(d);const p=((S.pub||{}).draws||[]).find(x=>x.id===id);return p?viewPub({...p,w:(p.w||[])[0],wp:(p.wp||[])[0],wl:p.w}):null}
function pickIdx(list,seed,k){const pool=list.slice(),o=[];for(let i=0;i<k&&pool.length;i++){const x=Number(BigInt('0x'+sha256(seed+':'+i))%BigInt(pool.length));o.push({i:x,of:pool.length});pool.splice(x,1)}return o}
function whyText(v){const t=whyText0(v);return t&&v&&v.draw&&v.draw.gold?t+' (سؤال ذهبي ✦: أُدخل كل مشارك مرتين في القائمة)':t}
function whyText0(v){if(!v.list||!v.list.length||!v.seed)return'';try{const p=pickIdx(v.list,v.seed,v.wkeys.length||1)[0];
  return `رُتّبت أسماء المؤهلين ترتيبًا ثابتًا (${AR(p.of)} ${p.of>10?'اسمًا':'أسماء'})، ثم حُسب رقم من البذرة بخوارزمية SHA-256 فكان الناتج ${AR(p.i)}، فوقع الاختيار على صاحب الترتيب ${AR(p.i+1)} في القائمة${v.wkeys.length>1?' (للفائز الأول)':''}. أي جهاز يملك القائمة نفسها يصل إلى النتيجة نفسها، ولا يمكن تغييرها بعد السحب.`}catch(e){return''}}
const qTitle=v=>{const q=v.qid&&qById(v.qid);return q?((q.day>=1&&q.day<=30)?'اليوم '+tdRamOrd(q.day)+' — ':'')+(q.ref||q.text||'').slice(0,60):(v.title||'').replace(/^قرعة\s*/,'')};
const whenTxt=at=>greg.format(new Date(at))+' • '+fmtTime(at);
const logos=()=>$$('.logos-row img').slice(0,2).map(i=>i.src);

/* ───── المسرح ───── */
let UI=null;
const isBusy=()=>!!UI;
function buildUI(cfg){const root=document.createElement('div');root.id='dshow';root.dataset.ph=cfg.lobby?'lobby':'count';root.dataset.proj=cfg.proj?'1':'0';root.setAttribute('role','dialog');root.setAttribute('aria-modal','true');root.setAttribute('aria-label','حفل قرعة تدبّر');
  const L=logos(),names=cfg.names||[],MAXW=cfg.proj?400:60;
  const steps=(cfg.manual?['تُجمع أسماء من أجابوا إجابة صحيحة وتُرتَّب ترتيبًا ثابتًا.','تُولَّد بذرة عشوائية آمنة وتُثبَّت مع بصمة القائمة (SHA-256).','يُحسب الفائز رياضيًا من البذرة، ويستطيع أي أحد التحقق منه.']:['تُجمع أسماء من أجابوا إجابة صحيحة وتُرتَّب ترتيبًا ثابتًا.','تُحسب بصمة SHA-256 للقائمة وتُشتق منها بذرة السحب.','يُحسب الفائز رياضيًا من البذرة، ويستطيع أي أحد التحقق منه.']).map((t,i)=>`<li><i>${AR(i+1)}</i><span>${t}</span></li>`).join('');
  /* t201u: لا يظهر أي اسم قبل بدء دوران العجلة — قاعة الانتظار تعرض زخرفة وعددًا فقط */
  const wall=names.length?`<em class="ds-nonames">✦ ✦ ✦<br>تبقى الأسماء مخفية حتى تبدأ العجلة بالدوران</em>`:'<em>لا توجد أسماء داخلة حتى الآن</em>';
  root.innerHTML=`<div class="ds-bg"><i class="ds-rays"></i><i class="ds-vig"></i><i class="ds-bloom"></i><div class="ds-stars" aria-hidden="true">${Array.from({length:26},(_,i)=>`<i style="--x:${(i*37+11)%100}%;--y:${(i*53+7)%100}%;--d:${(i%9)*.5}s"></i>`).join('')}</div></div>
  <canvas class="ds-fx"></canvas>
  ${cfg.badge?`<div class="ds-badge">${esc(cfg.badge)}</div>`:''}<div class="ds-top"><div class="ds-brand">${L.map(s=>`<img src="${s}" alt="">`).join('')}<b>مسابقة تدبّر</b></div><div class="ds-tools"><button type="button" data-t="snd" aria-label="الصوت" title="الصوت"></button><button type="button" data-t="vib" aria-label="الاهتزاز" title="الاهتزاز">📳</button><button type="button" data-t="fs" aria-label="ملء الشاشة" title="ملء الشاشة">⛶</button><button type="button" data-t="x" aria-label="إغلاق" title="إغلاق">✕</button></div></div>
  <div class="ds-stage">
   <section class="ph ph-lobby"><p class="ds-kick">${esc(cfg.kicker||'مسابقة تدبّر — الموسم الثامن ١٤٤٨هـ')}</p><h1 class="ds-h1">${esc(cfg.heading||'قرعة تدبّر')}</h1>${cfg.dayLine?`<p class="ds-day">${esc(cfg.dayLine)}</p>`:''}${cfg.sub?`<p class="ds-sub">${esc(cfg.sub)}</p>`:''}<div class="ds-orn">✦</div>
     <div class="ds-cnt"><b>${AR(cfg.n!=null?cfg.n:names.length)}</b><span>${(cfg.n!=null?cfg.n:names.length)>10?'داخلًا وداخلة':'داخلين'} في القرعة</span></div>
     <div class="ds-wall" tabindex="0">${wall}</div><ul class="ds-steps"><li style="display:none"></li>${steps}</ul>
     <div class="ds-dock"><button type="button" class="ds-start">▶ ابدأ القرعة</button><div class="ds-wait" hidden></div><div class="ds-bar" hidden><i></i></div></div></section>
   <section class="ph ph-count"><p class="ds-rk">بسم الله</p>${cfg.dayLine?`<p class="ds-day">${esc(cfg.dayLine)}</p>`:''}<div class="ds-cwrap"><svg viewBox="0 0 240 240" aria-hidden="true"><defs><linearGradient id="dsGrad" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#fff6d5"/><stop offset="1" stop-color="#b8912a"/></linearGradient></defs><circle class="t" cx="120" cy="120" r="110"/><circle class="p" cx="120" cy="120" r="110"/></svg><div class="ds-cnum" aria-live="assertive">٣</div></div><p class="ds-cnsub">${AR(cfg.n!=null?cfg.n:names.length)} ${(cfg.n!=null?cfg.n:names.length)>10?'داخلًا وداخلة':'داخلين'}</p></section>
   <section class="ph ph-reel"><div class="ds-rhead"><p class="ds-rk">بسم الله</p><p class="ds-prog" hidden></p>${cfg.dayLine?`<p class="ds-day">${esc(cfg.dayLine)}</p>`:''}</div><div class="ds-rwrap"><div class="ds-spot"></div><div class="ds-wheelbox"><canvas class="ds-wheel"></canvas></div><div class="ds-wr" aria-live="off"><i class="p"></i><b></b><i class="n"></i></div><div class="ds-hold"><p class="ds-hk">وقع الاختيار على</p><h2 class="ds-hn"></h2></div></div><div class="ds-picked"></div><div class="ds-gbar"><p>اختر صيغة التهنئة</p><div><button type="button" data-g="m">الفائز</button><button type="button" data-g="f">الفائزة</button><button type="button" data-g="n">الفائز/ة</button></div></div></section>
   <section class="ph ph-card"><div class="ds-card"><div class="ds-logos">${L.map(s=>`<img src="${s}" alt="">`).join('')}</div><div class="ds-orn">۞</div><p class="ds-day" hidden></p><p class="ds-cong"></p><p class="ds-for"></p><h2 class="ds-win"></h2><ul class="ds-more" hidden></ul><div class="ds-meta"></div><p class="ds-foot">مسابقة تدبّر — الموسم الثامن ١٤٤٨هـ • قبيلة بني غنمي</p>
     <div class="ds-act"><button type="button" class="gold" data-t="fs">⛶ ملء الشاشة</button><button type="button" class="gold" data-t="cert" hidden>🎓 شهادة الشكر</button><button type="button" data-t="log">📜 سجل القرعات</button><button type="button" data-t="x">✕ إغلاق</button></div>
     <details class="ds-proof"><summary>🔐 كيف اختير الفائز؟ إثبات العدالة</summary><p class="ds-why"></p><p class="hash"></p><button type="button" data-t="verify">تحقق الآن</button> <span class="ds-vr"></span></details></div></section>
  </div>`;
  const q=s=>root.querySelector(s),qa=s=>Array.from(root.querySelectorAll(s));
  return{root,q,qa,dead:false,cfg,fx:null,wake:null,closed:null,_close:null,timers:[],maxw:MAXW}}

function snd(ui){const b=ui.q('[data-t=snd]');b.textContent=sndOn()?'🔊':'🔇';b.setAttribute('aria-pressed',sndOn()?'true':'false');b.classList.toggle('off',!sndOn());const v=ui.q('[data-t=vib]');v.setAttribute('aria-pressed',vibOn()?'true':'false');v.classList.toggle('off',!vibOn());if(!(navigator.vibrate))v.hidden=true}
const setPh=(ui,p)=>{ui.root.dataset.ph=p};

async function play(cfg){
  if(UI)return;if(cfg.lobby==null)cfg.lobby=typeof isAdm==='function'&&isAdm();if(typeof isAdm==='function'&&!isAdm())cfg.lobby=false;const ui=UI=buildUI(cfg);const root=ui.root;
  const z=async ms=>{await sleep(ms);if(ui.dead)throw DEAD};
  document.documentElement.classList.add('ds-lock');document.body.appendChild(root);
  try{if(cfg.view&&cfg.view.wkeys){ui.view=cfg.view;setTimeout(()=>{if(!ui.dead&&!ui._preStarted){ui._preStarted=1;ui.preP=prebuildWheels(ui,cfg.view)}},0)}}catch(e){}if(!cfg.lobby)root.style.opacity=1;snd(ui);auInit();nsPrepare();nsPlaySync();
  ui.fx=Fx(ui.q('.ds-fx'));requestAnimationFrame(()=>{root.style.opacity=1;ui.fx.size()});
  ui.closed=new Promise(r=>ui._close=r);
  const close=()=>{if(ui.dead)return;ui.dead=true;try{sApplauseStop();nsFadeOut()}catch(e){}try{ui.fx.stop()}catch(e){}if(document.fullscreenElement===root&&document.exitFullscreen)document.exitFullscreen().catch(()=>{});else if(document.webkitFullscreenElement===root&&document.webkitExitFullscreen)document.webkitExitFullscreen();
    try{ui.wake&&ui.wake.release()}catch(e){}clearInterval(ui.idleT);root.style.opacity=0;document.removeEventListener('keydown',onKey,true);removeEventListener('resize',onResize);setTimeout(()=>{root.remove();document.documentElement.classList.remove('ds-lock');UI=null;if(cur==='lottery')rLottery();else if(cur==='home')rHome();else if(cur==='question')R.question&&R.question()},520);ui._close()};
  ui.close=close;
  const toggleFs=()=>{const d=document;if(d.fullscreenElement||d.webkitFullscreenElement){(d.exitFullscreen||d.webkitExitFullscreen).call(d)}else{const f=root.requestFullscreen||root.webkitRequestFullscreen;if(f)try{const p=f.call(root);p&&p.catch&&p.catch(()=>{})}catch(e){}}};
  const onKey=e=>{if(e.key==='Escape'){e.stopPropagation();close()}else if((e.key===' '||e.key==='Enter')&&root.dataset.ph==='lobby'&&ui.start){e.preventDefault();ui.start()}};
  document.addEventListener('keydown',onKey,true);
  const onResize=()=>{try{ui.fx.size()}catch(e){}if(ui.sizeReel)ui.sizeReel()};addEventListener('resize',onResize);
  root.addEventListener('click',e=>{const b=e.target.closest('[data-t]');if(!b)return;const t=b.dataset.t;
    if(t==='x')close();else if(t==='fs')toggleFs();else if(t==='snd'){lsSet(KS,sndOn()?'0':'1');if(sndOn()){auInit();nsPlaySync();sKnock(.24,500,.18)}else nsMute(1);snd(ui)}else if(t==='vib'){lsSet(KV,vibOn()?'0':'1');snd(ui);vib(40)}
    else if(t==='cert'){if(ui.view&&window.tdCert)window.tdCert(ui.view.id,0)}else if(t==='log'){close();location.hash='#lottery'}else if(t==='verify'&&ui.view){const ok=ui.view.verify();ui.q('.ds-vr').textContent=ok===null?'لا تتوفر بيانات كافية للتحقق':ok?'✅ النتيجة مطابقة للبذرة والقائمة':'❌ عدم تطابق'}});
  if(cfg.proj){const t0=()=>{root.classList.remove('idle');clearTimeout(ui.idle2);ui.idle2=setTimeout(()=>{if(root.dataset.ph!=='lobby'&&root.dataset.ph!=='card')root.classList.add('idle')},3200)};['pointermove','pointerdown','touchstart'].forEach(ev=>root.addEventListener(ev,t0,{passive:true}));t0();
    try{const f=root.requestFullscreen||root.webkitRequestFullscreen;if(f){const p=f.call(root);p&&p.catch&&p.catch(()=>{})}}catch(e){}}
  try{if(navigator.wakeLock)navigator.wakeLock.request('screen').then(w=>{ui.wake=w;if(ui.dead)w.release()}).catch(()=>{})}catch(e){}
  try{
    const fontsP=(document.fonts&&document.fonts.load?Promise.race([Promise.all([document.fonts.load('700 40px Amiri'),document.fonts.load('700 20px Tajawal'),document.fonts.ready]),sleep(1800)]):Promise.resolve());
    /* ١) قاعة الانتظار للمشرفين فقط — المشاركون ينتقلون مباشرة للعدّ */
    if(cfg.lobby){await new Promise(res=>{let done=false,iv;const go=()=>{if(done||ui.dead)return;done=true;clearInterval(iv);ui.start=null;res()};ui.start=go;const btn=ui.q('.ds-start');nsPrepare();btn.onclick=()=>{auInit();nsPlaySync();go()};root.addEventListener('pointerdown',()=>{auInit();nsPlaySync()},{passive:true});
      if(cfg.wait){const w=ui.q('.ds-wait');w.hidden=false;btn.disabled=true;btn.textContent='بانتظار موعد القرعة…';const upd=()=>{const left=cfg.wait.until-now();w.innerHTML='السحب بعد '+cdText(cfg.wait.until);if(left<=0)go()};upd();iv=setInterval(upd,250)}
      else if(cfg.autoStart){const bar=ui.q('.ds-bar');bar.hidden=false;btn.textContent='▶ ابدأ الآن';const t0=performance.now();iv=setInterval(()=>{const f=(performance.now()-t0)/cfg.autoStart;bar.firstChild.style.transform='scaleX('+Math.min(1,f)+')';if(f>=1)go()},60)}
      ui.timers.push(()=>clearInterval(iv))});if(ui.dead)throw DEAD;await fontsP}
    else{auInit();nsPlaySync();root.addEventListener('pointerdown',()=>{auInit();nsPlaySync()},{passive:true});
      if(cfg.wait){setPh(ui,'count');const sub=ui.q('.ds-cnsub'),cw=ui.q('.ds-cwrap');if(cw)cw.style.visibility='hidden';
        await new Promise(res=>{const upd=()=>{const left=cfg.wait.until-now();if(sub)sub.textContent=left>0?('السحب بعد '+cdText(cfg.wait.until)):'';if(left<=0){clearInterval(iv);if(cw)cw.style.visibility='';if(sub&&ui.cfg.n!=null)sub.textContent=AR(ui.cfg.n)+((ui.cfg.n>10)?' داخلًا وداخلة':' داخلين');res()}};
          upd();const iv=setInterval(upd,250);ui.timers.push(()=>clearInterval(iv))});if(ui.dead)throw DEAD}}
    /* التزام النتيجة (القرعة اليدوية تُسجَّل هنا) */
    const v=ui.view=cfg.view||(cfg.prepare&&cfg.prepare());if(!v){toast('لا توجد مشاركات مؤهلة للقرعة');close();return}
    if(cfg.markSeen)lsSet('tadabbur.nq_seen_'+v.id,'1');
    if(!(v.names&&v.names.length))v.names=v.wnames.slice();
    const rm=reduced();
    /* ٢) العدّ التنازلي ٣-٢-١ — يبدأ فورًا */
    lblPrewarm(ui,v);if(!ui._preStarted){ui._preStarted=1;ui.preP=prebuildWheels(ui,v)}const preP=ui.preP;
    if(!rm){setPh(ui,'count');const cw=ui.q('.ds-cwrap'),cn=ui.q('.ds-cnum');
      for(const n of [3,2,1]){cn.textContent=AR(n);cw.classList.remove('run');void cw.offsetWidth;cw.classList.add('run');sCount(n);vib(n===1?[30,40,30]:25);await z(1200)}
      cw.classList.remove('run');cn.textContent=''}
    /* ٣) العجلة لكل فائز */
    const K=v.wkeys.length,picked=[];
    for(let i=0;i<K;i++){
      setPh(ui,'reel');root.classList.remove('landed');ui.q('.ds-gbar').classList.remove('on');
      {const T=tdTitles(v.draw,K);root.querySelectorAll('.ds-rk').forEach(rk=>{rk.textContent=K>1?`${T[i]} — بسم الله`:'بسم الله'})}
      {const pg=ui.q('.ds-prog');if(pg){pg.hidden=!(K>1);pg.textContent=K>1?`\u200E${AR(i+1)}\u200E / \u200E${AR(K)}\u200E`:''}}
      {const pk=ui.q('.ds-picked');if(pk)pk.innerHTML=''}
      {const pt=tdTitles(v.draw,K)[i];ui.q('.ds-hk').textContent=pt?`${pt} — وقع الاختيار على`:K>1?`الفائز ${AR(i+1)} — وقع الاختيار على`:'وقع الاختيار على'}
      const winner=v.wnames[i];sWhoosh();const pool_i=wheelPool(v,i);showPoolCount(ui,pool_i.length);await spin(ui,pool_i,winner,rm,z);
      /* لحظة التثبيت: تبقى العجلة ظاهرة والمؤشر على الفائز والأسماء واضحة قبل لوحة الفائز */
      await z(2600);
      root.classList.add('landed');const hn=ui.q('.ds-hn');bigName(hn,winner,Math.min(root.clientWidth-24,ui.cfg.proj?root.clientWidth*.9:640),ui.cfg.proj?Math.min(root.clientHeight*.22,210):90);
      sThunk();sApplause();setTimeout(sWin,220);vib([40,60,40,60,160]);ui.fx.sparkle(true);await z(3000);
      if(K===1&&gOf(v.wkeys[0],v.draw)==='n'&&isAdm()&&!cfg.noPrompt){const gb=ui.q('.ds-gbar');gb.classList.add('on');
        await new Promise(res=>{const to=setTimeout(res,10000);ui.q('.ds-gbar').onclick=e=>{const b=e.target.closest('[data-g]');if(!b)return;clearTimeout(to);const g=b.dataset.g;if(v.draw&&g!=='n'){v.draw.g=Object.assign(v.draw.g||{},{[v.wkeys[0]]:g});saveNow()}res()};ui.timers.push(()=>{clearTimeout(to);res()})});if(ui.dead)throw DEAD;gb.classList.remove('on');await z(300)}
      picked.push(winner);
      if(i<K-1){ui.fx.sparkle(false);
        ui.blankReel&&ui.blankReel();root.classList.remove('landed');await z(400)}}
    ui.fx.sparkle(false);
    /* ٤) بطاقة الفائز */
    fillCard(ui,v);setPh(ui,'card');root.classList.remove('idle');if(!(AP.tEnd&&AU.c&&AU.c.currentTime<AP.tEnd))nsRise();ui.fx.celebrate();vib([60,50,60,50,220]);
    await ui.closed;
  }catch(e){if(e!==DEAD){console.error(e);try{toast('تعذّر عرض الحفل')}catch(_){}}close()}
}

function fillCard(ui,v){const g=gOf(v.wkeys[0],v.draw),K=v.wkeys.length;
  ui.q('.ds-cong').textContent=K>1?'مبارك للفائزين والفائزات':GL[g].c;{const dy=ui.q('.ds-card .ds-day'),line=ui.cfg.dayLine||tdDrawDay(v.qid&&qById(v.qid));if(dy){if(line){dy.hidden=false;dy.textContent=line}else dy.hidden=true}}{const T=(v.draw&&v.draw.titles)||[];ui.q('.ds-for').textContent=K===1&&T[0]?'بـ«'+T[0]+'»':v.auto?'بقرعة الليلة':v.draw&&v.draw.kind==='final'?'بالقرعة الختامية':v.draw&&v.draw.special?'بالقرعة الخاصة':'بالقرعة'}
  const win=ui.q('.ds-win'),more=ui.q('.ds-more');
  if(K===1){win.hidden=false;more.hidden=true;bigName(win,v.wnames[0],Math.min(ui.root.clientWidth-40,ui.cfg.proj?ui.root.clientWidth*.88:560),ui.cfg.proj?Math.min(ui.root.clientHeight*.22,200):88)}
  else{win.hidden=true;more.hidden=false;const T=tdTitles(v.draw,K);more.innerHTML=v.wnames.map((n,i)=>`<li><em class="ds-pz">${esc(T[i])}</em><span class="ds-wn">${esc(n)}</span></li>`).join('')}
  {const cb=ui.q('[data-t=cert]');if(cb)cb.hidden=!(K===1&&window.tdCanCert&&tdCanCert(v,0))}
  ui.root.dataset.k=K;
  ui.q('.ds-meta').innerHTML=`${v.draw&&v.draw.gold?'<span class="ds-goldtag">✦ سؤال ذهبي — إدخالان لكل مشارك</span>':''}<span>🕒 ${esc(whenTxt(v.at))}</span><span>❓ ${esc(qTitle(v))}</span><span>👥 ${AR(v.n)} داخلين</span>`;
  ui.q('.ds-why').textContent=whyText(v)||'يُحسب الفائز رياضيًا من البذرة المنشورة أدناه.';
  ui.q('.ds-proof .hash').innerHTML=`hash: ${esc(v.hash||'')}<br>seed: ${esc(v.seed||'')}`}

/* ───── العجلة الدائرية (Canvas): تدور بتسارع، ثم تبطّأ ببطء تشويقي وتستقر على الفائز ───── */
const mod=(a,n)=>((a%n)+n)%n;
/* عجلة الفائز i: كل اسم مرة واحدة، من خرج فائزًا سابقًا في الليلة لا يعود، والترتيب حتمي من البذرة فيتطابق على كل الأجهزة */
function wheelPool(v,i){const gone=new Set((v.wnames||[]).slice(0,i)),w=v.wnames[i],seen=new Set(),out=[];
  (v.names||[]).forEach(n=>{if(n===w||gone.has(n)||seen.has(n))return;seen.add(n);out.push(n)});
  const sd=String(v.seed||v.hash||v.id||'');out.sort((x,y)=>{const a=sha256(sd+':w'+i+':'+x),b=sha256(sd+':w'+i+':'+y);return a<b?-1:a>b?1:0});out.push(w);return out}
window.tdWheelPool=wheelPool;
/* عدّاد إجمالي المشاركين في هذه السحبة (يظهر فقط إذا كانت العجلة تعرض جزءًا منهم) */
function showPoolCount(ui,total){try{const head=ui.q('.ph-reel .ds-rhead');if(!head)return;let el=head.querySelector('.ds-pool');
  if(total>12){if(!el){el=document.createElement('p');el.className='ds-pool';head.appendChild(el)}el.textContent=`المشاركون في هذه السحبة: ${AR(total)}`}
  else if(el)el.remove()}catch(e){}}
function shuf(a){for(let i=a.length-1;i>0;i--){const j=Math.random()*(i+1)|0;[a[i],a[j]]=[a[j],a[i]]}return a}
function rimName(n){n=String(n||'').replace(/\s+/g,' ').trim();if(!n)return '';const p=n.split(' ');if(p.length<=2)return n;const part=w=>/^(بن|بنت|ابن|ابنة|إبن|إبنة)$/.test(w);const first=p[0];let i=p.length-1;while(i>0&&part(p[i]))i--;let fam=p[i];if(i>0&&p[i-1]==='آل')fam='آل '+fam;return fam&&fam!==first?first+' '+fam:first}
function renderWheel(names,R,dpr,night,pEnd){
  const D=Math.ceil(2*R*dpr),cv=document.createElement('canvas');cv.width=cv.height=D;const x=cv.getContext('2d');x.scale(dpr,dpr);x.translate(R,R);
  const N=names.length,seg=Math.PI*2/N,rIn=R*.2,rOut=R*.925,TAU=Math.PI*2;
  const pal=night?['#0e224e','#173e78']:['#125e7a','#1b86a4'];
  for(let j=0;j<N;j++){const a0=j*seg-Math.PI/2-seg/2,a1=a0+seg;x.beginPath();x.arc(0,0,rOut,a0,a1);x.arc(0,0,rIn,a1,a0,true);x.closePath();x.fillStyle=pal[j%2];x.fill()}
  let g=x.createRadialGradient(0,0,rIn,0,0,rOut);g.addColorStop(0,'rgba(255,255,255,.13)');g.addColorStop(.55,'rgba(255,255,255,0)');g.addColorStop(1,'rgba(0,0,0,.34)');
  x.beginPath();x.arc(0,0,rOut,0,TAU);x.arc(0,0,rIn,0,TAU,true);x.fillStyle=g;x.fill('evenodd');
  x.strokeStyle='rgba(231,200,115,.4)';x.lineWidth=Math.max(.35,R*.0016);
  for(let j=0;j<N;j++){const a=j*seg-Math.PI/2+seg/2;x.beginPath();x.moveTo(Math.cos(a)*rIn,Math.sin(a)*rIn);x.lineTo(Math.cos(a)*rOut,Math.sin(a)*rOut);x.stroke()}
  const lab=[];for(let jj=0;jj<N;jj++){const label=String(names[jj]||'').replace(/\s+/g,' ').trim();   /* الاسم كاملًا (الرباعي) كما سُجّل */if(label&&label!=='✦')lab.push({a:jj*seg-Math.PI/2,label,j:jj})}
  if(N>LABEL_LIVE_MAX&&!RADIAL_ALL)bakeLabels(x,lab,N,seg,rIn,rOut,R);
  if(RADIAL_ALL&&lab.length)cv.rl=buildRadialLayer(lab,N,seg,rOut,R,dpr,pEnd);
  const rg=x.createLinearGradient(-R,-R,R,R);[[0,'#fff6d5'],[.28,'#e7c873'],[.5,'#9a7620'],[.72,'#f6e7b8'],[1,'#b8912a']].forEach(([o,c])=>rg.addColorStop(o,c));
  x.beginPath();x.arc(0,0,R,0,TAU);x.arc(0,0,rOut,0,TAU,true);x.fillStyle=rg;x.fill('evenodd');
  x.strokeStyle='rgba(60,40,5,.55)';x.lineWidth=Math.max(.5,R*.004);x.beginPath();x.arc(0,0,rOut,0,TAU);x.stroke();x.beginPath();x.arc(0,0,R-x.lineWidth/2,0,TAU);x.stroke();
  const pr=(rOut+R)/2;for(let j=0;j<N;j++){const a=j*seg-Math.PI/2+seg/2,big=j%5===0;x.beginPath();x.arc(Math.cos(a)*pr,Math.sin(a)*pr,R*(big?.0125:.0085),0,TAU);x.fillStyle=big?'#fffbe8':'#6e500e';x.fill()}
  x.strokeStyle=rg;x.lineWidth=R*.018;x.beginPath();x.arc(0,0,rIn,0,TAU);x.stroke();
  cv.lab=lab;cv.geo={N,seg,rIn,rOut,R,night};return cv}
/* أسماء القطاعات: أفقية دائمًا على الشاشة (مقروءة بالعربية مهما دارت العجلة)، بأكبر خط يتّسع له القطاع.
   لكل اسم نجرب: سطر واحد أو سطران × اتجاه أفقي، ونختار الأكبر. */
const LBLFONT='700 %spx Amiri, "Noto Naskh Arabic", serif';
/* أسماء كثيرة (> LABEL_LIVE_MAX): تُرسم مرة واحدة داخل صورة العجلة باتجاه شعاعي (من الخارج للداخل) فتدور معها بلا أي حساب في كل إطار */
const LABEL_LIVE_MAX=0;   /* t28 radial all */
const RADIAL_ALL=true;   /* t28: كل الأسماء شعاعية، مرسومة في طبقة أسماء منفصلة تدور مع العجلة وتنقلب في النصف الأيسر */
function bakeLabels(x,lab,N,seg,rIn,rOut,R){if(!lab.length)return;const rHub=R*.255,rA=rHub+R*.02,rB=rOut-R*.02,radial=rB-rA;
  x.save();x.textBaseline='middle';x.textAlign='right';try{x.direction='rtl'}catch(e){}
  const meas=(t,fs)=>{x.font=`700 ${fs}px Amiri, "Noto Naskh Arabic", serif`;return x.measureText(t).width};
  for(const L of lab){const words=L.label.split(' ').filter(Boolean);
    const variants=[[L.label]];   /* t24u: سطر واحد */
    let best={fs:0};
    for(const ls of variants){let lo=.5,hi=R*.16;
      for(let it=0;it<18;it++){const fs=(lo+hi)/2;let wmax=0;ls.forEach(t=>{wmax=Math.max(wmax,meas(t,fs))});
        const lh=fs*1.12,H=lh*ls.length;
        // السُمك المتاح عموديًا على الشعاع = عرض القطاع عند الطرف الداخلي للنص
        const inner=rB-wmax;const thick=seg*Math.max(inner,rA)*.86;
        if(wmax<=radial&&H<=thick&&inner>=rA)lo=fs;else hi=fs}
      if(lo>best.fs)best={fs:lo,ls}}
    if(!best.ls||best.fs<1)continue;
    const fs=best.fs,ls=best.ls;x.save();x.rotate(L.a);
    x.font=`700 ${fs}px Amiri, "Noto Naskh Arabic", serif`;x.lineJoin='round';
    const lh=fs*1.12;
    ls.forEach((t,k)=>{const y=(k-(ls.length-1)/2)*lh;if(fs>=4){x.strokeStyle='rgba(3,10,28,.9)';x.lineWidth=Math.max(.6,fs*.14);x.strokeText(t,rB,y)}x.fillStyle='#fff7d6';x.fillText(t,rB,y)});
    x.restore()}
  x.restore()}
/* t28: طبقة أسماء شعاعية لكل الأعداد. كل اسم صورة صغيرة (sprite) بنمط أسماء الجوانب نفسه (ظل + حدّ داكن، Amiri 700، لون #fff7d6).
   - النصف الأيمن من الشاشة: النص يدور مع شريحته كما هو (rotate(th))، طرفه الخارجي عند الحافة.
   - النصف الأيسر: يُقلب 180° (rotate(th+π)) ويُرسم بالمرآة على المحور حتى يبقى ممتدًا من المركز للحافة ولا يكون مقلوبًا رأسًا على عقب.
   - كل إطار: دورانان لطبقتين (قصّ مستطيل لكل نصف) + drawImage لكل منهما، بدل رسم النصوص. */
function buildRadialLayer(lab,N,seg,rOut,R,dpr,pEnd){
  const rHub=R*.255,rA=rHub+R*.02,rB=rOut-R*.02,radial=rB-rA;
  const mc=lblMcx();
  const meas=(t,fs)=>{mc.font=`700 ${fs}px Amiri, "Noto Naskh Arabic", serif`;const m=mc.measureText(t);return m};
  const list=[];
  for(const L of lab){const t=L.label;let lo=.5,hi=R*.16;
    for(let it=0;it<18;it++){const fs=(lo+hi)/2;const wmax=meas(t,fs).width;
      const inner=rB-wmax;const thick=seg*Math.max(inner,rA)*.86;
      if(wmax<=radial&&fs*1.12<=thick&&inner>=rA)lo=fs;else hi=fs}
    const fs=lo;if(fs<1)continue;
    const m=meas(t,fs),w=m.width,asc=m.actualBoundingBoxAscent>0?m.actualBoundingBoxAscent:fs*.8,dsc=m.actualBoundingBoxDescent>0?m.actualBoundingBoxDescent:fs*.3;
    const pad=Math.ceil(Math.max(2,fs*.22)+Math.max(2,fs*.16)+2);
    const cv=document.createElement('canvas');cv.width=Math.max(1,Math.ceil((w+2*pad)*dpr));cv.height=Math.max(1,Math.ceil((asc+dsc+2*pad)*dpr));
    const x=cv.getContext('2d');x.setTransform(dpr,0,0,dpr,0,0);
    x.textBaseline='middle';x.textAlign='center';try{x.direction='rtl'}catch(e){}
    x.font=`700 ${fs}px Amiri, "Noto Naskh Arabic", serif`;x.lineJoin='round';
    const cx0=cv.width/dpr/2,cy0=cv.height/dpr/2;
    if(fs>=6){x.shadowColor='rgba(0,6,18,.9)';x.shadowBlur=Math.max(2,fs*.22)}
    if(fs>=4){x.strokeStyle='rgba(3,10,28,.92)';x.lineWidth=fs>=6?Math.max(2,fs*.16):Math.max(.6,fs*.14);x.strokeText(t,cx0,cy0)}
    x.shadowBlur=0;x.fillStyle='#fff7d6';x.fillText(t,cx0,cy0);
    list.push({a:L.a,cv,wCss:cv.width/dpr,hCss:cv.height/dpr,halfW:w/2,rc:rB-w/2})}  return {list,N}}
/* t29: تُخبز الأسماء مرة واحدة لكل سحبة في صورة واحدة، واتجاه كل اسم يُحدَّد من موضعه النهائي عند الوقوف (اليسار مقلوب، والباقي لا)،
   فتدور الأسماء مع العجلة كقطعة واحدة بلا أي انقلاب أثناء الدوران، وعند الوقوف تُقرأ كلها صحيحة كما في اللقطة الحالية */
function bakeRadialFixed(rl,pEnd,R,dpr){const TAU=Math.PI*2,seg=TAU/Math.max(1,rl.N||rl.list.length);
  const D=Math.ceil(2*R*dpr),c=document.createElement('canvas');c.width=c.height=D;const x=c.getContext('2d');x.setTransform(dpr,0,0,dpr,R*dpr,R*dpr);
  const rotEnd=(+pEnd||0)*seg;const flips=[];
  for(const S of rl.list){const thEnd=S.a+rotEnd;const flip=Math.cos(thEnd)<-1e-6;flips.push(flip?1:0);
    const ux=Math.cos(S.a),uy=Math.sin(S.a);
    x.save();x.translate(ux*S.rc,uy*S.rc);x.rotate(flip?S.a+Math.PI:S.a);
    x.drawImage(S.cv,-S.wCss/2,-S.hCss/2,S.wCss,S.hCss);x.restore()}
  return c}
function drawRadialLayer(cx,rl,rot){const TAU=Math.PI*2;
  for(const S of rl.list){const th=S.a+rot;let n=((th+Math.PI/2)%TAU+TAU)%TAU;const flip=Math.cos(th)<-1e-6;   /* النصف الأيسر فقط؛ الأعلى والأسفل (حدود النصفين) بلا قلب حتى لا ينقلب اسم الفائز تحت المؤشر */   /* النصف الأيسر من الشاشة */
    const ux=Math.cos(th),uy=Math.sin(th);
    cx.save();cx.translate(ux*S.rc,uy*S.rc);cx.rotate(flip?th+Math.PI:th);
    cx.drawImage(S.cv,-S.wCss/2,-S.hCss/2,S.wCss,S.hCss);cx.restore()}}
/* t27: أسماء أفقية (N ≤ 24) — الشكل نفسه (أفقي معتدل، الاسم كاملًا في سطر واحد، يصغر حتى يتّسع):
   - أحجام الخط تُقرَّب لشبكة 0.25px (عدد قليل من الخطوط المختلفة بدل مئات)
   - جدول لكل اسم: حجم الخط ونصف القطر لكل زاوية (خطوة 0.5° من ربع دورة، بالتماثل)
   - صورة صغيرة (sprite) لكل (اسم، حجم خط) تُرسم مرة واحدة
   - كل ذلك يُجهَّز مسبقًا أثناء العدّ التنازلي ولحظة ما قبل الدوران على دفعات قصيرة لكل إطار
   - أثناء الدوران: بحث في الجدول + drawImage فقط، بلا measureText ولا ضبط خط. إن لم يكتمل التجهيز نستخدم ما جُهّز ولا نقيس أثناء الدوران */
const LBL_FX=[0,1,1,1,0,-1,-1,-1],LBL_FY=[-1,-1,0,1,1,1,0,-1];
const LBL_BSTEP=.25,LBL_K=180;
const LBLW={cache:new Map(),queue:[],running:false,cx:null};
function lblMcx(){if(!LBLW.cx)LBLW.cx=document.createElement('canvas').getContext('2d');return LBLW.cx}
function lblGeo(N,R){const seg=Math.PI*2/N,rOut=R*.925,rHub=R*.255,rA=rHub+R*.025,rB=rOut-R*.03;
  const cap=R*(N<=1?.30:N<=2?.26:N<=4?.21:N<=6?.18:N<=9?.155:N<=12?.135:N<=16?.115:N<=24?.095:.08);
  return {N,seg,rA,rB,cap,cosH:Math.cos(seg/2*.94)}}
function lblEntry(label,G,dpr){const key=label+'|'+G.N+'|'+G.rA.toFixed(3)+'|'+G.rB.toFixed(3)+'|'+G.cap.toFixed(3)+'|'+dpr;let E=LBLW.cache.get(key);
  if(!E){E={key,label,G,dpr,mc:new Map(),fsT:new Float32Array(LBL_K+1),riT:new Uint8Array(LBL_K+1),done:0,sprites:new Map(),sprQ:[],sprDone:false,queued:false};LBLW.cache.set(key,E);
    if(LBLW.cache.size>400){const k0=LBLW.cache.keys().next().value;LBLW.cache.delete(k0)}}
  return E}
function lblMeas(E,fs){const k=(Math.round(fs/LBL_BSTEP)*LBL_BSTEP).toFixed(2);let v=E.mc.get(k);
  if(!v){const cx=lblMcx();cx.font=LBLFONT.replace('%s',k);const m=cx.measureText(E.label);const asc=m.actualBoundingBoxAscent,dsc=m.actualBoundingBoxDescent;v={w:m.width,asc:asc>0?asc:fs*.8,dsc:dsc>0?dsc:fs*.3};E.mc.set(k,v)}
  return v}
function lblFitAt(E,th){const {rA,rB,cap,cosH}=E.G;let bestFs=0,bestRi=0;const ct=Math.cos(th),st=Math.sin(th);
  for(let ri=0;ri<=10;ri++){const rr=rA+(rB-rA)*(.18+.82*ri/10);let lo=.4,hi=cap;const cxp=ct*rr,cyp=st*rr;
    for(let it=0;it<16;it++){const fs=(lo+hi)/2;const m=lblMeas(E,fs);const H=(m.asc+m.dsc)*1.18;const hw=m.w/2*1.04,hh=H/2*1.06;let ok=true;
      for(let k=0;k<8;k++){const px=cxp+LBL_FX[k]*hw,py=cyp+LBL_FY[k]*hh;const d2=px*px+py*py;if(d2>rB*rB||d2<rA*rA){ok=false;break}if(px*ct+py*st<cosH*Math.sqrt(d2)){ok=false;break}}
      if(ok)lo=fs;else hi=fs}
    if(lo>bestFs){bestFs=lo;bestRi=ri}}
  return {fs:bestFs,ri:bestRi}}
function lblBucketKey(fs){return (Math.round(fs/LBL_BSTEP)*LBL_BSTEP).toFixed(2)}
function lblMakeSprite(E,key){if(E.sprites.has(key))return E.sprites.get(key);const fs=parseFloat(key),dpr=E.dpr;
  const cv=document.createElement('canvas');const x=cv.getContext('2d');
  let m=E.mc.get(key);if(!m){x.font=LBLFONT.replace('%s',key);const q=x.measureText(E.label);const asc=q.actualBoundingBoxAscent,dsc=q.actualBoundingBoxDescent;m={w:q.width,asc:asc>0?asc:fs*.8,dsc:dsc>0?dsc:fs*.3};E.mc.set(key,m)}
  const lh=(m.asc+m.dsc)*1.18,y=(m.asc-m.dsc)/2;
  const pad=Math.ceil(Math.max(2,fs*.22)*2+Math.max(2,fs*.16)+3);
  const wCss=Math.ceil(m.w)+2*pad,hCss=Math.ceil(Math.max(lh,m.asc+m.dsc)+Math.abs(y)*2)+2*pad;
  cv.width=Math.max(1,Math.round(wCss*dpr));cv.height=Math.max(1,Math.round(hCss*dpr));
  const ox=cv.width/2,oy=cv.height/2;
  x.setTransform(dpr,0,0,dpr,ox,oy);
  x.textAlign='center';x.textBaseline='middle';try{x.direction='rtl'}catch(e){}
  x.font=LBLFONT.replace('%s',key);x.lineJoin='round';
  x.shadowColor='rgba(0,6,18,.9)';x.shadowBlur=Math.max(2,fs*.22);
  x.strokeStyle='rgba(3,10,28,.92)';x.lineWidth=Math.max(2,fs*.16);x.strokeText(E.label,0,y);
  x.shadowBlur=0;x.fillStyle='#fff7d6';x.fillText(E.label,0,y);
  const sp={cv,ox,oy};E.sprites.set(key,sp);return sp}
/* خطوة تجهيز واحدة: إما عينة زاوية أو صورة. ترجع true إذا انتهى هذا الاسم */
function lblWarmStep(E){
  if(E.done<=LBL_K){const s=E.done;const b=lblFitAt(E,s/LBL_K*Math.PI/2);E.fsT[s]=b.fs;E.riT[s]=b.ri;E.done++;
    if(E.done>LBL_K){const seen=new Set();for(let i=0;i<=LBL_K;i++){const k=lblBucketKey(E.fsT[i]);if(!seen.has(k)){seen.add(k);E.sprQ.push(k)}}
      /* الأحجام الأكبر أولًا (الأكثر وضوحًا) */
      E.sprQ.sort((a,c)=>parseFloat(c)-parseFloat(a))}
    return false}
  if(E.sprQ.length){lblMakeSprite(E,E.sprQ.shift());return false}
  E.sprDone=true;return true}
function lblWarmPump(){if(LBLW.spinning&&LBLW.queue.length){requestAnimationFrame(lblWarmPump);return}LBLW.running=false;const t0=performance.now();
  while(LBLW.queue.length){const E=LBLW.queue[0];if(lblWarmStep(E)){LBLW.queue.shift();}if(performance.now()-t0>7)break}
  if(LBLW.queue.length){LBLW.running=true;requestAnimationFrame(lblWarmPump)}}
function lblWarmAdd(labels,N,R,dpr){if(N>LABEL_LIVE_MAX||N<1)return;const G=lblGeo(N,R);
  for(const raw of labels){const label=String(raw||'').replace(/\s+/g,' ').trim();if(!label||label==='✦')continue;const E=lblEntry(label,G,dpr);
    if(!E.sprDone&&!E.queued){E.queued=true;LBLW.queue.push(E)}}
  if(LBLW.queue.length&&!LBLW.running){LBLW.running=true;requestAnimationFrame(lblWarmPump)}}
function lblFold(th){let a=th%(Math.PI*2);if(a<0)a+=Math.PI*2;a=a%Math.PI;if(a>Math.PI/2)a=Math.PI-a;return a}
function drawLabels(cx,off,p,R){const G0=off.geo,lab=off.lab;if(!G0||!lab||!lab.length)return;const {N,seg}=G0;
  const G=lblGeo(N,R);const {rA,rB}=G;
  let LC=off.lc;if(!LC||LC.R!==R){LC=off.lc={R,dpr:Math.min(window.devicePixelRatio||1,2.5),list:lab.map(L=>lblEntry(L.label,G,Math.min(window.devicePixelRatio||1,2.5)))}}
  const T=cx.getTransform(),dpr=LC.dpr;
  for(let j=0;j<lab.length;j++){const L=lab[j],E=LC.list[j];const th=L.a+p*seg;
    let fs,ri;
    if(E.done>0){const x=lblFold(th)/(Math.PI/2)*LBL_K;let i=Math.round(x);if(i>=E.done)i=E.done-1;if(i>LBL_K)i=LBL_K;fs=E.fsT[i];ri=E.riT[i]}
    else{/* لم يبدأ التجهيز: أكبر حجم متاح إن وُجد وإلا لا نرسم هذا الإطار (لا قياس أثناء الدوران) */
      if(!E.sprites.size)continue;const k0=E.sprites.keys().next().value;fs=parseFloat(k0);ri=5}
    if(!(fs>0))continue;
    const rr=rA+(rB-rA)*(.18+.82*ri/10);
    let sp=E.sprites.get(lblBucketKey(fs));
    if(!sp){if(!E.sprites.size)continue;let bk=null,bd=1e9;for(const k of E.sprites.keys()){const d=Math.abs(parseFloat(k)-fs);if(d<bd){bd=d;bk=k}}sp=E.sprites.get(bk)}
    const px=Math.round(Math.cos(th)*rr*dpr+T.e),py=Math.round(Math.sin(th)*rr*dpr+T.f);
    cx.save();cx.setTransform(1,0,0,1,0,0);cx.drawImage(sp.cv,px-sp.ox,py-sp.oy);cx.restore()}}
function renderHub(R,dpr,img){const r=R*.2+R*.04,D=Math.ceil(2*(r+R*.04)*dpr),cv=document.createElement('canvas');cv.width=cv.height=D;const x=cv.getContext('2d');x.scale(dpr,dpr);const c=r+R*.04;x.translate(c,c);
  x.shadowColor='rgba(0,0,0,.55)';x.shadowBlur=R*.07;x.beginPath();x.arc(0,0,r,0,Math.PI*2);const g=x.createLinearGradient(-r,-r,r,r);[[0,'#fff6d5'],[.4,'#e7c873'],[.7,'#a07a1e'],[1,'#f6e7b8']].forEach(([o,k])=>g.addColorStop(o,k));x.fillStyle=g;x.fill();x.shadowBlur=0;
  const r2=r*.84,g2=x.createRadialGradient(0,-r2*.3,r2*.1,0,0,r2);g2.addColorStop(0,'#f8f3e4');g2.addColorStop(1,'#d9cfae');x.beginPath();x.arc(0,0,r2,0,Math.PI*2);x.fillStyle=g2;x.fill();
  if(img&&img.complete&&img.naturalWidth){x.save();x.beginPath();x.arc(0,0,r2*.92,0,Math.PI*2);x.clip();x.drawImage(img,-r2*.92,-r2*.92,r2*1.84,r2*1.84);x.restore()}else{x.fillStyle='#8a6a14';x.font=`700 ${r*1.1}px Amiri, serif`;x.textAlign='center';x.textBaseline='middle';x.fillText('۞',0,0)}
  x.strokeStyle='rgba(90,64,8,.6)';x.lineWidth=R*.006;x.beginPath();x.arc(0,0,r2,0,Math.PI*2);x.stroke();return{cv,c}}
let hubImg=null;
/* t27: تجهيز مسبق لأسماء العجلة الأفقية (N ≤ 24) قبل بدء الدوران — يحسب نصف قطر العجلة كما يحسبه sizeAll */
function lblPrewarm(ui,v){if(RADIAL_ALL)return;try{const wrap=ui.q('.ds-rwrap');if(!wrap||!v)return;const proj=ui.cfg&&ui.cfg.proj;
  const w=wrap.clientWidth,h=Math.min(ui.root.clientHeight*.88,proj?ui.root.clientHeight*.9:820);const land=w>h*1.25&&w>700;
  const readH=land?0:(proj?Math.min(128,h*.16):96);const S=land?Math.max(240,Math.min(h-6,w*.62)):Math.max(240,Math.min(w,h-readH-6,proj?1100:560));const R=S/2-S*.075;
  const dpr=Math.min(window.devicePixelRatio||1,2.5);const K=(v.wkeys||v.wnames||[]).length||1;
  for(let i=0;i<K;i++){const pool=wheelPool(v,i);const others=Array.from(new Set(pool.filter(n=>n!==v.wnames[i])));const N=others.length+1;lblWarmAdd(pool,N,R,dpr)}}catch(e){}}
/* t30: تجهيز صورة العجلة وطبقة الأسماء على خطوات صغيرة (شريحة/اسم واحد في كل خطوة) حتى لا يتعطل العدّ التنازلي */
function renderWheelSlices(names,R,dpr,night){
  const D=Math.ceil(2*R*dpr),cv=document.createElement('canvas');cv.width=cv.height=D;const x=cv.getContext('2d');x.scale(dpr,dpr);x.translate(R,R);
  const N=names.length,seg=Math.PI*2/N,rIn=R*.2,rOut=R*.925,TAU=Math.PI*2;
  const pal=night?['#0e224e','#173e78']:['#125e7a','#1b86a4'];
  for(let j=0;j<N;j++){const a0=j*seg-Math.PI/2-seg/2,a1=a0+seg;x.beginPath();x.arc(0,0,rOut,a0,a1);x.arc(0,0,rIn,a1,a0,true);x.closePath();x.fillStyle=pal[j%2];x.fill()}
  let g=x.createRadialGradient(0,0,rIn,0,0,rOut);g.addColorStop(0,'rgba(255,255,255,.13)');g.addColorStop(.55,'rgba(255,255,255,0)');g.addColorStop(1,'rgba(0,0,0,.34)');
  x.beginPath();x.arc(0,0,rOut,0,TAU);x.arc(0,0,rIn,0,TAU,true);x.fillStyle=g;x.fill('evenodd');
  x.strokeStyle='rgba(231,200,115,.4)';x.lineWidth=Math.max(.35,R*.0016);
  for(let j=0;j<N;j++){const a=j*seg-Math.PI/2+seg/2;x.beginPath();x.moveTo(Math.cos(a)*rIn,Math.sin(a)*rIn);x.lineTo(Math.cos(a)*rOut,Math.sin(a)*rOut);x.stroke()}
  const lab=[];for(let jj=0;jj<N;jj++){const label=String(names[jj]||'').replace(/\s+/g,' ').trim();if(label&&label!=='✦')lab.push({a:jj*seg-Math.PI/2,label,j:jj})}
  if(N>LABEL_LIVE_MAX&&!RADIAL_ALL)bakeLabels(x,lab,N,seg,rIn,rOut,R);
  const rg=x.createLinearGradient(-R,-R,R,R);[[0,'#fff6d5'],[.28,'#e7c873'],[.5,'#9a7620'],[.72,'#f6e7b8'],[1,'#b8912a']].forEach(([o,c])=>rg.addColorStop(o,c));
  x.beginPath();x.arc(0,0,R,0,TAU);x.arc(0,0,rOut,0,TAU,true);x.fillStyle=rg;x.fill('evenodd');
  x.strokeStyle='rgba(60,40,5,.55)';x.lineWidth=Math.max(.5,R*.004);x.beginPath();x.arc(0,0,rOut,0,TAU);x.stroke();x.beginPath();x.arc(0,0,R-x.lineWidth/2,0,TAU);x.stroke();
  const pr=(rOut+R)/2;for(let j=0;j<N;j++){const a=j*seg-Math.PI/2+seg/2,big=j%5===0;x.beginPath();x.arc(Math.cos(a)*pr,Math.sin(a)*pr,R*(big?.0125:.0085),0,TAU);x.fillStyle=big?'#fffbe8':'#6e500e';x.fill()}
  x.strokeStyle=rg;x.lineWidth=R*.018;x.beginPath();x.arc(0,0,rIn,0,TAU);x.stroke();
  cv.lab=lab;cv.geo={N,seg,rIn,rOut,R,night};return cv}
function* radialSpriteSteps(lab,N,seg,rOut,R,dpr){
  const rHub=R*.255,rA=rHub+R*.02,rB=rOut-R*.02,radial=rB-rA;
  const mc=lblMcx();
  const meas=(t,fs)=>{mc.font=`700 ${fs}px Amiri, "Noto Naskh Arabic", serif`;return mc.measureText(t)};
  const list=[];
  for(const L of lab){const t=L.label;let lo=.5,hi=R*.16;
    for(let it=0;it<18;it++){const fs=(lo+hi)/2;const wmax=meas(t,fs).width;
      const inner=rB-wmax;const thick=seg*Math.max(inner,rA)*.86;
      if(wmax<=radial&&fs*1.12<=thick&&inner>=rA)lo=fs;else hi=fs}
    const fs=lo;if(fs<1){yield;continue}
    const m=meas(t,fs),w=m.width,asc=m.actualBoundingBoxAscent>0?m.actualBoundingBoxAscent:fs*.8,dsc=m.actualBoundingBoxDescent>0?m.actualBoundingBoxDescent:fs*.3;
    const pad=Math.ceil(Math.max(2,fs*.22)+Math.max(2,fs*.16)+2);
    const cv=document.createElement('canvas');cv.width=Math.max(1,Math.ceil((w+2*pad)*dpr));cv.height=Math.max(1,Math.ceil((asc+dsc+2*pad)*dpr));
    const x=cv.getContext('2d');x.setTransform(dpr,0,0,dpr,0,0);
    x.textBaseline='middle';x.textAlign='center';try{x.direction='rtl'}catch(e){}
    x.font=`700 ${fs}px Amiri, "Noto Naskh Arabic", serif`;x.lineJoin='round';
    const cx0=cv.width/dpr/2,cy0=cv.height/dpr/2;
    if(fs>=6){x.shadowColor='rgba(0,6,18,.9)';x.shadowBlur=Math.max(2,fs*.22)}
    if(fs>=4){x.strokeStyle='rgba(3,10,28,.92)';x.lineWidth=fs>=6?Math.max(2,fs*.16):Math.max(.6,fs*.14);x.strokeText(t,cx0,cy0)}
    x.shadowBlur=0;x.fillStyle='#fff7d6';x.fillText(t,cx0,cy0);
    list.push({a:L.a,cv,wCss:cv.width/dpr,hCss:cv.height/dpr,halfW:w/2,rc:rB-w/2});
    yield}
  return {list,N}}
function* bakeSteps(rl,pEnd,R,dpr){const TAU=Math.PI*2,seg=TAU/Math.max(1,rl.N||rl.list.length);
  const D=Math.ceil(2*R*dpr),c=document.createElement('canvas');c.width=c.height=D;const x=c.getContext('2d');x.setTransform(dpr,0,0,dpr,R*dpr,R*dpr);
  yield;
  const rotEnd=(+pEnd||0)*seg;
  for(const S of rl.list){const thEnd=S.a+rotEnd;const flip=Math.cos(thEnd)<-1e-6;
    const ux=Math.cos(S.a),uy=Math.sin(S.a);
    x.save();x.translate(ux*S.rc,uy*S.rc);x.rotate(flip?S.a+Math.PI:S.a);
    x.drawImage(S.cv,-S.wCss/2,-S.hCss/2,S.wCss,S.hCss);x.restore();
    yield}
  return c}
function* wheelSteps(names,R,dpr,night,T){
  const cv=renderWheelSlices(names,R,dpr,night);yield;
  if(RADIAL_ALL&&cv.lab.length){const N=cv.geo.N,seg=cv.geo.seg,rOut=cv.geo.rOut;
    cv.rl=yield* radialSpriteSteps(cv.lab,N,seg,rOut,R,dpr);
    cv.rlBaked=yield* bakeSteps(cv.rl,T,R,dpr)}
  return cv}
/* t30: ذاكرة صور العجلة وطبقة الأسماء — تُجهَّز كل السحبات مسبقًا (أثناء العدّ التنازلي وعلى دفعات) فلا يُرسم شيء ثقيل قبل أي سحبة */
const RWHEEL=new Map();
function rwheelKey(names,R,dpr,night,T){return names.join('\u0001')+'|'+R.toFixed(2)+'|'+dpr+'|'+(night?1:0)+'|'+T}
function rwheelGet(names,R,dpr,night,T){const k=rwheelKey(names,R,dpr,night,T);let off=RWHEEL.get(k);
  if(!off){off=renderWheel(names,R,dpr,night,T);if(off.rl)off.rlBaked=bakeRadialFixed(off.rl,T,R,dpr);RWHEEL.set(k,off);if(RWHEEL.size>24)RWHEEL.delete(RWHEEL.keys().next().value)}
  return off}
function spinPlan(pool,winner,proj){
  let others=Array.from(new Set(pool.filter(n=>n!==winner)));
  const N=others.length+1;
  const revS=proj?5.5:5.0,v0=revS*N,ramp=.25,cruise=1.35,revs=1.6;
  const pc=.5*v0*ramp+v0*cruise,T=Math.ceil(pc+revs*N);
  const W=mod(-T,N),names=new Array(N);let oi=0;for(let j=0;j<N;j++)names[j]=j===W?winner:others[oi++];
  return {N,T,W,names}}
function reelGeom(ui){const wrap=ui.q('.ds-rwrap');if(!wrap)return null;const proj=ui.cfg&&ui.cfg.proj;
  const w=wrap.clientWidth,h=Math.min(ui.root.clientHeight*.88,proj?ui.root.clientHeight*.9:820);if(!w)return null;const land=w>h*1.25&&w>700;
  const readH=land?0:(proj?Math.min(128,h*.16):96);const S=land?Math.max(240,Math.min(h-6,w*.62)):Math.max(240,Math.min(w,h-readH-6,proj?1100:560));
  return {R:S/2-S*.075,dpr:Math.min(window.devicePixelRatio||1,2.5),night:document.body.classList.contains('night'),proj:!!proj}}
let RWBUILD=null;
function rwStore(k,off){RWHEEL.set(k,off);if(RWHEEL.size>24)RWHEEL.delete(RWHEEL.keys().next().value)}
async function prebuildWheels(ui,v){try{if(!RADIAL_ALL||!v||!v.wkeys)return;const K=v.wkeys.length;
  const jobs=[];for(let i=0;i<K;i++)jobs.push(i);
  const B=RWBUILD={cancel:false};let ji=0,cur=null;
  const step=()=>{ /* ينفّذ خطوات صغيرة ضمن ميزانية ~5ms ثم يعيد الجدولة في إطار لاحق */
    if(B.cancel||ui.dead)return true;
    const t0=performance.now();
    while(performance.now()-t0<10){
      if(!cur){if(ji>=jobs.length)return true;const g=reelGeom(ui);if(!g)return true;const i=jobs[ji];const P=spinPlan(wheelPool(v,i),v.wnames[i],g.proj);
        const names=B.blank?new Array(P.N).fill('✦'):P.names;const k=rwheelKey(names,g.R,g.dpr,g.night,P.T);
        if(RWHEEL.has(k)){if(B.blank){B.blank=false;ji++}else B.blank=true;continue}
        cur={k,it:wheelSteps(names,g.R,g.dpr,g.night,P.T)}}
      const r=cur.it.next();
      if(r.done){rwStore(cur.k,r.value);cur=null;if(B.blank){B.blank=false;ji++}else B.blank=true}}
    return false};
  const cnt=()=>ui.root&&ui.root.dataset.ph==='count';
  const later=f=>requestAnimationFrame(()=>f());
  await new Promise(res=>{const tick=()=>{ /* t31: لا تجهيز أثناء حركة العدّ التنازلي ٣-٢-١ حتى لا تتعطل */
    if(cnt()&&!B.cancel&&!ui.dead){later(tick);return}
    let done=false;try{done=step()}catch(e){done=true}if(done)res();else later(tick)};later(tick)});
  B.fin=true;
  }catch(e){}}
function spin(ui,pool,winner,rm,z){return new Promise((res,rej)=>{
  const wrap=ui.q('.ds-rwrap'),box=ui.q('.ds-wheelbox'),cv=ui.q('.ds-wheel'),cx=cv.getContext('2d'),rd=ui.q('.ds-wr'),rp=rd.querySelector('.p'),rb=rd.querySelector('b'),rn=rd.querySelector('.n');
  const proj=ui.cfg.proj,night=document.body.classList.contains('night');
  let others=Array.from(new Set(pool.filter(n=>n!==winner)));   /* كل اسم مرة واحدة فقط — بلا حشو ولا تكرار، والترتيب كما وصل (حتمي) */
  const poolN=others.length+1,N=poolN;   /* كل مؤهل شريحة واحدة — جميع الأسماء تظهر مهما كان العدد */
  const segR=Math.PI*2/N;
  /* التوقيت بوحدة «قطاع» — الدوران الكلي ثابت بالدورات فيبدو متماثلًا مهما كان العدد */
  const revS=proj?5.5:5.0,v0=revS*N,ramp=.25,cruise=1.35,k=3,revs=1.6,pause=.12,back=0,OV=0;
  const pc=.5*v0*ramp+v0*cruise,Dd=(kk=>kk*(Math.ceil(pc+revs*N)+OV-pc)/v0)(k),tEnd=ramp+cruise+Dd+pause+back+.6;
  const {T,W,names}=spinPlan(pool,winner,proj);const target=T+OV;
  const slog=(window.tdSpinLog=window.tdSpinLog||[]),rec={N,W,T,winner,names:names.slice(),tail:[],end:null,endName:null};slog.push(rec);if(slog.length>12)slog.shift();
  const pos=t=>{if(t<ramp)return .5*v0*t*t/ramp;if(t<ramp+cruise)return .5*v0*ramp+v0*(t-ramp);const s=(t-ramp-cruise)/Dd;if(s<1)return pc+(target-pc)*(1-Math.pow(1-s,k));const t2=t-ramp-cruise-Dd;if(t2<pause)return target;return T};   /* يقف المؤشر عند القطاع الفائز تمامًا: لا تجاوز ولا رجوع */
  let S=300,R=130,off=null,hub=null,cur=0,land=false,veil=!rm;const blank=new Array(N).fill('✦');
  const sizeAll=()=>{const w=wrap.clientWidth,h=Math.min(ui.root.clientHeight*.88,proj?ui.root.clientHeight*.9:820);land=w>h*1.25&&w>700;wrap.classList.toggle('land',land);
    const readH=land?0:(proj?Math.min(128,h*.16):96);S=land?Math.max(240,Math.min(h-6,w*.62)):Math.max(240,Math.min(w,h-readH-6,proj?1100:560));
    box.style.setProperty('--S',S+'px');rd.style.setProperty('--rh',readH+'px');const dpr=Math.min(window.devicePixelRatio||1,2.5),pad=S*.075;R=S/2-pad;
    cv.width=cv.height=Math.round(S*dpr);cx.setTransform(dpr,0,0,dpr,0,0);off=rwheelGet(veil?blank:names,R,dpr,night,T);hub=renderHub(R,dpr,hubImg);hub.dpr=dpr;
    const rw=land?w-S-w*.05:w;ui.rmax=rw*.94;ui.rpx=land?Math.min(h*.08,42):(proj?Math.min(h*.055,52):30);draw(cur,0,0)};
  const draw=(p,tilt,glow)=>{cx.clearRect(0,0,S,S);cx.save();cx.translate(S/2,S/2);cx.rotate(p*segR);cx.drawImage(off,-R,-R,2*R,2*R);
    const idx=mod(-Math.round(p),N),a=idx*segR-Math.PI/2,rIn=R*.2,rOut=R*.925;cx.beginPath();cx.arc(0,0,rOut,a-segR/2,a+segR/2);cx.arc(0,0,rIn,a+segR/2,a-segR/2,true);cx.closePath();cx.fillStyle=`rgba(255,232,150,${(.26+glow*.4).toFixed(3)})`;cx.fill();cx.strokeStyle=`rgba(255,246,213,${(.55+glow*.45).toFixed(2)})`;cx.lineWidth=Math.max(.6,R*.004);cx.stroke();cx.restore();
    if(!veil&&off.lab&&off.geo.N<=LABEL_LIVE_MAX&&!RADIAL_ALL){cx.save();cx.translate(S/2,S/2);drawLabels(cx,off,p,R);cx.restore()}
    if(!veil&&RADIAL_ALL&&off.rlBaked){cx.save();cx.translate(S/2,S/2);cx.rotate(p*segR);cx.drawImage(off.rlBaked,-R,-R,2*R,2*R);cx.restore()}
    cx.drawImage(hub.cv,S/2-hub.c,S/2-hub.c,hub.cv.width/hub.dpr,hub.cv.height/hub.dpr);
    const pw=R*.15,L=S*.075*.95+R*.05;cx.save();cx.translate(S/2,S*.075*.3);cx.rotate(-tilt);cx.shadowColor='rgba(0,0,0,.55)';cx.shadowBlur=R*.05;cx.shadowOffsetY=R*.015;cx.beginPath();cx.moveTo(0,L);cx.lineTo(pw*.5,L*.46);cx.arc(0,L*.46,pw*.5,0,Math.PI,true);cx.closePath();const g=cx.createLinearGradient(-pw/2,0,pw/2,L);[[0,'#fff6d5'],[.5,'#e7c873'],[1,'#9a7620']].forEach(([o,c])=>g.addColorStop(o,c));cx.fillStyle=g;cx.fill();cx.shadowColor='transparent';cx.strokeStyle='rgba(70,48,6,.7)';cx.lineWidth=Math.max(.8,R*.006);cx.stroke();cx.beginPath();cx.arc(0,L*.46,pw*.17,0,Math.PI*2);cx.fillStyle='#7a5a12';cx.fill();cx.restore()};

  const setRead=idx=>{if(veil){rp.textContent='';rn.textContent='';rb.textContent='بانتظار السحب…';rb.style.fontSize='';return}const f=n=>names[mod(n,N)];rp.textContent=f(idx+1);rn.textContent=f(idx-1);bigRead(rb,names[idx])};
  const bigRead=(el,nm)=>{el.textContent=nm;el.style.fontSize=Math.floor(fitPx(nm,ui.rmax||300,ui.rpx||30,15))+'px'};
  ui.sizeReel=sizeAll;ui.blankReel=()=>{veil=true;rd.classList.add('veil');sizeAll();setRead(0)};
  if(!hubImg){const L=logos();if(L[0]){hubImg=new Image();hubImg.src=L[0];hubImg.onload=()=>{try{hub=renderHub(R,Math.min(window.devicePixelRatio||1,2.5),hubImg);hub.dpr=Math.min(window.devicePixelRatio||1,2.5)}catch(e){}}}}
  sizeAll();
  if(rm){veil=false;rd.classList.remove('veil');sizeAll();cur=T;draw(T,0,1);setRead(W);rb.classList.add('win');setTimeout(()=>{ui.dead?rej(DEAD):res()},900);return}
  rb.classList.remove('win');rd.classList.add('veil');setRead(0);draw(0,0,0);
  /* لحظة ترقّب: العجلة مزخرفة بلا أسماء، ثم تظهر الأسماء مع أول حركة للدوران */
  let started=false;const go=()=>{if(ui.dead)return rej(DEAD);if(started)return;started=true;veil=false;rd.classList.remove('veil');sizeAll();setRead(mod(-0,N))};
  ui._ducked=0;let snapped=false,t0=null,lastC=null,lastP=0,lastT=0,lastIdx=-1,lastR=0,vel=0;
  function frame(ts){if(ui.dead)return rej(DEAD);if(veil){LBLW.spinning=false;draw(0,0,0);requestAnimationFrame(frame);return}if(t0==null)t0=ts;LBLW.spinning=true;const t=(ts-t0)/1000,tt=Math.min(t,tEnd),p=pos(tt),c=Math.round(p);cur=p;
    const dt=Math.max(.001,(ts-lastT)/1000);vel=lastT?Math.abs(p-lastP)/dt:0;lastP=p;lastT=ts;
    if(c!==lastC){if(lastC!==null){sTick(vel);if(vel<14)vib(8)}lastC=c}
    const idx=mod(-c,N);if(idx!==lastIdx){lastIdx=idx;if(ts-lastR>(vel>38?75:0)){lastR=ts;setRead(idx)}}
    if(!ui._ducked&&t>=ramp+cruise+Dd*.4){ui._ducked=1;nsDuck()}if(!snapped&&t>=ramp+cruise+Dd+pause){snapped=true;sTick(0);vib(14)}const d=p-c,slow=Math.max(.14,Math.min(1,1.15-vel/75)),tilt=(d>.08?Math.pow((d-.08)/.42,1.4):0)*.34*slow;
    const lt=Math.max(0,t-(ramp+cruise+Dd+pause+back)),glow=t>=ramp+cruise+Dd+pause?.5+.5*Math.sin(lt*7):Math.max(0,1-vel/20)*.4;
    draw(p,tilt,glow);if(t>=ramp+cruise+Dd*.7){rec.tail.push(p);if(rec.tail.length>120)rec.tail.shift()}
    if(t<tEnd)requestAnimationFrame(frame);else{LBLW.spinning=false;rec.end=p;rec.endName=names[mod(-Math.round(p),N)];setRead(W);rb.classList.add('win');res()}}
  requestAnimationFrame(frame);ui._veilT=setTimeout(go,1800);ui.timers.push(()=>clearTimeout(ui._veilT))})}

/* ───── واجهات التشغيل ───── */
const HEAD_AUTO='قرعة الساعة ١١ مساءً';
function playView(v,o){o=o||{};const q=v.qid&&qById(v.qid);
  return play({view:v,names:v.names,n:v.n,heading:o.heading||(v.auto?HEAD_AUTO:'قرعة تدبّر'),sub:o.sub!=null?o.sub:qTitle(v),dayLine:o.dayLine||((v.draw&&v.draw.trial)?trialDrawLine(v.draw):tdDrawDay(q)),lobby:o.lobby!=null?!!o.lobby:(typeof isAdm==='function'&&isAdm()),autoStart:o.autoStart,proj:!!o.proj,markSeen:!!o.markSeen,manual:!v.auto,noPrompt:o.noPrompt,badge:o.badge})}
function trialDrawLine(d){const n=+d.day||0;return 'قرعة التجربة — يوم التجربة '+(typeof AR==='function'?AR(n):n)+' (تجربة)'}
function playAuto(v){return playView(v,{autoStart:(typeof isAdm==='function'&&isAdm())?7000:0,markSeen:true})}
function seen(id){return lsGet('tadabbur.nq_seen_'+id)==='1'}
function maybeAuto(){if(UI||document.hidden)return;if(!(cur==='lottery'||cur==='home'||(typeof TV!=='undefined'&&TV)))return;const v=latestView();if(!v)return;const t=now();if(t<v.at||t-v.at>20*6e4||seen(v.id))return;playAuto(v)}
window.DrawShow={play,playView,maybeAuto,isBusy,view:viewById,latest:latestView,gOf,GL,get ui(){return UI}};

window.runDraw=async function(kind,qid,opt){
  if(UI)return;const f=window.tdSpecialForm?tdSpecialForm():null;
  if(f)return tdSpecialDraw(Object.assign(f,{proj:!!(opt&&opt.proj)}));
  return tdSpecialDraw({kind:kind==='daily'?'today':kind,k:1,proj:!!(opt&&opt.proj)})};
function waitRoom(){const t=nextAuto();if(UI)return;if(!t)return toast('لا توجد قرعة مجدولة حاليًا');const list=autoList(t);
  return play({proj:true,wait:{until:drawAt(t)},heading:HEAD_AUTO,sub:qTitle({qid:t.id,title:''}),dayLine:tdDrawDay(t),names:list.map(x=>pub(x)),n:list.length,lobby:typeof isAdm==='function'&&isAdm(),
    prepare(){runAutoDraws(true);const d=S.draws.find(x=>x.auto&&x.qid===t.id);if(!d)return null;lsSet('tadabbur.nq_seen_'+d.id,'1');return viewLocal(d)}})}

/* تعديل قرعة الساعة ١١: تشمل أسئلة «اليوم N»، وتعمل على جهاز المشرف المحلي، وتُطلق الحفل تلقائيًا */
window.runAutoDraws=function(force){if(!window.tdAutoInfo)return[];const adm=isAdmDev(),pd=new Set(((S.pub||{}).draws||[]).map(i=>i.id)),n=now(),made=[];
  /* قرعة واحدة لكل ليلة: تجمع الصحيحين في السؤال الأول أو الثاني (إدخال واحد لكل شخص)، وتستبعد كل فائز سابق، وتسحب ٤ فائزين */
  [...new Set(S.questions.map(qDate).filter(Boolean))].sort().forEach(date=>{const qs=tdDayQs(date),q=qs[0];if(!q)return;const at_=drawAt(q);if(at_>n)return;
    if(S.draws.some(r=>r.auto&&(r.date===date||qs.some(x=>x.id===r.qid))))return;
    if(!(adm||force||(!pd.has('a'+q.id)&&ENT[date]&&ENT[date].list.length&&n-at_<864e5)))return;
    const info=tdAutoInfo(q),base=info.list;if(!base.length)return;
    const gold=info.gold.size>0,list=base.flatMap(x=>info.gold.has(x)?[x,x]:[x]);const{lh,seed}=autoSeed(q,list),k=tdNightly(),winners=pickWinners(list,seed,k);
    const d={id:'a'+q.id,auto:1,kind:'daily',qid:q.id,qids:qs.map(x=>x.id),date,title:'قرعة الساعة ١١ — '+((q.day>=1&&q.day<=30)?'اليوم '+tdRamOrd(q.day):date),at:at_,n:base.length,seed,hash:lh,list,winners,k,prize:{},gold:gold?1:0,excl:info.excl,closeAt:info.closeAt,
      rule:'قرعة الليلة: كل من أجاب إجابة صحيحة اليوم'+(qs.length>1?' في السؤال الأول أو الثاني':'')+' (إدخال واحد لكل شخص'+(gold?'، ومرتان لمن أصاب السؤال الذهبي':'')+') حتى الإغلاق '+fmtTime(info.closeAt)+' — '+AR(k)+' فائزين — يُستبعد من فاز سابقًا ('+AR(info.excl.length)+')'};
    S.draws.push(d);made.push(d)});
  if(made.length){saveNow();setTimeout(maybeAuto,80)}return made};
window.revealAuto=async function(){const nq=S.questions.filter(q=>qDate(q)&&drawAt(q)<=now()&&!S.draws.some(r=>r.auto&&r.qid===q.id)).slice(-1)[0];nq&&await fetchEnt(qDate(nq),1);
  const made=runAutoDraws();
  if(!made.length){try{const sh=await rpc('tadabbur_get_shared');applyShared(sh);saveNow()}catch(e){}maybeAuto()}
  setTimeout(()=>{if(UI)return;if(cur==='lottery')rLottery();else if(cur==='home')rHome()},UI?1500:300)};
window.goldScreen=function(o){const v=latestView();if(v)playView(v,{})};

/* ───── صفحة القرعة ───── */
function chips(list,max){return list.length?`<div class="chips ent">${list.slice(0,max).map(x=>`<span>${esc(pub(x))}</span>`).join('')}${list.length>max?`<span>+${AR(list.length-max)}</span>`:''}</div>`:''}
window.autoCardHTML=function(){const t=nextAuto(),v=latestView(),adm=isAdm(),n=now(),dev=isAdmDev(),canD=adm&&can('draw'),local=!hasSB()&&!dev;
  let h='<div class="card center auto-card dl-hero"><h3 style="margin-top:0">🌙 قرعة الساعة ١١ مساءً</h3>';
  if(t){const rv=revealAt(t),E=ENT[qDate(t)],open=n>=rv,list=!local&&(open||dev)?autoList(t):[];
    h+=`<p class="muted small">كل من يجيب إجابة صحيحة في سؤال اليوم يدخل القرعة تلقائيًا، ويُسحب <b>${AR(window.tdNightly?tdNightly():4)}</b> فائزين كل ليلة. من فاز مرة لا يدخل القرعات التالية حتى القرعة الختامية. تبقى الأسماء مخفية حتى تبدأ العجلة بالدوران، ويكون السحب الساعة ${esc(hm12(S.settings.drawAt||'23:00'))}.</p>`;
    if(local)h+=`<p class="small dl-sec">تُجرى القرعة من جهاز المشرفين، وتُعلن النتيجة هنا.</p>`;
    else if(!open){h+=`<p class="cd-l">موعد القرعة بعد</p><div class="cd auto-cd" data-t="${rv}" data-k="rv">${cdText(rv)}</div>`;if(dev&&adm)h+=`<p class="small">للمشرفين فقط — الداخلون حتى الآن: <b>${AR(list.length)}</b></p>`}
    else{h+=`<p class="cd-l">السحب بعد</p><div class="cd auto-cd" data-t="${drawAt(t)}">${cdText(drawAt(t))}</div>`;h+=list.length?`<h4 class="ent-h">✨ عدد الداخلين في قرعة الليلة: ${AR(list.length)}</h4><p class="small muted">تبقى الأسماء مخفية، ولا يظهر أي اسم إلا مع بدء دوران العجلة.</p>`:`<p class="small muted">${E||dev?'لا توجد داخلون في قرعة الليلة.':'جارٍ تحميل أسماء الداخلين…'}</p>`}
    if(canD&&(open||dev))h+=`<div class="row noprint"><button class="btn sm gold" data-act="ds-wait">🖥️ وضع العرض على الشاشة</button></div>`}
  else h+='<p class="muted">لا توجد قرعة مجدولة حاليًا.</p>';
  h+='<div class="nq-tools"><button type="button" class="btn sm gold" data-tdcall="nqDrawReminder">تذكير القرعة</button></div>';
  if(v){const g=gOf(v.wkeys[0],v.draw),why=whyText(v);
    h+=`<div class="auto-last dl-last"><p class="small muted">آخر قرعة: ${esc(v.title)} • من بين ${AR(v.n)} إجابة صحيحة</p><p class="dl-lab">${v.wnames.length>1?'الفائزون بقرعة الليلة':GL[g].w+' بقرعة الليلة'}</p>${v.wnames.length>1?`<ol class="dl-wl">${(()=>{const T=tdTitles(v.draw,v.wnames.length);return v.wnames.map((n,i)=>`<li><small class="dl-pz">${esc(T[i])}</small>${esc(n)}</li>`).join('')})()}</ol>`:`<div class="winner big">${esc(v.wnames[0])}</div>`}
    <div class="row"><button class="btn sm gold" data-act="ds-replay" data-id="${esc(v.id)}">▶ شاهد حفل القرعة</button>${canD?`<button class="btn sm sec" data-act="ds-replay-proj" data-id="${esc(v.id)}">🖥️ عرض على الشاشة</button>`:''}${window.tdCanCert&&window.tdCanCert(v,0)?`<button class="btn sm gold" data-act="td-cert" data-id="${esc(v.id)}" data-w="0">🎓 شهادة شكر وتقدير</button>`:''}</div>
    <details><summary>🔐 كيف اختير الفائز؟ إثبات العدالة</summary>${why?`<p class="small">${esc(why)}</p>`:''}<p class="hash">date: ${esc(v.draw.date||'')}<br>list-hash: ${esc(v.hash||'')}<br>seed: ${esc(v.seed||'')}</p><button class="btn sm sec" data-act="ds-verify" data-id="${esc(v.id)}">تحقق الآن</button></details></div>`}
  return h+'</div>'};
const tdTitles=(d,n)=>window.tdTitles?window.tdTitles(d,n):((d&&d.titles)||[]);
function logItem(v,adm){const g=gOf(v.wkeys[0],v.draw),nm=adm&&v.draw&&v.draw.winners?v.draw.winners.map(w=>fullName(w)):v.wnames,why=whyText(v),D=v.draw||{},T=tdTitles(D,v.wkeys.length);
  const bd=D.trial?'تجربة — قرعة الليلة':v.auto?'قرعة الليلة':D.kind==='final'?'القرعة الختامية':D.special?'قرعة خاصة':'قرعة يدوية';
  const day=D.trial?trialDrawLine(D):tdDrawDay(v.qid&&qById(v.qid));const exN=Array.isArray(D.excl)?D.excl.length:null;
  return `<div class="dl-item ${D.kind==='final'?'dl-final':D.special?'dl-special':''}"><div class="dl-top"><span class="dl-bd">${bd}</span><span>${esc(whenTxt(v.at))}</span></div>${day&&D.kind!=='final'?`<p class="ds-day dl-day">${esc(day)}</p>`:''}<p class="dl-lab">${v.wkeys.length>1?'الفائزون':GL[g].w}</p>${nm.map((x,i)=>`<div class="dl-w">${T[i]&&v.wkeys.length>1?`<small class="dl-pz">${esc(T[i])}</small>`:''}${esc(x)}</div>`).join('')}
  <div class="dl-m"><span>${D.kind==='final'||D.special?'🎯 '+esc((window.tdPools||{})[D.kind]||''):'❓ '+esc(D.trial?trialDrawLine(D):qTitle(v))}</span><span>👥 ${AR(v.n)} مؤهلين</span>${exN!=null?`<span>🚫 ${AR(exN)} مستبعدين لفوزهم سابقًا</span>`:''}</div>
  ${D.rule?`<p class="dl-rule small">📋 القاعدة: ${esc(D.rule)}</p>`:''}${D.pool?`<p class="dl-rule small">🏆 تفصيل المؤهلين: ${AR(D.pool.correct)} أجابوا صح ولو مرة • ${AR(D.pool.streak)} أجابوا ${AR(D.pool.days)} يومًا متواصلة (منهم ${AR(D.pool.streakOnly)} بلا إجابة صحيحة) • ${AR(D.pool.prev)} فائزون سابقون</p>`:''}${why?`<p class="dl-why small muted">${esc(why)}</p>`:''}
  <div class="row"><button class="btn sm gold" data-act="ds-replay" data-id="${esc(v.id)}">▶ إعادة الحفل</button>${v.wkeys.map((k,i)=>window.tdCanCert&&tdCanCert(v,i)?`<button class="btn sm sec" data-act="td-cert" data-id="${esc(v.id)}" data-w="${i}">🎓 شهادة${v.wkeys.length>1?' '+AR(i+1):''}</button>`:'').join('')}</div>
  <details><summary>🔐 إثبات العدالة</summary><p class="hash">${D.date?'date: '+esc(D.date)+'<br>':''}${v.auto?'list-hash':'hash'}: ${esc(v.hash||'')}<br>seed: ${esc(v.seed||'')}<br>pool: ${AR(v.n)}${exN!=null?' • excluded: '+AR(exN):''} • winners: ${AR(v.wkeys.length)}</p>${adm&&exN?`<p class="small muted">المستبعدون لفوزهم سابقًا: ${D.excl.map(x=>esc(pub(x))).join('، ')}</p>`:''}<button class="btn sm sec" data-act="ds-verify" data-id="${esc(v.id)}">تحقق الآن</button></details></div>`}
function finalCardHTML(){const f=tdFinalPool(),last=tdIsLastDay();
  return `<p class="muted small">في آخر يوم من المسابقة: يدخل كل من أجاب إجابة صحيحة ولو مرة واحدة، وكل من أجاب جميع الأيام متواصلة (صحيحة أو خاطئة)، ويدخل الفائزون السابقون أيضًا.</p>
  <div class="fd-break"><div><b>${AR(f.list.length)}</b><span>إجمالي المؤهلين</span></div><div><b>${AR(f.correct)}</b><span>أجابوا صح ولو مرة</span></div><div><b>${AR(f.streak)}</b><span>أجابوا ${AR(f.days)} ${f.days>10?'يومًا':'أيام'} متواصلة</span></div><div><b>${AR(f.streakOnly)}</b><span>من المتواصلين بلا إجابة صحيحة</span></div><div><b>${AR(f.both)}</b><span>في الفئتين معًا</span></div><div><b>${AR(f.prev)}</b><span>فائزون سابقون (مشمولون)</span></div></div>
  <div class="sp-grid one"><div><label for="fd-k">عدد الفائزين في القرعة الختامية</label><input id="fd-k" type="number" inputmode="numeric" min="1" max="50" value="4"></div></div>
  <div class="sp-titles" id="fd-titles"></div>
  <div class="row"><button class="btn gold" data-act="fd-run" ${last?'':'disabled'}>🏆 ابدأ القرعة الختامية</button><button class="btn sec" data-act="fd-run-proj" ${last?'':'disabled'}>🖥️ وضع العرض</button></div>
  ${last?'':`<p class="small muted">تُفتح في آخر يوم من المسابقة (اليوم الثلاثين أو آخر ليلة من رمضان).</p>`}`}
function contCardHTML(){if(!window.tdContPool)return'';const p=tdContPool(),last=tdContLast(),mode=(S.settings&&S.settings.contMode)||'night',env=tdContEnv();
  return `<div class="card center dl-final-card dl-cont-card noprint" id="dl-cont"><div style="font-size:40px">🤝</div><h2 style="color:var(--teal)">السحب النهائي — المشاركون بدون انقطاع</h2>
  <p class="muted small">في آخر يوم: يدخل كل من شارك في كل ليلة حتى آخر يوم، صحيحًا أو خاطئًا. القائمة محفوظة على السيرفر وتُحدَّث من «صفحة الليالي».</p>
  <div class="fd-break"><div><b>${AR(p.list.length)}</b><span>مؤهلون (بدون انقطاع)</span></div><div><b>${AR(p.nights)}</b><span>ليالٍ محسوبة</span></div><div><b>${AR(p.missed)}</b><span>انقطعوا (غير مؤهلين)</span></div></div>
  <div class="sp-grid"><div><label for="cd-mode">طريقة الحساب</label><select id="cd-mode"><option value="night"${mode==='night'?' selected':''}>أجاب سؤالًا واحدًا على الأقل كل ليلة</option><option value="all"${mode==='all'?' selected':''}>أجاب كل أسئلة كل ليلة</option></select></div>
  <div><label for="cd-env">القائمة من</label><select id="cd-env"><option value="season1448"${env==='season1448'?' selected':''}>رمضان ١٤٤٨</option><option value="trial"${env==='trial'?' selected':''}>التجربة (اختبار)</option></select></div></div>
  <div class="sp-grid one"><div><label for="cd-k">عدد الفائزين</label><input id="cd-k" type="number" inputmode="numeric" min="1" max="50" value="4"></div></div>
  <div class="sp-titles" id="cd-titles"></div>
  <div class="row"><button class="btn gold" data-act="cd-run" ${last&&p.list.length?'':'disabled'}>🏆 ابدأ السحب النهائي</button><button class="btn sec" data-act="cd-run-proj" ${last&&p.list.length?'':'disabled'}>🖥️ وضع العرض</button><a class="btn sec" href="#tdnights">📋 صفحة الليالي</a></div>
  ${p.have?'':'<p class="small muted">لم تُحمَّل قائمة المتواصلين بعد — افتح «صفحة الليالي» ثم «تحديث وحفظ».</p>'}${last?'':'<p class="small muted">يُفتح في آخر يوم من المسابقة.</p>'}</div>`}
function cdRun(proj){const k=+($('cd-k')||{}).value||4;tdSpecialDraw({kind:'cont',k,titles:[...document.querySelectorAll('#cd-titles input')].map(i=>i.value),proj})}
const tdSlotD=i=>window.tdSlotTitle?tdSlotTitle(i):'القرعة '+AR(i+1);
function titlesInputs(id,k){const box=$(id);if(!box)return;const old=[...box.querySelectorAll('input')].map(i=>i.value);k=Math.max(1,Math.min(50,+k||1));
  box.innerHTML=`<p class="small sp-th">عناوين الجوائز (اختياري)</p>`+Array.from({length:k},(_,i)=>`<label class="sp-t"><span>${AR(i+1)}</span><input type="text" maxlength="60" data-i="${i}" placeholder="${esc(tdSlotD(i))}" value="${esc(old[i]!=null?old[i]:tdSlotD(i))}"></label>`).join('')}
function spCount(){const el=$('sp-count');if(!el)return;const kind=($('sp-kind')||{}).value||'today',q=currentQ(),p=tdPoolInfo(kind,q&&q.id);el.innerHTML=`المؤهلون الآن: <b>${AR(p.list.length)}</b> • مستبعدون لفوزهم سابقًا: <b>${AR(p.excl.length)}</b>`}
window.tdSpecialForm=function(){if(!$('sp-kind'))return null;const k=+($('sp-k')||{}).value||1;return{kind:$('sp-kind').value,k,titles:[...document.querySelectorAll('#sp-titles input')].map(i=>i.value)}};
function fdRun(proj){const k=+($('fd-k')||{}).value||4;tdSpecialDraw({kind:'final',k,titles:[...document.querySelectorAll('#fd-titles input')].map(i=>i.value),proj})}
window.rLottery=function(){if(!window.tdFinalPool){$('lottery').innerHTML='';return}const adm=isAdm(),q=currentQ(),cq=q?eligible('daily',q.id).length:0,canD=adm&&can('draw');
  const qsel=S.questions.filter(i=>revealed(i)||i===q).map(i=>`<option value="${i.id}" ${i===q?'selected':''}>${esc(((i.day>=1&&i.day<=30)?'اليوم '+tdRamOrd(i.day)+': ':'')+(i.ref||i.text).slice(0,60))}</option>`).join('');
  runAutoDraws();
  const loc=S.draws.filter(d=>!d.test||d.trial).slice().reverse().map(viewLocal),ids=new Set(loc.map(x=>x.id)),pub_=((S.pub||{}).draws||[]).slice().reverse().filter(d=>!ids.has(d.id)).map(d=>viewPub({...d,w:(d.w||[])[0],wp:(d.wp||[])[0],wl:d.w}));
  const all=loc.concat(pub_).sort((a,b)=>b.at-a.at);
  $('lottery').innerHTML=`<img class="tadabbur-cover" src="assets/tadabbur-share-364cbbdcff.jpg" width="1284" height="900" alt="تدبّر — الموسم الثامن">${autoCardHTML()}
  ${canD?`<div class="card center dl-manual noprint" id="dl-special"><div style="font-size:40px">🌙</div><h2 style="color:var(--teal)">القرعة الخاصة (يدوية)</h2>
    <p class="muted small">اختر فئة المؤهلين وعدد الفائزين، وسمِّ جائزة كل فائز إن أردت. يظهر اسم الجائزة في بطاقة الفائز وسجل القرعات والشهادة. من يفوز هنا لا يدخل القرعات التالية حتى القرعة الختامية.</p>
    <div class="sp-grid"><div><label for="sp-kind">المؤهلون</label><select id="sp-kind"><option value="today">${esc(tdPools.today)}</option><option value="allc">${esc(tdPools.allc)}</option><option value="all">${esc(tdPools.all)}</option></select></div>
    <div><label for="sp-k">عدد الفائزين</label><input id="sp-k" type="number" inputmode="numeric" min="1" max="50" value="1"></div></div>
    <p class="sp-count small" id="sp-count" role="status"></p>
    <div class="sp-titles" id="sp-titles"></div>
    <div class="row"><button class="btn gold" data-act="draw" data-kind="daily">🎬 ابدأ القرعة الخاصة</button><button class="btn sec" data-act="ds-proj-manual">🖥️ وضع العرض</button></div>
    <div class="dl-opts"><label><input type="checkbox" id="dl-snd" ${sndOn()?'checked':''}> 🔊 صوت الحفل (النشيد والحركة)</label><label><input type="checkbox" id="dl-vib" ${vibOn()?'checked':''}> 📳 اهتزاز</label></div>
    <div class="dl-opts dl-ns"><span>نشيد الحفل</span><button type="button" class="btn sm sec" data-act="ds-ns-file">استبدال النشيد</button><button type="button" class="btn sm sec" data-act="ds-ns-reset">النشيد الافتراضي</button><input type="file" id="dl-ns-file" accept="audio/*" hidden></div></div>
  <div class="card center dl-final-card noprint" id="dl-final"><div style="font-size:40px">🏆</div><h2 style="color:var(--teal)">القرعة الختامية الكبرى</h2>${finalCardHTML()}</div>${contCardHTML()}`:'<div class="card center"><p class="muted small" style="margin:0">تُجري الإدارة القرعة بعد إغلاق السؤال، وتظهر النتائج هنا.</p></div>'}
  <div class="card"><h3 style="margin-top:0">📜 سجل القرعات</h3>${all.length?all.map(v=>logItem(v,adm)).join(''):'<p class="center muted">لم تُجرَ القرعة بعد.</p>'}</div>
  ${adm&&can('prize')?prizeHTML():''}`;
  if($('sp-titles')){titlesInputs('sp-titles',1);titlesInputs('fd-titles',4);titlesInputs('cd-titles',4);spCount()}};
R.lottery=window.rLottery;
Object.assign(ACT,{'ds-ns-file':()=>{const i=$('dl-ns-file');if(!i)return;i.onchange=async()=>{const f=i.files&&i.files[0];i.value='';if(!f)return;if(f.size>12*1024*1024)return toast('الملف أكبر من الحد (١٢ ميغا)');try{await nsSave(f);toast('حُفظ النشيد، سيُشغَّل في الحفل القادم')}catch(e){toast('تعذّر حفظ النشيد')}};i.click()},
  'ds-ns-reset':async()=>{try{await nsReset();toast('عاد نشيد الحفل الافتراضي')}catch(e){toast('تعذّر الاستعادة')}},
  'ds-wait':waitRoom,'fd-run':()=>fdRun(false),'fd-run-proj':()=>fdRun(true),'cd-run':()=>cdRun(false),'cd-run-proj':()=>cdRun(true),'ds-proj-manual':()=>runDraw('daily',($('dq')||{}).value,{proj:true}),
  'ds-replay':b=>{const v=viewById(b.dataset.id);v&&!UI&&playView(v,{})},'ds-replay-proj':b=>{const v=viewById(b.dataset.id);v&&!UI&&playView(v,{proj:true})},
  'ds-verify':b=>{const v=viewById(b.dataset.id),ok=v&&v.verify();toast(ok===null||ok===undefined?'لا تتوفر بيانات كافية للتحقق':ok?'✅ القرعة سليمة: النتيجة مطابقة للبذرة والقائمة':'❌ عدم تطابق!')},
  'gold-last':()=>{const v=latestView();v&&!UI&&playView(v,{})},
  'td-gender':b=>{const u=me();if(u){u.gender=b.dataset.g==='f'?'f':'m';saveNow();toast('تم الحفظ، شكرًا');R.question()}}});
document.addEventListener('input',e=>{const id=e.target.id;if(id==='sp-k')titlesInputs('sp-titles',e.target.value);else if(id==='fd-k')titlesInputs('fd-titles',e.target.value)});
document.addEventListener('change',e=>{if(e.target.id==='sp-kind')spCount();if(e.target.id==='dl-snd'){lsSet(KS,e.target.checked?'1':'0');if(e.target.checked){auInit();nsStart()}else nsMute(1)}else if(e.target.id==='dl-vib'){lsSet(KV,e.target.checked?'1':'0');vib(40)}});
window.tdGenderCard=function(){const u=me(),el=$('question');if(!u||!el||u.gender)return;el.insertAdjacentHTML('beforeend',`<div class="card center"><h3 style="margin-top:0">لإكمال بياناتك</h3><p class="muted small">اختر الجنس لتظهر لك التهنئة بالصيغة الصحيحة عند الفوز.</p><div class="row" style="justify-content:center"><button class="btn sm" data-act="td-gender" data-g="m">ذكر</button><button class="btn sm sec" data-act="td-gender" data-g="f">أنثى</button></div></div>`)};
const _rq=window.rQuestion;window.rQuestion=function(){_rq.apply(this,arguments);tdGenderCard()};R.question=window.rQuestion;
document.addEventListener('visibilitychange',()=>{if(!document.hidden)setTimeout(maybeAuto,400)});
setInterval(maybeAuto,5000);setTimeout(maybeAuto,1500);
if(cur==='lottery'||cur==='home')R[cur]();else if(cur==='question')R.question();
})();
