-- Afrobeats Generator: initial schema.
-- Contact messages: every site carries the contact form (owner-accounts.md).
CREATE TABLE IF NOT EXISTS shipsite_contact_messages (
  id TEXT PRIMARY KEY,
  path TEXT NOT NULL,
  payload TEXT NOT NULL,
  created_at TEXT NOT NULL
);

-- Kit analytics events (aggregate, no identifiers; the Worker keeps the ones
-- that come from a consented session with sid). Contract shape: id, name,
-- path, props (JSON text), occurred_at (ISO), sid. The Worker's INSERT names
-- occurred_at; a table created with received_at had its column renamed to
-- occurred_at by 0002_events_contract_shape.sql on the live databases.
CREATE TABLE IF NOT EXISTS shipsite_events (
  id TEXT PRIMARY KEY,
  name TEXT NOT NULL,
  path TEXT NOT NULL,
  props TEXT NOT NULL,
  sid TEXT NOT NULL DEFAULT '',
  occurred_at TEXT NOT NULL
);
