"""Run from the root. Only this script decides which reported findings are accepted."""

import argparse
import collections
from dataclasses import dataclass
from datetime import UTC, date, datetime
import hashlib
import io
import json
import os
from pathlib import Path
import re
import secrets
import string
import subprocess
import sys
import tarfile
import tempfile
import time
import tokenize
import tomllib
import urllib.request
import uuid
import zipfile


LIST = "security/accepted.toml"
SAMPLES = Path("scripts/security_samples")
SERVER = {"services/api/requirements.lock", "services/api/requirements-server.lock"}
CACHE = Path(".security-tools")
# Linux x86-64. GitHub release checksums for archives, PyPI wheel digests also in our locks.
RELEASES = {
    "gitleaks": (
        "https://github.com/gitleaks/gitleaks/releases/download/v8.30.1/gitleaks_8.30.1_linux_x64.tar.gz",
        "551f6fc83ea457d62a0d98237cbad105af8d557003051f41f3e7ca7b3f2470eb",
    ),
    "osv-scanner": (
        "https://github.com/google/osv-scanner/releases/download/v2.8.1/osv-scanner_linux_amd64",
        "57f5f728d1d2e5fe74c38e9e900d3ce707316b206360cfc3a798eb997d183b1f",
    ),
    "ruff": (
        "https://files.pythonhosted.org/packages/1a/41/d83af9879a7b6e8bf5fe16b1da0b134049d2f5d3afac12defb0897cb84bd/"
        "ruff-0.16.8-py3-none-manylinux_2_17_x86_64.manylinux2014_x86_64.whl",
        "15e7d226246961db9235098333caa13063906d3851136b84c2900b82f5daa1df",
    ),
    "zizmor": (
        "https://files.pythonhosted.org/packages/01/b6/cdf187f43f86d11135f0b6e18a3033cb8212d957ff0ba70293f7cc92412c/"
        "zizmor-1.34.0-py3-none-manylinux_2_28_x86_64.whl",
        "e571bfa5d8d97da8c5979bd03a8748a3abb9a3aab029bb9e7411572e49537e10",
    ),
}


class ScanError(Exception):
    """A check did not complete, or the policy did not hold."""


def require(ok, message):
    if not ok:
        raise ScanError(message)


def run(*args, exits=(0,), timeout=180):
    result = subprocess.run(args, capture_output=True, timeout=timeout, stdin=subprocess.DEVNULL)
    require(result.returncode in exits, f"{Path(args[0]).name} failed ({result.returncode})")
    return result


def git(*args):
    return run("git", *args).stdout.decode()


def retry(action):
    for attempt in range(2):
        try:
            return action()
        except (OSError, TimeoutError, subprocess.TimeoutExpired, ScanError):
            if attempt:
                raise
            time.sleep(10)


def digest(data):
    return hashlib.sha256(data).hexdigest()


def tool(name, directory):
    url, expected = RELEASES[name]
    if url.endswith(".whl"):
        lock = "security/requirements.lock" if name == "zizmor" else "services/api/requirements-dev.lock"
        version = url.rsplit("/", 1)[1].split("-")[1]
        blocks = Path(lock).read_text().replace("\\\n", "").splitlines()
        require(
            any(
                row.startswith(f"{name}=={version} ") and "--hash=sha256:" + expected in row
                for row in blocks
            ),
            f"check {name} pin against {lock}",
        )
    require(not CACHE.is_symlink(), "invalid cache")
    CACHE.mkdir(exist_ok=True)
    path = CACHE / expected
    require(not path.is_symlink(), "invalid cache file")

    def download():
        with urllib.request.urlopen(url, timeout=50) as response:
            return response.read()

    data = path.read_bytes() if path.exists() else retry(download)
    require(digest(data) == expected, f"wrong SHA-256 for {name}")
    if not path.exists():
        with tempfile.NamedTemporaryFile(dir=CACHE, delete=False) as temp:
            temp.write(data)
        Path(temp.name).replace(path)
    # Execute only the bytes just checked. Never extract a directory or run a cached executable.
    if name == "gitleaks":
        with tarfile.open(fileobj=io.BytesIO(data), mode="r:gz") as archive:
            data = archive.extractfile(name).read()
    elif url.endswith(".whl"):
        with zipfile.ZipFile(io.BytesIO(data)) as wheel:
            (binary,) = (p for p in wheel.namelist() if p.endswith(".data/scripts/" + name))
            data = wheel.read(binary)
    binary = directory / name
    binary.write_bytes(data)
    binary.chmod(0o700)
    return binary


def check_names(files):
    for path in files:
        name = Path(path).name.lower()
        extra = name in {
            ".gitleaksignore",
            ".gitleaks.toml",
            "osv-scanner.toml",
            "zizmor.yml",
            "zizmor.yaml",
            "eslint-suppressions.json",
            ".eslintignore",
        }
        if re.fullmatch(r"eslint\.config\.[cm]?[jt]s", name):
            extra = path != "apps/mobile/eslint.config.mjs"
        require(not extra and not path.startswith(f"{CACHE}/"), "unexpected tool file: " + repr(path))


# Only one section per type of exception. Reject stale fields, empty reasons and duplicate decisions.
FIELDS = {
    "secret": {"fingerprint"},
    "code": {"file", "rule", "digest", "count"},
    "rule": {"rule"},
    "advisory": {"lock", "package", "ids", "scope"},
}
TOOLS = {
    "secret": {"gitleaks"},
    "code": {"ruff", "zizmor"},
    "rule": {"ruff", "zizmor"},
    "advisory": {"osv-scanner"},
}


def validate(entries, today):
    seen = set()
    for index, e in enumerate(entries, 1):
        error = f"invalid acceptance {index}"
        kind = e["kind"]
        require(set(e) == FIELDS[kind] | {"kind", "tool", "reason", "read_by", "review"}, error)
        require(e["tool"] in TOOLS[kind], error)
        for field in set(e) - {"review", "count", "ids"}:
            require(isinstance(e[field], str) and e[field].strip(), error)
        require(type(e["review"]) is date, error)
        days = (e["review"] - today).days
        require(days <= (90 if kind == "advisory" else 365), error + " (review too late)")
        if kind == "advisory":
            require(e["scope"] in ("served", "shipped", "neither"), error)
            require((e["scope"] == "served") == (e["lock"] in SERVER), error)
            require(
                isinstance(e["ids"], list)
                and e["ids"]
                and all(isinstance(item, str) and item.strip() for item in e["ids"]),
                error,
            )
            keys = [(kind, e["lock"], e["package"], item) for item in e["ids"]]
        elif kind == "secret":
            keys = [(kind, e["fingerprint"])]
        else:
            if kind == "code":
                require(
                    type(e["count"]) is int
                    and e["count"] > 0
                    and re.fullmatch("[a-f0-9]{64}", e["digest"]),
                    error,
                )
            keys = [(kind, e["tool"], e["rule"], e.get("file"), e.get("digest"))]
        for key in keys:
            require(key not in seen, "duplicate acceptance")
            seen.add(key)


def read_list(today):
    doc = tomllib.loads(Path(LIST).read_text())
    require(set(doc) == {"accepted"} and type(doc["accepted"]) is list, "invalid list")
    validate(doc["accepted"], today)
    return doc["accepted"]


@dataclass(frozen=True)
class Advisory:
    lock: str
    package: str
    ids: frozenset[str]
    high: bool


def check_advisories(entries, today, current, previous=()):
    """All aliases of one advisory count once. A new exposure in another lock counts there."""
    accepted = set()
    for e in entries:
        if e["kind"] != "advisory":
            continue
        for alias in e["ids"]:
            hits = {
                a for a in current if (a.lock, a.package) == (e["lock"], e["package"]) and alias in a.ids
            }
            require(hits and hits.isdisjoint(accepted), f"unmatched or duplicate ID for {e['package']}")
            if e["scope"] != "neither" and any(a.high for a in hits):
                require((e["review"] - today).days <= 30, f"review too late for {e['package']}")
            accepted.update(hits)
    failed = False
    for item in current:
        existing = any(
            (item.lock, item.package) == (old.lock, old.package) and not item.ids.isdisjoint(old.ids)
            for old in previous
        )
        if item not in accepted and not existing:
            print("Unlisted advisory", repr(item.lock), repr(item.package), sorted(item.ids))
            failed = True
    require(not failed, "unlisted advisories")


def check_code(entries, findings):
    """Each finding is its key and the texts that its digest holds, with the row of each."""
    counts = collections.Counter(key for key, _ in findings)
    for e in entries:
        if e["kind"] == "rule":
            keys = [key for key in counts if key[:2] == (e["tool"], e["rule"])]
            require(keys, f"unused rule acceptance {e['rule']}")
            for key in keys:
                del counts[key]
    ended = False
    for e in entries:
        if e["kind"] == "code":
            key = e["tool"], e["rule"], e["file"], e["digest"]
            if counts[key] == e["count"]:
                del counts[key]
            else:
                print("Ended", *key[:2], repr(key[2]), key[3], "count", e["count"], "now", counts[key])
                ended = True
    # What is left comes in the place of an entry that ended, or is new. Say which rows to read, and
    # never their text: a tool can mark the very value of a password, and a statement can hold one.
    held = {key: set() for key in counts}
    for key, texts in findings:
        if key in held:
            # A text that ends at a line feed does not reach into the row below it.
            held[key].update((row, row + text[:-1].count("\n")) for row, text in texts)
    for key, spans in held.items():
        rows = ", ".join(str(a) if a == z else f"{a}-{z}" for a, z in sorted(spans))
        print("Unlisted", *key[:2], repr(key[2]), "rows", rows, "digest", key[3], "count", counts[key])
    require(not ended and not counts, "ended entries or unlisted static findings")


# Snapshot locks by object ID. The untrusted tree supplies data, never scanner arguments or config.
def inventory(ref):
    files = {}
    for item in git("ls-tree", "-rz", ref).split("\0"):
        if item:
            info, path = item.split("\t", 1)
            mode, _, oid = info.split()
            files[path] = mode, oid
    require(files, "empty Git tree")
    return files


def lock_paths(files):
    locks = {}
    for path, entry in files.items():
        name = Path(path).name.lower()
        if (
            name.endswith((".lock", ".lockb", "-lock.json", "-lock.yaml", "-lock.yml"))
            or name in {"npm-shrinkwrap.json", "pipfile.lock", "go.sum", "pylock.toml"}
            or re.fullmatch(r"requirements.*\.txt", name)
        ):
            require(entry[0] in {"100644", "100755"}, "non-file lock")
            locks[path] = entry
    require(locks, "no locks")
    return locks


def unique_fields(pairs):
    result = dict(pairs)
    require(len(result) == len(pairs), "duplicate JSON keys")
    return result


def packages(name, content):
    expected = set()
    if name == "package-lock.json":
        lock = json.loads(content, object_pairs_hook=unique_fields)
        require(lock["lockfileVersion"] == 3, "unsupported npm lock format")
        for path, entry in lock["packages"].items():
            if path:
                package = entry.get("name", path.rsplit("node_modules/", 1)[-1])
                require(
                    re.fullmatch(r"(?:@[\w.-]+/)?[\w.-]+", package)
                    and re.fullmatch(r"[\w.+-]+", entry["version"]),
                    "invalid npm pin",
                )
                expected.add(("npm", package, entry["version"]))
    else:
        require(re.fullmatch(r"requirements[\w.-]*\.(?:lock|txt)", name), "unknown lock " + repr(name))
        for row in content.decode().splitlines():
            pin = row.split("#", 1)[0].strip()
            if not pin or re.fullmatch(r"--hash=sha256:[a-f0-9]{64}( \\)?", pin):
                continue
            match = re.fullmatch(r"([\w.-]+)==([\w.+!-]+)( \\)?", pin)
            require(match, "unreadable Python pin")
            expected.add(("PyPI", re.sub("[-_.]+", "-", match[1].lower()), match[2]))
    require(expected, "lock has no packages")
    return expected


def osv_results(report, manifest):
    found = {snapshot: set() for snapshot, _, _ in manifest.values()}
    seen = set()
    for source in report["results"]:
        path = source["source"]["path"]
        require(path not in seen and path in manifest, "unexpected OSV input")
        seen.add(path)
        snapshot, lock, expected = manifest[path]
        actual = set()
        for item in source["packages"]:
            pkg = item["package"]
            name = pkg["name"]
            actual.add((pkg["ecosystem"], name, pkg["version"]))
            groups = item.get("groups", [])
            ids = {v["id"] for v in item.get("vulnerabilities", [])}
            require(ids == {i for group in groups for i in group["ids"]}, "incomplete OSV groups")
            for group in groups:
                aliases = frozenset(group["ids"] + group.get("aliases", []))
                score = group.get("max_severity")
                high = score in (None, "", "UNKNOWN", "N/A") or float(score) >= 7
                require(aliases, "empty advisory")
                found[snapshot].add(Advisory(lock, name, aliases, high))
        require(actual == expected, f"incomplete package coverage in {lock}")
    require(seen and seen == set(manifest), "OSV missed a lock")
    return found


def osv(binary, directory, snapshots):
    manifest = {}
    for snapshot, locks in snapshots.items():
        for lock, content in sorted(locks.items()):
            name = Path(lock).name
            expected = packages(name, content)
            # Each Python lock is a complete pip requirements file. No adjacent files are copied.
            dest = (
                directory
                / str(len(manifest))
                / ("package-lock.json" if name == "package-lock.json" else "requirements.txt")
            )
            dest.parent.mkdir(parents=True)
            dest.write_bytes(content)
            manifest[str(dest)] = snapshot, lock, expected
    config = directory / "empty.toml"
    config.write_text("")

    def lookup():
        args = [arg for path in manifest for arg in ("--lockfile", path)]
        result = run(
            binary,
            "scan",
            "source",
            "--all-packages",
            "--all-vulns",
            "--no-resolve",
            "--no-ignore",
            "--config",
            config,
            "--format",
            "json",
            "--verbosity",
            "warn",
            *args,
            exits=(0, 1),
        )
        require(not result.stderr.strip(), "OSV reported a warning or error")
        try:
            return osv_results(json.loads(result.stdout), manifest)
        except (ValueError, KeyError, TypeError) as exc:
            raise ScanError("incomplete OSV answer") from exc

    found = retry(lookup)
    for snapshot, lock, expected in manifest.values():
        print(f"OSV {snapshot} {lock!r}: {len(expected)} package versions")
    print(f"OSV read {len(manifest)} locks")
    return found


def comparison(base, head):
    require(re.fullmatch("[0-9a-f]{40}", base) and int(base, 16), "need a full base SHA")
    bases = git("merge-base", "--all", base, "HEAD").splitlines()
    require(len(bases) == 1, "need a unique merge base")
    before = inventory(bases[0])
    old, new = lock_paths(before), lock_paths(head)
    if old == new and before.get(LIST) == head.get(LIST):
        return None
    return {"base": old, "HEAD": new}


def advisory_scan(directory, head, base, entries, today):
    daily = base is None
    snapshots = {"HEAD": lock_paths(head)} if daily else comparison(base, head)
    if not snapshots:
        print("Locks and acceptance list unchanged. No advisory lookup required.")
        return
    binary = tool("osv-scanner", directory)
    sample = (SAMPLES / "package.sample").read_bytes()
    demo = {"sample": {"requirements.txt": sample}}
    findings = osv(binary, directory / "probe", demo)["sample"]
    require(
        any(a.package == "django" and "CVE-2026-115868" in a.ids for a in findings), "OSV sample missed"
    )
    contents = {
        label: {path: run("git", "cat-file", "blob", oid).stdout for path, (_, oid) in locks.items()}
        for label, locks in snapshots.items()
    }
    report = osv(binary, directory / "repo", contents)
    check_advisories(entries, today, report["HEAD"], report.get("base", ()))


def statements(source, name):
    """Each whole statement in which the name stands, and of a block its head, with its row.

    The tokenizer also reads code whose syntax is newer than the Python that runs this script.
    """
    want, found, line, rows = re.findall(r"\w+|\.", name), [], [], source.split("\n")
    for token in tokenize.generate_tokens(io.StringIO(source).readline):
        if token.type in (tokenize.NEWLINE, tokenize.ENDMARKER):
            words = ["", *(t.string for t in line)]
            if any(words[i] != "." and words[i + 1 :][: len(want)] == want for i in range(len(line))):
                (first, left), (last, right) = line[0].start, line[-1].end
                part = rows[first - 1 : last]
                part[-1] = part[-1][:right]
                part[0] = part[0][left:]
                found.append((first, "\n".join(part)))
            line = []
        elif token.type not in (tokenize.NL, tokenize.COMMENT, tokenize.INDENT, tokenize.DEDENT):
            line.append(token)
    require(found, "no statement with the marked name")
    return found


def ruff(binary, paths):
    require(paths, "no Python files")
    args = [
        binary,
        "check",
        "--config",
        "security/ruff.toml",
        "--no-respect-gitignore",
        "--no-cache",
    ]
    files = {str(Path(p).absolute()): p for p in paths}
    listed = run(*args, "--show-files", "--", *paths)
    require(
        not listed.stderr and set(listed.stdout.decode().splitlines()) == set(files),
        "Ruff file list incomplete",
    )
    result = run(*args, "--ignore-noqa", "--output-format", "json", "--", *paths, exits=(0, 1))
    require(not result.stderr, "Ruff reported an error")
    findings = []
    for item in json.loads(result.stdout):
        rule = item["code"]
        require(rule and rule.startswith(("S", "TID", "PTH")), "unreadable Python")
        path = files[item["filename"]]
        source = Path(path).read_text()
        # Rows end at a line feed alone. Ruff ends one at a lone carriage return too, which read_text
        # has made a line feed by then, so the two agree. str.splitlines ends them at more signs.
        lines = io.StringIO(source).readlines()
        first, last = item["location"], item["end_location"]
        # Ruff's rows and character columns are one-based. End is exclusive.
        span = lines[first["row"] - 1 : last["row"]]
        span[-1] = span[-1][: last["column"] - 1]
        span[0] = span[0][first["column"] - 1 :]
        text = "".join(span)
        require(text, "empty diagnostic span")
        texts = [(first["row"], text)]
        # A name alone says nothing of its arguments, so the digest holds the statements around it.
        if re.fullmatch(r"[^\W\d]\w*(?:\.[^\W\d]\w*)*", text):
            texts = statements(source, text)
        key = "ruff", rule, path, digest("\0".join(text for _, text in texts).encode())
        findings.append((key, texts))
    print(f"Ruff read {len(files)} files")
    return findings


def zizmor(binary, paths):
    require(paths, "no workflow files")
    result = run(
        binary,
        "--offline",
        "--no-config",
        "--no-ignores",
        # Only this setting reports a whole workflow's write-all where there is a single job.
        "--persona",
        "pedantic",
        "--no-progress",
        "--no-exit-codes",
        "--format",
        "json-v1",
        "--",
        *paths,
    )
    log = result.stderr.decode()
    completed = set(re.findall(r" completed (.+)$", log, re.M))
    require(
        completed == set(paths) and not re.search(r"\b(WARN|ERROR)\b", log),
        "zizmor did not read every workflow",
    )
    findings = []
    for item in json.loads(result.stdout):
        require(not item["ignored"], "ignored workflow finding")
        spans = []
        texts = []
        primary = None
        for location in item["locations"]:
            symbol = location["symbolic"]
            path = symbol["key"]["Local"]["verbatim_path"]
            require(path in paths, "unexpected workflow input")
            spot = location["concrete"]["location"]
            offsets = spot["offset_span"]
            text = Path(path).read_bytes()[offsets["start"] : offsets["end"]]
            require(text, "empty workflow span")
            spans.append(digest(text))
            texts.append((spot["start_point"]["row"] + 1, text.decode()))
            if symbol["kind"] == "Primary":
                primary = path
        require(primary, "missing primary location")
        findings.append((("zizmor", item["ident"], primary, digest("".join(spans).encode())), texts))
    print(f"zizmor read {len(paths)} files")
    return findings


def static_scan(directory, head, entries):
    lint = tool("ruff", directory)
    workflows = tool("zizmor", directory)
    demo = directory / "sample.py"
    demo.write_bytes((SAMPLES / "python.sample").read_bytes())
    rules = {key[1] for key, _ in ruff(lint, [str(demo)])}
    require({"S307", "TID251", "PTH123"} <= rules, "Ruff sample missed")
    demo = directory / "sample.yml"
    demo.write_bytes((SAMPLES / "workflow.sample").read_bytes())
    require(
        any(key[1] == "unpinned-uses" for key, _ in zizmor(workflows, [str(demo)])),
        "zizmor sample missed",
    )
    python = [
        p
        for p in head
        if p.startswith(("services/api/", "scripts/"))
        and p.endswith((".py", ".pyi"))
        and not p.startswith("services/api/tests/")
        and not (p.startswith("scripts/test_") and p.count("/") == 1)
    ]
    yaml = [
        p
        for p in head
        if (p.startswith(".github/workflows/") and p.endswith((".yml", ".yaml")))
        or Path(p).name in {"action.yml", "action.yaml"}
    ]
    for path in python + yaml:
        require(
            head[path][0] in {"100644", "100755"}
            and Path(path).is_file()
            and not Path(path).is_symlink(),
            "missing or non-file input",
        )
    findings = ruff(lint, python) + zizmor(workflows, yaml)
    check_code(entries, findings)


def planted_values():
    """Generate unusable test data in memory, with no sample credentials in the tree."""
    text = string.ascii_letters + string.digits

    def drawn(size, alphabet=text):
        return "".join(secrets.choice(alphabet) for _ in range(size))

    def unrepeated(size, alphabet=text):
        # For the kinds that a line for randomness decides: with no sign twice they clear it.
        return "".join(secrets.SystemRandom().sample(alphabet, size))

    yield (
        "DATABASE_URL",
        "postgresql://sample:" + drawn(32, string.ascii_letters) + "@db.sample.org/sample",
    )
    yield "POSTGRES_PASSWORD", drawn(32, string.ascii_letters)
    yield "DJANGO_SECRET_KEY", "!@#$%^&*()-+=".join((unrepeated(23), unrepeated(22)))
    yield "STREAM_API_SECRET", drawn(64, string.ascii_lowercase + string.digits)
    yield "RAILWAY_TOKEN", str(uuid.uuid4())
    yield "R2_SECRET_ACCESS_KEY", secrets.token_hex(32)
    yield "CLOUDFLARE_API_TOKEN", unrepeated(40, unrepeated(38) + "-_")
    yield "EXPO_TOKEN", unrepeated(40, unrepeated(38) + "-_")
    yield "HD_API_KEY", drawn(48)
    yield "STRIPE_SECRET", "sk_" + "live_" + drawn(24)
    yield "GITHUB_TOKEN", "gh" + "p_" + drawn(36)
    # Gitleaks's own rule for this kind has a line for randomness too.
    yield "AWS_ACCESS_KEY_ID", "AK" + "IA" + unrepeated(16, string.ascii_uppercase + "234567")
    yield "ANTHROPIC_API_KEY", "sk-" + "ant-api03-" + drawn(93) + "AA"
    yield "MEMBER_TOKEN", "ey" + "J" + drawn(24) + ".ey" + "J" + drawn(32) + "." + drawn(48)
    marker = " PRIVATE" + " KEY-----"
    yield "SIGNING_KEY", "-----BEGIN" + marker + "\n" + drawn(128) + "\n-----END" + marker


def gitleaks(binary, directory, source, history):
    """One run by Gitleaks's own rules and one by ours, each over the whole source.

    Ours run by themselves, since Gitleaks's own settings skip whole paths, such as npm's locks.
    """
    findings = []
    for name in ("gitleaks.toml", "gitleaks-own.toml"):
        # Gitleaks never reads the settings file that it is given, so it gets a copy.
        config = directory / name
        config.write_bytes(Path("security", name).read_bytes())
        args = [
            binary,
            "git" if history else "dir",
            "--config",
            config,
            "--no-banner",
            "--no-color",
            "--ignore-gitleaks-allow",
            "--redact=100",
            "--gitleaks-ignore-path",
            directory,
            "--exit-code=3",
            "-f",
            "json",
            "-r",
            "-",
        ]
        if history:
            args.append("--log-opts=--diff-merges=remerge --no-ext-diff --no-textconv --text HEAD")
        result = run(*args, source, exits=(0, 3))
        log = result.stderr.decode()
        require(
            not re.search(r"\b(?:ERR|FTL|WRN(?! leaks found: \d+\s*$))\b", log, re.M),
            "secret scan incomplete",
        )
        found = json.loads(result.stdout)
        require(type(found) is list, "invalid secret report")
        findings += found
        if history:
            match = re.search(r"\b(\d+) commits scanned", log)
            require(match and int(match[1]), "no commits scanned")
            if not in_ci():
                print(f"Gitleaks read {match[1]} commits with changes by {name}")
    return findings


def secret_samples(binary, directory):
    folder = directory / "samples"
    folder.mkdir()
    templates = (SAMPLES / "secret.sample").read_text().splitlines()
    require(len(templates) == 6, "missing sample template")
    values = dict(planted_values())
    for number, (label, value) in enumerate(values.items()):
        for form, template in enumerate(templates):
            file = folder / f"case-{number}-{form}.{'py' if form < 3 else 'md'}"
            file.write_text(template.format(name=label, value=value))
    # Gitleaks's own settings skip npm's locks. Our rules have to read them.
    label = "R2_SECRET_ACCESS_KEY"
    (folder / "package-lock.json").write_text(templates[0].format(name=label, value=values[label]))
    expected = {file.name for file in folder.iterdir()}
    seen = {Path(item["File"]).name for item in gitleaks(binary, directory, folder, False)}
    require(len(expected) == 91 and seen == expected, "secret sample missed")


def in_ci():
    return "CI" in os.environ or "GITHUB_ACTIONS" in os.environ


def secret_scan(directory, entries):
    binary = tool("gitleaks", directory)
    secret_samples(binary, directory)
    require(git("rev-parse", "--is-shallow-repository").strip() == "false", "shallow history")
    findings = gitleaks(binary, directory, ".", True)
    actual = {item["Fingerprint"] for item in findings}
    listed = {e["fingerprint"] for e in entries if e["kind"] == "secret"}
    if not in_ci():
        for name in sorted(actual - listed):
            print("Unlisted", repr(name))
        for name in sorted(listed - actual):
            print("Ended", repr(name))
    print(f"Secret findings: {len(findings)}")
    return int(actual != listed)


def main(argv=None):
    parser = argparse.ArgumentParser(description=__doc__)
    commands = parser.add_subparsers(required=True, dest="command")
    for name in ("secrets", "static", "daily", "advisories"):
        cmd = commands.add_parser(name)
        if name == "advisories":
            cmd.add_argument("--base", required=True)
    args = parser.parse_args(argv)
    try:
        today = datetime.now(UTC).date()
        head = inventory("HEAD")
        check_names(head)
        entries = read_list(today)
        overdue = False
        if args.command == "daily":
            for index, entry in enumerate(entries, 1):
                if entry["review"] < today:
                    print(f"Review due for acceptance {index}")
                    overdue = True
        with tempfile.TemporaryDirectory() as temp:
            directory = Path(temp)
            if args.command == "secrets":
                return secret_scan(directory, entries)
            if args.command == "static":
                static_scan(directory, head, entries)
            else:
                advisory_scan(directory, head, getattr(args, "base", None), entries, today)
        return int(overdue)
    except Exception as exc:
        # Tool diagnostics can include the matching line. Never forward them, even on a crash.
        if args.command == "secrets":
            # In CI this one line alone. Outside it also why, in the script's own words.
            if not in_ci() and isinstance(exc, ScanError):
                print("Scan failed:", exc)
            print("Secret findings: unavailable")
        else:
            print("Scan failed:", exc if isinstance(exc, ScanError) else type(exc).__name__)
        return 1


if __name__ == "__main__":
    sys.exit(main())
