'use client';

import ColumnStack from '@/shared/components/ColumnStack';
import Typography from '@/components/typography/Typography';

import styles from './DesertRunner.module.css';
import type { Scene } from './game.constants';

interface SeasonBannerProps {
  season: Scene;
  score: number;
  onDone: () => void;
}

// Drops in above the consent card when the season changes, then calls onDone once its animation ends.
export default function SeasonBanner({ season, score, onDone }: SeasonBannerProps) {
  return (
    <ColumnStack className={ styles.banner } role="status" onAnimationEnd={ onDone }>
      <Typography variant="h2" className="text-[clamp(1.25rem,4dvh,2.5rem)] leading-tight font-bold text-teal-200">
        { season === 'Space' ? 'Hey, you made it to space!' : `Hey, it's ${season} now!` }
      </Typography>
      <Typography variant="span2" className="text-[clamp(0.875rem,min(2.2dvh,4vw),1.25rem)] leading-tight">
        You have achieved { score } points so far.
      </Typography>
    </ColumnStack>
  );
}
