import { formatDateLabel, toDateKey } from '../utils/dateUtils';

function DateStrip({ dates, selectedDateKey, onSelect }) {
  return (
    <div className="date-strip">
      {dates.map((date) => {
        const dateKey = toDateKey(date);
        return (
          <button
            key={dateKey}
            type="button"
            className={`date-chip ${selectedDateKey === dateKey ? 'selected' : ''}`}
            onClick={() => onSelect(dateKey)}
          >
            {formatDateLabel(date)}
          </button>
        );
      })}
    </div>
  );
}

export default DateStrip;
