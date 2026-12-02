import { CardContent } from '@/components/ui/card';
import DisplayCard from '@/shared/components/DisplayCard';
import DisplayCardContentDivider from '@/shared/components/DisplayCardContentDivider';
import { SubscriptionWithBillDues } from '@/models/subscriptions/subscriptions.model';

import AddBillIsPaid from './form-fields/AddBillIsPaid';
import AddBillDueDate from './form-fields/AddBillDueDate';
import AddBillCurrency from './form-fields/AddBillCurrency';
import AddBillIsReimbursed from './form-fields/AddBillIsReimbursed';
import AddBillSubscriptionName from './form-fields/AddBillSubscriptionName';

export default function AddNewBillDueDialogContentCard({ subscription }: { subscription: SubscriptionWithBillDues }) {
  return (
    <div className="px-4">
      <DisplayCard>
        <CardContent className="flex w-full flex-col items-start justify-start gap-y-4">
          <AddBillSubscriptionName subscriptionName={ subscription.name } />
          <AddBillDueDate />
          <DisplayCardContentDivider />
          <AddBillCurrency autoFocus={ true } />
          <DisplayCardContentDivider />
          <AddBillIsPaid />
          <DisplayCardContentDivider />
          <AddBillIsReimbursed />
        </CardContent>
      </DisplayCard>
    </div>
  );
}
