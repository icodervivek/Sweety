import { AppError } from './errors.js';
import { assertNotFuture, isDateString } from './dates.js';

export const SLOT_LABELS = {
  MORNING: 'Morning (fasting)',
  AFTER_BREAKFAST: 'After breakfast',
  AFTER_LUNCH: 'After lunch',
  AFTER_DINNER: 'After dinner'
};

export const SLOTS = Object.keys(SLOT_LABELS);

export function validateReadingInput(input, existing = {}) {
  const value = input.value ?? existing.value;
  if (value === undefined || value === null || value === '') {
    throw new AppError(400, 'Please enter a glucose value.');
  }
  const numericValue = Number(value);
  if (!Number.isInteger(numericValue) || numericValue < 40 || numericValue > 600) {
    throw new AppError(400, 'Value must be between 40 and 600 mg/dl.');
  }

  const date = input.date ?? existing.date;
  if (!isDateString(date)) throw new AppError(400, 'Please enter a valid date in YYYY-MM-DD format.');
  assertNotFuture(date);

  const slot = input.slot ?? existing.slot;
  if (!SLOTS.includes(slot)) throw new AppError(400, 'Please select a valid time slot.');
  return { value: numericValue, date, slot };
}

export function normalizeEmail(email) {
  if (typeof email !== 'string' || !email.trim() || !email.includes('@')) {
    throw new AppError(400, 'Please enter a valid email address.');
  }
  return email.trim().toLowerCase();
}

export function validateRegistration(input) {
  const name = typeof input.name === 'string' ? input.name.trim() : '';
  if (!name) throw new AppError(400, 'Please enter your name.');
  if (typeof input.password !== 'string' || input.password.length < 8) {
    throw new AppError(400, 'Password must be at least 8 characters.');
  }
  return { name, email: normalizeEmail(input.email), password: input.password };
}
