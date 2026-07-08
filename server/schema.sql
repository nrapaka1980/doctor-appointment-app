CREATE TABLE IF NOT EXISTS treatments (
  id TEXT PRIMARY KEY,
  name TEXT NOT NULL,
  description TEXT NOT NULL,
  duration_minutes INTEGER NOT NULL
);

CREATE TABLE IF NOT EXISTS doctors (
  id TEXT PRIMARY KEY,
  name TEXT NOT NULL,
  specialty TEXT NOT NULL
);

CREATE TABLE IF NOT EXISTS doctor_treatments (
  doctor_id TEXT NOT NULL REFERENCES doctors(id) ON DELETE CASCADE,
  treatment_id TEXT NOT NULL REFERENCES treatments(id) ON DELETE CASCADE,
  PRIMARY KEY (doctor_id, treatment_id)
);

-- Run `npm run db:migrate:auth` before this file (at least once) — it
-- creates the "user" table that appointments.user_id references below.
CREATE TABLE IF NOT EXISTS appointments (
  id TEXT PRIMARY KEY,
  treatment_id TEXT NOT NULL REFERENCES treatments(id),
  doctor_id TEXT NOT NULL REFERENCES doctors(id),
  user_id TEXT REFERENCES "user"(id) ON DELETE CASCADE,
  date_key TEXT NOT NULL,
  time TEXT NOT NULL,
  patient_name TEXT NOT NULL,
  patient_phone TEXT NOT NULL,
  patient_email TEXT,
  notes TEXT,
  status TEXT NOT NULL DEFAULT 'confirmed',
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- Idempotent for pre-existing installs where appointments already existed
-- without a user_id column (CREATE TABLE IF NOT EXISTS above is a no-op then).
ALTER TABLE appointments ADD COLUMN IF NOT EXISTS user_id TEXT REFERENCES "user"(id) ON DELETE CASCADE;

-- Enforces no double-booking for a doctor/date/time while allowing a slot
-- to be rebooked after the prior appointment there was cancelled.
CREATE UNIQUE INDEX IF NOT EXISTS uniq_active_slot
  ON appointments (doctor_id, date_key, time)
  WHERE status <> 'cancelled';
