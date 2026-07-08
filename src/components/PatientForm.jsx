import { useState } from 'react';

const initialForm = { name: '', phone: '', email: '', notes: '' };

function PatientForm({ onSubmit, submitLabel = 'Confirm Booking', disabled = false }) {
  const [form, setForm] = useState(initialForm);
  const [errors, setErrors] = useState({});

  function validate() {
    const next = {};
    if (!form.name.trim()) next.name = 'Name is required';
    if (!/^[0-9+\-\s]{7,15}$/.test(form.phone.trim())) {
      next.phone = 'Enter a valid phone number';
    }
    if (form.email.trim() && !/^\S+@\S+\.\S+$/.test(form.email.trim())) {
      next.email = 'Enter a valid email';
    }
    return next;
  }

  function handleChange(field, value) {
    setForm((prev) => ({ ...prev, [field]: value }));
  }

  function handleSubmit(e) {
    e.preventDefault();
    const validationErrors = validate();
    setErrors(validationErrors);
    if (Object.keys(validationErrors).length === 0) {
      onSubmit(form);
    }
  }

  return (
    <form className="patient-form" onSubmit={handleSubmit} noValidate>
      <div className="form-row">
        <label htmlFor="patient-name">Full name</label>
        <input
          id="patient-name"
          type="text"
          value={form.name}
          onChange={(e) => handleChange('name', e.target.value)}
          placeholder="Jane Doe"
        />
        {errors.name && <span className="field-error">{errors.name}</span>}
      </div>

      <div className="form-row">
        <label htmlFor="patient-phone">Phone number</label>
        <input
          id="patient-phone"
          type="tel"
          value={form.phone}
          onChange={(e) => handleChange('phone', e.target.value)}
          placeholder="(555) 123-4567"
        />
        {errors.phone && <span className="field-error">{errors.phone}</span>}
      </div>

      <div className="form-row">
        <label htmlFor="patient-email">Email (optional)</label>
        <input
          id="patient-email"
          type="email"
          value={form.email}
          onChange={(e) => handleChange('email', e.target.value)}
          placeholder="jane@example.com"
        />
        {errors.email && <span className="field-error">{errors.email}</span>}
      </div>

      <div className="form-row">
        <label htmlFor="patient-notes">Notes for the doctor (optional)</label>
        <textarea
          id="patient-notes"
          rows={3}
          value={form.notes}
          onChange={(e) => handleChange('notes', e.target.value)}
          placeholder="Any symptoms or context you'd like to share"
        />
      </div>

      <button type="submit" className="primary-btn" disabled={disabled}>
        {submitLabel}
      </button>
    </form>
  );
}

export default PatientForm;
