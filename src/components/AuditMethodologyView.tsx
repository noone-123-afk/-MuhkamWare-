import React from 'react';
import { Link } from 'react-router-dom';
import { ArrowLeft, ArrowRight, Check, Lock, ShieldCheck, Table2 } from 'lucide-react';
import { useLanguage } from '../contexts/LanguageContext';

export const AuditMethodologyView: React.FC = () => {
  const { lang, localizedPath } = useLanguage();
  const isAr = lang === 'ar';
  const BackArrow = isAr ? ArrowRight : ArrowLeft;
  const ForwardArrow = isAr ? ArrowLeft : ArrowRight;

  const pillars = [
    {
      num: '01',
      icon: <Lock className="w-5 h-5 text-[#122D4A]" strokeWidth={1.75} />,
      titleAr: 'الفصل الصارم بين المدخلات القابلة للتعديل والمعادلات المحمية',
      titleEn: 'Strict Separation Between Editable Inputs & Protected Formulas',
      descAr:
        'في كل أداة وملف Excel مُصدَّر عبر مُحْكَمْوِير، تُميَّز خلايا المدخلات (المعاملات والأسعار والاحتمالات) باللون الأزرق الفاتح (#EEF4FB)، بينما تبقى جميع المعادلات الحسابية ومؤشرات القرار محمية ومربوطة ديناميكياً بالصيغ الأصلية لـ Excel مثل SUMPRODUCT و MAX و POISSON.DIST.',
      descEn:
        'Across every MuhkamWare model and exported Excel workbook, user-editable inputs (rates, probabilities, payoffs) are isolated in soft blue (#EEF4FB) cells while calculation logic remains locked and driven by native Excel formulas such as SUMPRODUCT, MAX, and POISSON.DIST.',
      evidenceAr: 'تطبيق فعلي: أوراق المدخلات والنماذج في أدوات الورديات والنقل وخلطة المنتجات و EVPI.',
      evidenceEn: 'Live Implementation: Inputs & Model sheets across Shifts, Transport, Product Mix, and EVPI.',
    },
    {
      num: '02',
      icon: <ShieldCheck className="w-5 h-5 text-[#122D4A]" strokeWidth={1.75} />,
      titleAr: 'أوراق فحص ذاتي (Checks / Audit) للتحقق من سلامة النموذج',
      titleEn: 'Built-In Self-Audit Verification Sheets (Checks)',
      descAr:
        'لا يكتفي النموذج بإظهار النتيجة النهائية؛ بل يتضمن ورقة «الفحص» التي تجري اختبارات رياضية آلية مثل: تطابق مجموع الاحتمالات مع 100% (CHK-01)، عدم سالبية قيمة المعلومات التامة EVPI ≥ 0 وفق متباينة جينسن (CHK-02)، واستقرار صفوف الانتظار (ρ < 1).',
      descEn:
        'Every workbook ships with a dedicated Checks sheet running automated mathematical assertions: probability conservation ΣP = 100% (CHK-01), Jensen’s inequality EVPI ≥ 0 (CHK-02), supply-demand conservation, and Erlang-C traffic stability (ρ < 1).',
      evidenceAr: 'تطبيق فعلي: ورقة الفحص CHK-01 / CHK-02 في كل ملف .xlsx قابل للتنزيل.',
      evidenceEn: 'Live Implementation: Automated CHK-01 / CHK-02 audit rows in every .xlsx export.',
    },
    {
      num: '03',
      icon: <Table2 className="w-5 h-5 text-[#122D4A]" strokeWidth={1.75} />,
      titleAr: 'التوثيق الرياضي والمعياري وتطابق الويب مع Excel',
      titleEn: 'Documented Mathematical Rigor & Web-to-Excel Parity',
      descAr:
        'تُبنى محركات الحساب في المتصفح (البرمجة الخطية والصحيحة، التراجع العكسي، محاكاة مونت كارلو، وإيرلانج C) لتعطي نفس النتائج الدقيقة التي تحسبها معادلات Excel و Solver، مع عرض المعادلات الكاملة للمراجعة الهندسية أو المحاسبية في تبويب مستقل.',
      descEn:
        'Browser solvers (Simplex/Branch-and-Bound LP, Backward Induction, 5,000-trial Monte Carlo, Erlang C) are benchmarked to match Excel Solver and native spreadsheet formulas, with transparent formula documentation inside each tool.',
      evidenceAr: 'تطبيق فعلي: تبويب «المعادلات الرياضية وصيغ Excel» داخل كل أداة هندسية.',
      evidenceEn: 'Live Implementation: Dedicated Mathematical Model & Excel Formulas tab inside each tool.',
    },
    {
      num: '04',
      icon: <Check className="w-5 h-5 text-[#122D4A]" strokeWidth={1.75} />,
      titleAr: 'منهجية «صفر بيانات وهمية» والشفافية في جاهزية الأقسام',
      titleEn: 'Zero Unverified Placeholders & Transparent Module Readiness',
      descAr:
        'لا تُنشر أي أداة محاسبية أو عمالية أو إدارية بأرقام أو نسب تقديرية غير مدققة. كل قسم يعرض حالته الحقيقية بوضوح: «متاح الآن» للأدوات المختبرة، و«قيد التدقيق والإعداد» أو «قريباً» للأقسام الجاري بناؤها وتدقيق لوائحها.',
      descEn:
        'No accounting, payroll, or operational model is published with unverified placeholder assumptions. Every department explicitly displays its verified status: Available Now for audited tools, and Under Audit & Setup or Coming Soon for workspaces in progress.',
      evidenceAr: 'تطبيق فعلي: مؤشرات الجاهزية بجانب كل قسم في صفحة الأقسام الرئيسية.',
      evidenceEn: 'Live Implementation: Readiness status indicators alongside every department on the Departments page.',
    },
  ];

  const auditMatrix = [
    {
      code: 'STD-01',
      domainAr: 'نماذج التحسين والبرمجة الرياضية',
      domainEn: 'Optimization & LP/IP Models',
      standardAr: 'توازن القيود، الحلول الصحيحة Integer، أسعار الظل وتحليل الحساسية',
      standardEn: 'Constraint feasibility, Integer Branch & Bound, Shadow Prices & Ranges',
      checkAr: 'فحص عدم السالبية وتطابق العرض والطلب + صف نقص آلي',
      checkEn: 'Non-negativity, balance check & automatic shortage slack row',
    },
    {
      code: 'STD-02',
      domainAr: 'تحليل القرارات وشجرة EVPI',
      domainEn: 'Decision Trees & EVPI Valuation',
      standardAr: 'الارتداد العكسي (Backward Induction) وحساب EPPI و EVPI = EPPI - EMV*',
      standardEn: 'Backward Induction, EPPI clairvoyance valuation & EVPI = EPPI - EMV*',
      checkAr: 'منع الحساب عند عدم تساوي مجموع احتمالات أي عقدة فرصة مع 100%',
      checkEn: 'Hard validation blocking evaluation if any chance node ΣP ≠ 100%',
    },
    {
      code: 'STD-03',
      domainAr: 'المحاكاة والخدمة (Monte Carlo & Erlang C)',
      domainEn: 'Simulation & Service Queueing',
      standardAr: 'بذور عشوائية قابلة للتكرار، توزيعات PERT/Normal/Uniform، معادلة Erlang C',
      standardEn: 'Reproducible PRNG seeds, PERT/Normal/Uniform & Erlang C delay probability',
      checkAr: 'تقدير خطأ المحاكاة وفحص شرط استقرار النظام (ρ < 1)',
      checkEn: 'Percentile stability p5–p95 and queue stability condition (ρ < 1)',
    },
    {
      code: 'STD-04',
      domainAr: 'المحاسبة والموارد البشرية (تحت التدقيق)',
      domainEn: 'Accounting & HR Compliance (Under Audit)',
      standardAr: 'تطابق القيد المزدوج، فصل البدلات والاستقطاعات القانونية والضمان',
      standardEn: 'Double-entry balance, statutory payroll & social security separation',
      checkAr: 'مراجعة حسابية وقانونية قبل تفعيل كل قالب للمستخدمين',
      checkEn: 'Full accounting and statutory audit prior to enabling each template',
    },
  ];

  return (
    <div className="max-w-[1200px] mx-auto px-6 py-12 lg:py-16">
      {/* Breadcrumb */}
      <div className="flex flex-wrap items-center justify-between gap-4 pb-8 border-b border-[#E3E0D8]">
        <div className="flex items-center gap-2 text-xs text-[#5A6B7C]">
          <Link to={localizedPath('/')} className="hover:text-[#122D4A]">
            {isAr ? 'الرئيسية' : 'Home'}
          </Link>
          <span aria-hidden="true">/</span>
          <span className="text-[#122D4A] font-semibold">
            {isAr ? 'منهجية التدقيق والمعايير' : 'Audit & Standards Methodology'}
          </span>
        </div>

        <Link
          to={localizedPath('/')}
          className="inline-flex items-center gap-2 text-xs font-semibold text-[#122D4A] hover:underline underline-offset-4 whitespace-nowrap shrink-0"
        >
          <BackArrow className="w-3.5 h-3.5" />
          <span>{isAr ? 'العودة إلى الرئيسية' : 'Back to Home'}</span>
        </Link>
      </div>

      {/* Header */}
      <section className="py-10 border-b border-[#E3E0D8]">
        <p className="text-xs font-semibold text-[#9E7823] mb-2">
          {isAr
            ? 'الحوكمة والتوثيق المهني · MuhkamWare Governance'
            : 'Governance & Auditability · MuhkamWare Standards'}
        </p>
        <h1
          style={{ textWrap: 'balance' }}
          className="text-3xl sm:text-4xl font-bold text-[#122D4A] mb-4"
        >
          {isAr
            ? 'منهجية التدقيق والمعايير الهندسية والمحاسبية في مُحْكَمْوِير'
            : 'Engineering & Accounting Audit Methodology at MuhkamWare'}
        </h1>
        <p className="text-base text-[#4A5E73] max-w-[70ch] leading-relaxed">
          {isAr
            ? 'صُمِّمت أدوات مُحْكَمْوِير لتكون مرجعاً موثوقاً للشركات والمهندسين والمديرين الماليين؛ حيث يخضع كل نموذج لفصل دقيق بين المدخلات والمعادلات، مع أوراق فحص ذاتي وتطابق رياضي بين الحساب التفاعلي وملفات Excel.'
            : 'MuhkamWare tools are engineered for institutional reliability: every model enforces strict separation of editable inputs from protected formulas, automated self-audit checks, and verified parity between browser solvers and native Excel workbooks.'}
        </p>
      </section>

      {/* Four Governance Pillars */}
      <section className="py-10 grid grid-cols-1 md:grid-cols-2 gap-6 border-b border-[#E3E0D8]">
        {pillars.map((p) => (
          <article key={p.num} className="bg-white border border-[#E3E0D8] p-7 flex flex-col justify-between">
            <div>
              <div className="flex items-center justify-between gap-3 mb-4">
                <div className="w-10 h-10 bg-[#F4F2EC] border border-[#E3E0D8] flex items-center justify-center shrink-0">
                  {p.icon}
                </div>
                <span className="font-mono-num text-xs font-bold text-[#9E7823]">
                  {p.num}
                </span>
              </div>
              <h2 className="text-lg font-bold text-[#122D4A] mb-2.5">
                {isAr ? p.titleAr : p.titleEn}
              </h2>
              <p className="text-sm text-[#4A5E73] leading-relaxed mb-5">
                {isAr ? p.descAr : p.descEn}
              </p>
            </div>
            <p className="pt-4 border-t border-[#EFECE4] text-xs font-semibold text-[#122D4A]">
              {isAr ? p.evidenceAr : p.evidenceEn}
            </p>
          </article>
        ))}
      </section>

      {/* Verification Matrix Table */}
      <section className="py-10 space-y-5">
        <div>
          <h2 className="text-2xl font-bold text-[#122D4A]">
            {isAr ? 'مصفوفة ضوابط التدقيق حسب التخصص' : 'Domain-Specific Verification Matrix'}
          </h2>
          <p className="text-sm text-[#5A6B7C] mt-1">
            {isAr
              ? 'الضوابط الرياضية والمحاسبية المطبقة قبل اعتماد أي أداة داخل المنصة.'
              : 'Mathematical and statutory controls enforced prior to publishing any workspace tool.'}
          </p>
        </div>

        <div className="bg-white border border-[#E3E0D8] overflow-x-auto">
          <table className="w-full text-xs sm:text-sm border-collapse min-w-[680px]">
            <thead>
              <tr className="bg-[#F4F2EC] border-b border-[#E3E0D8] text-[#122D4A]">
                <th className="py-3 px-4 text-center font-semibold w-24">
                  {isAr ? 'المرجع' : 'Code'}
                </th>
                <th className="py-3 px-4 text-start font-semibold">
                  {isAr ? 'المجال' : 'Domain'}
                </th>
                <th className="py-3 px-4 text-start font-semibold">
                  {isAr ? 'المعيار المعتمد' : 'Verified Standard'}
                </th>
                <th className="py-3 px-4 text-start font-semibold">
                  {isAr ? 'آلية الفحص الذاتي' : 'Self-Audit Control'}
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#EFECE4]">
              {auditMatrix.map((row) => (
                <tr key={row.code} className="hover:bg-[#FAF9F6]">
                  <td className="py-3.5 px-4 text-center font-mono-num font-bold text-[#9E7823]">
                    {row.code}
                  </td>
                  <td className="py-3.5 px-4 font-semibold text-[#122D4A]">
                    {isAr ? row.domainAr : row.domainEn}
                  </td>
                  <td className="py-3.5 px-4 text-[#3B4E62]">
                    {isAr ? row.standardAr : row.standardEn}
                  </td>
                  <td className="py-3.5 px-4 text-[#137333] font-medium">
                    {isAr ? row.checkAr : row.checkEn}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        <div className="pt-4 flex flex-wrap items-center gap-3">
          <Link
            to={localizedPath('/departments/industrial-engineering/operations-research/decision-tree-evpi')}
            className="inline-flex items-center gap-2 px-5 py-2.5 text-xs font-semibold text-white bg-[#122D4A] hover:bg-[#0D2136] transition-colors"
          >
            <span>
              {isAr ? 'معاينة أداة شجرة القرارات (EVPI)' : 'Inspect Decision Tree & EVPI Tool'}
            </span>
            <ForwardArrow className="w-3.5 h-3.5" />
          </Link>
          <Link
            to={localizedPath('/departments/industrial-engineering/operations-research/optitools-bundle')}
            className="inline-flex items-center gap-2 px-5 py-2.5 text-xs font-semibold text-[#122D4A] bg-white border border-[#E3E0D8] hover:border-[#122D4A] transition-colors"
          >
            <span>
              {isAr ? 'استعراض حزمة OptiTools الموحدة' : 'Explore OptiTools Suite'}
            </span>
          </Link>
        </div>
      </section>
    </div>
  );
};
