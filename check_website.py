"""Check every projected correlation against integer truth-table arithmetic."""
import hashlib,json
from pathlib import Path
for path,expected in json.loads(Path('FREEZE.json').read_text()).items():
 assert hashlib.sha256(Path(path).read_bytes()).hexdigest()==expected,path
w=json.loads(Path('website/data.json').read_text())
s=json.loads(Path('cohort.json').read_text())
assert w['summary']==json.loads(Path('results/first/summary.json').read_text())==json.loads(Path('results/fresh/summary.json').read_text())
n=0
for c,original in zip(w['cases'],s):
 assert {k:c[k] for k in original}==original
 assert len(c['correlations'])==256
 for mask,row in enumerate(c['correlations']):
  for target,v in zip(c['targets'],row):
   parts=v.split('/'); num=int(parts[0]); den=int(parts[1]) if len(parts)==2 else 1
   dot=sum((-1 if mask>>i&1 else 1)*label for i,label in enumerate(target))
   assert dot*den==8*num
   n+=1
assert n==24576 and len(w['cases'])==32
assert w['protocol_sha256']==hashlib.sha256(Path('PROTOCOL.md').read_bytes()).hexdigest()
print(json.dumps({'status':'pass','independently_recomputed_lookup_fractions':n,'sealed_files':6,'collections_equal':True}))
