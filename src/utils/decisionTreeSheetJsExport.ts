/**
 * MuhkamWare — SheetJS (.xlsx) Audited Workbook Exporter for Decision Tree Analysis
 * وحدة تصدير مصنف Excel مدقق عبر SheetJS يتضمن مصفوفة العوائد وورقة الفحص CHK-01..07
 */

import * as XLSX from 'xlsx';
import Decimal from 'decimal.js';
import type { AppLang } from '../i18n/translations';
import type {
  AlternativeRiskMetrics,
  DecisionTreeAnalysis,
  DecisionTreeNode,
  EvaluatedNode,
  PayoffMatrixInput,
  ProbabilitySensitivityPoint,
} from './decisionTreeSolver';
import type { DecisionChkMiddlewareResult } from './decisionTreeChk';
import { calculateNetEMV, generateRecommendation } from './decisionTreeEngine';

export interface SheetJsDecisionWorkbookParams {
  lang: AppLang;
  builderMode: 'matrix' | 'tree';
  matrix: PayoffMatrixInput;
  tree: DecisionTreeNode;
  analysis: DecisionTreeAnalysis;
  chkMiddleware: DecisionChkMiddlewareResult;
  alternativeRiskMetrics?: AlternativeRiskMetrics[];
  sensitivityPoints?: ProbabilitySensitivityPoint[];
  studyCost?: number;
  currency?: string;
}

const SHEET_NAMES = {
  ar: {
    summary: 'الملخص_التنفيذي',
    payoff: 'مصفوفة_العوائد',
    chk: 'ورقة_الفحص_CHK',
    rollback: 'تفكيك_الشجرة',
    sensitivity: 'حساسية_الاحتمال',
  },
  en: {
    summary: 'Executive_Summary',
    payoff: 'Payoff_Matrix',
    chk: 'CHK_Verification',
    rollback: 'Tree_Rollback',
    sensitivity: 'Sensitivity_Sweep',
  },
} as const;

function colLetter(idx0: number): string {
  let n = idx0 + 1;
  let res = '';
  while (n > 0) {
    const rem = (n - 1) % 26;
    res = String.fromCharCode(65 + rem) + res;
    n = Math.floor((n - 1) / 26);
  }
  return res;
}

function setFormulaCell(
  ws: XLSX.WorkSheet,
  addr: string,
  formula: string,
  cachedValue: number | string,
  numFmt?: string
): void {
  const cell: XLSX.CellObject =
    typeof cachedValue === 'number'
      ? { t: 'n', v: cachedValue, f: formula, z: numFmt }
      : { t: 's', v: cachedValue, f: formula };
  ws[addr] = cell;
}

function autoFitColumns(
  rows: Array<Array<string | number | boolean | null | undefined>>,
  minWidth = 12,
  maxWidth = 48
): XLSX.ColInfo[] {
  const colCount = rows.reduce((m, r) => Math.max(m, r.length), 0);
  return Array.from({ length: colCount }, (_, cIdx) => {
    let maxLen = minWidth;
    for (const row of rows) {
      const val = row[cIdx];
      if (val !== null && val !== undefined) {
        maxLen = Math.max(maxLen, String(val).length + 4);
      }
    }
    return { wch: Math.min(maxWidth, maxLen) };
  });
}

function applyRtlView(ws: XLSX.WorkSheet, isAr: boolean): void {
  (ws as XLSX.WorkSheet & { '!views'?: Array<{ rightToLeft: boolean }> })['!views'] = [
    { rightToLeft: isAr },
  ];
}

interface FlatRollbackRow {
  depth: number;
  node: EvaluatedNode;
  parentLabel: string;
  isOptimalPath: boolean;
}

function flattenEvaluatedNodes(
  node: EvaluatedNode,
  depth: number,
  parentLabel: string,
  isOptimalPath: boolean,
  out: FlatRollbackRow[]
): void {
  out.push({ depth, node, parentLabel, isOptimalPath });
  for (const ch of node.children) {
    const childOpt =
      isOptimalPath && (node.type !== 'decision' || node.optimalChildId === ch.id);
    flattenEvaluatedNodes(ch, depth + 1, node.label, childOpt, out);
  }
}

/**
 * يبني مصنف SheetJS كامل ومدقق يحتوي على:
 * 1) الملخص التنفيذي والتوصية وصافي EMV
 * 2) مصفوفة العوائد والاحتمالات مع معادلات Excel حية
 * 3) ورقة الفحص الذاتي الكاملة (CHK-01 .. CHK-07)
 * 4) جدول تفكيك الشجرة والارتداد العكسي
 * 5) جدول تحليل الحساسية الاحتمالية
 */
export function buildAuditedDecisionTreeSheetJsWorkbook(
  params: SheetJsDecisionWorkbookParams
): XLSX.WorkBook {
  const {
    lang,
    builderMode,
    matrix,
    tree,
    analysis,
    chkMiddleware,
    alternativeRiskMetrics = [],
    sensitivityPoints = [],
    studyCost = 0,
    currency = lang === 'ar' ? 'SAR' : 'USD',
  } = params;

  const isAr = lang === 'ar';
  const names = SHEET_NAMES[lang];
  const wb = XLSX.utils.book_new();
  wb.Props = {
    Title: isAr
      ? 'MuhkamWare — شجرة القرارات والتحقق الذاتي'
      : 'MuhkamWare — Audited Decision Tree & CHK Workbook',
    Author: 'MuhkamWare',
    CreatedDate: new Date(),
  };

  const safeStudyCost = Number.isFinite(studyCost) && studyCost >= 0 ? studyCost : 0;
  const netEmv = analysis.valid
    ? calculateNetEMV(analysis.emvStar, safeStudyCost)
    : Number.NaN;
  const recommendationText = analysis.valid
    ? generateRecommendation({
        optimalName: analysis.bestRootDecisionLabel,
        emvStar: analysis.emvStar,
        eppi: analysis.eppi,
        evpi: analysis.evpi,
        studyCost: safeStudyCost,
        netEmv,
        currency,
        lang,
      })
    : isAr
    ? 'توقف الحساب بسبب مخالفة قواعد التحقق الحرجة (CHK).'
    : 'Calculation halted due to critical CHK validation violations.';

  // -------------------------------------------------------------------------
  // Sheet 2 First (so Summary formulas can reference Payoff_Matrix coordinates)
  // -------------------------------------------------------------------------
  const numStates = matrix.states.length;
  const numAlts = matrix.alternatives.length;
  const probRowIdx = 4; // 1-based row 4 -> 0-based index 3
  const altStartRow1 = 5; // 1-based row 5 -> 0-based index 4
  const altEndRow1 = altStartRow1 + numAlts - 1;
  const bestStateRow1 = altEndRow1 + 1;
  const firstStateCol0 = 2; // C
  const lastStateCol0 = firstStateCol0 + numStates - 1;
  const lastStateColLetter = colLetter(lastStateCol0);
  const emvCol0 = lastStateCol0 + 1;
  const emvColLetter = colLetter(emvCol0);

  const payoffRows: Array<Array<string | number>> = [
    [
      isAr
        ? `مصفوفة العوائد والاحتمالات (${currency}) — ${matrix.decisionLabel}`
        : `Decision Payoff Matrix & Probabilities (${currency}) — ${matrix.decisionLabel}`,
    ],
    [
      isAr ? 'ملاحظة: جميع قيم EMV و EPPI مربوطة بصيغ Excel حية'
        : 'Note: All EMV, ΣP, and EPPI cells contain live Excel formulas',
    ],
    [
      isAr ? 'البديل الاستراتيجي' : 'Decision Alternative',
      isAr ? 'التكلفة المبدئية' : 'Upfront Cost',
      ...matrix.states.map((s) => s.name),
      isAr ? 'القيمة المتوقعة (EMV)' : 'Expected Value (EMV)',
      isAr ? 'الانحراف المعياري (σ)' : 'Std. Dev (σ)',
      isAr ? 'معامل الاختلاف (CV%)' : 'CV %',
      isAr ? 'الأمثل؟' : 'Optimal?',
    ],
    [
      isAr ? 'احتمال الحالة (P_i)' : 'State Probability (P_i)',
      '—',
      ...matrix.states.map((s) => s.probability),
      matrix.states.reduce((s, st) => s + st.probability, 0),
      '',
      '',
      '',
    ],
  ];

  matrix.alternatives.forEach((alt, aIdx) => {
    const risk = alternativeRiskMetrics[aIdx];
    const rowPayoffs = matrix.states.map((_, sIdx) => matrix.payoffs[aIdx]?.[sIdx] ?? 0);
    const computedEmv = rowPayoffs.reduce(
      (acc, pVal, sIdx) =>
        acc.plus(new Decimal(pVal).times(matrix.states[sIdx]?.probability ?? 0)),
      new Decimal(0)
    )
      .minus(Math.abs(alt.upfrontCost))
      .toDecimalPlaces(2)
      .toNumber();

    payoffRows.push([
      alt.name,
      Math.abs(alt.upfrontCost),
      ...rowPayoffs,
      computedEmv,
      risk ? Number(risk.stdDev.toFixed(2)) : 0,
      risk ? Number((risk.cvPercent / 100).toFixed(4)) : 0,
      alt.name === analysis.bestRootDecisionLabel
        ? isAr
          ? 'نعم (الأمثل)'
          : 'YES (Optimal)'
        : '—',
    ]);
  });

  // Best-per-state row for EPPI
  const bestPerStateVals =
    numStates > 0 && numAlts > 0
      ? matrix.states.map((_, sIdx) =>
          Math.max(
            ...matrix.alternatives.map(
              (alt, aIdx) => (matrix.payoffs[aIdx]?.[sIdx] ?? 0) - Math.abs(alt.upfrontCost)
            )
          )
        )
      : [];
  const matrixEppiVal =
    numStates > 0 && numAlts > 0
      ? matrix.states
          .reduce(
            (acc, st, sIdx) =>
              acc.plus(new Decimal(st.probability).times(bestPerStateVals[sIdx] ?? 0)),
            new Decimal(0)
          )
          .toDecimalPlaces(2)
          .toNumber()
      : 0;

  if (numStates > 0 && numAlts > 0) {
    payoffRows.push([
      isAr ? 'أفضل عائد صافي لكل حالة (EPPI Max)' : 'Best Net Payoff Per State',
      '—',
      ...bestPerStateVals,
      analysis.valid ? analysis.emvStar : 0,
      '',
      '',
      '',
    ]);
  }

  const wsPayoff = XLSX.utils.aoa_to_sheet(payoffRows);
  wsPayoff['!cols'] = autoFitColumns(payoffRows, 14, 34);
  applyRtlView(wsPayoff, isAr);

  // Inject live formulas in Payoff_Matrix
  if (numStates > 0) {
    const probSumVal = matrix.states.reduce((s, st) => s + st.probability, 0);
    setFormulaCell(
      wsPayoff,
      `${emvColLetter}${probRowIdx}`,
      `SUM(C${probRowIdx}:${lastStateColLetter}${probRowIdx})`,
      Number(probSumVal.toFixed(4)),
      '0.00%'
    );

    for (let aIdx = 0; aIdx < numAlts; aIdx++) {
      const r = altStartRow1 + aIdx;
      const cachedEmv = Number(payoffRows[r - 1][emvCol0] ?? 0);
      setFormulaCell(
        wsPayoff,
        `${emvColLetter}${r}`,
        `SUMPRODUCT(C${r}:${lastStateColLetter}${r},$C$${probRowIdx}:$${lastStateColLetter}$${probRowIdx})-B${r}`,
        cachedEmv,
        '#,##0.00'
      );
    }

    if (numAlts > 0) {
      for (let sIdx = 0; sIdx < numStates; sIdx++) {
        const colL = colLetter(firstStateCol0 + sIdx);
        const perAltNetRefs = Array.from({ length: numAlts }, (_, aIdx) => {
          const r = altStartRow1 + aIdx;
          return `${colL}${r}-B${r}`;
        });
        const maxFormula =
          perAltNetRefs.length <= 250
            ? `MAX(${perAltNetRefs.join(',')})`
            : `MAX(${colL}${altStartRow1}:${colL}${altEndRow1})`;
        setFormulaCell(
          wsPayoff,
          `${colL}${bestStateRow1}`,
          maxFormula,
          Number((bestPerStateVals[sIdx] ?? 0).toFixed(2)),
          '#,##0.00'
        );
      }

      setFormulaCell(
        wsPayoff,
        `${emvColLetter}${bestStateRow1}`,
        `MAX(${emvColLetter}${altStartRow1}:${emvColLetter}${altEndRow1})`,
        analysis.valid ? analysis.emvStar : 0,
        '#,##0.00'
      );
    }
  }

  // -------------------------------------------------------------------------
  // Sheet 3: CHK_Verification (CHK-01 .. CHK-07 Audit Sheet)
  // -------------------------------------------------------------------------
  const chkRows: Array<Array<string | number>> = [
    [
      isAr
        ? 'ورقة الفحص الذاتي الموثقة (CHK Sheet Audit — CHK-01 .. CHK-07)'
        : 'Audited Self-Check Sheet (CHK-01 .. CHK-07)',
    ],
    [
      isAr ? 'ملخص الاجتياز' : 'Audit Summary',
      chkMiddleware.criticalPassed
        ? isAr
          ? 'اجتياز الفحوصات الحرجة (PASS)'
          : 'CRITICAL CHECKS PASSED'
        : isAr
        ? 'فشل حرج (HALT)'
        : 'CRITICAL FAILURE (HALT)',
      `${chkMiddleware.passedCount}/${chkMiddleware.totalCount}`,
    ],
    [
      isAr ? 'الكود' : 'Code',
      isAr ? 'اسم القاعدة' : 'Rule Name',
      isAr ? 'نوع التحقق' : 'Check Type',
      isAr ? 'الأولوية' : 'Priority',
      isAr ? 'الحالة' : 'Status',
      isAr ? 'القيمة المقاسة' : 'Measured Value',
      isAr ? 'رسالة التحقق' : 'Diagnostic Message',
      isAr ? 'الإجراء المطلوب' : 'Required Action',
    ],
  ];

  chkMiddleware.results.forEach((rule) => {
    chkRows.push([
      rule.code,
      isAr ? rule.nameAr : rule.nameEn,
      rule.checkType,
      rule.priority,
      rule.isValid ? 'PASS' : 'FAIL',
      isAr ? rule.measuredAr : rule.measuredEn,
      isAr ? rule.message : rule.messageEn,
      isAr ? rule.action : rule.actionEn,
    ]);
  });

  const chkFirstRuleRow1 = 4;
  const chkLastRuleRow1 = chkFirstRuleRow1 + Math.max(0, chkMiddleware.results.length - 1);
  const chkFooterRow1 = chkFirstRuleRow1 + chkMiddleware.results.length + 1;
  chkRows.push([]);
  chkRows.push([
    isAr ? 'إجمالي القواعد المجتازة' : 'Total Passed Rules',
    chkMiddleware.passedCount,
    isAr ? 'أخطاء حرجة مفتوحة' : 'Open Critical Failures',
    chkMiddleware.criticalErrors.length,
  ]);

  const wsChk = XLSX.utils.aoa_to_sheet(chkRows);
  wsChk['!cols'] = autoFitColumns(chkRows, 12, 52);
  applyRtlView(wsChk, isAr);

  if (chkMiddleware.results.length > 0) {
    setFormulaCell(
      wsChk,
      `B${chkFooterRow1}`,
      `COUNTIF(E${chkFirstRuleRow1}:E${chkLastRuleRow1},"PASS")`,
      chkMiddleware.passedCount,
      '0'
    );
    setFormulaCell(
      wsChk,
      `D${chkFooterRow1}`,
      `COUNTIFS(D${chkFirstRuleRow1}:D${chkLastRuleRow1},"Critical",E${chkFirstRuleRow1}:E${chkLastRuleRow1},"FAIL")`,
      chkMiddleware.criticalErrors.length,
      '0'
    );
  }

  // -------------------------------------------------------------------------
  // Sheet 1: Executive_Summary (Live Linked KPIs)
  // -------------------------------------------------------------------------
  const qPayoff = `'${names.payoff}'`;
  const qChk = `'${names.chk}'`;
  const summaryRows: Array<Array<string | number>> = [
    [
      isAr
        ? 'مُحْكَمْوِير (MuhkamWare) — مصنف تحليل شجرة القرارات المدقق'
        : 'MuhkamWare — Audited Decision Tree & EVPI Workbook (SheetJS)',
    ],
    [
      isAr ? 'العنصر / المؤشر الهندسي' : 'Metric / Engineering Attribute',
      isAr ? 'القيمة' : 'Value',
      isAr ? 'الوحدة / الملاحظة' : 'Unit / Audit Note',
    ],
    [
      isAr ? 'المشكلة / العقدة الجذرية' : 'Problem / Root Node',
      builderMode === 'matrix' ? matrix.decisionLabel : tree.label,
      builderMode === 'matrix'
        ? isAr
          ? 'وضع المصفوفة'
          : 'Payoff Matrix Mode'
        : isAr
        ? 'وضع الشجرة متعددة المراحل'
        : 'Multi-Stage Tree Mode',
    ],
    [
      isAr ? 'حالة الفحص الذاتي (CHK Gate)' : 'CHK Gate Status',
      chkMiddleware.criticalPassed ? 'PASS' : 'HALT',
      `${chkMiddleware.passedCount}/${chkMiddleware.totalCount}`,
    ],
    [
      isAr ? 'القرار الاستراتيجي الأمثل' : 'Optimal Decision Strategy',
      analysis.valid ? analysis.bestRootDecisionLabel : 'HALTED',
      isAr ? 'تحت حياد المخاطرة' : 'Under EMV Criterion',
    ],
    [
      isAr ? 'أعلى قيمة متوقعة (EMV*)' : 'Optimal Expected Value (EMV*)',
      analysis.valid ? analysis.emvStar : 0,
      currency,
    ],
    [
      isAr ? 'تكلفة الدراسة / المعلومات (C_study)' : 'Study Cost (C_study)',
      safeStudyCost,
      currency,
    ],
    [
      isAr ? 'صافي القيمة المتوقعة (Net EMV = EMV* - C_study)' : 'Net EMV (EMV* - C_study)',
      Number.isFinite(netEmv) ? netEmv : 0,
      currency,
    ],
    [
      isAr ? 'العائد مع المعلومات التامة (EPPI)' : 'Expected Payoff w/ Perfect Info (EPPI)',
      analysis.valid ? analysis.eppi : 0,
      currency,
    ],
    [
      isAr ? 'قيمة المعلومات التامة (EVPI = EPPI - EMV*)' : 'Expected Value of Perfect Info (EVPI)',
      analysis.valid ? analysis.evpi : 0,
      currency,
    ],
    [
      isAr ? 'نسبة EVPI إلى EMV*' : 'EVPI / EMV* Ratio',
      analysis.valid ? Number((analysis.evpiRatioPercent / 100).toFixed(4)) : 0,
      '%',
    ],
    [
      isAr ? 'التوصية الهندسية النهائية' : 'Final Engineering Recommendation',
      recommendationText,
      isAr ? 'توليد آلي مدقق' : 'Verified Engine Output',
    ],
  ];

  const wsSummary = XLSX.utils.aoa_to_sheet(summaryRows);
  wsSummary['!cols'] = autoFitColumns(summaryRows, 26, 68);
  applyRtlView(wsSummary, isAr);

  // Link live Excel formulas in Executive Summary
  setFormulaCell(
    wsSummary,
    'B4',
    `IF(${qChk}!D${chkFooterRow1}=0,"PASS","HALT")`,
    chkMiddleware.criticalPassed ? 'PASS' : 'HALT'
  );
  if (builderMode === 'matrix' && analysis.valid) {
    setFormulaCell(
      wsSummary,
      'B6',
      `${qPayoff}!${emvColLetter}${bestStateRow1}`,
      analysis.emvStar,
      '#,##0.00'
    );
    setFormulaCell(
      wsSummary,
      'B9',
      `SUMPRODUCT(${qPayoff}!C${bestStateRow1}:${lastStateColLetter}${bestStateRow1},${qPayoff}!C${probRowIdx}:${lastStateColLetter}${probRowIdx})`,
      matrixEppiVal,
      '#,##0.00'
    );
  }
  setFormulaCell(
    wsSummary,
    'B8',
    'B6-B7',
    Number.isFinite(netEmv) ? netEmv : 0,
    '#,##0.00'
  );
  setFormulaCell(
    wsSummary,
    'B10',
    'B9-B6',
    analysis.valid ? analysis.evpi : 0,
    '#,##0.00'
  );
  setFormulaCell(
    wsSummary,
    'B11',
    'IF(ABS(B6)>0,B10/ABS(B6),0)',
    analysis.valid ? Number((analysis.evpiRatioPercent / 100).toFixed(4)) : 0,
    '0.0%'
  );

  // -------------------------------------------------------------------------
  // Sheet 4: Tree_Rollback
  // -------------------------------------------------------------------------
  const flatRows: FlatRollbackRow[] = [];
  if (analysis.evaluatedRoot) {
    flattenEvaluatedNodes(analysis.evaluatedRoot, 0, '—', true, flatRows);
  }

  const rollbackAoA: Array<Array<string | number>> = [
    [
      isAr
        ? 'تفكيك عقد الشجرة والطيّ العكسي (Backward Induction)'
        : 'Decision Tree Rollback Audit Table',
    ],
    [
      isAr ? 'المستوى' : 'Depth',
      isAr ? 'النوع' : 'Node Type',
      isAr ? 'العقدة / الفرع' : 'Node / Branch',
      isAr ? 'الأب' : 'Parent',
      isAr ? 'الاحتمال' : 'Probability',
      isAr ? 'التدفق المباشر' : 'Branch Flow',
      isAr ? 'القيمة المتوقعة EV' : 'Rollback EV',
      isAr ? 'المسار الأمثل؟' : 'Optimal Path?',
    ],
    ...flatRows.map((fr) => [
      fr.depth,
      fr.node.type,
      fr.node.label,
      fr.parentLabel,
      fr.depth === 0 ? 1 : fr.node.probability,
      fr.node.branchCashFlow,
      fr.node.ev,
      fr.isOptimalPath ? (isAr ? 'نعم' : 'Optimal') : '—',
    ]),
  ];

  const wsRollback = XLSX.utils.aoa_to_sheet(rollbackAoA);
  wsRollback['!cols'] = autoFitColumns(rollbackAoA, 12, 36);
  applyRtlView(wsRollback, isAr);

  // -------------------------------------------------------------------------
  // Sheet 5: Sensitivity_Sweep
  // -------------------------------------------------------------------------
  const sensAoA: Array<Array<string | number>> = [
    [
      isAr
        ? 'تحليل حساسية الاحتمال (0% إلى 100%)'
        : 'Probability Sensitivity Sweep (0% to 100%)',
    ],
    [
      isAr ? 'الاحتمال P' : 'Probability P',
      isAr ? 'القرار الأمثل' : 'Best Alternative',
      'EMV*',
      'EPPI',
      'EVPI',
    ],
    ...sensitivityPoints.map((pt) => [
      pt.p0,
      pt.bestAltLabel,
      pt.emvStar,
      pt.eppi,
      pt.evpi,
    ]),
  ];

  const wsSens = XLSX.utils.aoa_to_sheet(sensAoA);
  wsSens['!cols'] = autoFitColumns(sensAoA, 14, 30);
  applyRtlView(wsSens, isAr);

  // Append sheets in clean reading order
  XLSX.utils.book_append_sheet(wb, wsSummary, names.summary);
  XLSX.utils.book_append_sheet(wb, wsPayoff, names.payoff);
  XLSX.utils.book_append_sheet(wb, wsChk, names.chk);
  XLSX.utils.book_append_sheet(wb, wsRollback, names.rollback);
  XLSX.utils.book_append_sheet(wb, wsSens, names.sensitivity);

  return wb;
}

/**
 * توليد مصنف SheetJS كبايتات ثنائية صالحة للتنزيل أو الاختبار الآلي
 */
export function exportAuditedDecisionTreeSheetJsBytes(
  params: SheetJsDecisionWorkbookParams
): Uint8Array {
  const wb = buildAuditedDecisionTreeSheetJsWorkbook(params);
  const out = XLSX.write(wb, { bookType: 'xlsx', type: 'array' }) as ArrayBuffer | number[];
  return out instanceof Uint8Array ? out : new Uint8Array(out);
}

/**
 * تنزيل ملف Excel مدقق عبر SheetJS في المتصفح
 */
export function downloadAuditedDecisionTreeSheetJs(
  params: SheetJsDecisionWorkbookParams
): void {
  const bytes = exportAuditedDecisionTreeSheetJsBytes(params);
  const blob = new Blob([bytes.buffer as ArrayBuffer], {
    type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
  });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download =
    params.lang === 'ar'
      ? `MuhkamWare_DecisionTree_CHK_Audited_AR_${new Date().toISOString().slice(0, 10)}.xlsx`
      : `MuhkamWare_DecisionTree_CHK_Audited_EN_${new Date().toISOString().slice(0, 10)}.xlsx`;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
}
