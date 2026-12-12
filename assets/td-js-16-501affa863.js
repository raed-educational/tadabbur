/* t289u: لا يظهر اسم السورة (المرجع q.ref) للمشاركين في أي مكان: بطاقة السؤال، الرئيسية، ملصق السؤال، القراءة الصوتية، شاشة القرعة، مراجعة إجاباتي.
   المشرفون والمالك يرون المرجع كما هو. لا يُحذف أي بيانات: الإخفاء في العرض فقط. */
(function(){'use strict';
const staff=()=>{try{return typeof isAdm==='function'&&isAdm()}catch(e){return false}};
const norm=s=>String(s||'').replace(/[\u064B-\u065F\u0670\u0640]/g,'').replace(/[أإآ]/g,'ا').replace(/ة/g,'ه').replace(/ى/g,'ي').replace(/\s+/g,' ').trim();
const GENERIC=/^(اسم )?السوره$/;
function refs(){const out=new Set();try{(S.questions||[]).forEach(q=>{const r=String(q.ref||'').trim();if(!r)return;out.add(r);
  r.split(/\s*(?:—|–|\||•|\/)\s*/).forEach(p=>{p=p.trim();if(p&&/سوره|سورة/.test(p))out.add(p)})})}catch(e){}
  return [...out].filter(r=>norm(r).length>=4&&!GENERIC.test(norm(r))).sort((a,b)=>b.length-a.length)}
const isSurahRef=r=>/سور[ةه]/.test(String(r||''));
function syncBody(){document.body.classList.toggle('td-nostaff',!staff())}
/* عناصر نصّها هو المرجع نفسه */
function hideExact(L){const set=new Set(L.map(norm));
  document.querySelectorAll('.qbox > .qref, .pst-q-ref, #home .card > p.muted, details > summary, .ds-meta span, .dl-m span, .b-q .qref').forEach(el=>{
    if(el.closest('.fw'))return;
    const t=norm(el.textContent.replace(/^[❓📖]\s*/,''));
    const hit=set.has(t)||(isSurahRef(t)&&[...set].some(r=>t.includes(r)));
    if(hit){el.dataset.tdNosurah='1';el.setAttribute('aria-hidden','true')}else if(el.dataset.tdNosurah){delete el.dataset.tdNosurah;el.removeAttribute('aria-hidden')}})}
function scrub(){syncBody();if(staff()){document.querySelectorAll('[data-td-nosurah]').forEach(el=>{delete el.dataset.tdNosurah;el.removeAttribute('aria-hidden')});return}
  const L=refs();if(!L.length)return;hideExact(L)}
/* الملصق (يُرسم على canvas): لا يُرسم نص المرجع للمشاركين */
try{const C=window.CanvasRenderingContext2D;if(C&&C.prototype.fillText&&!C.prototype.fillText.__tdns){const o=C.prototype.fillText;
  const w=function(){if(!staff()){const t=norm(arguments[0]);if(t&&REFS_N().includes(t))return}return o.apply(this,arguments)};w.__tdns=1;C.prototype.fillText=w}}catch(e){}
function REFS_N(){return refs().map(norm)}
/* القراءة الصوتية للسؤال: يُحذف المرجع من النص المنطوق للمشاركين */
try{const SS=window.SpeechSynthesis;if(SS&&SS.prototype.speak&&!SS.prototype.speak.__tdns){const o=SS.prototype.speak;
  const w=function(u){try{if(!staff()&&u&&typeof u.text==='string'){let t=u.text;for(const r of refs()){if(t.startsWith(r+'. ')){t=t.slice(r.length+2);break}}u.text=t}}catch(e){}return o.call(this,u)};w.__tdns=1;SS.prototype.speak=w}}catch(e){}
let pend=false;function schedule(){if(pend)return;pend=true;setTimeout(()=>{pend=false;try{scrub()}catch(e){}},30)}
new MutationObserver(schedule).observe(document.documentElement,{childList:true,subtree:true,characterData:true});
window.addEventListener('hashchange',schedule);
setInterval(schedule,2000);
schedule();
window.tdNoSurah={scrub,refs};
})();
