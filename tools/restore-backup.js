// Restore a Ruckus B2 backup file (.json.gz.enc) to JSON.
// Usage: B2_APP_KEY=... node tools/restore-backup.js <file> > backup.json
const fs=require('fs'),crypto=require('crypto'),zlib=require('zlib');
const buf=fs.readFileSync(process.argv[2]);
if(buf.slice(0,4).toString()!=='RKB1')throw new Error('not a Ruckus backup');
const key=crypto.scryptSync(process.env.B2_APP_KEY||'','ruckus-backup-v1',32);
const iv=buf.slice(4,16),tag=buf.slice(buf.length-16),data=buf.slice(16,buf.length-16);
const d=crypto.createDecipheriv('aes-256-gcm',key,iv);d.setAuthTag(tag);
process.stdout.write(zlib.gunzipSync(Buffer.concat([d.update(data),d.final()])));
