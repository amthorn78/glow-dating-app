import { useState } from 'react';
import { router } from 'expo-router';
import { NewPasswordScreen } from '../account/screens';
import { Text } from '../components/primitives';
import { Button, Field, styles } from '../components/ui';
import { isServerMode } from '../config/development';
import { useOnboarding } from '../onboarding/context';
import { FixtureOutcomeControl, OnboardingScreen } from '../onboarding/shell';
import { FIXTURE_PASSWORD, type FixtureOutcome } from '../onboarding/store';

function FixtureResetPasswordScreen() {
  const { state, store } = useOnboarding();
  const [password, setPassword] = useState('');
  const [outcome, setOutcome] = useState<FixtureOutcome>('success');
  async function submit() {
    const generation = state.generation;
    if (store.getSnapshot().generation !== generation) return;
    const submitted = password;
    setPassword('');
    const accepted = await store.resetPassword(submitted, outcome);
    const current = store.getSnapshot();
    if (accepted && current.generation === generation + 1 && current.stage === 'account') router.replace('/account');
  }
  return <OnboardingScreen title="Reset the fixture password." testID="screen-reset-password">
    <Text style={styles.body}>This synthetic recovery step changes no real password. A successful result returns you to sign-in; it does not bypass verification or onboarding.</Text>
    <Field label="New fixture password" value={password} onChangeText={setPassword} secureTextEntry autoComplete="off" editable={!state.busy} hint={`Use the synthetic value: ${FIXTURE_PASSWORD}`} testID="reset-password" />
    <Button label="Complete fixture reset" testID="reset-submit" disabled={state.busy} onPress={() => void submit()} />
    <Button label="Cancel reset" secondary testID="reset-cancel" onPress={() => { store.logout(); router.replace('/account'); }} />
    <FixtureOutcomeControl value={outcome} onChange={setOutcome} />
  </OnboardingScreen>;
}

export default isServerMode() ? NewPasswordScreen : FixtureResetPasswordScreen;
