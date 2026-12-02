'use client';

import z from 'zod';
import { ReactNode } from 'react';
import toast from 'react-hot-toast';
import { useQueryState } from 'nuqs';
import confetti from 'canvas-confetti';
import { useForm } from 'react-hook-form';
import { useQueryClient } from '@tanstack/react-query';
import { zodResolver } from '@hookform/resolvers/zod';

import { Form } from '@/components/ui/form';
import useRunWhenTransitionSettles from '@/hooks/useRunWhenTransitionSettles';
import { addBillDue } from '@/server/bills/bills.server';
import { getNextBillDueDate, getMostRecentBillDues } from '@/lib/bill-due-dates.utils';
import { billAddableSchema } from '@/validators/bills/bill.schema';
import { BillDueWithSubscription } from '@/models/bills/bills.model';
import { SubscriptionWithBillDues } from '@/models/subscriptions/subscriptions.model';
import { useSubscriptionStoreActions } from '@/store/subscriptions/subscriptions.store';
import { getSubscriptionByIdQueryOptions } from '@/server/subscriptions/query/subscription.query';

export default function AddNewBillDueDialogContentFormWrapper({
  children,
  subscriptionId,
  subscription,
}: {
  children: ReactNode;
  subscriptionId: string;
  subscription: SubscriptionWithBillDues;
}) {
  const { startTransition, runWhenSettled } = useRunWhenTransitionSettles();
  const { setSubscriptionIdBeingEdited } = useSubscriptionStoreActions();
  const [, setAddBillDueSubscriptionId] = useQueryState('addBillDueSubscriptionId', {
    scroll: false,
  });
  const queryClient = useQueryClient();
  // Prefill the due date one frequency period after the latest bill due, at the same time of day.
  const latestBillDue: BillDueWithSubscription | undefined = getMostRecentBillDues(subscription?.billDues, 1)[0];
  const defaultDueDate: string = getNextBillDueDate(latestBillDue?.dueDate, subscription?.billCycleDuration);

  const methods = useForm<z.infer<typeof billAddableSchema>>({
    defaultValues: {
      dueDate: defaultDueDate,
      paid: false,
      reimbursed: false,
      cost: subscription?.cost ?? 0,
      subscriptionId,
      consecutiveAdd: false,
    },
    resolver: zodResolver(billAddableSchema),
    mode: 'onSubmit',
    reValidateMode: 'onChange',
    shouldFocusError: true,
  });

  const onSubmit = (data: z.infer<typeof billAddableSchema>) => {
    setSubscriptionIdBeingEdited(subscriptionId);
    toast.remove();

    // run the action in a transition so the dialog can wait for the action's re-render before closing
    startTransition(async () => {
      const addBillDuePromise: Promise<BillDueWithSubscription> = addBillDue(subscriptionId, data);
      showAddBillDueToast(addBillDuePromise, data);
      await addBillDuePromise.catch(() => {
        return null;
      });
    });
  };

  const showAddBillDueToast = (addBillDuePromise: Promise<BillDueWithSubscription>, data: z.infer<typeof billAddableSchema>) => {
    toast.promise(addBillDuePromise, {
      loading: 'Adding bill due...',
      success: (res: BillDueWithSubscription) => {
        confetti({
          particleCount: 80,
        });

        // Refresh the subscription so the "Last 5 Bill Dues" card shows the new bill due.
        queryClient.invalidateQueries({
          queryKey: getSubscriptionByIdQueryOptions(subscriptionId).queryKey,
        });

        if (data.consecutiveAdd) {
          // reset the form with the next due date, one frequency period after the one just added
          methods.reset({
            dueDate: getNextBillDueDate(data.dueDate, subscription?.billCycleDuration),
            paid: false,
            reimbursed: false,
            cost: data?.cost ?? 0,
            subscriptionId,
            consecutiveAdd: data.consecutiveAdd,
          });
        } else {
          // Close only after the action's re-render is on screen, so it shows the new bill.
          runWhenSettled(() => {
            setAddBillDueSubscriptionId(null, {
              history: 'replace',
              scroll: false,
            });
          });
        }

        setSubscriptionIdBeingEdited(subscriptionId, true);
        return `Added new bill due for ${res.subscription.name}.`;
      },
      error: (error: Error) => {
        setSubscriptionIdBeingEdited(subscriptionId, true);
        return `Failed to add bill due. ${error.message}`;
      },
    });
  };

  return (
    <Form { ...methods }>
      <form onSubmit={ methods.handleSubmit(onSubmit) } id="add-new-bill-due-dialog-form">
        { children }
      </form>
    </Form>
  );
}
