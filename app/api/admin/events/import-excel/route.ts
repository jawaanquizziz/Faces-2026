import { NextResponse } from 'next/server';
import { verifyAdminAuth } from '../../../../lib/auth';
import { parseEventsFromExcel } from '../../../../lib/excel/events-importer';
import { saveEventToDb, ensureEventsColumns } from '../../../../lib/db/events';
import { withTransaction } from '../../../../lib/pg';
import { invalidateCache } from '../../../../lib/redis';

export async function POST(request: Request) {
  try {
    verifyAdminAuth(request);

    const contentType = request.headers.get('content-type') || '';
    let fileBuffer: Buffer | null = null;
    let wipeExisting = false;

    if (contentType.includes('multipart/form-data')) {
      const formData = await request.formData();
      const file = formData.get('file') as File | null;
      const wipeVal = formData.get('wipe');
      wipeExisting = wipeVal === 'true' || wipeVal === '1';

      if (!file) {
        return NextResponse.json({ error: 'No Excel file uploaded.' }, { status: 400 });
      }

      const arrayBuffer = await file.arrayBuffer();
      fileBuffer = Buffer.from(arrayBuffer);
    } else {
      const body = await request.json();
      wipeExisting = Boolean(body.wipe);

      if (body.excelBase64) {
        fileBuffer = Buffer.from(body.excelBase64, 'base64');
      } else {
        return NextResponse.json(
          { error: 'Missing excel file in request.' },
          { status: 400 }
        );
      }
    }

    const events = parseEventsFromExcel(fileBuffer);
    if (!events || events.length === 0) {
      return NextResponse.json({ error: 'No events found in the uploaded Excel file.' }, { status: 400 });
    }

    await ensureEventsColumns();

    if (wipeExisting) {
      await withTransaction(async (client) => {
        await client.query('DELETE FROM public.event_registrations');
        await client.query('DELETE FROM public.teams');
        await client.query('DELETE FROM public.events');
      });
    }

    for (const ev of events) {
      await saveEventToDb(ev);
    }

    await invalidateCache('cache:events:all');

    return NextResponse.json({
      success: true,
      message: `Successfully imported ${events.length} events from Excel.`,
      count: events.length,
      events,
    });
  } catch (err: any) {
    if (err.message === 'UNAUTHORIZED_ADMIN') {
      return NextResponse.json({ error: 'Unauthorized: Admin privileges required.' }, { status: 401 });
    }
    console.error('[admin/events/import-excel] Error:', err);
    return NextResponse.json(
      { error: err.message || 'Failed to import events from Excel.' },
      { status: 500 }
    );
  }
}
