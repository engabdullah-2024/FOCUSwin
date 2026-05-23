# FOCUSwin — Smart Productivity & Accountability System

A production-ready React + Vite SaaS platform for personal productivity, habit tracking, and friend accountability.

---

## 🚀 Quick Start

```bash
npm install
cp .env.example .env        # fill in Supabase credentials (optional)
npm run dev                 # http://localhost:5173
```

**Demo login** (pre-filled on the sign-in screen):
- Email: `Abdiwahidabdukadir@gmail.com` · Password: `password123`
- Friend account: `friend@gmail.com` · Password: `password123`

Works fully offline (localStorage) — no Supabase config needed to run.

---

## 🗂 Project Structure

```
src/
├── components/
│   ├── analytics/   Charts.jsx          — Recharts area, bar, heatmap
│   ├── layout/      Sidebar.jsx, Topbar.jsx
│   ├── pomodoro/    PomodoroTimer.jsx
│   ├── tasks/       TaskItem.jsx, TaskForm.jsx
│   └── ui/          Modal.jsx, Skeleton.jsx
├── hooks/
│   ├── useAuth.js   — sign in/up/out, profile updates
│   ├── useTasks.js  — CRUD + realtime sync + analytics logging
│   ├── usePomodoro.js — timer state + browser notifications
│   └── useKeyboard.js — Alt+D/T/P/F/R shortcuts
├── pages/
│   ├── AuthPage, DashboardPage, TasksPage, PlannerPage
│   ├── ProgressPage, ReportsPage, FriendsPage
│   ├── LeaderboardPage, NotificationsPage
│   ├── ProfilePage, UsersPage, PomodoroPage
├── services/
│   ├── supabase.js  — client singleton + isConfigured flag
│   ├── auth.js      — Supabase Auth wrapper
│   ├── tasks.js     — tasks CRUD + realtime subscription
│   ├── profiles.js  — profile CRUD
│   ├── friends.js   — friendship system
│   ├── notifications.js — notifications + browser push
│   └── analytics.js — productivity logs + streak + weekly/monthly data
├── store/
│   └── useStore.js  — Zustand stores: auth, tasks, UI, notifications, friends, pomodoro
└── utils/
    └── localDB.js   — full offline fallback (localStorage) with demo data
```

---

## 🔌 Connecting Supabase (Production)

1. Create a project at [supabase.com](https://supabase.com)
2. Run `supabase_schema.sql` in the SQL editor — creates all tables, RLS policies, indexes, triggers, and realtime
3. Copy your Project URL and anon key into `.env`:
   ```
   VITE_SUPABASE_URL=https://xxxx.supabase.co
   VITE_SUPABASE_ANON_KEY=eyJ...
   ```
4. `npm run build` → deploy `dist/` to Vercel/Netlify

---

## ✨ Features

| Feature | Status |
|---|---|
| Auth (sign up / sign in / sign out) | ✅ |
| Personal profiles (editable) | ✅ |
| Daily task management (CRUD) | ✅ |
| Status cycling: pending → done → missed | ✅ |
| Priorities, categories, repeat | ✅ |
| Pomodoro focus timer | ✅ |
| Calendar planner | ✅ |
| Progress tracking + heatmap | ✅ |
| Weekly / monthly reports | ✅ |
| Friends system + accountability | ✅ |
| Leaderboard | ✅ |
| Notifications (in-app + browser push) | ✅ |
| All Users admin panel (CRUD) | ✅ |
| Dark / light theme | ✅ |
| Keyboard shortcuts (Alt+D/T/P/F/R/M) | ✅ |
| Realtime sync (Supabase) | ✅ |
| Offline fallback (localStorage) | ✅ |
| Lazy-loaded pages | ✅ |
| Skeleton loaders | ✅ |
| Recharts analytics | ✅ |
| Supabase RLS + JWT auth | ✅ (when configured) |
| Mobile responsive | ✅ |

---

## ⌨️ Keyboard Shortcuts

| Shortcut | Action |
|---|---|
| `Alt + D` | Dashboard |
| `Alt + T` | Tasks |
| `Alt + P` | Progress |
| `Alt + F` | Friends |
| `Alt + R` | Reports |
| `Alt + M` | Toggle dark/light mode |
| `Escape` | Close modal |

---

## 🚢 Deploy to Vercel

```bash
npm run build
# install Vercel CLI: npm i -g vercel
vercel --prod
```

Add `VITE_SUPABASE_URL` and `VITE_SUPABASE_ANON_KEY` in Vercel project settings → Environment Variables.
