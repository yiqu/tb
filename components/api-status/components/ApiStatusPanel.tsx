'use client';

import ColumnStack from '@/shared/components/ColumnStack';
import Typography from '@/components/typography/Typography';

import { useApiStatus } from '../hooks/useApiStatus';
import ApiStatusOverallCard from './ApiStatusOverallCard';
import ApiStatusServiceCard from './ApiStatusServiceCard';
import ApiStatusPanelLoading from './ApiStatusPanelLoading';
import { API_STATUS_TEXT } from '../constants/api-status.constants';

import type { ApiStatusService } from '../models/api-status.models';

/** The content of the status page: the overall card, then one card per service. */
export default function ApiStatusPanel() {
  const { snapshot } = useApiStatus();

  if (!snapshot) {
    return <ApiStatusPanelLoading />;
  }

  return (
    <ColumnStack className="w-full gap-y-4">
      <ApiStatusOverallCard snapshot={ snapshot } />
      <Typography variant="h5" as="h2">
        { API_STATUS_TEXT.services }
      </Typography>
      <div className="grid w-full grid-cols-[repeat(auto-fill,minmax(16rem,1fr))] gap-4">
        { snapshot.services.map((service: ApiStatusService) => {
          return <ApiStatusServiceCard key={ service.id } service={ service } />;
        }) }
      </div>
    </ColumnStack>
  );
}
