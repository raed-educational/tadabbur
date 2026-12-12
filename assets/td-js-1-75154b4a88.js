/* t330u: بعد انتهاء التجربة — تنظيف لمرة واحدة لكل جهاز: يمسح كل ما بقي من بيانات التجربة محليًا (مشاركون، إجابات، قرعات، فائزون، أسئلة التجربة، قوائم محفوظة، أعلام التسجيل)
   ويبدأ الجهاز من الصفر. يعمل قبل تحميل التطبيق مرة واحدة فقط (علم tadabbur.post_trial_clean_v1) فلا يمس أي تسجيل أو إجابة حقيقية لرمضان ١٤٤٨ لاحقًا.
   لا يمس: إعدادات المشرف، جلسة دخول المشرف، أسئلة رمضان المضافة. */
(function(){'use strict';
var FLAG='tadabbur.post_trial_clean_v1';
try{if(localStorage.getItem(FLAG)==='1')return}catch(e){return}
var K='tadabbur.s1448';
function clean(o){if(!o||typeof o!=='object')return o;
  o.users={};o.currentUser=null;o.draws=[];delete o.trial;o.shared={pub:{}};o.fbLists={};o.audit=[];o.fawaed=[];
  if(o.pub&&typeof o.pub==='object'){o.pub.draws=[];o.pub.at=null}
  if(Array.isArray(o.questions))o.questions=o.questions.filter(function(q){return !(q&&/^tdq3-/.test(String(q.id||'')))});
  if(/^tdq3-/.test(String(o.activeQ||'')))o.activeQ=null;
  if(Array.isArray(o.qDel))o.qDel=o.qDel.filter(function(x){return !/^tdq3-/.test(String(x&&x.id||x||''))});
  if(o.settings&&typeof o.settings==='object'&&o.settings.contEnv==='trial')o.settings.contEnv='season1448';
  return o}
try{['','_backup'].forEach(function(sfx){var raw=localStorage.getItem(K+sfx);if(!raw)return;var o=null;
  try{o=JSON.parse(raw)}catch(e){localStorage.removeItem(K+sfx);return}
  localStorage.setItem(K+sfx,JSON.stringify(clean(o)))})}catch(e){try{localStorage.removeItem(K);localStorage.removeItem(K+'_backup')}catch(e2){}}
try{var P=['tadabbur.fbq','tadabbur.fbreg.','tadabbur.fwHome.','tadabbur.td_trial_','tadabbur.nq_seen_','tadabbur.nq_draw_remind_',K+'_ticket_'],del=[];
  for(var i=0;i<localStorage.length;i++){var k=localStorage.key(i);if(!k)continue;
    if(P.some(function(p){return k.indexOf(p)===0})||/trial|2026-12-(09|10|11)/.test(k))del.push(k)}
  del.forEach(function(k){localStorage.removeItem(k)})}catch(e){}
try{sessionStorage.removeItem('tadabbur.fbq')}catch(e){}
try{localStorage.setItem(FLAG,'1')}catch(e){}
})();
