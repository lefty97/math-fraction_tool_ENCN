#!/usr/bin/env node
/**
 * Local teacher tool: manage individually encrypted curriculum profiles.
 * Run in a checked-out repository. This CLI does not use the network.
 *
 * Commands via stdin JSON (do NOT commit this input or access codes):
 *   {"action":"create","student_name":"Student name","updated":"YYYY-MM-DD","teaching_status":{...}}
 *   {"action":"read","student_name":"Student name","access_code":"XXXXX-XXXXX-XXXXX-XXXXX"}
 *   {"action":"update","student_name":"Student name","access_code":"...","updated":"YYYY-MM-DD","teaching_status":{...}}
 *
 * node tools/curriculum-profiles.mjs [path-to-curriculum-progress.json]
 * Create returns a generated access code once; share it privately. Read prints decoded
 * data locally. Update preserves other encrypted profiles and requires the correct existing code.
 * Only commit the resulting encrypted JSON, never the plaintext input or access code.
 */
import { readFileSync, writeFileSync, renameSync } from 'node:fs';
import { createHash, randomBytes, randomInt, pbkdf2Sync, createCipheriv, createDecipheriv } from 'node:crypto';
import { resolve } from 'node:path';
const FORMAT='vic-math-student-encrypted-v2', ITERATIONS=310000, ALPHABET='ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
const nameKey=v=>String(v).normalize('NFKC').trim().replace(/\s+/g,' ').toLowerCase();
const codeKey=v=>String(v).normalize('NFKC').replace(/[\s-]+/g,'').toUpperCase();
function makeCode(){const code=Array.from({length:20},()=>ALPHABET[randomInt(ALPHABET.length)]).join('');return code.match(/.{5}/g).join('-')}
function credentials(name,code){const n=nameKey(name),c=codeKey(code);if(!n||!(/^[A-HJ-NP-Z2-9]{20}$/).test(c))throw Error('Student name or access code invalid');const secret=Buffer.from('curriculum-v2|'+n+'|'+c);return{secret,id:createHash('sha256').update(secret).digest('hex')}}
function validDoc(doc){if(!nameKey(doc.student_name)||!/^\d{4}-\d{2}-\d{2}$/.test(doc.updated)||!doc.teaching_status||typeof doc.teaching_status!=='object'||Array.isArray(doc.teaching_status))throw Error('Invalid progress document');for(const [key,value] of Object.entries(doc.teaching_status))if(!/^VC2M[4-7](?:N|A|M|SP|ST|P)\d{2}$/.test(key)||!['taught','learning'].includes(value))throw Error('Invalid curriculum entry '+key);return doc}
function encrypt(doc,cred){const salt=randomBytes(16),iv=randomBytes(12),key=pbkdf2Sync(cred.secret,salt,ITERATIONS,32,'sha256'),cipher=createCipheriv('aes-256-gcm',key,iv);cipher.setAAD(Buffer.from(cred.id));const ciphertext=Buffer.concat([cipher.update(JSON.stringify(validDoc(doc)),'utf8'),cipher.final(),cipher.getAuthTag()]);return{id:cred.id,salt:salt.toString('base64'),iv:iv.toString('base64'),ciphertext:ciphertext.toString('base64')}}
function decrypt(record,cred){if(!record||record.id!==cred.id)throw Error('Profile not found or incorrect access code');const salt=Buffer.from(record.salt,'base64'),iv=Buffer.from(record.iv,'base64'),ciphertext=Buffer.from(record.ciphertext,'base64');const key=pbkdf2Sync(cred.secret,salt,ITERATIONS,32,'sha256'),d=createDecipheriv('aes-256-gcm',key,iv);d.setAAD(Buffer.from(cred.id));d.setAuthTag(ciphertext.subarray(ciphertext.length-16));return validDoc(JSON.parse(Buffer.concat([d.update(ciphertext.subarray(0,-16)),d.final()]).toString('utf8')))}
const file=resolve(process.argv[2]||'curriculum-progress.json');
try{
 const request=JSON.parse(readFileSync(0,'utf8'));
 const bundle=JSON.parse(readFileSync(file,'utf8'));
 if(bundle.format!==FORMAT||bundle.kdf?.iterations!==ITERATIONS||bundle.cipher!=='AES-256-GCM'||!Array.isArray(bundle.profiles))throw Error('Invalid encrypted profile file');
 if(!['create','read','update'].includes(request.action))throw Error('Action must be create, read or update');
 const code=request.action==='create'?makeCode():request.access_code,cred=credentials(request.student_name,code);
 const index=bundle.profiles.findIndex(p=>p.id===cred.id);
 if(request.action==='read'){console.log(JSON.stringify(decrypt(bundle.profiles[index],cred),null,2))}
 else{
  let previous={};if(request.action==='update'){previous=decrypt(bundle.profiles[index],cred)}else if(index!==-1)throw Error('Profile already exists');
  const doc=validDoc({...previous,student_name:request.student_name,updated:request.updated,teaching_status:request.teaching_status,...(request.editorial_rule?{editorial_rule:request.editorial_rule}:{})});
  const record=encrypt(doc,cred);
  if(index===-1)bundle.profiles.push(record);else bundle.profiles[index]=record;
  // Verify before writing; other encrypted profiles are unchanged.
  if(JSON.stringify(decrypt(record,cred))!==JSON.stringify(doc))throw Error('Encryption verification failed');
  const tmp=file+'.tmp';writeFileSync(tmp,JSON.stringify(bundle,null,2)+'\n',{mode:0o600});renameSync(tmp,file);
  console.log(JSON.stringify({action:request.action,student_name:request.student_name,...(request.action==='create'?{access_code:code}:{}),profiles:bundle.profiles.length,encrypted:true}))
 }
}catch(err){console.error(err.message);process.exitCode=1}
