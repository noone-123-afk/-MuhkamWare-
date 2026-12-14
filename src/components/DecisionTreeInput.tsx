import React, { useState } from 'react';
import Decimal from 'decimal.js';
import {
  AlertCircle,
  BookOpen,
  CheckCircle2,
  FileSpreadsheet,
  Minus,
  Plus,
  RotateCcw,
  Upload,
  Wand2,
} from 'lucide-react';
import { parseCSV } from '../utils/decisionTreeUtils';

export type DecisionStudioCurrency = 'USD' | 'JOD' | 'EUR' | 'SAR' | 'AED';

export interface DecisionTreeStudioState {
  decisionLabel: string;
  alternativeNames: string[];
  stateNames: string[];
  probabilities: number[];
  /** payoffMatrix[altIndex][stateIndex] */
  payoffMatrix: number[][];
  currency: DecisionStudioCurrency;
  studyCost: number;
}

export type DecisionPresetId = 'heizer' | 'renewable' | 'suppliers';

export interface DecisionTreeInputProps {
  state: DecisionTreeStudioState;
  lang: 'ar' | 'en';
  onUpdateLabel: (label: string) => void;
  onResizeDimensions: (numAlternatives: number, numStates: number) => void;
  onUpdateAlternativeName: (altIdx: number, name: string) => void;
  onUpdateStateName: (stateIdx: number, name: string) => void;
  onUpdateProbability: (stateIdx: number, prob: number) => void;
  onUpdatePayoff: (altIdx: number, stateIdx: number, value: number) => void;
  onUpdateCurrency: (currency: DecisionStudioCurrency) => void;
  onUpdateStudyCost: (cost: number) => void;
  onNormalizeProbabilities: () => void;
  onLoadPreset: (presetId: DecisionPresetId) => void;
  onImportQuickData: (imported: Partial<DecisionTreeStudioState>) => void;
  onReset: () => void;
}

const CURRENCIES: Array<{ code: DecisionStudioCurrency; labelAr: string; labelEn: string }> = [
  { code: 'USD', labelAr: 'دولار أمريكي (USD)', labelEn: 'US Dollar (USD)' },
  { code: 'JOD', labelAr: 'دينار أردني (JOD)', labelEn: 'Jordanian Dinar (JOD)' },
  { code: 'SAR', labelAr: 'ريال سعودي (SAR)', labelEn: 'Saudi Riyal (SAR)' },
  { code: 'AED', labelAr: 'درهم إماراتي (AED)', labelEn: 'UAE Dirham (AED)' },
  { code: 'EUR', labelAr: 'يورو (EUR)', labelEn: 'Euro (EUR)' },
];

export const DecisionTreeInput: React.FC<DecisionTreeInputProps> = ({
  state,
  lang,
  onUpdateLabel,
  onResizeDimensions,
  onUpdateAlternativeName,
  onUpdateStateName,
  onUpdateProbability,
  onUpdatePayoff,
  onUpdateCurrency,
  onUpdateStudyCost,
  onNormalizeProbabilities,
  onLoadPreset,
  onImportQuickData,
  onReset,
}) => {
  const isAr = lang === 'ar';
  const [quickOpen, setQuickOpen] = useState(false);
  const [quickRaw, setQuickRaw] = useState('');
  const [quickError, setQuickError] = useState<string | null>(null);

  const probSumDec = state.probabilities.reduce(
    (acc, p) => acc.plus(Number.isFinite(p) ? p : 0),
    new Decimal(0)
  );
  const probSum = probSumDec.toNumber();
  const probPct = probSumDec.times(100).toDecimalPlaces(2).toNumber();
  const isProbSumValid = probSumDec.minus(1).abs().lte(0.001);
  const hasInvalidProbCell = state.probabilities.some(
    (p) => !Number.isFinite(p) || p < 0 || p > 1
  );
  const barWidthPct = Math.max(0, Math.min(100, probPct));

  const handleApplyQuickImport = () => {
    setQuickError(null);
    const trimmed = quickRaw.trim();
    if (!trimmed) {
      setQuickError(
        isAr
          ? 'يرجى لصق بيانات JSON أو CSV أولاً.'
          : 'Please paste JSON or CSV data first.'
      );
      return;
    }

    try {
      if (trimmed.startsWith('{')) {
        const parsed = JSON.parse(trimmed) as Partial<DecisionTreeStudioState>;
        if (
          !Array.isArray(parsed.alternativeNames) ||
          !Array.isArray(parsed.stateNames) ||
          !Array.isArray(parsed.probabilities) ||
          !Array.isArray(parsed.payoffMatrix)
        ) {
          throw new Error(
            isAr
              ? 'صيغة JSON غير مكتملة (تأكد من alternativeNames و stateNames و probabilities و payoffMatrix).'
              : 'Incomplete JSON payload (requires alternativeNames, stateNames, probabilities, payoffMatrix).'
          );
        }
        onImportQuickData(parsed);
        setQuickOpen(false);
        return;
      }

      // CSV format:
      // Alternative, State1, State2, State3
      // Probabilities, 0.3, 0.5, 0.2
      // Expand Plant, 500000, 200000, -100000
      const rows = parseCSV(trimmed);
      if (rows.length < 3) {
        throw new Error(
          isAr
            ? 'يتطلب CSV سطر ترويسة الحالات + سطر Probabilities + بديلين على الأقل.'
            : 'CSV requires header row + Probabilities row + at least 2 alternative rows.'
        );
      }

      const headers = Object.keys(rows[0]);
      const stateNames = headers.slice(1);
      if (stateNames.length < 2) {
        throw new Error(
          isAr
            ? 'يجب أن يتضمن CSV عمودين لحالات الطبيعة على الأقل.'
            : 'CSV must include at least 2 state columns.'
        );
      }

      const firstColKey = headers[0];
      const probRow = rows[0];
      const probabilities = stateNames.map((s) => Number(probRow[s] ?? 0));
      const altRows = rows.slice(1);
      const alternativeNames = altRows.map((r, idx) =>
        String(r[firstColKey] || `Alternative ${idx + 1}`)
      );
      const payoffMatrix = altRows.map((r) =>
        stateNames.map((s) => Number(r[s] ?? 0))
      );

      onImportQuickData({
        alternativeNames,
        stateNames,
        probabilities,
        payoffMatrix,
      });
      setQuickOpen(false);
    } catch (err) {
      setQuickError(
        err instanceof Error
          ? err.message
          : isAr
          ? 'تعذر تحليل البيانات المدخلة.'
          : 'Failed to parse input payload.'
      );
    }
  };

  return (
    <section
      aria-label={isAr ? 'مدخلات شجرة القرارات' : 'Decision Tree Inputs'}
      className="dt-animate-in bg-[var(--dt-surface)] border border-[var(--dt-border)] p-5 sm:p-6 space-y-6 text-[var(--dt-text)]"
    >
      {/* Top Toolbar: Load Example, Quick CSV/JSON, Reset */}
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 pb-4 border-b border-[var(--dt-border)]">
        <div className="flex-1 min-w-0">
          <label
            htmlFor="dt-problem-title"
            className="block text-xs font-semibold text-[var(--dt-muted)] mb-1"
          >
            {isAr ? 'عنوان المشكلة / قرار التحليل' : 'Decision Problem Title'}
          </label>
          <input
            id="dt-problem-title"
            type="text"
            value={state.decisionLabel}
            onChange={(e) => onUpdateLabel(e.target.value)}
            className="w-full max-w-xl px-3 py-2 text-sm font-semibold bg-[var(--dt-surface-alt)] border border-[var(--dt-border)] focus:border-[var(--dt-primary)] focus:outline-none text-[var(--dt-text)]"
          />
        </div>

        <div className="flex flex-wrap items-center gap-2 dt-no-print">
          <button
            type="button"
            onClick={() => onLoadPreset('heizer')}
            className="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-semibold border border-[var(--dt-border)] bg-[var(--dt-surface-alt)] hover:border-[var(--dt-primary)] text-[var(--dt-text)] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            <BookOpen className="w-3.5 h-3.5 text-[var(--dt-primary)]" />
            <span>
              {isAr ? 'تحميل مثال: التوسع الصناعي' : 'Load Example: Plant Expansion'}
            </span>
          </button>

          <button
            type="button"
            onClick={() => onLoadPreset('renewable')}
            className="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-semibold border border-[var(--dt-border)] bg-[var(--dt-surface-alt)] hover:border-[var(--dt-primary)] text-[var(--dt-text)] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            <BookOpen className="w-3.5 h-3.5 text-[var(--dt-secondary)]" />
            <span>
              {isAr ? 'مثال الطاقة المتجددة (3×4)' : 'Renewable Energy (3×4)'}
            </span>
          </button>

          <button
            type="button"
            onClick={() => setQuickOpen((v) => !v)}
            className="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-semibold border border-[var(--dt-border)] bg-[var(--dt-surface-alt)] hover:border-[var(--dt-primary)] text-[var(--dt-text)] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            <FileSpreadsheet className="w-3.5 h-3.5 text-[var(--dt-success)]" />
            <span>{isAr ? 'إدخال سريع CSV/JSON' : 'Quick CSV / JSON'}</span>
          </button>

          <button
            type="button"
            onClick={onReset}
            className="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-semibold border border-[var(--dt-border)] bg-[var(--dt-surface-alt)] hover:border-[var(--dt-error)] text-[var(--dt-muted)] hover:text-[var(--dt-error)] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            <span>{isAr ? 'إعادة ضبط' : 'Reset'}</span>
          </button>
        </div>
      </div>

      {/* Collapsible Quick CSV/JSON Import Drawer */}
      {quickOpen && (
        <div className="p-4 bg-[var(--dt-surface-alt)] border border-[var(--dt-border)] space-y-3 dt-animate-in">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <p className="text-xs font-bold text-[var(--dt-text)]">
              {isAr
                ? 'استيراد سريع عبر CSV (ترويسة الحالات، ثم سطر Probabilities، ثم البدائل) أو JSON'
                : 'Quick Import via CSV (Header row, Probabilities row, Alternative rows) or JSON'}
            </p>
            <button
              type="button"
              onClick={() =>
                setQuickRaw(
                  isAr
                    ? 'البديل,رواج قوي,رواج معتدل,ركود\nProbabilities,0.3,0.5,0.2\nتوسيع المصنع,500000,200000,-100000\nإنشاء خط جديد,400000,300000,0\nعدم التوسع,300000,250000,50000'
                    : 'Alternative,Strong Boom,Moderate Growth,Recession\nProbabilities,0.3,0.5,0.2\nExpand Plant,500000,200000,-100000\nNew Line,400000,300000,0\nStatus Quo,300000,250000,50000'
                )
              }
              className="text-xs font-semibold text-[var(--dt-primary)] hover:underline cursor-pointer"
            >
              {isAr ? 'إدراج قالب CSV جاهز' : 'Insert Sample CSV Template'}
            </button>
          </div>
          <textarea
            rows={4}
            value={quickRaw}
            onChange={(e) => setQuickRaw(e.target.value)}
            placeholder={
              isAr
                ? 'الصق بيانات CSV أو JSON هنا...'
                : 'Paste CSV or JSON payload here...'
            }
            className="w-full p-3 text-xs font-mono-num bg-[var(--dt-surface)] border border-[var(--dt-border)] focus:border-[var(--dt-primary)] focus:outline-none text-[var(--dt-text)]"
          />
          {quickError && (
            <p className="text-xs font-semibold text-[var(--dt-error)]">
              {quickError}
            </p>
          )}
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={handleApplyQuickImport}
              className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-semibold text-white bg-[var(--dt-primary)] hover:opacity-90 cursor-pointer"
            >
              <Upload className="w-3.5 h-3.5" />
              <span>{isAr ? 'تطبيق البيانات' : 'Apply Data'}</span>
            </button>
            <button
              type="button"
              onClick={() => setQuickOpen(false)}
              className="px-3 py-2 text-xs font-semibold border border-[var(--dt-border)] text-[var(--dt-muted)] hover:text-[var(--dt-text)] cursor-pointer"
            >
              {isAr ? 'إلغاء' : 'Cancel'}
            </button>
          </div>
        </div>
      )}

      {/* Dimensions, Currency, Study Cost Controls */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {/* Alternatives Count (m >= 2) */}
        <div className="p-3.5 bg-[var(--dt-surface-alt)] border border-[var(--dt-border)]">
          <span className="block text-xs font-semibold text-[var(--dt-muted)] mb-2">
            {isAr ? 'عدد البدائل (m ≥ 2)' : 'Alternatives (m ≥ 2)'}
          </span>
          <div className="flex items-center justify-between gap-2">
            <button
              type="button"
              aria-label={isAr ? 'تقليل البدائل' : 'Decrease alternatives'}
              disabled={state.alternativeNames.length <= 2}
              onClick={() =>
                onResizeDimensions(
                  Math.max(2, state.alternativeNames.length - 1),
                  state.stateNames.length
                )
              }
              className="w-9 h-9 flex items-center justify-center border border-[var(--dt-border)] bg-[var(--dt-surface)] disabled:opacity-40 hover:border-[var(--dt-primary)] cursor-pointer"
            >
              <Minus className="w-3.5 h-3.5" />
            </button>
            <span className="text-lg font-bold font-mono-num tabular-nums">
              {state.alternativeNames.length}
            </span>
            <button
              type="button"
              aria-label={isAr ? 'زيادة البدائل' : 'Increase alternatives'}
              disabled={state.alternativeNames.length >= 8}
              onClick={() =>
                onResizeDimensions(
                  Math.min(8, state.alternativeNames.length + 1),
                  state.stateNames.length
                )
              }
              className="w-9 h-9 flex items-center justify-center border border-[var(--dt-border)] bg-[var(--dt-surface)] disabled:opacity-40 hover:border-[var(--dt-primary)] cursor-pointer"
            >
              <Plus className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>

        {/* States of Nature Count (n >= 2) */}
        <div className="p-3.5 bg-[var(--dt-surface-alt)] border border-[var(--dt-border)]">
          <span className="block text-xs font-semibold text-[var(--dt-muted)] mb-2">
            {isAr ? 'عدد حالات الطبيعة (n ≥ 2)' : 'States of Nature (n ≥ 2)'}
          </span>
          <div className="flex items-center justify-between gap-2">
            <button
              type="button"
              aria-label={isAr ? 'تقليل الحالات' : 'Decrease states'}
              disabled={state.stateNames.length <= 2}
              onClick={() =>
                onResizeDimensions(
                  state.alternativeNames.length,
                  Math.max(2, state.stateNames.length - 1)
                )
              }
              className="w-9 h-9 flex items-center justify-center border border-[var(--dt-border)] bg-[var(--dt-surface)] disabled:opacity-40 hover:border-[var(--dt-primary)] cursor-pointer"
            >
              <Minus className="w-3.5 h-3.5" />
            </button>
            <span className="text-lg font-bold font-mono-num tabular-nums">
              {state.stateNames.length}
            </span>
            <button
              type="button"
              aria-label={isAr ? 'زيادة الحالات' : 'Increase states'}
              disabled={state.stateNames.length >= 8}
              onClick={() =>
                onResizeDimensions(
                  state.alternativeNames.length,
                  Math.min(8, state.stateNames.length + 1)
                )
              }
              className="w-9 h-9 flex items-center justify-center border border-[var(--dt-border)] bg-[var(--dt-surface)] disabled:opacity-40 hover:border-[var(--dt-primary)] cursor-pointer"
            >
              <Plus className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>

        {/* Currency Selector */}
        <div className="p-3.5 bg-[var(--dt-surface-alt)] border border-[var(--dt-border)]">
          <label
            htmlFor="dt-currency-select"
            className="block text-xs font-semibold text-[var(--dt-muted)] mb-2"
          >
            {isAr ? 'العملة الموحدة' : 'Unified Currency'}
          </label>
          <select
            id="dt-currency-select"
            value={state.currency}
            onChange={(e) =>
              onUpdateCurrency(e.target.value as DecisionStudioCurrency)
            }
            className="w-full h-9 px-2.5 text-xs font-semibold bg-[var(--dt-surface)] border border-[var(--dt-border)] focus:border-[var(--dt-primary)] focus:outline-none text-[var(--dt-text)]"
          >
            {CURRENCIES.map((c) => (
              <option key={c.code} value={c.code}>
                {isAr ? c.labelAr : c.labelEn}
              </option>
            ))}
          </select>
        </div>

        {/* Optional Study Cost */}
        <div className="p-3.5 bg-[var(--dt-surface-alt)] border border-[var(--dt-border)]">
          <label
            htmlFor="dt-study-cost"
            className="block text-xs font-semibold text-[var(--dt-muted)] mb-2"
          >
            {isAr
              ? `تكلفة الدراسة C_study (${state.currency})`
              : `Study Cost C_study (${state.currency})`}
          </label>
          <input
            id="dt-study-cost"
            type="number"
            min={0}
            step={1000}
            value={Number.isFinite(state.studyCost) ? state.studyCost : 0}
            onChange={(e) => onUpdateStudyCost(Number(e.target.value))}
            className={`w-full h-9 px-2.5 text-sm font-mono-num tabular-nums bg-[var(--dt-surface)] border focus:outline-none text-[var(--dt-text)] ${
              state.studyCost < 0
                ? 'border-[var(--dt-error)]'
                : 'border-[var(--dt-border)] focus:border-[var(--dt-primary)]'
            }`}
          />
        </div>
      </div>

      {/* Live Probability Sum Progress Bar */}
      <div className="p-4 bg-[var(--dt-surface-alt)] border border-[var(--dt-border)] space-y-2.5">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2 text-xs font-semibold">
            {isProbSumValid && !hasInvalidProbCell ? (
              <CheckCircle2 className="w-4 h-4 text-[var(--dt-success)] shrink-0" />
            ) : (
              <AlertCircle className="w-4 h-4 text-[var(--dt-error)] shrink-0" />
            )}
            <span>
              {isAr
                ? 'شريط اتزان مجموع الاحتمالات (يجب أن يساوي 100%)'
                : 'Probability Sum Progress (Must equal 100%)'}
            </span>
          </div>

          <div className="flex items-center gap-3">
            <span
              className={`text-xs font-bold font-mono-num tabular-nums ${
                isProbSumValid && !hasInvalidProbCell
                  ? 'text-[var(--dt-success)]'
                  : 'text-[var(--dt-error)]'
              }`}
            >
              ΣP_i = {probSum.toFixed(4)} ({probPct.toFixed(2)}%)
            </span>
            {(!isProbSumValid || hasInvalidProbCell) && (
              <button
                type="button"
                onClick={onNormalizeProbabilities}
                className="inline-flex items-center gap-1 px-2.5 py-1 text-[11px] font-semibold text-white bg-[var(--dt-primary)] hover:opacity-90 whitespace-nowrap cursor-pointer"
              >
                <Wand2 className="w-3 h-3" />
                <span>{isAr ? 'تطبيع إلى 100%' : 'Normalize 100%'}</span>
              </button>
            )}
          </div>
        </div>

        <div
          role="progressbar"
          aria-valuenow={Math.round(probPct)}
          aria-valuemin={0}
          aria-valuemax={100}
          className="w-full h-2.5 bg-[var(--dt-border)] overflow-hidden"
        >
          <svg
            viewBox="0 0 100 10"
            preserveAspectRatio="none"
            className="w-full h-full block"
            aria-hidden="true"
          >
            <rect
              x={isAr ? 100 - barWidthPct : 0}
              y={0}
              width={barWidthPct}
              height={10}
              fill={
                isProbSumValid && !hasInvalidProbCell
                  ? 'var(--dt-success)'
                  : probPct > 100
                  ? 'var(--dt-error)'
                  : 'var(--dt-warning)'
              }
            />
          </svg>
        </div>
      </div>

      {/* Interactive Editable Payoff Matrix */}
      <div className="overflow-x-auto border border-[var(--dt-border)]">
        <table className="w-full text-xs border-collapse min-w-[640px]">
          <thead>
            <tr className="bg-[var(--dt-surface-alt)] border-b border-[var(--dt-border)]">
              <th className="p-3 text-start font-bold text-[var(--dt-text)] w-52">
                {isAr ? 'البديل / حالة الطبيعة' : 'Alternative / State'}
              </th>
              {state.stateNames.map((sName, sIdx) => {
                const pVal = state.probabilities[sIdx] ?? 0;
                const pBad = !Number.isFinite(pVal) || pVal < 0 || pVal > 1;
                return (
                  <th
                    key={`st-col-${sIdx}`}
                    className="p-2.5 text-start font-semibold border-s border-[var(--dt-border)] min-w-[140px]"
                  >
                    <input
                      type="text"
                      aria-label={`${isAr ? 'اسم الحالة' : 'State name'} ${sIdx + 1}`}
                      value={sName}
                      onChange={(e) => onUpdateStateName(sIdx, e.target.value)}
                      className="w-full px-2 py-1 text-xs font-bold bg-[var(--dt-surface)] border border-[var(--dt-border)] focus:border-[var(--dt-primary)] focus:outline-none text-[var(--dt-text)] mb-1.5"
                    />
                    <div className="flex items-center gap-1.5">
                      <span className="text-[11px] font-mono-num text-[var(--dt-muted)] shrink-0">
                        P_{sIdx + 1}:
                      </span>
                      <input
                        type="number"
                        step={0.05}
                        min={0}
                        max={1}
                        aria-label={`${isAr ? 'احتمال الحالة' : 'Probability'} ${sIdx + 1}`}
                        value={Number.isFinite(pVal) ? pVal : ''}
                        onChange={(e) =>
                          onUpdateProbability(sIdx, Number(e.target.value))
                        }
                        className={`w-full px-2 py-1 text-xs font-mono-num tabular-nums bg-[var(--dt-surface)] border focus:outline-none ${
                          pBad
                            ? 'border-[var(--dt-error)] text-[var(--dt-error)]'
                            : 'border-[var(--dt-border)] focus:border-[var(--dt-primary)] text-[var(--dt-text)]'
                        }`}
                      />
                    </div>
                  </th>
                );
              })}
            </tr>
          </thead>

          <tbody>
            {state.alternativeNames.map((altName, aIdx) => (
              <tr
                key={`alt-row-${aIdx}`}
                className="border-b last:border-b-0 border-[var(--dt-border)] hover:bg-[var(--dt-surface-alt)]/50 transition-colors"
              >
                <td className="p-2.5 bg-[var(--dt-surface-alt)]/40">
                  <input
                    type="text"
                    aria-label={`${isAr ? 'اسم البديل' : 'Alternative name'} ${aIdx + 1}`}
                    value={altName}
                    onChange={(e) => onUpdateAlternativeName(aIdx, e.target.value)}
                    className="w-full px-2.5 py-1.5 text-xs font-semibold bg-[var(--dt-surface)] border border-[var(--dt-border)] focus:border-[var(--dt-primary)] focus:outline-none text-[var(--dt-text)]"
                  />
                </td>

                {state.stateNames.map((_, sIdx) => {
                  const cellVal = state.payoffMatrix[aIdx]?.[sIdx];
                  const cellInvalid =
                    typeof cellVal !== 'number' || !Number.isFinite(cellVal);
                  return (
                    <td
                      key={`cell-${aIdx}-${sIdx}`}
                      className="p-2.5 border-s border-[var(--dt-border)]"
                    >
                      <input
                        type="number"
                        step={1000}
                        aria-label={`${altName} - ${state.stateNames[sIdx]}`}
                        value={cellInvalid ? '' : cellVal}
                        onChange={(e) => {
                          const raw = e.target.value;
                          onUpdatePayoff(
                            aIdx,
                            sIdx,
                            raw === '' ? Number.NaN : Number(raw)
                          );
                        }}
                        className={`w-full px-2.5 py-1.5 text-xs font-mono-num tabular-nums bg-[var(--dt-surface)] border focus:outline-none ${
                          cellInvalid
                            ? 'border-[var(--dt-error)] text-[var(--dt-error)]'
                            : 'border-[var(--dt-border)] focus:border-[var(--dt-primary)] text-[var(--dt-text)]'
                        }`}
                      />
                    </td>
                  );
                })}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </section>
  );
};
