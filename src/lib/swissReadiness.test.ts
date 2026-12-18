import { describe, expect, it, vi } from 'vitest';
const insert = vi.hoisted(() => vi.fn());
vi.mock('@/integrations/supabase/client', () => ({ supabase: { from: vi.fn(() => ({ insert })), functions: { invoke: vi.fn() } } }));
import { SWISS_APPLICATIONS_ENABLED, SWISS_POLICY } from './swissProgram';
import { swissRegistrationReady, swissAssessmentsReady } from './swissReadiness';
import { submitSwissRequest } from './swissRequests';
import { gaEvent, gaPageView } from './analytics';
import { captureAttribution, getAttribution } from './attribution';
import { track } from './tracking';
import { supabase } from '@/integrations/supabase/client';
describe('Swiss launch enforcement', () => {
 it('keeps registration closed without privacy evidence', () => { expect(swissRegistrationReady).toBe(false); expect(SWISS_APPLICATIONS_ENABLED).toBe(false); });
 it('keeps employee collection closed without assessment evidence', () => { expect(swissAssessmentsReady).toBe(false); expect(SWISS_POLICY.employeeCollectionEnabled).toBe(false); });
 it('blocks submission at the adapter, not only the button', async () => { await expect(submitSwissRequest({})).rejects.toThrow('Swiss registration is closed'); expect(insert).not.toHaveBeenCalled(); });
 it('does not read or persist attribution on Swiss pages', () => { window.history.replaceState({}, '', '/suisse'); sessionStorage.clear(); expect(captureAttribution()).toEqual({}); expect(getAttribution()).toEqual({}); expect(sessionStorage.length).toBe(0); });
 it('blocks shared Google and application tracking on Swiss pages', async () => { window.history.replaceState({}, '', '/schweiz'); window.gtag = vi.fn(); gaEvent('share_click'); gaPageView('/schweiz'); await track({ type: 'click', payload: { link_type: 'platform' } }); expect(window.gtag).not.toHaveBeenCalled(); expect(supabase.functions.invoke).not.toHaveBeenCalled(); });
 it('does not report a Swiss destination from a Brazilian page', () => { window.history.replaceState({}, '', '/trabalho'); window.gtag = vi.fn(); gaPageView('/suisse'); expect(window.gtag).not.toHaveBeenCalled(); });
});
