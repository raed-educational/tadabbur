// Ensures the Ramadan 1448 day-window exists on the server (same doc the «ضبط أيام رمضان على السيرفر» button writes:
// envs/season1448/meta/window {enabled,firstDay,lastDay,extra}). CREATE-ONLY: never overwrites an existing window.
// Active from 2026-12-12 (after the trial). Usage: node window.mjs [--dry]. Credentials: env FIREBASE_SA (never printed).
import {epochDay,riyadhDate} from './core.mjs';
const DRY=process.argv.includes('--dry');const RAM0='2027-02-08',RAMN=30,FROM='2026-12-12';
const sa=JSON.parse(process.env.FIREBASE_SA||'{}');if(!sa.client_email){console.error('missing FIREBASE_SA secret');process.exit(1)}
const admin=(await import('firebase-admin')).default;admin.initializeApp({credential:admin.credential.cert(sa)},'window');
const db=admin.app('window').firestore();const base=db.collection('envs').doc('season1448');const ref=base.collection('meta').doc('window');
const want={enabled:true,firstDay:epochDay(RAM0),lastDay:epochDay(RAM0)+RAMN-1,extra:{}};
const cur=(await ref.get()).data();const today=riyadhDate();
const st=cur?(cur.firstDay===want.firstDay&&cur.lastDay===want.lastDay&&cur.enabled?'ok':'differs'):'missing';
console.log('season-window',JSON.stringify({state:st,today,active:today>=FROM,dry:DRY}));
if(st!=='missing'||DRY||today<FROM)process.exit(0);
const aid=`${Date.now().toString(36)}-autowin`;const b=db.batch();
b.set(base.collection('audit').doc(aid),{uid:'auto-publisher',action:'create',path:'envs/season1448/meta/window',ts:admin.firestore.FieldValue.serverTimestamp(),note:'auto season window'});
b.create(ref,{...want,lastAudit:aid});await b.commit();console.log('season-window created');
