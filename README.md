# مُحْكَمْوِير — MuhkamWare Decision Tree Analysis Tool

**أداة تحليل شجرة القرارات وقيمة المعلومات المثالية (`EVPI`) ضمن منصة مُحْكَمْوِير للهندسة الصناعية وبحوث العمليات**  
**Enterprise Decision Tree Analysis, Perfect Information Valuation (`EVPI`), and Stochastic Sensitivity Workbench**

[![License: MIT](https://img.shields.io/badge/License-MIT-122D4A.svg)](./LICENSE)
[![Bilingual](https://img.shields.io/badge/i18n-Arabic%20RTL%20%2F%20English%20LTR-0B5394)](#)
[![Precision](https://img.shields.io/badge/Math-Decimal.js%2020--digit-137333)](#)
[![Verification](https://img.shields.io/badge/Audit-CHK--01..07%20%2B%20V%26V-C89B3C)](#)

---

## 1. معلومات المشروع (`Project Overview`)

### الوصف بالعربية
تُعد أداة **تحليل شجرة القرارات (`Decision Tree Analysis Tool`)** ضمن منصة **مُحْكَمْوِير (`MuhkamWare`)** نظام دعم قرار كمّي متكامل للمهندسين والمديرين لتحليل الخيارات الاستراتيجية في ظل ظروف عدم اليقين. تعتمد الأداة على حسابات **Decimal.js** عالية الدقة (20 خانة عشرية) لمنع أخطاء الفاصلة العائمة، وتربط المحرك الحسابي ببوابة فحص ذاتي صارمة (**CHK-01 .. CHK-07**) تمنع إنتاج أي نتائج مغلوطة قبل التحقق الرياضي الكامل.

### English Description
The **MuhkamWare Decision Tree Analysis Tool** is a production-grade quantitative decision-making workbench built for Industrial Engineering and Operations Research workflows under uncertainty. It computes backward-induction **EMV\***, **EPPI**, **EVPI**, **Net EMV**, Bayesian **EVII**, exponential utility (**Certainty Equivalent**), and multi-batch **Monte Carlo** stochastic sensitivity using **Decimal.js** precision arithmetic, governed by an automated 7-rule engineering verification gate (**CHK-01..CHK-07**).

### الميزات الرئيسية (`Key Features` — 12+ Core Capabilities)
1. **دعم ثنائي اللغة واتجاه النص (`Bilingual RTL/LTR`):** واجهة كاملة باللغتين العربية (`RTL`) والإنجليزية (`LTR`) مع تبديل فوري وحفظ التفضيلات.
2. **معالج حسابي بدقة مالية (`Decimal.js 20-Digit Precision`):** حسابات `EMV` و `EMV*` و `EPPI` و `EVPI` و `Net EMV` خالية من أخطاء التقريب الثنائية (`IEEE 754`).
3. **بوابة الفحص الذاتي (`CHK-01 .. CHK-07 Self-Check Gate`):** تدقيق تلقائي لمجموع الاحتمالات، النطاق `[0,1]`، أبعاد المصفوفة، اكتمال الخلايا، اتساق العملة، تكلفة الدراسة، ولا سلبية `EVPI`، مع أزرار **إصلاح تلقائي (`Auto-Fix`)**.
4. **وضعا نمذجة متكاملان (`Payoff Matrix & Sequential Multi-Stage Tree`):** دعم كل من مصفوفات العوائد (`m × n`) والأشجار التسلسلية متعددة المراحل مع رسم تفاعلي عبر **D3.js**.
5. **استوديو الرسوم البيانية التفاعلية (`Chart.js Studio`):** مخطط الأعمدة لمقارنة `EMV`، المخطط الحلقي لتوزيع `EMV* / EPPI / EVPI`، ومخطط نطاق المخاطر (`Worst → Best Case`).
6. **جدول مخرجات قابل للفرز والتصفية (`Sortable & Filterable Rankings`):** تصفية فورية للبدائل وفرز حسب الترتيب أو `EMV` أو النسبة للأمثل أو نطاق المخاطر.
7. **تحليل الحساسية ونقطة التعادل (`One-Way Sweep & Break-Even Probability`):** استكشاف لحظي لانقلاب القرار الأمثل عبر تغيير احتمالات حالات الطبيعة.
8. **التحليل البايزي للمعلومات الناقصة (`EVII Bayesian Panel`):** حساب قيمة المعلومات التجريبية/الاستطلاعية (`EVII`) قبل تكليف دراسات السوق.
9. **منفّذ دفعات محاكاة مونت كارلو (`Monte Carlo Stochastic Batch Runner`):** اختبار استقرار القرار تحت توزيعات `Beta-PERT` و `Triangular` و `Normal` و `Uniform` وسحب ديريكليه (`Dirichlet`) للاحتمالات، مع مدرج تكرار `EMV*` ومعاملات ارتباط سبيرمان (`Spearman ρ`).
10. **تصدير Excel المدقق بالصيغ الحية (`SheetJS + ExcelJS`):** توليد مصنفات `.xlsx` متعددة الأوراق تتضمن صيغ Excel حية وتقرير تدقيق `CHK-01..07`.
11. **تصدير تقرير التحقق المنسق (`Audited PDF Export via jsPDF`):** إنشاء تقارير تدقيق PDF متعددة الصفحات مع الجداول المنسقة، لقطات المخططات، وأختام التحقق.
12. **الوضع الداكن وإمكانية الوصول (`Dark Theme, Modal Confirmations & WCAG AA`):** دعم الوضع الداكن، اختصارات لوحة المفاتيح (`Escape` للنوافذ المنبثقة)، والطباعة المباشرة (`@media print`).

### لقطة شاشة (`Screenshot Preview`)

```text
+---------------------------------------------------------------------------------------------------+
|  MuhkamWare · Decision Tree Analysis Studio                     [AR / EN]   [Dark / Light Mode]   |
+---------------------------------------------------------------------------------------------------+
|  1. Input Parameters & Matrix (m x n)           |  Live ΣP_i = 100.0%  [Normalize 100%] [Presets] |
|  [ Expand Plant ]  [ New Line ]  [ Status Quo ] |  Study Cost (C_study): 50,000 USD               |
+---------------------------------------------------------------------------------------------------+
|  2. Analysis Actions & Engineering CHK Gate     |  [Calculate Results]  [Reset]  [Auto-Fix CHK]   |
|  CHK-01 PASS | CHK-02 PASS | CHK-03 PASS | CHK-04 PASS | CHK-05 PASS | CHK-06 PASS | CHK-07 PASS  |
+---------------------------------------------------------------------------------------------------+
|  3. Executive KPIs & Interactive Charts         |  [Audited .xlsx] [Audited PDF] [Print] [JSON]   |
|  EMV*: $270,000   EPPI: $310,000   EVPI: $40,000   Net EMV: $220,000                              |
|  [ Chart.js: EMV Bar Chart ]   [ Chart.js: EMV*/EPPI/EVPI Doughnut ]   [ Risk Range Floating Bar ]|
+---------------------------------------------------------------------------------------------------+
|  4. Monte Carlo Batch Sensitivity Runner (Beta-PERT / Triangular / Normal / Uniform)              |
|  EMV* Histogram · Policy Flip Rate % · P5..P95 Interval · Spearman Risk Drivers                   |
+---------------------------------------------------------------------------------------------------+
```

> *ملاحظة:* استبدل هذا المخطط التوضيحي بصورة فعلية عند النشر (`docs/screenshots/decision-tree-studio.png`).

---

## 2. التثبيت والتشغيل (`Installation & Running`)

### المتطلبات (`System Requirements`)
- **Node.js:** `>= 20.0.0` (يوصى بـ Node 22 LTS)
- **npm:** `>= 10.0.0`
- **المتصفحات المدعومة:** Chrome/Edge 110+، Firefox 115+، Safari 16+ (راجع `browserslist` في `package.json`)

### خطوات التثبيت (`5-Step Installation`)
1. **استنساخ المستودع (`Clone Repository`):**
   ```bash
   git clone https://github.com/muhkamware/muhkamware-platform.git
   cd muhkamware-platform
   ```
2. **التحقق من إصدار Node و npm:**
   ```bash
   node -v && npm -v
   ```
3. **تثبيت الاعتماديات (`Install Dependencies`):**
   ```bash
   npm install
   ```
4. **إعداد متغيرات البيئة (`Configure Environment`):**
   ```bash
   cp .env.example .env
   ```
5. **تشغيل خادم التطوير وفتح الأداة:**
   ```bash
   npm run dev
   ```
   ثم افتح المتصفح على `http://localhost:3000/departments/industrial-engineering/operations-research/decision-tree`.

### أوامر التشغيل (`CLI Scripts`)
| الأمر | الوظيفة |
|---|---|
| `npm run dev` | تشغيل خادم التطوير (`tsx server.ts`) على المنفذ `3000` |
| `npm run build` | بناء حزمة الإنتاج عبر `vite build` داخل `dist/` |
| `npm start` | تشغيل خادم الإنتاج (`node server.ts`) على المنفذ `3000` |
| `npm test` | تشغيل جميع حزم اختبارات الوحدة والتكامل (`tsx --test`) |
| `npm run test:coverage` | تشغيل الاختبارات مع تقرير تغطية الكود (`node --experimental-test-coverage`) |
| `npm run lint` | فحص الأنواع عبر TypeScript (`tsc --noEmit`) |
| `npm run format` | فحص القواعد البرمجية وتنسيق الكود عبر ESLint (`eslint .`) |

### متغيرات البيئة (`Environment Variables`)
| المتغير | المطلوب | الوصف |
|---|---|---|
| `APP_URL` | اختياري محلياً / تلقائي في Cloud Run | عنوان الاستضافة الأساسي للتطبيق (`http://localhost:3000` محلياً) |
| `PORT` | اختياري (الافتراضي `3000`) | منفذ خادم Express في `server.ts` |
| `GEMINI_API_KEY` | اختياري (غير مطلوب لحسابات شجرة القرارات) | مفتاح الخدمات الاختيارية على مستوى المنصة في `.env.example` |

---

## 3. بنية المشروع (`Project Architecture & Directory Tree`)

```text
muhkamware/
├── .env.example                                  # قالب متغيرات البيئة
├── CHANGELOG.md                                  # سجل التغييرات وفق Keep a Changelog
├── CONTRIBUTING.md                               # دليل المساهمة وقواعد الجودة
├── LICENSE                                       # رخصة MIT (MuhkamWare Team 2026)
├── PHASE1_ENGINEERING_SPEC.md                    # المواصفات الهندسية والرياضية الأساسية
├── README.md                                     # التوثيق الرئيسي للأداة والمنصة
├── package.json                                  # الاعتماديات والسكربتات ومعايير التشغيل
├── server.ts                                     # خادم Express + Vite middleware على المنفذ 3000
├── docs/
│   ├── API.md                                    # مرجع واجهات البرمجة (Engine/Service/CHK/Utils/UI)
│   ├── DEVELOPER.md                              # دليل المطور والمعمارية والاختبار والنشر
│   ├── REFERENCE_TEST_CASES.md                   # 3 حالات اختبار مرجعية محلولة يدوياً ورقمياً
│   └── SESSION_1_DECISION_TREE_GUIDE.md          # دليل الجلسة الهندسية الأولى لشجرة القرارات
└── src/
    ├── i18n/
    │   ├── translations.ts                       # نوع AppLang ومفاتيح الواجهة العامة
    │   └── locales/
    │       ├── ar/translation.json               # نصوص الأداة ورسائل CHK والأخطاء بالعربية
    │       └── en/translation.json               # نصوص الأداة ورسائل CHK والأخطاء بالإنجليزية
    ├── utils/
    │   ├── chkEngine.ts                          # محرك تقارير CHK العام بالمنصة
    │   ├── decisionTreeChk.ts                    # قواعد CHK-01..07 و middleware الفحص المتسلسل
    │   ├── decisionTreeEngine.ts                 # محرك الحسابات الرياضية المعزول (Decimal.js)
    │   ├── decisionTreeService.ts                # طبقة التنسيق (Pre-CHK -> Engine -> Post-CHK)
    │   ├── decisionTreeUtils.ts                  # دوال تنسيق الأرقام والعملات والتطبيع والإحصاء
    │   ├── decisionTreeSolver.ts                 # محلل الأشجار التسلسلية والحساسية والمنفعة
    │   ├── decisionTreeMonteCarlo.ts             # محرك محاكاة مونت كارلو للدفعات العشوائية
    │   ├── decisionTreeSheetJsExport.ts          # مُصدّر مصنف Excel المدقق عبر SheetJS (.xlsx)
    │   ├── decisionTreeExcel.ts                  # مُصدّر مصنف Excel التفاعلي عبر ExcelJS
    │   ├── decisionTreePdfAuditExport.ts         # مُصدّر تقرير التحقق المدقق عبر jsPDF
    │   └── __tests__/
    │       ├── decisionTreeChk.test.ts           # اختبارات قواعد CHK-01..07 والوسيط
    │       ├── decisionTreeEngine.test.ts        # اختبارات معادلات المحرك وحالات التوقف الحرج
    │       ├── decisionTreeService.test.ts       # اختبارات طبقة الخدمة والتكامل والعملات
    │       ├── decisionTreeMonteCarlo.test.ts    # اختبارات محاكاة مونت كارلو والتوزيعات
    │       ├── decisionTreeSheetJsExport.test.ts # اختبارات تصدير SheetJS (.xlsx)
    │       ├── decisionTreePdfAuditExport.test.ts# اختبارات تصدير تقارير jsPDF المدققة
    │       └── decisionTreeUiSuite.test.ts       # اختبارات تكامل الواجهة وملفات الترجمة AR/EN
    └── components/
        ├── DecisionTree.tsx                      # المكون المنظم للاستوديو (useReducer + Modal + 4 أقسام)
        ├── DecisionTreeInput.tsx                 # مصفوفة الإدخال الديناميكية وأداة الاستيراد السريع
        ├── DecisionTreeOutput.tsx                # لوحة المخرجات، رسوم Chart.js، الفرز، والتصدير
        ├── DecisionTreeCHK.tsx                   # لوحة عرض CHK-01..07 مع الشرح والإصلاح التلقائي
        ├── DecisionTreeEvpiView.tsx              # الواجهة المتكاملة الكاملة (المصفوفة + D3 + EVII + Studio)
        ├── DecisionMonteCarloBatchPanel.tsx      # واجهة منفّذ دفعات محاكاة مونت كارلو العشوائية
        ├── DecisionMonteCarloPanel.tsx           # محاكي التوزيع الطبيعي السريع للبدائل
        ├── DecisionEviiBayesPanel.tsx            # لوحة حساب قيمة المعلومات الناقصة EVII (Bayes)
        ├── DecisionBreakEvenChart.tsx            # مخطط نقطة التعادل الاحتمالية p*
        └── D3DecisionTreeDiagram.tsx             # رسم شجرة القرارات التفاعلي عبر D3.js
```

### تدفق البيانات (`Data Flow Diagram`)

```text
[ User Input (Matrix / Sequential Tree / Study Cost / Currency) ]
                                │
                                ▼
[ Pre-Validation Gate: runDecisionTreeChkMiddleware (CHK-01 .. CHK-06) ]
                                │
                 ┌──────────────┴──────────────┐
                 │ Critical FAIL               │ Critical PASS
                 ▼                             ▼
      [ HALT + Error Report ]       [ Processing Engine (Decimal.js) ]
      [ + Auto-Fix Suggestions ]    [ EMV, EMV*, EPPI, EVPI, Net EMV ]
                                               │
                                               ▼
                         [ Post-Validation Gate: CHK-07 (EVPI ≥ 0 & Study Ceiling) ]
                                               │
                                               ▼
        ┌──────────────────────────────────────┼──────────────────────────────────────┐
        ▼                                      ▼                                      ▼
[ Chart.js & D3 Visuals ]        [ Monte Carlo Batch Runner ]          [ Audited Exports ]
[ Bar / Doughnut / Risk ]        [ PERT / Triangular / Normal ]        [ SheetJS / jsPDF / JSON ]
```

---

## 4. دليل الاستخدام (`User Guide`)

### 5 خطوات عملية للتحليل
1. **تهيئة أبعاد النموذج (`Configure Dimensions & Currency`):** حدد عدد البدائل ($m \ge 2$) وحالات الطبيعة ($n \ge 2$) والعملة الموحدة (`USD` / `SAR` / `JOD` / `EUR`) وتكلفة الدراسة المحتملة ($C_{\text{study}}$).
2. **إدخال الاحتمالات ومصفوفة العوائد (`Enter Probabilities & Payoffs`):** أدخل أسماء البدائل وحالات الطبيعة واحتمالاتها وتدفقاتها النقدية، أو اختر سيناريو مرجعياً جاهزاً (مثل حالة توسعة خط الإنتاج أو الطاقة المتجددة).
3. **التدقيق والاعتماد عبر بوابة CHK (`Verify via CHK Gate`):** راقب مؤشر مجموع الاحتمالات $\sum P_i = 1.000$؛ وفي حال ظهور خطأ في `CHK-01..06` استخدم زر **الإصلاح التلقائي (`Auto-Fix`)** أو زر التطبيع `100%`.
4. **تنفيذ الحساب واستعراض الرسوم (`Calculate & Inspect Charts`):** اضغط **احسب النتائج** لمراجعة `EMV*` و `EPPI` و `EVPI` و `Net EMV` والتوصية، مع مقارنة الأعمدة والمخطط الحلقي ونطاق المخاطر وفرز الجدول.
5. **اختبار الحساسية والتصدير المدقق (`Stress-Test & Export`):** شغّل **محاكي دفعات مونت كارلو** لاختبار انقلاب القرار تحت عدم اليقين العشوائي، ثم صدّر النتائج كـ **Excel مدقق (SheetJS)** أو **تقرير تحقق PDF (jsPDF)** أو **JSON**.

### حالات الاستخدام العملية (`Use Cases`)
- **التخطيط الصناعي والطاقة الإنتاجية:** المفاضلة بين توسعة مصنع قائم أو إنشاء خط إنتاج جديد أو الإبقاء على الوضع الراهن في ظل تقلبات الطلب.
- **مشاريع الطاقة المتجددة:** اختيار التقنية المثلى (شمسي، رياح، نظام هجين) مع تقلبات الطقس وتكاليف الدراسات المناخية.
- **تقييم جدوى دراسات السوق (`EVPI / EVII`):** تحديد السقف الأقصى المالي المبرر دفعه لشركة استشارات قبل التعاقد.

### الأسئلة الشائعة (`FAQ — 10 Questions`)
1. **ما الفرق بين `EMV*` و `EPPI`؟**  
   `EMV*` هو أعلى عائد متوقع في ظل عدم اليقين الحالي، بينما `EPPI` هو العائد المتوقع لو كنا نعلم مسبقاً أي حالة طبيعة ستحدث قبل اتخاذ القرار.
2. **ماذا تعني قيمة `EVPI` عملياً؟**  
   تمثل الحد الأعلى للمبلغ الذي يستحق دفعه مقابل الحصول على معلومات تامة تزيل عدم اليقين (`EVPI = EPPI - EMV*`).
3. **متى تكون تكلفة الدراسة مبررة اقتصادياً؟**  
   تكون مبررة فقط عندما تكون $C_{\text{study}} \le \text{EVPI}$؛ وإلا فإن صافي المنفعة لا يغطي تكلفة المعلومة.
4. **لماذا يتوقف الحساب إذا لم يساوِ مجموع الاحتمالات 100%؟**  
   لأن قاعدة `CHK-01` تفرض قانون الاحتمالات الكلية $|\sum P_i - 1.0| \le 0.001$ لضمان صحة `EMV` و `EPPI`.
5. **ما الفائدة من زر الإصلاح التلقائي (`Auto-Fix`)؟**  
   يعيد تطبيع الاحتمالات بدقة `Decimal.js` إلى `1.0000`، ويزيل القيم السالبة من الاحتمالات وتكاليف الدراسة، ويكمل القيم غير المنتهية بأمان.
6. **هل تقبل المصفوفة قيماً سالبة (خسائر) في العوائد؟**  
   نعم، عوائد البدائل $V_{ij}$ تقبل أي رقم حقيقي موجب أو سالب أو صفر (مثل خسائر الركود).
7. **ما الفرق بين الوضع التفاعلي `Matrix` ووضع `Sequential Tree`؟**  
   وضع المصفوفة يعالج قراراً من مرحلة واحدة وحالات طبيعة مشتركة، بينما وضع الشجرة التسلسلية يدعم قرارات لاحقة مشروطة بنتائج فرص سابقة.
8. **ما المقصود بمعدل انقلاب القرار (`Policy Flip Rate`) في مونت كارلو؟**  
   هو النسبة المئوية للمحاكايات العشوائية التي يتغير فيها البديل الفائز مقارنة بالبديل الأساسي الحتمي.
9. **ما الفرق بين تصدير `SheetJS` وتصدير `jsPDF`؟**  
   ملف `SheetJS (.xlsx)` ينتج مصنف Excel بصيغ حية وأوراق تدقيق `CHK`، بينما `jsPDF` يولد تقرير تدقيق PDF احترافياً جاهزاً للأرشفة والمشاركة التنفيذية.
10. **هل تُحفظ بيانات السيناريوهات على خادم خارجي؟**  
    تُعالج الحسابات محلياً في المتصفح بدقة كاملة، ويمكن حفظ السيناريوهات محلياً عبر `localStorage` أو تصديرها كملفات JSON/Excel/PDF.

---

## 5. التوثيق التقني (`Technical Documentation`)

### المعادلات الرياضية (`LaTeX Equations`)

- **القيمة النقدية المتوقعة لكل بديل ($A_j$):**
  $$\text{EMV}_j = \sum_{i=1}^{n} P_i \cdot (V_{ji} - C_{0,j})$$
- **القرار الأمثل (`EMV*`):**
  $$\text{EMV}^* = \max_{j \in \{1,\dots,m\}} \text{EMV}_j$$
- **العائد المتوقع مع المعلومات المثالية (`EPPI`):**
  $$\text{EPPI} = \sum_{i=1}^{n} P_i \cdot \max_{j \in \{1,\dots,m\}} (V_{ji} - C_{0,j})$$
- **قيمة المعلومات المثالية (`EVPI`):**
  $$\text{EVPI} = \text{EPPI} - \text{EMV}^* \ge 0$$
- **صافي القيمة المتوقعة بعد تكلفة الدراسة (`Net EMV`):**
  $$\text{Net EMV} = \text{EMV}^* - C_{\text{study}}$$

### قواعد الفحص الذاتي السبع (`CHK-01 .. CHK-07`)
| الرمز | القاعدة | الشرط الرياضي / المنطقي | الأولوية | المعيار |
|---|---|---|---|---|
| **CHK-01** | مجموع الاحتمالات | $\left|\sum_{i=1}^{n} P_i - 1.0\right| \le 0.001$ | `Critical` | ISO 31000 / Mathematical |
| **CHK-02** | نطاق الاحتمالات | $\forall i:\; 0 \le P_i \le 1$ | `Critical` | ISO 31000 / Range |
| **CHK-03** | الحد الأدنى للأبعاد | $m \ge 2$ بدائل و $n \ge 2$ حالات | `Critical` | MuhkamWare Logical |
| **CHK-04** | اكتمال مصفوفة العوائد | جميع الخلايا $V_{ji}$ أرقام منتهية دون `NaN` | `Critical` | ISO 9001 / Completeness |
| **CHK-05** | اتساق العملة | جميع القيم بعملة واحدة موحدة | `Warning` | ISO 9001 / Consistency |
| **CHK-06** | لا سلبية تكاليف الدراسة | $C_{\text{study}} \ge 0$ والتكاليف الأولية $\ge 0$ | `Critical` | Financial Range |
| **CHK-07** | منطقية EVPI وسقف الدراسة | $\text{EVPI} \ge 0$ وتحذير إذا $C_{\text{study}} > \text{EVPI}$ | `Critical` / `Warning` | ISO 31000 / Audit Gate |

### بنية البيانات الأساسية (`Core Data Structures`)
- `DecisionEngineInput`: يحتوي على `alternativeNames`, `stateNames`, `probabilities`, `payoffMatrix`, `payoffOrientation`, `upfrontCosts`, `studyCost`, `currency`, `currencies`, `decisionLabel`.
- `DecisionTreeServiceResponse`: يحتوي على `success`, `status`, `preValidation`, `postValidation`, `chkReport`, `calculations`, `results`, `recommendation`, `formattedMetrics`, `auditLog`, `error`.
- `MonteCarloBatchRunnerOutput`: يحتوي على `valid`, `baselineAnalysis`, `batches` (إحصائيات `P5/P50/P95` ومعدلات الفوز وانقلاب القرار ومحركات `Spearman`), و `chkReport`.

*(للتفاصيل الكاملة للأنواع والدوال راجع [`docs/API.md`](./docs/API.md)).*

---

## 6. المراجع والمعايير (`Academic References & ISO Standards`)

### المراجع الأكاديمية (`Academic References`)
1. **Heizer, J., Render, B., & Munson, C.** (2020). *Operations Management: Sustainability and Supply Chain Management* (13th ed., Module A: Decision-Making Tools). Pearson.
2. **Hillier, F. S., & Lieberman, G. J.** (2021). *Introduction to Operations Research* (11th ed., Chapter 16: Decision Analysis). McGraw-Hill.
3. **Clemen, R. T., & Reilly, T.** (2013). *Making Hard Decisions with DecisionTools* (3rd ed.). Cengage Learning.
4. **Raiffa, H.** (1968). *Decision Analysis: Introductory Lectures on Choices under Uncertainty*. Addison-Wesley.
5. **Taha, H. A.** (2017). *Operations Research: An Introduction* (10th ed., Chapter 15: Decision Analysis and Games). Pearson.

### معايير ISO المعتمدة (`ISO Standards Alignment`)
- **ISO 31000:2018** — *Risk Management: Guidelines* (تطبيق منهجية تقييم المخاطر والاحتمالات وعدم اليقين).
- **ISO 9001:2015** — *Quality Management Systems* (ضبط جودة الحسابات واكتمال المدخلات ومراجعة الأخطاء عبر CHK).
- **ISO/IEC 25010:2023** — *Systems and Software Quality Requirements and Evaluation (SQuaRE)* (الموثوقية الدلالية وقابلية الصيانة والتحقق).

### روابط مفيدة داخل المستودع
- [`docs/API.md`](./docs/API.md) — التوثيق البرمجي الكامل لأداة شجرة القرارات
- [`docs/REFERENCE_TEST_CASES.md`](./docs/REFERENCE_TEST_CASES.md) — حالات الاختبار المرجعية لشجرة القرارات
- [`docs/DEVELOPER.md`](./docs/DEVELOPER.md) — دليل المطور والمعمارية لشجرة القرارات
- [`docs/SCHEDULING_README.md`](./docs/SCHEDULING_README.md) — التوثيق الرئيسي لأداة **تخطيط وجدولة الورديات والنقل الداخلي**
- [`docs/SCHEDULING_API.md`](./docs/SCHEDULING_API.md) — التوثيق البرمجي لدوال الجدولة و`OEE` والنقل و`CHK-SCH-01..12`
- [`docs/SCHEDULING_REFERENCE_TEST_CASES.md`](./docs/SCHEDULING_REFERENCE_TEST_CASES.md) — حالات الاختبار المرجعية للجدولة و`OEE`
- [`docs/SCHEDULING_DEVELOPER.md`](./docs/SCHEDULING_DEVELOPER.md) — دليل المطور وإضافة مؤشرات وقواعد `CHK-SCH`
- [`PHASE1_ENGINEERING_SPEC.md`](./PHASE1_ENGINEERING_SPEC.md) — المواصفات الهندسية المرجعية للمنصة

---

## 7. المساهمة والدعم والترخيص (`Contributing, Support & License`)

- **المساهمة (`Contributing`):** يرجى قراءة [`CONTRIBUTING.md`](./CONTRIBUTING.md) قبل فتح أي Pull Request.
- **الإبلاغ عن الأعطال (`Bug Reports`):** افتح Issue باستخدام قوالب الأخطاء المرفقة في [`CONTRIBUTING.md`](./CONTRIBUTING.md) مع تضمين المدخلات وتقرير CHK.
- **الترخيص (`License`):** مرخص تحت رخصة **MIT License** — راجع [`LICENSE`](./LICENSE) (© 2026 MuhkamWare Team).
- **التواصل والدعم:** فريق هندسة مُحْكَمْوِير — `support@muhkamware.org` / مستودع المشروع الرسمي.
