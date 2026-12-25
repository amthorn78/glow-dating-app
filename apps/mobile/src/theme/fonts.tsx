import { createContext, useContext, useEffect, useState, type PropsWithChildren } from 'react';
import { loadAsync } from 'expo-font';
import interfaceRegular from '../../assets/fonts/DMSans_400Regular.ttf';
import interfaceSemiBold from '../../assets/fonts/DMSans_600SemiBold.ttf';
import interfaceBold from '../../assets/fonts/DMSans_700Bold.ttf';
import brandExtraBold from '../../assets/fonts/Nunito_800ExtraBold.ttf';
import type { FontFamily } from './type';

/** Files of the app itself, never an address: nothing here fetches a font from anywhere else. */
const FILES: Readonly<Record<FontFamily, number>> = {
  'Nunito-800': brandExtraBold, 'DMSans-400': interfaceRegular, 'DMSans-600': interfaceSemiBold, 'DMSans-700': interfaceBold,
};

const LoadedFonts = createContext<ReadonlySet<string>>(new Set());
export const useLoadedFonts = () => useContext(LoadedFonts);

/**
 * Loads the four faces beside the screens and never in front of them. Each face is taken up when
 * it has loaded; one that is late, or never comes, leaves the phone's font in its place.
 */
export function FontProvider({ children }: PropsWithChildren) {
  const [loaded, setLoaded] = useState<ReadonlySet<string>>(() => new Set());
  useEffect(() => {
    let mounted = true;
    for (const [family, file] of Object.entries(FILES)) {
      loadAsync({ [family]: file }).then(() => { if (mounted) setLoaded(current => new Set(current).add(family)); }, () => undefined);
    }
    return () => { mounted = false; };
  }, []);
  return <LoadedFonts.Provider value={loaded}>{children}</LoadedFonts.Provider>;
}
