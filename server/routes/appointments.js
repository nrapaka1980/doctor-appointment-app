import { Router } from 'express';
import crypto from 'node:crypto';
import { pool } from '../db.js';
import { requireAuth } from '../middleware/requireAuth.js';

const router = Router();
router.use(requireAuth);

const OPEN_HOUR = 8;
const CLOSE_HOUR = 17;
const SLOT_STEP_MINUTES = 30;

// Qualified with the `a`/`i`/`u` aliases used by each query below (all of
// them join treatments/doctors, so bare columns like `id` would be ambiguous).
const APPOINTMENT_COLUMNS_ALIASED = `
  a.id,
  a.treatment_id AS "treatmentId",
  a.doctor_id AS "doctorId",
  a.date_key AS "dateKey",
  a.time,
  a.patient_name AS "patientName",
  a.patient_phone AS "patientPhone",
  a.patient_email AS "patientEmail",
  a.notes,
  a.status,
  a.created_at AS "createdAt"
`;

function isWeekdayDateKey(dateKey) {
  const [year, month, day] = String(dateKey).split('-').map(Number);
  if (!year || !month || !day) return false;
  const date = new Date(year, month - 1, day);
  const dayOfWeek = date.getDay();
  return dayOfWeek !== 0 && dayOfWeek !== 6;
}

function isValidSlotTime(time, durationMinutes) {
  const match = /^([0-1]\d|2[0-3]):([0-5]\d)$/.exec(String(time));
  if (!match) return false;
  const hour = Number(match[1]);
  const minute = Number(match[2]);
  if (minute % SLOT_STEP_MINUTES !== 0) return false;
  const startMinutes = hour * 60 + minute;
  return startMinutes >= OPEN_HOUR * 60 && startMinutes + durationMinutes <= CLOSE_HOUR * 60;
}

router.get('/', async (req, res, next) => {
  try {
    const result = await pool.query(
      `SELECT
        ${APPOINTMENT_COLUMNS_ALIASED},
        t.name AS "treatmentName",
        d.name AS "doctorName",
        d.specialty AS "doctorSpecialty"
      FROM appointments a
      JOIN treatments t ON t.id = a.treatment_id
      JOIN doctors d ON d.id = a.doctor_id
      WHERE a.user_id = $1
      ORDER BY a.date_key, a.time`,
      [req.user.id]
    );
    res.json(result.rows);
  } catch (err) {
    next(err);
  }
});

router.post('/', async (req, res, next) => {
  const {
    treatmentId,
    doctorId,
    dateKey,
    time,
    patientName,
    patientPhone,
    patientEmail,
    notes,
  } = req.body ?? {};

  if (
    !treatmentId ||
    !doctorId ||
    !dateKey ||
    !time ||
    !String(patientName ?? '').trim() ||
    !String(patientPhone ?? '').trim()
  ) {
    return res.status(400).json({ error: 'Missing required booking fields.' });
  }

  try {
    const treatmentResult = await pool.query(
      'SELECT duration_minutes AS "durationMinutes" FROM treatments WHERE id = $1',
      [treatmentId]
    );
    if (treatmentResult.rowCount === 0) {
      return res.status(404).json({ error: 'Treatment not found.' });
    }

    const doctorOffersTreatment = await pool.query(
      'SELECT 1 FROM doctor_treatments WHERE doctor_id = $1 AND treatment_id = $2',
      [doctorId, treatmentId]
    );
    if (doctorOffersTreatment.rowCount === 0) {
      return res.status(400).json({ error: 'This doctor does not offer the selected treatment.' });
    }

    if (!isWeekdayDateKey(dateKey)) {
      return res.status(400).json({ error: 'Appointments are only available on weekdays.' });
    }

    const { durationMinutes } = treatmentResult.rows[0];
    if (!isValidSlotTime(time, durationMinutes)) {
      return res
        .status(400)
        .json({ error: 'Selected time is outside clinic hours (8:00 AM - 5:00 PM).' });
    }

    const id = `appt-${Date.now()}-${crypto.randomBytes(4).toString('hex')}`;
    const result = await pool.query(
      `WITH inserted AS (
         INSERT INTO appointments
           (id, treatment_id, doctor_id, user_id, date_key, time, patient_name, patient_phone, patient_email, notes, status)
         VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, 'confirmed')
         RETURNING *
       )
       SELECT
         ${APPOINTMENT_COLUMNS_ALIASED.replace(/\ba\./g, 'i.')},
         t.name AS "treatmentName",
         d.name AS "doctorName",
         d.specialty AS "doctorSpecialty"
       FROM inserted i
       JOIN treatments t ON t.id = i.treatment_id
       JOIN doctors d ON d.id = i.doctor_id`,
      [
        id,
        treatmentId,
        doctorId,
        req.user.id,
        dateKey,
        time,
        String(patientName).trim(),
        String(patientPhone).trim(),
        patientEmail ? String(patientEmail).trim() : null,
        notes ? String(notes).trim() : null,
      ]
    );
    res.status(201).json(result.rows[0]);
  } catch (err) {
    if (err.code === '23505') {
      return res.status(409).json({ error: 'This slot has just been booked. Please choose another time.' });
    }
    next(err);
  }
});

router.patch('/:id/cancel', async (req, res, next) => {
  try {
    const result = await pool.query(
      `WITH updated AS (
         UPDATE appointments SET status = 'cancelled'
         WHERE id = $1 AND user_id = $2
         RETURNING *
       )
       SELECT
         ${APPOINTMENT_COLUMNS_ALIASED.replace(/\ba\./g, 'u.')},
         t.name AS "treatmentName",
         d.name AS "doctorName",
         d.specialty AS "doctorSpecialty"
       FROM updated u
       JOIN treatments t ON t.id = u.treatment_id
       JOIN doctors d ON d.id = u.doctor_id`,
      [req.params.id, req.user.id]
    );
    if (result.rowCount === 0) {
      return res.status(404).json({ error: 'Appointment not found.' });
    }
    res.json(result.rows[0]);
  } catch (err) {
    next(err);
  }
});

export default router;
