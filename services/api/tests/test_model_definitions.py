"""Structural P02 regression cases; every registry is an isolated process.

These cases test the declared migration/field design, never SQL enforcement.
The fixture API's installed apps and test runner remain database-independent.
"""

import os
import subprocess
import sys
import unittest
from pathlib import Path

API_ROOT = Path(__file__).resolve().parents[1]


class StaticModelDefinitionTests(unittest.TestCase):
    def check_script(self, assertions):
        prelude = """
from pathlib import Path
from glow_persistence.static_check import no_database_access, setup_static_registry
from django.db import models, connections
from django.db.migrations.loader import MigrationLoader
from django.apps import apps
with no_database_access():
    setup_static_registry()
    from glow_persistence import models as m
"""
        body = "\n".join("    " + line for line in assertions.splitlines())
        result = subprocess.run(
            [sys.executable, "-c", prelude + body],
            cwd=API_ROOT,
            env={**os.environ, "GLOW_ENV": "test"},
            capture_output=True,
            text=True,
            timeout=30,
            check=False,
        )
        self.assertEqual(result.returncode, 0, result.stdout + result.stderr)

    def test_model_and_migration_state_have_no_drift_without_a_database(self):
        self.check_script("""
from glow_persistence.static_check import inspect_definitions
loader, state = inspect_definitions()
assert loader.connection is None
assert not loader.applied_migrations
# P02's 32, P06.2's two, SV1's age state (migration 0004), and SV2 Stage A's five (0005: the
# settings' versions, the area table, the field choices, the "show me" sets and the identity
# verification record), and SV2 Stage B's two (0008: a photo's objects and its upload grant),
# and SV4 B1's two (0014: the notification ledger and the pending token discards), and SV2-L's
# one (0015: the counted changes), and SV3-P's one (0017: the discovery priorities).
assert len([key for key in state.models if key[0] == 'glow_persistence']) == 46
assert connections['default'].connection is None
""")

    def test_outbox_is_dependency_before_every_app_domain_table(self):
        self.check_script("""
loader = MigrationLoader(None)
from django.db.migrations.operations.models import CreateModel
infra = loader.disk_migrations[('glow_persistence', '0001_event_infrastructure')]
domain = loader.disk_migrations[('glow_persistence', '0002_app_domain')]
assert ('glow_persistence', '0001_event_infrastructure') in domain.dependencies
assert {op.name for op in infra.operations if isinstance(op, CreateModel)} == {
    'OutboxEvent', 'WebhookInbox'}
assert all(type(op).__name__ in {'CreateModel', 'AddField', 'AddIndex', 'AddConstraint'}
    for migration in (infra, domain) for op in migration.operations)
assert m.OutboxEvent._meta.get_field('dedup_key').unique
assert any(c.name == 'inbox_event' for c in m.WebhookInbox._meta.constraints)
""")

    def test_auth_is_maintained_and_app_identity_is_separate(self):
        self.check_script("""
from django.contrib.auth.models import User
assert m.AppAccount._meta.get_field('auth_user').remote_field.model is User
assert m.AppAccount._meta.get_field('auth_user').one_to_one
assert isinstance(m.AppAccount._meta.pk, models.UUIDField)
assert m.AppAccount._meta.get_field('auth_user').remote_field.on_delete is models.PROTECT
assert not {'password', 'email', 'access_token', 'refresh_token'} & {
    f.name for f in m.AppAccount._meta.fields}
assert 'auth_session_ref' in {f.name for f in m.AccountSession._meta.fields}
assert m.Entitlement._meta.get_field('state').choices == [('disabled', 'disabled')]
""")

    def test_deletion_tombstones_and_safety_do_not_cascade_with_account(self):
        self.check_script("""
assert not any(f.is_relation and f.remote_field.model is m.AppAccount
    for f in m.DeletionTombstone._meta.fields)
assert m.DeletionTombstone._meta.get_field('subject_id').unique
assert m.DeletionTombstone._meta.get_field('deletion').remote_field.on_delete is models.PROTECT
assert m.DeletionJob._meta.get_field('account').remote_field.on_delete is models.SET_NULL
assert m.SafetyReport._meta.get_field('subject').remote_field.on_delete is models.SET_NULL
assert m.SafetyReport._meta.get_field('reporter').remote_field.on_delete is models.SET_NULL
assert m.ProviderLifecycleStep._meta.get_field('deletion').remote_field.on_delete is models.PROTECT
assert any(c.name == 'provider_step_evidence' for c in m.ProviderLifecycleStep._meta.constraints)
assert any(c.name == 'provider_step_one_job' for c in m.ProviderLifecycleStep._meta.constraints)
""")

    def test_pair_uniqueness_direction_and_version_counters_are_explicit(self):
        self.check_script("""
def constraint(model, name):
    return next(c for c in model._meta.constraints if c.name == name)
assert constraint(m.Match, 'match_pair').fields == ('account_low', 'account_high')
assert constraint(m.Match, 'match_order').condition.children == [
    ('account_low__lt', models.F('account_high'))]
assert constraint(m.Block, 'directional_block_pair').fields == ('actor', 'target')
assert constraint(m.DirectionalInteraction, 'directional_interaction_pair').fields == (
    'actor', 'target')
fields = constraint(m.CompatibilitySnapshot, 'snapshot_directional_revision').fields
assert fields[:2] == ('viewer', 'candidate')
assert 'viewer_mapping_version' in fields and 'candidate_mapping_version' in fields
for role in ('viewer', 'candidate'):
    for key in ('eligibility_version', 'preferences_version', 'blocks_version'):
        assert role + '_' + key in fields
for name in ('eligibility_version', 'preferences_version', 'blocks_version', 'session_epoch'):
    assert m.AppAccount._meta.get_field(name).default == 1
assert m.PolicyRevision._meta.get_field('name').unique
""")

    def test_missing_birth_time_and_bounded_candidates_use_field_validation(self):
        self.check_script("""
from django.core.exceptions import ValidationError
def rejected(field, value):
    try:
        field.clean(value, None)
    except ValidationError:
        return True
    return False
assert m.BirthInput._meta.get_field('local_time').null
assert m.BirthInput._meta.get_field('timezone_name').null
assert not m.BirthInput._meta.get_field('birth_date').null
assert m.EngineIdentity._meta.get_field('engine_reference').null
assert not m.EngineIdentity._meta.get_field('engine_reference').unique
assert rejected(m.RecommendationBatch._meta.get_field('limit'), 0)
assert rejected(m.RecommendationBatch._meta.get_field('limit'), 101)
assert not rejected(m.RecommendationBatch._meta.get_field('limit'), 100)
assert rejected(m.RecommendationEntry._meta.get_field('position'), 100)
assert rejected(m.Entitlement._meta.get_field('state'), 'active')
""")

    def test_receipt_is_minimal_complete_and_target_is_not_a_dedup_scope(self):
        self.check_script("""
fields = {field.name: field for field in m.IdempotencyRecord._meta.fields}
assert not any(isinstance(field, models.JSONField) for field in fields.values())
assert isinstance(fields['result_ref'], models.UUIDField)
assert isinstance(fields['result_version'], models.PositiveBigIntegerField)
codes = {value for value, _ in fields['outcome_code'].choices}
assert {'liked', 'passed', 'unmatched', 'blocked', 'unblocked'} <= codes
dedup = next(c for c in m.IdempotencyRecord._meta.constraints if c.name == 'intent_dedup')
assert dedup.fields == ('actor_id', 'operation', 'key')
receipt = next(c for c in m.IdempotencyRecord._meta.constraints if c.name == 'intent_result')
assert receipt.condition.connector == 'OR'
completed, pending = (dict(branch.children) for branch in receipt.condition.children)
assert completed['state'] == 'completed' and pending['state'] == 'pending'
for field in ('result_ref', 'result_version', 'outcome_code'):
    assert completed[field + '__isnull'] is False
    assert pending[field + '__isnull'] is True
assert completed['result_version__gte'] == 1
assert completed['result_version__lte'] == 9007199254740991
assert set(completed['outcome_code__in']) == codes
""")

    def test_migration_0003_is_additive_and_0001_0002_are_unchanged(self):
        # P06.2 D7 (DM-13 item 6): 0003 adds the two new models and, since Stage B1 (DM-15
        # 4.1 to 4.3), the outbox's order column and the binding's reconciliation mark as
        # AddField operations; the reviewed migrations stay byte-identical to P02's.
        import hashlib

        migrations = API_ROOT / "glow_persistence" / "migrations"
        pinned = {
            "0001_event_infrastructure.py": (
                "817c1c763b53f9af8e5291c7c511d73e9684b9665b9efac4dde7ce3c1a434d58"
            ),
            "0002_app_domain.py": (
                "862bac8b81aa76f74fd88743a36ab5a4b2e9261651251b94398c274350a31335"
            ),
            # SV1: 0003 as P06.2 Stage B1 left it; 0004 follows it unchanged.
            "0003_chat_identity_read_cursor.py": (
                "6dc68582c174ca98affb725cf7681ed32c887299f22983847dfd9cf3793bf5ac"
            ),
            # SV1's age state, as generated and recorded (correction C2, F-3).
            "0004_account_age_state.py": (
                "8af86a28d73fb9420b3ec6d59e6c1dcb47dc23c4f21e3c34a2830b171fc1866b"
            ),
        }
        for name, digest in pinned.items():
            with self.subTest(migration=name):
                content = (migrations / name).read_bytes()
                self.assertEqual(hashlib.sha256(content).hexdigest(), digest)
        self.check_script("""
from django.db.migrations.operations.models import CreateModel
from glow_persistence.fields import SequenceField
loader = MigrationLoader(None)
added = loader.disk_migrations[('glow_persistence', '0003_chat_identity_read_cursor')]
assert added.dependencies == [('glow_persistence', '0002_app_domain')]
# The exact operation list (DM-15 4.3), as the pinned autodetector wrote it.
assert [(type(op).__name__, getattr(op, 'name', None), getattr(op, 'model_name', None))
    for op in added.operations] == [
    ('AddField', 'reconcile_code', 'chatbinding'),
    ('AddField', 'sequence', 'outboxevent'),
    ('CreateModel', 'ChatIdentity', None),
    ('CreateModel', 'ChatReadCursor', None),
], [type(op).__name__ for op in added.operations]
assert isinstance(added.operations[1].field, SequenceField)
assert added.operations[1].preserve_default is True
assert added.operations[0].field.max_length == 32 and added.operations[0].field.null
identity_op = added.operations[2]
assert dict(identity_op.fields)['state'].default == 'pending'
assert sorted(dict(identity_op.fields)) == sorted(['id', 'created_at', 'updated_at', 'version',
    'provider', 'user_ref', 'state', 'tokens_revoked_before', 'reconcile_code', 'account'])
# SV1: 0004 now follows 0003 (test_migration_0004_adds_the_age_state_only).
assert ('glow_persistence', '0003_chat_identity_read_cursor') in (
    loader.disk_migrations[('glow_persistence', '0004_account_age_state')].dependencies)
source = (Path.cwd() / 'glow_persistence' / 'migrations' /
    '0003_chat_identity_read_cursor.py').read_text()
assert 'RunSQL' not in source and 'RunPython' not in source
identity = m.ChatIdentity._meta
names = {c.name for c in identity.constraints}
assert {'chat_identity_account', 'chat_identity_ref'} <= names
assert identity.get_field('account').remote_field.on_delete is models.PROTECT
assert identity.get_field('user_ref').max_length == 64
assert {f.name for f in identity.get_fields()} >= {'account', 'provider', 'user_ref', 'state',
    'tokens_revoked_before', 'reconcile_code'}
assert [v for v, _ in identity.get_field('state').choices] == ['pending', 'active', 'deactivated']
assert identity.get_field('state').default == 'pending'
mark = identity.get_field('reconcile_code')
assert mark.null and mark.blank and mark.max_length == 32
assert not {f.name for f in identity.get_fields()} & {'name', 'image', 'email', 'display_name'}
binding = m.ChatBinding._meta
mark = binding.get_field('reconcile_code')
assert mark.null and mark.blank and mark.max_length == 32
cursor = m.ChatReadCursor._meta
assert 'chat_read_cursor_member' in {c.name for c in cursor.constraints}
assert cursor.get_field('last_read').remote_field.model is m.MessageSubmission
""")

    def test_migration_0004_adds_the_age_state_only(self):
        # SV1 (its brief's D9): one new model, one row per account, written only through the
        # age state's port; no birth date; nothing else in the schema changes.
        self.check_script("""
from django.db.migrations.operations.models import CreateModel
loader = MigrationLoader(None)
added = loader.disk_migrations[('glow_persistence', '0004_account_age_state')]
assert added.dependencies == [('glow_persistence', '0003_chat_identity_read_cursor')]
assert [(type(op).__name__, getattr(op, 'name', None)) for op in added.operations] == [
    ('CreateModel', 'AccountAgeState')], [type(op).__name__ for op in added.operations]
fields = dict(added.operations[0].fields)
assert sorted(fields) == sorted(['id', 'created_at', 'updated_at', 'version', 'state', 'method',
    'recorded_at', 'policy_version', 'account']), sorted(fields)
# SV2 Stage A: 0005 now follows 0004 (test_sv2_stage_a_migrations_follow_0004).
assert ('glow_persistence', '0004_account_age_state') in (
    loader.disk_migrations[('glow_persistence', '0005_profiles_settings')].dependencies)
source = (Path.cwd() / 'glow_persistence' / 'migrations' / '0004_account_age_state.py').read_text()
assert 'RunSQL' not in source and 'RunPython' not in source
meta = m.AccountAgeState._meta
account = meta.get_field('account')
assert account.one_to_one and account.remote_field.model is m.AppAccount
assert account.remote_field.on_delete is models.CASCADE
assert [v for v, _ in meta.get_field('state').choices] == ['unknown', 'self_declared_adult']
assert [v for v, _ in meta.get_field('method').choices] == ['none', 'self_declaration']
assert meta.get_field('policy_version').null
assert not meta.get_field('recorded_at').null
names = {c.name for c in meta.constraints}
assert {'age_state_method', 'age_state_provenance',
    'glow_persistence_accountagestate_state'} <= names, names
# SV2 (its brief's D7) adds the age state's date in 0005; 0004 itself has none (its fields above).
dated = {f.name for f in meta.get_fields()} & {'birth_date', 'date_of_birth', 'birthdate', 'age'}
assert dated == {'birth_date'}, dated
""")

    def test_sv2_stage_a_migrations_follow_0004(self):
        # SV2 Stage A (its brief's D2 to D9 and D18): 0005 adds the schema, 0006 loads the area
        # table from the committed file and 0007 seeds the settings' launch defaults; each is
        # pinned as generated and recorded, and 0001 to 0004 are unchanged (above).
        import hashlib

        migrations = API_ROOT / "glow_persistence" / "migrations"
        pinned = {
            "0005_profiles_settings.py": (
                "021c07a82b2bc9b81705af4b2172096d241463c1b896620b4e3fcc2d861ea9f6"
            ),
            "0006_area_table.py": (
                "a465bb221bdd9f139eeede60eab2040c70ce765ab2fdaa6d2b90552457e817f7"
            ),
            "0007_settings_launch_defaults.py": (
                "bb42f16d941d8ce505ec4323d4d8350d8e39f6746d7902f516fddf3fa96bc52e"
            ),
        }
        for name, digest in pinned.items():
            with self.subTest(migration=name):
                content = (migrations / name).read_bytes()
                self.assertEqual(hashlib.sha256(content).hexdigest(), digest)
        self.check_script("""
from django.db.migrations.operations.models import CreateModel
from django.db.migrations.operations.special import RunPython
loader = MigrationLoader(None)
schema = loader.disk_migrations[('glow_persistence', '0005_profiles_settings')]
assert schema.dependencies == [('glow_persistence', '0004_account_age_state')]
assert sorted(op.name for op in schema.operations if isinstance(op, CreateModel)) == [
    'Area', 'IdentityVerification', 'PreferenceSetEntry', 'ProfileFieldChoice', 'SettingVersion']
changed = sorted((type(op).__name__, op.model_name, op.name) for op in schema.operations
    if type(op).__name__ in {'AddField', 'RemoveField'})
assert changed == [
    ('AddField', 'accountagestate', 'birth_date'),
    ('AddField', 'identityverification', 'account'),
    ('AddField', 'preferences', 'distance_choice'),
    ('AddField', 'preferences', 'maximum_age'),
    ('AddField', 'preferences', 'minimum_age'),
    ('AddField', 'preferencesetentry', 'account'),
    ('AddField', 'profile', 'area'),
    ('AddField', 'profilefieldchoice', 'account'),
    ('RemoveField', 'profile', 'location_label'),
], changed
assert {type(op).__name__ for op in schema.operations} == {
    'CreateModel', 'AddField', 'RemoveField', 'AddConstraint', 'AddIndex'}
for name, previous in (('0006_area_table', '0005_profiles_settings'),
                       ('0007_settings_launch_defaults', '0006_area_table')):
    data = loader.disk_migrations[('glow_persistence', name)]
    assert data.dependencies == [('glow_persistence', previous)], name
    assert [type(op) for op in data.operations] == [RunPython], name
    assert data.operations[0].reversible, name
# SV2 Stage B's 0008 and 0009 follow 0007 (test_sv2_stage_b_migrations_follow_0007), SV3
# Stage A's 0010 follows 0009 (test_sv3_stage_a_migration_follows_0009), and SV3 Stage B's 0011,
# for D12's undo, follows 0010 (test_sv3_stage_b_migration_follows_0010), and SV2-R's 0012, the
# toggle's seed, follows 0011 (test_sv2r_migration_follows_0011), and SV4 A1's 0013, the
# interaction's retired_at, follows 0012 (test_sv4_a1_migration_follows_0012), and SV4 B1's 0014,
# F12's devices and settings, follows 0013 (test_sv4_b1_migration_follows_0013), and SV2-L's 0015
# and 0016, the counted changes and their limits' seed, follow 0014
# (test_sv2l_migrations_follow_0014), and SV3-P's 0017 and 0018, the discovery priorities and their
# setting's seed, follow 0016 (test_sv3p_migrations_follow_0016), and SV2-S's 0019 and 0020, the
# preferences' three columns and sign-up's answers, follow 0018 (test_sv2s_migrations_follow_0018),
# and AC3-A's 0021, the seed of Recommended's size, follows 0020
# (test_ac3a_migration_follows_0020), each pinned as written.
leaves = loader.graph.leaf_nodes('glow_persistence')
assert leaves == [('glow_persistence', '0021_recommended_seed')], leaves
migrations = Path.cwd() / 'glow_persistence' / 'migrations'
for name in ('0005_profiles_settings', '0006_area_table', '0007_settings_launch_defaults'):
    source = (migrations / f'{name}.py').read_text()
    assert 'RunSQL' not in source, name
    for word in ('urllib', 'requests', 'http.client', 'socket', 'urlopen'):
        assert word not in source, (name, word)
# 0007 seeds exactly the code's launch defaults, version 1 of each setting.
import importlib.util
from glow_domain import profile_settings as ps
spec = importlib.util.spec_from_file_location(
    'seed_0007', migrations / '0007_settings_launch_defaults.py')
seed = importlib.util.module_from_spec(spec)
spec.loader.exec_module(seed)
# Stage B seeds the media policy in 0009, SV2-R the photo check's toggle in 0012, SV2-L the change
# limits in 0016, SV3-P the discovery priorities in 0018, SV2-S the starting points in 0020 and
# AC3-A the size of Recommended in 0021, so 0007 holds every setting but those six.
assert seed.SEED == {name: ps.LAUNCH_DEFAULTS[name] for name in ps.SEEDED_BY_0007}
assert set(seed.SEED) == set(ps.ALL_SETTINGS) - {
    ps.MEDIA_POLICY, ps.PHOTO_CHECK, ps.CHANGE_LIMITS, ps.PRIORITIES, ps.STARTING_POINTS,
    ps.RECOMMENDED}
""")

    def test_sv2_stage_b_migrations_follow_0007(self):
        # SV2 Stage B (its brief's D2 and D10; DM-57 U10): 0008 adds the photo's objects, its upload
        # grant and the asset's revocation records; 0009 seeds the media policy's version 1 with the
        # reason development-media-1, since 0007's seed never changes after it is applied. Each is
        # pinned as generated and recorded; 0001 to 0007 are unchanged (above).
        import hashlib

        migrations = API_ROOT / "glow_persistence" / "migrations"
        pinned = {
            "0008_media_lifecycle.py": (
                "6d91f4fb1763f801cb59ab59ffe806770a4e6e29bd8f333dd44a9a29c8e63b66"
            ),
            "0009_media_policy_seed.py": (
                "1533f2eb55b77488da691324fe442a8aff74bdc293cf984aaddb7e1be15d55a9"
            ),
        }
        for name, digest in pinned.items():
            with self.subTest(migration=name):
                content = (migrations / name).read_bytes()
                self.assertEqual(hashlib.sha256(content).hexdigest(), digest)
        self.check_script("""
from django.db.migrations.operations.models import CreateModel
from django.db.migrations.operations.special import RunPython
loader = MigrationLoader(None)
schema = loader.disk_migrations[('glow_persistence', '0008_media_lifecycle')]
assert schema.dependencies == [('glow_persistence', '0007_settings_launch_defaults')]
assert sorted(op.name for op in schema.operations if isinstance(op, CreateModel)) == [
    'MediaObject', 'MediaUploadGrant']
added = sorted((op.model_name, op.name) for op in schema.operations
    if type(op).__name__ == 'AddField')
assert added == [
    ('mediaasset', 'detection'), ('mediaasset', 'purge_requested_at'),
    ('mediaasset', 'rejection_reason'), ('mediaasset', 'removal_requested_at'),
    ('mediaasset', 'restriction_ref'), ('mediaobject', 'asset'),
    ('mediauploadgrant', 'account'), ('mediauploadgrant', 'asset'),
], added
assert {type(op).__name__ for op in schema.operations} == {
    'CreateModel', 'AddField', 'AddConstraint'}
data = loader.disk_migrations[('glow_persistence', '0009_media_policy_seed')]
assert data.dependencies == [('glow_persistence', '0008_media_lifecycle')]
assert [type(op) for op in data.operations] == [RunPython]
assert data.operations[0].reversible
migrations = Path.cwd() / 'glow_persistence' / 'migrations'
for name in ('0008_media_lifecycle', '0009_media_policy_seed'):
    source = (migrations / f'{name}.py').read_text()
    assert 'RunSQL' not in source, name
    for word in ('urllib', 'requests', 'http.client', 'socket', 'urlopen', 'boto', 's3'):
        assert word not in source, (name, word)
import importlib.util
from glow_domain import profile_settings as ps
spec = importlib.util.spec_from_file_location(
    'seed_0009', migrations / '0009_media_policy_seed.py')
seed = importlib.util.module_from_spec(spec)
spec.loader.exec_module(seed)
assert seed.NAME == ps.MEDIA_POLICY
assert seed.SEED == ps.LAUNCH_DEFAULTS[ps.MEDIA_POLICY]
assert seed.REASON == ps.LAUNCH_REASONS[ps.MEDIA_POLICY] == 'development-media-1'
assert seed.LAUNCH_SUBJECT == ps.LAUNCH_SUBJECT
assert 'OutboxEvent' not in (migrations / '0009_media_policy_seed.py').read_text()
""")

    def test_sv3_stage_a_migration_follows_0009(self):
        # SV3 Stage A (its brief's D7): 0010 adds the batch's collection, its check and one batch
        # per viewer and collection, and nothing else; 0001 to 0009 are unchanged (above). It is
        # pinned as written.
        import hashlib

        migration = API_ROOT / "glow_persistence" / "migrations" / "0010_batch_collection.py"
        self.assertEqual(
            hashlib.sha256(migration.read_bytes()).hexdigest(),
            "8489c1e2a9b241bb3d03e357ae7e20da0c96df434b82c68467d0340a4987c7cc",
        )
        self.check_script("""
loader = MigrationLoader(None)
added = loader.disk_migrations[('glow_persistence', '0010_batch_collection')]
assert added.dependencies == [('glow_persistence', '0009_media_policy_seed')]
assert [type(op).__name__ for op in added.operations] == [
    'AddField', 'AddConstraint', 'AddConstraint']
field = added.operations[0]
assert (field.model_name, field.name, field.preserve_default) == (
    'recommendationbatch', 'collection', False)
assert sorted(op.constraint.name for op in added.operations[1:]) == [
    'batch_collection', 'batch_one_per_collection']
batch = m.RecommendationBatch._meta
assert batch.get_field('collection').choices == [
    ('recommendations', 'recommendations'), ('discovery', 'discovery')]
assert not batch.get_field('collection').has_default()
assert {c.name for c in batch.constraints} >= {'batch_collection', 'batch_one_per_collection',
    'batch_bound', 'batch_elig_revision'}
unique = next(c for c in batch.constraints if c.name == 'batch_one_per_collection')
assert tuple(unique.fields) == ('account', 'collection')
source = migration_source = (Path.cwd() / 'glow_persistence' / 'migrations' /
    '0010_batch_collection.py').read_text()
assert 'RunSQL' not in source and 'RunPython' not in source
""")

    def test_sv3_stage_b_migration_follows_0010(self):
        # SV3 Stage B (its brief's D9 and D12): 0011 adds a directional interaction's
        # ``withdrawn`` state (D12's undo keeps the row and advances its version), its
        # ``decided_at`` (from which resurfacing's and undo's waiting periods count) and the
        # idempotency record's ``withdrawn`` receipt code, and nothing else; 0001 to 0010 are
        # unchanged (above). It is pinned as written.
        import hashlib

        migration = API_ROOT / "glow_persistence" / "migrations" / "0011_interaction_undo.py"
        self.assertEqual(
            hashlib.sha256(migration.read_bytes()).hexdigest(),
            "ae986a4b4f3a6d2c1f78f1a2a4a4ce1f09d3398827292af29093b98561f312a7",
        )
        self.check_script("""
loader = MigrationLoader(None)
added = loader.disk_migrations[('glow_persistence', '0011_interaction_undo')]
assert added.dependencies == [('glow_persistence', '0010_batch_collection')]
assert [type(op).__name__ for op in added.operations] == [
    'RemoveConstraint', 'RemoveConstraint', 'AddField', 'AlterField', 'AlterField',
    'AddConstraint', 'AddConstraint'], [type(op).__name__ for op in added.operations]
assert [(op.model_name, op.name) for op in added.operations[:2]] == [
    ('directionalinteraction', 'glow_persistence_directionalinteraction_state'),
    ('idempotencyrecord', 'intent_result')]
assert [(op.model_name, op.name) for op in added.operations[2:5]] == [
    ('directionalinteraction', 'decided_at'), ('directionalinteraction', 'state'),
    ('idempotencyrecord', 'outcome_code')]
assert sorted(op.constraint.name for op in added.operations[5:]) == [
    'glow_persistence_directionalinteraction_state', 'intent_result']
interaction = m.DirectionalInteraction._meta
assert interaction.get_field('state').choices == [
    ('liked', 'liked'), ('passed', 'passed'), ('withdrawn', 'withdrawn')]
assert interaction.get_field('decided_at').has_default()
assert not interaction.get_field('decided_at').null
unique = next(c for c in interaction.constraints if c.name == 'directional_interaction_pair')
assert tuple(unique.fields) == ('actor', 'target')
record = m.IdempotencyRecord._meta
assert [c[0] for c in record.get_field('outcome_code').choices] == [
    'committed', 'liked', 'passed', 'unmatched', 'blocked', 'unblocked', 'withdrawn',
    # SV4 B1 (0014): F12's four receipt codes.
    'register', 'rotate', 'revoke', 'settings']
source = (Path.cwd() / 'glow_persistence' / 'migrations' / '0011_interaction_undo.py').read_text()
assert 'RunSQL' not in source and 'RunPython' not in source
""")

    def test_sv4_a1_migration_follows_0012(self):
        # SV4 A1 (its brief's D3): 0013 adds a directional interaction's nullable ``retired_at``,
        # which ``glow_chat``'s ``block`` sets on every ``liked`` row between the pair, and nothing
        # else: one AddField, generated by makemigrations against the dummy backend; 0001 to 0012
        # are unchanged (above). It is pinned as written.
        import hashlib

        migration = API_ROOT / "glow_persistence" / "migrations" / "0013_interaction_retired_at.py"
        self.assertEqual(
            hashlib.sha256(migration.read_bytes()).hexdigest(),
            "96ddbeee052fe83a1acbca38b71d9aa4d8008bb7abefa2953f5d81cd4783faea",
        )
        self.check_script("""
loader = MigrationLoader(None)
added = loader.disk_migrations[('glow_persistence', '0013_interaction_retired_at')]
assert added.dependencies == [('glow_persistence', '0012_photo_check_seed')]
assert [type(op).__name__ for op in added.operations] == ['AddField']
field = added.operations[0]
assert (field.model_name, field.name) == ('directionalinteraction', 'retired_at')
assert type(field.field).__name__ == 'DateTimeField' and field.field.null
assert not field.field.has_default()
interaction = m.DirectionalInteraction._meta
assert interaction.get_field('retired_at').null
assert not interaction.get_field('retired_at').has_default()
# No constraint or index joins the field.
assert not [c for c in interaction.constraints if 'retired_at' in str(c)]
migrations = Path.cwd() / 'glow_persistence' / 'migrations'
source = (migrations / '0013_interaction_retired_at.py').read_text()
assert 'RunSQL' not in source and 'RunPython' not in source
""")

    def test_sv4_b1_migration_follows_0013(self):
        # SV4 B1 (its brief's D17; DM-101's AM2): 0014 makes DeviceRegistration one row per account
        # and installation, with one active row per installation, its session and its ending, its
        # reference present exactly while active and unique where present, and no platform; gives
        # NotificationSettings the contract's names (two renames) and drops push_enabled; adds F12's
        # four receipt codes to IdempotencyRecord's choices and its intent_result constraint; and
        # adds the notification ledger and the pending discards. Generated by makemigrations against
        # the dummy backend; no data migration; 0001 to 0013 are unchanged (above). It is pinned as
        # written.
        import hashlib

        migration = API_ROOT / "glow_persistence" / "migrations" / "0014_notification_devices.py"
        self.assertEqual(
            hashlib.sha256(migration.read_bytes()).hexdigest(),
            "bfa1255dc809a25cac86d15c92a58c242300805d7430aa25d7bb7628369db379",
        )
        self.check_script("""
from django.db.migrations.operations.models import CreateModel
loader = MigrationLoader(None)
added = loader.disk_migrations[('glow_persistence', '0014_notification_devices')]
assert added.dependencies == [('glow_persistence', '0013_interaction_retired_at')]
assert [(type(op).__name__, getattr(op, 'name', None) or getattr(op, 'old_name', None),
         getattr(op, 'model_name', None)) for op in added.operations] == [
    ('CreateModel', 'NotificationLedgerEntry', None),
    ('CreateModel', 'PendingTokenDiscard', None),
    ('RemoveConstraint', 'device_platform', 'deviceregistration'),
    ('RemoveConstraint', 'intent_result', 'idempotencyrecord'),
    ('RenameField', 'match_updates', 'notificationsettings'),
    ('RenameField', 'message_updates', 'notificationsettings'),
    ('RemoveField', 'platform', 'deviceregistration'),
    ('RemoveField', 'push_enabled', 'notificationsettings'),
    ('AddField', 'ended_by', 'deviceregistration'),
    ('AddField', 'session', 'deviceregistration'),
    ('AlterField', 'installation_id', 'deviceregistration'),
    ('AlterField', 'token_secret_ref', 'deviceregistration'),
    ('AlterField', 'outcome_code', 'idempotencyrecord'),
    ('AddConstraint', None, 'deviceregistration'),
    ('AddConstraint', None, 'deviceregistration'),
    ('AddConstraint', None, 'deviceregistration'),
    ('AddConstraint', None, 'deviceregistration'),
    ('AddConstraint', None, 'idempotencyrecord'),
    ('AddField', 'event', 'notificationledgerentry'),
    ('AddConstraint', None, 'pendingtokendiscard'),
    ('AddConstraint', None, 'pendingtokendiscard'),
    ('AddConstraint', None, 'notificationledgerentry'),
    ('AddConstraint', None, 'notificationledgerentry'),
    ('AddConstraint', None, 'notificationledgerentry'),
], [type(op).__name__ for op in added.operations]
assert [(op.old_name, op.new_name) for op in added.operations
        if type(op).__name__ == 'RenameField'] == [
    ('match_updates', 'match_notifications'), ('message_updates', 'message_notifications')]
session = next(op for op in added.operations
               if type(op).__name__ == 'AddField' and op.name == 'session')
assert session.preserve_default is False
assert sorted(op.constraint.name for op in added.operations
              if type(op).__name__ == 'AddConstraint') == sorted([
    'device_account_installation', 'device_one_active_installation',
    'device_reference_while_active', 'device_ended_when_revoked', 'intent_result',
    'glow_persistence_pendingtokendiscard_version', 'pending_discard_ref',
    'glow_persistence_notificationledgerentry_version',
    'glow_persistence_notificationledgerentry_state', 'notification_ledger_entry'])
device = m.DeviceRegistration._meta
assert {f.name for f in device.get_fields() if f.concrete} == {
    'id', 'created_at', 'updated_at', 'version', 'account', 'installation_id', 'session',
    'token_secret_ref', 'state', 'ended_by'}
assert not device.get_field('installation_id').unique
reference = device.get_field('token_secret_ref')
assert reference.null and reference.unique and reference.max_length == 255
assert device.get_field('session').remote_field.model is m.AccountSession
assert [v for v, _ in device.get_field('ended_by').choices] == ['revoke', 'logout', 'transfer']
constraints = {c.name: c for c in device.constraints}
assert tuple(constraints['device_account_installation'].fields) == ('account', 'installation_id')
one = constraints['device_one_active_installation']
assert tuple(one.fields) == ('installation_id',) and one.condition == models.Q(state='active')
assert 'device_platform' not in constraints
# NULL IN (...) is NULL, which a CHECK constraint lets through: the revoked branch names
# ended_by__isnull=False, so a revoked row naming no ending is refused.
revoked, live = constraints['device_ended_when_revoked'].condition.children
assert ('ended_by__isnull', False) in revoked.children, revoked
assert ('ended_by__isnull', True) in live.children, live
settings = m.NotificationSettings._meta
assert {f.name for f in settings.get_fields() if f.concrete} == {
    'id', 'created_at', 'updated_at', 'version', 'account', 'match_notifications',
    'message_notifications'}
assert settings.get_field('match_notifications').default is False
assert settings.get_field('message_notifications').default is False
ledger = m.NotificationLedgerEntry._meta
assert [v for v, _ in ledger.get_field('state').choices] == ['pending', 'sent']
assert ledger.get_field('event').remote_field.model is m.OutboxEvent
discard = m.PendingTokenDiscard._meta
assert {f.name for f in discard.get_fields() if f.concrete} == {
    'id', 'created_at', 'updated_at', 'version', 'token_secret_ref'}
# No model holds a token: only references, by their name.
for model in (m.DeviceRegistration, m.NotificationSettings, m.NotificationLedgerEntry,
              m.PendingTokenDiscard):
    for field in model._meta.get_fields():
        assert 'token' not in field.name or field.name == 'token_secret_ref', (model, field.name)
source = (Path.cwd() / 'glow_persistence' / 'migrations' /
    '0014_notification_devices.py').read_text()
assert 'RunSQL' not in source and 'RunPython' not in source
""")

    def test_sv2r_migration_follows_0011(self):
        # SV2-R (its brief's R2 and acceptance check 7; OD-68): 0012 seeds the photo check
        # toggle's version 1, ``{"enabled": false}``, with its pointer and its ``StaffAudit`` row
        # (``seed_launch_default``), with the subject ``system:launch-default`` and the reason
        # OD-68, as 0007 and 0009 write theirs, and nothing else; 0001 to 0011 are unchanged
        # (above). It is pinned as written.
        import hashlib

        migration = API_ROOT / "glow_persistence" / "migrations" / "0012_photo_check_seed.py"
        self.assertEqual(
            hashlib.sha256(migration.read_bytes()).hexdigest(),
            "4e40028b63947646da1c03443f86304189069a5caf596f8752ef9e65761f39d2",
        )
        self.check_script("""
from django.db.migrations.operations.special import RunPython
loader = MigrationLoader(None)
data = loader.disk_migrations[('glow_persistence', '0012_photo_check_seed')]
assert data.dependencies == [('glow_persistence', '0011_interaction_undo')]
assert [type(op) for op in data.operations] == [RunPython]
assert data.operations[0].reversible
source = (Path.cwd() / 'glow_persistence' / 'migrations' / '0012_photo_check_seed.py').read_text()
assert 'RunSQL' not in source and 'OutboxEvent' not in source
for word in ('urllib', 'requests', 'http.client', 'socket', 'urlopen', 'boto', 's3'):
    assert word not in source, word
for word in ('seed_launch_default', 'scope="settings"', 'policy_version=f"{NAME}.v1"',
             'number=1', 'after_version=1', 'before_version=None'):
    assert word in source, word
import importlib.util
from glow_domain import profile_settings as ps
spec = importlib.util.spec_from_file_location(
    'seed_0012', Path.cwd() / 'glow_persistence' / 'migrations' / '0012_photo_check_seed.py')
seed = importlib.util.module_from_spec(spec)
spec.loader.exec_module(seed)
assert seed.NAME == ps.PHOTO_CHECK == 'media.photo_check'
assert seed.SEED == ps.LAUNCH_DEFAULTS[ps.PHOTO_CHECK] == {'enabled': False}
assert seed.REASON == ps.LAUNCH_REASONS[ps.PHOTO_CHECK] == 'OD-68'
assert seed.LAUNCH_SUBJECT == ps.LAUNCH_SUBJECT
assert ps.PHOTO_CHECK not in ps.SEEDED_BY_0007
""")

    def test_sv2l_migrations_follow_0014(self):
        # SV2-L (its brief's D2 and D6; OD-64): 0015 adds the counted changes' table, and 0016 seeds
        # ``profile.change_limits``' version 1 with the reason OD-64, as 0009 followed 0008, and
        # nothing else; 0001 to 0014 are unchanged (above). Each is pinned as written.
        import hashlib

        migrations = API_ROOT / "glow_persistence" / "migrations"
        pinned = {
            "0015_profile_change.py": (
                "53f148612f817c6b0d59e251f4ec2165ff01dfe01b6203baae0aa594cf63e123"
            ),
            "0016_change_limits_seed.py": (
                "c261abe03de8b4f9ef678331d4c33c9cf5099ceea12f15e7a14180cd7994a9e7"
            ),
        }
        for name, digest in pinned.items():
            with self.subTest(migration=name):
                content = (migrations / name).read_bytes()
                self.assertEqual(hashlib.sha256(content).hexdigest(), digest)
        self.check_script("""
from django.db.migrations.operations.models import CreateModel
from django.db.migrations.operations.special import RunPython
loader = MigrationLoader(None)
schema = loader.disk_migrations[('glow_persistence', '0015_profile_change')]
assert schema.dependencies == [('glow_persistence', '0014_notification_devices')]
assert [(type(op), op.name) for op in schema.operations] == [(CreateModel, 'ProfileChange')]
data = loader.disk_migrations[('glow_persistence', '0016_change_limits_seed')]
assert data.dependencies == [('glow_persistence', '0015_profile_change')]
assert [type(op) for op in data.operations] == [RunPython]
assert data.operations[0].reversible
migrations = Path.cwd() / 'glow_persistence' / 'migrations'
for name in ('0015_profile_change', '0016_change_limits_seed'):
    source = (migrations / f'{name}.py').read_text()
    assert 'RunSQL' not in source and 'OutboxEvent' not in source, name
source = (migrations / '0016_change_limits_seed.py').read_text()
for word in ('seed_launch_default', 'scope="settings"', 'policy_version=f"{NAME}.v1"',
             'number=1', 'after_version=1', 'before_version=None'):
    assert word in source, word
import importlib.util
from glow_domain import profile_settings as ps
spec = importlib.util.spec_from_file_location(
    'seed_0016', migrations / '0016_change_limits_seed.py')
seed = importlib.util.module_from_spec(spec)
spec.loader.exec_module(seed)
assert seed.NAME == ps.CHANGE_LIMITS == 'profile.change_limits'
assert seed.SEED == ps.LAUNCH_DEFAULTS[ps.CHANGE_LIMITS]
assert seed.REASON == ps.LAUNCH_REASONS[ps.CHANGE_LIMITS] == 'OD-64'
assert seed.LAUNCH_SUBJECT == ps.LAUNCH_SUBJECT
assert ps.CHANGE_LIMITS not in ps.SEEDED_BY_0007
# D2: not one of the catalog's settings, so a publication makes no member's catalog stale.
assert ps.CHANGE_LIMITS not in ps.CATALOG_SETTINGS
""")

    def test_sv2l_the_seed_is_reversed_only_while_no_later_version_exists(self):
        # DM-120 (the exact-head review's F6): applied again beside a later version, its pointer
        # would name version 1 and the next publication would fail. So the reversal raises first.
        self.check_script("""
import importlib.util
from types import SimpleNamespace
from django.db.migrations.exceptions import IrreversibleError
spec = importlib.util.spec_from_file_location('seed_0016',
    Path.cwd() / 'glow_persistence' / 'migrations' / '0016_change_limits_seed.py')
seed = importlib.util.module_from_spec(spec)
spec.loader.exec_module(seed)
other = 'media.photo_check'
def reverse(numbers):
    # The three tables in memory, with another setting's rows beside this one's.
    versions = [{'id': f'{name}.{n}', 'name': name, 'number': n}
                for name, held in ((seed.NAME, numbers), (other, (1, 2))) for n in held]
    tables = {
        'SettingVersion': versions,
        'PolicyRevision': [{'id': name, 'name': name} for name in (seed.NAME, other)],
        'StaffAudit': [{'id': row['id'], 'object_id': row['id'], 'action': action}
                       for row, action in zip(versions, ('seed_launch_default',) * len(versions))],
    }
    before = {name: list(rows) for name, rows in tables.items()}
    class Rows:
        def __init__(self, table, found): self.table, self.found = table, found
        def using(self, alias): return self
        def filter(self, **where):
            tests = {'__gt': lambda held, asked: held > asked, '__in': lambda h, a: h in a}
            def fits(row):
                for key, asked in where.items():
                    name, mark, how = key.partition('__')
                    if not tests.get(mark + how, lambda h, a: h == a)(row[name], asked):
                        return False
                return True
            return Rows(self.table, [row for row in self.found if fits(row)])
        def exists(self): return bool(self.found)
        def values_list(self, name, flat): return [row[name] for row in self.found]
        def delete(self):
            tables[self.table] = [r for r in tables[self.table] if r not in self.found]
    apps = SimpleNamespace(get_model=lambda app, name:
        SimpleNamespace(objects=Rows(name, list(tables[name]))))
    editor = SimpleNamespace(connection=SimpleNamespace(alias='default'))
    try:
        seed.remove_change_limits(apps, editor)
        raised = False
    except IrreversibleError:
        raised = True
    return raised, {name for name in tables if tables[name] != before[name]}, tables
raised, changed, _ = reverse((1, 2))
assert raised and changed == set(), (raised, changed)
raised, changed, _ = reverse((1, 2, 3))
assert raised and changed == set(), (raised, changed)
raised, changed, tables = reverse((1,))
assert not raised and changed == {'SettingVersion', 'PolicyRevision', 'StaffAudit'}, changed
assert {row['name'] for row in tables['SettingVersion']} == {other}
assert [row['name'] for row in tables['PolicyRevision']] == [other]
assert {row['object_id'] for row in tables['StaffAudit']} == {f'{other}.1', f'{other}.2'}
""")

    def test_sv2l_the_counted_changes_hold_no_value(self):
        # SV2-L (its brief's D6): the account, the field, the time, whether it counts, whether it
        # was a return, whether it completed the pattern, and one keyed digest. Nothing else, so
        # no value, own word or date has a column to be kept in.
        self.check_script("""
change = m.ProfileChange._meta
assert {f.name for f in change.get_fields()} == {'id', 'created_at', 'updated_at', 'version',
    'account', 'field', 'changed_at', 'counts', 'returned', 'marked', 'left_digest'}
assert [value for value, _ in change.get_field('field').choices] == [
    'gender', 'orientation', 'relationship_status', 'birth_date']
assert change.get_field('account').remote_field.on_delete is models.CASCADE
assert change.get_field('counts').default is True
assert change.get_field('returned').default is False and change.get_field('marked').default is False
digest = change.get_field('left_digest')
assert digest.null and digest.max_length == 64
assert {c.name for c in change.constraints} == {'glow_persistence_profilechange_version',
    'profile_change_field', 'profile_change_birth_date', 'profile_change_digest',
    'profile_change_mark'}
assert [(i.fields, i.name) for i in change.indexes] == [
    (['account', 'field', 'changed_at'], 'profile_change_lookup')]
# Nothing refers to a row, so the sweep's removal of one leaves nothing behind it.
assert not [r for r in change.related_objects]
from glow_domain import profile_settings as ps
assert m.CHANGE_LIMIT_FIELDS == (*ps.LIMITED_FIELDS, 'birth_date')
""")

    def test_sv3p_migrations_follow_0016(self):
        # SV3-P (its brief's D1, D4 and D7; OD-87, OD-102): 0017 adds the priorities' table and the
        # preferences row's two columns, and 0018 seeds ``discovery.priorities``' version 1 with the
        # reason OD-87, as 0016 followed 0015, and nothing else; 0001 to 0016 are unchanged (above).
        # Each is pinned as written.
        import hashlib

        migrations = API_ROOT / "glow_persistence" / "migrations"
        pinned = {
            "0017_discovery_priority.py": (
                "9fb1b709de5e28ca0ca982da31b257986b29466cce48768fed5325e8dd6b088e"
            ),
            "0018_priorities_seed.py": (
                "2a1d515eeff07015e1cf6a780f3d8c1bd5c422c3505b9a0afe201d992a7f50d8"
            ),
        }
        for name, digest in pinned.items():
            with self.subTest(migration=name):
                content = (migrations / name).read_bytes()
                self.assertEqual(hashlib.sha256(content).hexdigest(), digest)
        self.check_script("""
from django.db.migrations.operations.special import RunPython
loader = MigrationLoader(None)
schema = loader.disk_migrations[('glow_persistence', '0017_discovery_priority')]
assert schema.dependencies == [('glow_persistence', '0016_change_limits_seed')]
assert {type(op).__name__ for op in schema.operations} == {
    'CreateModel', 'AddField', 'AddConstraint'}
assert [op.name for op in schema.operations if type(op).__name__ == 'CreateModel'] == [
    'DiscoveryPriority']
assert sorted((op.model_name, op.name) for op in schema.operations
              if type(op).__name__ == 'AddField') == [
    ('discoverypriority', 'account'), ('preferences', 'priority_changes'),
    ('preferences', 'priority_day')]
data = loader.disk_migrations[('glow_persistence', '0018_priorities_seed')]
assert data.dependencies == [('glow_persistence', '0017_discovery_priority')]
assert [type(op) for op in data.operations] == [RunPython]
assert data.operations[0].reversible
# The reversal rolls back whole only inside the migration's own transaction.
assert data.atomic is True
migrations = Path.cwd() / 'glow_persistence' / 'migrations'
for name in ('0017_discovery_priority', '0018_priorities_seed'):
    source = (migrations / f'{name}.py').read_text()
    assert 'RunSQL' not in source and 'OutboxEvent' not in source, name
source = (migrations / '0018_priorities_seed.py').read_text()
for word in ('seed_launch_default', 'scope="settings"', 'policy_version=f"{NAME}.v1"',
             'number=1', 'after_version=1', 'before_version=None'):
    assert word in source, word
import importlib.util
from glow_domain import profile_settings as ps
spec = importlib.util.spec_from_file_location('seed_0018', migrations / '0018_priorities_seed.py')
seed = importlib.util.module_from_spec(spec)
spec.loader.exec_module(seed)
assert seed.NAME == ps.PRIORITIES == 'discovery.priorities'
assert seed.SEED == ps.LAUNCH_DEFAULTS[ps.PRIORITIES]
assert seed.REASON == ps.LAUNCH_REASONS[ps.PRIORITIES] == 'OD-87'
assert seed.LAUNCH_SUBJECT == ps.LAUNCH_SUBJECT
""")

    def test_sv3p_the_seeds_reversal_looks_again_after_the_pointers_delete(self):
        # SV3-P (its brief's D4; DM-121, BH1): refused before anything changes once a later version
        # exists, and refused again when one appears while the pointer's delete waits for the
        # publication that holds it. There, raising is what rolls the whole reversal back.
        self.check_script("""
import importlib.util
from types import SimpleNamespace
from django.db.migrations.exceptions import IrreversibleError
spec = importlib.util.spec_from_file_location('seed_0018',
    Path.cwd() / 'glow_persistence' / 'migrations' / '0018_priorities_seed.py')
seed = importlib.util.module_from_spec(spec)
spec.loader.exec_module(seed)
other = 'media.photo_check'
def reverse(numbers, published_while_waiting=False):
    # The three tables in memory, with another setting's rows beside this one's.
    versions = [{'id': f'{name}.{n}', 'name': name, 'number': n}
                for name, held in ((seed.NAME, numbers), (other, (1, 2))) for n in held]
    tables = {
        'SettingVersion': versions,
        'PolicyRevision': [{'id': name, 'name': name} for name in (seed.NAME, other)],
        'StaffAudit': [{'id': row['id'], 'object_id': row['id'], 'action': 'seed_launch_default'}
                       for row in versions],
    }
    before = {name: list(rows) for name, rows in tables.items()}
    deleted = []
    class Rows:
        def __init__(self, table, where=None): self.table, self.where = table, where or {}
        def using(self, alias): return self
        def filter(self, **where): return Rows(self.table, {**self.where, **where})
        def found(self):
            tests = {'__gt': lambda held, asked: held > asked, '__in': lambda h, a: h in a}
            def fits(row):
                for key, asked in self.where.items():
                    name, mark, how = key.partition('__')
                    if not tests.get(mark + how, lambda h, a: h == a)(row[name], asked):
                        return False
                return True
            return [row for row in tables[self.table] if fits(row)]
        def exists(self): return bool(self.found())
        def values_list(self, name, flat): return [row[name] for row in self.found()]
        def delete(self):
            gone = self.found()
            deleted.append(self.table)
            if self.table == 'PolicyRevision' and published_while_waiting:
                tables['SettingVersion'].append(
                    {'id': f'{seed.NAME}.2', 'name': seed.NAME, 'number': 2})
            tables[self.table] = [r for r in tables[self.table] if r not in gone]
    apps = SimpleNamespace(get_model=lambda app, name: SimpleNamespace(objects=Rows(name)))
    editor = SimpleNamespace(connection=SimpleNamespace(alias='default'))
    try:
        seed.remove_priorities(apps, editor)
        raised = False
    except IrreversibleError:
        raised = True
    return raised, {name for name in tables if tables[name] != before[name]}, tables, deleted
for numbers in ((1, 2), (1, 2, 3)):
    raised, changed, _, deleted = reverse(numbers)
    assert raised and changed == set() and deleted == [], (numbers, raised, changed)
raised, changed, tables, deleted = reverse((1,))
assert not raised and changed == {'SettingVersion', 'PolicyRevision', 'StaffAudit'}, changed
assert deleted == ['StaffAudit', 'PolicyRevision', 'SettingVersion'], deleted
assert {row['name'] for row in tables['SettingVersion']} == {other}
assert [row['name'] for row in tables['PolicyRevision']] == [other]
assert {row['object_id'] for row in tables['StaffAudit']} == {f'{other}.1', f'{other}.2'}
# The first look finds nothing; the publication commits while the pointer's delete waits for it.
raised, _, _, deleted = reverse((1,), published_while_waiting=True)
assert raised and deleted == ['StaffAudit', 'PolicyRevision'], (raised, deleted)
""")

    def test_sv2s_migrations_follow_0018(self):
        # SV2-S (its brief's D3 and D6; OD-114): 0019 adds the preferences row's three columns, and
        # 0020 seeds version 2 of two lists and version 1 of the starting points with the reason
        # OD-114, and nothing else; 0001 to 0018 are unchanged (above). Each is pinned as written.
        import hashlib

        migrations = API_ROOT / "glow_persistence" / "migrations"
        pinned = {
            "0019_starting_points.py": (
                "0088189b27103e4bad0b6a4ae986254225377a373a33ebdcacc234bf347437f1"
            ),
            "0020_sign_up_seed.py": (
                "d66d1cdc067c08486c24a224327f2c34a7e8d7194dcddff891205db2ac667c8b"
            ),
        }
        for name, digest in pinned.items():
            with self.subTest(migration=name):
                content = (migrations / name).read_bytes()
                self.assertEqual(hashlib.sha256(content).hexdigest(), digest)
        self.check_script("""
from django.db.migrations.operations.special import RunPython
loader = MigrationLoader(None)
schema = loader.disk_migrations[('glow_persistence', '0019_starting_points')]
assert schema.dependencies == [('glow_persistence', '0018_priorities_seed')]
assert [(type(op).__name__, op.model_name, op.name) for op in schema.operations] == [
    ('AddField', 'preferences', 'show_me_saved'),
    ('AddField', 'preferences', 'looking_for_follows'),
    ('AddField', 'preferences', 'starting_answer')]
data = loader.disk_migrations[('glow_persistence', '0020_sign_up_seed')]
assert data.dependencies == [('glow_persistence', '0019_starting_points')]
assert [type(op) for op in data.operations] == [RunPython]
# Either way it is whole or nothing only inside the migration's own transaction.
assert data.operations[0].reversible and data.atomic is True
migrations = Path.cwd() / 'glow_persistence' / 'migrations'
for name in ('0019_starting_points', '0020_sign_up_seed'):
    source = (migrations / f'{name}.py').read_text()
    assert 'RunSQL' not in source and 'OutboxEvent' not in source, name
import importlib.util
from glow_domain import profile_settings as ps
spec = importlib.util.spec_from_file_location('seed_0020', migrations / '0020_sign_up_seed.py')
seed = importlib.util.module_from_spec(spec)
spec.loader.exec_module(seed)
assert seed.SEED == ps.SIGN_UP_SEED
assert list(seed.SEED) == sorted(ps.SIGN_UP_SEED), 'in name order, as the pointers are taken'
assert list(seed.LISTS) == sorted(seed.LISTS)
assert seed.LISTS == {name: field for field, name in ps.LIST_SETTINGS.items() if name in seed.SEED}
assert seed.STARTING_POINTS == ps.STARTING_POINTS
assert seed.NUMBERS == {ps.LOOKING_FOR_LIST: 2, ps.ORIENTATION_LIST: 2, ps.STARTING_POINTS: 1}
assert seed.REASON == ps.LAUNCH_REASONS[ps.STARTING_POINTS] == 'OD-114'
assert seed.LAUNCH_SUBJECT == ps.LAUNCH_SUBJECT
own = m.Preferences._meta
assert own.get_field('show_me_saved').default is False
assert own.get_field('looking_for_follows').default is False
assert not [c.name for c in own.constraints if 'looking_for' in str(c.deconstruct())]
assert own.get_field('starting_answer').null and own.get_field('starting_answer').default is (
    models.fields.NOT_PROVIDED)
""")

    def test_sv2s_the_seed_refuses_a_list_that_moved_on_and_its_reversal_looks_twice(self):
        # SV2-S (its brief's D6; DM-121, BH1), on tables in memory: what each direction refuses,
        # that it refuses before it writes, and that the reversal looks again after its pointers'
        # writes have waited. On a real database it is the profile suite's.
        self.check_script("""
import copy, importlib.util
from contextlib import nullcontext
from types import SimpleNamespace
from django.db.migrations.exceptions import IrreversibleError
spec = importlib.util.spec_from_file_location('seed_0020',
    Path.cwd() / 'glow_persistence' / 'migrations' / '0020_sign_up_seed.py')
seed = importlib.util.module_from_spec(spec)
spec.loader.exec_module(seed)
LISTS, POINTS = tuple(seed.LISTS), seed.STARTING_POINTS
FIRST = {LISTS[0]: ['long-term', 'new-friends'], LISTS[1]: []}
class Tables(dict): pass
def start():
    held = Tables({name: [] for name in ('SettingVersion', 'PolicyRevision', 'StaffAudit',
                                         'ProfileFieldChoice', 'PreferenceSetEntry')})
    held.writes, held.waiting = [], None
    for name in LISTS:
        row = SimpleNamespace(id=f'{name}.1', name=name, number=1,
            content={'values': [{'id': i} for i in FIRST[name]]})
        held['SettingVersion'].append(row)
        held['PolicyRevision'].append(SimpleNamespace(name=name, policy_version=f'{name}.v1',
            artifact_ref=row.id, version=1, save=lambda update_fields: held.writes.append('move')))
        held['StaffAudit'].append(SimpleNamespace(object_id=row.id, action='seed_launch_default',
            before_version=None, after_version=1, reason_code='OD-60'))
    return held
class Rows:
    def __init__(self, held, table, keep=lambda row: True):
        self.held, self.table, self.keep = held, table, keep
    def using(self, alias): return self
    def select_for_update(self): return self
    def order_by(self, *names): return self
    def _fits(self, where):
        tests = {'gt': lambda h, a: h > a, 'gte': lambda h, a: h >= a, 'in': lambda h, a: h in a,
                 '': lambda h, a: h == a}
        return lambda row: all(tests[k.partition('__')[2]](getattr(row, k.partition('__')[0]), v)
                               for k, v in where.items())
    def filter(self, **where):
        fits = self._fits(where)
        return Rows(self.held, self.table, lambda row: self.keep(row) and fits(row))
    def exclude(self, **where):
        fits = self._fits(where)
        return Rows(self.held, self.table, lambda row: self.keep(row) and not fits(row))
    def __iter__(self): return iter([row for row in self.held[self.table] if self.keep(row)])
    def exists(self): return bool(list(self))
    def get(self, **where):
        (row,) = self.filter(**where)
        return row
    def create(self, **given):
        self.held.writes.append('create')
        row = SimpleNamespace(**{'id': given.get('name', '') + f".{given.get('number')}",
                                 'version': 1, **given})
        self.held[self.table].append(row)
        return row
    def waited(self):
        self.held.writes.append(self.table)
        if self.held.waiting and self.table == 'PolicyRevision':
            commits, self.held.waiting = self.held.waiting, None
            commits(self.held)
    def update(self, **given):
        self.waited()
        for row in self:
            for name, value in given.items():
                if name == 'version':
                    assert (value.lhs.name, value.connector, value.rhs.value) == ('version', '-', 1)
                    value = row.version - 1
                setattr(row, name, value)
    def delete(self):
        self.waited()
        gone = list(self)
        self.held[self.table] = [row for row in self.held[self.table] if row not in gone]
cursor = SimpleNamespace(execute=lambda statement: None, fetchone=lambda: ['now'])
editor = SimpleNamespace(connection=SimpleNamespace(alias='default',
                                                    cursor=lambda: nullcontext(cursor)))
def run(direction, held):
    held.writes.clear()
    apps = SimpleNamespace(
        get_model=lambda app, name: SimpleNamespace(objects=Rows(held, name)))
    direction(apps, editor)
    return list(held.writes)
def refused(direction, held, error):
    try:
        run(direction, held)
    except error:
        return list(held.writes)
    raise AssertionError('not refused')
def pointers(held):
    return {row.name: (row.policy_version, row.artifact_ref, row.version)
            for row in held['PolicyRevision']}
# The seed: each list to version 2 beside its version 1, the new setting at 1, an audit row each.
held = start()
before = pointers(held)
run(seed.seed_sign_up, held)
assert pointers(held) == {
    **{name: (f'{name}.v2', f'{name}.2', 2) for name in LISTS},
    POINTS: (f'{POINTS}.v1', f'{POINTS}.1', 1)}
made = [row for row in held['StaffAudit'] if row.reason_code == 'OD-114']
assert [(row.object_id, row.before_version, row.after_version) for row in made] == [
    *((f'{name}.2', 1, 2) for name in LISTS), (f'{POINTS}.1', None, 1)]
assert {row.staff_subject for row in made} == {'system:launch-default'}
# It refuses, with nothing written, where either list has moved on or has no pointer.
for name in LISTS:
    for change in (lambda row: setattr(row, 'policy_version', f'{name}.v2'),
                   lambda row: setattr(row, 'name', 'another')):
        moved = start()
        change(next(row for row in moved['PolicyRevision'] if row.name == name))
        assert refused(seed.seed_sign_up, moved, RuntimeError) == [], name
# The reversal gives back version 1 of both.
run(seed.remove_sign_up, held)
assert pointers(held) == before
assert [row.id for row in held['SettingVersion']] == [f'{name}.1' for name in LISTS]
assert [row.object_id for row in held['StaffAudit']] == [f'{name}.1' for name in LISTS]
# What it refuses: seen at the first look, with nothing written; or let commit by the wait for a
# pointer, and seen at the second, before a version goes.
def later(name): return lambda held: held['SettingVersion'].append(SimpleNamespace(
    id='later', name=name, number=seed.NUMBERS[name] + 1, content={}))
def answered(field, number=2): return lambda held: held['ProfileFieldChoice'].append(
    SimpleNamespace(field=field, setting_version=number))
def narrowed(field, value): return lambda held: held['PreferenceSetEntry'].append(
    SimpleNamespace(field=field, value_id=value))
for name, change in {
    **{f'a later version of {name}': later(name) for name in seed.SEED},
    'an answer': answered('looking_for'), 'an orientation': answered('orientation'),
    'a set of the answer': narrowed('looking_for', 'friendship'),
    'a set of an orientation nobody answered': narrowed('orientation', 'queer'),
}.items():
    held = start(); run(seed.seed_sign_up, held); change(held)
    assert refused(seed.remove_sign_up, held, IrreversibleError) == [], name
    held = start(); run(seed.seed_sign_up, held); held.waiting = change
    assert refused(seed.remove_sign_up, held, IrreversibleError) == ['PolicyRevision'] * 3, name
# What version 1 could hold does not keep it: its own answers and sets, everyone, and other fields.
held = start(); run(seed.seed_sign_up, held)
for change in (answered('looking_for', 1), answered('gender', 7), narrowed('looking_for', 'all'),
               narrowed('looking_for', 'long-term'), narrowed('orientation', 'all'),
               narrowed('relationship_status', 'single')):
    change(held)
run(seed.remove_sign_up, held)
assert pointers(held) == before
""")

    def test_ac3a_migration_follows_0020(self):
        # AC3-A (its brief's D2; DM-157): 0021 seeds ``discovery.recommended``'s version 1 with the
        # reason DM-157, as 0018 seeded the priorities' setting, and nothing else: no schema
        # changes, and 0001 to 0020 are unchanged (above). It is pinned as written.
        import hashlib

        migrations = API_ROOT / "glow_persistence" / "migrations"
        content = (migrations / "0021_recommended_seed.py").read_bytes()
        self.assertEqual(
            hashlib.sha256(content).hexdigest(),
            "21b59ad029a11b50c7d97bd4cf9db7a03128f21b27dbc0088d4fab01794bffe4",
        )
        self.check_script("""
from django.db.migrations.operations.special import RunPython
loader = MigrationLoader(None)
data = loader.disk_migrations[('glow_persistence', '0021_recommended_seed')]
assert data.dependencies == [('glow_persistence', '0020_sign_up_seed')]
assert [type(op) for op in data.operations] == [RunPython]
assert data.operations[0].reversible
# The reversal rolls back whole only inside the migration's own transaction.
assert data.atomic is True
source = (Path.cwd() / 'glow_persistence' / 'migrations' / '0021_recommended_seed.py').read_text()
assert 'RunSQL' not in source and 'OutboxEvent' not in source
for word in ('seed_launch_default', 'scope="settings"', 'policy_version=f"{NAME}.v1"',
             'number=1', 'after_version=1', 'before_version=None'):
    assert word in source, word
import importlib.util
from glow_domain import profile_settings as ps
spec = importlib.util.spec_from_file_location(
    'seed_0021', Path.cwd() / 'glow_persistence' / 'migrations' / '0021_recommended_seed.py')
seed = importlib.util.module_from_spec(spec)
spec.loader.exec_module(seed)
assert seed.NAME == ps.RECOMMENDED == 'discovery.recommended'
assert seed.SEED == ps.LAUNCH_DEFAULTS[ps.RECOMMENDED] == {'size': 20}
assert seed.REASON == ps.LAUNCH_REASONS[ps.RECOMMENDED] == 'DM-157'
assert seed.LAUNCH_SUBJECT == ps.LAUNCH_SUBJECT
# What it seeds is what the store would publish: the schema and the limits take it.
assert ps.publication_refusals(seed.NAME, seed.SEED) == ()
""")

    def test_ac3a_the_seeds_reversal_looks_again_after_the_pointers_delete(self):
        # AC3-A (DM-121, BH1; as 0018's): refused before anything changes once a later version
        # exists, and refused again when one appears while the pointer's delete waits for the
        # publication that holds it. There, raising is what rolls the whole reversal back.
        self.check_script("""
import importlib.util
from types import SimpleNamespace
from django.db.migrations.exceptions import IrreversibleError
spec = importlib.util.spec_from_file_location('seed_0021',
    Path.cwd() / 'glow_persistence' / 'migrations' / '0021_recommended_seed.py')
seed = importlib.util.module_from_spec(spec)
spec.loader.exec_module(seed)
other = 'discovery.priorities'
def reverse(numbers, published_while_waiting=False):
    # The three tables in memory, with another setting's rows beside this one's.
    versions = [{'id': f'{name}.{n}', 'name': name, 'number': n}
                for name, held in ((seed.NAME, numbers), (other, (1, 2))) for n in held]
    tables = {
        'SettingVersion': versions,
        'PolicyRevision': [{'id': name, 'name': name} for name in (seed.NAME, other)],
        'StaffAudit': [{'id': row['id'], 'object_id': row['id'], 'action': 'seed_launch_default'}
                       for row in versions],
    }
    before = {name: list(rows) for name, rows in tables.items()}
    deleted, looks = [], []
    class Rows:
        def __init__(self, table, where=None): self.table, self.where = table, where or {}
        def using(self, alias): return self
        def filter(self, **where): return Rows(self.table, {**self.where, **where})
        def found(self):
            tests = {'__gt': lambda held, asked: held > asked, '__in': lambda h, a: h in a}
            def fits(row):
                for key, asked in self.where.items():
                    name, mark, how = key.partition('__')
                    if not tests.get(mark + how, lambda h, a: h == a)(row[name], asked):
                        return False
                return True
            return [row for row in tables[self.table] if fits(row)]
        def exists(self):
            looks.append(len(deleted))
            return bool(self.found())
        def values_list(self, name, flat): return [row[name] for row in self.found()]
        def delete(self):
            gone = self.found()
            deleted.append(self.table)
            if self.table == 'PolicyRevision' and published_while_waiting:
                tables['SettingVersion'].append(
                    {'id': f'{seed.NAME}.2', 'name': seed.NAME, 'number': 2})
            tables[self.table] = [r for r in tables[self.table] if r not in gone]
    apps = SimpleNamespace(get_model=lambda app, name: SimpleNamespace(objects=Rows(name)))
    editor = SimpleNamespace(connection=SimpleNamespace(alias='default'))
    try:
        seed.remove_recommended(apps, editor)
        raised = False
    except IrreversibleError:
        raised = True
    changed = {name for name in tables if tables[name] != before[name]}
    return raised, changed, tables, deleted, looks
for numbers in ((1, 2), (1, 2, 3)):
    raised, changed, _, deleted, looks = reverse(numbers)
    assert raised and changed == set() and deleted == [], (numbers, raised, changed)
    assert looks == [0], looks
raised, changed, tables, deleted, looks = reverse((1,))
assert not raised and changed == {'SettingVersion', 'PolicyRevision', 'StaffAudit'}, changed
assert deleted == ['StaffAudit', 'PolicyRevision', 'SettingVersion'], deleted
# It looked twice: before anything went, and after the pointer's delete.
assert looks == [0, 2], looks
assert {row['name'] for row in tables['SettingVersion']} == {other}
assert [row['name'] for row in tables['PolicyRevision']] == [other]
assert {row['object_id'] for row in tables['StaffAudit']} == {f'{other}.1', f'{other}.2'}
# The first look finds nothing; the publication commits while the pointer's delete waits for it.
raised, _, _, deleted, looks = reverse((1,), published_while_waiting=True)
assert raised and deleted == ['StaffAudit', 'PolicyRevision'], (raised, deleted)
assert looks == [0, 2], looks
""")

    def test_sv3p_the_priorities_hold_only_what_d1_and_d7_name(self):
        # SV3-P (its brief's D1 and D7): a row holds what one category matters to one member, and
        # the preferences row counts a day's changes. No band, no fit and nothing of anyone else.
        self.check_script("""
row = m.DiscoveryPriority._meta
assert {f.name for f in row.get_fields()} == {'id', 'created_at', 'updated_at', 'version',
    'account', 'category', 'importance', 'level', 'number_one'}
assert row.get_field('account').remote_field.on_delete is models.CASCADE
assert row.get_field('level').null and not row.get_field('importance').null
assert row.get_field('number_one').default is False
assert {c.name for c in row.constraints} == {'glow_persistence_discoverypriority_version',
    'discovery_priority_category', 'discovery_priority_name', 'discovery_priority_importance',
    'discovery_priority_level', 'discovery_priority_one_first', 'discovery_priority_first_counts'}
assert not [r for r in row.related_objects]
from glow_domain import priorities
assert m.DISCOVERY_CATEGORIES == priorities.CATEGORIES
assert [value for value, _ in row.get_field('category').choices] == list(priorities.CATEGORIES)
own = m.Preferences._meta
assert own.get_field('priority_day').null and own.get_field('priority_changes').default == 0
assert 'preferences_priority_count' in {c.name for c in own.constraints}
""")

    def test_sv2_stage_b_models_hold_only_what_d10_needs(self):
        self.check_script("""
def constraints(model):
    return {c.name for c in model._meta.constraints}
def names(model):
    return {f.name for f in model._meta.get_fields()}

asset = m.MediaAsset._meta
assert {'detection', 'rejection_reason', 'restriction_ref', 'removal_requested_at',
    'purge_requested_at'} <= names(m.MediaAsset)
assert {'media_delivery_only_approved', 'media_approved_unrevoked', 'media_removal_record',
    'media_seam_passed', 'media_approval_evidence', 'media_current_order'} <= constraints(
    m.MediaAsset)
objects = m.MediaObject._meta
assert names(m.MediaObject) == {'id', 'created_at', 'updated_at', 'version', 'asset', 'role',
    'key', 'byte_size', 'entity_tag', 'adopted_at', 'deleted_at'}, names(m.MediaObject)
assert objects.get_field('key').unique
assert objects.get_field('asset').remote_field.on_delete is models.CASCADE
assert {'media_object_role', 'media_object_opaque_key', 'media_object_adoption_evidence',
    'media_one_original'} <= constraints(m.MediaObject)
grant = m.MediaUploadGrant._meta
assert names(m.MediaUploadGrant) == {'id', 'created_at', 'updated_at', 'version', 'account',
    'asset', 'grant_ref', 'object_key', 'policy_version', 'issued_at', 'expires_at', 'used_at'}
assert grant.get_field('asset').one_to_one
assert grant.get_field('grant_ref').unique and grant.get_field('object_key').unique
assert {'media_grant_expiry', 'media_grant_used_in_time', 'media_grant_opaque_key'} <= (
    constraints(m.MediaUploadGrant))
# No byte, filename, address or credential column: keys and references only (D10).
for model in (m.MediaAsset, m.MediaObject, m.MediaUploadGrant):
    for field in names(model):
        for word in ('filename', 'url', 'address', 'credential', 'secret', 'token', 'bytes_'):
            assert word not in field, (model, field)
""")

    def test_sv2_stage_a_models_hold_only_what_d2_to_d9_and_d18_need(self):
        self.check_script("""
from django.contrib.postgres.indexes import GinIndex
def constraints(model):
    return {c.name for c in model._meta.constraints}
def names(model):
    return {f.name for f in model._meta.get_fields()}

# D2: each publication is a new version of one setting; versions are positive and unique.
settings = m.SettingVersion._meta
assert {'setting_version_number', 'setting_version_positive'} <= constraints(m.SettingVersion)
assert settings.get_field('content').get_internal_type() == 'JSONField'
assert {'name', 'number', 'content', 'published_at', 'staff_subject', 'reason'} <= names(
    m.SettingVersion)

# D5: the area table holds each area's published internal point; nothing else stores a place.
area = m.Area._meta
assert area.get_field('area_id').unique and area.get_field('area_id').max_length == 5
assert area.get_field('name').max_length == 80
for field in ('latitude', 'longitude'):
    assert (area.get_field(field).max_digits, area.get_field(field).decimal_places) == (9, 6)
assert 'area_internal_point' in constraints(m.Area)
profile = m.Profile._meta
assert 'location_label' not in names(m.Profile)
assert profile.get_field('area').null
assert profile.get_field('area').remote_field.model is m.Area
assert profile.get_field('area').remote_field.on_delete is models.PROTECT
located = {'latitude', 'longitude', 'coordinates', 'location', 'point', 'geohash', 'accuracy'}
for model in apps.get_app_config('glow_persistence').get_models():
    if model is not m.Area:
        assert not names(model) & located, (model.__name__, names(model) & located)

# D3: one row per account and field; the values are a list, matched through a GIN index.
choice = m.ProfileFieldChoice._meta
assert {'profile_field_choice', 'profile_field_name', 'profile_field_own_words',
    'profile_field_shown', 'profile_field_setting_version'} <= constraints(m.ProfileFieldChoice)
assert choice.get_field('own_words').max_length == 40 and choice.get_field('own_words').null
assert [(type(i), i.fields, i.name) for i in choice.indexes] == [
    (GinIndex, ['value_ids'], 'profile_field_values')]
entry = m.PreferenceSetEntry._meta
assert {'preference_set_value', 'preference_set_field', 'preference_set_not_stated'} <= (
    constraints(m.PreferenceSetEntry))
assert [(i.fields, i.name) for i in entry.indexes] == [
    (['field', 'value_id', 'account'], 'preference_set_lookup')]
assert entry.get_field('value_id').max_length == 100

# D4: the age range never starts below 18 and never runs backwards; the distance choice is an ID.
preferences = m.Preferences._meta
assert {'preferences_age_floor', 'preferences_age_range'} <= constraints(m.Preferences)
assert preferences.get_field('maximum_age').null
assert preferences.get_field('distance_choice').max_length == 100

# D6: a consent decision names its purpose: the onboarding consent or the sensitive fields'.
assert 'consent_purpose' in constraints(m.ConsentDecision)

# D7: the age state's date is present exactly while the state is self_declared_adult.
age = m.AccountAgeState._meta
assert age.get_field('birth_date').null
assert 'age_state_birth_date' in constraints(m.AccountAgeState)

# D18: one account-private record; Glow keeps no ID image, ID number or selfie.
verification = m.IdentityVerification._meta
account = verification.get_field('account')
assert account.one_to_one and account.remote_field.model is m.AppAccount
assert [v for v, _ in verification.get_field('state').choices] == [
    'unverified', 'verified', 'staff_approved']
assert [v for v, _ in verification.get_field('method').choices] == [
    'none', 'automated_check', 'staff_approval']
assert 'identity_verification_provenance' in constraints(m.IdentityVerification)
assert not names(m.IdentityVerification) & {
    'image', 'photo', 'selfie', 'document', 'id_number', 'document_number', 'birth_date'}
""")

    def test_the_outbox_order_column_is_a_database_assigned_identity_beside_the_key(self):
        # P06.2 B1 (DM-15 3.1): the delivery order key is assigned by the database in
        # insertion order; the UUID stays the primary key, and the app never writes it.
        self.check_script("""
from glow_persistence.fields import DatabaseAssigned, SequenceField
meta = m.OutboxEvent._meta
field = meta.get_field('sequence')
assert isinstance(field, SequenceField) and isinstance(field, models.BigAutoField)
assert not field.primary_key and meta.pk.name == 'id' and isinstance(meta.pk, models.UUIDField)
assert meta.auto_field is None, meta.auto_field
assert field.db_returning is True
assert field.get_internal_type() == 'BigAutoField'
assert field.check(databases=[]) == [], field.check(databases=[])
assert field.deconstruct()[1:] == ('glow_persistence.fields.SequenceField', [], {})
event = m.OutboxEvent()
assert event.sequence is None
assigned = field.pre_save(event, add=True)
assert isinstance(assigned, DatabaseAssigned)
assert assigned.as_sql(None, None) == ('DEFAULT', [])
event.sequence = 7
assert field.pre_save(event, add=True) == 7 and field.pre_save(event, add=False) == 7
unset = m.OutboxEvent()
assert field.pre_save(unset, add=False) is None  # an update never asks for a new value
assert field in meta.db_returning_fields
""")

    def test_makemigrations_check_passes_without_a_database(self):
        # P06.2 D7: makemigrations --check --dry-run under the static registry, with the
        # same guard that rejects every connection, cursor and schema editor.
        self.check_script("""
from django.core.management import call_command
call_command('makemigrations', '--check', '--dry-run', verbosity=1)
assert connections['default'].connection is None
""")

    def test_the_chat_adapter_loads_without_a_connection_and_has_no_switch(self):
        # P06.2 D2 and DM-13 2.1: the adapter imports the models; its only constructor
        # input is the provider's name, and nothing in it is a test-only switch.
        self.check_script("""
import inspect
from glow_chat import contact, delivery, events
parameters = list(inspect.signature(contact.OrmContactPersistence.__init__).parameters)
assert parameters == ['self', 'provider'], parameters
adapter = contact.OrmContactPersistence(provider='fixture')
assert vars(adapter) == {'provider': 'fixture'}, vars(adapter)
source = inspect.getsource(contact)
for word in ('Design(', 'design.', 'lock_accounts', 'check_contact_version', 'filter_state'):
    assert word not in source, word
ref = contact.new_provider_ref()
assert len(ref) == 32 and int(ref, 16) >= 0 and ref != contact.new_provider_ref()
assert set(events.DELIVERED.values()) == {'provision_user', 'create_channel', 'send_message',
    'remove_members', 'deactivate_user', 'revoke_user_tokens'}
assert list(events.DELIVERED)[0] == 'identity_created'
assert events.CHAT_SCHEMA_VERSION == 'glow-chat-1'
assert delivery.MAX_ATTEMPTS == 5
assert connections['default'].connection is None
""")

    def test_model_registry_does_not_leak_into_fixture_runtime(self):
        result = subprocess.run(
            [
                sys.executable,
                "-c",
                "import django; django.setup(); "
                "from django.apps import apps; from django.db import connections; "
                "assert not apps.is_installed('glow_persistence'); "
                "assert connections['default'].connection is None",
            ],
            cwd=API_ROOT,
            env={**os.environ, "GLOW_ENV": "test", "DJANGO_SETTINGS_MODULE": "glow_api.settings"},
            capture_output=True,
            text=True,
            timeout=30,
            check=False,
        )
        self.assertEqual(result.returncode, 0, result.stdout + result.stderr)

    def test_valid_wire_text_bounds_fit_storage_definitions(self):
        self.check_script("""
import json
from pathlib import Path
defs = json.loads((Path.cwd().parents[1] / 'packages/contracts/production/'
    'gapp-api-v1.schema.json').read_text())['$defs']
def text_bound(schema):
    if '$ref' in schema:
        assert schema['$ref'].startswith('#/$defs/')
        return text_bound(defs[schema['$ref'].removeprefix('#/$defs/')])
    if 'anyOf' in schema:
        return max(text_bound(branch) for branch in schema['anyOf'])
    if 'const' in schema:
        assert isinstance(schema['const'], str)
        return len(schema['const'])
    assert schema.get('type') == 'string', 'Unexpected non-text storage contract'
    assert 'maxLength' in schema, 'Unbounded text cannot fit a bounded storage field'
    return schema['maxLength']
for model, field, contract, property_name in (
    (m.ConsentDecision, 'policy_version', 'ConsentIntent', 'policy_version'),
    (m.Preferences, 'policy_version', 'PreferencesIntent', 'policy_version'),
    (m.Profile, 'display_name', 'ProfileIntent', 'display_name'),
    (m.Profile, 'bio', 'ProfileIntent', 'summary'),
    (m.BirthInput, 'place_label', 'BirthInput', 'place_label'),
    (m.SafetyReport, 'reason_code', 'ReportSubmission', 'reason_code'),
    (m.SafetyReport, 'description', 'ReportSubmission', 'description'),
    (m.Appeal, 'description', 'AppealSubmission', 'description'),
    (m.SupportRequest, 'subject', 'SupportRequest', 'subject'),
    (m.SupportRequest, 'description', 'SupportRequest', 'description'),
    (m.MessageSubmission, 'text', 'MessageIntent', 'text'),
):
    assert model._meta.get_field(field).max_length >= text_bound(
        defs[contract]['properties'][property_name])
# SV2 Stage A: its request text fits storage, and a served area name fits its DTOs (D5). A
# nullable property's text branch is measured; its null branch stores nothing.
def text_branch(schema):
    if 'anyOf' in schema and {'type': 'null'} in schema['anyOf']:
        rest = [branch for branch in schema['anyOf'] if branch != {'type': 'null'}]
        assert len(rest) == 1
        return rest[0]
    return schema
for model, field, contract, property_name in (
    (m.ProfileFieldChoice, 'own_words', 'ProfileFieldIntent', 'own_words'),
    (m.Preferences, 'policy_version', 'FiltersIntent', 'policy_version'),
    (m.Preferences, 'distance_choice', 'FiltersIntent', 'distance_choice'),
    (m.Profile, 'area', 'AreaIntent', 'area_id'),
    (m.ConsentDecision, 'policy_version', 'SensitiveConsentIntent', 'policy_version'),
):
    stored = model._meta.get_field(field)
    if stored.is_relation:
        stored = stored.target_field
    assert stored.max_length >= text_bound(
        text_branch(defs[contract]['properties'][property_name])), (model, field)
for served in (defs['OwnArea']['properties']['area_name'],
               defs['NearestArea']['properties']['area_name']):
    assert text_bound(text_branch(served)) >= m.Area._meta.get_field('name').max_length
""")


if __name__ == "__main__":
    unittest.main()
