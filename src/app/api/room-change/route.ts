import { NextRequest, NextResponse } from 'next/server';
import { db } from '@/lib/db';

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const { student_id, requested_type, reason } = body;

    if (!requested_type || !reason) {
      return NextResponse.json({ error: 'Missing required fields' }, { status: 400 });
    }

    const id = `RC-${Math.floor(100 + Math.random() * 900)}`;
    const student = student_id || 'student_alex';
    const now = new Date().toISOString();

    // Find current room
    const currentStudent = db.prepare('SELECT room_id FROM students WHERE id = ?').get(student) as any;
    let currentRoom = 'Unknown';
    if (currentStudent) {
      const roomObj = db.prepare('SELECT number FROM rooms WHERE id = ?').get(currentStudent.room_id) as any;
      if (roomObj) currentRoom = roomObj.number;
    }

    const insert = db.prepare(`
      INSERT INTO room_change_requests (id, student_id, current_room, requested_type, reason, priority, status, created_at, updated_at)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)
    `);

    insert.run(id, student, currentRoom, requested_type, reason, 'Low', 'OPEN', now, now);

    // Create Notification
    const notifId = `notif_${Math.floor(100000 + Math.random() * 900000)}`;
    db.prepare('INSERT INTO notifications (id, student_id, message, created_at, read) VALUES (?, ?, ?, ?, 0)')
      .run(notifId, student, `Room change request ${id} submitted for review.`, now);

    return NextResponse.json({ success: true, id });
  } catch (error: any) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}
