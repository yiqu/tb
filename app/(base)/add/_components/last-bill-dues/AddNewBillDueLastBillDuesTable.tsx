import { Table, TableBody } from '@/components/ui/table';
import { BillDueWithSubscription } from '@/models/bills/bills.model';

import AddNewBillDueLastBillDuesRow from './AddNewBillDueLastBillDuesRow';
import AddNewBillDueLastBillDuesHeader from './AddNewBillDueLastBillDuesHeader';

export default function AddNewBillDueLastBillDuesTable({ billDues }: { billDues: BillDueWithSubscription[] }) {
  return (
    <Table>
      <AddNewBillDueLastBillDuesHeader />
      <TableBody>
        { billDues.map((billDue: BillDueWithSubscription) => {
          return <AddNewBillDueLastBillDuesRow key={ billDue.id } billDue={ billDue } />;
        }) }
      </TableBody>
    </Table>
  );
}
