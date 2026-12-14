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

import styles from './DesertRunner.module.css';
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
  const controls = useRef<ReturnType<typeof mountRunner>>(undefined);
  const { history, saved, load, finish } = useRunnerStore();
  const canvasRef = useCallback((canvas: HTMLCanvasElement | null) => {
    if (!canvas) return;
    load();
    const runner = mountRunner(canvas, theme, snapshot => {
      if (snapshot.phase === 'over') finish(snapshot);
      setStatus(snapshot);
    });
    controls.current = runner;
    return runner?.destroy;
  }, [theme, load, finish]);

  const totals = useMemo(() => history.reduce((summary, run) => ({
    best: Math.max(summary.best, run.score),
    points: summary.points + run.score,
  }), { best: 0, points: 0 }), [history]);

  return { canvasRef, status, history, saved, ...totals, retry: () => controls.current?.jump(), resume: () => controls.current?.resume() };
}

function RunStats({ status, points }: { status: RunStatus; points: number }) {
  return (
    <div className={ styles.stats } aria-label="Run statistics">
      { /* Announce only the score and lives. The timer and charge change too often. */ }
      <Typography variant="span2" className="sr-only" role="status">{ `Score ${status.score}, ${status.lives} ${status.lives === 1 ? 'life' : 'lives'}` }</Typography>
      <RowStack className="items-center justify-between gap-2">
        <RowStack className="items-center gap-1 text-rose-300">
          <Heart className="size-[1em]" fill="currentColor" />
          <Typography variant="span2" aria-label={ `${status.lives} lives` }>{ status.lives }</Typography>
        </RowStack>
        <Typography variant="span2" className="font-bold text-teal-200">Score { status.score }</Typography>
        <RowStack className="items-center gap-1">
          <Timer className="size-[1em]" />
          <Typography variant="span2">{ elapsed(status.seconds) }</Typography>
        </RowStack>
        <Typography variant="span2">{ status.season }</Typography>
      </RowStack>
      <RowStack className="items-center justify-between gap-2 text-slate-200">
        <Typography variant="span2">Lv { status.level }</Typography>
        <Typography variant="span2">Total { points }</Typography>
        <RowStack className="items-center gap-2 text-teal-200">
          <Typography variant="span2" className="max-[400px]:hidden">Double jump</Typography>
          <Typography variant="span2" className="min-[401px]:hidden">2×</Typography>
          <Progress
            aria-label="Double jump charge"
            aria-valuenow={ status.charge }
            value={ status.charge }
            className="h-2 w-[clamp(2.5rem,8vw,6rem)] bg-white/20 [&>div]:bg-teal-300 [&>div]:transition-none"
          />
        </RowStack>
      </RowStack>
    </div>
  );
}

function ResumePrompt({ status, resume }: { status: RunStatus; resume: () => void }) {
  const lostLife = status.phase === 'lost-life';
  return (
    <RowStack className={ styles.prompt } role="status">
      <ColumnStack className="items-center">
        <Typography variant="h2" className="text-[clamp(1.5rem,4.8dvh,3.25rem)] leading-none">
          { lostLife ? 'You died' : 'Paused' }
        </Typography>
        <Button variant="ghost" onClick={ resume } className="h-auto px-1 py-1 text-teal-200 hover:bg-white/10 hover:text-white">
          <Typography variant="span2" className="text-[clamp(1rem,min(2.5dvh,4.5vw),1.375rem)] leading-tight">
            <span className="pointer-coarse:hidden"><span className="max-[360px]:hidden">Press </span>{ lostLife ? 'Enter' : 'Space' } to resume</span>
            <span className="hidden pointer-coarse:inline">Tap to resume</span>
          </Typography>
        </Button>
      </ColumnStack>
      { lostLife && (
        <ColumnStack className="items-center border-l border-white/20 pl-[clamp(0.5rem,2vw,1.5rem)]">
          <Typography variant="span2" className="text-[clamp(2.25rem,7dvh,5rem)] leading-none font-bold text-rose-300">{ status.lives }</Typography>
          <Typography variant="span2" className="text-[clamp(0.875rem,min(2dvh,3.75vw),1.25rem)] leading-none">
            { status.lives === 1 ? 'life' : 'lives' } left
          </Typography>
        </ColumnStack>
      ) }
    </RowStack>
  );
}

export default function DesertRunner({ theme = 'dark' }: DesertRunnerProps) {
  const { canvasRef, status, history, saved, best, points, retry, resume } = useDesertRunner(theme);
  const stopped = status.phase === 'paused' || status.phase === 'lost-life';

  return (
    <div
      className="peer absolute inset-0 overflow-hidden font-mono text-slate-50 tabular-nums"
      data-stopped={ stopped }
      style={ { background: theme === 'dark' ? '#070d24' : '#a2daf8' } }
    >
      <canvas ref={ canvasRef } className="block size-full touch-manipulation" aria-label="Desert runner. Jump over the cacti." />
      { (status.phase === 'running' || stopped) && <RunStats status={ status } points={ points + status.score } /> }
      { stopped && <ResumePrompt status={ status } resume={ resume } /> }
      { status.phase === 'ready' && (
        <Typography className="pointer-events-none absolute inset-x-0 bottom-[4%] text-center text-[clamp(1rem,2.5dvh,1.375rem)]" variant="span2"
          style={ { color: theme === 'dark' ? '#ebeeff' : '#352135' } }>
          <span className="pointer-coarse:hidden">Space / ↑</span>
          <span className="hidden pointer-coarse:inline">Tap</span> to jump · Repeat midair
        </Typography>
      ) }
      { status.phase === 'over' && (
        <ColumnStack className={ styles.summary }>
          <RowStack className="flex-wrap items-center justify-between gap-x-4">
            <Typography variant="h2" className="text-[clamp(1.5rem,4dvh,2.75rem)] leading-tight font-bold" role="status">Game over</Typography>
            <RowStack className="items-center gap-2 text-amber-200">
              <Trophy size={ 20 } />
              <Typography variant="span2" className="text-[1.1em] font-bold">Personal best { best }</Typography>
            </RowStack>
          </RowStack>
          <RowStack className="flex-wrap justify-between gap-x-3 text-slate-200">
            <Typography variant="span2" className="text-[1em]">Run history ({ history.length })</Typography>
            <Typography variant="span2" className="text-[1em]">Total points { points }</Typography>
          </RowStack>
          <ColumnStack role="log" aria-label="Run history" tabIndex={ 0 } className="min-h-0 overflow-y-auto overscroll-contain">
            { history.map(run => (
              <div key={ run.endedAt } className={ styles.entry }>
                <Typography variant="span2">{ DateTime.fromMillis(run.endedAt, { zone: EST_TIME_ZONE }).toFormat('LLL d HH:mm') }</Typography>
                <Typography variant="span2" className="text-right font-bold text-teal-200">{ run.score } { run.score === 1 ? 'pt' : 'pts' }</Typography>
                <Typography variant="span2" className="text-slate-300">Lv { run.level } · { run.season }</Typography>
                <Typography variant="span2" className="text-right text-slate-300">{ elapsed(run.seconds) }</Typography>
              </div>
            )) }
          </ColumnStack>
          { !saved && <Typography variant="span2">Browser storage unavailable. History is temporary.</Typography> }
          <RowStack className="flex-wrap items-center justify-between gap-2">
            <Typography variant="span2" className="text-[1.4em] leading-tight font-bold text-teal-200">
              { status.score } { status.score === 1 ? 'point' : 'points' }
            </Typography>
            <Button onClick={ retry } className="bg-teal-200 text-slate-950 hover:bg-teal-100">
              <Typography variant="span2" className="font-bold">Play again</Typography>
            </Button>
          </RowStack>
        </ColumnStack>
      ) }
    </div>
  );
}
