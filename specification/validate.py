"""Reference schema/seed smoke tests, not production application or independent replication."""
import sqlite3, json, hashlib, csv, math
from pathlib import Path
P=Path(__file__).parent
s=json.loads((P/'seed.json').read_text()); w=s['workspace']['id']; db=sqlite3.connect(':memory:')
db.executescript((P/'schema.sql').read_text())
db.execute('INSERT INTO workspace VALUES(?,?)',(w,s['workspace']['name']))
for a in s['actors']: db.execute('INSERT INTO actor VALUES(?,?,?)',(a['id'],a['kind'],a['label']))
for o in s['objects']:
    db.execute('INSERT INTO object VALUES(?,?,?)',(o['id'],w,o['kind']))
    r=o['revision']; db.execute('INSERT INTO revision VALUES(?,?,?,?,?,?,?)',(r['id'],w,o['id'],r['version'],r['actor_id'],r['recorded_date'],json.dumps(r['body'])))
    if o['kind']=='artifact':
        b=r['body']; p=(P/b['path']).resolve(); assert p.is_relative_to(P.resolve()); assert hashlib.sha256(p.read_bytes()).hexdigest()==b['sha256']
for r in s['relations']: db.execute('INSERT INTO relation VALUES(?,?,?,?,?,?,?)',(r['id'],w,r['from_revision'],r['predicate'],r['to_revision'],r['actor_id'],r['recorded_date']))
assert db.execute('PRAGMA foreign_key_check').fetchall()==[]
assert db.execute('SELECT count(*) FROM current_revision').fetchone()[0]==len(s['objects'])
try:
    db.execute("UPDATE revision SET version=2 WHERE id='OBS-0001-v1'"); raise AssertionError('revision mutability')
except sqlite3.IntegrityError: pass
# Verify cross-tenant FK constraint in reference schema (not app authorization).
db.execute("INSERT INTO workspace VALUES('other','Other')")
try:
    db.execute("INSERT INTO relation VALUES('bad','other','OBS-0001-v1','contains','CL-001-v1','computational-assistant','2026-12-06')"); raise AssertionError('cross-tenant link')
except sqlite3.IntegrityError: pass
rows=list(csv.DictReader((P/'pilot/results.csv').open())); assert len(rows)==54
assert len({(r['n'],r['configuration'],r['seed']) for r in rows})==54
for r in rows:
    n=int(r['n']); R=1+math.comb(n,2)+math.comb(n,4)
    assert int(r['regions'])==R and 0<=float(r['h_area_bits'])<=math.log2(R)+1e-10
    assert math.isclose(float(r['entropy_deficit_bits']),math.log2(R)-float(r['h_area_bits']),abs_tol=1e-10)
for n,mode,expected in [(6,'spread',4.7954),(6,'clustered',0.0661),(10,'spread',7.5153),(10,'clustered',0.0954)]:
    a=[float(r['h_area_bits']) for r in rows if int(r['n'])==n and r['configuration']==mode]; assert len(a)==3 and abs(sum(a)/3-expected)<0.0001
print(f'PASS: {len(s["objects"])} objects/revisions, {len(s["relations"])} relations; artifact hashes; foreign keys; immutable revision update; cross-workspace relation rejected; 54 imported CSV rows and reported summaries.')
print('Not tested: production authorization, UI, deployment, independent reproduction, scientific novelty.')
