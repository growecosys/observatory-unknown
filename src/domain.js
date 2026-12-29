const fields={
 question:['title','question','original_paraphrase','limitations'],
 unknown:['title','resolution_criterion'],claim:['text','kind','evidence_status','basis'],
 hypothesis:['text','alternative','rejection_criterion'],source:['title','url','verification','note'],
 search:['database','query','criteria','screening','limits','search_date'], evidence:['scope','verification'],
 experiment:['title','protocol','controls','outcome','decision_rule'],run:['environment','limitations','execution_date'],
 result:['summary','interpretation','limitations'],review:['objection','severity','disposition'],
 contribution:['role','description','origin'],proposal:['description','uncertainty','source_pointer']
};
const choices={kind:['definition','established_result','derived_result','observation','hypothesis','analogy','interpretation'],evidence_status:['unassessed','supported','challenged','inconclusive','refuted'],verification:['unverified','inspected','invalid'],severity:['minor','major','critical']};
const links={supports:['evidence','claim'],challenges:['evidence','claim'],contextualizes:['evidence','claim'],tests:['hypothesis experiment','claim hypothesis'],instantiates:['run','experiment'],produces:['run','result'],derives_from:['evidence question','source result question'],reviews:['review','*'],attributes:['contribution','*'],documents:['artifact','run'],depends_on:['question','question'],overlaps:['question','question'],contradicts:['question','question']};
const fail=(message,status=422)=>{throw Object.assign(new Error(message),{status})};
const required=(v,label)=>{if(typeof v!=='string'||!v.trim()||v.length>12000) fail('Enter a valid '+label+'.');return v.trim()};
const uid=()=>crypto.randomUUID();
const stamp=()=>new Date().toISOString();
const latest=o=>o.revisions.at(-1);
function findRev(s,id){for(const o of s.objects){const r=o.revisions.find(r=>r.id===id);if(r)return [o,r]}fail('Revision unavailable.',404)}
function addLink(s,from,p,to,actor){if(from===to)fail('Choose different revisions.');
 if(s.relations.some(r=>r.from_revision===from&&r.to_revision===to&&r.predicate===p))fail('Relation already recorded.',409);
 s.relations.push({id:uid(),from_revision:from,to_revision:to,predicate:p,actor_id:actor,recorded_date:stamp()})}
function checkLink(s,from,p,to){const [a]=findRev(s,from),[b]=findRev(s,to), rule=links[p];if(!rule||!(rule[0].split(' ').includes(a.kind))||!(rule[1]==='*'||rule[1].split(' ').includes(b.kind)))fail('Incompatible relation.');
 if(a.q!==b.q&&!(a.kind==='question'&&b.kind==='question'))fail('Link must stay inside this question.');
 if(a.kind==='question'&&b.kind!=='question')fail('Invalid question relation.');
 if(p==='tests'&&!(a.kind==='hypothesis'&&b.kind==='claim'||a.kind==='experiment'&&b.kind==='hypothesis'))fail('Invalid test target.')}
function append(o,body,actor){const v=o.revisions.length+1;const r={id:o.id+'-v'+v,version:v,actor_id:actor,recorded_date:stamp(),body};o.revisions.push(r);return r}
function clean(kind,input){const schema=Object.hasOwn(fields,kind)&&fields[kind];if(!schema)fail('Unknown record type.');const body={};for(const f of schema){body[f]=required(input?.[f],f.replaceAll('_',' '));if(choices[f]&&!choices[f].includes(body[f]))fail('Invalid '+f)}
 if(kind==='source'&&!/^https?:\/\/[^\s]+$/i.test(body.url))fail('Use an HTTP or HTTPS source URL.');return body}
function apply(s,cmd,actor){const m=s.members.find(m=>m.id===actor);if(!m||m.role==='viewer')fail('Read-only workspace.',403);
 const human=m.kind==='human',owner=m.role==='owner', editor=owner||m.role==='editor',reviewer=owner||m.role==='reviewer';
 const action=cmd.action;let target=cmd.id||cmd.q||'workspace';const o=s.objects.find(x=>x.id===cmd.id);
 if(action==='member'){if(!owner||!human)fail('Owner access required.',403);const id=required(cmd.member,'workspace identity');
 if(!['editor','reviewer','viewer'].includes(cmd.role)||!['human','computational'].includes(cmd.kind)||s.members.some(x=>x.id===id)||s.actors.some(x=>x.id===id))fail('Invalid or existing member.');
 s.members.push({id,role:cmd.role,kind:cmd.kind});s.actors.push({id,label:required(cmd.label,'display label'),kind:cmd.kind});target=id;
 }else if(action==='revoke'){if(!owner||!human)fail('Owner required.',403);const m=s.members.find(x=>x.id===cmd.member);if(!m||m.role==='owner')fail('Choose a non-owner member.');s.members=s.members.filter(x=>x.id!==m.id);target=m.id;
 }else if(action==='preregister'){if(!editor||!human||!o||!['hypothesis','experiment'].includes(o.kind))fail('Human editor required.',403);const prev=latest(o);if(cmd.expected!==prev.id)fail('Revision changed.',409);if(prev.body.preregistered||s.relations.some(e=>e.predicate==='instantiates'&&(o.revisions.some(r=>r.id===e.to_revision)||s.relations.some(t=>t.from_revision===e.to_revision&&t.predicate==='tests'&&o.revisions.some(r=>r.id===t.to_revision)))))fail('A registered or previously run protocol cannot be preregistered retrospectively.');append(o,{...prev.body,preregistered:true,registration_note:required(cmd.reason,'registration scope')},actor);
 }else if(action==='link'){if(!human||!editor)fail('Editor access required.',403);checkLink(s,cmd.from,cmd.predicate,cmd.to);addLink(s,cmd.from,cmd.predicate,cmd.to,actor);target=cmd.from;
 }else if(action==='create'){const k=cmd.kind;
 if(!human&&k!=='proposal')fail('Computational contributors may submit proposals only.',403);
 if(k==='review'?!reviewer:!editor)fail('Permission denied.',403);
 const q=s.objects.find(o=>o.id===cmd.q&&o.kind==='question');if(k!=='question'&&!q)fail('Question unavailable.',404);
 const body=clean(k,cmd.body);const id=k==='question'?'OBS-'+String(Math.max(1,...s.objects.filter(o=>o.kind==='question').map(o=>Number(o.id.slice(4))||0))+1).padStart(4,'0'):k.slice(0,3).toUpperCase()+'-'+uid().slice(0,12);
 const x={id,kind:k,q:k==='question'?id:q.id,revisions:[]};target=id;
 if(k==='question')Object.assign(body,{visibility:'private',lifecycle:'draft',novelty:'not_assessed'});
 if(k==='claim')body.novelty='not_assessed';if(k==='run')Object.assign(body,{status:'imported',independent_replication:false});
 if(k==='hypothesis'||k==='experiment')body.preregistered=false;
 if(k==='review')Object.assign(body,{status:'open',review_type:'recorded_objection'});
 if(k==='contribution')Object.assign(body,{contributor_id:actor,attribution_status:'proposed',publication_consent:'not_granted'});
 const r=append(x,body,actor);s.objects.push(x);if(q&&k!=='question')addLink(s,latest(q).id,'contains',r.id,actor);
 const relation={review:'reviews',contribution:'attributes',run:'instantiates',result:'produces',hypothesis:'tests',evidence:'derives_from'}[k];
 if(relation){const from=k==='result'?cmd.target:r.id,to=k==='result'?r.id:cmd.target;checkLink(s,from,relation,to);addLink(s,from,relation,to,actor)}
 }else{if(!o)fail('Record unavailable.',404);const prev=latest(o);if(prev.id!==cmd.expected)fail('Revision changed. Reload before saving.',409);
 const b={...prev.body};if(!human)fail('Human decision required.',403);
 if(action==='revise'){if(!editor||['artifact','contribution','review','run'].includes(o.kind))fail('Revision unavailable.',403);Object.assign(b,clean(o.kind,cmd.body));if(['hypothesis','experiment'].includes(o.kind))b.preregistered=false;if(o.kind==='question')b.original_paraphrase=prev.body.original_paraphrase;}
 else if(action==='transition'){if(!editor||o.kind!=='question')fail('Question editor required.',403);const state=cmd.state;
 const flow={draft:['scoped','archived'],scoped:['investigating','archived'],investigating:['under_review','closed','archived'],under_review:['investigating','closed'],closed:['investigating'],archived:['investigating']};if(!flow[b.lifecycle]?.includes(state))fail('Invalid transition.');
 b.rationale=required(cmd.reason,'decision rationale');if(state==='closed'){if(!owner)fail('Owner decision required.',403);if(!['answered_within_scope','refuted_premise','duplicate','insufficient_evidence','withdrawn'].includes(cmd.closure))fail('Choose a closure reason.');b.closure_reason=cmd.closure}else b.closure_reason=null;b.lifecycle=state;
 }else if(action==='respond'){if(o.kind!=='review'||!(editor||reviewer))fail('Review access required.',403);
 if(!['open','addressed','accepted','rejected'].includes(cmd.state))fail('Unknown review status.');if(['accepted','rejected'].includes(cmd.state)){const edge=s.relations.find(e=>e.from_revision===o.revisions[0].id&&e.predicate==='reviews');if(!edge)fail('Review target unavailable.');const [subject]=findRev(s,edge.to_revision);if(o.imported_history||subject.imported_history||!reviewer||o.revisions[0].actor_id===actor||subject.revisions.some(r=>r.actor_id===actor)||s.objects.some(c=>c.kind==='contribution'&&latest(c).body.contributor_id===actor&&s.relations.some(e=>e.from_revision===c.revisions[0].id&&e.predicate==='attributes'&&subject.revisions.some(r=>r.id===e.to_revision))))fail('An independent human reviewer is required.',403)}
 b.status=cmd.state;b.response=required(cmd.reason,'review response');
 }else if(action==='attribution'){if(o.kind!=='contribution'||!['confirmed','contested','withdrawn','proposed'].includes(cmd.state))fail('Invalid attribution change.');
 if(cmd.state!=='contested'&&(o.imported_history||b.contributor_id!==actor))fail('Only the contributor can confirm or correct their attribution.',403);b.attribution_status=cmd.state;b.correction=required(cmd.reason,'attribution note');if(cmd.description&&b.contributor_id===actor)b.description=required(cmd.description,'description');
 }else fail('Unknown operation.');append(o,b,actor)}
 s.audit.push({id:uid(),actor_id:actor,event_type:action,target_id:target,recorded_date:stamp()});return target}
