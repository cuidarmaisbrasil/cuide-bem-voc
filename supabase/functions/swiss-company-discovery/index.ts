import { createClient } from 'npm:@supabase/supabase-js@2';
import { corsHeaders } from 'npm:@supabase/supabase-js@2/cors';
import { z } from 'npm:zod@3';
const schema = z.object({ sector: z.string().trim().min(2).max(80), language: z.enum(['de', 'fr']) }).strict();
const json = (data: unknown, status = 200) => new Response(JSON.stringify(data), { status, headers: { ...corsHeaders, 'Content-Type': 'application/json' } });
Deno.serve(async req => {
 if (req.method === 'OPTIONS') return new Response('ok', { headers: corsHeaders });
 if (req.method !== 'POST') return json({ error: 'Method not allowed' }, 405);
 try {
  const authorization = req.headers.get('Authorization');
  if (!authorization) return json({ error: 'Sign in required' }, 401);
  const client = createClient(Deno.env.get('SUPABASE_URL')!, Deno.env.get('SUPABASE_ANON_KEY')!, { global: { headers: { Authorization: authorization } } });
  const { data: { user }, error } = await client.auth.getUser();
  if (error || !user) return json({ error: 'Sign in required' }, 401);
  const role = await client.rpc('has_role', { _user_id: user.id, _role: 'admin' });
  if (role.error || role.data !== true) return json({ error: 'Administrator access required' }, 403);
  const parsed = schema.safeParse(await req.json().catch(() => null));
  if (!parsed.success) return json({ error: 'Invalid search', fields: parsed.error.flatten().fieldErrors }, 400);
  const key = Deno.env.get('FIRECRAWL_API_KEY');
  if (!key) return json({ error: 'Firecrawl is not configured' }, 503);
  const { sector, language } = parsed.data;
  const query = language === 'de' ? `${sector} Schweiz Unternehmen KMU Mitarbeitende Team site:ch` : `${sector} Suisse entreprise PME collaborateurs équipe site:ch`;
  const response = await fetch('https://api.firecrawl.dev/v2/search', { method: 'POST', headers: { Authorization: `Bearer ${key}`, 'Content-Type': 'application/json' }, body: JSON.stringify({ query, limit: 5, lang: language, country: 'ch' }) });
  if (!response.ok) return json({ error: 'Firecrawl search failed', status: response.status, details: await response.text() }, response.status);
  const result = await response.json();
  if (result.success === false) return json({ error: 'Firecrawl search failed', details: result.error }, 502);
  const seen = new Set<string>();
  const candidates = (Array.isArray(result.data?.web) ? result.data.web : []).flatMap((item: { url?: string; title?: string; description?: string }) => {
   try {
    const url = new URL(item.url ?? '');
    if (url.protocol !== 'https:' || seen.has(url.href)) return [];
    seen.add(url.href);
    return [{ url: url.href, title: String(item.title ?? url.hostname).slice(0, 250), excerpt: String(item.description ?? '').slice(0, 2000), verified: false }];
   } catch { return []; }
  });
  return json({ candidates, searched_at: new Date().toISOString(), sending_enabled: false });
 } catch { return json({ error: 'Discovery could not complete. Please retry.' }, 500); }
});
