import { ActionButton } from '../interactions/action-button';
import type { NextPageButtonProps } from './next-page-button';

/** Keep keyboard focus on the browse control through loading and exhaustion.
 * Native disabled buttons blur on web. ARIA-disabled preserves discoverability;
 * every activation still passes the button's own check and the store's current-state guard.
 */
export function NextPageButton({ disabled, onPress }: NextPageButtonProps) {
  return <ActionButton label="Next page" testID="discovery-next" disabled={disabled} onPress={onPress} />;
}
