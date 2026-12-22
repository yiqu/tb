import { CloudAlert, TriangleAlert, LaptopMinimalCheck } from 'lucide-react';

import { cn } from '@/lib/utils';

import { API_STATUS_COLOR_CLASS, API_STATUS_OVERALL_STATUS } from '../constants/api-status.constants';

import type { ApiStatusOverallStatus } from '../models/api-status.models';

interface ApiStatusOverallIconProps {
  status: ApiStatusOverallStatus;
  className?: string;
}

/** The icon for the state of everything together, in that state's color. */
export default function ApiStatusOverallIcon({ status, className }: ApiStatusOverallIconProps) {
  const iconClassName: string = cn('size-4 shrink-0', API_STATUS_COLOR_CLASS[status], className);

  if (status === API_STATUS_OVERALL_STATUS.operational) {
    return <LaptopMinimalCheck className={ iconClassName } aria-hidden="true" />;
  }
  if (status === API_STATUS_OVERALL_STATUS.degraded) {
    return <TriangleAlert className={ iconClassName } aria-hidden="true" />;
  }
  return <CloudAlert className={ iconClassName } aria-hidden="true" />;
}
