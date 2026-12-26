# QAZA-E-UMRI validation report

Date: 2026-12-26

## Automated checks

- `node --check app.js` — passed.
- `node --test tests/core.test.cjs` — 8 passed, 0 failed.
- Focused coverage includes leap-day and inclusive date counts, ISO calendar validation, date addition, age on birthday boundaries, duration, and inclusive Friday counts (`2026-12-24` through `2026-12-26` = 1 Friday).
- Stylesheet scan found and removed two accidental leading `+` characters that invalidated CSS rules.

## Database safety and migration

- IndexedDB name: `farz-khaza-local`.
- App schema version: 3.
- Migration probes the existing database, reads every existing object store before upgrading, creates missing stores additively, records a pre-migration snapshot, and does not clear or delete stores.
- A missing or unavailable database now shows a retry action and a clear error. Profile creation is blocked if balances or completion history exist without a profile.
- No reset, restore, or migration was run against the user's live browser database in this session.
- Source snapshot: `D:\AI Projects\farz-khaza-critical-fixes-source-snapshot-2026-12-26` (9 files, including tests and report). The earlier source backup remains at `D:\AI Projects\farz-khaza-source-backup-2026-12-26`.

## Implemented and not browser-verified

- Added an audited “+ ADD A MISSED PRAYER” flow with duplicate-date confirmation, Rakats summary, bleeding-period validation, atomic balance/history writes, and audited correction entries.
- Added balance accounting for initial, newly missed, completed, and outstanding quantities.
- Fixed ISO date validation, UTC date arithmetic, and Jumu’ah Friday limits.
- Added the shared “DEVELOPED BY SERVANT OF ALLAH” footer.
- Existing user records and Qaza history could not be inspected because the local Chrome UI inspection timed out twice. The hosted app also could not be reached from the available page checker. Therefore live migration, database contents, and end-to-end browser flows remain unverified.

## Known limits

- Automated tests do not replace browser testing of IndexedDB migration and UI interactions.
- The app stores records per browser origin on the device; GitHub Pages and localhost keep separate IndexedDB data.