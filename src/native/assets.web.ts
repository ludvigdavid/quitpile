import { useEffect, useState } from 'react';
import { loadSounds } from './sound.web';

const PICTURES = [require('../../assets/pig.png'), require('../../assets/pig-front.png'), require('../../assets/atlas.png'), require('../../assets/money/coin.png')] as (string | { uri: string })[];
const LONG = 20000, SHORT = 6000; // ms. Nobody is locked out by a slow network, but without the pictures there is little to see
const picture = async (f: string | { uri: string }) => { const i = new window.Image(); i.src = typeof f === 'string' ? f : f.uri; await i.decode().catch(() => {}); return i; };
const kept: HTMLImageElement[] = []; // so the decoded pictures aren't thrown away before they are used
const within = (ms: number, job: Promise<unknown> | undefined) => Promise.race([job, new Promise(r => setTimeout(r, ms))]).catch(() => {});
const all = Promise.all([within(LONG, Promise.all(PICTURES.map(picture)).then(p => kept.push(...p))), within(SHORT, loadSounds()), within(SHORT, (window as { newest?: Promise<unknown> }).newest)]);
/** True when pictures and sounds are decoded and this is known to be the newest version, or when it has taken too long. */
export const useAssets = () => { const [ok, set] = useState(false); useEffect(() => { all.then(() => set(true)); }, []); return ok; };
