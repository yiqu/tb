'use client';

import z from 'zod';
import { useFormContext } from 'react-hook-form';

import useDialogFieldAutoFocus from '@/hooks/useDialogFieldAutoFocus';
import { billAddableSchema } from '@/validators/bills/bill.schema';
import { HFCurrencyInput } from '@/components/hook-form/HFCurrencyInput';

export default function AddBillCurrency({ autoFocus = false }: { autoFocus?: boolean }) {
  const { control } = useFormContext<z.infer<typeof billAddableSchema>>();
  const inputRef = useDialogFieldAutoFocus(autoFocus);

  return (
    <HFCurrencyInput
      name="cost"
      label="Cost"
      control={ control }
      ref={ inputRef }
      onFocus={ (event) => {
        event.target.select();
      } }
      formItemClassName="w-full"
    />
  );
}
