import { useEffect } from 'react';

const MOVE = 700, LANDED = 0.82; // ms, and the part of a round (tools/load.html) after which the coin is in and the pig is still
const wait = (ms: number) => new Promise(r => setTimeout(r, ms)), frame = () => new Promise(requestAnimationFrame);
const find = (id: string) => document.querySelector<HTMLElement>(`[data-testid="${id}"]`);
let gone = false;

/** The loading page is part of index.html (tools/load.html), so it is there before any code. This takes it away: its pig moves to where the real one is, and becomes it. */
const lift = async () => {
  const page = document.getElementById('load');
  if (!page) return;
  const drawn = () => ['pig-back', 'pig-front'].every(id => find(id)?.querySelector('img'));
  for (let t = 0; t < 1500 && !drawn(); t += 30) await wait(30);
  await wait(120); // let the phone finish drawing what is underneath
  const drop = page.querySelector('.drop')?.getAnimations?.()[0], part = () => drop?.effect?.getComputedTiming().progress ?? 1;
  for (const t = performance.now(); performance.now() - t < 4500 && part() < LANDED;) await frame(); // always a whole round
  const pig = page.querySelector<HTMLElement>('.pig')!, real = ['pig-back', 'pig-front'].map(find), to = real[0]?.getBoundingClientRect(), at = pig.getBoundingClientRect();
  page.classList.add('done');
  if (to && !window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
    for (const r of real) if (r) r.style.visibility = 'hidden'; // one pig at a time
    pig.style.transform = `translate(${to.x + to.width / 2 - at.x - at.width / 2}px,${to.y + to.height / 2 - at.y - at.height / 2}px) scale(${to.width / at.width})`;
    await wait(MOVE);
    for (const r of real) if (r) r.style.visibility = '';
    await frame(); await frame();
  } else await wait(MOVE);
  page.remove();
};
export const Loading = ({ ready, onGone }: { ready: boolean; onGone: () => void }) => {
  useEffect(() => { if (ready && !gone) { gone = true; lift().catch(() => document.getElementById('load')?.remove()).then(onGone); } }, [ready]);
  return null;
};
