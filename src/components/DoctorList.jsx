function DoctorList({ doctors, selectedDoctorId, onSelect, color }) {
  return (
    <div className="doctor-grid">
      {doctors.map((doctor) => (
        <button
          key={doctor.id}
          type="button"
          className={`doctor-card ${selectedDoctorId === doctor.id ? 'selected' : ''}`}
          onClick={() => onSelect(doctor.id)}
        >
          <span
            className="doctor-avatar"
            style={{ '--accent-light': color.light, '--accent-dark': color.dark }}
          >
            {doctor.name
              .replace('Dr. ', '')
              .split(' ')
              .map((part) => part[0])
              .slice(0, 2)
              .join('')}
          </span>
          <span className="doctor-name">{doctor.name}</span>
          <span className="doctor-specialty">{doctor.specialty}</span>
        </button>
      ))}
    </div>
  );
}

export default DoctorList;
