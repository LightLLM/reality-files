# Test Report

**Updated:** 2026-11-29

## Automated

| Command | Result |
| --- | --- |
| `npm run test:unit` | **19/19 pass** (Case 001 + Case 002 E5 gates, 7-case registry) |
| `npm run test:types` | pass |
| `npm run lint` | pass |
| `npm run build` | pass |

## Case 001 simulation assertions

- E5 is **not** awarded after a single chamber mode record.
- E5 **is** awarded after directional + diffuse records.
- Reset clears chamber flags but keeps verified E5.

## Manual / platform

| Check | Status |
| --- | --- |
| Reddit Case 002 classic solve | Previously verified (1000/1000) |
| Reddit Case 001 Canvas slice | Pending (not today’s UTC case) |
| Keyboard-only Case 001 | Pending live |
| Mobile 375 CSS px | Pending |
