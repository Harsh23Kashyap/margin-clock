import json,random
from pathlib import Path
paths=[{'id':'C01','seed':None,'f0':[-1]+[1]*7,'flips':[1,2]}]
for index,seed in enumerate(range(91100,91131),2):
 rng=random.Random(seed);mask=rng.randrange(256);f0=[-1 if mask&(1<<i) else 1 for i in range(8)];flips=rng.sample(range(8),2);paths.append({'id':f'C{index:02d}','seed':seed,'f0':f0,'flips':flips})
for p in paths:
 state=p['f0'].copy();p['targets']=[state.copy()]
 for pos in p['flips']:state[pos]*=-1;p['targets'].append(state.copy())
assert len({json.dumps([p['targets'],p['flips']]) for p in paths})==32
Path('cohort.json').write_text(json.dumps(paths,indent=2)+'\n')
