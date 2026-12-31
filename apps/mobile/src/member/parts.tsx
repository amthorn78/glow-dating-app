import { useCallback, useRef, type PropsWithChildren, type ReactNode } from 'react';
import { useFocusEffect } from 'expo-router';
import { ScrollView, StyleSheet, View, type HostInstance, type TextInputProps } from 'react-native';
import { NOT_KEPT } from '../account/copy';
import { Pressable, Text, TextInput } from '../components/primitives';
import { Button, focusText, Page, ScreenTitle, StatusText, styles, type TitleSize } from '../components/ui';
import { Icon, Logo, type IconName } from '../components/vectors';
import { theme } from '../theme/tokens';
import { OWN, WORDS } from './copy';
import type { Said, Spot } from './way';

const { color, type, space, radius, border, size, opacity } = theme;
type Heard = (Said & { id?: number }) | null;

/** What was said takes the focus each time that it is said, as an error on account entry does. */
function useHeard(said: Heard) {
  const ref = useRef<HostInstance>(null), id = said?.id;
  useFocusEffect(useCallback(() => {
    if (id === undefined) return;
    const frame = requestAnimationFrame(() => focusText(ref.current));
    return () => cancelAnimationFrame(frame);
  }, [id]));
  return ref;
}
/** News in a part of its own, with the edge of its kind. */
export function Notice({ said, testID }: { said: Heard; testID?: string }) { return said && <Tells said={said} heard={said} testID={testID} />; }
/** The same for something that stands on the page by itself. It takes the focus only where a press has just led to it (`heard`). */
export function Tells({ said, heard, testID = 'said' }: { said: Pick<Said, 'kind' | 'text'>; heard: Heard; testID?: string }) {
  const ref = useHeard(heard);
  return <View style={[styles.notice, own.notice, said.kind === 'error' && own.wrong, said.kind === 'success' && own.right]} accessibilityLiveRegion="polite" testID={testID}>
    <StatusText kind={said.kind} ref={ref} accessible accessibilityRole={said.kind === 'error' ? 'alert' : undefined} style={own.said}>{said.text}</StatusText></View>;
}
/** A short line under the title, with its mark: who sees the profile, or what is being done. */
export function Line({ icon, children, testID }: { icon: IconName; children: string; testID?: string }) {
  return <View style={own.under} accessibilityLiveRegion="polite" testID={testID}><Icon name={icon} tone="secondary" /><Text style={[styles.small, styles.flex, own.beside]}>{children}</Text></View>;
}
/** Something that holds while the page stands. It takes no focus. */
export function Standing({ children, kind = 'information', testID }: { children: string; kind?: 'information' | 'error' | 'success'; testID?: string }) {
  return <View style={[styles.notice, own.notice]} testID={testID}><StatusText kind={kind} style={own.said}>{children}</StatusText></View>;
}
/** Something that could not load: it takes the focus each time that this has failed, as every other error does (F15). */
export function NotLoaded({ children, busy = false, testID = 'not-loaded' }: { children: string; busy?: boolean; testID?: string }) { const said = { kind: 'error', text: children } as const; return <Tells said={said} heard={busy ? null : { ...said, id: 0 }} testID={testID} />; }
/** A line under a field: a hint, or what was said of what stands in it, by its kind: only what is wrong looks and sounds like an error. */
export function Under({ children, wrong = false, said = null, testID }: { children?: string | null; wrong?: boolean; said?: Heard; testID?: string }) {
  const ref = useHeard(said), text = said?.text ?? children;
  if (!text) return null;
  if (!wrong && !said) return <Text style={styles.hint} testID={testID}>{text}</Text>;
  const error = said ? said.kind === 'error' : wrong;
  return <View style={own.under} accessibilityLiveRegion={error ? undefined : 'polite'} testID={testID}><Icon name={error ? 'error' : said?.kind === 'success' ? 'done' : 'information'} tone={error ? 'danger' : 'secondary'} /><Text ref={ref} accessible accessibilityRole={said && error ? 'alert' : undefined} style={[styles.hint, error ? own.underWrong : own.beside, styles.flex]}>{text}</Text></View>;
}

/** One line of text, with its label above, and below it the hint, what it was read as, and what is wrong with it. */
export function Entry({ label, hint, reads, said = null, icon, ...props }: TextInputProps & { label: string; hint?: string; reads?: { text: string; wrong: boolean } | null; said?: Heard; icon?: IconName }) {
  const bad = said?.kind === 'error' || reads?.wrong === true;
  return <View style={styles.fieldGroup}>
    <Text style={styles.fieldLabel}>{label}</Text>
    <View>
      <TextInput accessibilityLabel={label} accessibilityHint={hint} aria-invalid={bad} autoCorrect={false} autoCapitalize="none" autoComplete="off" placeholderTextColor={color.text.hint} selectionColor={color.line.control} cursorColor={color.text.primary}
        {...props} style={[styles.input, icon && own.withIcon, bad && own.wrong, props.editable === false && styles.disabled]} />
      {icon && <View style={own.inField} pointerEvents="none"><Icon name={icon} tone="secondary" /></View>}
    </View>
    {hint && !reads && <Under>{hint}</Under>}
    {!said && reads && <Under wrong={reads.wrong} testID={props.testID && `${props.testID}-reads`}>{reads.text}</Under>}
    {said && <Under said={said} testID="said" />}
  </View>;
}
/** A heading above a group of choices, with what is said about it under it. */
export function Group({ label, said = null, hint, children }: PropsWithChildren<{ label?: string; said?: Heard; hint?: string }>) {
  return <View style={styles.group} accessibilityLabel={label}>
    {label && <Text style={styles.fieldLabel}>{label}</Text>}
    {children}
    {hint && <Text style={styles.hint}>{hint}</Text>}
    {said && <Under said={said} testID="said" />}
  </View>;
}

/** A quiet way to another page, as wide as its words. */
export function Go({ label, onPress, onward = true, disabled = false, testID }: { label: string; onPress: () => void; onward?: boolean; disabled?: boolean; testID?: string }) {
  return <Pressable accessibilityRole="button" accessibilityLabel={label} accessibilityState={{ disabled }} disabled={disabled} testID={testID} onPress={onPress} style={({ pressed }) => [own.go, disabled && styles.disabled, pressed && styles.pressed]}>
    <Text style={[styles.fieldLabel, styles.shrinks]}>{label}</Text>{onward && <Icon name="onward" tone="secondary" />}
  </Pressable>;
}
/** The rows of one panel. */
export function Panel({ children, closed = false }: PropsWithChildren<{ closed?: boolean }>) { return <View style={[own.panel, closed && { opacity: opacity.disabled }]}>{children}</View>; }
/** A row that says its value, and opens where it has something to open. */
/** A row of the member's own page: a name and, under it, a line, with an arrow where it opens something, and a mark beside the line where Glow works on it. */
export function Entrance({ label, line, icon, done = false, first = false, onPress, disabled = false, testID }: { label: string; line?: string; icon?: IconName; /** Something was added here: a tick in the arrow's place. */ done?: boolean; first?: boolean; onPress?: () => void; disabled?: boolean; testID?: string }) {
  const inside = <><View style={own.entrance}><Text style={styles.fieldLabel}>{label}</Text>
    {line && <View style={own.line}>{icon && <Icon name={icon} tone="secondary" />}<Text style={[styles.small, styles.shrinks]}>{line}</Text></View>}</View>{onPress && <Icon name={done ? 'done' : 'onward'} tone="secondary" />}</>;
  const look = [own.row, own.whole, !first && own.later], spoken = line ? `${label}: ${line}` : label;
  if (!onPress) return <View style={look} testID={testID} accessible accessibilityLabel={spoken}>{inside}</View>;
  return <Pressable accessibilityRole="button" accessibilityLabel={spoken} accessibilityState={{ disabled }} disabled={disabled} testID={testID} onPress={onPress} style={({ pressed }) => [look, disabled && styles.disabled, pressed && styles.pressed]}>{inside}</Pressable>;
}
export function Row({ label, value, icon, first = false, onPress, disabled = false, testID }: { label: string; value: string; icon?: IconName; first?: boolean; onPress?: () => void; disabled?: boolean; testID?: string }) {
  const inside = <>
    <Text style={[styles.fieldLabel, own.rowLabel]}>{label}</Text>
    <View style={own.value}>{icon && <Icon name={icon} tone={icon === 'done' ? 'success' : 'secondary'} />}<Text style={[icon ? styles.small : styles.body, styles.shrinks]}>{value}</Text>{onPress && <Icon name="onward" tone="secondary" />}</View>
  </>, look = [own.row, !first && own.later];
  if (!onPress) return <View style={look} testID={testID} accessible accessibilityLabel={`${label}: ${value}`}>{inside}</View>;
  return <Pressable accessibilityRole="button" accessibilityLabel={`${label}: ${value}`} accessibilityState={{ disabled }} disabled={disabled} testID={testID} onPress={onPress} style={({ pressed }) => [look, pressed && styles.pressed]}>{inside}</Pressable>;
}
/** The server's own text of a consent, whole and never folded. */
export function ConsentText({ children }: { children: string }) {
  return <View style={[styles.notice, own.consent]} testID="consent-text"><Text style={styles.eyebrow}>{WORDS.your_consent}</Text><Text style={own.words}>{children}</Text></View>;
}
/** A thing that is held, as text. */
export function Fact({ label, children, testID }: { label: string; children: string; testID?: string }) { return <View style={own.fact}><Text style={styles.fieldLabel}>{label}</Text><Text style={own.words} testID={testID}>{children}</Text></View>; }

export type Frame = Readonly<{ kept: boolean; signOut: () => void }>;
/**
 * The frame of every page of a signed-in person: the logo, the step, the title, and its buttons at the bottom of the
 * screen. "Sign out" is there, last and quiet, and works also while something is being saved, but on a page with an arrow back: there it is on the member's own page.
 */
export function MemberPage({ name, step, title, lines = [], frame, said = null, aside, below, buttons, signOutFirst = false, wide = false, size, onBack, bare = false, children }: PropsWithChildren<{ name: string; step?: number; title: string; /** The page opened from the member's own page: an arrow back takes the place of the logo and of the step, and "Sign out" is on that page. */ onBack?: () => void; /** A smaller title, for one with a word that would not fit at large text. */ size?: TitleSize; /** The page has its own buttons, "Sign out" among them. */ bare?: boolean; lines?: readonly string[]; frame: Frame; said?: Heard; aside?: ReactNode; /** Under what scrolls, always in view. */ below?: ReactNode; buttons?: ReactNode; /** Signing out is the thing to do here. */ signOutFirst?: boolean; /** The title has a word that is wider than the column at large text. */ wide?: boolean }>) {
  return <Page testID={`screen-${name}`} below={below} footer={<>
    <Notice said={said} />
    {signOutFirst && <Button label={WORDS.sign_out} onPress={frame.signOut} testID="sign-out" />}
    {buttons}
    {aside}
    {!signOutFirst && !onBack && !bare && <Go label={WORDS.sign_out} onward={false} onPress={frame.signOut} testID="sign-out" />}
  </>}>
    {onBack ? <Pressable accessibilityRole="button" accessibilityLabel={WORDS.back} onPress={onBack} testID="back" style={({ pressed }) => [own.arrow, pressed && styles.pressed]}><Icon name="back" tone="primary" /></Pressable> : <View style={styles.headerRow}><Logo />{step !== undefined && <Text style={styles.small} testID="step">{WORDS.step(step)}</Text>}</View>}
    <View style={styles.group}><View style={wide && own.wide}><ScreenTitle size={size}>{title}</ScreenTitle></View>{lines.map(line => <Text key={line} style={styles.body}>{line}</Text>)}</View>
    {!frame.kept && <Standing testID="account-not-kept">{NOT_KEPT}</Standing>}
    {children}
  </Page>;
}
/** What stands in the bar under a page (`below`): its button, and above it all that is said there, in one part that scrolls by itself where it is longer than its room. So the button and the arrow back stay within reach at large text (D17). With nothing to say that part is not there. */
export function InBar({ said, button, children }: PropsWithChildren<{ said: Heard; button: ReactNode }>) {
  return <View style={[styles.group, styles.shrinks]}>
    {(said || children) && <ScrollView keyboardShouldPersistTaps="handled" style={own.above} contentContainerStyle={styles.group} testID="above"><Notice said={said} />{children}</ScrollView>}
    {button}
  </View>;
}
/** "Back" beside the one thing to do (SU-3). While it saves, that one says so, and nothing else on the page can be pressed (SU-5). */
export function Ways({ onBack, onGo, label = WORDS.go_on, busy = false, waiting = WORDS.saving, closed = false, testID = 'continue' }: { onBack?: (() => void) | null; onGo?: () => void; label?: string; busy?: boolean; waiting?: string; closed?: boolean; testID?: string }) {
  return <View style={own.ways}>
    {onBack && <View style={own.back}><Button label={WORDS.back} secondary disabled={busy} onPress={onBack} testID="back" /></View>}
    {onGo && <View style={own.on}><Button label={label} waiting={busy ? waiting : undefined} disabled={closed} onPress={onGo} testID={testID} /></View>}
  </View>;
}
/** What a page has in its place while it is read, and once that has failed. */
export function NotYet({ failed, choices = false, words, busy, quiet = false, onAgain }: { failed: boolean; choices?: boolean; /** The title says the same, and has the focus. */ quiet?: boolean; /** The page's own words for the two. */ words?: Readonly<{ loading: string; failed: string }>; busy: boolean; onAgain: () => void }) {
  if (!failed) return <View style={own.under} accessibilityLiveRegion="polite" testID="page-loading"><Icon name="clock" tone="secondary" /><Text accessibilityRole="progressbar" style={[styles.small, styles.flex]}>{words?.loading ?? (choices ? WORDS.loading_choices : OWN.loading)}</Text></View>;
  return <View style={styles.group} testID="page-not-loaded"><NotLoaded busy={busy || quiet}>{words?.failed ?? (choices ? WORDS.choices_not_loaded : OWN.not_loaded)}</NotLoaded><Button label={WORDS.try_again} waiting={busy ? WORDS.checking : undefined} secondary onPress={onAgain} testID="ask-again" /></View>;
}
/** The page of a consent cannot tell whether Glow still has it, and offers to ask: in the place of "You have agreed to this.", and of the page's general line (D17, 4). */
export function CannotTell({ busy, onAgain }: { busy: boolean; onAgain: () => void }) {
  return <View style={styles.group}><Tells said={{ kind: 'error', text: WORDS.consent_unknown }} heard={null} testID="unsure" /><Button label={WORDS.check_again} waiting={busy ? WORDS.checking : undefined} secondary onPress={onAgain} testID="check-again" /></View>;
}
/** What was said, if it is about this part of the page. */
export const at = (said: Heard, ...spots: Spot[]): Heard => said?.at && spots.includes(said.at) ? said : null;

const own = StyleSheet.create({
  notice: { borderColor: color.line.control },
  // At 320 points with text at 200% one word of such a title needs some of the page's own margin.
  wide: { marginRight: -space[6] },
  wrong: { borderColor: color.status.danger },
  right: { borderColor: color.status.success },
  said: { color: color.text.primary },
  under: { flexDirection: 'row', alignItems: 'flex-start', gap: space[2] },
  underWrong: { color: color.status.danger, paddingTop: border.focus },
  beside: { paddingTop: border.focus },
  withIcon: { paddingLeft: space[10] + space[2] },
  inField: { position: 'absolute', left: space[4], top: 0, bottom: 0, justifyContent: 'center' },
  // The mark stands on the edge of the column, as the logo does.
  arrow: { minHeight: size.touchMin, minWidth: size.touchMin, marginLeft: -space[2], alignItems: 'flex-start', justifyContent: 'center', alignSelf: 'flex-start' },
  go: { minHeight: size.touchMin, minWidth: size.touchMin, flexDirection: 'row', alignItems: 'center', alignSelf: 'flex-start', gap: space[2] },
  panel: { backgroundColor: color.bg.surface, borderRadius: radius.panel, borderWidth: border.width, borderColor: color.line.subtle },
  row: { minHeight: size.touchMin + space[3], paddingVertical: space[3], paddingHorizontal: space[4], flexDirection: 'row', flexWrap: 'wrap', alignItems: 'center', alignContent: 'center', justifyContent: 'space-between', columnGap: space[3], rowGap: space[1] },
  // The narrower gap leaves "Relationship" whole across the smallest phone with text at 200%.
  whole: { flexWrap: 'nowrap', columnGap: space[2] },
  entrance: { flex: 1, minWidth: 0, gap: space[1] },
  line: { flexDirection: 'row', alignItems: 'center', gap: space[2] },
  later: { borderTopWidth: border.width, borderTopColor: color.line.subtle },
  rowLabel: { flexShrink: 1 },
  value: { marginLeft: 'auto', flexDirection: 'row', alignItems: 'center', gap: space[2], flexShrink: 1 },
  consent: { padding: space[5] },
  words: { ...type.body, color: color.text.primary },
  fact: { gap: space[1] },
  above: { flexGrow: 0 },
  ways: { flexDirection: 'row', flexWrap: 'wrap', gap: space[3] },
  back: { flexGrow: 1, flexBasis: size.touchMin * 2 },
  on: { flexGrow: 3, flexBasis: size.touchMin * 4 },
});
