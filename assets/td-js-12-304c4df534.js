/* t228u: قسم المصحف الشريف والتلاوات والختمة حُذف من المسابقة كاملة — تنظيف بقاياه من أجهزة من زاره سابقًا (مرة واحدة، لا يمس بيانات المسابقة) */
(function(){'use strict';
var FLAG='tadabbur.mushafGone';try{if(localStorage.getItem(FLAG)==='1')return}catch(e){return}
try{['tadabbur.metals','tadabbur.pinf','tadabbur.admuntil','tadabbur.seal','tadabbur.dev','tadabbur.admdev','tadabbur.v2','tadabbur.nightly.v1'].forEach(function(k){localStorage.removeItem(k)});
  for(var i=localStorage.length-1;i>=0;i--){var k=localStorage.key(i);if(k&&(k.indexOf('tadabbur.lq.')===0||k.indexOf('tadabbur.live.')===0))localStorage.removeItem(k)}}catch(e){}
try{if(window.indexedDB){indexedDB.deleteDatabase('tadabbur-mushaf');indexedDB.deleteDatabase('tadabbur-rec')}}catch(e){}
try{if(window.caches)caches.keys().then(function(ks){ks.forEach(function(k){if(k==='tadabbur-data-v1'||k==='tadabbur-fonts-v1'||k.indexOf('tadabbur-shell-')===0)caches.delete(k)})}).catch(function(){})}catch(e){}
try{if(navigator.serviceWorker&&navigator.serviceWorker.getRegistrations)navigator.serviceWorker.getRegistrations().then(function(rs){rs.forEach(function(r){if(/\/quran\//.test(r.scope))r.unregister()})}).catch(function(){})}catch(e){}
try{localStorage.setItem(FLAG,'1')}catch(e){}
})();

/* t234: قسم «إثراء» حُذف من المسابقة — تنظيف بياناته من أجهزة من استخدمه (مرة واحدة). لا يمس الأسئلة ولا الإجابات ولا المشاركين ولا الفوائد */
(function(){'use strict';
var FLAG='tadabbur.ithraaGone';try{if(localStorage.getItem(FLAG)==='1')return}catch(e){return}
try{var ch=false;if(typeof S==='object'&&S){if('ithraa' in S){delete S.ithraa;ch=true}if('ithraaAt' in S){delete S.ithraaAt;ch=true}if(S.pub&&typeof S.pub==='object'&&'ithraa' in S.pub){delete S.pub.ithraa;ch=true}if(ch&&typeof saveNow==='function')saveNow()}}catch(e){}
try{var raw=localStorage.getItem('tadabbur.s1448');if(raw){var o=JSON.parse(raw),c2=false;if(o&&'ithraa' in o){delete o.ithraa;c2=true}if(o&&'ithraaAt' in o){delete o.ithraaAt;c2=true}if(c2)localStorage.setItem('tadabbur.s1448',JSON.stringify(o))}}catch(e){}
try{localStorage.setItem(FLAG,'1')}catch(e){}
try{if((location.hash||'')==='#ithraa'&&history.replaceState)history.replaceState(null,'','#home')}catch(e){}
})();
