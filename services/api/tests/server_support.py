"""What the composed server's offline tests share (SV5 A2): a secrets directory made for one test,
an environment the loader admits, and a fresh process under the server's offline settings.

Every value is made for the test and is synthetic. The directory is removed afterwards.
"""

from __future__ import annotations

import json
import os
import secrets
import subprocess
import sys
import tempfile
from pathlib import Path
from typing import Any

from cryptography.hazmat.primitives import serialization
from cryptography.hazmat.primitives.asymmetric import ec, rsa

from glow_server import secret_files

API_ROOT = Path(__file__).resolve().parents[1]
OFFLINE_SETTINGS = "tests.server_offline_settings"
IDENTITY = "glow-app:" + "0123456789abcdef" * 2


def pem(key: Any, password: bytes | None = None) -> str:
    encryption: Any = (
        serialization.BestAvailableEncryption(password)
        if password
        else serialization.NoEncryption()
    )
    return str(
        key.private_bytes(
            serialization.Encoding.PEM, serialization.PrivateFormat.PKCS8, encryption
        ).decode("ascii")
    )


def rsa_pem(bits: int = 2048, password: bytes | None = None) -> str:
    return pem(rsa.generate_private_key(public_exponent=65537, key_size=bits), password)


def ec_pem() -> str:
    return pem(ec.generate_private_key(ec.SECP256R1()))


# One signing key for the whole test run: making an RSA key is the slow part.
_SIGNING_KEY = rsa_pem()


class SecretsDirectory:
    """A directory as ``GLOW_SECRETS_DIR`` names one: one file per slot, each readable only by its
    owner, with values made for this test."""

    def __init__(self) -> None:
        self._temporary = tempfile.TemporaryDirectory()
        self.root = Path(self._temporary.name) / "secrets"
        self.root.mkdir(mode=0o700)
        self.values = {
            secret_files.DJANGO_SECRET_KEY: secrets.token_hex(32),
            secret_files.DATABASE_RUNTIME_SECRET: secrets.token_hex(24),
            secret_files.JWT_SIGNING_KEY: _SIGNING_KEY,
        }
        for slot, value in self.values.items():
            self.write(slot, value if slot == secret_files.JWT_SIGNING_KEY else value + "\n")

    @property
    def path(self) -> str:
        return str(self.root)

    def write(self, name: str, text: str | bytes, mode: int = 0o600) -> Path:
        target = self.root / name
        if target.is_symlink() or target.exists():
            target.unlink()
        data = text.encode("utf-8") if isinstance(text, str) else text
        target.write_bytes(data)
        target.chmod(mode)
        return target

    def remove(self, name: str) -> None:
        (self.root / name).unlink()

    def every_value(self) -> list[str]:
        """Each secret, and each line of the signing key: none may appear in any output."""
        lines = [
            line
            for line in self.values[secret_files.JWT_SIGNING_KEY].splitlines()
            if line and not line.startswith("-----")
        ]
        return [
            self.values[secret_files.DJANGO_SECRET_KEY],
            self.values[secret_files.DATABASE_RUNTIME_SECRET],
            *lines,
        ]

    def close(self) -> None:
        self._temporary.cleanup()


def good_environ(directory: SecretsDirectory | str, **changes: str | None) -> dict[str, str]:
    """An environment the loader admits: test, every feature on, a loopback database. A change of
    ``None`` takes its name out."""
    path = directory if isinstance(directory, str) else directory.path
    environ: dict[str, str] = {
        "GLOW_ENV": "test",
        "GLOW_PERSISTENCE_ADAPTER": "postgresql",
        "GLOW_DATABASE_HOST": "127.0.0.1",
        "GLOW_DATABASE_PORT": "5433",
        "GLOW_DATABASE_NAME": "glow_app_test",
        "GLOW_DATABASE_USER": "glow_app",
        "GLOW_DATABASE_IDENTITY": IDENTITY,
        "GLOW_SECRETS_DIR": path,
        "GLOW_FEATURE_MAIL": "true",
        "GLOW_FEATURE_MEDIA": "true",
        "GLOW_FEATURE_CHAT": "true",
        "GLOW_FEATURE_PUSH": "true",
    }
    for name, value in changes.items():
        if value is None:
            environ.pop(name, None)
        else:
            environ[name] = value
    return environ


def process_environ(environ: dict[str, str]) -> dict[str, str]:
    """A child process's whole environment: the loader's names, and what Python needs to start."""
    return {"PATH": os.environ.get("PATH", "/usr/bin:/bin"), "LANG": "C.UTF-8", **environ}


def run_python(
    code: str, environ: dict[str, str], *, settings: str | None = OFFLINE_SETTINGS
) -> subprocess.CompletedProcess[str]:
    """``code`` in a fresh process with exactly ``environ``; under the server's offline settings
    unless ``settings`` says otherwise (``None``: no settings module)."""
    env = process_environ(environ)
    if settings is not None:
        env["DJANGO_SETTINGS_MODULE"] = settings
    return subprocess.run(
        [sys.executable, "-c", code],
        cwd=API_ROOT,
        env=env,
        capture_output=True,
        text=True,
        timeout=180,
        check=False,
    )


def under_server_settings(code: str, environ: dict[str, str]) -> subprocess.CompletedProcess[str]:
    """``code`` after ``django.setup()`` under the server's offline settings."""
    return run_python("import django\ndjango.setup()\n" + code, environ)


def last_json(result: subprocess.CompletedProcess[str]) -> Any:
    assert result.returncode == 0, result.stdout + result.stderr
    return json.loads(result.stdout.strip().splitlines()[-1])
