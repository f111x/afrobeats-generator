-- Afrobeats Generator: initial schema.
-- Contact messages: every site carries the contact form (owner-accounts.md).
CREATE TABLE IF NOT EXISTS shipsite_contact_messages (
  id TEXT PRIMARY KEY,
  path TEXT NOT NULL,
  payload TEXT NOT NULL,
  created_at TEXT NOT NULL
);

-- Kit analytics events (aggregate, no identifiers; the Worker keeps the ones
-- that come from a consented session with sid).
CREATE TABLE IF NOT EXISTS shipsite_events (
  id TEXT PRIMARY KEY,
  name TEXT NOT NULL,
  path TEXT NOT NULL,
  props TEXT NOT NULL,
  sid TEXT NOT NULL DEFAULT '',
  received_at TEXT NOT NULL
);
