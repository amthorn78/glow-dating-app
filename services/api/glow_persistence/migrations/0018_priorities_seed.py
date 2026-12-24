"""SV3-P (its brief's D4; OD-87; DM-122): the discovery priorities' setting, version 1.

One ``SettingVersion`` row for ``discovery.priorities``, its ``PolicyRevision`` pointer and a
``StaffAudit`` row. The version and the audit row each hold the staff subject
``system:launch-default`` and the reason ``OD-87``; the pointer holds neither. OD-87 is the register
row of Nathan's direction: recommendations are put in the order of the member's fit, each category
starts at an importance of 50, and a member has ten changes in a UTC day; and by OD-102 a category
at 0 hides, both ways, the people whose number one it is. The earlier seeds never change after they
are applied, so this one is a migration of its own, after 0017's table, as 0016 followed 0015. The
content is a literal copy of the setting's entry in ``glow_domain.profile_settings``'
``LAUNCH_DEFAULTS``; a test holds the two equal, so this seed never changes after it is applied
either. No outbox event is written: nothing has been published yet. The time is the database
clock's.

**It is reversed only while version 1 is the only one, and it looks twice** (DM-120; DM-121, BH1).
Applied again beside later versions, its pointer would name version 1 and the next publication
would fail. So the reversal raises before it changes anything. A publication that had not committed
at that first look holds the pointer's row, and the pointer's delete waits for it; so the reversal
looks again after that delete. Under READ COMMITTED the second look sees the version that the wait
let commit, and raising then rolls the whole reversal back.
"""

import uuid

from django.db import migrations
from django.db.migrations.exceptions import IrreversibleError

LAUNCH_SUBJECT = "system:launch-default"
NAME = "discovery.priorities"
REASON = "OD-87"
SEED = {
    "ranking": True,
    "zero_rule": True,
    "starting_importance": 50,
    "changes_a_day": 10,
}


def seed_priorities(apps, schema_editor):
    alias = schema_editor.connection.alias
    setting_version = apps.get_model("glow_persistence", "SettingVersion")
    policy_revision = apps.get_model("glow_persistence", "PolicyRevision")
    staff_audit = apps.get_model("glow_persistence", "StaffAudit")
    with schema_editor.connection.cursor() as cursor:
        cursor.execute("SELECT clock_timestamp()")
        now = cursor.fetchone()[0]
    row = setting_version.objects.using(alias).create(
        name=NAME,
        number=1,
        content=SEED,
        published_at=now,
        staff_subject=LAUNCH_SUBJECT,
        reason=REASON,
    )
    policy_revision.objects.using(alias).create(
        name=NAME, policy_version=f"{NAME}.v1", artifact_ref=row.id
    )
    staff_audit.objects.using(alias).create(
        staff_subject=LAUNCH_SUBJECT,
        scope="settings",
        action="seed_launch_default",
        object_type="setting_version",
        object_id=row.id,
        reason_code=REASON,
        request_id=uuid.uuid4(),
        before_version=None,
        after_version=1,
    )


def refuse_a_later_version(rows):
    if rows.filter(name=NAME, number__gt=1).exists():
        raise IrreversibleError("a later version of discovery.priorities exists")


def remove_priorities(apps, schema_editor):
    alias = schema_editor.connection.alias
    rows = apps.get_model("glow_persistence", "SettingVersion").objects.using(alias)
    refuse_a_later_version(rows)
    ids = list(rows.filter(name=NAME, number=1).values_list("id", flat=True))
    apps.get_model("glow_persistence", "StaffAudit").objects.using(alias).filter(
        object_id__in=ids, action="seed_launch_default"
    ).delete()
    apps.get_model("glow_persistence", "PolicyRevision").objects.using(alias).filter(
        name=NAME
    ).delete()
    # The second look: this delete waited for any publication that held the pointer.
    refuse_a_later_version(rows)
    rows.filter(id__in=ids).delete()


class Migration(migrations.Migration):
    dependencies = [
        ("glow_persistence", "0017_discovery_priority"),
    ]

    operations = [
        migrations.RunPython(seed_priorities, remove_priorities),
    ]
