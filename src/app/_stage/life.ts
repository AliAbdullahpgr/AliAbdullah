import { AGENTS, type AgentId } from "./agents";
import type { Beat, Exchange } from "./beats";
import type { Bot, Stage } from "./engine";
import { HISTORY, MINDS, TALKS } from "./minds";

/** Rejects the waits of a scene that was stopped early. */
const STOP = new Error("scene stopped");
const MEMORY = "crew-feelings";

interface Scene {
  kind: string;
  bots: Bot[];
  dead: boolean;
  /** Things drawn for this scene only. */
  props: HTMLElement[];
}

interface Task {
  scene: Scene;
  /** Moves things on by dt. True when finished. */
  step: (dt: number) => boolean;
  done: () => void;
  stop: (why: Error) => void;
}

const any = <T>(list: readonly T[]) =>
  list[Math.floor(Math.random() * list.length)]!;
const clamp = (v: number, lo: number, hi: number) =>
  Math.max(lo, Math.min(hi, v));

/**
 * The agents' own lives. Each has energy, a temper and feelings about the
 * others. Whenever somebody is free, those decide what happens next, and what
 * happens changes them.
 */
export class Life {
  private scenes: Scene[] = [];
  private tasks: Task[] = [];
  private energy = new Map<Bot, number>();
  private feelings = new Map<string, number>();
  private recent: string[] = [];
  /** The first minute shows the range; after that they choose for themselves. */
  private opening = ["talk", "steal", "brawl", "tag", "lineup"];
  private next = 900;
  private asking = false;
  /** Milliseconds until anyone may start another fight. */
  private truce = 0;
  private said: Exchange[] = [];

  constructor(
    private stage: Stage,
    private news: (text: string) => void,
    private heard: (text: string) => void,
  ) {
    for (const [a, b, v] of HISTORY) this.feelings.set(this.key(a, b), v);
    try {
      const saved = JSON.parse(localStorage.getItem(MEMORY) ?? "[]") as [
        string,
        number,
      ][];
      for (const [k, v] of saved)
        if (typeof v === "number") this.feelings.set(k, clamp(v, -1, 1));
    } catch {
      // Private windows have no memory, so they start from the usual feelings.
    }
  }

  /** Called on every frame the hero is on screen. */
  tick(dt: number) {
    for (const t of [...this.tasks]) {
      if (t.scene.dead || !t.step(dt)) continue;
      this.tasks = this.tasks.filter((o) => o !== t);
      t.done();
    }
    for (const b of this.stage.bots) {
      const drain = b.id === "opencode" ? 45_000 : 160_000;
      this.energy.set(b, clamp((this.energy.get(b) ?? 0.9) - dt / drain, 0, 1));
    }
    this.truce -= dt;
    this.next -= dt;
    if (this.next > 0) return;
    this.next = 700 + Math.random() * 1100;
    this.think();
  }

  /** The stage was measured again, so every position is out of date. */
  reset() {
    this.scenes.forEach((s) => this.kill(s));
    this.energy.clear();
  }

  /** The headline broke. Everyone awake drops what they are doing. */
  alarm() {
    this.scenes
      .filter((s) => s.kind !== "nap" && s.kind !== "reply")
      .forEach((s) => this.kill(s));
    this.news("Somebody broke the headline. Back to work.");
  }

  describe(bot: Bot) {
    if (this.sceneOf(bot)?.kind === "nap") return "asleep";
    let feeling = "";
    let strongest = 0.3;
    for (const other of this.stage.bots) {
      if (other === bot) continue;
      const v = this.feel(bot, other);
      if (Math.abs(v) <= strongest) continue;
      strongest = Math.abs(v);
      feeling = v < 0 ? `mad at ${other.name}` : `likes ${other.name}`;
    }
    if ((this.energy.get(bot) ?? 1) < 0.3) return "tired";
    return feeling || "fine";
  }

  poke(bot: Bot) {
    const scene = this.sceneOf(bot);
    if (scene?.kind === "nap") {
      this.kill(scene);
      this.energy.set(bot, 0.5);
      this.stage.say(bot, "Five more minutes.");
      return;
    }
    if (scene || bot.mode !== "idle") {
      this.stage.say(bot, "Busy.");
      return;
    }
    this.start("poke", [bot], async (s) => {
      const line = any(MINDS[bot.id].poked);
      if (bot.id === "kiro") {
        await this.vanish(s, bot);
        await this.say(s, bot, line);
      } else if (bot.id === "antigravity") {
        const up = this.rise(s, bot, this.size * 2.4, 900);
        await this.say(s, bot, line);
        await up;
        await this.rise(s, bot, 0, 900);
      } else if (bot.id === "codex") {
        await this.say(s, bot, line);
        await this.go(s, bot, bot.x + bot.dir * -this.size * 2, 1.5);
      } else {
        await this.leap(s, bot, bot.x, this.size * 0.5, 320);
        await this.say(s, bot, line);
      }
    });
  }

  /** A visitor dropped a token. They all have views on who should get it. */
  feed(x: number, y: number) {
    if (this.scenes.some((s) => s.kind === "feast" || s.kind === "reply"))
      return;
    this.scenes
      .filter((s) => s.kind !== "nap")
      .forEach((s) => this.kill(s));
    const bots = this.stage.bots.filter((b) => b.mode !== "acting");
    bots.forEach((b) => this.stage.drop(b));
    this.start("feast", bots, async (s) => {
      const coin = this.prop(s, "token", clamp(x, this.lo, this.hi));
      coin.textContent = "1k";
      this.news("A free token. Everyone wants it.");
      let top = y;
      let v = 0;
      const land = this.stage.floor - coin.offsetHeight;
      await this.task(s, (dt) => {
        v += dt * 0.0032;
        top = Math.min(land, top + v * dt);
        coin.style.top = `${top}px`;
        if (top < land) return false;
        if (v < 0.4) return true;
        v *= -0.42;
        top -= 1;
        return false;
      });
      const at = parseFloat(coin.style.left);
      const boss = bots.find((b) => b.id === "command");
      if (boss) this.stage.say(boss, "Form a queue.");
      const order: Bot[] = [];
      await Promise.all(
        bots.map(async (b) => {
          if (b === boss) await this.wait(s, 900);
          const side = b.x < at ? -1 : 1;
          const rank = this.size * (0.45 + Math.random() * 0.2);
          await this.go(s, b, at + side * rank, 1.35);
          order.push(b);
          if (order.length > 1) {
            this.face(b, order[0]!);
            return;
          }
          coin.remove();
          this.energy.set(b, 1);
          b.el.dataset.trick = "grow";
          this.news(`${b.name} got the token.`);
          await this.say(s, b, MINDS[b.id].ate);
          delete b.el.dataset.trick;
        }),
      );
      const [first, second] = order;
      if (!first || !second) return;
      if (first.id === "claude") {
        this.shift(first, second, 0.3);
        await this.say(s, second, "Really? Thanks.");
      } else if (MINDS[second.id].temper > 0.3) {
        await this.say(s, second, "That was mine.");
        await this.brawl(s, second, first);
      } else await this.say(s, second, "Enjoy it.");
    });
  }

  /** Passes a visitor's words to the model, then acts out what comes back. */
  async hear(text: string) {
    if (this.asking) return;
    this.asking = true;
    this.scenes.forEach((s) => this.kill(s));
    const bots = [...this.stage.bots];
    bots.forEach((b) => this.stage.drop(b));
    this.news(`You: ${text}`);
    const reply = this.request(text);
    this.start("reply", bots, async (s) => {
      let beats: Beat[] | null | undefined;
      void reply.then((r) => (beats = r));
      const ready = this.settle(s);
      ready.catch(() => undefined);
      for (let i = 0; beats === undefined; i++) {
        const b = bots[i % bots.length]!;
        this.stage.say(b, "…", 500);
        await this.wait(s, 420);
      }
      await ready;
      if (!beats) {
        const claude = bots.find((b) => b.id === "claude") ?? bots[0]!;
        await this.say(s, claude, "We lost the connection. Try again?");
        return;
      }
      const crew = beats
        .filter((b) => b.say)
        .map((b) => `${b.who === "all" ? "Everyone" : AGENTS[b.who]}: ${b.say}`)
        .join(" ");
      this.heard(crew);
      this.said = [...this.said, { visitor: text, crew }].slice(-3);
      for (const beat of beats) await this.perform(s, beat);
      bots.forEach((b) => this.stage.returnPrize(b));
    });
  }

  private async request(text: string): Promise<Beat[] | null> {
    try {
      const response = await fetch("/api/crew", {
        method: "POST",
        headers: { "content-type": "application/json" },
        signal: AbortSignal.timeout(20_000),
        body: JSON.stringify({
          text,
          earlier: this.said,
          feelings: this.stage.bots.map((b) => [b.id, this.describe(b)]),
        }),
      });
      if (!response.ok) return null;
      return ((await response.json()) as { beats: Beat[] }).beats;
    } catch {
      return null;
    } finally {
      this.asking = false;
    }
  }

  private async perform(s: Scene, beat: Beat) {
    const find = (id?: string) => this.stage.bots.find((b) => b.id === id);
    const you = find(beat.to);
    if (beat.who === "all") {
      const group = this.stage.bots.filter(
        (b) => b !== you && b.id !== beat.but,
      );
      await this.together(s, beat, group, you);
      return;
    }
    const me = find(beat.who);
    if (!me) return;
    if (you) this.face(me, you);
    const speak = async () => {
      if (beat.say) await this.say(s, me, beat.say);
    };
    if (beat.do === "fight" && you) {
      await speak();
      await this.brawl(s, me, you);
    } else if (beat.do === "chase" && you) {
      const away = this.run(s, you, 1.3, 4200);
      const [caught] = await Promise.all([
        this.chase(s, me, you, 3800),
        speak(),
      ]);
      this.halt(you);
      await away;
      if (caught && you.prize) {
        this.stage.returnPrize(you);
        this.news(`${me.name} got the letter back.`);
      }
      this.face(me, you);
      this.face(you, me);
    } else if (beat.do === "hug" && you) {
      await this.go(s, me, this.beside(you, me, 0.8), 1.2);
      this.shift(me, you, 0.3);
      await Promise.all([speak(), this.hop(s, me, 2), this.hop(s, you, 2)]);
    } else if (beat.do === "approach" && you) {
      await this.go(s, me, this.beside(you, me, 1.2), 1.2);
      await speak();
    } else if (beat.do === "steal") {
      // The letter stays stolen until somebody catches the thief.
      const [letter] = await Promise.all([this.grab(s, me), speak()]);
      if (letter) this.news(`${me.name} stole the “${letter}”.`);
    } else if (beat.do === "vanish") {
      await this.vanish(s, me);
      await speak();
    } else if (beat.do === "float") {
      await Promise.all([this.rise(s, me, this.size * 2, 900), speak()]);
      await this.rise(s, me, 0, 700);
    } else if (beat.do === "jump") {
      await Promise.all([speak(), this.hop(s, me, 2)]);
    } else if (beat.do === "dance") {
      await Promise.all([speak(), this.dance(s, [me])]);
    } else if (beat.do === "sulk") {
      const left = me.x - this.lo < this.hi - me.x;
      await Promise.all([
        this.go(s, me, left ? this.lo : this.hi, 0.8),
        speak(),
      ]);
      me.dir = left ? -1 : 1;
    } else if (beat.do === "nap") {
      await speak();
      me.el.dataset.trick = "nap";
      this.stage.say(me, "Zzz", 1300);
      await this.wait(s, 500);
    } else await speak();
  }

  /** Everybody does one thing at once. */
  private async together(s: Scene, beat: Beat, group: Bot[], you?: Bot) {
    const voice = group.find((b) => b.id === "command") ?? group[0];
    if (!voice) return;
    const speak = async () => {
      if (beat.say) await this.say(s, voice, beat.say);
    };
    if (you && ["hug", "approach", "chase", "fight"].includes(beat.do)) {
      const left = group.filter((b) => b.x <= you.x);
      const right = group.filter((b) => b.x > you.x);
      const room = Math.floor((this.hi - this.lo) / (this.size * 0.62));
      const before = clamp(left.length, Math.max(0, group.length - room), room);
      // Leaves space on both sides of whoever is in the middle.
      const order = [...left, ...right].sort((a, b) => a.x - b.x);
      const gap = Math.min(
        this.size * 0.62,
        (this.hi - this.lo) / this.stage.bots.length,
      );
      const centre = clamp(
        you.x,
        this.lo + gap * before,
        this.hi - gap * (order.length - before),
      );
      await Promise.all([
        speak(),
        this.go(s, you, centre, 0.8),
        ...order.map((b, i) =>
          this.go(s, b, centre + gap * (i < before ? i - before : i - before + 1), 1.2),
        ),
      ]);
      order.forEach((b) => this.face(b, you));
      if (beat.do === "hug") {
        order.forEach((b) => this.shift(b, you, 0.25));
        this.news(`Everyone is hugging ${you.name}.`);
        this.stage.say(you, "♥", 1500);
      }
      await Promise.all([you, ...order].map((b) => this.hop(s, b, 3)));
    } else if (beat.do === "dance") {
      this.news("They are dancing.");
      await Promise.all([speak(), this.dance(s, group)]);
    } else if (beat.do === "nap") {
      await speak();
      group.forEach((b) => (b.el.dataset.trick = "nap"));
      this.news("Everyone is asleep.");
      this.stage.say(voice, "Zzz", 2000);
      await this.wait(s, 2400);
      group.forEach((b) => delete b.el.dataset.trick);
    } else if (beat.do === "float") {
      await Promise.all([
        speak(),
        ...group.map((b, i) =>
          this.rise(s, b, this.size * (1 + (i % 3) * 0.7), 900),
        ),
      ]);
      await Promise.all(group.map((b) => this.rise(s, b, 0, 800)));
    } else if (beat.do === "talk") await speak();
    else
      await Promise.all([speak(), ...group.map((b) => this.hop(s, b, 3))]);
  }

  private async dance(s: Scene, bots: Bot[]) {
    bots.forEach((b) => (b.el.dataset.trick = "dance"));
    await this.wait(s, 2600);
    bots.forEach((b) => {
      if (b.el.dataset.trick === "dance") delete b.el.dataset.trick;
    });
  }

  /** Stands everyone side by side, close to where they already were. */
  private async settle(s: Scene) {
    const bots = [...this.stage.bots].sort((a, b) => a.x - b.x);
    const gap = Math.min(
      this.size * 1.2,
      (this.hi - this.lo) / Math.max(bots.length - 1, 1),
    );
    const spots = bots.map((b) => clamp(b.x, this.lo, this.hi));
    for (let i = 1; i < spots.length; i++)
      spots[i] = Math.max(spots[i]!, spots[i - 1]! + gap);
    spots[spots.length - 1] = Math.min(spots.at(-1)!, this.hi);
    for (let i = spots.length - 2; i >= 0; i--)
      spots[i] = Math.min(spots[i]!, spots[i + 1]! - gap);
    await Promise.all(bots.map((b, i) => this.go(s, b, spots[i]!, 1.1)));
  }

  // Choosing

  private think() {
    const { stage } = this;
    if (this.asking || stage.broken) return;
    if (this.scenes.some((s) => s.kind === "reply" || s.kind === "feast"))
      return;
    const going = this.scenes.filter((s) => s.kind !== "nap").length;
    if (going >= (stage.width > 900 ? 2 : 1)) return;
    const free = stage.bots.filter((b) => b.mode === "idle");
    if (!free.length) return;
    const one = (id: AgentId) => free.find((b) => b.id === id);
    const pairs = free.flatMap((a, i) =>
      free.slice(i + 1).map((b): [Bot, Bot] => [a, b]),
    );
    const pick = (score: (a: Bot, b: Bot) => number) =>
      pairs
        .map((p) => ({ p, v: score(p[0], p[1]) + Math.random() * 0.5 }))
        .sort((x, y) => y.v - x.v)[0]?.p;

    const choices = new Map<string, [weight: number, run: () => void]>();
    const heat = (a: Bot, b: Bot) =>
      Math.max(MINDS[a.id].temper, MINDS[b.id].temper) - this.feel(a, b);
    const chatters = pick(() => 0);
    const rivals = pick(heat);
    const friends = pick((a, b) => this.feel(a, b));
    if (chatters) choices.set("talk", [3, () => this.talk(...chatters)]);
    if (rivals && heat(...rivals) > 0.8) {
      if (this.truce <= 0)
        choices.set("brawl", [
        heat(...rivals),
        () =>
          this.start("brawl", rivals, async (s) => {
            await this.say(s, any(rivals), any(["You.", "Again?", "Outside."]));
            await this.brawl(s, ...rivals);
          }),
      ]);
      if (this.feel(...rivals) < -0.4)
        choices.set("makeup", [1.4, () => this.makeUp(...rivals)]);
    }
    if (friends) {
      choices.set("tag", [1.6, () => this.tag(...friends)]);
      choices.set("leapfrog", [1.2, () => this.leapfrog(...friends)]);
    }
    const kiro = one("kiro");
    const sleeper = this.scenes.find((s) => s.kind === "nap");
    if (kiro) {
      choices.set("steal", [1.3, () => this.heist(kiro)]);
      if (sleeper)
        choices.set("scare", [2.2, () => this.scare(kiro, sleeper)]);
    }
    const command = one("command");
    if (command && free.length > 3)
      choices.set("lineup", [1.2, () => this.lineUp(command, free)]);
    const dreamer = one("antigravity");
    if (dreamer) choices.set("dream", [1.1, () => this.dream(dreamer, free)]);
    const lazy = one("opencode");
    if (lazy && !sleeper && (this.energy.get(lazy) ?? 1) < 0.65)
      choices.set("nap", [2.5, () => this.nap(lazy)]);

    const planned = this.opening.shift();
    let chosen = planned && choices.has(planned) ? planned : "";
    if (!chosen) {
      const bag = [...choices].map(([kind, [w]]) => ({
        kind,
        w: this.recent.includes(kind) ? w * 0.12 : w,
      }));
      let roll = Math.random() * bag.reduce((sum, c) => sum + c.w, 0);
      chosen = (bag.find((c) => (roll -= c.w) <= 0) ?? bag[0])?.kind ?? "";
    }
    this.recent = [chosen, ...this.recent].slice(0, 3);
    choices.get(chosen)?.[1]();
  }

  // Things that happen

  private talk(a: Bot, b: Bot) {
    const script = TALKS.find(
      ({ pair }) => pair.includes(a.id) && pair.includes(b.id),
    );
    if (!script) return;
    const cast = script.pair[0] === a.id ? [a, b] : [b, a];
    this.start("talk", [a, b], async (s) => {
      this.news(`${a.name} and ${b.name} are talking.`);
      await this.meet(s, a, b, 1.3);
      for (const [who, line] of script.lines)
        await this.say(s, cast[who]!, line);
      if (script.end === "laugh") {
        this.shift(a, b, 0.15);
        await Promise.all([this.hop(s, a, 2), this.hop(s, b, 2)]);
      } else if (script.end === "fight" && this.truce <= 0)
        await this.brawl(s, a, b);
      else {
        this.shift(a, b, -0.15);
        const off = Math.random() < 0.5 ? a : b;
        this.news(`${off.name} has left the conversation.`);
        await this.sulk(s, off);
      }
    });
  }

  private async brawl(s: Scene, a: Bot, b: Bot) {
    this.truce = 24_000;
    this.news(`${a.name} and ${b.name} are fighting. Again.`);
    await this.meet(s, a, b, 0.55, 1.5);
    const cloud = this.prop(s, "scuffle", (a.x + b.x) / 2);
    cloud.innerHTML = "<i></i><i></i><i></i><i></i><i></i><b>#</b><b>!</b><b>;</b>";
    a.el.dataset.trick = b.el.dataset.trick = "brawl";
    await this.wait(s, 1700);
    cloud.remove();
    delete a.el.dataset.trick;
    delete b.el.dataset.trick;
    const force = (x: Bot) =>
      MINDS[x.id].temper * 0.6 + (this.energy.get(x) ?? 1) + Math.random();
    const [won, lost] = force(a) > force(b) ? [a, b] : [b, a];
    const way = lost.x < won.x ? -1 : 1;
    const far = clamp(lost.x + way * this.size * 2.6, this.lo, this.hi);
    await this.leap(s, lost, far, this.size * 1.5, 620, way);
    this.splat(lost);
    this.energy.set(lost, (this.energy.get(lost) ?? 1) * 0.7);
    this.shift(a, b, -0.2);
    this.face(won, lost);
    this.face(lost, won);
    this.news(`${won.name} won that one.`);
    await this.say(s, won, MINDS[won.id].won);
    await this.say(s, lost, MINDS[lost.id].lost);

    const claude = this.stage.bots.find((x) => x.id === "claude");
    if (!claude || claude === a || claude === b) return;
    if (claude.mode !== "idle" && !s.bots.includes(claude)) return;
    this.join(s, claude);
    await this.go(s, claude, (won.x + lost.x) / 2, 1.3);
    await this.say(s, claude, "You’re both right.");
    this.shift(a, b, 0.12);
    this.news("Claude Code is keeping the peace.");
    await this.say(s, lost, lost.id === "codex" ? "No." : "Fine.");
  }

  private makeUp(a: Bot, b: Bot) {
    this.start("makeup", [a, b], async (s) => {
      const [sorry, other] = MINDS[a.id].temper < MINDS[b.id].temper ? [a, b] : [b, a];
      await this.go(s, sorry, this.beside(other, sorry, 1.2), 0.6);
      this.face(other, sorry);
      await this.say(s, sorry, "Sorry about earlier.");
      await this.say(s, other, "Which time?");
      await this.say(s, sorry, "All of them.");
      this.shift(a, b, 0.6);
      this.news(`${a.name} and ${b.name} made up.`);
      await Promise.all([
        this.say(s, other, "♥"),
        this.hop(s, sorry, 2),
        this.hop(s, other, 2),
      ]);
    });
  }

  private tag(a: Bot, b: Bot) {
    this.start("tag", [a, b], async (s) => {
      this.news(`${a.name} and ${b.name} are playing tag.`);
      await this.go(s, a, this.beside(b, a, 0.8), 1.4);
      let [it, runner] = [b, a];
      for (let round = 0; round < 3; round++) {
        this.stage.say(runner, round ? "Tag!" : "You’re it!", 800);
        const away = this.run(s, runner, 1.35, 2600);
        await this.wait(s, 350);
        await this.chase(s, it, runner, 2200);
        this.halt(runner);
        await away;
        [it, runner] = [runner, it];
      }
      this.shift(a, b, 0.15);
      await this.say(s, it, "Okay. Breather.");
    });
  }

  private leapfrog(a: Bot, b: Bot) {
    this.start("leapfrog", [a, b], async (s) => {
      this.news(`${a.name} and ${b.name} are playing leapfrog.`);
      await this.meet(s, a, b, 1.15);
      const way = (a.x + b.x) / 2 < (this.lo + this.hi) / 2 ? 1 : -1;
      for (let i = 0; i < 5; i++) {
        const back = (a.x - b.x) * way < 0 ? a : b;
        const front = back === a ? b : a;
        const to = front.x + way * this.size * 1.15;
        if (to < this.lo || to > this.hi) break;
        back.dir = front.dir = way;
        await this.leap(s, back, to, this.size * 1.5, 520);
        this.splat(back);
        await this.wait(s, 140);
      }
      this.shift(a, b, 0.15);
      await this.say(s, a, "Again?");
    });
  }

  private heist(kiro: Bot) {
    const hunters = this.stage.bots.filter(
      (b) => b.mode === "idle" && (b.id === "codex" || b.id === "command"),
    );
    this.start("steal", [kiro, ...hunters.slice(0, 1)], async (s) => {
      const hunter = s.bots[1];
      const letter = await this.grab(s, kiro);
      if (!letter) return;
      this.news(`Kiro stole the “${letter}”.`);
      this.stage.say(kiro, "Mine now.", 900);
      if (!hunter) {
        await this.go(s, kiro, this.somewhere(kiro), 1.2);
        this.stage.returnPrize(kiro);
        return;
      }
      const away = this.run(s, kiro, 1.25, 5200);
      await this.say(s, hunter, "Hey!");
      this.news(`${hunter.name} is chasing Kiro for the “${letter}”.`);
      const caught = await this.chase(s, hunter, kiro, 4200);
      this.halt(kiro);
      await away;
      this.stage.returnPrize(kiro);
      this.shift(kiro, hunter, -0.12);
      this.face(kiro, hunter);
      await this.say(s, kiro, caught ? "I was going to return it." : "Got bored.");
      await this.say(s, hunter, caught ? "Sure you were." : "I let you win.");
    });
  }

  private nap(b: Bot) {
    this.start("nap", [b], async (s) => {
      await this.say(s, b, "Going offline.");
      this.news(`${b.name} is taking a nap.`);
      b.el.dataset.trick = "nap";
      for (let i = 0; i < 6; i++) {
        this.stage.say(b, "Zzz", 1300);
        await this.wait(s, 2600);
        this.energy.set(b, (this.energy.get(b) ?? 0) + 0.15);
      }
      delete b.el.dataset.trick;
      await this.say(s, b, "What did I miss?");
    });
  }

  private scare(kiro: Bot, nap: Scene) {
    const victim = nap.bots[0]!;
    this.start("scare", [kiro], async (s) => {
      await this.go(s, kiro, this.beside(victim, kiro, 0.95), 0.5);
      this.news(`Kiro is up to something near ${victim.name}.`);
      await this.wait(s, 500);
      await this.say(s, kiro, "BOO!");
      if (nap.dead || !this.scenes.includes(nap)) return;
      this.kill(nap);
      this.join(s, victim);
      this.energy.set(victim, 0.7);
      await this.leap(s, victim, victim.x, this.size * 1.6, 560);
      this.splat(victim);
      this.shift(kiro, victim, -0.1);
      await this.say(s, victim, "I was in a meeting.");
    });
  }

  private lineUp(boss: Bot, free: Bot[]) {
    const team = free
      .filter((b) => b !== boss)
      .sort((a, b) => a.x - b.x)
      .slice(0, 4);
    this.start("lineup", [boss, ...team], async (s) => {
      this.news("Command Code has called a meeting.");
      await Promise.all([
        this.say(s, boss, "Everyone. Line up."),
        this.go(s, boss, this.lo, 1.2),
      ]);
      const gap = Math.min(
        this.size * 1.2,
        (this.hi - this.lo) / (team.length + 1),
      );
      await Promise.all(
        team.map(async (b, i) => {
          await this.wait(s, i * 160);
          await this.go(s, b, this.lo + gap * (i + 1.4), 1.1);
          this.face(b, boss);
        }),
      );
      boss.dir = 1;
      await this.say(s, boss, "Blockers?");
      const rebel = team.find((b) => b.id === "codex") ?? any(team);
      await this.say(s, rebel, "You.");
      this.shift(boss, rebel, -0.12);
      await this.say(s, boss, "Noted. Dismissed.");
      await Promise.all(team.map((b) => this.hop(s, b, 1)));
    });
  }

  private dream(a: Bot, free: Bot[]) {
    const friend = any(free.filter((b) => b !== a)) as Bot | undefined;
    this.start("dream", friend ? [a, friend] : [a], async (s) => {
      this.news("Antigravity has left the ground.");
      const up = this.rise(s, a, this.size * 2.6, 1500);
      if (friend) {
        await this.go(s, friend, this.beside(a, friend, 1), 0.9);
        await this.say(s, friend, friend.id === "command" ? "Get down." : "How’s the view?");
      }
      await up;
      await this.say(s, a, friend?.id === "command" ? "Make me." : "Very open plan.");
      await this.wait(s, 500);
      await this.rise(s, a, 0, 1300);
    });
  }

  // Moves

  private get size() {
    return this.stage.botSize;
  }
  private get lo() {
    return this.stage.reach[0];
  }
  private get hi() {
    return Math.max(...this.stage.reach);
  }

  private say(s: Scene, b: Bot, text: string) {
    const ms = 850 + text.length * 42;
    this.stage.say(b, text, ms);
    return this.wait(s, ms + 120);
  }

  private wait(s: Scene, ms: number) {
    let left = ms;
    return this.task(s, (dt) => (left -= dt) <= 0, ms);
  }

  private go(s: Scene, b: Bot, x: number, pace = 1) {
    const to = clamp(x, this.lo, this.hi);
    b.el.dataset.walk = "1";
    return this.task(s, (dt) => {
      if (!this.stage.stepTo(b, to, pace, dt)) return false;
      delete b.el.dataset.walk;
      return true;
    });
  }

  /** Runs after someone. True if they were caught in time. */
  private async chase(s: Scene, b: Bot, prey: Bot, ms: number) {
    let left = ms;
    let caught = false;
    b.el.dataset.walk = "1";
    await this.task(s, (dt) => {
      left -= dt;
      this.stage.stepTo(b, prey.x, 1.75, dt);
      caught = Math.abs(prey.x - b.x) < this.size * 0.75;
      return caught || left <= 0;
    });
    delete b.el.dataset.walk;
    return caught;
  }

  /** Runs back and forth until time is up or somebody calls halt. */
  private run(s: Scene, b: Bot, pace: number, ms: number) {
    let left = ms;
    let to = this.somewhere(b);
    b.halt = false;
    b.el.dataset.walk = "1";
    const p = this.task(s, (dt) => {
      left -= dt;
      if (this.stage.stepTo(b, to, pace, dt)) to = this.somewhere(b);
      if (left > 0 && !b.halt) return false;
      delete b.el.dataset.walk;
      return true;
    });
    p.catch(() => undefined);
    return p;
  }

  private halt(b: Bot) {
    b.halt = true;
  }

  private leap(
    s: Scene,
    b: Bot,
    x: number,
    height: number,
    ms: number,
    turns = 0,
  ) {
    const from = b.x;
    const base = b.y;
    let t = 0;
    return this.task(s, (dt) => {
      t = Math.min(1, t + dt / ms);
      b.x = from + (x - from) * t;
      b.y = base + (this.stage.floor - base) * t - height * 4 * t * (1 - t);
      b.spin = turns * t * Math.PI * 2;
      if (t < 1) return false;
      b.spin = 0;
      return true;
    });
  }

  private async hop(s: Scene, b: Bot, times: number) {
    for (let i = 0; i < times; i++)
      await this.leap(s, b, b.x, this.size * 0.4, 260);
  }

  private rise(s: Scene, b: Bot, height: number, ms: number) {
    const from = b.y;
    const to = this.stage.floor - height;
    let t = 0;
    const p = this.task(s, (dt) => {
      t = Math.min(1, t + dt / ms);
      const k = t * t * (3 - 2 * t);
      b.y = from + (to - from) * k;
      return t === 1;
    });
    p.catch(() => undefined);
    return p;
  }

  private async vanish(s: Scene, b: Bot) {
    b.el.dataset.trick = "fade";
    await this.wait(s, 280);
    b.x = this.somewhere(b);
    await this.wait(s, 160);
    delete b.el.dataset.trick;
  }

  /** Goes up, takes a letter out of the headline and comes back with it. */
  private async grab(s: Scene, b: Bot) {
    const p = this.stage.reachable();
    if (!p) return "";
    await this.go(s, b, p.cx, 1.2);
    await this.rise(s, b, this.stage.floor - p.cy - p.h / 2 - this.size * 0.1, 900);
    this.stage.take(b, p);
    await this.rise(s, b, 0, 500);
    return p.char;
  }

  private async sulk(s: Scene, b: Bot) {
    const left = b.x - this.lo < this.hi - b.x;
    await this.go(s, b, left ? this.lo : this.hi, 0.8);
    b.dir = left ? -1 : 1;
    await this.say(s, b, "Hmph.");
  }

  private splat(b: Bot) {
    b.el.dataset.trick = "squash";
    this.stage.later(340, () => {
      if (b.el.dataset.trick === "squash") delete b.el.dataset.trick;
    });
  }

  private async meet(s: Scene, a: Bot, b: Bot, gap: number, pace = 1) {
    const half = (this.size * gap) / 2;
    const mid = clamp((a.x + b.x) / 2, this.lo + half, this.hi - half);
    const side = a.x <= b.x ? -1 : 1;
    await Promise.all([
      this.go(s, a, mid + side * half, pace),
      this.go(s, b, mid - side * half, pace),
    ]);
    this.face(a, b);
    this.face(b, a);
  }

  private face(a: Bot, b: Bot) {
    if (a !== b) a.dir = b.x >= a.x ? 1 : -1;
  }

  /** A spot next to someone, on the side the other one comes from. */
  private beside(target: Bot, from: Bot, gap: number) {
    const side = from.x <= target.x ? -1 : 1;
    const x = target.x + side * this.size * gap;
    return x < this.lo || x > this.hi ? target.x - side * this.size * gap : x;
  }

  private somewhere(b: Bot) {
    const far = (this.hi - this.lo) * 0.35;
    const x = this.lo + Math.random() * (this.hi - this.lo);
    if (Math.abs(x - b.x) > far) return x;
    return b.x - this.lo > this.hi - b.x ? this.lo : this.hi;
  }

  // Bookkeeping

  private key(a: AgentId, b: AgentId) {
    return [a, b].sort().join("|");
  }
  private feel(a: Bot, b: Bot) {
    return this.feelings.get(this.key(a.id, b.id)) ?? 0;
  }
  private shift(a: Bot, b: Bot, by: number) {
    this.feelings.set(
      this.key(a.id, b.id),
      clamp(this.feel(a, b) + by, -1, 1),
    );
    try {
      localStorage.setItem(MEMORY, JSON.stringify([...this.feelings]));
    } catch {
      // Nothing to do: they will have forgotten by the next visit.
    }
  }

  private sceneOf(b: Bot) {
    return this.scenes.find((s) => s.bots.includes(b));
  }

  private prop(s: Scene, name: string, x: number) {
    const el = document.createElement("div");
    el.className = name;
    el.style.left = `${x}px`;
    el.style.top = `${this.stage.floor}px`;
    s.bots[0]!.el.parentElement!.append(el);
    s.props.push(el);
    return el;
  }

  private join(s: Scene, b: Bot) {
    if (!s.bots.includes(b)) s.bots.push(b);
    b.mode = "acting";
  }

  private start(kind: string, bots: Bot[], play: (s: Scene) => Promise<void>) {
    const s: Scene = { kind, bots: [...bots], dead: false, props: [] };
    bots.forEach((b) => {
      b.mode = "acting";
      delete b.el.dataset.walk;
    });
    this.scenes.push(s);
    // Anyone caught in mid-air by the last scene comes down first.
    for (const b of bots)
      if (b.y < this.stage.floor) void this.rise(s, b, 0, 350);
    play(s)
      .catch((why: unknown) => {
        if (why !== STOP) console.error(`Scene "${kind}" failed`, why);
      })
      .finally(() => this.end(s));
    this.stage.wake();
  }

  private kill(s: Scene) {
    s.dead = true;
    const mine = this.tasks.filter((t) => t.scene === s);
    this.tasks = this.tasks.filter((t) => t.scene !== s);
    mine.forEach((t) => t.stop(STOP));
    this.end(s);
  }

  private end(s: Scene) {
    if (!this.scenes.includes(s)) return;
    this.scenes = this.scenes.filter((o) => o !== s);
    s.props.forEach((el) => el.remove());
    s.bots.forEach((b) => this.stage.release(b));
  }

  private task(scene: Scene, step: Task["step"], ms = 0) {
    return new Promise<void>((done, stop) => {
      if (scene.dead) stop(STOP);
      // Without motion nothing travels, but words still need time to be read.
      else if (this.stage.reduced) this.stage.later(ms, done);
      else this.tasks.push({ scene, step, done, stop });
    });
  }
}
