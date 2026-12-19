import { PILLAR1_BRANCHES } from './academyDataPillar1';
import { PILLAR2_BRANCHES } from './academyDataPillar2';

export type AcademyPillarId = 'mgmt-econ' | 'industrial-engineering';

export type RolloutPhase = 1 | 2 | 3;

export interface AcademyConceptItem {
  id: string;
  termAr: string;
  termEn: string;
  shortDescAr: string;
  shortDescEn: string;
  glossaryDetailAr: string;
  glossaryDetailEn: string;
  formulaOrStandard?: string;
}

export interface AcademyLearningStep {
  stageAr: string;
  stageEn: string;
  booksAr: string;
  booksEn: string;
  coursesAr: string;
  coursesEn: string;
  certificationAr: string;
  certificationEn: string;
}

export interface AcademyQuizQuestion {
  id: string;
  questionAr: string;
  questionEn: string;
  optionsAr: string[];
  optionsEn: string[];
  correctIndex: number;
  explanationAr: string;
  explanationEn: string;
}

export interface AcademySubSpecialty {
  slug: string;
  branchSlug: string;
  pillarId: AcademyPillarId;
  code: string;
  titleAr: string;
  titleEn: string;
  rolloutPhase: RolloutPhase;
  /* Section 1: Introduction */
  intro: {
    whatIsAr: string;
    whatIsEn: string;
    whyImportantAr: string;
    whyImportantEn: string;
  };
  /* Section 2: Core Concepts + Interactive Popover Glossary */
  concepts: AcademyConceptItem[];
  /* Section 3: Practical Tools & Protected Excel */
  tools: {
    softwareList: string[];
    interactiveCalculatorPath?: string;
    interactiveCalculatorLabelAr?: string;
    interactiveCalculatorLabelEn?: string;
    excelTemplateId: string;
    excelTitleAr: string;
    excelTitleEn: string;
    excelFormulaGuideAr: string;
    excelFormulaGuideEn: string;
    professionalGuideAr: string;
    professionalGuideEn: string;
  };
  /* Section 4: Real-World Factory/Company Case Study */
  caseStudy: {
    companyAr: string;
    companyEn: string;
    challengeAr: string;
    challengeEn: string;
    solutionAr: string;
    solutionEn: string;
    impactMetricAr: string;
    impactMetricEn: string;
  };
  /* Section 5: Curated Learning Path */
  learningPath: AcademyLearningStep[];
  /* Section 6: 5-Question Interactive Verification Quiz */
  quiz: AcademyQuizQuestion[];
}

export interface AcademyBranch {
  slug: string;
  pillarId: AcademyPillarId;
  code: string;
  titleAr: string;
  titleEn: string;
  goalAr: string;
  goalEn: string;
  csvSourceName: string;
  subSpecialties: AcademySubSpecialty[];
}

export interface AcademyPillarMeta {
  id: AcademyPillarId;
  code: string;
  titleAr: string;
  titleEn: string;
  subtitleAr: string;
  subtitleEn: string;
  goalAr: string;
  goalEn: string;
}

export const ACADEMY_PILLARS: AcademyPillarMeta[] = [
  {
    id: 'mgmt-econ',
    code: '01',
    titleAr: 'قسم الإدارة والمحاسبة والاقتصاد',
    titleEn: 'Management, Accounting & Economics Pillar',
    subtitleAr: 'العمود الفقري المالي والإداري والاستراتيجي للشركة',
    subtitleEn: 'The Strategic, Financial & Organizational Backbone',
    goalAr:
      'بناء قادة يفهمون استراتيجية السوق، دقة التقارير المالية ونقطة التعادل، تطوير رأس المال البشري، واتخاذ القرارات الاقتصادية الرشيدة.',
    goalEn:
      'Develop leaders fluent in market strategy, financial transparency and break-even economics, high-performance HR, and macroeconomic decision-making.',
  },
  {
    id: 'industrial-engineering',
    code: '02',
    titleAr: 'قسم الهندسة الصناعية (محرك الكفاءة)',
    titleEn: 'Industrial Engineering Pillar (Engine of Efficiency)',
    subtitleAr: 'تحسين الإنتاجية، تقليل الهدر، وضمان الجودة والسلامة',
    subtitleEn: 'Productivity Optimization, Waste Elimination & Operational Excellence',
    goalAr:
      'إتقان بحوث العمليات، تخطيط الإنتاج، ضبط الجودة الإحصائي، دراسة الحركة والزمن، وسلاسل الإمداد باستخدام حاسبات حية وقوالب Excel محمية.',
    goalEn:
      'Master operations research, production planning, SPC quality, time & motion study, and supply chain optimization via live calculators and protected Excel sheets.',
  },
];

export const ACADEMY_BRANCHES: AcademyBranch[] = [
  ...PILLAR1_BRANCHES,
  ...PILLAR2_BRANCHES,
];

export function getAcademyBranch(branchSlug?: string): AcademyBranch | undefined {
  if (!branchSlug) return undefined;
  return ACADEMY_BRANCHES.find((b) => b.slug === branchSlug);
}

export function getAcademySubSpecialty(
  branchSlug?: string,
  subSlug?: string
): { branch: AcademyBranch; sub: AcademySubSpecialty } | undefined {
  const branch = getAcademyBranch(branchSlug);
  if (!branch || !subSlug) return undefined;
  const sub = branch.subSpecialties.find((s) => s.slug === subSlug);
  if (!sub) return undefined;
  return { branch, sub };
}

export function getAllAcademySubSpecialties(): AcademySubSpecialty[] {
  return ACADEMY_BRANCHES.flatMap((b) => b.subSpecialties);
}
