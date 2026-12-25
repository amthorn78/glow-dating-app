import { useState, type ComponentProps } from 'react';
import { Platform, Pressable as NativePressable, StyleSheet, Text as NativeText, TextInput as NativeTextInput, type PressableStateCallbackType, type StyleProp, type ViewStyle } from 'react-native';
import { useLoadedFonts } from '../theme/fonts';
import { theme } from '../theme/tokens';
import { flatFace, standIn } from '../theme/type';

/**
 * What the chat screen takes from React Native, beside the text of this module, in one import: its
 * display rule's test (`src/chat/display-rule.test.ts`) edits that one line, and plants a `FlatList` in it.
 */
export { FlatList, KeyboardAvoidingView, Platform, ScrollView, StyleSheet, View } from 'react-native';
export type { HostInstance, LayoutChangeEvent, NativeScrollEvent, NativeSyntheticEvent } from 'react-native';

const web = Platform.OS === 'web';

/** For an element of the browser's own: what stands in for a bundled face that is not there (yet); see `standIn`. */
export function useStandIn(style: ComponentProps<typeof NativeText>['style']) {
  return standIn(StyleSheet.flatten(style)?.fontFamily, useLoadedFonts(), web);
}

/** The style with its font or the stand-in: a list on the web, one flat object on a phone (see `flatFace`). */
function useFace(...style: ComponentProps<typeof NativeText>['style'][]) {
  const loaded = useLoadedFonts(), flat = StyleSheet.flatten(style) ?? {};
  return web ? [focus.browser, ...style, standIn(flat.fontFamily, loaded, true)] : flatFace(flat, loaded);
}

/** Every text of the app goes through here, so none depends on a font having loaded. */
export function Text(props: ComponentProps<typeof NativeText>) {
  return <NativeText {...props} style={useFace(props.style)} />;
}

/**
 * Keyboard and switch focus. A browser draws its own ring, on keyboard focus only, and takes the
 * colour and width from here; elsewhere the ring is drawn while the control holds focus.
 */
export function TextInput({ onFocus, onBlur, ...props }: ComponentProps<typeof NativeTextInput>) {
  const [focused, setFocused] = useState(false);
  return <NativeTextInput {...props} style={useFace(props.style, !web && focused && focus.ring)}
    onFocus={event => { setFocused(true); onFocus?.(event); }} onBlur={event => { setFocused(false); onBlur?.(event); }} />;
}

export function Pressable({ style, onFocus, onBlur, ...props }: ComponentProps<typeof NativePressable>) {
  const [focused, setFocused] = useState(false);
  const own = (state: PressableStateCallbackType): StyleProp<ViewStyle> => typeof style === 'function' ? style(state) : style;
  return <NativePressable {...props} style={state => [focus.browser, own(state), !web && focused && focus.ring]}
    onFocus={event => { setFocused(true); onFocus?.(event); }} onBlur={event => { setFocused(false); onBlur?.(event); }} />;
}

const ring = { outlineColor: theme.color.focus.ring, outlineWidth: theme.border.focus, outlineOffset: theme.border.focus } as const;
const focus = StyleSheet.create({ browser: web ? ring : {}, ring: { ...ring, outlineStyle: 'solid' } });
