import { z } from 'zod';
import { create } from 'zustand';

import { GAME } from './game.constants';
import type { RunStatus } from './game';

const historyKey = 'desert-runner-history';
const historySchema = z.array(z.object({
  endedAt: z.number(),
  score: z.number().nonnegative(),
  seconds: z.number().nonnegative(),
  season: z.enum(GAME.seasons),
  level: z.number().positive(),
  lives: z.number().nonnegative(),
}));

interface RunnerStore {
  history: z.infer<typeof historySchema>;
  saved: boolean;
  load: () => void;
  finish: (run: RunStatus) => void;
}

// Load on canvas mount, and write only once per run, even if the page is left mid-game.
export const useRunnerStore = create<RunnerStore>((set, get) => ({
  history: [],
  saved: true,
  load: () => {
    try {
      const history = historySchema.parse(JSON.parse(localStorage.getItem(historyKey) ?? '[]'));
      set({ history });
    } catch {
      // Storage can be blocked or contain a damaged entry. Keep playing in memory.
      set({ saved: false });
    }
  },
  finish: ({ score, seconds, season, level, lives }) => {
    const history = [{ endedAt: Date.now(), score, seconds, season, level, lives }, ...get().history];
    try {
      localStorage.setItem(historyKey, JSON.stringify(history));
      set({ history, saved: true });
    } catch {
      set({ history, saved: false });
    }
  },
}));
