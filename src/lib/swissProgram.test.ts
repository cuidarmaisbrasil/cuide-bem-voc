import { describe, expect, it } from 'vitest';
import { isSwissPath, swissPath, swissLanguage, swissApplicationSchema, SWISS_POLICY, SWISS_PRIVACY_VERSION } from './swissProgram';
const valid = { company_name: 'Swiss Pilot AG', contact_name: 'Test Contact', email: 'pilot@example.com', canton: 'ZH', company_size: '50-249', language: 'de', consent: true, privacy_version: SWISS_PRIVACY_VERSION };
describe('separate Swiss program', () => {
 it('routes German and French independently from Brazil', () => { expect(swissPath('de')).toBe('/schweiz'); expect(swissPath('fr')).toBe('/suisse'); expect(swissLanguage('/suisse/privacy')).toBe('fr'); expect(isSwissPath('/trabalho')).toBe(false); expect(isSwissPath('/schweiz')).toBe(true); expect(isSwissPath('/suisse/privacy')).toBe(true); expect(isSwissPath('/schweizer')).toBe(false); });
 it('requires explicit contact agreement', () => { expect(swissApplicationSchema.safeParse(valid).success).toBe(true); expect(swissApplicationSchema.safeParse({ ...valid, consent: false }).success).toBe(false); });
 it('accepts only Swiss cantons and supported program languages', () => { expect(swissApplicationSchema.safeParse({ ...valid, canton: 'SP' }).success).toBe(false); expect(swissApplicationSchema.safeParse({ ...valid, language: 'pt' }).success).toBe(false); expect(swissApplicationSchema.safeParse({ ...valid, language: 'fr', canton: 'GE' }).success).toBe(true); });
 it('does not accept health data in an application', () => { const parsed = swissApplicationSchema.parse({ ...valid, employee_health: 'private' }); expect(parsed).not.toHaveProperty('employee_health'); });
 it('requires the current notice version', () => { expect(swissApplicationSchema.safeParse({ ...valid, privacy_version: 'old' }).success).toBe(false); });
 it('does not enable employee collection or employer individual access', () => { expect(SWISS_POLICY.employeeCollectionEnabled).toBe(false); expect(SWISS_POLICY.employerIndividualAccess).toBe(false); expect(SWISS_POLICY.automaticEmploymentDecisions).toBe(false); });
});
