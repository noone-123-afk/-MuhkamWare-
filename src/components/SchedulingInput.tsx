import React, { useMemo } from 'react';
import {
  AlertCircle,
  BookOpen,
  CheckCircle2,
  FlaskConical,
  RotateCcw,
  ShieldAlert,
  Truck,
} from 'lucide-react';
import arScheduling from '../i18n/locales/ar/scheduling.json';
import enScheduling from '../i18n/locales/en/scheduling.json';
import { convertSchedulingTime, type SchedulingTimeUnit } from '../utils/schedulingUtils';

export type SchedulingCurrency = 'USD' | 'SAR' | 'AED' | 'JOD' | 'EUR';
export type SchedulingPresetId = 'sample' | 'oee' | 'error';

export interface SchedulingStudioState {
  shiftDuration: number;
  timeUnit: SchedulingTimeUnit;
  breaksMin: number;
  currency: SchedulingCurrency;
  demand: number;
  setupTime: number;
  cycleTime: number;
  downtime: number;
  totalProduced: number;
  defectiveUnits: number;
  enableTransport: boolean;
  transportDistance: number;
  transportQuantity: number;
  costPerUnitDistance: number;
  distanceCostUnit: 'per_meter' | 'per_km';
  batchCapacity: number;
  mheSpeedMPerMin: number;
  trafficFactor: number;
}

export interface SchedulingInputProps {
  state: SchedulingStudioState;
  lang: 'ar' | 'en';
  onFieldChange: <K extends keyof SchedulingStudioState>(
    field: K,
    value: SchedulingStudioState[K]
  ) => void;
  onLoadPreset: (presetId: SchedulingPresetId) => void;
  onReset: () => void;
}

interface FieldValidation {
  valid: boolean;
  errorText: string | null;
}

const CURRENCIES: SchedulingCurrency[] = ['USD', 'SAR', 'AED', 'JOD', 'EUR'];

/**
 * مكون مدخلات تخطيط وجدولة الورديات والنقل الداخلي مع تحقق فوري وإشارات وصول كاملة.
 * Interactive grouped inputs for Shift, Production, Quality/OEE, and Internal Transport
 * with real-time physical validation and WCAG AA accessible feedback.
 */
export const SchedulingInput: React.FC<SchedulingInputProps> = ({
  state,
  lang,
  onFieldChange,
  onLoadPreset,
  onReset,
}) => {
  const t = lang === 'ar' ? arScheduling : enScheduling;
  const tv = t.inputs.validation;
  const tf = t.inputs.fields;

  const validations = useMemo(() => {
    const grossShiftMin =
      Number.isFinite(state.shiftDuration) && state.shiftDuration >= 0
        ? convertSchedulingTime(state.shiftDuration, state.timeUnit, 'min')
        : Number.NaN;

    const shiftDuration: FieldValidation =
      !Number.isFinite(grossShiftMin) || grossShiftMin <= 0
        ? { valid: false, errorText: tv.positiveRequired }
        : grossShiftMin > 1440
        ? { valid: false, errorText: tv.shiftExceedsDay }
        : { valid: true, errorText: null };

    const breaksMin: FieldValidation =
      !Number.isFinite(state.breaksMin) || state.breaksMin < 0
        ? { valid: false, errorText: tv.nonNegativeRequired }
        : Number.isFinite(grossShiftMin) && state.breaksMin >= grossShiftMin
        ? { valid: false, errorText: tv.breaksExceedShift }
        : { valid: true, errorText: null };

    const demand: FieldValidation =
      !Number.isFinite(state.demand) || state.demand <= 0
        ? { valid: false, errorText: tv.positiveRequired }
        : { valid: true, errorText: null };

    const setupTime: FieldValidation =
      !Number.isFinite(state.setupTime) || state.setupTime < 0
        ? { valid: false, errorText: tv.nonNegativeRequired }
        : { valid: true, errorText: null };

    const cycleTime: FieldValidation =
      !Number.isFinite(state.cycleTime) || state.cycleTime <= 0
        ? { valid: false, errorText: tv.positiveRequired }
        : { valid: true, errorText: null };

    const downtime: FieldValidation =
      !Number.isFinite(state.downtime) || state.downtime < 0
        ? { valid: false, errorText: tv.nonNegativeRequired }
        : { valid: true, errorText: null };

    const totalProduced: FieldValidation =
      !Number.isFinite(state.totalProduced) || state.totalProduced < 0
        ? { valid: false, errorText: tv.nonNegativeRequired }
        : !Number.isInteger(state.totalProduced)
        ? { valid: false, errorText: tv.integerRequired }
        : { valid: true, errorText: null };

    const defectiveUnits: FieldValidation =
      !Number.isFinite(state.defectiveUnits) || state.defectiveUnits < 0
        ? { valid: false, errorText: tv.nonNegativeRequired }
        : !Number.isInteger(state.defectiveUnits)
        ? { valid: false, errorText: tv.integerRequired }
        : Number.isFinite(state.totalProduced) &&
          state.defectiveUnits > state.totalProduced
        ? { valid: false, errorText: tv.defectsExceedProduced }
        : { valid: true, errorText: null };

    const transportDistance: FieldValidation =
      !state.enableTransport ||
      (Number.isFinite(state.transportDistance) && state.transportDistance > 0)
        ? { valid: true, errorText: null }
        : { valid: false, errorText: tv.positiveRequired };

    const transportQuantity: FieldValidation =
      !state.enableTransport ||
      (Number.isFinite(state.transportQuantity) && state.transportQuantity > 0)
        ? { valid: true, errorText: null }
        : { valid: false, errorText: tv.positiveRequired };

    const costPerUnitDistance: FieldValidation =
      !state.enableTransport ||
      (Number.isFinite(state.costPerUnitDistance) && state.costPerUnitDistance >= 0)
        ? { valid: true, errorText: null }
        : { valid: false, errorText: tv.nonNegativeRequired };

    const batchCapacity: FieldValidation =
      !state.enableTransport
        ? { valid: true, errorText: null }
        : !Number.isFinite(state.batchCapacity) || state.batchCapacity < 1
        ? { valid: false, errorText: tv.positiveRequired }
        : !Number.isInteger(state.batchCapacity)
        ? { valid: false, errorText: tv.integerRequired }
        : { valid: true, errorText: null };

    const mheSpeedMPerMin: FieldValidation =
      !state.enableTransport ||
      (Number.isFinite(state.mheSpeedMPerMin) && state.mheSpeedMPerMin > 0)
        ? { valid: true, errorText: null }
        : { valid: false, errorText: tv.positiveRequired };

    const trafficFactor: FieldValidation =
      !state.enableTransport ||
      (Number.isFinite(state.trafficFactor) && state.trafficFactor >= 1)
        ? { valid: true, errorText: null }
        : { valid: false, errorText: tv.trafficMinOne };

    return {
      shiftDuration,
      breaksMin,
      demand,
      setupTime,
      cycleTime,
      downtime,
      totalProduced,
      defectiveUnits,
      transportDistance,
      transportQuantity,
      costPerUnitDistance,
      batchCapacity,
      mheSpeedMPerMin,
      trafficFactor,
    };
  }, [state, tv]);

  const renderNumberField = (params: {
    id: string;
    label: string;
    helpText?: string;
    value: number;
    validation: FieldValidation;
    min?: number;
    step?: string;
    onChange: (nextVal: number) => void;
  }) => {
    const {
      id,
      label,
      helpText,
      value,
      validation,
      min = 0,
      step = 'any',
      onChange,
    } = params;
    const hintId = `${id}-hint`;

    return (
      <div className="space-y-1.5">
        <div className="flex items-center justify-between gap-2">
          <label
            htmlFor={id}
            className="text-xs font-semibold text-[var(--sch-text)]"
          >
            {label}
          </label>
          <span
            className={`inline-flex items-center gap-1 text-[11px] font-semibold shrink-0 ${
              validation.valid
                ? 'text-[var(--sch-success)]'
                : 'text-[var(--sch-error)]'
            }`}
          >
            {validation.valid ? (
              <CheckCircle2 className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
            ) : (
              <AlertCircle className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
            )}
            <span className="sr-only">
              {validation.valid ? t.inputs.validField : t.inputs.invalidField}
            </span>
          </span>
        </div>

        <input
          id={id}
          type="number"
          min={min}
          step={step}
          value={Number.isFinite(value) ? value : ''}
          aria-label={label}
          aria-invalid={!validation.valid}
          aria-describedby={hintId}
          onChange={(e) => {
            const raw = e.target.value;
            onChange(raw.trim() === '' ? Number.NaN : Number(raw));
          }}
          className={`sch-input w-full px-3 py-2 text-sm font-mono-num tabular-nums ${
            validation.valid ? 'sch-input-valid' : 'sch-input-invalid'
          }`}
        />

        <p
          id={hintId}
          className={`text-[11px] leading-snug ${
            validation.valid
              ? 'text-[var(--sch-muted)]'
              : 'text-[var(--sch-error)] font-semibold'
          }`}
        >
          {validation.errorText ?? helpText ?? tv.ok}
        </p>
      </div>
    );
  };

  return (
    <section
      aria-label={t.inputs.sectionTitle}
      className="sch-surface p-5 sm:p-6 space-y-6"
    >
      {/* Top Toolbar: Heading + Presets */}
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 pb-4 border-b border-[var(--sch-border)]">
        <div>
          <h2 className="text-base sm:text-lg font-bold text-[var(--sch-text)]">
            {t.inputs.sectionTitle}
          </h2>
          <p className="text-xs text-[var(--sch-muted)] mt-0.5">
            {t.inputs.sectionSubtitle}
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2 sch-no-print">
          <button
            type="button"
            onClick={() => onLoadPreset('sample')}
            aria-label={t.actions.loadSample}
            className="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-semibold border border-[var(--sch-border)] bg-[var(--sch-surface-alt)] hover:border-[var(--sch-primary)] text-[var(--sch-text)] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            <BookOpen className="w-3.5 h-3.5 text-[var(--sch-accent)]" />
            <span>{t.actions.loadSample}</span>
          </button>

          <button
            type="button"
            onClick={() => onLoadPreset('oee')}
            aria-label={t.actions.loadOeeCase}
            className="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-semibold border border-[var(--sch-border)] bg-[var(--sch-surface-alt)] hover:border-[var(--sch-primary)] text-[var(--sch-text)] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            <FlaskConical className="w-3.5 h-3.5 text-[var(--sch-success)]" />
            <span>{t.actions.loadOeeCase}</span>
          </button>

          <button
            type="button"
            onClick={() => onLoadPreset('error')}
            aria-label={t.actions.loadErrorCase}
            className="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-semibold border border-[var(--sch-border)] bg-[var(--sch-surface-alt)] hover:border-[var(--sch-error)] text-[var(--sch-text)] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            <ShieldAlert className="w-3.5 h-3.5 text-[var(--sch-error)]" />
            <span>{t.actions.loadErrorCase}</span>
          </button>

          <button
            type="button"
            onClick={onReset}
            aria-label={t.actions.reset}
            className="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-semibold border border-[var(--sch-border)] bg-[var(--sch-surface-alt)] hover:border-[var(--sch-error)] text-[var(--sch-muted)] hover:text-[var(--sch-error)] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            <span>{t.actions.reset}</span>
          </button>
        </div>
      </div>

      {/* Group 1: Shift & Time Budget */}
      <fieldset className="space-y-4 pb-5 border-b border-[var(--sch-border)]">
        <legend className="text-xs sm:text-sm font-bold text-[var(--sch-text)] mb-1">
          {t.inputs.groups.shift}
        </legend>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          <div className="space-y-1.5">
            <div className="flex items-center justify-between gap-2">
              <label
                htmlFor="sch-shift-duration"
                className="text-xs font-semibold text-[var(--sch-text)]"
              >
                {tf.shiftDuration}
              </label>
              <span
                className={`inline-flex items-center gap-1 text-[11px] font-semibold ${
                  validations.shiftDuration.valid
                    ? 'text-[var(--sch-success)]'
                    : 'text-[var(--sch-error)]'
                }`}
              >
                {validations.shiftDuration.valid ? (
                  <CheckCircle2 className="w-3.5 h-3.5" aria-hidden="true" />
                ) : (
                  <AlertCircle className="w-3.5 h-3.5" aria-hidden="true" />
                )}
              </span>
            </div>

            <div className="flex gap-2">
              <input
                id="sch-shift-duration"
                type="number"
                min={0}
                step="any"
                value={Number.isFinite(state.shiftDuration) ? state.shiftDuration : ''}
                aria-label={tf.shiftDuration}
                aria-invalid={!validations.shiftDuration.valid}
                aria-describedby="sch-shift-duration-hint"
                onChange={(e) => {
                  const raw = e.target.value;
                  onFieldChange(
                    'shiftDuration',
                    raw.trim() === '' ? Number.NaN : Number(raw)
                  );
                }}
                className={`sch-input flex-1 min-w-0 px-3 py-2 text-sm font-mono-num tabular-nums ${
                  validations.shiftDuration.valid
                    ? 'sch-input-valid'
                    : 'sch-input-invalid'
                }`}
              />
              <select
                id="sch-time-unit"
                value={state.timeUnit}
                aria-label={tf.timeUnit}
                onChange={(e) =>
                  onFieldChange('timeUnit', e.target.value as SchedulingTimeUnit)
                }
                className="sch-input px-2.5 py-2 text-xs font-semibold shrink-0"
              >
                <option value="min">{tf.unitMin}</option>
                <option value="hr">{tf.unitHr}</option>
              </select>
            </div>
            <p
              id="sch-shift-duration-hint"
              className={`text-[11px] leading-snug ${
                validations.shiftDuration.valid
                  ? 'text-[var(--sch-muted)]'
                  : 'text-[var(--sch-error)] font-semibold'
              }`}
            >
              {validations.shiftDuration.errorText ?? tf.shiftDurationHelp}
            </p>
          </div>

          {renderNumberField({
            id: 'sch-breaks-min',
            label: tf.breaksMin,
            helpText: tf.breaksMinHelp,
            value: state.breaksMin,
            validation: validations.breaksMin,
            min: 0,
            onChange: (val) => onFieldChange('breaksMin', val),
          })}

          <div className="space-y-1.5">
            <label
              htmlFor="sch-currency"
              className="block text-xs font-semibold text-[var(--sch-text)]"
            >
              {tf.currency}
            </label>
            <select
              id="sch-currency"
              value={state.currency}
              aria-label={tf.currency}
              onChange={(e) =>
                onFieldChange('currency', e.target.value as SchedulingCurrency)
              }
              className="sch-input w-full px-3 py-2 text-sm font-semibold"
            >
              {CURRENCIES.map((code) => (
                <option key={code} value={code}>
                  {code}
                </option>
              ))}
            </select>
            <p className="text-[11px] text-[var(--sch-muted)]">{tv.ok}</p>
          </div>
        </div>
      </fieldset>

      {/* Group 2: Production & Demand */}
      <fieldset className="space-y-4 pb-5 border-b border-[var(--sch-border)]">
        <legend className="text-xs sm:text-sm font-bold text-[var(--sch-text)] mb-1">
          {t.inputs.groups.production}
        </legend>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          {renderNumberField({
            id: 'sch-demand',
            label: tf.demand,
            helpText: tf.demandHelp,
            value: state.demand,
            validation: validations.demand,
            min: 1,
            onChange: (val) => onFieldChange('demand', val),
          })}
          {renderNumberField({
            id: 'sch-setup-time',
            label: tf.setupTime,
            helpText: tf.setupTimeHelp,
            value: state.setupTime,
            validation: validations.setupTime,
            min: 0,
            onChange: (val) => onFieldChange('setupTime', val),
          })}
          {renderNumberField({
            id: 'sch-cycle-time',
            label: tf.cycleTime,
            helpText: tf.cycleTimeHelp,
            value: state.cycleTime,
            validation: validations.cycleTime,
            min: 0.01,
            onChange: (val) => onFieldChange('cycleTime', val),
          })}
        </div>
      </fieldset>

      {/* Group 3: Quality & Performance (OEE) */}
      <fieldset className="space-y-4 pb-5 border-b border-[var(--sch-border)]">
        <legend className="text-xs sm:text-sm font-bold text-[var(--sch-text)] mb-1">
          {t.inputs.groups.quality}
        </legend>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          {renderNumberField({
            id: 'sch-downtime',
            label: tf.downtime,
            helpText: tf.downtimeHelp,
            value: state.downtime,
            validation: validations.downtime,
            min: 0,
            onChange: (val) => onFieldChange('downtime', val),
          })}
          {renderNumberField({
            id: 'sch-total-produced',
            label: tf.totalProduced,
            helpText: tf.totalProducedHelp,
            value: state.totalProduced,
            validation: validations.totalProduced,
            min: 0,
            step: '1',
            onChange: (val) => onFieldChange('totalProduced', val),
          })}
          {renderNumberField({
            id: 'sch-defective-units',
            label: tf.defectiveUnits,
            helpText: tf.defectiveUnitsHelp,
            value: state.defectiveUnits,
            validation: validations.defectiveUnits,
            min: 0,
            step: '1',
            onChange: (val) => onFieldChange('defectiveUnits', val),
          })}
        </div>
      </fieldset>

      {/* Group 4: Internal Transport (Optional) */}
      <fieldset className="space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <legend className="text-xs sm:text-sm font-bold text-[var(--sch-text)] inline-flex items-center gap-2">
            <Truck className="w-4 h-4 text-[var(--sch-accent)]" aria-hidden="true" />
            <span>{t.inputs.groups.transport}</span>
          </legend>

          <label className="inline-flex items-center gap-2 text-xs font-semibold text-[var(--sch-text)] cursor-pointer">
            <input
              type="checkbox"
              checked={state.enableTransport}
              aria-label={tf.enableTransport}
              onChange={(e) => onFieldChange('enableTransport', e.target.checked)}
              className="w-4 h-4 accent-[var(--sch-accent)] cursor-pointer"
            />
            <span>{tf.enableTransport}</span>
          </label>
        </div>

        {state.enableTransport && (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 pt-2">
            {renderNumberField({
              id: 'sch-transport-distance',
              label: tf.transportDistance,
              value: state.transportDistance,
              validation: validations.transportDistance,
              min: 1,
              onChange: (val) => onFieldChange('transportDistance', val),
            })}
            {renderNumberField({
              id: 'sch-transport-qty',
              label: tf.transportQuantity,
              value: state.transportQuantity,
              validation: validations.transportQuantity,
              min: 1,
              onChange: (val) => onFieldChange('transportQuantity', val),
            })}

            <div className="space-y-1.5">
              <div className="flex items-center justify-between gap-2">
                <label
                  htmlFor="sch-transport-cost"
                  className="text-xs font-semibold text-[var(--sch-text)]"
                >
                  {tf.costPerUnitDistance} ({state.currency})
                </label>
                <span
                  className={`inline-flex items-center gap-1 text-[11px] font-semibold ${
                    validations.costPerUnitDistance.valid
                      ? 'text-[var(--sch-success)]'
                      : 'text-[var(--sch-error)]'
                  }`}
                >
                  {validations.costPerUnitDistance.valid ? (
                    <CheckCircle2 className="w-3.5 h-3.5" aria-hidden="true" />
                  ) : (
                    <AlertCircle className="w-3.5 h-3.5" aria-hidden="true" />
                  )}
                </span>
              </div>

              <div className="flex gap-2">
                <input
                  id="sch-transport-cost"
                  type="number"
                  min={0}
                  step="any"
                  value={
                    Number.isFinite(state.costPerUnitDistance)
                      ? state.costPerUnitDistance
                      : ''
                  }
                  aria-label={tf.costPerUnitDistance}
                  aria-invalid={!validations.costPerUnitDistance.valid}
                  aria-describedby="sch-transport-cost-hint"
                  onChange={(e) => {
                    const raw = e.target.value;
                    onFieldChange(
                      'costPerUnitDistance',
                      raw.trim() === '' ? Number.NaN : Number(raw)
                    );
                  }}
                  className={`sch-input flex-1 min-w-0 px-3 py-2 text-sm font-mono-num tabular-nums ${
                    validations.costPerUnitDistance.valid
                      ? 'sch-input-valid'
                      : 'sch-input-invalid'
                  }`}
                />
                <select
                  id="sch-distance-cost-unit"
                  value={state.distanceCostUnit}
                  aria-label={tf.distanceCostUnit}
                  onChange={(e) =>
                    onFieldChange(
                      'distanceCostUnit',
                      e.target.value as 'per_meter' | 'per_km'
                    )
                  }
                  className="sch-input px-2.5 py-2 text-xs font-semibold shrink-0"
                >
                  <option value="per_meter">{tf.perMeter}</option>
                  <option value="per_km">{tf.perKm}</option>
                </select>
              </div>
              <p
                id="sch-transport-cost-hint"
                className={`text-[11px] leading-snug ${
                  validations.costPerUnitDistance.valid
                    ? 'text-[var(--sch-muted)]'
                    : 'text-[var(--sch-error)] font-semibold'
                }`}
              >
                {validations.costPerUnitDistance.errorText ?? tv.ok}
              </p>
            </div>

            {renderNumberField({
              id: 'sch-batch-cap',
              label: tf.batchCapacity,
              value: state.batchCapacity,
              validation: validations.batchCapacity,
              min: 1,
              step: '1',
              onChange: (val) => onFieldChange('batchCapacity', val),
            })}
            {renderNumberField({
              id: 'sch-mhe-speed',
              label: tf.mheSpeedMPerMin,
              value: state.mheSpeedMPerMin,
              validation: validations.mheSpeedMPerMin,
              min: 1,
              onChange: (val) => onFieldChange('mheSpeedMPerMin', val),
            })}
            {renderNumberField({
              id: 'sch-traffic-factor',
              label: tf.trafficFactor,
              value: state.trafficFactor,
              validation: validations.trafficFactor,
              min: 1,
              step: '0.05',
              onChange: (val) => onFieldChange('trafficFactor', val),
            })}
          </div>
        )}
      </fieldset>
    </section>
  );
};

export default SchedulingInput;
