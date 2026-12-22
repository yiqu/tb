import { cn } from '@/lib/utils';
import RowStack from '@/shared/components/RowStack';
import Typography from '@/components/typography/Typography';

import ApiStatusOverallIcon from './ApiStatusOverallIcon';
import { API_STATUS_TEXT, API_STATUS_COLOR_CLASS } from '../constants/api-status.constants';

import type { TypographyProps } from '@/components/typography/Typography';
import type { ApiStatusOverallStatus } from '../models/api-status.models';

interface ApiStatusOverallLabelProps {
  status: ApiStatusOverallStatus;
  /** Text size, a `Typography` variant. */
  variant?: TypographyProps['variant'];
  /** The element to render, e.g. `h2` to keep the page's heading order while `variant` sets the size. */
  as?: TypographyProps['as'];
  iconClassName?: string;
}

/** "All Systems Operational" and the like, with its icon, in the state's color. */
export default function ApiStatusOverallLabel({ status, variant = 'body1', as, iconClassName }: ApiStatusOverallLabelProps) {
  return (
    <RowStack className="min-w-0 items-center gap-x-2">
      <ApiStatusOverallIcon status={ status } className={ iconClassName } />
      <Typography variant={ variant } as={ as } className={ cn('font-semibold', API_STATUS_COLOR_CLASS[status]) }>
        { API_STATUS_TEXT.overall[status] }
      </Typography>
    </RowStack>
  );
}
