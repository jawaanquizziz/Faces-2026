import { NextResponse } from 'next/server';
import { getUsersFromDb, getEventsFromDb } from '../../../../lib/db';
import { verifyAdminAuth } from '../../../../lib/auth';
import { sendWelcomeEmail, sendRegisteredEventsEmail, RegisteredEventDetailItem } from '../../../../lib/email';

export async function POST(request: Request) {
  try {
    verifyAdminAuth(request);

    const { rollNo, emailType } = await request.json();

    if (!rollNo || !emailType) {
      return NextResponse.json(
        { error: 'rollNo and emailType ("credentials" | "registered_events") are required.' },
        { status: 400 }
      );
    }

    const users = await getUsersFromDb();
    const targetRoll = rollNo.trim().toUpperCase();
    const user = users.find((u) => u.rollNo?.toUpperCase() === targetRoll);

    if (!user) {
      return NextResponse.json({ error: `Student with Roll No. ${rollNo} not found.` }, { status: 404 });
    }

    if (emailType === 'credentials') {
      const passwordToSend = user.plainPassword || (user.password ? '(Default / Reset Password)' : user.rollNo);
      try {
        const sent = await sendWelcomeEmail({
          to: user.email,
          fullName: user.fullName,
          rollNo: user.rollNo,
          branch: user.branch || 'GENERAL',
          password: passwordToSend,
        });

        if (!sent) {
          return NextResponse.json(
            { error: `Failed to deliver email to ${user.email}. Please verify SMTP credentials in Admin Settings tab.` },
            { status: 500 }
          );
        }

        return NextResponse.json({
          success: true,
          message: `Credentials email sent successfully to ${user.email}!`,
        });
      } catch (err: any) {
        return NextResponse.json(
          { error: `SMTP Delivery Error: ${err.message || 'Failed to send email'}` },
          { status: 500 }
        );
      }
    }

    if (emailType === 'registered_events') {
      const allEvents = await getEventsFromDb();
      const userEventIds = user.registeredEvents || [];

      const eventsList: RegisteredEventDetailItem[] = userEventIds.map((eventId) => {
        const ev = allEvents.find((e) => e.id === eventId);
        const detail = user.registrationDetails?.[eventId];

        return {
          id: eventId,
          title: ev?.title || eventId,
          category: ev?.category || 'Event',
          day: ev?.day,
          date: ev?.date,
          time: ev?.time,
          venue: ev?.venue,
          teamName: detail?.teamName,
          teamCode: detail?.teamCode,
          status: detail?.status || 'confirmed',
          paymentStatus: detail?.paymentStatus || 'unpaid',
          price: ev?.price,
          whatsappLink: ev?.whatsappLink
        };
      });

      const sent = await sendRegisteredEventsEmail({
        to: user.email,
        fullName: user.fullName,
        rollNo: user.rollNo,
        branch: user.branch || 'GENERAL',
        eventsList,
      });

      if (!sent) {
        return NextResponse.json(
          { error: 'Failed to send registered events email. Check SMTP settings in Admin Panel settings.' },
          { status: 500 }
        );
      }

      return NextResponse.json({
        success: true,
        message: `Registered events summary (${eventsList.length} events) email sent successfully to ${user.email}!`,
      });
    }

    return NextResponse.json({ error: 'Invalid emailType provided.' }, { status: 400 });
  } catch (error: any) {
    return NextResponse.json({ error: error.message || 'Failed to send email' }, { status: 500 });
  }
}
