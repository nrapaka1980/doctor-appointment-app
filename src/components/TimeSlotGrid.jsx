function TimeSlotGrid({ slots, selectedTime, bookedTimes, onSelect }) {
  if (slots.length === 0) {
    return <p className="muted">No slots available.</p>;
  }

  return (
    <div className="slot-grid">
      {slots.map((slot) => {
        const isBooked = bookedTimes.has(slot.time);
        return (
          <button
            key={slot.time}
            type="button"
            disabled={isBooked}
            className={`slot-chip ${selectedTime === slot.time ? 'selected' : ''} ${
              isBooked ? 'booked' : ''
            }`}
            onClick={() => onSelect(slot.time)}
          >
            {slot.label}
          </button>
        );
      })}
    </div>
  );
}

export default TimeSlotGrid;
