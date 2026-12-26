import type * as Package from 'expo-secure-store';
import type { SecureStore } from './vault.ts';

type Used = Pick<typeof Package, 'getItemAsync' | 'setItemAsync' | 'deleteItemAsync' | 'WHEN_UNLOCKED_THIS_DEVICE_ONLY'>;

/**
 * The phone's secure storage behind the app's interface. Each write asks an iPhone to open the entry
 * only while it is unlocked and to leave it out of any other phone's backup: the package's default
 * lets it move, and an entry that is written over without it keeps the setting it had. The package
 * has no such setting for Android, where its config plugin keeps the entries out of the backup.
 */
export const phoneStore = (secure: Used): SecureStore => ({
  read: name => secure.getItemAsync(name),
  write: (name, value) => secure.setItemAsync(name, value, { keychainAccessible: secure.WHEN_UNLOCKED_THIS_DEVICE_ONLY }),
  remove: name => secure.deleteItemAsync(name),
});
