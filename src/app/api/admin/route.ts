import { NextRequest, NextResponse } from 'next/server';
import { db } from '@/lib/db';

export async function GET() {
  try {
    const complaints = db.prepare(`
      SELECT c.*, s.name as student_name, r.number as room_number
      FROM complaints c
      JOIN students s ON c.student_id = s.id
      JOIN rooms r ON s.room_id = r.id
    `).all() as any[];

    const maintenance = db.prepare(`
      SELECT m.*, s.name as student_name
      FROM maintenance_requests m
      JOIN students s ON m.student_id = s.id
    `).all() as any[];

    const roomChanges = db.prepare(`
      SELECT rc.*, s.name as student_name
      FROM room_change_requests rc
      JOIN students s ON rc.student_id = s.id
    `).all() as any[];

    const staffNotes = db.prepare('SELECT * FROM staff_notes ORDER BY created_at DESC').all();

    return NextResponse.json({ complaints, maintenance, roomChanges, staffNotes });
  } catch (error: any) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}

export async function PATCH(req: NextRequest) {
  try {
    const body = await req.json();
    const { id, type, status, priority, assigned_staff, note } = body;

    if (!id || !type) {
      return NextResponse.json({ error: 'Missing id or type parameter' }, { status: 400 });
    }

    const now = new Date().toISOString();

    if (type === 'Complaint') {
      if (status) {
        db.prepare('UPDATE complaints SET status = ?, updated_at = ? WHERE id = ?').run(status, now, id);
      }
      if (priority) {
        db.prepare('UPDATE complaints SET priority = ?, updated_at = ? WHERE id = ?').run(priority, now, id);
      }
    } else if (type === 'Maintenance') {
      if (status) {
        db.prepare('UPDATE maintenance_requests SET status = ?, updated_at = ? WHERE id = ?').run(status, now, id);
      }
      if (priority) {
        db.prepare('UPDATE maintenance_requests SET priority = ?, updated_at = ? WHERE id = ?').run(priority, now, id);
      }
      if (assigned_staff) {
        db.prepare('UPDATE maintenance_requests SET assigned_staff = ?, updated_at = ? WHERE id = ?').run(assigned_staff, now, id);
      }
    } else if (type === 'Room Change') {
      if (status) {
        db.prepare('UPDATE room_change_requests SET status = ?, updated_at = ? WHERE id = ?').run(status, now, id);
        // If resolved/approved, we could change room, but we keep it simple
      }
    }

    if (note) {
      const noteId = `note_${Math.floor(100000 + Math.random() * 900000)}`;
      db.prepare('INSERT INTO staff_notes (id, request_id, note, created_by, created_at) VALUES (?, ?, ?, ?, ?)')
        .run(noteId, id, note, 'Staff Admin', now);
    }

    // Add alert notification for student
    let studentId = '';
    if (type === 'Complaint') {
      const row = db.prepare('SELECT student_id FROM complaints WHERE id = ?').get(id) as any;
      if (row) studentId = row.student_id;
    } else if (type === 'Maintenance') {
      const row = db.prepare('SELECT student_id FROM maintenance_requests WHERE id = ?').get(id) as any;
      if (row) studentId = row.student_id;
    } else if (type === 'Room Change') {
      const row = db.prepare('SELECT student_id FROM room_change_requests WHERE id = ?').get(id) as any;
      if (row) studentId = row.student_id;
    }

    if (studentId) {
      const notifId = `notif_${Math.floor(100000 + Math.random() * 900000)}`;
      db.prepare('INSERT INTO notifications (id, student_id, message, created_at, read) VALUES (?, ?, ?, ?, 0)')
        .run(notifId, studentId, `Your ${type} request ${id} status has been updated to ${status || 'updated'}.`, now);
    }

    return NextResponse.json({ success: true });
  } catch (error: any) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}
