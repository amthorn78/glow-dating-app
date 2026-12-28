import { ALL, FIELDS, isPrivate, privateConsentHolds, type Field, type Held } from './held.ts';

/** Why the server would refuse a save of the "show me" sets, by the set that stands in the way. */
export type InTheWay = Readonly<{ field: Field; why: 'not_narrowable' | 'retired_value' | 'consent'; values: readonly string[] }>;
export type Sets = Readonly<Record<Field, readonly string[]>>;

/** The four sets as the server gave them, in its own form. */
export const heldSets = ({ preferences }: Held): Sets | null => {
  const sets = Object.fromEntries((preferences?.selections ?? []).map(({ dimension, accepted_option_ids }) => [dimension, accepted_option_ids]));
  return FIELDS.every(field => Array.isArray(sets[field])) ? sets as Record<string, readonly string[]> as Sets : null;
};
/** A set in one order always: the server keeps the one that a phone sends, and no order of it is another choice. */
export const anyOrder = (values: readonly string[]): readonly string[] => [...values].sort();
const same = (one: readonly string[], two: readonly string[]) => anyOrder(one).join('\n') === anyOrder(two).join('\n');

/**
 * The sets that the server would refuse, before anything is sent (D12). A save carries all four, and the
 * refusal names none: `invalid_request` for a field that may no longer be narrowed or a value that has
 * been retired, `forbidden` for a private field narrowed without the consent to its present text. A
 * "looking for" set that is exactly the member's own answers is always taken (SV2-S, D4).
 */
export function inTheWay(sets: Sets, held: Held): readonly InTheWay[] {
  const { catalog, fields } = held;
  if (!catalog) return [];
  return FIELDS.flatMap((field): InTheWay[] => {
    const values = sets[field], own = fields?.[field].value_ids ?? [];
    if ((values.length === 1 && values[0] === ALL) || (field === 'looking_for' && own.length > 0 && same(values, own))) return [];
    const live = catalog[field].values.map(({ id }) => id), gone = values.filter(value => !live.includes(value));
    return [
      ...(!catalog[field].narrowable ? [{ field, why: 'not_narrowable', values }] as const : gone.length > 0 ? [{ field, why: 'retired_value', values: gone }] as const : []),
      ...(isPrivate(field) && !privateConsentHolds(held) ? [{ field, why: 'consent', values }] as const : []),
    ];
  });
}
