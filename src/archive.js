// Portable ZIP profile: stored entries, UTF-8, no directories, compression or extraction to disk.
const enc=new TextEncoder(), dec=new TextDecoder('utf-8',{fatal:true});
function crc(bytes){let c=-1;for(const b of bytes){c^=b;for(let i=0;i<8;i++)c=(c>>>1)^((c&1)?0xedb88320:0)}return (c^-1)>>>0}
function pack(entries){const parts=[],central=[];let offset=0,size=0;
 function header(n,sig){const a=new Uint8Array(n),v=new DataView(a.buffer);v.setUint32(0,sig,true);return [a,(i,x)=>v.setUint16(i,x,true),(i,x)=>v.setUint32(i,x,true)]}
 for(const [path,data] of entries){const name=enc.encode(path),sum=crc(data);let [a,w,l]=header(30,0x04034b50);w(4,20);l(14,sum);l(18,data.length);l(22,data.length);w(26,name.length);parts.push(a,name,data);
 [a,w,l]=header(46,0x02014b50);w(4,20);w(6,20);l(16,sum);l(20,data.length);l(24,data.length);w(28,name.length);l(42,offset);central.push(a,name);size+=46+name.length;offset+=30+name.length+data.length}
 let [a,w,l]=header(22,0x06054b50);w(8,entries.length);w(10,entries.length);l(12,size);l(16,offset);return new Blob([...parts,...central,a],{type:'application/zip'})}
function unpack(bytes){if(bytes.length>3500000)fail('Archive exceeds 3.5 MB.');const v=new DataView(bytes.buffer,bytes.byteOffset,bytes.byteLength), out=new Map();let i=0;
 try{while(v.getUint32(i,true)===0x04034b50){if(out.size>5000||v.getUint16(i+6,true)||v.getUint16(i+8,true))fail('Use an Observatory stored ZIP.');
 const len=v.getUint32(i+18,true),n=v.getUint16(i+26,true),extra=v.getUint16(i+28,true),name=dec.decode(bytes.slice(i+30,i+30+n)),start=i+30+n+extra;
 if(!/^(manifest\.json|provenance\.jsonld|README\.txt|artifacts\/[A-Za-z0-9_-]+)$/.test(name)||out.has(name)||start+len>bytes.length)fail('Invalid archive path or entry.');
 const data=bytes.slice(start,start+len);if(crc(data)!==v.getUint32(i+14,true))fail('Damaged archive entry.');out.set(name,data);i=start+len}
 if(v.getUint32(i,true)!==0x02014b50||v.getUint32(bytes.length-22,true)!==0x06054b50)fail('Incomplete ZIP.');return out}catch{fail('Invalid Observatory ZIP.')}}
const bytes64=b=>Uint8Array.from(atob(b),c=>c.charCodeAt(0));
const base64=b=>{let str='';for(const x of b)str+=String.fromCharCode(x);return btoa(str)};
async function digest(bytes){return [...new Uint8Array(await crypto.subtle.digest('SHA-256',bytes))].map(n=>n.toString(16).padStart(2,'0')).join('')}
function snapshot(s,q){const objects=s.objects.filter(o=>o.q===q);if(!objects.some(o=>o.kind==='question'))fail('Question unavailable.',404);
 const ids=new Set(objects.flatMap(o=>o.revisions.map(r=>r.id)));const relations=s.relations.filter(e=>ids.has(e.from_revision)&&ids.has(e.to_revision));const audit=s.audit.filter(e=>objects.some(o=>o.id===e.target_id)||ids.has(e.target_id));
 const actors=new Set([...objects.flatMap(o=>o.revisions.flatMap(r=>[r.actor_id,r.body.contributor_id])),...relations.map(e=>e.actor_id),...audit.map(e=>e.actor_id)]);
 return {format:'observatory-private/1',question:q,objects,relations,audit,actors:s.actors.filter(a=>actors.has(a.id)),omissions:'External question relations and workspace permissions excluded. Private transfer only. Rights unspecified.'}}
function provenance(m){
 const ref=id=>({'@id':'urn:observatory:'+encodeURIComponent(id)});
 const graph=m.actors.map(a=>({...ref(a.id),'@type':a.kind==='computational'?'prov:SoftwareAgent':a.kind==='organization'?'prov:Organization':'prov:Person','rdfs:label':a.label}));
 for(const o of m.objects)for(const r of o.revisions){const activity='recording:'+r.id;graph.push({...ref(r.id),'@type':'prov:Entity','prov:wasGeneratedBy':ref(activity),...(r.version>1?{'prov:wasRevisionOf':ref(o.revisions[r.version-2].id)}:{})},{...ref(activity),'@type':'prov:Activity','prov:wasAssociatedWith':ref(r.actor_id)})}
 return {'@context':{prov:'http://www.w3.org/ns/prov#',rdfs:'http://www.w3.org/2000/01/rdf-schema#'},'@graph':graph}}
function exportZip(s,q){const m=snapshot(s,q);return pack([['manifest.json',enc.encode(JSON.stringify(m))],['provenance.jsonld',enc.encode(JSON.stringify(provenance(m)))],['README.txt',enc.encode('Private research object. Rights unspecified. Artifact entries are named by stable ID; original filenames and SHA-256 are in the manifest. For OBS-0001 restore original pilot filenames together; read README.md before reproducing in isolation. No independent replication is asserted.')],...m.objects.filter(o=>o.kind==='artifact').map(o=>['artifacts/'+o.id,bytes64(s.files[o.id])])])}
async function readArchive(raw){const files=unpack(raw);let m;try{m=JSON.parse(dec.decode(files.get('manifest.json')))}catch{fail('Missing or invalid manifest.')}
 const validId=id=>typeof id==='string'&&/^[A-Za-z0-9:_-]{1,160}$/.test(id)&&!Object.hasOwn(Object.prototype,id);
 if(m.format!=='observatory-private/1'||!validId(m.question)||!Array.isArray(m.objects)||!Array.isArray(m.relations)||!Array.isArray(m.actors)||!Array.isArray(m.audit))fail('Invalid research manifest.');
 const ids=new Set(),rids=new Set(),blobs={},actors=new Set(m.actors.map(a=>a.id));if(!m.actors.every(a=>validId(a.id)&&['human','organization','computational'].includes(a.kind)&&typeof a.label==='string'))fail('Invalid provenance.');
 for(const o of m.objects){if(!validId(o.id)||ids.has(o.id)||o.q!==m.question||!([...Object.keys(fields),'artifact'].includes(o.kind))||!Array.isArray(o.revisions)||!o.revisions.length)fail('Invalid object.');
 ids.add(o.id);for(const [i,r] of o.revisions.entries()){if(r.id!==o.id+'-v'+(i+1)||r.version!==i+1||!actors.has(r.actor_id)||!r.body||typeof r.body!=='object'||Array.isArray(r.body))fail('Invalid revision history.');rids.add(r.id)}
 if(o.kind==='question'&&o.revisions.some(r=>r.body.visibility!=='private'||!['draft','scoped','investigating','under_review','closed','archived'].includes(r.body.lifecycle)))fail('Invalid question scope or lifecycle.');
 if(o.kind==='claim'&&o.revisions.some(r=>!choices.kind.includes(r.body.kind)||!choices.evidence_status.includes(r.body.evidence_status)))fail('Invalid epistemic classification.');
 if(o.kind==='run'&&o.revisions.some(r=>r.body.status!=='imported'||r.body.independent_replication!==false))fail('Only imported run records are supported.');
 if(o.kind==='artifact'&&(typeof latest(o).body.path!=='string'||latest(o).body.path.includes('..')||! /^(pilot\/)?[A-Za-z0-9_-][A-Za-z0-9_.-]*$/.test(latest(o).body.path)))fail('Invalid artifact filename.');
 if(o.kind==='artifact'){const data=files.get('artifacts/'+o.id);if(!data||o.revisions.length!==1||await digest(data)!==latest(o).body.sha256)fail('Missing or altered artifact.');blobs[o.id]=base64(data)}}
 if(m.objects.filter(o=>o.kind==='question').length!==1||!m.objects.some(o=>o.id===m.question&&o.kind==='question')||!files.has('README.txt')||files.size!==(files.has('provenance.jsonld')?3:2)+Object.keys(blobs).length||!m.relations.every(e=>rids.has(e.from_revision)&&rids.has(e.to_revision)&&actors.has(e.actor_id)&&['contains','cites',...Object.keys(links)].includes(e.predicate)))fail('Incomplete or invalid research graph.');
 return {m,blobs}}
