import { Router } from 'express';
import { pool } from '../db.js';

const router = Router();

router.get('/', async (req, res, next) => {
  try {
    const result = await pool.query(`
      SELECT
        t.id,
        t.name,
        t.description,
        t.duration_minutes AS "durationMinutes",
        COUNT(dt.doctor_id)::int AS "doctorCount"
      FROM treatments t
      LEFT JOIN doctor_treatments dt ON dt.treatment_id = t.id
      GROUP BY t.id
      ORDER BY t.id
    `);
    res.json(result.rows);
  } catch (err) {
    next(err);
  }
});

router.get('/:id', async (req, res, next) => {
  try {
    const result = await pool.query(
      `SELECT id, name, description, duration_minutes AS "durationMinutes"
       FROM treatments
       WHERE id = $1`,
      [req.params.id]
    );
    if (result.rowCount === 0) {
      return res.status(404).json({ error: 'Treatment not found.' });
    }
    res.json(result.rows[0]);
  } catch (err) {
    next(err);
  }
});

router.get('/:id/doctors', async (req, res, next) => {
  try {
    const result = await pool.query(
      `SELECT d.id, d.name, d.specialty
       FROM doctors d
       JOIN doctor_treatments dt ON dt.doctor_id = d.id
       WHERE dt.treatment_id = $1
       ORDER BY d.id`,
      [req.params.id]
    );
    res.json(result.rows);
  } catch (err) {
    next(err);
  }
});

export default router;
