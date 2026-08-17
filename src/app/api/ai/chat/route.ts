import { NextRequest, NextResponse } from 'next/server';
import { askAI } from '@/lib/ai';
import { db } from '@/lib/db';

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const { messages, userName } = body;

    if (!messages || !Array.isArray(messages)) {
      return NextResponse.json({ error: 'Messages array is required' }, { status: 400 });
    }

    const reply = await askAI(messages, userName || 'Student');

    // Look for special ```action JSON blocks to automatically trigger DB creations
    const actionRegex = /```action\s*([\s\S]*?)\s*```/;
    const match = reply.match(actionRegex);
    let parsedAction = null;

    if (match && match[1]) {
      try {
        parsedAction = JSON.parse(match[1].trim());

        const student = 'student_alex';
        const now = new Date().toISOString();

        if (parsedAction.type === 'create_maintenance') {
          const id = `MT-${Math.floor(1000 + Math.random() * 9000)}`;
          const insert = db.prepare(`
            INSERT INTO maintenance_requests (id, student_id, category, description, room, priority, status, assigned_staff, created_at, updated_at)
            VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
          `);
          insert.run(id, student, parsedAction.category, parsedAction.description, 'B-204', parsedAction.priority || 'Medium', 'OPEN', 'Unassigned', now, now);

          // Add Notification
          const notifId = `notif_${Math.floor(100000 + Math.random() * 900000)}`;
          db.prepare('INSERT INTO notifications (id, student_id, message, created_at, read) VALUES (?, ?, ?, ?, 0)')
            .run(notifId, student, `AI submitted Maintenance Ticket ${id} for you.`, now);
        } else if (parsedAction.type === 'create_complaint') {
          const id = `CMP-${Math.floor(1000 + Math.random() * 9000)}`;
          const insert = db.prepare(`
            INSERT INTO complaints (id, student_id, category, description, location, priority, status, created_at, updated_at)
            VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)
          `);
          insert.run(id, student, parsedAction.category, parsedAction.description, parsedAction.location || 'Room B-204', parsedAction.priority || 'Medium', 'OPEN', now, now);

          // Add Notification
          const notifId = `notif_${Math.floor(100000 + Math.random() * 900000)}`;
          db.prepare('INSERT INTO notifications (id, student_id, message, created_at, read) VALUES (?, ?, ?, ?, 0)')
            .run(notifId, student, `AI submitted Complaint Ticket ${id} for you.`, now);
        }
      } catch (e) {
        console.error("Action parsing/insertion failed:", e);
      }
    }

    return NextResponse.json({ reply, action: parsedAction });
  } catch (error: any) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}
