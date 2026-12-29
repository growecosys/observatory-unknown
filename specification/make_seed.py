import json, hashlib
from pathlib import Path
P=Path(__file__).parent
W='otu-private'; H='human-originator'; A='computational-assistant'; D='2026-12-06'
objects=[]; relations=[]
def add(id,kind,body,actor=A):
    objects.append(dict(id=id,kind=kind,revision=dict(id=id+'-v1',version=1,actor_id=actor,recorded_date=D,body=body)))
    return id
def link(a,p,b):
    relations.append(dict(id=f'rel-{len(relations)+1:03}',from_revision=a+'-v1',predicate=p,to_revision=b+'-v1',actor_id=A,recorded_date=D))
q=add('OBS-0001','question',dict(title='Geometrically constrained entropy',original_paraphrase='Association between Moser circle, entropy, equilibrium and the organization of life.',question='When do geometrical and combinatorial constraints change informational entropy, and when is this predictive of organization or viability?',lifecycle='investigating',visibility='private',novelty='search_incomplete',closure_reason=None,limitations='Static geometry; no physical or biological measurements.'))
u=add('UNK-001','unknown',dict(title='Predictive value beyond state count and entropy',resolution_criterion='Operationalize viability and test incremental predictive value against baselines on held-out perturbations.',status='open'));link(q,'contains',u)
c1=add('CL-001','claim',dict(text='For n points in general position, maximal region count R=1+C(n,2)+C(n,4).',kind='established_result',evidence_status='supported',novelty='not_assessed',basis='Classical combinatorial result.'))
c2=add('CL-002','claim',dict(text='With fixed R, region-label entropy may differ when area-weighted probabilities differ.',kind='derived_result',evidence_status='supported',novelty='precedent_found',basis='Shannon entropy and imported illustrative experiment.'))
c3=add('CL-003','claim',dict(text='Geometric constraints may improve prediction of dynamical viability beyond standard metrics.',kind='hypothesis',evidence_status='unassessed',novelty='search_incomplete',basis='Exploratory question; no test yet.'))
c4=add('CL-004','claim',dict(text='Moser region count matches the binomial expression in a Sauer–Shelah bound for m=n-1,d=4; this does not establish a VC dimension for the circle.',kind='derived_result',evidence_status='unassessed',novelty='not_assessed',basis='Algebraic identity; literature lead not independently inspected for this seed.'))
for c in [c1,c2,c3,c4]: link(q,'contains',c)
h=add('HYP-001','hypothesis',dict(text='Under uniform spatial sampling, clustered versus dispersed points can produce different area-weighted entropy at equal R.',alternative='No entropy difference in the sampled configurations.',rejection_criterion='No observed difference under specified configurations; illustrative not a universal statistical test.',status='exploratory',preregistered=False));link(h,'tests',c2);link(q,'contains',h)
x=add('EXP-001','experiment',dict(title='Static Moser partitions',protocol='n=2..10; dispersed/clustered; seeds 11,29,47; 2048-sided disk approximation.',outcome='area-weighted Shannon entropy (bits)',controls='same n and region count',decision_rule='Check conservation of area, expected region count, H<=log2 R; descriptive comparison.',preregistered=False));link(x,'tests',h);link(q,'contains',x)
r=add('RUN-001','run',dict(status='imported',independent_replication=False,environment='Python + Shapely; exact original version not recorded',cases=54,execution_date=D,limitations='Three seeds per condition, no convergence study.'));link(r,'instantiates',x)
y=add('RES-001','result',dict(summary='54 cases passed original checks; at n=6, means 4.7954 and 0.0661 bits; at n=10, 7.5153 and 0.0954 bits.',interpretation='Illustrates known entropy properties; no novel physical finding.',limitations='No time dynamics, energy, viability or statistical inference.'));link(r,'produces',y)
e=add('EV-001','evidence',dict(type='imported_computational_result',verification='unverified',scope='Descriptive pilot; original run reported, independent replication absent.'));link(e,'derives_from',y);link(e,'supports',c2)
for i,name in enumerate(['README.md','experiment.py','requirements.txt','results.csv'],1):
    path=P/'pilot'/name; a=add(f'ART-{i:03}','artifact',dict(path='pilot/'+name,sha256=hashlib.sha256(path.read_bytes()).hexdigest(),rights='unspecified',visibility='private'));link(a,'documents',r)
for i,(title,url) in enumerate([('Geometric Partition Entropy','https://pmc.ncbi.nlm.nih.gov/articles/PMC9601703/'),('VC growth functions','https://www.cs.ubc.ca/~dsuth/532D/26w1/notes/html/chap_vc.html'),('Complexity of null dynamical systems','https://arxiv.org/abs/2310.05353')],1):
    s=add(f'SRC-{i:03}','source',dict(title=title,url=url,verification='unverified',note='Lead retained from exploratory pilot; not a systematic search.'));link(q,'cites',s)
for id,contributor,role,desc in [('CON-001',H,'original_question','Initial association between Moser, entropy, equilibrium and life; subsequent question about information entropy.'),('CON-002',A,'derivation_and_methodology','Formalizations, suggested precedents, pilot experiment and implementation handoff.')]:
    c=add(id,'contribution',dict(contributor_id=contributor,role=role,description=desc,attribution_status='proposed',publication_consent='not_granted',origin='Conversation dated 2026-12-06; paraphrased; exact timestamp unavailable.'));link(c,'attributes',q)
v=add('REV-001','review',dict(status='open',review_type='self_critique_not_independent',severity='major',objection='Static entropy is not thermodynamic entropy or a viability measure; novelty unverified.',disposition='Require independent review and dynamic baseline comparison.'));link(v,'reviews',c3)
seed=dict(schema_version='0.2',workspace=dict(id=W,name='Observatory private pilot'),actors=[dict(id=H,kind='human',label='Original human contributor (identity unconfirmed)'),dict(id=A,kind='computational',label='ChatGPT computational assistance')],objects=objects,relations=relations)
(P/'seed.json').write_text(json.dumps(seed,indent=2,ensure_ascii=False)+'\n')
