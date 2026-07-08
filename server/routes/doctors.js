import { Router } from 'express';
import { pool } from '../db.js';

const router = Router();

router.get('/:id/booked-slots', async (req, res, next) => {
  const { date } = req.query;
  if (!date) {
    return res.status(400).json({ error: 'date query param is required' });
  }
  try {
    const result = await pool.query(
      `SELECT time FROM appointments
       WHERE doctor_id = $1 AND date_key = $2 AND status <> 'cancelled'`,
      [req.params.id, date]
    );
    res.json(result.rows.map((row) => row.time));
  } catch (err) {
    next(err);
  }
});

export default router;
