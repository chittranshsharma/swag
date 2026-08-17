import path from 'path';

// Seed data constants for in-memory fallback
const DEFAULT_ROOMS = [
  { id: "room_a101", number: "A-101", type: "Single Occupancy", floor: "1st Floor", status: "Occupied", check_in_date: "2026-08-01" },
  { id: "room_a102", number: "A-102", type: "Single Occupancy", floor: "1st Floor", status: "Occupied", check_in_date: "2026-08-01" },
  { id: "room_b204", number: "B-204", type: "Double Occupancy", floor: "2nd Floor", status: "Occupied", check_in_date: "2026-08-01" },
  { id: "room_b205", number: "B-205", type: "Double Occupancy", floor: "2nd Floor", status: "Occupied", check_in_date: "2026-08-01" },
  { id: "room_c301", number: "C-301", type: "Triple Occupancy", floor: "3rd Floor", status: "Occupied", check_in_date: "2026-08-01" }
];

const DEFAULT_STUDENTS = [
  { id: "student_alex", name: "Alex Morgan", room_id: "room_b204", email: "alex.morgan@university.edu" },
  { id: "student_rahul", name: "Rahul Mehta", room_id: "room_b204", email: "rahul.mehta@university.edu" },
  { id: "student_priya", name: "Priya Sharma", room_id: "room_b205", email: "priya.sharma@university.edu" },
  { id: "student_arjun", name: "Arjun Kapoor", room_id: "room_c301", email: "arjun.kapoor@university.edu" }
];

const DEFAULT_ROOMMATES = [
  { id: "rm_1", student_id: "student_alex", room_id: "room_b204", name: "Rahul Mehta" }
];

const DEFAULT_FACILITIES = [
  { id: "fac_gym", name: "Gym", status: "Open", opening_hours: "6:00 AM – 10:00 PM", location: "Ground Floor", description: "Cardio, strength and free-weight equipment.", icon: "Dumbbell" },
  { id: "fac_laundry", name: "Laundry Room", status: "Open", opening_hours: "24/7", location: "Basement", description: "Washing machines and dryers available for student use.", icon: "WashingMachine" },
  { id: "fac_mess", name: "Mess / Dining Hall", status: "Open", opening_hours: "See Mess Schedule", location: "Ground Floor", description: "Daily breakfast, lunch, and dinner services.", icon: "Utensils" },
  { id: "fac_library", name: "Library / Reading Room", status: "Open", opening_hours: "8:00 AM – 12:00 AM", location: "1st Floor", description: "Quiet study zone with desk space and reference books.", icon: "BookOpen" },
  { id: "fac_common", name: "Common Room", status: "Open", opening_hours: "24/7", location: "1st Floor", description: "TV, table tennis, board games, and social lounge.", icon: "Tv" },
  { id: "fac_medical", name: "Medical Room", status: "Open", opening_hours: "9:00 AM – 5:00 PM", location: "Ground Floor", description: "First aid and general health consultations.", icon: "HeartPulse" },
  { id: "fac_parking", name: "Parking", status: "Open", opening_hours: "24/7", location: "Outside Annex B", description: "Secure parking for bicycles and registered two-wheelers.", icon: "Car" },
  { id: "fac_wifi", name: "Wi-Fi Hotspots", status: "Open", opening_hours: "24/7", location: "All Blocks", description: "High-speed campus wireless connectivity.", icon: "Wifi" },
  { id: "fac_security", name: "Security Desk", status: "Open", opening_hours: "24/7", location: "Main Gate", description: "Round-the-clock patrol and security assistance.", icon: "ShieldCheck" }
];

let DEFAULT_COMPLAINTS = [
  { id: "CMP-2031", student_id: "student_alex", category: "Noise", description: "Excessive corridor noise after quiet hours (11:00 PM) near block B.", location: "Block B 2nd Floor Corridor", priority: "Medium", status: "OPEN", created_at: "2026-08-16T22:30:00Z", updated_at: "2026-08-16T22:30:00Z" },
  { id: "CMP-2032", student_id: "student_alex", category: "Wi-Fi", description: "Wi-Fi connection is extremely slow and disconnects frequently in Room B-204.", location: "Room B-204", priority: "Low", status: "IN_PROGRESS", created_at: "2026-08-15T09:00:00Z", updated_at: "2026-08-15T14:00:00Z" }
];

let DEFAULT_MAINTENANCE = [
  { id: "MT-1042", student_id: "student_alex", category: "Plumbing", description: "Leaking bathroom tap causing water pool on the floor.", room: "B-204", priority: "Medium", status: "OPEN", assigned_staff: "John Doe (Plumber)", created_at: "2026-08-17T08:00:00Z", updated_at: "2026-08-17T08:00:00Z" },
  { id: "MT-1043", student_id: "student_alex", category: "Electrical", description: "Ceiling fan making squeaking noise and running slow at speed 5.", room: "B-204", priority: "Low", status: "RESOLVED", assigned_staff: "Mike Smith (Electrician)", created_at: "2026-08-14T11:00:00Z", updated_at: "2026-08-15T16:00:00Z" }
];

let DEFAULT_ROOM_CHANGES = [
  { id: "RC-301", student_id: "student_alex", current_room: "B-204", requested_type: "Single Occupancy", reason: "Would prefer a single room to focus better on studies.", priority: "Low", status: "OPEN", created_at: "2026-08-16T10:00:00Z", updated_at: "2026-08-16T10:00:00Z" }
];

let DEFAULT_NOTIFICATIONS = [
  { id: "notif_1", student_id: "student_alex", message: "Your maintenance request MT-1042 has been assigned to John Doe.", created_at: "2026-08-17T08:05:00Z", read: 0 },
  { id: "notif_2", student_id: "student_alex", message: "Your room change request RC-301 is under review.", created_at: "2026-08-16T10:30:00Z", read: 1 },
  { id: "notif_3", student_id: "student_alex", message: "Scheduled Wi-Fi maintenance tonight at 11 PM.", created_at: "2026-08-17T12:00:00Z", read: 0 }
];

let DEFAULT_STAFF_NOTES: any[] = [];

// Try loading native sqlite, fallback to MockDB if it fails (Vercel serverless)
let realDB: any = null;
let useMock = false;

try {
  const Database = require('better-sqlite3');
  const dbPath = path.join(process.cwd(), 'hostel_db.sqlite');
  realDB = new Database(dbPath);
} catch (e) {
  console.warn("better-sqlite3 failed to load. Falling back to Serverless In-Memory DB Mode for Vercel.");
  useMock = true;
}

// In-Memory Safe Database Driver Mock
class MockDB {
  exec(sql: string) {
    return this;
  }
  
  transaction(fn: Function) {
    return fn;
  }

  prepare(sql: string) {
    const query = sql.toLowerCase().trim();
    return {
      get: (...args: any[]) => {
        // Mock simple queries
        if (query.includes("select count(*)")) {
          return { count: 5 };
        }
        if (query.includes("select s.*, r.number as room_number")) {
          const student = DEFAULT_STUDENTS[0];
          const room = DEFAULT_ROOMS.find(r => r.id === student.room_id);
          return {
            ...student,
            room_number: room?.number,
            room_type: room?.type,
            floor: room?.floor,
            room_status: room?.status,
            check_in_date: room?.check_in_date
          };
        }
        if (query.includes("select room_id from students")) {
          return { room_id: "room_b204" };
        }
        if (query.includes("select number from rooms")) {
          return { number: "B-204" };
        }
        return null;
      },
      all: (...args: any[]) => {
        if (query.includes("select * from roommates")) {
          return DEFAULT_ROOMMATES;
        }
        if (query.includes("select name from roommates")) {
          return DEFAULT_ROOMMATES;
        }
        if (query.includes("select * from notifications")) {
          return DEFAULT_NOTIFICATIONS;
        }
        if (query.includes("select * from complaints")) {
          return DEFAULT_COMPLAINTS;
        }
        if (query.includes("select * from maintenance_requests")) {
          return DEFAULT_MAINTENANCE;
        }
        if (query.includes("select * from room_change_requests")) {
          return DEFAULT_ROOM_CHANGES;
        }
        if (query.includes("select * from facilities")) {
          return DEFAULT_FACILITIES;
        }
        if (query.includes("select * from staff_notes")) {
          return DEFAULT_STAFF_NOTES;
        }
        return [];
      },
      run: (...args: any[]) => {
        // Handle insert/update mocks
        if (query.includes("insert into complaints")) {
          const [id, student_id, category, description, location, priority, status, created_at, updated_at] = args;
          DEFAULT_COMPLAINTS.unshift({ id, student_id, category, description, location, priority, status, created_at, updated_at });
        } else if (query.includes("insert into maintenance_requests")) {
          const [id, student_id, category, description, room, priority, status, assigned_staff, created_at, updated_at] = args;
          DEFAULT_MAINTENANCE.unshift({ id, student_id, category, description, room, priority, status, assigned_staff, created_at, updated_at });
        } else if (query.includes("insert into room_change_requests")) {
          const [id, student_id, current_room, requested_type, reason, priority, status, created_at, updated_at] = args;
          DEFAULT_ROOM_CHANGES.unshift({ id, student_id, current_room, requested_type, reason, priority, status, created_at, updated_at });
        } else if (query.includes("insert into notifications")) {
          const [id, student_id, message, created_at, read] = args;
          DEFAULT_NOTIFICATIONS.unshift({ id, student_id, message, created_at, read: read || 0 });
        } else if (query.includes("update complaints")) {
          const [status, updated_at, id] = args;
          const ticket = DEFAULT_COMPLAINTS.find(c => c.id === id);
          if (ticket) {
            ticket.status = status;
            ticket.updated_at = updated_at;
          }
        } else if (query.includes("update maintenance_requests")) {
          const [val1, val2, id] = args; // Handles either status/updated_at or assigned_staff/updated_at
          const ticket = DEFAULT_MAINTENANCE.find(m => m.id === id);
          if (ticket) {
            if (query.includes("assigned_staff")) {
              ticket.assigned_staff = val1;
            } else {
              ticket.status = val1;
            }
            ticket.updated_at = val2;
          }
        } else if (query.includes("update room_change_requests")) {
          const [status, updated_at, id] = args;
          const ticket = DEFAULT_ROOM_CHANGES.find(rc => rc.id === id);
          if (ticket) {
            ticket.status = status;
            ticket.updated_at = updated_at;
          }
        } else if (query.includes("insert into staff_notes")) {
          const [id, request_id, note, created_by, created_at] = args;
          DEFAULT_STAFF_NOTES.unshift({ id, request_id, note, created_by, created_at });
        }
        return { changes: 1 };
      }
    };
  }
}

export const db: any = useMock ? new MockDB() : realDB;

export function initDB() {
  if (useMock) return;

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

  const roomCount = db.prepare("SELECT count(*) as count FROM rooms").get() as { count: number };
  if (roomCount.count === 0) {
    db.transaction(() => {
      const insertRoom = db.prepare("INSERT OR IGNORE INTO rooms (id, number, type, floor, status, check_in_date) VALUES (?, ?, ?, ?, ?, ?)");
      insertRoom.run("room_a101", "A-101", "Single Occupancy", "1st Floor", "Occupied", "2026-08-01");
      insertRoom.run("room_a102", "A-102", "Single Occupancy", "1st Floor", "Occupied", "2026-08-01");
      insertRoom.run("room_b204", "B-204", "Double Occupancy", "2nd Floor", "Occupied", "2026-08-01");
      insertRoom.run("room_b205", "B-205", "Double Occupancy", "2nd Floor", "Occupied", "2026-08-01");
      insertRoom.run("room_c301", "C-301", "Triple Occupancy", "3rd Floor", "Occupied", "2026-08-01");

      const insertStudent = db.prepare("INSERT OR IGNORE INTO students (id, name, room_id, email) VALUES (?, ?, ?, ?)");
      insertStudent.run("student_alex", "Alex Morgan", "room_b204", "alex.morgan@university.edu");
      insertStudent.run("student_rahul", "Rahul Mehta", "room_b204", "rahul.mehta@university.edu");
      insertStudent.run("student_priya", "Priya Sharma", "room_b205", "priya.sharma@university.edu");
      insertStudent.run("student_arjun", "Arjun Kapoor", "room_c301", "arjun.kapoor@university.edu");

      const insertRoommate = db.prepare("INSERT OR IGNORE INTO roommates (id, student_id, room_id, name) VALUES (?, ?, ?, ?)");
      insertRoommate.run("rm_1", "student_alex", "room_b204", "Rahul Mehta");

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

      const insertComplaint = db.prepare("INSERT OR IGNORE INTO complaints (id, student_id, category, description, location, priority, status, created_at, updated_at) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)");
      insertComplaint.run("CMP-2031", "student_alex", "Noise", "Excessive corridor noise after quiet hours (11:00 PM) near block B.", "Block B 2nd Floor Corridor", "Medium", "OPEN", "2026-08-16T22:30:00Z", "2026-08-16T22:30:00Z");
      insertComplaint.run("CMP-2032", "student_alex", "Wi-Fi", "Wi-Fi connection is extremely slow and disconnects frequently in Room B-204.", "Room B-204", "Low", "IN_PROGRESS", "2026-08-15T09:00:00Z", "2026-08-15T14:00:00Z");

      const insertMaintenance = db.prepare("INSERT OR IGNORE INTO maintenance_requests (id, student_id, category, description, room, priority, status, assigned_staff, created_at, updated_at) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)");
      insertMaintenance.run("MT-1042", "student_alex", "Plumbing", "Leaking bathroom tap causing water pool on the floor.", "B-204", "Medium", "OPEN", "John Doe (Plumber)", "2026-08-17T08:00:00Z", "2026-08-17T08:00:00Z");
      insertMaintenance.run("MT-1043", "student_alex", "Electrical", "Ceiling fan making squeaking noise and running slow at speed 5.", "B-204", "Low", "RESOLVED", "Mike Smith (Electrician)", "2026-08-14T11:00:00Z", "2026-08-15T16:00:00Z");

      const insertRoomChange = db.prepare("INSERT OR IGNORE INTO room_change_requests (id, student_id, current_room, requested_type, reason, priority, status, created_at, updated_at) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)");
      insertRoomChange.run("RC-301", "student_alex", "B-204", "Single Occupancy", "Would prefer a single room to focus better on studies.", "Low", "OPEN", "2026-08-16T10:00:00Z", "2026-08-16T10:00:00Z");

      const insertNotification = db.prepare("INSERT OR IGNORE INTO notifications (id, student_id, message, created_at, read) VALUES (?, ?, ?, ?, ?)");
      insertNotification.run("notif_1", "student_alex", "Your maintenance request MT-1042 has been assigned to John Doe.", "2026-08-17T08:05:00Z", 0);
      insertNotification.run("notif_2", "student_alex", "Your room change request RC-301 is under review.", "2026-08-16T10:30:00Z", 1);
      insertNotification.run("notif_3", "student_alex", "Scheduled Wi-Fi maintenance tonight at 11 PM.", "2026-08-17T12:00:00Z", 0);
    });
  }
}

try {
  initDB();
} catch (e) {
  console.error("Failed to initialize database:", e);
}
