import { useEffect, useRef, useState } from "react";

function today() {
  return new Date().toISOString().slice(0, 10);
}

function formatDate(value) {
  return new Intl.DateTimeFormat("en", {
    month: "short",
    day: "numeric",
    year: "numeric",
  }).format(new Date(`${value}T00:00:00`));
}

function shiftDate(value, amount) {
  const date = new Date(`${value}T00:00:00`);
  date.setDate(date.getDate() + amount);
  return date.toISOString().slice(0, 10);
}

export function DatePicker({
  value,
  onChange,
  compact = false,
  markedDates = [],
}) {
  const [open, setOpen] = useState(false);
  const [viewDate, setViewDate] = useState(() => new Date(`${value}T00:00:00`));
  const pickerRef = useRef(null);

  useEffect(() => setViewDate(new Date(`${value}T00:00:00`)), [value]);
  useEffect(() => {
    function closeOnOutside(event) {
      if (!pickerRef.current) return;

      // Use the composed event path as well as contains() so this remains
      // reliable when the picker is rendered inside a modal or portal.
      const path =
        typeof event.composedPath === "function" ? event.composedPath() : [];
      const clickedInside = path.length
        ? path.includes(pickerRef.current)
        : pickerRef.current.contains(event.target);

      if (!clickedInside) setOpen(false);
    }
    function closeOnEscape(event) {
      if (event.key === "Escape") setOpen(false);
    }
    document.addEventListener("pointerdown", closeOnOutside, true);
    document.addEventListener("keydown", closeOnEscape);
    return () => {
      document.removeEventListener("pointerdown", closeOnOutside, true);
      document.removeEventListener("keydown", closeOnEscape);
    };
  }, []);

  const year = viewDate.getFullYear();
  const month = viewDate.getMonth();
  const firstDay = new Date(year, month, 1).getDay();
  const daysInMonth = new Date(year, month + 1, 0).getDate();
  const days = Array.from({ length: firstDay + daysInMonth }, (_, index) =>
    index < firstDay ? null : index - firstDay + 1,
  );
  const monthName = new Intl.DateTimeFormat("en", {
    month: "long",
    year: "numeric",
  }).format(viewDate);
  const selectDay = (day) => {
    if (!day) return;
    const selected = `${year}-${String(month + 1).padStart(2, "0")}-${String(day).padStart(2, "0")}`;
    if (selected <= today()) {
      onChange(selected);
      setOpen(false);
    }
  };

  const calendar = open && (
    <div className="date-popover" role="dialog" aria-label="Choose a date">
      <div className="calendar-top">
        <button
          type="button"
          onClick={() => setViewDate(new Date(year, month - 1, 1))}
          aria-label="Previous month"
        >
          ‹
        </button>
        <strong>{monthName}</strong>
        <button
          type="button"
          onClick={() => setViewDate(new Date(year, month + 1, 1))}
          aria-label="Next month"
        >
          ›
        </button>
      </div>
      <div className="calendar-weekdays">
        {["S", "M", "T", "W", "T", "F", "S"].map((day, index) => (
          <span key={`${day}-${index}`}>{day}</span>
        ))}
      </div>
      <div className="calendar-days">
        {days.map((day, index) => {
          const selected =
            day &&
            `${year}-${String(month + 1).padStart(2, "0")}-${String(day).padStart(2, "0")}`;
          const disabled = selected > today();
          const hasReading = selected && markedDates.includes(selected);
          return (
            <button
              type="button"
              key={`${year}-${month}-${index}`}
              className={`${selected === value ? "selected" : ""} ${selected === today() ? "today" : ""} ${hasReading ? "has-reading" : ""}`}
              disabled={!day || disabled}
              onClick={() => selectDay(day)}
            >
              {day}
            </button>
          );
        })}
      </div>
      <div className="calendar-legend">
        <span>
          <i /> Reading logged
        </span>
      </div>
      <button
        type="button"
        className="calendar-today"
        onClick={() => {
          onChange(today());
          setOpen(false);
        }}
      >
        Jump to today
      </button>
    </div>
  );

  if (compact)
    return (
      <div className="calendar-field" ref={pickerRef}>
        <button
          type="button"
          className={`date-trigger compact ${open ? "open" : ""}`}
          onClick={() => setOpen((current) => !current)}
          aria-label="Reading date"
          aria-expanded={open}
          aria-haspopup="dialog"
        >
          <span className="date-icon">◷</span>
          <span className="date-copy">
            <small>Selected date</small>
            <strong>{formatDate(value)}</strong>
          </span>
          <span className="date-chevron">⌄</span>
        </button>
        {calendar}
      </div>
    );

  return (
    <div className="date-picker-control" ref={pickerRef}>
      <button
        type="button"
        onClick={() => onChange(shiftDate(value, -1))}
        aria-label="Previous day"
      >
        ‹
      </button>
      <button
        type="button"
        className={`date-trigger ${open ? "open" : ""}`}
        onClick={() => setOpen((current) => !current)}
        aria-expanded={open}
        aria-haspopup="dialog"
      >
        <span className="date-icon">◷</span>
        <span className="date-copy">
          <small>Viewing date</small>
          <strong>{formatDate(value)}</strong>
        </span>
      </button>
      <button
        type="button"
        onClick={() => onChange(shiftDate(value, 1))}
        aria-label="Next day"
        disabled={value >= today()}
      >
        ›
      </button>
      <button
        type="button"
        className="today-button"
        onClick={() => onChange(today())}
      >
        Today
      </button>
      {calendar}
    </div>
  );
}
