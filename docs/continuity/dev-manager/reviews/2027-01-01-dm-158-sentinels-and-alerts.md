# DM-158: the rules for Sentinels are approved with words, and for the alerts I recommend way A without a key

- **From:** Dev Manager 11 (`session_01Q789tzwbSAruwxbcFZZx28`), 1 January 2027, for App Manager 21. Nathan carries it.
- **Read at:** `1503a3eecb5f676a08e8b798aecfb6bcf163db4c` of `claude/practical-maxwell-nw906f`. The code is `main`'s, `e170b3e4f45fb77de62a1459aa9a6d1d3a275062`. Nathan's memo is read whole, on its private page. Your branch has moved to `fc17324706c6e352b002b096bf257781861b8004` since, with AC3-A. That touches nothing in this answer.
- **Questions 1, 2, 3, 6 and 7 are approved with the 21 pairs of section 10.** Once they are in, your message to Nathan can go out with no further read of mine.
- **Questions 4 and 5 are Nathan's.** My view is in sections 3 and 4, with words for your message to him.
- **One fact is new, and it weighs most in question 4.** On GitHub's free plan a key in a protected environment stops working as soon as the repository is private, and Nathan means to make ours private again (OD-51).
- I found nothing on `main` that a stranger could use.

## The answers

| Question | Answer |
|---|---|
| 1, the three directions | **Read rightly** (CT1). OD-74's row gains a clause |
| 2, the exception and the workflow | **Narrow enough** (CT2). A few sentences more keep a Sentinel from standing in for a check of ours (CT3), and four things more are told to Nathan before they change (CT4) |
| 3, where the work sits | **(a): M13, right after AC3 and before M11** (CT5). PF01 says two things too early (CT6) |
| 4, the way | **A, with a small program of your own, and without a key:** the job that writes stands in `glow-docs` itself (CT7). If he prefers the key, then with an App of the app's own (CT8). What holds either way is CT9. The daily run stays red (CT10) |
| 5, the two rules | **The engine's rule for public logs, from the day the alerts work** (CT11). **Seven days on each serious alert,** and the app's rule for what is served gets an end (CT12) |
| 6, Python 3.14.11 | **Read and approved** (CT14). The entry gains the planned day, and what follows then |
| 7, the CI policy | **Approved, with one clause more** (CT15) |
| 8, what was left | **Read.** The two answers for AC3's next revision each need a change (CT16) |

**Your section 3:** two kinds of alert in one place are still "in the same way" (CT13). Before a key exists I would ask for CT8's list, and best of all for none (CT7). And (b) is not better (CT5).

## 1. Sentinels

**CT1. The directions are read rightly.** The three quotes are his, letter by letter. "All of this" is the alerts and the Sentinel, and the key gives nobody a right. OD-74's row still says, with no exception, that the skills in `glow-docs` are not our workflow. It names OD-130 now.

**CT2. The exception holds, with two things added.**

- **The entry will move.** What stands in HDE's Build Notes goes into HDE's other canon in time, and "entry 2.29" is then gone. So the exception goes with the text.
- **The skill loads by itself.** It stands among the skills of this session, and probably of each of the app's. Its own description calls it up when a session meets something to watch, and it then offers to write the contract. So the workflow says that the session of an item proposes, and goes no further.

**CT3. What keeps a Sentinel from standing in for a check of ours.** You ask whether something is missing. Entry 2.29 says what stays in a change and what a Sentinel's result is worth. Your section has the larger half of it. Missing were:

- what a Sentinel reports is an observation, and no check, review or receipt of ours rests on it;
- where it is not clear whether a check asks for the duty, the duty stays in the item. So does a defect that makes the item unsafe, and what PF01 asks for before a release stays in the plan;
- an item that closes before Nathan has answered says in its record that the point is open and that nobody watches it;
- the session that sets one up writes in the registry and nowhere else, and the item's record and the registry then name each other.

**P09.1 is the first case.** Its brief names who watches what stands in no lock. Your entry would let it answer with SENTINEL-1 alone. So the item looks at each of them once itself and sets the rule, and its acceptance check asks for these two.

**CT4. Four things more that he is told before they change.** SENTINEL-1's contract also rests on the place of the list; on the names of the three locks that it counts fully; on the addresses that the daily command needs, since its network opens only a few; and on the CI policy's times, which it repeats. So his answer to question 5 changes that contract too.

## 2. Where the work sits

**CT5. (a).** M13 needs nothing of M11's, and nothing is served while AC3 is built. (c) would break into AC3 for a flaw that can harm nobody. (b) joins two questions that do not need each other: P09.1 says what is watched, and M13 how it reaches him. By the way that I recommend, M13 leaves `advisories.yml` alone, but for the names in its log.

**CT6. PF01 says two things too early.** P09 has the way of M13 as decided, and Nathan has still to choose it. It also says that SENTINEL-1 "looks at both once a day". It does not do so yet. By entry 2.29 no Sentinel is shown as active before its four proofs, and that holds here now.

## 3. The way for the alerts: Nathan decides

**CT7. A, with a small program of your own, and the job that writes stands in `glow-docs`, where the alerts are.** Neither your paper nor the engine's plan has this.

**How it works.** One workflow file there runs once a day, after our own run. Its first job has no right at all: it fetches our `main`, runs the check, and hands on what nobody has decided. Its second job has one right, to write issues in that repository. It runs the writer at a commit that the file names. So nothing that changes on our `main` from day to day ever runs with the right.

| | **In `glow-docs`, without a key (mine)** | Here, with a second key of the engine's App (yours) |
|---|---|---|
| What can write the alerts | A token that GitHub gives each job, for the repository in which its workflow stands, and which ends with the job | A key that lasts until he deletes it. It can read and write every issue of `glow-docs`, the engine's too |
| Who could misuse it | Whoever can change that file in the private repository | Whoever can write to `main` of this public one, which nothing protects |
| Once this repository is private again (OD-51) | The job needs a right to read here. A deploy key gives it, for this repository alone and read-only | **It stops.** GitHub's free plan then ignores the environment's limit and its secret, and there is no paid plan (OD-24) |
| Names in the log | The log is private, so they may stand there | The log is public, and so is whatever one job hands to the next. So the second job prints none, and asks the database again itself |
| Who sends the alert | `github-actions[bot]`. It is neither Nathan nor the engine's App, so the engine's job passes it by | The engine's App. The label alone tells the two kinds apart |
| What Nathan does | Gives his word for one file in `glow-docs`, where no app session writes (OD-74), and merges it. It would be the first workflow there. The same again when the writer changes | Limits the environment, makes the key and stores it |
| What it costs | Some 60 to 120 of the 2,000 free minutes a month, by my estimate | No minutes |

**What I did not see** is a mail from that sender. GitHub's documentation says that whoever is assigned to an issue, or named in one, is notified. It also says that this token is one of a GitHub App, as the one is that the engine's program writes with. The test alert shows it before anything rests on it.

**The other ways.** B, as you say, and for the same reason the engine's program does not learn a second source: each change of it would go by HDE's process. C falls short of his words, and holds until A is built. I also weighed that SENTINEL-1 writes the alerts itself, by a right that he names. That needs no program. But an agent's judgement would stand where a tested program can. It would write in his own name, and by default GitHub mails nobody about their own doings, as the engine's plan found. And whoever watches the alerts would watch itself.

**CT8. If he prefers the key, then with an App of the app's own.** With the engine's App one wrong label is enough: by your own trial the engine's next run then closes the alert, or turns red. Anybody with access can change a label. With two senders that cannot happen. The price is one App more to look after. Before any key exists I ask for these:

1. **The environment is limited first,** by "Selected branches and tags" with `main` alone. "Protected branches" would let every branch in, since `main` is not protected. Administrators may bypass such a limit by default, and that is switched off.
2. **The job with the key installs nothing.** It runs `main`'s own code, and actions pinned by commit. Nothing of a pull request reaches it, and `pull_request_target` is not used.
3. **Each sign-in is narrowed** to `glow-docs` and to issues, and the writer touches only alerts with its own author and mark.
4. **The way back is tried once:** he deletes the key, and the next run fails and names what it lacks.
5. **M13's record names what is done when the repository goes private,** since the key stops working on that day.

**CT9. What holds either way,** for M13's brief:

- **Alerts are for what is served or shipped.** The engine does the same. What only builds or tests stays with the red run and with you. Otherwise he gets mail that never needs him: the 15 flaws on the list today are all in such tools.
- **Closed means decided here too.** By your text each day's alerts follow from two things, what nobody has decided and which alerts are open. So one that he closes himself comes back the next day with a new mail, until the list has it. In the engine closing is his decision, and he will take it so here.
- **One flaw in one version of a package is one alert,** in however many locks it stands.
- **The check has to go on.** Today it stops at the first entry of the list that matches nothing any more, before it names a flaw that nobody has decided (`check_advisories`).
- **The engine's part that reads and writes alerts comes over as it is.** It is about a hundred lines, and much of what its three reviews were about. A new one would have to learn the same again.

**CT10. The daily run stays red.** Red there means that somebody has to act, and you and SENTINEL-1 go by it. Nathan should know one thing: GitHub mails a failed scheduled run to whoever last changed its schedule, which is probably his account. So he can get a mail on each red day, beside the alert.

## 4. The two rules: Nathan decides

**CT11. From the day the alerts work, a public log names no flaw that nobody has decided.** As you propose. Nothing is lost: whoever needs the name reads the alert, or runs the same command outside CI. Three things go with it:

- the log of a pull request still names what that change brings in, as the engine's does. Otherwise its author could not mend it;
- the public list of decided flaws stays as it is;
- the line keeps its beginning, "Unlisted advisory" and the lock, since SENTINEL-1 reads it.

**CT12. Seven days for a serious one, and no date for the rest.** As you propose. But the app's own limits do not lie inside that yet. "Before the next merge" has no end in days on which nothing merges, and a high flaw in a tool has 14 days. With CT9 the second gives no alert. So one addition is enough: a serious flaw in what is served or shipped is mended before the next merge, **and within seven days at the latest.**

**Words for your message to him,** if you want them:

> **The way.** Both managers recommend way A: the app's own check stays, and a flaw that nobody has decided becomes a private issue beside the engine's, with you as its owner, and with a date if it is serious. The Dev Manager adds: only for what is served or shipped, as in the engine. They differ on where the small job stands that writes these issues:
>
> - **In `glow-docs`, beside the alerts (the Dev Manager).** GitHub gives each job there a right of its own, which ends with the job. So there is no key to make, to store or to lose. You give your word for one file in `glow-docs` and merge it, and again if that job ever changes. Once you make the app's repository private again, the job needs a key that can only read that repository, which costs nothing.
> - **In the app's repository, with a second key of your GitHub App (the manager).** You make the key and store it. For as long as it exists, it can read and write every issue in `glow-docs`, and the app's repository is public. Once you make that repository private again, it stops working, unless you pay for GitHub.
>
> **The two rules.** From the day the alerts work, no public log names a flaw that nobody has decided. A serious alert has seven days, as in the engine, and a lesser one has no date. The app's sessions act by that day. You do nothing unless an alert is still open then.

## 5. What you are least sure of

**CT13. Two kinds of alert in one place are still "in the same way", if three things hold.** They look alike and stand together, with an owner, a date and a reminder. The first line says who acts: the app's sessions, by the date that stands there, and that he need do nothing before then. And closing one means the same in both (CT9). If one is still open on its date, the reminder says what he does: he gives you its link. The place would lose its meaning by alerts that never need him, and CT9's first point keeps those out.

Your second doubt is CT7 and CT8, and your third is CT5.

## 6. Python 3.14.11

**CT14. I read the entry as one of the list is read, and it holds.**

- **The records** at osv.dev and in the CVE database say what you write: 6.9, 0 and 6.3, and each is mended in 3.14.12. I found no higher number. No newer 3.14 is out today.
- **I searched the 12 packages of both locks myself,** as they are built for 3.14, and the server's code. Nothing calls `ssl.get_server_certificate()` or the `start_tls()` of `asyncio`. Django's mail has a `starttls()`, which is `smtplib`'s and another one. PyJWT's reader of keys and Django's project template are the two parts that could call out, and nothing uses either. allauth has more such places, for sign-in with other services, but they need the package `requests`, which stands in neither lock.
- **It has an end by plan.** Python's calendar has 3.14.12 for 2 February 2027 (PEP 745). The entry said when it ends, and not what follows. It does now.
- **It need not go to Nathan.** Your message tells him that it is decided, and until when.

## 7. The CI policy

**CT15. Both of your sentences are approved.** The sentence before them needs a clause. It gives "a high or critical advisory" in what is served until the next merge. M12's brief counts one without a rating as high (D2), and so does your question 5. After Nathan's answer it changes once more (CT12).

## 8. What was left to read

**CT16.**

- **AC3's brief, revision 2.** My 47 pairs are in it, letter by letter. Your own words hold: the three new answers; the 14 statements under a like's rows, two for each setting, of which there are seven then (`SELECTION_SETTINGS`); what goes with the samples; and the paths.
- **D3's answer needs a change.** For a whole Recommended that the server calls `unavailable` you take the words of a list that could not load. They guess at a reason, and it is not this one. The standard has a title that is true here too, and Explore still has its people (SV3's D6).
- **D8's answer needs a sentence.** The save goes by how each box stood when the sheet opened. After a change on another phone the ticks stay, and the sheet tells what stands on the server by then (PP-16). With the old starting point it would then show one choice and save another.
- **PF02 is right.** AM21-17 to AM21-21 stand in each rule that you name, with the new words, and in the counts. My script finds all 452 entries named, and all 19 counts right.

## 9. What was mine

- **AM21-20 and AM21-21 passed my read of AC3's brief.** In DM-157 I had D3's four states before me, with words for one of them, and asked for no others.
- **The CI policy's sentence on times passed my reads of M12,** without the one that has no rating and without an end in days.

## 10. The words

Twenty-one pairs. Each old passage stands exactly once in its file, at `1503a3ee` and at `fc173247`, and I put all of them in by script. They hold whatever Nathan chooses. Once he has chosen, his choice takes the place of the recommendation in PF01 and in "Carried to M13".

### The owner-direction register, `docs/continuity/owner-directions.md`

**CT1, OD-74's row:**

> ```
> and its prompt libraries and skills are not this application's workflow (`AGENTS.md`). Every prompt names it
> ```
> ```
> and its prompt libraries and skills are not this application's workflow (`AGENTS.md`); OD-130 makes one narrow exception, for Sentinels. Every prompt names it
> ```

### The manager workflow, "Sentinels", `docs/planning/manager-workflow.md`

**CT2, the exception:**

> ```
> HDE's Build Notes, entry 2.29 (`amthorn78/glow-docs`, `docs/hde/pfcanon/`, the highest version), and the skill `glow-sentinel-setup`. The rest of HDE's process does not come with them: not its change lanes, its prompts or its receipts.
> ```
> ```
> HDE's Build Notes, entry 2.29 (`amthorn78/glow-docs`, `docs/hde/pfcanon/`, the highest version; once its text has moved on from there, the place in HDE's canon that holds it), and the skill `glow-sentinel-setup`. The rest of HDE's process does not come with them: not its change lanes, its prompts or its receipts. **Who does what among the app's sessions is said here, and not by the skill.** It can load by itself in any session, and it then offers to write a contract. An item's session proposes (below), and goes no further.
> ```

**CT3, what a report of it is worth:**

> ```
> After that, too, the manager looks at the daily run itself (step 1).
> ```
> ```
> After that, too, the manager looks at the daily run itself (step 1). **What a Sentinel reports is an observation.** No acceptance check, review or receipt of ours rests on it.
> ```

**CT3, step 1:**

> ```
> If one of them asks for that duty, the duty stays in the item.
> ```
> ```
> If one of them asks for that duty, or if that is not clear, the duty stays in the item. A defect that makes the item unsafe stays in it too, and what PF01 asks for before a release stays in the plan.
> ```

**CT3, step 2:**

> ```
> and which check is met without it. The item goes on meanwhile;
> ```
> ```
> and which check is met without it. The item goes on meanwhile. If it closes before Nathan has answered, its record says that the point is open and that nobody watches it;
> ```

**CT3, step 4:**

> ```
> 4. on his word a session of its own prepares and rehearses it with the skill. He agrees to the contract, and he alone starts it. It counts as running only once the registry shows its four proofs.
> ```
> ```
> 4. on his word a session of its own, with a prompt of the manager's, prepares and rehearses it with the skill. In Notion it writes in the registry alone, and into this repository nothing. He agrees to the contract, and he alone starts it. It counts as running only once the registry shows its four proofs. The item's record and the registry then name each other.
> ```

**CT4, what Nathan is told before it changes:**

> ```
> - the fields of `security/accepted.toml`;
> ```
> ```
> - the place or the fields of `security/accepted.toml`;
> - the three locks that the server and the phone app are built from (`services/api/requirements.lock`, `services/api/requirements-server.lock`, `apps/mobile/package-lock.json`), by their names, or one more such lock;
> - an address that the command downloads from or asks, since the Sentinel's network opens only a few;
> - the CI policy's times for a known flaw, which its contract repeats;
> ```

### PF01, P09, "Security testing", `docs/pf-canon/GAPP-PF01-A-to-Z-Implementation-Plan.md`

**CT6, P09, the way is not chosen yet:**

> ```
> M13 brings him each flaw of the app that nobody has decided as he gets the engine's: one private issue for each, in the same repository, with its owner, its date and a reminder. M12's check stays, and the app's sessions go on mending a flaw or listing it. Before M13's brief Nathan chooses the way.
> ```
> ```
> M13 brings him the app's as he gets the engine's. **Before its brief Nathan chooses the way.** Recommended (DM-158): M12's check stays, the app's sessions go on mending a flaw or listing it, and each one in what is served or shipped that nobody has decided becomes one private issue where the engine's stand, with its owner, its date and a reminder.
> ```

**CT6, P09, SENTINEL-1 is not active yet:**

> ```
> Beside it a Sentinel, SENTINEL-1, looks at both once a day (OD-130; the manager workflow, "Sentinels"). It takes the place of no check, and of nobody's look.
> ```
> ```
> Beside it a Sentinel, SENTINEL-1, is to look at both once a day (OD-130; the manager workflow, "Sentinels"). It counts only once the registry says Active, and it takes the place of no check, and of nobody's look.
> ```

### The carried items, `docs/planning/carried-to-later-items.md`

**CT7 to CT9, M13, the job and what it alerts on:**

> ```
> - **M12's check stays, and decides as today.** A second job in `advisories.yml`, on `main` alone, takes what the check found and keeps the alerts. Nothing of a pull request reaches it, and it has one right: issues in `glow-docs`.
> ```
> ```
> - **M12's check stays, and decides as today.** A job of its own keeps the alerts, for `main` alone. Nothing of a pull request reaches it, and it has one right: issues in `glow-docs`. **Where it stands is part of what Nathan chooses** (DM-158, CT7 and CT8): in `glow-docs` itself, with the right that GitHub gives each job there and with no key, or here, with a key. In a public repository whatever one job hands to the next is public, so here the second one asks the database itself.
> - **It alerts on what is served or shipped** (M12's D2), as the engine's does: the server's two locks, and of the phone's lock what a bundle holds. The brief says how the program knows that, since the lock does not tell. On 31 December 2026 the bundles held 59 of the 512 packages that it does not mark `dev`, and none of the 59 had an advisory. Any other flaw stays with the red run and the manager.
> - **It goes on past an entry of the list that matches nothing any more.** The check stops there today, before it names a flaw that nobody has decided.
> ```

**CT9 and CT13, M13, who decides:**

> ```
> - **Who decides differs, and stays so.** An alert of the engine's waits for Nathan, and closed means decided. In the app a session mends the flaw or lists it (the CI policy), and the next run ends the alert and says which it was. He can say otherwise in it at any time. So each day's alerts follow from two things alone, what nobody has decided and which of the app's alerts are open. So, in the manager's view, most of what made the engine's program hard is not needed here.
> ```
> ```
> - **Who decides differs, and stays so.** An alert of the engine's waits for Nathan. In the app a session mends the flaw or lists it (the CI policy), and the next run ends the alert and says which it was. So the first line of each says that the app's sessions act by its date, and that he need do nothing before then. He can say otherwise in it at any time, **and closed means decided here too:** if he closes one himself, no run opens that flaw again, and the daily run stays red until the manager has written his decision into the list. So each day's alerts follow from three things: what nobody has decided; the app's alerts, open and closed; and the notices that stand in them. In the manager's view much of what made the engine's program hard is still not needed here. **One flaw in one version of a package is one alert,** which names every lock that holds it.
> ```

**CT9, M13, what is taken over:**

> ```
> - **What the engine's three reviews paid for is taken over all the same,** each with a test: a request that writes is sent once; after a write without a sure answer that alert is not written to again in the same run; one job writes at a time; an alert counts as delivered only when GitHub's own answer shows its owner and its label; a failed check has an alert of its own; and no text of the database goes into one.
> ```
> ```
> - **What the engine's three reviews paid for is taken over, and not written anew.** The part of its program that reads and writes the alerts is about a hundred lines. It comes over as a copy that names its repository and commit, with the stand-in for GitHub that its tests use, and it holds three rules already: a request that writes is sent once; after a write without a sure answer that alert is not written to again in the same run; and an alert counts as delivered only when GitHub's own answer shows its owner and its label. Four more are built here, each with a test: one job writes at a time; a failed check has an alert of its own; no text of the database goes into one; and an alert is found again by its author and its last line too, since its label can be missing.
> ```

**CT7 and CT8, M13, what only Nathan does:**

> ```
> - **What only Nathan does:** he makes the key and stores it himself, once the environment in this repository is limited to `main`. It never goes into a chat, a file or a log. His steps for both were written for the engine, and M13's prompt takes them over (`amthorn78/glow-docs`, `docs/ephemeral/HDE-CRD-0006-WU-OPS-05-ops-task-v1.0.md`, 5.3). The prompt is read by the Dev Manager before he runs it, since it uses a credential.
> ```
> ```
> - **What only Nathan does** goes by the way that he chooses. **Without a key** he gives his word for one workflow file in `glow-docs`, where no app session writes (OD-74), and merges it there. **With a key** he makes it and stores it himself, once the environment in this repository is limited to `main`. It never goes into a chat, a file or a log. His steps for both were written for the engine, and M13's prompt takes them over (`amthorn78/glow-docs`, `docs/ephemeral/HDE-CRD-0006-WU-OPS-05-ops-task-v1.0.md`, 5.3), with what DM-158 asks for besides (CT8). Either way the Dev Manager reads the prompt before he runs it: it uses a credential, or it puts a job with a right into another repository.
> - **When this repository goes private again** (OD-51), GitHub's free plan ignores an environment's limit and its secret, and there is no paid plan (OD-24). So a key that is kept here stops working on that day. A job in `glow-docs` then needs a right to read this repository. A deploy key gives it, for this one repository and read-only. M13's record says what is done on that day.
> ```

**CT7 and CT9, M13, SENTINEL-1:**

> ```
> which he agrees to: it then reads the second label, and two of its checks read lines that M13 changes
> ```
> ```
> which he agrees to: it then reads the second label and the run that writes the app's alerts, and two of its checks read lines that M13 changes
> ```

**CT3, P09.1, the watching:**

> ```
> that is how P09.1's brief can answer who looks, and how often. What has to be built stays in the item.
> ```
> ```
> that is how P09.1's brief can answer who looks later, and how often. **The item itself looks at each of them once and sets the rule.** Its acceptance check asks for these two, and not for the Sentinel. What has to be built stays in the item.
> ```

**CT14, Python, the day:**

> ```
> **accepted until 3.14.12 is out,** which mends all three.
> ```
> ```
> **accepted until 3.14.12 is out,** which mends all three and which Python's own calendar has for 2 February 2027 (PEP 745).
> ```

**CT14, Python, what follows:**

> ```
> or 15 March 2027, the day to look again.
> ```
> ```
> or 15 March 2027, the day to look again. **When it ends, the three count as undecided again.** The image takes 3.14.12 within 14 days of its release, the CI policy's time for what is not high, and in any case before the server sends such a request. The policy's clause on the three goes with that change.
> ```

**CT14, Python, the read:**

> ```
> For the Dev Manager's read in DM-158.
> ```
> ```
> Read and approved by the Dev Manager (DM-158, CT14).
> ```

**CT16, AC3, D3, a whole list:**

> ```
> A whole Recommended that the server calls `unavailable` (SV3's D6) has none, and takes those of a list that could not load;
> ```
> ```
> A whole Recommended that the server calls `unavailable` (SV3's D6) has none. Those of a list that could not load do not fit: they guess at a reason, and it is not this one. So CV-8's title stands there alone, with the button to Explore (LI-2), which still has its people. The brand is asked for its line with the next request;
> ```

**CT16, AC3, D8, after another phone's change:**

> ```
> So a box that is emptied and ticked again changes nothing.
> ```
> ```
> So a box that is emptied and ticked again changes nothing. After a change on another phone the ticks stay, and the sheet tells what stands on the server by then (PP-16). From there on the save goes by that, so that the sheet saves what it shows.
> ```

### The CI policy, "Security scans", `docs/operations/ci-and-branch-policy.md`

**CT15, one without a rating:**

> ```
> A high or critical advisory in what is served or shipped is mended before the next merge, and any other is mended or listed within 14 days.
> ```
> ```
> A high or critical advisory in what is served or shipped, or one there without a rating, is mended before the next merge, and any other is mended or listed within 14 days.
> ```

## 11. Notion

Read by their rows: M13, P09.1, AC3, M11 and M12. Read whole: the page with Nathan's memo, and SENTINEL-1's contract. Searched by script, and not read whole: Implementation Control, its present state by R11's comparison, and the Dev Manager page's rows for DM-157 and DM-158. When I read it, all of it was right for `1503a3ee`. Two rows change with this answer. M13's has Nathan make and store a key, which goes by his choice now. And P09.1's says that the entry on Python waits for my read. I wrote nothing there.

## 12. What I read and ran

- **Read whole:** the consultation; the memo; what differs in `AGENTS.md`, `CLAUDE.md`, `docs/operations`, `docs/planning` and `docs/pf-canon` since `d148f22e`; OD-128 to OD-130; "Security scans" in the CI policy; AM21-17 to AM21-21; HDE's Build Notes, entries 2.28 and 2.29; the ruling, the decisions and the strategy on Sentinels; SENTINEL-1's contract; the skill `glow-sentinel-setup`, without its reference files; and the app's `advisories.yml`.
- **In part:** the engine's README and its alert program, in its public repository at `848952c2`; the engine's plans, task and reviews for its alerts; `scripts/security_scan.py`; M12's brief; AC3's brief; the brand's standard 0.6, in the sections named here; and `glow_discovery/policy.py`.
- **GitHub's documentation,** read today by a helper of mine, which gave me its sentences word for word: the job's own token and its reach; environments on the free plan, and when a repository goes private; who may bypass them; who is mailed about a scheduled run; who is notified of an issue; deploy keys; and several keys for one App.
- **Run:** the 21 pairs, each put in by script, with the changed places read again; PF02's count; the search of the 12 packages; and the search for secrets on a clone of `main` that holds this report.
- **Limits.** What I say of the engine's program is by reading. Nothing of CT7 is built or tried, and no mail was seen. The minutes are my estimate. I looked at no private alert, and at none of GitHub's settings.
- **Not run:** any suite of the API, the app, the proofs or the contracts. These are words, and no code changed.

Status: complete
