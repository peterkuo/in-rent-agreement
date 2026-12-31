# HANDOFF — in-rent-agreement

- **Status**: `PUBLISHED_UPGRADED` (`v003` — T1-URGENT #27 statutory fix & `calculator-kit v1.2` upgrade pushed to `origin/main`)
- **Updated**: `2026-12-31`
- **Shell**: `calculator-kit v1.1.0` / locked `v1.1.0-shell` (`SHELL_VERIFIED: true`)
- **Law Spec**: `docs/LAW-SPEC.md` — `R0-VERIFIED` (`check-law-spec.mjs --require-r0-verified` PASS)
- **Test Profile**: `tools/test-profile.json` (`R219 confirmed v003`)
- **Hard Gates**: All 8/8 gates verified via `run-all-gates.mjs in-rent-agreement` (34 Oracles, 10 R230 checks, 0 lint errors/warnings)
- **Independent Jury 2.2 Audit**: R1 **PASS — 98/100** (0 P0, 0 P1, 3 P2)

## Notes for GH Publisher
- Run standard single-line repo creation, push to `main`, enable GitHub Pages, and enqueue `directory-queue` using `tools/directory-names.json`.
