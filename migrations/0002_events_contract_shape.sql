-- shipsite_events becomes the contract's shape (owner-accounts.md, "Events"):
--   id TEXT PRIMARY KEY, name TEXT, path TEXT, props TEXT, occurred_at TEXT,
--   sid TEXT
--
-- 0001_init created this site's copy with a `received_at` time column, which
-- nothing reads: the Worker inserts the event time as `occurred_at`, so every
-- insert failed on a database still in the 0001_init shape and not one event
-- reached the live site's record. Add the contract's column in place and carry
-- each row's time across, so every row already recorded keeps its id, name,
-- path, props, sid and the time it was recorded. Nothing is dropped or rebuilt.
ALTER TABLE shipsite_events ADD COLUMN occurred_at TEXT;

UPDATE shipsite_events SET occurred_at = received_at;

ALTER TABLE shipsite_events DROP COLUMN received_at;