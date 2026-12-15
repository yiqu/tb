import { memo } from 'react';
import { Check, LockKeyhole, Trophy } from 'lucide-react';

import RowStack from '@/shared/components/RowStack';
import Typography from '@/components/typography/Typography';
import { Progress } from '@/components/ui/progress';

import styles from './DesertRunner.module.css';
import { GAME, type Wearable } from './game.constants';
import { drawDinosaur } from './sprites';

// Use the actual equipped sprite for each preview, at a fixed scale.
function preview(canvas: HTMLCanvasElement | null, item: Wearable) {
  const ctx = canvas?.getContext('2d');
  if (!ctx) return;
  ctx.clearRect(0, 0, 128, 128);
  drawDinosaur(ctx, 61, 119, 3.7, 1, 0, GAME.outlines[0], item);
}

export default memo(function Achievements({ best }: { best: number }) {
  const next = GAME.achievements.find(reward => reward.points > best);
  const progress = next ? Math.floor(100 * best / next.points) : 100;
  return (
    <aside className={ styles.achievements } aria-label="Dinosaur achievements">
      <RowStack className={ styles.trackerTitle }>
        <Trophy className="size-[1em] text-amber-300" />
        <Typography variant="h3">Achievements</Typography>
      </RowStack>
      <Typography variant="span2" className={ styles.trackerScore }>
        { next ? `${best.toLocaleString('en-US')} / ${next.points.toLocaleString('en-US')} pts` : 'All unlocked' }
      </Typography>
      <Progress
        aria-label="Progress to next wearable"
        aria-valuenow={ progress }
        value={ progress }
        className="h-2 bg-white/15 [&>div]:bg-teal-300"
      />
      <div className={ styles.rewards }>
        { GAME.achievements.map(({ points, item, name }) => {
          const unlocked = best >= points;
          return (
            <RowStack key={ item } className={ styles.reward } data-unlocked={ unlocked } aria-label={ name }>
              <div className={ styles.preview }>
                <canvas aria-hidden="true" width="128" height="128" ref={ canvas => preview(canvas, item) } />
              </div>
              <div>
                <Typography variant="span2" className={ styles.gearName }>{ name }</Typography>
                <Typography variant="span2" className={ styles.goal }>
                  { points.toLocaleString('en-US') }<span> pts</span>
                </Typography>
              </div>
              { unlocked ? <Check aria-label="Unlocked" /> : <LockKeyhole aria-label="Locked" /> }
            </RowStack>
          );
        }) }
      </div>
    </aside>
  );
});
