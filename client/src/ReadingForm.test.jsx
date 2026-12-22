import { cleanup, fireEvent, render, screen, waitFor } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { ReadingForm } from './ReadingForm.jsx';
import { apiRequest } from './api.js';

vi.mock('./api.js', () => ({ apiRequest: vi.fn() }));

describe('ReadingForm', () => {
  beforeEach(() => vi.clearAllMocks());
  afterEach(() => cleanup());

  it('shows the required-value message before submitting', () => {
    render(<ReadingForm date="2026-10-15" onSaved={() => {}} onCancel={() => {}} />);
    fireEvent.click(screen.getByRole('button', { name: 'Save reading' }));
    expect(screen.getByRole('alert')).toHaveTextContent('Please enter a glucose value.');
    expect(apiRequest).not.toHaveBeenCalled();
  });

  it('renders a server validation error', async () => {
    apiRequest.mockRejectedValueOnce(new Error('You already have an After lunch reading for this date.'));
    render(<ReadingForm date="2026-10-15" onSaved={() => {}} onCancel={() => {}} />);
    fireEvent.change(screen.getByLabelText('Glucose value'), { target: { value: '120' } });
    fireEvent.click(screen.getByRole('button', { name: 'Save reading' }));
    await waitFor(() => expect(screen.getByRole('alert')).toHaveTextContent('You already have an After lunch reading for this date.'));
  });
});
