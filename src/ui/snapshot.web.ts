import { itemsOf, timeOf } from '../engine/items';
import { EDGES, TAILS } from './Medal';
import { PATHS, type IconName } from './icons';
import { present, SUN, type Opened } from './present';
import type { Look } from './taste';
import { mix } from './theme';
import { COLORS } from './confetti';

const W = 1080, H = 1350, CARD = 860, INK = '#1A1F27', SOFT = '#667080';
/** An opened reward as a picture that looks like the pop-up. Always light, so it suits any chat. */
export const snapshot: ((x: Opened, look: Look) => Promise<Blob>) | null = async ({ text, line, badge }, { fill, font }) => {
  const el = document.createElement('canvas'); el.width = W; el.height = H; const g = el.getContext('2d')!;
  const face = (px: number, name: string) => `${px}px ${name}`, at = (x: number, y: number, k: number, draw: () => void, turn = 0) => { g.save(); g.translate(x, y); g.rotate(turn); g.scale(k, k); draw(); g.restore(); };
  const shape = (d: string, color: string | CanvasGradient) => { g.fillStyle = color; g.fill(new Path2D(d)); }, stroke = (d: string, color: string | CanvasGradient, width: number) => { g.strokeStyle = color; g.lineWidth = width; g.lineCap = g.lineJoin = 'round'; g.stroke(new Path2D(d)); }, block = (x: number, y: number, w: number, h: number, r: number, color: string) => { g.fillStyle = color; g.beginPath(); g.roundRect(x, y, w, h, r); g.fill(); };
  await Promise.all([font.heavy, font.bold, font.huge].map(f => document.fonts.load(face(40, f)).catch(() => [])));
  /** In lines no wider than room; a word that is too long is cut. */
  const wrap = (t: string, room: number) => { const out: string[] = []; let now = ''; for (const word of t.split(' ')) { const next = now ? `${now} ${word}` : word; if (g.measureText(next).width <= room) { now = next; continue; } if (now) out.push(now); now = ''; for (const c of word) { if (now && g.measureText(now + c).width > room) { out.push(now); now = ''; } now += c; } } return now ? [...out, now] : out; };
  const items = itemsOf(text), many = items.length > 1, room = CARD - 120, head = many ? '' : items[0].what, time = many ? '' : timeOf(items[0]), heavy = (px: number) => { g.font = face(px * font.scale, font.heavy); };
  let px = 96, lines: string[]; do { px -= 4; heavy(px); lines = head ? wrap(head, room) : []; } while (px > 44 && (lines.length > 4 || head.split(' ').some(w => g.measureText(w).width > room)));
  const size = items.length > 4 ? 44 : 54, list = many ? items.map(x => { heavy(44); const t = timeOf(x), side = t ? g.measureText(t).width + 30 : 0; heavy(size); return { t, lines: wrap(x.what, room - side) }; }) : [], tall = (n: number) => n * size * 1.2 + (items.length > 4 ? 22 : 34), body = many ? list.reduce((n, x) => n + tall(x.lines.length), 10) : lines.length * px * 1.2 + (time ? 74 : 0);
  g.font = face(42 * font.scale, font.bold); const small = wrap(line, CARD - 120 - (badge ? 170 : 0)), wide = Math.max(...small.map(t => g.measureText(t).width));
  const row = Math.max(badge ? 150 : 0, small.length * 54), high = 190 + 56 + 26 + body + 40 + row + 64, top = (H - high) / 2 + 40, left = (W - CARD) / 2;

  const back = g.createLinearGradient(0, 0, 0, H); back.addColorStop(0, mix('#FFFFFF', fill, 0.1)); back.addColorStop(1, mix('#FFFFFF', fill, 0.24)); g.fillStyle = back; g.fillRect(0, 0, W, H);
  const ray = g.createRadialGradient(50, 50, 5, 50, 50, 50); ray.addColorStop(0, fill + '66'); ray.addColorStop(1, fill + '00'); at(W / 2 - 1000, top + high / 2 - 1000, 20, () => shape(SUN, ray));
  let seed = 7; const any = () => (seed = (seed * 16807) % 2147483647) / 2147483647; for (let i = 0; i < 90; i++) { const x = any() * W, y = any() * H, s = 14 + any() * 16, h = s * (0.5 + any() * 0.9), turn = any() * 6.3; at(x, y, 1, () => block(-s / 2, -h / 2, s, h, i % 4 ? 4 : s, COLORS[i % COLORS.length]), turn); }
  const fit = Math.min(1, 940 / high); g.translate(W / 2, H / 2 + (fit < 1 ? 100 : 40)); g.scale(fit, fit); g.translate(-W / 2, -H / 2 - 40); // a long list, with the bow still in the picture
  g.save(); g.shadowColor = fill + '59'; g.shadowBlur = 110; g.shadowOffsetY = 40; block(left, top, CARD, high, 88, '#FFFFFF'); g.restore();

  const { box, lid } = present(fill); at(W / 2 - 190, top - 220, 380 / 120, () => box.forEach(p => shape(p.d, p.color))); at(W / 2 + 56, top - 89, 380 / 120, () => { g.translate(-60, -60); lid.forEach(p => shape(p.d, p.color)); }, 0.297);

  g.textAlign = 'center'; g.textBaseline = 'alphabetic'; let y = top + 190 + 42; g.fillStyle = fill; g.font = face(46 * font.scale, font.heavy); g.fillText(many ? 'Your rewards' : 'Your reward', W / 2, y);
  y += 30; g.fillStyle = INK; g.font = face(px * font.scale, font.heavy); for (const t of lines) { y += px * 1.2; g.fillText(t, W / 2, y - px * 0.1); }
  if (time) { y += 74; g.fillStyle = fill; heavy(56); g.fillText(time, W / 2, y - 12); }
  if (many) { y += 10; list.forEach((x, i) => { const h = tall(x.lines.length); if (i) { g.fillStyle = '#EDF0F3'; g.fillRect((W - room) / 2, y - 1, room, 3); } g.textAlign = 'left'; g.fillStyle = INK; heavy(size); x.lines.forEach((t, k) => g.fillText(t, (W - room) / 2, y + h / 2 + (k - (x.lines.length - 1) / 2) * size * 1.2 + size * 0.35)); g.textAlign = 'right'; g.fillStyle = fill; heavy(44); g.fillText(x.t, (W + room) / 2, y + h / 2 + 15); y += h; }); }
  y += 40 + row / 2; const start = (W - wide - (badge ? 170 : 0)) / 2; g.textAlign = badge ? 'left' : 'center'; g.fillStyle = SOFT; g.font = face(42 * font.scale, font.bold); small.forEach((t, i) => g.fillText(t, badge ? start + 170 : W / 2, y + (i - (small.length - 1) / 2) * 54 + 15));
  if (badge) at(start, y - 74, 1.4, () => {
    const { kind, rank, big, small: word, icon } = badge, slope = (a: string, b: string) => { const s = g.createLinearGradient(7, 3, 93, 89); s.addColorStop(0, a); s.addColorStop(1, b); return s; }, round = (r: number) => `M${50 - r} 46a${r} ${r} 0 1 0 ${2 * r} 0a${r} ${r} 0 1 0 ${-2 * r} 0Z`;
    shape(TAILS, mix('#101828', fill, 0.72)); shape(EDGES[kind][rank - 1], slope(mix('#FFFFFF', fill, 0.62), fill)); shape(round(33.5), slope(fill, mix('#FFFFFF', fill, 0.8))); stroke(round(33.5), '#ffffff80', 1.3); if (rank > 1) { if (rank > 2) g.setLineDash([0.1, 4.66]); stroke(round(30.3), '#ffffff73', rank > 2 ? 1.6 : 1); g.setLineDash([]); }
    const size = big ? Math.min((word || icon ? 24.5 : 30) / font.tall, 56 / (Math.max(1.6, big.replace('.', '').length) * font.wide)) : 0, parts = [icon ? (big ? 20 : 40) : 0, size * font.tall, word ? 11 : 0].filter(Boolean); let from = 46 - (parts.reduce((a, b) => a + b, 0) + 3.5 * (parts.length - 1)) / 2; g.textAlign = 'center'; g.fillStyle = '#fff';
    if (icon) { const s = big ? 20 : 40; at(50 - s / 2, from, s / 24, () => stroke(PATHS[icon as IconName], '#fff', big ? 2.2 : 1.8)); from += s + 3.5; }
    if (big) { g.fillStyle = '#fff'; g.font = face(size, font.huge); g.fillText(big, 50, from + size * font.tall); from += size * font.tall + 3.5; }
    if (word) { g.font = face(11.5, font.heavy); g.fillText(word, 50, from + 9); }
  });
  return new Promise((done, no) => el.toBlob(b => (b ? done(b) : no(new Error('no picture'))), 'image/png'));
};
/** Opens the phone's share sheet with only the picture in it. Call it straight from a press, or the browser refuses. Where files can't be shared it is saved. */
export const sendPicture = async (b: Blob): Promise<'sent' | 'saved' | 'no'> => {
  const files = [new File([b], 'reward.png', { type: 'image/png' })];
  if (navigator.canShare?.({ files })) return navigator.share({ files }).then(() => 'sent', () => 'no');
  const a = document.createElement('a'); a.href = URL.createObjectURL(b); a.download = 'reward.png'; a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 6e4); return 'saved';
};
