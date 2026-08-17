# HostelOS AI — Hostel Help Desk

> **Your hostel, one conversation away.**

AI-powered hostel management portal for university students. Built with Next.js, SQLite, and Groq AI.

---

## Quick Start

### 1. Clone the Repository

```bash
git clone https://github.com/chittranshsharma/swag.git
cd swag
```

### 2. Install Dependencies

```bash
npm install
```

### 3. Configure Environment Variables

Create a `.env.local` file in the root directory:

```bash
# .env.local
GROQ_API_KEY=your_groq_api_key_here
```

Get your free Groq API key at: https://console.groq.com/keys

> **Note:** If `GROQ_API_KEY` is missing, the app still runs in **Demo AI Mode** with pre-written responses.

### 4. Run the Development Server

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) in your browser.

---

## How It Works

1. **Enter your name** — the app asks for your name on first load and personalises the experience.
2. **Dashboard** — view active requests, quick actions, and recent activity.
3. **AI Help Desk** — chat with the HostelOS AI to ask questions, report issues, or get mess timings. The AI can automatically create maintenance tickets or complaints.
4. **Complaints** — file noise, Wi-Fi, cleanliness, or food complaints.
5. **Maintenance** — submit repair requests (plumbing, electrical, furniture, AC, etc.)
6. **My Room** — view room details and request a room change.
7. **Facilities** — browse all hostel facilities with opening hours and locations.
8. **My Requests** — track all submitted requests and their statuses.
9. **Staff Portal** — switch to the admin view to update ticket statuses, assign staff, and add notes.

---

## Features

- 🤖 **Groq AI** (llama-3.3-70b) with deterministic fallback
- 🗄️ **SQLite** persistent database (auto-seeded with demo data)
- 📋 Complaint, Maintenance & Room Change request systems
- 🔔 Notification centre
- 👨‍💼 Staff admin dashboard with ticket management
- 📱 Responsive layout for mobile, tablet and desktop

---

## Tech Stack

| Layer | Technology |
|-------|-----------|
| Framework | Next.js 16 (App Router) |
| Language | TypeScript |
| Styling | Tailwind CSS |
| Database | SQLite via `better-sqlite3` |
| AI | Groq API (llama-3.3-70b-specdec) |
| Icons | Lucide React |

---

## Production Build

```bash
npm run build
npm start
```

---

## Environment Variables

| Variable | Required | Description |
|----------|----------|-------------|
| `GROQ_API_KEY` | Optional | Groq API key for real AI responses. Falls back to demo mode if missing. |

---

## Demo Credentials

The app uses a **role switcher** in the sidebar — no login required.

| Role | Access |
|------|--------|
| Student | Dashboard, AI chat, file requests |
| Staff | Admin ticket queue, update statuses |
