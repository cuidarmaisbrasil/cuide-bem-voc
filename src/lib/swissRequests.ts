import type { SupabaseClient } from '@supabase/supabase-js';
import { supabase } from '@/integrations/supabase/client';
import { swissApplicationSchema } from './swissProgram';
// Narrow adapter for the pending additive table; generated database types remain untouched.
const database = supabase as unknown as SupabaseClient;
export type SwissRequest = { id: string; company_name: string; contact_name: string; email: string; canton: string; company_size: string; language: string; status: string; created_at: string };
export async function submitSwissRequest(input: unknown) {
 const validated = swissApplicationSchema.parse(input);
 return database.from('swiss_program_requests').insert(validated);
}
export async function listSwissRequests() {
 return database.from('swiss_program_requests').select('id,company_name,contact_name,email,canton,company_size,language,status,created_at').order('created_at', { ascending: false }).limit(200);
}
export async function updateSwissRequest(id: string, status: 'new' | 'contacted' | 'archived') {
 return database.from('swiss_program_requests').update({ status }).eq('id', id);
}
