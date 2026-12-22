'use client';

import { Separator } from '@/components/ui/separator';
import RowStack from '@/shared/components/RowStack';
import ColumnStack from '@/shared/components/ColumnStack';

import { useApiStatus } from '../hooks/useApiStatus';
import ApiStatusServiceRow from './ApiStatusServiceRow';
import ApiStatusLastChecked from './ApiStatusLastChecked';
import ApiStatusPopoverLoading from './ApiStatusPopoverLoading';
import ApiStatusOverallLabel from './ApiStatusOverallLabel';
import ApiStatusRecheckButton from './ApiStatusRecheckButton';

import type { ApiStatusService } from '../models/api-status.models';

/** The summary in the top nav button's popover: the overall state, every service and a recheck button. */
export default function ApiStatusPopoverContent() {
  const { snapshot } = useApiStatus();

  if (!snapshot) {
    return <ApiStatusPopoverLoading />;
  }

  return (
    <ColumnStack className="w-full gap-y-3">
      <RowStack className="w-full items-center justify-between gap-x-2">
        <ApiStatusOverallLabel status={ snapshot.overall } />
        <ApiStatusRecheckButton />
      </RowStack>
      <Separator />
      <ColumnStack className="w-full gap-y-2">
        { snapshot.services.map((service: ApiStatusService) => {
          return <ApiStatusServiceRow key={ service.id } service={ service } />;
        }) }
      </ColumnStack>
      <Separator />
      <ApiStatusLastChecked checkedAt={ snapshot.checkedAt } />
    </ColumnStack>
  );
}
