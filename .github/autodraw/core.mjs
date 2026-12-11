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
/* t329: identity helpers. A person = normalized mobile (05xxxxxxxx). Name is only a safety net (one changed letter must not give a second chance). */
export const normMobile=m=>{let d=toEn(m).replace(/\D/g,'');if(d.startsWith('00966'))d=d.slice(5);else if(d.startsWith('966'))d=d.slice(3);if(/^5\d{8}$/.test(d))d='0'+d;return /^05\d{8}$/.test(d)?d:''};
const tsMs=t=>t==null?Infinity:typeof t.toMillis==='function'?t.toMillis():Number.isFinite(+t)?+t:Infinity;
const lev1=(a,b)=>{if(a===b)return true;if(Math.abs(a.length-b.length)>1)return false;let i=0;while(i<a.length&&i<b.length&&a[i]===b[i])i++;
  if(a.length===b.length)return a.slice(i+1)===b.slice(i+1);const[l,s]=a.length>b.length?[a,b]:[b,a];return l.slice(i+1)===s.slice(i)};
/* rows: [{uid,name,slot,a,ts?}] keysBySlot: {1:key,2:key} prevWinners: Set('fb:uid') names: {uid:displayName}
   mobiles: {uid:'05xxxxxxxx'} (from envs/{env}/participants)  prevMobiles / prevNames: Sets (normMobile / norm(name)) of previous daily winners
   entry = correct in question 1 OR 2 (one entry per person) until 2026-12-10; from 2026-12-11 correct in ALL of the day's questions (both, or the single one); previous daily winners of this env are excluded (no repeat until the end of the season)
   t329: (a) one entry per mobile number per day (even under several uids); (b) a uid whose mobile or exact normalized name belongs to a previous winner is excluded too (tweaked-letter / new-device re-registration) */
export function buildList({date,rows,keysBySlot,prevWinners,names,mobiles,prevMobiles,prevNames,k=4}){const per={};
  const both=String(date)>='2026-12-11';   /* t23u: من التجربة ٣ (2026-12-11) ورمضان — لا يدخل إلا من أجاب كل أسئلة اليوم صحيحة (الليالي ١–٢ كما نُشرت) */
  const mob=mobiles||{},pM=prevMobiles||new Set(),pN=prevNames||new Set();
  const slots=Object.keys(keysBySlot).map(Number).filter(sl=>keysBySlot[sl]);
  for(const r of rows){const key='fb:'+r.uid;const p=per[key]||(per[key]={name:(names&&names[r.uid])||r.name||'مشارك',ok:false,okSlots:new Set(),t:Infinity});const sl=+r.slot;p.t=Math.min(p.t,tsMs(r.ts));
    if(grade(keysBySlot[sl],r.a)===true){p.ok=true;p.okSlots.add(sl)}}
  if(both)Object.values(per).forEach(p=>{p.ok=slots.length>0&&slots.every(sl=>p.okSlots.has(sl))});
  let ok=Object.keys(per).filter(x=>per[x].ok).sort();
  /* (a) same mobile on several uids the same day → keep the earliest answer (tie: smallest uid); uids with no known mobile are kept as-is */
  const byMob={};for(const x of ok){const m=normMobile(mob[x.slice(3)]);if(m)(byMob[m]||(byMob[m]=[])).push(x)}
  const dropDup=new Set();for(const m in byMob){const g=byMob[m];if(g.length<2)continue;g.sort((a,b)=>per[a].t-per[b].t||(a<b?-1:1));g.slice(1).forEach(x=>dropDup.add(x))}
  const base=ok.filter(x=>!dropDup.has(x));
  /* (b) previous winners by uid, by mobile, and by exact normalized full name */
  const reason={};const list=base.filter(x=>{if(prevWinners.has(x)){reason[x]='uid';return false}
    const m=normMobile(mob[x.slice(3)]);if(m&&pM.has(m)){reason[x]='mobile';return false}
    const n=norm(per[x].name);if(n&&pN.has(n)){reason[x]='name';return false}return true});
  /* review flags only (never auto-excluded): same day same name on different uids; name within 1 letter of a previous winner */
  const flags=[];{const seen={};for(const x of list){const n=norm(per[x].name);if(!n)continue;(seen[n]||(seen[n]=[])).push(x)}
    for(const n in seen)if(seen[n].length>1)flags.push({kind:'same-name-today',name:n,uids:seen[n]});
    for(const x of list){const n=norm(per[x].name);if(n.split(' ').length>=3&&[...pN].some(w=>w!==n&&w.split(' ').length>=3&&lev1(n,w)))flags.push({kind:'near-previous-winner-name',uid:x})}}
  const nm={};list.forEach(x=>nm[x]=String(per[x].name).slice(0,60));const s=seedOf(date,list);
  return{payload:{v:1,list,names:nm,seed:s.seed,hash:s.lh,k:Math.min(k,Math.max(list.length,1)),date,excl:base.length-list.length,src:'auto'},winners:pickWinners(list,s.seed,Math.min(k,list.length)),base,dedupMobile:[...dropDup],excluded:reason,flags,noMobile:list.filter(x=>!normMobile(mob[x.slice(3)])).length}}
/* final-draw pool: answered (any question) EVERY day of the season, no missed day (rule 11: «المشاركة في جميع أيام المسابقة») */
export function finalPool(rowsByDay,days){const cnt={};days.forEach(d=>{const seen=new Set((rowsByDay[d]||[]).map(r=>r.uid));seen.forEach(u=>cnt[u]=(cnt[u]||0)+1)});
  return Object.keys(cnt).filter(u=>cnt[u]===days.length).map(u=>'fb:'+u).sort()}
