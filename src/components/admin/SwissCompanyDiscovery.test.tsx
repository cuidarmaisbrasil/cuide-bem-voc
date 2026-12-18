import { render, screen, fireEvent } from '@testing-library/react';
import { describe, it, expect, vi, beforeEach } from 'vitest';
import { SwissCompanyDiscovery } from './SwissCompanyDiscovery';
const { invoke } = vi.hoisted(() => ({ invoke: vi.fn() }));
vi.mock('@/integrations/supabase/client', () => ({ supabase: { functions: { invoke } } }));
beforeEach(() => { invoke.mockReset(); });
describe('Swiss company discovery', () => {
 it('searches in the chosen language and does not classify source pages as verified companies', async () => {
  invoke.mockResolvedValue({ data: { candidates: [{ title: 'Source page', url: 'https://example.ch/about', excerpt: 'Public source excerpt' }] }, error: null });
  render(<SwissCompanyDiscovery />);
  fireEvent.change(screen.getByLabelText('Sector'), { target: { value: 'Clinics' } });
  fireEvent.change(screen.getByLabelText('Search language'), { target: { value: 'fr' } });
  fireEvent.click(screen.getByRole('button', { name: 'Find Swiss companies' }));
  expect(await screen.findByText('Source page')).toBeInTheDocument();
  expect(invoke).toHaveBeenCalledExactlyOnceWith('swiss-company-discovery', { body: { sector: 'Clinics', language: 'fr' } });
  expect(screen.getByText('Location and employee count unverified · No marketing consent · Sending blocked')).toBeInTheDocument();
 });
 it('shows failed discovery without fake results', async () => {
  invoke.mockResolvedValue({ data: null, error: new Error('Search unavailable') });
  render(<SwissCompanyDiscovery />);
  fireEvent.change(screen.getByLabelText('Sector'), { target: { value: 'Clinics' } });
  fireEvent.click(screen.getByRole('button', { name: 'Find Swiss companies' }));
  expect(await screen.findByRole('alert')).toHaveTextContent('Search unavailable');
  expect(screen.queryByRole('link', { name: 'Review source' })).not.toBeInTheDocument();
 });
});
