import hashlib,json,sys
from fractions import Fraction as F
from pathlib import Path
ROOT=Path(__file__).resolve().parent
for n,h in json.loads((ROOT/'FREEZE.json').read_text()).items():assert hashlib.sha256((ROOT/n).read_bytes()).hexdigest()==h,n
cohort=json.loads((ROOT/'cohort.json').read_text());pairs=[(0,0),(0,1),(0,2),(1,2)];delta=F(1,8);taus=[F(1,4),F(1,2)];thresholds=[F(k,4) for k in range(-4,5)]
fields=['potential_implications','premised_implications','printed_eligible_implications','candidate_eligible_implications','printed_premised_implications','candidate_premised_implications','printed_false_implications','candidate_false_implications','oracle_settings','printed_reuse_eligible_settings','candidate_reuse_eligible_settings','printed_bad_reuse_settings','candidate_bad_reuse_settings','printed_bad_reuse_answers','candidate_bad_reuse_answers']
def empty():return {k:0 for k in fields}
def allowed(c,theta,tau):return [1] if c>=theta+tau else [0] if c<=theta-tau else [0,1]
results=[]
for case in cohort:
 correlations=[]
 for mask in range(256):
  phi=[-1 if mask&(1<<i) else 1 for i in range(8)]
  correlations.append([sum((F(x*y,8) for x,y in zip(phi,target)),F(0)) for target in case['targets']])
 rows=[]
 for old,new in pairs:
  age=new-old
  for tau in taus:
   printed=age<=tau/(2*delta);candidate=age<=tau/(4*delta);counts=empty();context=empty();first_bad=None;first_reuse=None
   for mask,corr in enumerate(correlations):
    a,b=corr[old],corr[new]
    for theta in thresholds:
     positive=b>=theta+tau;negative=b<=theta-tau
     bad_positive=positive and a<theta+tau/2;bad_negative=negative and a>theta-tau/2
     premise=int(positive)+int(negative);fail=int(bad_positive)+int(bad_negative)
     before=allowed(a,theta,tau/2);after=allowed(b,theta,tau);lost=[v for v in before if v not in after]
     increments={'potential_implications':2,'premised_implications':premise,'printed_eligible_implications':2*printed,'candidate_eligible_implications':2*candidate,'printed_premised_implications':premise*printed,'candidate_premised_implications':premise*candidate,'printed_false_implications':fail*printed,'candidate_false_implications':fail*candidate,'oracle_settings':1,'printed_reuse_eligible_settings':int(printed),'candidate_reuse_eligible_settings':int(candidate),'printed_bad_reuse_settings':int(bool(lost) and printed),'candidate_bad_reuse_settings':int(bool(lost) and candidate),'printed_bad_reuse_answers':len(lost)*printed,'candidate_bad_reuse_answers':len(lost)*candidate}
     for k,v in increments.items():
      counts[k]+=v
      if theta>=tau:context[k]+=v
     if printed and fail and first_bad is None:first_bad={'query':mask,'theta':str(theta),'old_correlation':str(a),'current_correlation':str(b),'branch':'positive' if bad_positive else 'negative'}
     if printed and lost and first_reuse is None:first_reuse={'query':mask,'theta':str(theta),'old_correlation':str(a),'current_correlation':str(b),'old_allowed':before,'current_allowed':after,'lost_answers':lost}
   rows.append({'old':old,'current':new,'age':age,'tau':str(tau),'delta':str(delta),'printed_certifies':printed,'candidate_certifies':candidate,'counts':counts,'context_counts':context,'first_false_implication':first_bad,'first_false_reuse':first_reuse})
 results.append({'id':case['id'],'correlations':[[str(v) for v in r] for r in correlations],'rows':rows})
summary={'cases':32,'points':8,'queries_per_case':256,'endpoint_pairs':4,'thresholds':9,'tolerances':2,'rows':256,'counts':{k:sum(r['counts'][k] for c in results for r in c['rows']) for k in fields},'context_counts':{k:sum(r['context_counts'][k] for c in results for r in c['rows']) for k in fields},'cases_with_printed_false_implications':sum(any(r['counts']['printed_false_implications'] for r in c['rows']) for c in results),'cases_with_candidate_false_implications':sum(any(r['counts']['candidate_false_implications'] for r in c['rows']) for c in results)}
folder=Path(sys.argv[1]);folder.mkdir(parents=True,exist_ok=False)
for name,value in [('cases.json',results),('summary.json',summary)]: (folder/name).write_text(json.dumps(value,indent=2)+'\n')
print(json.dumps(summary,indent=2))
