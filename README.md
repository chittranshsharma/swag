# 🏨 HostelOS AI — Intelligent University Hostel Management Platform

> **Your hostel experience, streamlined by AI.**

HostelOS AI is an end-to-end, full-stack university hostel management application built with **Next.js 16 (App Router)**, **React 19**, **SQLite**, and **Groq AI (LLaMA 3.3 70B)**. It empowers students with AI-assisted help desk services, maintenance & complaint tracking, facility discovery, and room management, while providing administrative staff with a real-time ticket triage and resolution dashboard.

---

## 🌟 Key Features

### 🎓 Student Portal
- 🤖 **AI-Powered Help Desk**: Interactive chat powered by **Groq LLaMA 3.3 70B** with real-time function triggers. Automatically detects issues (e.g. plumbing, noise, Wi-Fi) and files tickets directly into the database via natural language.
- 🛠️ **Maintenance Request System**: Lodge repair requests across multiple categories (Plumbing, Electrical, Carpentry, AC/Cooling, Appliances, Locks) with priority tags and location tracking.
- 📢 **Complaint Management**: File grievances regarding noise disturbances, Wi-Fi connectivity, room cleanliness, food quality, or security concerns.
- 🚪 **Room Management & Room Change**: View assigned room details, roommate information, check-in records, and submit room change requests with custom reasoning.
- 🏛️ **Hostel Facilities Directory**: Interactive catalog of hostel amenities (Gym, Laundry, Mess, Library, Common Room, Medical Room, Security) with operational hours and locations.
- 🔔 **Notification Hub**: Real-time notifications for status updates on submitted tickets, room assignments, and facility maintenance alerts.
- 📊 **My Requests Dashboard**: Consolidated view of all student-submitted tickets with status indicators (`OPEN`, `IN_PROGRESS`, `RESOLVED`, `REJECTED`).

### 👨‍💼 Staff & Admin Portal
- 📥 **Unified Ticket Queue**: Integrated administration view for staff to manage all incoming Complaints, Maintenance Requests, and Room Change Applications.
- 🔄 **Real-Time Status Workflows**: Update ticket progression (`OPEN` → `IN_PROGRESS` → `RESOLVED` / `REJECTED`) with automated student notification triggers.
- 👷 **Staff Assignment & Priority Management**: Assign designated personnel (e.g., Plumber, Electrician, Warden) and escalate priority levels based on urgency.
- 📝 **Internal Staff Notes**: Add internal administrative notes to tickets for team collaboration and audit history.
- 📈 **Operational Overview**: Summary metrics showing total, active, and resolved tickets across all categories.

---

## 🧠 Smart AI Integration & Dual-Engine Fallback

HostelOS AI combines cloud-based LLM intelligence with an offline deterministic engine:

| Component | Online Mode (Groq API) | Demo / Offline Fallback |
| :--- | :--- | :--- |
| **Engine** | Groq SDK (`llama-3.3-70b-versatile`) | Pattern-matched deterministic response generator |
| **Action Execution** | Parses JSON action blocks for DB insertion | Simulates action block generation for offline testing |
| **Knowledge Base** | Context-injected prompt using Nova Residency KB | Local static knowledge base matching |
| **Activation** | Supply `GROQ_API_KEY` in `.env.local` | Zero configuration required (runs automatically if key is omitted) |

---

## ⚡ Tech Stack

| Layer | Technology | Description |
| :--- | :--- | :--- |
| **Framework** | Next.js 16 (App Router) | React Server Components, Server Actions & REST API routes |
| **Language** | TypeScript | Type-safe end-to-end development |
| **Styling** | Tailwind CSS v4 | Modern responsive UI & CSS styling |
| **UI Components** | Lucide React | Clean visual icons |
| **Database** | SQLite via `better-sqlite3` | Persistent local database with Serverless In-Memory DB fallback |
| **AI Engine** | Groq Cloud API | LLaMA 3.3 70B Versatile LLM with function calling |

---

## 📁 Repository Structure

```text
├── src/
│   ├── app/
│   │   ├── api/             # REST API endpoints for DB & AI services
│   │   │   ├── admin/       # Staff ticket update & note APIs
│   │   │   ├── ai/          # Groq AI & fallback chat route
│   │   │   ├── complaints/  # Complaint management routes
│   │   │   ├── facilities/  # Facility lookup API
│   │   │   ├── maintenance/ # Maintenance ticket routes
│   │   │   ├── requests/    # Student consolidated requests API
│   │   │   ├── room-change/ # Room change application API
│   │   │   └── student/     # Student profile & notifications API
│   │   ├── HomeContainer.tsx # Core client view & sidebar navigation
│   │   ├── LandingPage.tsx   # Interactive initial student onboarding
│   │   ├── globals.css      # Design tokens & styles
│   │   └── page.tsx         # Root application page
│   └── lib/
│       ├── ai.ts            # AI handler, Groq client & fallback system
│       ├── db.ts            # Dual-mode SQLite / In-Memory DB setup & seed data
│       └── kb.ts            # Hostel knowledge base & contact directory
├── public/                  # Static assets & icons
├── hostel_db.sqlite         # SQLite persistent database file
├── .env.example             # Template for environment variables
├── package.json             # Dependencies and scripts
└── next.config.ts           # Next.js configuration
```

---

## 🚀 Quick Start Guide

### Prerequisites
- **Node.js**: v18.0.0 or higher
- **npm** or **pnpm** or **yarn**

### 1. Clone the Repository
```bash
git clone https://github.com/chittranshsharma/swag.git
cd swag
```

### 2. Install Dependencies
```bash
npm install
```

### 3. Setup Environment Variables
Create a `.env.local` file in the root directory (or copy from `.env.example`):

```bash
cp .env.example .env.local
```

Edit `.env.local`:
```env
# Optional: Add your Groq API key for live AI capabilities
GROQ_API_KEY=your_groq_api_key_here
```
> 💡 *Note: If `GROQ_API_KEY` is not provided, HostelOS AI automatically runs in **Demo AI Mode** using pre-written intelligent fallback handlers.*

### 4. Launch Development Server
```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) in your browser.

---

## 🔑 Demo & Role Switching

No authentication setup required for local development! The app features a live **Role Switcher** in the navigation sidebar:

| Role | Access Permissions |
| :--- | :--- |
| **Student** | Access student dashboard, converse with AI, file complaints, submit maintenance tickets, view room details, browse facilities, & track request progress. |
| **Staff / Admin** | Access staff portal, view full ticket backlog, assign staff members, change status (`OPEN` / `IN_PROGRESS` / `RESOLVED` / `REJECTED`), & add staff notes. |

---

## 📡 API Reference

| Endpoint | Method | Description |
| :--- | :--- | :--- |
| `/api/ai` | `POST` | Processes chat messages via Groq AI or Demo fallback, returns response & action executions |
| `/api/student` | `GET` | Retrieves student profile, room details, roommate info, & notifications |
| `/api/complaints` | `GET`, `POST` | Fetches student complaints or files a new complaint |
| `/api/maintenance` | `GET`, `POST` | Fetches maintenance requests or creates a new ticket |
| `/api/room-change` | `GET`, `POST` | Retrieves or submits room change requests |
| `/api/requests` | `GET` | Consolidated endpoint returning all student requests & notifications |
| `/api/facilities` | `GET` | Lists all hostel facilities, opening hours, & locations |
| `/api/admin/requests` | `GET` | Admin endpoint fetching all tickets across complaints, maintenance, & room changes |
| `/api/admin/update-status`| `POST` | Admin endpoint to update ticket status, staff assignment, priority, or add staff notes |

---

## 🛠️ Build & Production Deployment

### Production Build
```bash
npm run build
npm start
```

### Deploying to Vercel
HostelOS AI is pre-configured for seamless Vercel serverless deployment. When `better-sqlite3` native binaries are not available in serverless environments, `src/lib/db.ts` automatically switches to the **In-Memory Mock Database**, allowing zero-config deployment.

1. Push your repository to GitHub.
2. Import the repo into [Vercel](https://vercel.com).
3. (Optional) Add `GROQ_API_KEY` in Vercel Environment Variables.
4. Deploy!

---

## 📄 License

This project is open-source and available under the [MIT License](LICENSE).
