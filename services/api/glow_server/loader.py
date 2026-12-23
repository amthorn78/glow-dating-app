"""The composed server's loader: it alone decides what the server may start with (the SV5 brief's
D3; DM-107's AT2).

``load`` is a pure function of the process environment and a secret source. It stands beside the
served runtime's ``glow_api.configuration.load_configuration``, which does not change and still
refuses every name below. In order:

1. **The environment.** ``staging`` and ``production`` are refused with
   ``runtime_activation_unavailable`` before anything else is read: stage 2 opens them.
2. **Names refused by presence**, before its value is read: a connection URL, a libpq name, every
   inherited name and every secret slot set as a variable (``forbidden_configuration``).
3. **The server's own names** (``SERVER_NAMES``), which live here and not in the served runtime's
   list, so that runtime still refuses each of them: the database's host, port, name, user and
   identity, and the secrets' directory. With ``GLOW_PERSISTENCE_ADAPTER``, they are read first and
   taken out of the copy ``validate_profile`` is given, because that function refuses
   ``postgresql`` in development and test and every ``GLOW_`` name it does not know.
4. **The profile** (``validate_profile``): hosts, origins, bounds and each feature's switch and
   adapter, with its fixed, value-free errors.
5. **The role.** The process entrypoint requires its own role before any file is opened.
6. **The adapters**, from the one table (``adapters.select``).
7. **The secrets**, each read once from its file (``secret_files``), last: no file is opened for a
   configuration that is refused anyway.

In development and test the database's host is a loopback address or a local socket's directory;
stage 2 opens other hosts, with the TLS mode's name.

Every refusal is ``ServerRefused``: one fixed code, which may name a variable or a slot, and never
a value or a path. ``ServerConfiguration`` prints no value either.

``start`` is the settings module's call: it loads from the process's own environment and keeps the
result for the process, where the database backend reads the password (``process_configuration``).
A process in which ``start`` has not run has no configuration, and the backend refuses to connect.
"""

from __future__ import annotations

import re
from collections.abc import Mapping
from dataclasses import dataclass, field

from glow_api.configuration_profiles import PROFILE_NAMES, forbidden_configuration, validate_profile
from glow_server import adapters, secret_files

PERSISTENCE = "GLOW_PERSISTENCE_ADAPTER"
SERVICE_ROLE = "GLOW_SERVICE_ROLE"
ENVIRONMENT = "GLOW_ENV"
DATABASE_HOST = "GLOW_DATABASE_HOST"
DATABASE_PORT = "GLOW_DATABASE_PORT"
DATABASE_NAME = "GLOW_DATABASE_NAME"
DATABASE_USER = "GLOW_DATABASE_USER"
DATABASE_IDENTITY = "GLOW_DATABASE_IDENTITY"
SECRETS_DIR = secret_files.SECRETS_DIR
DATABASE_NAMES: tuple[str, ...] = (
    DATABASE_HOST,
    DATABASE_PORT,
    DATABASE_NAME,
    DATABASE_USER,
    DATABASE_IDENTITY,
)
# The names only the composed server reads. None is in ``configuration_profiles.PROFILE_NAMES``.
SERVER_NAMES: tuple[str, ...] = (*DATABASE_NAMES, SECRETS_DIR)

ADMITTED_ENVIRONMENTS: tuple[str, ...] = ("development", "test")
POSTGRESQL = "postgresql"
LOOPBACK_HOSTS = frozenset({"127.0.0.1", "localhost", "::1"})
# One absolute path. With a comma it would be a list, whose later hosts the driver tries over TCP.
SOCKET_DIRECTORY = re.compile(r"(?:/[A-Za-z0-9._-]+)+")
# PostgreSQL's limit on an identifier, and the only characters the server gives one.
IDENTIFIER = re.compile(r"[A-Za-z_][A-Za-z0-9_]{0,62}")
# The whole comment the app's database carries (ADR 0004): this prefix, then 16 to 120 characters
# that name the environment's database. An empty or short identity can match no comment.
IDENTITY_PREFIX = "glow-app:"
IDENTITY = re.compile(r"glow-app:[a-z0-9][a-z0-9._:-]{15,119}")

# The loader's own fixed codes. The first three are the served loader's, for the same refusals.
ACTIVATION_UNAVAILABLE = "runtime_activation_unavailable"
ENVIRONMENT_REQUIRED = "environment_required"
ENVIRONMENT_UNSUPPORTED = "environment_unsupported"
API_ROLE_REQUIRED = "api_role_required"
WORKER_ROLE_REQUIRED = "worker_role_required"
CHAT_PROVIDER_MISMATCH = "chat_provider_mismatch"
PERSISTENCE_REQUIRED = "persistence_required"
DATABASE_SETTING_REQUIRED = "database_setting_required"
DATABASE_HOST_NOT_LOCAL = "database_host_not_local"
DATABASE_PORT_INVALID = "database_port_invalid"
DATABASE_IDENTIFIER_INVALID = "database_identifier_invalid"
DATABASE_IDENTITY_MALFORMED = "database_identity_malformed"
LOADER_REQUIRED = "loader_required"
CODES: tuple[str, ...] = (
    ACTIVATION_UNAVAILABLE,
    ENVIRONMENT_REQUIRED,
    ENVIRONMENT_UNSUPPORTED,
    API_ROLE_REQUIRED,
    WORKER_ROLE_REQUIRED,
    CHAT_PROVIDER_MISMATCH,
    PERSISTENCE_REQUIRED,
    DATABASE_SETTING_REQUIRED,
    DATABASE_HOST_NOT_LOCAL,
    DATABASE_PORT_INVALID,
    DATABASE_IDENTIFIER_INVALID,
    DATABASE_IDENTITY_MALFORMED,
    LOADER_REQUIRED,
    *secret_files.CODES,
    *adapters.CODES,
)


class ServerRefused(Exception):
    """The server may not start with this configuration. ``code`` is fixed; ``names`` are variables
    or slots this repository names, or a refused family (``PG*``), never something supplied."""

    def __init__(self, code: str, names: tuple[str, ...] = ()) -> None:
        self.code = code
        self.names = names
        super().__init__(self.safe_message())

    def safe_message(self) -> str:
        return f"{self.code} ({', '.join(self.names)})"


@dataclass(frozen=True)
class DatabaseTarget:
    """The app's own database. No field is printed: its ``repr`` names the class only."""

    host: str = field(repr=False)
    port: int = field(repr=False)
    name: str = field(repr=False)
    user: str = field(repr=False)
    identity: str = field(repr=False)

    @property
    def unix_socket(self) -> bool:
        return self.host.startswith("/")


@dataclass(frozen=True)
class ServerConfiguration:
    """What the loader admitted. Its ``repr`` shows the environment and no other value."""

    environment: str
    service_role: str = field(repr=False)
    allowed_hosts: tuple[str, ...] = field(repr=False)
    timeout_seconds: int = field(repr=False)
    database: DatabaseTarget = field(repr=False)
    adapters: adapters.Selection = field(repr=False)
    secrets: secret_files.Secrets = field(repr=False)


def _database(environ: Mapping[str, str]) -> DatabaseTarget:
    for name in DATABASE_NAMES:
        if not environ.get(name):
            raise ServerRefused(DATABASE_SETTING_REQUIRED, (name,))
    host = environ[DATABASE_HOST]
    # A loopback address, or the absolute directory of a local socket. Nothing else, in
    # development and test, names this machine's own PostgreSQL.
    if host not in LOOPBACK_HOSTS and SOCKET_DIRECTORY.fullmatch(host) is None:
        raise ServerRefused(DATABASE_HOST_NOT_LOCAL, (DATABASE_HOST,))
    raw_port = environ[DATABASE_PORT]
    if re.fullmatch(r"[0-9]{1,5}", raw_port) is None or not 1 <= int(raw_port) <= 65535:
        raise ServerRefused(DATABASE_PORT_INVALID, (DATABASE_PORT,))
    for name in (DATABASE_NAME, DATABASE_USER):
        if IDENTIFIER.fullmatch(environ[name]) is None:
            raise ServerRefused(DATABASE_IDENTIFIER_INVALID, (name,))
    identity = environ[DATABASE_IDENTITY]
    if IDENTITY.fullmatch(identity) is None:
        raise ServerRefused(DATABASE_IDENTITY_MALFORMED, (DATABASE_IDENTITY,))
    return DatabaseTarget(
        host, int(raw_port), environ[DATABASE_NAME], environ[DATABASE_USER], identity
    )


def require_role(actual: str, required: str) -> None:
    if actual != required:
        code = API_ROLE_REQUIRED if required == "api" else WORKER_ROLE_REQUIRED
        raise ServerRefused(code, (SERVICE_ROLE,))


def load(
    environ: Mapping[str, str],
    source: secret_files.SecretSource | None = None,
    *,
    required_role: str | None = None,
) -> ServerConfiguration:
    """The configuration the server may start with, or ``ServerRefused``.

    ``source`` is where the secrets are read from; with none, it is the directory
    ``GLOW_SECRETS_DIR`` names.
    """
    # 1. Before anything else is read.
    environment = environ.get(ENVIRONMENT)
    if environment in ("staging", "production"):
        raise ServerRefused(ACTIVATION_UNAVAILABLE, (ENVIRONMENT,))
    if environment is None:
        raise ServerRefused(ENVIRONMENT_REQUIRED, (ENVIRONMENT,))
    if environment not in ADMITTED_ENVIRONMENTS:
        raise ServerRefused(ENVIRONMENT_UNSUPPORTED, (ENVIRONMENT,))
    # 2 and 3. The profile's own view of the environment: everything but the server's own names.
    # Every name, and the values of the profile's names alone: no other value is read.
    profile_environ = {
        name: environ[name] if name in PROFILE_NAMES else ""
        for name in environ
        if name not in SERVER_NAMES and name != PERSISTENCE
    }
    forbidden = forbidden_configuration(profile_environ)
    if forbidden:
        raise ServerRefused(forbidden[0].code, forbidden[0].variables)
    persistence = environ.get(PERSISTENCE)
    if persistence != POSTGRESQL:
        raise ServerRefused(PERSISTENCE_REQUIRED, (PERSISTENCE,))
    database = _database(environ)
    # 4. Hosts, origins, bounds, and each feature's switch and adapter.
    validation = validate_profile(profile_environ)
    if validation.errors:
        raise ServerRefused(validation.errors[0].code, validation.errors[0].variables)
    profile = validation.profile
    if profile is None or profile.environment not in ADMITTED_ENVIRONMENTS:
        raise ServerRefused(ACTIVATION_UNAVAILABLE, (ENVIRONMENT,))
    # 5. Shared settings can describe either process. Each entrypoint admits only its own.
    if required_role is not None:
        require_role(profile.service_role, required_role)
    # 6. Every adapter, from the one table.
    failure: ServerRefused | None = None
    try:
        selection = adapters.select(
            profile.environment, {feature.name: feature.adapter for feature in profile.features}
        )
    except adapters.AdapterRefused as refused:
        failure = ServerRefused(refused.code, (refused.name,))
    if failure is not None:
        raise failure
    # 7. The secrets, last, each read once.
    opened: secret_files.FileSecrets | None = None
    try:
        if source is None:
            opened = secret_files.FileSecrets(environ.get(SECRETS_DIR, ""))
            source = opened
        secrets = secret_files.read(source)
    except secret_files.SecretRefused as refused:
        failure = ServerRefused(refused.code, (refused.name,))
    finally:
        if opened is not None:
            opened.close()
    # A filesystem error may contain a path. Leave the handler before raising so that
    # even the hidden exception context cannot retain the original error.
    if failure is not None:
        raise failure
    return ServerConfiguration(
        environment=profile.environment,
        service_role=profile.service_role,
        allowed_hosts=profile.allowed_hosts,
        timeout_seconds=profile.timeout_seconds,
        database=database,
        adapters=selection,
        secrets=secrets,
    )


_process: ServerConfiguration | None = None


def start(environ: Mapping[str, str]) -> ServerConfiguration:
    """The settings module's call: load, and keep the result for this process. A second call in
    one process loads again and replaces it, so the secrets a process holds are the ones its
    settings were built from."""
    global _process
    _process = None
    _process = load(environ)
    return _process


def process_configuration() -> ServerConfiguration:
    """This process's configuration, or a refusal where the loader has not run in it."""
    if _process is None:
        raise ServerRefused(LOADER_REQUIRED)
    return _process
