import DisplayCard from '@/shared/components/DisplayCard';
import Typography from '@/components/typography/Typography';
import { getMostRecentBillDues } from '@/lib/bill-due-dates.utils';
import { BillDueWithSubscription } from '@/models/bills/bills.model';
import { CardTitle, CardHeader, CardContent, CardDescription } from '@/components/ui/card';
import { SubscriptionWithBillDues } from '@/models/subscriptions/subscriptions.model';

import AddNewBillDueLastBillDuesEmpty from './AddNewBillDueLastBillDuesEmpty';
import AddNewBillDueLastBillDuesTable from './AddNewBillDueLastBillDuesTable';

const LAST_BILL_DUES_COUNT = 5;

export default function AddNewBillDueLastBillDuesCard({ subscription }: { subscription: SubscriptionWithBillDues }) {
  const lastBillDues: BillDueWithSubscription[] = getMostRecentBillDues(subscription.billDues, LAST_BILL_DUES_COUNT);

  return (
    <div className="mt-4 px-4">
      <DisplayCard>
        <CardHeader>
          <CardTitle>
            <Typography variant="h6">Last { LAST_BILL_DUES_COUNT } Bill Dues</Typography>
          </CardTitle>
          <CardDescription>
            <Typography variant="caption1">The most recent bill dues for { subscription.name }, latest first.</Typography>
          </CardDescription>
        </CardHeader>
        <CardContent>
          { lastBillDues.length > 0 ?
            <AddNewBillDueLastBillDuesTable billDues={ lastBillDues } />
          : <AddNewBillDueLastBillDuesEmpty /> }
        </CardContent>
      </DisplayCard>
    </div>
  );
}
