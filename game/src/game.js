import { chapterAt, clamp, createRandom, DISTANCE_TO_ESCAPE, LANES } from './constants.js';

const HAZARDS = ['hay', 'knife', 'oven', 'crate'];

function obstacle(type, lane, z) {
  return { type, lane, z, hit: false, seed: Math.round(z * 41 + (lane + 1) * 17) };
}

export class EscapeGame {
  constructor(seed = 1) {
    this.seed = seed;
    this.random = createRandom(seed);
    this.reset(true);
  }

  reset(title = false) {
    this.mode = title ? 'title' : 'running';
    this.outcome = null;
    this.distance = 0;
    this.score = 0;
    this.corn = 0;
    this.feathers = 3;
    this.pressure = 27;
    this.playerLane = 0;
    this.farmerLane = -1;
    this.jumpTime = 0;
    this.duckTime = 0;
    this.boostTime = 0;
    this.boostCooldown = 0;
    this.spawnClock = 0.9;
    this.farmerThink = 0.5;
    this.elapsed = 0;
    this.visualTime = 0;
    this.obstacles = [];
    this.effects = [];
    this.toast = 'A SAFE PATCH. MAKE IT COUNT.';
    this.toastTime = title ? 0 : 1.8;
    this.chapter = chapterAt(0).id;
    this.frozen = false;
    this.hits = 0;
    this.nearMisses = 0;
    this.lastAction = 'ready';
    this.setSeed(this.seed);
  }

  setSeed(seed) {
    this.seed = (Number(seed) >>> 0) || 1;
    this.random = createRandom(this.seed);
  }

  start() {
    const nextSeed = (this.seed + 1) >>> 0 || 1;
    this.reset(false);
    this.setSeed(nextSeed);
    this.toast = 'THE FARMER HAS SEEN YOU!';
    this.toastTime = 2.2;
  }

  setState(name, seed = this.seed) {
    this.reset(name === 'title');
    this.setSeed(seed);
    this.frozen = true;

    if (name === 'farm-run' || name === 'active-play-desktop') {
      this.mode = 'running';
      this.distance = 286;
      this.score = 1240;
      this.corn = 4;
      this.pressure = 43;
      this.playerLane = 0;
      this.farmerLane = -1;
      this.chapter = 'orchard';
      this.toast = 'HAY BALE AHEAD: PICK YOUR LINE';
      this.toastTime = 20;
      this.obstacles = [obstacle('hay', -1, 4.5), obstacle('corn', 1, 6.2), obstacle('crate', 0, 10), obstacle('knife', 1, 14), obstacle('corn', -1, 17)];
    } else if (name === 'kitchen-run' || name === 'active-play-kitchen') {
      this.mode = 'running';
      this.distance = 1274;
      this.score = 4680;
      this.corn = 11;
      this.pressure = 68;
      this.playerLane = 0;
      this.farmerLane = -1;
      this.chapter = 'kitchen';
      this.toast = 'HOT OVEN LEFT. KNIFE SWINGING.';
      this.toastTime = 20;
      this.obstacles = [obstacle('oven', -1, 4.8), obstacle('knife', 1, 7.3), obstacle('corn', 0, 9.8), obstacle('hay', -1, 13), obstacle('knife', 1, 16.4)];
    } else if (name === 'paused') {
      this.setState('farm-run', seed);
      this.mode = 'paused';
      return;
    } else if (name === 'end-escaped' || name === 'escaped') {
      this.mode = 'ended';
      this.outcome = 'escaped';
      this.distance = DISTANCE_TO_ESCAPE;
      this.score = 6480;
      this.corn = 14;
      this.pressure = 12;
      this.chapter = 'kitchen';
      this.toast = 'THE WINDOW IS OPEN!';
    } else if (name === 'end-caught' || name === 'caught') {
      this.mode = 'ended';
      this.outcome = 'caught';
      this.distance = 1128;
      this.score = 3520;
      this.feathers = 0;
      this.pressure = 100;
      this.chapter = 'kitchen';
      this.toast = 'FARMER MOSS CAUGHT UP.';
    } else if (name !== 'title') {
      throw new Error(`Unknown test state: ${name}`);
    }
  }

  announce(text, seconds = 1.5) {
    this.toast = text;
    this.toastTime = seconds;
  }

  changeLane(direction) {
    if (this.mode !== 'running' || this.frozen) return;
    const previous = this.playerLane;
    this.playerLane = clamp(this.playerLane + Math.sign(direction), -1, 1);
    if (this.playerLane === previous) return;
    this.lastAction = 'lane';

    for (const item of this.obstacles) {
      if (item.z > 0.35 && item.z < 2.6 && item.lane === previous && item.type !== 'corn' && !item.hit) {
        item.hit = true;
        this.nearMisses += 1;
        this.score += 40;
        this.pressure = Math.max(0, this.pressure - 3);
        this.announce('CLOSE ENOUGH TO FEEL THE FEATHERS.', 1.1);
      }
    }
  }

  hop() {
    if (this.mode !== 'running' || this.frozen || this.duckTime > 0.12) return;
    this.jumpTime = 0.76;
    this.duckTime = 0;
    this.lastAction = 'hop';
  }

  duck() {
    if (this.mode !== 'running' || this.frozen || this.jumpTime > 0.16) return;
    this.duckTime = 0.68;
    this.lastAction = 'duck';
  }

  boost() {
    if (this.mode !== 'running' || this.frozen || this.boostCooldown > 0) return;
    this.boostTime = 0.58;
    this.boostCooldown = 4.2;
    this.pressure = Math.max(0, this.pressure - 4);
    this.lastAction = 'burst';
    this.announce('WING-BEAT BURST!', 0.7);
  }

  togglePause() {
    if (this.mode === 'running') this.mode = 'paused';
    else if (this.mode === 'paused') this.mode = 'running';
  }

  spawnWave() {
    if (this.obstacles.length > 18) return;
    const chapter = chapterAt(this.distance).id;
    const laneOrder = [...LANES];
    for (let i = laneOrder.length - 1; i > 0; i -= 1) {
      const j = Math.floor(this.random() * (i + 1));
      [laneOrder[i], laneOrder[j]] = [laneOrder[j], laneOrder[i]];
    }
    const blockerCount = this.random() > 0.48 ? 2 : 1;
    const hazardOptions = chapter === 'orchard' ? ['hay', 'crate'] : chapter === 'barn' ? ['hay', 'crate', 'knife'] : HAZARDS;
    for (let index = 0; index < blockerCount; index += 1) {
      const type = hazardOptions[Math.floor(this.random() * hazardOptions.length)];
      this.obstacles.push(obstacle(type, laneOrder[index], 23 + index * 0.8));
      if (type === 'oven') this.announce('OVEN AHEAD: SHIFT TRACKS!', 2.2);
      else if (type === 'knife') this.announce('KNIFE SWING: DUCK OR CHANGE TRACK!', 2.2);
      else if (type === 'hay') this.announce('HAY BALE: HOP OR CHANGE TRACK!', 2.2);
    }
    const safeLane = laneOrder[blockerCount];
    if (this.random() > 0.17) this.obstacles.push(obstacle('corn', safeLane, 23.1));
  }

  collide(item) {
    if (item.type === 'corn') {
      item.hit = true;
      this.corn += 1;
      this.score += 125;
      this.pressure = Math.max(0, this.pressure - 7);
      this.announce('CORN! A LITTLE MORE LEAD.', 0.9);
      return 'corn';
    }

    const escaped = item.type === 'hay'
      ? this.jumpTime > 0.12 || this.boostTime > 0.1
      : item.type === 'knife'
        ? this.duckTime > 0.12 || this.boostTime > 0.1
        : item.type === 'oven'
          ? this.boostTime > 0.1
          : this.jumpTime > 0.12 || this.duckTime > 0.12 || this.boostTime > 0.1;

    item.hit = true;
    if (escaped) {
      this.score += 75;
      this.nearMisses += 1;
      this.pressure = Math.max(0, this.pressure - 4);
      this.announce(item.type === 'knife' ? 'UNDER THE BLADE!' : 'FEATHER-CLOSE!', 0.85);
      return 'clean';
    }

    this.feathers = Math.max(0, this.feathers - 1);
    this.hits += 1;
    this.pressure = Math.min(100, this.pressure + 28);
    this.effects.push({ kind: 'hit', age: 0, lane: this.playerLane });
    this.announce(item.type === 'oven' ? 'TOO CLOSE TO THE OVEN!' : item.type === 'knife' ? 'WATCH THAT KNIFE!' : 'MARMALADE, UP YOU GET!', 1.35);
    return 'hit';
  }

  update(delta) {
    const dt = Math.min(Math.max(delta, 0), 0.05);
    this.visualTime += dt;
    this.elapsed += dt;
    if (this.toastTime > 0) this.toastTime = Math.max(0, this.toastTime - dt);
    if (this.mode !== 'running' || this.frozen) return;

    this.jumpTime = Math.max(0, this.jumpTime - dt);
    this.duckTime = Math.max(0, this.duckTime - dt);
    this.boostTime = Math.max(0, this.boostTime - dt);
    this.boostCooldown = Math.max(0, this.boostCooldown - dt);
    this.pressure = Math.max(14, this.pressure - dt * 0.28);

    const speed = 19 + Math.min(this.distance * 0.0019, 3.3) + (this.boostTime > 0 ? 16 : 0);
    this.distance = Math.min(DISTANCE_TO_ESCAPE, this.distance + speed * dt);
    this.score += speed * dt * 1.3;

    const currentChapter = chapterAt(this.distance).id;
    if (currentChapter !== this.chapter) {
      this.chapter = currentChapter;
      const labels = { barn: 'THE LANTERN BARN: KEEP YOUR HEAD DOWN.', kitchen: 'THE FARMHOUSE KITCHEN: EXIT AHEAD!' };
      this.announce(labels[currentChapter] ?? 'THE WINDOW! GO!', 2.3);
    }

    this.spawnClock -= dt;
    if (this.spawnClock <= 0) {
      this.spawnWave();
      this.spawnClock = Math.max(0.88, 1.56 - this.distance * 0.00032) + this.random() * 0.28;
    }

    this.farmerThink -= dt;
    if (this.farmerThink <= 0) {
      if (this.pressure > 12 && this.farmerLane !== this.playerLane) {
        const previousLane = this.farmerLane;
        this.farmerLane += Math.sign(this.playerLane - this.farmerLane);
        if (this.pressure > 55 && previousLane !== this.farmerLane) this.announce('FARMER MOSS IS CUTTING YOU OFF!', 1.05);
      } else if (this.random() < 0.22) {
        this.farmerLane = LANES[Math.floor(this.random() * LANES.length)];
      }
      this.farmerThink = Math.max(0.7, 1.5 - this.pressure * 0.004);
    }

    for (let i = this.obstacles.length - 1; i >= 0; i -= 1) {
      const item = this.obstacles[i];
      item.z -= speed * dt * 0.49;
      if (!item.hit && item.z <= 0.68 && item.z >= -0.75 && item.lane === this.playerLane) this.collide(item);
      if (item.z < -1.1) this.obstacles.splice(i, 1);
    }

    for (let i = this.effects.length - 1; i >= 0; i -= 1) {
      this.effects[i].age += dt;
      if (this.effects[i].age > 0.36) this.effects.splice(i, 1);
    }

    if (this.feathers === 0) this.finish('caught');
    else if (this.pressure >= 99) this.finish('caught');
    else if (this.distance >= DISTANCE_TO_ESCAPE) this.finish('escaped');
  }

  finish(outcome) {
    this.mode = 'ended';
    this.outcome = outcome;
    this.distance = outcome === 'escaped' ? DISTANCE_TO_ESCAPE : this.distance;
    this.announce(outcome === 'escaped' ? 'THE WINDOW IS OPEN!' : 'FARMER MOSS CAUGHT UP.', 4);
  }

  getDiagnostics() {
    return {
      mode: this.mode,
      outcome: this.outcome,
      distance: Math.round(this.distance),
      score: this.score,
      feathers: this.feathers,
      pressure: Math.round(this.pressure),
      playerLane: this.playerLane,
      farmerLane: this.farmerLane,
      chapter: this.chapter,
      obstacles: this.obstacles.length,
      hits: this.hits,
      nearMisses: this.nearMisses,
      elapsed: this.elapsed,
    };
  }
}
