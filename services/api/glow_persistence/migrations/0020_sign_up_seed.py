"""SV2-S (its brief's D1 and D6; OD-114; DM-131): what sign-up's answers are, and what they start.

Three settings, in name order: version 2 of ``profile.looking_for`` (four main answers, the four
finer ones as they were, and ``new-friends`` retired), version 2 of ``profile.orientation`` (its
nine values; version 1 had none), and version 1 of ``profile.starting_points``. Each has a
``SettingVersion`` row and a ``StaffAudit`` row, both with the staff subject
``system:launch-default`` and the reason ``OD-114``, the register row of Nathan's direction. The two
lists' pointers move as a publication moves them; the new setting gets its pointer. Version 1 of
each list stays as 0007 wrote it. The content is a literal copy of ``glow_domain.profile_settings``'
``SIGN_UP_SEED``; a test holds the two equal, so this seed never changes after it is applied. No
outbox event is written, as with the earlier seeds. The time is the database clock's.

**It refuses to run where a list has moved on:** beside a version 2 that staff published, there is
no place for this one. It takes both pointers' locks first, and refuses before it writes anything.

**It is reversed only while nothing depends on it, and it looks twice** (DM-120; DM-121, BH1; as
0018 does). The reversal gives back version 1 of both lists, so it refuses once a later version of
any of the three exists; once an answer to either field was saved under version 2; and once a "show
me" set of either holds a value that version 1 lacks, since a member can narrow by orientation
without having answered it. A save or a publication that had not committed at the first look holds a
pointer's row, and the reversal's own write of that row waits for it. So it looks again after the
last of its pointer writes: under READ COMMITTED the second look sees what the wait let commit, and
raising then rolls the whole reversal back.
"""

import uuid

from django.db import migrations
from django.db.migrations.exceptions import IrreversibleError
from django.db.models import F
from django.db.models.functions import Now

LAUNCH_SUBJECT = "system:launch-default"
REASON = "OD-114"
SEED = {
    "profile.looking_for": {
        "matching": "list_values",
        "pick_limit": None,
        "values": [
            {"id": "romantic-relationship", "label": "A romantic relationship", "retired": False},
            {"id": "friendship", "label": "Friendship", "retired": False},
            {
                "id": "professional-connection",
                "label": "A professional connection",
                "retired": False,
            },
            {"id": "creative-collaboration", "label": "Creative collaboration", "retired": False},
            {"id": "long-term", "label": "A long-term relationship", "retired": False},
            {"id": "short-term", "label": "Something short-term", "retired": False},
            {"id": "casual", "label": "Something casual", "retired": False},
            {"id": "figuring-it-out", "label": "Still figuring it out", "retired": False},
            {"id": "new-friends", "label": "New friends", "retired": True},
        ],
    },
    "profile.orientation": {
        "matching": "list_values",
        "pick_limit": 1,
        "values": [
            {"id": "straight", "label": "Straight", "retired": False},
            {"id": "gay", "label": "Gay", "retired": False},
            {"id": "lesbian", "label": "Lesbian", "retired": False},
            {"id": "bisexual", "label": "Bisexual", "retired": False},
            {"id": "pansexual", "label": "Pansexual", "retired": False},
            {"id": "asexual", "label": "Asexual", "retired": False},
            {"id": "demisexual", "label": "Demisexual", "retired": False},
            {"id": "queer", "label": "Queer", "retired": False},
            {"id": "questioning", "label": "Questioning", "retired": False},
        ],
    },
    "profile.starting_points": {
        "answers": [
            {
                "id": "romantic-relationship",
                "finer_ids": ["long-term", "short-term", "casual", "figuring-it-out"],
                "number_one": "harmony",
                "priorities": {
                    "harmony": {"importance": 100, "level": 100},
                    "heat": {"importance": 75, "level": 100},
                    "communication": {"importance": 75, "level": 100},
                    "alignment": {"importance": 50, "level": None},
                    "comfort": {"importance": 75, "level": 100},
                    "consistency": {"importance": 50, "level": None},
                    "expansion": {"importance": 50, "level": None},
                    "creativity": {"importance": 50, "level": None},
                    "drive": {"importance": 50, "level": None},
                    "balance": {"importance": 50, "level": None},
                },
            },
            {
                "id": "friendship",
                "finer_ids": [],
                "number_one": "comfort",
                "priorities": {
                    "harmony": {"importance": 75, "level": 100},
                    "heat": {"importance": 50, "level": None},
                    "communication": {"importance": 75, "level": 100},
                    "alignment": {"importance": 50, "level": None},
                    "comfort": {"importance": 100, "level": 100},
                    "consistency": {"importance": 50, "level": None},
                    "expansion": {"importance": 75, "level": 100},
                    "creativity": {"importance": 50, "level": None},
                    "drive": {"importance": 50, "level": None},
                    "balance": {"importance": 50, "level": None},
                },
            },
            {
                "id": "professional-connection",
                "finer_ids": [],
                "number_one": "alignment",
                "priorities": {
                    "harmony": {"importance": 50, "level": None},
                    "heat": {"importance": 50, "level": None},
                    "communication": {"importance": 75, "level": 100},
                    "alignment": {"importance": 100, "level": 100},
                    "comfort": {"importance": 50, "level": None},
                    "consistency": {"importance": 75, "level": 100},
                    "expansion": {"importance": 50, "level": None},
                    "creativity": {"importance": 50, "level": None},
                    "drive": {"importance": 75, "level": 100},
                    "balance": {"importance": 50, "level": None},
                },
            },
            {
                "id": "creative-collaboration",
                "finer_ids": [],
                "number_one": "creativity",
                "priorities": {
                    "harmony": {"importance": 50, "level": None},
                    "heat": {"importance": 50, "level": None},
                    "communication": {"importance": 75, "level": 100},
                    "alignment": {"importance": 50, "level": None},
                    "comfort": {"importance": 50, "level": None},
                    "consistency": {"importance": 50, "level": None},
                    "expansion": {"importance": 75, "level": 100},
                    "creativity": {"importance": 100, "level": 100},
                    "drive": {"importance": 75, "level": 100},
                    "balance": {"importance": 50, "level": None},
                },
            },
        ],
    },
}
STARTING_POINTS = "profile.starting_points"
# Each list, with its field.
LISTS = {"profile.looking_for": "looking_for", "profile.orientation": "orientation"}
# The version of each setting that this seed writes.
NUMBERS = {name: 2 if name in LISTS else 1 for name in SEED}


def seed_sign_up(apps, schema_editor):
    alias = schema_editor.connection.alias
    setting_version = apps.get_model("glow_persistence", "SettingVersion")
    policy_revision = apps.get_model("glow_persistence", "PolicyRevision")
    staff_audit = apps.get_model("glow_persistence", "StaffAudit")
    pointers = {
        row.name: row
        for row in policy_revision.objects.using(alias)
        .select_for_update()
        .filter(name__in=list(LISTS))
        .order_by("name")
    }
    for name in LISTS:
        if name not in pointers or pointers[name].policy_version != f"{name}.v1":
            raise RuntimeError(f"{name} is not at version 1")
    with schema_editor.connection.cursor() as cursor:
        cursor.execute("SELECT clock_timestamp()")
        now = cursor.fetchone()[0]
    for name, content in SEED.items():
        number = NUMBERS[name]
        row = setting_version.objects.using(alias).create(
            name=name,
            number=number,
            content=content,
            published_at=now,
            staff_subject=LAUNCH_SUBJECT,
            reason=REASON,
        )
        if name in LISTS:
            pointer = pointers[name]
            pointer.policy_version = f"{name}.v{number}"
            pointer.artifact_ref = row.id
            pointer.version += 1
            pointer.save(update_fields=["policy_version", "artifact_ref", "version", "updated_at"])
        else:
            policy_revision.objects.using(alias).create(
                name=name, policy_version=f"{name}.v{number}", artifact_ref=row.id
            )
        staff_audit.objects.using(alias).create(
            staff_subject=LAUNCH_SUBJECT,
            scope="settings",
            action="seed_launch_default",
            object_type="setting_version",
            object_id=row.id,
            reason_code=REASON,
            request_id=uuid.uuid4(),
            before_version=number - 1 or None,
            after_version=number,
        )


def refuse_what_depends_on_it(apps, alias):
    """One look: nothing published after the seed, and nothing that a member saved from it."""
    versions = apps.get_model("glow_persistence", "SettingVersion").objects.using(alias)
    answers = apps.get_model("glow_persistence", "ProfileFieldChoice").objects.using(alias)
    sets = apps.get_model("glow_persistence", "PreferenceSetEntry").objects.using(alias)
    for name, number in NUMBERS.items():
        if versions.filter(name=name, number__gt=number).exists():
            raise IrreversibleError(f"a later version of {name} exists")
    for name, field in LISTS.items():
        if answers.filter(field=field, setting_version__gte=NUMBERS[name]).exists():
            raise IrreversibleError(f"an answer was saved under version 2 of {name}")
        first = versions.get(name=name, number=1).content["values"]
        kept = ["all", *(value["id"] for value in first)]
        if sets.filter(field=field).exclude(value_id__in=kept).exists():
            raise IrreversibleError(f"a set holds a value that version 1 of {name} lacks")


def remove_sign_up(apps, schema_editor):
    alias = schema_editor.connection.alias
    refuse_what_depends_on_it(apps, alias)
    versions = apps.get_model("glow_persistence", "SettingVersion").objects.using(alias)
    pointers = apps.get_model("glow_persistence", "PolicyRevision").objects.using(alias)
    # Each write of a pointer waits for whoever holds it, in name order, as they take them.
    for name in SEED:
        if name in LISTS:
            pointers.filter(name=name).update(
                policy_version=f"{name}.v1",
                artifact_ref=versions.get(name=name, number=1).id,
                version=F("version") - 1,
                updated_at=Now(),
            )
        else:
            pointers.filter(name=name).delete()
    # The second look: whatever those writes waited for has committed.
    refuse_what_depends_on_it(apps, alias)
    ids = [versions.get(name=name, number=number).id for name, number in NUMBERS.items()]
    apps.get_model("glow_persistence", "StaffAudit").objects.using(alias).filter(
        object_id__in=ids, action="seed_launch_default"
    ).delete()
    versions.filter(id__in=ids).delete()


class Migration(migrations.Migration):
    dependencies = [
        ("glow_persistence", "0019_starting_points"),
    ]

    operations = [
        migrations.RunPython(seed_sign_up, remove_sign_up),
    ]
