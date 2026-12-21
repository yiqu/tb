import { ReactNode } from 'react';

import ColumnStack from '@/shared/components/ColumnStack';
import Typography from '@/components/typography/Typography';

interface ApiStatusDetailProps {
  label: string;
  children: ReactNode;
}

/** A small label with its value underneath. */
export default function ApiStatusDetail({ label, children }: ApiStatusDetailProps) {
  return (
    <ColumnStack className="min-w-0 gap-y-1">
      <Typography variant="label0">{ label }</Typography>
      <Typography variant="body1" className="break-words">
        { children }
      </Typography>
    </ColumnStack>
  );
}
