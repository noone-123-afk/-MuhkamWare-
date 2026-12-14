# مُحْكَمْوِير — MuhkamWare Production, Shift Scheduling & Internal Transport

**أداة تخطيط هندسي وجدولة الورديات والنقل الداخلي ضمن منصة مُحْكَمْوِير للهندسة الصناعية وبحوث العمليات**  
**Enterprise Production Planning, Shift Capacity Scheduling, OEE Analytics, and Internal Material Handling Workbench**

[![License: MIT](https://img.shields.io/badge/License-MIT-122D4A.svg)](../LICENSE)
[![Bilingual](https://img.shields.io/badge/i18n-Arabic%20RTL%20%2F%20English%20LTR-0B5394)](#)
[![Precision](https://img.shields.io/badge/Math-Decimal.js%2020--digit-137333)](#)
[![Verification](https://img.shields.io/badge/Audit-CHK--SCH--01..12%20%2B%20V%26V-C89B3C)](#)

---

## 1. معلومات المشروع (`Project Overview`)

### الوصف بالعربية
تُعد أداة **التخطيط الهندسي وجدولة الورديات والنقل الداخلي (`Production, Shift Scheduling & Internal Transport`)** ضمن منصة **مُحْكَمْوِير (`MuhkamWare`)** بيئة تحليل كمّي متكاملة لمهندسي الإنتاج، مخططي الورديات، ومديري اللوجستيات الداخلية. تربط الأداة حسابات **وقت التاكت وزمن الدورة (`Takt / Cycle Time`)** و**معدل استخدام السعة (`Utilization Rate`)** و**السعة الفعلية للوردية (`Shift Capacity`)** و**الفعالية الشاملة للمعدات (`OEE = A × P × Q`)** و**تكلفة النقل الداخلي (`Internal Material Handling`)** بدقة **Decimal.js** (20 خانة عشرية)، تحت إشراف بوابة فحص ذاتي صارمة من **12 قاعدة (`CHK-SCH-01 .. CHK-SCH-12`)** تمنع قبول الجداول المستحيلة فيزيائياً قبل التشغيل الحسابي.

### English Description
The **MuhkamWare Production, Shift Scheduling & Internal Transport Tool** is an integrated Industrial Engineering and Operations Research decision workbench. It combines **Takt / Cycle Time**, **Effective Shift Capacity**, **Capacity Utilization**, **Overall Equipment Effectiveness (`OEE = A × P × Q`)**, and **Internal Material Handling Cost & Fleet Saturation** inside an isolated 20-digit `Decimal.js` calculation core governed by a 12-rule pre/post verification middleware (`CHK-SCH-01` through `CHK-SCH-12`).

### الميزات الرئيسية (`Key Features` — 10 Core Capabilities)
1. **دعم ثنائي اللغة واتجاه النص (`Bilingual AR RTL / EN LTR`):** واجهة متكاملة بالعربية والإنجليزية مع تبديل فوري للغة والوضع الداكن (`Dark / Light Mode`).
2. **معالج حسابي معزول بدقة 20 خانة (`Decimal.js Pure Engine`):** حسابات `Takt Time`، `Utilization`، `Shift Capacity`، `OEE`، و`Internal Transport` معزولة كلياً عن React وDOM.
3. **بوابة فحص ذاتي من 12 قاعدة (`CHK-SCH-01 .. CHK-SCH-12`):** منع الأخطاء الحرجة (تجاوز زمن الوردية، بيانات `OEE` خارج `[0,1]`، الكسور في المعدات، عدم جدوى الطاقم) وإطلاق تحذيرات SMED والاختناقات.
4. **تطبيع تلقائي لوحدات الزمن (`Time Unit Normalizer`):** تحويل فوري بين الدقائق (`min`) والساعات (`hr`) وأيام العمل (`day`) مع خصم فترات الراحة المجدولة تلقائياً.
5. **تحليل الفعالية الشاملة من بيانات الورشة (`Exact Rational OEE`):** حساب التوفر (`A`) والأداء (`P`) والجودة (`Q`) مباشرة من التوقفات والإنتاج الفعلي والمعيبة دون أخطاء تقريب وسيطة.
6. **تقييم مسارات النقل الداخلي والأسطول (`Internal Material Handling`):** حساب عدد الرحلات (`ceil(Q / B)`)، المسافة الإجمالية ذهاباً وإياباً، زمن المناولة بمعامل الازدحام، وتشبع أسطول الرافعات (`U_MHE`).
7. **رسوم بيانية تفاعلية (`Chart.js Studio`):** مقياس حلقي تفاعلي للفعالية الشاملة (`OEE Gauge & A·P·Q`) ومخطط أعمدة لمقارنة السعة الفعلية مقابل الطلب المطلوب.
8. **توصيات هندسية ذكية فورية (`Engineering Recommendations`):** تفسير تلقائي للاختناقات، نسب التجهيز (`SMED > 25%`)، أداء `OEE`، وتكلفة المناولة باللغتين.
9. **تصدير مدقق متعدد الصيغ (`Excel & PDF Reporting`):** تصدير مصنف `.xlsx` مدقق عبر `SheetJS` وتقرير تدقيق احترافي عبر `jsPDF` + `jspdf-autotable`.
10. **حالات اختبار مرجعية ومدمجة (`Built-in Benchmark Presets`):** أزرار تحميل فورية للحالة القياسية (`480 د / 100 وحدة`)، حالة `OEE` الشاملة (`71.2500%`)، وحالة محاكاة الخطأ (`CHK-SCH-02`).

### لقطة شاشة (`Screenshot Preview`)

```text
+---------------------------------------------------------------------------------------------------+
|  MuhkamWare · Production & Shift Scheduling Studio              [AR / EN]   [Dark / Light Mode]   |
+---------------------------------------------------------------------------------------------------+
|  1. Engineering System Inputs                                   [Load Sample] [OEE Case] [Err CHK]|
|  Shift: 480 min (8h)  | Setup: 30 min | Cycle: 4 min/u | Demand: 100 units | OEE & Transport Opts |
+---------------------------------------------------------------------------------------------------+
|  2. Actions & Self-Check Verification Gate (CHK-SCH-01 .. CHK-SCH-12)                             |
|  [Run Engineering Calculation]   [Reset Model]   | Status: 12/12 PASS (or Critical Halt + Fix)    |
+---------------------------------------------------------------------------------------------------+
|  3. Outputs, Recommendations & Visual Analytics                        [Export .xlsx] [Export PDF]|
|  Takt: 4.5000 min/u | Net Avail: 450.00 min | Capacity: 112.5000 u (112) | Util: 88.8889%         |
|  [ Chart.js: OEE Gauge (A·P·Q) ]              [ Chart.js: Shift Capacity vs. Demand Bar Chart ]   |
+---------------------------------------------------------------------------------------------------+
```

> *ملاحظة:* استبدل المخطط النصي بصورة حقيقية عند التوثيق البصري النهائي (`docs/screenshots/scheduling-studio.png`).

---

## 2. التثبيت والتشغيل (`Installation & Running`)

### المتطلبات (`Requirements`)
- **Node.js:** `>= 20.0.0` (يوصى بـ Node 22 LTS)
- **npm:** `>= 10.0.0`

### خطوات التثبيت والتشغيل (5 خطوات)
1. **استنساخ المستودع:**
   ```bash
   git clone https://github.com/muhkamware/muhkamware-platform.git
   cd muhkamware-platform
   ```
2. **التحقق من بيئة Node.js:**
   ```bash
   node -v && npm -v
   ```
3. **تثبيت الاعتماديات:**
   ```bash
   npm install
   ```
4. **تهيئة متغيرات البيئة (اختياري محلياً):**
   ```bash
   cp .env.example .env
   ```
5. **تشغيل خادم التطوير وفتح أداة الجدولة:**
   ```bash
   npm run dev
   ```
   ثم انتقل إلى `http://localhost:3000/departments/industrial-engineering/operations-research/shift-scheduling`.

### أوامر التشغيل والاختبار (`CLI Commands`)
| الأمر | الوصف |
|---|---|
| `npm run dev` | تشغيل خادم التطوير (`tsx server.ts`) على المنفذ `3000` |
| `npm run build` | بناء حزمة الإنتاج عبر Vite (`dist/`) |
| `npm start` | تشغيل خادم الإنتاج (`node server.ts`) |
| `npm test` | تشغيل جميع حزم الاختبارات (`tsx --test src/utils/__tests__/*.test.ts`) |
| `npm run test:coverage` | تشغيل الاختبارات مع تقرير تغطية الكود المفصل |
| `npm run lint` | التحقق الصارم من الأنواع عبر TypeScript (`tsc --noEmit`) |

---

## 3. بنية المشروع (`Directory Tree & Data Flow`)

```text
muhkamware/
├── package.json                                     # السكربتات (dev, start, build, test, test:coverage, lint)
├── CHANGELOG.md                                     # سجل الإصدارات (v1.1.0 يتضمن أداة الجدولة والنقل)
├── CONTRIBUTING.md                                  # دليل المساهمة ومعايير الكود
├── LICENSE                                          # رخصة MIT
├── docs/
│   ├── SCHEDULING_README.md                         # هذا الملف: التوثيق الشامل لأداة الجدولة والنقل
│   ├── SCHEDULING_API.md                            # مرجع دوال المحرك والخدمة وCHK والواجهات
│   ├── SCHEDULING_REFERENCE_TEST_CASES.md           # 3 حالات اختبار مرجعية بالحل اليدوي وJSON
│   ├── SCHEDULING_DEVELOPER.md                      # معمارية النظام، التوسعة، وتصحيح الأخطاء
│   └── SESSION_2_SHIFT_SCHEDULING_SPEC.md           # المواصفات الهندسية والرياضية (الخطوة 1)
└── src/
    ├── i18n/locales/
    │   ├── ar/scheduling.json                       # ترجمات الواجهة + CHK + الأخطاء + التوصيات (AR)
    │   └── en/scheduling.json                       # ترجمات الواجهة + CHK + الأخطاء + التوصيات (EN)
    ├── utils/
    │   ├── schedulingEngine.ts                      # المحرك الرياضي المعزول (CT, Util, OEE, Cap, Transport)
    │   ├── schedulingService.ts                     # المنسق العام (Normalize -> Pre-CHK -> Engine -> Post-CHK)
    │   ├── schedulingChk.ts                         # 12 قاعدة فحص ذاتي (CHK-SCH-01 .. CHK-SCH-12)
    │   ├── schedulingChkMiddleware.ts               # الوسيط المتسلسل وبناء التقارير البشرية والموحدة
    │   ├── schedulingUtils.ts                       # تحويل الوحدات وتنسيق الأرقام/العملات والتنظيف
    │   └── __tests__/
    │       ├── schedulingChk.test.ts                # اختبارات قواعد CHK والوسيط (Pass/Fail/Boundary)
    │       ├── schedulingEngine.test.ts             # اختبارات المحرك (Happy/Edge/Error + Reference Cases)
    │       ├── schedulingService.test.ts            # اختبارات تكامل الخدمة والتوصيات وتعدد العملات
    │       └── schedulingUiSuite.test.ts            # اختبارات سيناريوهات الواجهة وتطابق ملفات الترجمة
    └── components/
        ├── SchedulingComponent.tsx                  # المنسق الرئيسي للواجهة (useReducer + Modal + 4 أقسام)
        ├── SchedulingInput.tsx                      # لوحة إدخال الوردية والإنتاج والجودة والنقل
        ├── SchedulingCHK.tsx                        # عرض بوابة الفحص CHK مع شروحات وإجراءات تصحيحية
        ├── SchedulingOutput.tsx                     # بطاقات KPI، رسوم Chart.js، التوصية، والتصدير
        └── ShiftSchedulingProductView.tsx           # صفحة المنتج الكاملة التي تدمج الاستوديو والمحاكاة
```

### تدفق البيانات (`End-to-End Pipeline`)

```text
[ SchedulingInput (UI / API Payload) ]
                 │
                 ▼  normalizeSchedulingData() -> convert hr/day to min
[ Layer 2: Pre-CHK Middleware (CHK-SCH-01 .. CHK-SCH-12) ]
                 │
       ┌─────────┴─────────┐
       │ Critical FAIL     │ Critical PASS
       ▼                   ▼
[ HALT Execution ]  [ Layer 1: Pure Engine (Decimal.js) ]
[ + Remediation  ]  [ CycleTime / ShiftCap / Util / OEE / Transport ]
                           │
                           ▼
                    [ Output CHK Gate (OEE ≤ 100%, Util, Demand) ]
                           │
                           ▼
                    [ Layer 4: KPIs + Chart.js + Recommendation + .xlsx/.pdf ]
```

---

## 4. دليل الاستخدام (`5-Step User Guide`)

1. **ضبط زمن الوردية والعملة (`Shift & Breaks`):** أدخل مدة الوردية (بالدقائق أو الساعات)، فترات الراحة المجدولة، والعملة الموحدة (`USD`، `SAR`، `JOD`، `EUR`).
2. **تحديد معطيات الإنتاج (`Production & Setup`):** أدخل الطلب المطلوب للوردية، وقت التجهيز والإعداد (`Setup`)، وزمن الدورة القياسي للوحدة (`Cycle Time`).
3. **إدخال بيانات الجودة أو النقل الاختيارية (`OEE & Transport`):** فعّل قسم النقل الداخلي عند الحاجة وأدخل التوقفات وإجمالي الإنتاج والمعيبة لحساب `OEE`.
4. **تنفيذ التحقق والحساب (`Validate & Calculate`):** اضغط **تنفيذ الحسابات الهندسية**؛ ستفحص بوابة `CHK-SCH` المدخلات تلقائياً وتمنع أي عجز سعة (`CHK-SCH-02`).
5. **قراءة التوصيات والتصدير (`Analyze & Export`):** استعرض مقياس `OEE` ومخطط السعة مقابل الطلب، واقرأ التوصية الهندسية، ثم صدّر التقرير إلى `.xlsx` أو `PDF`.

---

## 5. التوثيق الرياضي وقواعد CHK (`Technical Reference`)

### المعادلات الرياضية الأساسية (`LaTeX Equations`)

- **الوقت المتاح الصافي (`Net Available Time`):**
  $$T_{\text{net}} = T_{\text{shift}} - T_{\text{setup}}$$
- **زمن الدورة المطلوب / وقت التاكت (`Cycle Time / Takt Time`):**
  $$\text{CT}_{\text{req}} = \frac{T_{\text{net}}}{D_{\text{demand}}} \quad [\text{min/unit}]$$
- **السعة الفعلية للوردية (`Effective Shift Capacity`):**
  $$C_{\text{eff}} = \frac{T_{\text{shift}} - T_{\text{setup}}}{t_{\text{cycle}}}, \qquad C_{\text{whole}} = \left\lfloor C_{\text{eff}} \right\rfloor$$
- **معدل استخدام السعة (`Capacity Utilization Rate`):**
  $$U_{\text{eff}} = \left(\frac{D_{\text{demand}} \cdot t_{\text{cycle}}}{T_{\text{shift}} - T_{\text{setup}}}\right) \times 100\%, \qquad U_{\text{shift}} = \left(\frac{D_{\text{demand}} \cdot t_{\text{cycle}} + T_{\text{setup}}}{T_{\text{shift}}}\right) \times 100\%$$
- **الفعالية الشاملة للمعدات (`Overall Equipment Effectiveness — OEE`):**
  $$\text{OEE} = A \times P \times Q, \qquad A = \frac{T_{\text{run}}}{T_{\text{planned}}}, \quad P = \frac{Q_{\text{actual}}}{Q_{\text{ideal}}} = \frac{t_{\text{ideal}} \cdot Q_{\text{actual}}}{T_{\text{run}}}, \quad Q = \frac{Q_{\text{actual}} - Q_{\text{def}}}{Q_{\text{actual}}}$$
- **النقل الداخلي للمواد (`Internal Material Handling`):**
  $$N_{\text{trips}} = \left\lceil \frac{Q_{\text{move}}}{B_{\text{cap}}} \right\rceil, \qquad D_{\text{total}} = m_{\text{rt}} \cdot d_{\text{route}} \cdot N_{\text{trips}}, \qquad T_{\text{MHE}} = N_{\text{trips}} \left(\frac{m_{\text{rt}} \cdot d_{\text{route}}}{v_{\text{MHE}}} + t_{\text{L/U}}\right) f_{\text{traffic}}$$

### جدول قواعد الفحص الذاتي (`CHK-SCH-01 .. CHK-SCH-12`)

| الرمز | القاعدة | الشرط الرياضي / المنطقي | الأولوية | النوع |
|---|---|---|---|---|
| **CHK-SCH-01** | إيجابية المدخلات الأساسية | $D > 0,\; 0 < T_{\text{shift}} \le 1440,\; t_{\text{ideal}} > 0$ | `Critical` | Range |
| **CHK-SCH-02** | قيد سعة الوردية | $T_{\text{setup}} + T_{\text{down}} + T_{\text{run}} \le T_{\text{shift}}$ | `Critical` | Mathematical |
| **CHK-SCH-03** | حدود OEE وجودة الإنتاج | $A,P,Q \in [0, 1],\; 0 \le Q_{\text{def}} \le Q_{\text{actual}}$ | `Critical` | Range |
| **CHK-SCH-04** | معدل الاستخدام وتغطية الطلب | $U \le 100\% \;\land\; Q_{\text{good}} \ge D$ | `Warning` | Logical |
| **CHK-SCH-05** | نسبة زمن التجهيز (`SMED`) | $\frac{T_{\text{setup}}}{T_{\text{shift}}} \times 100\% \le 25\%$ | `Warning` | Logical |
| **CHK-SCH-06** | اكتمال الحقول واللا سلبية | جميع الحقول المطلوبة منتهية و $\ge 0$ | `Critical` | Completeness |
| **CHK-SCH-07** | صلاحية مسارات النقل | $d > 0,\; Q > 0,\; B_{\text{cap}} \ge 1,\; v > 0,\; f_{\text{traffic}} \ge 1$ | `Critical` | Range |
| **CHK-SCH-08** | تشبع أسطول المناولة وسلامة السرعة | $U_{\text{MHE}} \le 85\% \;\land\; v_{\text{MHE}} \le 200\;\text{m/min}$ | `Warning` | Logical |
| **CHK-SCH-09** | وحدة الوردية وسقف الإجهاد | $60 \le T_{\text{shift}} \le 720\;\text{min}$ | `Warning` | Logical |
| **CHK-SCH-10** | واقعية معدل الأداء (`Time Study`) | $P \le 1.05\; (105\%)$ | `Warning` | Mathematical |
| **CHK-SCH-11** | تكامل الأعداد الصحيحة | `mheCount`, `batchCapacity`, `totalProduced`, `defectiveUnits` $\in \mathbb{Z}$ | `Critical` | Range |
| **CHK-SCH-12** | جدوى جدول الطاقم الأسبوعي | $M_{\max} \ge \max\left(\left\lceil\frac{\sum \text{Need}}{5}\right\rceil,\; \max_d \text{Need}_d\right)$ | `Critical` | Mathematical |

---

## 6. المراجع والمعايير (`Academic & Professional References`)

1. **Heizer, J., Render, B., & Munson, C.** (2020). *Operations Management: Sustainability and Supply Chain Management* (13th ed., Ch. 7S: Capacity Planning & Scheduling). Pearson.
2. **Nakajima, S.** (1988). *Introduction to TPM: Total Productive Maintenance* (Original OEE Formulation: Availability × Performance × Quality). Productivity Press.
3. **Shingo, S.** (1985). *A Revolution in Manufacturing: The SMED System* (Single-Minute Exchange of Die). Productivity Press.
4. **APICS / ASCM.** (2022). *APICS Dictionary* (17th ed. — Cycle Time, Takt Time, Utilization, Effective Capacity, Material Handling).
5. **ISO 22400-2:2014.** *Automation Systems and Integration — Key Performance Indicators (KPIs) for Manufacturing Operations Management*.
6. **Tompkins, J. A., White, J. A., Bozer, Y. A., & Tanchoco, J. M. A.** (2010). *Facilities Planning* (4th ed., Ch. 5: Material Handling Systems). Wiley.

---

## 7. روابط إضافية والترخيص (`Links & License`)
- [`SCHEDULING_API.md`](./SCHEDULING_API.md) — التوثيق البرمجي التفصيلي لدوال المحرك والخدمة وCHK
- [`SCHEDULING_REFERENCE_TEST_CASES.md`](./SCHEDULING_REFERENCE_TEST_CASES.md) — الحالات الاختبارية المرجعية المحلولة يدوياً ورقمياً
- [`SCHEDULING_DEVELOPER.md`](./SCHEDULING_DEVELOPER.md) — دليل المطور وإضافة مؤشرات وقواعد CHK جديدة
- **الترخيص:** مرخص تحت رخصة **MIT** — راجع [`LICENSE`](../LICENSE).
