import RowStack from '@/shared/components/RowStack';
import Typography from '@/components/typography/Typography';

import ApiStatusServiceIcon from './ApiStatusServiceIcon';
import { API_STATUS_TEXT } from '../constants/api-status.constants';
import { formatApiStatusResponseTime } from '../utils/api-status.utils';

import type { ApiStatusService } from '../models/api-status.models';

interface ApiStatusServiceRowProps {
  service: ApiStatusService;
}

/** One service on one line: its name, its response time and its status icon. */
export default function ApiStatusServiceRow({ service }: ApiStatusServiceRowProps) {
  return (
    <RowStack className="w-full items-center justify-between gap-x-4">
      <Typography variant="body1" className="font-semibold">
        { service.name }
      </Typography>
      <RowStack className="items-center gap-x-2">
        <Typography variant="caption1">{ formatApiStatusResponseTime(service.responseTimeMs) }</Typography>
        <ApiStatusServiceIcon status={ service.status } />
        { /* the icon is decorative, this is the status for screen readers */ }
        <Typography variant="span0" className="sr-only">
          { API_STATUS_TEXT.service[service.status] }
        </Typography>
      </RowStack>
    </RowStack>
  );
}
