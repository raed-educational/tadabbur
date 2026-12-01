/* Service Worker — منصة تدبّر ١٤٤٨
   - غلاف التطبيق (الصفحة، الأيقونات، الصور): يُخزَّن عند التثبيت ويعمل دون اتصال
   - الخطوط (Google Fonts): تُخزَّن أول مرة ثم تُقرأ من الذاكرة
   - نص الآيات والتفسير وقائمة القرّاء: الشبكة أولًا ثم المخزَّن عند انقطاع الاتصال
   - صور صفحات المصحف: يخزّنها التطبيق نفسه في IndexedDB (لا تُكرَّر هنا)، والصوتيات تُبثّ مباشرة */
const VER='136ef6c3f5';
const SHELL='tadabbur-shell-'+VER, FONTS='tadabbur-fonts-v1', DATA='tadabbur-data-v1';
const ASSETS=['./','index.html','manifest.webmanifest','assets/logo1.webp','assets/logo2.webp','assets/poster.webp',
  'icons/icon-192.png','icons/icon-512.png','icons/icon-512-maskable.png','icons/apple-touch-icon.png'];
const FONT_CSS='https://fonts.googleapis.com/css2?family=Aref+Ruqaa:wght@700&family=Amiri:wght@400;700&family=Amiri+Quran&family=Noto+Naskh+Arabic:wght@400;500;600;700&family=Tajawal:wght@400;500;700;800&display=swap';

self.addEventListener('install',e=>{
  e.waitUntil((async()=>{
    const c=await caches.open(SHELL);await c.addAll(ASSETS);
    try{ // الخطوط: ملف CSS + ملفات المقاطع العربية فقط (تكفي لعرض التطبيق دون اتصال)
      const f=await caches.open(FONTS);let r=await f.match(FONT_CSS);
      if(!r){r=await fetch(FONT_CSS);if(r.ok)await f.put(FONT_CSS,r.clone())}
      const css=await r.text(),urls=[];
      for(const blk of css.split('@font-face').slice(1)){if(/U\+06|U\+0000-00FF/.test(blk)){const m=blk.match(/url\((https:[^)]+)\)/);if(m)urls.push(m[1])}}
      await Promise.all(urls.map(async u=>{if(!(await f.match(u))){try{const x=await fetch(u);if(x.ok)await f.put(u,x)}catch(_){}}}));
    }catch(_){}
    self.skipWaiting();
  })());
});
self.addEventListener('activate',e=>{
  e.waitUntil((async()=>{
    for(const k of await caches.keys())if(k.startsWith('tadabbur-shell-')&&k!==SHELL)await caches.delete(k);
    await self.clients.claim();
  })());
});
const cacheFirst=async(req,name)=>{const c=await caches.open(name);const hit=await c.match(req);if(hit)return hit;
  const r=await fetch(req);if(r.ok||r.type==='opaque')c.put(req,r.clone());return r};
const netFirst=async(req,name)=>{const c=await caches.open(name);
  try{const r=await fetch(req);if(r.ok)c.put(req,r.clone());return r}catch(e){const hit=await c.match(req);if(hit)return hit;throw e}};

self.addEventListener('fetch',e=>{
  const req=e.request;if(req.method!=='GET')return;
  const u=new URL(req.url);
  if(req.mode==='navigate'&&u.origin===location.origin){ // الصفحة: الشبكة أولًا ثم النسخة المخزنة
    e.respondWith((async()=>{try{const r=await fetch(req);if(r.ok){(await caches.open(SHELL)).put('index.html',r.clone())}return r}
      catch(_){return (await caches.match('index.html'))||(await caches.match('./'))}})());return;
  }
  if(u.origin===location.origin&&u.pathname.endsWith('/quran-simple.txt')){e.respondWith(cacheFirst(req,DATA));return} // نص القرآن (مشروع تنزيل) للبحث والمسابقات دون اتصال
  if(u.origin===location.origin){e.respondWith(caches.match(req,{ignoreSearch:true}).then(h=>h||fetch(req)));return}
  if(u.host==='fonts.googleapis.com'||u.host==='fonts.gstatic.com'){e.respondWith(cacheFirst(req,FONTS));return}
  if(u.host==='www.gstatic.com'&&u.pathname.startsWith('/firebasejs/')){e.respondWith(cacheFirst(req,FONTS));return} // مكتبة Firebase (عند تفعيل الخادم)
  if(u.host==='api.alquran.cloud'||u.host==='api.quran.com'||(u.host.endsWith('mp3quran.net')&&u.pathname.startsWith('/api/v3/'))){e.respondWith(netFirst(req,DATA));return}
  // صور الصفحات والصوتيات: تمر مباشرة (التطبيق يخزّن الصفحات في IndexedDB)
});

/* ─── الإشعارات: نزول سؤال اليوم (مزامنة دورية عند توفرها)، ومعالج Push جاهز لربط خادم تدبّر لاحقًا ─── */
self.addEventListener('periodicsync',e=>{if(e.tag!=='td-daily')return;e.waitUntil((async()=>{
  const k=new Date(Date.now()+3*36e5).toISOString().slice(0,10),c=await caches.open(DATA),m='/__td_notified_'+k;
  if(await c.match(m))return;const h=new Date(Date.now()+3*36e5).getUTCHours();if(h<6)return;
  await c.put(m,new Response('1'));await self.registration.showNotification('🌙 تدبّر — سؤال اليوم',{body:'سؤال التدبّر لهذا اليوم متاح، شاركنا تدبّرك.',tag:'td-daily-'+k,icon:'icons/icon-192.png',badge:'icons/icon-192.png',dir:'rtl',lang:'ar'})})())});
self.addEventListener('push',e=>{let d={};try{d=e.data?e.data.json():{}}catch(_){d={body:e.data&&e.data.text()}}
  e.waitUntil(self.registration.showNotification(d.title||'تدبّر',{body:d.body||'',tag:d.tag||'td-push',icon:'icons/icon-192.png',badge:'icons/icon-192.png',dir:'rtl',lang:'ar',data:{url:d.url||'./'}}))});
self.addEventListener('notificationclick',e=>{e.notification.close();const u=(e.notification.data&&e.notification.data.url)||'./#q';
  e.waitUntil(self.clients.matchAll({type:'window',includeUncontrolled:true}).then(cs=>{for(const c of cs){if('focus' in c){c.navigate&&c.navigate(u).catch(()=>{});return c.focus()}}return self.clients.openWindow(u)}))});
