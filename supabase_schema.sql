-- ============================================================
-- FOCUSwin Database Schema
-- Run this in your Supabase SQL editor
-- ============================================================

-- Enable UUID extension
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- ─── PROFILES ────────────────────────────────────────────────
CREATE TABLE profiles (
  id            UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  fname         TEXT NOT NULL,
  lname         TEXT NOT NULL,
  phone         TEXT,
  address       TEXT,
  occupation    TEXT DEFAULT 'Student',
  university    TEXT,
  university_id TEXT,
  wake_time     TIME DEFAULT '06:00',
  sleep_time    TIME DEFAULT '22:00',
  work_days     TEXT,
  thu_classes   TEXT,
  fri_classes   TEXT,
  main_goal     TEXT,
  daily_goal    TEXT,
  weekly_target INTEGER DEFAULT 85,
  color         TEXT DEFAULT '#6c63ff',
  avatar_url    TEXT,
  online_at     TIMESTAMPTZ,
  created_at    TIMESTAMPTZ DEFAULT NOW(),
  updated_at    TIMESTAMPTZ DEFAULT NOW()
);

-- Auto-create profile on signup
CREATE OR REPLACE FUNCTION handle_new_user()
RETURNS TRIGGER AS $$
BEGIN
  INSERT INTO profiles (id, fname, lname)
  VALUES (
    NEW.id,
    COALESCE(NEW.raw_user_meta_data->>'fname', 'User'),
    COALESCE(NEW.raw_user_meta_data->>'lname', '')
  );
  RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

CREATE TRIGGER on_auth_user_created
  AFTER INSERT ON auth.users
  FOR EACH ROW EXECUTE FUNCTION handle_new_user();

-- ─── TASKS ───────────────────────────────────────────────────
CREATE TABLE tasks (
  id          UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_id     UUID NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,
  name        TEXT NOT NULL,
  start_time  TIME,
  end_time    TIME,
  priority    TEXT CHECK (priority IN ('high','medium','low')) DEFAULT 'medium',
  category    TEXT DEFAULT 'Personal',
  status      TEXT CHECK (status IN ('pending','done','missed')) DEFAULT 'pending',
  repeat_type TEXT CHECK (repeat_type IN ('none','daily','weekly','weekdays')) DEFAULT 'none',
  task_date   DATE DEFAULT CURRENT_DATE,
  notes       TEXT,
  created_at  TIMESTAMPTZ DEFAULT NOW(),
  updated_at  TIMESTAMPTZ DEFAULT NOW()
);

-- ─── POMODORO SESSIONS ───────────────────────────────────────
CREATE TABLE pomodoro_sessions (
  id          UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_id     UUID NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,
  task_id     UUID REFERENCES tasks(id) ON DELETE SET NULL,
  duration    INTEGER DEFAULT 25,
  completed   BOOLEAN DEFAULT FALSE,
  started_at  TIMESTAMPTZ DEFAULT NOW(),
  ended_at    TIMESTAMPTZ
);

-- ─── FRIENDS ─────────────────────────────────────────────────
CREATE TABLE friendships (
  id          UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  requester   UUID NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,
  addressee   UUID NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,
  status      TEXT CHECK (status IN ('pending','accepted','blocked')) DEFAULT 'pending',
  created_at  TIMESTAMPTZ DEFAULT NOW(),
  UNIQUE(requester, addressee)
);

-- ─── NOTIFICATIONS ───────────────────────────────────────────
CREATE TABLE notifications (
  id          UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_id     UUID NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,
  type        TEXT DEFAULT 'info',
  title       TEXT NOT NULL,
  body        TEXT,
  read        BOOLEAN DEFAULT FALSE,
  created_at  TIMESTAMPTZ DEFAULT NOW()
);

-- ─── PRODUCTIVITY LOGS ───────────────────────────────────────
CREATE TABLE productivity_logs (
  id           UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_id      UUID NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,
  log_date     DATE NOT NULL DEFAULT CURRENT_DATE,
  total_tasks  INTEGER DEFAULT 0,
  done_tasks   INTEGER DEFAULT 0,
  missed_tasks INTEGER DEFAULT 0,
  pct          INTEGER DEFAULT 0,
  streak       INTEGER DEFAULT 0,
  created_at   TIMESTAMPTZ DEFAULT NOW(),
  UNIQUE(user_id, log_date)
);

-- ─── SHARED GOALS ────────────────────────────────────────────
CREATE TABLE shared_goals (
  id          UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  creator_id  UUID NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,
  title       TEXT NOT NULL,
  description TEXT,
  target_date DATE,
  created_at  TIMESTAMPTZ DEFAULT NOW()
);

CREATE TABLE shared_goal_members (
  goal_id    UUID REFERENCES shared_goals(id) ON DELETE CASCADE,
  user_id    UUID REFERENCES profiles(id) ON DELETE CASCADE,
  progress   INTEGER DEFAULT 0,
  PRIMARY KEY (goal_id, user_id)
);

-- ─── ROW LEVEL SECURITY ──────────────────────────────────────
ALTER TABLE profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE tasks ENABLE ROW LEVEL SECURITY;
ALTER TABLE pomodoro_sessions ENABLE ROW LEVEL SECURITY;
ALTER TABLE friendships ENABLE ROW LEVEL SECURITY;
ALTER TABLE notifications ENABLE ROW LEVEL SECURITY;
ALTER TABLE productivity_logs ENABLE ROW LEVEL SECURITY;
ALTER TABLE shared_goals ENABLE ROW LEVEL SECURITY;
ALTER TABLE shared_goal_members ENABLE ROW LEVEL SECURITY;

-- FIXED: Add missing DELETE policy for profiles
CREATE POLICY "profiles_delete" ON profiles FOR DELETE TO authenticated USING (auth.uid() = id);

-- FIXED: Add missing policies for shared_goals
CREATE POLICY "goals_select" ON shared_goals FOR SELECT TO authenticated
  USING (creator_id = auth.uid() OR id IN (SELECT user_id FROM shared_goal_members WHERE user_id = auth.uid()));
CREATE POLICY "goals_insert" ON shared_goals FOR INSERT TO authenticated WITH CHECK (creator_id = auth.uid());
CREATE POLICY "goals_update" ON shared_goals FOR UPDATE TO authenticated
  USING (creator_id = auth.uid());
CREATE POLICY "goals_delete" ON shared_goals FOR DELETE TO authenticated USING (creator_id = auth.uid());

-- FIXED: Add policies for shared_goal_members
CREATE POLICY "goal_members_select" ON shared_goal_members FOR SELECT TO authenticated
  USING (user_id = auth.uid());
CREATE POLICY "goal_members_insert" ON shared_goal_members FOR INSERT TO authenticated WITH CHECK (user_id = auth.uid());
CREATE POLICY "goal_members_update" ON shared_goal_members FOR UPDATE TO authenticated USING (user_id = auth.uid());
CREATE POLICY "goal_members_delete" ON shared_goal_members FOR DELETE TO authenticated USING (user_id = auth.uid());

-- FIXED: Add DELETE policy for notifications
CREATE POLICY "notifs_delete" ON notifications FOR DELETE TO authenticated USING (user_id = auth.uid());

-- Profiles: users can read all, write own
CREATE POLICY "profiles_select" ON profiles FOR SELECT TO authenticated USING (true);
CREATE POLICY "profiles_update" ON profiles FOR UPDATE TO authenticated USING (auth.uid() = id);

-- Tasks: users own their tasks; friends can view
CREATE POLICY "tasks_select" ON tasks FOR SELECT TO authenticated
  USING (
    user_id = auth.uid() OR
    user_id IN (
      SELECT CASE WHEN requester = auth.uid() THEN addressee ELSE requester END
      FROM friendships WHERE (requester = auth.uid() OR addressee = auth.uid()) AND status = 'accepted'
    )
  );
CREATE POLICY "tasks_insert" ON tasks FOR INSERT TO authenticated WITH CHECK (user_id = auth.uid());
CREATE POLICY "tasks_update" ON tasks FOR UPDATE TO authenticated USING (user_id = auth.uid());
CREATE POLICY "tasks_delete" ON tasks FOR DELETE TO authenticated USING (user_id = auth.uid());

-- Notifications: own only
CREATE POLICY "notifs_select" ON notifications FOR SELECT TO authenticated USING (user_id = auth.uid());
CREATE POLICY "notifs_update" ON notifications FOR UPDATE TO authenticated USING (user_id = auth.uid());

-- Friendships
CREATE POLICY "friendships_select" ON friendships FOR SELECT TO authenticated
  USING (requester = auth.uid() OR addressee = auth.uid());
CREATE POLICY "friendships_insert" ON friendships FOR INSERT TO authenticated
  WITH CHECK (requester = auth.uid());
CREATE POLICY "friendships_update" ON friendships FOR UPDATE TO authenticated
  USING (addressee = auth.uid());

-- Productivity logs
CREATE POLICY "logs_select" ON productivity_logs FOR SELECT TO authenticated USING (user_id = auth.uid());
CREATE POLICY "logs_upsert" ON productivity_logs FOR INSERT TO authenticated WITH CHECK (user_id = auth.uid());
CREATE POLICY "logs_update" ON productivity_logs FOR UPDATE TO authenticated USING (user_id = auth.uid());

-- Pomodoro
CREATE POLICY "pomo_select" ON pomodoro_sessions FOR SELECT TO authenticated USING (user_id = auth.uid());
CREATE POLICY "pomo_insert" ON pomodoro_sessions FOR INSERT TO authenticated WITH CHECK (user_id = auth.uid());
CREATE POLICY "pomo_update" ON pomodoro_sessions FOR UPDATE TO authenticated USING (user_id = auth.uid());

-- ─── REALTIME ────────────────────────────────────────────────
ALTER PUBLICATION supabase_realtime ADD TABLE tasks;
ALTER PUBLICATION supabase_realtime ADD TABLE notifications;
ALTER PUBLICATION supabase_realtime ADD TABLE friendships;
ALTER PUBLICATION supabase_realtime ADD TABLE productivity_logs;

-- ─── INDEXES ─────────────────────────────────────────────────
CREATE INDEX idx_tasks_user_date ON tasks(user_id, task_date);
CREATE INDEX idx_tasks_status ON tasks(status);
CREATE INDEX idx_notifs_user ON notifications(user_id, read);
CREATE INDEX idx_logs_user_date ON productivity_logs(user_id, log_date);
CREATE INDEX idx_friendships_users ON friendships(requester, addressee);
