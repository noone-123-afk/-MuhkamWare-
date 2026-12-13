import React, { useMemo, useState } from 'react';
import { AlertTriangle, Cpu, RefreshCw, ShieldAlert, Wrench } from 'lucide-react';
import {
  type DesDistributionType,
  type RateTimeUnit,
  runQueueDiscreteEventSimulation,
  solveBalkingRenegingQueue,
  solveCoreQueueSystem,
  solveFinitePopulationQueue,
} from '../utils/queueingSolver';
import { InfoTooltip } from './InfoTooltip';

export interface QueueAdvancedModelsPanelProps {
  baseLambda: number;
  baseMu: number;
  baseC: number;
  baseUnit: RateTimeUnit;
  isAr: boolean;
}

type V2SubModel = 'finite-pop' | 'balking-reneging' | 'des';

export const QueueAdvancedModelsPanel: React.FC<QueueAdvancedModelsPanelProps> = ({
  baseLambda,
  baseMu,
  baseC,
  baseUnit,
  isAr,
}) => {
  const [subModel, setSubModel] = useState<V2SubModel>('finite-pop');

  // 1. Finite Population (M/M/c//N) state
  const [populationN, setPopulationN] = useState<number>(15);
  const [unitFailureRate, setUnitFailureRate] = useState<number>(0.25);
  const [repairRateMu, setRepairRateMu] = useState<number>(Math.max(0.5, baseMu));
  const [techServers, setTechServers] = useState<number>(Math.min(Math.max(1, baseC), 5));

  // 2. Balking & Reneging state
  const [impLambda, setImpLambda] = useState<number>(baseLambda);
  const [impMu, setImpMu] = useState<number>(baseMu);
  const [impC, setImpC] = useState<number>(baseC);
  const [balkThresholdB, setBalkThresholdB] = useState<number>(Math.max(baseC + 8, 12));
  const [balkAlpha, setBalkAlpha] = useState<number>(0.15);
  const [renegeTheta, setRenegeTheta] = useState<number>(0.2);

  // 3. 10,000-Trial DES state
  const [desLambda, setDesLambda] = useState<number>(baseLambda);
  const [desMu, setDesMu] = useState<number>(baseMu);
  const [desC, setDesC] = useState<number>(baseC);
  const [arrivalDist, setArrivalDist] = useState<DesDistributionType>('exponential');
  const [serviceDist, setServiceDist] = useState<DesDistributionType>('lognormal');
  const [serviceCv, setServiceCv] = useState<number>(0.6);
  const [desSeed, setDesSeed] = useState<number>(73191);

  const finiteResult = useMemo(
    () =>
      solveFinitePopulationQueue({
        populationN,
        lambdaPerUnit: unitFailureRate,
        muPerServer: repairRateMu,
        c: techServers,
        baseUnit,
      }),
    [populationN, unitFailureRate, repairRateMu, techServers, baseUnit]
  );

  const balkRenResult = useMemo(
    () =>
      solveBalkingRenegingQueue({
        lambda: impLambda,
        mu: impMu,
        c: impC,
        balkThresholdB,
        balkSensitivityAlpha: balkAlpha,
        renegeRateTheta: renegeTheta,
      }),
    [impLambda, impMu, impC, balkThresholdB, balkAlpha, renegeTheta]
  );

  const desResult = useMemo(
    () =>
      runQueueDiscreteEventSimulation({
        lambda: desLambda,
        mu: desMu,
        c: desC,
        arrivalDist,
        serviceDist,
        serviceCv,
        trials: 10000,
        seed: desSeed,
      }),
    [desLambda, desMu, desC, arrivalDist, serviceDist, serviceCv, desSeed]
  );

  const desMmcRef = useMemo(
    () =>
      solveCoreQueueSystem({
        lambda: desLambda,
        mu: desMu,
        c: desC,
        baseUnit,
      }),
    [desLambda, desMu, desC, baseUnit]
  );

  const unitLabel = baseUnit === 'hour' ? (isAr ? 'ساعة' : 'hr') : isAr ? 'دقيقة' : 'min';

  return (
    <div className="space-y-6">
      {/* Sub-navigation across V2.0 Models */}
      <div className="bg-white border border-[#E3E0D8] p-5 flex flex-wrap items-center justify-between gap-4">
        <div>
          <h2 className="text-lg font-bold text-[#122D4A]">
            {isAr
              ? 'النماذج المتقدمة وهندسة المحاكاة (V2.0 Advanced Queueing Suite)'
              : 'Advanced V2.0 Queueing & Discrete Event Simulation Suite'}
          </h2>
          <p className="text-xs text-[#5A6B7C] mt-0.5">
            {isAr
              ? 'نماذج المصادر المحدودة M/M/c//N، وسلوك تردد وانسحاب العملاء، ومحاكاة الأحداث المنفصلة DES لـ 10,000 عميل.'
              : 'Finite-population machine repair (M/M/c//N), Balking/Reneging customer impatience, and 10,000-arrival G/G/c DES.'}
          </p>
        </div>

        <div className="flex flex-wrap gap-2">
          {(
            [
              {
                id: 'finite-pop',
                ar: 'المجتمع المحدود M/M/c//N',
                en: 'Finite Population (M/M/c//N)',
                icon: Wrench,
              },
              {
                id: 'balking-reneging',
                ar: 'التردد والانسحاب (Balking & Reneging)',
                en: 'Balking & Reneging',
                icon: ShieldAlert,
              },
              {
                id: 'des',
                ar: 'محاكاة DES (10,000 عميل)',
                en: '10,000-Trial DES Simulation',
                icon: Cpu,
              },
            ] as const
          ).map((item) => {
            const Icon = item.icon;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => setSubModel(item.id)}
                className={`inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold border transition-colors ${
                  subModel === item.id
                    ? 'bg-[#122D4A] text-white border-[#122D4A]'
                    : 'bg-[#FAF9F6] text-[#4A5E73] border-[#E3E0D8] hover:border-[#122D4A]'
                }`}
              >
                <Icon className="w-3.5 h-3.5" />
                <span>{isAr ? item.ar : item.en}</span>
              </button>
            );
          })}
        </div>
      </div>

      {/* ======================================================= */}
      {/* 1. FINITE POPULATION MODEL (M/M/c//N) */}
      {/* ======================================================= */}
      {subModel === 'finite-pop' && (
        <div className="space-y-6">
          <section className="bg-white border border-[#E3E0D8] p-6 sm:p-8 space-y-5">
            <div className="flex flex-wrap items-center justify-between gap-2 pb-4 border-b border-[#EFECE4]">
              <div>
                <h3 className="text-base font-bold text-[#122D4A]">
                  {isAr
                    ? 'نموذج المصدر المحدود وصيانة الآلات M/M/c//N'
                    : 'Finite Calling Population & Machine Repair Model (M/M/c//N)'}
                </h3>
                <p className="text-xs text-[#5A6B7C] mt-0.5">
                  {isAr
                    ? 'يُستخدم عندما يكون عدد العملاء أو الآلات في المصنع محدوداً (N)، حيث يتناقص معدل الوصول الفعلي مع تعطل الآلات.'
                    : 'Applied when total machines or callers N is finite—effective arrival rate drops as busy/downed units leave the calling pool.'}
                </p>
              </div>
              <span className="font-mono-num text-xs font-bold px-2.5 py-1 bg-[#F4F2EC] border border-[#E3E0D8] text-[#122D4A]" dir="ltr">
                M/M/{techServers}/{populationN}/{populationN}
              </span>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
              <div>
                <label className="block text-xs font-semibold text-[#122D4A] mb-1">
                  {isAr ? 'حجم المجتمع الكلي (N)' : 'Total Population Size (N)'}
                  <InfoTooltip
                    text={
                      isAr
                        ? 'العدد الإجمالي للآلات أو العملاء المحتملين في النظام (N ≥ c).'
                        : 'Total fleet of machines or customers in the closed calling population (N ≥ c).'
                    }
                  />
                </label>
                <input
                  type="number"
                  min={1}
                  step={1}
                  value={Number.isFinite(populationN) ? populationN : ''}
                  onChange={(e) =>
                    setPopulationN(e.target.value.trim() === '' ? Number.NaN : Math.round(Number(e.target.value)))
                  }
                  className="w-full px-3 py-2 text-sm font-mono-num font-bold text-[#0B5394] bg-[#EEF4FB] border border-[#D3E0EE]"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-[#122D4A] mb-1">
                  {isAr
                    ? `معدل تعطل/طلب الوحدة الواحدة (λ / ${unitLabel})`
                    : `Failure/Arrival Rate per Unit (λ / ${unitLabel})`}
                </label>
                <input
                  type="number"
                  min={0.001}
                  step="any"
                  value={Number.isFinite(unitFailureRate) ? unitFailureRate : ''}
                  onChange={(e) =>
                    setUnitFailureRate(e.target.value.trim() === '' ? Number.NaN : Number(e.target.value))
                  }
                  className="w-full px-3 py-2 text-sm font-mono-num font-bold text-[#0B5394] bg-[#EEF4FB] border border-[#D3E0EE]"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-[#122D4A] mb-1">
                  {isAr
                    ? `معدل إصلاح/خدمة الفني الواحد (μ / ${unitLabel})`
                    : `Repair Rate per Server (μ / ${unitLabel})`}
                </label>
                <input
                  type="number"
                  min={0.001}
                  step="any"
                  value={Number.isFinite(repairRateMu) ? repairRateMu : ''}
                  onChange={(e) =>
                    setRepairRateMu(e.target.value.trim() === '' ? Number.NaN : Number(e.target.value))
                  }
                  className="w-full px-3 py-2 text-sm font-mono-num font-bold text-[#0B5394] bg-[#EEF4FB] border border-[#D3E0EE]"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-[#122D4A] mb-1">
                  {isAr ? 'عدد فنيي الصيانة / الخوادم (c)' : 'Repair Technicians / Servers (c)'}
                </label>
                <input
                  type="number"
                  min={1}
                  step={1}
                  value={Number.isFinite(techServers) ? techServers : ''}
                  onChange={(e) =>
                    setTechServers(e.target.value.trim() === '' ? Number.NaN : Math.round(Number(e.target.value)))
                  }
                  className={`w-full px-3 py-2 text-sm font-mono-num font-bold border ${
                    techServers > populationN || techServers < 1
                      ? 'text-[#C5221F] bg-[#FCE8E6] border-[#C5221F]'
                      : 'text-[#0B5394] bg-[#EEF4FB] border-[#D3E0EE]'
                  }`}
                />
              </div>
            </div>
          </section>

          {!finiteResult.valid ? (
            <div className="bg-[#FCE8E6] border border-[#F2B8B5] p-5 flex items-start gap-3 text-[#C5221F] text-sm">
              <AlertTriangle className="w-5 h-5 shrink-0 mt-0.5" />
              <p className="font-semibold">
                {isAr
                  ? 'تأكد أن N و c أعداد صحيحة موجبة حيث c ≤ N، وأن λ و μ قيم موجبة.'
                  : 'Ensure N and c are positive integers with c ≤ N, and λ, μ > 0.'}
              </p>
            </div>
          ) : (
            <section className="bg-[#F4F5F7] border border-[#E3E0D8] p-6 space-y-5">
              <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3">
                <div className="bg-white border border-[#E3E0D8] p-4">
                  <p className="text-[11px] text-[#5A6B7C]">{isAr ? 'جاهزية الأسطول' : 'Fleet Availability'}</p>
                  <p className="text-xl font-bold font-mono-num text-[#137333] tabular-nums mt-1">
                    {finiteResult.availabilityPct.toFixed(1)}%
                  </p>
                </div>
                <div className="bg-white border border-[#E3E0D8] p-4">
                  <p className="text-[11px] text-[#5A6B7C]">{isAr ? 'متوسط قيد التشغيل' : 'Running Units'}</p>
                  <p className="text-xl font-bold font-mono-num text-[#122D4A] tabular-nums mt-1">
                    {finiteResult.runningUnitsAvg.toFixed(2)} / {populationN}
                  </p>
                </div>
                <div className="bg-white border border-[#E3E0D8] p-4">
                  <p className="text-[11px] text-[#5A6B7C]">{isAr ? 'في الصيانة/الطابور Ls' : 'Downed Units Ls'}</p>
                  <p className="text-xl font-bold font-mono-num text-[#122D4A] tabular-nums mt-1">
                    {finiteResult.Ls.toFixed(3)}
                  </p>
                </div>
                <div className="bg-white border border-[#E3E0D8] p-4">
                  <p className="text-[11px] text-[#5A6B7C]">{isAr ? 'بانتظار فني Lq' : 'Queued Units Lq'}</p>
                  <p className="text-xl font-bold font-mono-num text-[#122D4A] tabular-nums mt-1">
                    {finiteResult.Lq.toFixed(3)}
                  </p>
                </div>
                <div className="bg-white border border-[#E3E0D8] p-4">
                  <p className="text-[11px] text-[#5A6B7C]">{isAr ? `زمن التوقف Ws (${unitLabel})` : `Downtime Ws (${unitLabel})`}</p>
                  <p className="text-xl font-bold font-mono-num text-[#122D4A] tabular-nums mt-1">
                    {finiteResult.Ws.toFixed(3)}
                  </p>
                </div>
                <div className="bg-white border border-[#E3E0D8] p-4">
                  <p className="text-[11px] text-[#5A6B7C]">{isAr ? 'إشغال الفنيين ρ' : 'Tech Utilization ρ'}</p>
                  <p className="text-xl font-bold font-mono-num text-[#0B5394] tabular-nums mt-1">
                    {(finiteResult.rho * 100).toFixed(1)}%
                  </p>
                </div>
              </div>

              <div className="bg-white border border-[#E3E0D8] px-4 py-3 text-xs flex flex-wrap justify-between gap-2 text-[#122D4A]">
                <span>
                  {isAr ? 'احتمال خلو الورشة بالكامل P₀:' : 'Zero-Failed-Units Prob P₀:'}{' '}
                  <strong className="font-mono-num">{(finiteResult.P0 * 100).toFixed(2)}%</strong>
                </span>
                <span>
                  {isAr ? 'معدل الأعطال الفعلي λ_eff:' : 'Effective Arrival Rate λ_eff:'}{' '}
                  <strong className="font-mono-num">
                    {finiteResult.effectiveLambda.toFixed(3)} / {unitLabel}
                  </strong>
                </span>
              </div>
            </section>
          )}
        </div>
      )}

      {/* ======================================================= */}
      {/* 2. BALKING & RENEGING MODEL */}
      {/* ======================================================= */}
      {subModel === 'balking-reneging' && (
        <div className="space-y-6">
          <section className="bg-white border border-[#E3E0D8] p-6 sm:p-8 space-y-5">
            <div className="pb-4 border-b border-[#EFECE4]">
              <h3 className="text-base font-bold text-[#122D4A]">
                {isAr
                  ? 'نموذج تردد وانسحاب العملاء (Balking & Reneging Queue Model)'
                  : 'Customer Impatience Model (Balking & Reneging)'}
              </h3>
              <p className="text-xs text-[#5A6B7C] mt-0.5">
                {isAr
                  ? 'يحسب خسارة الطلب عندما يتردد العميل عن دخول الطابور الطويل (Balking) أو ينسحب بعد الانتظار (Reneging).'
                  : 'Models demand attrition when arriving customers refuse to join a long queue (Balking) or abandon after waiting (Reneging).'}
              </p>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
              <div>
                <label className="block text-xs font-semibold text-[#122D4A] mb-1">
                  {isAr ? `معدل الوصول الأصلي (λ / ${unitLabel})` : `Nominal Arrival Rate (λ / ${unitLabel})`}
                </label>
                <input
                  type="number"
                  min={0.01}
                  step="any"
                  value={Number.isFinite(impLambda) ? impLambda : ''}
                  onChange={(e) => setImpLambda(e.target.value.trim() === '' ? Number.NaN : Number(e.target.value))}
                  className="w-full px-3 py-2 text-sm font-mono-num font-bold text-[#0B5394] bg-[#EEF4FB] border border-[#D3E0EE]"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-[#122D4A] mb-1">
                  {isAr ? `معدل الخدمة لكل خادم (μ / ${unitLabel})` : `Service Rate per Server (μ / ${unitLabel})`}
                </label>
                <input
                  type="number"
                  min={0.01}
                  step="any"
                  value={Number.isFinite(impMu) ? impMu : ''}
                  onChange={(e) => setImpMu(e.target.value.trim() === '' ? Number.NaN : Number(e.target.value))}
                  className="w-full px-3 py-2 text-sm font-mono-num font-bold text-[#0B5394] bg-[#EEF4FB] border border-[#D3E0EE]"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-[#122D4A] mb-1">
                  {isAr ? 'عدد الخوادم (c)' : 'Servers (c)'}
                </label>
                <input
                  type="number"
                  min={1}
                  step={1}
                  value={Number.isFinite(impC) ? impC : ''}
                  onChange={(e) =>
                    setImpC(e.target.value.trim() === '' ? Number.NaN : Math.round(Number(e.target.value)))
                  }
                  className="w-full px-3 py-2 text-sm font-mono-num font-bold text-[#0B5394] bg-[#EEF4FB] border border-[#D3E0EE]"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-[#122D4A] mb-1">
                  {isAr ? 'سقف الازدحام الأقصى B (التردد الكلي)' : 'Hard Balk Cap B (Max System Count)'}
                </label>
                <input
                  type="number"
                  min={Math.max(1, impC)}
                  step={1}
                  value={Number.isFinite(balkThresholdB) ? balkThresholdB : ''}
                  onChange={(e) =>
                    setBalkThresholdB(e.target.value.trim() === '' ? Number.NaN : Math.round(Number(e.target.value)))
                  }
                  className="w-full px-3 py-2 text-sm font-mono-num font-bold text-[#0B5394] bg-[#EEF4FB] border border-[#D3E0EE]"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-[#122D4A] mb-1">
                  {isAr ? 'حساسية التردد الأسي (α ≥ 0)' : 'Balk Sensitivity (α ≥ 0)'}
                  <InfoTooltip
                    text={
                      isAr
                        ? 'احتمال الانضمام عند امتلاء الخوادم يتناقص وفق exp(-α × (طول الطابور+1)). ضع 0 للرفض فقط عند B.'
                        : 'Join probability decays via exp(-α × (queue+1)). Set 0 for hard cap B only.'
                    }
                  />
                </label>
                <input
                  type="number"
                  min={0}
                  step="0.05"
                  value={Number.isFinite(balkAlpha) ? balkAlpha : ''}
                  onChange={(e) => setBalkAlpha(e.target.value.trim() === '' ? Number.NaN : Number(e.target.value))}
                  className="w-full px-3 py-2 text-sm font-mono-num font-bold text-[#0B5394] bg-[#EEF4FB] border border-[#D3E0EE]"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-[#122D4A] mb-1">
                  {isAr ? `معدل الانسحاب θ (لكل منتظر/${unitLabel})` : `Reneging Rate θ (per waiter/${unitLabel})`}
                  <InfoTooltip
                    text={
                      isAr
                        ? 'مقلوب متوسط صبر العميل في الطابور (θ = 1 / زمن الصبر).'
                        : 'Inverse of mean customer patience time while waiting (θ = 1 / mean patience).'
                    }
                  />
                </label>
                <input
                  type="number"
                  min={0}
                  step="0.05"
                  value={Number.isFinite(renegeTheta) ? renegeTheta : ''}
                  onChange={(e) => setRenegeTheta(e.target.value.trim() === '' ? Number.NaN : Number(e.target.value))}
                  className="w-full px-3 py-2 text-sm font-mono-num font-bold text-[#0B5394] bg-[#EEF4FB] border border-[#D3E0EE]"
                />
              </div>
            </div>
          </section>

          {!balkRenResult.valid ? (
            <div className="bg-[#FCE8E6] border border-[#F2B8B5] p-5 text-sm text-[#C5221F] font-semibold">
              {isAr
                ? 'تحقق من القيم: λ > 0، μ > 0، c ≥ 1 صحيح، و B ≥ c.'
                : 'Check inputs: λ > 0, μ > 0, integer c ≥ 1, and B ≥ c.'}
            </div>
          ) : (
            <section className="bg-[#F4F5F7] border border-[#E3E0D8] p-6 space-y-5">
              <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3">
                <div className="bg-white border border-[#E3E0D8] p-4">
                  <p className="text-[11px] text-[#5A6B7C]">{isAr ? 'المخدومون فعلياً' : 'Served Throughput'}</p>
                  <p className="text-xl font-bold font-mono-num text-[#137333] tabular-nums mt-1">
                    {balkRenResult.servedThroughput.toFixed(2)}
                  </p>
                  <p className="text-[10px] text-[#5A6B7C]">/{unitLabel}</p>
                </div>
                <div className="bg-white border border-[#E3E0D8] p-4">
                  <p className="text-[11px] text-[#5A6B7C]">{isAr ? 'نسبة التردد (Balking)' : 'Balking Loss %'}</p>
                  <p className="text-xl font-bold font-mono-num text-[#B45309] tabular-nums mt-1">
                    {balkRenResult.balkPct.toFixed(1)}%
                  </p>
                  <p className="text-[10px] text-[#5A6B7C] font-mono-num">
                    {balkRenResult.balkRate.toFixed(2)}/{unitLabel}
                  </p>
                </div>
                <div className="bg-white border border-[#E3E0D8] p-4">
                  <p className="text-[11px] text-[#5A6B7C]">{isAr ? 'نسبة الانسحاب (Reneging)' : 'Reneging Loss %'}</p>
                  <p className="text-xl font-bold font-mono-num text-[#C5221F] tabular-nums mt-1">
                    {balkRenResult.renegePct.toFixed(1)}%
                  </p>
                  <p className="text-[10px] text-[#5A6B7C] font-mono-num">
                    {balkRenResult.renegeRate.toFixed(2)}/{unitLabel}
                  </p>
                </div>
                <div className="bg-white border border-[#E3E0D8] p-4">
                  <p className="text-[11px] text-[#5A6B7C]">Lq</p>
                  <p className="text-xl font-bold font-mono-num text-[#122D4A] tabular-nums mt-1">
                    {balkRenResult.Lq.toFixed(3)}
                  </p>
                </div>
                <div className="bg-white border border-[#E3E0D8] p-4">
                  <p className="text-[11px] text-[#5A6B7C]">{isAr ? `انتظار Wq (${unitLabel})` : `Wait Wq (${unitLabel})`}</p>
                  <p className="text-xl font-bold font-mono-num text-[#122D4A] tabular-nums mt-1">
                    {balkRenResult.Wq.toFixed(3)}
                  </p>
                </div>
                <div className="bg-white border border-[#E3E0D8] p-4">
                  <p className="text-[11px] text-[#5A6B7C]">{isAr ? 'الإشغال ρ' : 'Utilization ρ'}</p>
                  <p className="text-xl font-bold font-mono-num text-[#0B5394] tabular-nums mt-1">
                    {(balkRenResult.rho * 100).toFixed(1)}%
                  </p>
                </div>
              </div>

              {/* Demand Conversion Split Bar */}
              <div className="bg-white border border-[#E3E0D8] p-4 space-y-2">
                <div className="flex justify-between text-xs font-semibold text-[#122D4A]">
                  <span>{isAr ? 'توزيع الطلب الوارد (Served vs Balked vs Reneged)' : 'Incoming Demand Conversion Split'}</span>
                  <span className="font-mono-num">
                    {((balkRenResult.servedThroughput / impLambda) * 100).toFixed(1)}% {isAr ? 'مكتمل' : 'Retained'}
                  </span>
                </div>
                <div className="h-3.5 bg-[#EFECE4] flex overflow-hidden" dir="ltr">
                  <div
                    className="bg-[#137333]"
                    style={{ width: `${Math.max(0, (balkRenResult.servedThroughput / impLambda) * 100)}%` }}
                    title="Served"
                  />
                  <div
                    className="bg-[#B45309]"
                    style={{ width: `${Math.max(0, balkRenResult.balkPct)}%` }}
                    title="Balked"
                  />
                  <div
                    className="bg-[#C5221F]"
                    style={{ width: `${Math.max(0, balkRenResult.renegePct)}%` }}
                    title="Reneged"
                  />
                </div>
              </div>
            </section>
          )}
        </div>
      )}

      {/* ======================================================= */}
      {/* 3. DISCRETE EVENT SIMULATION (DES — 10,000 TRIALS) */}
      {/* ======================================================= */}
      {subModel === 'des' && (
        <div className="space-y-6">
          <section className="bg-white border border-[#E3E0D8] p-6 sm:p-8 space-y-5">
            <div className="flex flex-wrap items-center justify-between gap-3 pb-4 border-b border-[#EFECE4]">
              <div>
                <h3 className="text-base font-bold text-[#122D4A]">
                  {isAr
                    ? 'محرك محاكاة الأحداث المنفصلة DES (10,000 عميل — G/G/c)'
                    : 'Discrete Event Simulation Engine (10,000 Arrivals — G/G/c)'}
                </h3>
                <p className="text-xs text-[#5A6B7C] mt-0.5">
                  {isAr
                    ? 'يتجاوز قيود التوزيع الأسي عبر محاكاة توزيعات لوغاريتمي-طبيعي وطبيعي ومنتظم وثابت مع مقارنة مباشرة مع M/M/c.'
                    : 'Simulates non-Markovian arrival & service distributions (Log-Normal, Normal, Uniform, Deterministic) side-by-side against analytical M/M/c.'}
                </p>
              </div>
              <button
                type="button"
                onClick={() => setDesSeed((s) => (s * 1664525 + 1013904223) >>> 0)}
                className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold bg-[#122D4A] text-white hover:bg-[#0D2136]"
              >
                <RefreshCw className="w-3.5 h-3.5" />
                <span>{isAr ? 'إعادة تشغيل 10,000 عينة' : 'Re-run 10,000 Arrivals'}</span>
              </button>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-6 gap-4">
              <div>
                <label className="block text-xs font-semibold text-[#122D4A] mb-1">
                  {isAr ? `معدل الوصول λ/${unitLabel}` : `Arrival Rate λ/${unitLabel}`}
                </label>
                <input
                  type="number"
                  min={0.01}
                  step="any"
                  value={Number.isFinite(desLambda) ? desLambda : ''}
                  onChange={(e) => setDesLambda(e.target.value.trim() === '' ? Number.NaN : Number(e.target.value))}
                  className="w-full px-3 py-2 text-sm font-mono-num font-bold text-[#0B5394] bg-[#EEF4FB] border border-[#D3E0EE]"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-[#122D4A] mb-1">
                  {isAr ? `معدل الخدمة μ/${unitLabel}` : `Service Rate μ/${unitLabel}`}
                </label>
                <input
                  type="number"
                  min={0.01}
                  step="any"
                  value={Number.isFinite(desMu) ? desMu : ''}
                  onChange={(e) => setDesMu(e.target.value.trim() === '' ? Number.NaN : Number(e.target.value))}
                  className="w-full px-3 py-2 text-sm font-mono-num font-bold text-[#0B5394] bg-[#EEF4FB] border border-[#D3E0EE]"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-[#122D4A] mb-1">
                  {isAr ? 'الخوادم c' : 'Servers c'}
                </label>
                <input
                  type="number"
                  min={1}
                  step={1}
                  value={Number.isFinite(desC) ? desC : ''}
                  onChange={(e) =>
                    setDesC(e.target.value.trim() === '' ? Number.NaN : Math.round(Number(e.target.value)))
                  }
                  className="w-full px-3 py-2 text-sm font-mono-num font-bold text-[#0B5394] bg-[#EEF4FB] border border-[#D3E0EE]"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-[#122D4A] mb-1">
                  {isAr ? 'توزيع الوصول' : 'Arrival Dist'}
                </label>
                <select
                  value={arrivalDist}
                  onChange={(e) => setArrivalDist(e.target.value as DesDistributionType)}
                  className="w-full px-2.5 py-2 text-xs font-semibold text-[#122D4A] bg-[#FAF9F6] border border-[#D3E0EE]"
                >
                  <option value="exponential">{isAr ? 'أسي (Poisson / M)' : 'Exponential (M)'}</option>
                  <option value="lognormal">{isAr ? 'لوغاريتمي-طبيعي' : 'Log-Normal (G)'}</option>
                  <option value="normal">{isAr ? 'طبيعي (Normal)' : 'Normal (G)'}</option>
                  <option value="uniform">{isAr ? 'منتظم (Uniform)' : 'Uniform (G)'}</option>
                  <option value="deterministic">{isAr ? 'ثابت (D)' : 'Deterministic (D)'}</option>
                </select>
              </div>

              <div>
                <label className="block text-xs font-semibold text-[#122D4A] mb-1">
                  {isAr ? 'توزيع الخدمة' : 'Service Dist'}
                </label>
                <select
                  value={serviceDist}
                  onChange={(e) => setServiceDist(e.target.value as DesDistributionType)}
                  className="w-full px-2.5 py-2 text-xs font-semibold text-[#122D4A] bg-[#FAF9F6] border border-[#D3E0EE]"
                >
                  <option value="exponential">{isAr ? 'أسي (M)' : 'Exponential (M)'}</option>
                  <option value="lognormal">{isAr ? 'لوغاريتمي-طبيعي' : 'Log-Normal (G)'}</option>
                  <option value="normal">{isAr ? 'طبيعي (Normal)' : 'Normal (G)'}</option>
                  <option value="uniform">{isAr ? 'منتظم (Uniform)' : 'Uniform (G)'}</option>
                  <option value="deterministic">{isAr ? 'ثابت (D)' : 'Deterministic (D)'}</option>
                </select>
              </div>

              <div>
                <label className="block text-xs font-semibold text-[#122D4A] mb-1">
                  {isAr ? 'معامل التباين CV' : 'Non-Exp CV (σ/μ)'}
                </label>
                <input
                  type="number"
                  min={0.05}
                  max={2.5}
                  step="0.05"
                  value={Number.isFinite(serviceCv) ? serviceCv : ''}
                  onChange={(e) => setServiceCv(e.target.value.trim() === '' ? 0.5 : Number(e.target.value))}
                  className="w-full px-3 py-2 text-sm font-mono-num font-bold text-[#0B5394] bg-[#EEF4FB] border border-[#D3E0EE]"
                />
              </div>
            </div>
          </section>

          {desLambda >= desC * desMu && (
            <div className="bg-[#FCE8E6] border border-[#F2B8B5] p-4 text-xs text-[#C5221F] font-semibold flex items-center gap-2">
              <AlertTriangle className="w-4 h-4 shrink-0" />
              <span>
                {isAr
                  ? 'تنبيه (ρ ≥ 1): النظام غير مستقر؛ القيم المحاكاة تعبر عن تراكم مستمر خلال عينة 10,000 عميل وليست حالة مستقرة.'
                  : 'Warning (ρ ≥ 1): System is unstable; DES shows transient backlog buildup over 10,000 arrivals.'}
              </span>
            </div>
          )}

          {desResult.valid && (
            <section className="bg-[#F4F5F7] border border-[#E3E0D8] p-6 space-y-5">
              {/* Comparison DES vs Analytical M/M/c */}
              <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
                <div className="lg:col-span-7 bg-white border border-[#E3E0D8] overflow-x-auto">
                  <table className="w-full text-xs border-collapse">
                    <thead>
                      <tr className="bg-[#F4F2EC] border-b border-[#E3E0D8] text-[#122D4A]">
                        <th className="py-2.5 px-3 text-start font-semibold">
                          {isAr ? 'مؤشر الأداء' : 'Metric'}
                        </th>
                        <th className="py-2.5 px-3 text-center font-semibold">
                          {isAr ? 'محاكاة DES (10,000)' : 'DES Simulation (10k)'}
                        </th>
                        <th className="py-2.5 px-3 text-center font-semibold">
                          {isAr ? 'المرجع التحليلي M/M/c' : 'Analytical M/M/c'}
                        </th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-[#EFECE4]">
                      <tr>
                        <td className="py-2.5 px-3 font-semibold text-[#122D4A]">
                          {isAr ? 'نسبة الإشغال ρ' : 'Utilization ρ'}
                        </td>
                        <td className="py-2.5 px-3 text-center font-mono-num font-bold">
                          {(desResult.simRho * 100).toFixed(1)}%
                        </td>
                        <td className="py-2.5 px-3 text-center font-mono-num text-[#5A6B7C]">
                          {desMmcRef.stable ? `${(desMmcRef.rho * 100).toFixed(1)}%` : '≥ 100%'}
                        </td>
                      </tr>
                      <tr>
                        <td className="py-2.5 px-3 font-semibold text-[#122D4A]">
                          {isAr ? 'متوسط الطابور Lq' : 'Avg Queue Length Lq'}
                        </td>
                        <td className="py-2.5 px-3 text-center font-mono-num font-bold text-[#0B5394]">
                          {desResult.simLq.toFixed(3)}
                        </td>
                        <td className="py-2.5 px-3 text-center font-mono-num text-[#5A6B7C]">
                          {desMmcRef.stable ? desMmcRef.Lq.toFixed(3) : '∞'}
                        </td>
                      </tr>
                      <tr>
                        <td className="py-2.5 px-3 font-semibold text-[#122D4A]">
                          {isAr ? 'متوسط النظام Ls' : 'Avg In System Ls'}
                        </td>
                        <td className="py-2.5 px-3 text-center font-mono-num font-bold text-[#0B5394]">
                          {desResult.simLs.toFixed(3)}
                        </td>
                        <td className="py-2.5 px-3 text-center font-mono-num text-[#5A6B7C]">
                          {desMmcRef.stable ? desMmcRef.Ls.toFixed(3) : '∞'}
                        </td>
                      </tr>
                      <tr>
                        <td className="py-2.5 px-3 font-semibold text-[#122D4A]">
                          {isAr ? `متوسط الانتظار Wq (${unitLabel})` : `Mean Wait Wq (${unitLabel})`}
                        </td>
                        <td className="py-2.5 px-3 text-center font-mono-num font-bold text-[#0B5394]">
                          {desResult.simWq.toFixed(4)}
                        </td>
                        <td className="py-2.5 px-3 text-center font-mono-num text-[#5A6B7C]">
                          {desMmcRef.stable ? desMmcRef.Wq.toFixed(4) : '∞'}
                        </td>
                      </tr>
                      <tr>
                        <td className="py-2.5 px-3 font-semibold text-[#122D4A]">
                          {isAr ? 'احتمال الانتظار P(W > 0)' : 'Wait Probability P(W > 0)'}
                        </td>
                        <td className="py-2.5 px-3 text-center font-mono-num font-bold">
                          {desResult.probWaitGtZero.toFixed(1)}%
                        </td>
                        <td className="py-2.5 px-3 text-center font-mono-num text-[#5A6B7C]">
                          {desMmcRef.stable ? `${(desMmcRef.Pw * 100).toFixed(1)}%` : '100%'}
                        </td>
                      </tr>
                      <tr className="bg-[#FAF9F6]">
                        <td className="py-2.5 px-3 font-semibold text-[#122D4A]">
                          {isAr ? `المئين P90 / P95 لزمن الانتظار (${unitLabel})` : `P90 / P95 Wait Tail (${unitLabel})`}
                        </td>
                        <td className="py-2.5 px-3 text-center font-mono-num font-bold text-[#9E7823]" colSpan={2}>
                          P90 = {desResult.p90Wait.toFixed(3)} · P95 = {desResult.p95Wait.toFixed(3)} · Max = {desResult.maxObservedWait.toFixed(2)}
                        </td>
                      </tr>
                    </tbody>
                  </table>
                </div>

                {/* Simulated Wait Histogram */}
                <div className="lg:col-span-5 bg-white border border-[#E3E0D8] p-4 space-y-3">
                  <h4 className="text-xs font-bold text-[#122D4A]">
                    {isAr ? `توزيع أزمنة الانتظار المحاكاة (${unitLabel})` : `Simulated Wait Time Distribution (${unitLabel})`}
                  </h4>
                  <div className="space-y-2.5">
                    {desResult.waitBins.map((bin, idx) => (
                      <div key={idx} className="space-y-1">
                        <div className="flex justify-between text-[11px] font-mono-num">
                          <span className="text-[#122D4A] font-semibold" dir="ltr">
                            {bin.label === '0' ? (isAr ? '0 (فوري)' : '0 (No Wait)') : bin.label}
                          </span>
                          <span className="text-[#5A6B7C] tabular-nums">{bin.pct.toFixed(1)}%</span>
                        </div>
                        <div className="h-2.5 bg-[#EFECE4] overflow-hidden" dir="ltr">
                          <div
                            className={`h-full ${idx === 0 ? 'bg-[#137333]' : 'bg-[#0B5394]'}`}
                            style={{ width: `${Math.min(100, bin.pct)}%` }}
                          />
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            </section>
          )}
        </div>
      )}
    </div>
  );
};

export default QueueAdvancedModelsPanel;
