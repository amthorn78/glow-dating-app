import { useCallback, useRef, useState, type PropsWithChildren } from 'react';
import { Redirect, useFocusEffect } from 'expo-router';
import { View, type HostInstance, type TextInputProps } from 'react-native';
import { Text } from '../components/primitives';
import { Button, Choice, Field, focusText, Page, ScreenTitle, StatusText, styles } from '../components/ui';
import { Logo } from '../components/vectors';
import { OWN } from '../member/copy';
import { NotYet, Ways } from '../member/parts';
import { MemberScreen } from '../member/screens';
import { useAccount } from './context';
import { BEFORE, DOING, LEAVING, NOTICES } from './copy';
import { SCREENS } from './routes';

/** The parts that the screens before a sign-in share. A new step on the same screen is a new page, so the focus goes to its title. */
function AccountPage({ title, small = false, loads = false, testID, children }: PropsWithChildren<{ title: string; /** For one with a word that would not fit across a small phone at large text. */ small?: boolean; /** The title says already what the app is doing. */ loads?: boolean; testID: string }>) {
  return <Page testID={testID}>
    <View style={styles.headerRow}><Logo /></View>
    <ScreenTitle small={small}>{title}</ScreenTitle>
    {loads ? <NotYet failed={false} busy onAgain={() => undefined} /> : <Notice />}
    {children}
  </Page>;
}

/**
 * What was just answered, or what is waited for. An error takes the focus each time it is said, by the
 * title's own way and after it, so that a screen which opens on an error gives the focus to that.
 */
function Notice() {
  const { state } = useAccount(), { doing, leaving } = state, ref = useRef<HostInstance>(null);
  // A sign-out that has not finished has words of its own, which say this too.
  const notice = state.notice?.key === 'signed_out' && leaving ? null : state.notice;
  const [kind, words] = notice ? NOTICES[notice.key] : [null, null], id = kind === 'error' ? notice?.id : undefined;
  useFocusEffect(useCallback(() => {
    if (id === undefined) return;
    const frame = requestAnimationFrame(() => focusText(ref.current));
    return () => cancelAnimationFrame(frame);
  }, [id]));
  if (!kind && !doing) return null;
  return <View style={styles.notice} accessibilityLiveRegion="polite" testID="account-notice">
    {doing ? <Text style={styles.body} accessibilityRole="progressbar">{DOING[doing]}</Text>
      : kind === 'error' ? <StatusText kind="error" ref={ref} accessible accessibilityRole="alert">{words}</StatusText> : <StatusText kind="information">{words}</StatusText>}
  </View>;
}
function Standing({ words, testID }: { words: string; testID: string }) {
  return <View style={styles.notice} accessibilityLiveRegion="polite" testID={testID}><StatusText kind="information">{words}</StatusText></View>;
}

type Entry = { value: string; onChangeText: (value: string) => void; editable: boolean; onSubmitEditing?: () => void };
/** Each field says what it is for, so that the phone can fill it: a saved sign-in, a new password, the mailed code. */
const EmailField = ({ known, ...entry }: Entry & { known: boolean }) =>
  <Field label="Email address" testID="email" keyboardType="email-address" autoComplete={known ? 'username' : 'email'} textContentType="username" maxLength={254} {...entry} />;
const PasswordField = ({ fresh = false, label = 'Password', ...entry }: Entry & { fresh?: boolean; label?: string }) => {
  const filling: TextInputProps = fresh ? { autoComplete: 'new-password', textContentType: 'newPassword', passwordRules: 'minlength: 10;' } : { autoComplete: 'current-password', textContentType: 'password' };
  return <Field label={label} testID="password" secureTextEntry {...(fresh && { hint: 'Use at least ten characters.' })} {...filling} {...entry} />;
};
const CodeField = (entry: Entry) =>
  <Field label="Code from the message" testID="code" hint="Eight letters. You can leave out the dash." autoComplete="one-time-code" textContentType="oneTimeCode" autoCapitalize="characters" maxLength={40} {...entry} />;

/** A field that is emptied the moment it is sent: a password and a code are never kept. */
function useSent(send: (value: string) => Promise<void>) {
  const [value, onChangeText] = useState('');
  return { value, onChangeText, submit: () => { onChangeText(''); void send(value); } };
}

/** `/`: the app opens here, shows a signed-in person their own page, and leads everybody else to their step. */
export function EntryScreen() {
  const { account, state } = useAccount();
  const to = SCREENS[state.step];
  if (to !== '/') return <Redirect href={to} />;
  if (state.step === 'signed_in') return <MemberScreen kept={state.kept} signOut={() => void account.signOut()} />;
  if (state.step === 'opening') return <AccountPage key="opening" title={OWN.opening} loads testID="screen-opening" />;
  return <AccountPage key="waiting" title={OWN.not_read} testID="screen-entry">
    <Button label="Try again" testID="try-again" disabled={state.doing !== null} onPress={() => void account.tryAgain()} />
    {state.step === 'unread' ? <Button label="Sign in" testID="sign-in-instead" secondary disabled={state.doing !== null} onPress={() => account.signInInstead()} />
      : <Button label="Sign out" testID="sign-out" secondary onPress={() => void account.signOut()} />}
  </AccountPage>;
}

/** `/account`: before an account the welcome and how it works, for whoever has just started the app, and then sign-up and sign-in. */
export function DetailsScreen() {
  const { state } = useAccount();
  return state.welcome === 'welcome' ? <Welcome key="welcome" /> : state.welcome ? <HowItWorks key="how" /> : <Details key="details" />;
}
/** The logo is the one form that the app has (OD-107). */
function Welcome() {
  const { account, state } = useAccount();
  return <Page testID="screen-welcome" footer={<>
    {state.leaving && <Standing words={LEAVING[state.leaving]} testID="account-leaving" />}
    <View style={styles.group}><ScreenTitle>{BEFORE.welcome}</ScreenTitle><Text style={styles.body}>{BEFORE.welcome_text}</Text></View>
    <Button label={BEFORE.get_started} testID="get-started" onPress={() => account.getStarted()} />
    <Button label={BEFORE.sign_in} testID="go-sign-in" secondary onPress={() => account.enter('sign_in')} />
  </>}>
    <View style={styles.headerRow}><Logo /></View>
  </Page>;
}
function HowItWorks() {
  const { account, state } = useAccount();
  return <Page testID="screen-how-it-works" footer={<Ways onBack={() => { account.back(); }} onGo={() => account.enter('create')} />}>
    <View style={styles.headerRow}><Logo /></View>
    <View style={styles.group}><ScreenTitle>{BEFORE.how}</ScreenTitle>{BEFORE.how_text.map(line => <Text key={line} style={styles.body}>{line}</Text>)}</View>
    {state.leaving && <Standing words={LEAVING[state.leaving]} testID="account-leaving" />}
  </Page>;
}
function Details() {
  const { account, state } = useAccount(), busy = state.doing !== null;
  // Somebody who was signed in a moment ago, has just saved a password or is known to have an account comes to sign in.
  const [mode, setMode] = useState<'create' | 'sign_in'>(state.notice || account.known ? 'sign_in' : 'create');
  const [email, setEmail] = useState(state.address);
  const create = mode === 'create';
  const password = useSent(value => create ? account.signUp(email, value) : account.signIn(email, value));
  return <AccountPage title="Start with a little trust." testID="screen-account">
    {state.leaving && <Standing words={LEAVING[state.leaving]} testID="account-leaving" />}
    <Text style={styles.body}>{create ? 'Create your account with an email address and a password.' : 'Sign in with your email address and password.'}</Text>
    <View style={styles.group}>
      <Choice label="Create an account" selected={create} onPress={() => setMode('create')} disabled={busy} testID="mode-create" />
      <Choice label="Sign in" selected={!create} onPress={() => setMode('sign_in')} disabled={busy} testID="mode-sign-in" />
    </View>
    <EmailField known={!create} value={email} onChangeText={setEmail} editable={!busy} />
    <PasswordField fresh={create} value={password.value} onChangeText={password.onChangeText} editable={!busy} onSubmitEditing={password.submit} />
    <Button label={create ? 'Create account' : 'Sign in'} testID="submit" disabled={busy} onPress={password.submit} />
    <Button label="Recover access" testID="recover" secondary disabled={busy} onPress={() => account.recover(email)} />
  </AccountPage>;
}

/** `/verify`: the mailed code, and the way to a new one, which comes by signing in again. */
export function VerifyScreen() {
  const { state } = useAccount();
  return state.step === 'verify_again' ? <NewCode key="again" /> : <ConfirmAddress key="code" />;
}
function ConfirmAddress() {
  const { account, state } = useAccount(), busy = state.doing !== null, code = useSent(value => account.confirm(value));
  return <AccountPage title="Check your address." testID="screen-verify">
    <Text style={styles.body}>Glow sent a message to your email address. Open it to confirm the address is yours.</Text>
    <CodeField value={code.value} onChangeText={code.onChangeText} editable={!busy} onSubmitEditing={code.submit} />
    <Button label="Confirm address" testID="submit" disabled={busy} onPress={code.submit} />
    <Button label="Send the message again" testID="ask-again" secondary disabled={busy} onPress={() => account.askAgain()} />
    <Button label="Go back" testID="leave" secondary disabled={busy} onPress={() => void account.leave()} />
  </AccountPage>;
}
function NewCode() {
  const { account, state } = useAccount(), busy = state.doing !== null;
  const [email, setEmail] = useState(state.address), password = useSent(value => account.signIn(email, value));
  return <AccountPage title="Check your address." testID="screen-verify-again">
    <Text style={styles.body}>Enter your password. If your address is not confirmed yet, Glow will send the message again with a new code.</Text>
    <EmailField known value={email} onChangeText={setEmail} editable={!busy} />
    <PasswordField value={password.value} onChangeText={password.onChangeText} editable={!busy} onSubmitEditing={password.submit} />
    <Button label="Send the message again" testID="submit" disabled={busy} onPress={password.submit} />
    {account.waitsForCode && <Button label="Enter the code" testID="have-code" secondary disabled={busy} onPress={() => account.haveCode()} />}
    <Button label="Go back" testID="leave" secondary disabled={busy} onPress={() => void account.leave()} />
  </AccountPage>;
}

/** `/recovery`: the address, and then the code that was mailed to it. It says the same whoever has an account. */
export function RecoveryScreen() {
  const { state } = useAccount();
  return state.step === 'recover_code' ? <RecoveryCode key="code" /> : <AskRecovery key="address" />;
}
function AskRecovery() {
  const { account, state } = useAccount(), busy = state.doing !== null, [email, setEmail] = useState(state.address);
  const send = () => void account.askRecovery(email);
  return <AccountPage title="Find your way back." testID="screen-recovery">
    <Text style={styles.body}>Enter your email address. If it belongs to an account, Glow will send a message with the next steps.</Text>
    <EmailField known value={email} onChangeText={setEmail} editable={!busy} onSubmitEditing={send} />
    <Button label="Send recovery message" testID="submit" disabled={busy} onPress={send} />
    <Button label="Cancel" testID="leave" secondary disabled={busy} onPress={() => void account.leave()} />
  </AccountPage>;
}
function RecoveryCode() {
  const { account, state } = useAccount(), busy = state.doing !== null, code = useSent(value => account.checkCode(value));
  return <AccountPage title="Find your way back." testID="screen-recovery-code">
    <Text style={styles.body}>If the address belongs to an account, Glow sent it a message with a code. The code works for three minutes.</Text>
    <CodeField value={code.value} onChangeText={code.onChangeText} editable={!busy} onSubmitEditing={code.submit} />
    <Button label="Check the code" testID="submit" disabled={busy} onPress={code.submit} />
    <Button label="Send a new message" testID="ask-again" secondary disabled={busy} onPress={() => void account.recoverAgain()} />
    <Button label="Cancel" testID="leave" secondary disabled={busy} onPress={() => void account.leave()} />
  </AccountPage>;
}

/** `/reset-password`: open only while a code that was found right waits for the new password. */
export function NewPasswordScreen() {
  const { account, state } = useAccount(), busy = state.doing !== null, password = useSent(value => account.savePassword(value));
  return <AccountPage title="Choose a new password." small testID="screen-reset-password">
    <Text style={styles.body}>After you save it, sign in with your new password.</Text>
    <PasswordField fresh label="New password" value={password.value} onChangeText={password.onChangeText} editable={!busy} onSubmitEditing={password.submit} />
    <Button label="Save new password" testID="submit" disabled={busy} onPress={password.submit} />
    <Button label="Cancel" testID="leave" secondary disabled={busy} onPress={() => void account.leave()} />
  </AccountPage>;
}
