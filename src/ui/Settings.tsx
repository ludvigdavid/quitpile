import { useEffect, useState } from 'react';
import { Text, View } from 'react-native';
import { version } from '../../package.json';
import { again, canUndo, habitNow, inWords, key, longest, quitAt, undo, type Save } from '../engine/time';
import { words } from '../engine/words';
import { online } from '../online';
import type { BetaDoors } from '../store';
import { Bubble, Fold, Line, Rise, Title } from './Cell';
import { Habits } from './Habits';
import { Icon, type IconName } from './icons';
import { shortDate } from './Month';
import { Chips } from './inputs';
import { Button, Press, T } from './parts';
import { Beta } from './Beta';
import { hush, pop } from './sound';
import { QuitTime } from './QuitTime';
import { fontOf, FONTS, loadFont, useTaste, type Font } from './taste';
import { accentOf, ACCENTS, C } from './theme';

const Head = ({ icon, name, value }: { icon: IconName; name: string; value?: string }) => <View style={{ flexDirection: 'row', alignItems: 'center', gap: 12 }}><Bubble name={icon} /><T size={17} w="heavy" style={{ flex: 1 }}>{name}</T>{value ? <T size={15} color={C.soft}>{value}</T> : null}</View>;
const THEMES = { '': 'Automatic', light: 'Light', dark: 'Dark' } as const;
/** A font shown by itself. Its files are fetched when it is first shown. */
const FontChoice = ({ font, on, onPick, width }: { font: Font; on: boolean; onPick: () => void; width: number }) => {
  const { accent } = useTaste(), [here, setHere] = useState(on), big = 30 / font.tall;
  useEffect(() => { if (!here) loadFont(font).then(() => setHere(true), () => {}); }, []);
  return (
    <Press id={'font-' + font.name} label={`${font.name} font`} selected={on} disabled={!here} onPress={onPick} style={{ width, height: 90, borderRadius: 18, borderWidth: 2, borderColor: on ? accent : C.line, alignItems: 'center', overflow: 'hidden' }}>
      <Text maxFontSizeMultiplier={1} style={{ position: 'absolute', top: 47 - big * font.base, fontFamily: font.huge, fontSize: big, lineHeight: big * 1.2, color: accent, opacity: here ? 1 : 0 }}>12</Text>
      <Text maxFontSizeMultiplier={1} style={{ position: 'absolute', bottom: 7, fontFamily: font.heavy, fontSize: 12.5 * font.scale, lineHeight: 20, color: C.ink, opacity: here ? 1 : 0 }}>{font.name}</Text>
    </Press>
  );
};
export const Settings = ({ save, now, put, width, open, onBack, beta, onBadges }: { save: Save; now: number; put: (s: Save) => void; beta: BetaDoors; onBadges: () => void; width: number; /** Opened from another page. */ open?: string; onBack: () => void }) => {
  const w = words(save), d = new Date(save.since), h = habitNow(save), { accent, tint } = useTaste(), [turn, setTurn] = useState(0), done = (s: Save) => { put(s); setTurn(turn + 1); }; // a new turn closes the cells again
  return <View key={turn} style={{ gap: 12 }}>
    <Title before={<Press id="back" label="Back" onPress={onBack} style={{ width: 44, height: 44, borderRadius: 22, alignItems: 'center', justifyContent: 'center', backgroundColor: tint }}><Icon name="left" size={22} width={2.5} color={accent} /></Press>}>Settings</Title>
    <Rise><Fold id="set-quit" head={<Head icon="calendar" name="Quit date" value={`${shortDate(key(d))}, ${String(d.getHours()).padStart(2, '0')}:${String(d.getMinutes()).padStart(2, '0')}`} />}><QuitTime at={save.since} now={now} onSave={t => done(quitAt(save, t))} /></Fold></Rise>
    <Rise i={1}><Fold id="set-habits" start={open === 'habits' && !turn} head={<Head icon={w.icon} name={w.used} value={!h ? 'Add' : h.vape ? `${Math.round(1 / h.perDay)} ${Math.round(1 / h.perDay) === 1 ? 'day' : 'days'} each` : `${h.perDay} a day`} />}><Habits save={save} put={done} choose /></Fold></Rise>
    <Rise i={2}><Fold id="set-theme" head={<Head icon="moon" name="Appearance" value={THEMES[save.theme ?? '']} />}><Chips items={Object.values(THEMES)} value={THEMES[save.theme ?? '']} onPick={t => put({ ...save, theme: t === 'Dark' ? 'dark' : t === 'Light' ? 'light' : undefined })} />{save.theme ? null : <T size={14} color={C.soft} center>Follows your phone.</T>}</Fold></Rise>
    <Rise i={3}><Fold id="set-colour" head={<Head icon="drop" name="Color" value={accentOf(save.look).name} />}><View style={{ flexDirection: 'row', justifyContent: 'space-between' }}>{ACCENTS.map(a => <Press key={a.name} id={'colour-' + a.name} label={a.name} selected={a === accentOf(save.look)} onPress={() => put({ ...save, look: a.name })} style={{ alignItems: 'center', gap: 4 }}><View style={{ width: 46, height: 46, borderRadius: 16, backgroundColor: a.color, alignItems: 'center', justifyContent: 'center' }}>{a === accentOf(save.look) ? <Icon name="check" color="#fff" width={3} /> : null}</View><T size={13} color={C.soft}>{a.name}</T></Press>)}</View></Fold></Rise>
    <Rise i={4}><Fold id="set-font" head={<Head icon="letter" name="Font" value={fontOf(save.font).name} />}><View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 10 }}>{FONTS.map(f => <FontChoice key={f.name} font={f} width={(width - 40 - 32 - 20.5) / 3} on={f === fontOf(save.font)} onPick={() => put({ ...save, font: f.name })} />)}</View></Fold></Rise>
    <Rise i={5}><Fold id="set-sound" head={<Head icon={save.quiet ? 'mute' : 'sound'} name="Sound" value={save.quiet ? 'Off' : 'On'} />}><Chips items={['On', 'Off'] as const} value={save.quiet ? 'Off' : 'On'} onPick={v => { hush(v === 'Off'); if (v === 'On') pop(); put({ ...save, quiet: v === 'Off' ? true : undefined }); }} /><T size={14} color={C.soft} center>A pop with the confetti, and trumpets for what you achieve. Off when your phone is silent.</T></Fold></Rise>
    {save.since > now ? null : <Rise i={6}><Fold id="set-smoked" head={<Head icon="undo" name={canUndo(save, now) ? 'Started again' : w.did} />}>
      <T size={16} color={C.soft}>{canUndo(save, now) ? 'You started again less than a day ago. You can take that back.' : "It's up to you. If you start again, your longest time, your days and your savings are kept."}</T>
      <Line name="Longest time" value={inWords(longest(save, now))} />
      {canUndo(save, now) ? <Button id="undo" text="Take it back" onPress={() => done(undo(save))} /> : <Button id="again" text="Start again from now" onPress={() => done(again(save, Date.now()))} />}
    </Fold></Rise>}
    <Rise i={7}><Fold id="set-about" head={<Head icon="info" name="About" value={version} />}><T size={16} color={C.soft}>{online ? 'Your days, habits and money are stored on this phone only.' : 'Everything is stored on this phone only.'} The health steps come from {save.quit === 'vape' ? 'the US National Cancer Institute and published studies on vaping' : 'the World Health Organization, the CDC, the NHS and published studies'}. They are about people in general and can't replace a doctor.</T></Fold></Rise>
    <Rise i={8}><Fold id="set-beta" head={<Head icon="sparkle" name="Beta test" value={save.beta ? 'On' : 'Off'} />}><Beta save={save} now={now} put={put} doors={beta} onBadges={onBadges} /></Fold></Rise>
  </View>;
};
