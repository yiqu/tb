import { cn } from '@/lib/utils';
import { Badge } from '@/components/ui/badge';
import Typography from '@/components/typography/Typography';

import ApiStatusServiceIcon from './ApiStatusServiceIcon';
import { API_STATUS_TEXT, API_STATUS_COLOR_CLASS } from '../constants/api-status.constants';

import type { ApiStatusServiceStatus } from '../models/api-status.models';

interface ApiStatusServiceBadgeProps {
  status: ApiStatusServiceStatus;
}

/** "Operational" or "Down" as a badge, in the state's color. */
export default function ApiStatusServiceBadge({ status }: ApiStatusServiceBadgeProps) {
  return (
    <Badge variant="outline" className={ cn(API_STATUS_COLOR_CLASS[status]) }>
      <ApiStatusServiceIcon status={ status } />
      <Typography variant="span0">{ API_STATUS_TEXT.service[status] }</Typography>
    </Badge>
  );
}
