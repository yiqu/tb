'use client';

import { RefreshCcw } from 'lucide-react';

import { cn } from '@/lib/utils';
import { Button } from '@/components/ui/button';

import { useApiStatus } from '../hooks/useApiStatus';
import { API_STATUS_TEXT } from '../constants/api-status.constants';

interface ApiStatusRecheckButtonProps {
  /** Show the "Check now" text next to the icon. */
  showLabel?: boolean;
}

/** Runs a heartbeat check now. The icon spins while a check is running. */
export default function ApiStatusRecheckButton({ showLabel = false }: ApiStatusRecheckButtonProps) {
  const { isChecking, recheck } = useApiStatus();

  return (
    <Button
      type="button"
      variant={ showLabel ? 'outline' : 'ghost' }
      size={ showLabel ? 'sm' : 'icon' }
      onClick={ recheck }
      disabled={ isChecking }
      title={ API_STATUS_TEXT.recheck }
      aria-label={ API_STATUS_TEXT.recheck }
    >
      <RefreshCcw className={ cn('size-4', { 'animate-spin': isChecking }) } aria-hidden="true" />
      { showLabel ? API_STATUS_TEXT.recheck : null }
    </Button>
  );
}
