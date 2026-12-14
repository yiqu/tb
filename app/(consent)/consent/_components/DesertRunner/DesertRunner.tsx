'use client';

import { DateTime } from 'luxon';
import { Heart, Timer, Trophy } from 'lucide-react';
import { useCallback, useMemo, useRef, useState } from 'react';

import { Button } from '@/components/ui/button';
import { Progress } from '@/components/ui/progress';
import { EST_TIME_ZONE } from '@/lib/general.utils';
import RowStack from '@/shared/components/RowStack';
import ColumnStack from '@/shared/components/ColumnStack';
import Typography from '@/components/typography/Typography';

import { mountRunner } from './runner';
import { Run, type RunStatus } from './game';
import { useRunnerStore } from './runner.store';
import type { Theme } from './landscape';

interface DesertRunnerProps {
  theme?: Theme;
}

function elapsed(seconds: number) {
  return [Math.floor(seconds / 60), seconds % 60].map(value => String(value).padStart(2, '0')).join(':');
}

// Keep the animation loop outside React and save only the final snapshot.
function useDesertRunner(theme: Theme) {
  const [status, setStatus] = useState(() => new Run().status('ready'));
  const restart = useRef<(() => void) | undefined>(undefined);
  const { history, saved, load, finish } = useRunnerStore();
  const canvasRef = useCallback((canvas: HTMLCanvasElement | null) => {
    if (!canvas) return;
    load();
    const runner = mountRunner(canvas, theme, snapshot => {
      if (snapshot.phase === 'over') finish(snapshot);
      setStatus(snapshot);
    });
    restart.current = runner?.jump;
    return runner?.destroy;
  }, [theme, load, finish]);

  const totals = useMemo(() => history.reduce((summary, run) => ({
    best: Math.max(summary.best, run.score),
    points: summary.points + run.score,
  }), { best: 0, points: 0 }), [history]);

  return { canvasRef, status, history, saved, ...totals, retry: () => restart.current?.() };
}

function RunStats({ status, points }: { status: RunStatus; points: number }) {
  return (
    <ColumnStack
      aria-label="Run statistics"
      className="pointer-events-none absolute top-4 left-4 gap-1 rounded-lg border border-white/15 bg-[#08142c]/90 px-3 py-2 shadow-lg
        [@media(max-height:760px)]:top-1 [@media(max-height:760px)]:left-1 [@media(max-height:760px)]:gap-0 [@media(max-height:760px)]:py-1"
    >
      <RowStack className="items-center justify-between gap-3">
        <RowStack className="items-center gap-1 text-rose-300">
          <Heart size={ 14 } fill="currentColor" />
          <Typography variant="span0" aria-label={ `${status.lives} lives` }>{ status.lives }</Typography>
        </RowStack>
        <Typography variant="span0" className="font-bold text-teal-200">Score { status.score }</Typography>
        <RowStack className="items-center gap-1">
          <Timer size={ 13 } />
          <Typography variant="span0">{ elapsed(status.seconds) }</Typography>
        </RowStack>
        <Typography variant="span0">{ status.season }</Typography>
      </RowStack>
      <RowStack className="items-center justify-between gap-3 text-slate-300">
        <Typography variant="span0">Lv { status.level }</Typography>
        <Typography variant="span0">Total { points }</Typography>
        <RowStack className="items-center gap-1 text-teal-200">
          <Typography variant="span0">Double jump</Typography>
          <Progress
            aria-label="Double jump charge"
            aria-valuenow={ status.charge }
            value={ status.charge }
            className="h-1.5 w-14 bg-white/20 [&>div]:bg-teal-300 [&>div]:transition-none"
          />
        </RowStack>
      </RowStack>
    </ColumnStack>
  );
}

export default function DesertRunner({ theme = 'dark' }: DesertRunnerProps) {
  const { canvasRef, status, history, saved, best, points, retry } = useDesertRunner(theme);

  return (
    <div
      className="peer absolute inset-0 overflow-hidden font-mono text-slate-50 tabular-nums"
      data-phase={ status.phase }
      style={ { background: theme === 'dark' ? '#070d24' : '#a2daf8' } }
    >
      <canvas ref={ canvasRef } className="block size-full touch-manipulation" aria-label="Desert runner. Jump over the cacti." />
      { status.phase === 'running' && <RunStats status={ status } points={ points + status.score } /> }
      { status.phase === 'ready' && (
        <Typography className="pointer-events-none absolute inset-x-0 bottom-[4%] text-center" variant="span0"
          style={ { color: theme === 'dark' ? '#ebeeff' : '#352135' } }>
          <span className="pointer-coarse:hidden">Space / ↑</span>
          <span className="hidden pointer-coarse:inline">Tap</span> to jump · Repeat midair
        </Typography>
      ) }
      { status.phase === 'over' && (
        <ColumnStack className="absolute bottom-[2%] left-1/2 max-h-[32dvh] w-[min(94%,26rem)] -translate-x-1/2 gap-2
          overflow-y-auto rounded-xl border border-white/20 bg-[#08142c]/95 p-3 shadow-xl [@media(max-height:500px)]:gap-1 [@media(max-height:500px)]:p-2">
          <RowStack className="items-center justify-between gap-2">
            <Typography variant="span1" className="font-bold" role="status">Game over</Typography>
            <RowStack className="items-center gap-1 text-amber-200">
              <Trophy size={ 14 } />
              <Typography variant="span0">Personal best { best }</Typography>
            </RowStack>
          </RowStack>
          <Typography variant="span0" className="text-slate-300">Run history ({ history.length }) · Total points { points }</Typography>
          <ColumnStack role="log" aria-label="Run history" tabIndex={ 0 } className="min-h-6 overflow-y-auto overscroll-contain">
            { history.map(run => (
              <RowStack key={ run.endedAt } className="items-center justify-between gap-1 border-t border-white/10 py-1">
                <Typography variant="span0">{ DateTime.fromMillis(run.endedAt, { zone: EST_TIME_ZONE }).toFormat('LLL d HH:mm') }</Typography>
                <Typography variant="span0">Lv { run.level }</Typography>
                <Typography variant="span0">{ run.season }</Typography>
                <Typography variant="span0">{ elapsed(run.seconds) }</Typography>
                <Typography variant="span0" className="text-teal-200">{ run.score } { run.score === 1 ? 'pt' : 'pts' }</Typography>
              </RowStack>
            )) }
          </ColumnStack>
          { !saved && <Typography variant="span0">Browser storage unavailable. History is temporary.</Typography> }
          <RowStack className="items-center justify-center gap-8">
            <Typography variant="span1" className="font-bold text-teal-200">{ status.score } { status.score === 1 ? 'point' : 'points' }</Typography>
            <Button size="sm" onClick={ retry } className="bg-teal-200 text-slate-950 hover:bg-teal-100">
              <Typography variant="span0">Play again</Typography>
            </Button>
          </RowStack>
        </ColumnStack>
      ) }
    </div>
  );
}
