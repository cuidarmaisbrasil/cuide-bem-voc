# Architecture rules

- Keep the Swiss program in dedicated bilingual routes and data modules, separate from the Brazilian assessment and company records, so jurisdiction-specific rules cannot leak between programs.
- Route Swiss application access through a narrow data adapter until the additive migration generates database types; never edit generated clients or types.
- Keep Swiss contact registration disabled until its migration, storage and transfer disclosures, and retention review are complete; never collect employee health data through pilot applications.
- Disable attribution, session tracking and marketing analytics on Swiss routes, including navigation from Brazilian pages, to avoid transferring pilot browsing data into Brazilian analytics.
- Source Swiss page branding and cross-program navigation labels from the Swiss content module so the localized identity stays consistent without changing the Brazilian brand.
