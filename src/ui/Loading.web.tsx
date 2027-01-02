import { useEffect } from 'react';

const LEAST = 1700, FADE = 340; // ms. LEAST: the cells of the loading page are in place and ticked
const wait = (ms: number) => new Promise(r => setTimeout(r, ms));
let begun = false;
/** The loading page is part of index.html (tools/load.html), so it is there before any code. It leaves when the app is drawn underneath and this is known to be the newest version, which may take 2.5 s at most. */
const lift = async () => {
  const page = document.getElementById('load'); if (!page) return;
  await (window as { newest?: Promise<unknown> }).newest;
  await wait(Math.max(120, LEAST - performance.now()));
  page.classList.add('done'); await wait(FADE); page.remove();
};
export const Loading = ({ ready, onGone }: { ready: boolean; onGone: () => void }) => {
  useEffect(() => { if (ready && !begun) { begun = true; lift().catch(() => document.getElementById('load')?.remove()).then(onGone); } }, [ready]);
  return null;
};
