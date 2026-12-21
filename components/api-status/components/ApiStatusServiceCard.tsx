import RowStack from '@/shared/components/RowStack';
import Typography from '@/components/typography/Typography';
import { Card, CardHeader, CardContent } from '@/components/ui/card';

import ApiStatusDetail from './ApiStatusDetail';
import ApiStatusServiceBadge from './ApiStatusServiceBadge';
import { API_STATUS_TEXT } from '../constants/api-status.constants';
import { formatApiStatusResponseTime } from '../utils/api-status.utils';

import type { ApiStatusService } from '../models/api-status.models';

interface ApiStatusServiceCardProps {
  service: ApiStatusService;
}

/** One service as a card on the status page: its name, its state and its response time. */
export default function ApiStatusServiceCard({ service }: ApiStatusServiceCardProps) {
  return (
    <Card className="w-full min-w-0 gap-4 rounded-md">
      <CardHeader>
        <RowStack className="w-full items-center justify-between gap-x-2">
          <Typography variant="h6" className="min-w-0 break-words">
            { service.name }
          </Typography>
          <ApiStatusServiceBadge status={ service.status } />
        </RowStack>
      </CardHeader>
      <CardContent>
        <ApiStatusDetail label={ API_STATUS_TEXT.responseTime }>{ formatApiStatusResponseTime(service.responseTimeMs) }</ApiStatusDetail>
      </CardContent>
    </Card>
  );
}
