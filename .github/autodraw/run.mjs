// Nightly auto-publisher. Usage: node run.mjs [--dry] [--date=YYYY-MM-DD]
// Credentials: env FIREBASE_SA (service-account JSON, from a GitHub secret). Never printed.
import {buildList,epochDay,riyadhDate,at,pickWinners,seedOf,norm,normMobile} from './core.mjs';
const DRY=process.argv.includes('--dry');const argD=(process.argv.find(a=>a.startsWith('--date='))||'').slice(7);
const TRIAL={'2026-12-09':1,'2026-12-10':2,'2026-12-11':3};
const RAM0='2027-02-08';const RAMN=30;
function envOf(date){if(TRIAL[date])return{env:'trial',id:'trial-'+date,n:TRIAL[date]};const d=epochDay(date)-epochDay(RAM0)+1;if(d>=1&&d<=RAMN)return{env:'season1448',id:'season1448-'+date,n:d};return null}
const date=argD||riyadhDate();const E=envOf(date);
if(!E){console.log('no draw night',date);process.exit(0)}
if(!argD&&!DRY&&Date.now()<at(date,"22:00")){console.log('too early (questions still open)');process.exit(0)}
const admin=(await import('firebase-admin')).default;
const sa=JSON.parse(process.env.FIREBASE_SA||'{}');if(!sa.client_email){console.error('missing FIREBASE_SA secret');process.exit(1)}
admin.initializeApp({credential:admin.credential.cert(sa)});const db=admin.firestore();
const base=db.collection('envs').doc(E.env);
const day=epochDay(date);
const [aSnap,kSnap,qSnap,nSnap,wSnap,pSnap]=await Promise.all([base.collection('answers').where('day','==',day).get(),base.collection('keys').get(),base.collection('questions').get(),base.collection('displayNames').get(),base.collection('winners').get(),base.collection('participants').select('name','mobile').get()]);
const keys={};kSnap.forEach(d=>keys[d.id]=d.data());
const keysBySlot={};for(const sl of [1,2]){const q=qSnap.docs.find(d=>d.id===day+'_'+sl);const qid=(q&&q.data().qid)||(E.env==='trial'?`tdq3-${E.n}-${sl}`:null);if(qid&&keys[qid])keysBySlot[sl]=keys[qid]}
if(!keysBySlot[1]&&!keysBySlot[2]){console.error('no answer keys on the server for',date);process.exit(1)}
// t329: names = supervisor correction (displayNames) > the registration name (participants, create-only, never edited by the participant) > the name on the answer row
const names={},mobiles={},regNames={};pSnap.forEach(d=>{const x=d.data();if(x.name)regNames[d.id]=x.name;const m=normMobile(x.mobile);if(m)mobiles[d.id]=m;if(x.name)names[d.id]=x.name});
nSnap.forEach(d=>{if(d.data().name)names[d.id]=d.data().name});
// previous daily winners in this env: recompute deterministically from each earlier published list; also remember their mobile numbers and exact normalized names
const prev=new Set(),prevMobiles=new Set(),prevNames=new Set();wSnap.forEach(d=>{const w=d.data().winners;if(!w||!Array.isArray(w.list)||!w.date||w.date>=date||w.kind==='final')return;const s=seedOf(w.date,[...w.list].sort());pickWinners([...w.list].sort(),s.seed,Math.min(+w.k||4,w.list.length)).forEach(x=>{prev.add(x);const u=String(x).slice(3);
  if(mobiles[u])prevMobiles.add(mobiles[u]);[names[u],regNames[u],w.names&&w.names[x]].forEach(n=>{const z=norm(n);if(z)prevNames.add(z)})})});
const rows=aSnap.docs.map(d=>d.data());
const r=buildList({date,rows,keysBySlot,prevWinners:prev,names,mobiles,prevMobiles,prevNames,k:4});r.payload.day=E.n;r.payload.publishedAt=Date.now();
const ref=base.collection('winners').doc(E.id);const old=(await ref.get()).data();
const same=old&&old.winners&&JSON.stringify(old.winners.list)===JSON.stringify(r.payload.list);
console.log(JSON.stringify({date,env:E.env,answers:rows.length,eligible:r.payload.list.length,excludedPrevWinners:r.payload.excl,excludedBy:Object.values(r.excluded).reduce((a,x)=>(a[x]=(a[x]||0)+1,a),{}),dupMobileDropped:r.dedupMobile.length,noMobile:r.noMobile,flags:r.flags.length,unchanged:!!same,dry:DRY}));
if(DRY||same)process.exit(0);
if(Date.now()>=at(date,'23:00')&&old){console.log('already published and draw time passed — not changing');process.exit(0)}
const aid=`${Date.now().toString(36)}-auto`;const ts=admin.firestore.FieldValue.serverTimestamp();
const b=db.batch();b.set(base.collection('audit').doc(aid),{uid:'auto-publisher',action:old?'update':'create',path:`envs/${E.env}/winners/${E.id}`,ts,note:'auto nightly list'});
b.set(ref,{winners:r.payload,publishAt:admin.firestore.Timestamp.fromMillis(at(date,'23:00')),lastAudit:aid});await b.commit();console.log('published');
