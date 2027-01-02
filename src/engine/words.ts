// What she quit decides the words and the health steps.
import type { Save } from './time.ts';
type Words = { free: string; did: string; used: string; ask: string; without: string; add: string; icon: 'nosmoke' | 'novape' };
const SMOKE: Words = { free: 'Smoke-free', did: 'I smoked', used: 'What you smoked', ask: 'What did you smoke?', without: 'smoking', add: 'Add what you smoked', icon: 'nosmoke' }, VAPE: Words = { free: 'Vape-free', did: 'I vaped', used: 'What you vaped', ask: 'What did you vape?', without: 'vaping', add: 'Add what you vaped', icon: 'novape' };
export const words = (s: Pick<Save, 'quit'>) => (s.quit === 'vape' ? VAPE : SMOKE);
/** One and several of what she vaped. */
export const THINGS = { disposable: ['disposable', 'disposables'], pod: ['pod', 'pods'], bottle: ['bottle', 'bottles'] } as const;
