// ONE-SHOT: recursively delete EVERYTHING under envs/trial (all subcollections incl. nested, and the env doc). Never touches envs/season1448. Prints counts only, never data. No backup is written.
import admin from 'firebase-admin';
const ENV='trial';
const sa=JSON.parse(process.env.FIREBASE_SA||'{}');if(!sa.client_email){console.error('missing FIREBASE_SA');process.exit(1)}
admin.initializeApp({credential:admin.credential.cert(sa)});const db=admin.firestore();
const ref=db.collection('envs').doc(ENV);
if(ref.path!=='envs/trial'){console.error('guard failed');process.exit(1)}
async function audit(label){const out={};const cols=await ref.listCollections();let total=0;
  for(const c of cols){const ids=await c.listDocuments();let nested=0;for(const d of ids){nested+=(await d.listCollections()).length}out[c.id]=ids.length;total+=ids.length}
  const docExists=(await ref.get()).exists;
  const season=db.collection('envs').doc('season1448');const sc={};for(const c of await season.listCollections()){sc[c.id]=(await c.listDocuments()).length}
  console.log(label,JSON.stringify({trial:{docExists,subcollections:cols.map(c=>c.id),counts:out,total},season1448_counts_readonly:sc}));return {total,cols:cols.length,docExists}}
const before=await audit('BEFORE');
await db.recursiveDelete(ref);
const after=await audit('AFTER');
if(after.total!==0||after.cols!==0){console.error('NOT CLEAN');process.exit(1)}
console.log('DONE: envs/trial fully deleted');
