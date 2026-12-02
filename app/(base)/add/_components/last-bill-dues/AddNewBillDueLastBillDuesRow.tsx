import { DateTime } from 'luxon';

import { EST_TIME_ZONE } from '@/lib/general.utils';
import { getUSDFormatter } from '@/lib/number.utils';
import { TableRow, TableCell } from '@/components/ui/table';
import Typography from '@/components/typography/Typography';
import { BillDueWithSubscription } from '@/models/bills/bills.model';

import AddNewBillDueLastBillDuesStatusBadge from './AddNewBillDueLastBillDuesStatusBadge';

const usdFormatter = getUSDFormatter();

export default function AddNewBillDueLastBillDuesRow({ billDue }: { billDue: BillDueWithSubscription }) {
  const dueDateDisplay: string = DateTime.fromMillis(Number.parseInt(billDue.dueDate), { zone: EST_TIME_ZONE }).toFormat(
    'MMM d, yyyy (h:mm a)',
  );

  return (
    <TableRow>
      <TableCell>
        <Typography variant="body1">{ dueDateDisplay }</Typography>
      </TableCell>
      <TableCell>
        <Typography variant="body1">{ usdFormatter.format(billDue.cost ?? 0) }</Typography>
      </TableCell>
      <TableCell>
        <AddNewBillDueLastBillDuesStatusBadge isOn={ billDue.paid } onLabel="Paid" offLabel="Not paid" />
      </TableCell>
      <TableCell>
        <AddNewBillDueLastBillDuesStatusBadge isOn={ billDue.reimbursed } onLabel="Reimbursed" offLabel="Not reimbursed" />
      </TableCell>
    </TableRow>
  );
}
