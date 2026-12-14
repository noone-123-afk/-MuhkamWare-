/**
 * MuhkamWare — Professional Audited Verification Report PDF Exporter (jsPDF + jspdf-autotable)
 * وحدة تصدير تقرير التحقق والتدقيق الهندسي الكامل بصيغة PDF احترافية عبر jsPDF
 */

import { jsPDF } from 'jspdf';
import autoTable from 'jspdf-autotable';
import Decimal from 'decimal.js';
import type { AppLang } from '../i18n/translations';
import type { DecisionChkMiddlewareResult } from './decisionTreeChk';
import { calculateNetEMV, generateRecommendation } from './decisionTreeEngine';
import type { MonteCarloBatchRunnerOutput } from './decisionTreeMonteCarlo';
import type {
  AlternativeRiskMetrics,
  DecisionTreeAnalysis,
  DecisionTreeNode,
  EvaluatedNode,
  PayoffMatrixInput,
  ProbabilitySensitivityPoint,
} from './decisionTreeSolver';

export interface PdfVisualSnapshot {
  title: string;
  dataUrl: string;
}

export interface PdfEfficiencyRow {
  alternativeName: string;
  rank: number;
  emv: number;
  percentageOfOptimal: number;
  worstCase: number;
  bestCase: number;
  range: number;
}

export interface AuditedDecisionTreePdfParams {
  lang: AppLang;
  builderMode: 'matrix' | 'tree';
  matrix: PayoffMatrixInput;
  tree: DecisionTreeNode;
  analysis: DecisionTreeAnalysis;
  chkMiddleware: DecisionChkMiddlewareResult;
  alternativeRiskMetrics?: AlternativeRiskMetrics[];
  efficiencyRows?: PdfEfficiencyRow[];
  sensitivityPoints?: ProbabilitySensitivityPoint[];
  monteCarloBatchResult?: MonteCarloBatchRunnerOutput | null;
  studyCost?: number;
  currency?: string;
  visualSnapshots?: PdfVisualSnapshot[];
}

export interface BuiltAuditedDecisionTreePdf {
  doc: jsPDF;
  bytes: Uint8Array;
  filename: string;
  pageCount: number;
  sectionsIncluded: string[];
}

const NON_WINANSI_REGEX = /[^\u0020-\u007E\u00A0-\u00FF]/;

/**
 * Standard jsPDF Helvetica only supports WinAnsi codepoints cleanly.
 * If a user entered Arabic text, preserve any ASCII tokens/numbers or emit
 * a crisp indexed Latin label so zero mojibake characters ever appear in the PDF.
 */
export function sanitizePdfText(value: unknown, fallback = 'Item'): string {
  const raw = String(value ?? '').replace(/\s+/g, ' ').trim();
  if (!raw) return fallback;
  if (!NON_WINANSI_REGEX.test(raw)) return raw;

  const asciiRemainder = raw
    .replace(/[^\u0020-\u007E]/g, ' ')
    .replace(/\s+/g, ' ')
    .replace(/^[:\-/|·,\s]+|[:\-/|·,\s]+$/g, '')
    .trim();

  if (asciiRemainder.length >= 2 && /[A-Za-z0-9]/.test(asciiRemainder)) {
    return fallback !== 'Item' && asciiRemainder.length < 4
      ? `${fallback} (${asciiRemainder})`
      : asciiRemainder;
  }
  return fallback;
}

function fmtMoney(val: number, currency: string, decimals = 2): string {
  if (!Number.isFinite(val)) return 'N/A';
  const formatted = val.toLocaleString('en-US', {
    minimumFractionDigits: decimals,
    maximumFractionDigits: decimals,
  });
  return `${formatted} ${sanitizePdfText(currency, 'USD')}`;
}

function fmtPct(val: number, decimals = 1): string {
  if (!Number.isFinite(val)) return 'N/A';
  return `${val.toFixed(decimals)}%`;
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

function getLastAutoTableY(doc: jsPDF, fallbackY: number): number {
  const withTable = doc as unknown as { lastAutoTable?: { finalY?: number } };
  return withTable.lastAutoTable?.finalY ?? fallbackY;
}

function ensureSpace(doc: jsPDF, currentY: number, neededHeight: number): number {
  const pageHeight = doc.internal.pageSize.getHeight();
  if (currentY + neededHeight > pageHeight - 54) {
    doc.addPage();
    return 48;
  }
  return currentY;
}

function drawSectionHeading(doc: jsPDF, title: string, y: number): number {
  const nextY = ensureSpace(doc, y, 42);
  const pageWidth = doc.internal.pageSize.getWidth();
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(11.5);
  doc.setTextColor(18, 45, 74); // #122D4A
  doc.text(title, 36, nextY);
  doc.setDrawColor(200, 155, 60); // #C89B3C gold divider
  doc.setLineWidth(1.1);
  doc.line(36, nextY + 4, pageWidth - 36, nextY + 4);
  return nextY + 14;
}

export function buildAuditedDecisionTreePdf(
  params: AuditedDecisionTreePdfParams
): BuiltAuditedDecisionTreePdf {
  const {
    lang,
    builderMode,
    matrix,
    analysis,
    chkMiddleware,
    alternativeRiskMetrics = [],
    efficiencyRows = [],
    sensitivityPoints = [],
    monteCarloBatchResult = null,
    studyCost = 0,
    currency = 'USD',
    visualSnapshots = [],
  } = params;

  const cleanCurrency = sanitizePdfText(currency, 'USD');
  const safeStudyCost = Number.isFinite(studyCost) && studyCost >= 0 ? studyCost : 0;
  const netEmv = analysis.valid
    ? calculateNetEMV(analysis.emvStar, safeStudyCost)
    : Number.NaN;
  const now = new Date();
  const isoTimestamp = `${now.toISOString().replace('T', ' ').slice(0, 19)} UTC`;
  const dateSlug = now.toISOString().slice(0, 10);

  const doc = new jsPDF({
    orientation: 'portrait',
    unit: 'pt',
    format: 'a4',
    compress: true,
  });

  const pageWidth = doc.internal.pageSize.getWidth();
  const sectionsIncluded: string[] = [];

  // -------------------------------------------------------------------------
  // Masthead Header Banner
  // -------------------------------------------------------------------------
  doc.setFillColor(18, 45, 74); // #122D4A
  doc.rect(0, 0, pageWidth, 86, 'F');

  // Gold accent strip under masthead
  doc.setFillColor(200, 155, 60); // #C89B3C
  doc.rect(0, 86, pageWidth, 3, 'F');

  doc.setFont('helvetica', 'bold');
  doc.setFontSize(9);
  doc.setTextColor(230, 199, 112);
  doc.text('MUHKAMWARE ENGINEERING GOVERNANCE  |  V&V AUDITED REPORT', 36, 26);

  doc.setFontSize(16);
  doc.setTextColor(255, 255, 255);
  doc.text('Decision Tree & EVPI Audited Verification Report', 36, 48);

  const modelTitle =
    builderMode === 'matrix'
      ? sanitizePdfText(matrix.decisionLabel, 'Strategic Decision Payoff Matrix')
      : sanitizePdfText(
          analysis.evaluatedRoot?.label ?? params.tree.label,
          'Sequential Multi-Stage Decision Tree'
        );

  doc.setFont('helvetica', 'normal');
  doc.setFontSize(9.5);
  doc.setTextColor(215, 224, 234);
  doc.text(
    `Problem: ${modelTitle}   |   Mode: ${
      builderMode === 'matrix' ? 'Payoff Matrix' : 'Sequential Tree'
    }   |   Session Locale: ${lang.toUpperCase()}`,
    36,
    66
  );

  doc.setFontSize(8.5);
  doc.text(`Generated: ${isoTimestamp}`, 36, 79);

  // Audit Gate Seal Pill in Top-Right Masthead
  const auditPassed = chkMiddleware.criticalPassed && analysis.valid;
  doc.setFillColor(auditPassed ? 19 : 197, auditPassed ? 115 : 34, auditPassed ? 51 : 31);
  doc.rect(pageWidth - 172, 22, 136, 40, 'F');
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(9);
  doc.setTextColor(255, 255, 255);
  doc.text(
    auditPassed ? 'VERIFICATION PASSED' : 'CRITICAL CHK HALT',
    pageWidth - 104,
    39,
    { align: 'center' }
  );
  doc.setFont('helvetica', 'normal');
  doc.setFontSize(8.5);
  doc.text(
    `${chkMiddleware.passedCount}/${chkMiddleware.totalCount} CHK Rules Verified`,
    pageWidth - 104,
    53,
    { align: 'center' }
  );

  let cursorY = 110;

  // -------------------------------------------------------------------------
  // Section 1: Executive Decision KPIs & Information Valuation
  // -------------------------------------------------------------------------
  sectionsIncluded.push('Executive_KPIs');
  cursorY = drawSectionHeading(
    doc,
    '1. Executive Decision Summary & Information Valuation (EMV* / EPPI / EVPI)',
    cursorY
  );

  const optimalLabel = analysis.valid
    ? sanitizePdfText(analysis.bestRootDecisionLabel, 'Optimal Alternative')
    : 'Halted (Invalid Model)';
  const studyVerdict = !analysis.valid
    ? 'HALTED — Fix Critical CHK Errors'
    : safeStudyCost === 0
    ? 'NO STUDY COST (C_study = 0)'
    : safeStudyCost <= analysis.evpi
    ? `JUSTIFIED (C_study <= EVPI; Net Info Gain: ${fmtMoney(
        analysis.evpi - safeStudyCost,
        cleanCurrency,
        2
      )})`
    : `REJECT STUDY (C_study exceeds EVPI ceiling by ${fmtMoney(
        safeStudyCost - analysis.evpi,
        cleanCurrency,
        2
      )})`;

  autoTable(doc, {
    startY: cursorY,
    margin: { left: 36, right: 36 },
    head: [['Metric', 'Computed Value', 'Verification Equation / Standard']],
    body: [
      ['Optimal Decision', optimalLabel, 'argmax_j (EMV_j)'],
      [
        'EMV* (Expected Monetary Value)',
        analysis.valid ? fmtMoney(analysis.emvStar, cleanCurrency, 2) : 'HALTED',
        'max_j Sum(P_i * V_ij)',
      ],
      [
        'EPPI (Expected Payoff w/ Perfect Info)',
        analysis.valid ? fmtMoney(analysis.eppi, cleanCurrency, 2) : 'HALTED',
        'Sum(P_i * max_j V_ij)',
      ],
      [
        'EVPI (Value of Perfect Information)',
        analysis.valid ? fmtMoney(analysis.evpi, cleanCurrency, 2) : 'HALTED',
        'EPPI - EMV* >= 0',
      ],
      [
        'EVPI / EMV* Uncertainty Ratio',
        analysis.valid ? fmtPct(analysis.evpiRatioPercent, 2) : 'N/A',
        '(EVPI / |EMV*|) * 100%',
      ],
      [
        'Study / Information Cost (C_study)',
        fmtMoney(safeStudyCost, cleanCurrency, 2),
        'Non-negative input constraint (CHK-06)',
      ],
      [
        'Net EMV (EMV* - C_study)',
        Number.isFinite(netEmv) ? fmtMoney(netEmv, cleanCurrency, 2) : 'HALTED',
        'EMV* - C_study',
      ],
      ['Information Purchase Verdict', studyVerdict, 'Buy study iff C_study <= EVPI'],
    ],
    theme: 'grid',
    styles: { font: 'helvetica', fontSize: 8.5, cellPadding: 4.5, textColor: [30, 41, 59] },
    headStyles: { fillColor: [18, 45, 74], textColor: [255, 255, 255], fontStyle: 'bold' },
    alternateRowStyles: { fillColor: [250, 249, 246] },
    columnStyles: {
      0: { fontStyle: 'bold', cellWidth: 165 },
      1: { fontStyle: 'bold', halign: 'right' },
      2: { font: 'courier', fontSize: 8, textColor: [74, 94, 115] },
    },
  });

  cursorY = getLastAutoTableY(doc, cursorY + 150) + 12;

  // Recommendation Verdict Box
  if (analysis.valid) {
    const recEn = generateRecommendation({
      optimalName: optimalLabel,
      emvStar: analysis.emvStar,
      eppi: analysis.eppi,
      evpi: analysis.evpi,
      studyCost: safeStudyCost,
      netEmv: Number.isFinite(netEmv) ? netEmv : analysis.emvStar,
      currency: cleanCurrency,
      lang: 'en',
    });
    const recLines = doc.splitTextToSize(
      sanitizePdfText(recEn, studyVerdict),
      pageWidth - 92
    );
    const boxHeight = Math.max(32, recLines.length * 11 + 14);
    cursorY = ensureSpace(doc, cursorY, boxHeight + 12);

    doc.setFillColor(230, 244, 234); // #E6F4EA
    doc.setDrawColor(156, 212, 172);
    doc.rect(36, cursorY, pageWidth - 72, boxHeight, 'FD');
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(8.5);
    doc.setTextColor(19, 115, 51); // #137333
    doc.text(recLines, 46, cursorY + 14);
    cursorY += boxHeight + 16;
  }

  // -------------------------------------------------------------------------
  // Section 2: Complete CHK-01..CHK-07 Audited Self-Check Matrix
  // -------------------------------------------------------------------------
  sectionsIncluded.push('CHK_Verification_Audit');
  cursorY = drawSectionHeading(
    doc,
    `2. Engineering Self-Check Audit Matrix (CHK-01 .. CHK-07) — ${chkMiddleware.passedCount}/${chkMiddleware.totalCount} Passed`,
    cursorY
  );

  autoTable(doc, {
    startY: cursorY,
    margin: { left: 36, right: 36 },
    head: [
      ['Code', 'Priority', 'Type', 'Rule Description', 'Measured', 'Status', 'Audit Diagnostic & Action'],
    ],
    body: chkMiddleware.results.map((r) => [
      r.code,
      r.priority,
      r.checkType,
      sanitizePdfText(r.nameEn, r.code),
      sanitizePdfText(r.measuredEn, '-'),
      r.isValid ? 'PASS' : 'FAIL',
      sanitizePdfText(
        r.isValid ? r.messageEn : `${r.messageEn} Action: ${r.actionEn}`,
        r.isValid ? 'Verified' : 'Requires correction'
      ),
    ]),
    theme: 'grid',
    styles: { font: 'helvetica', fontSize: 7.5, cellPadding: 4, textColor: [30, 41, 59] },
    headStyles: { fillColor: [18, 45, 74], textColor: [255, 255, 255], fontStyle: 'bold' },
    alternateRowStyles: { fillColor: [250, 249, 246] },
    columnStyles: {
      0: { fontStyle: 'bold', cellWidth: 42, halign: 'center' },
      1: { cellWidth: 44, halign: 'center' },
      2: { cellWidth: 62 },
      3: { cellWidth: 96, fontStyle: 'bold' },
      4: { font: 'courier', fontSize: 7.2, cellWidth: 64, halign: 'center' },
      5: { fontStyle: 'bold', cellWidth: 40, halign: 'center' },
      6: { cellWidth: 'auto' },
    },
    didParseCell: (hookData) => {
      if (hookData.section === 'body' && hookData.column.index === 5) {
        const raw = String(hookData.cell.raw ?? '');
        if (raw === 'PASS') {
          hookData.cell.styles.fillColor = [230, 244, 234];
          hookData.cell.styles.textColor = [19, 115, 51];
        } else {
          const priority = String(
            (hookData.row.raw as unknown[])?.[1] ?? 'Critical'
          );
          hookData.cell.styles.fillColor =
            priority === 'Warning' ? [255, 248, 225] : [252, 232, 230];
          hookData.cell.styles.textColor =
            priority === 'Warning' ? [154, 91, 0] : [197, 34, 31];
        }
      }
    },
  });

  cursorY = getLastAutoTableY(doc, cursorY + 150) + 16;

  // -------------------------------------------------------------------------
  // Section 3: Payoff Matrix & State Probabilities OR Sequential Tree Rollback
  // -------------------------------------------------------------------------
  if (builderMode === 'matrix') {
    sectionsIncluded.push('Payoff_Matrix');
    cursorY = drawSectionHeading(
      doc,
      '3. Verified Payoff Matrix & State Probabilities (P_i)',
      cursorY
    );

    const stateHeaders = matrix.states.map(
      (st, idx) =>
        `${sanitizePdfText(st.name, `State ${idx + 1}`)}\n(P=${(
          st.probability * 100
        ).toFixed(1)}%)`
    );

    const matrixBody = matrix.alternatives.map((alt, aIdx) => {
      const altName = sanitizePdfText(alt.name, `Alternative ${aIdx + 1}`);
      const rowPayoffs = matrix.states.map((_, sIdx) => {
        const val = matrix.payoffs[aIdx]?.[sIdx] ?? 0;
        return Number.isFinite(val)
          ? val.toLocaleString('en-US', { maximumFractionDigits: 2 })
          : 'NaN';
      });
      const emvVal = matrix.states.reduce(
        (acc, st, sIdx) =>
          acc.plus(
            new Decimal(Number.isFinite(st.probability) ? st.probability : 0).times(
              new Decimal(
                Number.isFinite(matrix.payoffs[aIdx]?.[sIdx])
                  ? matrix.payoffs[aIdx][sIdx]
                  : 0
              ).minus(Number.isFinite(alt.upfrontCost) ? alt.upfrontCost : 0)
            )
          ),
        new Decimal(0)
      );
      const isOpt =
        analysis.valid &&
        (alt.name === analysis.bestRootDecisionLabel ||
          altName === optimalLabel);

      return [
        isOpt ? `* ${altName}` : altName,
        Number.isFinite(alt.upfrontCost)
          ? alt.upfrontCost.toLocaleString('en-US', { maximumFractionDigits: 0 })
          : '0',
        ...rowPayoffs,
        emvVal.toNumber().toLocaleString('en-US', { maximumFractionDigits: 2 }),
      ];
    });

    const probSum = matrix.states.reduce(
      (acc, st) =>
        acc.plus(Number.isFinite(st.probability) ? st.probability : 0),
      new Decimal(0)
    );

    matrixBody.push([
      'Probability Sum Check (Sigma P_i)',
      '-',
      ...matrix.states.map((st) =>
        Number.isFinite(st.probability) ? st.probability.toFixed(4) : 'NaN'
      ),
      `Sigma P = ${probSum.toFixed(4)}`,
    ]);

    autoTable(doc, {
      startY: cursorY,
      margin: { left: 36, right: 36 },
      head: [
        ['Alternative', 'Upfront Cost', ...stateHeaders, `EMV (${cleanCurrency})`],
      ],
      body: matrixBody,
      theme: 'grid',
      styles: { font: 'helvetica', fontSize: 7.8, cellPadding: 4, halign: 'right' },
      headStyles: {
        fillColor: [18, 45, 74],
        textColor: [255, 255, 255],
        fontStyle: 'bold',
        halign: 'center',
      },
      columnStyles: {
        0: { halign: 'left', fontStyle: 'bold' },
      },
      didParseCell: (hookData) => {
        if (hookData.section === 'body') {
          const isLastRow = hookData.row.index === matrixBody.length - 1;
          const firstCell = String((hookData.row.raw as unknown[])?.[0] ?? '');
          if (isLastRow) {
            hookData.cell.styles.fillColor = [244, 242, 236];
            hookData.cell.styles.fontStyle = 'bold';
          } else if (firstCell.startsWith('* ')) {
            hookData.cell.styles.fillColor = [230, 244, 234];
            hookData.cell.styles.textColor = [15, 92, 41];
          }
        }
      },
    });
  } else if (analysis.evaluatedRoot) {
    sectionsIncluded.push('Tree_Rollback');
    cursorY = drawSectionHeading(
      doc,
      '3. Sequential Decision Tree Backward-Induction Rollback Table',
      cursorY
    );

    const flatRows: FlatRollbackRow[] = [];
    flattenEvaluatedNodes(analysis.evaluatedRoot, 0, '-', true, flatRows);

    autoTable(doc, {
      startY: cursorY,
      margin: { left: 36, right: 36 },
      head: [['Depth', 'Type', 'Node Label', 'Prob', 'Branch Flow', 'Rollback EV', 'Path']],
      body: flatRows.slice(0, 60).map((r) => [
        `L${r.depth}`,
        r.node.type.toUpperCase(),
        `${'  '.repeat(Math.min(4, r.depth))}${sanitizePdfText(
          r.node.label,
          r.node.id
        )}`,
        `${(r.node.probability * 100).toFixed(1)}%`,
        r.node.branchCashFlow.toLocaleString('en-US', { maximumFractionDigits: 2 }),
        r.node.ev.toLocaleString('en-US', { maximumFractionDigits: 2 }),
        r.isOptimalPath ? 'OPTIMAL' : 'Pruned',
      ]),
      theme: 'grid',
      styles: { font: 'helvetica', fontSize: 7.5, cellPadding: 3.5 },
      headStyles: { fillColor: [18, 45, 74], textColor: [255, 255, 255], fontStyle: 'bold' },
      columnStyles: {
        0: { halign: 'center', cellWidth: 34 },
        1: { halign: 'center', cellWidth: 54 },
        3: { halign: 'right', cellWidth: 44 },
        4: { halign: 'right', cellWidth: 64 },
        5: { halign: 'right', fontStyle: 'bold', cellWidth: 68 },
        6: { halign: 'center', cellWidth: 52, fontStyle: 'bold' },
      },
      didParseCell: (hookData) => {
        if (hookData.section === 'body' && hookData.column.index === 6) {
          const val = String(hookData.cell.raw ?? '');
          if (val === 'OPTIMAL') {
            hookData.cell.styles.fillColor = [230, 244, 234];
            hookData.cell.styles.textColor = [19, 115, 51];
          }
        }
      },
    });
  }

  cursorY = getLastAutoTableY(doc, cursorY + 120) + 16;

  // -------------------------------------------------------------------------
  // Section 4: Alternative Rankings, Risk Metrics & Efficiency Bounds
  // -------------------------------------------------------------------------
  if (efficiencyRows.length > 0 || alternativeRiskMetrics.length > 0) {
    sectionsIncluded.push('Risk_And_Efficiency');
    cursorY = drawSectionHeading(
      doc,
      '4. Alternative Rankings, Risk Dispersion & Payoff Bounds',
      cursorY
    );

    if (efficiencyRows.length > 0) {
      autoTable(doc, {
        startY: cursorY,
        margin: { left: 36, right: 36 },
        head: [
          [
            'Rank',
            'Alternative',
            `EMV (${cleanCurrency})`,
            '% Optimal',
            'Worst Case',
            'Best Case',
            'Range',
          ],
        ],
        body: efficiencyRows.map((row, idx) => [
          `#${row.rank}`,
          sanitizePdfText(row.alternativeName, `Alternative ${idx + 1}`),
          row.emv.toLocaleString('en-US', { maximumFractionDigits: 2 }),
          `${row.percentageOfOptimal.toFixed(1)}%`,
          row.worstCase.toLocaleString('en-US', { maximumFractionDigits: 2 }),
          row.bestCase.toLocaleString('en-US', { maximumFractionDigits: 2 }),
          row.range.toLocaleString('en-US', { maximumFractionDigits: 2 }),
        ]),
        theme: 'striped',
        styles: { font: 'helvetica', fontSize: 8, cellPadding: 4, halign: 'right' },
        headStyles: { fillColor: [18, 45, 74], textColor: [255, 255, 255], fontStyle: 'bold' },
        columnStyles: {
          0: { halign: 'center', fontStyle: 'bold', cellWidth: 36 },
          1: { halign: 'left', fontStyle: 'bold' },
        },
      });
    } else {
      autoTable(doc, {
        startY: cursorY,
        margin: { left: 36, right: 36 },
        head: [
          [
            'Alternative',
            `EMV (${cleanCurrency})`,
            'Std Dev (sigma)',
            'CV (%)',
            'Min Payoff',
            'Max Payoff',
            'Certainty Eq. (CE)',
          ],
        ],
        body: alternativeRiskMetrics.map((m, idx) => [
          sanitizePdfText(m.label, `Alternative ${idx + 1}`),
          m.emv.toLocaleString('en-US', { maximumFractionDigits: 2 }),
          m.stdDev.toLocaleString('en-US', { maximumFractionDigits: 2 }),
          m.cvPercent === null ? 'N/A' : `${m.cvPercent.toFixed(1)}%`,
          m.minPayoff.toLocaleString('en-US', { maximumFractionDigits: 2 }),
          m.maxPayoff.toLocaleString('en-US', { maximumFractionDigits: 2 }),
          m.certaintyEquivalent.toLocaleString('en-US', { maximumFractionDigits: 2 }),
        ]),
        theme: 'striped',
        styles: { font: 'helvetica', fontSize: 8, cellPadding: 4, halign: 'right' },
        headStyles: { fillColor: [18, 45, 74], textColor: [255, 255, 255], fontStyle: 'bold' },
        columnStyles: {
          0: { halign: 'left', fontStyle: 'bold' },
        },
      });
    }
    cursorY = getLastAutoTableY(doc, cursorY + 100) + 16;
  }

  // -------------------------------------------------------------------------
  // Section 5: Probability Sensitivity Sweep (if provided)
  // -------------------------------------------------------------------------
  if (sensitivityPoints.length > 0) {
    sectionsIncluded.push('Sensitivity_Sweep');
    cursorY = drawSectionHeading(
      doc,
      '5. One-Way Probability Sensitivity Sweep Summary',
      cursorY
    );

    const step = Math.max(1, Math.floor(sensitivityPoints.length / 11));
    const sampledPoints = sensitivityPoints.filter(
      (_, idx) => idx % step === 0 || idx === sensitivityPoints.length - 1
    );

    autoTable(doc, {
      startY: cursorY,
      margin: { left: 36, right: 36 },
      head: [['Sweep P_0 (%)', 'Optimal Choice', `EMV* (${cleanCurrency})`, `EPPI`, `EVPI`]],
      body: sampledPoints.slice(0, 12).map((pt) => [
        `${(pt.p0 * 100).toFixed(0)}%`,
        sanitizePdfText(pt.bestAltLabel, 'Optimal'),
        pt.emvStar.toLocaleString('en-US', { maximumFractionDigits: 0 }),
        pt.eppi.toLocaleString('en-US', { maximumFractionDigits: 0 }),
        pt.evpi.toLocaleString('en-US', { maximumFractionDigits: 0 }),
      ]),
      theme: 'grid',
      styles: { font: 'helvetica', fontSize: 7.8, cellPadding: 3.5, halign: 'right' },
      headStyles: { fillColor: [18, 45, 74], textColor: [255, 255, 255], fontStyle: 'bold' },
      columnStyles: {
        0: { halign: 'center', fontStyle: 'bold', cellWidth: 64 },
        1: { halign: 'left', fontStyle: 'bold' },
      },
    });
    cursorY = getLastAutoTableY(doc, cursorY + 100) + 16;
  }

  // -------------------------------------------------------------------------
  // Section 6: Monte Carlo Stochastic Batch Sensitivity Audit (if executed)
  // -------------------------------------------------------------------------
  if (monteCarloBatchResult && monteCarloBatchResult.valid && monteCarloBatchResult.batches.length > 0) {
    sectionsIncluded.push('Monte_Carlo_Batch_Audit');
    const secIdx = sectionsIncluded.length;
    cursorY = drawSectionHeading(
      doc,
      `${secIdx}. Monte Carlo Stochastic Batch Sensitivity Audit (CHK-MC: ${monteCarloBatchResult.chkReport.passedCount}/${monteCarloBatchResult.chkReport.totalCount})`,
      cursorY
    );

    autoTable(doc, {
      startY: cursorY,
      margin: { left: 36, right: 36 },
      head: [
        [
          'Batch Scenario',
          'Dist / Spread / k',
          'Trials',
          `Mean EMV* (${cleanCurrency})`,
          'P5 .. P95 EMV*',
          'Mean EVPI',
          'Flip Rate',
          'P(Net < Thr)',
        ],
      ],
      body: monteCarloBatchResult.batches.map((b, idx) => [
        sanitizePdfText(b.nameEn, `Batch ${idx + 1}`),
        `${b.distribution.toUpperCase()} / +/-${b.payoffVolatilityPct}% / k=${b.probabilityConcentrationK}`,
        b.trials.toLocaleString('en-US'),
        b.emvStarMean.toLocaleString('en-US', { maximumFractionDigits: 0 }),
        `${b.emvStarP5.toLocaleString('en-US', { maximumFractionDigits: 0 })} .. ${b.emvStarP95.toLocaleString('en-US', { maximumFractionDigits: 0 })}`,
        b.evpiMean.toLocaleString('en-US', { maximumFractionDigits: 0 }),
        `${b.policySwitchRatePct}%`,
        `${b.probNetEmvBelowThresholdPct}%`,
      ]),
      theme: 'grid',
      styles: { font: 'helvetica', fontSize: 7.5, cellPadding: 3.5, halign: 'right' },
      headStyles: { fillColor: [18, 45, 74], textColor: [255, 255, 255], fontStyle: 'bold' },
      columnStyles: {
        0: { halign: 'left', fontStyle: 'bold' },
        1: { halign: 'center' },
      },
    });
    cursorY = getLastAutoTableY(doc, cursorY + 100) + 16;
  }

  // -------------------------------------------------------------------------
  // Section 7: Visual Charts / Decision Tree Snapshot Appendix (if available)
  // -------------------------------------------------------------------------
  const validVisuals = visualSnapshots.filter(
    (v) => typeof v.dataUrl === 'string' && v.dataUrl.startsWith('data:image/')
  );
  if (validVisuals.length > 0) {
    sectionsIncluded.push('Visual_Appendix');
    doc.addPage();
    let visualY = drawSectionHeading(
      doc,
      'Visual Appendix: Rendered Decision Tree & Analytical Charts',
      48
    );

    for (const snap of validVisuals) {
      visualY = ensureSpace(doc, visualY, 210);
      doc.setFont('helvetica', 'bold');
      doc.setFontSize(9.5);
      doc.setTextColor(18, 45, 74);
      doc.text(sanitizePdfText(snap.title, 'Analytical Chart'), 36, visualY);
      visualY += 8;

      const format = snap.dataUrl.startsWith('data:image/jpeg') ? 'JPEG' : 'PNG';
      const boxW = pageWidth - 72;
      const boxH = 175;
      doc.setDrawColor(227, 224, 216);
      doc.rect(36, visualY, boxW, boxH);
      try {
        doc.addImage(snap.dataUrl, format, 42, visualY + 6, boxW - 12, boxH - 12, undefined, 'FAST');
      } catch {
        doc.setFont('helvetica', 'normal');
        doc.setFontSize(8.5);
        doc.setTextColor(90, 107, 124);
        doc.text('Chart image preview unavailable in headless context.', 48, visualY + 24);
      }
      visualY += boxH + 18;
    }
  }

  // -------------------------------------------------------------------------
  // Stamp Footer & Running Page Numbers Across Every Page
  // -------------------------------------------------------------------------
  const totalPages = doc.getNumberOfPages();
  const pageHeight = doc.internal.pageSize.getHeight();
  for (let i = 1; i <= totalPages; i += 1) {
    doc.setPage(i);
    doc.setDrawColor(227, 224, 216);
    doc.setLineWidth(0.7);
    doc.line(36, pageHeight - 36, pageWidth - 36, pageHeight - 36);

    doc.setFont('helvetica', 'normal');
    doc.setFontSize(8);
    doc.setTextColor(90, 107, 124);
    doc.text(
      'MuhkamWare Engineering Platform  |  Decimal.js Verified  |  V&V Audited Report',
      36,
      pageHeight - 22
    );
    doc.text(`Page ${i} of ${totalPages}`, pageWidth - 36, pageHeight - 22, {
      align: 'right',
    });
  }

  const arrayBuffer = doc.output('arraybuffer');
  const bytes = new Uint8Array(arrayBuffer);
  const filename = `MuhkamWare_DecisionTree_Audited_Report_${dateSlug}.pdf`;

  return {
    doc,
    bytes,
    filename,
    pageCount: totalPages,
    sectionsIncluded,
  };
}

export function exportAuditedDecisionTreePdfBytes(
  params: AuditedDecisionTreePdfParams
): Uint8Array {
  return buildAuditedDecisionTreePdf(params).bytes;
}

export function downloadAuditedDecisionTreePdf(
  params: AuditedDecisionTreePdfParams
): BuiltAuditedDecisionTreePdf {
  const built = buildAuditedDecisionTreePdf(params);
  built.doc.save(built.filename);
  return built;
}
