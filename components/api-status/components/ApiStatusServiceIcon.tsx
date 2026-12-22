import { CircleAlert, CircleCheck } from 'lucide-react';

import { cn } from '@/lib/utils';

import { API_STATUS_COLOR_CLASS, API_STATUS_SERVICE_STATUS } from '../constants/api-status.constants';

import type { ApiStatusServiceStatus } from '../models/api-status.models';

interface ApiStatusServiceIconProps {
  status: ApiStatusServiceStatus;
  className?: string;
}

/** A check mark or an alert mark for one service, in that state's color. */
export default function ApiStatusServiceIcon({ status, className }: ApiStatusServiceIconProps) {
  const iconClassName: string = cn('size-4 shrink-0', API_STATUS_COLOR_CLASS[status], className);

  if (status === API_STATUS_SERVICE_STATUS.operational) {
    return <CircleCheck className={ iconClassName } aria-hidden="true" />;
  }
  return <CircleAlert className={ iconClassName } aria-hidden="true" />;
}
