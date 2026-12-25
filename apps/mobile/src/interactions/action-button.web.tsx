import type { CSSProperties } from 'react';
import { useStandIn } from '../components/primitives';
import { theme } from '../theme/tokens';
import type { ActionButtonProps } from './action-button';

const { action, focus } = theme.color, { label } = theme.type;
const look: CSSProperties = {
  minHeight: theme.size.button, padding: `${theme.space[3]}px ${theme.space[5]}px`, borderRadius: theme.radius.button, borderStyle: 'solid',
  ...label, lineHeight: `${label.lineHeight}px`, textAlign: 'center', overflowWrap: 'anywhere',
  outlineColor: focus.ring, outlineWidth: theme.border.focus, outlineOffset: theme.border.focus,
};

/** Retain keyboard focus during a delayed submission. The store also rejects
 * duplicate commands; disabled presentation is never command authority. */
export function ActionButton({ label: text, testID, disabled, onPress, secondary = false }: ActionButtonProps) {
  const { bg, text: ink } = secondary ? action.secondary : action.primary;
  return <button type="button" data-testid={testID} aria-label={text} aria-disabled={disabled}
    onClick={() => { if (!disabled) onPress(); }}
    style={{ ...look, borderWidth: secondary ? theme.border.width : 0, borderColor: secondary ? action.secondary.border : bg,
      backgroundColor: bg, color: ink, ...useStandIn(label), opacity: disabled ? theme.opacity.disabled : 1,
      cursor: disabled ? 'default' : 'pointer' }}>{text}</button>;
}
