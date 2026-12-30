import { useEffect, useState, type ComponentType, type PropsWithChildren } from 'react';
import { StyleSheet, View } from 'react-native';
import { shownName } from '../areas/names';
import { Text } from '../components/primitives';
import { Button, Checkbox, Choice, Sheet, Switch, styles, type TitleSize } from '../components/ui';
import { theme } from '../theme/tokens';
import { OWN, WORDS } from './copy';
import { ALL, privateConsentHolds, type Field } from './held';
import type { PageMember as Member, SeenState } from './member';
import * as own from './own';
import { at, CannotTell, ConsentText, Entrance, Entry, Fact, Go, Group, MemberPage, NotYet, Notice, Panel, Standing, type Frame } from './parts';
import * as press from './press';
import { sayMoment } from './typed';
import { emptied, type OwnView, type Spot, type View as PageName } from './way';

/**
 * The pages of the profile, of the consent for the two private fields and of the preferences (AC2's brief, D12 and D17; the interface standard, 12.2 and 12.3), and
 * what they share with the others. `own.ts` says what stands on each and what its button does.
 */
export type Props = Readonly<{ member: Member; seen: SeenState; frame: Frame }>;
type Limited = Exclude<Field, 'looking_for'>;

/** A page reads what it shows before it shows it. False until that has come, or has failed. */
export function useRead(member: Member, page: PageName): boolean {
  const [read, setRead] = useState(false);
  useEffect(() => {
    let here = true;
    void member.read(...(press.SHOWS[page] ?? [])).then(() => { if (here) setRead(true); });
    return () => { here = false; };
  }, [member, page]);
  return read;
}
/** The answers of one list, in the server's order: one of them, or as many as it allows. */
export function Answers({ values, limit, chosen, onChange, disabled, testID }: { values: readonly { id: string; label: string }[]; limit: number | null; chosen: readonly string[]; onChange: (chosen: readonly string[]) => void; disabled: boolean; testID: string }) {
  return values.map(({ id, label }) => {
    const on = chosen.includes(id);
    if (limit === 1) return <Choice key={id} label={label} selected={on} edged disabled={disabled} onPress={() => onChange([id])} testID={`${testID}-${id}`} />;
    return <Checkbox key={id} text={label} checked={on} edged disabled={disabled || (!on && limit !== null && chosen.length >= limit)} onPress={() => onChange(on ? chosen.filter(each => each !== id) : [...chosen, id])} testID={`${testID}-${id}`} />;
  });
}

/** Before a consent is taken back: all that follows from it. The safe button is the main one, and the other says what it does (the interface standard, 12.3 and 12.4). */
export function TakeBack({ open, member, seen, lines, onTake, children }: PropsWithChildren<{ open: boolean; member: Member; seen: SeenState; lines: readonly string[]; onTake: () => void }>) {
  const { pressing, said } = seen.way;
  return <Sheet open={open} title={WORDS.take_back_title} onClose={() => press.closeSheet(member)} testID="take-back-sheet">
    {lines.map(line => <Text key={line} style={styles.body}>{line}</Text>)}
    {children}
    <Notice said={open ? said : null} />
    <Button label={WORDS.keep_consent} disabled={pressing} onPress={() => press.closeSheet(member)} testID="keep-consent" />
    <Button label={WORDS.take_back} destructive waiting={pressing ? WORDS.saving : undefined} onPress={onTake} testID="take-back-now" />
  </Sheet>;
}

/** One page that hangs from the member's own, in each of its states. Its button stands in a bar that is always in view, with what was said of the last press above it. */
function OwnPart({ member, seen, frame, page, title, size, lines, spots = [], label, onGo, sheet, unsure = false, children }: PropsWithChildren<Props & { page: PageName; title: string; size?: TitleSize; lines?: readonly string[]; spots?: readonly Spot[]; label?: string; onGo?: (member: Member) => Promise<void>; /** What was said is on the sheet that is open. */ sheet?: boolean; /** The page says by itself what it cannot tell. */ unsure?: boolean }>) {
  const read = useRead(member, page), { held, way, trouble } = seen, lacking = press.lacks(page, held), ready = read && !lacking, busy = way.pressing, again = () => void press.askAgain(member), said = sheet || (ready && way.said?.at && spots.includes(way.said.at)) ? null : way.said;
  return <MemberPage name={page.replaceAll('_', '-')} title={title} size={size} lines={ready ? lines : []} frame={frame} onBack={() => { press.back(member); }} below={ready && onGo ? <View style={styles.group}><Notice said={said} /><Button label={label ?? WORDS.save_answer} waiting={busy && !sheet ? press.busy(seen) : undefined} onPress={() => void press.pressOn(member, page, onGo)} testID="save" /></View> : undefined}>
    {!ready ? <NotYet failed={read && lacking} busy={busy} onAgain={again} /> : <>
      {!onGo && <Notice said={said} />}
      {children}
      {trouble && !unsure && <View style={styles.group} testID="page-old"><Standing>{OWN.old}</Standing><Button label={WORDS.try_again} secondary disabled={busy} onPress={again} testID="ask-again" /></View>}
    </>}
  </MemberPage>;
}

// -- The profile ----------------------------------------------------------------------------------

const ProfilePage = (props: Props) => <OwnPart {...props} page="profile" title={WORDS.profile}>
  <Panel>{own.profileRows(props.seen, shownName).map(({ opens, label, line }, index) => <Entrance key={opens} first={index === 0} label={label} line={line} onPress={() => press.openPage(props.member, opens)} testID={`row-${opens.replaceAll('_', '-')}`} />)}</Panel>
</OwnPart>;
const NamePage = (props: Props) => <OwnPart {...props} page="name" title={OWN.name_title} spots={['name']} label={OWN.save_name} onGo={own.pressName}>
  <Entry label={WORDS.name} hint={WORDS.name_shows} testID="name" value={press.chosenName(props.seen)} onChangeText={name => press.edit(props.member, { name })} editable={!props.seen.way.pressing} autoCapitalize="words" maxLength={200} said={at(props.seen.way.said, 'name')} />
</OwnPart>;
const WordsPage = (props: Props) => <OwnPart {...props} page="words" title={OWN.words_title} lines={[WORDS.words_show]} spots={['summary']} label={OWN.save_words} onGo={own.pressWords}>
  <Entry label={WORDS.few_words} hint={OWN.words_hint} testID="summary" value={own.chosenWords(props.seen)} onChangeText={summary => press.edit(props.member, { summary })} editable={!props.seen.way.pressing} autoCorrect autoCapitalize="sentences" multiline maxLength={2_000} said={at(props.seen.way.said, 'summary')} />
</OwnPart>;

const FIELD = {
  gender: { title: WORDS.gender_title, label: WORDS.save_gender, held: WORDS.your_gender, size: 'title' }, orientation: { title: WORDS.orientation_title, label: WORDS.save_answer, held: WORDS.orientation, size: 'heading' }, relationship_status: { title: OWN.status_title, label: WORDS.save_answer, held: WORDS.relationship_status, size: 'heading' },
} as const;
/** Gender, sexual orientation or relationship status: the answer, own words where the server takes them, and the switch with what each position means (FD-1 to FD-4). */
function FieldPage({ field, ...props }: Props & { field: Limited }) {
  const { member, seen } = props, { held, way } = seen, { catalog, fields } = held, { title, label, held: name, size: titled } = FIELD[field], { values, words, shows, until, again } = own.chosenField(seen, field), changes = own.changesLine(member, field), hidden = field !== 'gender', busy = way.pressing, sheet = way.sheet === 'withdraw_private';
  return <OwnPart {...props} page={`field_${field}`} title={title} size={titled} spots={['words']} label={label} onGo={own.pressField} sheet={sheet}>
    {fields?.[field].choose_again && <Standing>{OWN.choose_again}</Standing>}
    {changes && <Standing testID={changes === WORDS.last_change ? 'last-change' : 'changes-unknown'}>{changes}</Standing>}
    {until !== null ? <View style={styles.fieldGroup}><Fact label={name} testID="answer">{press.labelsOf(catalog, field, values) || WORDS.not_answered}</Fact><Text style={styles.small} testID="again-from">{WORDS.again_from(sayMoment(until))}</Text></View>
      : <Group><Answers values={catalog?.[field].values ?? []} limit={catalog?.[field].pick_limit ?? null} chosen={values} disabled={busy} onChange={chosen => press.edit(member, { [field]: chosen })} testID={field} />
        {hidden && <Choice label={WORDS.not_answered} selected={values.length === 0 && !again} edged disabled={busy} onPress={() => press.edit(member, { [field]: null })} testID={`${field}-none`} />}</Group>}
    {field !== 'relationship_status' && <Entry label={WORDS.own_words} hint={WORDS.own_words_hint} testID="own-words" value={words} onChangeText={text => press.edit(member, { words: text })} editable={!busy} maxLength={120} said={at(way.said, 'words')} />}
    {own.wordsAlone(seen, field) && <Standing testID="words-alone">{OWN.words_alone}</Standing>}
    <Switch label={WORDS.show} line={shows ? WORDS.show_on : WORDS.show_off} on={shows} disabled={busy} onPress={() => press.edit(member, { shows: !shows })} testID="shows" />
    {own.wordsStillShow(seen, field) && <Standing testID="words-still-show">{OWN.words_still_show}</Standing>}
    {hidden && <Go label={WORDS.take_back} disabled={busy} onPress={() => press.openSheet(member, 'withdraw_private')} testID="take-back" />}
    {hidden && <TakeBackPrivate member={member} seen={seen} open={sheet} />}
  </OwnPart>;
}
/** What is removed, what changes for who sees whom, and what could not be answered again: all of it before anything happens (TB-1 to TB-3). */
function TakeBackPrivate({ member, seen, open }: { member: Member; seen: SeenState; open: boolean }) {
  const { text, limits } = own.whatWithdrawingRemoves(seen, member.failed('limits'));
  return <TakeBack open={open} member={member} seen={seen} lines={[text]} onTake={() => void own.pressWithdrawPrivate(member)}>{limits.map(line => <Standing key={line} testID="no-change-left">{line}</Standing>)}</TakeBack>;
}
function KindsPage(props: Props) {
  const { member, seen } = props, { held: { catalog, fields }, way } = seen, chosen = own.chosenKinds(seen), first = own.firstKind(seen), box = (id: string, testID = 'kind') => <Checkbox key={id} text={press.labelsOf(catalog, 'looking_for', [id])} line={id === first ? WORDS.comes_first : undefined} checked={chosen.includes(id)} edged disabled={way.pressing} onPress={() => own.chooseKind(member, id)} testID={`${testID}-${id}`} />;
  return <OwnPart {...props} page="field_looking_for" title={WORDS.looking_title} lines={[catalog?.looking_for.narrowable === false ? OWN.looking_text_alone : WORDS.looking_text]} label={WORDS.save_choices} onGo={own.pressKinds}>
    {fields?.looking_for.choose_again && <Standing>{OWN.choose_again}</Standing>}
    <Group>{(catalog?.looking_for_answers ?? []).map(({ id, finer_ids }) => <View key={id} style={styles.group}>{box(id)}
      {chosen.includes(id) && finer_ids.length > 0 && <View style={[styles.group, look.finer]} testID="finer"><Text style={styles.fieldLabel}>{WORDS.finer}</Text><Text style={styles.small}>{WORDS.finer_text}</Text>{finer_ids.map(finer => box(finer, 'finer'))}</View>}</View>)}</Group>
  </OwnPart>;
}

// -- The consent for the two private fields -------------------------------------------------------

function PrivateConsentPage(props: Props) {
  const { member, seen } = props, { held, way } = seen, { sensitive, catalog } = held, given = privateConsentHolds(held), stands = sensitive?.state === 'accepted', sheet = way.sheet === 'withdraw_private', ticked = press.agreedPrivately(seen), unsure = press.cannotTell(member, 'sensitive');
  return <OwnPart {...props} page="private_consent" title={press.newPrivateText(seen) && !given ? WORDS.consent_changed_title : WORDS.consent_yours} size="title" lines={[OWN.private_consent_text]} label={WORDS.save_consent} onGo={own.pressGivePrivate} sheet={sheet} unsure={unsure}>
    {catalog && <ConsentText>{catalog.consents.sensitive_profile.text}</ConsentText>}
    {given ? unsure ? <CannotTell busy={way.pressing && !sheet} onAgain={() => void press.askAgain(member)} /> : <Standing kind="success" testID="consent-given">{OWN.consent_given}</Standing> : <Checkbox text={WORDS.agree} checked={ticked} edged disabled={way.pressing} onPress={() => press.tickPrivate(member)} testID="agree" />}
    {emptied(seen, 'agreed_private') && way.said?.text !== WORDS.consent_emptied && <Standing testID="box-emptied">{WORDS.consent_emptied}</Standing>}
    {stands && <Go label={WORDS.take_back} onward={false} disabled={way.pressing} onPress={() => press.openSheet(member, 'withdraw_private')} testID="take-back" />}
    <TakeBackPrivate member={member} seen={seen} open={sheet} />
  </OwnPart>;
}

// -- Whom they want to see -------------------------------------------------------------------------

const PreferencesPage = (props: Props) => <OwnPart {...props} page="preferences" title={OWN.preferences}>
  <Panel>{own.preferenceRows(props.seen).map(({ opens, label, line }, index) => <Entrance key={opens} first={index === 0} label={label} line={line} onPress={() => press.openPage(props.member, opens)} testID={`row-${opens.replaceAll('_', '-')}`} />)}</Panel>
</OwnPart>;
/** Whom the member wants to see by one field. Each carries OD-64's notice, and saves that one set alone. */
function SetPage({ field, ...props }: Props & { field: Field }) {
  const { member, seen } = props, { held: { catalog }, way } = seen, chosen = own.chosenSet(seen, field), off = catalog?.[field].narrowable === false, busy = way.pressing;
  return <OwnPart {...props} page={`see_${field}`} title={OWN.by[field]} size={field === 'gender' ? 'title' : field === 'looking_for' ? undefined : 'heading'} lines={[WORDS.whom_text]} spots={['genders']} label={WORDS.save_choices} onGo={own.pressSet}>
    {own.onlyEveryone(seen, field) && <Standing testID="only-everyone">{OWN.only_everyone}</Standing>}
    <Group said={at(way.said, 'genders')}>{[{ id: ALL, label: WORDS.everyone }, ...(off ? [] : catalog?.[field].values ?? [])].map(({ id, label }) => <Checkbox key={id} text={label} checked={chosen.includes(id)} edged disabled={busy || off} onPress={() => own.chooseSet(member, id)} testID={`accepts-${id}`} />)}</Group>
    <Standing testID="both-ways">{WORDS.both_ways}</Standing>
    {field === 'looking_for' && own.goTogether(seen) && <Text style={styles.small} testID="goes-together">{OWN.goes_together}</Text>}
    {own.othersInTheWay(seen, field).map(({ field: other, why }) => <View key={other} style={styles.group} testID={`in-the-way-${other}`}>
      <Standing kind="error">{OWN.in_the_way(other, why, field)}</Standing>
      {why === 'consent' && <Button label={OWN.read_text} secondary disabled={busy} onPress={() => own.readTextFirst(member)} testID="read-text" />}
      <Button label={OWN.back_to_everyone} secondary disabled={busy} onPress={() => press.putBack(member, other)} testID={`everyone-${other}`} />
    </View>)}
    {(way.typed.everyone ?? []).map(other => <Standing key={other}>{OWN.put_back(other, WORDS.save_choices)}</Standing>)}
  </OwnPart>;
}
function AgesPage(props: Props) {
  const { member, seen } = props, ages = press.chosenAges(seen), age = (label: string, name: 'from' | 'to', placeholder?: string) => <View style={look.age}><Entry label={label} testID={`age-${name}`} value={ages[name]} placeholder={placeholder} onChangeText={text => press.edit(member, { [name]: text })} editable={!seen.way.pressing} inputMode="numeric" maxLength={3} /></View>;
  return <OwnPart {...props} page="see_ages" title={OWN.ages_title} lines={[OWN.whom_ages]} spots={['ages']} label={WORDS.save_choices} onGo={own.pressAges}>
    <Group said={at(seen.way.said, 'ages')}><View style={look.ages}>{age(WORDS.from, 'from')}{age(WORDS.to, 'to', WORDS.any_age)}</View></Group>
    <Standing testID="both-ways">{own.agesNotice(seen.held)}</Standing>
  </OwnPart>;
}
const DistancePage = (props: Props) => <OwnPart {...props} page="see_distance" title={OWN.distance_title} lines={[WORDS.distance_text]} label={WORDS.save_choices} onGo={own.pressDistance}>
  <Group>{(props.seen.held.catalog?.location.distance_choices ?? []).map(({ id, label }) => <Choice key={id} label={label} selected={id === own.chosenDistance(props.seen)} edged disabled={props.seen.way.pressing} onPress={() => press.edit(props.member, { distance: id })} testID={`distance-${id}`} />)}</Group>
</OwnPart>;

export const OWN_PAGES: Readonly<Record<Exclude<OwnView, 'help' | 'your_consent' | 'photos'>, ComponentType<Props>>> = {
  profile: ProfilePage, name: NamePage, words: WordsPage, field_gender: props => <FieldPage {...props} field="gender" />, field_orientation: props => <FieldPage {...props} field="orientation" />, field_relationship_status: props => <FieldPage {...props} field="relationship_status" />, field_looking_for: KindsPage, private_consent: PrivateConsentPage,
  preferences: PreferencesPage, see_gender: props => <SetPage {...props} field="gender" />, see_orientation: props => <SetPage {...props} field="orientation" />, see_looking_for: props => <SetPage {...props} field="looking_for" />, see_relationship_status: props => <SetPage {...props} field="relationship_status" />, see_ages: AgesPage, see_distance: DistancePage,
};
const { size, space } = theme;
const look = StyleSheet.create({ ages: { flexDirection: 'row', flexWrap: 'wrap', gap: space[3] }, age: { flexGrow: 1, flexBasis: size.touchMin * 2.5 }, finer: { marginLeft: space[6] } });
