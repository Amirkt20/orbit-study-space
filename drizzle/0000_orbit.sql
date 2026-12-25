CREATE TABLE IF NOT EXISTS profiles (
  id TEXT PRIMARY KEY NOT NULL,
  username TEXT NOT NULL,
  handle TEXT UNIQUE NOT NULL,
  owner TEXT NOT NULL,
  salt TEXT NOT NULL,
  verifier TEXT NOT NULL,
  state TEXT NOT NULL,
  revision INTEGER DEFAULT 0 NOT NULL,
  stamp TEXT NOT NULL
);
--> statement-breakpoint
CREATE TABLE IF NOT EXISTS logins (
  ticket TEXT PRIMARY KEY NOT NULL,
  actor TEXT NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,
  expires INTEGER NOT NULL
);
--> statement-breakpoint
CREATE INDEX IF NOT EXISTS login_expiry ON logins(expires);
--> statement-breakpoint
CREATE TABLE IF NOT EXISTS checks (
  bucket TEXT PRIMARY KEY NOT NULL,
  until_ms INTEGER NOT NULL,
  attempts INTEGER NOT NULL
);
--> statement-breakpoint
CREATE TABLE IF NOT EXISTS sessions (
  id TEXT PRIMARY KEY NOT NULL,
  actor TEXT NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,
  started INTEGER NOT NULL,
  ended INTEGER NOT NULL,
  detail TEXT NOT NULL
);
--> statement-breakpoint
CREATE INDEX IF NOT EXISTS by_actor ON sessions(actor, ended);
--> statement-breakpoint
CREATE INDEX IF NOT EXISTS by_time ON sessions(ended);
--> statement-breakpoint
CREATE TABLE IF NOT EXISTS focus_days (
  day_ms INTEGER NOT NULL,
  actor TEXT NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,
  ms INTEGER NOT NULL,
  PRIMARY KEY(day_ms,actor)
);
