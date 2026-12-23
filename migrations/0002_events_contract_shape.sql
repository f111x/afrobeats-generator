-- Events contract shape (owner-accounts.md "Events"): shipsite_events carries
-- (id TEXT PRIMARY KEY, name TEXT, path TEXT, props TEXT, occurred_at TEXT,
-- sid TEXT). 0001 created the row time as received_at; the contract names the
-- moment the Worker records the row occurred_at. Carry the rows already stored
-- over to that column and drop the old one, so the stored events stay exactly
-- where they are -- nothing is copied into a second table or retagged.
-- Additive and row-preserving; never edit this one once it is applied.
ALTER TABLE shipsite_events ADD COLUMN occurred_at TEXT;

UPDATE shipsite_events SET occurred_at = received_at WHERE occurred_at IS NULL;

ALTER TABLE shipsite_events DROP COLUMN received_at;
