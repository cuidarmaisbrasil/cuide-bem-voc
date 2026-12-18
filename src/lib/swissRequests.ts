import { supabase } from '@/integrations/supabase/client';
import { SWISS_APPLICATIONS_ENABLED, swissApplicationSchema } from './swissProgram';
// Use the generated Swiss table types; keep activation checks in this adapter.
const database = supabase;
export type SwissRequest = { id: string; company_name: string; contact_name: string; email: string; canton: string; company_size: string; language: string; status: string; created_at: string };
export async function submitSwissRequest(input: unknown) {
 if (!SWISS_APPLICATIONS_ENABLED) throw new Error('Swiss registration is closed pending privacy approval.');
 const validated = swissApplicationSchema.parse(input);
 return database.from('swiss_program_requests').insert({
  company_name: validated.company_name!, contact_name: validated.contact_name!,
  email: validated.email!, canton: validated.canton!, company_size: validated.company_size!,
  language: validated.language!, consent: validated.consent!, privacy_version: validated.privacy_version!,
 });
}
export async function listSwissRequests() {
 return database.from('swiss_program_requests').select('id,company_name,contact_name,email,canton,company_size,language,status,created_at').order('created_at', { ascending: false }).limit(200);
}
export async function updateSwissRequest(id: string, status: 'new' | 'contacted' | 'archived') {
 return database.from('swiss_program_requests').update({ status }).eq('id', id);
}
