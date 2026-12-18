import { useState } from 'react';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Checkbox } from '@/components/ui/checkbox';
import { qualifiesForSwissFreeYear, type SwissLanguage } from '@/lib/swissProgram';

const content = {
 de: { title: 'Ein Jahr kostenlos für Schweizer Unternehmen', intro: 'Geplantes Angebot von Cuidar+ Schweiz für Unternehmen in der Schweiz mit 1 bis 200 Mitarbeitenden.', count: 'Anzahl Mitarbeitende', country: 'Unser Unternehmen befindet sich in der Schweiz', yes: 'Nach Ihren Angaben erfüllt Ihr Unternehmen die Grössen- und Standortkriterien.', no: 'Dieses kostenlose Angebot gilt für Unternehmen in der Schweiz mit 1 bis 200 Mitarbeitenden.', pending: 'Das Angebot ist in Vorbereitung. Dieser unverbindliche Selbstcheck speichert keine Angaben, aktiviert keinen Zugang und startet keine Laufzeit. Das kostenlose Jahr beginnt am Tag der Registrierung. Der Leistungsumfang wird vor der Anmeldung bestätigt. Die Datenschutzprüfung und Instrumentenvalidierung bleiben Voraussetzung für Befragungen.' },
 fr: { title: 'Un an gratuit pour les entreprises suisses', intro: 'Offre prévue de Cuidar+ Suisse pour les entreprises en Suisse comptant de 1 à 200 membres du personnel.', count: 'Nombre de membres du personnel', country: 'Notre entreprise se trouve en Suisse', yes: 'Selon vos indications, votre entreprise remplit les critères de taille et de localisation.', no: 'Cette offre gratuite concerne les entreprises en Suisse comptant de 1 à 200 membres du personnel.', pending: 'Offre en préparation. Cette vérification indicative ne conserve aucune information, n’active aucun accès et ne démarre aucune période. L’année gratuite commence le jour de l’inscription. Le périmètre sera confirmé avant l’inscription. La vérification de la protection des données et la validation des instruments restent nécessaires avant toute enquête.' },
};

export function SwissFreeYearOffer({ language }: { language: SwissLanguage }) {
 const t = content[language];
 const [count, setCount] = useState('');
 const [swiss, setSwiss] = useState(false);
 return <section aria-labelledby="swiss-free-year-heading" className="rounded-lg border border-primary/30 bg-secondary p-5 sm:p-8 mb-8">
  <h2 id="swiss-free-year-heading" className="text-2xl sm:text-3xl mb-4">{t.title}</h2>
  <p className="mb-5 leading-relaxed">{t.intro}</p>
  <div className="max-w-lg space-y-4">
   <div><Label htmlFor="swiss-offer-count">{t.count}</Label><Input id="swiss-offer-count" type="number" min="1" step="1" inputMode="numeric" value={count} onChange={e => setCount(e.target.value)} /></div>
   <div className="flex items-start gap-3"><Checkbox id="swiss-offer-country" checked={swiss} onCheckedChange={v => setSwiss(v === true)} /><Label className="leading-relaxed" htmlFor="swiss-offer-country">{t.country}</Label></div>
   {count !== '' && <p role="status" className="text-sm font-medium">{qualifiesForSwissFreeYear(Number(count), swiss) ? t.yes : t.no}</p>}
  </div>
  <p className="text-sm text-muted-foreground leading-relaxed mt-5">{t.pending}</p>
 </section>;
}