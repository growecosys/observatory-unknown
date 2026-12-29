const headers={'Cache-Control':'private, no-store','X-Content-Type-Options':'nosniff','Referrer-Policy':'no-referrer','Content-Security-Policy':"default-src 'none'; script-src 'self'; style-src 'self'; img-src 'self'; connect-src 'self'; form-action 'self'; base-uri 'none'"};
function reply(v,status=200,more={}){return new Response(v,{status,headers:{...headers,...more}})}
const json=(v,status=200)=>reply(JSON.stringify(v),status,{'Content-Type':'application/json'});
function newDesk(owner,pilot){const s={members:[{id:owner,kind:'human',role:'owner'}],actors:[{id:owner,label:'Workspace owner',kind:'human'}],objects:[],relations:[],audit:[],files:{},requests:[]};
 if(pilot){s.actors.push(...SEED.actors);s.objects=SEED.objects.map(o=>({id:o.id,q:'OBS-0001',kind:o.kind,revisions:[o.revision]}));s.relations=structuredClone(SEED.relations);s.files={...FILES}}return s}
async function handler(req,env){try{const url=new URL(req.url),path=url.pathname,actor=req.headers.get('oai-authenticated-user-id');if(!actor)return reply('Sign in to access this private workspace.',403);
 if(req.method==='GET'&&Object.hasOwn(STATIC,path)){const [mime,content]=STATIC[path];return reply(content,200,{'Content-Type':mime})}
 if(!path.startsWith('/api/'))return reply('Not found',404);
 if(!['GET','POST'].includes(req.method))return reply('Method unavailable',405);
 if(req.method==='POST'&&(req.headers.get('origin')&&req.headers.get('origin')!==url.origin||req.headers.get('X-Observatory')!=='1'))return json({error:'Invalid request origin.'},403);
 const db=env.DB;const key=url.searchParams.get('workspace')||actor;
 let row=await db.prepare('SELECT rev,data FROM desk WHERE id=?').bind(key).first();
 if(!row&&key===actor){await db.prepare('INSERT OR IGNORE INTO bootstrap VALUES(1,?)').bind(actor).run();const b=await db.prepare('SELECT owner FROM bootstrap WHERE id=1').first();
 await db.prepare('INSERT OR IGNORE INTO desk VALUES(?,1,?)').bind(key,JSON.stringify(newDesk(actor,b.owner===actor))).run();row=await db.prepare('SELECT rev,data FROM desk WHERE id=?').bind(key).first()}
 if(!row)fail('Workspace unavailable.',403);const s=JSON.parse(row.data),member=s.members.find(m=>m.id===actor);if(!member)fail('Workspace unavailable.',403);
 const q=url.searchParams.get('q');
 if(req.method==='GET'){if(path==='/api/software'){if(member.role!=='owner'||(await db.prepare('SELECT owner FROM bootstrap WHERE id=1').first()).owner!==actor)fail('Original workspace owner required.',403);return reply(bytes64(SOFTWARE),200,{'Content-Type':'application/zip','Content-Disposition':'attachment; filename="observatory-source.zip"'})}
 if(path==='/api/desk'){const {files,requests,...view}=s;const canDownloadSoftware=(await db.prepare('SELECT owner FROM bootstrap WHERE id=1').first()).owner===actor;return json({rev:row.rev,me:actor,workspace:key,canDownloadSoftware,...view})}
 if(path==='/api/export'){if(member.role!=='owner')fail('Owner export permission required.',403);return reply(exportZip(s,q),200,{'Content-Type':'application/zip','Content-Disposition':'attachment; filename="research-object.zip"'})}
 if(path==='/api/artifact'){const id=url.searchParams.get('id'),o=s.objects.find(o=>o.id===id&&o.kind==='artifact');if(!o)fail('Artifact unavailable.',404);const bytes=bytes64(s.files[id]);if(await digest(bytes)!==latest(o).body.sha256)fail('Artifact failed integrity check.',409);
 return reply(bytes,200,{'Content-Type':'application/octet-stream','Content-Disposition':'attachment; filename="'+latest(o).body.path.split('/').at(-1).replace(/[^A-Za-z0-9._-]/g,'_')+'"'})}fail('Unknown route.',404)}
 if(path!=='/api/change')fail('Unknown route.',404);
 const text=await req.text();if(text.length>4700000)fail('Request too large.',413);let c;try{c=JSON.parse(text)}catch{fail('Invalid JSON.')}
 if(!c||typeof c!=='object'||! /^[a-f0-9-]{36}$/.test(c.key))fail('Invalid mutation key.');
 const signature=await digest(enc.encode(text)),prior=s.requests.find(x=>x.actor===actor&&x.key===c.key);
 if(prior){if(prior.signature!==signature)fail('Mutation key already used.',409);return json({target:prior.target})}
 if(c.rev!==row.rev)fail('Workspace changed. Reload and review the current revision.',409);
 let target;if(c.action==='empty'){if(member.role!=='owner'||member.kind!=='human')fail('Owner required.',403);const id='desk-'+await digest(enc.encode(JSON.stringify([actor,c.key])));const fresh=newDesk(actor,false);fresh.audit.push({id:uid(),actor_id:actor,event_type:'workspace_created',target_id:id,recorded_date:stamp()});await db.prepare('INSERT OR IGNORE INTO desk VALUES(?,1,?)').bind(id,JSON.stringify(fresh)).run();return json({workspace:id},201)}else if(c.action==='import'){if(member.role!=='owner')fail('Owner permission required.',403);
 const {m,blobs}=await readArchive(bytes64(c.data));if(m.objects.some(o=>s.objects.some(x=>x.id===o.id)))fail('Stable IDs already exist. Restore into an empty workspace.',409);
 // Imported actors are historical assertions. Prevent impersonation of live members.
 if(m.actors.some(a=>s.members.some(x=>x.id===a.id&&x.kind!==a.kind)))fail('Imported identity kind conflicts with an active member.');
 for(const a of m.actors){const known=s.actors.find(x=>x.id===a.id);if(known&&(known.kind!==a.kind||known.label!==a.label))fail('Inconsistent contributor identity.');if(!known)s.actors.push(a)}
 for(const o of m.objects)o.imported_history=o.revisions.length;
 s.objects.push(...m.objects);s.relations.push(...m.relations);s.audit.push(...m.audit);Object.assign(s.files,blobs);target=m.question;s.audit.push({id:uid(),actor_id:actor,event_type:'import',target_id:target,recorded_date:stamp()});
 }else if(c.action==='artifact'){if(!['editor','owner'].includes(member.role)||member.kind!=='human')fail('Human editor required.',403);const [run]=findRev(s,c.target);if(run.kind!=='run')fail('Select a run revision.');const data=bytes64(c.data);if(data.length>120000||!data.length)fail('Upload 1 to 120,000 bytes.');const path=required(c.filename,'filename');if(!/^[a-zA-Z0-9_-][a-zA-Z0-9_.-]{0,100}$/.test(path))fail('Use a plain filename.');
 target='ART-'+uid();const o={id:target,kind:'artifact',q:run.q,revisions:[]};append(o,{path,sha256:await digest(data),rights:'unspecified',visibility:'private'},actor);s.objects.push(o);s.files[target]=c.data;addLink(s,latest(o).id,'documents',c.target,actor);s.audit.push({id:uid(),actor_id:actor,event_type:'artifact',target_id:target,recorded_date:stamp()});
 }else target=apply(s,c,actor);
 s.requests.push({key:c.key,actor,signature,target});const saved=JSON.stringify(s);if(enc.encode(saved).length>1500000)fail('Workspace storage limit reached. Export for archival.',413);
 const result=await db.prepare('UPDATE desk SET data=?,rev=rev+1 WHERE id=? AND rev=?').bind(saved,key,row.rev).run();if(!result.meta.changes)fail('Concurrent update. Reload and try again.',409);return json({target},201)
 }catch(err){return json({error:err.status?err.message:'Request could not be completed.'},err.status||500)}}
export default {fetch:handler};
