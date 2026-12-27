import type { AccountState } from './account.ts';

/**
 * Every line that these screens say back. The titles, labels and fixed text are on the screens
 * themselves. No text of the sign-in service's ever reaches a screen: its codes choose from these,
 * and a code that is not known here has one line of its own (AC1's brief, D10).
 */
export const NOTICES = {
  // -- account entry, and any step
  no_answer: ['error', 'Glow did not answer. Check your connection, then try again.'],
  fault: ['error', 'Something went wrong on our side. Wait a few minutes, then try again.'],
  not_accepted: ['error', 'Glow could not take that. Check what you entered, then try again.'],
  /** The limit can be ten seconds after a message, which the app no longer knows after a restart, or minutes. */
  wait: ['error', 'There were too many tries. Wait a moment, then try again. It can take a few minutes.'],
  wait_a_moment: ['error', 'Glow sent a message to this address a moment ago. Wait a few seconds, then try again.'],
  address_missing: ['error', 'Enter your email address.'],
  address_wrong: ['error', 'That is not a whole email address. Check it, then try again.'],
  password_missing: ['error', 'Enter a password.'],
  password_short: ['error', 'That password is too short. Use at least ten characters.'],
  password_common: ['error', 'Many people use that password. Choose another one.'],
  password_numbers: ['error', 'That password is all numbers. Add some letters.'],
  password_similar: ['error', 'That password is close to your email address. Choose another one.'],
  /** Never that the password is wrong: a right one can meet the same answer. */
  not_signed_in: ['error', 'Glow could not sign you in. Check your email address and password, then try again.'],
  sign_in_again: ['error', 'Your sign-in has ended. Sign in again to go on.'],
  signed_out: ['information', 'You are signed out.'],
  password_saved: ['information', 'Your new password is saved. Sign in with it now.'],
  // -- a mailed code
  code_missing: ['error', 'Enter the code from the message.'],
  code_wrong: ['error', 'That code did not work. Check the message, then enter the code again.'],
  /** Also after a code that worked and a sign-in that did not: the password then signs in, and no new code comes. */
  code_over: ['error', 'That code is used up or has run out. Enter your password to go on. If Glow still needs a code, it sends you a new one.'],
  code_unsure: ['error', 'Something went wrong on our side. Try the code again, or get a new one.'],
  code_over_recovery: ['error', 'That code no longer works. Send for a new one below.'],
  new_code: ['information', 'Glow sent you a new code. Only the newest one works.'],
  password_late: ['error', 'The time to save a password ran out. Send for a new code below. If you just saved a password, try to sign in with it.'],
  password_unsure: ['error', 'Glow cannot tell if your new password was saved. Check your connection, then save it again.'],
  // -- the app opens
  unread: ['error', 'Glow could not read your sign-in on this device. Unlock the device and try again, or sign in.'],
  cannot_reach: ['error', 'Glow did not answer. Your sign-in is still on this device. Check your connection, then try again.'],
  cannot_open: ['error', 'Something went wrong on our side. Your sign-in is still on this device. Wait a few minutes, then try again.'],
} as const satisfies Record<string, readonly ['error' | 'information', string]>;
export type NoticeKey = keyof typeof NOTICES;

/** The sign-in service's codes that a person can do something about. */
const CODES: Readonly<Record<string, NoticeKey>> = {
  incorrect_code: 'code_wrong',
  email_password_mismatch: 'not_signed_in',
  too_many_login_attempts: 'wait',
  invalid: 'address_wrong',
  password_too_short: 'password_short',
  password_too_common: 'password_common',
  password_entirely_numeric: 'password_numbers',
  password_too_similar: 'password_similar',
};
/** One thing at a time: the first code that has words, or the one line for those that have none. */
export const noticeForCodes = (codes: readonly string[]): NoticeKey => codes.map(code => Object.hasOwn(CODES, code) ? CODES[code] : undefined).find(key => key !== undefined) ?? 'not_accepted';

/** The two pages before an account (AC2's brief, D14): the brand's words, from its copy drafts, section 5. */
export const BEFORE = {
  welcome: 'A little more\nconnection.', welcome_text: 'Glow shows how two people tend to feel together, in plain words. No scores. No pressure.', get_started: 'Get started', sign_in: 'Sign in',
  how: 'Built on\nHuman Design.', how_text: ['Glow uses Human Design, a system based on your birth date, time and place.', 'It works in the background. You will not see charts or types.', 'It is a perspective, not a prediction.'],
} as const;

/** What the app says while it waits. */
export const DOING: Readonly<Record<NonNullable<AccountState['doing']>, string>> = {
  reaching: 'Opening Glow.', signing_up: 'Creating your account.', signing_in: 'Signing you in.', confirming: 'Checking your code.',
  asking: 'Sending your message.', checking: 'Checking your code.', saving: 'Saving your new password.',
};
/** What account entry says of an earlier sign-out that has not finished. */
export const LEAVING: Readonly<Record<NonNullable<AccountState['leaving']>, string>> = {
  waiting: 'You are signed out on this device. Glow could not finish that yet, and will try again by itself.',
  unsaved: 'You are signed out for now, but this device could not store that. Keep Glow open until this message goes away.',
};
/** What each page of a signed-in person says when secure storage refused the sign-in. */
export const NOT_KEPT = 'This device could not store your sign-in. When Glow closes, you will need to sign in again.';
