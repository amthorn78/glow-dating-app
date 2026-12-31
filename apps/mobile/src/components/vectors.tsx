import { useId } from 'react';
import { StyleSheet, View } from 'react-native';
import Svg, { Circle, Defs, G, Line, Path, RadialGradient, Rect, Stop } from 'react-native-svg';
import { theme } from '../theme/tokens';
import { logoShapes } from './logo-shapes';

const { text, status, band, bg, action } = theme.color;

/** Vectors of the icon set named in `assets/icons/LICENSE.txt`, on its grid of 24 with strokes of 2. */
const ICONS = {
  discover: <><Circle cx={12} cy={12} r={10} /><Path d="m16.24 7.76-1.804 5.411a2 2 0 0 1-1.265 1.265L7.76 16.24l1.804-5.411a2 2 0 0 1 1.265-1.265z" /></>,
  matches: <><Path d="M16 10a2 2 0 0 1-2 2H6.828a2 2 0 0 0-1.414.586l-2.202 2.202A.71.71 0 0 1 2 14.286V4a2 2 0 0 1 2-2h10a2 2 0 0 1 2 2z" />
    <Path d="M20 9a2 2 0 0 1 2 2v10.286a.71.71 0 0 1-1.212.502l-2.202-2.202A2 2 0 0 0 17.172 19H10a2 2 0 0 1-2-2v-1" /></>,
  you: <><Circle cx={12} cy={8} r={5} /><Path d="M20 21a8 8 0 0 0-16 0" /></>,
  error: <><Circle cx={12} cy={12} r={10} /><Line x1={12} x2={12} y1={8} y2={12} /><Line x1={12} x2={12.01} y1={16} y2={16} /></>,
  information: <><Circle cx={12} cy={12} r={10} /><Path d="M12 16v-4" /><Path d="M12 8h.01" /></>,
  done: <Path d="M20 6 9 17l-5-5" />,
  clock: <><Circle cx={12} cy={12} r={10} /><Path d="M12 6v6l4 2" /></>,
  onward: <Path d="m9 18 6-6-6-6" />,
  back: <Path d="m15 18-6-6 6-6" />,
  lock: <><Rect width={18} height={11} x={3} y={11} rx={2} ry={2} /><Path d="M7 11V7a5 5 0 0 1 10 0v4" /></>,
  search: <><Path d="m21 21-4.34-4.34" /><Circle cx={11} cy={11} r={8} /></>,
  add: <><Path d="M5 12h14" /><Path d="M12 5v14" /></>,
} as const;
export type IconName = keyof typeof ICONS;
const TONES = { primary: text.primary, secondary: text.secondary, danger: status.danger, success: status.success, onPrimary: action.primary.text } as const;

/** Always beside words that say the same, so a screen reader never hears it. */
export function Icon({ name, tone }: { name: IconName; tone: keyof typeof TONES }) {
  return <View aria-hidden style={styles.icon}>
    <Svg width={ICON} height={ICON} viewBox="0 0 24 24" fill="none" stroke={TONES[tone]} strokeWidth={2} strokeLinecap="round" strokeLinejoin="round">{ICONS[name]}</Svg>
  </View>;
}

/** The mark of a checkbox that is on, with the round ends of every other drawn line. */
export function Tick() {
  return <Svg width={theme.space[4]} height={theme.space[4]} viewBox="0 0 16 16" fill="none" stroke={bg.base} strokeWidth={2} strokeLinecap="round" strokeLinejoin="round">
    <Path d="M3 8.5 6.5 12 13 4.5" />
  </Svg>;
}

/** The logo in the header: one flat colour, never typed, and heard as the name. */
export function Logo() {
  const { ray, beams, tips, ring, word, viewBox } = logoShapes;
  const line = ([x1, y1, x2, y2]: readonly [number, number, number, number]) => <Line key={`${x1} ${y1}`} x1={x1} y1={y1} x2={x2} y2={y2} />;
  return <View accessible accessibilityRole="image" accessibilityLabel="Glow" style={styles.logo} testID="logo">
    <Svg width="100%" height="100%" viewBox={viewBox} fill="none">
      <G stroke={text.primary} strokeWidth={ray.stroke} strokeLinecap="round">
        {ray.angles.map(angle => <G key={angle} transform={`rotate(${angle} ${ray.centre} ${ray.centre})`}>{line(ray.line)}</G>)}
      </G>
      <G stroke={text.primary} strokeWidth={beams.stroke} strokeLinecap="butt">{beams.lines.map(line)}</G>
      <G stroke={text.primary} strokeWidth={tips.stroke} strokeLinecap="round">{tips.lines.map(line)}</G>
      <Circle cx={ring.centre} cy={ring.centre} r={ring.radius} stroke={text.primary} strokeWidth={ring.stroke} />
      <Path fill={text.primary} fillRule="nonzero" d={word} />
    </Svg>
  </View>;
}

const FIELD = [[0, band.glow, 0.5], [0.35, band.warm, 0.4], [0.6, band.open, 0.3], [0.8, band.cool, 0.2], [1, band.cool, 0]] as const;

/** The quiet field behind a portrait that is not there. It fills its parent, and no text sits on it. */
export function LightField() {
  // A browser looks an id up in the whole page, and an earlier card may be hidden.
  const id = `field${useId().replace(/[^a-z0-9]/gi, '')}`;
  return <View aria-hidden style={[StyleSheet.absoluteFill, styles.field]}>
    <Svg width="100%" height="100%" viewBox="0 0 100 100" preserveAspectRatio="none">
      <Defs><RadialGradient id={id} gradientUnits="userSpaceOnUse" cx={75} cy={10} r={110} fx={75} fy={10}>
        {FIELD.map(([offset, colour, strength]) => <Stop key={offset} offset={offset} stopColor={colour} stopOpacity={strength} />)}
      </RadialGradient></Defs>
      <Rect x={0} y={0} width={100} height={100} fill={`url(#${id})`} />
    </Svg>
  </View>;
}

const ICON = theme.space[6], LOGO = theme.space[8] + theme.space[1];
const styles = StyleSheet.create({
  icon: { width: ICON, height: ICON, flexShrink: 0 },
  logo: { height: LOGO, width: LOGO * logoShapes.width / logoShapes.height },
  field: { backgroundColor: bg.raised },
});
