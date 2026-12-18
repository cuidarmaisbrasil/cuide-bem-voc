import { useState, type FormEvent } from 'react';
import { FunctionsHttpError } from '@supabase/supabase-js';
import { supabase } from '@/integrations/supabase/client';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { z } from 'zod';
const schema = z.object({ sector: z.string().trim().min(2).max(80), language: z.enum(['de', 'fr']) });
type Candidate = { url: string; title: string; excerpt: string };
export function SwissCompanyDiscovery() {
 const [sector, setSector] = useState('');
 const [language, setLanguage] = useState<'de' | 'fr'>('de');
 const [results, setResults] = useState<Candidate[]>([]);
 const [busy, setBusy] = useState(false);
 const [error, setError] = useState('');
 const [searched, setSearched] = useState(false);
 const search = async (event: FormEvent) => {
  event.preventDefault();
  const parsed = schema.safeParse({ sector, language });
  if (!parsed.success) { setError('Enter a sector with 2–80 characters.'); return; }
  setBusy(true); setError(''); setResults([]); setSearched(false);
  try {
   const result = await supabase.functions.invoke('swiss-company-discovery', { body: parsed.data });
   if (result.error) {
    const details = result.error instanceof FunctionsHttpError ? await result.error.context.text() : result.error.message;
    let message = details;
    try { const parsed = JSON.parse(details); message = [parsed.error, parsed.details].filter(Boolean).join(': '); } catch { /* Plain-text provider error. */ }
    throw new Error(message);
   }
   setResults(result.data?.candidates ?? []); setSearched(true);
  } catch (e) { setError(e instanceof Error ? e.message : 'Discovery could not complete.'); }
  finally { setBusy(false); }
 };
 return <section className="border border-border rounded-lg p-5 space-y-5">
  <h2 className="text-2xl">Swiss company discovery</h2>
  <p className="text-sm text-muted-foreground">Find source pages for potential Swiss companies. Results are not verified leads: confirm Swiss location and an exact headcount of 1–200 on the source before treating a company as eligible.</p>
  <form onSubmit={search} className="flex flex-wrap items-end gap-4">
   <div className="flex-1 min-w-0"><Label htmlFor="swiss-discovery-sector">Sector</Label><Input id="swiss-discovery-sector" required minLength={2} maxLength={80} value={sector} onChange={e => setSector(e.target.value)} /></div>
   <div><Label htmlFor="swiss-discovery-language">Search language</Label><select id="swiss-discovery-language" className="block border border-input rounded-md bg-background p-2" value={language} onChange={e => { if (e.target.value === 'de' || e.target.value === 'fr') setLanguage(e.target.value); }}><option value="de">Deutsch</option><option value="fr">Français</option></select></div>
   <Button disabled={busy} type="submit">{busy ? 'Finding companies…' : 'Find Swiss companies'}</Button>
  </form>
  <p className="text-xs text-muted-foreground">Each search uses Firecrawl and may consume service credits. Searches run only when you click; results are not saved. No email addresses are collected and no messages are sent.</p>
  <p className="border-l-2 border-primary bg-muted p-4 text-sm">Automatic email offers are blocked: you have no opted-in contacts. Public contact details do not establish marketing consent. <a className="underline" href="https://www.edoeb.admin.ch/en/advertising-marketing" target="_blank" rel="noopener noreferrer">Swiss official guidance</a></p>
  {error && <p role="alert" className="text-sm text-destructive">{error}</p>}
  {searched && !results.length && <p role="status">No source pages found for this search.</p>}
  <div className="grid md:grid-cols-2 gap-4">{results.map(result => <article key={result.url} className="border border-border rounded-md p-4 min-w-0 space-y-3"><h3 className="font-semibold">{result.title}</h3><p className="text-sm whitespace-pre-wrap break-words">{result.excerpt}</p><a className="text-sm text-primary underline break-all" href={result.url} target="_blank" rel="noopener noreferrer">Review source</a><p className="text-xs text-muted-foreground">Location and employee count unverified · No marketing consent · Sending blocked</p></article>)}</div>
  <details className="border-t border-border pt-4"><summary className="cursor-pointer font-medium">Free-year offer wording — draft, not sent</summary><p className="text-sm mt-3 leading-relaxed">{language === 'de' ? 'Cuidar+ Schweiz plant ein kostenloses Jahr für Unternehmen in der Schweiz mit 1 bis 200 Mitarbeitenden, ab dem Tag der Registrierung. Psychosoziale Belastungen verstehen und organisatorische Verbesserungen planen. Das Programm ist in Vorbereitung; Zugang und Befragungen bleiben bis zur fachlichen und datenschutzrechtlichen Freigabe geschlossen.' : 'Cuidar+ Suisse prévoit une année gratuite pour les entreprises en Suisse comptant de 1 à 200 membres du personnel, à partir du jour de l’inscription. Comprendre les contraintes psychosociales et planifier des améliorations organisationnelles. Programme en préparation : accès et enquêtes restent fermés jusqu’aux validations professionnelles et de protection des données.'}</p></details>
 </section>;
}
