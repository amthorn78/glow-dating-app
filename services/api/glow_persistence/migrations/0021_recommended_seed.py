"""AC3-A (its brief's D2; DM-157): how many people Recommended holds, version 1.

One ``SettingVersion`` row for ``discovery.recommended``, its ``PolicyRevision`` pointer and a
``StaffAudit`` row. The version and the audit row each hold the staff subject
``system:launch-default`` and the reason ``DM-157``; the pointer holds neither. DM-157 is the Dev
Manager's report that set the launch value, 20, on OD-60's pattern: a batch of recommendations
draws up to 100 people, and after the fit's order it keeps the first 20, so that everybody else who
fits stands in broader discovery. The earlier seeds never change after they are applied, so this one
is a migration of its own, after 0020, as 0018 followed 0017. The content is a literal copy of the
setting's entry in ``glow_domain.profile_settings``' ``LAUNCH_DEFAULTS``; a test holds the two
equal, so this seed never changes after it is applied either. No outbox event is written: nothing
has been published yet. The time is the database clock's.

**It is reversed only while version 1 is the only one, and it looks twice** (DM-120; DM-121, BH1;
as 0018 does). Applied again beside later versions, its pointer would name version 1 and the next
publication would fail. So the reversal raises before it changes anything. A publication that had
not committed at that first look holds the pointer's row, and the pointer's delete waits for it; so
the reversal looks again after that delete. Under READ COMMITTED the second look sees the version
that the wait let commit, and raising then rolls the whole reversal back.
"""

import uuid

from django.db import migrations
from django.db.migrations.exceptions import IrreversibleError

LAUNCH_SUBJECT = "system:launch-default"
NAME = "discovery.recommended"
REASON = "DM-157"
SEED = {"size": 20}


def seed_recommended(apps, schema_editor):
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
        raise IrreversibleError("a later version of discovery.recommended exists")


def remove_recommended(apps, schema_editor):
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
        ("glow_persistence", "0020_sign_up_seed"),
    ]

    operations = [
        migrations.RunPython(seed_recommended, remove_recommended),
    ]
