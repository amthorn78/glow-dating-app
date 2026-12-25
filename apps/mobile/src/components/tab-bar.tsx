import { useState } from 'react';
import { StyleSheet, View } from 'react-native';
import { router, usePathname } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useOnboarding } from '../onboarding/context';
import { theme } from '../theme/tokens';
import { Pressable, Text } from './primitives';
import { sideBySide, tabOf, tabsFor, TABS, type Tab } from './tabs';
import { Icon } from './vectors';

/**
 * The bar under the one stack. Its form follows the measured labels and nothing else: they are laid
 * out once more, unseen and unheard, at their full width, so the measure is the same in both forms
 * and the bar can never go back and forth between them.
 */
export function TabBar() {
  const path = usePathname();
  const { state, store } = useOnboarding();
  const { bottom } = useSafeAreaInsets();
  const [width, setWidth] = useState(0);
  const [labels, setLabels] = useState<Partial<Record<Tab['name'], number>>>({});
  const here = tabOf(path);
  // As the entry screen does: onboarding publishes again after every profile change, once its own stage is current.
  const tabs = tabsFor(state, store.profiles.getSnapshot());
  if (!here || tabs.length === 0) return null;
  const row = sideBySide(tabs, width, labels, space[1]);
  return <View style={[styles.bar, { paddingBottom: space[2] + bottom }]} testID="tab-bar">
    <View style={[styles.tabs, row && styles.row]} accessibilityRole="tablist" onLayout={event => setWidth(event.nativeEvent.layout.width)}>
      {tabs.map(tab => {
        const selected = tab === here;
        // Back to the tab's first screen where it is open already, else in place of this one: tabs never pile up screens.
        return <Pressable key={tab.name} testID={`tab-${tab.name}`} accessibilityRole="tab" accessibilityLabel={tab.label}
          accessibilityState={{ selected }} aria-selected={selected} onPress={() => { if (path !== tab.first) router.dismissTo(tab.first); }}
          style={({ pressed }) => [styles.tab, row ? styles.tabInRow : styles.tabOnItsOwn, pressed && styles.pressed]}>
          <View style={[styles.icon, selected && styles.iconSelected]}><Icon name={tab.name} tone={selected ? 'primary' : 'secondary'} /></View>
          <Text style={[styles.label, selected && styles.labelSelected, !row && styles.labelOnItsOwn]}>{tab.label}</Text>
        </Pressable>;
      })}
    </View>
    <View style={styles.measure} aria-hidden><View style={styles.measureRow}>
      {TABS.map(({ name, label }) => <Text key={name} style={styles.label} testID={`tab-measure-${name}`}
        onLayout={event => { const next = event.nativeEvent.layout.width; setLabels(current => ({ ...current, [name]: next })); }}>{label}</Text>)}
    </View></View>
  </View>;
}

const { color, space, size, border, radius, opacity, type } = theme;
const styles = StyleSheet.create({
  bar: { backgroundColor: color.bg.surface, borderTopWidth: border.width, borderTopColor: color.line.subtle, paddingTop: space[1], paddingHorizontal: space[2] },
  tabs: { width: '100%', maxWidth: size.contentMax, alignSelf: 'center' },
  row: { flexDirection: 'row' },
  tab: { minHeight: size.touchMin + space[2], alignItems: 'center', paddingVertical: space[1], borderRadius: radius.control },
  tabInRow: { flex: 1, justifyContent: 'center', gap: space[1] },
  tabOnItsOwn: { flexDirection: 'row', gap: space[2] },
  pressed: { opacity: opacity.pressed },
  icon: { width: size.touchMin + space[4], height: space[8], borderRadius: radius.pill, alignItems: 'center', justifyContent: 'center' },
  iconSelected: { backgroundColor: color.bg.raised },
  label: { ...type.small, color: color.text.secondary },
  labelSelected: { color: color.text.primary },
  labelOnItsOwn: { flex: 1 },
  measure: { position: 'absolute', left: 0, top: 0, width: 0, height: 0, overflow: 'hidden', pointerEvents: 'none' },
  measureRow: { width: 4096, flexDirection: 'row', alignItems: 'flex-start' },
});
