'use client';

import { useCallback, useState } from 'react';

import RowStack from '@/shared/components/RowStack';
import Typography from '@/components/typography/Typography';

import { mountRunner, type RunStatus } from './runner';
import type { Theme } from './landscape';

interface DesertRunnerProps {
  theme?: Theme;
}

// The canvas owns the animation loop. React only updates the controls and score.
function useDesertRunner(theme: Theme) {
  const [status, setStatus] = useState<RunStatus>({ phase: 'ready', score: 0 });
  const canvasRef = useCallback((canvas: HTMLCanvasElement | null) => {
    if (canvas) return mountRunner(canvas, theme, setStatus);
  }, [theme]);

  return { canvasRef, ...status };
}

export default function DesertRunner({ theme = 'dark' }: DesertRunnerProps) {
  const { canvasRef, phase, score } = useDesertRunner(theme);
  const action = phase === 'over' ? 'retry' : 'jump';

  return (
    <div className="absolute inset-0 overflow-hidden" style={ { background: theme === 'dark' ? '#070d24' : '#a2daf8' } }>
      <canvas ref={ canvasRef } className="block size-full touch-manipulation" aria-label="Desert runner. Jump over the cacti." />
      <RowStack
        className="pointer-events-none absolute inset-x-0 bottom-[4%] items-center justify-center gap-4 font-mono tracking-widest"
        style={ { color: theme === 'dark' ? '#ebeeff' : '#352135' } }
        role="status"
      >
        { phase !== 'ready' && (
          <Typography as="span" variant="span0">Score { score.toString().padStart(3, '0') }</Typography>
        ) }
        { phase !== 'running' && (
          <Typography as="span" variant="span0">
            <span className="pointer-coarse:hidden">Space / ↑</span>
            <span className="hidden pointer-coarse:inline">Tap</span> to { action }
          </Typography>
        ) }
      </RowStack>
    </div>
  );
}
