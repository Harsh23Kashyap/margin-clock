"""Integer-normalized independent checker; imports no collector or fraction logic."""
import hashlib,json,math,random,sys
from pathlib import Path
ROOT=Path(__file__).resolve().parent
cohort=json.loads((ROOT/'cohort.json').read_text());assert len(cohort)==32 and len({c['id'] for c in cohort})==32
for i,c in enumerate(cohort):
 assert c['id']==f'C{i+1:02d}' and len(c['targets'])==3 and all(len(t)==8 and set(t)<= {-1,1} for t in c['targets'])
 assert len(set(c['flips']))==2 and c['targets'][0]==c['f0']
 for t in [1,2]:assert [j for j in range(8) if c['targets'][t][j]!=c['targets'][t-1][j]]==[c['flips'][t-1]]
 if i==0:assert c['f0']==[-1]+[1]*7 and c['flips']==[1,2]
 else:
  assert c['seed']==91099+i;rng=random.Random(c['seed']);v=rng.randrange(256);assert c['f0']==[1-2*((v>>j)&1) for j in range(8)] and c['flips']==rng.sample(range(8),2)
assert len({json.dumps(c['targets']) for c in cohort})==32
if len(sys.argv)==1:print('All32fixed paths,96Boolean tables and64single-point flips preflight passed.');raise SystemExit(0)
folder=Path(sys.argv[1]);cases=json.loads((folder/'cases.json').read_text());summary=json.loads((folder/'summary.json').read_text());assert len(cases)==32
names=['potential_implications','premised_implications','printed_eligible_implications','candidate_eligible_implications','printed_premised_implications','candidate_premised_implications','printed_false_implications','candidate_false_implications','oracle_settings','printed_reuse_eligible_settings','candidate_reuse_eligible_settings','printed_bad_reuse_settings','candidate_bad_reuse_settings','printed_bad_reuse_answers','candidate_bad_reuse_answers']
def text(n):
 g=math.gcd(abs(n),8);return str(n//8) if n%8==0 else f'{n//g}/{8//g}'
def valid(c,threshold,tolerance):
 if c>=threshold+tolerance:return {1}
 if c<=threshold-tolerance:return {0}
 return {0,1}
totals={k:0 for k in names};ctx={k:0 for k in names};fail_cases=repair_fail_cases=0
for source,saved in zip(cohort,cases):
 assert saved['id']==source['id'] and len(saved['correlations'])==256 and len(saved['rows'])==8
 values=[]
 for q in range(256):
  signs=[1 if not(q>>p&1) else -1 for p in range(8)]
  v=[sum(signs[j]*target[j] for j in range(8)) for target in source['targets']];values.append(v);assert saved['correlations'][q]==[text(n) for n in v]
 ci=0;case_bad=case_repaired_bad=False
 for older,newer in [(0,0),(0,1),(0,2),(1,2)]:
  for tol in [2,4]:
   row=saved['rows'][ci];ci+=1;age=newer-older;assert (row['old'],row['current'],row['age'],row['tau'],row['delta'])==(older,newer,age,text(tol),'1/8')
   # All quantities now have denominator8. Delta numerator1, so these are exact cross-products.
   paper=2*age<=tol;repair=4*age<=tol;assert row['printed_certifies']==paper and row['candidate_certifies']==repair
   counts={k:0 for k in names};context={k:0 for k in names};first_implication=first_transfer=None
   for q in range(256):
    before,after=values[q][older],values[q][newer]
    for threshold in range(-8,9,2):
     p=after>=threshold+tol;n=after<=threshold-tol;badp=p and 2*before<2*threshold+tol;badn=n and 2*before>2*threshold-tol
     before_set=valid(2*before,2*threshold,tol);after_set=valid(after,threshold,tol);removed=sorted(before_set-after_set)
     increments=[2,int(p)+int(n),2*paper,2*repair,(int(p)+int(n))*paper,(int(p)+int(n))*repair,(int(badp)+int(badn))*paper,(int(badp)+int(badn))*repair,1,int(paper),int(repair),int(bool(removed) and paper),int(bool(removed) and repair),len(removed)*paper,len(removed)*repair]
     for name,value in zip(names,increments):
      counts[name]+=value
      if threshold>=tol:context[name]+=value
     if paper and (badp or badn) and first_implication is None:first_implication={'query':q,'theta':text(threshold),'old_correlation':text(before),'current_correlation':text(after),'branch':'positive' if badp else 'negative'}
     if paper and removed and first_transfer is None:first_transfer={'query':q,'theta':text(threshold),'old_correlation':text(before),'current_correlation':text(after),'old_allowed':sorted(before_set),'current_allowed':sorted(after_set),'lost_answers':removed}
   assert row['counts']==counts and row['context_counts']==context and row['first_false_implication']==first_implication and row['first_false_reuse']==first_transfer
   for name in names:totals[name]+=counts[name];ctx[name]+=context[name]
   case_bad|=bool(counts['printed_false_implications']);case_repaired_bad|=bool(counts['candidate_false_implications'])
 fail_cases+=case_bad;repair_fail_cases+=case_repaired_bad
assert summary=={'cases':32,'points':8,'queries_per_case':256,'endpoint_pairs':4,'thresholds':9,'tolerances':2,'rows':256,'counts':totals,'context_counts':ctx,'cases_with_printed_false_implications':fail_cases,'cases_with_candidate_false_implications':repair_fail_cases}
assert totals['potential_implications']==1179648
print('Independent24,576lookupfractions,all1,179,648potentialimplications,oracletransfers,witnesses andsummaries passed.')
