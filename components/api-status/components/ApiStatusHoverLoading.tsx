import { Skeleton } from '@/components/ui/skeleton';
import ColumnStack from '@/shared/components/ColumnStack';
import Typography from '@/components/typography/Typography';

import { API_STATUS_TEXT } from '../constants/api-status.constants';

/** The hover card while the first check is still running. */
export default function ApiStatusHoverLoading() {
  return (
    <ColumnStack className="w-full gap-y-2" role="status" aria-busy="true" aria-label={ API_STATUS_TEXT.checking }>
      <Typography variant="body1">{ API_STATUS_TEXT.title }</Typography>
      <Skeleton className="h-4 w-full" />
    </ColumnStack>
  );
}
