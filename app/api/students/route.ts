import { NextResponse } from 'next/server';
import { readDb } from '../../lib/db';

export async function GET(request: Request) {
  try {
    const { searchParams } = new URL(request.url);
    const q = searchParams.get('q')?.trim().toLowerCase() || '';

    const db = readDb();
    
    // Map registered users safely without passwords
    const students = (db.users || []).map((u) => ({
      fullName: u.fullName,
      rollNo: u.rollNo,
      branch: u.branch,
      email: u.email,
      phoneNo: u.phoneNo || ''
    }));

    if (!q) {
      return NextResponse.json(students);
    }

    const filtered = students.filter(
      (s) =>
        s.fullName.toLowerCase().includes(q) ||
        s.rollNo.toLowerCase().includes(q) ||
        s.branch.toLowerCase().includes(q) ||
        s.email.toLowerCase().includes(q)
    );

    return NextResponse.json(filtered);
  } catch (error: any) {
    return NextResponse.json({ error: error.message || 'Failed to fetch registered students' }, { status: 500 });
  }
}
