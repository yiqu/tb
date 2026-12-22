import { cn } from '@/lib/utils';
import { Button } from '@/components/ui/button';
import ColumnStack from '@/shared/components/ColumnStack';
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover';

import ApiStatusIcon from './ApiStatusIcon';
import ApiStatusPageLink from './ApiStatusPageLink';
import ApiStatusPopoverContent from './ApiStatusPopoverContent';
import { API_STATUS_TEXT, API_STATUS_PAGE_URL } from '../constants/api-status.constants';

interface ApiStatusButtonProps {
  /** Where the "View status page" link in the popover goes. Defaults to `API_STATUS_PAGE_URL`. */
  href?: string;
  /** For the popover, e.g. a z-index class when the host stacks its header above popovers. */
  popoverClassName?: string;
}

/**
 * The entry point of the feature: an icon button that shows the live API status. Clicking it opens a
 * popover with the summary and a link to the status page.
 */
export default function ApiStatusButton({ href = API_STATUS_PAGE_URL, popoverClassName }: ApiStatusButtonProps) {
  return (
    <Popover>
      <PopoverTrigger asChild>
        <Button type="button" variant="outline" size="icon" aria-label={ API_STATUS_TEXT.title }>
          <ApiStatusIcon />
        </Button>
      </PopoverTrigger>
      <PopoverContent className={ cn('min-w-80', popoverClassName) } align="end" aria-label={ API_STATUS_TEXT.title }>
        <ColumnStack className="w-full gap-y-3">
          <ApiStatusPopoverContent />
          <ApiStatusPageLink href={ href } />
        </ColumnStack>
      </PopoverContent>
    </Popover>
  );
}
