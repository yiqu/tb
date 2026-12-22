import Typography from '@/components/typography/Typography';

import { API_STATUS_TEXT } from '../constants/api-status.constants';
import { formatApiStatusCheckedAt } from '../utils/api-status.utils';

interface ApiStatusLastCheckedProps {
  /** Epoch ms of the check. */
  checkedAt: number;
}

/** "Last checked: Dec 21, 2026, 11:02:15 AM EST". */
export default function ApiStatusLastChecked({ checkedAt }: ApiStatusLastCheckedProps) {
  return (
    <Typography variant="caption1">
      { API_STATUS_TEXT.lastChecked } { formatApiStatusCheckedAt(checkedAt) }
    </Typography>
  );
}
