import React, { useCallback, useEffect, useMemo, useReducer, useState } from 'react';
import { Calculator, Moon, RotateCcw, Sun } from 'lucide-react';
import { useLanguage } from '../contexts/LanguageContext';
import arLocale from '../i18n/locales/ar/translation.json';
import enLocale from '../i18n/locales/en/translation.json';
import type { DecisionChkRuleCode } from '../utils/decisionTreeChk';
import type { MonteCarloBatchRunnerOutput } from '../utils/decisionTreeMonteCarlo';
import {
  downloadAuditedDecisionTreePdf,
  type PdfVisualSnapshot,
} from '../utils/decisionTreePdfAuditExport';
import { performFullCalculation } from '../utils/decisionTreeService';
import { downloadAuditedDecisionTreeSheetJs } from '../utils/decisionTreeSheetJsExport';
import {
  buildTreeFromMatrix,
  computeAlternativeRiskAndUtilityMetrics,
  computeMatrixProbabilitySensitivity,
  evaluateDecisionTree,
  type PayoffMatrixInput,
} from '../utils/decisionTreeSolver';
import { normalizeProbabilitiesDecimal } from '../utils/decisionTreeUtils';
import { DecisionMonteCarloBatchPanel } from './DecisionMonteCarloBatchPanel';
import { DecisionTreeCHK } from './DecisionTreeCHK';
import {
  type DecisionPresetId,
  type DecisionStudioCurrency,
  DecisionTreeInput,
  type DecisionTreeStudioState,
} from './DecisionTreeInput';
import { DecisionTreeOutput } from './DecisionTreeOutput';

const PRESETS: Record<
  DecisionPresetId,
  { ar: DecisionTreeStudioState; en: DecisionTreeStudioState }
> = {
  heizer: {
    ar: {
      decisionLabel: 'قرار استثمار في خط إنتاج صناعي',
      alternativeNames: ['توسيع المصنع', 'إنشاء خط جديد', 'عدم التوسع'],
      stateNames: ['رواج قوي', 'رواج معتدل', 'ركود'],
      probabilities: [0.3, 0.5, 0.2],
      payoffMatrix: [
        [500000, 200000, -100000],
        [400000, 300000, 0],
        [300000, 250000, 50000],
      ],
      currency: 'USD',
      studyCost: 50000,
    },
    en: {
      decisionLabel: 'Strategic Production Line Investment',
      alternativeNames: ['Expand Plant', 'New Production Line', 'Status Quo'],
      stateNames: ['Strong Boom', 'Moderate Growth', 'Recession'],
      probabilities: [0.3, 0.5, 0.2],
      payoffMatrix: [
        [500000, 200000, -100000],
        [400000, 300000, 0],
        [300000, 250000, 50000],
      ],
      currency: 'USD',
      studyCost: 50000,
    },
  },
  renewable: {
    ar: {
      decisionLabel: 'اختيار مصدر الطاقة المتجددة للمنشأة',
      alternativeNames: ['محطة شمسية', 'محطة رياح', 'نظام هجين'],
      stateNames: ['شمس مشرقة', 'شمس جزئية', 'غائم', 'عاصف'],
      probabilities: [0.4, 0.3, 0.2, 0.1],
      payoffMatrix: [
        [800000, 500000, 200000, -50000],
        [300000, 400000, 600000, 700000],
        [600000, 550000, 500000, 400000],
      ],
      currency: 'USD',
      studyCost: 75000,
    },
    en: {
      decisionLabel: 'Renewable Energy Plant Selection',
      alternativeNames: ['Solar Farm', 'Wind Farm', 'Hybrid System'],
      stateNames: ['Full Sun', 'Partial Sun', 'Overcast', 'Windy'],
      probabilities: [0.4, 0.3, 0.2, 0.1],
      payoffMatrix: [
        [800000, 500000, 200000, -50000],
        [300000, 400000, 600000, 700000],
        [600000, 550000, 500000, 400000],
      ],
      currency: 'USD',
      studyCost: 75000,
    },
  },
  suppliers: {
    ar: {
      decisionLabel: 'مفاضلة عقود التوريد اللوجستية',
      alternativeNames: ['عقد حصري (مورد أ)', 'توريد مزدوج 60/40', 'شراء فوري'],
      stateNames: ['توريد سلس', 'تأخير جمركي متوسط', 'اضطراب حاد بالموانئ'],
      probabilities: [0.55, 0.3, 0.15],
      payoffMatrix: [
        [395000, 180000, -125000],
        [328000, 238000, 103000],
        [255000, 165000, 35000],
      ],
      currency: 'SAR',
      studyCost: 18000,
    },
    en: {
      decisionLabel: 'Logistics Supplier Contract Selection',
      alternativeNames: ['Single-Source Vendor A', 'Dual Sourcing 60/40', 'Spot Market'],
      stateNames: ['Smooth Supply', 'Moderate Delay', 'Port Disruption'],
      probabilities: [0.55, 0.3, 0.15],
      payoffMatrix: [
        [395000, 180000, -125000],
        [328000, 238000, 103000],
        [255000, 165000, 35000],
      ],
      currency: 'USD',
      studyCost: 18000,
    },
  },
};

type StudioAction =
  | { type: 'SET_LABEL'; label: string }
  | { type: 'RESIZE_DIMENSIONS'; numAlternatives: number; numStates: number; lang: 'ar' | 'en' }
  | { type: 'SET_ALT_NAME'; altIdx: number; name: string }
  | { type: 'SET_STATE_NAME'; stateIdx: number; name: string }
  | { type: 'SET_PROBABILITY'; stateIdx: number; prob: number }
  | { type: 'SET_PAYOFF'; altIdx: number; stateIdx: number; value: number }
  | { type: 'SET_CURRENCY'; currency: DecisionStudioCurrency }
  | { type: 'SET_STUDY_COST'; studyCost: number }
  | { type: 'NORMALIZE_PROBS' }
  | { type: 'AUTO_FIX'; code?: DecisionChkRuleCode }
  | { type: 'LOAD_PRESET'; presetId: DecisionPresetId; lang: 'ar' | 'en' }
  | { type: 'IMPORT_DATA'; payload: Partial<DecisionTreeStudioState>; lang: 'ar' | 'en' }
  | { type: 'RESET'; lang: 'ar' | 'en' };

function studioReducer(
  state: DecisionTreeStudioState,
  action: StudioAction
): DecisionTreeStudioState {
  switch (action.type) {
    case 'SET_LABEL':
      return { ...state, decisionLabel: action.label };

    case 'RESIZE_DIMENSIONS': {
      const m = Math.max(2, Math.min(8, action.numAlternatives));
      const n = Math.max(2, Math.min(8, action.numStates));
      const isAr = action.lang === 'ar';

      const alternativeNames = Array.from({ length: m }, (_, i) =>
        state.alternativeNames[i] ?? (isAr ? `البديل ${i + 1}` : `Alternative ${i + 1}`)
      );
      const stateNames = Array.from({ length: n }, (_, i) =>
        state.stateNames[i] ?? (isAr ? `الحالة ${i + 1}` : `State ${i + 1}`)
      );
      const rawProbs = Array.from({ length: n }, (_, i) =>
        Number.isFinite(state.probabilities[i]) ? state.probabilities[i] : 0.1
      );
      const probabilities = normalizeProbabilitiesDecimal(rawProbs);
      const payoffMatrix = Array.from({ length: m }, (_, aIdx) =>
        Array.from({ length: n }, (_, sIdx) =>
          Number.isFinite(state.payoffMatrix[aIdx]?.[sIdx])
            ? state.payoffMatrix[aIdx][sIdx]
            : 0
        )
      );

      return {
        ...state,
        alternativeNames,
        stateNames,
        probabilities,
        payoffMatrix,
      };
    }

    case 'SET_ALT_NAME':
      return {
        ...state,
        alternativeNames: state.alternativeNames.map((n, i) =>
          i === action.altIdx ? action.name : n
        ),
      };

    case 'SET_STATE_NAME':
      return {
        ...state,
        stateNames: state.stateNames.map((n, i) =>
          i === action.stateIdx ? action.name : n
        ),
      };

    case 'SET_PROBABILITY':
      return {
        ...state,
        probabilities: state.probabilities.map((p, i) =>
          i === action.stateIdx ? action.prob : p
        ),
      };

    case 'SET_PAYOFF':
      return {
        ...state,
        payoffMatrix: state.payoffMatrix.map((row, aIdx) =>
          aIdx === action.altIdx
            ? row.map((v, sIdx) => (sIdx === action.stateIdx ? action.value : v))
            : row
        ),
      };

    case 'SET_CURRENCY':
      return { ...state, currency: action.currency };

    case 'SET_STUDY_COST':
      return { ...state, studyCost: action.studyCost };

    case 'NORMALIZE_PROBS':
      return {
        ...state,
        probabilities: normalizeProbabilitiesDecimal(state.probabilities),
      };

    case 'AUTO_FIX': {
      const fixAll = !action.code;
      const fixProbs =
        fixAll || action.code === 'CHK-01' || action.code === 'CHK-02';
      const fixMatrix = fixAll || action.code === 'CHK-04';
      const fixStudyCost = fixAll || action.code === 'CHK-06';

      const nextProbs = fixProbs
        ? normalizeProbabilitiesDecimal(
            state.probabilities.map((p) =>
              Number.isFinite(p) ? Math.max(0, Math.min(1, p)) : 0
            )
          )
        : state.probabilities;

      const nextMatrix = fixMatrix
        ? state.payoffMatrix.map((row) =>
            row.map((cell) => (Number.isFinite(cell) ? cell : 0))
          )
        : state.payoffMatrix;

      const nextCost = fixStudyCost
        ? Number.isFinite(state.studyCost) && state.studyCost >= 0
          ? state.studyCost
          : 0
        : state.studyCost;

      return {
        ...state,
        probabilities: nextProbs,
        payoffMatrix: nextMatrix,
        studyCost: nextCost,
      };
    }

    case 'LOAD_PRESET':
      return PRESETS[action.presetId][action.lang];

    case 'IMPORT_DATA': {
      const p = action.payload;
      const altNames = p.alternativeNames ?? state.alternativeNames;
      const stNames = p.stateNames ?? state.stateNames;
      const m = Math.max(2, altNames.length);
      const n = Math.max(2, stNames.length);

      return {
        decisionLabel: p.decisionLabel || state.decisionLabel,
        alternativeNames: Array.from({ length: m }, (_, i) =>
          altNames[i] || `Alternative ${i + 1}`
        ),
        stateNames: Array.from({ length: n }, (_, i) =>
          stNames[i] || `State ${i + 1}`
        ),
        probabilities: Array.from({ length: n }, (_, i) =>
          Number(p.probabilities?.[i] ?? 0)
        ),
        payoffMatrix: Array.from({ length: m }, (_, aIdx) =>
          Array.from({ length: n }, (_, sIdx) =>
            Number(p.payoffMatrix?.[aIdx]?.[sIdx] ?? 0)
          )
        ),
        currency: p.currency ?? state.currency,
        studyCost:
          typeof p.studyCost === 'number' && Number.isFinite(p.studyCost)
            ? p.studyCost
            : state.studyCost,
      };
    }

    case 'RESET':
      return PRESETS.heizer[action.lang];
  }
}

export interface DecisionTreeProps {
  forcedLang?: 'ar' | 'en';
}

export const DecisionTree: React.FC<DecisionTreeProps> = ({ forcedLang }) => {
  const { lang: ctxLang } = useLanguage();
  const lang = forcedLang ?? ctxLang;
  const isAr = lang === 'ar';
  const labels = isAr ? arLocale.decisionTree : enLocale.decisionTree;

  const [darkTheme, setDarkTheme] = useState(false);
  const [notice, setNotice] = useState<{ type: 'success' | 'error'; text: string } | null>(null);
  const [confirmResetOpen, setConfirmResetOpen] = useState(false);
  const [mcBatchResult, setMcBatchResult] = useState<MonteCarloBatchRunnerOutput | null>(null);
  const [state, dispatch] = useReducer(studioReducer, PRESETS.heizer[lang]);

  useEffect(() => {
    if (!confirmResetOpen) return;
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        setConfirmResetOpen(false);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [confirmResetOpen]);

  // Execute Engine + Service + CHK validation memoized cleanly
  const serviceResponse = useMemo(
    () =>
      performFullCalculation(
        {
          decisionLabel: state.decisionLabel,
          numAlternatives: state.alternativeNames.length,
          numStates: state.stateNames.length,
          alternativeNames: state.alternativeNames,
          stateNames: state.stateNames,
          probabilities: state.probabilities,
          payoffMatrix: state.payoffMatrix,
          currency: state.currency,
          currencies: [state.currency],
          studyCost: state.studyCost,
        },
        lang
      ),
    [state, lang]
  );

  const chkReport = useMemo(
    () => serviceResponse.validationReport ?? serviceResponse.preValidation,
    [serviceResponse]
  );

  // Build solver matrix representation for SheetJS 5-sheet workbook export
  const exportPayload = useMemo(() => {
    const matrix: PayoffMatrixInput = {
      decisionLabel: state.decisionLabel,
      alternatives: state.alternativeNames.map((name) => ({
        name,
        upfrontCost: 0,
      })),
      states: state.stateNames.map((name, idx) => ({
        name,
        probability: Number.isFinite(state.probabilities[idx])
          ? state.probabilities[idx]
          : 0,
      })),
      payoffs: state.payoffMatrix.map((row) =>
        row.map((v) => (Number.isFinite(v) ? v : 0))
      ),
    };
    const tree = buildTreeFromMatrix(matrix);
    const analysis = evaluateDecisionTree(tree);
    const riskMetrics = computeAlternativeRiskAndUtilityMetrics(
      analysis,
      100000
    );
    const sensitivityPoints = computeMatrixProbabilitySensitivity(matrix, 0);
    return { matrix, tree, analysis, riskMetrics, sensitivityPoints };
  }, [state]);

  // Callbacks wrapped in useCallback for clean child prop stability
  const handleUpdateLabel = useCallback(
    (label: string) => dispatch({ type: 'SET_LABEL', label }),
    []
  );
  const handleResizeDimensions = useCallback(
    (numAlternatives: number, numStates: number) =>
      dispatch({ type: 'RESIZE_DIMENSIONS', numAlternatives, numStates, lang }),
    [lang]
  );
  const handleUpdateAlternativeName = useCallback(
    (altIdx: number, name: string) =>
      dispatch({ type: 'SET_ALT_NAME', altIdx, name }),
    []
  );
  const handleUpdateStateName = useCallback(
    (stateIdx: number, name: string) =>
      dispatch({ type: 'SET_STATE_NAME', stateIdx, name }),
    []
  );
  const handleUpdateProbability = useCallback(
    (stateIdx: number, prob: number) =>
      dispatch({ type: 'SET_PROBABILITY', stateIdx, prob }),
    []
  );
  const handleUpdatePayoff = useCallback(
    (altIdx: number, stateIdx: number, value: number) =>
      dispatch({ type: 'SET_PAYOFF', altIdx, stateIdx, value }),
    []
  );
  const handleUpdateCurrency = useCallback(
    (currency: DecisionStudioCurrency) =>
      dispatch({ type: 'SET_CURRENCY', currency }),
    []
  );
  const handleUpdateStudyCost = useCallback(
    (studyCost: number) => dispatch({ type: 'SET_STUDY_COST', studyCost }),
    []
  );
  const handleNormalizeProbabilities = useCallback(
    () => dispatch({ type: 'NORMALIZE_PROBS' }),
    []
  );
  const handleAutoFix = useCallback((code?: DecisionChkRuleCode) => {
    dispatch({ type: 'AUTO_FIX', code });
    setNotice({
      type: 'success',
      text: isAr
        ? 'تم تطبيق الإصلاح التلقائي وإعادة تشغيل التحقق والحسابات.'
        : 'Auto-Fix applied and CHK checks re-verified.',
    });
  }, [isAr]);
  const handleLoadPreset = useCallback(
    (presetId: DecisionPresetId) => {
      dispatch({ type: 'LOAD_PRESET', presetId, lang });
      setNotice(null);
    },
    [lang]
  );
  const handleImportQuickData = useCallback(
    (payload: Partial<DecisionTreeStudioState>) => {
      dispatch({ type: 'IMPORT_DATA', payload, lang });
      setNotice({
        type: 'success',
        text: isAr
          ? 'تم استيراد بيانات المصفوفة بنجاح.'
          : 'Decision matrix imported cleanly.',
      });
    },
    [lang, isAr]
  );
  const handleRequestReset = useCallback(() => {
    setConfirmResetOpen(true);
  }, []);

  const handleConfirmReset = useCallback(() => {
    dispatch({ type: 'RESET', lang });
    setConfirmResetOpen(false);
    setNotice({
      type: 'success',
      text: isAr
        ? 'تمت إعادة تعيين النموذج إلى القيم المرجعية.'
        : 'Model reset to reference scenario defaults.',
    });
  }, [lang, isAr]);

  const handleCalculate = useCallback(() => {
    if (!chkReport.criticalPassed || !serviceResponse.success || !serviceResponse.results) {
      setNotice({
        type: 'error',
        text: isAr
          ? `تعذر اعتماد الحسابات: يرجى معالجة أخطاء CHK الحرجة (${chkReport.criticalErrors.length}) أو استخدام الإصلاح التلقائي.`
          : `Calculation blocked: please resolve ${chkReport.criticalErrors.length} critical CHK rule(s) or click Auto-Fix.`,
      });
      return;
    }
    const optimalName = serviceResponse.results.optimalAlternative;
    const optimalEmv = Number(serviceResponse.results.emvStar);
    setNotice({
      type: 'success',
      text: isAr
        ? `تم حساب النتائج واعتماد القرار الأمثل: ${optimalName} (EMV* = ${optimalEmv.toLocaleString('en-US', { maximumFractionDigits: 2 })} ${state.currency}).`
        : `Calculation verified — Optimal Decision: ${optimalName} (EMV* = ${optimalEmv.toLocaleString('en-US', { maximumFractionDigits: 2 })} ${state.currency}).`,
    });
    const outEl = document.getElementById('dt-output-section');
    if (outEl && typeof outEl.scrollIntoView === 'function') {
      outEl.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
    }
  }, [chkReport, serviceResponse, state.currency, isAr]);

  const handleExportExcel = useCallback(() => {
    downloadAuditedDecisionTreeSheetJs({
      lang,
      builderMode: 'matrix',
      matrix: exportPayload.matrix,
      tree: exportPayload.tree,
      analysis: exportPayload.analysis,
      chkMiddleware: chkReport,
      alternativeRiskMetrics: exportPayload.riskMetrics.alternatives,
      sensitivityPoints: exportPayload.sensitivityPoints,
      studyCost: Number.isFinite(state.studyCost) ? state.studyCost : 0,
      currency: state.currency,
    });
    setNotice({
      type: 'success',
      text: isAr
        ? `تم تصدير مصنف Excel المدقق عبر SheetJS (${chkReport.passedCount}/${chkReport.totalCount} قواعد CHK).`
        : `Audited SheetJS Excel workbook exported (${chkReport.passedCount}/${chkReport.totalCount} CHK rules).`,
    });
  }, [lang, exportPayload, chkReport, state.studyCost, state.currency, isAr]);

  const handleExportPdf = useCallback(
    (visualSnapshots: PdfVisualSnapshot[] = []) => {
      const efficiencyRows = (serviceResponse.results?.efficiencyMetrics ?? []).map(
        (m, idx) => ({
          alternativeName:
            state.alternativeNames[m.alternativeIndex] ?? `Alternative ${idx + 1}`,
          rank: idx + 1,
          emv: Number(m.emv),
          percentageOfOptimal: Number(m.percentageOfOptimal),
          worstCase: Number(m.worstCase),
          bestCase: Number(m.bestCase),
          range: Number(m.range),
        })
      );
      const built = downloadAuditedDecisionTreePdf({
        lang,
        builderMode: 'matrix',
        matrix: exportPayload.matrix,
        tree: exportPayload.tree,
        analysis: exportPayload.analysis,
        chkMiddleware: chkReport,
        alternativeRiskMetrics: exportPayload.riskMetrics.alternatives,
        efficiencyRows,
        sensitivityPoints: exportPayload.sensitivityPoints,
        monteCarloBatchResult: mcBatchResult,
        studyCost: Number.isFinite(state.studyCost) ? state.studyCost : 0,
        currency: state.currency,
        visualSnapshots,
      });
      setNotice({
        type: 'success',
        text: isAr
          ? `تم تصدير تقرير التحقق المدقق PDF عبر jsPDF (${built.pageCount} صفحات · ${chkReport.passedCount}/${chkReport.totalCount} قواعد CHK).`
          : `Audited verification PDF exported via jsPDF (${built.pageCount} pages · ${chkReport.passedCount}/${chkReport.totalCount} CHK rules).`,
      });
    },
    [
      lang,
      serviceResponse.results,
      state.alternativeNames,
      state.studyCost,
      state.currency,
      exportPayload,
      chkReport,
      mcBatchResult,
      isAr,
    ]
  );

  return (
    <div
      dir={isAr ? 'rtl' : 'ltr'}
      className={`${
        darkTheme ? 'dt-theme-dark' : ''
      } bg-[var(--dt-background)] text-[var(--dt-text)] border border-[var(--dt-border)] p-5 sm:p-6 space-y-6 transition-colors`}
    >
      {/* Studio Workspace Header */}
      <header className="flex flex-wrap items-center justify-between gap-3 pb-4 border-b border-[var(--dt-border)] dt-no-print">
        <div>
          <h2 className="text-base sm:text-lg font-bold text-[var(--dt-text)]">
            {labels.title}
          </h2>
          <p className="text-xs text-[var(--dt-muted)] mt-0.5">
            {labels.subtitle}
          </p>
        </div>

        <button
          type="button"
          onClick={() => setDarkTheme((d) => !d)}
          className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold border border-[var(--dt-border)] bg-[var(--dt-surface)] hover:border-[var(--dt-primary)] text-[var(--dt-text)] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
        >
          {darkTheme ? (
            <>
              <Sun className="w-3.5 h-3.5 text-[var(--dt-warning)]" />
              <span>{labels.lightMode}</span>
            </>
          ) : (
            <>
              <Moon className="w-3.5 h-3.5 text-[var(--dt-primary)]" />
              <span>{labels.darkMode}</span>
            </>
          )}
        </button>
      </header>

      {notice && (
        <div
          role="status"
          className={`text-xs font-semibold px-3.5 py-2.5 border dt-no-print ${
            notice.type === 'error'
              ? 'border-[var(--dt-error)] bg-[#ef4444]/10 text-[var(--dt-error)]'
              : 'border-[var(--dt-success)] bg-[#10b981]/10 text-[var(--dt-success)]'
          }`}
        >
          {notice.text}
        </div>
      )}

      {/* Section 1: Interactive Matrix Inputs */}
      <section aria-label={labels.inputSection} className="space-y-2 dt-no-print">
        <div className="flex items-center justify-between">
          <h3 className="text-xs font-bold uppercase tracking-wider text-[var(--dt-muted)]">
            {labels.inputSection}
          </h3>
        </div>
        <DecisionTreeInput
          state={state}
          lang={lang}
          onUpdateLabel={handleUpdateLabel}
          onResizeDimensions={handleResizeDimensions}
          onUpdateAlternativeName={handleUpdateAlternativeName}
          onUpdateStateName={handleUpdateStateName}
          onUpdateProbability={handleUpdateProbability}
          onUpdatePayoff={handleUpdatePayoff}
          onUpdateCurrency={handleUpdateCurrency}
          onUpdateStudyCost={handleUpdateStudyCost}
          onNormalizeProbabilities={handleNormalizeProbabilities}
          onLoadPreset={handleLoadPreset}
          onImportQuickData={handleImportQuickData}
          onReset={handleRequestReset}
        />
      </section>

      {/* Section 2: Action Bar + CHK Self-Check Gate */}
      <section aria-label={labels.actionsSection} className="space-y-4 dt-no-print">
        <div className="bg-[var(--dt-surface)] border border-[var(--dt-border)] p-4 flex flex-wrap items-center justify-between gap-3">
          <div>
            <h3 className="text-xs font-bold uppercase tracking-wider text-[var(--dt-muted)]">
              {labels.actionsSection}
            </h3>
            <p className="text-xs text-[var(--dt-text)] font-medium mt-0.5">
              {chkReport.criticalPassed
                ? isAr
                  ? `بوابة التدقيق CHK جاهزة (${chkReport.passedCount}/${chkReport.totalCount})`
                  : `CHK Validation Gate Ready (${chkReport.passedCount}/${chkReport.totalCount})`
                : isAr
                ? `يوجد ${chkReport.criticalErrors.length} خطأ حرج في CHK يتطلب المعالجة`
                : `${chkReport.criticalErrors.length} critical CHK error(s) require attention`}
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            <button
              type="button"
              onClick={handleCalculate}
              className="inline-flex items-center gap-2 px-4 py-2 text-xs font-bold bg-[var(--dt-primary)] hover:bg-[var(--dt-secondary)] text-white transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              <Calculator className="w-4 h-4" />
              <span>{labels.calculate}</span>
            </button>

            <button
              type="button"
              onClick={handleRequestReset}
              className="inline-flex items-center gap-2 px-4 py-2 text-xs font-semibold border border-[var(--dt-border)] bg-[var(--dt-surface)] hover:border-[var(--dt-error)] hover:text-[var(--dt-error)] text-[var(--dt-text)] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              <span>{labels.reset}</span>
            </button>
          </div>
        </div>

        <DecisionTreeCHK
          report={chkReport}
          lang={lang}
          onAutoFix={handleAutoFix}
        />
      </section>

      {/* Section 3: Summary KPIs, Interactive Chart.js Graphs, Rankings Table & Exports */}
      <section
        id="dt-output-section"
        aria-label={labels.outputSection}
        className="space-y-2 dt-print-area"
      >
        <h3 className="text-xs font-bold uppercase tracking-wider text-[var(--dt-muted)] dt-no-print">
          {labels.outputSection}
        </h3>
        <DecisionTreeOutput
          state={state}
          response={serviceResponse}
          lang={lang}
          onExportExcel={handleExportExcel}
          onExportPdf={handleExportPdf}
        />
      </section>

      {/* Section 4: Monte Carlo Stochastic Batch Simulation Runner */}
      <section
        aria-label={
          isAr
            ? 'محاكاة مونت كارلو للدفعات العشوائية'
            : 'Monte Carlo Stochastic Batch Sensitivity Runner'
        }
        className="space-y-2 dt-no-print"
      >
        <h3 className="text-xs font-bold uppercase tracking-wider text-[var(--dt-muted)]">
          {isAr
            ? 'محاكي دفعات مونت كارلو لاختبار الحساسية العشوائية'
            : 'Monte Carlo Stochastic Batch Sensitivity Runner'}
        </h3>
        <DecisionMonteCarloBatchPanel
          builderMode="matrix"
          matrix={exportPayload.matrix}
          customTree={exportPayload.tree}
          studyCost={Number.isFinite(state.studyCost) ? state.studyCost : 0}
          currency={state.currency}
          isTreeValid={chkReport.criticalPassed && exportPayload.analysis.valid}
          isAr={isAr}
          chkMiddleware={chkReport}
          onBatchResultChange={setMcBatchResult}
        />
      </section>

      {/* Accessible Confirmation Modal for Reset */}
      {confirmResetOpen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4 dt-no-print"
          onClick={() => setConfirmResetOpen(false)}
        >
          <div
            role="dialog"
            aria-modal="true"
            aria-labelledby="dt-reset-modal-title"
            aria-describedby="dt-reset-modal-desc"
            className="w-full max-w-md bg-[var(--dt-surface)] border border-[var(--dt-border)] p-6 space-y-4 shadow-xl"
            onClick={(e) => e.stopPropagation()}
          >
            <h4
              id="dt-reset-modal-title"
              className="text-base font-bold text-[var(--dt-text)]"
            >
              {labels.confirmResetTitle}
            </h4>
            <p
              id="dt-reset-modal-desc"
              className="text-xs sm:text-sm text-[var(--dt-muted)] leading-relaxed"
            >
              {labels.confirmResetBody}
            </p>
            <div className="flex items-center justify-end gap-2.5 pt-2">
              <button
                type="button"
                onClick={() => setConfirmResetOpen(false)}
                className="px-3.5 py-2 text-xs font-semibold border border-[var(--dt-border)] bg-[var(--dt-surface)] text-[var(--dt-text)] hover:border-[var(--dt-primary)] transition-colors cursor-pointer"
              >
                {labels.cancel}
              </button>
              <button
                type="button"
                onClick={handleConfirmReset}
                className="px-3.5 py-2 text-xs font-bold bg-[var(--dt-error)] text-white hover:opacity-90 transition-opacity cursor-pointer"
              >
                {labels.confirm}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default DecisionTree;
