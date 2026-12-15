import { GAME, type Planet, type Scene } from './game.constants';

export interface RunStatus {
  phase: 'ready' | 'running' | 'paused' | 'lost-life' | 'over';
  score: number;
  lives: number;
  seconds: number;
  level: number;
  season: Scene;
  planet?: Planet;
  charge: number;
}

interface Obstacle {
  firstIndex: number;
  arrival: number;
  height: number;
  spacing: number;
  passed: boolean;
}

const lap = GAME.spaceAfter + GAME.spaceFor;

function between([min, max]: readonly [number, number]) {
  return min + Math.random() * (max - min);
}

function worth(cactus: Obstacle) {
  return GAME.pointsPerCactus * (cactus.spacing ? 2 : 1);
}

function levelAt(score: number) {
  return 1 + Math.floor(score / GAME.difficultyEvery);
}

function majorGain(score: number) {
  return 1 - (1 - GAME.majorGainFraction) ** Math.floor(score / GAME.majorDifficultyEvery);
}

function speedAt(score: number) {
  const gradual = (GAME.maxSpeed - GAME.startingSpeed) * (1 - (1 - GAME.speedGainFraction) ** (levelAt(score) - 1));
  return GAME.startingSpeed + gradual + GAME.maxSpeedBonus * majorGain(score);
}

export class Run {
  time = 0;
  distance = 0;
  horizonOffset = 0;
  score = 0;
  lives: number = GAME.lives;
  // 0 is the side view, 1 is the view down the trail.
  turn = 0;
  hitAt = -Infinity;
  doubleJumpAt = -Infinity;
  obstacles: Obstacle[] = [{ ...GAME.firstCactus, firstIndex: 0, spacing: 0, passed: false }];
  private jumpedAt = -Infinity;
  private jumpStartHeight = 0;

  get level() {
    return levelAt(this.score);
  }

  get speed() {
    return speedAt(this.score);
  }

  get depth() {
    return this.turn * this.turn * (3 - 2 * this.turn);
  }

  // Set while the run is in space, and changes every planetEvery points. Later visits continue down the list.
  get planet(): Planet | undefined {
    const points = this.score % lap - GAME.spaceAfter;
    if (points < 0) return undefined;
    const earlier = Math.floor(this.score / lap) * Math.ceil(GAME.spaceFor / GAME.planetEvery);
    return GAME.planets[(earlier + Math.floor(points / GAME.planetEvery)) % GAME.planets.length];
  }

  get season(): Scene {
    if (this.planet) return 'Space';
    return GAME.seasons[Math.min(GAME.seasons.length - 1, Math.floor(this.score % lap / GAME.seasonEvery))];
  }

  get stage() {
    return Math.floor(this.score / GAME.dinosaurChangeEvery);
  }

  get size() {
    return Math.max(GAME.minimumSize, (1 - GAME.shrinkRate) ** this.stage);
  }

  get charge() {
    return Math.min(1, (this.time - this.doubleJumpAt) / GAME.doubleJumpCooldown);
  }

  // Start the second arc exactly where the first one was interrupted.
  get lift() {
    const peak = this.jumpStartHeight > 0 ? GAME.doubleJumpHeight : GAME.jumpHeight;
    const rise = Math.sqrt(1 - this.jumpStartHeight / peak);
    const elapsed = (this.time - this.jumpedAt) / (GAME.jumpDuration / 2);
    return Math.max(0, peak * (1 - (elapsed - rise) ** 2));
  }

  jump() {
    const height = this.lift;
    if (height > 0) {
      if (this.charge < 1 || this.jumpStartHeight > 0) return;
      this.doubleJumpAt = this.time;
    }
    this.jumpedAt = this.time;
    this.jumpStartHeight = height;
  }

  private spawn() {
    const previous = this.obstacles[this.obstacles.length - 1];
    // Cacti are placed long before they arrive, so plan for the score and speed the runner will have by then.
    const score = this.obstacles.reduce((points, cactus) => {
      return cactus.passed ? points : points + worth(cactus);
    }, this.score);
    const opening = score < GAME.openingPoints;
    const [min, max] = opening ? GAME.openingGap : GAME.gap;
    // Even at higher speeds, allow a full jump and a landing between groups.
    const speed = speedAt(score);
    const minimum = Math.max(min, (GAME.jumpDuration + GAME.landingTime) * speed);
    const gap = between([minimum, Math.max(max, minimum + GAME.minimumGapVariation * speed)]);
    const pairChance = GAME.pairChance + (GAME.maxPairChance - GAME.pairChance) * majorGain(score);
    const pair = !opening && Math.random() < pairChance;
    this.obstacles.push({
      firstIndex: previous.firstIndex + (previous.spacing ? 2 : 1),
      arrival: previous.arrival + gap,
      height: between(pair ? GAME.pairHeight : GAME.cactusHeight),
      spacing: pair ? between(GAME.pairSpacing) : 0,
      passed: false,
    });
  }

  // Runs from advance, not the constructor: a Run is also created while React renders, where Math.random is not allowed.
  private fill() {
    while (this.obstacles[this.obstacles.length - 1].arrival - this.distance < GAME.spawnAhead) this.spawn();
  }

  advance(seconds: number, pixelWidth: number) {
    this.time += seconds;
    // Only the terrain speeds up. Jump arcs and the cooldown use real play time.
    const travel = seconds * this.speed;
    this.distance += travel;
    // Look down the trail after the opening, and go back to the side view while in space.
    const turnTo = this.score >= GAME.perspectiveAt && !this.planet ? 1 : 0;
    const step = seconds / GAME.turnDuration;
    this.turn += Math.max(-step, Math.min(step, turnTo - this.turn));
    // Ease out lateral parallax as the view turns down the trail.
    this.horizonOffset += travel * (1 - this.depth);
    this.fill();
    if (this.distance - this.obstacles[0].arrival > GAME.removeAfter) this.obstacles.shift();

    const next = this.obstacles.find(cactus => !cactus.passed);
    if (!next) return;
    const remaining = next.arrival - this.distance;
    const [min, max] = GAME.collisionWindow;
    // A pair is cleared in one jump and can only cost one life.
    // Cover at least half a frame of travel so fast cacti cannot skip a hit at low frame rates.
    const overlap = next.spacing / 2 + Math.max(min, travel / 2, Math.min(max, (7 * this.size + next.height * 0.22) * pixelWidth / 0.31));
    if (Math.abs(remaining) <= overlap && this.lift < next.height * GAME.clearanceRatio) {
      // A cactus that was hit is done. It cannot be hit again after resuming.
      next.passed = true;
      this.lives--;
      this.hitAt = this.time;
    } else if (remaining < -overlap) {
      next.passed = true;
      this.score += worth(next);
    }
  }

  status(phase: RunStatus['phase']): RunStatus {
    return {
      phase,
      score: this.score,
      lives: this.lives,
      seconds: Math.floor(this.time),
      level: this.level,
      season: this.season,
      planet: this.planet,
      charge: Math.floor(this.charge * 100),
    };
  }
}
