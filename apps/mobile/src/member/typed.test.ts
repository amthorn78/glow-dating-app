import assert from 'node:assert/strict';
import test from 'node:test';
import { ageOf, readAge, readDate, readTime, sayDate, sayMoment, sayTime } from './typed.ts';

const NOW = Date.UTC(2026, 11, 27, 12);
test('a date is read in the forms that people write, and said back in words that read as the same date', () => {
  for (const typed of ['March 14, 1992', 'march 14 1992', ' Mar. 14,1992 ', 'Mar 14th, 1992', '14 March 1992', '14th of March 1992', '3/14/1992', '03-14-1992', '14/3/1992', '1992-03-14', '1992/3/14', '3 14 1992']) assert.deepEqual(readDate(typed), { kind: 'read', value: '1992-03-14' }, typed);
  // Where both could be the month, the first one is, and the words show it before anything goes out.
  assert.deepEqual(readDate('3/4/1992'), { kind: 'read', value: '1992-03-04' }); assert.equal(sayDate('1992-03-04'), 'March 4, 1992');
  for (let day = Date.UTC(1995, 11, 25); day < Date.UTC(1997, 0, 5); day += 86_400_000) { const date = new Date(day).toISOString().slice(0, 10); assert.deepEqual(readDate(sayDate(date)), { kind: 'read', value: date }); }
});
test('a day that no calendar has is told from what is no date, and nothing from both', () => {
  for (const typed of ['February 30, 1994', '2/29/1995', '13/13/1994', 'June 31 1990', '1994-00-10', 'March 0, 1994', '1/1/0000']) assert.deepEqual(readDate(typed), { kind: 'no_such' }, typed);
  for (const typed of ['March', 'March 14', '3/14/92', 'Marhc 14, 1992', 'Ma 14, 1992', '14.3', 'yesterday', '1992']) assert.deepEqual(readDate(typed), { kind: 'unclear' }, typed);
  for (const typed of ['', '  ']) assert.deepEqual([readDate(typed), readTime(typed)], [{ kind: 'nothing' }, { kind: 'nothing' }]);
});
test('the age is the one on the server\'s day, a birthday today included, and a date that has not come has none', () => {
  assert.deepEqual(['1992-03-14', '2008-12-27', '2008-12-28', '2026-12-27', '2026-12-28', '1996-02-29'].map(date => ageOf(date, NOW)), [34, 18, 17, 0, null, 30]);
  assert.equal(ageOf('2008-12-28', Date.UTC(2026, 11, 28, 0, 0, 1)), 18);
});
test('a time is read with AM or PM, or on the clock of 24 hours, and said back with one of the two', () => {
  const rows: [string, string, string][] = [['6:40 AM', '06:40:00', '6:40 AM'], ['6:40pm', '18:40:00', '6:40 PM'], ['6.40 p.m.', '18:40:00', '6:40 PM'], ['6 am', '06:00:00', '6:00 AM'], ['18:40', '18:40:00', '6:40 PM'], ['6:40', '06:40:00', '6:40 AM'], ['23:47:11', '23:47:11', '11:47:11 PM'], ['12:05 am', '00:05:00', '12:05 AM'], ['12:05 PM', '12:05:00', '12:05 PM'], ['0:05', '00:05:00', '12:05 AM']];
  for (const [typed, value, said] of rows) assert.deepEqual([readTime(typed), sayTime(value), readTime(said)], [{ kind: 'read', value }, said, { kind: 'read', value }], typed);
  for (const typed of ['6', '24:00', '13:00 PM', '0:10 AM', '6:60', '6:4', 'noon-ish', '6:40:61']) assert.deepEqual(readTime(typed), { kind: 'unclear' }, typed);
});
test('a moment of the server\'s is said in the phone\'s own time', () => {
  const at = new Date('2027-01-26T10:00:00Z'), hour = at.getHours();
  assert.equal(sayMoment('2027-01-26T10:00:00Z'), `January ${at.getDate()}, 2027, ${hour % 12 || 12}:${String(at.getMinutes()).padStart(2, '0')} ${hour < 12 ? 'AM' : 'PM'}`);
});
test('an age is one that the contract has, or none', () => {
  assert.deepEqual(['', ' ', '18', '150', '17', '151', '30.5', 'x', '-20'].map(readAge), [null, null, 18, 150, undefined, undefined, undefined, undefined, undefined]);
});
