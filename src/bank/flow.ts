// The coins on their way into the piggy bank, and the confetti. Set paths, no physics. Distances in points, time in milliseconds.
export type Coin = { at: number; /** How long it takes to slip in once it is at the slot. */ slip: number; from: number; turn: number; lean: number; out: boolean; done: boolean; value: number | null; last: boolean };
export type Bit = { x: number; y: number; vx: number; vy: number; a: number; va: number; size: number; life: number; colour: number; flip: number };
export type Place = { x: number; y: number; a: number; /** 0 seen from the front, 1 from the side. */ edge: number };

const FALL = 470, LEAP = 560;
/** When each coin starts, in ms: slowly at first, then faster and faster, and the last one by itself. */
export const schedule = (n: number): number[] => {
  const fast = Math.max(34, Math.min(62, 3000 / Math.max(1, n))), out: number[] = [];
  let t = 0;
  for (let i = 0; i < n; i++) { if (i) t += i === n - 1 ? 430 : i === n - 2 ? 190 : Math.max(fast, 330 * 0.8 ** (i - 1)); out.push(t); }
  return out;
};

export class Flow {
  coins: Coin[] = [];
  bits: Bit[] = [];
  private time = 0;
  /** A coin has gone in: the value to show, or null for a coin that was overtaken by a newer count. gap: ms since the one before. */
  onIn: (value: number | null, last: boolean, gap: number) => void = () => {};
  onOut: () => void = () => {};
  private before = 0;
  /** x and y: the middle of the slot. r: the coin's radius. */
  slot: { x: number; y: number; slope: number };
  r: number;
  constructor(slot: { x: number; y: number; slope: number }, r: number) { this.slot = slot; this.r = r; }

  /** One coin for each value, and the value is told when its coin has gone in. */
  drop(values: number[], delay: number) {
    this.stop();
    const at = schedule(values.length);
    values.forEach((value, i) => {
      const gap = (at[i + 1] ?? at[i] + 999) - at[i];
      this.coins.push({ at: this.time + delay + at[i], slip: Math.max(70, Math.min(170, gap * 1.3)), from: (Math.random() - 0.5) * 46, turn: (Math.random() < 0.5 ? -1 : 1) * Math.PI * (1 + Math.floor(Math.random() * 2)), lean: (Math.random() - 0.5) * 1.2, out: false, done: false, value, last: i === values.length - 1 });
    });
  }
  /** Coins leap out of the slot again. */
  leave(n: number) {
    this.stop();
    for (let i = 0; i < Math.min(n, 14); i++) this.coins.push({ at: this.time + i * 42, slip: 0, from: (Math.random() - 0.5) * 190, turn: Math.PI * 3, lean: (Math.random() - 0.5) * 3, out: true, done: false, value: null, last: false });
  }
  /** Drops what has not started yet. Coins already in the air go on, without a value. */
  private stop() { this.coins = this.coins.filter(c => c.at <= this.time); for (const c of this.coins) { c.value = null; c.last = false; } }
  clear() { this.coins = []; this.bits = []; }

  confetti(x: number, y: number) {
    for (let i = 0; i < 90; i++) {
      const a = -Math.PI / 2 + (Math.random() - 0.5) * 2.1, v = 9 + Math.random() * 15;
      this.bits.push({ x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v * 1.15, a: Math.random() * 6, va: (Math.random() - 0.5) * 0.4, size: 0.8 + Math.random() * 0.7, life: 130 + Math.random() * 60, colour: i % 5, flip: Math.random() * 6 });
    }
  }
  get busy() { return this.coins.length > 0 || this.bits.length > 0; }

  /** Where a coin is now, or null while it waits. */
  place(c: Coin): Place | null {
    const t = this.time - c.at, { slot, r } = this;
    if (t < 0) return null;
    if (c.out) {
      const p = Math.min(1, t / LEAP), up = 1 - (1 - p) ** 1.8;
      return { x: slot.x + c.from * p ** 1.3, y: slot.y + r - (slot.y + r + 60) * up, a: c.lean * p, edge: Math.abs(Math.sin(c.turn * p)) };
    }
    const top = slot.y - r * 0.8; // here its lower edge is in the slot
    if (t < FALL) {
      const p = t / FALL, q = Math.min(1, p / 0.86), e = q * q * (3 - 2 * q);
      return { x: slot.x + c.from * (1 - e), y: -40 + (top + 40) * p ** 1.75, a: c.lean * (1 - e) + slot.slope * e, edge: Math.abs(Math.sin(c.turn * (1 - e))) };
    }
    const p = Math.min(1, (t - FALL) / c.slip);
    return { x: slot.x, y: top + r * 2.1 * p ** 1.5, a: slot.slope, edge: 0 };
  }

  /** Moves everything forward by the time since the last frame. */
  advance(ms: number) {
    this.time += ms;
    for (const c of this.coins) {
      const t = this.time - c.at;
      if (c.out) { if (t >= 0 && !c.value) { c.value = 1; this.onOut(); } if (t > LEAP) c.done = true; continue; }
      if (t >= FALL + c.slip) { c.done = true; const gap = this.time - this.before; this.before = this.time; this.onIn(c.value, c.last, gap); }
    }
    this.coins = this.coins.filter(c => !c.done);
    const k = ms / (1000 / 60), slow = 0.955 ** k;
    for (const b of this.bits) {
      b.vx *= slow; b.vy = b.vy * slow + 0.28 * k; b.x += (b.vx + Math.sin(b.flip) * 0.7) * k; b.y += b.vy * k;
      b.a += b.va * k; b.flip += 0.16 * k; b.life -= k;
    }
    if (this.bits.length) this.bits = this.bits.filter(b => b.life > 0);
  }
}
