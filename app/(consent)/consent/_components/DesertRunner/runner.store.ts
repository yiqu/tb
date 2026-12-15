import { z } from 'zod';
import { create } from 'zustand';

import { GAME } from './game.constants';
import type { RunStatus } from './game';

const historyKey = 'desert-runner-history';
const historySchema = z.array(z.object({
  endedAt: z.number(),
  score: z.number().nonnegative(),
  seconds: z.number().nonnegative(),
  season: z.enum([...GAME.seasons, 'Space']),
  level: z.number().positive(),
  lives: z.number().nonnegative(),
}));

type History = z.infer<typeof historySchema>;

interface RunnerStore {
  history: History;
  saved: boolean;
  load: () => void;
  finish: (run: RunStatus) => void;
}

function readStored() {
  return historySchema.parse(JSON.parse(localStorage.getItem(historyKey) ?? '[]'));
}

// Combine this tab's runs with the stored ones: one entry per run, newest first.
function merge(...lists: History[]) {
  const runs = new Map(lists.flat().map((run) => {
    return [run.endedAt, run] as const;
  }));
  return [...runs.values()].sort((a, b) => {
    return b.endedAt - a.endedAt;
  });
}

// Load on canvas mount, and write only once per run, even if the page is left mid-game.
export const useRunnerStore = create<RunnerStore>((set, get) => {
  return {
    history: [],
    saved: true,
    load: () => {
      try {
        // On a remount, keep the runs that could not be written earlier.
        set({ history: merge(get().history, readStored()) });
      } catch {
        // Storage can be blocked or contain a damaged entry. Keep playing in memory.
        set({ saved: false });
      }
    },
    finish: ({ score, seconds, season, level, lives }) => {
      const run = { endedAt: Date.now(), score, seconds, season, level, lives };
      let stored: History = [];
      try {
        // Another tab may have saved runs since this one loaded.
        stored = readStored();
      } catch {
        // A blocked or damaged copy is replaced by the write below.
      }
      const history = merge([run], get().history, stored);
      try {
        localStorage.setItem(historyKey, JSON.stringify(history));
        set({ history, saved: true });
      } catch {
        set({ history, saved: false });
      }
    },
  };
});
