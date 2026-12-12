# Swiss Cuidar+ Trabalho program

## What I will build
- A separate Swiss program at `/schweiz` in German and `/suisse` in French, without changing the Brazilian program or mixing its data.
- A clear 90-day prevention journey: preparation and privacy review, voluntary employee listening, then aggregate reporting and an action plan.
- Swiss-specific legal guidance based on official sources: Labour Act art. 6, Ordinance 3 art. 2, Code of Obligations arts. 328/328b and the Federal Act on Data Protection. No NR-1, PGR, AEP or Swiss legal-compliance certification claims.
- Privacy safeguards presented in plain language: data minimisation, informed participation, no individual answers for employers, no diagnosis or automated employment decisions, small-group suppression and documented cross-border safeguards before employee data collection.
- A bilingual pilot-application form collecting business contact details only—not employee health data—with a linked German/French privacy notice.
- A restricted admin tab to review and update Swiss applications; only authorised administrators can read or edit them.
- Navigation links from the existing business area, responsive layouts, route metadata and focused tests for language routing and privacy rules.

## Technical approach
- Add typed German/French content in a dedicated data module and lazy-loaded React pages.
- Create a dedicated `swiss_program_requests` table with validation constraints and row-level security: public insert only, admin-only read/update/delete.
- Reuse the existing design tokens and accessible form components; no fabricated participation figures, outcomes or customer data.

## Verification
- Test the actual form submission and confirm the saved application appears only in the authorised admin view.
- Check German and French routes, language switching and privacy links at phone, tablet and desktop widths.
- Run the relevant tests and inspect the preview for runtime and layout errors.
