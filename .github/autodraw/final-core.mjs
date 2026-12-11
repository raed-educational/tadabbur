// Final draw (night 30): everyone who answered ANY question on EVERY one of the 30 days, right or wrong. No I/O.
import {seedOf,pickWinners,normMobile} from './core.mjs';
export const FINAL_ID='season1448-final';
export function buildFinal({rows,days,names,mobiles,date,k=4}){const need=new Set(days),per={};
  for(const r of rows){if(!need.has(r.day)||!r.uid)continue;(per['fb:'+r.uid]||(per['fb:'+r.uid]=new Set())).add(r.day)}
  let list=Object.keys(per).filter(x=>per[x].size===need.size).sort();
  /* t329: one entry per mobile number (several uids with the same number = one person) */
  {const seenM=new Set();list=list.filter(x=>{const m=normMobile(mobiles&&mobiles[x.slice(3)]);if(!m)return true;if(seenM.has(m))return false;seenM.add(m);return true})}
  const nm={};list.forEach(x=>nm[x]=String((names&&names[x.slice(3)])||'مشارك').slice(0,60));
  const fdate=date+'-final',s=seedOf(fdate,list);   // seed from the list, same derivation as the nightly lists
  const kk=Math.min(k,Math.max(list.length,1));
  return{payload:{v:1,kind:'final',list,names:nm,seed:s.seed,hash:s.lh,k:kk,date:fdate,day:days.length,excl:0,src:'auto'},winners:pickWinners(list,s.seed,Math.min(k,list.length)),answeredSome:Object.keys(per).length}}
