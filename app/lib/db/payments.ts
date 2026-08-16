/**
 * app/lib/db/payments.ts
 *
 * Domain Database Layer — Payment Status Management
 * Handles payment status updates for student event registrations.
 */

import { query } from '../pg';

export async function updateEventPaymentInSupabase(params: {
  eventId: string;
  rollNo: string;
  razorpayPaymentId: string;
  status?: string;
}): Promise<void> {
  const { eventId, rollNo, status = 'paid' } = params;

  // Update primary PostgreSQL
  await query(
    `UPDATE public.event_registrations
     SET status=$1
     WHERE event_id=$2 AND UPPER(roll_no)=$3`,
    [status, eventId, rollNo.toUpperCase()]
  );
}
