import { z } from 'zod';
import { swissRegistrationReady, swissAssessmentsReady } from './swissReadiness';
export type SwissLanguage = 'de' | 'fr';
export const SWISS_PRIVACY_VERSION = 'ch-pilot-2026-12-18';
// Availability alone never grants permission to collect data.
export const SWISS_APPLICATIONS_ENABLED = swissRegistrationReady;
export const SWISS_FREE_YEAR = { maximumEmployees: 200, durationYears: 1 } as const;
// Self-check only: never grants access or starts a subscription.
export function qualifiesForSwissFreeYear(employees: number, locatedInSwitzerland: boolean) {
 return locatedInSwitzerland && Number.isInteger(employees) && employees >= 1 && employees <= SWISS_FREE_YEAR.maximumEmployees;
}
export const swissLanguage = (pathname: string): SwissLanguage => pathname.startsWith('/suisse') ? 'fr' : 'de';
export const swissPath = (language: SwissLanguage, privacy = false) => `${language === 'fr' ? '/suisse' : '/schweiz'}${privacy ? '/privacy' : ''}`;
export const isSwissPath = (pathname: string) => /^\/(schweiz|suisse)(\/|$)/.test(pathname);
export const SWISS_POLICY = { minimumReportGroup: 10, employerIndividualAccess: false, employeeCollectionEnabled: swissAssessmentsReady, automaticEmploymentDecisions: false } as const;
export const cantons = ['AG','AI','AR','BE','BL','BS','FR','GE','GL','GR','JU','LU','NE','NW','OW','SG','SH','SO','SZ','TG','TI','UR','VD','VS','ZG','ZH'] as const;
export const swissApplicationSchema = z.object({
 company_name: z.string().trim().min(2).max(160), contact_name: z.string().trim().min(2).max(120),
 email: z.string().trim().email().max(254), canton: z.enum(cantons),
 company_size: z.enum(['1-19','20-49','50-249','250+']), language: z.enum(['de','fr']),
 consent: z.literal(true), privacy_version: z.literal(SWISS_PRIVACY_VERSION),
}).strict();
