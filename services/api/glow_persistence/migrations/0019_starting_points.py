# SV2-S (its brief's D3; OD-114; DM-132): three columns on the preferences row. Whether the member
# has saved their "show me" sets themselves; whether their "looking for" set goes with their own
# answers, or is a set of their own; and the main answer to "looking for" whose starting points
# their discovery priorities are, or none. Every row starts at false, false and none. No row yet
# belongs to a real member (nothing is deployed), so none hides a save made before this could record
# it.

from django.db import migrations, models


class Migration(migrations.Migration):
    dependencies = [
        ("glow_persistence", "0018_priorities_seed"),
    ]

    operations = [
        migrations.AddField(
            model_name="preferences",
            name="show_me_saved",
            field=models.BooleanField(default=False),
        ),
        migrations.AddField(
            model_name="preferences",
            name="looking_for_follows",
            field=models.BooleanField(default=False),
        ),
        migrations.AddField(
            model_name="preferences",
            name="starting_answer",
            field=models.CharField(blank=True, max_length=100, null=True),
        ),
    ]
