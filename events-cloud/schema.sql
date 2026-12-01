PRAGMA foreign_keys=ON;
CREATE TABLE IF NOT EXISTS projects(id TEXT PRIMARY KEY, career TEXT NOT NULL, title TEXT NOT NULL, description TEXT NOT NULL DEFAULT '', image_key TEXT, qr_hash TEXT UNIQUE, finalist INTEGER NOT NULL DEFAULT 0);
CREATE TABLE IF NOT EXISTS jurors(id TEXT PRIMARY KEY, username TEXT UNIQUE NOT NULL, password_hash TEXT NOT NULL, role TEXT NOT NULL CHECK(role IN ('capstone','scaleup','master')), enabled INTEGER NOT NULL DEFAULT 1);
CREATE TABLE IF NOT EXISTS assignments(juror_id TEXT NOT NULL REFERENCES jurors(id), project_id TEXT NOT NULL REFERENCES projects(id), PRIMARY KEY(juror_id,project_id));
CREATE TABLE IF NOT EXISTS rounds(id TEXT PRIMARY KEY, phase TEXT NOT NULL CHECK(phase IN ('capstone','scaleup')), mode TEXT NOT NULL CHECK(mode IN ('test','official')), status TEXT NOT NULL CHECK(status IN ('open','closed')));
CREATE TABLE IF NOT EXISTS votes(juror_id TEXT NOT NULL REFERENCES jurors(id), project_id TEXT NOT NULL REFERENCES projects(id), round_id TEXT NOT NULL REFERENCES rounds(id), score REAL NOT NULL CHECK(score BETWEEN 0 AND 20), rubric TEXT NOT NULL, created_at TEXT DEFAULT CURRENT_TIMESTAMP, PRIMARY KEY(juror_id,project_id,round_id));
