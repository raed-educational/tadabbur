// Automatic FINAL draw list on the last Ramadan night (night 30 = 2027-03-09). Doc: envs/season1448/winners/season1448-final, publishAt 23:30 Riyadh (after the 23:00 nightly draw).
// Usage: node final.mjs [--dry] [--date=YYYY-MM-DD]. Idempotent; never changes the list after publishAt. Credentials: env FIREBASE_SA (never printed).
import {epochDay,riyadhDate,at,normMobile} from './core.mjs';
import {buildFinal,FINAL_ID} from './final-core.mjs';
const DRY=process.argv.includes('--dry');const argD=(process.argv.find(a=>a.startsWith('--date='))||'').slice(7);
const RAM0='2027-02-08',RAMN=30,PUBLISH_AT='23:30';
const date=argD||riyadhDate();const first=epochDay(RAM0),last=first+RAMN-1;
if(epochDay(date)!==last){console.log('final: not the last night',date);process.exit(0)}
if(!argD&&!DRY&&Date.now()<at(date,'22:00')){console.log('final: too early (questions still open)');process.exit(0)}
const sa=JSON.parse(process.env.FIREBASE_SA||'{}');if(!sa.client_email){console.error('missing FIREBASE_SA secret');process.exit(1)}
const admin=(await import('firebase-admin')).default;admin.initializeApp({credential:admin.credential.cert(sa)},'final');const db=admin.app('final').firestore();
const base=db.collection('envs').doc('season1448');
const [aSnap,nSnap,pSnap]=await Promise.all([base.collection('answers').where('day','>=',first).where('day','<=',last).select('uid','day').get(),base.collection('displayNames').get(),base.collection('participants').select('name','mobile').get()]);
const names={},mobiles={};pSnap.forEach(d=>{const x=d.data();if(x.name)names[d.id]=x.name;const m=normMobile(x.mobile);if(m)mobiles[d.id]=m});nSnap.forEach(d=>{if(d.data().name)names[d.id]=d.data().name});
const days=Array.from({length:RAMN},(_,i)=>first+i);
const r=buildFinal({rows:aSnap.docs.map(d=>d.data()),days,names,mobiles,date,k:4});
const ref=base.collection('winners').doc(FINAL_ID);const old=(await ref.get()).data();
const same=old&&old.winners&&JSON.stringify(old.winners.list)===JSON.stringify(r.payload.list);
console.log(JSON.stringify({final:true,date,answeredSome:r.answeredSome,eligible:r.payload.list.length,unchanged:!!same,dry:DRY}));
if(DRY||same)process.exit(0);
if(Date.now()>=at(date,PUBLISH_AT)&&old){console.log('final: already published and draw time passed — not changing');process.exit(0)}
r.payload.publishedAt=Date.now();const aid=`${Date.now().toString(36)}-autofinal`;const ts=admin.firestore.FieldValue.serverTimestamp();
const b=db.batch();b.set(base.collection('audit').doc(aid),{uid:'auto-publisher',action:old?'update':'create',path:`envs/season1448/winners/${FINAL_ID}`,ts,note:'auto final list'});
b.set(ref,{winners:r.payload,publishAt:admin.firestore.Timestamp.fromMillis(at(date,PUBLISH_AT)),lastAudit:aid});await b.commit();console.log('final: published');
