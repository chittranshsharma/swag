import { NextRequest, NextResponse } from 'next/server';
import { db } from '@/lib/db';

export async function GET(req: NextRequest) {
  try {
    const { searchParams } = new URL(req.url);
    const studentId = searchParams.get('student_id') || 'student_alex';

    const complaints = db.prepare('SELECT * FROM complaints WHERE student_id = ? ORDER BY created_at DESC').all(studentId) as any[];
    const maintenance = db.prepare('SELECT * FROM maintenance_requests WHERE student_id = ? ORDER BY created_at DESC').all(studentId) as any[];
    const roomChange = db.prepare('SELECT * FROM room_change_requests WHERE student_id = ? ORDER BY created_at DESC').all(studentId) as any[];

    // Merge and return
    const all = [
      ...complaints.map((c: any) => ({ ...c, type: 'Complaint' })),
      ...maintenance.map((m: any) => ({ ...m, type: 'Maintenance' })),
      ...roomChange.map((r: any) => ({ ...r, type: 'Room Change', category: 'Room Assignment', description: r.reason }))
    ].sort((a: any, b: any) => new Date(b.created_at).getTime() - new Date(a.created_at).getTime());

    return NextResponse.json({ all, complaints, maintenance, roomChange });
  } catch (error: any) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}
