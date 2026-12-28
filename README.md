# Khata Scan + UdhaarBook
Paper khata photo -> review extracted rows -> ledger -> WhatsApp Hindi reminder. Sample extraction labelled; manual edit; code computes money. Accuracy measured vs fixtures in UI. Kepler BYOM runs gate on Pintu machine.
Live: https://khata-scan-kepler.vercel.app

## v2 improvement (25 Dec)
3 sample pages with ground truth: saaf, ganda/kata-pita (ditto, Hinglish, 1 amount error), fata/overwritten (450→480, half-cut name, duplicate row). Per-field extraction accuracy (name/amount/type) measured vs ground truth in UI; correcting rows raises it. Manual ledger fallback (no photo needed), duplicate-row warning, search, totals, localStorage only. Security: CSP connect-src none, all rendering escaped, file type/size validated, wa.me rel=noopener, amounts clamped. Tests 13/13 (pure logic extracted and unit-tested incl. XSS, case-merge balances, own-photo honesty, save-failure surfacing).

## v2.2 (25 Dec night)
Own-photo mode now removes sample rows/accuracy/page-total and disables sample reload (no sample shown as your photo's extraction); accuracy is frozen pre-edit; case-variant names merge without losing balance; localStorage save failures are shown with a backup prompt; item field editable; confirm-once holds across page switches. Still no real photo extraction in the hosted demo — Kepler BYOM gate on Pintu's machine remains the path to that.

## v3 (29 Dec)
Photo-first kirana UX, plain Hindi, customer history + quick entry, backup restore, sample excluded from real totals, reconciliation gate on mismatch/duplicate/low-confidence, Devanagari numerals, handwritten-weakness disclosure, extraction race guard. Tests 28/28. Live: https://khatascan.xyz
