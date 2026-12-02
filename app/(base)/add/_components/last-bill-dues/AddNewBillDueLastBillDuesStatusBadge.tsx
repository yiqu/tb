import { Badge } from '@/components/ui/badge';
import Typography from '@/components/typography/Typography';

interface AddNewBillDueLastBillDuesStatusBadgeProps {
  isOn: boolean;
  onLabel: string;
  offLabel: string;
}

export default function AddNewBillDueLastBillDuesStatusBadge({ isOn, onLabel, offLabel }: AddNewBillDueLastBillDuesStatusBadgeProps) {
  return (
    <Badge variant={ isOn ? 'secondary' : 'outline' }>
      <Typography variant="span0">{ isOn ? onLabel : offLabel }</Typography>
    </Badge>
  );
}
