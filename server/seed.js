import { pool } from './db.js';

const treatments = [
  { id: 't1', name: 'General Checkup', description: 'Routine health screening and consultation.', durationMinutes: 30 },
  { id: 't2', name: 'Dental Care', description: 'Cleaning, fillings, and general dental consultation.', durationMinutes: 45 },
  { id: 't3', name: 'Eye Care', description: 'Vision testing and eye health consultation.', durationMinutes: 30 },
  { id: 't4', name: 'Cardiology Consultation', description: 'Heart health assessment and consultation.', durationMinutes: 60 },
  { id: 't5', name: 'Dermatology', description: 'Skin, hair, and nail condition consultation.', durationMinutes: 30 },
  { id: 't6', name: 'Physiotherapy', description: 'Rehabilitation and physical therapy session.', durationMinutes: 45 },
  { id: 't7', name: 'Orthopedic Consultation', description: 'Bone, joint, and muscle related consultation.', durationMinutes: 45 },
  { id: 't8', name: 'Pediatrics', description: 'Health consultation for infants and children.', durationMinutes: 30 },
];

const doctors = [
  { id: 'd1', name: 'Dr. Ananya Rao', specialty: 'General Physician', treatmentIds: ['t1'] },
  { id: 'd2', name: 'Dr. Ravi Kumar', specialty: 'Dentist', treatmentIds: ['t2'] },
  { id: 'd3', name: 'Dr. Meera Nair', specialty: 'Ophthalmologist', treatmentIds: ['t3'] },
  { id: 'd4', name: 'Dr. Arjun Mehta', specialty: 'Cardiologist', treatmentIds: ['t4'] },
  { id: 'd5', name: 'Dr. Priya Sharma', specialty: 'Dermatologist', treatmentIds: ['t5'] },
  { id: 'd6', name: 'Dr. Sanjay Gupta', specialty: 'Physiotherapist', treatmentIds: ['t6'] },
  { id: 'd7', name: 'Dr. Neha Verma', specialty: 'Orthopedic Surgeon', treatmentIds: ['t7'] },
  { id: 'd8', name: 'Dr. Kiran Das', specialty: 'Pediatrician', treatmentIds: ['t8'] },
  { id: 'd9', name: 'Dr. Ananya Rao (Evening)', specialty: 'General Physician', treatmentIds: ['t1', 't8'] },
];

async function seed() {
  for (const t of treatments) {
    await pool.query(
      `INSERT INTO treatments (id, name, description, duration_minutes)
       VALUES ($1, $2, $3, $4)
       ON CONFLICT (id) DO UPDATE SET name = $2, description = $3, duration_minutes = $4`,
      [t.id, t.name, t.description, t.durationMinutes]
    );
  }

  for (const d of doctors) {
    await pool.query(
      `INSERT INTO doctors (id, name, specialty)
       VALUES ($1, $2, $3)
       ON CONFLICT (id) DO UPDATE SET name = $2, specialty = $3`,
      [d.id, d.name, d.specialty]
    );
    for (const treatmentId of d.treatmentIds) {
      await pool.query(
        `INSERT INTO doctor_treatments (doctor_id, treatment_id)
         VALUES ($1, $2)
         ON CONFLICT DO NOTHING`,
        [d.id, treatmentId]
      );
    }
  }

  console.log(`Seed complete: ${treatments.length} treatments, ${doctors.length} doctors.`);
  await pool.end();
}

seed().catch((err) => {
  console.error('Seed failed:', err);
  process.exitCode = 1;
});
