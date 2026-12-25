import { useCallback, useEffect, useRef, type ComponentProps, type PropsWithChildren } from 'react';
import { useFocusEffect } from 'expo-router';
import { AccessibilityInfo, KeyboardAvoidingView, Platform, ScrollView, StyleSheet, View, type HostInstance, type TextInputProps } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import type { DevelopmentProfile } from '../contracts/recommendations';
import { theme } from '../theme/tokens';
import { Pressable, Text, TextInput } from './primitives';
import { Icon, LightField, Logo } from './vectors';

const { color, type, space, radius, size, border, opacity } = theme;

export function Page({ children, testID }: PropsWithChildren<{ testID?: string }>) {
  return <SafeAreaView style={styles.safe} testID={testID}><KeyboardAvoidingView style={styles.flex}
    behavior={Platform.OS === 'ios' ? 'padding' : 'height'}>
    {/* RNWeb dismisses on programmatic scroll too; preserve browser input focus. */}
    <ScrollView keyboardShouldPersistTaps="handled" keyboardDismissMode={Platform.OS === 'web' ? 'none' : 'on-drag'} contentContainerStyle={styles.page}>{children}</ScrollView>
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

/** An error or a piece of news: its icon says nothing that the words do not. */
export function StatusText({ kind, style, ...props }: ComponentProps<typeof Text> & { kind: 'error' | 'information' }) {
  return <View style={styles.statusRow}><Icon name={kind} tone={kind === 'error' ? 'danger' : 'secondary'} />
    <Text {...props} style={[kind === 'error' ? styles.error : styles.body, style, styles.flex]} /></View>;
}

export function ScreenTitle({ children }: { children: string }) {
  const ref = useRef<HostInstance>(null);
  useFocusEffect(useCallback(() => {
    const frame = requestAnimationFrame(() => focusText(ref.current));
    return () => cancelAnimationFrame(frame);
  }, []));
  return <Text ref={ref} style={styles.title} accessibilityRole="header" accessible>{children}</Text>;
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
  return <View style={styles.fieldGroup}>
    <Text style={styles.fieldLabel}>{label}</Text>
    {hint && <Text style={styles.hint}>{hint}</Text>}
    <TextInput accessibilityLabel={label} accessibilityHint={hint} autoCorrect={false} autoCapitalize="none"
      placeholderTextColor={color.text.hint} selectionColor={color.line.control} cursorColor={color.text.primary} style={styles.input} {...props} />
  </View>;
}

export function Choice({ label, selected, onPress, disabled = false, testID }: {
  label: string; selected: boolean; onPress: () => void; disabled?: boolean; testID?: string;
}) {
  return <Pressable accessibilityRole="radio" accessibilityLabel={label} accessibilityState={{ selected, checked: selected, disabled }} aria-checked={selected}
    testID={testID} disabled={disabled} onPress={onPress} style={[styles.choice, selected && styles.choiceSelected]}>
    <View style={[styles.mark, styles.radio, selected && styles.markOn]} aria-hidden>{selected && <View style={styles.dot} />}</View>
    <Text style={styles.choiceText}>{label}</Text>
  </Pressable>;
}

/** One thing that is on or off. The spoken label may be shorter than the text beside the mark. */
export function Checkbox({ text, label = text, checked, onPress, disabled = false, testID }: {
  text: string; label?: string; checked: boolean; onPress: () => void; disabled?: boolean; testID?: string;
}) {
  return <Pressable accessibilityRole="checkbox" accessibilityLabel={label} accessibilityState={{ checked, disabled }} aria-checked={checked}
    testID={testID} disabled={disabled} onPress={onPress} style={[styles.choice, checked && styles.choiceSelected]}>
    <View style={[styles.mark, styles.box, checked && styles.markOn, checked && styles.boxOn]} aria-hidden>{checked && <View style={styles.tick} />}</View>
    <Text style={styles.choiceText}>{text}</Text>
  </Pressable>;
}

export function Button({ label, onPress, secondary = false, disabled = false, hint, testID }: {
  label: string; onPress?: () => void; secondary?: boolean; disabled?: boolean; hint?: string; testID?: string;
}) {
  return <Pressable testID={testID} accessibilityRole="button" accessibilityLabel={label} accessibilityHint={hint}
    accessibilityState={{ disabled }} disabled={disabled} onPress={onPress}
    style={({ pressed }) => [styles.button, secondary && styles.secondary, disabled && styles.disabled, pressed && styles.pressed]}>
    <Text style={[styles.buttonText, secondary && styles.secondaryText]}>{label}</Text>
  </Pressable>;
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
  tick: { width: space[2], height: space[3], marginTop: -border.focus, borderRightWidth: border.focus, borderBottomWidth: border.focus, borderColor: color.bg.base, transform: [{ rotate: '45deg' }] },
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
  disabled: { opacity: opacity.disabled },
  pressed: { opacity: opacity.pressed },
  group: { gap: space[3] },
});
