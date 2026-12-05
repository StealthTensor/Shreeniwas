# Archived: first-pass translation generators

These scripts wrote the first version of `src/i18n/locales/*/*.json` (Nov–Dec 2026).
They are **out of date**: they still contain the removed e-wallet strings and lack the
commission, invoice and Dashboard section strings. Each one overwrites whole files, so
running one now would delete newer translations.

The JSON files in `src/i18n/locales/` are the source of truth. Edit them directly and run
`node scripts/check-i18n.mjs` to confirm all five languages still have the same keys.
