import { useEffect, useState, type FormEvent } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { ArrowRight, ArrowLeft, Check, Download, ExternalLink, Globe2, ShieldCheck, Users, ClipboardCheck, LockKeyhole, CalendarDays } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Checkbox } from '@/components/ui/checkbox';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { swissContent, swissSources } from '@/data/swissProgram';
import { cantons, swissLanguage, swissPath, SWISS_PRIVACY_VERSION, SWISS_APPLICATIONS_ENABLED, swissApplicationSchema } from '@/lib/swissProgram';
import { submitSwissRequest } from '@/lib/swissRequests';
import heroPhoto from '@/assets/trabalho-hero.jpg';
import { SwissReadiness } from '@/components/SwissReadiness';
import { SwissFreeYearOffer } from '@/components/SwissFreeYearOffer';

export default function SwissProgram() {
 const { pathname } = useLocation();
 const language = swissLanguage(pathname);
 const t = swissContent[language];
 const privacy = pathname.endsWith('/privacy');
 const [checked, setChecked] = useState<boolean[]>(Array(6).fill(false));
 const [form, setForm] = useState({ company_name: '', contact_name: '', email: '', canton: '', company_size: '', consent: false });
 const [busy, setBusy] = useState(false);
 const [feedback, setFeedback] = useState('');
 const [sent, setSent] = useState(false);
 useEffect(() => { setFeedback(''); setSent(false); setForm({ company_name: '', contact_name: '', email: '', canton: '', company_size: '', consent: false }); }, [language]);
 useEffect(() => {
  const oldLang = document.documentElement.lang;
  const oldTitle = document.title;
  const meta = document.querySelector<HTMLMetaElement>('meta[name="description"]');
  const oldDescription = meta?.content;
  const oldCanonical = document.querySelector<HTMLLinkElement>('link[rel="canonical"]');
  const oldHref = oldCanonical?.href;
  document.documentElement.lang = language === 'de' ? 'de-CH' : 'fr-CH';
  document.title = privacy ? `${t.noticeTitle} · ${t.title}` : t.title;
  if (meta) meta.content = t.intro;
  if (oldCanonical) oldCanonical.href = `${window.location.origin}${pathname}`;
  const saved: Array<{ node: HTMLMetaElement; value: string }> = [];
  for (const [name, value] of [['og:title', document.title], ['og:description', t.intro], ['og:locale', language === 'de' ? 'de_CH' : 'fr_CH'], ['og:url', `${window.location.origin}${pathname}`]]) {
   const node = document.querySelector<HTMLMetaElement>(`meta[property="${name}"]`);
   if (node) { saved.push({ node, value: node.content }); node.content = value; }
  }
  return () => { document.documentElement.lang = oldLang; document.title = oldTitle; if (meta && oldDescription !== undefined) meta.content = oldDescription; if (oldCanonical && oldHref) oldCanonical.href = oldHref; saved.forEach(({ node, value }) => { node.content = value; }); };
 }, [language, pathname, privacy, t]);
 const apply = async (event: FormEvent) => {
  event.preventDefault();
  if (!SWISS_APPLICATIONS_ENABLED) { setFeedback(t.paused); return; }
  const parsed = swissApplicationSchema.safeParse({ ...form, language, privacy_version: SWISS_PRIVACY_VERSION });
  if (!parsed.success) { setFeedback(t.invalid); return; }
  setBusy(true); setFeedback('');
  try { const { error } = await submitSwissRequest(parsed.data); if (error) throw error; setSent(true); setFeedback(t.success); }
  catch { setFeedback(t.error); } finally { setBusy(false); }
 };
 const download = () => {
  const text = [t.title, t.readinessTitle, t.readinessIntro, '', ...t.checks.map((item, i) => `${checked[i] ? '[x]' : '[ ]'} ${item}`), '', t.scope, ...swissSources.map(s => `${s.title}: ${s.url}${language}`)].join('\n');
  const url = URL.createObjectURL(new Blob([text], { type: 'text/plain;charset=utf-8' }));
  const anchor = document.createElement('a'); anchor.href = url; anchor.download = `cuidar-swiss-readiness-${language}.txt`; anchor.click(); URL.revokeObjectURL(url);
 };
 const meeting = <Button asChild><a href="https://calendly.com/comercial-cuidarmaisbrasil" target="_blank" rel="noopener noreferrer"><CalendarDays className="mr-2 h-4 w-4" />{t.meeting}<ExternalLink className="ml-2 h-4 w-4" /></a></Button>;
 return (
 <div className="swiss-program min-h-screen bg-background text-foreground">
  <header className="border-b border-border bg-background sticky top-0 z-40">
   <div className="mx-auto max-w-7xl px-5 sm:px-8 py-4 flex justify-between items-center gap-3">
    <Link to={swissPath(language)} className="flex items-center gap-3 min-w-0"><Globe2 className="h-6 w-6 text-primary shrink-0" /><span className="font-semibold text-sm sm:text-lg">{t.title}</span></Link>
    <nav className="hidden lg:flex gap-5 text-sm" aria-label={language === 'de' ? 'Navigation' : 'Navigation principale'}>{t.nav.map((item, i) => <a key={item} className="hover:text-primary" href={`${swissPath(language)}#${['program','legal','protection','pilot'][i]}`}>{item}</a>)}</nav>
    <div className="flex items-center gap-1 shrink-0" aria-label={language === 'de' ? 'Sprache' : 'Langue'}>{(['de','fr'] as const).map(lang => <Button key={lang} size="sm" variant={language === lang ? 'secondary' : 'ghost'} asChild><Link to={swissPath(lang, privacy)} aria-current={language === lang ? 'page' : undefined} lang={lang}>{lang === 'de' ? 'DE' : 'FR'}</Link></Button>)}</div>
   </div>
   <nav className="lg:hidden flex flex-wrap justify-center gap-x-4 gap-y-2 border-t border-border px-4 py-3 text-xs" aria-label={language === 'de' ? 'Programm-Navigation' : 'Navigation du programme'}>{t.nav.map((item, i) => <a key={item} className="hover:text-primary" href={`${swissPath(language)}#${['program','legal','protection','pilot'][i]}`}>{item}</a>)}</nav>
  </header>
  <main>
  {privacy ? <article className="mx-auto max-w-3xl px-5 sm:px-8 py-12">
   <Button variant="ghost" asChild className="mb-6"><Link to={swissPath(language)}><ArrowLeft className="mr-2 h-4 w-4" />{t.back}</Link></Button>
   <h1 className="text-3xl sm:text-4xl leading-tight mb-4">{t.noticeTitle}</h1><p className="text-sm text-muted-foreground mb-8">{SWISS_PRIVACY_VERSION}</p>
   <a href="https://lovable.dev/privacy" target="_blank" rel="noopener noreferrer" className="text-sm text-primary underline">Lovable · {t.privacyLink}</a>
   {t.notice.map(([title, body]) => <section key={title} className="py-6 border-t border-border"><h2 className="text-xl mb-3">{title}</h2><p className="text-muted-foreground leading-relaxed">{body}</p></section>)}
  </article> : <>
   <section className="relative swiss-hero min-h-[560px] sm:min-h-[620px] flex items-center overflow-hidden">
    <img src={heroPhoto} alt={language === 'de' ? 'Team im gemeinsamen Gespräch am Arbeitsplatz' : 'Équipe échangeant sur son lieu de travail'} width={1024} height={1280} fetchPriority="high" decoding="async" className="absolute inset-0 h-full w-full object-cover object-center" />
    <div className="swiss-hero-overlay absolute inset-0" />
    <div className="relative mx-auto max-w-7xl w-full px-5 sm:px-8 py-14 sm:py-20">
     <p className="text-sm mb-6 max-w-xl">{t.eyebrow}</p><h1 className="text-4xl sm:text-6xl leading-tight mb-4">{t.title}</h1><p className="text-2xl sm:text-3xl max-w-xl mb-6">{t.subtitle}</p>
     <p className="max-w-xl text-base sm:text-lg leading-relaxed mb-8">{t.intro}</p>
     <div className="flex flex-wrap gap-3"><Button asChild size="lg"><a href="#pilot">{t.cta}<ArrowRight className="ml-2 h-4 w-4" /></a></Button><Button asChild size="lg" variant="secondary"><a href="#program">{t.secondary}</a></Button></div>
     <p className="text-xs mt-7 max-w-xl">{t.status}</p>
    </div>
   </section>
   <div className="bg-secondary border-b border-border"><p className="max-w-7xl mx-auto px-5 sm:px-8 py-5 text-sm flex gap-3 items-start"><ShieldCheck className="h-5 w-5 shrink-0 text-primary" />{t.scope}</p></div>
   <section id="program" className="scroll-mt-36 mx-auto max-w-7xl px-5 sm:px-8 py-16 sm:py-20">
    <p className="text-sm text-primary mb-3">{t.cycle}</p><h2 className="text-3xl sm:text-4xl max-w-3xl mb-10 leading-tight">{t.heading}</h2>
    <div className="grid md:grid-cols-3 gap-8">{t.phases.map(([title, body], i) => { const Icon = [ClipboardCheck, Users, Check][i]; return <section key={title} className="border-t-2 border-primary pt-6"><div className="flex items-center justify-between mb-5"><span className="text-sm font-mono text-muted-foreground">0{i + 1}</span>{Icon && <Icon className="h-6 w-6 text-primary" />}</div><h3 className="text-xl mb-3">{title}</h3><p className="text-muted-foreground leading-relaxed">{body}</p></section>; })}</div>
    <div className="border-t border-border mt-12 pt-8"><h3 className="text-xl mb-5">{t.dimensions}</h3><ul className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">{t.domains.map(domain => <li key={domain} className="flex gap-3 text-sm"><Check className="h-4 w-4 shrink-0 text-primary" />{domain}</li>)}</ul><p className="text-sm text-muted-foreground leading-relaxed mt-6 max-w-4xl">{t.instruments}</p></div>
   </section>
   <section id="legal" className="scroll-mt-36 bg-muted border-y border-border"><div className="mx-auto max-w-7xl px-5 sm:px-8 py-16 sm:py-20"><h2 className="text-3xl sm:text-4xl mb-4">{t.legalTitle}</h2><p className="text-muted-foreground max-w-3xl mb-8 leading-relaxed">{t.legalIntro}</p>
    <div className="grid md:grid-cols-3 gap-8">{t.legal.map(([title, body], i) => <section key={title}><h3 className="text-xl mb-3">{title}</h3><p className="text-sm leading-relaxed text-muted-foreground mb-4">{body}</p><a className="text-sm inline-flex gap-2 items-center text-primary underline underline-offset-4" target="_blank" rel="noopener noreferrer" href={`${swissSources[i === 2 ? 3 : i === 1 ? 2 : 0].url}${language}`}>{swissSources[i === 2 ? 3 : i === 1 ? 2 : 0].title}<ExternalLink className="h-3 w-3" /></a></section>)}</div>
    <p className="mt-8 border-t border-border pt-6 text-sm leading-relaxed text-muted-foreground">{t.exclusions}</p>
   </div></section>
   <section id="protection" className="scroll-mt-36 mx-auto max-w-7xl px-5 sm:px-8 py-16 sm:py-20"><LockKeyhole className="text-primary h-7 w-7 mb-5" /><h2 className="text-3xl sm:text-4xl mb-10 max-w-3xl">{t.privacyTitle}</h2><div className="grid md:grid-cols-2 gap-x-12 gap-y-8">{t.privacyItems.map(([title, body]) => <section key={title} className="border-t border-border pt-5"><h3 className="text-xl mb-3">{title}</h3><p className="text-muted-foreground leading-relaxed">{body}</p></section>)}</div><Button className="mt-7" variant="outline" asChild><Link to={swissPath(language, true)}>{t.privacyLink}<ArrowRight className="ml-2 h-4 w-4" /></Link></Button></section>
   <section className="bg-secondary border-y border-border"><div className="max-w-7xl mx-auto px-5 sm:px-8 py-16 grid lg:grid-cols-2 gap-12"><div><h2 className="text-3xl mb-4">{t.reportTitle}</h2><p className="text-sm text-muted-foreground mb-6">{t.reportIntro}</p><ol className="space-y-0">{t.report.map((item, i) => <li key={item} className="border-t border-border py-4 flex gap-4"><span className="font-mono text-primary text-sm">0{i + 1}</span><span>{item}</span></li>)}</ol></div>
    <div><h2 className="text-3xl mb-4">{t.readinessTitle}</h2><p className="text-sm text-muted-foreground mb-6">{t.readinessIntro}</p><div className="space-y-4">{t.checks.map((item, i) => <div key={item} className="flex gap-3 items-start"><Checkbox id={`readiness-${i}`} checked={checked[i]} onCheckedChange={value => setChecked(previous => previous.map((v, j) => j === i ? value === true : v))} /><Label htmlFor={`readiness-${i}`} className="font-normal leading-relaxed cursor-pointer">{item}</Label></div>)}</div><Button onClick={download} className="mt-7" variant="outline"><Download className="mr-2 h-4 w-4" />{t.download}</Button></div>
   </div></section>
   <div className="max-w-7xl mx-auto px-5 sm:px-8 py-10"><SwissReadiness language={language} /></div>
   <section id="pilot" className="scroll-mt-36 max-w-7xl mx-auto px-5 sm:px-8 py-16 sm:py-20 grid lg:grid-cols-2 gap-10 lg:gap-20">
    <div><SwissFreeYearOffer key={language} language={language} /><p className="text-sm text-primary mb-3">{t.status}</p><h2 className="text-3xl sm:text-4xl mb-5">{t.formTitle}</h2><p className="text-muted-foreground mb-5 leading-relaxed">{t.formIntro}</p>{meeting}</div>
    <div>{!SWISS_APPLICATIONS_ENABLED && <p className="mb-6 p-4 border-l-2 border-primary bg-muted text-sm leading-relaxed" role="status">{t.paused}</p>}
    <form onSubmit={apply} className="space-y-4"><fieldset disabled={!SWISS_APPLICATIONS_ENABLED || busy || sent} className="space-y-4">
     {(['company_name','contact_name','email'] as const).map((key, i) => <div key={key}><Label htmlFor={`swiss-${key}`}>{t.labels[i]} *</Label><Input id={`swiss-${key}`} type={key === 'email' ? 'email' : 'text'} autoComplete={key === 'email' ? 'email' : key === 'contact_name' ? 'name' : 'organization'} required value={form[key]} maxLength={key === 'email' ? 254 : key === 'contact_name' ? 120 : 160} onChange={e => setForm({ ...form, [key]: e.target.value })} /></div>)}
     <div className="grid sm:grid-cols-2 gap-4"><div><Label htmlFor="swiss-canton">{t.labels[3]} *</Label><Select disabled={!SWISS_APPLICATIONS_ENABLED} value={form.canton} onValueChange={canton => setForm({ ...form, canton })}><SelectTrigger id="swiss-canton"><SelectValue placeholder={t.choose} /></SelectTrigger><SelectContent>{cantons.map(c => <SelectItem key={c} value={c}>{c}</SelectItem>)}</SelectContent></Select></div><div><Label htmlFor="swiss-size">{t.labels[4]} *</Label><Select disabled={!SWISS_APPLICATIONS_ENABLED} value={form.company_size} onValueChange={company_size => setForm({ ...form, company_size })}><SelectTrigger id="swiss-size"><SelectValue placeholder={t.choose} /></SelectTrigger><SelectContent>{['1-19','20-49','50-249','250+'].map(size => <SelectItem key={size} value={size}>{size}</SelectItem>)}</SelectContent></Select></div></div>
     <div className="flex gap-3 items-start pt-2"><Checkbox id="swiss-consent" checked={form.consent} onCheckedChange={value => setForm({ ...form, consent: value === true })} /><Label htmlFor="swiss-consent" className="font-normal text-xs leading-relaxed">{t.consent}</Label></div>
     <Button type="submit" className="w-full" disabled={!form.consent}>{busy ? t.submitting : t.submit}<ArrowRight className="ml-2 h-4 w-4" /></Button>
    </fieldset><Link className="text-xs underline underline-offset-4 text-primary inline-block" to={swissPath(language, true)}>{t.privacyLink}</Link>{feedback && <p role={sent ? 'status' : 'alert'} className="text-sm">{feedback}</p>}</form></div>
   </section>
  </>}
  <section className="border-t border-border"><div className="mx-auto max-w-7xl px-5 sm:px-8 py-8"><h2 className="text-lg mb-4">{t.sources}</h2><div className="flex flex-wrap gap-x-6 gap-y-3">{swissSources.map(source => <a key={source.title} href={`${source.url}${language}`} rel="noopener noreferrer" target="_blank" className="text-sm text-primary underline underline-offset-4 inline-flex items-center gap-2">{source.title}<ExternalLink className="h-3 w-3" /></a>)}<a href={language === 'de' ? 'https://www.seco.admin.ch/de/psy-at-work' : 'https://www.seco.admin.ch/fr/sante-et-contraintes-au-travail'} target="_blank" rel="noopener noreferrer" className="text-sm text-primary underline underline-offset-4">SECO</a></div></div></section>
  </main>
  <footer className="bg-muted border-t border-border"><div className="mx-auto max-w-7xl px-5 sm:px-8 py-8 space-y-5"><div className="flex justify-between gap-5 flex-wrap"><Link to={swissPath(language)} className="font-semibold">{t.title}</Link><Link to={swissPath(language, true)} className="text-sm text-primary underline">{t.privacyLink}</Link><Link to="/trabalho" reloadDocument className="text-sm text-muted-foreground">Brasil <ArrowRight className="inline h-3 w-3" /></Link></div><p className="text-xs leading-relaxed text-muted-foreground max-w-3xl">{t.footer}</p><p className="text-xs text-muted-foreground">{t.emergency}</p></div></footer>
 </div>);
}
