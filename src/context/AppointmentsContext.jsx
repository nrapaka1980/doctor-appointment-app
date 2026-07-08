import { createContext, useContext, useEffect, useState } from 'react';
import { fetchAppointments, createAppointment, cancelAppointmentRequest } from '../api/client';
import { useSession } from '../auth/client';

const AppointmentsContext = createContext(null);

export function AppointmentsProvider({ children }) {
  const { data: session } = useSession();
  const [appointments, setAppointments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    if (!session) {
      setAppointments([]);
      setLoading(false);
      return;
    }
    setLoading(true);
    fetchAppointments()
      .then(setAppointments)
      .catch((err) => setError(err.message))
      .finally(() => setLoading(false));
  }, [session]);

  async function bookAppointment(details) {
    const appointment = await createAppointment(details);
    setAppointments((prev) => [...prev, appointment]);
    return appointment;
  }

  async function cancelAppointment(id) {
    const updated = await cancelAppointmentRequest(id);
    // The cancel endpoint only returns appointment-table columns (no joined
    // treatment/doctor names), so merge onto the existing entry instead of
    // replacing it wholesale.
    setAppointments((prev) =>
      prev.map((appt) => (appt.id === id ? { ...appt, ...updated } : appt))
    );
  }

  return (
    <AppointmentsContext.Provider
      value={{ appointments, loading, error, bookAppointment, cancelAppointment }}
    >
      {children}
    </AppointmentsContext.Provider>
  );
}

export function useAppointments() {
  const ctx = useContext(AppointmentsContext);
  if (!ctx) {
    throw new Error('useAppointments must be used within an AppointmentsProvider');
  }
  return ctx;
}
