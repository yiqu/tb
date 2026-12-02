'use client';

import z from 'zod';
import { useFormContext } from 'react-hook-form';

import useDialogFieldAutoFocus from '@/hooks/useDialogFieldAutoFocus';
import { HFInputField } from '@/components/hook-form/HFInput';
import { subscriptionEditableSchema } from '@/validators/subscriptions/subscriptions.schema';

export default function EditSubscriptionName({ autoFocus = false }: { autoFocus?: boolean }) {
  const { control } = useFormContext<z.infer<typeof subscriptionEditableSchema>>();
  const inputRef = useDialogFieldAutoFocus(autoFocus);

  return <HFInputField name="name" label="Name" control={ control } ref={ inputRef } formItemClassName="w-full" placeholder="Subscription name (required)" />;
}
