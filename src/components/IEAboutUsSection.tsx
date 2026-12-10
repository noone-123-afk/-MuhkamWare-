import React from 'react';
import { Mail, Phone, UserCheck } from 'lucide-react';
import { useLanguage } from '../contexts/LanguageContext';

export const IEAboutUsSection: React.FC = () => {
  const { lang } = useLanguage();
  const isAr = lang === 'ar';

  const engineerName = isAr
    ? 'المهندسة مؤمنه احمد العليمات'
    : "mu'aminah ahmad alelimat";

  const phoneNumber = '0770795947';
  const emailAddress = 'moamenah1995@gmail.com';

  return (
    <section
      id="ie-about-us"
      aria-labelledby="ie-about-heading"
      className="bg-white border border-[#E3E0D8]"
    >
      {/* Header */}
      <div className="p-7 border-b border-[#E3E0D8] flex flex-col md:flex-row md:items-end justify-between gap-4">
        <div className="space-y-1.5">
          <div className="flex items-center gap-2 text-xs font-semibold text-[#9E7823]">
            <UserCheck className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
            <span>
              {isAr
                ? 'قسم الهندسة الصناعية · من نحن'
                : 'Industrial Engineering Department · About Us'}
            </span>
          </div>
          <h2 id="ie-about-heading" className="text-xl sm:text-2xl font-bold text-[#122D4A]">
            {isAr ? 'من نحن' : 'About Us'}
          </h2>
          <p className="text-xs sm:text-sm text-[#4A5E73] max-w-[68ch] leading-relaxed">
            {isAr
              ? 'يعمل قسم الهندسة الصناعية في منصة مُحْكَمْوِير على تقديم أدوات تحليلية وحاسبات هندسية تفاعلية ونماذج Excel مدققة مجاناً بالكامل في مجالات بحوث العمليات، ضبط الجودة، سلاسل الإمداد، الإنتاج، وهندسة الاستدامة.'
              : 'The Industrial Engineering Department at MuhkamWare provides completely free, verified engineering calculators, bilingual reference frameworks, and audited Excel templates across Operations Research, Quality Control, Supply Chain, Production, and Sustainable IE.'}
          </p>
        </div>

        <div className="text-xs font-semibold text-[#137333] whitespace-nowrap shrink-0">
          {isAr ? 'تواصل مباشر مع القسم' : 'Direct Department Contact'}
        </div>
      </div>

      {/* Lead Engineer & Contact Grid */}
      <div className="grid grid-cols-1 md:grid-cols-3 divide-y md:divide-y-0 md:divide-x md:rtl:divide-x-reverse divide-[#EFECE4]">
        {/* Engineer Name */}
        <div className="p-6 flex flex-col justify-between gap-2 bg-[#FAF9F6]/60">
          <span className="text-xs font-medium text-[#5A6B7C]">
            {isAr ? 'إشراف وإعداد القسم' : 'Department Lead Engineer'}
          </span>
          <p
            translate="no"
            className={`text-base sm:text-lg font-bold text-[#122D4A] leading-snug ${
              isAr ? 'font-arabic' : 'font-latin'
            }`}
          >
            {engineerName}
          </p>
          <span className="text-xs font-medium text-[#9E7823]">
            {isAr ? 'مهندسة صناعية' : 'Industrial Engineer'}
          </span>
        </div>

        {/* Phone Number */}
        <div className="p-6 flex flex-col justify-between gap-2">
          <span className="text-xs font-medium text-[#5A6B7C]">
            {isAr ? 'رقم الهاتف' : 'Phone Number'}
          </span>
          <a
            href={`tel:${phoneNumber}`}
            dir="ltr"
            translate="no"
            className="inline-flex items-center gap-2 text-base sm:text-lg font-bold font-mono-num text-[#122D4A] hover:text-[#0B5394] transition-colors w-fit"
          >
            <Phone className="w-4 h-4 text-[#9E7823] shrink-0" aria-hidden="true" />
            <span>{phoneNumber}</span>
          </a>
          <span className="text-xs text-[#5A6B7C]">
            {isAr ? 'للاستفسارات والملاحظات الهندسية' : 'For engineering inquiries & feedback'}
          </span>
        </div>

        {/* Email Address */}
        <div className="p-6 flex flex-col justify-between gap-2">
          <span className="text-xs font-medium text-[#5A6B7C]">
            {isAr ? 'البريد الإلكتروني' : 'Email Address'}
          </span>
          <a
            href={`mailto:${emailAddress}`}
            dir="ltr"
            translate="no"
            className="inline-flex items-center gap-2 text-sm sm:text-base font-bold font-mono-num text-[#0B5394] hover:underline underline-offset-4 break-all w-fit"
          >
            <Mail className="w-4 h-4 text-[#9E7823] shrink-0" aria-hidden="true" />
            <span>{emailAddress}</span>
          </a>
          <span className="text-xs text-[#5A6B7C]">
            {isAr ? 'التواصل الأكاديمي والتقني المباشر' : 'Direct technical & academic contact'}
          </span>
        </div>
      </div>
    </section>
  );
};

export default IEAboutUsSection;
