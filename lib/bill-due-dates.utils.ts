import { DateTime, DurationLike } from 'luxon';

import { EST_TIME_ZONE } from '@/lib/general.utils';
import { BillDueWithSubscription } from '@/models/bills/bills.model';

/**
 * How far apart two bill dues are for each subscription frequency.
 * `once` has no period, so it is left out.
 */
const BILL_CYCLE_DURATION_PERIODS: Record<string, DurationLike> = {
  yearly: { years: 1 },
  monthly: { months: 1 },
};

/**
 * The bill dues with the latest due dates, newest first. `dueDate` is an epoch-ms string.
 */
export function getMostRecentBillDues(billDues: BillDueWithSubscription[] | undefined, count: number): BillDueWithSubscription[] {
  if (!billDues || billDues.length === 0) {
    return [];
  }

  return [...billDues]
    .filter((billDue: BillDueWithSubscription) => {
      return Number.isFinite(Number.parseInt(billDue.dueDate));
    })
    .sort((a: BillDueWithSubscription, b: BillDueWithSubscription) => {
      return Number.parseInt(b.dueDate) - Number.parseInt(a.dueDate);
    })
    .slice(0, count);
}

/**
 * The due date (epoch-ms string, EST) to prefill for the next bill due of a subscription.
 *
 * - With a previous bill due: its date plus one period of the frequency (yearly +1 year, monthly +1 month),
 *   keeping its time of day. Luxon clamps month ends (Jan 31 + 1 month = Feb 28/29).
 *   A frequency with no period (`once`) uses today's date with the previous bill's time.
 * - Without one: today at 12:00 PM EST.
 */
export function getNextBillDueDate(lastDueDate: string | undefined, billCycleDuration: string | undefined): string {
  const now: DateTime = DateTime.now().setZone(EST_TIME_ZONE);
  const lastDueDateEpoch: number = lastDueDate ? Number.parseInt(lastDueDate) : Number.NaN;

  if (!Number.isFinite(lastDueDateEpoch)) {
    return now.set({ hour: 12, minute: 0, second: 0, millisecond: 0 }).toMillis().toString();
  }

  const lastDueDateLuxon: DateTime = DateTime.fromMillis(lastDueDateEpoch, { zone: EST_TIME_ZONE });
  const period: DurationLike | undefined = billCycleDuration ? BILL_CYCLE_DURATION_PERIODS[billCycleDuration] : undefined;

  if (!period) {
    return now
      .set({
        hour: lastDueDateLuxon.hour,
        minute: lastDueDateLuxon.minute,
        second: lastDueDateLuxon.second,
        millisecond: lastDueDateLuxon.millisecond,
      })
      .toMillis()
      .toString();
  }

  return lastDueDateLuxon.plus(period).toMillis().toString();
}
