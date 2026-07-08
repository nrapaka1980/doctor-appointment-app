import { Link } from 'react-router-dom';
import { useAppointments } from '../context/AppointmentsContext';
import { getTreatmentPresentation } from '../data/treatmentPresentation';
import { formatDateLabel, formatTimeLabel } from '../utils/dateUtils';

function toLabel(dateKey) {
  const [year, month, day] = dateKey.split('-').map(Number);
  return formatDateLabel(new Date(year, month - 1, day));
}

function MyAppointments() {
  const { appointments, loading, error, cancelAppointment } = useAppointments();

  const sorted = [...appointments].sort((a, b) => {
    if (a.dateKey === b.dateKey) return a.time.localeCompare(b.time);
    return a.dateKey.localeCompare(b.dateKey);
  });

  if (loading) {
    return <p className="muted">Loading appointments&hellip;</p>;
  }

  if (error) {
    return <p className="field-error">{error}</p>;
  }

  if (sorted.length === 0) {
    return (
      <div className="empty-state">
        <h1>My Appointments</h1>
        <p>You haven't booked any appointments yet.</p>
        <Link to="/" className="primary-btn">
          Browse treatments
        </Link>
      </div>
    );
  }

  return (
    <div>
      <h1>My Appointments</h1>
      <div className="appointment-list">
        {sorted.map((appt) => {
          const { icon, color } = getTreatmentPresentation(appt.treatmentId);
          const [hour, minute] = appt.time.split(':').map(Number);
          return (
            <div
              key={appt.id}
              className={`appointment-card ${appt.status === 'cancelled' ? 'cancelled' : ''}`}
            >
              <span
                className="treatment-icon"
                style={{ '--accent-light': color.light, '--accent-dark': color.dark }}
              >
                {icon}
              </span>
              <div className="appointment-main">
                <h3>{appt.treatmentName}</h3>
                <p>{appt.doctorName} &middot; {appt.doctorSpecialty}</p>
                <p className="appointment-when">
                  {toLabel(appt.dateKey)} at {formatTimeLabel(hour, minute)}
                </p>
                <p className="appointment-patient">
                  Patient: {appt.patientName} &middot; {appt.patientPhone}
                </p>
              </div>
              <div className="appointment-side">
                <span className={`status-badge ${appt.status}`}>{appt.status}</span>
                {appt.status !== 'cancelled' && (
                  <button
                    type="button"
                    className="secondary-btn"
                    onClick={() => cancelAppointment(appt.id)}
                  >
                    Cancel
                  </button>
                )}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}

export default MyAppointments;
