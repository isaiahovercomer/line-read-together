-- 聖經書報共同追求打卡平台 D1 資料表
CREATE TABLE IF NOT EXISTS people (uid TEXT PRIMARY KEY, name TEXT DEFAULT '', line_name TEXT DEFAULT '', updated TEXT);
CREATE TABLE IF NOT EXISTS plans (
  id TEXT PRIMARY KEY, title TEXT NOT NULL, tag TEXT DEFAULT '', kind TEXT NOT NULL, cfg TEXT NOT NULL,
  start TEXT NOT NULL, end_date TEXT NOT NULL, minutes TEXT DEFAULT '', descr TEXT DEFAULT '', theme TEXT DEFAULT 'brick',
  open INTEGER DEFAULT 1, creator TEXT DEFAULT '', creator_id TEXT NOT NULL, created TEXT, updated TEXT
);
CREATE INDEX IF NOT EXISTS idx_plans_creator ON plans (creator_id);
CREATE TABLE IF NOT EXISTS members (plan_id TEXT NOT NULL, uid TEXT NOT NULL, name TEXT NOT NULL, joined TEXT, slot TEXT DEFAULT '', PRIMARY KEY (plan_id, uid));
CREATE INDEX IF NOT EXISTS idx_members_uid ON members (uid);
CREATE TABLE IF NOT EXISTS checks (plan_id TEXT NOT NULL, uid TEXT NOT NULL, date TEXT NOT NULL, at TEXT, late INTEGER DEFAULT 0, PRIMARY KEY (plan_id, uid, date));
CREATE INDEX IF NOT EXISTS idx_checks_uid ON checks (uid);
CREATE TABLE IF NOT EXISTS sessions (token TEXT PRIMARY KEY, uid TEXT NOT NULL, line_name TEXT, expires INTEGER NOT NULL, created INTEGER);
CREATE INDEX IF NOT EXISTS idx_sessions_uid ON sessions (uid);
CREATE TABLE IF NOT EXISTS handoffs (ho TEXT PRIMARY KEY, token TEXT NOT NULL, expires INTEGER, uid TEXT, line_name TEXT, created INTEGER);
CREATE TABLE IF NOT EXISTS admins (uid TEXT PRIMARY KEY, name TEXT);
