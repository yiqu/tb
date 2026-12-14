// Time is in seconds. Obstacle gaps are measured at the starting speed.
export const GAME = {
  lives: 5,
  pointsPerCactus: 1,
  perspectiveAt: 3,
  turnDuration: 1.6,
  difficultyEvery: 15,
  // Each level closes part of the gap to maxSpeed, keeping late jumps possible.
  speedGainFraction: 1 / 7,
  maxSpeed: 1.35,
  firstCactus: { arrival: 1.55, height: 13 },
  openingGap: [2, 3.1],
  gap: [1.55, 3.05],
  cactusHeight: [14, 19],
  spawnAhead: 2.4,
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
  dinosaurChangeEvery: 50,
  shrinkRate: 0.08,
  minimumSize: 0.55,
  outlines: [
    ['#bd8aff', '#6fcaff', '#54ffca', '#dcffad'],
    ['#ff89ba', '#ff935a', '#ffdf75', '#fff5bf'],
    ['#77edff', '#939dff', '#df88ff', '#ffd6fc'],
    ['#ffe781', '#a0ff68', '#5cfed7', '#cbfaff'],
  ],
} as const;

export type Season = (typeof GAME.seasons)[number];
