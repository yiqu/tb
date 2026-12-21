// Time is in seconds. Speeds are track units per second, gaps are in track units.
export const GAME = {
  lives: 5,
  pointsPerCactus: 1,
  perspectiveAt: 3,
  turnDuration: 1.6,
  difficultyEvery: 20,
  // Each level closes part of the gap to maxSpeed, keeping late jumps possible.
  speedGainFraction: 1 / 7,
  startingSpeed: 0.78,
  maxSpeed: 1.18,
  // Each big step closes this fraction of the remaining speed and pair bonuses.
  majorDifficultyEvery: 100,
  majorGainFraction: 0.27,
  maxSpeedBonus: 0.9,
  maxPairChance: 0.78,
  minimumGapVariation: 0.18,
  firstCactus: { arrival: 1.3, height: 13 },
  // Single cacti with gentler gaps until the runner has this many points.
  openingPoints: 5,
  openingGap: [1.06, 1.58],
  gap: [0.9, 1.94],
  landingTime: 0.1,
  pairChance: 0.3,
  pairSpacing: [0.13, 0.18],
  pairHeight: [12, 14],
  cactusHeight: [14, 19],
  // Far enough that cacti first appear at the horizon instead of popping in on the trail.
  spawnAhead: 30,
  removeAfter: 1.1,
  collisionWindow: [0.05, 0.16],
  clearanceRatio: 0.9,
  jumpDuration: 0.96,
  jumpHeight: 31,
  doubleJumpHeight: 40,
  doubleJumpCooldown: 6,
  hitFlashDuration: 0.7,
  seasonEvery: 40,
  seasons: ['Fall', 'Winter', 'Spring', 'Summer'],
  // These seasons play in daylight unless the host passes a theme.
  daylightSeasons: ['Spring', 'Summer'],
  // After spaceAfter points of seasons the run goes to space for spaceFor points, then the seasons start over.
  spaceAfter: 150,
  spaceFor: 50,
  planetEvery: 10,
  planets: ['Mercury', 'Venus', 'Earth', 'Mars', 'Jupiter', 'Saturn', 'Uranus', 'Neptune', 'Pluto', 'Black hole'],
  // Seconds for one background to fade into the next.
  sceneFade: 2.5,
  // Roadside structures: one slot every structureEvery track units, filled structureChance of the time.
  structureEvery: 8,
  structureChance: 0.4,
  structureRange: 16,
  // Alternate hats and wreaths at this interval. Every cactus has lights.
  cactusAccessoryEvery: 2,
  evergreenEvery: 2.3,
  pineSprigEvery: 1.1,
  dinosaurChangeEvery: 50,
  shrinkRate: 0.08,
  minimumSize: 0.55,
  // Lowest to highest single-run score. The highest earned item is worn automatically.
  achievements: [
    { points: 200, name: 'Boba tea', item: 'bobaTea' },
    { points: 500, name: 'Santa hat', item: 'santaHat' },
    { points: 1000, name: 'Santa suit', item: 'santaSuit' },
  ],
  outlines: [
    ['#bd8aff', '#6fcaff', '#54ffca', '#dcffad'],
    ['#ff89ba', '#ff935a', '#ffdf75', '#fff5bf'],
    ['#77edff', '#939dff', '#df88ff', '#ffd6fc'],
    ['#ffe781', '#a0ff68', '#5cfed7', '#cbfaff'],
  ],
} as const;

export type Season = (typeof GAME.seasons)[number];
export type Planet = (typeof GAME.planets)[number];
export type Scene = Season | 'Space';
export type Wearable = (typeof GAME.achievements)[number]['item'];
