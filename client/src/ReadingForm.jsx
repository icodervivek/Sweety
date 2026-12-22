import { useEffect, useState } from 'react';
import { apiRequest } from './api.js';
import { DatePicker } from './DatePicker.jsx';

export const slotOptions = [
  ['MORNING', 'Morning (fasting)'],
  ['AFTER_BREAKFAST', 'After breakfast'],
  ['AFTER_LUNCH', 'After lunch'],
  ['AFTER_DINNER', 'After dinner']
];

function today() {
  return new Date().toISOString().slice(0, 10);
}

export function ReadingForm({ date, editing, onSaved, onCancel, markedDates = [] }) {
  const [value, setValue] = useState(editing?.value ?? '');
  const [readingDate, setReadingDate] = useState(editing?.date ?? date);
  const [slot, setSlot] = useState(editing?.slot ?? 'MORNING');
  const [error, setError] = useState('');
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    setValue(editing?.value ?? '');
    setReadingDate(editing?.date ?? date);
    setSlot(editing?.slot ?? 'MORNING');
    setError('');
  }, [editing, date]);

  async function submit(event) {
    event.preventDefault();
    setError('');
    if (value === '') return setError('Please enter a glucose value.');
    const numeric = Number(value);
    if (!Number.isInteger(numeric) || numeric < 40 || numeric > 600) return setError('Value must be between 40 and 600 mg/dl.');
    if (readingDate > today()) return setError('Date cannot be in the future.');
    setSaving(true);
    try {
      const body = { value: numeric, date: readingDate, slot };
      await apiRequest(editing ? `/readings/${editing.id}` : '/readings', { method: editing ? 'PATCH' : 'POST', body: JSON.stringify(body) });
      onSaved(readingDate);
      if (!editing) {
        setValue('');
        setSlot('MORNING');
      }
    } catch (requestError) {
      setError(requestError.message);
    } finally {
      setSaving(false);
    }
  }

  return (
    <form className="reading-form" onSubmit={submit} noValidate>
      <div className="form-heading"><h2>{editing ? 'Edit reading' : 'Add a reading'}</h2>{editing && <button type="button" className="link-button" onClick={onCancel}>Cancel</button>}</div>
      <label>Date<DatePicker value={readingDate} onChange={setReadingDate} compact markedDates={markedDates} /></label>
      <label>Time slot<select aria-label="Time slot" value={slot} onChange={(event) => setSlot(event.target.value)}>{slotOptions.map(([key, label]) => <option key={key} value={key}>{label}</option>)}</select></label>
      <label>Glucose value (mg/dl)<input aria-label="Glucose value" type="number" min="40" max="600" step="1" value={value} onChange={(event) => setValue(event.target.value)} placeholder="e.g. 110" /></label>
      {error && <p className="error" role="alert">{error}</p>}
      <button className="primary-button" disabled={saving}>{saving ? 'Saving...' : editing ? 'Save changes' : 'Save reading'}</button>
    </form>
  );
}
