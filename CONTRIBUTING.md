# Contributing to MuhkamWare (دليل المساهمة في مُحْكَمْوِير)

Thank you for helping improve **MuhkamWare** — an open-access bilingual (`AR RTL / EN LTR`) Industrial Engineering and Operations Research decision platform. Every contribution must preserve mathematical accuracy, zero-defect validation discipline (`CHK Sheet`), and bilingual parity.

---

## Table of Contents

1. [How to Contribute](#how-to-contribute)
2. [Code of Conduct](#code-of-conduct)
3. [Engineering & Coding Style Guide](#engineering--coding-style-guide)
4. [Pull Request Process](#pull-request-process)
5. [Issue Templates](#issue-templates)

---

## How to Contribute

1. **Fork & Clone:** Fork the repository and create a topic branch from `main`:
   ```bash
   git checkout -b feat/decision-tree-enhancements
   ```
2. **Install Dependencies:** Ensure Node.js `>= 20.0.0` and npm `>= 10.0.0`, then run `npm install`.
3. **Run Baseline Verification:** Verify all existing tests and TypeScript checks pass before editing:
   ```bash
   npm test && npm run lint && npm run build
   ```
4. **Implement Changes:**
   - Mathematical formulas belong in pure engines (`src/utils/decisionTreeEngine.ts`, `src/utils/decisionTreeSolver.ts`, `src/utils/schedulingEngine.ts`) using `Decimal.js`.
   - Validation rules belong in `src/utils/decisionTreeChk.ts` or `src/utils/schedulingChk.ts`.
   - UI text must be added cleanly to both `src/i18n/locales/ar/{translation,scheduling}.json` and `src/i18n/locales/en/{translation,scheduling}.json`.
5. **Add Unit Tests:** Add or extend `*.test.ts` suites under `src/utils/__tests__/` covering happy paths, CHK failures, and boundary cases.

---

## Code of Conduct

All contributors and maintainers commit to fostering an open, respectful, and inclusive engineering community:
- Be constructive, objective, and courteous during code reviews and discussions.
- Focus critiques on code correctness, mathematical precision, accessibility, and maintainability — never on individuals.
- Respect bilingual (`Arabic` & `English`) cultural and typographic clarity across documentation and UI copy.
- Harassment, discrimination, or disrespectful behavior is strictly unacceptable.

---

## Engineering & Coding Style Guide

| Area | Standard |
| :--- | :--- |
| **Language** | Strict TypeScript (`tsc --noEmit` must pass with zero errors). |
| **Precision Math** | Always use `Decimal.js` (`precision: 20`, `ROUND_HALF_UP`) for monetary, probability, EVPI, OEE, Utilization, and Cycle Time arithmetic; never rely on raw binary floating-point arithmetic for equality checks. |
| **Styling** | Tailwind CSS v4 utility classes (`@import "tailwindcss";`). Avoid inline `style={{}}` attributes and separate `.css` files. |
| **RTL / LTR** | Support logical layout properties (`ps-*`, `pe-*`, `ms-*`, `me-*`, `text-start`) and keep SVG/Chart coordinate systems direction-safe. |
| **Pure Functions** | Keep Engine (`*Engine.ts`) and CHK (`*Chk.ts`) modules free of React hooks, browser DOM globals, or `localStorage`. |
| **Naming** | `PascalCase` for React components (`DecisionTreeOutput.tsx`, `SchedulingOutput.tsx`), `camelCase` for utilities/functions (`calculateEMV`, `calculateOee`), `CHK-XX` / `CHK-SCH-XX` prefix for verification rules. |
| **Tests** | Use `node:test` + `node:assert/strict` executed via `tsx --test`. |

---

## Pull Request Process

Before opening a Pull Request, ensure every item in the checklist is complete:

- [ ] Code builds cleanly (`npm run build`) and passes type-checking (`npm run lint`).
- [ ] All unit tests pass (`npm test`), including any new tests for changed logic or bug fixes.
- [ ] Both `ar/*.json` and `en/*.json` locale keys stay strictly synchronized.
- [ ] New CHK rules include bilingual `nameAr`/`nameEn`, `message`/`messageEn`, and actionable `action`/`actionEn` guidance.
- [ ] Public functions, interfaces, and formulas are documented in `docs/API.md` / `docs/SCHEDULING_API.md` and `CHANGELOG.md`.
- [ ] PR description states the mathematical rationale, affected components, and verification evidence.

---

## Issue Templates

### Bug Report Template

```markdown
### Bug Summary
<!-- Clear and concise description of the unexpected behavior -->

### Tool / Module Affected
- [ ] Decision Tree Engine / CHK (`decisionTreeEngine.ts` / `decisionTreeChk.ts`)
- [ ] Shift Scheduling Engine / CHK (`schedulingEngine.ts` / `schedulingChk.ts`)
- [ ] Service / Multi-Currency / Batch (`*Service.ts`)
- [ ] Monte Carlo Batch Runner (`DecisionMonteCarloBatchPanel.tsx`)
- [ ] Export (SheetJS `.xlsx` / jsPDF `.pdf`)
- [ ] UI / Charts / RTL Localization

### Steps to Reproduce & Input Payload
1. Load scenario / enter matrix:
   ```json
   {
     "probabilities": [],
     "payoffMatrix": [],
     "studyCost": 0
   }
   ```
2. Expected result (with manual calculation):
3. Actual result observed:

### Environment
- Node.js version:
- Browser & OS:
- Language Mode (`AR` / `EN`):
```

### Feature Request Template

```markdown
### Feature Title
<!-- Concise title of the proposed mathematical or UI capability -->

### Engineering / Academic Motivation
<!-- Explain the Operations Research problem, textbook formula, or workflow gap -->

### Proposed Specification
- Mathematical Equations (if applicable):
- Required CHK Validation Rule(s):
- UI / Export / Localization Impact (`AR` & `EN`):

### Acceptance Criteria
- [ ] Engine / CHK / Service changes isolated from UI
- [ ] Reference test case verified manually to 4 decimal places
- [ ] Unit tests & documentation updated
```
