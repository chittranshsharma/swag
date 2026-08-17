import { NextRequest, NextResponse } from 'next/server';
import { db } from '@/lib/db';

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const { student_id, category, description, location, priority } = body;

    if (!category || !description) {
      return NextResponse.json({ error: 'Missing required fields' }, { status: 400 });
    }

    const id = `CMP-${Math.floor(1000 + Math.random() * 9000)}`;
    const student = student_id || 'student_alex';
    const now = new Date().toISOString();

    const insert = db.prepare(`
      INSERT INTO complaints (id, student_id, category, description, location, priority, status, created_at, updated_at)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)
    `);

    insert.run(id, student, category, description, location || 'Not Specified', priority || 'Medium', 'OPEN', now, now);

    // Create Notification
    const notifId = `notif_${Math.floor(100000 + Math.random() * 900000)}`;
    db.prepare('INSERT INTO notifications (id, student_id, message, created_at, read) VALUES (?, ?, ?, ?, 0)')
      .run(notifId, student, `Your complaint ${id} has been submitted successfully.`, now);

    return NextResponse.json({ success: true, id });
  } catch (error: any) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}
