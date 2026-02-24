-- server/schema.sql
-- Basic schema for blacklist, listened, liked, saved

CREATE TABLE IF NOT EXISTS blacklist (
  id SERIAL PRIMARY KEY,
  artist TEXT NOT NULL,
  normalized TEXT NOT NULL,
  created_at TIMESTAMP DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS listened (
  id SERIAL PRIMARY KEY,
  artist TEXT NOT NULL,
  normalized TEXT NOT NULL,
  listened_at TIMESTAMP DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS liked (
  id SERIAL PRIMARY KEY,
  artist TEXT NOT NULL,
  normalized TEXT NOT NULL,
  seed TEXT,
  created_at TIMESTAMP DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS saved (
  id SERIAL PRIMARY KEY,
  artist TEXT NOT NULL,
  normalized TEXT NOT NULL,
  seed TEXT,
  created_at TIMESTAMP DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_blacklist_normalized ON blacklist (normalized);
CREATE INDEX IF NOT EXISTS idx_listened_normalized ON listened (normalized);
CREATE INDEX IF NOT EXISTS idx_liked_normalized ON liked (normalized);
CREATE INDEX IF NOT EXISTS idx_saved_normalized ON saved (normalized);
CREATE INDEX IF NOT EXISTS idx_liked_seed ON liked (seed);
CREATE INDEX IF NOT EXISTS idx_saved_seed ON saved (seed);
