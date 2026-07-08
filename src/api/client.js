const BASE = '/api';

async function request(path, options = {}) {
  const res = await fetch(`${BASE}${path}`, {
    headers: { 'Content-Type': 'application/json' },
    ...options,
  });
  if (!res.ok) {
    const body = await res.json().catch(() => ({}));
    throw new Error(body.error || `Request failed (${res.status})`);
  }
  if (res.status === 204) return null;
  return res.json();
}

export function fetchTreatments() {
  return request('/treatments');
}

export function fetchTreatment(id) {
  return request(`/treatments/${id}`);
}

export function fetchDoctorsForTreatment(treatmentId) {
  return request(`/treatments/${treatmentId}/doctors`);
}

export function fetchBookedSlots(doctorId, dateKey) {
  return request(`/doctors/${doctorId}/booked-slots?date=${dateKey}`);
}

export function fetchAppointments() {
  return request('/appointments');
}

export function createAppointment(payload) {
  return request('/appointments', {
    method: 'POST',
    body: JSON.stringify(payload),
  });
}

export function cancelAppointmentRequest(id) {
  return request(`/appointments/${id}/cancel`, { method: 'PATCH' });
}
