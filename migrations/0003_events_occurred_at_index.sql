-- Events are read by time (the owner's data view, the 90-day cleanup), so the
-- contract's table carries an index on occurred_at (owner-accounts.md, "Events").
-- The 90-day cleanup itself stays a separate, owner-approved step: this
-- migration only adds the index and never deletes a row.
CREATE INDEX IF NOT EXISTS idx_shipsite_events_occurred_at
  ON shipsite_events (occurred_at);
