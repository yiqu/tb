import Link from 'next/link';

import { cn } from '@/lib/utils';
import { Button } from '@/components/ui/button';
import { HoverCard, HoverCardContent, HoverCardTrigger } from '@/components/ui/hover-card';

import ApiStatusIcon from './ApiStatusIcon';
import ApiStatusHoverContent from './ApiStatusHoverContent';
import { API_STATUS_TEXT, API_STATUS_PAGE_URL } from '../constants/api-status.constants';

interface ApiStatusButtonProps {
  /** Where a click goes. Defaults to `API_STATUS_PAGE_URL`. */
  href?: string;
  /** For the hover card, e.g. a z-index class when the host stacks its header above popovers. */
  hoverCardClassName?: string;
}

/**
 * The entry point of the feature: an icon button that shows the live API status, opens a summary
 * on hover and links to the status page.
 */
export default function ApiStatusButton({ href = API_STATUS_PAGE_URL, hoverCardClassName }: ApiStatusButtonProps) {
  return (
    <HoverCard openDelay={ 220 }>
      <HoverCardTrigger asChild>
        <Button variant="outline" size="icon" asChild>
          <Link href={ href } aria-label={ API_STATUS_TEXT.title }>
            <ApiStatusIcon />
          </Link>
        </Button>
      </HoverCardTrigger>
      <HoverCardContent className={ cn('min-w-80', hoverCardClassName) } align="end">
        <ApiStatusHoverContent />
      </HoverCardContent>
    </HoverCard>
  );
}
