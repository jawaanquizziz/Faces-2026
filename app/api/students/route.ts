import { NextResponse } from 'next/server';
import { getUsersFromDb } from '../../lib/db';
import { verifyUserAuth, verifyAdminAuth } from '../../lib/auth';

export async function GET(request: Request) {
  try {
    // Require any authenticated student or admin (offices/roster queries)
    let isAuthorized = false;
    try {
      verifyUserAuth(request);
      isAuthorized = true;
    } catch {}
    if (!isAuthorized) {
      try {
        verifyAdminAuth(request);
        isAuthorized = true;
      } catch {}
    }

    if (!isAuthorized) {
      return NextResponse.json({ error: 'Unauthorized: Access denied.' }, { status: 401 });
    }

    const { searchParams } = new URL(request.url);
    const q      = searchParams.get('q')?.trim().toLowerCase()      || '';
    const branch = searchParams.get('branch')?.trim().toLowerCase() || '';

    const users = await getUsersFromDb();

    // Return only the minimum fields needed for teammate lookup — no passwords, no registration details
    const students = (users || []).map((u) => ({
      fullName: u.fullName,
      rollNo:   u.rollNo,
      branch:   u.branch,
      email:    u.email,
      phoneNo:  u.phoneNo || '',
    }));

    let filtered = students;

    if (q) {
      filtered = filtered.filter(
        (s) =>
          s.fullName.toLowerCase().includes(q) ||
          s.rollNo.toLowerCase().includes(q)   ||
          s.branch.toLowerCase().includes(q)   ||
          s.email.toLowerCase().includes(q)
      );
    }

    if (branch) {
      filtered = filtered.filter(
        (s) => s.branch.trim().toLowerCase() === branch
      );
    }

    return NextResponse.json(filtered);
  } catch (error: any) {
    return NextResponse.json({ error: error.message || 'Failed to fetch registered students' }, { status: 500 });
  }
}
