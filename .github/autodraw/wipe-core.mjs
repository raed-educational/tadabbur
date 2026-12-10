// Trial wipe core (no firebase import; db is injected so it can be tested with a fake). ONLY envs/trial.
import crypto from 'crypto';
export const ENV='trial';                       // hard-coded: this module can never touch another env
export const COLLS=['answers','participants','displayNames','lists','verdicts','draws','winners','stats']; // exactly what the «تصفير التجربة على السيرفر» button clears
export const WIPE_DATE='2026-12-12';            // Riyadh date on which the trial ended (client: TRIAL_END_DATE)
const plain=v=>{if(v==null||typeof v!=='object')return v;if(typeof v.toMillis==='function')return{__ts:v.toMillis()};if(Array.isArray(v))return v.map(plain);const o={};for(const k of Object.keys(v))o[k]=plain(v[k]);return o};
const col=(db,c)=>db.collection('envs').doc(ENV).collection(c);
export async function snapshot(db){const data={},counts={},refs=[];
  for(const c of COLLS){const s=await col(db,c).get();counts[c]=s.size;data[c]=s.docs.map(d=>({id:d.id,data:plain(d.data())}));s.docs.forEach(d=>refs.push({c,id:d.id}))}
  return{data,counts,refs,total:refs.length}}
// hybrid encryption: AES-256-GCM data key wrapped with the RSA public key (private key stays on the owner's box only)
export function encrypt(obj,pubPem){const key=crypto.randomBytes(32),iv=crypto.randomBytes(12);const ci=crypto.createCipheriv('aes-256-gcm',key,iv);
  const ct=Buffer.concat([ci.update(Buffer.from(JSON.stringify(obj),'utf8')),ci.final()]);const tag=ci.getAuthTag();
  const wk=crypto.publicEncrypt({key:pubPem,padding:crypto.constants.RSA_PKCS1_OAEP_PADDING,oaepHash:'sha256'},key);
  return{v:1,alg:'RSA-OAEP-256+AES-256-GCM',wrappedKey:wk.toString('base64'),iv:iv.toString('base64'),tag:tag.toString('base64'),ct:ct.toString('base64')}}
export function decrypt(env,privPem){const key=crypto.privateDecrypt({key:privPem,padding:crypto.constants.RSA_PKCS1_OAEP_PADDING,oaepHash:'sha256'},Buffer.from(env.wrappedKey,'base64'));
  const d=crypto.createDecipheriv('aes-256-gcm',key,Buffer.from(env.iv,'base64'));d.setAuthTag(Buffer.from(env.tag,'base64'));
  return JSON.parse(Buffer.concat([d.update(Buffer.from(env.ct,'base64')),d.final()]).toString('utf8'))}
export async function alreadyDone(db){const m=await db.collection('envs').doc(ENV).collection('meta').doc('autoWipe').get();return m.exists?m.data():null}
// deletes ONLY docs listed in refs (those present in the verified backup)
export async function wipeRefs(db,refs){let n=0;for(let i=0;i<refs.length;i+=400){const b=db.batch();refs.slice(i,i+400).forEach(r=>{if(!COLLS.includes(r.c))throw new Error('bad collection');b.delete(col(db,r.c).doc(r.id))});await b.commit();n+=Math.min(400,refs.length-i)}return n}
