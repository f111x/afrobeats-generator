-- Index the column the Worker writes, so retention scans and per-day queries
-- read the tail instead of the whole table (owner-accounts.md "Events": index
-- occurred_at). The 90-day cleanup itself stays a separate scheduled job, never
-- here.
CREATE INDEX IF NOT EXISTS idx_shipsite_events_occurred_at
  ON shipsite_events (occurred_at);
