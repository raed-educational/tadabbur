import assert from 'assert';
import {buildList,pickWinners,seedOf,norm,normMobile} from './core.mjs';
import {buildFinal} from './final-core.mjs';
const keys={1:{correct:'نعم'},2:{correct:'لا'}};
const row=(uid,name,slot,a,ts)=>({uid,name,slot,a:a,ts});
const good=(uid,name,ts=1000)=>[row(uid,name,1,'نعم',ts),row(uid,name,2,'لا',ts+1)];
const D1='2026-12-12',D2='2026-12-13';
// winners-of-previous-night helper, mirrors run.mjs
function prevOf(day1,mobiles,names){const r=buildList({date:D1,rows:day1,keysBySlot:keys,prevWinners:new Set(),names,mobiles,k:4});
  const pm=new Set(),pn=new Set(),pw=new Set();r.winners.forEach(x=>{pw.add(x);const u=x.slice(3);if(mobiles[u])pm.add(normMobile(mobiles[u]));[names[u],r.payload.names[x]].forEach(n=>{const z=norm(n);if(z)pn.add(z)})});return{r,pw,pm,pn}}
let n=0;const t=(name,f)=>{f();n++;console.log('ok',name)};
const mobiles={u1:'0551234567',u2:'0552345678',u3:'0553456789',u4:'0554567890',u5:'0555678901',u1b:'0551234567',u1c:'0559999999',u9:'0557000000'};
const names={u1:'عبدالله محمد سعد الغنمي',u2:'فهد علي خالد العتيبي',u3:'سارة أحمد ناصر القحطاني',u4:'نورة سعد فهد الدوسري',u5:'ريم خالد عمر الشمري',
  u1b:'عبدالله محمد سعد الغنمى',   // tweaked: ى instead of ي (norm folds it) -> same normalized name
  u1c:'عبدالله محمد سعد الغنمو',    // tweaked letter, different phone
  u9:'منى يوسف حسن الحربي'};
// day 1: only u1 answers correctly alone -> sole winner
const day1=[...good('u1',names.u1),...good('u2',names.u2),...good('u3',names.u3),...good('u4',names.u4),...good('u5',names.u5)];
const P=prevOf(day1,mobiles,names);
t('day1 has 4 winners of 5',()=>assert.equal(P.r.winners.length,4));
// pick a real winner as the cheater, whoever it is
const w=P.r.winners[0].slice(3);const wn=names[w],wm=mobiles[w];
const tweak=s=>s.replace(/.$/,'ص');
t('1) same mobile + tweaked name on NEW uid after winning -> excluded day 2',()=>{
  const m2={...mobiles,cheat1:wm},n2={...names,cheat1:tweak(wn)};
  const rows=[...good('cheat1',n2.cheat1,5000),...good('u9',names.u9)];
  const r=buildList({date:D2,rows,keysBySlot:keys,prevWinners:P.pw,names:n2,mobiles:m2,prevMobiles:P.pm,prevNames:P.pn});
  assert(!r.payload.list.includes('fb:cheat1'));assert.equal(r.excluded['fb:cheat1'],'mobile');assert(r.payload.list.includes('fb:u9'))});
t('1b) same mobile written +966 / Arabic digits still excluded',()=>{
  const m2={...mobiles,cheat1:'+966'+wm.slice(1)},n2={...names,cheat1:tweak(wn)};
  const r=buildList({date:D2,rows:good('cheat1',n2.cheat1),keysBySlot:keys,prevWinners:P.pw,names:n2,mobiles:m2,prevMobiles:P.pm,prevNames:P.pn});
  assert(!r.payload.list.includes('fb:cheat1'))});
t('2) same mobile + tweaked name, two uids the SAME day -> one entry',()=>{
  const rows=[...good('u1',names.u1,1000),...good('u1b','عبدالله محمد سعد الغنمو',2000),...good('u9',names.u9,3000)];
  const r=buildList({date:D1,rows,keysBySlot:keys,prevWinners:new Set(),names:{...names,u1b:'عبدالله محمد سعد الغنمو'},mobiles});
  assert.deepEqual(r.payload.list,['fb:u1','fb:u9']);assert.deepEqual(r.dedupMobile,['fb:u1b']);
  // reversed arrival order: earliest answer is kept
  const rows2=[...good('u1',names.u1,9000),...good('u1b',names.u1b,2000)];
  const r2=buildList({date:D1,rows:rows2,keysBySlot:keys,prevWinners:new Set(),names,mobiles});assert.deepEqual(r2.payload.list,['fb:u1b'])});
t('3) same normalized name on new uid + other mobile after winning -> excluded',()=>{
  const m2={...mobiles,cheat2:'0556000000'},n2={...names,cheat2:'  '+wn.replace('ا','أ')+' '};   // spacing / hamza variants normalise equal
  const r=buildList({date:D2,rows:good('cheat2',n2.cheat2),keysBySlot:keys,prevWinners:P.pw,names:n2,mobiles:m2,prevMobiles:P.pm,prevNames:P.pn});
  assert(!r.payload.list.includes('fb:cheat2'));assert.equal(r.excluded['fb:cheat2'],'name')});
t('3b) 1-letter tweak + different phone: NOT auto-excluded but flagged for review',()=>{
  const m2={...mobiles,cheat3:'0556111111'},n2={...names,cheat3:tweak(wn)};
  const r=buildList({date:D2,rows:good('cheat3',n2.cheat3),keysBySlot:keys,prevWinners:P.pw,names:n2,mobiles:m2,prevMobiles:P.pm,prevNames:P.pn});
  assert(r.payload.list.includes('fb:cheat3'));assert(r.flags.some(f=>f.kind==='near-previous-winner-name'&&f.uid==='fb:cheat3'))});
t('4) distinct participants unaffected + previous winners by uid still excluded',()=>{
  const rows=[...Object.keys(names).filter(u=>!['u1b','u1c'].includes(u)).flatMap(u=>good(u,names[u]))];
  const r=buildList({date:D2,rows,keysBySlot:keys,prevWinners:P.pw,names,mobiles,prevMobiles:P.pm,prevNames:P.pn});
  const exp=['u1','u2','u3','u4','u5','u9'].map(u=>'fb:'+u).filter(x=>!P.pw.has(x)).sort();assert.deepEqual(r.payload.list,exp);assert.equal(r.dedupMobile.length,0)});
t('5) backward compatible: no mobiles/prev sets == old behaviour',()=>{
  const rows=Object.keys(names).flatMap(u=>good(u,names[u]));
  const r=buildList({date:D2,rows,keysBySlot:keys,prevWinners:P.pw,names});
  assert.deepEqual(r.payload.list,Object.keys(names).map(u=>'fb:'+u).filter(x=>!P.pw.has(x)).sort())});
t('6) wrong answer never enters even with fresh mobile',()=>{
  const r=buildList({date:D2,rows:[row('u9','x',1,'خطأ'),row('u9','x',2,'لا')],keysBySlot:keys,prevWinners:new Set(),names,mobiles});assert.equal(r.payload.list.length,0)});
t('7) uid without participants doc (no mobile) still enters, counted noMobile',()=>{
  const r=buildList({date:D2,rows:good('zz','سعد علي محمد الأحمد'),keysBySlot:keys,prevWinners:new Set(),names:{},mobiles});assert.equal(r.noMobile,1);assert.equal(r.payload.list.length,1)});
t('8) deterministic: same inputs -> same list/seed/winners',()=>{
  const rows=Object.keys(names).flatMap(u=>good(u,names[u]));const a=buildList({date:D2,rows,keysBySlot:keys,prevWinners:new Set(),names,mobiles}),b=buildList({date:D2,rows:rows.slice().reverse(),keysBySlot:keys,prevWinners:new Set(),names,mobiles});
  assert.deepEqual(a.payload.list,b.payload.list)});
t('9) published nights 12-09/10/11 inputs without mobiles give identical result to legacy',()=>{
  const rows=Object.keys(names).flatMap(u=>good(u,names[u]));for(const d of ['2026-12-09','2026-12-10','2026-12-11']){
    const a=buildList({date:d,rows,keysBySlot:keys,prevWinners:new Set(),names});const b=buildList({date:d,rows,keysBySlot:keys,prevWinners:new Set(),names,mobiles:{},prevMobiles:new Set(),prevNames:new Set()});assert.deepEqual(a.payload,b.payload)}});
t('10) final draw: same mobile under 2 uids -> one entry',()=>{
  const days=[1,2];const rows=[{uid:'u1',day:1},{uid:'u1',day:2},{uid:'u1b',day:1},{uid:'u1b',day:2},{uid:'u2',day:1},{uid:'u2',day:2}];
  const f=buildFinal({rows,days,names,mobiles,date:'2027-03-09'});assert.equal(f.payload.list.length,2)});
console.log(n,'tests passed');
