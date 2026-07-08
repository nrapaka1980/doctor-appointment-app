import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { fetchTreatments } from '../api/client';
import { getTreatmentPresentation } from '../data/treatmentPresentation';

function Home() {
  const navigate = useNavigate();
  const [treatments, setTreatments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    fetchTreatments()
      .then(setTreatments)
      .catch((err) => setError(err.message))
      .finally(() => setLoading(false));
  }, []);

  return (
    <div>
      <section className="hero">
        <span className="hero-eyebrow">Sunrise Health Clinic</span>
        <h1>Book a doctor's appointment</h1>
        <p>
          Choose a treatment to get started. Appointments are available weekdays,
          8:00 AM &ndash; 5:00 PM.
        </p>
      </section>

      {loading && <p className="muted">Loading treatments&hellip;</p>}
      {error && <p className="field-error">{error}</p>}

      <div className="treatment-grid">
        {treatments.map((treatment) => {
          const { icon, color } = getTreatmentPresentation(treatment.id);
          return (
            <button
              key={treatment.id}
              type="button"
              className="treatment-card"
              style={{ '--accent-light': color.light, '--accent-dark': color.dark }}
              onClick={() => navigate(`/book/${treatment.id}`)}
            >
              <span className="treatment-icon">{icon}</span>
              <h2>{treatment.name}</h2>
              <p>{treatment.description}</p>
              <div className="treatment-meta">
                <span>{treatment.durationMinutes} min</span>
                <span>
                  {treatment.doctorCount} doctor{treatment.doctorCount === 1 ? '' : 's'} available
                </span>
              </div>
            </button>
          );
        })}
      </div>
    </div>
  );
}

export default Home;
