import Typography from '@/components/typography/Typography';
import { TableRow, TableHead, TableHeader } from '@/components/ui/table';

export default function AddNewBillDueLastBillDuesHeader() {
  return (
    <TableHeader>
      <TableRow>
        <TableHead>
          <Typography variant="caption1">Due Date</Typography>
        </TableHead>
        <TableHead>
          <Typography variant="caption1">Cost</Typography>
        </TableHead>
        <TableHead>
          <Typography variant="caption1">Paid</Typography>
        </TableHead>
        <TableHead>
          <Typography variant="caption1">Reimbursed</Typography>
        </TableHead>
      </TableRow>
    </TableHeader>
  );
}
