# Manager tools

Small commands the managers run often, kept here so that no manager's session files hold the only copy (OD-31). Written by App Manager 15 on 23 December 2026, from what it ran in SV5. They are aids: the rule each one serves stays in its home. Notion's two checks are in [GAPP-PF02](../pf-canon/GAPP-PF02-Manager-Practice-Rules.md), R11 and R12.

## Apply a Dev Manager report's words

The report's word section gives each pair as a heading, `**AY1a** — \`path\``, then two fenced blocks in a quotation: the old passage and the new one. Save this outside the checkout as `apply_words.py`, and run it at the repository's root: `python3 -I <path>/apply_words.py <report> AY1,AY3b`. It writes nothing unless every old passage occurs exactly once.

```python
import re, sys

report, want = sys.argv[1], tuple(sys.argv[2].split(","))
lines, i, pairs = open(report).read().split("\n"), 0, []
while i < len(lines):
    head = re.match(r"\*\*([A-Z]{2}\d+[a-z]?)\*\* — `([^`]+)`", lines[i])
    i += 1
    if not head:
        continue
    blocks, current = [], None
    while len(blocks) < 2:
        line = lines[i]
        i += 1
        text = line[2:] if line.startswith("> ") else line[1:]
        if line.startswith(">") and text == "```":
            if current is None:
                current = []
            else:
                blocks.append("\n".join(current))
                current = None
        elif current is not None:
            current.append(text)
    pairs.append((head[1], head[2], *blocks))
chosen = [p for p in pairs if p[0].startswith(want)]
texts = {}
for label, path, old, new in chosen:
    text = texts.setdefault(path, open(path).read())
    assert text.count(old) == 1, (label, text.count(old))
    texts[path] = text.replace(old, new)
for label, path, old, new in chosen:
    assert texts[path].count(new) == 1, (label, "new")
for path, text in texts.items():
    open(path, "w").write(text)
print(len(chosen), "of", len(pairs), [p[0] for p in chosen], sorted(texts))
```

**To show that a governing text is exactly what was approved:** export the read commit's `docs` to an empty folder outside the checkout, copy the report in, run the same command there, and compare the two files with `git diff --no-index --word-diff`.

## Fill a prompt from its committed file

PF02-R44. The pasted text is this command's output, after the prompt's start gate was run against the live branch:

```bash
N=<the full SHA of the commit that holds the prompt>; F=docs/ephemeral/<prompt>.md
git show $N:$F | python3 -I -c "import sys; t=sys.stdin.read().split('\n---\n',1)[1].strip().replace('<START_SHA>','$N').replace('<PROMPT_SHA>','$N'); assert '_SHA>' not in t; print(t)"
```

## Read a run from its logs

`gh api` is the route App Manager 15's environment gave (OD-83: use your own session's). `$D` is an empty scratch folder.

```bash
A=repos/amthorn78/glow-dating-app/actions; RUN=<run id>
gh api $A/runs/$RUN --jq '[.event,.head_sha,.run_attempt,.conclusion]|@tsv'
gh api "$A/runs/$RUN/jobs?per_page=50" --jq '.jobs[]|[.id,.name,.conclusion]|@tsv' > $D/jobs.tsv; cut -f3 $D/jobs.tsv | sort | uniq -c
cut -f1 $D/jobs.tsv | xargs -P8 -I{} sh -c "gh api $A/jobs/{}/logs > $D/{}.txt"
cat $D/*.txt | grep -hoE 'Ran [0-9]+ tests|[A-Z]+ VERDICT: [A-Z]+|== VERDICT: .*|[a-z]+ (secret|value) scan: [a-z]+|ROW LOCKS \(D14\): [A-Z]+|Z Application checks passed' | sort | uniq -c
```

## Verify a session's code

- **Clean copies:** `git archive <head> | tar -x -C <empty folder>`, never the checkout. Each package has a virtual environment of its own from its lock, made with `pip install --require-hashes`, outside the checkout. Every command runs under `env -i` with only its own variables.
- **The API's suite** runs in about 40 seconds as four processes, each with a quarter of `tests/test_*.py` as module names; the proof's as two. Add the counts of `Ran N tests` and compare them with the report's.
- **Reversals of the manager's own:** in a copy for each, replace one passage that occurs exactly once, run the test modules it should break, and read which test fails. One that no test catches is a finding (App Manager 15 found one in SV5 B-C1 that way).
