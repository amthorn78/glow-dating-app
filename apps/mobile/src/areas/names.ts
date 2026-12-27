import { AREAS } from './list.ts';

/** What a person reads: the server's name without the statistician's ending, which all 925 differ without (DM-132). */
export const shownName = (name: string): string => name.replace(/ (?:Metro|Micro) Area$/, '');

/** The names of the states, by the two letters that an area's own name holds. */
const STATES: Readonly<Record<string, string>> = {
  AK: 'Alaska', AL: 'Alabama', AR: 'Arkansas', AZ: 'Arizona', CA: 'California', CO: 'Colorado', CT: 'Connecticut', DC: 'District of Columbia', DE: 'Delaware', FL: 'Florida', GA: 'Georgia', HI: 'Hawaii', IA: 'Iowa',
  ID: 'Idaho', IL: 'Illinois', IN: 'Indiana', KS: 'Kansas', KY: 'Kentucky', LA: 'Louisiana', MA: 'Massachusetts', MD: 'Maryland', ME: 'Maine', MI: 'Michigan', MN: 'Minnesota', MO: 'Missouri', MS: 'Mississippi',
  MT: 'Montana', NC: 'North Carolina', ND: 'North Dakota', NE: 'Nebraska', NH: 'New Hampshire', NJ: 'New Jersey', NM: 'New Mexico', NV: 'Nevada', NY: 'New York', OH: 'Ohio', OK: 'Oklahoma', OR: 'Oregon',
  PA: 'Pennsylvania', RI: 'Rhode Island', SC: 'South Carolina', SD: 'South Dakota', TN: 'Tennessee', TX: 'Texas', UT: 'Utah', VA: 'Virginia', VT: 'Vermont', WA: 'Washington', WI: 'Wisconsin', WV: 'West Virginia', WY: 'Wyoming',
};
export const statesOf = (shown: string): readonly string[] => shown.slice(shown.lastIndexOf(', ') + 2).split('-').map(letters => STATES[letters] ?? '');

/** Small letters, with none of their accents: "Cañon City" is found by "canon", and the other way round. */
const plain = (text: string) => text.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase();
const words = (text: string) => plain(text).split(/[^a-z0-9]+/).filter(Boolean);

export type Area = Readonly<{ id: string; name: string }>;
type Entry = Area & { words: readonly string[]; whole: string };
let entries: readonly Entry[] | null = null;
/** Made with the first search, since a member needs it once. */
const all = () => entries ??= AREAS.map(([id, name]) => { const shown = shownName(name), text = `${shown} ${statesOf(shown).join(' ')}`; return { id, name: shown, words: words(text), whole: words(text).join(' ') }; });

/**
 * The areas that fit what was typed, by the name as it is shown and its states' names. Each word that was typed has
 * to begin one of theirs, and an area whose name begins so comes first. Only where none fits is a part within a word enough.
 */
export function findAreas(typed: string): readonly Area[] {
  const asked = words(typed), begins = asked.join(' ');
  if (asked.length === 0) return [];
  const fit = all().filter(entry => asked.every(part => entry.words.some(word => word.startsWith(part))));
  const found = fit.length > 0 ? fit : all().filter(({ whole }) => asked.every(part => whole.includes(part)));
  return [...found.filter(({ whole }) => whole.startsWith(begins)), ...found.filter(({ whole }) => !whole.startsWith(begins))].map(({ id, name }) => ({ id, name }));
}
