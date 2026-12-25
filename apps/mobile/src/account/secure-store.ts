import * as SecureStore from 'expo-secure-store';
import { phoneStore } from './phone-store.ts';

export const secureStore = phoneStore(SecureStore);
