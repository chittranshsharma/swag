import { NextRequest, NextResponse } from 'next/server';
import { db } from '@/lib/db';

export async function GET() {
  try {
    const student = db.prepare(`
      SELECT s.*, r.number as room_number, r.type as room_type, r.floor, r.status as room_status, r.check_in_date
      FROM students s
      JOIN rooms r ON s.room_id = r.id
      WHERE s.id = 'student_alex'
    `).get() as any;

    if (!student) {
      return NextResponse.json({ error: 'Student not found' }, { status: 404 });
    }

    const roommates = db.prepare('SELECT name FROM roommates WHERE student_id = ?').all(student.id) as any[];

    const notifications = db.prepare('SELECT * FROM notifications WHERE student_id = ? ORDER BY created_at DESC').all(student.id) as any[];

    return NextResponse.json({ student, roommates, notifications });
  } catch (error: any) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}
