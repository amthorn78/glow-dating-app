import type { SecureStore } from './vault.ts';

/**
 * What stands in for the phone's secure storage on the web, which is the test harness alone. It is in
 * memory, so a reload signs out: nothing is ever written to a browser's own storage. The platform's
 * file ending chooses it, so no phone's bundle holds it.
 */
const inThisPageOnly = new Map<string, string>();
export const secureStore: SecureStore = {
  read: async name => inThisPageOnly.get(name) ?? null,
  write: async (name, value) => { inThisPageOnly.set(name, value); },
  remove: async name => { inThisPageOnly.delete(name); },
};
