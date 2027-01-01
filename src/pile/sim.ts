// The money's physics. Knows nothing about drawing. Distances in points, time in milliseconds.
import Matter from 'matter-js';
import { compose, count, Kind, Pile } from '../engine/pile';

const { Engine, Bodies, Body, Composite, Sleeping, Events } = Matter;
export const STEP = 1000 / 60;
const AREA: Record<Kind, number> = { coin: 660, bill: 1200, bag: 1800, bar: 1300 };
const KINDS: Kind[] = ['bar', 'bag', 'bill', 'coin'];

export type Item = { body: Matter.Body; kind: Kind; ox: number; oy: number; rest: number; flip: number; speed: number; dying: number; px: number; py: number; pa: number };
export type Bit = { x: number; y: number; vx: number; vy: number; a: number; va: number; size: number; life: number; colour: number; flip: number; star: boolean };
type Drop = { kind: Kind; at: number; x?: number; y?: number };

export class Sim {
  engine = Engine.create({ enableSleeping: true, positionIterations: 6, velocityIterations: 4 });
  items: Item[] = [];
  bits: Bit[] = [];
  scale = 1;
  time = 0;
  private queue: Drop[] = [];
  private want: Pile | null = null; // swap to this once all drops have landed
  private swapAt = 0;
  private carry = 0;
  private cost = 1; // what a step takes on this phone, in ms
  /** How far we are between the last two steps, 0 to 1. */
  between = 1;
  onHit: (kind: Kind, force: number) => void = () => {};
  onSwap: () => void = () => {};

  /** high: how many points above the floor are free for the pile. */
  constructor(public w: number, public floor: number, private high: number) {
    const o = { isStatic: true, friction: 0.6, restitution: 0.1 };
    Composite.add(this.engine.world, [
      Bodies.rectangle(w / 2, floor + 200, w + 800, 400, o),
      Bodies.rectangle(-200, floor - 1000, 400, 4000, { ...o, friction: 0.05 }),
      Bodies.rectangle(w + 200, floor - 1000, 400, 4000, { ...o, friction: 0.05 }),
    ]);
    Events.on(this.engine, 'collisionStart', e => {
      for (const p of e.pairs) {
        const v = Math.hypot(p.bodyA.velocity.x - p.bodyB.velocity.x, p.bodyA.velocity.y - p.bodyB.velocity.y);
        if (v < 2.2) continue;
        const it = this.items.find(i => i.body === p.bodyA || i.body === p.bodyB);
        if (it) this.onHit(it.kind, Math.min(1, v / 14));
      }
    });
  }

  /** The pile for this many cigarettes, falling in from above with the heavy things first. */
  fill(cigarettes: number) {
    for (const i of this.items) Composite.remove(this.engine.world, i.body);
    this.items = []; this.queue = []; this.want = null;
    const p = compose(cigarettes);
    this.rescale(p);
    let t = this.time + 150;
    const gap = Math.min(45, 2200 / Math.max(1, count(p)));
    for (const kind of KINDS) for (let i = 0; i < p[kind]; i++) this.queue.push({ kind, at: (t += kind === 'coin' ? gap : gap * 1.8) });
  }
  /** One coin per cigarette rains down; when they have landed, old coins are swapped for bigger things. */
  rain(coins: number, total: number, delay = 0) {
    this.want = compose(total);
    let t = Math.max(this.time + delay, this.queue.length ? this.queue[this.queue.length - 1].at : 0);
    const n = Math.min(coins, 60), now = { coin: n, bill: 0, bag: 0, bar: 0 };
    for (const i of this.items) now[i.kind]++;
    this.rescale(now); // room for the new coins before the old ones are swapped
    const gap = Math.max(28, Math.min(85, 1500 / n));
    for (let i = 0; i < n; i++) this.queue.push({ kind: 'coin', at: (t += gap * (0.6 + Math.random() * 0.8)) });
    this.swapAt = t + 1500;
  }
  /** Goes straight to this many cigarettes, for corrections. */
  settle(total: number) { this.want = compose(total); this.swapAt = this.time; }

  private rescale(p: Pile) {
    const area = KINDS.reduce((a, k) => a + p[k] * AREA[k], 0) / 0.8;
    const room = this.w * Math.min(270, this.high * 0.72);
    const s = Math.max(0.42, Math.min(1.45, Math.sqrt(room / Math.max(1, area))));
    const f = s / this.scale;
    if (Math.abs(f - 1) < 0.05) return;
    for (const i of this.items) { Body.scale(i.body, f, f); i.ox *= f; i.oy *= f; }
    this.scale = s; this.wake();
  }
  private add({ kind, x, y }: Drop) {
    const s = this.scale, px = x ?? this.w * (0.5 + (Math.random() + Math.random() - 1) * 0.4), py = y ?? -40 - Math.random() * 60;
    const o: Matter.IChamferableBodyDefinition = { restitution: 0.22, friction: 0.35, frictionStatic: 0.6, density: 0.001, sleepThreshold: 40, slop: 0.06 };
    const body = kind === 'coin' ? Bodies.circle(px, py, 14.5 * s, o, 14)
      : kind === 'bill' ? Bodies.rectangle(px, py, 50 * s, 25.5 * s, { ...o, restitution: 0.05, friction: 0.6 })
      : kind === 'bar' ? Bodies.fromVertices(px, py, [[{ x: -22 * s, y: -12.5 * s }, { x: 22 * s, y: -12.5 * s }, { x: 30 * s, y: 12.5 * s }, { x: -30 * s, y: 12.5 * s }]], { ...o, density: 0.0025, restitution: 0.03 })
      : Bodies.fromVertices(px, py, [[[-9, -23], [9, -23], [18, -5], [22.4, 11], [18, 21], [8, 23.6], [-8, 23.6], [-18, 21], [-22.4, 11], [-18, -5]].map(([a, b]) => ({ x: a * s, y: b * s }))], { ...o, density: 0.0015, restitution: 0.02, friction: 0.6 });
    // Sprites are centred on the box, bodies on their centre of mass.
    const ox = (body.bounds.min.x + body.bounds.max.x) / 2 - body.position.x, oy = (body.bounds.min.y + body.bounds.max.y) / 2 - body.position.y;
    Body.setAngle(body, (Math.random() - 0.5) * (kind === 'coin' ? 1.6 : 0.5));
    Body.setVelocity(body, { x: (Math.random() - 0.5) * 3, y: x === undefined ? 5 : -2 });
    Composite.add(this.engine.world, body);
    this.items.push({ body, kind, ox, oy, rest: [0, 0, 0, 1, 1, 2][Math.floor(Math.random() * 6)], flip: Math.random() * 6, speed: 0.16 + Math.random() * 0.2, dying: 0, px, py, pa: body.angle });
  }
  private swap() {
    const p = this.want!; this.want = null;
    const have = (k: Kind) => this.items.filter(i => i.kind === k && !i.dying);
    let grew = false;
    const spots: { x: number; y: number }[] = [];
    for (const k of KINDS) {
      // The deepest, oldest ones go first.
      const old = have(k).sort((a, b) => b.body.position.y - a.body.position.y);
      for (const i of old.slice(0, Math.max(0, old.length - p[k]))) { i.dying = 1; spots.push({ x: i.body.position.x, y: i.body.position.y }); }
    }
    for (const k of KINDS) {
      const n = p[k] - have(k).length;
      for (let j = 0; j < n; j++) {
        if (k === 'coin') { this.queue.push({ kind: k, at: this.time + 200 + j * 25 }); continue; }
        grew = true;
        const near = spots.length ? spots[Math.floor(Math.random() * spots.length)] : { x: this.w / 2, y: this.floor - 150 };
        const x = Math.max(40, Math.min(this.w - 40, near.x)), top = this.top() - 30;
        this.queue.push({ kind: k, at: this.time + 260 + j * 90, x, y: top });
        for (let b = 0; b < 10; b++) this.bits.push(star(x, top));
      }
    }
    this.queue.sort((a, b) => a.at - b.at);
    this.rescale(p); this.wake();
    if (grew) this.onSwap();
  }
  private top() { return this.items.reduce((a, i) => (i.body.position.y > 0 ? Math.min(a, i.body.bounds.min.y) : a), this.floor - 60); }

  confetti(x: number, y: number) {
    for (let i = 0; i < 90; i++) {
      const a = -Math.PI / 2 + (Math.random() - 0.5) * 2.1, v = 9 + Math.random() * 15;
      this.bits.push({ x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v * 1.15, a: Math.random() * 6, va: (Math.random() - 0.5) * 0.4, size: 0.8 + Math.random() * 0.7, life: 130 + Math.random() * 60, colour: i % 5, flip: Math.random() * 6, star: false });
    }
  }
  tilt(gx: number, gy: number) {
    const g = this.engine.gravity, y = Math.max(0.35, Math.min(1, gy)), x = Math.max(-1, Math.min(1, gx));
    if (Math.abs(g.x - x) + Math.abs(g.y - y) < 0.1) return;
    g.x = x; g.y = y; this.wake();
  }
  /** A tap makes the money jump. */
  poke(x: number, y: number) {
    for (const { body } of this.items) {
      const dx = body.position.x - x, dy = body.position.y - y, d = Math.hypot(dx, dy);
      if (d > 110) continue;
      const f = 1 - d / 110; Sleeping.set(body, false);
      Body.setVelocity(body, { x: (dx / (d + 8)) * 7 * f + (Math.random() - 0.5) * 2, y: -5 - 9 * f });
      Body.setAngularVelocity(body, (Math.random() - 0.5) * 0.4 * f);
    }
    this.wake();
  }
  /** A finger dragged through the pile pushes the money along. */
  push(x: number, y: number, dx: number, dy: number) {
    for (const { body } of this.items) {
      const d = Math.hypot(body.position.x - x, body.position.y - y);
      if (d > 46) continue;
      Sleeping.set(body, false);
      const c = (v: number) => Math.max(-13, Math.min(13, v));
      Body.setVelocity(body, { x: c(body.velocity.x * 0.4 + dx * 0.7), y: c(body.velocity.y * 0.4 + dy * 0.7 - 0.6) });
    }
    this.wake();
  }
  wake() { for (const i of this.items) Sleeping.set(i.body, false); }
  get busy() { return this.queue.length > 0 || this.want !== null || this.bits.length > 0 || this.items.some(i => i.dying > 0 || !i.body.isSleeping); }

  /** Moves the world forward by the time since the last frame. Catches up after a slow frame as long as the steps themselves are cheap. */
  advance(ms: number) {
    const most = Math.max(1, Math.min(4, Math.floor(12 / this.cost)));
    this.carry = Math.min(this.carry + ms, STEP * (most + 0.99));
    const n = Math.floor(this.carry / STEP), t = Date.now();
    for (let i = 0; i < n; i++) this.step();
    if (n) this.cost += (Math.max(0.5, (Date.now() - t) / n) - this.cost) * 0.1;
    this.carry -= n * STEP; this.between = this.carry / STEP;
  }
  step() {
    this.time += STEP;
    while (this.queue.length && this.queue[0].at <= this.time) this.add(this.queue.shift()!);
    if (this.want && this.time >= this.swapAt && !this.queue.length) this.swap();
    for (const i of this.items) { i.px = i.body.position.x; i.py = i.body.position.y; i.pa = i.body.angle; }
    Engine.update(this.engine, STEP);
    const w = this.engine.world;
    for (const i of this.items) {
      const { position: p, speed } = i.body;
      if (i.dying) { i.dying -= 0.07; if (i.dying <= 0) Composite.remove(w, i.body); }
      else if (p.y > this.floor + 30 || p.x < -30 || p.x > this.w + 30) { Body.setPosition(i.body, { x: this.w / 2, y: -40 }); i.px = this.w / 2; i.py = -40; }
      else if (i.kind === 'coin' && speed < 2.5 && p.y > 0) Body.setAngularVelocity(i.body, i.body.angularVelocity * 0.8); // coins don't roll for ever, so they heap up
      if (speed > 2.5 && i.kind === 'coin') i.flip += i.speed;
      else i.flip += (Math.round(i.flip / Math.PI) * Math.PI - i.flip) * 0.25; // turns its face to us as it lands
    }
    this.items = this.items.filter(i => i.dying >= 0 && (i.dying > 0 || w.bodies.includes(i.body)));
    for (const b of this.bits) {
      b.vx *= 0.955; b.vy = b.vy * 0.955 + (b.star ? 0.04 : 0.28); b.x += b.vx + (b.star ? 0 : Math.sin(b.flip) * 0.7); b.y += b.vy;
      b.a += b.va; b.flip += 0.16; b.life--;
    }
    this.bits = this.bits.filter(b => b.life > 0);
  }
}
const star = (x: number, y: number): Bit => {
  const a = Math.random() * Math.PI * 2, v = 2 + Math.random() * 5;
  return { x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v, a, va: 0.05, size: 0.7 + Math.random() * 0.8, life: 30 + Math.random() * 22, colour: 0, flip: 0, star: true };
};
