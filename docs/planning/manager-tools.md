# Manager tools

Small commands the managers run often, kept here so that no manager's session files hold the only copy (OD-31). Written by App Manager 15 on 23 December 2026, from what it ran in SV5; App Manager 16 added the records check and the script for the offline suites on 25 December 2026. They are aids: the rule each one serves stays in its home. Notion's two checks are in [GAPP-PF02](../pf-canon/GAPP-PF02-Manager-Practice-Rules.md), R11 and R12.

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

## Count the figures of a scorer's text first

PF02-R53. Four of these texts went out with a figure that nobody had counted (AM18-24, AM18-27, AM18-32, AM19-01). Save this outside the checkout as `figures.py`, write one line for each number of the text into a file, from the output that counted it, and send the text by the same command: `python3 -I figures.py action.txt figures.txt && python3 -I <the skill's folder>/scripts/score_v9.py …`. It knows that a figure has a line, and not that the line is right.

```python
# usage: figures.py <action text> <figures file>: one line for each number of the text, "<number> | what it counts | the output that counted it".
import re, sys
WORDS = "one two three four five six seven eight nine ten eleven twelve thirteen fourteen fifteen sixteen seventeen eighteen nineteen twenty thirty forty fifty hundred first second third fourth fifth".split()
text = open(sys.argv[1]).read().lower()
found = re.findall(r"\d[\d,.]*\d|\d|\b(?:" + "|".join(WORDS) + r")\b", text)
lines = [[part.strip() for part in line.split("|")] for line in open(sys.argv[2]) if line.strip()]
given = [line[0].lower() for line in lines if len(line) == 3 and all(line)]
missing = [each for each in found if found.count(each) > given.count(each)]
print(len(found), "numbers;", "each has its count" if not missing else f"NOT COUNTED: {sorted(set(missing))}")
sys.exit(bool(missing))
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
- **The API's suite and the proof's** run together in about 70 seconds, in seven processes. Save this outside the checkout as `suites.sh`, with the two virtual environments beside it as `venvs/api` and `venvs/proof`, and run `bash suites.sh <tree> <empty folder>`. Add the counts of `Ran N tests` and compare them with the report's.

```bash
T=$1; O=$2; S=$(cd "$(dirname "$0")" && pwd)
E="env -i PATH=$HOME/.local/bin:/usr/bin:/bin HOME=$HOME LANG=C.UTF-8 GLOW_ENV=test PYTHONDONTWRITEBYTECODE=1"
part() {  # name, parts, command
  local name=$1 n=$2 i j m; shift 2; m=($(ls tests/test_*.py | sed 's/\.py$//; s/\//./'))
  for i in $(seq 0 $((n - 1))); do
    local mine=(); for j in "${!m[@]}"; do [ $((j % n)) = $i ] && mine+=("${m[$j]}"); done
    $E "$@" "${mine[@]}" > "$O/$name$i.txt" 2>&1 &
  done
}
cd "$T/services/api" && part api 4 "$S/venvs/api/bin/python" manage.py test
cd "$T/proofs/postgres-ordering" && part proof 3 "$S/venvs/proof/bin/python" -m unittest
wait
for f in "$O"/*.txt; do echo "$(basename "$f"): $(grep -E '^Ran|^OK|^FAILED' "$f" | tr '\n' ' ')"; done
grep -hE '^(FAIL|ERROR):' "$O"/*.txt | sort | uniq -c
```

- **Reversals of the manager's own:** in a copy for each, replace one passage that occurs exactly once, run the test modules it should break, and read which test fails. One that no test catches is a finding (App Manager 15 found one in SV5 B-C1 that way).

- **The rendered suite,** split into parts that run side by side, one port each. A second configuration in the copy, never committed, takes the browser that is there: it spreads `playwright.config.ts`, and sets `use.launchOptions.executablePath` to `/opt/pw-browsers/chromium`, its own port in `baseURL` and in the web server's command and address, and its own `outputDir`. Each part has a `TMPDIR` of its own. Run it with `--trace off`. CI's run stays the run of record.
- **Random sequences** for code that keeps state through failures: AC1-B's is in [the C2 trial](https://github.com/amthorn78/glow-dating-app/blob/046d58173c132ae5826bb89564f41b2785f6eacc/docs/ephemeral/2026-12-26-ac1-b-c2-trial.md) until that file is pruned. For pages with a second phone, the stricter measure is in [the C4 trial](https://github.com/amthorn78/glow-dating-app/blob/e74d3769449fdcc54bcdfe4695d06cc82fca7f1e/docs/ephemeral/2026-12-28-ac2-b-c4-trial.md).

## Check a records batch

Save it outside the checkout, and run it at the repository's root with `python3 -I` before each records commit. It lists the relative links that lead nowhere (17 old ones stand), each mistake that [GAPP-PF02](../pf-canon/GAPP-PF02-Manager-Practice-Rules.md) places nowhere (PF02-R69; none is expected), and each count in its section 6 that differs from its list. Then `git diff --check`, and the handoff's size, under 5,000 bytes.

```python
import os, re, subprocess

names = subprocess.run(["git", "ls-files", "-co", "--exclude-standard", "*.md"], capture_output=True, text=True).stdout.split("\n")
broken = 0
for name in filter(os.path.exists, names):
    text = re.sub(r"`{3}.*?`{3}", "", open(name, errors="replace").read(), flags=re.S)
    for link in re.findall(r"\]\((?!https?:|mailto:|#)([^)\s]+)\)", text):
        if not os.path.exists(os.path.normpath(os.path.join(os.path.dirname(name), link.split("#")[0]))):
            broken += 1
            print("BROKEN", name, link)
print("broken links", broken)
ids = re.findall(r"^\| (AM\d+-\d+) \|", open("docs/continuity/manager-mistakes.md").read(), re.M)
canon = open("docs/pf-canon/GAPP-PF02-Manager-Practice-Rules.md").read()
body = canon[: canon.index("## 9. Revision history")]
print(len(ids), "mistakes; placed nowhere:", [i for i in ids if not re.search(re.escape(i) + r"\b", body)])
for row in canon[canon.index("## 6") : canon.index("## 7")].split("\n"):
    cells = re.match(r"\| (.+?) \| (\d+) \| (.+?) \|", row)
    if cells and int(cells[2]) != len(re.findall(r"AM\d+-\d+", cells[3])):
        print("COUNT", cells[1])
```

## Read back Notion's standing lines

PF02-R11. A fetch of Implementation Control is too long to show, and its result is saved to a file. This prints the lines that say today's state, from that file; with the owner register's file after it, it compares the register's rows with the repository's. Run it at the repository's root. After each write, count the new and the old commit in the same file too.

```python
# usage: standing.py <control fetch file> [register fetch file]: prints every standing line's state of today.
import json,re,sys
a=json.load(open(sys.argv[1]))["text"]
i=a.index("## Current status"); print("LEAD",a[i:i+110].split("\n")[0])
j=a.index("What comes next, in order"); print("NEXT",a[j:j+420].replace("\n"," | "))
for l in a.split("\n"):
    if l.startswith("- <b>Phase:</b>"): print("PHASE",l[-420:])
    if l.startswith("- <b>Next items</b>"): k=l.index("is current"); print("ITEMS",l[k-90:k+330])
    if l.startswith("- <b>Main</b>"): print("MAIN",l[:160])
    if l.startswith("- <b>Branches</b>"): print("BRANCHES",l[:420])
    if l.startswith("- <b>Mistakes log"): k=l.index("The newest"); print("LOG",l[k-30:k+90])
for p in(r"Last matched.{0,220}",r"holds OD-01 to OD-\d+",r"new labels start at [A-Z]{2}[^<]{0,20}",r"since then, at <code>\w+</code>",r"register goes to OD-\d+, PF01 is at [\d.]+"):
    m=re.search(p,a); print("*",m.group() if m else "NONE "+p)
if len(sys.argv)>2:
    r=json.load(open(sys.argv[2]))["text"]; rows=re.findall(r"^\| (OD-\d+) \|",r,re.M); repo=re.findall(r"^\| (OD-\d+) \|",open("docs/continuity/owner-directions.md").read(),re.M)
    print("REGISTER",len(rows),len(repo),rows==repo)
```

## Prune an item's prompts at its merge

The manager workflow, step 7. It deletes the ephemeral files whose own deletion condition names the merge, and pins every link to them at the merge commit. Save it outside the checkout, set the first two lines, and run it at the repository's root with `python3 -I`; then the records check above, which shows a link that was missed. A file whose condition it does not find is named and kept, and is read by hand.

```python
MERGE = "<the full SHA of the merge commit>"
CONDITION = r"prune after (AC2-C's pull request merges|(PR|pull request )81 merges)"
import glob, os, re, subprocess

gone = []
for path in sorted(glob.glob("docs/ephemeral/20*.md")):
    header = open(path).read().split("\n---\n")[0]
    if re.search(CONDITION, header):
        gone.append(os.path.basename(path))
print(len(gone), *gone, sep="\n")
subprocess.run(["git", "rm", "-q", *("docs/ephemeral/" + name for name in gone)], check=True)
link = re.compile(r"\]\((?:\.\./)*(?:docs/)?(?:ephemeral/)?(" + "|".join(map(re.escape, gone)) + r")(#[^)]*)?\)")
for path in subprocess.run(["git", "ls-files", "*.md"], capture_output=True, text=True, check=True).stdout.split("\n"):
    if path and os.path.exists(path):
        text = open(path).read()
        new, count = link.subn(lambda m: f"](https://github.com/amthorn78/glow-dating-app/blob/{MERGE}/docs/ephemeral/{m[1]}{m[2] or ''})", text)
        if count:
            open(path, "w").write(new)
            print(count, path)
```
