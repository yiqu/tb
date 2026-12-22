'use client';

import { cn } from '@/lib/utils';
import { Skeleton } from '@/components/ui/skeleton';

import { useApiStatus } from '../hooks/useApiStatus';
import ApiStatusOverallIcon from './ApiStatusOverallIcon';

interface ApiStatusIconProps {
  className?: string;
}

/** The live status as one icon. A skeleton until the first check has finished. */
export default function ApiStatusIcon({ className }: ApiStatusIconProps) {
  const { snapshot } = useApiStatus();

  if (!snapshot) {
    return <Skeleton className={ cn('size-4 rounded-full', className) } />;
  }

  return <ApiStatusOverallIcon status={ snapshot.overall } className={ className } />;
}
