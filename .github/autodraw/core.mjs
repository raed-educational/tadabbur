// Pure logic, identical to the app (rules.js/kwGrade, trialdraw.js seed/pick). No I/O here.
import crypto from 'crypto';
export const sha256=s=>crypto.createHash('sha256').update(String(s),'utf8').digest('hex');
const toEn=t=>String(t||'').replace(/[٠-٩]/g,e=>'٠١٢٣٤٥٦٧٨٩'.indexOf(e)).replace(/[۰-۹]/g,e=>'۰۱۲۳۴۵۶۷۸۹'.indexOf(e));
export const norm=t=>toEn(t).replace(/[\u064B-\u065F\u0670\u0640]/g,'').replace(/[أإآٱ]/g,'ا').replace(/ى/g,'ي').replace(/ة/g,'ه').replace(/ؤ/g,'و').replace(/ئ/g,'ي').replace(/[^\u0621-\u064A0-9a-z ]/gi,' ').replace(/\s+/g,' ').trim();
const nrm=s=>norm(String(s||''));
const hasNum=(txt,n)=>new RegExp('(^|[^0-9])'+n+'([^0-9]|$)').test(txt);
const kwHit=(txt,alts)=>alts.some(k=>{k=nrm(k);return /^\d+$/.test(k)?hasNum(txt,k):txt.includes(k)});
function kwGrade(kw,a){const txt=nrm(a);if(kw.any)return kw.any.some(g=>kwHit(txt,g));if(kw.all)return kw.all.every(g=>kwHit(txt,g));if(kw.atLeast)return kw.atLeast[1].filter(g=>kwHit(txt,g)).length>=kw.atLeast[0];return false}
export function grade(key,a){if(a==null||String(a).trim()==='')return false;if(!key)return null;let kw=key.kw;if(!kw&&typeof key.kwJ==='string'){try{kw=JSON.parse(key.kwJ)}catch(e){}}
  if(kw&&kwGrade(kw,a))return true;return String(key.correct||'').split('|').map(norm).filter(Boolean).includes(norm(a))}
export function pickWinners(list,seed,k){const n=list.slice(),out=[];for(let i=0;i<k&&n.length;i++){const r=sha256(seed+':'+i),l=Number(BigInt('0x'+r)%BigInt(n.length)),w=n[l];out.push(w);for(let j=n.length-1;j>=0;j--)if(n[j]===w)n.splice(j,1)}return out}
export function seedOf(date,list){const lh=sha256(list.join('|'));return{lh,seed:sha256('tadabbur-trial-shared|'+date+'|'+lh)}}
export const epochDay=d=>{const [y,m,x]=d.split('-').map(Number);return Math.floor(Date.UTC(y,m-1,x)/864e5)};
export const riyadhDate=(ms=Date.now())=>new Date(ms+3*36e5).toISOString().slice(0,10);
export const at=(d,hm)=>{const [y,m,x]=d.split('-').map(Number),[H,M]=hm.split(':').map(Number);return Date.UTC(y,m-1,x,H,M)-3*36e5};
/* rows: [{uid,name,slot,a}] keysBySlot: {1:key,2:key} prevWinners: Set('fb:uid') names: {uid:displayName}
   entry = correct in question 1 OR 2 (one entry per person) until 2026-12-10; from 2026-12-11 correct in ALL of the day's questions (both, or the single one); previous daily winners of this env are excluded (no repeat until the end of the season) */
export function buildList({date,rows,keysBySlot,prevWinners,names,k=4}){const per={};
  const both=String(date)>='2026-12-11';   /* t23u: من التجربة ٣ (2026-12-11) ورمضان — لا يدخل إلا من أجاب كل أسئلة اليوم صحيحة (الليالي ١–٢ كما نُشرت) */
  const slots=Object.keys(keysBySlot).map(Number).filter(sl=>keysBySlot[sl]);
  for(const r of rows){const key='fb:'+r.uid;const p=per[key]||(per[key]={name:(names&&names[r.uid])||r.name||'مشارك',ok:false,okSlots:new Set()});const sl=+r.slot;
    if(grade(keysBySlot[sl],r.a)===true){p.ok=true;p.okSlots.add(sl)}}
  if(both)Object.values(per).forEach(p=>{p.ok=slots.length>0&&slots.every(sl=>p.okSlots.has(sl))});
  const base=Object.keys(per).filter(x=>per[x].ok).sort();const list=base.filter(x=>!prevWinners.has(x));
  const nm={};list.forEach(x=>nm[x]=String(per[x].name).slice(0,60));const s=seedOf(date,list);
  return{payload:{v:1,list,names:nm,seed:s.seed,hash:s.lh,k:Math.min(k,Math.max(list.length,1)),date,excl:base.length-list.length,src:'auto'},winners:pickWinners(list,s.seed,Math.min(k,list.length)),base}}
/* final-draw pool: answered (any question) EVERY day of the season, no missed day (rule 11: «المشاركة في جميع أيام المسابقة») */
export function finalPool(rowsByDay,days){const cnt={};days.forEach(d=>{const seen=new Set((rowsByDay[d]||[]).map(r=>r.uid));seen.forEach(u=>cnt[u]=(cnt[u]||0)+1)});
  return Object.keys(cnt).filter(u=>cnt[u]===days.length).map(u=>'fb:'+u).sort()}
