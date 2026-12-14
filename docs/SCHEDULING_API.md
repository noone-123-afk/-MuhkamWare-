# MuhkamWare Production & Shift Scheduling — API Reference (`docs/SCHEDULING_API.md`)

**المرجع البرمجي الشامل لطبقات المحرك الحسابي، طبقة الخدمة، قواعد الفحص الذاتي (`CHK-SCH-01..12`)، الدوال المساعدة، ومكونات الواجهة**

---

## Table of Contents
1. [Engine API (`src/utils/schedulingEngine.ts`)](#1-engine-api)
2. [Service API (`src/utils/schedulingService.ts`)](#2-service-api)
3. [CHK & Middleware API (`src/utils/schedulingChk.ts` & `schedulingChkMiddleware.ts`)](#3-chk-api)
4. [Utilities API (`src/utils/schedulingUtils.ts`)](#4-utils-api)
5. [React Component API (`src/components/Scheduling*.tsx`)](#5-component-api)

---

## 1. Engine API
**الملف:** `src/utils/schedulingEngine.ts`  
**الاعتمادية:** `Decimal.js` مضبوط بدقة `20` خانة وتقريب `ROUND_HALF_UP`. جميع الدوال نقية (`Pure Functions`) ومعزولة تماماً عن React والـ DOM.

### `calculateCycleTime(demand, availableTime)`
- **AR:** حساب زمن الدورة المطلوب / وقت التاكت ($\text{CT} = T_{\text{avail}} / D$) بالدقائق لكل وحدة.
- **EN:** Computes required Cycle / Takt Time (`availableTime / demand`) in minutes per unit.
- **Parameters:**
  - `demand: number` — الطلب المطلوب للوردية (`> 0`)
  - `availableTime: number` — الوقت الصافي المتاح للتشغيل بالدقائق (`> 0`)
- **Returns:** `CycleTimeResult` (`{ demand, availableTimeMin, cycleTimeMinPerUnit, cycleTimeFixed4 }`)
- **Throws:** `Error` إذا كانت `demand <= 0` أو `availableTime <= 0` أو قيمة غير منتهية (`NaN` / `Infinity`).
- **Example:**
  ```ts
  import { calculateCycleTime } from '../utils/schedulingEngine';
  const ct = calculateCycleTime(100, 450);
  // ct.cycleTimeFixed4 === '4.5000'
  ```

---

### `calculateUtilizationRate(actualOutput, maxCapacity)`
- **AR:** حساب معدل استخدام السعة الإنتاجية ($U = (\text{ActualOutput} / \text{MaxCapacity}) \times 100\%$) والفائض المتاح (`slackCapacity`) وعلم التجاوز (`isOverloaded`).
- **EN:** Computes capacity utilization ratio, percentage (`4 decimals`), slack capacity, and overload flag.
- **Parameters:**
  - `actualOutput: number` — الإنتاج الفعلي أو الزمن التشغيلي المطلوب (`>= 0`)
  - `maxCapacity: number` — السعة القصوى أو الوقت المتاح الكلي (`> 0`)
- **Returns:** `UtilizationResult` (`{ actualOutput, maxCapacity, utilizationRatio, utilizationPercent, utilizationFixed4, slackCapacity, isOverloaded }`)
- **Throws:** `Error` إذا كان `actualOutput < 0` أو `maxCapacity <= 0`.
- **Example:**
  ```ts
  const util = calculateUtilizationRate(400, 450);
  // util.utilizationFixed4 === '88.8889', util.slackCapacity === 50
  ```

---

### `calculateOee(availability, performance, quality)`
- **AR:** حساب الفعالية الشاملة للمعدات ($\text{OEE} = A \times P \times Q$) من النسب الكسرية الجاهزة.
- **EN:** Computes Overall Equipment Effectiveness from Availability, Performance, and Quality ratios.
- **Parameters:**
  - `availability: number` — معامل التوفر `[0..1]`
  - `performance: number` — معامل الأداء `[0..1.5]`
  - `quality: number` — معامل الجودة `[0..1]`
- **Returns:** `OeeResult` (`{ availabilityRatio, performanceRatio, qualityRatio, oeeRatio, availabilityPercent, performancePercent, qualityPercent, oeePercent, oeePercentFixed4, oeeRatioFixed4 }`)
- **Throws:** `Error` إذا خرج `availability` أو `quality` عن `[0, 1]` أو تجاوز `performance` القيمة `1.5`.
- **Example:**
  ```ts
  const oee = calculateOee(0.9, 0.85, 0.95);
  // oee.oeePercentFixed4 === '72.6750'
  ```

---

### `calculateOeeFromShopFloorData(params)`
- **AR:** اشتقاق ركائز `OEE` بدقة كسرية كاملة مباشرة من بيانات الورشة (دون تقريب مبكر لمعامل الأداء).
- **EN:** Derives exact rational `A`, `P`, `Q`, and `OEE` directly from planned time, downtime, setup, actual output, ideal output/cycle, and defects.
- **Parameters:** `{ plannedOperatingTimeMin, downtimeMin, setupTimeMin?, actualOutput, idealOutputInAvailableTime?, idealCycleTimeMin?, defectiveUnits }`
- **Returns:** `OeeResult`
- **Throws:** `Error` إذا استنفد التوقف + التجهيز وقت التشغيل المخطط، أو تجاوزت الوحدات المعيبة الإنتاج الفعلي، أو نقص معيار الأداء المثالي.
- **Example:**
  ```ts
  const oee = calculateOeeFromShopFloorData({
    plannedOperatingTimeMin: 400,
    downtimeMin: 40,
    actualOutput: 300,
    idealOutputInAvailableTime: 360,
    defectiveUnits: 15,
  });
  // oee.oeePercentFixed4 === '71.2500'
  ```

---

### `calculateShiftCapacity(shiftDuration, setupTime, cycleTime, demand)`
- **AR:** حساب السعة الصافية للوردية بعد خصم زمن التجهيز (`C_eff = (T_shift - T_setup) / t_cycle`)، عدد الوحدات الكاملة (`floor`)، وقت التاكت، ومعدلات الاستخدام.
- **EN:** Calculates net available shift time, effective capacity (`units`), whole units deliverable, Slack time, Takt time, and both net & shift-wide utilization percentages.
- **Parameters:** `shiftDuration: number`, `setupTime: number`, `cycleTime: number`, `demand: number`
- **Returns:** `ShiftCapacityResult`
- **Throws:** `Error` إذا كان `demand * cycleTime > shiftDuration` أو `setupTime >= shiftDuration`.
- **Example:**
  ```ts
  const cap = calculateShiftCapacity(480, 30, 4, 100);
  // cap.effectiveCapacityFixed4 === '112.5000', cap.wholeUnitsCapacity === 112
  ```

---

### `calculateInternalTransportCost(distance, quantity, costPerUnitDistance, options?)`
- **AR:** حساب عدد الرحلات (`ceil(Q / B)`), المسافة المقطوعة الإجمالية، زمن النقل الكلي شاملة التحميل/التفريغ ومعامل الازدحام، وتكلفة النقل الإجمالية ولكل وحدة.
- **EN:** Computes trips, total distance, transit duration, total transport cost, and unit handling cost.
- **Parameters:**
  - `distance: number` — مسافة المسار (`> 0`)
  - `quantity: number` — الكمية المنقولة (`> 0`)
  - `costPerUnitDistance: number` — تكلفة المسافة (`>= 0`)
  - `options?: { batchCapacity?, roundTrip?, speedPerMin?, loadUnloadTimeMin?, trafficFactor?, distanceCostUnit?, hourlyRate? }`
- **Returns:** `InternalTransportResult` (`{ distancePerTrip, quantity, costPerUnitDistance, tripsCount, totalDistance, totalTransportTimeMin, totalTransportCost, totalCostFixed4, costPerUnit }`)
- **Throws:** `Error` إذا كانت المسافة أو الكمية `<= 0` أو التكلفة `< 0`.

---

## 2. Service API
**الملف:** `src/utils/schedulingService.ts`

### `performFullCalculation(rawInput, language?)`
- **AR:** المنسق الرئيسي لتدفق البيانات الكامل: تطبيع الوحدات ← فحص `Pre-CHK (CHK-SCH-01..12)` ← استدعاء المحرك ← فحص `Post-CHK (OEE <= 100%)` ← توليد التوصية الهندسية بالعربية والإنجليزية وسجل التدقيق.
- **EN:** Full orchestration pipeline coordinating input normalization, Pre-CHK validation gate, isolated Engine calls, Output CHK verification, bilingual recommendations, and audit trail logging.
- **Parameters:**
  - `rawInput: SchedulingServiceInput`
  - `language?: 'ar' | 'en'` (افتراضي `'ar'`)
- **Returns:** `SchedulingServiceResponse` (`{ success, status, executedAt, currency, results, recommendation, recommendationAr, recommendationEn, chkPreReport, chkPostReport, chkReport, humanReadableReport, auditLog, error }`)
- **Error Handling:** لا يرمي استثناءات للواجهة؛ عند فشل `CHK` الحرج يعيد `status: 'validation_failed'`، وعند خطأ محرك غير متوقع يعيد `status: 'engine_error'`.

### `generateEngineeringRecommendation(results, language?)`
- **AR:** يولد نص التوصية الهندسية المفسر لمعدلات الاستخدام، نسبة التجهيز (`SMED > 25%`)، مستوى `OEE` (`<65%`, `65-85%`, `>=85%`)، وتكلفة النقل الداخلي.
- **EN:** Generates actionable bilingual recommendation text covering capacity utilization, changeover overhead, OEE tiers, and transport cost.
- **Returns:** `string`

---

## 3. CHK API
**الملفات:** `src/utils/schedulingChk.ts` و `src/utils/schedulingChkMiddleware.ts`

### Individual Validators (`CHK-SCH-01` .. `CHK-SCH-12`)
| الدالة | التوقيع | الأولوية | الوصف |
|---|---|---|---|
| `checkChkSch01PositiveCoreInputs` | `(demand, shiftDuration, idealCycleTime)` | `Critical` | `D > 0`, `0 < T_shift <= 1440`, `t_ideal > 0` |
| `checkChkSch02ShiftCapacity` | `({ shiftDuration, setupTime, downtime?, cycleTime?, demand?, runTime? })` | `Critical` | `run + setup + downtime <= shiftDuration` |
| `checkChkSch03OeeAndQualityBounds` | `({ totalProduced?, defectiveUnits?, availability?, performance?, qualityRate? })` | `Critical` | `A, P, Q in [0, 1]` و `defects <= total` |
| `checkChkSch04UtilizationRate` | `({ shiftDuration, setupTime, idealCycleTime, demand, utilizationOverride?, totalProduced?, defectiveUnits? })` | `Warning` | `U <= 100%` وتغطية الطلب |
| `checkChkSch05SetupRatio` | `(setupTime, shiftDuration, maxRatioPercent = 25)` | `Warning` | نسبة التجهيز `<= 25%` (`SMED`) |
| `checkChkSch06DataCompleteness` | `(inputData)` | `Critical` | اكتمال الحقول واللا سلبية |
| `checkChkSch07TransportParameters` | `({ routes?, mheSpeedMPerMin?, trafficFactor? })` | `Critical` | المسافات `> 0`, سعة الحاوية `>= 1`, الازدحام `>= 1` |
| `checkChkSch08MheUtilization` | `({ routes?, shiftDuration, mheSpeedMPerMin?, trafficFactor?, mheCount? })` | `Warning` | إشغال الرافعات `<= 85%` والسرعة `<= 200 m/min` |
| `checkChkSch09ShiftUnitAndFatigue` | `(shiftDuration)` | `Warning` | كشف إدخال الساعات `< 60` والإجهاد `> 720 min` |
| `checkChkSch10PerformanceRealism` | `({ shiftDuration, setupTime, downtime?, idealCycleTime, totalProduced?, runTime?, performanceOverride? })` | `Warning` | واقعية الأداء `P <= 105%` |
| `checkChkSch11DiscreteIntegrality` | `(inputData)` | `Critical` | أعداد صحيحة للإنتاج والمعيبة والرافعات والحاويات والطاقم |
| `checkChkSch12RosterFeasibility` | `({ weeklyNeed?, maxStaff? })` | `Critical` | `maxStaff >= ceil(ΣNeed / 5)` و `>= maxDayNeed` |

### `validationMiddleware(inputData, calculatedResults?, options?)`
- **Parameters:** `inputData: SchedulingChkInputData`, `calculatedResults: SchedulingCalculatedMetrics | null`, `options?: { lang?: 'ar' | 'en'; stopOnFirstCritical?: boolean }`
- **Returns:** `SchedulingMiddlewareReport` (`{ isValid, canProceed, canProceedWithWarnings, haltedEarly, haltedAtCode, summary, results, criticalErrors, warnings, passed, message, messageEn }`)
- **Helpers:**
  - `getValidationReport(report, language?) => string` — يطبع تقرير التدقيق النصي الثنائي اللغة.
  - `toSchedulingChkSuiteReport(report) => ChkSuiteReport` — يحوّل التقرير لصيغة لوحة المنصة الموحدة `ChkSheetPanel`.

---

## 4. Utils API
**الملف:** `src/utils/schedulingUtils.ts`

| الدالة | التوقيع | الوصف |
|---|---|---|
| `convertSchedulingTime` | `(value, fromUnit, toUnit, hoursPerWorkday = 8) => number` | تحويل `min ↔ hr ↔ day` بدقة `Decimal.js` |
| `minutesToHours` / `hoursToMinutes` | `(val: number) => number` | اختصارات تحويل الدقائق والساعات |
| `minutesToWorkdays` / `workdaysToMinutes` | `(val, hoursPerWorkday = 8) => number` | تحويل الدقائق وأيام العمل القياسية |
| `roundDecimal` | `(value: number, decimals = 4) => number` | تقريب رقم عشري وفق `ROUND_HALF_UP` |
| `formatFixedDecimal` | `(value: number, decimals = 4) => string` | تنسيق نصي ثابت المنازل (`'4.5000'`) |
| `formatSchedulingNumber` | `(value: number, decimals = 2) => string` | تنسيق الأرقام بفواصل الآلاف (`'1,234.50'`) |
| `formatSchedulingPercentage` | `(value: number, isRatio = false, decimals = 2) => string` | تنسيق النسبة المئوية (`'71.25%'`) |
| `formatSchedulingCurrency` | `(amount: number, currency = 'USD', decimals = 2) => string` | تنسيق العملة مع الرمز (`'95.60 SAR'`) |
| `sanitizeNumericInput` | `(raw, fallback = NaN) => number` | تنظيف النصوص ذات الفواصل وتحويلها لأرقام محدودة |
| `normalizeSchedulingData` | `(raw: SchedulingRawInput) => NormalizedPayload` | تحويل مدخلات النماذج (بما فيها `hr/day`) إلى الدقائق |

---

## 5. Component API
**المجلد:** `src/components/`

| المكون | الوظيفة الأساسية | الخصائص الرئيسية (`Props`) |
|---|---|---|
| `<SchedulingComponent />` | منسق الاستوديو بـ `useReducer` ونافذة التأكيد وتبديل اللغة والوضع الداكن | `forcedLang?: 'ar' \| 'en'` |
| `<SchedulingInput />` | بطاقات الإدخال الأربع مع التحقق الفوري (`Valid / Invalid`) والأمثلة المرجعية | `state, lang, fieldErrors, onChangeField, onReset, onLoadPreset` |
| `<SchedulingCHK />` | عرض نتائج `CHK-SCH-01..12` مع تصنيف الحرجة/التحذيرات/الناجحة وزر الإصلاح التلقائي | `report, lang, onAutoFix?, canAutoFix?` |
| `<SchedulingOutput />` | 4 بطاقات KPI، مقياس `OEE` الدائري، مخطط السعة vs الطلب (`Chart.js`)، وتصدير Excel/PDF | `state, response, lang, loading?, onExportExcel, onExportPdf` |
| `<ShiftSchedulingProductView />` | الشاشة الشاملة للمنتج (الجدولة المعملية + ILP 7 أيام + مخطط جانت + KaTeX + CHK) | `—` |
