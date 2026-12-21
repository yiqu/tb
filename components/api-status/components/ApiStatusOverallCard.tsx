import RowStack from '@/shared/components/RowStack';
import { Card, CardHeader, CardContent } from '@/components/ui/card';

import ApiStatusDetail from './ApiStatusDetail';
import ApiStatusLastChecked from './ApiStatusLastChecked';
import ApiStatusOverallLabel from './ApiStatusOverallLabel';
import ApiStatusRecheckButton from './ApiStatusRecheckButton';
import { formatApiStatusInterval } from '../utils/api-status.utils';
import { API_STATUS_TEXT, API_STATUS_HEARTBEAT_URL, API_STATUS_REFRESH_INTERVAL_MS } from '../constants/api-status.constants';

import type { ApiStatusSnapshot } from '../models/api-status.models';

interface ApiStatusOverallCardProps {
  snapshot: ApiStatusSnapshot;
}

/** The top card of the status page: the overall state, when and how it is checked, and a "Check now" button. */
export default function ApiStatusOverallCard({ snapshot }: ApiStatusOverallCardProps) {
  return (
    <Card className="w-full min-w-0 gap-4 rounded-md">
      <CardHeader>
        <RowStack className="w-full flex-wrap items-center justify-between gap-2">
          <ApiStatusOverallLabel status={ snapshot.overall } variant="h4" as="h2" iconClassName="size-6" />
          <ApiStatusRecheckButton showLabel />
        </RowStack>
        <ApiStatusLastChecked checkedAt={ snapshot.checkedAt } />
      </CardHeader>
      <CardContent>
        <RowStack className="flex-wrap gap-x-12 gap-y-4">
          <ApiStatusDetail label={ API_STATUS_TEXT.endpoint }>GET { API_STATUS_HEARTBEAT_URL }</ApiStatusDetail>
          <ApiStatusDetail label={ API_STATUS_TEXT.interval }>{ formatApiStatusInterval(API_STATUS_REFRESH_INTERVAL_MS) }</ApiStatusDetail>
        </RowStack>
      </CardContent>
    </Card>
  );
}
