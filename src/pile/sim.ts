// The money's physics. Knows nothing about drawing. Distances in points, time in milliseconds.
import Matter from 'matter-js';
import { heap, layout, outline, type Still } from '../engine/pile';
import { FEELS, schedule, STANDARD, type Feel } from './feels';

const { Engine, Bodies, Body, Composite, Sleeping, Events } = Matter;
export const STEP = 1000 / 60;
const DIP = 3;
const PARTS = 18; // pieces of the still heap's surface

type Rain = { n: number; landed: number };
type Drop = { at: number; rain?: Rain; last?: boolean };
export type Hit = { /** 0 to 1 */ force: number; /** Across the screen, -1 to 1. */ x: number; /** How far the rain has come, 0 to 1. */ part: number };
export type Item = { body: Matter.Body; landed: boolean; hits: number; /** How much it rocks after a hit, and where in that it is. */ wobble: number; turn: number; drop: Drop; rest: number; flip: number; speed: number; dying: number; px: number; py: number; pa: number; lift: number };
export type Bit = { x: number; y: number; vx: number; vy: number; a: number; va: number; size: number; life: number; colour: number; flip: number };

export class Sim {
  engine = Engine.create({ enableSleeping: true, positionIterations: 6, velocityIterations: 4 });
  items: Item[] = [];
  bits: Bit[] = [];
  /** The older coins, which lie still. A new array every time it changes, so the drawing can keep it ready-made. */
  still: Still[] = [];
  stillLift = 0; // how far the still heap is drawn from its place, while it rises
  /** How far the whole pile gives way under what lands on it, at most DIP. */
  dip = 0;
  private sink = 0; // its speed
  r = 15;
  total = 0;
  time = 0;
  /** How far we are between the last two steps, 0 to 1. */
  between = 1;
  private height = 0;
  private of = new Map<number, Item>(); // a body's coin
  private thump: Matter.Body[] = [];
  private ground: Matter.Body[] = [];
  private queue: Drop[] = []; // the next coins
  private run: Rain = { n: 0, landed: 0 };
  private feel: Feel = FEELS[STANDARD];
  private trimAt = 0; // when coins over the limit join the still ones
  private carry = 0;
  private cost = 1; // what a step takes on this phone, in ms
  onHit: (hit: Hit) => void = () => {};
  /** A new coin has reached the pile. part: how much of the rain has landed, 1 with the last coin. */
  onLand: (part: number) => void = () => {};

  /** high: how many points above the floor are free for the pile. */
  constructor(public w: number, public floor: number, private high: number, private limit: number) {
    const o = { isStatic: true, friction: 0.6, restitution: 0.1 };
    Composite.add(this.engine.world, [
      Bodies.rectangle(w / 2, floor + 200, w + 800, 400, o),
      Bodies.rectangle(-200, floor - 1000, 400, 4000, { ...o, friction: 0.05 }),
      Bodies.rectangle(w + 200, floor - 1000, 400, 4000, { ...o, friction: 0.05 }),
    ]);
    Events.on(this.engine, 'collisionStart', e => {
      let top = 0, x = 0;
      for (const p of e.pairs) {
        const a = p.bodyA, b = p.bodyB, v = Math.hypot(a.velocity.x - b.velocity.x, a.velocity.y - b.velocity.y);
        if (v < 2.2) continue;
        if (v > top) { top = v; x = (a.isStatic ? b : a).position.x; }
        this.hit(a, b, v); this.hit(b, a, v);
      }
      if (top) this.onHit({ force: Math.min(1, top / 26), x: Math.max(-1, Math.min(1, (x / w) * 2 - 1)), part: this.run.n ? this.run.landed / this.run.n : 0 });
    });
    this.setFeel(this.feel);
  }
  setFeel(f: Feel) { this.feel = f; this.engine.gravity.scale = 0.001 * f.pull; this.wake(); }

  /** One coin has hit something: it loses its bounce, starts to wobble and may have landed. */
  private hit(body: Matter.Body, other: Matter.Body, v: number) {
    const i = this.of.get(body.id);
    if (!i) return;
    const under = this.of.get(other.id);
    i.hits++; i.wobble = Math.max(i.wobble, Math.min(1.1, v / 16)); body.restitution *= this.feel.keep;
    if (i.hits > 3) body.restitution = 0;
    if (i.landed || (under ? !under.landed : other.position.y < 0)) return; // two coins that meet in the air, or a wall
    i.landed = true;
    this.sink += Math.min(0.35, v / 70);
    const { rain, last } = i.drop;
    if (last) this.thump.push(body);
    if (!rain || rain !== this.run || rain.landed === rain.n) return;
    rain.landed = last ? rain.n : Math.min(rain.n - 1, rain.landed + 1);
    this.onLand(rain.landed / rain.n);
  }
  /** The last coin makes the ones around it jump. */
  private shock(from: Matter.Body) {
    const { x, y } = from.position, far = 105;
    for (const { body } of this.items) {
      const dx = body.position.x - x, d = Math.hypot(dx, body.position.y - y);
      if (body === from || d > far) continue;
      const f = (1 - d / far) * Math.sqrt(this.feel.pull); Sleeping.set(body, false);
      Body.setVelocity(body, { x: body.velocity.x + Math.sign(dx) * 1.1 * f, y: body.velocity.y - 3.6 * f });
    }
    this.sink += 1.1;
  }

  /** Shows this many coins at once: the old ones lie there, the newest fall on top. */
  fill(total: number) {
    for (const i of this.items) Composite.remove(this.engine.world, i.body);
    this.items = []; this.of.clear(); this.queue = []; this.trimAt = 0;
    this.build(total, false);
    this.drop(Math.min(layout(total, this.limit, this.w, 1).moving, this.limit), 150);
  }
  /** n new coins rain down. */
  rain(n: number, total: number, delay = 0) {
    const r = this.plan(total).r;
    if (r < this.r * 0.93 || n > 300) this.build(total, true); else this.total = total;
    const k = Math.min(n, 150, this.limit), rain = this.run = { n: k, landed: 0 }, from = Math.max(this.time + delay, this.end);
    schedule(k, this.feel.rain).forEach((t, i) => this.queue.push({ at: from + t, rain, last: i === k - 1 }));
    this.trimAt = this.end + 1300;
  }
  /** Goes straight to this many coins, for corrections. */
  settle(total: number) { this.queue = []; this.build(total, true); this.trim(); }

  private plan(total: number) { return layout(total, this.limit, this.w, this.high * 0.68); }
  private drop(n: number, delay: number) {
    let t = Math.max(this.time + delay, this.end);
    const gap = Math.max(9, Math.min(80, 1500 / Math.max(1, n)));
    for (let i = 0; i < n; i++) this.queue.push({ at: (t += gap * (0.6 + Math.random() * 0.8)) });
  }
  private get end() { return this.queue[this.queue.length - 1]?.at ?? this.time; }
  private surface(x: number, height = this.height) { return height * outline(Math.max(0, Math.min(1, x / this.w))); }

  /** Makes the still heap and its surface for this total. The coins on top move along with it. */
  private build(total: number, smooth: boolean) {
    this.total = total;
    const p = this.plan(total), before = this.height, world = this.engine.world;
    if (Math.abs(p.r / this.r - 1) > 0.04 || !this.items.length) {
      const f = p.r / this.r;
      for (const i of this.items) Body.scale(i.body, f, f);
      this.r = p.r;
    }
    const h = heap(p.still, this.r, this.w);
    this.still = h.coins; this.height = h.height ? h.height + this.r * 0.35 : 0;
    for (const g of this.ground) Composite.remove(world, g);
    this.ground = [];
    if (this.height) for (let k = 0; k < PARTS; k++) {
      const x0 = (k / PARTS) * this.w, x1 = ((k + 1) / PARTS) * this.w, y0 = this.floor - this.surface(x0), y1 = this.floor - this.surface(x1), a = Math.atan2(y1 - y0, x1 - x0);
      this.ground.push(Bodies.rectangle((x0 + x1) / 2 - Math.sin(a) * 30, (y0 + y1) / 2 + Math.cos(a) * 30, Math.hypot(x1 - x0, y1 - y0) + 4, 60, { isStatic: true, friction: 0.7, restitution: 0.1, angle: a }));
    }
    Composite.add(world, this.ground);
    for (const i of this.items) {
      const { x, y } = i.body.position, d = this.surface(x) - this.surface(x, before);
      if (y < 0 || !d) continue;
      Body.setPosition(i.body, { x, y: y - d }); i.px = x; i.py = y - d; if (smooth) i.lift += d;
    }
    if (smooth) this.stillLift += this.surface(this.w / 2) - this.surface(this.w / 2, before);
    this.wake();
  }
  /** The lowest moving coins over the limit join the still ones. */
  private trim() {
    this.trimAt = 0;
    const p = this.plan(this.total);
    if (this.still.length !== p.still || Math.abs(p.r / this.r - 1) > 0.04) this.build(this.total, true);
    const on = this.items.filter(i => !i.dying), over = on.length - p.moving;
    if (over > 0) {
      const depth = (i: Item) => this.floor - i.body.position.y - this.surface(i.body.position.x);
      on.sort((a, b) => depth(a) - depth(b)).slice(0, over).forEach((i, k) => { i.dying = 1 + (k / over) * 2; });
    } else if (over < 0) this.drop(-over, 100);
    this.wake();
  }
  private add(drop: Drop) {
    const { w, r, feel } = this, px = w * (0.5 + (Math.random() + Math.random() - 1) * (drop.last ? 0.12 : 0.42)), py = -30 - Math.random() * 30;
    const body = Bodies.circle(px, py, r, { restitution: feel.bounce, friction: 0.35, frictionStatic: 0.6, density: 0.001, sleepThreshold: 40, slop: 0.06 }, r < 9 ? 10 : 14);
    Body.setAngle(body, (Math.random() - 0.5) * 1.6);
    Body.setVelocity(body, { x: (Math.random() - 0.5) * (drop.last ? 1 : 3.4), y: 5 * Math.sqrt(feel.pull) });
    Composite.add(this.engine.world, body);
    const item: Item = { body, drop, landed: false, hits: 0, wobble: 0, turn: 0, rest: [0, 0, 0, 1, 1, 2][Math.floor(Math.random() * 6)], flip: Math.random() * 6, speed: (drop.last ? 0.42 : 0.2 + Math.random() * 0.28) * feel.spin, dying: 0, px, py, pa: body.angle, lift: 0 };
    this.items.push(item); this.of.set(body.id, item);
  }

  confetti(x: number, y: number) {
    for (let i = 0; i < 90; i++) {
      const a = -Math.PI / 2 + (Math.random() - 0.5) * 2.1, v = 9 + Math.random() * 15;
      this.bits.push({ x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v * 1.15, a: Math.random() * 6, va: (Math.random() - 0.5) * 0.4, size: 0.8 + Math.random() * 0.7, life: 130 + Math.random() * 60, colour: i % 5, flip: Math.random() * 6 });
    }
  }
  tilt(gx: number, gy: number) {
    const g = this.engine.gravity, y = Math.max(0.35, Math.min(1, gy)), x = Math.max(-1, Math.min(1, gx));
    if (Math.abs(g.x - x) + Math.abs(g.y - y) < 0.1) return;
    g.x = x; g.y = y; this.wake();
  }
  /** A tap makes the money jump. */
  poke(x: number, y: number) {
    let hit = 0;
    for (const { body } of this.items) {
      const dx = body.position.x - x, dy = body.position.y - y, d = Math.hypot(dx, dy);
      if (d > 120) continue;
      const f = 1 - d / 120, k = Math.sqrt(this.feel.pull); Sleeping.set(body, false);
      Body.setVelocity(body, { x: ((dx / (d + 8)) * 7 * f + (Math.random() - 0.5) * 2) * k, y: (-4 - 10 * f) * k });
      Body.setAngularVelocity(body, (Math.random() - 0.5) * 0.5 * f);
      this.loosen(body); hit++;
    }
    if (hit) { this.sink += 0.9; this.onHit({ force: 0.45, x: (x / this.w) * 2 - 1, part: 0 }); } // answers at once, before anything lands
    this.wake();
  }
  /** A coin that is thrown again gets its bounce back. */
  private loosen(body: Matter.Body) { const i = this.of.get(body.id); if (i) { i.hits = 0; body.restitution = this.feel.bounce; } }
  /** A finger dragged through the pile pushes the money along. */
  push(x: number, y: number, dx: number, dy: number) {
    for (const { body } of this.items) {
      const d = Math.hypot(body.position.x - x, body.position.y - y);
      if (d > 52) continue;
      Sleeping.set(body, false);
      const c = (v: number) => Math.max(-20, Math.min(20, v)), f = 1 - (d / 52) ** 2 * 0.6; // those under the finger follow it, those beside it drag along
      Body.setVelocity(body, { x: c(body.velocity.x * 0.35 + dx * 0.85 * f), y: c(body.velocity.y * 0.35 + (dy * 0.85 - 1) * f) });
      if (Math.hypot(dx, dy) > 6) this.loosen(body);
    }
    this.wake();
  }
  wake() { for (const i of this.items) Sleeping.set(i.body, false); }
  get busy() { return this.queue.length > 0 || this.trimAt > 0 || this.bits.length > 0 || Math.abs(this.stillLift) > 0.2 || this.dip > 0.1 || this.items.some(i => i.dying > 0 || !i.body.isSleeping); }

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
    if (this.trimAt && this.time >= this.trimAt && !this.queue.length) this.trim();
    for (const i of this.items) { i.px = i.body.position.x; i.py = i.body.position.y; i.pa = i.body.angle; i.lift *= 0.9; }
    this.stillLift *= 0.9; this.dip = this.still.length ? Math.min(DIP, this.dip * 0.86 + this.sink) : 0; this.sink *= 0.6;
    Engine.update(this.engine, STEP);
    for (const b of this.thump) this.shock(b);
    this.thump = [];
    let gone = false;
    for (const i of this.items) {
      const { position: p, speed } = i.body;
      if (i.dying) { i.dying -= 0.07; if (i.dying <= 0) { Composite.remove(this.engine.world, i.body); this.of.delete(i.body.id); gone = true; } }
      else if (p.y > this.floor + 20 || p.x < -20 || p.x > this.w + 20) { Body.setPosition(i.body, { x: this.w / 2, y: -40 }); i.px = this.w / 2; i.py = -40; }
      else if (p.y > this.floor - this.surface(p.x) + this.r * 2) { Body.setPosition(i.body, { x: p.x, y: this.floor - this.surface(p.x) - this.r }); Body.setVelocity(i.body, { x: 0, y: 0 }); } // pressed into the heap
      else if (speed < 2.5 && p.y > 0) Body.setAngularVelocity(i.body, i.body.angularVelocity * 0.8); // coins don't roll for ever, so they heap up
      if (speed > 2.5 && i.hits < 3) i.flip += i.speed;
      else i.flip += (Math.round(i.flip / Math.PI) * Math.PI - i.flip) * 0.25; // turns its face to us as it lands
      if (i.wobble > 0.05) { i.wobble *= 0.91; i.turn += 0.45 + (1 - Math.min(1, i.wobble)) * 0.5; } else i.wobble = 0; // rocks faster and faster until it lies flat, like a real coin
    }
    if (gone) this.items = this.items.filter(i => i.dying >= 0 && this.of.has(i.body.id));
    for (const b of this.bits) {
      b.vx *= 0.955; b.vy = b.vy * 0.955 + 0.28; b.x += b.vx + Math.sin(b.flip) * 0.7; b.y += b.vy;
      b.a += b.va; b.flip += 0.16; b.life--;
    }
    if (this.bits.length) this.bits = this.bits.filter(b => b.life > 0);
  }
}
