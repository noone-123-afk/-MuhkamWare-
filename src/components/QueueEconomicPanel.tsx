import React from 'react';
import { CheckCircle2, Coins, TrendingDown } from 'lucide-react';
import {
  type QueueEconomicsResult,
  type RateTimeUnit,
  type WaitingCostBasis,
} from '../utils/queueingSolver';
import { InfoTooltip } from './InfoTooltip';

export interface QueueEconomicPanelProps {
  cw: number;
  cs: number;
  waitingCostPolicy: WaitingCostBasis;
  baseUnit: RateTimeUnit;
  currentC: number;
  economics: QueueEconomicsResult;
  isAr: boolean;
  onChangeCw: (val: number) => void;
  onChangeCs: (val: number) => void;
  onChangePolicy: (policy: WaitingCostBasis) => void;
  onApplyOptimalC?: (cStar: number) => void;
}

export const QueueEconomicPanel: React.FC<QueueEconomicPanelProps> = ({
  cw,
  cs,
  waitingCostPolicy,
  baseUnit,
  currentC,
  economics,
  isAr,
  onChangeCw,
  onChangeCs,
  onChangePolicy,
  onApplyOptimalC,
}) => {
  const unitAr = baseUnit === 'hour' ? 'ساعة' : 'دقيقة';
  const unitEn = baseUnit === 'hour' ? 'hour' : 'min';

  const stableRows = economics.rows.filter((r) => r.stable && Number.isFinite(r.totalExpectedCost));
  const maxCost = Math.max(
    1,
    ...stableRows.slice(0, 12).map((r) => Math.max(r.totalExpectedCost, r.expectedWaitingCost, r.expectedServiceCost))
  );
  const chartRows = stableRows.slice(0, 12);

  return (
    <section className="bg-white border border-[#E3E0D8] p-6 sm:p-8 space-y-6">
      <div className="flex flex-wrap items-start justify-between gap-4 pb-5 border-b border-[#EFECE4]">
        <div className="flex items-start gap-2.5">
          <Coins className="w-5 h-5 text-[#9E7823] shrink-0 mt-0.5" />
          <div>
            <h3 className="text-lg font-bold text-[#122D4A]">
              {isAr
                ? 'محرك التحليل الاقتصادي وتحديد العدد الأمثل للخوادم (c*)'
                : 'Economic Queue Optimization Engine (Optimal Server Count c*)'}
            </h3>
            <p className="text-xs text-[#5A6B7C] mt-0.5">
              {isAr
                ? 'موازنة تكلفة انتظار العملاء E(WC) مقابل تكلفة تشغيل الخوادم E(SC) لإيجاد أقل تكلفة كلية E(TC).'
                : 'Balances expected customer waiting cost E(WC) against server operating cost E(SC) to minimize total cost E(TC).'}
            </p>
          </div>
        </div>
      </div>

      {/* Cost Inputs */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div>
          <label className="block text-xs font-semibold text-[#122D4A] mb-1">
            {isAr
              ? `تكلفة انتظار العميل Cw (لكل عميل/${unitAr})`
              : `Customer Waiting Cost Cw (per ${unitEn})`}
            <InfoTooltip
              text={
                isAr
                  ? 'تكلفة الفرصة البديلة أو الخسارة الناتجة عن بقاء عميل واحد في الانتظار خلال وحدة زمنية واحدة.'
                  : 'Opportunity cost or productivity loss per customer waiting for one base time unit.'
              }
            />
          </label>
          <input
            type="number"
            min={0}
            step="any"
            value={Number.isFinite(cw) ? cw : ''}
            onChange={(e) =>
              onChangeCw(e.target.value.trim() === '' ? Number.NaN : Number(e.target.value))
            }
            className={`w-full px-3 py-2 text-sm font-mono-num font-bold border ${
              !Number.isFinite(cw) || cw < 0
                ? 'text-[#C5221F] bg-[#FCE8E6] border-[#C5221F]'
                : 'text-[#0B5394] bg-[#EEF4FB] border-[#D3E0EE]'
            }`}
          />
        </div>

        <div>
          <label className="block text-xs font-semibold text-[#122D4A] mb-1">
            {isAr
              ? `تكلفة تشغيل الخادم Cs (لكل خادم/${unitAr})`
              : `Server Operating Cost Cs (per server/${unitEn})`}
            <InfoTooltip
              text={
                isAr
                  ? 'الأجر الساعي أو تكلفة تشغيل محطة الخدمة الواحدة خلال وحدة الزمن الموحدة.'
                  : 'Hourly wage or operating expense for running one active server during one time unit.'
              }
            />
          </label>
          <input
            type="number"
            min={0}
            step="any"
            value={Number.isFinite(cs) ? cs : ''}
            onChange={(e) =>
              onChangeCs(e.target.value.trim() === '' ? Number.NaN : Number(e.target.value))
            }
            className={`w-full px-3 py-2 text-sm font-mono-num font-bold border ${
              !Number.isFinite(cs) || cs < 0
                ? 'text-[#C5221F] bg-[#FCE8E6] border-[#C5221F]'
                : 'text-[#0B5394] bg-[#EEF4FB] border-[#D3E0EE]'
            }`}
          />
        </div>

        <div>
          <label className="block text-xs font-semibold text-[#122D4A] mb-1">
            {isAr ? 'أساس حساب تكلفة الانتظار E(WC)' : 'Waiting Cost Basis Policy'}
            <InfoTooltip
              text={
                isAr
                  ? 'يمكن احتساب تكلفة الانتظار على إجمالي العملاء في النظام (Ls) أو على المنتظرين في الطابور فقط (Lq).'
                  : 'Compute expected waiting cost over total customers in system (Ls) or only customers waiting in queue (Lq).'
              }
            />
          </label>
          <div className="grid grid-cols-2 border border-[#D3E0EE] bg-[#FAF9F6]">
            <button
              type="button"
              onClick={() => onChangePolicy('Ls')}
              className={`py-2 px-2 text-xs font-semibold transition-colors ${
                waitingCostPolicy === 'Ls'
                  ? 'bg-[#122D4A] text-white'
                  : 'text-[#4A5E73] hover:text-[#122D4A]'
              }`}
            >
              {isAr ? 'النظام (Cw × Ls)' : 'System (Cw × Ls)'}
            </button>
            <button
              type="button"
              onClick={() => onChangePolicy('Lq')}
              className={`py-2 px-2 text-xs font-semibold transition-colors ${
                waitingCostPolicy === 'Lq'
                  ? 'bg-[#122D4A] text-white'
                  : 'text-[#4A5E73] hover:text-[#122D4A]'
              }`}
            >
              {isAr ? 'الطابور (Cw × Lq)' : 'Queue (Cw × Lq)'}
            </button>
          </div>
        </div>
      </div>

      {/* Exact Economic Recommendation Banner */}
      {economics.valid && economics.optimalC !== null ? (
        <>
          <div className="bg-[#E6F4EA] border border-[#B7DFC3] p-5 flex flex-wrap items-center justify-between gap-4">
            <div className="flex items-start gap-3">
              <CheckCircle2 className="w-5 h-5 text-[#137333] shrink-0 mt-0.5" />
              <div>
                <p className="text-sm sm:text-base font-bold text-[#137333]">
                  {isAr ? economics.recommendationAr : economics.recommendationEn}
                </p>
                <p className="text-xs text-[#2B3E50] mt-1 font-mono-num tabular-nums">
                  {isAr
                    ? `أقل تكلفة إجمالية متوقعة E(TC) = ${economics.minTotalCost.toFixed(2)} / ${unitAr} عند c* = ${economics.optimalC}`
                    : `Minimum Expected Total Cost E(TC) = ${economics.minTotalCost.toFixed(2)} / ${unitEn} at c* = ${economics.optimalC}`}
                </p>
              </div>
            </div>

            {onApplyOptimalC && currentC !== economics.optimalC && (
              <button
                type="button"
                onClick={() => onApplyOptimalC(economics.optimalC!)}
                className="px-4 py-2 text-xs font-semibold bg-[#137333] text-white hover:bg-[#0F5C28] shrink-0"
              >
                {isAr
                  ? `تعيين c = ${economics.optimalC} في المحرك`
                  : `Apply c* = ${economics.optimalC}`}
              </button>
            )}
          </div>

          {/* Cost Tradeoff Chart + Comparison Table */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
            {/* SVG Cost Tradeoff Chart */}
            <div className="lg:col-span-5 bg-[#FAF9F6] border border-[#E3E0D8] p-4" dir="ltr">
              <div className="flex items-center justify-between mb-3">
                <span className="text-xs font-bold text-[#122D4A] flex items-center gap-1.5">
                  <TrendingDown className="w-3.5 h-3.5 text-[#137333]" />
                  <span>{isAr ? 'منحنى موازنة التكلفة (Cost Tradeoff)' : 'Economic Cost Tradeoff Curve'}</span>
                </span>
              </div>

              {chartRows.length >= 2 ? (
                <svg viewBox="0 0 420 220" className="w-full h-52 overflow-visible">
                  {[0.25, 0.5, 0.75, 1].map((f) => {
                    const y = 180 - f * 148;
                    return (
                      <g key={f}>
                        <line x1={46} y1={y} x2={400} y2={y} stroke="#E3E0D8" strokeDasharray="3 3" />
                        <text x={40} y={y + 3} textAnchor="end" fontSize="9" fill="#5A6B7C">
                          {(maxCost * f).toFixed(0)}
                        </text>
                      </g>
                    );
                  })}
                  <line x1={46} y1={180} x2={400} y2={180} stroke="#122D4A" strokeWidth="1.2" />
                  <line x1={46} y1={24} x2={46} y2={180} stroke="#122D4A" strokeWidth="1.2" />

                  {/* E(WC) Waiting Cost Line */}
                  <path
                    d={chartRows
                      .map((r, i) => {
                        const x = 46 + (i / (chartRows.length - 1)) * 340;
                        const y = 180 - (r.expectedWaitingCost / maxCost) * 148;
                        return `${i === 0 ? 'M' : 'L'} ${x.toFixed(1)} ${y.toFixed(1)}`;
                      })
                      .join(' ')}
                    fill="none"
                    stroke="#B45309"
                    strokeWidth="2"
                    strokeDasharray="4 3"
                  />

                  {/* E(SC) Service Cost Line */}
                  <path
                    d={chartRows
                      .map((r, i) => {
                        const x = 46 + (i / (chartRows.length - 1)) * 340;
                        const y = 180 - (r.expectedServiceCost / maxCost) * 148;
                        return `${i === 0 ? 'M' : 'L'} ${x.toFixed(1)} ${y.toFixed(1)}`;
                      })
                      .join(' ')}
                    fill="none"
                    stroke="#64748B"
                    strokeWidth="2"
                    strokeDasharray="2 2"
                  />

                  {/* E(TC) Total Cost Line */}
                  <path
                    d={chartRows
                      .map((r, i) => {
                        const x = 46 + (i / (chartRows.length - 1)) * 340;
                        const y = 180 - (r.totalExpectedCost / maxCost) * 148;
                        return `${i === 0 ? 'M' : 'L'} ${x.toFixed(1)} ${y.toFixed(1)}`;
                      })
                      .join(' ')}
                    fill="none"
                    stroke="#122D4A"
                    strokeWidth="2.8"
                  />

                  {/* Data Nodes & X Labels */}
                  {chartRows.map((r, i) => {
                    const x = 46 + (i / (chartRows.length - 1)) * 340;
                    const y = 180 - (r.totalExpectedCost / maxCost) * 148;
                    return (
                      <g key={r.c}>
                        <circle
                          cx={x}
                          cy={y}
                          r={r.isOptimal ? 6 : 3.5}
                          fill={r.isOptimal ? '#137333' : '#122D4A'}
                          stroke="#FFFFFF"
                          strokeWidth="1.5"
                        />
                        <text x={x} y={196} textAnchor="middle" fontSize="9.5" fill="#122D4A" fontWeight={r.isOptimal ? '700' : '400'}>
                          {r.c}
                        </text>
                      </g>
                    );
                  })}

                  <text x={220} y={214} textAnchor="middle" fontSize="9.5" fill="#4A5E73">
                    {isAr ? 'عدد الخوادم (c)' : 'Number of Servers (c)'}
                  </text>
                </svg>
              ) : (
                <p className="text-xs text-[#5A6B7C] py-8 text-center">
                  {isAr ? 'عدد نقاط الاستقرار غير كافٍ للرسم.' : 'Insufficient stable points for chart.'}
                </p>
              )}

              <div className="flex flex-wrap items-center justify-center gap-4 text-[11px] pt-2 border-t border-[#E3E0D8]">
                <span className="flex items-center gap-1.5 text-[#122D4A] font-semibold">
                  <span className="w-3 h-0.5 bg-[#122D4A] inline-block" /> E(TC)
                </span>
                <span className="flex items-center gap-1.5 text-[#B45309] font-semibold">
                  <span className="w-3 h-0.5 bg-[#B45309] inline-block" /> E(WC)
                </span>
                <span className="flex items-center gap-1.5 text-[#64748B] font-semibold">
                  <span className="w-3 h-0.5 bg-[#64748B] inline-block" /> E(SC)
                </span>
                <span className="flex items-center gap-1.5 text-[#137333] font-bold">
                  <span className="w-2.5 h-2.5 rounded-full bg-[#137333] inline-block" /> c* = {economics.optimalC}
                </span>
              </div>
            </div>

            {/* Economic Matrix Table */}
            <div className="lg:col-span-7 overflow-x-auto border border-[#E3E0D8]">
              <table className="w-full text-xs border-collapse">
                <thead>
                  <tr className="bg-[#F4F2EC] border-b border-[#E3E0D8] text-[#122D4A]">
                    <th className="py-2.5 px-3 text-center font-semibold">c</th>
                    <th className="py-2.5 px-3 text-center font-semibold">ρ</th>
                    <th className="py-2.5 px-3 text-center font-semibold">
                      {waitingCostPolicy === 'Ls' ? 'Ls' : 'Lq'}
                    </th>
                    <th className="py-2.5 px-3 text-center font-semibold">
                      {isAr ? 'تكلفة الانتظار E(WC)' : 'Wait Cost E(WC)'}
                    </th>
                    <th className="py-2.5 px-3 text-center font-semibold">
                      {isAr ? 'تكلفة الخدمة E(SC)' : 'Server Cost E(SC)'}
                    </th>
                    <th className="py-2.5 px-3 text-center font-semibold">
                      {isAr ? 'التكلفة الكلية E(TC)' : 'Total Cost E(TC)'}
                    </th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#EFECE4]">
                  {economics.rows.slice(0, 14).map((row) => (
                    <tr
                      key={row.c}
                      className={
                        !row.stable
                          ? 'bg-[#FCE8E6]/60 text-[#C5221F]'
                          : row.isOptimal
                          ? 'bg-[#E6F4EA] font-bold text-[#137333]'
                          : 'hover:bg-[#FAF9F6]'
                      }
                    >
                      <td className="py-2 px-3 text-center font-mono-num font-bold tabular-nums">
                        {row.c} {row.isOptimal ? '★' : ''}
                      </td>
                      <td className="py-2 px-3 text-center font-mono-num tabular-nums">
                        {(row.rho * 100).toFixed(1)}%
                      </td>
                      <td className="py-2 px-3 text-center font-mono-num tabular-nums">
                        {!row.stable
                          ? '∞'
                          : (waitingCostPolicy === 'Ls' ? row.Ls : row.Lq).toFixed(3)}
                      </td>
                      <td className="py-2 px-3 text-center font-mono-num tabular-nums">
                        {!row.stable ? '∞' : row.expectedWaitingCost.toFixed(2)}
                      </td>
                      <td className="py-2 px-3 text-center font-mono-num tabular-nums">
                        {row.expectedServiceCost.toFixed(2)}
                      </td>
                      <td className="py-2 px-3 text-center font-mono-num tabular-nums">
                        {!row.stable ? (isAr ? 'غير مستقر' : 'Unstable') : row.totalExpectedCost.toFixed(2)}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </>
      ) : (
        <div className="bg-[#FCE8E6] border border-[#F2B8B5] p-4 text-xs text-[#C5221F] font-semibold">
          {isAr
            ? 'أدخل قيماً غير سالبة للتكاليف Cw ≥ 0 و Cs ≥ 0 لعرض منحنى الموازنة الاقتصادية.'
            : 'Enter valid non-negative costs Cw ≥ 0 and Cs ≥ 0 to compute optimal c*.'}
        </div>
      )}
    </section>
  );
};

export default QueueEconomicPanel;
