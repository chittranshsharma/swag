import Database from 'better-sqlite3';
import path from 'path';

const dbPath = path.join(process.cwd(), 'hostel_db.sqlite');

// Initialize database safely
export const db = new Database(dbPath);

// Ensure tables exist
export function initDB() {
  db.exec(`
    CREATE TABLE IF NOT EXISTS rooms (
      id TEXT PRIMARY KEY,
      number TEXT UNIQUE,
      type TEXT,
      floor TEXT,
      status TEXT,
      check_in_date TEXT
    );

    CREATE TABLE IF NOT EXISTS students (
      id TEXT PRIMARY KEY,
      name TEXT,
      room_id TEXT,
      email TEXT,
      FOREIGN KEY(room_id) REFERENCES rooms(id)
    );

    CREATE TABLE IF NOT EXISTS roommates (
      id TEXT PRIMARY KEY,
      student_id TEXT,
      room_id TEXT,
      name TEXT,
      FOREIGN KEY(student_id) REFERENCES students(id),
      FOREIGN KEY(room_id) REFERENCES rooms(id)
    );

    CREATE TABLE IF NOT EXISTS complaints (
      id TEXT PRIMARY KEY,
      student_id TEXT,
      category TEXT,
      description TEXT,
      location TEXT,
      priority TEXT,
      status TEXT,
      created_at TEXT,
      updated_at TEXT,
      FOREIGN KEY(student_id) REFERENCES students(id)
    );

    CREATE TABLE IF NOT EXISTS maintenance_requests (
      id TEXT PRIMARY KEY,
      student_id TEXT,
      category TEXT,
      description TEXT,
      room TEXT,
      priority TEXT,
      status TEXT,
      assigned_staff TEXT,
      created_at TEXT,
      updated_at TEXT,
      FOREIGN KEY(student_id) REFERENCES students(id)
    );

    CREATE TABLE IF NOT EXISTS room_change_requests (
      id TEXT PRIMARY KEY,
      student_id TEXT,
      current_room TEXT,
      requested_type TEXT,
      reason TEXT,
      priority TEXT,
      status TEXT,
      created_at TEXT,
      updated_at TEXT,
      FOREIGN KEY(student_id) REFERENCES students(id)
    );

    CREATE TABLE IF NOT EXISTS facilities (
      id TEXT PRIMARY KEY,
      name TEXT UNIQUE,
      status TEXT,
      opening_hours TEXT,
      location TEXT,
      description TEXT,
      icon TEXT
    );

    CREATE TABLE IF NOT EXISTS staff_notes (
      id TEXT PRIMARY KEY,
      request_id TEXT,
      note TEXT,
      created_by TEXT,
      created_at TEXT
    );

    CREATE TABLE IF NOT EXISTS notifications (
      id TEXT PRIMARY KEY,
      student_id TEXT,
      message TEXT,
      created_at TEXT,
      read INTEGER DEFAULT 0,
      FOREIGN KEY(student_id) REFERENCES students(id)
    );
  `);

  // Seed default data if empty
  const roomCount = db.prepare("SELECT count(*) as count FROM rooms").get() as { count: number };
  if (roomCount.count === 0) {
    db.transaction(() => {
      // Rooms
      const insertRoom = db.prepare("INSERT OR IGNORE INTO rooms (id, number, type, floor, status, check_in_date) VALUES (?, ?, ?, ?, ?, ?)");
      insertRoom.run("room_a101", "A-101", "Single Occupancy", "1st Floor", "Occupied", "2026-08-01");
      insertRoom.run("room_a102", "A-102", "Single Occupancy", "1st Floor", "Occupied", "2026-08-01");
      insertRoom.run("room_b204", "B-204", "Double Occupancy", "2nd Floor", "Occupied", "2026-08-01");
      insertRoom.run("room_b205", "B-205", "Double Occupancy", "2nd Floor", "Occupied", "2026-08-01");
      insertRoom.run("room_c301", "C-301", "Triple Occupancy", "3rd Floor", "Occupied", "2026-08-01");

      // Students
      const insertStudent = db.prepare("INSERT OR IGNORE INTO students (id, name, room_id, email) VALUES (?, ?, ?, ?)");
      insertStudent.run("student_alex", "Alex Morgan", "room_b204", "alex.morgan@university.edu");
      insertStudent.run("student_rahul", "Rahul Mehta", "room_b204", "rahul.mehta@university.edu");
      insertStudent.run("student_priya", "Priya Sharma", "room_b205", "priya.sharma@university.edu");
      insertStudent.run("student_arjun", "Arjun Kapoor", "room_c301", "arjun.kapoor@university.edu");

      // Roommates (Alex's roommate is Rahul, and vice versa)
      const insertRoommate = db.prepare("INSERT OR IGNORE INTO roommates (id, student_id, room_id, name) VALUES (?, ?, ?, ?)");
      insertRoommate.run("rm_1", "student_alex", "room_b204", "Rahul Mehta");

      // Facilities
      const insertFacility = db.prepare("INSERT OR IGNORE INTO facilities (id, name, status, opening_hours, location, description, icon) VALUES (?, ?, ?, ?, ?, ?, ?)");
      insertFacility.run("fac_gym", "Gym", "Open", "6:00 AM – 10:00 PM", "Ground Floor", "Cardio, strength and free-weight equipment.", "Dumbbell");
      insertFacility.run("fac_laundry", "Laundry Room", "Open", "24/7", "Basement", "Washing machines and dryers available for student use.", "WashingMachine");
      insertFacility.run("fac_mess", "Mess / Dining Hall", "Open", "See Mess Schedule", "Ground Floor", "Daily breakfast, lunch, and dinner services.", "Utensils");
      insertFacility.run("fac_library", "Library / Reading Room", "Open", "8:00 AM – 12:00 AM", "1st Floor", "Quiet study zone with desk space and reference books.", "BookOpen");
      insertFacility.run("fac_common", "Common Room", "Open", "24/7", "1st Floor", "TV, table tennis, board games, and social lounge.", "Tv");
      insertFacility.run("fac_medical", "Medical Room", "Open", "9:00 AM – 5:00 PM", "Ground Floor", "First aid and general health consultations.", "HeartPulse");
      insertFacility.run("fac_parking", "Parking", "Open", "24/7", "Outside Annex B", "Secure parking for bicycles and registered two-wheelers.", "Car");
      insertFacility.run("fac_wifi", "Wi-Fi Hotspots", "Open", "24/7", "All Blocks", "High-speed campus wireless connectivity.", "Wifi");
      insertFacility.run("fac_security", "Security Desk", "Open", "24/7", "Main Gate", "Round-the-clock patrol and security assistance.", "ShieldCheck");

      // Seed Complaints
      const insertComplaint = db.prepare("INSERT OR IGNORE INTO complaints (id, student_id, category, description, location, priority, status, created_at, updated_at) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)");
      insertComplaint.run("CMP-2031", "student_alex", "Noise", "Excessive corridor noise after quiet hours (11:00 PM) near block B.", "Block B 2nd Floor Corridor", "Medium", "OPEN", "2026-08-16T22:30:00Z", "2026-08-16T22:30:00Z");
      insertComplaint.run("CMP-2032", "student_alex", "Wi-Fi", "Wi-Fi connection is extremely slow and disconnects frequently in Room B-204.", "Room B-204", "Low", "IN_PROGRESS", "2026-08-15T09:00:00Z", "2026-08-15T14:00:00Z");

      // Seed Maintenance Requests
      const insertMaintenance = db.prepare("INSERT OR IGNORE INTO maintenance_requests (id, student_id, category, description, room, priority, status, assigned_staff, created_at, updated_at) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)");
      insertMaintenance.run("MT-1042", "student_alex", "Plumbing", "Leaking bathroom tap causing water pool on the floor.", "B-204", "Medium", "OPEN", "John Doe (Plumber)", "2026-08-17T08:00:00Z", "2026-08-17T08:00:00Z");
      insertMaintenance.run("MT-1043", "student_alex", "Electrical", "Ceiling fan making squeaking noise and running slow at speed 5.", "B-204", "Low", "RESOLVED", "Mike Smith (Electrician)", "2026-08-14T11:00:00Z", "2026-08-15T16:00:00Z");

      // Seed Room Change Requests
      const insertRoomChange = db.prepare("INSERT OR IGNORE INTO room_change_requests (id, student_id, current_room, requested_type, reason, priority, status, created_at, updated_at) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)");
      insertRoomChange.run("RC-301", "student_alex", "B-204", "Single Occupancy", "Would prefer a single room to focus better on studies.", "Low", "OPEN", "2026-08-16T10:00:00Z", "2026-08-16T10:00:00Z");

      // Seed Notifications
      const insertNotification = db.prepare("INSERT OR IGNORE INTO notifications (id, student_id, message, created_at, read) VALUES (?, ?, ?, ?, ?)");
      insertNotification.run("notif_1", "student_alex", "Your maintenance request MT-1042 has been assigned to John Doe.", "2026-08-17T08:05:00Z", 0);
      insertNotification.run("notif_2", "student_alex", "Your room change request RC-301 is under review.", "2026-08-16T10:30:00Z", 1);
      insertNotification.run("notif_3", "student_alex", "Scheduled Wi-Fi maintenance tonight at 11 PM.", "2026-08-17T12:00:00Z", 0);
    })();
  }
}

// Helper to auto-init
try {
  initDB();
} catch (e) {
  console.error("Failed to initialize database:", e);
}
