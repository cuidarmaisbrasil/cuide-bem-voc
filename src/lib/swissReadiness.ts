// Evidence reviewed on 18 December 2026. These are not operator approval toggles.
export const swissReadiness = [
 { id: 'data-access', scope: 'registration', verified: false, evidence: 'Private Swiss contact storage is installed with row-level protection and administrator-only read/update/delete policies. Public reads and all client inserts are denied; the table is empty.', action: 'Verify the signed-in administrator workflow before activation. Registration stays blocked at both data permissions and the application adapter.' },
 { id: 'processing', scope: 'registration', verified: false, evidence: 'Gama Solutions is identified as operator in Brazil. Full processing, backup and support locations and signed agreements are not confirmed.', action: 'Confirm controller/processor roles, all recipients and countries; complete DPA and Swiss cross-border safeguards before collecting contacts.' },
 { id: 'retention', scope: 'registration', verified: false, evidence: 'No approved Swiss retention period or deletion procedure is recorded.', action: 'Approve contact and assessment retention separately; implement deletion, rights handling and backup-expiry disclosures.' },
 { id: 'employee-law', scope: 'assessment', verified: false, evidence: 'Employee collection is disabled. Consent alone does not remove employment-data restrictions.', action: 'Obtain a Swiss specialist review of purpose, Art. 328b limits, employee information, representation and DPIA risk assessment.' },
 { id: 'instrument', scope: 'assessment', verified: false, evidence: 'Swiss French COPSOQ evidence exists for selected scales in healthcare; this does not validate our implementation or all sectors.', action: 'Confirm exact version, unmodified DE/FR wording, license/network permissions, scoring, missing-answer rules and applicability to the target sector.' },
 { id: 'measurement', scope: 'assessment', verified: false, evidence: 'No Swiss implementation validation dataset or signed psychometric review is recorded.', action: 'Verify scoring against the manual; predefine pilot methods and sample justification, reliability, validity and DE/FR comparability. Do not import Brazilian norms.' },
 { id: 'report-safety', scope: 'assessment', verified: false, evidence: 'Ten responses per group is a planned product rule, not an implemented or legally sufficient anonymity guarantee.', action: 'Test small-group and complementary suppression, overlapping filters, repeated-cycle comparisons and protection against individual employer access.' },
] as const;
export const swissRegistrationReady = swissReadiness.filter(item => item.scope === 'registration').every(item => item.verified);
export const swissAssessmentsReady = swissRegistrationReady && swissReadiness.every(item => item.verified);
export const swissValidationSources = [
 { title: 'Swiss COPSOQ research — selected French/Italian scales in healthcare (2022)', url: 'https://link.springer.com/article/10.1186/s12913-022-07924-4' },
 { title: 'COPSOQ license and implementation guidelines', url: 'https://www.copsoq-network.org/licence-guidelines-and-questionnaire' },
 { title: 'FDPIC — employer data processing', url: 'https://www.edoeb.admin.ch/en/data-processing-by-the-employer' },
 { title: 'FDPIC — impact assessment', url: 'https://www.edoeb.admin.ch/en/data-protection-impact-assessment' },
 { title: 'FDPIC — cross-border transfers', url: 'https://www.edoeb.admin.ch/en/cross-border-transfer-of-personal-data' },
];
