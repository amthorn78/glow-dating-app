import { useCallback, useEffect, useRef, type ComponentProps, type PropsWithChildren, type ReactNode } from 'react';
import { useFocusEffect } from 'expo-router';
import { AccessibilityInfo, KeyboardAvoidingView, Modal, Platform, ScrollView, StyleSheet, View, type HostInstance, type TextInputProps } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import type { DevelopmentProfile } from '../contracts/recommendations';
import { theme } from '../theme/tokens';
import { Pressable, Text, TextInput } from './primitives';
import { Icon, LightField, Logo, Tick } from './vectors';

const { color, type, space, radius, size, border, opacity } = theme;

/** `footer` stands at the bottom of the screen, where a thumb reaches it, and under the rest once that fills the screen. `below` stands under what scrolls, in a bar that is always in view: it takes at most three quarters of the room that the page has, which an open keyboard makes less, and a part of it that can shrink gives way (AC2's brief, D17). */
export function Page({ children, footer, below, testID }: PropsWithChildren<{ footer?: ReactNode; below?: ReactNode; testID?: string }>) {
  return <SafeAreaView style={styles.safe} testID={testID}><KeyboardAvoidingView style={styles.flex}
    behavior={Platform.OS === 'ios' ? 'padding' : 'height'}>
    {/* RNWeb dismisses on programmatic scroll too; preserve browser input focus. */}
    <ScrollView keyboardShouldPersistTaps="handled" keyboardDismissMode={Platform.OS === 'web' ? 'none' : 'on-drag'} contentContainerStyle={footer ? [styles.page, styles.tall] : styles.page}>{children}{footer && <View style={styles.footer}>{footer}</View>}</ScrollView>
    {below && <View style={styles.bar} testID="bar"><View style={styles.below}>{below}</View></View>}
  </KeyboardAvoidingView></SafeAreaView>;
}

const NON_TEXT_INPUT_TYPES = new Set(['button', 'checkbox', 'color', 'file', 'hidden', 'image', 'radio', 'range', 'reset', 'submit']);

/** A shown text field that currently has keyboard focus, so a person may be entering text. */
function enteringText(element: Element | null): boolean {
  if (!(element instanceof HTMLElement) || element.getClientRects().length === 0) return false;
  if (element instanceof HTMLInputElement) return !NON_TEXT_INPUT_TYPES.has(element.type);
  return element instanceof HTMLTextAreaElement || element.isContentEditable;
}

export function focusText(node: HostInstance | null) {
  if (!node) return;
  if (Platform.OS === 'web') {
    // React Native Web exposes its host element through the ref. Keep DOM-only
    // focus behavior here; native TextProps has no tabIndex in a clean checkout.
    if (typeof HTMLElement !== 'undefined' && node instanceof HTMLElement) {
      // Callers focus a frame after a screen or message appears. A person may
      // already be in a field by then; taking focus loses or erases their entry.
      if (enteringText(document.activeElement)) return;
      node.tabIndex = -1;
      node.focus();
    }
  } else AccessibilityInfo.sendAccessibilityEvent(node, 'focus');
}

export function BrandHeader() {
  return <View style={styles.headerRow}><Logo /><Text style={styles.eyebrow}>A LITTLE MORE CONNECTION</Text></View>;
}

/** An error, a piece of news or something that is done, told apart by its kind: its icon says nothing that the words do not. */
export function StatusText({ kind, style, ...props }: ComponentProps<typeof Text> & { kind: 'error' | 'information' | 'success' }) {
  return <View style={styles.statusRow}><Icon name={kind === 'success' ? 'done' : kind} tone={kind === 'error' ? 'danger' : kind === 'success' ? 'success' : 'secondary'} />
    <Text {...props} style={[kind === 'error' ? styles.error : styles.body, style, styles.flex]} /></View>;
}

/** The brand's two smaller sizes of a page's title: a word that would not fit across a small phone at large text gets one in which it does. */
export type TitleSize = 'title' | 'heading';
export function ScreenTitle({ children, size }: { children: string; size?: TitleSize }) {
  const ref = useRef<HostInstance>(null);
  useFocusEffect(useCallback(() => {
    const frame = requestAnimationFrame(() => focusText(ref.current));
    return () => cancelAnimationFrame(frame);
  }, []));
  return <Text ref={ref} style={size === 'title' ? styles.sheetTitle : size === 'heading' ? styles.subtitle : styles.title} accessibilityRole="header" accessible>{children}</Text>;
}

export function Feedback({ error, message, busy }: { error: string | null; message: string | null; busy: boolean }) {
  const ref = useRef<HostInstance>(null);
  useEffect(() => {
    if (!error) return;
    const frame = requestAnimationFrame(() => focusText(ref.current));
    return () => cancelAnimationFrame(frame);
  }, [error]);
  if (!error && !message && !busy) return null;
  return <View style={styles.notice} accessibilityLiveRegion="polite" testID="feedback">
    {busy && <Text style={styles.body} accessibilityRole="progressbar">Working on this fixture…</Text>}
    {error && <StatusText kind="error" ref={ref} accessible accessibilityRole="alert">{error}</StatusText>}
    {!error && message && <StatusText kind="information">{message}</StatusText>}
  </View>;
}

export function Field({ label, hint, ...props }: TextInputProps & { label: string; hint?: string }) {
  // Android fills behind selected words with this colour as it is, so there it is one that the words are checked on.
  return <View style={styles.fieldGroup}>
    <Text style={styles.fieldLabel}>{label}</Text>
    {hint && <Text style={styles.hint}>{hint}</Text>}
    <TextInput accessibilityLabel={label} accessibilityHint={hint} autoCorrect={false} autoCapitalize="none"
      placeholderTextColor={color.text.hint} selectionColor={Platform.OS === 'android' ? color.bg.raised : color.line.control} selectionHandleColor={color.text.primary} cursorColor={color.text.primary} style={styles.input} {...props} />
  </View>;
}

/** `edged` is the brand's present drawing, with a stronger edge on the one that is selected (interface standard, 6.1). */
export function Choice({ label, selected, onPress, disabled = false, edged = false, testID }: {
  label: string; selected: boolean; onPress: () => void; disabled?: boolean; edged?: boolean; testID?: string;
}) {
  return <Pressable accessibilityRole="radio" accessibilityLabel={label} accessibilityState={{ selected, checked: selected, disabled }} aria-checked={selected}
    testID={testID} disabled={disabled} onPress={onPress} style={[styles.choice, selected && styles.choiceSelected, edged && styles.edged, edged && selected && styles.edgedOn]}>
    <View style={[styles.mark, styles.radio, selected && styles.markOn]} aria-hidden>{selected && <View style={styles.dot} />}</View>
    <Text style={edged ? styles.edgedText : styles.choiceText}>{label}</Text>
  </Pressable>;
}

/** One thing that is on or off. The spoken label may be shorter than the text beside the mark. */
export function Checkbox({ text, line, label = line ? `${text}: ${line}` : text, checked, onPress, disabled = false, edged = false, testID }: {
  text: string; /** Under the text, for what this one means beside the others. */ line?: string; label?: string; checked: boolean; onPress: () => void; disabled?: boolean; edged?: boolean; testID?: string;
}) {
  return <Pressable accessibilityRole="checkbox" accessibilityLabel={label} accessibilityState={{ checked, disabled }} aria-checked={checked}
    testID={testID} disabled={disabled} onPress={onPress} style={[styles.choice, checked && styles.choiceSelected, edged && styles.edged, edged && checked && styles.edgedOn]}>
    <View style={[styles.mark, styles.box, checked && styles.markOn, checked && styles.boxOn]} aria-hidden>{checked && <Tick />}</View>
    {line ? <View style={styles.flex}><Text style={styles.fieldLabel}>{text}</Text><Text style={styles.small}>{line}</Text></View> : <Text style={edged ? styles.edgedText : styles.choiceText}>{text}</Text>}
  </Pressable>;
}

/** On or off, with a line that says what the present position means (interface standard, 6.1). */
export function Switch({ label, line, on, onPress, disabled = false, testID }: { label: string; line: string; on: boolean; onPress: () => void; disabled?: boolean; testID?: string }) {
  return <Pressable accessibilityRole="switch" accessibilityLabel={label} accessibilityHint={line} accessibilityState={{ checked: on, disabled }} aria-checked={on} testID={testID} disabled={disabled} onPress={onPress} style={({ pressed }) => [styles.notice, styles.switchRow, disabled && styles.disabled, pressed && styles.pressed]}>
    <View style={styles.switchWords}><Text style={styles.fieldLabel}>{label}</Text><Text style={styles.small}>{line}</Text></View>
    <View style={[styles.track, on && styles.trackOn]} aria-hidden><View style={[styles.knob, on && styles.knobOn]} /></View>
  </Pressable>;
}

/** `waiting` says what is in progress in the label's place, and takes no press. */
export function Button({ label, spoken = label, onPress, secondary = false, destructive = false, disabled = false, waiting, hint, testID }: {
  label: string; /** What a screen reader hears, where that has to say more. */ spoken?: string; onPress?: () => void; secondary?: boolean; /** The secondary shape with the text in the colour of danger: always in a sheet that says what follows (interface standard, 6.1). */ destructive?: boolean; disabled?: boolean; waiting?: string; hint?: string; testID?: string;
}) {
  if (waiting) return <Pressable testID={testID} accessibilityRole="button" accessibilityLabel={waiting} accessibilityState={{ disabled: true, busy: true }} disabled
    style={[styles.button, styles.waiting, (secondary || destructive) && styles.secondary, styles.pressed]}>
    <Icon name="clock" tone={destructive ? 'danger' : secondary ? 'primary' : 'onPrimary'} />
    <Text style={[styles.buttonText, styles.shrinks, secondary && styles.secondaryText, destructive && styles.destructiveText]}>{waiting}</Text>
  </Pressable>;
  return <Pressable testID={testID} accessibilityRole="button" accessibilityLabel={spoken} accessibilityHint={hint}
    accessibilityState={{ disabled }} disabled={disabled} onPress={onPress}
    style={({ pressed }) => [styles.button, (secondary || destructive) && styles.secondary, disabled && styles.disabled, pressed && styles.pressed]}>
    <Text style={[styles.buttonText, secondary && styles.secondaryText, destructive && styles.destructiveText]}>{label}</Text>
  </Pressable>;
}

/**
 * A decision that needs an explanation, over the page: a title, what follows from it, and its buttons (interface standard, 6.1).
 * It holds the focus while it is open, and Android's own back button closes it.
 */
export function Sheet({ title, quiet = false, open, onClose, testID, children }: PropsWithChildren<{ title: string; /** A smaller title, for one with a word that would not fit across a small phone at large text. */ quiet?: boolean; open: boolean; onClose: () => void; testID?: string }>) {
  const ref = useRef<HostInstance>(null);
  // The focus goes to its title, once the sheet has taken it from the page.
  const arrived = () => { requestAnimationFrame(() => focusText(ref.current)); };
  return <Modal visible={open} transparent animationType="none" onRequestClose={onClose} onShow={arrived}>
    <View style={styles.behind}>
      <View style={[StyleSheet.absoluteFill, styles.dimmed]} />
      <SafeAreaView edges={['bottom', 'left', 'right']} style={styles.sheet} testID={testID}>
        <ScrollView keyboardShouldPersistTaps="handled" contentContainerStyle={styles.sheetBody}>
          <Text ref={ref} style={quiet ? styles.subtitle : styles.sheetTitle} accessibilityRole="header" accessible>{title}</Text>
          {children}
        </ScrollView>
      </SafeAreaView>
    </View>
  </Modal>;
}

export function PreviewNotice() {
  return <View style={[styles.notice, styles.statusRow]}>
    <Icon name="information" tone="secondary" />
    <View style={[styles.flex, styles.noticeWords]}>
      <Text style={styles.eyebrow}>DEVELOPMENT PREVIEW</Text>
      <Text style={styles.noticeText}>Fictional people and interactions. No live compatibility or messaging.</Text>
    </View>
  </View>;
}

export function ProfileCard({ profile }: { profile: DevelopmentProfile }) {
  return <View style={styles.card}>
    <View style={styles.portrait} accessibilityElementsHidden importantForAccessibility="no-hide-descendants">
      <View style={styles.portraitField}>
        <LightField />
        <View style={styles.chip}><Text style={styles.initial}>{profile.display_name.slice(0, 1)}</Text></View>
      </View>
      <Text style={styles.portraitLabel}>FICTIONAL PROFILE</Text>
    </View>
    <View style={styles.cardBody}>
      <Text style={styles.cardTitle} accessibilityRole="header">{profile.display_name}, {profile.age}</Text>
      <Text style={styles.body}>{profile.summary}</Text>
      <View style={styles.pending}>
        <Text style={styles.pendingTitle}>Compatibility pending</Text>
        <Text style={styles.small}>No Human Design result has been calculated.</Text>
      </View>
    </View>
  </View>;
}

export const styles = StyleSheet.create({
  flex: { flex: 1 },
  fieldGroup: { gap: space[2] },
  fieldLabel: { ...type.label, color: color.text.primary },
  input: { ...type.body, color: color.text.primary, backgroundColor: color.bg.surface, borderColor: color.line.control, borderWidth: border.width, borderRadius: radius.control, paddingVertical: space[3], paddingHorizontal: space[4], minHeight: size.input },
  error: { ...type.body, color: color.status.danger },
  choice: { minHeight: size.touchMin, flexDirection: 'row', alignItems: 'center', gap: space[3], borderWidth: border.width, borderColor: color.line.control, padding: space[3], borderRadius: radius.control },
  choiceSelected: { backgroundColor: color.bg.raised },
  choiceText: { ...type.body, color: color.text.primary, flex: 1 },
  mark: { width: space[5], height: space[5], borderWidth: border.focus, borderColor: color.line.control, alignItems: 'center', justifyContent: 'center' },
  markOn: { borderColor: color.text.primary },
  radio: { borderRadius: radius.pill },
  dot: { width: space[2], height: space[2], borderRadius: radius.pill, backgroundColor: color.text.primary },
  box: { borderRadius: space[1] },
  boxOn: { backgroundColor: color.text.primary },
  safe: { flex: 1, backgroundColor: color.bg.base },
  page: { padding: space[6], paddingBottom: space[10], gap: space[6], width: '100%', maxWidth: size.contentMax, alignSelf: 'center' },
  headerRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: space[2] },
  eyebrow: { ...type.eyebrow, color: color.text.hint },
  title: { ...type.display, color: color.text.primary },
  subtitle: { ...type.heading, color: color.text.primary },
  body: { ...type.body, color: color.text.secondary },
  small: { ...type.small, color: color.text.secondary },
  hint: { ...type.small, color: color.text.hint },
  notice: { backgroundColor: color.bg.surface, padding: space[4], gap: space[2], borderRadius: radius.panel, borderWidth: border.width, borderColor: color.line.subtle },
  noticeWords: { gap: space[1] },
  statusRow: { flexDirection: 'row', alignItems: 'flex-start', gap: space[3] },
  noticeText: { ...type.small, color: color.text.primary },
  card: { backgroundColor: color.bg.surface, borderRadius: radius.card, overflow: 'hidden', borderWidth: border.width, borderColor: color.line.subtle },
  portrait: { gap: space[3] },
  portraitField: { minHeight: size.touchMin * 4.5, alignItems: 'center', justifyContent: 'center', overflow: 'hidden' },
  chip: { minWidth: size.touchMin + space[5], minHeight: size.touchMin + space[5], padding: space[3], borderRadius: radius.pill, borderWidth: border.width, borderColor: color.line.subtle, backgroundColor: color.bg.surface, alignItems: 'center', justifyContent: 'center' },
  initial: { ...type.title, color: color.text.primary },
  portraitLabel: { ...type.eyebrow, color: color.text.hint, paddingHorizontal: space[5] },
  cardBody: { padding: space[5], paddingTop: space[3], gap: space[3] },
  cardTitle: { ...type.title, color: color.text.primary },
  pending: { borderTopWidth: border.width, borderTopColor: color.line.subtle, paddingTop: space[4], gap: space[1], marginTop: space[1] },
  pendingTitle: { ...type.label, color: color.text.primary },
  button: { minHeight: size.button, paddingVertical: space[3], paddingHorizontal: space[5], alignItems: 'center', justifyContent: 'center', backgroundColor: color.action.primary.bg, borderRadius: radius.button },
  buttonText: { ...type.label, color: color.action.primary.text, textAlign: 'center' },
  secondary: { backgroundColor: color.action.secondary.bg, borderWidth: border.width, borderColor: color.action.secondary.border },
  secondaryText: { color: color.action.secondary.text },
  destructiveText: { color: color.status.danger },
  disabled: { opacity: opacity.disabled },
  pressed: { opacity: opacity.pressed },
  group: { gap: space[3] },
  tall: { flexGrow: 1 },
  footer: { marginTop: 'auto', gap: space[3] },
  // The page scrolls behind it: its own colour, and a line above it (interface standard, SU-9). The room is the page's, and not the window's (DM-145, CF4).
  bar: { maxHeight: '75%', backgroundColor: color.bg.base, borderTopWidth: border.width, borderTopColor: color.line.subtle },
  below: { flexShrink: 1, paddingHorizontal: space[6], paddingVertical: space[3], width: '100%', maxWidth: size.contentMax, alignSelf: 'center' },
  shrinks: { flexShrink: 1 },
  waiting: { flexDirection: 'row', gap: space[2] },
  // The stronger edge takes its point from the padding, so that nothing moves as the choice does.
  edged: { gap: space[2], padding: space[3] - border.width, paddingRight: space[2] - border.width, backgroundColor: color.bg.surface },
  edgedOn: { padding: space[3] - border.focus, paddingRight: space[2] - border.focus, borderWidth: border.focus, borderColor: color.text.primary, backgroundColor: color.bg.raised },
  // A word that is wider than the choice breaks inside it, and does not leave it.
  edgedText: { ...type.label, color: color.text.primary, flex: 1, minWidth: 0 },
  switchRow: { flexDirection: 'row', alignItems: 'center', gap: space[3] },
  switchWords: { flex: 1, minWidth: 0, gap: space[1] },
  track: { width: size.touchMin, height: space[8] - space[1], padding: space[1], borderRadius: radius.pill, borderWidth: border.width, borderColor: color.line.control, backgroundColor: color.bg.raised, justifyContent: 'center' },
  trackOn: { backgroundColor: color.action.primary.bg, borderColor: color.action.primary.bg },
  knob: { width: space[5], height: space[5], borderRadius: radius.pill, backgroundColor: color.text.secondary },
  knobOn: { alignSelf: 'flex-end', backgroundColor: color.action.primary.text },
  behind: { flex: 1, justifyContent: 'flex-end' },
  dimmed: { backgroundColor: color.bg.base, opacity: opacity.pressed },
  sheet: { maxHeight: '100%', width: '100%', maxWidth: size.contentMax, alignSelf: 'center', backgroundColor: color.bg.raised, borderTopLeftRadius: radius.card, borderTopRightRadius: radius.card },
  sheetBody: { padding: space[6], paddingBottom: space[8], gap: space[3] },
  sheetTitle: { ...type.title, color: color.text.primary },
});
