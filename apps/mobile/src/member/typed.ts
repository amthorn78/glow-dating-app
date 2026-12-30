/**
 * What a person types, and how it is said back in words. A date and a time are text, since the app has no package
 * for either: whatever is typed is shown as the app understood it before it goes out (AC2's brief, D9 and D10).
 * Nothing here judges a date but for whether the calendar has it: whether it is one that Glow takes, the server says.
 */
const MONTHS = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];
const two = (n: number | string) => String(n).padStart(2, '0');
const monthOf = (word: string) => word.length < 3 ? 0 : MONTHS.findIndex(name => name.toLowerCase().startsWith(word.toLowerCase())) + 1;

/** Nothing, something that is no date or no time, a day that no calendar has, or what it is in the contract's form. */
export type Read = Readonly<{ kind: 'nothing' | 'unclear' | 'no_such' } | { kind: 'read'; value: string }>;

/** "March 14, 1992", "14 March 1992", "3/14/1992" with the month first, or "1992-03-14". The year has four digits. */
export function readDate(typed: string): Read {
  const text = typed.trim().replace(/[\s,]+/g, ' ');
  if (!text) return { kind: 'nothing' };
  const words = /^([a-z]+)\.? (\d{1,2})(?:st|nd|rd|th)? (\d{4})$/i.exec(text), turned = /^(\d{1,2})(?:st|nd|rd|th)?(?: of)? ([a-z]+)\.? (\d{4})$/i.exec(text);
  const numbers = /^(\d{1,2})[-/. ](\d{1,2})[-/. ](\d{4})$/.exec(text), whole = /^(\d{4})[-/. ](\d{1,2})[-/. ](\d{1,2})$/.exec(text);
  let parts: readonly [year: string, month: number, day: number] | null = null;
  if (words) parts = [words[3]!, monthOf(words[1]!), Number(words[2])];
  else if (turned) parts = [turned[3]!, monthOf(turned[2]!), Number(turned[1])];
  else if (whole) parts = [whole[1]!, Number(whole[2]), Number(whole[3])];
  else if (numbers) { const [, first, second, year] = numbers; parts = Number(first) > 12 && Number(second) <= 12 ? [year!, Number(second), Number(first)] : [year!, Number(first), Number(second)]; }
  if (!parts || ((words || turned) && parts[1] === 0)) return { kind: 'unclear' };
  const value = `${parts[0]}-${two(parts[1])}-${two(parts[2])}`, at = new Date(`${value}T00:00:00Z`);
  return parts[0] !== '0000' && !Number.isNaN(at.getTime()) && at.toISOString().slice(0, 10) === value ? { kind: 'read', value } : { kind: 'no_such' };
}
/** "March 14, 1992". */
export function sayDate(date: string): string { const [year, month, day] = date.split('-'); return `${MONTHS[Number(month) - 1]} ${Number(day)}, ${year}`; }
/** The age that a date makes on the server's day, which is UTC's, or null for one that has not come yet. */
export function ageOf(date: string, now: number): number | null {
  const today = new Date(now).toISOString().slice(0, 10);
  return date > today ? null : Number(today.slice(0, 4)) - Number(date.slice(0, 4)) - (today.slice(5) < date.slice(5) ? 1 : 0);
}

/** "6:40 AM", "6.40 pm", "6 am", "18:40" or "18:40:30". Without AM or PM it is the clock of 24 hours, and is said back with one of the two. */
export function readTime(typed: string): Read {
  const text = typed.trim();
  if (!text) return { kind: 'nothing' };
  const found = /^(\d{1,2})(?:[:.](\d{2}))?(?:[:.](\d{2}))?\s*(?:([ap])\.?\s?m\.?)?$/i.exec(text);
  if (!found) return { kind: 'unclear' };
  const [, hour, minute, second = '00', half] = found, typedHour = Number(hour);
  if (Number(minute ?? 0) > 59 || Number(second) > 59 || (half ? typedHour < 1 || typedHour > 12 : typedHour > 23 || minute === undefined)) return { kind: 'unclear' };
  return { kind: 'read', value: `${two(half ? typedHour % 12 + (half.toLowerCase() === 'p' ? 12 : 0) : typedHour)}:${minute ?? '00'}:${second}` };
}
/** "6:40 AM", and the seconds only where there are any. */
export function sayTime(time: string): string {
  const [hour, minute, second] = time.split(':');
  return `${Number(hour) % 12 || 12}:${minute}${second === '00' ? '' : `:${second}`} ${Number(hour) < 12 ? 'AM' : 'PM'}`;
}
/** A moment of the server's from which something is possible, in the phone's own time (OD-64; BD-24): "January 26, 2027, 5:00 AM". The minute is rounded up, so that it is never too early. */
export function sayMoment(moment: string): string {
  const at = new Date(Math.ceil(new Date(moment).getTime() / 60_000) * 60_000);
  return `${MONTHS[at.getMonth()]} ${at.getDate()}, ${at.getFullYear()}, ${sayTime(`${two(at.getHours())}:${two(at.getMinutes())}:00`)}`;
}

/** An age as it was typed: null for none, which is any age, and undefined for what is no age that the contract has. */
export function readAge(typed: string): number | null | undefined {
  const text = typed.trim();
  if (!text) return null;
  return /^\d{1,3}$/.test(text) && Number(text) >= 18 && Number(text) <= 150 ? Number(text) : undefined;
}
