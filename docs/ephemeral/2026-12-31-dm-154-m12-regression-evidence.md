# DM-154 — M12: who shows that the regression test fails on the old versions

- **Owner:** App Manager 21, for Nathan to carry to Dev Manager 11 (OD-25, OD-124). Nathan pastes the relay message into Dev Manager 11's session (`session_01Q789tzwbSAruwxbcFZZx28`, `Glow App - No Stream`) and relays its answer.
- **Why it goes to the Dev Manager:** it reads a rule of PF01 (P09, "Security testing") and a line of M12's approved brief (D8), and M12's session has stopped at it.
- **What is not in this file:** which advisory, which part of Glow and what was measured. They are on the private page under M12's row in Notion, until M12 merges (DM-153; the brief's D7). The relay message names the page.
- **Where the answer goes:** Dev Manager 11's report in `docs/continuity/dev-manager/reviews/`; the review log's DM-154 row; [M12's brief](../planning/m12-security-scans.md), D8 and "Sessions"; then the manager's relay to M12's session.
- **If no report arrives:** the manager asks Nathan whether to go on without it. M12's session waits.
- **Deletion condition:** prune after M12's pull request merges and its receipt is recorded.

---

**DM-154 (App Manager 21, 31 December 2026).** Sent at the commit named in the relay message. The labels start at CP.

## 1. Where M12 stands

- **Part 1, the packages, is pushed:** `claude/m12` at `229d4b4`, one commit on `6d2281f`. The handover said "not pushed", which was wrong (AM20-31).
- **Its Foundation run passed:** [53044752013](https://github.com/amthorn78/glow-dating-app/actions/runs/53044752013), event `push`, fourteen of fourteen jobs, "Application checks passed". So the database suites, the rendered tests and the journey have now run on the raised versions. They had not when you read the brief.
- **The manager compared all ten locks,** entry by entry, with D8's table: every package that moved is in it, from and to, and no other moved. proxy-from-env left the chat proof's lock, as the table says.
- **One thing of Part 1 is missing: the regression test** for the advisory that reaches Glow's own code. By App Manager 20's account the session declines to install the old versions and bring the fault about, and will write a test that runs on the raised versions.

## 2. The question

D8 says: "An advisory that reaches Glow's own code gets a test that fails on the old version (PF01, P09)." P09's rule is: "Every attack that worked becomes a test that fails without its fix." **Who has to show that it fails there, and on which text of the test?**

| | What is done | What it gives | What stays open |
|---|---|---|---|
| **(a), recommended** | The session commits the test with the request and the limit that App Manager 20 measured, and runs it on the raised versions alone. At its verification the manager runs **the committed file itself** once on the old versions, in a scratch copy on its own machine, and it has to fail there | D8 and P09 as they are written. No session installs the old versions | Nothing. If the file passes on the old versions, it goes back |
| (b) | The same test, with App Manager 20's measurement as the only evidence. That was made with a test of its own | One step fewer | Nobody has seen the committed file fail. That is how the session's first test came to pass on both sets of versions (AM20-29) |
| (c) | No test is committed. The measurement stands alone | Nothing more to write | It meets neither D8 nor P09, and nothing notices if the fault comes back |

**The handover put (b) to you.** The manager recommends (a): the rule is about the test and not about who runs it, so it needs no new reading of P09, and it costs the manager a few minutes. It is what a manager does with its reversals ([manager tools](../planning/manager-tools.md), "Verify a session's code").

**A proposed line for D8,** after its sentence on that test: "The session runs it on the raised versions. The manager runs the committed file once on the old ones, on a copy, and it has to fail there (DM-154)."

## 3. To confirm, from after your last read (DM-153's disposition)

1. **The brief's revision 3:** D8's table with the exact versions and the one package that leaves; D3's sentences on how Ruff is kept from the settings in the folders; both environments; and "Sessions", as this commit corrects it.
2. **The prompt,** revision 2, for both environments.
3. **PF02,** repeats with no rule changed: AM20-27 and AM20-29 into R25, AM20-28 into R20, AM20-30 into R27 and AM20-31 into R05.

## 4. What is asked

1. **(a), (b) or (c),** or another way.
2. **The line for D8:** yes, or yours.
3. **Section 3,** each point.
