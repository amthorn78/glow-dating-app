import { useEffect, useMemo, useRef, useState, type ComponentType, type PropsWithChildren, type ReactNode } from 'react';
import { Image, Platform, StyleSheet, View } from 'react-native';
import { useMember } from '../account/context';
import { findAreas, shownName } from '../areas/names';
import { Pressable, Text } from '../components/primitives';
import { Button, Checkbox, Choice, Sheet, styles } from '../components/ui';
import { Icon, LightField, type IconName } from '../components/vectors';
import type { MediaLifecycle, ProfileCatalog } from '../contracts/generated/gapp-api-v1';
import { pickPhoto } from '../media/picker';
import { theme } from '../theme/tokens';
import { OWN, WORDS } from './copy';
import { ALL, privateConsentHolds, type PRIVATE_FIELDS } from './held';
import type { Member, SeenState } from './member';
import { at, ConsentText, Entry, Fact, Go, Group, MemberPage, NotYet, Panel, Row, Standing, Under, Ways, type Frame } from './parts';
import * as press from './press';
import { sayDate, sayMoment, sayTime } from './typed';
import { askedPrivately, before, noDateLeft, pageOf, type Spot, type View as PageName } from './way';
import { STEPS } from './where';

/**
 * The pages of a signed-in person, all of them on `/` (AC2's brief, AC2-B): the seven steps of sign-up, what they open,
 * the page that waits, and the ones after it. `pageOf` alone says which is open, and `press.ts` what each button does.
 */
type Props = Readonly<{ member: Member; seen: SeenState; frame: Frame }>;
type Private = typeof PRIVATE_FIELDS[number];

export function MemberScreen({ kept, signOut }: Frame) {
  const { member, seen } = useMember(), page = pageOf(seen), Shown = PAGES[page];
  // Another page is another screen, so the focus goes to its title.
  return <Shown key={page} member={member} seen={seen} frame={{ kept, signOut }} />;
}

/** A page reads what it shows before it shows it. False until that has come, or has failed. */
function useRead(member: Member, page: PageName): boolean {
  const [read, setRead] = useState(false);
  useEffect(() => {
    let here = true;
    void member.read(...(press.SHOWS[page] ?? [])).then(() => { if (here) setRead(true); });
    return () => { here = false; };
  }, [member, page]);
  return read;
}
/** One page of a step, in each of its states: waiting while it is read, an error where that failed, and ready. `spots` are the parts that say by themselves what is said about them. */
function StepPage({ member, seen, frame, page, step, title, lines, spots = [], onGo, label, choices = false, wide, aside, always, children }: PropsWithChildren<Props & { page: PageName; step: number; title: string; lines?: readonly string[]; spots?: readonly Spot[]; onGo?: () => Promise<void>; label?: string; choices?: boolean; wide?: boolean; aside?: ReactNode; /** Beside the page, whatever its state. */ always?: ReactNode }>) {
  const read = useRead(member, page), { way, held, trouble } = seen, lacking = press.lacks(page, held), ready = read && !lacking, again = () => void press.askAgain(member);
  const goesBack = before(page, seen) !== null;
  return <MemberPage name={page.replaceAll('_', '-')} step={step} title={title} lines={lines} wide={wide} frame={frame} said={way.said?.at && spots.includes(way.said.at) && ready ? null : way.said} aside={aside}
    buttons={<Ways onBack={goesBack ? () => { press.back(member); } : null} onGo={onGo && (() => void onGo())} label={label} busy={way.pressing} closed={!ready} />}>
    {!ready ? <NotYet failed={read && lacking} choices={choices} busy={way.pressing} onAgain={again} /> : <>
      {children}
      {trouble && <View style={styles.group} testID="page-old"><Standing>{OWN.old}</Standing><Button label={WORDS.try_again} secondary disabled={way.pressing} onPress={again} testID="ask-again" /></View>}
    </>}
    {always}
  </MemberPage>;
}

const labelOf = (catalog: ProfileCatalog | undefined, field: 'gender' | 'looking_for' | Private, id: string) => { const list = catalog?.[field]; return [...list?.values ?? [], ...list?.retired_values ?? []].find(value => value.id === id)?.label ?? ''; };
const labelsOf = (catalog: ProfileCatalog | undefined, field: 'gender' | Private, ids: readonly string[]) => ids.map(id => labelOf(catalog, field, id)).filter(Boolean).join(', ');
/** The answers of one list, in the server's order: one of them, or as many as it allows. */
function Answers({ values, limit, chosen, onChange, disabled, testID }: { values: readonly { id: string; label: string }[]; limit: number | null; chosen: readonly string[]; onChange: (chosen: readonly string[]) => void; disabled: boolean; testID: string }) {
  return values.map(({ id, label }) => {
    const on = chosen.includes(id);
    if (limit === 1) return <Choice key={id} label={label} selected={on} edged disabled={disabled} onPress={() => onChange([id])} testID={`${testID}-${id}`} />;
    return <Checkbox key={id} text={label} checked={on} edged disabled={disabled || (!on && limit !== null && chosen.length >= limit)} onPress={() => onChange(on ? chosen.filter(each => each !== id) : [...chosen, id])} testID={`${testID}-${id}`} />;
  });
}

// -- Step 1 --------------------------------------------------------------------------------------

function DatePage(props: Props) {
  const { member, seen, frame } = props, { held, way } = seen, given = held.age?.birth_date;
  if (noDateLeft(held)) return <MemberPage name="no-date" step={STEPS.age_and_consent} title={WORDS.adults} lines={[WORDS.no_date]} frame={frame} said={way.said} signOutFirst />;
  return <StepPage {...props} page="date" step={STEPS.age_and_consent} title={WORDS.adults} lines={[WORDS.adults_text]} spots={['date']} onGo={() => press.pressDate(member)}>
    {given ? <View style={styles.fieldGroup}><Fact label={WORDS.birth_date} testID="birth-date">{sayDate(given)}</Fact><Under>{press.heldDateLine(held)}</Under></View> : <>
      {(held.age?.version ?? 1) > 1 && <Standing>{OWN.date_again}</Standing>}
      <Entry label={WORDS.birth_date} hint={OWN.date_hint} testID="date" value={way.typed.date ?? ''} onChangeText={date => press.edit(member, { date })} editable={!way.pressing} reads={press.dateLine(way.typed.date, Date.now())} said={at(way.said, 'date')} maxLength={40} onSubmitEditing={() => void press.pressDate(member)} />
      {press.correctionsLeft(held) === null && <Standing testID="corrections">{OWN.corrections_unknown}</Standing>}
    </>}
  </StepPage>;
}
/** After a date under 18: sign-out first, and the way back in a quieter line (AG-1 to AG-5). */
function Under18Page({ member, seen, frame }: Props) {
  const { held, way } = seen, counts = (held.age?.version ?? 1) > 1;
  return <MemberPage name="under-18" title={WORDS.adults} lines={[WORDS.under_18]} frame={frame} said={way.said} signOutFirst aside={noDateLeft(held) ? <Text style={styles.small}>{WORDS.no_date}</Text> : <>
    <Text style={styles.small} testID="typed-wrong">{counts ? WORDS.typed_wrong_counts : WORDS.typed_wrong}{counts && press.correctionsLeft(held) === null ? ` ${OWN.corrections_unknown}` : ''}</Text>
    <Go label={WORDS.enter_again} onPress={() => press.enterAgain(member)} testID="enter-again" />
  </>} />;
}
function ConsentPage(props: Props) {
  const { member, seen } = props, { held, way } = seen, given = press.consentHeld(held), text = held.catalog?.consents.onboarding.text;
  return <StepPage {...props} page="consent" step={STEPS.age_and_consent} title={WORDS.consent} wide lines={[WORDS.consent_text]} spots={['agree']} onGo={() => press.pressConsent(member)}>
    {!given && press.newText(seen) && <Standing testID="new-text">{`${WORDS.consent_changed} ${WORDS.consent_changed_text}`}</Standing>}
    {text && <ConsentText>{text}</ConsentText>}
    {given ? <Standing kind="success" testID="consent-given">{OWN.consent_given}</Standing> : <Group said={at(way.said, 'agree')}><Checkbox text={WORDS.agree} checked={press.agreed(seen)} edged disabled={way.pressing} onPress={() => press.tick(member)} testID="agree" /></Group>}
  </StepPage>;
}

// -- Steps 2 and 3 -------------------------------------------------------------------------------

function LookingForPage(props: Props) {
  const { member, seen } = props, { held: { catalog }, way } = seen, chosen = press.chosenAnswer(seen);
  return <StepPage {...props} page="looking_for" step={STEPS.looking_for} title={WORDS.looking_for} lines={[catalog && !catalog.looking_for.narrowable ? OWN.looking_for_alone : WORDS.looking_for_text]} choices onGo={() => press.pressLookingFor(member)}>
    {press.answerGone(seen) && <Standing testID="answer-gone">{OWN.gone}</Standing>}
    <Group><Answers values={(catalog?.looking_for_answers ?? []).map(({ id }) => ({ id, label: labelOf(catalog, 'looking_for', id) }))} limit={1} chosen={chosen === null ? [] : [chosen]} disabled={way.pressing} onChange={([looking_for]) => press.edit(member, { looking_for })} testID="looking-for" /></Group>
  </StepPage>;
}
function AboutYouPage(props: Props) {
  const { member, seen } = props, { held, way } = seen, { catalog, fields } = held, left = press.changesLeft(held, 'gender'), gender = press.chosenGender(seen);
  return <StepPage {...props} page="about_you" step={STEPS.about_you} title={WORDS.about_you} spots={['name', 'gender']} onGo={() => press.pressAboutYou(member)}>
    <Entry label={WORDS.name} hint={WORDS.name_shows} testID="name" value={press.chosenName(seen)} onChangeText={name => press.edit(member, { name })} editable={!way.pressing} autoCapitalize="words" maxLength={200} said={at(way.said, 'name')} />
    <Group label={WORDS.gender} hint={fields?.gender.shown ? WORDS.name_shows : WORDS.gender_hidden} said={at(way.said, 'gender')}>
      {left.until ? <><Text style={styles.choiceText}>{labelsOf(catalog, 'gender', gender)}</Text><Text style={styles.small}>{WORDS.again_from(sayMoment(left.until))}</Text></> : <>
        {fields?.gender.choose_again && <Standing>{OWN.choose_again}</Standing>}
        <Answers values={catalog?.gender.values ?? []} limit={catalog?.gender.pick_limit ?? null} chosen={gender} disabled={way.pressing} onChange={chosen => press.edit(member, { gender: chosen })} testID="gender" />
        {left.last && <Text style={styles.small} testID="last-change">{WORDS.last_change}</Text>}
      </>}
    </Group>
  </StepPage>;
}
const QUESTIONS = { orientation: WORDS.orientation, relationship_status: WORDS.relationship_status } as const;
function PrivatePage(props: Props) {
  const { member, seen } = props, { held, way } = seen, { catalog } = held, given = privateConsentHolds(held), open = press.agreedPrivately(seen), [asked, setAsked] = useState<Private | null>(null);
  return <StepPage {...props} page="private_questions" step={STEPS.private_questions} title={WORDS.private} lines={[WORDS.private_text]} spots={['agree']} onGo={() => press.pressPrivate(member)}
    aside={<Button label={WORDS.skip} secondary disabled={way.pressing} onPress={() => void press.skipPrivate(member)} testID="skip" />}
    always={asked && <Question key={asked} member={member} seen={seen} field={asked} onDone={() => setAsked(null)} />}>
    {!given && press.newPrivateText(seen) && <Standing testID="new-text">{`${WORDS.consent_changed} ${OWN.consent_first}`}</Standing>}
    {catalog && <ConsentText>{catalog.consents.sensitive_profile.text}</ConsentText>}
    {given ? <Standing kind="success" testID="consent-given">{OWN.consent_given}</Standing> : <Group said={at(way.said, 'agree')}><Checkbox text={WORDS.agree} checked={open} edged disabled={way.pressing} onPress={() => press.tickPrivate(member)} testID="agree" /></Group>}
    <View style={styles.group}>
      <Text style={styles.small}>{open ? WORDS.leave_either : WORDS.once_you_agree}</Text>
      <Panel closed={!open}>{askedPrivately(seen).map((field, index) => {
        const answer = press.privateAnswer(seen, field), { until } = press.changesLeft(held, field), value = answer ? labelsOf(catalog, field, answer) : WORDS.not_answered;
        return <Row key={field} first={index === 0} label={QUESTIONS[field]} value={until ? `${value}. ${WORDS.again_from(sayMoment(until))}` : value} disabled={!open || way.pressing} onPress={until ? undefined : () => setAsked(field)} testID={`question-${field}`} />;
      })}</Panel>
    </View>
  </StepPage>;
}
/** The answers of one private question, over the page. What is chosen here is kept only by "Keep this answer". */
function Question({ member, seen, field, onDone }: { member: Member; seen: SeenState; field: Private; onDone: () => void }) {
  const list = seen.held.catalog?.[field], [chosen, setChosen] = useState<readonly string[]>(press.privateAnswer(seen, field) ?? []);
  const keep = (answer: readonly string[] | null) => { press.edit(member, { [field]: answer }); onDone(); };
  return <Sheet open quiet title={QUESTIONS[field]} onClose={onDone} testID="question">
    <Answers values={list?.values ?? []} limit={list?.pick_limit ?? null} chosen={chosen} disabled={false} onChange={setChosen} testID={field} />
    {press.changesLeft(seen.held, field).last && <Text style={styles.small}>{WORDS.last_change}</Text>}
    <Button label={WORDS.keep_answer} onPress={() => keep(chosen.length > 0 ? chosen : null)} testID="keep-answer" />
    <Button label={WORDS.leave_open} secondary onPress={() => keep(null)} testID="leave-open" />
  </Sheet>;
}

// -- Step 4 --------------------------------------------------------------------------------------

/** What works both ways, by what the server holds now (D12): the genders wherever they may be chosen, and the ages by their own setting. */
const bothWays = (catalog: ProfileCatalog | undefined) => catalog?.age_range.direction === 'viewer_only' ? catalog.gender.narrowable ? OWN.genders_both_ways : OWN.ages_one_way : WORDS.both_ways;
function WhomPage(props: Props) {
  const { member, seen } = props, { held: { catalog }, way } = seen, chosen = press.chosenGenders(seen), ages = press.chosenAges(seen), off = catalog?.gender.narrowable === false, back = way.typed.everyone ?? [];
  const age = (label: string, name: 'from' | 'to', placeholder?: string) => <View style={own.age}><Entry label={label} testID={`age-${name}`} value={ages[name]} placeholder={placeholder} onChangeText={text => press.edit(member, { [name]: text })} editable={!way.pressing} inputMode="numeric" maxLength={3} /></View>;
  return <StepPage {...props} page="whom_to_meet" step={STEPS.whom_to_meet} title={WORDS.whom} lines={[off ? OWN.whom_ages : WORDS.whom_text]} spots={['genders', 'ages']} choices onGo={() => press.pressWhomToMeet(member)}>
    {press.gendersOff(seen) && way.said?.at !== 'genders' && <Standing testID="genders-off">{OWN.genders_off}</Standing>}
    {off ? <Group said={at(way.said, 'genders')} /> : <Group label={WORDS.genders} said={at(way.said, 'genders')}>
      {[{ id: ALL, label: WORDS.everyone }, ...catalog?.gender.values ?? []].map(({ id, label }) => <Checkbox key={id} text={label} checked={chosen.includes(id)} edged disabled={way.pressing} onPress={() => press.chooseGender(member, id)} testID={`genders-${id}`} />)}
    </Group>}
    <Group label={WORDS.ages} said={at(way.said, 'ages')}><View style={own.ages}>{age(WORDS.from, 'from')}{age(WORDS.to, 'to', WORDS.any_age)}</View></Group>
    <Standing testID="both-ways">{bothWays(catalog)}</Standing>
    {press.standInTheWay(seen).map(({ field, why }) => <View key={field} style={styles.group} testID={`in-the-way-${field}`}>
      <Standing kind="error">{OWN.in_the_way(field, why)}</Standing>
      {why === 'consent' && press.canReadAnew(seen) && <Button label={OWN.read_text} secondary disabled={way.pressing} onPress={() => press.readPrivateText(member)} testID="read-text" />}
      <Button label={OWN.back_to_everyone(field)} secondary disabled={way.pressing} onPress={() => press.putBack(member, field)} testID={`everyone-${field}`} />
    </View>)}
    {back.map(field => <Standing key={field}>{OWN.put_back(field)}</Standing>)}
  </StepPage>;
}

// -- Step 5 --------------------------------------------------------------------------------------

function BirthPage(props: Props) {
  const { member, seen } = props, { held, way } = seen, { age, birth } = held, { time, precision, place } = press.chosenBirth(seen), left = press.correctionsLeft(held), closed = press.birthClosed(held);
  const state = birth?.resolution, title = closed || !birth || state === 'pending' || state === 'resolved' ? { title: WORDS.birth, lines: [WORDS.birth_text] } : state === 'missing' ? { title: WORDS.once_more, lines: [WORDS.once_more_text] } : { title: WORDS.unusable, lines: [WORDS.unusable_text] };
  const read = press.timeLine(time), changes = { time: (text: string) => press.edit(member, { time: text }), place: (text: string) => press.edit(member, { place: text }) };
  return <StepPage {...props} page="birth" step={STEPS.birth} {...title} wide={title.title === WORDS.birth} spots={['time', 'precision', 'place']} onGo={() => press.pressBirth(member)} always={<CheckSheet member={member} seen={seen} />}>
    <View style={styles.fieldGroup}>
      <Fact label={WORDS.birth_date} testID="birth-date">{age?.birth_date ? sayDate(age.birth_date) : WORDS.not_answered}</Fact>
      <Text style={styles.small} testID="corrections">{press.aboutTheDate(held)}</Text>
      {left !== 0 && <Go label={WORDS.change_date} disabled={way.pressing} onPress={() => press.open(member, 'change_date')} testID="change-date" />}
    </View>
    {closed ? <>
      <Fact label={WORDS.birth_time}>{`${birth?.input.time_precision === 'approximate' ? `${WORDS.about_right}: ` : ''}${birth?.input.local_time ? sayTime(birth.input.local_time) : WORDS.not_answered}`}</Fact>
      <Fact label={WORDS.birth_place}>{birth?.input.place_label ?? ''}</Fact>
    </> : <>
      <View style={styles.fieldGroup}>
        <Entry label={WORDS.birth_time} hint={WORDS.birth_time_hint} testID="time" value={time} onChangeText={changes.time} editable={!way.pressing} reads={read ? { text: read, wrong: false } : null} said={at(way.said, 'time')} maxLength={20} />
        <Go label={WORDS.finding} disabled={way.pressing} onPress={() => press.open(member, 'time_help')} testID="time-help" />
      </View>
      <Group label={WORDS.how_sure} said={at(way.said, 'precision')}>
        <Choice label={WORDS.exact} selected={precision === 'known'} edged disabled={way.pressing} onPress={() => press.edit(member, { precision: 'known' })} testID="precision-known" />
        <Choice label={WORDS.about_right} selected={precision === 'approximate'} edged disabled={way.pressing} onPress={() => press.edit(member, { precision: 'approximate' })} testID="precision-approximate" />
      </Group>
      <Entry label={WORDS.birth_place} hint={WORDS.birth_place_hint} testID="place" value={place} onChangeText={changes.place} editable={!way.pressing} autoCapitalize="words" said={at(way.said, 'place')} maxLength={400} />
    </>}
  </StepPage>;
}
/** All three together, with what a save of them takes, before each save (D10; BA-5). */
function CheckSheet({ member, seen }: { member: Member; seen: SeenState }) {
  const { check, pressing } = seen.way;
  return <Sheet open={check !== null && !pressing} title={WORDS.check} onClose={() => press.keepEditing(member)} testID="check">
    {check && <Text style={styles.fieldLabel} testID="check-details">{OWN.together(sayDate(check.birth_date), sayTime(check.local_time), check.time_precision === 'approximate', check.place_label)}</Text>}
    <Text style={styles.body} testID="check-takes">{press.whatItTakes(seen.held)}</Text>
    <Button label={WORDS.save_birth} onPress={() => void press.saveBirth(member)} testID="save-birth" />
    <Button label={WORDS.keep_editing} secondary onPress={() => press.keepEditing(member)} testID="keep-editing" />
  </Sheet>;
}
function ChangeDatePage(props: Props) {
  const { member, seen } = props, { held, way } = seen, left = press.correctionsLeft(held);
  const lines = left === 1 ? [WORDS.new_date_takes, WORDS.new_date_after] : [`${left === null ? OWN.corrections_unknown : OWN.uses_one_of(left)} ${OWN.under_18_ends}`];
  return <StepPage {...props} page="change_date" step={STEPS.birth} title={WORDS.new_date} lines={lines} spots={['date']} label={WORDS.change_date} onGo={() => press.pressNewDate(member)}>
    <Entry label={WORDS.birth_date} hint={OWN.date_hint} testID="date" value={way.typed.new_date ?? ''} onChangeText={new_date => press.edit(member, { new_date })} editable={!way.pressing} reads={press.dateLine(way.typed.new_date, Date.now())} said={at(way.said, 'date')} maxLength={40} onSubmitEditing={() => void press.pressNewDate(member)} />
  </StepPage>;
}
const TimeHelpPage = (props: Props) => <StepPage {...props} page="time_help" step={STEPS.birth} title={WORDS.time_help} lines={[WORDS.time_help_text]} />;

// -- Step 6 --------------------------------------------------------------------------------------

/** So many areas stand on the page at once: every state has fewer. */
const AREAS_SHOWN = 100, MANY = 20;
function AreaPage(props: Props) {
  const { member, seen } = props, { held, way } = seen, search = way.typed.search ?? (held.area?.area_name ? shownName(held.area.area_name) : ''), found = useMemo(() => findAreas(search), [search]), shown = found.slice(0, AREAS_SHOWN), chosen = press.chosenArea(seen);
  const fit = found.length === 1 ? OWN.one_area_fits : found.length > MANY ? WORDS.areas_fit_many(found.length) : WORDS.areas_fit(found.length);
  return <StepPage {...props} page="area" step={STEPS.area} title={WORDS.area} lines={[WORDS.area_text]} onGo={() => press.pressArea(member, shown)}>
    <Entry label={WORDS.city_or_state} icon="search" hint={search.trim() ? undefined : WORDS.area_hint} testID="search" value={search} onChangeText={text => press.edit(member, { search: text })} editable={!way.pressing} maxLength={80} />
    {search.trim() !== '' && <View style={styles.group}>
      <View accessibilityLiveRegion="polite" testID="areas-fit">{found.length === 0 ? <View style={own.none}><Text style={styles.fieldLabel}>{WORDS.no_area_fits}</Text><Text style={styles.body}>{WORDS.no_area_fits_text}</Text></View>
        : <Text style={styles.small}>{found.length > shown.length ? `${fit} ${OWN.first_areas(shown.length)}` : fit}</Text>}</View>
      {shown.map(({ id, name }) => <Choice key={id} label={name} selected={id === chosen} edged disabled={way.pressing} onPress={() => press.edit(member, { area: id })} testID={`area-${id}`} />)}
    </View>}
  </StepPage>;
}

// -- Step 7 --------------------------------------------------------------------------------------

const STATES: Readonly<Partial<Record<MediaLifecycle['state'], { words: string; icon: IconName; wrong?: boolean }>>> = {
  upload_pending: { words: WORDS.not_finished, icon: 'error', wrong: true }, quarantined: { words: WORDS.being_checked, icon: 'clock' }, review_pending: { words: WORDS.being_checked, icon: 'clock' }, approved: { words: WORDS.on_profile, icon: 'done' }, rejected: { words: WORDS.not_approved, icon: 'error', wrong: true },
};
/** The picture from the app's own memory, or the quiet field where that has none: the server gives none back yet (D8). Its state stands under it, never on it. */
function Shot({ bytes, words, icon, wrong = false, testID }: { bytes: readonly number[] | Uint8Array | undefined; words: string; icon: IconName; wrong?: boolean; testID: string }) {
  const uri = useMemo(() => {
    if (!bytes) return null;
    let text = '';
    for (let from = 0; from < bytes.length; from += 8_192) text += String.fromCharCode(...bytes.slice(from, from + 8_192));
    return `data:image/png;base64,${btoa(text)}`;
  }, [bytes]);
  return <View style={styles.fieldGroup}>
    <View style={own.shot} aria-hidden>{uri ? <Image source={{ uri }} style={StyleSheet.absoluteFill} resizeMode="cover" /> : <LightField />}</View>
    <View style={styles.statusRow}><Icon name={icon} tone={wrong ? 'danger' : icon === 'done' ? 'success' : 'secondary'} /><Text style={[styles.small, own.state, wrong && own.wrong]} testID={testID}>{words}</Text></View>
  </View>;
}
/** On a phone nobody can choose a photo until a bounded reader of its file was shown on a device (D8; P09.2). The harness's web pages can. */
const CAN_CHOOSE = Platform.OS === 'web';
function PhotoPage(props: Props) {
  const { member, seen } = props, { held, way, pictures, uploading } = seen, going = way.pressing && way.typed.photo;
  // While one goes up, one that did not finish or was not approved gives way to it.
  const photos = press.livePhotos(held).filter(({ asset_id, state }) => !uploading.includes(asset_id) && !(going && STATES[state]?.wrong));
  // A picker that is still open when the page goes gives its photo to nobody.
  const open = useRef<AbortController | null>(null);
  useEffect(() => () => { open.current?.abort(); }, []);
  const choose = (instead?: string) => {
    open.current?.abort(); const mine = open.current = new AbortController();
    void pickPhoto(press.newSelection(), mine.signal).then(result => press.picked(member, way.of, result, instead));
  };
  const again = (asset?: string) => { const photo = press.sameAgain(seen, asset); if (photo) void press.addPhoto(member, photo, asset); else choose(asset); };
  const nth = (words: string, name: (n: number) => string, index: number) => ({ label: words, ...(photos.length > 1 && { spoken: name(index + 1) }) });
  return <StepPage {...props} page="photo" step={STEPS.photo} title={WORDS.photo} lines={[WORDS.photo_text, WORDS.photo_one]} onGo={() => press.pressPhoto(member)}>
    {!CAN_CHOOSE && <Standing testID="on-a-phone">{OWN.photo_on_a_phone}</Standing>}
    {going && <Shot bytes={going.bytes} words={WORDS.uploading} icon="clock" testID="photo-state" />}
    {photos.map(({ asset_id, state }, index) => {
      const { words, icon, wrong } = STATES[state] ?? { words: WORDS.being_checked, icon: 'clock' as const, wrong: false };
      return <View key={asset_id} style={styles.group} testID="photo">
        <Shot bytes={pictures.get(asset_id)} words={words} icon={icon} wrong={wrong} testID="photo-state" />
        {wrong && !way.pressing && <View style={own.ages}>
          <View style={own.age}><Button {...nth(WORDS.remove_photo, OWN.remove_nth, index)} secondary onPress={() => void press.removePhoto(member, asset_id)} testID="remove-photo" /></View>
          {CAN_CHOOSE && <View style={own.age}>{state === 'rejected' ? <Button label={WORDS.add_photo} secondary onPress={() => choose(asset_id)} testID="another-photo" /> : <Button {...nth(WORDS.try_again, OWN.again_nth, index)} secondary onPress={() => again(asset_id)} testID="photo-again" />}</View>}
        </View>}
      </View>;
    })}
    {!going && !way.said && press.aboutThePhotos(held) && <Standing kind="error" testID="about-the-photo">{press.aboutThePhotos(held)!}</Standing>}
    {!going && photos.length === 0 && (way.typed.photo ? <><Shot bytes={way.typed.photo.bytes} words={WORDS.not_finished} icon="error" wrong testID="photo-state" /><Button label={WORDS.try_again} secondary disabled={way.pressing} onPress={() => again()} testID="photo-again" /></>
      : CAN_CHOOSE && <Pressable accessibilityRole="button" accessibilityLabel={WORDS.add_photo} disabled={way.pressing} onPress={() => choose()} testID="add-photo" style={({ pressed }) => [own.shot, own.empty, pressed && styles.pressed]}><Icon name="add" tone="primary" /><Text style={styles.fieldLabel}>{WORDS.add_photo}</Text></Pressable>)}
  </StepPage>;
}

// -- While Glow checks, and after ----------------------------------------------------------------

function WaitingPage({ member, seen, frame }: Props) {
  const { where, way, long, trouble } = seen, missing = where?.missing ?? [];
  // It is registered with the store for as long as it stands, so that the store asks for it, and no longer.
  useEffect(() => member.wait(), [member]);
  const row = (label: string, thing: 'chart' | 'photo', first = false) => <Row first={first} label={label} value={missing.includes(thing) ? WORDS.being_checked : WORDS.done} icon={missing.includes(thing) ? 'clock' : 'done'} testID={`check-${thing}`} />;
  return <MemberPage name="waiting" title={long ? WORDS.long : WORDS.checks} lines={[long ? WORDS.long_text : WORDS.checks_text]} frame={frame} said={way.said}
    buttons={<Button label={WORDS.check_now} waiting={way.pressing ? WORDS.checking : undefined} secondary onPress={() => void press.askAgain(member)} testID="check-now" />}>
    <Panel>{row(WORDS.your_birth, 'chart', true)}{row(WORDS.your_photo, 'photo')}{missing.includes('identity_verification') && <Row label={OWN.another_check} value={WORDS.being_checked} icon="clock" />}</Panel>
    {trouble && !way.said && <Standing kind="error" testID="not-checked">{press.troubleSaid(trouble)}</Standing>}
  </MemberPage>;
}
/** Once, when the profile becomes ready in the run in which the person finished the steps (D11). What it offers comes with the pages that it opens (AC2-C). */
const ReadyPage = ({ member, frame }: Props) => <MemberPage name="ready" title={WORDS.ready} lines={[OWN.ready_text]} frame={frame} buttons={<Button label={WORDS.to_your_page} onPress={() => press.leaveReady(member)} testID="to-your-page" />} />;
/** It stands in for the member's own page until AC2-C. It says who sees the profile by `where.shown` alone. */
function OwnPage({ member, seen, frame }: Props) {
  const { where, way, trouble } = seen, shown = where?.shown ?? 'unsaid';
  return <MemberPage name="own" title={WORDS.own} frame={frame} said={way.said} buttons={(shown === 'unsaid' || trouble) && <Button label={WORDS.check_now} waiting={way.pressing ? WORDS.checking : undefined} secondary onPress={() => void press.askAgain(member)} testID="check-now" />}>
    <Standing kind={shown === 'shown' ? 'success' : 'information'} testID="who-sees">{press.whoSees(where)}</Standing>
    {trouble && !way.said && <Standing testID="page-old">{OWN.old}</Standing>}
  </MemberPage>;
}
/** Its words wait for P07: it says no more than that the account cannot be used now (D3). */
const ClosedPage = ({ frame }: Props) => <MemberPage name="closed" title={OWN.closed} lines={[OWN.closed_text]} frame={frame} signOutFirst />;
const OpeningPage = ({ member, seen, frame }: Props) => <MemberPage name="member-opening" title={OWN.opening} frame={frame}><NotYet failed={false} busy={seen.way.pressing} onAgain={() => void press.askAgain(member)} /></MemberPage>;
const NotReadPage = ({ member, seen, frame }: Props) => <MemberPage name="not-read" title={OWN.not_read} frame={frame}><NotYet failed busy={seen.way.pressing} onAgain={() => void press.askAgain(member)} /></MemberPage>;

const PAGES: Readonly<Record<PageName, ComponentType<Props>>> = {
  date: DatePage, under_18: Under18Page, consent: ConsentPage, looking_for: LookingForPage, about_you: AboutYouPage, private_questions: PrivatePage, whom_to_meet: WhomPage, birth: BirthPage, change_date: ChangeDatePage, time_help: TimeHelpPage, area: AreaPage, photo: PhotoPage,
  waiting: WaitingPage, ready: ReadyPage, own: OwnPage, closed: ClosedPage, opening: OpeningPage, not_read: NotReadPage,
};

const { color, radius, border, size, space } = theme;
const own = StyleSheet.create({
  ages: { flexDirection: 'row', flexWrap: 'wrap', gap: space[3] },
  age: { flexGrow: 1, flexBasis: size.touchMin * 2.5 },
  none: { gap: space[1] },
  shot: { width: size.touchMin * 3.75, height: size.touchMin * 5, borderRadius: radius.card, overflow: 'hidden' },
  empty: { minHeight: size.touchMin * 5, height: 'auto', padding: space[3], gap: space[2], alignItems: 'center', justifyContent: 'center', backgroundColor: color.bg.surface, borderWidth: border.width, borderStyle: 'dashed', borderColor: color.line.control },
  state: { flexShrink: 1, paddingTop: border.focus },
  wrong: { color: color.status.danger },
});
