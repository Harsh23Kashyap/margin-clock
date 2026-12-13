# Margin Clock: exact local freshness-window findings

Status: complete local mathematical diagnostic, independently checked and repeated. Interactive review desk implemented, locally checked and published. Scientific findings below are unchanged; publication and native-check limits are recorded separately. No author-confirmed correction or refutation of the main paper result is claimed.

## Narrow finding

The printed local age condition in Lemma 10 of the inspected source version admits false margin-transfer implications under its stated ±1 target normalization. The elementary half-margin condition with denominator 4 instead of 2 had no failures in the registered finite suite. It certifies fewer stale settings and must not be presented as an equal-coverage accuracy improvement.

The experiment was targeted by reading the proof: an anticipated small witness was recorded before code execution. This is not a blind discovery or a population benchmark.

| Exact registered-suite quantity | Printed window | Half-margin bound |
|---|---:|---:|
| Eligible potential implications | 1,032,192 | 589,824 |
| Eligible implications whose premise holds | 393,472 | 213,184 |
| False implications among those | 20,480 | 0 |
| Eligible oracle-reuse settings | 516,096 | 294,912 |
| Settings losing a formerly allowed answer | 20,480 | 0 |

All 1,179,648 potential positive/negative implications were retained, including untriggered premises and uncertified ages. The suite has 32 authored eight-point target paths, all 256 Boolean query functions, four endpoint pairs, nine thresholds and two tolerances. This is not an exhaustive test of real-valued query functions or arbitrary target distributions. These32paths are not32independent validation datasets: full Boolean-query enumeration makes many totals equivalent under sign changes and point permutations. A single valid counterexample and the normalization argument carry the local claim; large enumeration counts are an audit ledger, not extra independent evidence.

In the paper's additional query-context subset, theta >= tau, the printed window has 6,688 false implications among 170,016 eligible premised implications; the shorter condition has 0 among 90,272. Corresponding false valid-answer reuse counts are 6,688 versus 0, with different eligibility counts (196,608 versus 106,496 settings). No denominator is silently shared.

## Constructed exact witness

Uniform distribution over eight points; query phi is +1 at every point. Old target is negative at point 0 only, giving correlation 3/4. Current target additionally flips point 1, giving correlation 1/2. Age is one round and per-round disagreement Delta is 1/8. Set theta = 3/4 and tau = 1/4.

- Printed window: tau/(2 Delta) = 1 round, so the condition admits this age.
- Current correlation 1/2 <= theta - tau = 1/2.
- The claimed old-correlation conclusion would be old <= theta - tau/2 = 5/8.
- Actual old correlation is 3/4 > 5/8, so the negative implication fails.

The same construction gives an operational reuse example. With old tolerance tau/2 = 1/8, old correlation 3/4 permits either oracle answer. Answer 1 is therefore a possible valid cached answer, not an observed model output. At the current correlation 1/2 and tolerance tau = 1/4, the oracle must answer 0. The printed window can permit reusing an answer that is now invalid. The shorter window is half a round and requests a refresh at age one.

## Why the factor matters

For Boolean targets in {-1,+1}, a disagreement changes a target value by 2. With |phi| <= 1,

`|E[phi f_i] - E[phi f_j]| <= 2 |i-j| Delta`.

To reserve half of a margin tau, require `2 |i-j| Delta <= tau/2`, hence `|i-j| <= tau/(4 Delta)`. This is the ordinary triangle-inequality argument, not a new general learning theorem. Appendix A.3 of the same source explicitly keeps the factor 2, while the inspected A.4 line bounds the target-value difference by a single disagreement probability.

The source's broader construction uses its own conservative global parameters. No full downstream theorem audit was performed, and this local counterexample does not establish that its main evolvability result or algorithms fail.

## Evidence and reading

Prospective scientific freeze: 41ca265. First complete outputs preserved at 3c48546 before the unchanged fresh collection. `results/reproduction-proof.json` binds the two byte-identical scientific JSON files.

Collector uses Fraction averages over complete eight-point truth tables. Independent checker uses integer dot-product numerators and cross-multiplied inequalities, imports no collector, and checks all 24,576 saved query/time correlations, all potential implications, valid-answer transfers, deterministic first witnesses, and both full/context summaries. No empirical threshold fitting, sampled model judgments, paid API or GPU.

Primary: Kanade, Valiant and Vaughan, [Evolution with Drifting Targets](https://people.seas.harvard.edu/~valiant/COLT2010.pdf), 23 pages, all text/references/Appendices A.1–A.11 read. Primary PDF SHA f124c3cb88011aeb6249dfa1d829418dab9bf2d07ddc1018456e21b37d985e41. Rendered pages 3, 8, 9 and 16 inspected. Official conference and arXiv targeted lemma/proof excerpts show the same local constants; those other versions were not independently fully reread. A targeted search did not return an erratum, which is not proof that none exists.

## Application

A finite-domain query-cache review desk: source truth tables, query-sign controls, registered old/current times, exact theta/tau values, saved correlations, permitted-answer sets and printed versus half-margin age decisions. It exports a source-bound personal memo. It labels the default as a constructed worst-case illustration and distinguish possible oracle answers from observed model output. No live inference, biological claim or arbitrary-input certification.

No original PDFs or author prose are redistributed. No outreach or connected Gmail use.
