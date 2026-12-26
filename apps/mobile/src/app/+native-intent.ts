import { linkDestination } from '../account/routes.ts';
import { isServerMode } from '../config/development.ts';
import { sanitizeDestination } from '../onboarding/routes.ts';

/** Native ingress accepts fixed screen destinations only, and in `server` mode none. Account state is checked by the layout. */
export function redirectSystemPath({ path }: { path: string; initial: boolean }): string {
  return isServerMode() ? linkDestination() : sanitizeDestination(path);
}
