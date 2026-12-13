# مُحْكَمْوِير — MuhkamWare
**منصة الأدوات الهندسية والإدارية التفاعلية وفق معيار الصفر أخطاء (`Zero-Defect Engineering`)**

[![Bilingual RTL/LTR](https://img.shields.io/badge/Language-Arabic%20RTL%20%2F%20English%20LTR-122D4A)](#)
[![Precision](https://img.shields.io/badge/Precision-Decimal.js%20%2B%20Log--Gamma-137333)](#)
[![Standards](https://img.shields.io/badge/Standards-ISO%209001%20%7C%20ISO%2050001%20%7C%20ISO%2014040%20%7C%20Lean%20Six%20Sigma-C89B3C)](#)

تجمع منصة **مُحْكَمْوِير (`MuhkamWare`)** بين الأدوات الحسابية الدقيقة والرسوم التفاعلية وملفات الإكسل المدققة بالصيغ الحية، مع دعم كامل للغتين العربية (`RTL`) والإنجليزية (`LTR`)، وتطبيق **معيار مُحْكَمْوِير الرباعي** في كل أداة.

---

## 1. المعيار الهندسي الرباعي (`MuhkamWare 4-Layer Standard`)

1. **لوحة المدخلات (`Input Panel`):** حقول منظمة مع وحدات قياس إلزامية (`min`/`hr`، `kWh`/`GJ`، عملة موحدة) وتحقق لحظي من الحدود الفيزيائية.
2. **محرك المعادلات المعزول (`Isolated Processing Engine`):** وحدات منطقية نقية تحت `src/utils/*Solver.ts` معزولة عن واجهة React، وتعتمد على `Decimal.js` و `Log-Gamma` و `Two-Phase Simplex` لمنع أخطاء الفاصلة العائمة.
3. **لوحة المخرجات المرئية (`Visual Output Dashboard`):** بطاقات مؤشرات، مخططات شجرة D3، مخططات جانت تفاعلية، محاكاة طوابير، وخرائط ضبط الجودة `X̄-R`.
4. **ورقة الفحص الذاتي الموثقة (`CHK Sheet`):** تحقق آلي عبر `src/utils/chkEngine.ts` ومكون `ChkSheetPanel.tsx` بحالتي **مطابق (`PASS` - أخضر)** أو **غير مطابق (`FAIL` - أحمر)** لقواعد `CHK-01` حتى `CHK-06` و `CHK-Q1` حتى `CHK-Q3`.

---

## 2. الأدوات الست الرئيسية في قسم الهندسة الصناعية

| # | الأداة | المحرك المعزول (`src/utils/`) | الواجهة التفاعلية (`src/components/`) | قواعد CHK الأساسية |
|---|---|---|---|---|
| 1 | **تحليل شجرة القرارات و EVPI / EVII** | `decisionTreeSolver.ts` | `DecisionTreeEvpiView.tsx` | `CHK-01`, `CHK-02`, `CHK-03`, `CHK-05` |
| 2 | **تخطيط وجدولة الإنتاج والورديات** | `shiftSchedulingSolver.ts` | `ShiftSchedulingProductView.tsx` | `CHK-02`, `CHK-04`, `CHK-05` |
| 3 | **نظرية الطوابير والمخاطر (`M/M/c` & `DES`)** | `queueingSolver.ts` | `QueueingCalculatorView.tsx` | `CHK-Q1`, `CHK-Q2 (CHK-03)`, `CHK-Q3`, `CHK-04`, `CHK-05` |
| 4 | **موازنة خط التجميع (`Takt` & `RPW`)** | `lineBalancingSolver.ts` | `AssemblyLineBalancingView.tsx` | `CHK-04`, `CHK-05`, `CHK-06 (DAG)` |
| 5 | **خرائط ضبط الجودة وقدرة العملية (`SPC`)** | `spcChartsSolver.ts` | `SpcCapabilityCalculator.tsx` | `CHK-05`, `ASTM/Montgomery` |
| 6 | **العمليات المستدامة والبصمة الكربونية (`LCA / SEC`)** | `SustainableIECalculator.tsx` + `Decimal.js` | `SustainableIECalculator.tsx` | `CHK-04`, `CHK-05`, `ISO 50001 / 14040` |

> للاطلاع على المعادلات الرياضية الكاملة، القيود الهندسية، وحالات الاختبار المعيارية من المراجع (Heizer & Render / Groover / Montgomery)، راجع ملف [`PHASE1_ENGINEERING_SPEC.md`](./PHASE1_ENGINEERING_SPEC.md).

---

## 3. التقنيات المستخدمة (`Tech Stack`)

- **الواجهة الأمامية:** React 19 · TypeScript · Vite 8 · Tailwind CSS v4 · React Router v7
- **الدقة الرياضية:** `Decimal.js` · تقريب Lanczos `logGamma` · `Two-Phase Simplex + Branch-and-Bound ILP`
- **الرسوم والرياضيات:** D3.js · KaTeX · رسوم SVG هندسية مخصصة متجاوبة مع `RTL`/`LTR`
- **تصدير ملفات التدقيق:** `ExcelJS` · `xlsx` (SheetJS) لتوليد مصنفات Excel بصيغ ومعادلات حية
- **الخادم:** Express (`server.ts`) مع تكامل Vite في وضع التطوير

---

## 4. التشغيل المحلي (`Local Setup & Scripts`)

```bash
# 1. تثبيت الاعتماديات
npm install

# 2. تشغيل خادم التطوير (المنفذ 3000)
npm run dev

# 3. فحص الأنواع (TypeScript Check)
npm run lint

# 4. بناء نسخة الإنتاج
npm run build
```

---

## 5. هيكل المشروع (`Architecture Overview`)

```text
├── PHASE1_ENGINEERING_SPEC.md   # وثيقة المواصفات الرياضية والهندسية للمرحلة الأولى
├── README.md                    # دليل التشغيل والمعمارية
├── server.ts                    # خادم Express / نقطة الدخول على المنفذ 3000
└── src/
    ├── App.tsx                  # التوجيه الرئيسي ودعم اللغة RTL/LTR
    ├── components/              # مكونات العرض التفاعلية ولوحات المخرجات وورقة CHK
    ├── utils/                   # محركات المعادلات المعزولة (Pure Math Solvers) وملفات Excel
    └── data/                    # المواصفات الأكاديمية وشهادات التحقق (V&V) وبيانات الأقسام
```
