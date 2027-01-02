# Glow Dating App — Manager Practice Rules

**Identity:** GAPP-PF02 · **Revision:** 1.10 · **Recorded:** 23 December 2026
**Scope:** the managers' practice in this application's manual relay. It does not govern the Glow HD engine or its canon.
**Source:** the [managers' mistakes log](../continuity/manager-mistakes.md) at commit `553d9ed96bf3fb32e57e3ecf59d759eb3bcadf53`, from AM2-01 to AM11-29: 167 entries. Entries added after that commit are folded in under "Maintenance" below.
**Folded in to:** AM21-52 (PF02-R69: this line names the log's last entry).

## 1. Purpose and authority

- PF02 is the canonical home of the managers' standing practice rules that the mistakes log's preventions set.
- The log stays the dated record of what happened (OD-11). It is evidence, not authority, and the managers keep writing to it.
- A rule that another governing home already states (root `AGENTS.md` or `CLAUDE.md`, the [manager workflow](../planning/manager-workflow.md), the [Dev Manager charter](../planning/dev-manager.md), the [CI policy](../operations/ci-and-branch-policy.md) or the [owner-direction register](../continuity/owner-directions.md)) is cited there by section, with a one-line gist. PF02 does not restate it (PF00: never create a second editable authority by copying). The [next-manager start procedure](../planning/start-prompts/next-manager.md), which every manager runs at its start, is cited the same way.
- Where PF02 and a governing home differ, the governing home wins until the Dev Manager rules and the difference is corrected.
- PF02 holds a rule only where no governing home states it, or where it adds a check or a case to a rule a home states. Its "Home" line says which.

## 2. How to use it

- A manager reads PF02 at its start, after the current handoff and before the mistakes log. The next-manager start procedure's reading list (step 3), the manager workflow's "Mistakes log" paragraph and the mistakes log's head route a manager here (DM-76).
- A prompt, a consultation, a record or a message may cite a rule by its ID, such as PF02-R01.
- Each rule has a check: the command, field or read-back that shows it was followed.

## 3. Reading a rule

Each rule gives:

- **Rule:** one or two imperative sentences. For a rule a governing home holds, the gist only, marked "cited".
- **Check:** what shows it was followed.
- **Sources:** the log entries that set or tightened it.
- **Changed:** where a later entry tightened or replaced an earlier form, what changed. PF02 states the later form.
- **Home:** "PF02", or the governing section it points to. "PF02, adding to …" means the home states the core and PF02 holds the named addition.

## 4. The rules

### 4.1 Times and clocks

#### PF02-R01 — A time comes from the clock, read before the write

- **Rule:** Every time written into a record, the handoff or a Notion page comes from a clock reading. A scorer request's send time is the one the scoring skill prints in its reading ("Sent …"), never typed. In a shell command, take it from `date -u` through a variable inside the same command that writes it. In a tool call (a Notion or GitHub write), take it from a clock read in an earlier call whose output the write uses. Never type a time, write it from memory, or read the clock in a call sent in parallel with the write.
- **Check:** the clock's printed line comes before the write and equals the time written; the read-back shows the same time.
- **Sources:** AM2-05, AM9-04, AM10-17, AM10-18, AM11-03, AM11-07, AM11-25, AM12-04, AM12-11, AM12-19, AM12-20, AM12-23, AM12-28, AM17-20, AM18-14, AM19-18, AM20-12.
- **Changed:** AM9-04 had the records script take the time as an argument. AM10-17 and AM10-18 moved the clock into the writing command, with no typed time. AM11-25 extended the rule to tool writes and excluded a clock read sent alongside the write. AM2-05's own step, printing the UTC time beside each scorer request, is now done by the scoring skill, which prints the send time in its reading (DM-76).
- **Home:** PF02.

### 4.2 Standing lines, revision numbers and supersession sweeps

#### PF02-R02 — Run the supersession sweep before each records commit

- **Rule (cited):** before each records commit, search the repository and Notion's standing lines for the wording, revision numbers and links a batch replaces, and at a status change read each changed document's status lines, headline first.
- **Check:** the searches run return no living document that still treats the old state as current.
- **Sources:** AM3-08, AM3-10, AM3-22, AM5-10, AM5-13, AM5-22, AM11-11, AM12-07, AM12-32, AM16-23, AM18-06, AM18-18, AM18-37, AM18-46, AM20-26.
- **Home:** the manager workflow, step 5, "Supersession sweep".

#### PF02-R03 — Search for a replaced thing by every name it has

- **Rule:** The sweep's search terms include, besides the old phrase: a met condition's own words ("conditional on", "pending", "until"); a replaced setting's name and its state in plain words; a replaced design's own words (such as "keyed"); and, for a new rule, the action it forbids under every name it goes by (for OD-58: re-run, rerun, delete, "goes to Nathan"). The search covers `docs`, `.github`, code comments and every governing text, not only the brief or the line being replaced. They include a role holder's name when a manager or Dev Manager changes, in every brief's status line. For a claim found false, or a stale sentence a session reports in one place, they include the claim's own words, searched in every docstring and document before that place is treated as the only one.
- **Check:** the batch's record or commit lists each term searched; no living document matches.
- **Sources:** AM3-22, AM9-12, AM10-09, AM11-14, AM13-12, AM14-01, AM14-06, AM15-02, AM16-21, AM17-23.
- **Changed:** 1.9 added the role holder's name and the false claim's words.
- **Home:** PF02, adding to the manager workflow, step 5, "Supersession sweep".

#### PF02-R04 — Counts, lists and placeholders follow the change

- **Rule:** When a change alters a count or a list (application jobs, cases, routes), grep every record for the old figure and the list's other names, the manager's own governing sentences included (the CI policy, the P11 plan's entry, the handoff), and correct each before the integration commit. When a run of record or a result lands, search each record that names the item for its placeholder ("none yet", "not claimed", "pending").
- **Check:** a grep for the old figure and for each placeholder returns no living document.
- **Sources:** AM4-07, AM11-15, AM11-26, AM11-33, AM12-30, AM12-45.
- **Home:** PF02.

#### PF02-R05 — Every listed branch head moves with the batch

- **Rule:** A batch that integrates or merges a branch, or moves a branch's head, lists the remote branches (`git ls-remote origin`) and updates every line of the handoff's branch list that names a head in the same commit as the merge's records, and Notion's Branches bullet in that batch's sync, before the batch is pushed. It checks every line of the list, not only the new branch's. A batch that moves the handoff's waiting checkpoint lists them too, and reads the clock with the listing.
- **Check:** each head the handoff and Notion name equals `git ls-remote`'s output at the batch's commit.
- **Sources:** AM3-15, AM7-07, AM11-12, AM11-20, AM12-35, AM12-40, AM20-31.
- **Home:** PF02.

#### PF02-R06 — A title and the sentence an answer settles are status lines

- **Rule:** When a handoff's state changes, the sweep reads its title. When an answer is recorded beneath a sentence (a question, a "put to Nathan", a "decided before then"), the sentence it answers is revised in the same edit.
- **Check:** the title and the answered sentence agree with the new state.
- **Sources:** AM11-19.
- **Home:** PF02, adding to the manager workflow, step 5, "Supersession sweep".

#### PF02-R07 — The handoff stays under 5 KB, checked at every commit

- **Rule:** Every commit that changes the current handoff prints its byte count (`wc -c docs/continuity/current-handoff.md`) before the commit. At 5,000 bytes or more, that commit cuts it: history goes to the brief or the evidence record, follow-ups to their owning home.
- **Check:** the printed count for each such commit is under 5,000. The command that commits stops on it (`[ $(wc -c < docs/continuity/current-handoff.md) -lt 5000 ] && git commit …`).
- **Sources:** AM8-12, AM11-04, AM11-27, AM19-07, AM20-15.
- **Home:** PF02 for the check. The limit is the documentation map's ([`docs/README.md`](../README.md), "One home per fact") and the manager workflow's, step 5, "Batching records".

### 4.3 Notion syncs and read-backs

#### PF02-R08 — Run the Notion write checklist on every write

- **Rule (cited):** no bare filename with an extension, a literal `$` escaped, rows-mode filters in a group, every write read back, a status change carried to every property and page body with an old-wording query over every property (links included), and a search by Work ID before a row is created.
- **Check:** as the checklist states; the read-back.
- **Sources:** AM2-11, AM3-01, AM3-04, AM5-02, AM5-03, AM5-07, AM5-11, AM13-13.
- **Changed:** AM5-02's own prevention concerned the pick column; Nathan's pick is no longer recorded (OD-53, D1), so only the general rule it fed stands.
- **Home:** the manager workflow, "Writing to Notion: a checklist".

#### PF02-R09 — Edit Notion from what was fetched

- **Rule:** Match an update's text, link markup included, exactly as the fetch returned it. Read the sections around a passage before writing a statement about them. When editing a row, read every text property of that row, not only the one being fixed. A row added to a table on a Notion page takes that table's own columns, as the fetch shows them, never those of the repository's copy of the table. The text an update matches holds enough of its context to show that it is the current entry, and not a dated one in the same bullet.
- **Check:** a fetch of the page or row precedes each update; the read-back shows every text property consistent, and a new table row with one cell under each of the table's headers.
- **Sources:** AM2-11, AM3-23, AM12-14, AM12-38, AM13-22, AM19-19.
- **Changed:** AM12-14 added the new table row: DM-83's row on the Dev Manager page was written with the review log's seven cells, under six headers, and its read-back checked only that the row existed.
- **Home:** PF02.

#### PF02-R10 — Write a property and its page body together

- **Rule (cited):** fetch the whole Notion page, write a property and the body together, and read both back.
- **Check:** the read-back shows both.
- **Sources:** AM5-09, AM8-07.
- **Home:** the manager workflow, "Claims: a checklist".

#### PF02-R11 — Read back every standing line of the page

- **Rule:** Each Notion sync ends by fetching the whole Implementation Control page and checking every standing line, by name, against the handoff at the batch's commit: the status lead; each status bullet (Phase, Next items, Manager, Dev Manager, Main, Branches, Mistakes log); and every line elsewhere on the page that names a range, a count or a commit, such as the register copy's range and the procedure summary's stamp. Every edit of the status line carries the Branches bullet's edit in the same call, and its "at this sync" hash and listing time are checked against the status line's commit. Adding a direction updates the register copy and its range line in the same sync. A match is reported only for the parts read, named. The same holds for the Dev Manager page's list of consultations. A consultation's row goes on that page in the sync that sends it. When a status or an owner direction changes an item, its Work Register row moves in the same sync, *Next Action* and *Evidence* both. The register copy is compared with the repository row by row, each text and the count, not by its range line.
- **Check:** the sync's read-back lists each standing line by name with the state it gives; after the sync's **last** write, the page is fetched again and searched by script for the **old** value of each thing the batch changed: the last owner direction, mistake, consultation and label; the commits of `main` and the manager branch; the count of branches and each branch gone; the item's old state; the replaced prompt or pull request. Each hit is a dated entry, or it is corrected and the search run again. The same old values are searched for in every row of the Work Register too, by a query, since an item that is done keeps its row. **Then each standing line is compared with its present value,** whatever the batch changed, since a search for this batch's old values cannot show a line an earlier batch left: `python3 -I -c 'import json,re,sys; t=json.load(open(sys.argv[1]))["text"]; now=lambda n: (re.search(r"^\s*- <b>"+re.escape(n)+r".*$",t,re.M) or [""])[0].split("Before it")[0]; [print("ok   " if a.split("=",1)[1] in now(a.split("=",1)[0]) else "STALE",a) for a in sys.argv[2:]]' <saved fetch> 'Phase=<the item's state, in the words the bullet now ends with>' 'Next items=<the state of the item under way, in the words the bullet gives it>' 'Main=<main>' 'Branches=<the manager branch>' 'Branches=<the open pull request>' 'Dev Manager=<the last consultation>' 'Mistakes log=<the last entry>'` prints no `STALE`. The register page's "Matched to" line names the last direction that its rows hold. The sync is reported done only after all of this. The first search, over the file the fetch saved:

  ```bash
  python3 -I -c 'import json,re,sys; t=json.load(open(sys.argv[1]))["text"]; [print(o,"|",t[max(0,m.start()-80):m.end()+60].replace("\n"," ")) for o in sys.argv[2:] for m in re.finditer(re.escape(o),t)]' <saved fetch> 'AM15-14' 'OD-94' '<old commit>' '<old state>'
  ```
- **Sources:** AM8-11, AM8-13, AM8-22, AM9-01, AM9-07, AM10-08, AM10-20, AM10-21, AM10-22, AM11-02, AM11-08, AM12-35, AM12-36, AM12-41, AM13-06, AM13-10, AM13-17, AM13-24, AM14-05, AM15-01, AM15-10, AM15-19, AM16-02, AM16-04, AM16-07, AM18-06, AM18-15, AM18-19, AM18-34, AM21-11, AM21-22, AM21-25, AM21-36.
- **Changed:** AM8-11 asked for the whole status section; AM8-22 for each bullet by name; AM9-07 for the lines after the operating procedure; AM10-08 for the Branches bullet in the same call; AM11-02 and AM11-08 for the whole bullet after an edit. 1.9 made the check two scripts: a search for old values, and a comparison with the present ones (DM-112: after PR66's merge the Main line named PR65's commit through four syncs). Reading the page for its lines by name was the check for ten more entries, and each sync still confirmed only what it had edited. 1.10 added the "Phase" and "Next items" bullets to the comparison (AM16-02): it checked only the bullets it named, and those two carry the item's state. AM18-34 added the Work Register's rows to the search for old values (DM-137): M10's row had asked Nathan for something that he had done. AM21-11 made the comparison ask for the state in the "Next items" bullet, and not for the item's name. AM21-22 added the register page's own line. AM21-25 added the open pull request, and AM21-36 moved it to the "Branches" bullet, where the comparison can find it (DM-159).
- **Home:** PF02, adding to the manager workflow, "Claims: a checklist" (the whole status section; every whole bullet an edit touches, with its counts and status words).

#### PF02-R12 — Move the procedure summary's stamp with every governing change

- **Rule:** Before the Notion sync, read the procedure summary's stamp from the page, and compare that commit, not the batch's first one, with the batch's last over the paths the summary links to: the charter's governing Markdown (`AGENTS.md` and `CLAUDE.md` at any level, `docs/pf-canon/`, the manager workflow, the Dev Manager charter, the CI policy) and the owner-direction register, which the charter does not count as governing Markdown. If any is touched, the same sync checks Implementation Control's procedure summary and moves its stamp and links to the batch's commit.
- **Check:** `git diff --name-only <the stamp's commit> HEAD -- ':(glob)**/AGENTS.md' ':(glob)**/CLAUDE.md' docs/pf-canon docs/planning/manager-workflow.md docs/planning/dev-manager.md docs/operations/ci-and-branch-policy.md docs/continuity/owner-directions.md`, run with the stamp the page shows before the sync: the summary's stamp line then names each file it prints, with what changed in it. Run again with the stamp the page shows after the sync's last write, it prints nothing.
- **Sources:** AM3-09, AM10-05, AM11-31, AM15-16.
- **Changed:** 1.9 made the check a comparison from the stamp's own commit, so that a change an earlier batch missed still shows.
- **Home:** PF02, adding to the manager workflow, "Notion and the repository", the match check (OD-26, OD-27, OD-53).

#### PF02-R13 — Write Notion text from its source

- **Rule:** Write a Notion note from the committed record, not from memory of the work. Summarize a consultation from its own text, item by item, writing "recommended" only where it recommends. A summary names the measure its source compares, in the source's words, and says *every* only where the source does.
- **Check:** the read-back compares each statement, and each "recommended", with the record or the consultation.
- **Sources:** AM3-21, AM9-05, AM12-03, AM13-21.
- **Changed:** AM12-03 added the measure: "every row-lock count" was written for the account-table counts the record compares.
- **Home:** PF02.

### 4.4 Briefs, proposals and the Dev Manager's reports

#### PF02-R14 — Read the code before naming a mechanism

- **Rule:** Before a brief, consultation or proposal names an existing function, DTO, setting or reviewed rule as a mechanism, read its signature and docstring, the DTO's properties or the rule's text, and cite the line. What a platform or an installed package does is read in the installed source, and not told from memory of its documentation. Before proposing a change to stored data, read every DTO and read that returns it, the writers that compare its version and the model's checks on it. When a brief adds a screen or changes access, read how access is enforced at render (the layout's `Stack.Protected` lines), name that line in the owned paths and ask for a rendered test of it. A design that changes a reviewed rule says so. Before a brief says what earlier tests do, read the tests and the proof cases for every behaviour, setting or case it changes or adds, and the tests that pin their plan, their count or a source line by number; name those expected to change, and the records that state a count it changes. A statement that the code lacks a behaviour reads the code that would do it, the writer and not only its port, and cites it. Before a design changes a contract, a stored row or a shared function, search for every reader of the contract file, every writer and checker of the row and every caller of the function, in every package. Before a form is proposed for one part of a route, read the whole route, from each entry to each answer. A brief that plans a journey names, for each step, the code that makes its precondition true. A brief that lets a setting say what stored values mean walks two people through a new version of it, one who answered before it and one who answers after. A design that waits for something outside a transaction, such as a provider's answer, says what is looked at again afterwards, and waits for nothing more once that last look is taken.
- **Check:** each named mechanism carries a file and line read at the brief's commit; each decision on something that PF01 or an earlier brief already rules names that rule, and says whether it keeps it; each statement about earlier tests names the tests and pins read; each search's terms and what it found, in the brief or the prompt.
- **Sources:** AM10-02, AM10-11, AM10-15, AM12-22, AM12-24, AM12-33, AM12-37, AM12-39, AM12-46, AM15-04, AM15-05, AM15-06, AM15-20, AM15-23, AM16-13, AM16-16, AM16-20, AM17-11, AM17-13, AM17-16, AM17-17, AM18-07, AM18-08, AM18-20, AM18-29, AM18-30, AM18-31, AM21-18, AM21-19, AM21-32, AM21-34, AM21-35.
- **Changed:** 1.9 added the missing behaviour, the search for readers, writers and callers, the whole route and the journey. AM17-16 added the platform and the package (DM-127). AM18-20 added the setting that says what stored values mean (DM-133). AM21-18 added the rules to the check. AM21-32 added the wait outside a transaction, and AM21-34 that nothing is waited for after the last look (DM-159).
- **Home:** PF02.

#### PF02-R15 — Prove a protected boundary on the protected thing

- **Rule:** When a brief draws a protected boundary, it says how the code proves the boundary holds by checking the protected thing itself (which database it is, by its marker), not a stand-in for it (the route to it). The review prompt's classes test that proof. A trial of a guard asks of each protected thing whether it now refuses, and not only which tests break.
- **Check:** the brief names the check on the protected thing, and the review prompt names a class that tests it.
- **Sources:** AM5-18, AM15-05.
- **Home:** PF02.

#### PF02-R16 — A proposed check must be able to fail

- **Rule:** Before proposing a test, a check or the words for what a check refuses: confirm that a reversal of the code it covers can make it fail, given every other condition proposed with it. For a changed value, name the observation only the new value produces, and say what the old value would do there. Try forms just inside proposed words, or say they are untried; words name syntax, not categories. Read a replacement for one sentence with the sentences after it.
- **Check:** each proposed test names its reversal and the observation that distinguishes it.
- **Sources:** AM8-05, AM9-08, AM10-07, AM15-23, AM18-02, AM21-07, AM21-16.
- **Home:** PF02.

#### PF02-R17 — Read a Dev Manager report whole when disposing of it

- **Rule:** When disposing of a Dev Manager report, read its approval text as well as its conditions, and carry into the brief every setting, rule or requirement either names; one not carried goes back to the Dev Manager in the disposition and, as an item accepted with changes, to Nathan with the Dev Manager's own text. Before accepting a session's reading of a Dev Manager's words, read every place the brief and the code use the term at issue, and put the counter-reading beside it. Words that a report gives for a governing file are held against the code, the workflow, the settings and the item's brief before they go in, whoever wrote them; one that says more, or leaves something out, goes back with the line that shows it.
- **Check:** the disposition lists each named setting or requirement with where it is carried, and, for words that go into a governing file after the code exists, what each sentence on the code was held against.
- **Sources:** AM10-06, AM10-14, AM12-25, AM15-24, AM20-34, AM21-03, AM21-15, AM21-29.
- **Changed:** AM21-03 added the words for a governing file. AM21-29 added the item's brief, and what is left out.
- **Home:** PF02, adding to the Dev Manager charter, "The relay", step 4.

#### PF02-R18 — A disposition and its governing text agree, part by part

- **Rule:** A disposition and the governing text that applies it say the same thing: a rule awaiting Nathan is not written as in force. When a decision has parts with different conditions, record each part's condition separately in every home. A disposition applies the narrowest rule that governs it: the item's brief's own correction classes, and its rule for record nits, before the manager workflow's step 6 (b). Before a finding is carried, whatever severity it was given, the manager searches the governing files (root `AGENTS.md` first) and the item's own text for the rule or the claim it contradicts. A finding that contradicts one is not a nit. When a report's words go into a brief by script, the brief is then read whole, each new sentence against every other that names the same number, state or setting.
- **Check:** the review log's disposition and each governing text carry the same state for each part, and what is not running yet is not written as running; a disposition of a review finding names the rule it applies, and the item's brief has no narrower rule for that kind of finding; a carried finding names what was searched; a brief changed by script is read whole before its next use.
- **Sources:** AM3-06, AM3-07, AM12-06, AM15-11, AM15-22, AM16-19, AM17-12, AM21-26.
- **Changed:** AM12-06 added the narrowest rule: a Markdown record nit in SV3 was carried under step 6 (b), where the brief corrects one before the merge. 1.9 added the search before a finding is carried. AM21-26 added what is not running yet to the check.
- **Home:** PF02. The manager checks it before the records commit. A governing change also goes to the Dev Manager's read (the charter, "Read before it takes effect"), which may catch a mismatch but is not defined as this check.

#### PF02-R19 — Consult the Dev Manager before a fix that meets a step-6 trigger

- **Rule (cited):** a fix goes to the Dev Manager before Nathan hears of it when the fix-or-carry rule does not decide, when the fix's design changes or departs from a Dev Manager condition, when it changes a security-boundary decision, a contract, a dependency or an interface, or when a charter trigger applies; any other fix is listed for the pre-merge read, and a fix whose effect on a security-boundary decision is unclear counts as changing it. A fix that only makes code do what a condition says, in its words, and changes no design, interface, contract or dependency needs no consultation first, even on a security boundary. A correction pass is commissioned only for a defect in application behaviour, a defect at a security boundary or a false claim a decision or the merge would rest on; within those, a defect in a stage's own code that misses an item of that stage's prompt, or falls in a correction class its review prompt names, is fixed before the merge. Anything else is written down as a limit and carried. A review prompt's third class reads: "a false claim that a decision or the merge would rest on (D-07): a docstring, record, README or test name that claims more than the code, the tests or the runs show, where that claim is what the decision, an acceptance check or the merge reads. Any other overclaim is recorded and carried" (DM-98, section 3.4).
- **Check:** before a correction prompt, read the triggers one by one against the fix, and name in the brief the condition whose words it applies, if any.
- **Sources:** AM7-12, AM10-04, AM13-03.
- **Changed:** Nathan's direction of 19 November 2026 (OD-75, M09's D-07) narrowed the triggers from a fix that touches a security boundary to one that changes a security-boundary decision, sent every other fix to the pre-merge read's list, and limited correction passes to the three kinds above.
- **Home:** the manager workflow, step 6, "Fix or carry, by rule" (DM-45, section 16) and "What a correction pass is for" (OD-75), and "Nothing unexplained goes to Nathan" (OD-32).

### 4.5 Prompts

#### PF02-R20 — Test environment claims and commands with the session's own tool

- **Rule:** Test every environment or network claim in a prompt with the tool the session will use (npm, not only curl). Take prescribed commands from the repository's documented commands, or run them before putting them in a prompt, and use the documented form when running them. Before a prompt requires a command, find which hosts it contacts and name them in the network line, or drop the command. A tool or access change seen in the manager's own session is that session's alone until it is confirmed for others: a prompt tells its session to use the GitHub route that session has, and to say which.
- **Check:** each command in the prompt is documented or was run, and each host it reaches is named.
- **Sources:** AM2-01, AM2-02, AM2-03, AM8-17, AM11-32, AM12-49, AM17-04, AM20-28, AM20-33, AM21-06, AM21-36.
- **Home:** PF02.

#### PF02-R21 — Read the filled prompt whole, as the session receives it

- **Rule:** Before committing a prompt, read the paste-ready body on its own; it never points to the unpasted header. After quoting conditions into a prompt, check each quoted block's first and last lines against the source's numbering. When a revision renumbers or moves items, check every "item N" reference against the new numbering.
- **Check:** a whole read of the filled body before the push, with each quoted block's boundaries and each cross-reference checked.
- **Sources:** AM2-04, AM7-03, AM10-01, AM21-33.
- **Home:** PF02.

#### PF02-R22 — Dry-run the start gate, and leave a waiting prompt's owned paths alone

- **Rule:** Before giving Nathan any prompt, run its start-gate commands against the commit it names and the live manager branch; an ancestry check names a commit on the branch the session starts from. The gate also lists each remote `claude/**` branch that holds the start commit, and stops if one is there beside the managers' own and the session's: another session has the prompt. The gate sees a branch only once it is pushed, so the prompt has each session push its branch with its first commit. From a prompt's commit until its session's branch is integrated, write nothing to its owned paths: a fact seen meanwhile goes to the handoff, and into the session's records only at integration.
- **Check:** the gate's output, run by the manager, before the prompt is given, with its list of the remote branches that hold the start commit; and the prompt's line on the first push.
- **Sources:** AM5-15, AM10-13, AM11-21, AM19-03.
- **Changed:** AM19-03 added the remote branches, and the first push (DM-142).
- **Home:** PF02, adding to the manager workflow, step 3, "Make a stale prompt stop at its start gate", and the prompt template's start-gate line.

#### PF02-R23 — Owned paths cover everything the change writes

- **Rule:** When a prompt or brief gives owned paths: for a new dependency, name the component's type-check and lint configuration and its README as well as the dependency files, or say they stay unchanged and why; for a new package or app, name every list that names packages one by one (type checks, lint, the scans, the workflow); for a generated or registered artifact, read the generator's output paths, the checks that compare them and the owned paths of the precedent named; for a removed function or value, scan for every caller and every place that sets it and name each file in the owned paths and in the prompt's reading list. On adding an owned path, re-read the exclusions. A brief's owned paths come from a search for what changes (a colour, a style, a mode, a guard, a job's name) over the whole component, the tests that pin it included, and not from the folders' names.
- **Check:** the owned paths and the reading list name each file the scan or generator names, and no exclusion overlaps them.
- **Sources:** AM3-08, AM6-03, AM10-12, AM11-09, AM12-39, AM13-15, AM14-06, AM15-05, AM16-16, AM17-09.
- **Home:** PF02.

#### PF02-R24 — Find a named file, test or line in the code first

- **Rule:** A brief or prompt that names a file, a test class, an allowlist, a line or a section of a document finds it there (`git grep`) at the commit named before writing it.
- **Check:** the `git grep` output that locates it.
- **Sources:** AM10-19, AM13-14.
- **Home:** PF02.

#### PF02-R25 — Sweep every consumer, by five steps, before a stage's prompt

- **Rule:** Before a stage's or a correction's prompt, at the commit it names:
  1. **List what changes.** Each name, route, statement, count, answer, message, setting, file and package the item adds, changes or removes, each with its **old value**. Where a count, a state or a setting comes to hold more or less than before, each place that reads it is listed with what it now does, one whose code does not change included. The brief says the same when it goes to its first read. **A new condition before something is sent or written is such a change too:** each thing that now waits for it is listed, a date under 18 and whatever takes a profile out of sight by name.
  2. **Search for each old value and each name** in the whole repository: every package's tests, **every proof suite's database cases and harness**, the contracts, the mobile fixtures, configuration lists, the workflow and the guides. An answer that changes is searched by the old answer itself (`state_conflict`), in the tests and in the code: every place that gives the old answer is listed, a function that translates another's result included, and the prompt says of each route whether the new answer is true there.
  3. **Read the tests that pin without naming:** a plan's coverage or count, the migration leaf, a signature, a source line by number; tests that scan a file the item changes, with each word they forbid; and tests that compare with `main`, read as they will run after the merge.
  4. **Try it.** Make the small changes in a scratch copy and run every offline suite. **The trial makes each change as the prompt's own sentence says it:** a condition that the trial adds goes into the sentence, or out of the trial. **What the item joins is joined in the trial too,** such as a store that the app's client is to make: else a test that goes by the imports stays quiet in the trial, and fails in the session. No offline run executes the database cases, so step 2 is their only check.
  5. **Reconcile.** Name each test and case in the prompt as expected to change, with what it becomes, or settle it first. Check each stop clause against each item, so that a clause stops only on what is unexpected.
- **One assertion the sweep missed need not stop a session.** The prompt says that a session may update an earlier assertion its table does not name only when the assertion states, for the behaviour the brief changes, exactly the old value the brief replaces; the new value is in the brief's words; and nothing else in that test changes but the words that state the old value. The session lists each one first in its report, and the exact-head review's prompt names each. Anything else, and any assertion about custody, authorization or privacy, still stops it.
- **Check:** the prompt says which terms were searched and which suites the trial ran; it lists the expected-to-change tests and cases; it says what each reader of a widened or narrowed count, state or setting now does, and what each new condition holds back, as the brief did at its first read; no item triggers its own stop clause.
- **Sources:** AM11-22, AM11-23, AM12-47, AM12-48, AM13-04, AM13-07, AM13-18, AM15-04, AM15-07, AM15-12, AM15-17, AM16-26, AM17-02, AM17-14, AM17-19, AM17-26, AM18-03, AM18-36, AM20-01, AM20-05, AM20-10, AM20-27, AM20-29, AM20-32, AM21-41, AM21-45.
- **Changed:** 1.9 put the sweep into five steps. Its earlier form, reading the earlier stage's tests, was run each time and missed something each time: the database cases, a changed function's callers, tests that forbid words, and the old value of a changed answer. The second bullet is new: each miss cost a stop and a relay, even where the brief already settled the answer. AM17-02 added the readers of what a change widens: the one correction came to hold the time and the place, and the rule for a date under 18, whose code did not change, reads it. AM18-36 added the condition (DM-138): the number of corrections, once it had to be held before a save, held back a date under 18. AM20-01 added what the trial tries. AM21-45 added what it joins.
- **Home:** PF02.

#### PF02-R26 — Word each item from its own rule

- **Rule:** A behavior shared by two items, such as a reversal or a bound, is written once per item, from each item's own words. A brief entry that restates a prompt's bound uses the prompt's words. A brief with more than one session names, for each part of each decision, the session that builds it and the check that shows it.
- **Check:** each item's wording traces to its own rule in the brief; before the brief's first read, each decision is gone through part by part, and each part is found in a session's lines and in a check. For a screen, each state that a decision names has its words, in the brand's standard or in what the brand is asked, and they are true of its cause; and each control has what it does in each state that it can stand in, after a change on another phone too.
- **Sources:** AM5-05, AM11-24, AM19-08, AM21-17, AM21-21, AM21-28, AM21-38.
- **Changed:** AM21-17 added the parts of a decision. AM21-21 added a screen's states to the check, and AM21-28 their cause and the other phone.
- **Home:** PF02.

#### PF02-R27 — Ask only for evidence that exists

- **Rule:** When a prompt asks a session to cite evidence for each item of a list (an ID, a test, a run), check first that the evidence exists for each item, or say what to do where it does not. **Where a test has to fail on an old version of a package** (PF01, P09), the prompt asks its session for the test, and for a run on the new version alone. The manager runs the committed file on the old one, on a copy, before the review, and it has to fail there for the fault's own reason.
- **Check:** the manager's list of items with their evidence, or the prompt's instruction for a gap; for such a test, the output of both runs.
- **Sources:** AM9-06, AM20-30.
- **Changed:** AM20-30 added the test that has to fail on an old version (DM-154).
- **Home:** PF02.

#### PF02-R28 — Derive a predicted effect from the artifact

- **Rule:** When a prompt predicts how a lock will change, derive it from the lock's own `# via` lines. When it states what a comparison may show after a change, derive every field the planned change alters in every read the comparison covers. When it specifies a database check, name the database the check runs in and give the exact SQL test, and ask whether the check could pass for the wrong reason.
- **Check:** the prediction cites the lines or fields it was derived from.
- **Sources:** AM5-19, AM7-01, AM7-04, AM12-32.
- **Home:** PF02.

#### PF02-R29 — Check a reviewer's suggested fix before prompting it

- **Rule:** Before writing a reviewer's suggested fix into a prompt, check it against the brief's rules and the harness's existing verdicts, and say in the prompt where it departs from either.
- **Check:** the prompt states the fix's agreement or departure.
- **Sources:** AM3-16.
- **Home:** PF02.

#### PF02-R30 — Settle the follow-ups due before a stage

- **Rule:** Before a stage's first prompt, read the recorded follow-ups for any due "before" that stage (the brief's carried items, the carried-items file, the P11 plan, and what the record of the item before leaves for somebody, the brand included) and decide or schedule each. They include those due at "the next change to" any file the brief's owned paths may change. The brief lists them when it goes to its first read. The search also uses the design's own words, for an entry that the design answers or contradicts. It is run by the name of each owned file too. An entry that the brief sends on is written under the item it goes to in the same batch. Where an entry says why it can wait, that reason is held against the code of the day before the entry stays. A review's prompt takes what is known and settled from the item's earlier records and the CI policy too, and says where each was settled.
- **Check:** `grep -n '<file name>' docs/planning/carried-to-later-items.md docs/testing/p11-deferred-acceptance.md docs/planning/*.md` for each owned file, in each session's part of the brief, with each hit that waits for this change in the brief's table, whose last line says which files were searched for and how many hits there were; each such follow-up, those due at the next change to an owned file included, has a recorded decision or schedule before the prompt's commit, and the prompt gives it the condition that the brief's table has, in its words; each entry of a section that the prompt names is in one of its lists, as due or as staying, and one that stays for a reason names the line of code that still bears it out; the brief sent for its first read lists them; a review's prompt names each settled limit that those records and the CI policy state of the files under review.
- **Sources:** AM7-11, AM12-26, AM15-04, AM16-16, AM16-25, AM17-10, AM17-18, AM18-09, AM18-39, AM21-17, AM21-20, AM21-23, AM21-43, AM21-46.
- **Changed:** AM7-11 read the handoff's follow-ups; follow-ups now live in their owning briefs or the carried-items file (the manager workflow, step 5, "Batching records"). AM18-39 added what a review's prompt lists as known (DM-139). AM21-17 added the table's last line. AM21-20 added the record of the item before. AM21-23 added the condition of an entry. AM21-43 added the P11 plan and the briefs to the check. AM21-46 added the reason for which an entry waits.
- **Home:** PF02.

#### PF02-R31 — Read how a step was done last time before prompting it

- **Rule:** Before naming a session's prompt for a step, read how the step was done last time, in its evidence record. A step done as the manager's own records reading is not a session.
- **Check:** the earlier evidence record cited in the prompt or message.
- **Sources:** AM11-01, AM18-04, AM19-05.
- **Home:** PF02.

#### PF02-R32 — Say which credentials a session holds

- **Rule (cited):** a prompt or consultation says which credentials a session holds, not only which it needs; for a session started while the Stream variables were set, it says "none added", never "none present".
- **Check:** the prompt's credential line.
- **Sources:** AM3-17, AM3-19.
- **Home:** the manager workflow, step 3, "Say which credentials a session holds, not only which it needs".

#### PF02-R33 — Say when a session may push, and whether its branch starts a run

- **Rule:** A prompt whose session pushes code and then records tells it to push nothing more until the code run has finished (cited). Every implementation prompt that names a run of record says so, or tells the session to push code and records together in one push. A prompt states the push filter rather than promising a run (cited).
- **Check:** the prompt's push line and its run-of-record line.
- **Sources:** AM5-14, AM7-02, AM8-20.
- **Changed:** AM8-20 widened the rule to every implementation prompt that names a run of record and added the alternative of one push for code and records.
- **Home:** PF02, adding to the manager workflow, step 3, "Say when a session may push again", and step 5, "A session branch outside the push filter".

#### PF02-R34 — Name the code head

- **Rule (cited):** a review prompt names the head that carries the code under review, not a later records commit, and the review report states the commit of the prompt text it received.
- **Check:** the prompt's head line and the review report's stated prompt commit.
- **Sources:** AM3-05.
- **Home:** the manager workflow, step 6, "Name the code head" (DM-01 P2).

### 4.6 Runs, pushes and commands

#### PF02-R35 — One records batch, one push

- **Rule:** While a code PR is under review, push the manager's records only when a session needs them and at close-out (cited). A mistake entry found during a sync, or a stop hook's request, then waits for the next batch: a second push before the first push's runs finish cancels them. A push to a pull request's branch starts two, the push's own and the pull request's, and both are read before the next push. Nothing is pushed while a run that a prompt, a message or the record names is still going, and a push between the commit that holds a prompt and the message that gives it is made only if the prompt's start gate, run again after the push, still passes.
- **Check:** one push per batch; no cancelled run on the manager branch's records heads.
- **Sources:** AM5-04, AM9-02, AM13-05, AM14-03, AM16-05.
- **Home:** PF02, adding to the manager workflow, step 5, "Batching records" (DM-01 P2).

#### PF02-R36 — A session's run of record is the session's

- **Rule (cited):** while a session's run of record is open, the manager does not subscribe to, watch or chase it; it gives Nathan a relay message for that session.
- **Check:** no subscription or check-in on a session's run.
- **Sources:** AM6-01.
- **Home:** the manager workflow, step 5, "A session's run of record is the session's".

#### PF02-R37 — Name a run by its event

- **Rule:** In every report and record, a run is named by the `event` field `get_workflow_run` returns, never by which jobs it skipped. A prompt names the run it must read by what that run holds (the PR run on the latest head whose non-Markdown paths equal the code head under review), never by its commit's place ("its commit or its parent").
- **Check:** the run's `event` field quoted with its ID; a prompt names its run by the head that run is on and what that head holds.
- **Sources:** AM8-10, AM12-05.
- **Changed:** AM12-05 added the prompt's naming: a review prompt asked for a run on its commit or its parent, where neither had one that finished.
- **Home:** PF02, adding to the manager workflow, step 7, the pre-merge checklist (DM-30 4.3), which names the PR run by its event on the exact head.

#### PF02-R38 — Run the classifier as written, with full SHAs

- **Rule:** Run the trusted classifier from the manager workflow's command, with full 40-character SHAs from `git rev-parse` (cited). Run it in a clone with full history: when `git rev-parse --is-shallow-repository` prints `true`, run `git fetch --unshallow origin` first, since a shallow history gives a wrong merge base.
- **Check:** the command line and its output, after `git rev-parse --is-shallow-repository` printed `false`.
- **Sources:** AM3-03, AM3-14, AM5-01, AM12-01, AM13-19, AM16-01.
- **Changed:** AM12-01 added the full history: the classifier in a shallow clone gave the merge base `04b89d3` for `947576d`.
- **Home:** PF02, adding to the manager workflow, "Classification (trusted base policy)" (the full history).

### 4.7 Codex and the waits

#### PF02-R39 — Wait for Codex before a review prompt and before a merge

- **Rule (cited):** before an exact-head review prompt, or a correction prompt for code under review, wait for Codex's review on the code head and on the prompt's commit and handle each finding; tell Nathan to hold a review that a new finding may change. Merge only after Codex's summary shows its code review complete on the final head. A refusal on Codex's usage limits blocks neither (OD-100): it is asked once for the final head, and the refusal is recorded with its commit and time. The wait is for a prompt about code under review on a pull request. An implementation prompt given while no pull request is open waits for its start gate alone.
- **Check:** Codex's completed summary on each commit, read before the prompt or the merge.
- **Sources:** AM2-06, AM7-13, AM13-23.
- **Changed:** AM2-06 required both of Codex's reviews; its security reviews are no longer available (OD-41).
- **Home:** the manager workflow, step 6, "Wait for Codex before a review prompt", and step 7, "Wait for Codex".

#### PF02-R40 — Read the PR's new comments before every prompt or consultation

- **Rule:** On a pull request marked ready, after any push to its head, a records-only push included, wait for Codex's pass on that commit. On a draft, Codex reads only the heads it is asked to read: ask on each head a review must see, the commit that holds the review's prompt included, and wait for that pass; a later records-only push asks for none (DM-104). In both cases list the PR's review comments created since the last read, printing each. Read that list before writing or giving the next prompt or consultation, and set a watch on every pass whose result is not yet read. A wait that reads only Codex's state on the newest commit is not enough. The one exception is the pass on a consultation's own commit (PF02-R41).
- **Check:** the comment listing, with its time, before each prompt or consultation is given.
- **Sources:** AM11-17, AM11-28, AM11-29, AM13-05.
- **Changed:** AM11-17 asked for the comments before any prompt; AM11-28 extended the wait to consultations; AM11-29 made the listing part of the wait and counted a records-only push. 1.9 fitted the wait to drafts, which every manager pull request now is until its gates are met.
- **Home:** PF02.

#### PF02-R41 — Do not hold a consultation for a Codex pass on its own commit

- **Rule:** A consultation is not held for Codex's pass on its own commit. Before it is written, PF02-R40's wait applies to every earlier push. Once its commit is pushed, the manager lists the PR's review comments again, gives the message, and keeps a watch on the pass over the consultation's commit. A finding from that pass goes to the Dev Manager as an addition, without holding the message, and PF02-R40's wait reads it before the next prompt.
- **Check:** the relay message follows the push and a comment listing made after it; the watch on the consultation's commit is named.
- **Sources:** AM11-10.
- **Changed:** AM11-28 applied the wait to consultations too; AM11-10's exemption stands for the consultation's own commit only, as the Dev Manager confirmed (DM-76; the M08 record, conflict C2).
- **Home:** PF02. The manager workflow's wait for Codex (step 6) covers review and correction prompts only.

#### PF02-R42 — End a wait only with a watch set

- **Rule:** A turn that waits on CI or Codex for the manager's own pushes ends only after a watch, a scheduled wake-up, is set for it, and the message to Nathan names it and when it fires. A session's run of record is not watched (PF02-R36). A watch finds what it waits for by the pull request and the head it is for (the run on that head; that pull request's Codex summary naming that head), never by an identifier carried from an earlier pull request. A session's branch is found by the commit that it starts from, and not by the name that its prompt suggests. It reads them once, when it fires, by the GitHub route its own session's environment provides (the GitHub tools, or `gh api` where the environment says so), never by a script that polls. A wait on a run or a Codex summary is therefore a scheduled wake-up, alone or behind a subscription to the pull request's events.
- **Check:** the wake-up's identity and time, named in the message, with the pull request and the head it reads; its reads of GitHub use the session's own route, with no loop and no `curl` to GitHub's API.
- **Sources:** AM11-05, AM12-10, AM12-21, AM21-24.
- **Changed:** AM12-10 added what a watch reads: the watch for PR48 read PR47's Codex summary by that comment's ID, and timed out at 09:51 UTC, 28 minutes after PR48's pass had completed. AM12-21 added how it reads: App Manager 12's watch scripts polled GitHub's public API with `curl`, and four pull requests' Codex comments were read once with `gh api`, both outside the environment's rule. So a watch is a scheduled wake-up, no longer a background watch (DM-91). 1.9 replaced "only through the GitHub tools": the route is each session's own (OD-83), and App Manager 15's environment names `gh api` as the one to use. AM21-24 added the branch.
- **Home:** PF02.

### 4.8 Messages to Nathan and turn endings

#### PF02-R43 — Nothing unexplained, and no option without a gain

- **Rule (cited):** an item goes to Nathan only with what it is, what breaks without it, the options and the recommendation; questions go to the Dev Manager first; an option goes to him only with what it gains, and when the record gives no reason for the alternative, the item asks for his direction alone.
- **Check:** each item in the message carries those parts.
- **Sources:** AM4-01, AM4-02, AM5-23.
- **Changed:** AM4-02's own form, putting a disagreement between the manager's call and TypeSafe to Nathan, is superseded: the manager's call is not put to him (OD-34), and his pick is not asked (OD-53, D1).
- **Home:** the manager workflow, "Nothing unexplained goes to Nathan" (OD-32).

#### PF02-R44 — One prompt per message, and a session's status from his words or its branch

- **Rule:** Each message carries at most one prompt or relay message, pasted in full, for the next task not recorded as complete; a session's status comes only from Nathan's own words or its pushed branch. The prompt given is the committed file's text from below the header's `---` line to the file's end, its placeholders filled by script from the file, never retyped.
- **Check:** one prompt block per message; each status claim cites his words or the branch; the pasted text is the script's output.
- **Sources:** AM3-11, AM3-12, AM14-04, AM21-01.
- **Home:** the manager workflow, "The process is linear" (OD-29); PF02 for the text from its file.

#### PF02-R45 — Never ask Nathan to perform a GitHub operation

- **Rule (cited):** the manager never asks Nathan to perform a GitHub operation, a re-run included; a CI failure that seems to call for one, or any question about how to verify a head, goes to the Dev Manager first, with options that need no action from him; a written procedure that says otherwise is reported to the Dev Manager as a conflict, not followed.
- **Check:** no message or PR comment asks him for one.
- **Sources:** AM9-10, AM18-10, AM18-13.
- **Home:** the manager workflow, "Branches and pushes", "Actions re-runs"; OD-58; the next-manager start procedure, "Reporting to Nathan".

#### PF02-R46 — Plain words stay true to the record, and each option gets all its lines

- **Rule:** Before a plain-language message goes to Nathan, check every count, comparison and duration in it against the record, line by line, and give each option what it is, what it costs, what it closes and what stays open. An option is gone through each change that a recorded direction already announces, such as the repository going private again, and through what Nathan can do to it himself. A summary written into the handoff keeps each definition, citation and range as its record states it.
- **Check:** each option in the message carries the four lines; each figure traces to a record line; each definition, citation and range in the handoff traces to its record.
- **Sources:** AM7-05, AM12-30, AM21-27.
- **Changed:** AM21-27 added what an option is gone through.
- **Home:** PF02, adding to the manager workflow, "Claims: a checklist" (counts, and *every*, *no* or *never*), and "Nothing unexplained goes to Nathan" (OD-32).

#### PF02-R47 — Name a pending decision in plain words

- **Rule:** A reminder to Nathan of a pending decision says in plain words what the decision is about, every time, never only its label.
- **Check:** each reminder states the decision's subject.
- **Sources:** AM11-18.
- **Home:** PF02, under OD-32.

#### PF02-R48 — Take the manager's own next step before ending a turn

- **Rule:** Before ending a turn, check the handoff's next actions and take every step that needs nothing from Nathan or another session. A report that closes an item carries the next item's prompt or consultation, ready to run. "NOTHING NEEDED" is used only when the next step is someone else's.
- **Check:** at a turn's end, the next action's owner is named and is not the manager.
- **Sources:** AM7-09, AM8-16.
- **Home:** PF02. The next-manager start procedure names the states ("Reporting to Nathan").

#### PF02-R49 — Check a tool before saying it cannot

- **Rule:** Before telling Nathan that a tool cannot do something, check the tool's documentation. Say what the current setup does. Before a message states an outside service's condition (blocked, limited, down), ask the service again in the same turn.
- **Check:** the documentation read, cited; the service's own answer, from the same turn.
- **Sources:** AM3-20, AM15-09.
- **Home:** PF02.

#### PF02-R50 — Apply an owner direction as given, and ask who acts when it is unclear

- **Rule:** An owner direction about the shape of a record or a scale is applied as given; a documentation fact that seems to contradict it is stated once, in one sentence, and does not change the design. A direction that it is time to create a new manager session is OD-31's case: the outgoing manager creates the successor. When the words leave unclear who acts, ask in one line before recording either path. A reading that adds a cost, a scope or a consequence to his words cites the record it rests on.
- **Check:** the record of the direction matches its words; any question asked is one line.
- **Sources:** AM4-04, AM7-14, AM12-18, AM12-34, AM16-29, AM17-27.
- **Changed:** AM4-04's scorer-request prevention (a live reachability test before a request is adopted) is retired: the scoring skill carries the request and its rule (OD-34, OD-42). Its judgement prevention is stated by the manager workflow, step 3: a call the manager records for comparison goes into the uses table before the run and is not put to Nathan (OD-34).
- **Home:** PF02; OD-31 for the successor case; the manager workflow, step 3, for the manager's own judgement (OD-34).

### 4.9 Records, claims and verification

#### PF02-R51 — Run the claims checklist

- **Rule (cited):** *every*, *no* or *never* only after tracing each path; a source's qualifiers in its own words; every count in a message to Nathan checked against its source; what clears a stuck state named. PF02 adds: "no record names this", "none is known" or "new" is said only after a search of the repository for the thing itself.
- **Check:** as the checklist states.
- **Sources:** AM5-08, AM7-06, AM7-08, AM7-10, AM8-03, AM8-04, AM8-06, AM8-08, AM11-16, AM13-09, AM15-03, AM16-12, AM16-14, AM16-15, AM16-17, AM16-19, AM16-24, AM16-27, AM16-28, AM17-05, AM17-06, AM17-08, AM17-22, AM18-01, AM18-05, AM19-10, AM20-04, AM20-06, AM20-07, AM20-10, AM20-11, AM21-02, AM21-04, AM21-09, AM21-14, AM21-19, AM21-30, AM21-37.
- **Home:** the manager workflow, "Claims: a checklist" (DM-01 P8); PF02 for the search before "no record".

#### PF02-R52 — Trace a state's end, cite only lines read, and keep a bound's hedge

- **Rule:** Before writing how a stuck state ends, trace every call that could reset it. Cite a line number only after reading it at the commit named. A figure carried into a summary keeps its hedge ("about", "up to") or its exact value; a bound is never rounded down into "within".
- **Check:** each cited line was read at the named commit; each carried figure matches its source's form.
- **Sources:** AM5-08, AM8-06, AM13-11, AM16-06, AM21-40.
- **Home:** PF02, adding to the manager workflow, "Claims: a checklist".

#### PF02-R53 — Take every figure from command output over the whole source

- **Rule:** Every count, diffstat, range or maximum in a record or in text sent to the scorer is derived from the whole source, never from a truncated listing (check the line count against the expected total). A diffstat or path count is pasted from command output (`git diff --numstat` or `--shortstat`; `git diff --name-status … | cut -c1 | sort | uniq -c`), and added or removed lines are counted from the diff's `+` and `-` lines, not from a reading of the file. A verification compares each of its own outputs with the figure the report gives for the same check, and says which job or step a line belongs to only after reading it there. A local re-run of a suite or a test set runs on a whole-tree copy of the head, since tests read paths outside their own folder. The command that counts runs, and its output is read, before the text that uses the figure is written, sent to the scorer or told to Nathan.
- **Check:** before a commit or a message, each figure of the manager's own in the finished text is compared with the output of a command that counts it (`wc -l`, `grep -c`, `uniq -c`), run for that purpose; a listing read by eye is not a count; each figure traces to its whole source; diffstats and path counts are pasted command output; a local re-run names the whole-tree copy of the head it ran in.
- **Sources:** AM4-06, AM5-12, AM6-02, AM8-09, AM8-21, AM10-03, AM11-06, AM12-02, AM12-42, AM15-13, AM15-15, AM15-18, AM15-21, AM16-11, AM16-18, AM17-01, AM17-25, AM17-29, AM18-23, AM18-24, AM18-27, AM18-32, AM18-35, AM18-42, AM19-01, AM19-04, AM21-52.
- **Changed:** AM12-02 added the whole tree: the proof's offline tests, re-run on an export of two folders, gave 31 errors from tests that read the contracts package and the workflow. 1.9 made the check a count run on the finished text, after three figures in two days that were not counted.
- **Home:** PF02, adding to the manager workflow, "Claims: a checklist" ("Check every count").

#### PF02-R54 — A session's claim stays the session's until checked

- **Rule:** Give an implementer's claim (a live result, a completeness claim, a statement about build output) as the session's until a review or the manager's own check confirms it, and name the view or check behind a live result cited as a decision's basis. A verification that meets "any", "every" or "all" tries at least two forms the session did not list, records each with its result, and still attributes the claim. A residual said to be reachable "only through" one route is tested against every input that reaches the check. No test over source proves "through any binding", so the manager never makes such a claim in its own words, and a brief asks for named forms and a stated guarantee with its limits. A session's claim is not turned into an instruction or a line of the record's own voice before it is checked. Before a verification is written, each sentence that the session adds to a guide or changes there, and each row of its own list for the review, is read against the code line it speaks of; a changed sentence also against what it said before. **A script lists them, from the guide's diff and the session's record,** and each gets the code line that it was held against, or the rule of the brief where it is a decision of the session's own. When a test of the manager's own finds nothing, the verification also says what that test does not show: each case that it lets through, traced to its cause first, and what it never does, such as two steps at once. A verification gives no sum, such as "it does what the brief asks, but for one thing": it lists what was tried and what was not. For a client that sends commands, what is tried includes, for each kind of command, a lost answer, a lost answer followed by a change back, a change by somebody else before the repeat, and two answers from two moments; and, where one press sends several, a change by somebody else between two of them. Pages are looked at with the server's own texts and its longest names, since a stand-in's short ones hide what a long one pushes out of view. A correction is also tried against what it displaces: each stop that it takes away or brings back, each wait that it puts before a save, and what the form that it replaces did right, with the threats that the item's review plan names; and not only by somebody new, but also by somebody who has gone back to an earlier page, and by somebody who has finished and comes back to one. A line that a correction brings or moves is read in each state of the page that can show it, the later ones too until the person acts, and against each thing that can have come of the save. A sweep that finds nothing is first held against a version with a known fault. Random orders are drawn with the walks' own generator, or with one shown not to run in a circle, and the record gives how many different orders there were. A sweep over what a page says holds each line that stands after every event, and not only as the press ends. A fault that a trial finds is met once more as a person would meet it: by the page's own button, after the page has read what it shows. A comparison with the code before shows what a change brings, and never that either is right: what the two have in common is read too, against what the page says. A fault that is found on one page, or in one case of a suite, is looked for on every other page, and in every other case, that does the same thing, before its correction is called whole.
- **Check:** the record attributes the claim and lists the manager's own forms with their results; the verification names each added or changed sentence, and each row, that it did not check, by the list that the script made; it gives no sum, and lists what was tried, by kind of command, and what was not; for pages it says with whose texts; for a correction it names each stop and each wait that came or went, with what was tried there, and by whom; for each line that came or moved, the states and the outcomes it was read in; for a sweep that found nothing, the known fault that the same sweep does find; for a fault that a trial found, the way by which a person comes to it; for a comparison, what was read of what the two have in common; for a fault that was found on one page or in one case, the others that it was looked for in; and, for a changed helper of the tests, each earlier call of it, read for what it shows now.
- **Sources:** AM3-13, AM5-06, AM8-21, AM9-03, AM12-15, AM13-08, AM15-02, AM17-03, AM17-07, AM17-21, AM17-24, AM17-28, AM18-22, AM18-26, AM18-28, AM18-33, AM18-38, AM18-41, AM18-43, AM18-44, AM18-45, AM19-02, AM19-06, AM19-09, AM19-11, AM19-12, AM19-13, AM19-14, AM19-15, AM19-16, AM19-17, AM20-02, AM20-03, AM20-06, AM20-08, AM20-09, AM20-11, AM20-13, AM20-14, AM20-16, AM20-17, AM20-18, AM20-19, AM20-20, AM20-21, AM20-22, AM20-23, AM20-24, AM21-08, AM21-12, AM21-31, AM21-37, AM21-42, AM21-44, AM21-47, AM21-48, AM21-50, AM21-51.
- **Changed:** AM18-33 added that a verification gives no sum, and what is tried on a client that sends commands (DM-136). AM18-38 added whose texts pages are looked at with; DM-139 added the change back, and the change between two commands of one press. AM18-43 and AM18-44 added what a correction displaces (DM-141). AM19-02 added who it is tried by (DM-142). AM19-12, AM19-13 and AM19-14 added how a line is read, and the sweep that is held against a known fault. AM20-03 added that a fault of a trial is met once more as a person would meet it (DM-144). AM20-08 added what two versions have in common, and the other pages that do the same (DM-146). AM20-16 added how random orders are drawn (DM-150). AM20-20 added when a sweep holds a line (DM-151). AM21-31 added the earlier calls of a changed helper. AM21-42 added the cases of a suite. AM21-47 added the list that a script makes.
- **Home:** PF02, adding to the manager workflow, "Claims: a checklist" (DM-01 P8). The addition is AM9-03's, as DM-38 4.1 and 4.2 strengthen it.

#### PF02-R55 — Follow a stray read to every result

- **Rule (cited):** a read that can take in rows from outside what it measures is followed to every result computed from those rows and every record that reports one, and each is checked.
- **Check:** the list of results and records checked.
- **Sources:** AM5-16, AM5-17, AM15-06.
- **Home:** the manager workflow, step 5, "Follow a stray read to every result".

#### PF02-R56 — Compare two runs by what is the same

- **Rule:** A record that compares two runs of a timing-dependent suite says what is the same (the plan, the outcome) and gives each run's own counts; it does not call them "the same results". A rule that is to judge runs by a count is tried, before it is proposed, on made-up results with no difference between the sides, and says how often chance alone meets it and what size of effect it can see.
- **Check:** each run's counts are stated; a rule that judges runs stands beside the two figures of its own trial.
- **Sources:** AM5-21, AM18-25, AM21-13.
- **Changed:** AM18-25 added the rule that judges runs (DM-135).
- **Home:** PF02.

#### PF02-R57 — Write an ID or a result only after reading it

- **Rule:** An ID, a count or a result goes into any record, a PR description included, only after it is read; an item not yet checked stays unticked and says "pending". A merge commit's SHA comes from `git log --merges -1` after the merge, not from the batch's last commit. A value quoted from a library is one that was printed or read, never inferred from its neighbour. A review thread's commit is its own `commit_id`, not the one Codex's summary names.
- **Check:** each ID in the record matches the tool output it was read from.
- **Sources:** AM8-02, AM8-15, AM12-09, AM13-01, AM13-14, AM13-16, AM15-01, AM15-08, AM20-03, AM21-05.
- **Home:** PF02.

#### PF02-R58 — Route every item a session addresses

- **Rule:** The manager's verification lists every item a session's report addresses to the Dev Manager or to Nathan, and routes each in the same batch. For a review's report the list is made from its headings, one line for each group of findings, its claims and words included.
- **Check:** the verification's list, with each item's route.
- **Sources:** AM8-18, AM15-22, AM16-08, AM16-10.
- **Home:** PF02.

#### PF02-R59 — Check a decision message's facts against the cells

- **Rule:** Before a decision message goes to the Dev Manager, check each statement that cites a row or a design text against that row's own cells or that text's own words, not a summary of them. A paraphrase of a source is quoted or marked as a paraphrase. A rule taken from a source is given with its condition, in the source's own words, in a brief, in a prompt and in a message to Nathan too. A prompt that has a rule of the brief built quotes the rule's own sentence, and takes its cases from that.
- **Check:** each cited row was read; paraphrases are marked; each rule has its condition; in a prompt the rule's own sentence stands above its cases.
- **Sources:** AM10-10, AM12-17, AM16-22, AM18-12, AM18-16, AM18-21, AM18-40, AM21-10.
- **Changed:** AM18-40 added the prompt, and the quote (DM-140).
- **Home:** PF02.

#### PF02-R60 — Links resolve, and survive a prune

- **Rule:** Before each records commit, resolve every relative link added in it and confirm the target exists. A prune batch lists every link to the pruned files in the repository and in Notion (Implementation Control and the Work Register rows), pins each to a commit that holds the file, and reads Notion back before reporting the prune. A script that rewrites links resolves each target against its file's directory and matches the full path, and the manager reads the removed targets in the word diff before committing.
- **Check:** every added relative link resolves; no link to a pruned file is left on a branch.
- **Sources:** AM8-19, AM9-11, AM10-16, AM12-08.
- **Home:** PF02, adding to the manager workflow, step 5, "Batching records" (the receipt commit-pins the item's links into `docs/ephemeral/`), and step 7 (Notion links only to `main`, a commit ID or the manager branch).

### 4.10 Branches, merges, handovers and next actions

#### PF02-R61 — Report the branch state at each merge

- **Rule (cited):** at each merge, list every remote branch with what is merged and what is kept and why, read the branch cleanup's summary, and link Notion only to `main`, a commit ID or the manager branch. Before the merge receipt is committed, the manager branch takes `main`'s merge commit (DM-57, U11).
- **Check:** the merge receipt's branch list against the remote; the receipt's parent includes `main`'s merge commit.
- **Sources:** AM5-24, AM12-29.
- **Home:** the manager workflow, step 7, "Report the branch state" and "Link Notion only to `main`, a commit ID or the manager branch" (OD-09, OD-39, OD-58).

#### PF02-R62 — Record a promise when it is made

- **Rule:** A later action the manager promises, in a message or a record, goes into the handoff's next actions in the same batch.
- **Check:** each promise in a message has a matching next-actions line.
- **Sources:** AM2-07, AM20-25.
- **Home:** PF02.

#### PF02-R63 — Write next actions from the plan

- **Rule:** Before writing next actions, re-read PF01's sequence, the owner directions in force and the previous handoff's next actions, and quote the governing line in the handoff.
- **Check:** the handoff's next actions quote their governing line.
- **Sources:** AM2-08.
- **Changed:** AM2-08 named the initiation assignment, which M02 completed (the next-manager start procedure, step 3); the owner directions in force take its place (OD-49).
- **Home:** PF02.

#### PF02-R64 — Build the start procedure from the canon, and read it as the successor will

- **Rule:** A start prompt's reading list is built from the first paragraph of root `AGENTS.md` and PF00's "Start here". Before a handover commit, read the start procedure below the line as the successor will receive it, and check that every section of the mistakes log has its summary row. A manager's branch is on the branch cleanup's keep-list, or the first pull request from it adds it (cited: the handover checklist; DM-104).
- **Check:** the reading list covers both sources; a count of the log's sections against its rows.
- **Sources:** AM2-09, AM4-05, AM14-02.
- **Home:** PF02, adding to the manager workflow, "Handover checklist" ("brings the next-manager start prompt up to date").

#### PF02-R65 — At the start, read the open PR's threads

- **Rule (cited):** at the start, and before any message that says nothing else is open, list the open manager PR's review threads and Codex's latest summary, and check each unresolved thread against the records.
- **Check:** the thread listing in the first report's preparation.
- **Sources:** AM8-01.
- **Home:** the next-manager start procedure, step 2, "Your branch".

#### PF02-R66 — Change the environment only through a new session

- **Rule:** The manager never runs setup tooling or changes its own environment; an environment change takes effect through a new session.
- **Check:** no setup script or toolchain install runs in a manager session.
- **Sources:** AM2-10.
- **Home:** PF02.

### 4.11 TypeSafe readings

#### PF02-R67 — Keep readings out of briefs, handoffs and reports

- **Rule (cited):** the TypeSafe reading lives in the prompt's header and the Notion uses table only.
- **Check:** before a records commit that names a prompt, `grep -nE '(Fable|Opus|Sonnet|Haiku) [0-9.]+ at'` over the changed briefs, handoffs and reports finds no reading.
- **Sources:** AM8-14.
- **Changed:** AM8-14 let Nathan's pick stand in those files; his pick is no longer recorded (OD-53, D1).
- **Home:** the manager workflow, step 3 (DM-01 P8); PF02 holds the check.

#### PF02-R68 — Create a uses row from the printed row, whole

- **Rule (cited):** a uses-table row is the scoring skill's printed "Notion row" object, pasted whole and never retyped; the manager writes three fields by hand: *Nathan's pick* ("not recorded"), *PR* and *PR metrics*. In a prompt's header the reading stands under a sentence that its words ask for nothing, and the text that Nathan pastes begins below the header.
- **Check:** `grep -c 'The words of the reading ask for nothing' <prompt>` prints 1, and `sed '1,/^---$/d' <prompt> | grep -ci ultracode` prints 0; the row's read-back matches the printed row field by field, with the three hand-written fields filled; no field holds a placeholder, and the token counts are filled.
- **Sources:** AM9-09, AM11-30, AM12-31, AM12-43, AM13-02, AM13-20, AM17-15.
- **Changed:** AM9-09 added the PR field to the printed properties; AM11-30 made the whole printed row the base, with the pick "not recorded" at creation and only *PR* and *PR metrics* added. The workflow's step 3 named the pick as the one hand-written field until DM-76 corrected it (the M08 record, conflict C1).
- **Home:** the manager workflow, step 3 (DM-34 D1.1; the scoring skill's step 4); PF02 holds the check.

### 4.12 Lessons

#### PF02-R69 — A lesson reaches its rule in the same batch

- **Rule:** The batch that logs a mistake also changes PF02: the entry's ID goes into the rule it broke, and when that rule already existed, the manager asks why its check did not catch it and changes the check, or says in the entry why it stands. A prevention is not left in the log as "proposed", and PF02's upkeep is never a line in the handoff's later work. When the same rule is broken a third time, its check becomes a step or a script at the point where the work is done. **After the pre-merge read,** an entry that only repeats a rule is still folded in at once (its ID in the sources, its row and count in section 6, the header's line), and the next read confirms it; one that changes a rule's or a check's words waits, with that change, for the first batch after the merge, and the handoff names it until then.
- **Check:** PF02's "Folded in to" line names the log's last entry, at every records commit and in each pre-merge checklist.
- **Sources:** AM15-14, AM18-17, AM21-49.
- **Home:** PF02; OD-95.

## 5. Retired rules

These preventions no longer apply. Nothing is deleted from the log; each stays there as history.

| Entries | Prevention | Why retired | Superseding source |
|---|---|---|---|
| AM3-02 | Before recording a level, re-read what the manager promised; record a conditional level commitment in the brief's "Reasoning levels" | The manager makes no conditional commitment and puts no reading in a brief; a call it records for comparison goes only into the uses table before the run and is never put to Nathan, so there is no level promise to re-read | The manager workflow, step 3 (DM-01 P8; OD-34, OD-53 D1) |
| AM3-18 | When verifying a fix-reversal run, check each reversal's failure reason, not only the summary, "until the script itself rejects an edit that does not compile" | Its own end condition is met: the script now reports an edit that does not compile or import | P06.1-C3; `proofs/stream-chat/checks/fix_reversals.py` and its test `test_an_edit_that_does_not_compile_or_import_is_reported` |
| AM4-03 | A scoring request carries researched facts; any change is a new version with a rule saved before its first run; a model claim is written as judgement unless sourced | The manager no longer writes the request: the scoring skill carries the request and its rule, and the manager writes only the description, to the skill's template | OD-34, OD-42; the manager workflow, step 3, "Write the description to the skill's template" |

**Parts retired from entries that keep a rule.** These are stated in the rule's "Changed" line: AM2-06's "both reviews" (OD-41; PF02-R39); AM4-02's model-and-level choice (OD-34, OD-53 D1; PF02-R43); AM4-04's scorer-request prevention (OD-34, OD-42; PF02-R50); AM2-08's initiation assignment, completed by M02 (PF02-R63); AM5-02's pick column (OD-53 D1; PF02-R08); AM8-14's allowance for Nathan's pick (OD-53 D1; PF02-R67).

The log holds no entry about Google Drive or the historical App Builder or App Planner roles, so none is retired for them.

## 6. Recurring mechanisms

The mechanisms that recur across entries, with the rules that answer them. A count is the number of entries listed.

| Mechanism | Count | Entries | Rules |
|---|---|---|---|
| A time written before the clock was read, or not captured | 11 | AM2-05, AM9-04, AM10-17, AM10-18, AM11-03, AM11-07, AM11-25, AM17-20, AM18-14, AM19-18, AM20-12 | R01 |
| A supersession sweep that missed a home, a term or Notion | 30 | AM3-08, AM3-10, AM3-22, AM4-07, AM5-10, AM5-13, AM5-22, AM9-12, AM10-09, AM11-11, AM11-12, AM11-14, AM11-15, AM11-20, AM11-26, AM12-40, AM12-45, AM13-12, AM14-01, AM14-06, AM15-02, AM16-21, AM16-23, AM17-23, AM18-06, AM18-18, AM18-37, AM18-46, AM20-26, AM20-31 | R02 to R05 |
| A Notion status left stale in a property, body or row the update did not touch | 10 | AM3-23, AM5-02, AM5-03, AM5-07, AM5-09, AM8-07, AM12-38, AM13-13, AM13-17, AM18-19 | R08 to R10 |
| A Notion read-back that checked only the edited strings, leaving standing lines stale | 33 | AM3-09, AM8-11, AM8-13, AM8-22, AM9-01, AM9-07, AM10-05, AM10-08, AM10-20, AM10-21, AM10-22, AM11-02, AM11-08, AM12-35, AM12-36, AM12-41, AM13-06, AM13-10, AM13-22, AM13-24, AM14-05, AM15-01, AM15-10, AM15-16, AM15-19, AM16-02, AM16-04, AM16-07, AM18-15, AM18-34, AM21-11, AM21-22, AM21-25 | R09, R11, R12 |
| An edit that replaced a list or an opening but left the sentence after it | 5 | AM10-07, AM11-02, AM11-08, AM11-19, AM21-04 | R06, R11, R16 |
| A later push that cancelled an earlier push's runs, a run of record among them | 8 | AM5-04, AM5-14, AM8-20, AM9-02, AM10-01, AM11-04, AM14-03, AM16-05 | R33, R35; R21 and R07 for the errors that forced a correcting push |
| A session's or a source's claim repeated without checking | 44 | AM3-13, AM3-16, AM3-18, AM5-06, AM5-12, AM7-01, AM7-08, AM8-21, AM9-03, AM10-14, AM13-08, AM13-11, AM17-03, AM17-07, AM17-21, AM18-22, AM18-26, AM18-28, AM18-33, AM18-38, AM18-41, AM18-43, AM18-44, AM18-45, AM19-02, AM19-06, AM19-09, AM19-11, AM19-12, AM19-13, AM19-14, AM19-15, AM19-16, AM19-17, AM20-02, AM20-08, AM20-09, AM21-01, AM21-03, AM21-16, AM21-29, AM21-42, AM21-44, AM21-47 | R16, R17, R28, R29, R44, R53, R54 |
| A count or figure not derived from its source | 30 | AM4-06, AM5-08, AM6-02, AM8-09, AM8-21, AM10-03, AM11-06, AM11-16, AM12-42, AM13-09, AM15-13, AM15-15, AM15-18, AM15-21, AM16-11, AM16-15, AM16-18, AM17-01, AM17-25, AM17-29, AM18-23, AM18-24, AM18-27, AM18-32, AM18-35, AM18-42, AM19-01, AM19-04, AM20-03, AM21-52 | R51 to R53 |
| A summary that said more than, or other than, its source | 53 | AM3-21, AM7-05, AM7-06, AM7-10, AM8-03, AM8-04, AM8-06, AM8-08, AM9-05, AM12-34, AM13-21, AM15-22, AM15-24, AM16-12, AM16-19, AM16-22, AM16-24, AM16-27, AM16-28, AM16-29, AM17-05, AM17-06, AM17-08, AM17-22, AM17-24, AM17-27, AM17-28, AM18-01, AM18-05, AM18-12, AM18-21, AM18-40, AM19-08, AM19-10, AM20-03, AM20-04, AM20-06, AM20-07, AM20-10, AM20-11, AM20-34, AM21-02, AM21-05, AM21-08, AM21-09, AM21-10, AM21-12, AM21-14, AM21-23, AM21-26, AM21-30, AM21-31, AM21-37 | R13, R46, R50 to R52, R59 |
| Something named in a brief, prompt or proposal without reading the code | 35 | AM5-18, AM6-03, AM10-02, AM10-11, AM10-12, AM10-15, AM10-19, AM11-09, AM11-23, AM12-33, AM13-14, AM15-06, AM15-08, AM15-20, AM16-13, AM16-14, AM16-16, AM16-17, AM16-20, AM17-09, AM17-11, AM17-13, AM17-16, AM17-17, AM18-07, AM18-16, AM18-20, AM18-29, AM18-31, AM21-18, AM21-19, AM21-28, AM21-32, AM21-34, AM21-35 | R14, R15, R23 to R25, R51, R57 |
| An earlier test, case, reader, list or entry that a brief or prompt did not name | 42 | AM12-22, AM12-37, AM12-39, AM12-46, AM12-47, AM12-48, AM13-04, AM13-07, AM13-15, AM13-18, AM15-05, AM15-07, AM15-12, AM15-17, AM16-25, AM16-26, AM17-02, AM17-10, AM17-14, AM17-18, AM17-26, AM18-03, AM18-08, AM18-09, AM18-30, AM18-36, AM18-39, AM20-01, AM20-05, AM20-27, AM20-32, AM21-17, AM21-20, AM21-27, AM21-40, AM21-41, AM21-43, AM21-45, AM21-46, AM21-48, AM21-50, AM21-51 | R14, R23, R25, R30, R52, R54 |
| A uses-table row typed by hand | 6 | AM9-09, AM11-30, AM12-31, AM12-43, AM13-02, AM13-20 | R68 |
| A prompt that could not work as written | 22 | AM2-02, AM5-15, AM8-17, AM9-06, AM10-13, AM11-21, AM11-22, AM11-24, AM15-23, AM17-04, AM17-12, AM17-19, AM19-03, AM20-28, AM20-29, AM20-30, AM20-33, AM21-06, AM21-07, AM21-13, AM21-33, AM21-36 | R20 to R22, R25 to R27, R56 |
| A Codex result not read, or not waited for, before the next step | 8 | AM2-06, AM7-13, AM8-01, AM11-17, AM11-28, AM11-29, AM13-05, AM15-09 | R39, R40, R49, R65 |
| A turn ended with the manager's own step undone, or waiting on nothing | 5 | AM7-09, AM8-16, AM11-05, AM11-10, AM21-24 | R41, R42, R48 |
| A question or choice put to Nathan that was not his, or not explained | 8 | AM4-01, AM4-02, AM5-23, AM7-12, AM9-10, AM11-18, AM18-10, AM18-13 | R19, R43, R45, R47 |
| The handoff over its 5 KB limit | 4 | AM8-12, AM11-04, AM11-27, AM19-07 | R07 |
| The classifier given a symbolic or short SHA | 4 | AM3-03, AM3-14, AM5-01, AM13-19 | R38 |
| A logged prevention not run at its next use | 122 | AM8-13, AM8-22, AM10-17, AM10-18, AM11-03, AM11-07, AM11-27, AM11-29, AM12-43, AM12-47, AM13-02, AM13-10, AM13-20, AM14-05, AM15-10, AM15-14, AM16-01, AM18-17, AM18-27, AM18-28, AM18-32, AM18-33, AM18-36, AM19-01, AM19-02, AM19-04, AM19-05, AM19-06, AM19-07, AM19-08, AM19-09, AM19-10, AM19-11, AM19-12, AM19-13, AM19-14, AM19-15, AM19-16, AM19-17, AM19-18, AM19-19, AM20-01, AM20-02, AM20-03, AM20-04, AM20-05, AM20-06, AM20-07, AM20-08, AM20-09, AM20-10, AM20-11, AM20-12, AM20-13, AM20-14, AM20-15, AM20-17, AM20-18, AM20-19, AM20-20, AM20-21, AM20-22, AM20-23, AM20-24, AM20-25, AM20-26, AM20-27, AM20-28, AM20-29, AM20-31, AM20-32, AM20-33, AM20-34, AM21-01, AM21-02, AM21-04, AM21-05, AM21-06, AM21-07, AM21-08, AM21-09, AM21-10, AM21-11, AM21-12, AM21-13, AM21-14, AM21-15, AM21-16, AM21-17, AM21-18, AM21-19, AM21-20, AM21-21, AM21-22, AM21-23, AM21-24, AM21-25, AM21-26, AM21-27, AM21-28, AM21-29, AM21-30, AM21-31, AM21-32, AM21-33, AM21-34, AM21-35, AM21-36, AM21-37, AM21-38, AM21-40, AM21-41, AM21-42, AM21-43, AM21-44, AM21-45, AM21-46, AM21-47, AM21-48, AM21-50, AM21-51, AM21-52 | Each rule's check (section 2): R01, R02, R05, R07, R09, R11, R14, R16, R17, R18, R20, R21, R25, R26, R30, R31, R38, R40, R42, R44, R46, R51 to R54, R56, R57, R59, R62, R68; R69 |

## 7. Events with no standing rule

| Entry | Reason |
|---|---|
| AM5-20 | A scratch worktree restored with `git checkout -- .` kept staged reverted files; the unchanged control failed, the results were discarded and redone, and no record carried them. The entry's own control caught it, and it has no section or prevention (the log's rule for a slip its own tool caught). |
| AM11-13 | A count error in a review prompt, seen before the prompt was given and given as written by choice, with Nathan told. Its section's prevention answers AM11-14 and AM11-15 only; the count is the kind PF02-R53 and the claims checklist already check. |
| AM12-12 | A watch script was run once by a stray pipe while it was only being written; it made read-only requests, its output was discarded, and it stopped at once. Its own process check caught it, with no effect, and it has no section (the log's rule for a slip its own tool caught). |
| AM12-13 | A uses-table row's Session value the table has no option for, refused on the first write; the reading was unchanged, since the script sends only the action text. The table's own validation caught it, with no effect, and it has no section. |
| AM12-16 | Two empty Notion update calls, each refused by the tool before any write. Its own tool caught them, with no effect, and it has no section. |
| AM12-27 | `git merge -F -` with a here-document read no message, so nothing was merged; rerun with the message in a scratch file. Git's own error caught it, with no effect, and it has no section. |
| AM12-44 | An empty Notion update call, refused by the tool before any write. A repeat of AM12-16, with no effect. |
| AM16-03 | A script cut short when it was copied out of the managers' tools, which Python refused to run; the step was done before the commit. Its own tool caught it, with no effect, and it has no section. |
| AM16-09 | `git merge -F -` with a here-document read no message, so nothing was merged. A repeat of AM12-27, caught by git's own error, with no effect. |
| AM21-39 | `git merge -F -` with a here-document read no message, so nothing was merged. A repeat of AM12-27 and AM16-09, caught by git's own error, with no effect. |
| AM18-11 | A stray `rm -f /dev/null` in the manager's own container, seen in the same output and put back at once. Nothing of the repository was touched, and it has no section. |

## 8. Maintenance

- Each new mistakes-log entry names the PF02 rule it broke, or proposes a new or changed rule.
- The manager applies the change to PF02 in the batch that logs the entry (PF02-R69).
- A PF02 change is governing Markdown: the Dev Manager reads it, at a named commit, before its pull request merges (the charter, "Read before it takes effect"). An entry that only repeats a rule, folded in after the pre-merge read, is read in the next consultation instead (PF02-R69).
- PF02's revision history records each change.
- A batch that changes a passage a PF02 rule cites, in a governing home or in the next-manager start procedure, checks that rule's gist and "Home" line in the same batch, and corrects PF02 if they no longer hold; that correction, like any PF02 change, goes to the Dev Manager's read. The start procedure is not governing Markdown under the charter, so a change to a passage PF02 cites there reaches the Dev Manager only this way (DM-76).
- Entries added to the log after `553d9ed96bf3fb32e57e3ecf59d759eb3bcadf53` are folded in by the manager at integration, under this rule.
- **Folded in at integration** (App Manager 12, 17 November 2026): AM11-30 into PF02-R68 (DM-76, HH12); AM11-31 into R12; AM11-32 into R20; AM11-33 into R04; AM12-01 into R38; AM12-02 into R53; AM12-03 into R13; AM12-04 into R01; AM12-05 into R37; AM12-06 into R18; AM12-07 into R02; AM12-08 into R60; AM12-09 into R57. R13, R18, R37, R38 and R53 gain the addition each entry's prevention sets; the others are repeats of their rule as it stands. No entry is retired, and none is an event with no standing rule.
- **Folded in after PR48's merge** (App Manager 12, 17 November 2026): AM12-10 into PF02-R42, which gains the addition its prevention sets and a check line covering it; AM12-11 into R01, a repeat of the rule as it stands; AM12-12 into section 7, an event with no standing rule; after PR49's merge, AM12-13 into section 7 too, and AM12-14 into R09, which gains the addition its prevention sets and a check line covering it; after PR50's merge, AM12-15 into R54, a repeat of the rule as it stands; after PR51's merge, AM12-16 into section 7; after DM-86, AM12-17 into R59, a repeat of the rule as it stands; after PR52's merge, AM12-18 into R50 and AM12-19 into R01, each a repeat of its rule as it stands; after PR53's merge, AM12-20 into R01, a repeat of the rule as it stands, and AM12-21 into R42, which gains the addition its prevention sets and a check line covering it. The Dev Manager reads them before the pull request that carries them merges.
- **Folded in for revision 1.8** (App Manager 12, 19 November 2026, after M09): AM12-22 and AM12-24 into PF02-R14, which gains a sentence on earlier tests, the tests that pin them and the records that state a count (DM-93 section 3.1); AM12-23 and AM12-28 into R01 as repeats; AM12-25 into R17 as a repeat of its check; AM12-26 into R30, which gains a sentence on entries due at the next change to an owned file; AM12-27 into section 7; AM12-29 into R61, which gains a sentence on taking `main`'s merge commit before the receipt; AM12-30 into R04 as a repeat, and into R46, which gains a sentence on the handoff's summaries. R19 changes with Nathan's direction OD-75 (D-07). Each changed rule's check line covers its addition.
- **Folded in for revision 1.9** (App Manager 15, 22 December 2026, on Nathan's direction, OD-95): the 67 entries AM12-31 to AM15-18, each named in the sources of the rule it broke, and AM12-44 in section 7. The rules that gain words say so above. R25 is rewritten, R11's check becomes a search for old values, R12's a comparison from the stamp's commit, R40 and R42 are brought up to DM-104 and OD-83, and R69 is new.
- **Folded in for revision 1.10** (App Manager 16, 23 December 2026): AM16-01 into R38, a repeat (with PR67); AM16-02 into R11, whose comparison gains two bullets; AM16-03 into section 7; AM16-04 into R11, a repeat its new comparison covers; AM16-05 into R35, which gains a sentence; AM16-06 into R52, a repeat. The Dev Manager approved 1.10 to here at `6d37b76` (DM-114). Then AM16-07 into R11, a repeat; AM16-08 into R58, which gains a sentence; OD-100 into R39; AM16-09 into section 7, a repeat of AM12-27; and AM16-10 into R58, a repeat. The Dev Manager approved 1.10 to here at `75f19f7` (DM-115). After that read, for the next: AM16-11 into R53 and AM16-12 into R51, both repeats, approved at `705fbb5` (DM-116); AM16-13 into R14, a repeat; and AM16-14 into R51, a repeat, whose added sentence now names "none is known" too, approved at `0dd0bdf` (DM-117); and AM16-15 into R51, a repeat, in DM-118's own places. For the next read: AM16-16 into R14 and R23, repeats, and into R30, which gains a sentence on the brief; AM16-17 into R51 and AM16-18 into R53, repeats; and AM16-19 into R51, a repeat, and into R18, which gains a sentence on words put in by script; approved at `9fd73e5` (DM-120). After that read: AM16-20 into R14 and AM16-21 into R03, both repeats; and AM16-22 into R59, a repeat, which gains a sentence on a rule's condition; and AM16-23 into R02, a repeat; approved at `c0d9009` (DM-122). After that read: AM16-24 into R51, a repeat, and AM16-25 into R30, a repeat, which gains a sentence on the search; AM16-26 into R25, a repeat; and AM16-27 into R51, a repeat; approved at `612df8d` (DM-123). After that read: AM16-28 into R51 and AM16-29 into R50, both repeats; approved at `4b0ba49` (DM-124). After that read: AM17-01 into R53, a repeat; AM17-02 into R25 and AM17-03 into R54, both repeats, each of which gains a sentence and a check; approved at `c076778`, with a sentence more in each (DM-125). After that read: AM17-04 into R20, AM17-05 and AM17-06 into R51 and AM17-07 into R54, all repeats, with no rule changed; approved at `f51798d` (DM-126). After that read: AM17-08 into R51, AM17-11 into R14 and AM17-12 into R18, repeats; AM17-09 into R23 and AM17-10 into R30, repeats, each of which gains words; AM17-13 and AM17-16 into R14 and AM17-14 into R25, repeats; and AM17-15 into R68, which gains a sentence; approved at `b4b71e3` with a sentence more in R14 and in R68 (DM-127). After that read: AM17-17 into R14, AM17-18 into R30, AM17-19 and AM17-26 into R25, AM17-20 into R01, AM17-21 and AM17-24 into R54, AM17-22 into R51, AM17-23 into R03, AM17-25 into R53 and AM17-27 into R50, all repeats; approved at `0148570a`, with words more in R44 and a sentence more in R54 (DM-128) (App Managers 17 and 18). After that read: AM17-28 into R54, AM17-29 into R53, AM18-01 into R51, AM18-02 into R16, AM18-03 into R25, AM18-04 into R31, AM18-05 into R51, AM18-06 into R02 and R11, AM18-07 and AM18-08 into R14, AM18-09 into R30 and AM18-10 into R45, all repeats, with no rule changed, and AM18-11 into section 7; AM18-12 into R59 and AM18-13 into R45, repeats, approved at `83d1a87` (DM-132). After that read: AM18-14 into R01, AM18-15 into R11, AM18-16 into R59, AM18-17 into R69, AM18-18 into R02, AM18-19 into R11, AM18-20 into R14, AM18-21 into R59 and AM18-22 into R54, all repeats, and into R14 a sentence on a setting that says what stored values mean, approved at `0022b87` with the Dev Manager's words (DM-133; App Manager 18). After that read: AM18-23 and AM18-24 into R53, repeats, with no rule changed, approved at `a6fd6a7` (DM-134). After that read: AM18-25 into R56, which gains a sentence on a rule that judges runs; and AM18-26 into R54, AM18-27 into R53, AM18-28 into R54 and AM18-29 into R14, repeats; approved at `9278a3e` with the Dev Manager's words (DM-135; App Manager 18). After that read: AM18-30 and AM18-31 into R14, AM18-32 into R53 and AM18-33 into R54, repeats, with a sentence in R54 on what a verification lists; approved at `eb07135` with the Dev Manager's words (DM-136; App Manager 18). After that read: AM18-34 into R11, whose check gains the Work Register's rows, and AM18-35 into R53, repeats; approved at `0b3bcc1` with the Dev Manager's words (DM-137; App Manager 18). After that read: AM18-36 into R25, a repeat, whose first step and check gain the condition; approved at `2aa2047` with the Dev Manager's words (DM-138; App Manager 18). After that read: AM18-37 into R02, a repeat; and AM18-38 into R54 and AM18-39 into R30, repeats, whose rules and checks each gain words; approved at `d584be8` with the Dev Manager's words (DM-139; App Manager 18). After that read: AM18-40 into R59, a repeat, whose rule and check gain the prompt; approved at `b559d7e` with the Dev Manager's words (DM-140; App Manager 18). After that read: AM18-41 into R54 and AM18-42 into R53, repeats; and AM18-43 and AM18-44 into R54, repeats, whose rule and check gain what a correction displaces; approved at `e0d7a6a` with the Dev Manager's words (DM-141; App Manager 18). After that read: AM18-45 into R54, AM18-46 into R02 and AM19-01 into R53, repeats, with no rule changed; AM19-02 into R54, a repeat, whose rule and check gain who a correction is tried by; AM19-03 into R22, whose rule and check gain the remote branches and the first push; and AM19-04 into R53, a repeat; approved at `4855f7d` with the Dev Manager's words (DM-142; App Manager 19). After that read: AM19-05 into R31 and AM19-06 into R54, repeats, with no rule changed; AM19-07 into R07, a repeat, whose check gains the command that stops; and AM19-08 into R26, a repeat, with no rule changed; approved at `37f5772` (DM-143; App Manager 19). After that read: AM19-09 and AM19-11 to AM19-17 into R54 and AM19-10 into R51, repeats; after PR80's merge R54's rule and check gain how a line is read, and the sweep that is held against a known fault, which AM19-12 to AM19-14 set; and AM19-18 into R01 and AM19-19 into R09, repeats, with no rule changed (App Manager 19); and AM20-01 into R25, a repeat, whose fourth step gains what the trial tries, and AM20-02 into R54, a repeat, with no rule changed (App Manager 20); approved at `bfdfeb5b` with one sentence more in R54 and in its check, the Dev Manager's words (DM-144). After that read: AM20-03 into R54, whose added sentence it set, and into R57, a repeat; and AM20-04 into R51 and AM20-05 into R25, repeats; with no rule changed; approved at `0c51f58c` (DM-145). After that read: AM20-06 into R54 and R51 and AM20-07 into R51, repeats, with no rule changed; and AM20-08 into R54, whose rule and check gain two points; approved at `a98adf7f`, the second point in the Dev Manager's words (DM-146). After that read: AM20-09 into R54, and AM20-10 into R25 and R51, repeats, with no rule changed; approved at `b678cb99` (DM-148). After that read: AM20-11 into R51 and R54, AM20-12 into R01, and AM20-13 into R54, repeats, with no rule changed; approved at `b5f9bd70` (DM-149). After that read: AM20-14 into R54, and AM20-15 into R07, repeats, with no rule changed; AM20-16 into R54, which gains a sentence; and AM20-17 into R54, a repeat; approved at `4e26a9ef`, with "different" in that sentence (DM-150). After that read: AM20-18 and AM20-19 into R54, repeats, with no rule changed; and AM20-20 into R54, which gains a sentence; approved at `a5e7b1d6` (DM-151). After that read: AM20-21, AM20-22, AM20-23 and AM20-24 into R54, repeats, with no rule changed; approved at `266b893d` (DM-152). After that read: AM20-25 into R62 and AM20-26 into R02, repeats, with no rule changed; approved at `6982a69b` (DM-153). After that read: AM20-27 and AM20-29 into R25, AM20-28 into R20 and AM20-31 into R05, repeats, with no rule changed; and AM20-30 into R27, whose rule and check gain a test that has to fail on an old version; approved at `e2f7eaa6`, with the Dev Manager's words in R27 (DM-154). After that read: AM20-32 into R25, AM20-33 into R20 and AM21-01 into R44, repeats, with no rule changed (App Manager 21). Then AM21-02 and AM21-04 into R51 and AM21-05 into R57, repeats; and AM21-03 into R17, which gains a sentence and a check (App Manager 21). The Dev Manager approved 1.10 to here at `14feaaf` (DM-155). Then AM21-06 into R20, AM21-07 into R16, AM21-08 into R54, AM21-09 into R51 and AM21-10 into R59, repeats; AM21-11 into R11, whose comparison changes by one placeholder; and AM21-12 into R54, a repeat (App Manager 21). The Dev Manager approved 1.10 to here at `261d4d0` (DM-156). After that read: AM21-13 into R56 and AM21-14 into R51, repeats, with no rule changed; and, once M12 had merged, AM20-34 and AM21-15 into R17 and AM21-16 into R16, repeats, with no rule changed (App Manager 21); approved in DM-157, a read of `d148f22`. After that read: AM21-17 into R30, a repeat, whose check gains the table's last line, and into R26, which gains a sentence and a check; AM21-18 into R14, a repeat, whose check gains the rules; and AM21-19 into R14 and R51, repeats; and AM21-20 into R30, a repeat, whose rule gains the record of the item before; and AM21-21 into R26, a repeat, whose check gains a screen's states (App Manager 21); approved in DM-158, a read of `1503a3e`. After that read: AM21-22 into R11, a repeat, whose check gains the register page's line; AM21-23 into R30, a repeat, whose check gains an entry's condition; AM21-24 into R42, a repeat, whose rule gains a sentence on a session's branch; AM21-25 into R11, a repeat, whose comparison gains the open pull request; AM21-26 into R18, a repeat, whose check gains a few words; AM21-27 into R46, which gains a sentence; AM21-28 into R26, a repeat, whose check gains a few words; AM21-29 into R17, a repeat, whose rule names the item's brief; AM21-30 into R51, a repeat; AM21-31 into R54, a repeat, whose check gains a few words; and AM21-32 into R14, a repeat, which gains a sentence (App Manager 21); approved in DM-159, a read of `17c4ec4`, with the Dev Manager's words in R11's comparison and at the end of R14's sentence. After that read: AM21-33 into R21, AM21-34 and AM21-35 into R14, AM21-36 into R11 and R20, AM21-37 into R51 and R54 and AM21-38 into R26, repeats, with no rule changed beyond those words; AM21-39 into section 7; and AM21-40 into R52, AM21-41 into R25, AM21-42 into R54, AM21-43 into R30 and AM21-44 into R54, repeats; and AM21-45 into R25 and AM21-46 into R30, repeats, each of which gains a sentence, R30's check too; and AM21-47 into R54, a repeat, which gains a step, in its check too (App Manager 21); approved in DM-160, a read of `3dc68ca7`, with the Dev Manager's words in R25. After that read: AM21-48 into R54, a repeat, and AM21-49 into R69, with no rule changed; and AM21-50 and AM21-51 into R54 and AM21-52 into R53, repeats. The words that R54 and R69 gain wait for the first batch after AC3-B's merge (App Manager 21).

## 9. Revision history

1.0 — established from the mistakes log at `553d9ed96bf3fb32e57e3ecf59d759eb3bcadf53`, AM2-01 to AM11-29, 167 entries (M08; OD-66): 68 rules in 11 groups, 3 entries retired, 2 events with no standing rule; with the Dev Manager's read applied at integration (DM-76, a read of `9a90bd8`) and the log's later entries folded in (AM11-30, into PF02-R68; AM11-31 to AM12-09, each into the rule it broke, as section 8 lists), and the check lines of R18, R37, R38 and R53 extended to cover those additions at the Dev Manager's pre-merge read (DM-82, NN1 to NN4).

1.1 — AM12-10 folded into PF02-R42 (App Manager 12, 17 November 2026, after PR48's merge at `c7716e3`): a watch finds what it waits for by the pull request and the head it is for; the check line covers it. AM12-11 folded into R01 as a repeat; AM12-12 into section 7. For the Dev Manager's read before its pull request merges.

1.2 — AM12-13 placed in section 7, an event with no standing rule, and AM12-14 folded into PF02-R09, which gains a sentence on a new table row and a check line covering it (App Manager 12, 17 November 2026, after PR49's merge at `cf0ac60`). For the Dev Manager's read before its pull request merges.

1.3 — AM12-15 folded into PF02-R54 as a repeat (App Manager 12, 17 November 2026, after PR50's merge at `0a0c4fd`): a session's statement written as fact, with citations that do not say it. For the Dev Manager's read before its pull request merges.

1.4 — AM12-16 placed in section 7, an event with no standing rule (App Manager 12, 17 November 2026, after PR51's merge at `a316a3a`). For the Dev Manager's read before its pull request merges.

1.5 — AM12-17 folded into PF02-R59 as a repeat (App Manager 12, 17 November 2026, after DM-86): a decision message's summary of the record put four facts more strongly than the record. For the Dev Manager's read before its pull request merges.

1.6 — AM12-18 folded into PF02-R50 and AM12-19 into R01, each as a repeat (App Manager 12, 17 November 2026, after PR52's merge at `d57da65`): an owner direction's row that went beyond his words, and a listing time not read from a clock. For the Dev Manager's read before its pull request merges.

1.7 — AM12-20 folded into PF02-R01 as a repeat, and AM12-21 into R42, which gains a sentence on how a watch reads GitHub, keeps the scheduled wake-up as its only watch (DM-91), and gains a check line covering it (App Manager 12, 18 November 2026, after PR53's merge at `15d54f6`): two times written before the clock was read, and GitHub read by `curl` and `gh api` outside the GitHub tools. For the Dev Manager's read before its pull request merges.

1.8 — The entries AM12-22 to AM12-30 folded in, as section 8 lists, and PF02-R19 changed for Nathan's direction of 19 November 2026 (OD-75, M09's D-07): a fix that changes a security-boundary decision goes to the Dev Manager first, any other fix goes on the pre-merge read's list, and a correction pass is only for a defect in application behaviour, at a security boundary, or a false claim (App Manager 12, 19 November 2026, after M09). R14, R30, R46 and R61 gain the additions their entries set, with check lines covering them. Revision 1.8 was tabled by OD-72 and is folded into the D-07 change, as the manager recommendation Nathan accepted on 19 November proposed (OD-75). For the Dev Manager's read before its pull request merges (DM-94).

1.9 — The entries AM12-31 to AM15-18 folded in, on Nathan's direction (OD-95), as section 8 lists. Two failures recur most: an earlier test, case or reader that a brief or prompt did not name, and a Notion sync that checked only what it had edited. R25 is now five steps, with a narrow allowance for an assertion the brief already settles; R11's check is now a search for old values. R69 is new: a lesson reaches its rule in the batch that logs it. R40 and R42 are brought up to DM-104 and OD-83 (App Manager 15, 22 and 23 December 2026). R11's second script, R12's comparison, R25's second bullet and R69's last sentence are in Dev Manager 8's words (DM-112).

1.10 — AM16-02 folded into PF02-R11, whose comparison script now names the "Phase" and "Next items" bullets, AM16-03 placed in section 7, and AM16-04, a repeat, named in R11's sources; R35 gains the two runs of one push (AM16-05), and AM16-06 joins R52's sources (App Manager 16, 23 December 2026, after PR67's merge at `78c8f18`). Approved at `6d37b76` (DM-114). After that read, for DM-115: AM16-07 in R11's sources, R58's sentence on a review's report (AM16-08), R39's on Codex's usage limits (OD-100), AM16-09 in section 7, and AM16-10 in R58's sources. Approved at `75f19f7` (DM-115). After DM-118: R30's sentence on the brief (AM16-16) and R18's on words put in by script (AM16-19). Approved at `9fd73e5` (DM-120). After that: R59's sentence on a rule's condition (AM16-22), approved at `c0d9009` (DM-122); and R30's sentence on the search (AM16-25), approved at `612df8d` (DM-123). After that: R25's sentence on the readers of a widened count (AM17-02), and R54's on a session's sentences (AM17-03), approved at `c076778` with the Dev Manager's additions (DM-125). Then R23's sentence on a brief's owned paths (AM17-09), and R30's on the search by file name and on an entry sent on (AM17-10); and R68's on the words of a reading (AM17-15); all approved at `b4b71e3`, with the Dev Manager's sentence in R14 on platforms and packages and its words in R68 (DM-127). Then its words in R44 on where a prompt's text begins, and its sentence in R54 on a test of the manager's own that finds nothing (DM-128). From DM-129 on, each change to a rule stands in section 8, with the report that approved it.
