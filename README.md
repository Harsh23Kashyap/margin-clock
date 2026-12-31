# Margin Clock

An exact eight-point query-cache review tool related to Kanade, Valiant and Wortman Vaughan’s [Evolution with Drifting Targets](https://people.seas.harvard.edu/~valiant/COLT2010.pdf) (2010).

[Open the review desk](https://harsh23kashyap.github.io/margin-clock/)

The constructed example changes correlation from 3/4 to 1/2 in one round. At threshold 3/4 and tolerance 1/4, a possible old oracle answer of 1 is no longer valid. The inspected Lemma 10 window admits that age; the elementary half-margin bound asks for a refresh. This is a local ±1-normalization diagnostic, not an author-confirmed correction or a refutation of the paper’s main theorem.

The frozen finite suite has 32 authored paths and all 256 Boolean queries. The printed window has 20,480 false implications among 393,472 eligible cases. The half-margin window has 0 among 213,184. **Eligibility differs.** The 32 paths are not independent datasets; many enumeration totals repeat under symmetry. An anticipated witness was recorded before execution. Read [FINDINGS.md](FINDINGS.md) for the argument and limitations.

## Reproduce

Python 3.10+; standard library only. From the repository root:

```sh
python3 check.py
python3 check.py results/first
python3 check.py results/fresh
python3 check_website.py
python3 -m http.server 8000 --directory website
```

The collector can produce a new output directory:

```sh
python3 collect.py /tmp/margin-clock-reproduction
python3 check.py /tmp/margin-clock-reproduction
```

Do not overwrite the first or fresh evidence. `FREEZE.json` retains the original six scientific file hashes; `verify_release.py` checks those seals, both collections and every projected correlation. The website is static, with no backend or model dependency.

## Use

Choose a target path, endpoint pair, threshold and tolerance. Toggle the eight query signs. The desk shows exact correlations, possible old/current oracle-answer sets and both age decisions. Review notes are personal browser-local text; exported JSON includes the selected inputs, scientific values and protocol hash. Possible oracle answers are not observed model outputs.

`PROTOCOL.md`, `SOURCE_VERSION.json`, `PAPER_READ_LEDGER.md` and the two saved collections document the study. `QA.md` records browser checks and manual gaps. The primary 23-page paper was fully read; other versions were consulted for targeted lemma corroboration only. Original PDFs are linked, not redistributed. All author attribution remains with the source authors.

Independent project by Harsh Kashyap. No affiliation, author endorsement or advising availability is implied.
