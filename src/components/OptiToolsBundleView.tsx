import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import {
  ArrowLeft,
  ArrowRight,
  CheckSquare,
  Download,
  Square,
} from 'lucide-react';
import { useLanguage } from '../contexts/LanguageContext';
import { DEFAULT_DAY_COST, DEFAULT_NEED, solveShiftSchedule } from '../utils/shiftSchedulingSolver';
import { downloadShiftScheduleWorkbook } from '../utils/shiftScheduleExcel';
import { DEFAULT_TRANSPORT_3X4, DEFAULT_TRANSPORT_3X4_EN, solveTransportation } from '../utils/transportationSolver';
import { downloadTransportationWorkbook } from '../utils/transportationExcel';
import { DEFAULT_PRODUCT_MIX_AR, DEFAULT_PRODUCT_MIX_EN, solveProductMix } from '../utils/productMixSolver';
import { downloadProductMixWorkbook } from '../utils/productMixExcel';

const BENCHMARK_CASES = [
  {
    num: '01',
    fileAr: 'OptiTools_01_Shifts_v1.0.xlsx',
    fileEn: 'OptiTools_01_Shifts_v1.0.xlsx',
    titleAr: 'جدولة الورديات (5 أيام عمل + يومان راحة)',
    titleEn: 'Shift Scheduling (5 Days On + 2 Days Off)',
    expectedAr: 'الحد الأدنى للعاملين = 14 (الاحتياج الأسبوعي 62 / 5)',
    expectedEn: 'Minimum Staff = 14 (Weekly demand 62 / 5)',
    route: '/departments/industrial-engineering/operations-research/shift-scheduling',
  },
  {
    num: '02',
    fileAr: 'OptiTools_02_Transport_v1.0.xlsx',
    fileEn: 'OptiTools_02_Transport_v1.0.xlsx',
    titleAr: 'قالب النقل المرن (حتى 8 × 8 + صف النقص)',
    titleEn: 'Flexible Transportation (Up to 8 × 8 + Shortage)',
    expectedAr: 'التكلفة المثلى = 1,075 (صف النقص = 0، سعر الظل للمصدر 1 = 3)',
    expectedEn: 'Optimal Cost = 1,075 (Dummy Shortage = 0, Source 1 Shadow = 3)',
    route: '/departments/industrial-engineering/operations-research/transportation',
  },
  {
    num: '03',
    fileAr: 'OptiTools_03_ProductMix_v1.0.xlsx',
    fileEn: 'OptiTools_03_ProductMix_v1.0.xlsx',
    titleAr: 'خلطة المنتجات + تحليل الحساسية',
    titleEn: 'Product Mix + Bottleneck Sensitivity',
    expectedAr: 'المستمر ≈ 2,290.91 | الصحيح = 2,280',
    expectedEn: 'Continuous ≈ 2,290.91 | Integer = 2,280',
    route: '/departments/industrial-engineering/operations-research/product-mix',
  },
];

const UNIFIED_STANDARDS = [
  {
    areaAr: 'هيكل الأوراق الثابت',
    areaEn: 'Unified Sheet Architecture',
    detailAr: 'جميع القوالب تتبع ترتيباً واحداً: ابدأ هنا → المدخلات → النموذج → النتائج → الفحص.',
    detailEn: 'Consistent sheet order across every file: Start_Here → Inputs → Model → Results → Checks.',
  },
  {
    areaAr: 'ترميز الألوان القياسي',
    areaEn: 'Color-Coded Cell Convention',
    detailAr: 'أزرق فاتح (#EEF4FB) للمدخلات، أصفر ذهبي (#FFF3CD) لخلايا القرار، كحلي داكن (#122D4A) لدالة الهدف.',
    detailEn: 'Light Blue (#EEF4FB) for user inputs, Gold (#FFF3CD) for decision variables, Deep Navy (#122D4A) for objective cells.',
  },
  {
    areaAr: 'التحقق الآلي بدون إخفاء الأخطاء',
    areaEn: 'Transparent Audit Checks',
    detailAr: 'ورقة فحص صريحة تتحقق من القيود دون تغليف الصيغ بـ IFERROR التي تخفي أخطاء البيانات.',
    detailEn: 'Explicit Checks sheet validating every constraint without IFERROR wrappers that mask invalid entries.',
  },
  {
    areaAr: 'معيار التسمية الموحد',
    areaEn: 'Versioned Naming Scheme',
    detailAr: 'OptiTools_01_Shifts · OptiTools_02_Transport · OptiTools_03_ProductMix + الدليل الموحد.',
    detailEn: 'OptiTools_01_Shifts · OptiTools_02_Transport · OptiTools_03_ProductMix + Unified User Guide.',
  },
];

const SUPPORT_FAQ = [
  {
    qAr: 'Solver لا يظهر في قائمة Data داخل Excel',
    qEn: 'Solver does not appear under the Data ribbon in Excel',
    aAr: 'اذهب إلى File > Options > Add-ins > Manage: Excel Add-ins > Go > فعّل خيار Solver Add-in. غير متاح في Excel Online.',
    aEn: 'Open File > Options > Add-ins > Manage: Excel Add-ins > Go > check Solver Add-in. Not supported in Excel Online.',
  },
  {
    qAr: 'ظهور خطأ Could not find a feasible solution',
    qEn: 'Solver reports: Could not find a feasible solution',
    aAr: 'تحقق من وجود قيمة سالبة في المدخلات، أو حد أدنى أعلى من الطاقة المتاحة، أو مسار محظور يمنع الوصول إلى وجهة ذات طلب > 0.',
    aEn: 'Check for negative inputs, minimum bounds exceeding capacity, or blocked shipping routes cutting off non-zero demand.',
  },
  {
    qAr: 'النتائج تحتوي على كسور مثل 9.09 أو 28.18',
    qEn: 'Solver returns fractional quantities (e.g., 9.09)',
    aAr: 'في قالب خلطة المنتجات غيّر وضع الحل وأضف قيد int لخلايا القرار واضبط Integer Optimality (%) = 0 في Solver Options.',
    aEn: 'In Product Mix, add an integer (int) constraint on decision cells and set Integer Optimality (%) = 0 under Solver Options.',
  },
  {
    qAr: 'لم يظهر تقرير الحساسية Sensitivity Report',
    qEn: 'Sensitivity Report option is missing after solving',
    aAr: 'يتطلب Excel أن يكون نوع الحل Simplex LP بدون أي قيد int أو bin لأن النماذج الصحيحة لا تملك أسعار ظل مستمرة.',
    aEn: 'Excel only produces Sensitivity Reports for Simplex LP models without integer/binary constraints.',
  },
];

const CHECKLIST_ITEMS = [
  { id: 'c1', ar: 'حل جميع النماذج الثلاثة بالبيانات النموذجية والتحقق من الأرقام المرجعية (14، 1075، 2290.91)', en: 'Verify all 3 workbooks against benchmark solutions (14, 1075, 2290.91)' },
  { id: 'c2', ar: 'التحقق من توحيد الألوان والخطوط واتجاه الأوراق في العربي والإنجليزي', en: 'Verify unified colors, fonts, and RTL/LTR sheet layout parity' },
  { id: 'c3', ar: 'اختبار حالة عدم قابلية الحل وحالة الطلب > العرض للتحقق من ورقة الفحص', en: 'Test infeasibility & shortage edge cases to validate Checks sheet alerts' },
  { id: 'c4', ar: 'تجربة فتح الملفات على إصدارين مختلفين من Microsoft Excel سطح المكتب', en: 'Test opening downloaded .xlsx files on two desktop Excel versions' },
  { id: 'c5', ar: 'إدراج تنبيه متطلبات Solver (سطح المكتب فقط) بوضوح قبل التنزيل', en: 'Display Desktop Excel Solver requirement clearly prior to download' },
];

export const OptiToolsBundleView: React.FC = () => {
  const { lang, localizedPath } = useLanguage();
  const isAr = lang === 'ar';
  const BackArrow = isAr ? ArrowRight : ArrowLeft;
  const ForwardArrow = isAr ? ArrowLeft : ArrowRight;

  const [downloadingId, setDownloadingId] = useState<string | null>(null);
  const [checked, setChecked] = useState<Record<string, boolean>>({
    c1: true,
    c2: true,
    c3: true,
    c4: false,
    c5: true,
  });

  const handleExportOne = async (num: string) => {
    setDownloadingId(num);
    try {
      if (num === '01') {
        const res = solveShiftSchedule({
          need: DEFAULT_NEED,
          dayCost: DEFAULT_DAY_COST,
          maxStaff: null,
        });
        const roster: { id: number; name: string; pattern: number }[] = [];
        let id = 1;
        res.patterns.forEach((p) => {
          for (let k = 0; k < p.staffCount; k++) {
            roster.push({
              id,
              name: isAr ? `موظف ${id}` : `Employee ${id}`,
              pattern: p.pattern,
            });
            id++;
          }
        });
        await downloadShiftScheduleWorkbook({
          lang,
          facilityName: isAr ? 'منشأة نموذجية — OptiTools' : 'Sample Facility — OptiTools',
          need: DEFAULT_NEED,
          dayCost: DEFAULT_DAY_COST,
          maxStaff: null,
          result: res,
          roster,
        });
      } else if (num === '02') {
        const inp = isAr ? DEFAULT_TRANSPORT_3X4 : DEFAULT_TRANSPORT_3X4_EN;
        const res = solveTransportation(inp);
        await downloadTransportationWorkbook({ lang, input: inp, result: res });
      } else {
        const inp = isAr ? DEFAULT_PRODUCT_MIX_AR : DEFAULT_PRODUCT_MIX_EN;
        const res = solveProductMix(inp);
        await downloadProductMixWorkbook({ lang, input: inp, result: res });
      }
    } finally {
      setDownloadingId(null);
    }
  };

  return (
    <div className="max-w-[1200px] mx-auto px-6 py-12 lg:py-16 space-y-12">
      {/* Breadcrumb */}
      <div className="flex flex-wrap items-center justify-between gap-4 pb-8 border-b border-[#E3E0D8]">
        <div className="flex flex-wrap items-center gap-2 text-xs text-[#5A6B7C]">
          <Link to={localizedPath('/')} className="hover:text-[#122D4A]">
            {isAr ? 'الرئيسية' : 'Home'}
          </Link>
          <span aria-hidden="true">/</span>
          <Link
            to={localizedPath('/departments/industrial-engineering')}
            className="hover:text-[#122D4A]"
          >
            {isAr ? 'قسم الهندسة الصناعية' : 'Industrial Engineering'}
          </Link>
          <span aria-hidden="true">/</span>
          <Link
            to={localizedPath('/departments/industrial-engineering/operations-research')}
            className="hover:text-[#122D4A]"
          >
            {isAr ? 'بحوث العمليات' : 'Operations Research'}
          </Link>
          <span aria-hidden="true">/</span>
          <span className="text-[#122D4A] font-semibold">
            {isAr ? 'الحزمة الموحدة: OptiTools' : 'Unified Bundle: OptiTools'}
          </span>
        </div>

        <Link
          to={localizedPath('/departments/industrial-engineering/operations-research')}
          className="inline-flex items-center gap-2 text-xs font-semibold text-[#122D4A] hover:underline underline-offset-4 whitespace-nowrap shrink-0"
        >
          <BackArrow className="w-3.5 h-3.5" />
          <span>{isAr ? 'العودة إلى بحوث العمليات' : 'Back to Operations Research'}</span>
        </Link>
      </div>

      {/* Header */}
      <section className="pb-10 border-b border-[#E3E0D8]">
        <p className="text-xs font-medium text-[#9E7823] mb-2">
          {isAr
            ? 'الحزمة الموحدة #1 · أدوات القرار الأمثل في Excel (OptiTools Suite)'
            : 'Unified Bundle #1 · OptiTools Decision Suite in Excel'}
        </p>
        <h1
          style={{ textWrap: 'balance' }}
          className="text-3xl sm:text-4xl font-bold text-[#122D4A] mb-3"
        >
          {isAr
            ? 'حزمة OptiTools الموحدة: جدولة الورديات + النقل + خلطة المنتجات'
            : 'OptiTools Suite: Shift Scheduling + Transportation + Product Mix'}
        </h1>
        <p className="text-base text-[#4A5E73] max-w-[70ch] leading-relaxed">
          {isAr
            ? 'المرجع الموحد الذي يجمع القوالب التشغيلية الثلاثة تحت معيار بصري وصياغي واحد، مع القيم المرجعية المختبرة، ودليل استكشاف أخطاء Solver، وشروط الترخيص والتجهيز.'
            : 'Unified suite packaging all three Solver-ready operational models under consistent layout standards, verified numerical benchmarks, troubleshooting documentation, and licensing structure.'}
        </p>
      </section>

      {/* 3 Included Templates + Benchmarks + Instant Export */}
      <section className="space-y-4">
        <h2 className="text-xl font-bold text-[#122D4A]">
          {isAr
            ? 'القوالب الثلاثة المشمولة والأرقام المرجعية المختبرة'
            : 'Included Models & Verified Benchmark Solutions'}
        </h2>
        <div className="bg-white border border-[#E3E0D8] divide-y divide-[#EFECE4]">
          {BENCHMARK_CASES.map((item) => (
            <div
              key={item.num}
              className="p-6 flex flex-col lg:flex-row lg:items-center justify-between gap-4"
            >
              <div className="space-y-1.5">
                <div className="flex flex-wrap items-center gap-3">
                  <span className="font-mono-num text-xs font-bold text-[#9E7823]">
                    {item.num}
                  </span>
                  <h3 className="text-base font-bold text-[#122D4A]">
                    {isAr ? item.titleAr : item.titleEn}
                  </h3>
                  <span className="font-mono-num text-xs text-[#5A6B7C]" dir="ltr">
                    {isAr ? item.fileAr : item.fileEn}
                  </span>
                </div>
                <p className="text-sm text-[#137333] font-medium">
                  {isAr ? `المرجع المحقق: ${item.expectedAr}` : `Verified Benchmark: ${item.expectedEn}`}
                </p>
              </div>

              <div className="flex flex-wrap items-center gap-2 shrink-0">
                <Link
                  to={localizedPath(item.route)}
                  className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-semibold border border-[#E3E0D8] bg-[#FAF9F6] hover:border-[#122D4A] text-[#122D4A]"
                >
                  <span>{isAr ? 'فتح الأداة التفاعلية' : 'Open Interactive Tool'}</span>
                  <ForwardArrow className="w-3.5 h-3.5" />
                </Link>
                <button
                  type="button"
                  onClick={() => handleExportOne(item.num)}
                  disabled={downloadingId === item.num}
                  className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-semibold bg-[#122D4A] hover:bg-[#0D2136] text-white disabled:opacity-60"
                >
                  <Download className="w-3.5 h-3.5" />
                  <span>
                    {downloadingId === item.num
                      ? isAr
                        ? 'جاري التنزيل...'
                        : 'Exporting...'
                      : isAr
                      ? 'تنزيل Excel'
                      : 'Download .xlsx'}
                  </span>
                </button>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* Unified Engineering Standards */}
      <section className="space-y-4">
        <h2 className="text-xl font-bold text-[#122D4A]">
          {isAr ? 'معايير التوحيد الهندسي داخل الحزمة' : 'Unified Engineering & Workbook Standards'}
        </h2>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {UNIFIED_STANDARDS.map((st) => (
            <div key={st.areaEn} className="bg-white border border-[#E3E0D8] p-6">
              <h3 className="text-sm font-bold text-[#122D4A] mb-2">
                {isAr ? st.areaAr : st.areaEn}
              </h3>
              <p className="text-sm text-[#4A5E73] leading-relaxed">
                {isAr ? st.detailAr : st.detailEn}
              </p>
            </div>
          ))}
        </div>
      </section>

      {/* Solver Support & Troubleshooting Table */}
      <section className="bg-white border border-[#E3E0D8] overflow-hidden">
        <div className="p-6 border-b border-[#E3E0D8]">
          <h2 className="text-lg font-bold text-[#122D4A]">
            {isAr
              ? 'جدول استكشاف الأخطاء الشائعة في Solver'
              : 'Common Excel Solver Troubleshooting Guide'}
          </h2>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-sm border-collapse">
            <thead>
              <tr className="bg-[#F4F2EC] border-b border-[#E3E0D8] text-[#122D4A]">
                <th className="py-3 px-6 text-start font-semibold w-2/5">
                  {isAr ? 'المشكلة' : 'Symptom / Error'}
                </th>
                <th className="py-3 px-6 text-start font-semibold">
                  {isAr ? 'الحل المباشر' : 'Resolution'}
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#EFECE4]">
              {SUPPORT_FAQ.map((row) => (
                <tr key={row.qEn} className="hover:bg-[#FAF9F6]">
                  <td className="py-3.5 px-6 font-semibold text-[#122D4A]">
                    {isAr ? row.qAr : row.qEn}
                  </td>
                  <td className="py-3.5 px-6 text-[#3B4E62]">
                    {isAr ? row.aAr : row.aEn}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      {/* Licensing + Interactive QA Checklist */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <section className="lg:col-span-5 bg-white border border-[#E3E0D8] p-7 space-y-4">
          <h2 className="text-lg font-bold text-[#122D4A]">
            {isAr ? 'شروط الترخيص والاستخدام' : 'Licensing & Usage Terms'}
          </h2>
          <dl className="divide-y divide-[#EFECE4] text-sm">
            <div className="py-3 first:pt-0">
              <dt className="font-semibold text-[#122D4A] mb-1">
                {isAr ? 'رخصة الاستخدام الفردي / الداخلي' : 'Single / Internal Team License'}
              </dt>
              <dd className="text-[#4A5E73]">
                {isAr
                  ? 'يُسمح بالتعديل والاستخدام الداخلي في عمليات المنشأة أو التدريس الفردي دون إعادة بيع الملفات نفسها.'
                  : 'Authorized for internal company operations and personal academic work; redistribution or resale of raw templates is prohibited.'}
              </dd>
            </div>
            <div className="py-3 last:pb-0">
              <dt className="font-semibold text-[#122D4A] mb-1">
                {isAr ? 'تنبيه بيئة التشغيل' : 'Runtime Requirement'}
              </dt>
              <dd className="text-[#4A5E73]">
                {isAr
                  ? 'ميزة الحل التفاعلي على المنصة تعمل في المتصفح مباشرة بدون إضافات، بينما إعادة التحسين داخل Excel تتطلب إضافة Solver على سطح المكتب.'
                  : 'The browser calculators run with zero add-ins; re-running optimization inside exported .xlsx files requires Desktop Excel Solver.'}
              </dd>
            </div>
          </dl>
        </section>

        <section className="lg:col-span-7 bg-white border border-[#E3E0D8] p-7 space-y-4">
          <h2 className="text-lg font-bold text-[#122D4A]">
            {isAr ? 'قائمة التحقق الهندسي قبل الاعتماد' : 'Pre-Deployment Quality Checklist'}
          </h2>
          <div className="divide-y divide-[#EFECE4]">
            {CHECKLIST_ITEMS.map((item) => {
              const isDone = !!checked[item.id];
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => setChecked((p) => ({ ...p, [item.id]: !p[item.id] }))}
                  className="w-full py-3 flex items-start gap-3 text-start hover:bg-[#FAF9F6] transition-colors"
                >
                  {isDone ? (
                    <CheckSquare className="w-4 h-4 text-[#137333] shrink-0 mt-0.5" />
                  ) : (
                    <Square className="w-4 h-4 text-[#5A6B7C] shrink-0 mt-0.5" />
                  )}
                  <span
                    className={`text-sm ${
                      isDone ? 'text-[#122D4A] font-medium' : 'text-[#5A6B7C]'
                    }`}
                  >
                    {isAr ? item.ar : item.en}
                  </span>
                </button>
              );
            })}
          </div>
        </section>
      </div>
    </div>
  );
};
