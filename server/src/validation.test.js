import { describe, expect, it } from 'vitest';
import { validateReadingInput } from './validation.js';

describe('reading validation', () => {
  const valid = { date: '2026-10-15', slot: 'AFTER_LUNCH', value: 120 };

  it('requires a glucose value', () => {
    expect(() => validateReadingInput({ ...valid, value: '' })).toThrow('Please enter a glucose value.');
  });

  it('requires an integer between 40 and 600', () => {
    expect(() => validateReadingInput({ ...valid, value: 39 })).toThrow('Value must be between 40 and 600 mg/dl.');
    expect(() => validateReadingInput({ ...valid, value: 600.5 })).toThrow('Value must be between 40 and 600 mg/dl.');
    expect(() => validateReadingInput({ ...valid, value: 601 })).toThrow('Value must be between 40 and 600 mg/dl.');
  });

  it('rejects future dates', () => {
    const future = new Date();
    future.setUTCDate(future.getUTCDate() + 1);
    const date = future.toISOString().slice(0, 10);
    expect(() => validateReadingInput({ ...valid, date })).toThrow('Date cannot be in the future.');
  });
});
