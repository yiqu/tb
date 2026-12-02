'use client';

import z from 'zod';
import toast from 'react-hot-toast';
import { useQueryState } from 'nuqs';
import confetti from 'canvas-confetti';
import { useForm } from 'react-hook-form';
import { ReactNode, useState, useEffect, useTransition } from 'react';
import { zodResolver } from '@hookform/resolvers/zod';
import { useQueryClient } from '@tanstack/react-query';

import { updateBillDue } from '@/server/bills/bills.server';
import { useBillStoreActions } from '@/store/bills/bills.store';
import { billEditableSchema } from '@/validators/bills/bill.schema';
import { BillDueWithSubscription } from '@/models/bills/bills.model';
import { TANSTACK_QUERY_QUERY_KEY_ID_GENERAL, TANSTACK_QUERY_QUERY_KEY_BILL_DUE_DETAILS } from '@/constants/constants';

import { Form } from '../ui/form';

export default function EditBillDialogFormWrapper({ children, billDue }: { children: ReactNode; billDue: BillDueWithSubscription }) {
  const { setBillDueIdBeingEdited } = useBillStoreActions();
  const [, setEditBillId] = useQueryState('editBillId', {
    history: 'push',
    scroll: false,
  });
  const queryClient = useQueryClient();
  const [isActionPending, startActionTransition] = useTransition();
  const [closeWhenSettled, setCloseWhenSettled] = useState<boolean>(false);
  const billCost: number = billDue.cost === null ? billDue.subscription.cost : billDue.cost;

  const methods = useForm<z.infer<typeof billEditableSchema>>({
    resolver: zodResolver(billEditableSchema),
    defaultValues: {
      cost: billCost,
      subscriptionId: billDue.subscription.id,
      dueDate: billDue.dueDate,
      paid: billDue.paid,
      reimbursed: billDue.reimbursed,
    },
    mode: 'onSubmit',
    reValidateMode: 'onChange',
    shouldFocusError: true,
  });

  /**
   * Reset the form if the paid or reimbursed status has changed while dialog is open
   */
  useEffect(() => {
    const currentValues = methods.getValues();
    if (currentValues.paid !== billDue.paid || currentValues.reimbursed !== billDue.reimbursed) {
      methods.reset({
        paid: billDue.paid,
        reimbursed: billDue.reimbursed,
        cost: billDue.cost ?? billDue.subscription.cost,
        subscriptionId: billDue.subscription.id,
        dueDate: billDue.dueDate,
      });
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [billDue.updatedAt]);

  /**
   * Close the dialog only after the action's transition has settled. The action's response carries the
   * re-rendered page from the same server that saved the bill. Closing earlier changes the URL, which
   * Next.js treats as a navigation that drops that re-render, and a follow-up router.refresh() can land
   * on another server instance in production whose cache has not seen the change yet.
   */
  useEffect(() => {
    if (!closeWhenSettled || isActionPending) {
      return;
    }

    setCloseWhenSettled(false);
    setEditBillId(null, {
      history: 'replace',
      scroll: false,
    });
  }, [closeWhenSettled, isActionPending, setEditBillId]);

  const onSubmit = (data: z.infer<typeof billEditableSchema>) => {
    if (!methods.formState.isDirty) {
      return;
    }

    setBillDueIdBeingEdited(billDue.id);
    const submitButton: HTMLButtonElement | null = document.getElementById('edit-bill-dialog-save-button') as HTMLButtonElement;

    if (submitButton) {
      submitButton.disabled = true;
    }

    // run the action in a transition so isActionPending stays true until the re-rendered page is committed
    startActionTransition(async () => {
      const updateBillDuePromise: Promise<BillDueWithSubscription> = updateBillDue(billDue.id, data);
      showUpdateBillDueToast(updateBillDuePromise, submitButton);
      await updateBillDuePromise.catch(() => {
        return null;
      });
    });
  };

  const showUpdateBillDueToast = (updateBillDuePromise: Promise<BillDueWithSubscription>, submitButton: HTMLButtonElement | null) => {
    toast.promise(updateBillDuePromise, {
      loading: 'Updating bill...',
      success: (res: BillDueWithSubscription) => {
        methods.reset({
          cost: res.cost ?? res.subscription.cost,
          subscriptionId: res.subscription.id,
          dueDate: res.dueDate,
          paid: res.paid,
          reimbursed: res.reimbursed,
        });

        if (submitButton) {
          submitButton.disabled = false;
        }
        queryClient.invalidateQueries({
          queryKey: [
            TANSTACK_QUERY_QUERY_KEY_BILL_DUE_DETAILS,
            {
              [TANSTACK_QUERY_QUERY_KEY_ID_GENERAL]: billDue.id,
            },
          ],
        });

        confetti({
          particleCount: 50,
        });

        setBillDueIdBeingEdited(billDue.id, true);
        setCloseWhenSettled(true);

        return `Updated ${res.subscription.name}'s bill.`;
      },
      error: (error: Error) => {
        if (submitButton) {
          submitButton.disabled = false;
        }
        setBillDueIdBeingEdited(billDue.id, true);
        return `Failed to update bill. ${error.message}`;
      },
    });
  };

  return (
    <Form { ...methods }>
      <form onSubmit={ methods.handleSubmit(onSubmit) } id="edit-bill-dialog-form">
        { children }
      </form>
    </Form>
  );
}
