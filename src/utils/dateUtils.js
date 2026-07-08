// Hospital operating rules: weekdays only, 8 AM - 5 PM.
export const HOSPITAL_OPEN_HOUR = 8;
export const HOSPITAL_CLOSE_HOUR = 17;
export const SLOT_STEP_MINUTES = 30;

export function isWeekday(date) {
  const day = date.getDay();
  return day !== 0 && day !== 6;
}

export function toDateKey(date) {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

export function formatDateLabel(date) {
  return date.toLocaleDateString('en-US', {
    weekday: 'short',
    month: 'short',
    day: 'numeric',
  });
}

export function formatTimeLabel(hour, minute) {
  const period = hour < 12 ? 'AM' : 'PM';
  const hour12 = hour % 12 === 0 ? 12 : hour % 12;
  return `${hour12}:${String(minute).padStart(2, '0')} ${period}`;
}

// Returns the next `count` upcoming weekdays (including today if it's still a weekday).
export function getUpcomingWeekdays(count = 14) {
  const days = [];
  const cursor = new Date();
  cursor.setHours(0, 0, 0, 0);

  while (days.length < count) {
    if (isWeekday(cursor)) {
      days.push(new Date(cursor));
    }
    cursor.setDate(cursor.getDate() + 1);
  }
  return days;
}

// Generates bookable time slots for a given duration, respecting hospital hours.
export function generateTimeSlots(durationMinutes) {
  const slots = [];
  let totalMinutes = HOSPITAL_OPEN_HOUR * 60;
  const closeMinutes = HOSPITAL_CLOSE_HOUR * 60;

  while (totalMinutes + durationMinutes <= closeMinutes) {
    const hour = Math.floor(totalMinutes / 60);
    const minute = totalMinutes % 60;
    slots.push({
      time: `${String(hour).padStart(2, '0')}:${String(minute).padStart(2, '0')}`,
      label: formatTimeLabel(hour, minute),
    });
    totalMinutes += SLOT_STEP_MINUTES;
  }
  return slots;
}

// True if the given date+time slot is still in the future.
export function isSlotInFuture(dateKey, time) {
  const [hour, minute] = time.split(':').map(Number);
  const slotDate = new Date(`${dateKey}T00:00:00`);
  slotDate.setHours(hour, minute, 0, 0);
  return slotDate.getTime() > Date.now();
}
