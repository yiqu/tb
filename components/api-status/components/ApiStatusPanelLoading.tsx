import { Skeleton } from '@/components/ui/skeleton';
import ColumnStack from '@/shared/components/ColumnStack';

import { API_STATUS_TEXT } from '../constants/api-status.constants';

/** The status page while the first check is still running. Same heights as the cards, so nothing jumps. */
export default function ApiStatusPanelLoading() {
  return (
    <ColumnStack className="w-full gap-y-4" role="status" aria-busy="true" aria-label={ API_STATUS_TEXT.checking }>
      <Skeleton className="h-40 w-full rounded-md" />
      <div className="grid w-full grid-cols-[repeat(auto-fill,minmax(16rem,1fr))] gap-4">
        <Skeleton className="h-32 w-full rounded-md" />
        <Skeleton className="h-32 w-full rounded-md" />
      </div>
    </ColumnStack>
  );
}
