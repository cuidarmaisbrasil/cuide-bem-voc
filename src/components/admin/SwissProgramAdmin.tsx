import { useEffect, useState } from 'react';
import { SwissReadiness } from '@/components/SwissReadiness';
import { SwissCompanyDiscovery } from './SwissCompanyDiscovery';
import { Button } from '@/components/ui/button';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Globe2, RefreshCw } from 'lucide-react';
import { Link } from 'react-router-dom';
import { SWISS_APPLICATIONS_ENABLED } from '@/lib/swissProgram';
import { listSwissRequests, updateSwissRequest, type SwissRequest } from '@/lib/swissRequests';
export function SwissProgramAdmin() {
 const [rows, setRows] = useState<SwissRequest[]>([]);
 const [loading, setLoading] = useState(false);
 const [error, setError] = useState('');
 const load = async () => {
  if (!SWISS_APPLICATIONS_ENABLED) return;
  setLoading(true); setError('');
  try { const result = await listSwissRequests(); if (result.error) throw result.error; setRows((result.data ?? []) as SwissRequest[]); }
  catch { setError('Swiss applications could not be loaded. Check Cloud availability and access permissions.'); } finally { setLoading(false); }
 };
 useEffect(() => { void load(); }, []);
 const update = async (id: string, status: string) => {
  if (status !== 'new' && status !== 'contacted' && status !== 'archived') return;
  setLoading(true);
  try { const result = await updateSwissRequest(id, status); if (result.error) throw result.error; await load(); }
  catch { setError('The application could not be updated.'); } finally { setLoading(false); }
 };
 return <section className="space-y-5"><div className="flex justify-between flex-wrap gap-4"><div><h2 className="text-2xl flex gap-3 items-center"><Globe2 className="h-6 w-6 text-primary" />Swiss pilot applications</h2><p className="text-sm text-muted-foreground mt-2">Separate from Brazilian companies. Business contacts only; no employee health data.</p></div><Button variant="outline" onClick={load} disabled={loading || !SWISS_APPLICATIONS_ENABLED}><RefreshCw className="mr-2 h-4 w-4" />Refresh</Button></div><div className="flex gap-3"><Button asChild variant="outline"><Link to="/schweiz" reloadDocument>Deutsch</Link></Button><Button asChild variant="outline"><Link to="/suisse" reloadDocument>Français</Link></Button></div>
 {!SWISS_APPLICATIONS_ENABLED ? <p className="p-5 bg-muted text-sm leading-relaxed">Applications remain closed. Cloud is running, but Swiss contact storage, processing agreements, transfer safeguards and retention are not approved. No employee assessments are active. See the evidence requirements below.</p> : <>{error && <p role="alert" className="text-sm text-destructive">{error}</p>}{!loading && !error && !rows.length && <p className="text-sm text-muted-foreground">No pilot applications yet.</p>}<div className="grid md:grid-cols-2 gap-4">{rows.map(row => <article key={row.id} className="rounded-md border border-border p-5 min-w-0"><h3 className="text-lg">{row.company_name}</h3><dl className="text-sm space-y-2 my-4"><div><dt className="text-muted-foreground">Contact</dt><dd>{row.contact_name}</dd></div><div><dt className="text-muted-foreground">E-mail</dt><dd className="break-all">{row.email}</dd></div><div><dt className="text-muted-foreground">Canton / size / language</dt><dd>{row.canton} · {row.company_size} · {row.language.toUpperCase()}</dd></div><div><dt className="text-muted-foreground">Received</dt><dd>{new Date(row.created_at).toLocaleDateString('en-CH')}</dd></div></dl><Select value={row.status} onValueChange={status => update(row.id, status)} disabled={loading}><SelectTrigger aria-label={`Status: ${row.company_name}`}><SelectValue /></SelectTrigger><SelectContent><SelectItem value="new">New</SelectItem><SelectItem value="contacted">Contacted</SelectItem><SelectItem value="archived">Archived</SelectItem></SelectContent></Select></article>)}</div></>}
 <SwissReadiness />
 <SwissCompanyDiscovery />
 </section>;
}
