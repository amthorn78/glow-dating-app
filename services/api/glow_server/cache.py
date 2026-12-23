"""The shared cache for allauth's limits (the SV5 brief's D7; M09's C-13; DM-107's AT6).

allauth counts its limits in Django's default cache. In one process's memory, each server process
would have its own count, and a restart would clear it. The composed server uses **Django's
database cache**, one app-owned table (``adapters.CACHE_TABLE``, made by this package's migration
``0001``), so every process counts in the same place and no new service is needed.

**What the rows hold.** allauth's keys carry the caller's network address in clear, and an unkeyed
digest of the email address typed. ``keyed_key`` is the cache's ``KEY_FUNCTION``: it stores an
HMAC-SHA256 of the whole key under ``SECRET_KEY`` instead, so neither reaches the table or a
backup, and a row cannot be tied to an address without the key. Changing ``SECRET_KEY`` therefore
also starts every count again.

**The cap** (``adapters.CACHE_MAX_ENTRIES``). Django drops rows once the table holds more than
``MAX_ENTRIES``: the expired ones first, then a third of the live ones in the order of their keys.
At Django's default, 300, a caller with a few addresses could fill the table and clear another
member's count. A live row is a limit somebody is using: at most about 200 for one network address
in any five minutes, by allauth's own per-address limits (30 sign-ins and 20 sign-ups a minute, each
leaving rows of at most 300 seconds). The cap of 1,000,000 is 5,000 such addresses at their full
rate together, each write counting the table first; one server process cannot take that load, and
what it would cost is time, never a cleared count.

**Three exceptions, stated** (DM-107, from the source of allauth 65.21.1 and Django 5.2.17). allauth
takes a lock for each limit with ``cache.add``, which the table's primary key gives to one request;
a request that cannot have it within a second is refused. So two requests at one limit's last slot
do not both pass, except that: a lock row left by a process that stopped while holding it can be
taken by two requests at once after its 10 seconds, so that limit can be passed by one; and Django
swallows a database error while a count is written, so that attempt is not counted. A sweep
can also remove an expired key between Django's read and update, losing that increment.

**No transaction around a count.** The count is written on the request's own connection, so a
rollback would undo it: ``ATOMIC_REQUESTS`` is off, and a test pins it.

**Who may write the table.** Django stores each value as a Python pickle, so whoever can write this
table can run code in the server. No role but the app's own may write it (the data model).

Django removes expired rows on a read or when the cap is passed. The worker also runs
the retention sweep hourly (D10, D11).
"""

from __future__ import annotations

import hashlib
import hmac

LABEL = b"glow-server.cache.key"


def keyed_key(key: object, key_prefix: object, version: object) -> str:
    """Django's ``KEY_FUNCTION``: the stored key is a keyed digest, 64 hexadecimal characters."""
    from django.conf import settings

    secret = str(settings.SECRET_KEY).encode("utf-8")
    material = f"{key_prefix}:{version}:{key}".encode("utf-8", "surrogatepass")
    return hmac.new(secret, LABEL + b"\x00" + material, hashlib.sha256).hexdigest()
