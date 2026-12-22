# SV5 A2 (its brief's D7; M09's C-13): the table of Django's database cache, in which allauth
# counts its limits for every server process. Written by hand to be exactly what Django 5.2.17's
# ``createcachetable`` makes for this table on PostgreSQL: a model's migration would add an index
# that command does not (``varchar_pattern_ops`` on the key). ``tests/test_server_cache.py`` holds
# the statements to the command's own source, and the composed suite to its output on the database.
#
# Whoever can write this table can run code in the server: Django stores each value as a Python
# pickle. No role but the app's own may write it.

from django.db import migrations

TABLE = "glow_server_cache"
CREATE_TABLE = (
    'CREATE TABLE "glow_server_cache" (\n'
    '    "cache_key" varchar(255) NOT NULL PRIMARY KEY,\n'
    '    "value" text NOT NULL,\n'
    '    "expires" timestamp with time zone NOT NULL\n'
    ");"
)
CREATE_INDEX = 'CREATE INDEX "glow_server_cache_expires" ON "glow_server_cache" ("expires");'
DROP_TABLE = 'DROP TABLE "glow_server_cache";'


class Migration(migrations.Migration):  # type: ignore[misc]
    initial = True

    dependencies: list[tuple[str, str]] = []

    operations = [
        migrations.RunSQL(sql=[CREATE_TABLE, CREATE_INDEX], reverse_sql=[DROP_TABLE]),
    ]
