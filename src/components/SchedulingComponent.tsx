import React, { useCallback, useEffect, useMemo, useReducer, useState } from 'react';
import Decimal from 'decimal.js';
import { Calculator, Moon, RotateCcw, Sun } from 'lucide-react';
import { useLanguage } from '../contexts/LanguageContext';
import arScheduling from '../i18n/locales/ar/scheduling.json';
import enScheduling from '../i18n/locales/en/scheduling.json';
import type { SchedulingChkCode } from '../utils/schedulingChk';
import {
  performFullCalculation,
  type SchedulingServiceResponse,
} from '../utils/schedulingService';
import { convertSchedulingTime } from '../utils/schedulingUtils';
import { SchedulingCHK } from './SchedulingCHK';
import {
  SchedulingInput,
  type SchedulingPresetId,
  type SchedulingStudioState,
} from './SchedulingInput';
import { SchedulingOutput } from './SchedulingOutput';

const PRESETS: Record<SchedulingPresetId, SchedulingStudioState> = {
  sample: {
    shiftDuration: 480,
    timeUnit: 'min',
    breaksMin: 0,
    currency: 'USD',
    demand: 100,
    setupTime: 30,
    cycleTime: 4,
    downtime: 0,
    totalProduced: 100,
    defectiveUnits: 2,
    enableTransport: true,
    transportDistance: 120,
    transportQuantity: 100,
    costPerUnitDistance: 0.5,
    distanceCostUnit: 'per_meter',
    batchCapacity: 25,
    mheSpeedMPerMin: 60,
    trafficFactor: 1.0,
  },
  oee: {
    shiftDuration: 400,
    timeUnit: 'min',
    breaksMin: 0,
    currency: 'USD',
    demand: 285,
    setupTime: 0,
    cycleTime: 1,
    downtime: 40,
    totalProduced: 300,
    defectiveUnits: 15,
    enableTransport: false,
    transportDistance: 120,
    transportQuantity: 285,
    costPerUnitDistance: 0.5,
    distanceCostUnit: 'per_meter',
    batchCapacity: 25,
    mheSpeedMPerMin: 60,
    trafficFactor: 1.0,
  },
  error: {
    shiftDuration: 240,
    timeUnit: 'min',
    breaksMin: 0,
    currency: 'USD',
    demand: 50,
    setupTime: 200,
    cycleTime: 5,
    downtime: 0,
    totalProduced: 0,
    defectiveUnits: 0,
    enableTransport: false,
    transportDistance: 100,
    transportQuantity: 50,
    costPerUnitDistance: 0.5,
    distanceCostUnit: 'per_meter',
    batchCapacity: 25,
    mheSpeedMPerMin: 60,
    trafficFactor: 1.0,
  },
};

type SchedulingAction =
  | {
      type: 'SET_FIELD';
      field: keyof SchedulingStudioState;
      value: SchedulingStudioState[keyof SchedulingStudioState];
    }
  | { type: 'LOAD_PRESET'; presetId: SchedulingPresetId }
  | { type: 'APPLY_CORRECTIVE_ACTION'; code?: SchedulingChkCode }
  | { type: 'RESET' };

function schedulingReducer(
  state: SchedulingStudioState,
  action: SchedulingAction
): SchedulingStudioState {
  switch (action.type) {
    case 'SET_FIELD':
      return { ...state, [action.field]: action.value };
    case 'LOAD_PRESET':
      return { ...PRESETS[action.presetId] };
    case 'RESET':
      return { ...PRESETS.sample };
    case 'APPLY_CORRECTIVE_ACTION': {
      const next = { ...state };
      const code = action.code;
      const fixAll = !code;

      // Normalize non-finite numeric fields
      if (fixAll || code === 'CHK-SCH-06') {
        if (!Number.isFinite(next.shiftDuration) || next.shiftDuration <= 0) {
          next.shiftDuration = 480;
          next.timeUnit = 'min';
        }
        if (!Number.isFinite(next.breaksMin) || next.breaksMin < 0) {
          next.breaksMin = 0;
        }
        if (!Number.isFinite(next.demand) || next.demand <= 0) {
          next.demand = 100;
        }
        if (!Number.isFinite(next.setupTime) || next.setupTime < 0) {
          next.setupTime = 30;
        }
        if (!Number.isFinite(next.cycleTime) || next.cycleTime <= 0) {
          next.cycleTime = 4;
        }
        if (!Number.isFinite(next.downtime) || next.downtime < 0) {
          next.downtime = 0;
        }
        if (!Number.isFinite(next.totalProduced) || next.totalProduced < 0) {
          next.totalProduced = next.demand;
        }
        if (!Number.isFinite(next.defectiveUnits) || next.defectiveUnits < 0) {
          next.defectiveUnits = 0;
        }
      }

      if (fixAll || code === 'CHK-SCH-01') {
        if (!Number.isFinite(next.demand) || next.demand <= 0) next.demand = 100;
        if (!Number.isFinite(next.cycleTime) || next.cycleTime <= 0) next.cycleTime = 4;
        if (!Number.isFinite(next.shiftDuration) || next.shiftDuration <= 0) {
          next.shiftDuration = 480;
          next.timeUnit = 'min';
        }
        const grossMin = convertSchedulingTime(next.shiftDuration, next.timeUnit, 'min');
        if (grossMin > 1440) {
          next.shiftDuration = 480;
          next.timeUnit = 'min';
        }
      }

      if (fixAll || code === 'CHK-SCH-09') {
        const grossMin = convertSchedulingTime(
          Math.max(0.1, next.shiftDuration),
          next.timeUnit,
          'min'
        );
        if (grossMin > 0 && grossMin < 60 && next.timeUnit === 'min') {
          next.shiftDuration = Number((grossMin * 60).toFixed(2));
        } else if (grossMin > 720) {
          next.shiftDuration = 720;
          next.timeUnit = 'min';
        }
      }

      if (fixAll || code === 'CHK-SCH-11') {
        next.totalProduced = Math.max(0, Math.round(next.totalProduced || 0));
        next.defectiveUnits = Math.max(0, Math.round(next.defectiveUnits || 0));
        next.batchCapacity = Math.max(1, Math.round(next.batchCapacity || 25));
      }

      if (fixAll || code === 'CHK-SCH-03') {
        next.totalProduced = Math.max(0, Math.round(next.totalProduced || 0));
        next.defectiveUnits = Math.min(
          next.totalProduced,
          Math.max(0, Math.round(next.defectiveUnits || 0))
        );
      }

      if (fixAll || code === 'CHK-SCH-05') {
        const grossMin = convertSchedulingTime(
          Math.max(1, next.shiftDuration),
          next.timeUnit,
          'min'
        );
        const plannedMin = Math.max(1, grossMin - Math.max(0, next.breaksMin));
        if (next.setupTime / plannedMin > 0.25) {
          next.setupTime = Number((plannedMin * 0.2).toFixed(2));
        }
      }

      if (fixAll || code === 'CHK-SCH-02' || code === 'CHK-SCH-04') {
        const grossMin = convertSchedulingTime(
          Math.max(1, next.shiftDuration),
          next.timeUnit,
          'min'
        );
        if (next.breaksMin >= grossMin) {
          next.breaksMin = 0;
        }
        const plannedMin = Math.max(1, grossMin - Math.max(0, next.breaksMin));
        if (next.setupTime + next.downtime >= plannedMin) {
          next.setupTime = Number((plannedMin * 0.1).toFixed(1));
          next.downtime = 0;
        }
        const availRunMin = Math.max(
          1,
          plannedMin - next.setupTime - next.downtime
        );
        const maxFeasibleUnits = Math.max(
          1,
          Math.floor(availRunMin / Math.max(0.01, next.cycleTime))
        );
        if (next.demand > maxFeasibleUnits) {
          next.demand = maxFeasibleUnits;
        }
        if (
          next.totalProduced > 0 &&
          next.totalProduced - next.defectiveUnits < next.demand
        ) {
          next.totalProduced = next.demand;
          next.defectiveUnits = 0;
        }
      }

      if (fixAll || code === 'CHK-SCH-07' || code === 'CHK-SCH-08') {
        if (!Number.isFinite(next.transportDistance) || next.transportDistance <= 0) {
          next.transportDistance = 120;
        }
        if (!Number.isFinite(next.transportQuantity) || next.transportQuantity <= 0) {
          next.transportQuantity = Math.max(1, next.demand);
        }
        if (!Number.isFinite(next.mheSpeedMPerMin) || next.mheSpeedMPerMin <= 0) {
          next.mheSpeedMPerMin = 60;
        }
        if (next.mheSpeedMPerMin > 200) {
          next.mheSpeedMPerMin = 120;
        }
        if (!Number.isFinite(next.trafficFactor) || next.trafficFactor < 1) {
          next.trafficFactor = 1.0;
        }
      }

      return next;
    }
  }
}

/**
 * تحويل حالة الواجهة إلى مدخلات صالحة لطبقة الخدمة (schedulingService) مع خصم فترات الراحة بدقة Decimal.js.
 */
export function buildServicePayloadFromState(state: SchedulingStudioState) {
  const grossShiftMin =
    Number.isFinite(state.shiftDuration) && state.shiftDuration >= 0
      ? convertSchedulingTime(state.shiftDuration, state.timeUnit, 'min')
      : Number.NaN;

  const breaksValid = Number.isFinite(state.breaksMin) && state.breaksMin >= 0;
  const plannedShiftMin =
    Number.isFinite(grossShiftMin) && breaksValid
      ? new Decimal(grossShiftMin).minus(state.breaksMin).toNumber()
      : Number.NaN;

  const hasOeeData =
    Number.isFinite(state.totalProduced) && state.totalProduced > 0;

  return {
    shiftDuration: plannedShiftMin,
    timeUnit: 'min' as const,
    demand: state.demand,
    setupTime: state.setupTime,
    cycleTime: state.cycleTime,
    idealCycleTime: state.cycleTime,
    downtime: state.downtime,
    totalProduced: hasOeeData ? state.totalProduced : undefined,
    defectiveUnits: hasOeeData ? state.defectiveUnits : undefined,
    transportDistance: state.enableTransport ? state.transportDistance : undefined,
    transportQuantity: state.enableTransport ? state.transportQuantity : undefined,
    costPerUnitDistance: state.enableTransport
      ? state.distanceCostUnit === 'per_km'
        ? new Decimal(state.costPerUnitDistance || 0).div(1000).toNumber()
        : state.costPerUnitDistance
      : undefined,
    batchCapacity: state.enableTransport ? state.batchCapacity : undefined,
    mheSpeedMPerMin: state.enableTransport ? state.mheSpeedMPerMin : undefined,
    trafficFactor: state.enableTransport ? state.trafficFactor : undefined,
    currency: state.currency,
  };
}

export interface SchedulingComponentProps {
  forcedLang?: 'ar' | 'en';
}

/**
 * المكون الرئيسي لأداة تخطيط وجدولة الورديات والنقل الداخلي (MuhkamWare).
 * Coordinates state, real-time CHK gate integration, loading/error handling,
 * RTL/LTR switching, and interactive visual outputs.
 */
export const SchedulingComponent: React.FC<SchedulingComponentProps> = ({
  forcedLang,
}) => {
  const { lang: ctxLang } = useLanguage();
  const lang = forcedLang ?? ctxLang;
  const isAr = lang === 'ar';
  const t = isAr ? arScheduling : enScheduling;

  const [darkTheme, setDarkTheme] = useState(false);
  const [loading, setLoading] = useState(false);
  const [confirmResetOpen, setConfirmResetOpen] = useState(false);
  const [notice, setNotice] = useState<{
    type: 'success' | 'error';
    text: string;
  } | null>(null);
  const [state, dispatch] = useReducer(schedulingReducer, PRESETS.sample);

  useEffect(() => {
    if (!confirmResetOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setConfirmResetOpen(false);
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [confirmResetOpen]);

  // Execute Service + Pre/Post CHK pipeline cleanly via useMemo
  const serviceResponse: SchedulingServiceResponse = useMemo(() => {
    const payload = buildServicePayloadFromState(state);
    return performFullCalculation(payload, lang);
  }, [state, lang]);

  const activeChkReport = useMemo(
    () => serviceResponse.chkPostReport ?? serviceResponse.chkPreReport,
    [serviceResponse]
  );

  const handleFieldChange = useCallback(
    <K extends keyof SchedulingStudioState>(
      field: K,
      value: SchedulingStudioState[K]
    ) => {
      dispatch({ type: 'SET_FIELD', field, value });
    },
    []
  );

  const handleLoadPreset = useCallback(
    (presetId: SchedulingPresetId) => {
      dispatch({ type: 'LOAD_PRESET', presetId });
      const msg =
        presetId === 'sample'
          ? t.notices.sampleLoaded
          : presetId === 'oee'
          ? t.notices.oeeCaseLoaded
          : t.notices.errorCaseLoaded;
      setNotice({
        type: presetId === 'error' ? 'error' : 'success',
        text: msg,
      });
    },
    [t]
  );

  const handleCorrectiveAction = useCallback(
    (code?: SchedulingChkCode) => {
      dispatch({ type: 'APPLY_CORRECTIVE_ACTION', code });
      setNotice({ type: 'success', text: t.notices.calculatedSuccess });
    },
    [t]
  );

  const handleRunCalculate = useCallback(() => {
    if (!activeChkReport.canProceed) {
      setNotice({
        type: 'error',
        text: serviceResponse.error ?? t.outputs.blockedBody,
      });
      return;
    }

    setLoading(true);
    window.setTimeout(() => {
      setLoading(false);
      setNotice({ type: 'success', text: t.notices.calculatedSuccess });
      const outEl = document.getElementById('sch-output-anchor');
      if (outEl && typeof outEl.scrollIntoView === 'function') {
        outEl.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
      }
    }, 160);
  }, [activeChkReport.canProceed, serviceResponse.error, t]);

  const handleConfirmReset = useCallback(() => {
    dispatch({ type: 'RESET' });
    setConfirmResetOpen(false);
    setNotice({ type: 'success', text: t.notices.resetDone });
  }, [t]);

  const handleExportNotice = useCallback((text: string) => {
    setNotice({ type: 'success', text });
  }, []);

  return (
    <div
      dir={isAr ? 'rtl' : 'ltr'}
      className={`${
        darkTheme ? 'sch-theme-dark' : ''
      } sch-shell p-5 sm:p-6 space-y-6`}
    >
      {/* Workspace Header */}
      <header className="flex flex-wrap items-center justify-between gap-4 pb-4 border-b border-[var(--sch-border)] sch-no-print">
        <div className="min-w-0">
          <h2 className="text-base sm:text-lg font-bold text-[var(--sch-text)]">
            {t.toolTitle}
          </h2>
          <p className="text-xs text-[var(--sch-muted)] mt-0.5">
            {t.toolSubtitle}
          </p>
        </div>

        <button
          type="button"
          onClick={() => setDarkTheme((d) => !d)}
          aria-label={darkTheme ? t.lightMode : t.darkMode}
          className="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-semibold border border-[var(--sch-border)] bg-[var(--sch-surface)] hover:border-[var(--sch-primary)] text-[var(--sch-text)] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
        >
          {darkTheme ? (
            <>
              <Sun className="w-3.5 h-3.5 text-[var(--sch-gold)]" aria-hidden="true" />
              <span>{t.lightMode}</span>
            </>
          ) : (
            <>
              <Moon className="w-3.5 h-3.5 text-[var(--sch-accent)]" aria-hidden="true" />
              <span>{t.darkMode}</span>
            </>
          )}
        </button>
      </header>

      {/* Live Status Notification */}
      {notice && (
        <div
          role="status"
          className={`px-4 py-2.5 text-xs font-semibold border sch-no-print ${
            notice.type === 'error'
              ? 'border-[var(--sch-error-border)] bg-[var(--sch-error-bg)] text-[var(--sch-error)]'
              : 'border-[var(--sch-success-border)] bg-[var(--sch-success-bg)] text-[var(--sch-success)]'
          }`}
        >
          {notice.text}
        </div>
      )}

      {/* Section 1: Grouped Inputs with Real-Time Validation */}
      <SchedulingInput
        state={state}
        lang={lang}
        onFieldChange={handleFieldChange}
        onLoadPreset={handleLoadPreset}
        onReset={() => setConfirmResetOpen(true)}
      />

      {/* Section 2: Action Bar + CHK Verification Report */}
      <section aria-label={t.chk.title} className="space-y-4 sch-no-print">
        <div className="sch-surface px-5 py-3.5 flex flex-wrap items-center justify-between gap-3">
          <p className="text-xs font-semibold text-[var(--sch-text)]">
            {activeChkReport.canProceed
              ? t.chk.canProceedNote
              : t.chk.blockedNote}
          </p>

          <div className="flex flex-wrap items-center gap-2.5">
            <button
              type="button"
              onClick={handleRunCalculate}
              disabled={!activeChkReport.canProceed || loading}
              aria-label={t.actions.calculate}
              className="inline-flex items-center gap-2 px-4 py-2 text-xs font-bold text-white bg-[var(--sch-primary)] hover:bg-[var(--sch-primary-hover)] disabled:opacity-50 disabled:cursor-not-allowed transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              <Calculator className="w-4 h-4 shrink-0" aria-hidden="true" />
              <span>{loading ? t.actions.calculating : t.actions.calculate}</span>
            </button>

            <button
              type="button"
              onClick={() => setConfirmResetOpen(true)}
              aria-label={t.actions.reset}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold border border-[var(--sch-border)] bg-[var(--sch-surface)] hover:border-[var(--sch-error)] hover:text-[var(--sch-error)] text-[var(--sch-text)] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              <RotateCcw className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
              <span>{t.actions.reset}</span>
            </button>
          </div>
        </div>

        <SchedulingCHK
          report={activeChkReport}
          lang={lang}
          onCorrectiveAction={handleCorrectiveAction}
        />
      </section>

      {/* Section 3: Outputs, Interactive Charts & Exports */}
      <div id="sch-output-anchor">
        <SchedulingOutput
          state={state}
          response={serviceResponse}
          lang={lang}
          loading={loading}
          onExportNotice={handleExportNotice}
        />
      </div>

      {/* Confirmation Modal for Model Reset */}
      {confirmResetOpen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4 sch-no-print"
          onClick={() => setConfirmResetOpen(false)}
        >
          <div
            role="dialog"
            aria-modal="true"
            aria-labelledby="sch-reset-modal-title"
            aria-describedby="sch-reset-modal-desc"
            className="w-full max-w-md sch-surface p-6 space-y-4 shadow-xl"
            onClick={(e) => e.stopPropagation()}
          >
            <h4
              id="sch-reset-modal-title"
              className="text-base font-bold text-[var(--sch-text)]"
            >
              {t.actions.confirmResetTitle}
            </h4>
            <p
              id="sch-reset-modal-desc"
              className="text-xs sm:text-sm text-[var(--sch-muted)] leading-relaxed"
            >
              {t.actions.confirmResetBody}
            </p>
            <div className="flex items-center justify-end gap-2.5 pt-2">
              <button
                type="button"
                onClick={() => setConfirmResetOpen(false)}
                className="px-3.5 py-2 text-xs font-semibold border border-[var(--sch-border)] bg-[var(--sch-surface)] text-[var(--sch-text)] hover:border-[var(--sch-primary)] transition-colors cursor-pointer"
              >
                {t.actions.cancel}
              </button>
              <button
                type="button"
                onClick={handleConfirmReset}
                className="px-3.5 py-2 text-xs font-bold bg-[var(--sch-error)] text-white hover:opacity-90 transition-opacity cursor-pointer"
              >
                {t.actions.confirm}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default SchedulingComponent;
