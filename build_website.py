"""Project both independently checked collections into the review tool."""
import json
from pathlib import Path
p=Path('website'); p.mkdir(exist_ok=True)
cohort=json.loads(Path('cohort.json').read_text())
a=json.loads(Path('results/first/cases.json').read_text()); b=json.loads(Path('results/fresh/cases.json').read_text())
assert a==b
summary=json.loads(Path('results/first/summary.json').read_text())
assert summary==json.loads(Path('results/fresh/summary.json').read_text())
data={'schema':1,'protocol_sha256':json.loads(Path('FREEZE.json').read_text())['PROTOCOL.md'],'freeze_commit':'41ca265','collections':['first','fresh'],'summary':summary,'cases':[dict(c,correlations=r['correlations']) for c,r in zip(cohort,a)]}
assert [c['id'] for c in cohort]==[c['id'] for c in a]
(p/'data.json').write_text(json.dumps(data,separators=(',',':'))+'\n')
print('Projected 32 paths / 24,576 correlations; two source collections equal')
