import { useEffect, useMemo, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { fetchTreatment, fetchDoctorsForTreatment, fetchBookedSlots } from '../api/client';
import { getTreatmentPresentation } from '../data/treatmentPresentation';
import { useAppointments } from '../context/AppointmentsContext';
import {
  generateTimeSlots,
  getUpcomingWeekdays,
  isSlotInFuture,
  formatDateLabel,
  formatTimeLabel,
} from '../utils/dateUtils';
import DoctorList from '../components/DoctorList';
import DateStrip from '../components/DateStrip';
import TimeSlotGrid from '../components/TimeSlotGrid';
import PatientForm from '../components/PatientForm';

function BookAppointment() {
  const { treatmentId } = useParams();
  const navigate = useNavigate();
  const { bookAppointment } = useAppointments();

  const [treatment, setTreatment] = useState(null);
  const [treatmentNotFound, setTreatmentNotFound] = useState(false);
  const [doctors, setDoctors] = useState([]);
  const [loading, setLoading] = useState(true);
  const upcomingWeekdays = useMemo(() => getUpcomingWeekdays(14), []);

  const [selectedDoctorId, setSelectedDoctorId] = useState(null);
  const [selectedDateKey, setSelectedDateKey] = useState(null);
  const [selectedTime, setSelectedTime] = useState(null);
  const [bookedTimes, setBookedTimes] = useState(new Set());
  const [confirmedAppointment, setConfirmedAppointment] = useState(null);
  const [bookingError, setBookingError] = useState(null);
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    setLoading(true);
    setTreatmentNotFound(false);
    Promise.all([fetchTreatment(treatmentId), fetchDoctorsForTreatment(treatmentId)])
      .then(([treatmentData, doctorsData]) => {
        setTreatment(treatmentData);
        setDoctors(doctorsData);
      })
      .catch(() => setTreatmentNotFound(true))
      .finally(() => setLoading(false));
  }, [treatmentId]);

  useEffect(() => {
    if (!selectedDoctorId || !selectedDateKey) {
      setBookedTimes(new Set());
      return;
    }
    let cancelled = false;
    fetchBookedSlots(selectedDoctorId, selectedDateKey)
      .then((times) => {
        if (!cancelled) setBookedTimes(new Set(times));
      })
      .catch(() => {
        if (!cancelled) setBookedTimes(new Set());
      });
    return () => {
      cancelled = true;
    };
  }, [selectedDoctorId, selectedDateKey]);

  const allSlots = useMemo(
    () => generateTimeSlots(treatment?.durationMinutes ?? 30),
    [treatment]
  );

  const visibleSlots = useMemo(() => {
    if (!selectedDateKey) return [];
    return allSlots.filter((slot) => isSlotInFuture(selectedDateKey, slot.time));
  }, [allSlots, selectedDateKey]);

  function handleSelectDoctor(doctorId) {
    setSelectedDoctorId(doctorId);
    setSelectedDateKey(null);
    setSelectedTime(null);
  }

  function handleSelectDate(dateKey) {
    setSelectedDateKey(dateKey);
    setSelectedTime(null);
  }

  async function handleConfirm(patient) {
    setBookingError(null);
    setSubmitting(true);
    try {
      const appointment = await bookAppointment({
        treatmentId: treatment.id,
        doctorId: selectedDoctorId,
        dateKey: selectedDateKey,
        time: selectedTime,
        patientName: patient.name.trim(),
        patientPhone: patient.phone.trim(),
        patientEmail: patient.email.trim(),
        notes: patient.notes.trim(),
      });
      setConfirmedAppointment(appointment);
    } catch (err) {
      setBookingError(err.message);
      setSelectedTime(null);
    } finally {
      setSubmitting(false);
    }
  }

  if (loading) {
    return <p className="muted">Loading treatment&hellip;</p>;
  }

  if (treatmentNotFound || !treatment) {
    return (
      <div className="empty-state">
        <h1>Treatment not found</h1>
        <Link to="/" className="primary-btn">
          Back to treatments
        </Link>
      </div>
    );
  }

  const { icon, color } = getTreatmentPresentation(treatment.id);

  if (confirmedAppointment) {
    const doctor = doctors.find((d) => d.id === confirmedAppointment.doctorId);
    const [hour, minute] = confirmedAppointment.time.split(':').map(Number);
    const [year, month, day] = confirmedAppointment.dateKey.split('-').map(Number);
    return (
      <div className="confirmation">
        <span className="confirmation-check">✓</span>
        <h1>Appointment confirmed</h1>
        <div className="confirmation-card">
          <p>
            <strong>{treatment.name}</strong> with {doctor?.name}
          </p>
          <p>
            {formatDateLabel(new Date(year, month - 1, day))} at{' '}
            {formatTimeLabel(hour, minute)}
          </p>
          <p>Patient: {confirmedAppointment.patientName}</p>
        </div>
        <div className="confirmation-actions">
          <button type="button" className="primary-btn" onClick={() => navigate('/my-appointments')}>
            View my appointments
          </button>
          <button type="button" className="secondary-btn" onClick={() => navigate('/')}>
            Book another treatment
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="booking-flow">
      <div className="booking-header">
        <Link to="/" className="back-link">
          &larr; All treatments
        </Link>
        <span className="treatment-icon large">{icon}</span>
        <h1>{treatment.name}</h1>
        <p>{treatment.description}</p>
        <span
          className="duration-badge"
          style={{ '--accent-light': color.light, '--accent-dark': color.dark }}
        >
          {treatment.durationMinutes} min appointment
        </span>
      </div>

      <section className="booking-step">
        <h2>1. Choose a doctor</h2>
        {doctors.length === 0 ? (
          <p className="muted">No doctors currently offer this treatment.</p>
        ) : (
          <DoctorList
            doctors={doctors}
            selectedDoctorId={selectedDoctorId}
            onSelect={handleSelectDoctor}
            color={color}
          />
        )}
      </section>

      {selectedDoctorId && (
        <section className="booking-step">
          <h2>2. Choose a date</h2>
          <p className="muted">Weekdays only, 8:00 AM &ndash; 5:00 PM.</p>
          <DateStrip
            dates={upcomingWeekdays}
            selectedDateKey={selectedDateKey}
            onSelect={handleSelectDate}
          />
        </section>
      )}

      {selectedDoctorId && selectedDateKey && (
        <section className="booking-step">
          <h2>3. Choose a time</h2>
          <TimeSlotGrid
            slots={visibleSlots}
            selectedTime={selectedTime}
            bookedTimes={bookedTimes}
            onSelect={setSelectedTime}
          />
        </section>
      )}

      {selectedDoctorId && selectedDateKey && selectedTime && (
        <section className="booking-step">
          <h2>4. Your details</h2>
          {bookingError && <p className="field-error">{bookingError}</p>}
          <PatientForm
            onSubmit={handleConfirm}
            submitLabel={submitting ? 'Booking…' : 'Confirm Booking'}
            disabled={submitting}
          />
        </section>
      )}
    </div>
  );
}

export default BookAppointment;
