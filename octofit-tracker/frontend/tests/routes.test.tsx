import '@testing-library/jest-dom/vitest';
import { cleanup, render, screen, waitFor } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { afterEach, expect, it, vi } from 'vitest';
import App from '../src/App.js';

afterEach(() => {
  cleanup();
  vi.unstubAllGlobals();
});

it.each([
  ['/activities', '/api/activities', 'activities'],
  ['/teams', '/api/teams', 'teams'],
  ['/leaderboard', '/api/leaderboard', 'leaderboard'],
  ['/workouts', '/api/workouts/suggestions/mona%40example.com', 'suggestions'],
])('loads %s through its API endpoint', async (route, endpoint, key) => {
  const fetchMock = vi.fn(async () => new Response(JSON.stringify({ [key]: [] }), { status: 200 }));
  vi.stubGlobal('fetch', fetchMock);
  render(<MemoryRouter initialEntries={[route]}><App /></MemoryRouter>);
  await waitFor(() => expect(fetchMock).toHaveBeenCalledWith(endpoint));
  await waitFor(() => expect(screen.queryByRole('status')).not.toBeInTheDocument());
});

it('announces malformed API responses', async () => {
  vi.stubGlobal('fetch', vi.fn(async () => new Response('{}', { status: 200 })));
  render(<MemoryRouter initialEntries={['/activities']}><App /></MemoryRouter>);
  expect(await screen.findByRole('alert')).toHaveTextContent(/unable to load activities/i);
});
