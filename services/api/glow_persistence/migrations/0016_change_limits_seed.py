"""SV2-L (its brief's D2; OD-64; DM-119): the change limits, version 1.

One ``SettingVersion`` row for ``profile.change_limits``, its ``PolicyRevision`` pointer and a
``StaffAudit`` row. The version and the audit row each hold the staff subject
``system:launch-default`` and the reason ``OD-64``; the pointer holds neither. OD-64 is the register
row of Nathan's direction: two changes in any 30 days to each of gender, orientation
and relationship status, one self-service correction of the birth date, and two returns within 90
days as the pattern P07 reviews. The seeds of 0007, 0009 and 0012 never change after they are
applied, so the limits are seeded here, after 0015's table, as 0009 followed 0008. The content is a
literal copy of ``glow_domain.profile_settings.LAUNCH_DEFAULTS["profile.change_limits"]``; a test
holds the two equal, so this seed never changes after it is applied either. No outbox event is
written: nothing has been published yet. The time is the database clock's.

**It is reversed only while version 1 is the only one** (DM-120). Applied again beside later
versions, its pointer would name version 1 and the next publication would fail, so the reversal
raises before it changes anything.
"""

import uuid

from django.db import migrations
from django.db.migrations.exceptions import IrreversibleError

LAUNCH_SUBJECT = "system:launch-default"
NAME = "profile.change_limits"
REASON = "OD-64"
SEED = {
    "fields": {
        "gender": {"changes": 2, "days": 30},
        "orientation": {"changes": 2, "days": 30},
        "relationship_status": {"changes": 2, "days": 30},
    },
    "birth_date": {"corrections": 1},
    "review": {"returns": 2, "days": 90},
}


def seed_change_limits(apps, schema_editor):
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


def remove_change_limits(apps, schema_editor):
    alias = schema_editor.connection.alias
    rows = apps.get_model("glow_persistence", "SettingVersion").objects.using(alias)
    if rows.filter(name=NAME, number__gt=1).exists():
        raise IrreversibleError("a later version of profile.change_limits exists")
    ids = list(rows.filter(name=NAME, number=1).values_list("id", flat=True))
    apps.get_model("glow_persistence", "StaffAudit").objects.using(alias).filter(
        object_id__in=ids, action="seed_launch_default"
    ).delete()
    apps.get_model("glow_persistence", "PolicyRevision").objects.using(alias).filter(
        name=NAME
    ).delete()
    rows.filter(id__in=ids).delete()


class Migration(migrations.Migration):
    dependencies = [
        ("glow_persistence", "0015_profile_change"),
    ]

    operations = [
        migrations.RunPython(seed_change_limits, remove_change_limits),
    ]
