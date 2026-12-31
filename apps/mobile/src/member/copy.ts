import { FIXTURE_MEDIA_POLICY } from '../media/policy.ts';
import type { Outcome } from './outcome.ts';
import type { Field } from './held.ts';

/**
 * Every line of the pages of sign-up and of those after it. `WORDS` are the brand's own, from its copy drafts and its
 * copy pass. `OWN` are written here in the same voice, where neither has one: each is listed for the brand in AC2-B's
 * record. Where a title breaks is the brand's drawing, or as near as its words allow. The lists, their labels, the names of areas and both consent texts are the server's.
 */
export const WORDS = {
  step: (n: number) => `Step ${n} of 7`,
  back: 'Back', go_on: 'Continue', saving: 'Saving.', sign_out: 'Sign out', try_again: 'Try again',
  not_saved: 'That did not save. Your answers are kept. Try again.',
  your_consent: 'Your consent', agree: 'I agree to this.', consent_missing: 'Your consent is not given yet. Read the text and tick the box to go on.',
  nothing_chosen: 'Nothing is chosen yet. Choose one to go on.',
  loading_choices: 'Loading the choices.', choices_not_loaded: 'The choices could not load. Nothing was lost. Try again.',
  // -- step 1
  adults: 'Glow is for adults.', adults_text: 'You must be 18 or older. Your birth date stays private.', birth_date: 'Birth date',
  makes: (age: number) => `That makes you ${age}. Check it before you go on.`, not_come: 'That date has not come yet. Check the year.',
  under_18: 'You need to be 18 or older to use it. Glow did not keep that date.', typed_wrong: 'If you typed it wrong, you can enter it again.', typed_wrong_counts: 'If you typed it wrong, you can enter it again. That uses a correction.', enter_again: 'Enter your date again',
  no_date: 'Glow cannot take another date here, because you have used your correction. Glow support can help with this.',
  consent: 'A clear start,\ntogether.', consent_text: 'Glow needs your consent before it can suggest people to you, and you to them.',
  consent_changed: 'The consent text has changed.', consent_changed_text: 'Read it, and tick the box if you agree. Glow can only show your profile with your consent.',
  consent_emptied: 'Your consent was taken back after you ticked the box, so the box is empty again. Tick it if you agree.',
  // -- step 2
  looking_for: 'What are you\nlooking for?', looking_for_text: 'Your answer sets who Glow puts first. You will see people who are looking for the same thing. You can change all of this later.',
  // -- step 3
  about_you: 'Your name\nand gender.', name: 'Name', name_shows: 'This shows on your profile.', gender: 'Gender', gender_hidden: 'This does not show on your profile. You can choose to show it later.',
  private: 'Two private\nquestions.', private_text: 'Answer both, one or neither. Your answers do not show on your profile.', once_you_agree: 'You can answer these once you agree.', leave_either: 'Leave either one open if you like.',
  orientation: 'Sexual orientation', relationship_status: 'Relationship status', not_answered: 'Not answered', skip: 'Skip this page', last_unknown: 'Glow cannot tell yet whether your last answer was saved.', last_not_saved: 'Your last answer was not saved.', looking_now: (kinds: string) => `You are looking for this now: ${kinds}.`, keep_answer: 'Keep this answer', leave_open: 'Leave it open',
  last_change: 'This is your last change for now.', again_from: (time: string) => `You can change this again from ${time}.`,
  // -- step 4
  whom: 'A little about\nwhat fits.', whom_text: 'These choices are private. Choose every option that fits. They are not shown on your profile. The people you are shown can tell that their profile fits your choices here.',
  both_ways: 'This works both ways. People outside your choices do not see you either.', genders: 'Genders', everyone: 'Everyone', ages: 'Ages', from: 'From', to: 'To', any_age: 'Any age',
  no_gender: 'No gender is chosen yet. Choose one, or Everyone, to go on.',
  // -- step 5
  birth: 'Your story\nstarts privately.', birth_text: 'Your birth date, time and place are private. Glow uses them to describe your connections. They never appear on your profile.',
  change_date: 'Change the date', birth_time: 'Birth time', birth_time_hint: 'As exact as you can, in local time.', finding: 'Finding your birth time', how_sure: 'How sure are you of the time?', exact: 'It is exact', about_right: 'It is about right',
  birth_place: 'Birth place', birth_place_hint: 'The city or town where you were born.', time_missing: 'The time is missing. Glow needs one to describe your connections.',
  check: 'Check your birth details.', correct_once: 'Once you save them, you can correct them one time yourself.', save_birth: 'Save birth details', keep_editing: 'Keep editing',
  unusable: 'Glow could not use\nyour birth details.', unusable_text: 'Check the time and the place. Adding the state or the country to the place can help.', once_more: 'Your time and\nplace, once more.', once_more_text: 'Your birth date changed, so Glow needs your birth time and place again.', again: 'Your birth details,\nonce more.', again_text: 'Glow could not finish checking them. Save the same ones again, or change them first.',
  date_takes: 'Changing the time or the place does not use a correction. Changing the date does.', date_stays_unusable: 'You have used your correction, so the date stays as it is. You can still change the time and the place.',
  free: 'Saving these does not use a correction.', one_left: 'You have 1 correction left.', date_stays: 'You have used your correction, so the date stays as it is.', used_check: 'You have used your correction. Saving these does not use a correction.',
  nothing_changed: 'Nothing has changed yet. Change the time or the place to try again.',
  new_date: 'Change your\nbirth date.', new_date_takes: 'This uses your one correction. A date under 18 ends the age check.', new_date_after: 'After this, only Glow support can change your date.', date_stays_support: 'You have used your correction, so the date stays as it is. Glow support can help with this.',
  birth_unchecked: 'Glow could not check your birth details just now. What you see can be from before.', birth_elsewhere: 'Your birth details were saved while this page was open.',
  time_help: 'Finding your\nbirth time.', time_help_text: 'Glow needs a birth time to describe your connections. A birth certificate usually shows it. A family member can often help.',
  // -- step 6
  area: 'Your home area.', area_text: 'An area can be large: a city and the places around it. Its name shows on your profile. If you live in none of them, choose the nearest.', city_or_state: 'City or state', area_hint: 'Type part of a name to see the areas that fit.',
  areas_fit: (n: number) => `${n} areas fit.`, areas_fit_many: (n: number) => `${n} areas fit. Type a city to see fewer.`, no_area_fits: 'No area fits that name.', no_area_fits_text: 'Check the spelling, or type your state and choose the nearest area.', no_area: 'No area is chosen yet. Choose one to go on.',
  // -- step 7
  photo: 'Add a photo.', photo_text: 'Each photo is checked before it appears. Only approved photos show on your profile.', photo_one: 'One is enough for now. You can add more later.', add_photo: 'Add a photo',
  uploading: 'Uploading', being_checked: 'Being checked', not_finished: 'Not finished', not_approved: 'Not approved', on_profile: 'On your profile', did_not_finish: 'That photo did not finish. Try again, or remove it and choose another.', was_not_approved: 'That photo was not approved. Choose another one.', remove_photo: 'Remove photo',
  // -- while Glow checks, and after
  checks: 'A few checks.', checks_text: 'Your profile shows to others by itself when these checks are done. You do not need to press anything.', long: 'This is taking\nlonger than usual.', long_text: 'You can close Glow. Your profile still shows by itself when the checks are done. Open Glow again to see where it stands.',
  your_birth: 'Your birth details', your_photo: 'Your photo', done: 'Done', check_now: 'Check now', checking: 'Checking.', not_checked: 'Glow could not check just now. Nothing was lost. Try again.',
  ready: 'Your profile is ready.', to_your_page: 'Go to your page',
  own: 'Your profile,\nat your pace.', shown: 'Others can see your profile.', paused: 'Your profile is paused. Glow is not showing it.',
  // -- the member's own page (the interface standard, 12; the copy drafts, 9 and 10)
  row_profile: 'Profile', row_photos: 'Photos', row_preferences: 'Preferences', help: 'Help and about', loading_page: 'Loading your page.', page_not_loaded: 'Your page could not load. Nothing changed. Try again.', check_again: 'Check again',
  pause: 'Pause profile', pause_title: 'Pause your profile?', pause_text: 'Glow stops showing your profile. Your matches stay and you can read your conversations, but nobody can send a new message. You can resume later.', keep_showing: 'Keep it showing',
  pausing: 'Pausing your profile.', pause_failed: 'That did not save. Your profile is still shown. Try again.', pause_asked: 'Glow has not answered yet. Checking whether your profile is paused.', pause_unknown: 'Glow cannot tell yet whether your profile is paused. Check again when you are connected.',
  resume: 'Resume profile', resuming: 'Resuming your profile.', resume_failed: 'That did not save. Your profile is still paused. Try again.', resume_photo: 'Your profile is still paused. It needs an approved photo before you can resume.',
  consent_changed_title: 'The consent text\nhas changed.',
  // -- the onboarding consent, and taking it back
  consent_yours: 'Your consent.', consent_yours_text: 'Glow can only show your profile with your consent. You can take it back at any time.', save_consent: 'Save consent', take_back: 'Take back consent', take_back_title: 'Take back your consent?', keep_consent: 'Keep my consent',
  stops_showing: 'Glow stops showing your profile. Your matches stay and you can read your conversations, but nobody can send a new message.', shows_not: 'Glow does not show your profile without your consent. Your matches stay and you can read your conversations, but nobody can send a new message.',
  stays_paused: 'Your profile is paused, and Glow is not showing it. Without your consent you cannot resume it. Your matches stay and you can read your conversations, but nobody can send a new message.', deletes_nothing: 'This deletes nothing. Glow keeps your answers, your photos and your birth details.',
  again_shows: 'If you agree again, your profile shows by itself when nothing else is missing.', again_paused: 'If you agree again, your profile stays paused until you resume it.', consent_stands: 'That did not save. Your consent still stands. Try again.', saved_unknown: 'Glow cannot tell yet whether that was saved. Try again.',
  consent_asked: 'Glow has not answered yet. Checking whether it has your consent.', consent_unknown: 'Glow cannot tell yet whether it has your consent. Check again when you are connected.',
  // -- photos
  photos: 'Your photos.', choose_another: 'You can choose another.', removing: 'Removing', remove_only: 'Remove your only shown photo?', remove_only_text: 'Your profile stops showing, and nobody can send new messages in your conversations, until another photo is approved.', keep_photo: 'Keep photo', photo_still: 'That did not save. Your photo is still here. Try again.', loading_photos: 'Loading your photos.', photos_not_loaded: 'Your photos could not load. Nothing changed. Try again.',
  // -- the profile, field by field
  profile: 'Your profile.', few_words: 'A few words about you', not_added: 'Not added', looking: 'Looking for', home_area: 'Home area', birth_details: 'Birth details', never_shown: 'Private. Never shown.', private_gone: 'Your consent is taken back. Glow removed your two private answers.',
  gender_title: 'Gender.', orientation_title: 'Sexual orientation.', own_words: 'In your own words', own_words_hint: 'Up to 40 characters. You can leave this empty.', show: 'Show on your profile', show_off: 'Off. Others do not see this answer.', show_on: 'On. People who see your profile see this answer.', your_gender: 'Your gender', save_gender: 'Save gender', save_answer: 'Save answer',
  looking_title: 'What you are\nlooking for.', looking_text: 'These show on your profile. They change who can see you. They also change who you see, unless you set that yourself.', comes_first: 'Comes first', finer: 'About the relationship you want', finer_text: 'Choose any that fit, or none.', save_choices: 'Save choices', keep_one: 'Nothing is chosen. Keep at least one.',
  withdraw_private: 'Glow removes your sexual orientation, your own words for it and your relationship status. If you chose to see only some answers to these, you see everyone again. People who chose that will no longer see you. If you answer again, it counts as a change.',
  no_change_until: (field: string, time: string) => `You have no change left for ${field} until ${time}. You could not answer it again before then.`,
  // -- the page that offers the rest
  ready_text: 'Others can see it now. Add more if you like, now or later.', words_show: 'They show on your profile.', another_kind: 'Another kind of connection', another_kind_text: 'A second answer to what you are looking for.', the_relationship: 'The relationship you want', the_relationship_text: 'Long-term, short-term, casual or still figuring it out.', two_questions: 'Two private questions', two_questions_text: 'Sexual orientation and relationship status.', distance: 'Distance', distance_text: 'How far away the people you see can be.', added: 'Added',
  // -- what is missing: whether the profile shows, what it is and why, and when a paused one can be resumed
  not_shown: 'Your profile is not shown.', is_paused: 'Your profile is paused.', resume_when: 'You can resume when nothing is missing.', these_missing: 'These things are missing.', add_a_photo: 'Add a photo',
  age_ended: 'A date under 18 ended the age check. Glow needs your birth date again, and then your birth time and place. The date uses a correction.', age_over: 'A date under 18 ended the age check. Glow cannot take another date here, because you have used your correction. Glow support can help with this.',
  birth_unusable: 'Glow could not use your birth details. Check the time and the place.', birth_unfinished: 'Glow could not finish checking your birth details. You can save the same ones again.', birth_moved: 'Your birth date changed, so Glow needs your birth time and place again.', check_birth: 'Check birth details',
  still_checking: (what: string) => `Your profile is not shown yet. Glow is checking ${what}. Your profile shows by itself when that is done.`, still_checking_paused: (what: string) => `Your profile is paused, and stays paused until you resume it. Glow is checking ${what}. You can resume when that is done.`, of_birth: 'your birth details', of_photo: 'your photo', of_both: 'your birth details and your photo',
  answer_missing: 'An answer on your profile is missing.', open_profile: 'Open your profile', needs_photo: 'It needs an approved photo.', photo_refused: 'It needs an approved photo, and your last one was not approved.',
  took_back: 'You took back your consent, so Glow is not showing your profile. You can agree again at any time.', took_back_paused: 'Your profile is paused. You took back your consent, and Glow needs it before you can resume.', give_again: 'Give consent again', text_changed: 'The consent text has changed. Your profile needs your agreement to the new text.',
  // -- the same as rows
  you_took_it: 'You took it back.', text_is_new: 'The text has changed.', your_date: 'Your birth date', date_ended: 'The age check ended. The date uses a correction.', date_over: 'You have used your correction. Glow support can help with this.', your_time: 'Your birth time and place', after_date: 'After your birth date.', date_changed: 'Your birth date changed.', not_used: 'Glow could not use them.', not_done: 'Glow could not finish checking them.',
  your_profile: 'Your profile', one_missing: 'An answer is missing.', last_refused: 'The last one was not approved.', none_added: 'None is added.',
} as const;

const SETS: Readonly<Record<Field, string>> = { gender: 'gender', orientation: 'sexual orientation', looking_for: 'what people look for', relationship_status: 'relationship status' };
/** One whole sentence for each reason that a set stands in the way of a save (the copy drafts, section 10). */
const IN_THE_WAY = {
  not_narrowable: (field: string, saves: string) => `Glow no longer offers a choice of who you see by ${field}. ${saves} cannot be saved until you end that choice.`,
  retired_value: (field: string, saves: string) => `Part of your choice of who you see by ${field} is no longer offered. ${saves} cannot be saved until you end that choice.`,
  consent: (field: string, saves: string) => `The consent text for ${field} has changed. ${saves} cannot be saved until you agree to the new text, or end your choice of who you see by it.`,
} as const;
export const OWN = {
  loading: 'Loading this page.', not_loaded: 'This page could not load. Nothing was lost. Try again.', opening: 'Opening Glow.', not_read: 'That did not load.',
  /** Something could not be read, so what stands there can be of an earlier moment. */
  old: 'Glow could not bring this page up to date. What you see can be from before.',
  // -- what became of a press, on any page
  unknown: 'Glow cannot tell yet whether that was saved. Your answers are kept. Try again.',
  unavailable: 'Glow could not finish that just now. Your answers are kept. Wait a few minutes, then try again.',
  fault: 'Something went wrong on our side. Your answers are kept. Wait a few minutes, then try again.',
  unread: 'Glow could not check what it holds, so it saved nothing more. Your answers are kept. Try again.',
  changed: 'Something here was changed while this page was open. Your answers are kept. Check them, then try again.',
  /** Alone in the place of a line that is over, since the app has read something else of its page (D5). */
  was_changed: 'Something here was changed while this page was open.',
  now_holds: (value: string) => `Glow holds this now: ${value}${value.endsWith('…') ? '' : '.'}`,
  gone: 'A choice of yours is no longer offered. Choose again.',
  not_taken: 'Glow could not take that. Check your answers, then try again.',
  conflict: 'That did not save, because something else changed first. Your answers are kept. Try again.',
  saved_already: (parts: string) => `Saved already: ${parts}.`, saved_on: 'Saved. Glow could not load what comes next. Try again.', not_next: 'Glow could not load what comes next. Try again.',
  parts: { profile: 'your name', looking_for: 'what you are looking for', gender: 'your gender', sensitive_consent: 'your consent', orientation: 'your sexual orientation', relationship_status: 'your relationship status', filters: 'the ages', preferences: 'the genders' },
  // -- step 1, and a date anywhere
  date_hint: 'The month, the day and the year with four digits.', says_date: (date: string) => `${date}.`, date_missing: 'Your birth date is missing. Enter it to go on.', date_unclear: 'Glow cannot read that as a date. Write the month, the day and the year with four digits.', no_such_date: 'No calendar has that date. Check the day and the month.',
  date_held: 'Glow has your birth date.', date_held_change: 'Glow has your birth date. You can change it at step 5.', date_again: 'Glow needs your birth date again. That uses a correction.',
  corrections_unknown: 'Glow cannot tell right now how many corrections you have left. A change may use the last one.',
  consent_given: 'You have agreed to this.',
  // -- step 2, and 3
  looking_for_alone: 'Your answer sets who Glow puts first. You can change it later.',
  name_missing: 'Your name is missing. Enter it to go on.', name_long: 'That name is too long. Use up to 80 characters.', no_gender_of_yours: 'No gender is chosen yet. Choose one to go on.', choose_again: 'Glow no longer offers the answer you gave. Choose again.',
  consent_first: 'Glow needs your consent to this text before it can save an answer.',
  one_shows: (shows: string, hides: string) => `Answer both, one or neither. ${shows} shows on your profile. ${hides} does not.`, both_show: 'Answer both, one or neither. Your answers show on your profile.', shows_unread: 'Answer both, one or neither.', switched: (name: string, on: boolean) => `${name} ${on ? 'now shows' : 'no longer shows'} on your profile.`,
  // -- step 4
  whom_ages: 'These choices are private. They are not shown on your profile. The people you are shown can tell that their profile fits your choices here.',
  genders_both_ways: 'Your genders work both ways. People outside them do not see you either. Your ages set only who you see.', ages_one_way: 'Your ages set only who you see.',
  genders_off: 'Glow does not offer a choice of genders any more, so this page now saves Everyone. Check it, then press Continue.',
  ages_wrong: 'Those ages do not fit. Use ages from 18 to 150, with the lower one first.',
  /** `saves` is the set that the page is about: the approved sentences speak of the genders. */
  in_the_way: (field: Field, why: 'not_narrowable' | 'retired_value' | 'consent', saves: Field = 'gender') => IN_THE_WAY[why](SETS[field], saves === 'gender' ? 'Your genders' : 'This choice'),
  held_ages: (from: number, to: number | null) => to === null ? `ages from ${from}` : `ages from ${from} to ${to}`, held_set: (field: Field, choices: string) => `who you see by ${SETS[field]}, ${choices}`,
  back_to_everyone: 'End this choice', put_back: (field: Field, button: string = WORDS.go_on) => `Your choice of who you see by ${SETS[field]} ends when you press ${button}.`, read_text: 'Read the new text',
  // -- step 5
  says_time: (time: string) => `That is ${time}. Check it before you go on.`, time_unclear: 'Glow cannot read that as a time. Write the hour and the minutes, with AM or PM.', place_missing: 'The place is missing. Enter the city or town where you were born.', place_long: 'That place is too long. Use up to 200 characters.',
  together: (date: string, time: string, about: boolean, place: string) => `${date}, ${about ? 'about' : 'at'} ${time}, in ${place}.`,
  many_left: (n: number) => `You have ${n} corrections left.`, correct_many: (n: number) => `Once you save them, you can correct them ${n} times yourself.`, correct_never: 'Once you save them, only Glow support can change them.', uses_one: 'This uses your one correction. After this, only Glow support can change them.', uses_one_of: (n: number) => `This uses 1 of your ${n} corrections.`,
  under_18_ends: 'A date under 18 ends the age check.', details_closed: 'You have used your correction, so these stay as they are. Glow support can help with this.',
  same_date: 'That is the date Glow has already. Enter another one, or go back.', date_changed: (date: string) => `Your birth date was changed since you saw it. It is ${date} now. Check your details, then save again.`, details_changed: 'Your birth details were changed since you saw them. Check all three, then save again.',
  limit: 'That did not save, because you have used your correction. Glow support can help with this.',
  // -- step 6
  one_area_fits: '1 area fits.', first_areas: (n: number) => `The first ${n} are shown.`, area_gone: 'That area is no longer offered. Choose another one.',
  // -- step 7
  photo_unsupported: `Glow could not use that file. In this development version a photo has to be a PNG of up to ${FIXTURE_MEDIA_POLICY.maxEncodedBytes / 1_048_576} MB and ${FIXTURE_MEDIA_POLICY.maxDimension} pixels a side.`,
  photo_on_a_phone: 'This development version cannot take a photo from a phone yet, so sign-up stops here. What you saved so far is kept.',
  no_photo: 'No photo is added yet. Add one to go on.', photo_unknown: 'Glow cannot tell yet whether that photo arrived. Check your connection, then try again.', photo_gone: 'That photo was removed before it was checked. Add another one.', photo_kept: 'The earlier photo has arrived after all, so nothing was replaced.', photo_busy: 'Glow was working on another photo just then. Try again.',
  photo_full: `There is room for ${FIXTURE_MEDIA_POLICY.maxPhotos} photos, and one that did not finish counts too. Remove one first.`, photo_not_removed: 'Glow cannot tell yet whether that photo was removed. Try again.',
  room_for: `There is room for ${FIXTURE_MEDIA_POLICY.maxPhotos} photos.`, no_photo_on_a_phone: 'This development version cannot take a photo from a phone yet.', remove_only_paused: 'Your profile is paused. You cannot resume it until another photo is approved.', remove_only_hidden: 'Your profile cannot show until another photo is approved.',
  remove_nth: (n: number) => `Remove photo ${n}`, again_nth: (n: number) => `Try photo ${n} again`,
  // -- while Glow checks, and after
  cannot_reach: 'Glow cannot be reached right now. Nothing was lost. Check your connection, then check again.', another_check: 'One more check',
  // -- the profile, and whom they want to see
  /** For the consent of the two private fields alone: the profile shows without that one, and it has to be free. */
  new_private_text: 'The consent text has changed. Read it, and tick the box if you agree.',
  newer_consent: 'You agreed to a newer text after this opened. To take that back, press Take back consent again.',
  name_title: 'Your name.', words_title: 'A few words\nabout you.', words_hint: 'Up to 500 characters. You can leave this empty.', words_long: 'That is too long. Use up to 500 characters.', own_words_long: 'Those words are too long. Use up to 40 characters.', status_title: 'Relationship status.', save_name: 'Save name', save_words: 'Save words', always_shown: 'Always shown.', is_shown: 'Shown.', is_not_shown: 'Not shown.',
  nothing_to_show: 'There is nothing to show yet. Choose an answer, or write your own words.', nothing_to_show_status: 'There is nothing to show yet. Choose an answer first.', words_alone: 'You can save your own words without an answer. If you choose one later, that counts as a change.', words_still_show: 'Your own words still show while the switch is on.', looking_text_alone: 'These show on your profile.', no_change_now: 'That did not save, because you have no change left for now.', changes_unknown: 'Glow cannot tell right now whether you have a change left. A change may be the last one for now.',
  private_consent_text: 'Glow needs your consent before you can answer sexual orientation or relationship status, or choose who you see by them.', holds_words: (words: string) => `your own words, ${words}`, holds_shown: 'shown on your profile', holds_not_shown: 'not shown on your profile', holds_no_words: 'no words',
  preferences: 'Preferences.', by_looking: 'What people look for', by: { gender: 'Genders.', orientation: 'Sexual orientation.', looking_for: 'What people\nlook for.', relationship_status: 'Relationship status.' }, ages_title: 'Ages.', distance_title: 'Distance.', goes_together: 'If you choose exactly what you are looking for yourself, the two go together from then on.', only_everyone: 'Glow no longer offers this choice, so this page now saves Everyone.', nobody_chosen: 'Nothing is chosen yet. Choose one, or Everyone.',
  unsaid: 'Glow cannot tell yet whether others can see your profile.', not_saved: 'That did not save. Try again.', not_now: 'Glow could not finish that just now. Wait a few minutes, then try again.',
  again_unless: 'If you agree again, Glow shows your profile when nothing else is missing, unless it is paused.', text_not_loaded: 'The text could not load. You can take back your consent all the same, or try again.',
  consent_needed: 'Glow can only show your profile with your consent.', not_given: 'It is not given yet.', birth_none: 'Your birth time and place are missing.', photo_unfinished: 'It needs an approved photo, and your last one did not finish.', one_more: 'one more thing', closed: 'Not right now.', closed_text: 'This account cannot be used now.',
} as const;

/** The lines that say what their press itself came to, or what is wrong with something typed there: whatever Glow holds by then, they stand until the person acts (D5). */
const STAY: readonly string[] = [WORDS.not_saved, WORDS.saved_unknown, WORDS.last_unknown, WORDS.last_not_saved, WORDS.birth_unchecked, WORDS.not_come, OWN.unknown, OWN.unavailable, OWN.not_now, OWN.fault, OWN.unread, OWN.gone, OWN.area_gone, OWN.not_taken, OWN.conflict, OWN.limit, OWN.no_change_now, OWN.saved_on, OWN.not_next,
  OWN.photo_unsupported, OWN.photo_unknown, OWN.photo_gone, OWN.photo_kept, OWN.photo_busy, OWN.photo_not_removed, OWN.date_unclear, OWN.no_such_date, OWN.time_unclear, OWN.name_long, OWN.place_long, OWN.words_long, OWN.own_words_long];
/** What stays of a line once Glow holds something else than as it was said: its beginning, where that is one of those, with the day of the next change and what is saved already; null where there is no such. */
export function staysOf(text: string): string | null { const first = STAY.find(each => text.startsWith(each)); return first === undefined ? null : `${first}${/ (?:You can change this again from .+|Saved already: [a-z, ]+\.)$/.exec(text.slice(first.length))?.[0] ?? ''}`; }

/**
 * What a page says of an outcome that is not `saved`, where the page has nothing nearer to say. None of these says that
 * something is not saved where that is not known: an earlier press, or this one, can have saved it all the same (D5).
 */
export function wordsFor(outcome: Exclude<Outcome, { kind: 'saved' | 'signed_out' }>): string {
  switch (outcome.kind) {
    case 'unknown': return OWN.unknown;
    case 'changed': return outcome.gone.length > 0 ? OWN.gone : OWN.changed;
    case 'new_text': return `${WORDS.consent_changed} ${WORDS.consent_changed_text}`;
    case 'invalid':
      switch (outcome.why) {
        case 'no_such_date': return OWN.no_such_date;
        case 'future_date': return WORDS.not_come;
        case 'time_missing': return WORDS.time_missing;
        case 'place_blank': return OWN.place_missing;
        case 'area_gone': return OWN.area_gone;
        case 'name_blank': return OWN.name_missing;
        case 'ages_crossed': return OWN.ages_wrong;
        case 'photo': return OWN.photo_unsupported;
        default: return OWN.not_taken;
      }
    case 'unavailable': return OWN.unavailable;
    case 'limit': return WORDS.not_saved;
    case 'not_allowed': return outcome.why === 'no_private_consent' ? OWN.consent_first : OWN.conflict;
    case 'conflict': case 'in_the_way': return OWN.conflict;
    case 'fault': return OWN.fault;
    case 'unread': return OWN.unread;
    case 'unfinished': return WORDS.did_not_finish;
    case 'not_approved': return WORDS.was_not_approved;
    case 'removed': return OWN.photo_gone;
    case 'not_known': return OWN.photo_unknown;
    case 'kept': return OWN.photo_kept;
  }
}
