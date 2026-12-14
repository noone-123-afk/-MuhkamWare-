# MuhkamWare Decision Tree Analysis — API Reference (`docs/API.md`)

**المرجع البرمجي الشامل لطبقات المحرك، الخدمة، الفحص الذاتي (CHK)، الدوال المساعدة، ومكونات React**  
> **See also:** [`docs/SCHEDULING_API.md`](./SCHEDULING_API.md) for the **Production, Shift Scheduling & Internal Transport** API Reference (`schedulingEngine`, `schedulingService`, `schedulingChk`, `schedulingUtils`).

---

## Table of Contents
1. [Engine API (`src/utils/decisionTreeEngine.ts`)](#1-engine-api)
2. [Service API (`src/utils/decisionTreeService.ts`)](#2-service-api)
3. [CHK Verification API (`src/utils/decisionTreeChk.ts`)](#3-chk-api)
4. [Utilities API (`src/utils/decisionTreeUtils.ts`)](#4-utils-api)
5. [React Component API (`src/components/`)](#5-component-api)

---

## 1. Engine API
**الملف:** `src/utils/decisionTreeEngine.ts`  
**الاعتمادية الرياضية:** `Decimal.js` بدقة `20` خانة وتقريب `ROUND_HALF_UP`.

### `calculateEMV(payoffMatrix, probabilities)`
- **AR:** حساب القيمة النقدية المتوقعة ($\text{EMV}_j = \sum_i P_i \cdot V_{ji}$) لكل بديل.
- **EN:** Computes Expected Monetary Value for each decision alternative across all states of nature.
- **Parameters:**
  - `payoffMatrix: number[][]` — مصفوفة العوائد `[alternative][state]`
  - `probabilities: number[]` — متجه الاحتمالات `P_i` (يجب أن يساوي مجموعه `1.0 ± 0.001`)
- **Returns:** `number[]` — مصفوفة قيم `EMV` مقربة إلى منزلتين عشريتين.
- **Throws:** `Error` إذا كانت المصفوفة فارغة، أو أطوال الصفوف غير متطابقة، أو الاحتمالات خارج `[0, 1]` أو مجموعها $\neq 1.0$.
- **Example:**
  ```ts
  import { calculateEMV } from '../utils/decisionTreeEngine';
  const emvs = calculateEMV(
    [[500000, 200000, -100000], [400000, 300000, 0]],
    [0.3, 0.5, 0.2]
  ); // [230000, 270000]
  ```
- **Technical Note:** يستخدم تراكم `Decimal` لتفادي خطأ جمع الكسور العشرية (مثل `0.1 + 0.2 = 0.30000000000000004`).

---

### `findOptimalDecision(emvValues, alternativeNames?)`
- **AR:** تحديد البديل الأمثل وأعلى قيمة `EMV*` مع ترتيب جميع البدائل تنازلياً.
- **EN:** Identifies the optimal alternative maximizing EMV and builds a full descending ranking list.
- **Parameters:**
  - `emvValues: number[]` — قيم EMV المحسوبة
  - `alternativeNames?: string[]` — أسماء البدائل الاختيارية
- **Returns:** `{ maxEMV: number; maxIndex: number; optimalAlternative: string; allRankings: AlternativeRankingItem[]; recommendation: string }`
- **Throws:** `Error` إذا كانت `emvValues` فارغة.
- **Example:**
  ```ts
  const best = findOptimalDecision([230000, 270000, 225000], ['Expand', 'New Line', 'Status Quo']);
  // best.maxEMV === 270000, best.maxIndex === 1
  ```

---

### `calculateEfficiencyMetrics(emvValues, payoffMatrix, maxEMV)`
- **AR:** حساب مؤشرات الكفاءة والمخاطرة لكل بديل (النسبة المئوية من الأمثل، أسوأ عائد، أفضل عائد، والمدى).
- **EN:** Calculates percentage of optimal EMV, worst-case payoff, best-case payoff, and payoff range per alternative.
- **Parameters:**
  - `emvValues: number[]`
  - `payoffMatrix: number[][]`
  - `maxEMV: number`
- **Returns:** `AlternativeEfficiencyMetric[]` (`{ alternativeIndex, emv, percentageOfOptimal, worstCase, bestCase, range }`).
- **Example:**
  ```ts
  const metrics = calculateEfficiencyMetrics([230000, 270000], matrix, 270000);
  ```

---

### `calculateEPPI(payoffMatrix, probabilities)`
- **AR:** حساب العائد المتوقع مع المعلومات المثالية ($\text{EPPI} = \sum_i P_i \cdot \max_j V_{ji}$).
- **EN:** Computes Expected Payoff with Perfect Information by choosing the best payoff within each state of nature.
- **Parameters:** `payoffMatrix: number[][]`, `probabilities: number[]`
- **Returns:** `number`
- **Throws:** `Error` عند فشل `assertValidMatrixAndProbs`.
- **Example:**
  ```ts
  const eppi = calculateEPPI(matrix, [0.3, 0.5, 0.2]); // 310000
  ```

---

### `calculateEVPI(eppi, emvStar)`
- **AR:** حساب قيمة المعلومات المثالية ($\text{EVPI} = \text{EPPI} - \text{EMV}^*$) مع رفض القيم السالبة رياضياً.
- **EN:** Computes Expected Value of Perfect Information and enforces mathematical non-negativity (`EVPI >= 0`).
- **Parameters:** `eppi: number`, `emvStar: number`
- **Returns:** `number`
- **Throws:** `Error` إذا كان المدخل غير منتهٍ أو كانت `eppi - emvStar < -1e-6`.
- **Example:**
  ```ts
  const evpi = calculateEVPI(310000, 270000); // 40000
  ```

---

### `calculateNetEMV(emvStar, studyCost?)`
- **AR:** حساب صافي القيمة المتوقعة بعد خصم تكلفة الدراسة ($\text{Net EMV} = \text{EMV}^* - C_{\text{study}}$).
- **EN:** Computes Net Expected Monetary Value after deducting study/information cost.
- **Parameters:** `emvStar: number`, `studyCost?: number` (افتراضي `0`)
- **Returns:** `number`
- **Throws:** `Error` إذا كانت `emvStar` غير منتهية.
- **Example:**
  ```ts
  const net = calculateNetEMV(270000, 50000); // 220000
  ```

---

### `generateRecommendation(results)`
- **AR:** توليد نص توصية هندسية متكاملة يشمل البديل الأمثل و `EMV*` و `EPPI` و `EVPI` ومبرر شراء/رفض الدراسة.
- **EN:** Generates localized AR/EN executive decision recommendation including study cost justification (`C_study <= EVPI`).
- **Parameters:** `{ optimalName?: string; maxIndex?: number; emvStar: number; eppi: number; evpi: number; studyCost?: number; netEmv?: number; currency?: string; lang?: 'ar' | 'en' }`
- **Returns:** `string`
- **Example:**
  ```ts
  const msg = generateRecommendation({ optimalName: 'New Line', emvStar: 270000, eppi: 310000, evpi: 40000, studyCost: 50000, currency: 'USD', lang: 'en' });
  ```

---

### `computeDetailedEMV`, `findOptimalAlternative`, `computeDetailedEPPI`, `computeDetailedEVPI`, `computeDetailedNetEMV`, `buildDetailedRecommendation`, `solveDecisionTreeEngine`
- **AR:** دوال مهيكلة عالية الدقة + خط الأنابيب المتكامل `solveDecisionTreeEngine(input, options)` الذي ينفذ فحص `CHK-01..06` قبل الحساب وفحص `CHK-07` بعد الحساب ويتوقف فوراً عند وجود خطأ حرج.
- **EN:** Structured high-precision helpers and the full gated pipeline `solveDecisionTreeEngine(input: DecisionEngineInput, options?: DecisionEngineOptions): DecisionEngineOutput` supporting `'alt-by-state'` and `'state-by-alt'` orientations.
- **Returns:** `DecisionEngineOutput` (`{ success, currency, preValidation, postValidation, results, recommendation }`).

---

## 2. Service API
**الملف:** `src/utils/decisionTreeService.ts`

### `runDecisionTreeService(rawInput, optionsOrLang?)` / `performFullCalculation(inputData, optionsOrLang?)`
- **AR:** المنسق الكامل لدورة الحساب: توحيد العملة اختيارياً ← فحص المدخلات `CHK-01..06` ← المحرك الحسابي ← فحص المخرجات `CHK-07` ← بناء التوصية ومؤشرات الكفاءة وسجل التدقيق `auditLog`.
- **EN:** Full orchestration pipeline coordinating optional FX conversion, pre-validation (`CHK-01..06`), isolated Engine execution, post-validation (`CHK-07`), efficiency metrics, formatted strings, and audit logs.
- **Parameters:**
  - `inputData: DecisionEngineInput`
  - `optionsOrLang?: DecisionTreeServiceOptions | 'ar' | 'en'`
- **Returns:** `DecisionTreeServiceResponse`
  - `success: boolean`, `status: 'ok' | 'validation_failed'`
  - `validationReport`, `preValidation`, `postValidation`, `chkReport`
  - `calculations`, `results`, `recommendation`, `formattedMetrics`, `auditLog`, `error`
- **Throws:** لا يرمي استثناءات عند فشل المدخلات؛ بل يرجع `success: false` و `error` مترجم.
- **Example:**
  ```ts
  import { performFullCalculation } from '../utils/decisionTreeService';
  const res = performFullCalculation(input, 'ar');
  ```

---

### `performQuickCalculation(inputData, lang?)`
- **AR:** تنفيذ الحسابات مباشرة دون طبقة CHK لحلقات الحساسية المتكررة عالية السرعة.
- **EN:** Fast-path calculation bypassing CHK middleware overhead for high-frequency sensitivity sweeps.
- **Parameters:** `inputData: DecisionEngineInput`, `lang?: 'ar' | 'en'`
- **Returns:** `{ emv, emvValues, emvStar, optimalIndex, optimalName, eppi, evpi, netEmv, recommendation }`
- **Throws:** يرمي `Error` من المحرك إذا كانت المدخلات فاسدة رياضياً.

---

### `performBatchCalculation(scenarios, optionsOrLang?)`
- **AR:** تشغيل `performFullCalculation` على مصفوفة من السيناريوهات المتعددة مع تقرير CHK مستقل لكل سيناريو.
- **EN:** Batch-executes full validated calculations across multiple decision scenarios.
- **Parameters:** `scenarios: BatchDecisionScenario[]`, `optionsOrLang?: DecisionTreeServiceOptions | 'ar' | 'en'`
- **Returns:** `BatchDecisionScenarioResult[]`

---

## 3. CHK API
**الملف:** `src/utils/decisionTreeChk.ts`

### Individual Validators (`CHK-01` .. `CHK-07`)
| الدالة | المدخلات | الوصف (AR / EN) |
|---|---|---|
| `validateChk01ProbabilitySum(probabilities, tolerance?, nodeLabel?)` | `Array<number \| null \| undefined>` | التحقق من `|ΣP_i - 1.0| ≤ 0.001` باستخدام `Decimal.js` |
| `validateChk02ProbabilityRange(probabilities, stateLabels?)` | `Array<number \| null \| undefined>` | التحقق من `0 ≤ P_i ≤ 1` لجميع الحالات |
| `validateChk03AlternativesCount(alternativesCount, statesCount?)` | `number, number?` | التحقق من وجود `m ≥ 2` بدائل و `n ≥ 2` حالات |
| `validateChk04MatrixCompleteness(payoffs, altsCount, statesCount, allowAsymmetricRows?)` | `Array<Array<number \| null \| undefined>>` | خلو مصفوفة العوائد من الفراغات و `NaN` و `Infinity` |
| `validateChk05CurrencyConsistency(currencies)` | `string[]` | التحقق من توحيد العملة عبر جميع المدخلات (تحذير `Warning`) |
| `validateChk06StudyCostNonNegative(studyCost, upfrontCosts?)` | `number \| null \| undefined` | التحقق من `C_study ≥ 0` والتكاليف الأولية `≥ 0` |
| `validateChk07EvpiSanity({ calculationsReady, emvStar, eppi, evpi, studyCost? })` | `object` | التحقق من `EVPI = EPPI - EMV* ≥ 0` ومقارنة `C_study` بسقف `EVPI` |

### `runDecisionTreeChkSuite(input)` & `runDecisionTreeChkMiddleware(input, options?)`
- **AR:** تشغيل جميع قواعد الفحص بالترتيب مع إمكانية التوقف عند أول خطأ `Critical` (`stopOnFirstCritical`) وترجمة الرسائل عبر `i18next`.
- **EN:** Runs all 7 CHK checks sequentially, builds `criticalErrors`, `warnings`, `allFailures`, and bilingual summaries.
- **Returns:** `DecisionChkMiddlewareResult` (`{ allPassed, criticalPassed, passedCount, totalCount, results, haltedEarly, haltedAtCode, criticalErrors, warnings, allFailures, localizedSummary }`).
- **Helpers:**
  - `validationMiddleware(input, options?)` — واجهة متوافقة تدعم الحقول المختصرة `numAlternatives`, `payoffMatrix`, `studyCost`.
  - `toChkSuiteReport(result)` — تحويل النتيجة إلى تنسيق `ChkSuiteReport` الموحد للمنصة.

---

## 4. Utils API
**الملف:** `src/utils/decisionTreeUtils.ts`

| الدالة | التوقيع | الوصف (AR / EN) |
|---|---|---|
| `formatNumber` | `(value, decimals = 2) => string` | تنسيق الأرقام بفواصل الآلاف (`en-US`) |
| `formatCurrency` | `(value, currency = 'USD', decimals = 2) => string` | تنسيق المبلغ مع رمز العملة (`$`, `د.أ`, `€`, `£`, `ر.س`, `د.إ`) |
| `formatPercentage` | `(value, isDecimal = true, decimals = 2) => string` | تحويل القيمة إلى نسبة مئوية مقروءة |
| `convertCurrency` | `(value, from, to, rates?) => number` | تحويل العملة بدقة `Decimal.js` مع جدول أسعار صرف مرجعي |
| `convertCurrencyAmount` | `(amount, from, to, customRates?) => number` | تحويل مبلغ مالي بين عملتين مقرباً لمنزلتين |
| `convertDecisionInputCurrency` | `(input, targetCurrency, customRates?) => DecisionEngineInput` | توحيد عملة جميع خلايا المصفوفة وتكلفة الدراسة |
| `normalizeProbabilitiesDecimal` | `(probabilities: number[]) => number[]` | تطبيع الاحتمالات بحيث يساوي مجموعها `1.0000` تماماً |
| `calculateStatistics` | `(values: number[]) => { mean, median, min, max, stdDev }` | حساب المتوسط، الوسيط، الأدنى، الأقصى، والانحراف المعياري بدقة `Decimal.js` |
| `computePayoffSpan` | `(payoffMatrix: number[][]) => { min, max, span }` | استخراج حدود العائد والمدى العام |
| `transposePayoffMatrix` | `<T>(matrix: T[][]) => T[][]` | قلب المصفوفة بين `[state][alt]` و `[alt][state]` |
| `parseCSV` | `(csv: string) => Array<Record<string, string \| number>>` | تحليل نصوص CSV إلى مصفوفة كائنات |
| `downloadJSON` | `(data: unknown, filename?: string) => void` | تنزيل البيانات بصيغة JSON في المتصفح |
| `debounce` / `throttle` | `(func, wait/limit) => Function` | التحكم في معدل الاستدعاء التفاعلي |
| `generateId` / `deepClone` / `isValidEmail` | — | أدوات المعرفات والاستنساخ والتحقق البريدي |

### Export Utilities
- `downloadAuditedDecisionTreeSheetJs(params)` (`src/utils/decisionTreeSheetJsExport.ts`): تصدير مصنف Excel مدقق من 5 أوراق مع صيغ Excel حية وتقرير `CHK-01..07`.
- `buildAuditedDecisionTreePdf(params)` & `downloadAuditedDecisionTreePdf(params)` (`src/utils/decisionTreePdfAuditExport.ts`): تصدير تقرير تحقق PDF متكامل عبر `jsPDF` و `jspdf-autotable`.
- `runDecisionTreeMonteCarloBatchRunner(input)` (`src/utils/decisionTreeMonteCarlo.ts`): محرك الدفعات العشوائية لاختبار الحساسية (`Beta-PERT`, `Triangular`, `Normal`, `Uniform`, `Dirichlet`).

---

## 5. Component API
**المجلد:** `src/components/`

### `<DecisionTree forcedLang?: 'ar' | 'en' />`
- **الوصف:** المنسق الكامل للاستوديو باستخدام `useReducer` (`studioReducer`) مع إدارة الوضع الداكن، شريط الإجراءات (`Calculate` / `Reset`)، نافذة التأكيد المنبثقة (`role="dialog"`, إغلاق `Escape`)، وبوابة `CHK` ونتائج `Chart.js` ومحرك مونت كارلو.
- **State Actions:** `SET_LABEL`, `RESIZE_DIMENSIONS`, `SET_ALT_NAME`, `SET_STATE_NAME`, `SET_PROBABILITY`, `SET_PAYOFF`, `SET_CURRENCY`, `SET_STUDY_COST`, `NORMALIZE_PROBS`, `AUTO_FIX`, `LOAD_PRESET`, `IMPORT_DATA`, `RESET`.

### `<DecisionTreeInput ... />`
- **Props:** `state: DecisionTreeStudioState`, `lang: 'ar' | 'en'`, `onUpdateLabel`, `onResizeDimensions`, `onUpdateAlternativeName`, `onUpdateStateName`, `onUpdateProbability`, `onUpdatePayoff`, `onUpdateCurrency`, `onUpdateStudyCost`, `onNormalizeProbabilities`, `onLoadPreset`, `onImportQuickData`, `onReset`.
- **المزايا:** شريط تقدم حي لمجموع الاحتمالات عبر `<svg>`، تحرير ديناميكي `2..8`، استيراد سريع `CSV/JSON`، وأمثلة مرجعية جاهزة.

### `<DecisionTreeCHK report lang onAutoFix? canAutoFix? />`
- **Props:** `report: DecisionChkMiddlewareResult`, `lang: 'ar' | 'en'`, `onAutoFix?: (code?: DecisionChkRuleCode) => void`, `canAutoFix?: boolean`.
- **المزايا:** بانر حالة أخضر/أصفر/أحمر، بطاقات قواعد قابلة للطي مع شروحات تفاعلية (`RULE_TOOLTIPS`)، وإصلاح تلقائي فردي أو شامل لـ `CHK-01, 02, 04, 05, 06`.

### `<DecisionTreeOutput state response lang loading? onExportExcel onExportPdf? />`
- **Props:** `state`, `response: DecisionTreeServiceResponse`, `lang`, `loading?`, `onExportExcel: () => void`, `onExportPdf?: (snapshots: PdfVisualSnapshot[]) => void`.
- **المزايا:** 4 بطاقات KPI، 3 مخططات `Chart.js` (`Bar`, `Doughnut`, `Floating Risk Range`)، جدول قابل للفرز والتصفية (`searchPlaceholder`)، وأزرار `Excel` و `PDF` و `Print` و `JSON`.

### `<DecisionMonteCarloBatchPanel builderMode matrix customTree studyCost currency isTreeValid isAr chkMiddleware? onBatchResultChange? />`
- **المزايا:** إعداد حتى 6 دفعات متوازية (`Beta-PERT`, `Triangular`, `Normal`, `Uniform`)، جدول مقارنة الدفعات، مخطط نطاق `P5–P50–P95`، مدرج تكرار `EMV*`، ارتباط سبيرمان، وتصدير `PDF / CSV / JSON`.

### `<DecisionTreeEvpiView />`
- **الوصف:** شاشة المنتج الكاملة التي تضم 4 تبويبات: بناء الشجرة و EVPI/EVII/Break-Even/MonteCarlo، الاستوديو المصفوفي (`DecisionTree`)، الصياغة الرياضية (`KaTeX`)، ومنهجية التحقق (`CHK`).
