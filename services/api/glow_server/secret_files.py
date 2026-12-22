"""The composed server's secrets, each read once from its own file (the SV5 brief's D3).

``GLOW_SECRETS_DIR`` names a directory that holds one file per slot, named as the slot. Nothing
else carries a secret: a slot set as an environment variable is refused by its presence
(``glow_api.configuration_profiles``), so no value is ever in the process environment.

**The source is a port** (``SecretSource``): the loader asks it for each slot once, at the start,
and keeps what it returns. ``FileSecrets`` is its one adapter now; stage 2 can add another if the
platform hands secrets over differently.

**What a file must be.** A regular file, opened without following a link, owned by the process's
own user and readable by no one else (no group or other permission bit), of 1 to 16,384 bytes of
ASCII. Its directory is an absolute path to a real directory of that user's, which no one else can
read, write or enter. The checks are made on the open file itself, so a file swapped after it was
looked at is not the file that is read.

**What each slot must hold** (``value_of``): Django's ``SECRET_KEY`` is a generated key, never a
placeholder this repository commits; the signing key is an unencrypted PEM RSA private key of 2048
bits or more; the database secret is the runtime role's password.

A refusal is ``SecretRefused``: one fixed code and the slot's name, never a value, a path or what
was found.
"""

from __future__ import annotations

import os
import stat
from typing import Protocol

DJANGO_SECRET_KEY = "GLOW_DJANGO_SECRET_KEY"
DATABASE_RUNTIME_SECRET = "GLOW_DATABASE_RUNTIME_SECRET"
JWT_SIGNING_KEY = "GLOW_JWT_SIGNING_KEY"
# The slots the composed server reads, in the order it reads them. Each is one of
# ``configuration_profiles.SECRET_SLOT_NAMES``; a test holds them to it.
SLOTS: tuple[str, ...] = (DJANGO_SECRET_KEY, DATABASE_RUNTIME_SECRET, JWT_SIGNING_KEY)
SECRETS_DIR = "GLOW_SECRETS_DIR"

MAX_FILE_BYTES = 16_384
MIN_SECRET_KEY_LENGTH = 50
MIN_DISTINCT_CHARACTERS = 5
MIN_DATABASE_SECRET_LENGTH = 16
MIN_RSA_BITS = 2048
# Keys this repository commits, each a placeholder for a process that signs nothing a member
# relies on: the proof's ordering settings' and the served runtime's. Never a key here.
COMMITTED_PLACEHOLDERS: tuple[str, ...] = (
    "p06-db-proof-placeholder-not-a-secret",
    "glow-isolated-fixture-only-not-a-production-secret",
)

# The fixed codes.
DIRECTORY_REQUIRED = "secrets_dir_required"
DIRECTORY_INVALID = "secrets_dir_invalid"
MISSING = "secret_missing"
NOT_PRIVATE = "secret_not_private"
EMPTY = "secret_empty"
MALFORMED = "secret_malformed"
CODES: tuple[str, ...] = (
    DIRECTORY_REQUIRED,
    DIRECTORY_INVALID,
    MISSING,
    NOT_PRIVATE,
    EMPTY,
    MALFORMED,
)


class SecretRefused(Exception):
    """A secret the server refuses to start with: a fixed code and the slot's or variable's name."""

    def __init__(self, code: str, name: str) -> None:
        super().__init__(f"{code} ({name})")
        self.code = code
        self.name = name


class SecretSource(Protocol):
    """Where the loader takes each slot's text from, once."""

    def secret(self, slot: str) -> str: ...


class FileSecrets:
    """One file per slot in a directory only the process's own user can reach."""

    def __init__(self, directory: str) -> None:
        self._directory = -1
        if not directory:
            raise SecretRefused(DIRECTORY_REQUIRED, SECRETS_DIR)
        if not os.path.isabs(directory):
            raise SecretRefused(DIRECTORY_INVALID, SECRETS_DIR)
        try:
            # ``O_NOFOLLOW``: a link in the directory's place is refused, not followed.
            self._directory = os.open(directory, os.O_RDONLY | os.O_DIRECTORY | os.O_NOFOLLOW)
        except OSError:
            raise SecretRefused(DIRECTORY_INVALID, SECRETS_DIR) from None
        status = os.fstat(self._directory)
        if (
            not stat.S_ISDIR(status.st_mode)
            or status.st_mode & 0o077
            or status.st_uid != os.geteuid()
        ):
            self.close()
            raise SecretRefused(DIRECTORY_INVALID, SECRETS_DIR)

    def __repr__(self) -> str:
        return "FileSecrets(<directory withheld>)"

    def close(self) -> None:
        if self._directory >= 0:
            os.close(self._directory)
            self._directory = -1

    def secret(self, slot: str) -> str:
        if slot not in SLOTS:
            raise SecretRefused(MISSING, slot)
        try:
            # Relative to the checked directory, never through a link, never waiting on a FIFO.
            flags = os.O_RDONLY | os.O_NOFOLLOW | os.O_NONBLOCK
            descriptor = os.open(slot, flags, dir_fd=self._directory)
        except FileNotFoundError:
            raise SecretRefused(MISSING, slot) from None
        except OSError:
            # A symbolic link (ELOOP), a file the user cannot read, or anything else in its place.
            raise SecretRefused(NOT_PRIVATE, slot) from None
        try:
            status = os.fstat(descriptor)
            if (
                not stat.S_ISREG(status.st_mode)
                or status.st_mode & 0o077
                or status.st_uid != os.geteuid()
            ):
                raise SecretRefused(NOT_PRIVATE, slot)
            if status.st_size == 0:
                raise SecretRefused(EMPTY, slot)
            if status.st_size > MAX_FILE_BYTES:
                raise SecretRefused(MALFORMED, slot)
            data = os.read(descriptor, MAX_FILE_BYTES + 1)
        finally:
            os.close(descriptor)
        if not data:
            raise SecretRefused(EMPTY, slot)
        if len(data) > MAX_FILE_BYTES:
            raise SecretRefused(MALFORMED, slot)
        try:
            return data.decode("ascii")
        except UnicodeDecodeError:
            raise SecretRefused(MALFORMED, slot) from None


def _one_line(slot: str, text: str) -> str:
    """The slot's one line, without the line end a file usually has."""
    value = text.rstrip("\r\n")
    if not value:
        raise SecretRefused(EMPTY, slot)
    if any(character.isspace() or not character.isprintable() for character in value):
        raise SecretRefused(MALFORMED, slot)
    return value


def _django_secret_key(text: str) -> str:
    value = _one_line(DJANGO_SECRET_KEY, text)
    if (
        len(value) < MIN_SECRET_KEY_LENGTH
        or len(set(value)) < MIN_DISTINCT_CHARACTERS
        or value.startswith("django-insecure")
        or any(placeholder in value for placeholder in COMMITTED_PLACEHOLDERS)
    ):
        raise SecretRefused(MALFORMED, DJANGO_SECRET_KEY)
    return value


def _database_runtime_secret(text: str) -> str:
    value = _one_line(DATABASE_RUNTIME_SECRET, text)
    if len(value) < MIN_DATABASE_SECRET_LENGTH or len(set(value)) < MIN_DISTINCT_CHARACTERS:
        raise SecretRefused(MALFORMED, DATABASE_RUNTIME_SECRET)
    return value


def _jwt_signing_key(text: str) -> str:
    """An unencrypted PEM RSA private key of 2048 bits or more (RS256). The PEM is kept as read."""
    # Imported here: the key's form is checked with the library that will sign with it.
    from cryptography.hazmat.primitives import serialization
    from cryptography.hazmat.primitives.asymmetric import rsa

    try:
        key = serialization.load_pem_private_key(text.encode("ascii"), password=None)
    except Exception:  # noqa: BLE001 - whatever the library raises for a key it cannot read
        raise SecretRefused(MALFORMED, JWT_SIGNING_KEY) from None
    if not isinstance(key, rsa.RSAPrivateKey) or key.key_size < MIN_RSA_BITS:
        raise SecretRefused(MALFORMED, JWT_SIGNING_KEY)
    return text


_FORMS = {
    DJANGO_SECRET_KEY: _django_secret_key,
    DATABASE_RUNTIME_SECRET: _database_runtime_secret,
    JWT_SIGNING_KEY: _jwt_signing_key,
}


def value_of(slot: str, text: str) -> str:
    """The slot's value from its file's text, or ``SecretRefused`` if it is not what the slot
    holds."""
    form = _FORMS.get(slot)
    if form is None:
        raise SecretRefused(MISSING, slot)
    return form(text)


class Secrets:
    """The three values, held for the process. Nothing prints them: ``repr`` and ``str`` are fixed,
    the object cannot be pickled, and it has no attribute a ``vars`` or a dataclass dump would
    read."""

    __slots__ = ("__values",)

    def __init__(self, values: dict[str, str]) -> None:
        if set(values) != set(SLOTS):
            raise SecretRefused(MISSING, next(iter(sorted(set(SLOTS) - set(values))), SLOTS[0]))
        self.__values = dict(values)

    def __repr__(self) -> str:
        return f"Secrets(<{len(SLOTS)} values withheld>)"

    __str__ = __repr__

    def __reduce__(self) -> str:
        raise TypeError("Secrets are not pickled.")

    def value(self, slot: str) -> str:
        return self.__values[slot]


def read(source: SecretSource) -> Secrets:
    """Every slot, read once from ``source`` and checked; the first refusal ends the reading."""
    return Secrets({slot: value_of(slot, source.secret(slot)) for slot in SLOTS})
