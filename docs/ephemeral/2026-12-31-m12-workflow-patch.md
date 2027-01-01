# M12 workflow and gate test

This file carries two Git patches for the App Manager. Apply the mailboxes in order with `git am` after bringing in the implementation branch. The first adds the two Foundation jobs and the daily advisory workflow. The second updates the offline test of the Foundation gate.

**Retention** — prune after M12's pull request merges and its receipt is recorded.

- Base B is `fa91894f76c1989560ff3039c4d63c90b2e5570c`.
- Local head L is `cc46947fd982aba23385e042b7ac699c26048383`.
- SHA-256 of the patch block contents is `2c1837d13a96b39bd516dd8cd07605f3eb2017aec9014c704c59f8abc1915abb`.

## Files at L

The following lines are the entries from `git ls-tree -r` at L for all paths in the patch.

```text
100644 blob 549ee7853fe3b21fc410a9f63ec1064c07be2cf2	.github/workflows/advisories.yml
100644 blob 39e84114e8e577bb224d793a09da476a2fd37d81	.github/workflows/foundation.yml
100644 blob 0be3541a465d70778d65ae71ac940d2feae3a319	proofs/postgres-ordering/tests/test_discovery_offline.py
```

## Patch

Preserve all bytes between the fence lines, including blank lines and the last newline. Verify the SHA-256 before applying. Compare the resulting file modes and blob IDs with the entries above.

~~~~patch
From da159ef3027024488d32118780b6cd95d69bd36d Mon Sep 17 00:00:00 2001
From: amthorn78 <146120956+amthorn78@users.noreply.github.com>
Date: Thu, 31 Dec 2026 22:26:48 +0000
Subject: [PATCH 1/2] M12: require history and full-scope scans and schedule
 daily advisories

---
 .github/workflows/advisories.yml | 19 +++++++++
 .github/workflows/foundation.yml | 72 ++++++++++++++++++++++++++------
 2 files changed, 78 insertions(+), 13 deletions(-)
 create mode 100644 .github/workflows/advisories.yml

diff --git a/.github/workflows/advisories.yml b/.github/workflows/advisories.yml
new file mode 100644
index 0000000000000000000000000000000000000000..549ee7853fe3b21fc410a9f63ec1064c07be2cf2
--- /dev/null
+++ b/.github/workflows/advisories.yml
@@ -0,0 +1,19 @@
+name: Daily advisories
+
+on:
+  schedule:
+    - cron: '37 5 * * *'
+
+permissions:
+  contents: read
+
+jobs:
+  advisories:
+    if: github.ref == 'refs/heads/main'
+    runs-on: ubuntu-24.04
+    timeout-minutes: 10
+    steps:
+      - uses: actions/checkout@3d3c42e5aac5ba805825da76410c181273ba90b1 # v7.0.1
+        with:
+          persist-credentials: false
+      - run: python3 -I scripts/security_scan.py daily
diff --git a/.github/workflows/foundation.yml b/.github/workflows/foundation.yml
index a97a799af1dabd5e29cc7c123e61053da793601f..39e84114e8e577bb224d793a09da476a2fd37d81 100644
--- a/.github/workflows/foundation.yml
+++ b/.github/workflows/foundation.yml
@@ -48,6 +48,52 @@ jobs:
             echo 'Full checks: trusted comparison policy unavailable.'
           fi
 
+  secret-search:
+    name: Secret search
+    needs: scope
+    if: always()
+    runs-on: ubuntu-24.04
+    timeout-minutes: 7
+    steps:
+      - uses: actions/checkout@3d3c42e5aac5ba805825da76410c181273ba90b1 # v7.0.1
+        with:
+          persist-credentials: false
+          fetch-depth: 0
+          show-progress: false
+      # Keep the public output count-only even if the scanner or interpreter fails.
+      - name: Check the history
+        run: |
+          status=0
+          result=$(python3 -I scripts/security_scan.py secrets 2>/dev/null) || status=$?
+          if [[ "$result" =~ ^Secret[[:blank:]]findings:[[:blank:]][0-9]+$ ]]; then
+            printf '%s\n' "$result"
+            exit "$status"
+          fi
+          echo 'Secret findings: unavailable'
+          exit 1
+
+  security:
+    name: Security scans
+    needs: scope
+    if: ${{ !cancelled() && (needs.scope.result != 'success' || needs.scope.outputs.full != 'false') }}
+    runs-on: ubuntu-24.04
+    timeout-minutes: 12
+    steps:
+      - uses: actions/checkout@3d3c42e5aac5ba805825da76410c181273ba90b1 # v7.0.1
+        with:
+          persist-credentials: false
+          fetch-depth: 0
+      - name: Check server, scripts and workflows
+        run: python3 -I scripts/security_scan.py static
+      - name: Compare locks with the merge base
+        env:
+          COMPARE_BASE: ${{ github.event.pull_request.base.sha || github.event.before }}
+        run: |
+          if [[ "$COMPARE_BASE" == 0000000000000000000000000000000000000000 ]]; then
+            COMPARE_BASE=$(git rev-parse refs/remotes/origin/main)
+          fi
+          python3 -I scripts/security_scan.py advisories --base "$COMPARE_BASE"
+
   api:
     needs: scope
     if: ${{ !cancelled() && (needs.scope.result != 'success' || needs.scope.outputs.full != 'false') }}
@@ -74,12 +120,13 @@ jobs:
         uses: actions/setup-python@5fda3b95a4ea91299a34e894583c3862153e4b97 # v7.0.0
         with:
           python-version: '3.14.11'
-      - name: Test candidate scope and branch cleanup policies after trusted classification
+      - run: python -m pip install --require-hashes -r requirements-dev.lock
+      - name: Test scope, branch cleanup and security scans after trusted classification
         working-directory: ${{ github.workspace }}
         run: |
           python -I -m unittest discover -s scripts -p 'test_change_scope.py' -v
           python -I -m unittest discover -s scripts -p 'test_branch_cleanup.py' -v
-      - run: python -m pip install --require-hashes -r requirements-dev.lock
+          python -I -m unittest discover -s scripts -p 'test_security_scan.py' -v
       - run: python -m pip check
       - run: python manage.py check && python manage.py test tests --verbosity 2
         env:
@@ -92,7 +139,7 @@ jobs:
     if: ${{ !cancelled() && (needs.scope.result != 'success' || needs.scope.outputs.full != 'false') }}
     name: Mobile checks
     runs-on: ubuntu-24.04
-    timeout-minutes: 30
+    timeout-minutes: 35
     env:
       EXPO_OFFLINE: '1'
     defaults:
@@ -115,11 +162,9 @@ jobs:
         working-directory: packages/contracts
       - run: npm run check && npm run check:expo
       - run: npm run export:development
-      # DM-59 item 7: one retry of the Chromium install, on DM-41's pattern. Each attempt has its
-      # own timeout, so both attempts, the pause and the rendered checks fit in the job's 30
-      # minutes: from 23 to 25 December 2026 the steps before the install took up to 2.4 minutes, a
-      # passing install up to 7 and, since AC1-A's cases, the rendered checks up to 6.3, so 2.4 + 10
-      # + 1 + 6 + 6.3 is 25.7, with 4.3 to spare (AC1-B; it was 25 minutes before).
+      # DM-97. One first attempt timed out. Allow 12 minutes for it and 6 for the retry.
+      # The other steps took up to 232 s and the rendered checks up to 413 s in the M12 sample.
+      # Including the 60 s pause this reserves 1,785 s and leaves 315 s in the 35-minute job.
       # The retry has no continue-on-error, so a second failure fails the job.
       # DM-115 (BB3): the retry installs the browser alone, without --with-deps, so it needs neither
       # the package mirror nor the package lock. A time limit stops the first attempt's shell only:
@@ -131,7 +176,7 @@ jobs:
       - name: Install Chromium for rendered fixture checks
         id: chromium
         continue-on-error: true
-        timeout-minutes: 10
+        timeout-minutes: 12
         run: npx playwright install --with-deps chromium
       - name: Wait 60 s before the one retry of the Chromium install (DM-59 item 7)
         if: steps.chromium.outcome == 'failure'
@@ -2347,8 +2392,8 @@ jobs:
       # its output are clean: composed_scan, and the journey's own for each token, password, code and
       # address that the run used, and for its made-up members' birth dates, times and places, own words,
       # names, texts, area names and photo references, from the ledger that it wrote into the job's
-      # protected directory. It does not look for what a member picks from a list, such as a gender or an
-      # orientation: those are words of the catalog. Otherwise only counts are said.
+      # protected directory. Since AC2-C C1 the scan also covers some choices from lists.
+      # Otherwise only counts are said.
       # After a run of the journey that failed, each place in the suite's own files that its output
       # names is shown too, whatever the scans say. Nothing is uploaded.
       - name: "AC1: apply the reviewed migrations from zero, then start the composed server on one address"
@@ -2516,7 +2561,7 @@ jobs:
   gate:
     name: Foundation gate
     if: always()
-    needs: [scope, api, mobile, smoke, artifact, proof, database-ordering, database-identity, database-profile, database-discovery, database-chat, database-composed, app-journey]
+    needs: [scope, secret-search, security, api, mobile, smoke, artifact, proof, database-ordering, database-identity, database-profile, database-discovery, database-chat, database-composed, app-journey]
     runs-on: ubuntu-24.04
     timeout-minutes: 2
     steps:
@@ -2528,11 +2573,12 @@ jobs:
           import json, os
           results = json.loads(os.environ["RESULTS"])
           assert results["scope"]["result"] == "success", "Change classification failed"
+          assert results["secret-search"]["result"] == "success", "Secret search failed"
           full = results["scope"]["outputs"].get("full")
           assert full in {"true", "false"}, "Missing classification output"
           expected = "success" if full == "true" else "skipped"
           jobs = (
-              "api", "mobile", "smoke", "artifact", "proof",
+              "security", "api", "mobile", "smoke", "artifact", "proof",
               "database-ordering", "database-identity", "database-profile", "database-discovery",
               "database-chat", "database-composed", "app-journey",
           )
-- 
2.53.0


From cc46947fd982aba23385e042b7ac699c26048383 Mon Sep 17 00:00:00 2001
From: amthorn78 <146120956+amthorn78@users.noreply.github.com>
Date: Thu, 31 Dec 2026 22:58:06 +0000
Subject: [PATCH 2/2] M12: check both security jobs in the Foundation gate test

---
 .../tests/test_discovery_offline.py           | 40 +++++++++++++------
 1 file changed, 27 insertions(+), 13 deletions(-)

diff --git a/proofs/postgres-ordering/tests/test_discovery_offline.py b/proofs/postgres-ordering/tests/test_discovery_offline.py
index c8abdf5ed86266f5b2b9c684de1cb4c8ca52bcdc..0be3541a465d70778d65ae71ac940d2feae3a319 100644
--- a/proofs/postgres-ordering/tests/test_discovery_offline.py
+++ b/proofs/postgres-ordering/tests/test_discovery_offline.py
@@ -617,9 +617,14 @@ class DiscoveryWorkflowTests(unittest.TestCase):
         self.assertEqual(at[-1], len(ordering) - 1)
 
     def test_the_gate_requires_each_suites_job(self) -> None:
-        # SV4 A0 (D2): the gate needs every suite's job and requires each one's result, success
-        # on a full-scope change and skipped on ordinary documentation, as for every other job.
-        jobs = (
+        # M12 requires Secret search in both modes. Security scans follows the application jobs.
+        conditional = [
+            "security",
+            "api",
+            "mobile",
+            "smoke",
+            "artifact",
+            "proof",
             "database-ordering",
             "database-identity",
             "database-profile",
@@ -629,21 +634,25 @@ class DiscoveryWorkflowTests(unittest.TestCase):
             # SV5 A2 (its brief's D14; DM-107): the composed suite's job, the thirteenth, in both
             # lists. Left out of the script's, its failure would not stop a merge.
             "database-composed",
-            # AC1-B (its brief's D12; DM-126, BM2): the app journey's job, the fourteenth.
+            # AC1-B (its brief's D12; DM-126, BM2): the app journey's job.
             "app-journey",
-        )
+        ]
         gate = "\n".join(workflow_job("gate"))
         needs = re.search(r"^    needs: \[(.*)\]$", gate, flags=re.MULTILINE)
         assert needs is not None
         self.assertEqual(
             [name.strip() for name in needs.group(1).split(",")],
-            ["scope", "api", "mobile", "smoke", "artifact", "proof", *jobs],
+            ["scope", "secret-search", *conditional],
         )
         listed = re.search(r"jobs = \((.*?)\)", gate, flags=re.DOTALL)
         assert listed is not None
         self.assertEqual(
             re.findall(r'"([a-z-]+)"', listed.group(1)),
-            ["api", "mobile", "smoke", "artifact", "proof", *jobs],
+            conditional,
+        )
+        self.assertIn(
+            'assert results["secret-search"]["result"] == "success", "Secret search failed"',
+            gate,
         )
         self.assertIn('expected = "success" if full == "true" else "skipped"', gate)
         self.assertIn('assert results[job]["result"] == expected', gate)
@@ -661,7 +670,6 @@ class DiscoveryWorkflowTests(unittest.TestCase):
             0
         ]
         script = "\n".join(line[10:] for line in script.splitlines())
-        every = ["api", "mobile", "smoke", "artifact", "proof", *jobs]
 
         def gate_run(full: str, results: dict[str, str]) -> subprocess.CompletedProcess[str]:
             needs: dict[str, Any] = {
@@ -681,17 +689,23 @@ class DiscoveryWorkflowTests(unittest.TestCase):
             ("true", "success", "Application checks passed"),
             ("false", "skipped", "Ordinary documentation: application jobs intentionally skipped"),
         ):
-            passed = gate_run(full, dict.fromkeys(every, expected))
+            results = {"secret-search": "success", **dict.fromkeys(conditional, expected)}
+            passed = gate_run(full, results)
             self.assertEqual(passed.returncode, 0, passed.stderr)
             self.assertEqual(passed.stdout, line + "\n")
-            for job in every:
+            for job, required in results.items():
                 for wrong in ("success", "failure", "cancelled", "skipped"):
-                    if wrong == expected:
+                    if wrong == required:
                         continue
                     with self.subTest(full=full, job=job, result=wrong):
-                        failed = gate_run(full, {**dict.fromkeys(every, expected), job: wrong})
+                        failed = gate_run(full, {**results, job: wrong})
                         self.assertNotEqual(failed.returncode, 0)
-                        self.assertIn(f"AssertionError: Unexpected {job} result", failed.stderr)
+                        reason = (
+                            "Secret search failed"
+                            if job == "secret-search"
+                            else f"Unexpected {job} result"
+                        )
+                        self.assertIn(f"AssertionError: {reason}", failed.stderr)
 
 
 class DiscoveryPlanTests(unittest.TestCase):
-- 
2.53.0

~~~~
