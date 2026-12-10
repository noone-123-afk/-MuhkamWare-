import React, { useMemo, useState } from 'react';
import {
  AlertTriangle,
  Layers,
  Plus,
  RotateCcw,
  Trash2,
} from 'lucide-react';
import { useLanguage } from '../contexts/LanguageContext';
import {
  DEFAULT_LINE_BALANCE_INPUT,
  solveLineBalancing,
  type LineTaskInput,
} from '../utils/lineBalancingSolver';
import type { TimeUnit } from '../utils/chkEngine';
import { ChkSheetPanel } from './ChkSheetPanel';
import {
  MethodologyTransparencyButton,
  VVCertificateStrip,
} from './MethodologyTransparencyButton';
import { AuditReportExportButton } from './AuditReportExportButton';

export const AssemblyLineBalancingView: React.FC = () => {
  const { lang } = useLanguage();
  const isAr = lang === 'ar';

  const [availableTime, setAvailableTime] = useState<number>(
    DEFAULT_LINE_BALANCE_INPUT.availableTime
  );
  const [timeUnit, setTimeUnit] = useState<TimeUnit>(
    DEFAULT_LINE_BALANCE_INPUT.timeUnit
  );
  const [dailyDemand, setDailyDemand] = useState<number>(
    DEFAULT_LINE_BALANCE_INPUT.dailyDemand
  );
  const [tasks, setTasks] = useState<LineTaskInput[]>(
    DEFAULT_LINE_BALANCE_INPUT.tasks
  );

  const result = useMemo(
    () =>
      solveLineBalancing({
        availableTime,
        timeUnit,
        dailyDemand,
        tasks,
      }),
    [availableTime, timeUnit, dailyDemand, tasks]
  );

  const handleReset = () => {
    setAvailableTime(DEFAULT_LINE_BALANCE_INPUT.availableTime);
    setTimeUnit(DEFAULT_LINE_BALANCE_INPUT.timeUnit);
    setDailyDemand(DEFAULT_LINE_BALANCE_INPUT.dailyDemand);
    setTasks(DEFAULT_LINE_BALANCE_INPUT.tasks);
  };

  const handleAddTask = () => {
    const nextCode = String.fromCharCode(65 + Math.min(25, tasks.length));
    const prevId = tasks.length > 0 ? tasks[tasks.length - 1].id : '';
    setTasks((prev) => [
      ...prev,
      {
        id: tasks.some((t) => t.id === nextCode) ? `T${tasks.length + 1}` : nextCode,
        nameAr: `مهمة إنتاجية ${tasks.length + 1}`,
        nameEn: `Production Task ${tasks.length + 1}`,
        time: timeUnit === 'hr' ? 0.05 : 3,
        predecessors: prevId ? [prevId] : [],
      },
    ]);
  };

  const handleDeleteTask = (idx: number) => {
    if (tasks.length <= 1) return;
    setTasks((prev) => prev.filter((_, i) => i !== idx));
  };

  // Compute topological layers for clean SVG precedence diagram
  const precedenceLayers = useMemo(() => {
    const idSet = new Set(tasks.map((t) => t.id.trim().toUpperCase()));
    const depthMap = new Map<string, number>();
    tasks.forEach((t) => depthMap.set(t.id.trim().toUpperCase(), 0));

    for (let pass = 0; pass < tasks.length; pass++) {
      for (const task of tasks) {
        const cur = task.id.trim().toUpperCase();
        let maxPredDepth = -1;
        for (const p of task.predecessors) {
          const pid = p.trim().toUpperCase();
          if (idSet.has(pid) && pid !== cur) {
            maxPredDepth = Math.max(maxPredDepth, depthMap.get(pid) ?? 0);
          }
        }
        if (maxPredDepth >= 0) {
          depthMap.set(cur, Math.max(depthMap.get(cur) ?? 0, maxPredDepth + 1));
        }
      }
    }

    const maxLayer = Math.max(0, ...Array.from(depthMap.values()));
    const columns: Array<Array<{ id: string; time: number; preds: string[] }>> =
      Array.from({ length: maxLayer + 1 }, () => []);

    tasks.forEach((t) => {
      const cid = t.id.trim().toUpperCase();
      const layer = depthMap.get(cid) ?? 0;
      columns[layer].push({
        id: cid,
        time: Number.isFinite(t.time) ? t.time : 0,
        preds: t.predecessors.map((p) => p.trim().toUpperCase()).filter((p) => idSet.has(p) && p !== cid),
      });
    });

    const svgW = Math.max(580, (maxLayer + 1) * 140 + 60);
    const maxRows = Math.max(1, ...columns.map((c) => c.length));
    const svgH = Math.max(200, maxRows * 74 + 40);
    const coords = new Map<string, { x: number; y: number }>();

    columns.forEach((col, cIdx) => {
      const x = 65 + cIdx * 135;
      const stepY = svgH / (col.length + 1);
      col.forEach((node, rIdx) => {
        coords.set(node.id, { x, y: (rIdx + 1) * stepY });
      });
    });

    const stationLookup = new Map<string, number>();
    result.stations.forEach((st) => {
      st.tasks.forEach((stTask) => stationLookup.set(stTask.id, st.stationNumber));
    });

    return { columns, coords, svgW, svgH, stationLookup };
  }, [tasks, result.stations]);

  return (
    <div className="bg-white border border-[#E3E0D8] p-6 sm:p-8 space-y-7">
      {/* Header + Methodology + PDF Export */}
      <div className="flex flex-col lg:flex-row lg:items-start justify-between gap-4 pb-5 border-b border-[#EFECE4]">
        <div className="space-y-1.5">
          <div className="flex items-center gap-2 text-xs font-semibold text-[#9E7823]">
            <Layers className="w-4 h-4" />
            <span>
              {isAr
                ? '2.2 موازنة خط التجميع (Assembly Line Balancing · RPW)'
                : '2.2 Assembly Line Balancing Studio (RPW Method)'}
            </span>
          </div>
          <h3 className="text-xl font-bold text-[#122D4A]">
            {isAr
              ? 'أداة موازنة خط التجميع وتوزيع محطات العمل'
              : 'Assembly Line Balancing & Workstation Allocation'}
          </h3>
          <p className="text-xs text-[#5A6B7C] max-w-[66ch]">
            {isAr
              ? 'احسب زمن الإيقاع (Takt Time)، الحد الأدنى النظري للمحطات، كفاءة الخط، وزمن الفراغ مع التحقق من أسبقية المهام (CHK-06) واتساق الوحدات (CHK-04).'
              : 'Compute Takt Time, theoretical minimum stations, line efficiency, and idle time per station with DAG precedence verification (CHK-06).'}
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2 shrink-0">
          <MethodologyTransparencyButton toolId="line-balancing" variant="compact" />
          <AuditReportExportButton
            variant="compact"
            toolName={
              isAr
                ? 'أداة موازنة خط التجميع (Assembly Line Balancing)'
                : 'Assembly Line Balancing (RPW)'
            }
            fileName="line-balancing-audit"
            isValid={result.valid}
            mandatoryValues={[
              availableTime,
              dailyDemand,
              ...tasks.map((t) => t.time),
            ]}
            inputs={[
              {
                label: isAr ? 'الوقت المتاح يومياً' : 'Available Daily Time',
                value: `${availableTime} ${timeUnit === 'hr' ? (isAr ? 'ساعة' : 'hr') : isAr ? 'دقيقة' : 'min'}`,
              },
              { label: isAr ? 'الطلب اليومي' : 'Daily Demand', value: `${dailyDemand} ${isAr ? 'وحدة' : 'units'}` },
              ...tasks.map((t) => ({
                label: `${t.id}: ${isAr ? t.nameAr : t.nameEn}`,
                value: `${t.time} ${timeUnit} (Pred: ${t.predecessors.join(', ') || '—'})`,
              })),
            ]}
            equations={[
              {
                name: 'Takt Time',
                formula: 'Takt Time = Available Production Time / Daily Demand',
              },
              {
                name: 'Theoretical Minimum Stations (N_min)',
                formula: 'N_min = ceil( Σt / Takt Time )',
              },
              {
                name: 'Line Efficiency (%)',
                formula: 'Line Efficiency = ( Σt / (N_actual × Takt Time) ) × 100',
              },
            ]}
            results={
              result.valid
                ? [
                    { label: 'Takt Time', value: `${result.taktTimeMin} min/unit` },
                    { label: isAr ? 'الحد الأدنى النظري N_min' : 'Theoretical Min Stations', value: `${result.theoreticalMinStations} (${result.theoreticalMinStationsExact})` },
                    { label: isAr ? 'عدد المحطات الفعلي N_actual' : 'Actual Stations', value: `${result.actualStations}` },
                    { label: isAr ? 'كفاءة الخط (%)' : 'Line Efficiency', value: `${result.lineEfficiencyPct}%` },
                    { label: isAr ? 'إجمالي زمن الفراغ' : 'Total Idle Time', value: `${result.totalIdleTimeMin} min/cycle` },
                  ]
                : []
            }
            interpretation={
              result.valid
                ? isAr
                  ? `تم توزيع ${tasks.length} مهام على ${result.actualStations} محطات عمل بزمن إيقاع ${result.taktTimeMin} د/وحدة وكفاءة خط ${result.lineEfficiencyPct}%.`
                  : `${tasks.length} tasks balanced into ${result.actualStations} stations at Takt Time ${result.taktTimeMin} min/unit (${result.lineEfficiencyPct}% efficiency).`
                : isAr
                ? 'المدخلات غير مكتملة أو تتعارض مع قيود الأسبقية.'
                : 'Inputs invalid or precedence conflict.'
            }
          />
          <button
            type="button"
            onClick={handleReset}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold bg-[#FAF9F6] border border-[#E3E0D8] hover:border-[#122D4A] text-[#122D4A]"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            <span>{isAr ? 'مثال معياري' : 'Benchmark Preset'}</span>
          </button>
        </div>
      </div>

      <VVCertificateStrip toolId="line-balancing" />

      {/* 1. INPUT PANEL */}
      <section className="space-y-4">
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <div className="bg-[#FAF9F6] border border-[#E3E0D8] p-4">
            <label className="block text-xs font-bold text-[#122D4A] mb-1.5">
              {isAr ? 'وقت الإنتاج المتاح يومياً' : 'Daily Available Production Time'}
            </label>
            <input
              type="number"
              min={0.1}
              step="any"
              value={Number.isFinite(availableTime) ? availableTime : ''}
              onChange={(e) =>
                setAvailableTime(
                  e.target.value.trim() === '' ? Number.NaN : Number(e.target.value)
                )
              }
              className={`w-full px-3 py-2 text-sm font-mono-num font-bold border ${
                !Number.isFinite(availableTime) || availableTime <= 0
                  ? 'text-[#C5221F] bg-[#FCE8E6] border-[#C5221F]'
                  : 'text-[#0B5394] bg-[#EEF4FB] border-[#D3E0EE]'
              }`}
            />
          </div>

          <div className="bg-[#FAF9F6] border border-[#E3E0D8] p-4">
            <label className="block text-xs font-bold text-[#122D4A] mb-1.5">
              {isAr ? 'وحدة الزمن (CHK-04)' : 'Time Unit (CHK-04 Auto-Normalize)'}
            </label>
            <select
              value={timeUnit}
              onChange={(e) => setTimeUnit(e.target.value as TimeUnit)}
              className="w-full px-3 py-2 text-sm font-semibold text-[#0B5394] bg-[#EEF4FB] border border-[#D3E0EE]"
            >
              <option value="min">{isAr ? 'دقائق (Minutes)' : 'Minutes (min)'}</option>
              <option value="hr">{isAr ? 'ساعات (Hours → تحويل تلقائي لدقائق)' : 'Hours (hr → Auto-convert to min)'}</option>
            </select>
          </div>

          <div className="bg-[#FAF9F6] border border-[#E3E0D8] p-4">
            <label className="block text-xs font-bold text-[#122D4A] mb-1.5">
              {isAr ? 'الطلب اليومي المستهدف (وحدة/يوم)' : 'Target Daily Demand (units/day)'}
            </label>
            <input
              type="number"
              min={1}
              step="1"
              value={Number.isFinite(dailyDemand) ? dailyDemand : ''}
              onChange={(e) =>
                setDailyDemand(
                  e.target.value.trim() === '' ? Number.NaN : Number(e.target.value)
                )
              }
              className={`w-full px-3 py-2 text-sm font-mono-num font-bold border ${
                !Number.isFinite(dailyDemand) || dailyDemand <= 0
                  ? 'text-[#C5221F] bg-[#FCE8E6] border-[#C5221F]'
                  : 'text-[#0B5394] bg-[#EEF4FB] border-[#D3E0EE]'
              }`}
            />
          </div>
        </div>

        {/* Task List Table */}
        <div className="border border-[#E3E0D8] overflow-hidden">
          <div className="bg-[#F4F2EC] px-4 py-3 border-b border-[#E3E0D8] flex flex-wrap items-center justify-between gap-2">
            <span className="text-xs font-bold text-[#122D4A]">
              {isAr
                ? `جدول المهام والأزمنة وعلاقات الأسبقية (${tasks.length} مهام)`
                : `Tasks, Durations & Precedence Table (${tasks.length} tasks)`}
            </span>
            <button
              type="button"
              onClick={handleAddTask}
              className="inline-flex items-center gap-1 px-3 py-1.5 text-xs font-semibold bg-[#122D4A] text-white hover:bg-[#0D2136]"
            >
              <Plus className="w-3.5 h-3.5" />
              <span>{isAr ? 'إضافة مهمة' : 'Add Task'}</span>
            </button>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-xs sm:text-sm border-collapse min-w-[660px]">
              <thead>
                <tr className="bg-[#FAF9F6] border-b border-[#E3E0D8] text-[#122D4A]">
                  <th className="py-2.5 px-3 text-center font-semibold w-20">
                    {isAr ? 'الرمز' : 'ID'}
                  </th>
                  <th className="py-2.5 px-3 text-start font-semibold">
                    {isAr ? 'وصف المهمة' : 'Task Description'}
                  </th>
                  <th className="py-2.5 px-3 text-center font-semibold w-36">
                    {isAr
                      ? `الزمن (${timeUnit === 'hr' ? 'ساعة' : 'دقيقة'})`
                      : `Time (${timeUnit})`}
                  </th>
                  <th className="py-2.5 px-3 text-center font-semibold w-44">
                    {isAr ? 'المهام السابقة (مثال: A, B)' : 'Predecessors (e.g. A, B)'}
                  </th>
                  <th className="py-2.5 px-3 text-center font-semibold w-16">
                    {isAr ? 'حذف' : 'Del'}
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#EFECE4]">
                {tasks.map((task, idx) => (
                  <tr key={idx}>
                    <td className="p-2">
                      <input
                        type="text"
                        value={task.id}
                        onChange={(e) => {
                          const val = e.target.value;
                          setTasks((prev) =>
                            prev.map((t, i) => (i === idx ? { ...t, id: val } : t))
                          );
                        }}
                        className="w-full py-1.5 px-2 text-center font-mono-num font-bold text-[#122D4A] bg-[#FAF9F6] border border-[#E3E0D8]"
                      />
                    </td>
                    <td className="p-2">
                      <input
                        type="text"
                        value={isAr ? task.nameAr : task.nameEn}
                        onChange={(e) => {
                          const val = e.target.value;
                          setTasks((prev) =>
                            prev.map((t, i) =>
                              i === idx
                                ? isAr
                                  ? { ...t, nameAr: val }
                                  : { ...t, nameEn: val }
                                : t
                            )
                          );
                        }}
                        className="w-full py-1.5 px-2.5 text-[#122D4A] bg-white border border-[#E3E0D8]"
                      />
                    </td>
                    <td className="p-2">
                      <input
                        type="number"
                        min={0.01}
                        step="any"
                        value={Number.isFinite(task.time) ? task.time : ''}
                        onChange={(e) => {
                          const raw = e.target.value;
                          const num = raw.trim() === '' ? Number.NaN : Number(raw);
                          setTasks((prev) =>
                            prev.map((t, i) => (i === idx ? { ...t, time: num } : t))
                          );
                        }}
                        className={`w-full py-1.5 px-2 text-center font-mono-num font-bold border ${
                          !Number.isFinite(task.time) || task.time <= 0
                            ? 'text-[#C5221F] bg-[#FCE8E6] border-[#C5221F]'
                            : 'text-[#0B5394] bg-[#EEF4FB] border-[#D3E0EE]'
                        }`}
                      />
                    </td>
                    <td className="p-2">
                      <input
                        type="text"
                        dir="ltr"
                        placeholder="—"
                        value={task.predecessors.join(', ')}
                        onChange={(e) => {
                          const preds = e.target.value
                            .split(/[,،\s]+/)
                            .map((s) => s.trim())
                            .filter(Boolean);
                          setTasks((prev) =>
                            prev.map((t, i) =>
                              i === idx ? { ...t, predecessors: preds } : t
                            )
                          );
                        }}
                        className="w-full py-1.5 px-2 text-center font-mono-num text-[#122D4A] bg-[#FAF9F6] border border-[#E3E0D8]"
                      />
                    </td>
                    <td className="p-2 text-center">
                      <button
                        type="button"
                        disabled={tasks.length <= 1}
                        onClick={() => handleDeleteTask(idx)}
                        className="p-1.5 text-[#C5221F] hover:bg-[#FCE8E6] disabled:opacity-35"
                        aria-label={isAr ? 'حذف المهمة' : 'Delete task'}
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </section>

      {/* 2. DOCUMENTED CHK SELF-CHECK SHEET */}
      <ChkSheetPanel report={result.chkReport} />

      {/* 3. OUTPUT DASHBOARD */}
      {!result.valid ? (
        <div
          role="alert"
          className="bg-[#FCE8E6] border border-[#F2B8B5] p-5 flex items-start gap-3 text-[#C5221F]"
        >
          <AlertTriangle className="w-5 h-5 shrink-0 mt-0.5" />
          <div className="text-sm">
            <p className="font-bold">
              {isAr ? result.errorMessageAr : result.errorMessageEn}
            </p>
          </div>
        </div>
      ) : (
        <div className="space-y-6">
          {/* KPI Strip */}
          <div className="grid grid-cols-2 lg:grid-cols-5 gap-3">
            <div className="bg-[#FAF9F6] border border-[#E3E0D8] p-4">
              <p className="text-[11px] text-[#5A6B7C] mb-1">
                {isAr ? 'زمن الإيقاع (Takt Time)' : 'Takt Time'}
              </p>
              <p className="text-xl font-bold font-mono-num text-[#122D4A]" dir="ltr">
                {result.taktTimeMin} min
              </p>
              <p className="text-[10px] text-[#5A6B7C] mt-1">
                {isAr ? 'متاح ÷ الطلب' : 'Available ÷ Demand'}
              </p>
            </div>

            <div className="bg-[#FAF9F6] border border-[#E3E0D8] p-4">
              <p className="text-[11px] text-[#5A6B7C] mb-1">
                {isAr ? 'الحد النظري (N_min)' : 'Theoretical Min (N_min)'}
              </p>
              <p className="text-xl font-bold font-mono-num text-[#122D4A]" dir="ltr">
                {result.theoreticalMinStations} ({result.theoreticalMinStationsExact})
              </p>
              <p className="text-[10px] text-[#5A6B7C] mt-1">
                {isAr ? `Σt = ${result.totalTaskTimeMin} د` : `Σt = ${result.totalTaskTimeMin} min`}
              </p>
            </div>

            <div className="bg-[#FFF8E1] border border-[#E6C770] p-4">
              <p className="text-[11px] text-[#7A5B11] mb-1">
                {isAr ? 'المحطات الفعلية (N_actual)' : 'Actual Stations'}
              </p>
              <p className="text-xl font-bold font-mono-num text-[#122D4A]" dir="ltr">
                {result.actualStations}
              </p>
              <p className="text-[10px] text-[#7A5B11] mt-1">
                {isAr ? 'موزعة بخوارزمية RPW' : 'RPW Heuristic'}
              </p>
            </div>

            <div className="bg-[#E6F4EA] border border-[#B7DFC3] p-4">
              <p className="text-[11px] text-[#137333] mb-1">
                {isAr ? 'كفاءة خط التجميع' : 'Line Efficiency'}
              </p>
              <p className="text-xl font-bold font-mono-num text-[#137333]" dir="ltr">
                {result.lineEfficiencyPct}%
              </p>
              <p className="text-[10px] text-[#137333] mt-1">
                {isAr ? `فاقد التوازن ${result.balanceDelayPct}%` : `Balance Delay ${result.balanceDelayPct}%`}
              </p>
            </div>

            <div className="bg-[#FAF9F6] border border-[#E3E0D8] p-4">
              <p className="text-[11px] text-[#5A6B7C] mb-1">
                {isAr ? 'إجمالي زمن الفراغ' : 'Total Idle Time'}
              </p>
              <p className="text-xl font-bold font-mono-num text-[#122D4A]" dir="ltr">
                {result.totalIdleTimeMin} min
              </p>
              <p className="text-[10px] text-[#5A6B7C] mt-1">
                {isAr ? 'لكل دورة إنتاج' : 'Per Cycle'}
              </p>
            </div>
          </div>

          {/* Precedence Diagram (SVG) + Station Load Bars */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
            <div className="lg:col-span-7 border border-[#E3E0D8] bg-[#FCFCFA] p-4 space-y-3 overflow-x-auto">
              <h4 className="text-xs font-bold text-[#122D4A]">
                {isAr
                  ? 'مخطط الأسبقية الهندسي (Precedence Diagram)'
                  : 'Precedence Network Diagram'}
              </h4>
              <svg
                viewBox={`0 0 ${precedenceLayers.svgW} ${precedenceLayers.svgH}`}
                className="w-full min-w-[520px] block"
                style={{ direction: 'ltr' }}
                role="img"
                aria-label={isAr ? 'مخطط الأسبقية للمهام' : 'Precedence Diagram'}
              >
                <defs>
                  <marker
                    id="alb-arrow"
                    markerWidth="8"
                    markerHeight="8"
                    refX="18"
                    refY="4"
                    orient="auto"
                  >
                    <path d="M0,1 L7,4 L0,7 Z" fill="#64748B" />
                  </marker>
                </defs>

                {precedenceLayers.columns.flat().map((node) =>
                  node.preds.map((pid) => {
                    const from = precedenceLayers.coords.get(pid);
                    const to = precedenceLayers.coords.get(node.id);
                    if (!from || !to) return null;
                    return (
                      <line
                        key={`${pid}-${node.id}`}
                        x1={from.x}
                        y1={from.y}
                        x2={to.x}
                        y2={to.y}
                        stroke="#94A3B8"
                        strokeWidth={1.8}
                        markerEnd="url(#alb-arrow)"
                      />
                    );
                  })
                )}

                {precedenceLayers.columns.flat().map((node) => {
                  const pos = precedenceLayers.coords.get(node.id);
                  if (!pos) return null;
                  const stNo = precedenceLayers.stationLookup.get(node.id);
                  return (
                    <g key={node.id}>
                      <circle
                        cx={pos.x}
                        cy={pos.y}
                        r={21}
                        fill="#FFFFFF"
                        stroke="#122D4A"
                        strokeWidth={2}
                      />
                      <text
                        x={pos.x}
                        y={pos.y - 2}
                        textAnchor="middle"
                        fontSize="12"
                        fontFamily="monospace"
                        fontWeight="700"
                        fill="#122D4A"
                      >
                        {node.id}
                      </text>
                      <text
                        x={pos.x}
                        y={pos.y + 11}
                        textAnchor="middle"
                        fontSize="9.5"
                        fontFamily="monospace"
                        fill="#0B5394"
                      >
                        {node.time}
                      </text>
                      {stNo && (
                        <text
                          x={pos.x}
                          y={pos.y + 33}
                          textAnchor="middle"
                          fontSize="9.5"
                          fontFamily="monospace"
                          fontWeight="700"
                          fill="#137333"
                        >
                          S{stNo}
                        </text>
                      )}
                    </g>
                  );
                })}
              </svg>
            </div>

            <div className="lg:col-span-5 border border-[#E3E0D8] bg-[#FAF9F6] p-4 space-y-3">
              <h4 className="text-xs font-bold text-[#122D4A]">
                {isAr
                  ? `حمل المحطات مقارنة بزمن الإيقاع (${result.taktTimeMin} د)`
                  : `Workstation Load vs. Takt Time (${result.taktTimeMin} min)`}
              </h4>
              <div className="space-y-3">
                {result.stations.map((st) => (
                  <div key={st.stationNumber} className="space-y-1">
                    <div className="flex justify-between text-xs font-mono-num">
                      <span className="font-bold text-[#122D4A]">
                        {isAr ? `محطة ${st.stationNumber}` : `Station ${st.stationNumber}`} (
                        {st.tasks.map((t) => t.id).join('+')})
                      </span>
                      <span>
                        {st.stationTimeMin} / {result.taktTimeMin} min ({st.utilizationPct}%)
                      </span>
                    </div>
                    <div className="h-3 bg-[#EFECE4] overflow-hidden">
                      <div
                        className={`h-full ${
                          st.utilizationPct >= 80 ? 'bg-[#137333]' : 'bg-[#122D4A]'
                        }`}
                        style={{ width: `${Math.min(100, st.utilizationPct)}%` }}
                      />
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>

          {/* Station Allocation Table */}
          <div className="border border-[#E3E0D8] overflow-x-auto">
            <table className="w-full text-xs sm:text-sm border-collapse min-w-[600px]">
              <thead>
                <tr className="bg-[#F4F2EC] border-b border-[#E3E0D8] text-[#122D4A]">
                  <th className="py-2.5 px-3 text-center font-semibold">
                    {isAr ? 'المحطة' : 'Station'}
                  </th>
                  <th className="py-2.5 px-4 text-start font-semibold">
                    {isAr ? 'المهام المسندة' : 'Assigned Tasks'}
                  </th>
                  <th className="py-2.5 px-3 text-center font-semibold">
                    {isAr ? 'زمن التشغيل (د)' : 'Station Load (min)'}
                  </th>
                  <th className="py-2.5 px-3 text-center font-semibold">
                    {isAr ? 'زمن الفراغ (Idle)' : 'Idle Time (min)'}
                  </th>
                  <th className="py-2.5 px-3 text-center font-semibold">
                    {isAr ? 'نسبة الإشغال' : 'Utilization'}
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#EFECE4]">
                {result.stations.map((st) => (
                  <tr key={st.stationNumber} className="hover:bg-[#FAF9F6]">
                    <td className="py-2.5 px-3 text-center font-mono-num font-bold text-[#122D4A]">
                      S{st.stationNumber}
                    </td>
                    <td className="py-2.5 px-4 text-[#122D4A]">
                      {st.tasks
                        .map((t) => `${t.id} (${t.timeMin}m)`)
                        .join(' · ')}
                    </td>
                    <td className="py-2.5 px-3 text-center font-mono-num font-semibold">
                      {st.stationTimeMin}
                    </td>
                    <td className="py-2.5 px-3 text-center font-mono-num text-[#9E7823] font-semibold">
                      {st.idleTimeMin}
                    </td>
                    <td className="py-2.5 px-3 text-center font-mono-num text-[#137333] font-bold">
                      {st.utilizationPct}%
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
};

export default AssemblyLineBalancingView;
