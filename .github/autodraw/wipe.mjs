// Automatic trial wipe — runs ONLY on 2026-12-12 (Riyadh), ONLY envs/trial, ONCE.
// phase=backup : reads the 8 trial collections, writes an ENCRYPTED backup (/tmp/trial-backup/*.enc.json) + manifest (workflow uploads it as an artifact)
// phase=wipe   : (only after the artifact upload step succeeded) deletes exactly the backed-up docs, writes the marker envs/trial/meta/autoWipe + audit.
// --dry: reads and prints counts only. Never prints data or credentials.
import fs from 'fs';
import {riyadhDate} from './core.mjs';
import {ENV,COLLS,WIPE_DATE,snapshot,encrypt,alreadyDone,wipeRefs} from './wipe-core.mjs';
const phase=(process.argv.find(a=>a.startsWith('--phase='))||'--phase=backup').slice(8);const DRY=process.argv.includes('--dry');
const OUT='/tmp/trial-backup';const date=riyadhDate();
if(!DRY&&date!==WIPE_DATE){console.log('wipe: not the wipe date',date,'(only',WIPE_DATE+')');process.exit(0)}
const sa=JSON.parse(process.env.FIREBASE_SA||'{}');if(!sa.client_email){console.error('missing FIREBASE_SA secret');process.exit(1)}
const admin=(await import('firebase-admin')).default;admin.initializeApp({credential:admin.credential.cert(sa)});const db=admin.firestore();
const done=await alreadyDone(db);if(done){console.log('wipe: already done',JSON.stringify({at:done.at,total:done.total}));fs.mkdirSync(OUT,{recursive:true});fs.writeFileSync(OUT+'/SKIP','done');process.exit(0)}
if(phase==='backup'||DRY){
  const s=await snapshot(db);console.log('wipe: counts',JSON.stringify({env:ENV,date,...s.counts,total:s.total,dry:DRY}));
  if(DRY)process.exit(0);
  fs.mkdirSync(OUT,{recursive:true});
  fs.writeFileSync(OUT+'/trial-backup-'+date+'.enc.json',JSON.stringify({env:ENV,date,counts:s.counts,enc:encrypt({env:ENV,date,at:Date.now(),data:s.data},fs.readFileSync(new URL('./backup-pub.pem',import.meta.url),'utf8'))}));
  fs.writeFileSync(OUT+'/refs.json',JSON.stringify(s.refs));   // doc ids only; stays on the runner, not uploaded
  console.log('wipe: encrypted backup written');process.exit(0)}
if(phase==='wipe'){
  if(fs.existsSync(OUT+'/SKIP')){console.log('wipe: skipped');process.exit(0)}
  const bk=JSON.parse(fs.readFileSync(OUT+'/trial-backup-'+date+'.enc.json','utf8'));const refs=JSON.parse(fs.readFileSync(OUT+'/refs.json','utf8'));
  if(!bk.enc||!bk.enc.ct||refs.length!==Object.values(bk.counts).reduce((a,b)=>a+b,0)){console.error('wipe: backup/manifest mismatch — NOT deleting');process.exit(1)}
  const n=await wipeRefs(db,refs);const aid='autowipe-'+Date.now().toString(36);const ts=admin.firestore.FieldValue.serverTimestamp();
  const b=db.batch();b.set(db.collection('envs').doc(ENV).collection('audit').doc(aid),{uid:'auto-publisher',action:'reset',path:'envs/'+ENV,ts,note:'auto trial wipe '+date});
  b.set(db.collection('envs').doc(ENV).collection('meta').doc('autoWipe'),{at:Date.now(),date,counts:bk.counts,total:n,lastAudit:aid});await b.commit();
  console.log('wipe: deleted',JSON.stringify({total:n,...bk.counts}));process.exit(0)}
console.error('unknown phase');process.exit(1);
