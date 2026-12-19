import type Matter from "matter-js";

type M = typeof Matter;

interface Piece {
  el: HTMLElement;
  char: string;
  /** Centre of the drawn letter, relative to the stage. */
  cx: number;
  cy: number;
  w: number;
  h: number;
  x: number;
  y: number;
  a: number;
  state: "home" | "loose" | "claimed" | "held" | "air";
  since: number;
  body: Matter.Body | null;
}

interface Bot {
  el: HTMLElement;
  bubble: HTMLElement;
  name: string;
  x: number;
  y: number;
  station: number;
  dir: 1 | -1;
  /** How far the mark has rolled, in radians. */
  roll: number;
  mode:
    | "idle"
    | "fetch"
    | "hop"
    | "lift"
    | "carry"
    | "return"
    | "grabbed"
    | "thrown";
  vx: number;
  vy: number;
  /** Tumble, in radians. */
  spin: number;
  /** Milliseconds left of rising instead of falling. */
  lift: number;
  /** Letters knocked off in this flight. */
  hits: number;
  t: number;
  target: Piece | null;
  from: { x: number; y: number; a: number };
}

interface Flight {
  piece: Piece;
  x: number;
  y: number;
  a: number;
  t: number;
  ms: number;
  arc: number;
}

const ARGUMENTS: [string, string][] = [
  ["Tabs.", "Spaces."],
  ["Fixed it.", "You broke it."],
  ["Ship it.", "Write a test first."],
  ["That was my letter.", "Prove it."],
  ["Works for me.", "Nobody asked you."],
  ["Needs a rewrite.", "It's one letter."],
];

const LANDINGS = ["Rude.", "Again!", "I meant that.", "Wheee.", "Ten out of ten."];

interface Grab {
  bot: Bot;
  id: number;
  dx: number;
  dy: number;
  x: number;
  y: number;
  t: number;
  moved: number;
}

const STEP = 1000 / 60;

/**
 * Letters are ordinary text until something hits them. A hit letter becomes a
 * physics body, lands, and waits for a bot to carry it back.
 */
export class Stage {
  private pieces: Piece[] = [];
  private bots: Bot[] = [];
  private flights: Flight[] = [];
  private engine: Matter.Engine | null = null;
  private width = 0;
  private height = 0;
  private floor = 0;
  private em = 0;
  private botSize = 0;
  private reach: [number, number] = [0, 0];
  private frame = 0;
  private last = 0;
  private carry = 0;
  private visible = true;
  private pointer: { x: number; y: number; t: number } | null = null;
  private timers = new Set<number>();
  private grab: Grab | null = null;
  private round = 0;
  private broke = false;
  private cleanup: (() => void)[] = [];
  touched = false;

  constructor(
    private root: HTMLElement,
    private matter: M,
    private reduced: boolean,
  ) {
    this.measure();
    let width = root.clientWidth;
    const resize = new ResizeObserver(() => {
      // Phone toolbars change the height constantly; only a new width matters.
      if (root.clientWidth === width) return;
      width = root.clientWidth;
      this.measure();
    });
    resize.observe(root);
    const seen = new IntersectionObserver(([entry]) => {
      this.visible = entry?.isIntersecting ?? true;
      if (this.visible) this.wake();
    });
    seen.observe(root);
    const strolling = window.setInterval(() => this.stroll(), 2400);
    const move = (e: PointerEvent) => this.onMove(e);
    const click = (e: MouseEvent) => this.onClick(e);
    const leave = () => (this.pointer = null);
    const down = (e: PointerEvent) => this.onDown(e);
    const up = (e: PointerEvent) => this.onUp(e);
    root.addEventListener("pointerdown", down);
    root.addEventListener("pointerup", up);
    root.addEventListener("pointercancel", up);
    root.addEventListener("pointermove", move);
    root.addEventListener("pointerleave", leave);
    root.addEventListener("click", click);
    this.cleanup.push(
      () => resize.disconnect(),
      () => clearInterval(strolling),
      () => seen.disconnect(),
      () => root.removeEventListener("pointerdown", down),
      () => root.removeEventListener("pointerup", up),
      () => root.removeEventListener("pointercancel", up),
      () => root.removeEventListener("pointermove", move),
      () => root.removeEventListener("pointerleave", leave),
      () => root.removeEventListener("click", click),
    );
  }

  destroy() {
    cancelAnimationFrame(this.frame);
    this.timers.forEach((t) => clearTimeout(t));
    this.cleanup.forEach((fn) => fn());
    this.pieces.forEach((p) => this.rest(p));
    if (this.engine) this.matter.Engine.clear(this.engine);
  }

  /** Knock every letter off, starting from the left. */
  smashAll() {
    this.touched = true;
    this.pieces.forEach((p) => {
      if (p.state !== "home") return;
      this.later((p.cx / this.width) * 260, () =>
        this.knock(p, (Math.random() - 0.3) * 9, -4 - Math.random() * 9),
      );
    });
  }

  knockChar(char: string) {
    this.touched = true;
    this.pieces
      .filter((p) => p.state === "home" && p.char === char.toLowerCase())
      .forEach((p) => this.knock(p, (Math.random() - 0.5) * 8, -7));
  }

  /** Until someone plays, one agent asks to be thrown. */
  invite() {
    this.later(5200, () => {
      const bot = this.bots.find((b) => b.name === "Claude Code");
      if (bot && bot.mode === "idle" && !this.touched) this.say(bot, "Throw me.");
      if (!this.touched) this.invite();
    });
  }

  nudge(index: number) {
    const p = this.pieces[index];
    if (p) this.knock(p, 2.5, -5);
  }

  private later(ms: number, fn: () => void) {
    const id = window.setTimeout(() => {
      this.timers.delete(id);
      fn();
    }, ms);
    this.timers.add(id);
  }

  private measure() {
    const { Engine, Bodies, Composite, Vertices } = this.matter;
    const root = this.root;
    this.pieces.forEach((p) => this.rest(p));
    this.flights = [];
    this.grab = null;
    const box = root.getBoundingClientRect();
    this.width = box.width;
    this.height = box.height;
    const floorEl = root.querySelector<HTMLElement>("[data-floor]");
    this.floor = floorEl
      ? floorEl.getBoundingClientRect().top - box.top
      : this.height;

    const ctx = document.createElement("canvas").getContext("2d")!;
    this.pieces = [...root.querySelectorAll<HTMLElement>("[data-l]")].map(
      (el) => {
        const r = el.getBoundingClientRect();
        const style = getComputedStyle(el);
        this.em = parseFloat(style.fontSize);
        ctx.font = `${style.fontStyle} ${style.fontWeight} ${style.fontSize} ${style.fontFamily}`;
        const m = ctx.measureText(el.textContent ?? "");
        const full = m.fontBoundingBoxAscent + m.fontBoundingBoxDescent;
        const base =
          r.top - box.top + (r.height - full) / 2 + m.fontBoundingBoxAscent;
        const top = base - m.actualBoundingBoxAscent;
        const h = m.actualBoundingBoxAscent + m.actualBoundingBoxDescent;
        const cx = r.left - box.left + r.width / 2;
        const cy = top + h / 2;
        el.style.transformOrigin = `50% ${cy - (r.top - box.top)}px`;
        return {
          el,
          char: (el.textContent ?? "").toLowerCase(),
          cx,
          cy,
          w: r.width * 0.9,
          h,
          x: cx,
          y: cy,
          a: 0,
          state: "home" as const,
          since: 0,
          body: null,
        };
      },
    );

    const engine = Engine.create();
    engine.gravity.y = 1.5;
    const solid = { isStatic: true, friction: 0.7, restitution: 0.15 };
    const W = this.width;
    const walls = [
      Bodies.rectangle(W / 2, this.floor + 100, W + 800, 200, solid),
      Bodies.rectangle(-100, this.floor / 2, 200, this.floor + 3000, solid),
      Bodies.rectangle(W + 100, this.floor / 2, 200, this.floor + 3000, solid),
    ];
    const person = root.querySelector<HTMLElement>("[data-person]");
    if (person) {
      const r = person.getBoundingClientRect();
      const k = r.width / 765;
      const ox = r.left - box.left;
      const oy = r.top - box.top;
      const at = (x: number, y: number) => ({ x: ox + x * k, y: oy + y * k });
      const head = { ...solid, friction: 0.01, restitution: 0.45 };
      const shoulders = [
        at(0, 790),
        at(40, 640),
        at(95, 520),
        at(270, 390),
        at(340, 355),
        at(500, 355),
        at(620, 430),
        at(700, 520),
        at(755, 790),
      ];
      const centre = Vertices.centre(shoulders);
      walls.push(
        Bodies.circle(at(418, 145).x, at(418, 145).y, 135 * k, head),
        Bodies.circle(at(418, 260).x, at(418, 260).y, 128 * k, head),
        Bodies.fromVertices(centre.x, centre.y, [shoulders], solid),
      );
    }
    Composite.add(engine.world, walls);
    this.engine = engine;

    const keep = root.querySelector("[data-keep]")?.getBoundingClientRect();
    const els = [...root.querySelectorAll<HTMLElement>("[data-bot]")];
    this.bots = els.map((el, i) => {
      this.botSize = el.offsetWidth;
      const free = person && W > 820
        ? Math.max(
            W * 0.5,
            person.getBoundingClientRect().left - box.left + this.botSize,
          )
        : W;
      const end = keep ? keep.left - box.left : W;
      const span = Math.min(free, end) - this.botSize * 1.6;
      this.reach = [this.botSize * 0.7, this.botSize * 0.7 + span];
      const station =
        this.botSize * 0.9 + (span * (i + 0.35)) / Math.max(els.length, 1);
      const bot: Bot = {
        el,
        bubble: el.querySelector<HTMLElement>("[data-bubble]")!,
        name: el.dataset.bot ?? "",
        x: station,
        y: this.floor,
        station,
        dir: i % 2 ? -1 : 1,
        roll: 0,
        mode: "idle",
        vx: 0,
        vy: 0,
        spin: 0,
        lift: 0,
        hits: 0,
        t: 0,
        target: null,
        from: { x: 0, y: 0, a: 0 },
      };
      this.drawBot(bot);
      el.style.opacity = "1";
      return bot;
    });
  }

  private rest(p: Piece) {
    if (p.body && this.engine)
      this.matter.Composite.remove(this.engine.world, p.body);
    p.body = null;
    p.state = "home";
    p.x = p.cx;
    p.y = p.cy;
    p.a = 0;
    p.el.style.transform = "";
    p.el.classList.remove("off");
  }

  private knock(p: Piece, vx: number, vy: number) {
    if (p.state !== "home" || !this.engine) return;
    p.el.classList.remove("land");
    p.el.classList.add("off");
    this.broke = true;
    if (this.reduced) {
      p.state = "loose";
      p.x = p.cx;
      p.y = this.floor - p.w / 2;
      p.a = Math.PI / 2;
      this.drawPiece(p);
      this.later(1600, () => this.rest(p));
      return;
    }
    this.loosen(p, vx, vy);
  }

  /** Hands a letter to the physics, wherever it is right now. */
  private loosen(p: Piece, vx: number, vy: number) {
    if (!this.engine) return;
    const { Bodies, Body, Composite } = this.matter;
    p.state = "loose";
    p.since = performance.now();
    p.body = Bodies.rectangle(p.x, p.y, p.w, p.h, {
      angle: p.a,
      friction: 0.5,
      restitution: 0.28,
      density: 0.002,
      chamfer: { radius: Math.min(p.w, p.h) * 0.12 },
    });
    const cap = (v: number) => Math.max(-26, Math.min(26, v));
    Body.setVelocity(p.body, { x: cap(vx), y: cap(vy) });
    Body.setAngularVelocity(
      p.body,
      Math.max(-0.22, Math.min(0.22, vx * 0.012)) + (Math.random() - 0.5) * 0.08,
    );
    Composite.add(this.engine.world, p.body);
    this.wake();
  }

  private onMove(e: PointerEvent) {
    const box = this.root.getBoundingClientRect();
    const x = e.clientX - box.left;
    const y = e.clientY - box.top;
    if (this.grab?.id === e.pointerId) {
      this.drag(this.grab, x, y, e.timeStamp);
      return;
    }
    for (const bot of this.bots) {
      if (bot.mode !== "idle" || Math.abs(x - bot.x) < this.botSize / 3) continue;
      bot.dir = x > bot.x ? 1 : -1;
      bot.el.style.setProperty("--dir", `${bot.dir}`);
    }
    const was = this.pointer;
    this.pointer = { x, y, t: e.timeStamp };
    if (!was) return;
    const dt = Math.max(e.timeStamp - was.t, 4);
    if (dt > 120) return;
    const vx = (x - was.x) / dt;
    const vy = (y - was.y) / dt;
    const speed = Math.hypot(vx, vy);
    if (speed < 0.55) return;
    const steps = Math.ceil(Math.hypot(x - was.x, y - was.y) / 18);
    for (const p of this.pieces) {
      if (p.state !== "home" && p.state !== "loose") continue;
      for (let i = 1; i <= steps; i++) {
        const px = was.x + ((x - was.x) * i) / steps;
        const py = was.y + ((y - was.y) * i) / steps;
        if (
          Math.abs(px - p.x) < p.w / 2 + 4 &&
          Math.abs(py - p.y) < p.h / 2 + 4
        ) {
          this.touched = true;
          if (p.state === "home") {
            this.knock(p, vx * 8, vy * 8 - 3);
          } else if (p.body) {
            this.matter.Body.setVelocity(p.body, {
              x: Math.max(-22, Math.min(22, vx * 8)),
              y: Math.max(-22, Math.min(22, vy * 8 - 2)),
            });
          }
          break;
        }
      }
    }
  }

  private onDown(e: PointerEvent) {
    if (this.reduced || e.button !== 0 || this.grab) return;
    const el = (e.target as HTMLElement).closest<HTMLElement>("[data-bot]");
    const bot = this.bots.find((b) => b.el === el);
    if (!bot || !el) return;
    e.preventDefault();
    el.setPointerCapture(e.pointerId);
    const box = this.root.getBoundingClientRect();
    const x = e.clientX - box.left;
    const y = e.clientY - box.top;
    this.touched = true;
    this.drop(bot);
    bot.mode = "grabbed";
    bot.vx = bot.vy = bot.spin = bot.lift = bot.hits = 0;
    el.dataset.grab = "1";
    delete el.dataset.walk;
    delete el.dataset.trick;
    this.grab = {
      bot,
      id: e.pointerId,
      dx: bot.x - x,
      dy: bot.y - y,
      x,
      y,
      t: e.timeStamp,
      moved: 0,
    };
    this.wake();
  }

  private drag(g: Grab, x: number, y: number, t: number) {
    const ms = Math.max(t - g.t, 4);
    const S = this.botSize;
    const { bot } = g;
    g.moved += Math.hypot(x - g.x, y - g.y);
    // Pixels per frame, smoothed so one odd event cannot decide the throw.
    bot.vx = bot.vx * 0.4 + ((x - g.x) / ms) * STEP * 0.6;
    bot.vy = bot.vy * 0.4 + ((y - g.y) / ms) * STEP * 0.6;
    if (Math.abs(x - g.x) > 1) bot.dir = x > g.x ? 1 : -1;
    g.x = x;
    g.y = y;
    g.t = t;
    bot.x = Math.max(S / 2, Math.min(this.width - S / 2, x + g.dx));
    bot.y = Math.max(S, Math.min(this.floor, y + g.dy));
    bot.spin = Math.max(-0.5, Math.min(0.5, bot.vx * 0.03));
    this.bump(bot);
  }

  private onUp(e: PointerEvent) {
    const g = this.grab;
    if (!g || g.id !== e.pointerId) return;
    this.grab = null;
    const { bot } = g;
    delete bot.el.dataset.grab;
    const held = e.timeStamp - g.t > 90 || e.type === "pointercancel";
    const cap = (v: number) => (held ? 0 : Math.max(-46, Math.min(46, v)));
    bot.vx = cap(bot.vx * 1.25);
    bot.vy = cap(bot.vy * 1.25);
    this.launch(bot);
    if (g.moved < 8 && e.type === "pointerup") this.trick(bot);
  }

  private launch(bot: Bot) {
    bot.mode = "thrown";
    bot.hits = 0;
    bot.el.dataset.fly = "1";
    this.wake();
  }

  /** A tap makes each agent do the thing its shape is good at. */
  private trick(bot: Bot) {
    const S = this.botSize;
    if (bot.name === "Claude Code") {
      bot.vy = -Math.sqrt(2 * 0.95 * (this.floor - S * 1.6));
      this.say(bot, "Found a bug.");
    } else if (bot.name === "Antigravity") {
      bot.lift = 1700;
      this.say(bot, "Up.");
    } else if (bot.name === "Command Code") {
      bot.vx = bot.x < this.width / 2 ? 24 : -24;
      bot.vy = -19;
      this.say(bot, "Control.");
    } else if (bot.name === "Codex") {
      bot.vx = bot.dir * 9;
      bot.vy = -25;
      this.say(bot, "exit 0");
    } else if (bot.name === "Kiro") {
      bot.el.dataset.trick = "fade";
      this.later(260, () => {
        if (bot.mode === "grabbed") return;
        const [lo, hi] = this.reach;
        bot.x = lo + Math.random() * Math.max(hi - lo, 0);
        delete bot.el.dataset.trick;
        this.drawBot(bot);
        this.say(bot, "Boo.");
      });
    } else {
      bot.el.dataset.trick = "grow";
      this.say(bot, "Open.");
      this.later(900, () => delete bot.el.dataset.trick);
    }
  }

  /** Lets go of whatever this agent was fixing. */
  private drop(bot: Bot) {
    const p = bot.target;
    bot.target = null;
    delete bot.el.dataset.hold;
    if (!p) return;
    if (p.state === "held") this.loosen(p, 0, -2);
    else if (p.state === "claimed") p.state = "loose";
  }

  /** Knocks off any letter the agent is touching. */
  private bump(bot: Bot) {
    const S = this.botSize;
    if (Math.hypot(bot.vx, bot.vy) < 4) return;
    const cy = bot.y - S / 2;
    for (const p of this.pieces) {
      if (p.state !== "home") continue;
      const gx = Math.max(Math.abs(bot.x - p.cx) - p.w / 2, 0);
      const gy = Math.max(Math.abs(cy - p.cy) - p.h / 2, 0);
      if (Math.hypot(gx, gy) > S * 0.4) continue;
      this.knock(p, bot.vx * 0.8, bot.vy * 0.7 - 2);
      bot.hits++;
      if (bot.mode === "thrown") bot.vx *= 0.93;
    }
  }

  private flyBot(bot: Bot, dt: number) {
    const S = this.botSize;
    const n = dt / STEP;
    if (bot.lift > 0) {
      bot.lift -= dt;
      bot.vy += (-7 - bot.vy) * 0.12 * n;
    } else bot.vy += 0.95 * n;
    bot.x += bot.vx * n;
    bot.y += bot.vy * n;
    if (bot.x < S / 2 || bot.x > this.width - S / 2) {
      bot.x = Math.max(S / 2, Math.min(this.width - S / 2, bot.x));
      bot.vx *= -0.62;
    }
    if (bot.y < S) {
      bot.y = S;
      bot.vy = Math.abs(bot.vy) * 0.4;
    }
    bot.spin += bot.vx * 0.011 * n;
    bot.roll += (bot.vx * n) / (S * 0.46);
    this.bump(bot);
    if (bot.y < this.floor) return;
    bot.y = this.floor;
    const hard = bot.vy;
    if (hard > 8) {
      bot.vy = -hard * 0.4;
      bot.vx *= 0.68;
      bot.spin *= 0.4;
      bot.el.dataset.trick = "squash";
      this.later(340, () => {
        if (bot.el.dataset.trick === "squash") delete bot.el.dataset.trick;
      });
      return;
    }
    if (bot.hits > 3) this.say(bot, `${bot.hits} letters!`);
    else if (Math.abs(bot.vx) > 1.5 || bot.hits)
      this.say(bot, LANDINGS[this.round++ % LANDINGS.length]!);
    bot.vx = bot.vy = bot.spin = 0;
    bot.mode = "return";
    delete bot.el.dataset.fly;
  }

  private onClick(e: MouseEvent) {
    const hit = e.target as HTMLElement;
    if (hit.closest("a,button,input,textarea")) return;
    const poked = hit.closest<HTMLElement>("[data-bot]");
    this.touched = true;
    if (poked) {
      const bot = this.bots.find((b) => b.el === poked);
      if (bot && this.reduced) this.say(bot, `${bot.name}.`);
      return;
    }
    const box = this.root.getBoundingClientRect();
    const x = e.clientX - box.left;
    const y = e.clientY - box.top;
    const reach = Math.max(this.em * 1.05, 70);
    for (const p of this.pieces) {
      const dx = p.x - x;
      const dy = p.y - y;
      const d = Math.hypot(dx, dy);
      if (d > reach) continue;
      const force = 6 + 14 * (1 - d / reach);
      const vx = (dx / (d || 1)) * force;
      const vy = (dy / (d || 1)) * force - 5;
      if (p.state === "home") this.knock(p, vx, vy);
      else if (p.state === "loose" && p.body)
        this.matter.Body.setVelocity(p.body, { x: vx, y: vy });
    }
  }

  private wake() {
    if (this.frame || this.reduced) return;
    this.last = performance.now();
    this.frame = requestAnimationFrame((t) => this.tick(t));
  }

  private tick(now: number) {
    this.frame = 0;
    const dt = Math.min(now - this.last, 50);
    this.last = now;
    if (!this.visible || !this.engine) return;
    this.carry += dt;
    while (this.carry >= STEP) {
      this.matter.Engine.update(this.engine, STEP);
      this.carry -= STEP;
    }
    for (const p of this.pieces) {
      if (!p.body) continue;
      p.x = p.body.position.x;
      p.y = p.body.position.y;
      p.a = p.body.angle;
      // Anything that slips out of the room goes straight back.
      if (p.y > this.height + 300 || p.y < -2500) this.rest(p);
      else this.drawPiece(p);
    }
    const waiting = this.pieces.filter((p) => p.state === "loose").length;
    for (const bot of this.bots) this.run(bot, dt, now, waiting);
    this.flights = this.flights.filter((f) => !this.fly(f, dt));

    const busy =
      this.flights.length > 0 ||
      this.pieces.some((p) => p.state !== "home") ||
      this.bots.some((b) => b.mode !== "idle");
    if (busy) this.frame = requestAnimationFrame((t) => this.tick(t));
    else if (this.broke) {
      this.broke = false;
      this.argue();
    }
  }

  private run(bot: Bot, dt: number, now: number, waiting: number) {
    if (bot.mode === "grabbed" || bot.mode === "thrown") {
      if (bot.mode === "thrown") this.flyBot(bot, dt);
      this.drawBot(bot);
      return;
    }
    const hurry = waiting > 8 ? 1.7 : 1;
    // Fixing things is urgent. A stroll is not.
    const pace = waiting || bot.target ? 1 : 0.42;
    const speed =
      Math.max(this.width * 0.26, 210) * pace * hurry * (dt / 1000);
    const S = this.botSize;
    const walk = (to: number) => {
      const d = to - bot.x;
      bot.el.dataset.walk = "1";
      if (Math.abs(d) > 1) bot.dir = d > 0 ? 1 : -1;
      bot.roll += (Math.sign(d) * Math.min(Math.abs(d), speed)) / (S * 0.46);
      if (Math.abs(d) <= speed) {
        bot.x = to;
        return true;
      }
      bot.x += Math.sign(d) * speed;
      return false;
    };
    const edge = (x: number) =>
      Math.max(S / 2, Math.min(this.width - S / 2, x));

    if (bot.mode === "idle" || bot.mode === "return") {
      const next = this.pieces
        .filter(
          (p) =>
            p.state === "loose" &&
            p.body &&
            now - p.since > 900 &&
            (p.body.speed < 0.7 || now - p.since > 2600),
        )
        .sort((a, b) => Math.abs(a.x - bot.x) - Math.abs(b.x - bot.x))[0];
      if (next) {
        next.state = "claimed";
        bot.target = next;
        bot.mode = "fetch";
      }
    }

    const p = bot.target;
    if (bot.mode === "fetch" && p) {
      if (walk(edge(p.x))) {
        bot.mode = "hop";
        bot.t = 0;
        bot.from = { x: bot.x, y: this.floor, a: 0 };
      }
    } else if (bot.mode === "hop" && p) {
      // Letters stuck on a shoulder need a jump; ones on the floor do not.
      const rise = Math.max(0, this.floor - p.y - S * 1.1);
      const ms = rise > 4 ? 160 + Math.sqrt(rise) * 11 : 60;
      bot.t = Math.min(1, bot.t + dt / ms);
      bot.y = this.floor - rise * (1 - (1 - bot.t) ** 2);
      if (bot.t === 1) {
        if (p.body && this.engine)
          this.matter.Composite.remove(this.engine.world, p.body);
        p.body = null;
        p.state = "held";
        bot.from = { x: p.x - bot.x, y: p.y - bot.y, a: p.a };
        bot.mode = "lift";
        bot.t = 0;
        bot.el.dataset.hold = "1";
      }
    } else if ((bot.mode === "lift" || bot.mode === "carry") && p) {
      const fall = this.floor - bot.y;
      if (fall > 0) bot.y = Math.min(this.floor, bot.y + dt * 0.9);
      bot.t = Math.min(1, bot.t + dt / 190);
      const k = 1 - (1 - bot.t) ** 3;
      const flat = Math.round(bot.from.a / Math.PI) * Math.PI;
      const bounce = Math.sin(now / 70) * 2;
      p.x = bot.x + bot.from.x * (1 - k);
      p.y =
        bot.y + bot.from.y * (1 - k) + (-S * 1.08 - p.h / 2 + bounce) * k;
      p.a = bot.from.a + (flat - bot.from.a) * k;
      this.drawPiece(p);
      if (bot.t === 1 && bot.y >= this.floor) {
        bot.mode = "carry";
        const gap = p.cx - bot.x;
        const range = this.width * 0.16;
        const to =
          Math.abs(gap) < range
            ? bot.x
            : edge(p.cx - Math.sign(gap) * range * 0.8);
        if (walk(to)) {
          const high = Math.max(this.em * 0.5, 46);
          this.flights.push({
            piece: p,
            x: p.x,
            y: p.y,
            a: p.a,
            t: 0,
            ms: 420 + Math.sqrt(Math.abs(p.y - p.cy)) * 14,
            arc: high,
          });
          p.state = "air";
          bot.target = null;
          bot.mode = "return";
          delete bot.el.dataset.hold;
          bot.el.animate(
            [
              { translate: "0 0" },
              { translate: "0 -14px", offset: 0.3 },
              { translate: "0 0" },
            ],
            { duration: 260, easing: "ease-out" },
          );
        }
      }
    } else if (bot.mode === "return") {
      if (walk(bot.station)) bot.mode = "idle";
    }
    if (bot.mode === "idle") {
      delete bot.el.dataset.walk;
      bot.roll = Math.round(bot.roll / (Math.PI * 2)) * Math.PI * 2;
    }
    this.drawBot(bot);
  }

  private fly(f: Flight, dt: number) {
    f.t = Math.min(1, f.t + dt / f.ms);
    const { piece: p, t } = f;
    const turn = Math.round(f.a / (Math.PI * 2)) * Math.PI * 2;
    const ease = 1 - (1 - t) ** 2;
    p.x = f.x + (p.cx - f.x) * t;
    p.y = f.y + (p.cy - f.y) * ease - f.arc * 4 * t * (1 - t);
    p.a = f.a + (turn - f.a) * ease;
    this.drawPiece(p);
    if (t < 1) return false;
    this.rest(p);
    p.el.classList.add("land");
    this.later(420, () => p.el.classList.remove("land"));
    return true;
  }

  /** With nothing to fix, someone goes for a walk. */
  private stroll() {
    if (!this.visible || this.reduced || document.hidden) return;
    if (this.pieces.some((p) => p.state !== "home")) return;
    const idle = this.bots.filter((b) => b.mode === "idle");
    const bot = idle[Math.floor(Math.random() * idle.length)];
    if (!bot) return;
    const [lo, hi] = this.reach;
    for (let i = 0; i < 8; i++) {
      const to = lo + Math.random() * Math.max(hi - lo, 0);
      const free = this.bots.every(
        (b) => b === bot || Math.abs(b.station - to) > this.botSize * 1.15,
      );
      if (!free || Math.abs(to - bot.x) < this.botSize) continue;
      bot.station = to;
      bot.mode = "return";
      this.wake();
      return;
    }
  }

  private argue() {
    const [a, b] = [...this.bots].sort(() => Math.random() - 0.5);
    if (!a || !b) return;
    const lines = ARGUMENTS[this.round++ % ARGUMENTS.length]!;
    this.later(250, () => this.say(a, lines[0]));
    this.later(1350, () => this.say(b, lines[1]));
  }

  private say(bot: Bot, text: string) {
    const b = bot.bubble;
    b.textContent = text;
    b.style.setProperty("--shift", "0px");
    const w = b.offsetWidth / 2 + 10;
    const shift =
      Math.max(0, w - bot.x) - Math.max(0, bot.x + w - this.width);
    b.style.setProperty("--shift", `${shift}px`);
    b.dataset.on = "1";
    this.later(1900, () => {
      if (b.textContent === text) delete b.dataset.on;
    });
  }

  private drawPiece(p: Piece) {
    p.el.style.transform = `translate(${(p.x - p.cx).toFixed(1)}px,${(p.y - p.cy).toFixed(1)}px) rotate(${p.a.toFixed(3)}rad)`;
  }

  private drawBot(bot: Bot) {
    bot.el.style.transform = `translate(${(bot.x - this.botSize / 2).toFixed(1)}px,${bot.y.toFixed(1)}px) translateY(-100%) rotate(${bot.spin.toFixed(3)}rad)`;
    bot.el.style.setProperty("--dir", `${bot.dir}`);
    bot.el.style.setProperty("--roll", `${bot.roll.toFixed(3)}rad`);
  }
}
