import React, { useEffect, useMemo, useState } from 'react';
import {
  AlertTriangle,
  ArrowLeftRight,
  CalendarDays,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  Clock,
  GripVertical,
  Layers,
  Plus,
  RotateCcw,
  Sparkles,
  Trash2,
} from 'lucide-react';
import type { ShiftScheduleResult } from '../utils/shiftSchedulingSolver';
import type { ShiftRosterEntry } from '../utils/shiftScheduleExcel';

type GanttTabMode = 'production' | 'roster';
type TaskCategory = 'setup' | 'run' | 'qc' | 'maint';
type ShiftLaneId = 'shift-1' | 'shift-2' | 'shift-3' | 'backlog';

export interface ProductionGanttTask {
  id: string;
  code: string;
  titleAr: string;
  titleEn: string;
  category: TaskCategory;
  laneId: ShiftLaneId;
  startMin: number;
  durationMin: number;
  units?: number;
}

export interface InteractiveShiftGanttChartProps {
  isAr: boolean;
  days: string[];
  patternDesc: string[];
  availableTimeMin: number;
  setupTimeMin: number;
  executionTimeMin: number;
  actualOutputUnits: number;
  result: ShiftScheduleResult;
  roster: ShiftRosterEntry[];
}

const CATEGORY_STYLE: Record<
  TaskCategory,
  {
    bg: string;
    border: string;
    text: string;
    labelAr: string;
    labelEn: string;
  }
> = {
  setup: {
    bg: 'bg-[#9E7823]',
    border: 'border-[#7A5B11]',
    text: 'text-white',
    labelAr: 'إعداد وتجهيز',
    labelEn: 'Setup',
  },
  run: {
    bg: 'bg-[#122D4A]',
    border: 'border-[#0B1E33]',
    text: 'text-white',
    labelAr: 'تشغيل إنتاجي',
    labelEn: 'Production',
  },
  qc: {
    bg: 'bg-[#0B5394]',
    border: 'border-[#073763]',
    text: 'text-white',
    labelAr: 'ضبط جودة SPC',
    labelEn: 'Quality / SPC',
  },
  maint: {
    bg: 'bg-[#137333]',
    border: 'border-[#0D5224]',
    text: 'text-white',
    labelAr: 'صيانة وقائية',
    labelEn: 'Maintenance',
  },
};

function snapToStep(min: number, step = 15): number {
  return Math.max(0, Math.round(min / step) * step);
}

function buildInitialTasks(params: {
  setupTimeMin: number;
  executionTimeMin: number;
  actualOutputUnits: number;
}): ProductionGanttTask[] {
  const setupDur = Math.max(15, snapToStep(params.setupTimeMin || 30));
  const execTotal = Math.max(90, Math.round(params.executionTimeMin || 360));
  const batchA = Math.max(30, snapToStep(execTotal * 0.45));
  const batchB = Math.max(30, snapToStep(execTotal * 0.35));
  const batchC = Math.max(30, snapToStep(execTotal * 0.2));
  const totalU = Math.max(1, Math.round(params.actualOutputUnits || 460));

  return [
    {
      id: 't-101',
      code: 'T-101',
      titleAr: 'إعداد وتجهيز الخط والقوالب',
      titleEn: 'Line Setup & Calibration',
      category: 'setup',
      laneId: 'shift-1',
      startMin: 0,
      durationMin: setupDur,
    },
    {
      id: 't-102',
      code: 'T-102',
      titleAr: 'تشغيل دفعة الإنتاج الرئيسية (أ)',
      titleEn: 'Core Production Batch A',
      category: 'run',
      laneId: 'shift-1',
      startMin: setupDur,
      durationMin: batchA,
      units: Math.round(totalU * 0.45),
    },
    {
      id: 't-103',
      code: 'T-103',
      titleAr: 'فحص الجودة المرحلي (SPC)',
      titleEn: 'In-Process SPC Inspection',
      category: 'qc',
      laneId: 'shift-1',
      startMin: setupDur + batchA,
      durationMin: 30,
    },
    {
      id: 't-104',
      code: 'T-104',
      titleAr: 'تشغيل دفعة الإنتاج (ب)',
      titleEn: 'Production Batch B',
      category: 'run',
      laneId: 'shift-2',
      startMin: 0,
      durationMin: batchB,
      units: Math.round(totalU * 0.35),
    },
    {
      id: 't-105',
      code: 'T-105',
      titleAr: 'التجميع النهائي والتعبئة',
      titleEn: 'Final Assembly & Packing',
      category: 'run',
      laneId: 'shift-2',
      startMin: batchB,
      durationMin: batchC,
      units: Math.max(1, totalU - Math.round(totalU * 0.45) - Math.round(totalU * 0.35)),
    },
    {
      id: 't-106',
      code: 'T-106',
      titleAr: 'صيانة وقائية ومعايرة حساسات',
      titleEn: 'Preventive Maintenance & Wash',
      category: 'maint',
      laneId: 'shift-3',
      startMin: 0,
      durationMin: 45,
    },
  ];
}

function detectLaneOverlaps(laneTasks: ProductionGanttTask[]): Set<string> {
  const overlappingIds = new Set<string>();
  const sorted = [...laneTasks].sort((a, b) => a.startMin - b.startMin);
  for (let i = 0; i < sorted.length; i++) {
    for (let j = i + 1; j < sorted.length; j++) {
      const a = sorted[i];
      const b = sorted[j];
      const aEnd = a.startMin + a.durationMin;
      const bEnd = b.startMin + b.durationMin;
      if (a.startMin < bEnd && b.startMin < aEnd) {
        overlappingIds.add(a.id);
        overlappingIds.add(b.id);
      }
    }
  }
  return overlappingIds;
}

export const InteractiveShiftGanttChart: React.FC<InteractiveShiftGanttChartProps> = ({
  isAr,
  days,
  patternDesc,
  availableTimeMin,
  setupTimeMin,
  executionTimeMin,
  actualOutputUnits,
  result,
  roster,
}) => {
  const [ganttMode, setGanttMode] = useState<GanttTabMode>('production');

  // --- Mode 1: Production Timeline Gantt State ---
  const shiftCapacityMin = Math.max(
    120,
    Math.round(Number.isFinite(availableTimeMin) && availableTimeMin > 0 ? availableTimeMin : 480)
  );
  const timelineSpanMin = Math.max(shiftCapacityMin, 480);
  const stepMin = 30;
  const timeTicks = useMemo(() => {
    const ticks: number[] = [];
    for (let m = 0; m < timelineSpanMin; m += stepMin) {
      ticks.push(m);
    }
    return ticks;
  }, [timelineSpanMin]);

  const [tasks, setTasks] = useState<ProductionGanttTask[]>(() =>
    buildInitialTasks({ setupTimeMin, executionTimeMin, actualOutputUnits })
  );
  const [hasManualTaskEdits, setHasManualTaskEdits] = useState(false);
  const [selectedTaskId, setSelectedTaskId] = useState<string | null>(null);
  const [draggedTaskId, setDraggedTaskId] = useState<string | null>(null);
  const [dropPreview, setDropPreview] = useState<{
    laneId: ShiftLaneId;
    startMin: number;
  } | null>(null);

  // Add Task Form State
  const [showAddForm, setShowAddForm] = useState(false);
  const [newTaskTitle, setNewTaskTitle] = useState('');
  const [newTaskDuration, setNewTaskDuration] = useState<number>(60);
  const [newTaskCategory, setNewTaskCategory] = useState<TaskCategory>('run');
  const [newTaskLane, setNewTaskLane] = useState<ShiftLaneId>('shift-1');

  // Sync default tasks with model inputs until user manually reallocates or edits
  useEffect(() => {
    if (!hasManualTaskEdits) {
      setTasks(buildInitialTasks({ setupTimeMin, executionTimeMin, actualOutputUnits }));
    }
  }, [setupTimeMin, executionTimeMin, actualOutputUnits, hasManualTaskEdits]);

  const lanes = useMemo(
    () => [
      {
        id: 'shift-1' as const,
        titleAr: 'الوردية الصباحية (خط A)',
        titleEn: 'Shift 01 · Morning (Line A)',
        windowLabel: '06:00 – 14:00',
        capacityMin: shiftCapacityMin,
      },
      {
        id: 'shift-2' as const,
        titleAr: 'الوردية المسائية (خط B)',
        titleEn: 'Shift 02 · Afternoon (Line B)',
        windowLabel: '14:00 – 22:00',
        capacityMin: shiftCapacityMin,
      },
      {
        id: 'shift-3' as const,
        titleAr: 'الوردية الليلية / الصيانة',
        titleEn: 'Shift 03 · Night / Relief',
        windowLabel: '22:00 – 06:00',
        capacityMin: shiftCapacityMin,
      },
      {
        id: 'backlog' as const,
        titleAr: 'قائمة الانتظار (غير مخصصة)',
        titleEn: 'Staging Backlog (Unassigned)',
        windowLabel: isAr ? 'مجدولة لإعادة التوزيع' : 'Ready to Allocate',
        capacityMin: 0,
      },
    ],
    [shiftCapacityMin, isAr]
  );

  const laneStats = useMemo(() => {
    const map = new Map<
      ShiftLaneId,
      {
        tasks: ProductionGanttTask[];
        allocatedMin: number;
        maxEndMin: number;
        utilizationPct: number;
        overlappingIds: Set<string>;
        isOverCapacity: boolean;
      }
    >();

    lanes.forEach((lane) => {
      const laneTasks = tasks.filter((t) => t.laneId === lane.id);
      const allocatedMin = laneTasks.reduce((acc, t) => acc + t.durationMin, 0);
      const maxEndMin = laneTasks.reduce(
        (acc, t) => Math.max(acc, t.startMin + t.durationMin),
        0
      );
      const overlappingIds = lane.id === 'backlog' ? new Set<string>() : detectLaneOverlaps(laneTasks);
      const utilizationPct =
        lane.capacityMin > 0 ? Math.round((allocatedMin / lane.capacityMin) * 100) : 0;
      const isOverCapacity =
        lane.capacityMin > 0 && (allocatedMin > lane.capacityMin || maxEndMin > lane.capacityMin);

      map.set(lane.id, {
        tasks: laneTasks,
        allocatedMin,
        maxEndMin,
        utilizationPct,
        overlappingIds,
        isOverCapacity,
      });
    });
    return map;
  }, [lanes, tasks]);

  const ganttSummary = useMemo(() => {
    let totalAllocated = 0;
    let overlapCount = 0;
    let overCapLanes = 0;
    let peakUtil = 0;

    lanes.forEach((lane) => {
      if (lane.id === 'backlog') return;
      const st = laneStats.get(lane.id);
      if (!st) return;
      totalAllocated += st.allocatedMin;
      overlapCount += st.overlappingIds.size > 0 ? 1 : 0;
      if (st.isOverCapacity) overCapLanes += 1;
      if (st.utilizationPct > peakUtil) peakUtil = st.utilizationPct;
    });

    const backlogCount = laneStats.get('backlog')?.tasks.length ?? 0;
    return {
      totalAllocated,
      overlapCount,
      overCapLanes,
      peakUtil,
      backlogCount,
    };
  }, [lanes, laneStats]);

  const selectedTask = useMemo(
    () => tasks.find((t) => t.id === selectedTaskId) ?? null,
    [tasks, selectedTaskId]
  );

  const reallocateTask = (taskId: string, targetLane: ShiftLaneId, targetStartMin?: number) => {
    setHasManualTaskEdits(true);
    setTasks((prev) =>
      prev.map((t) => {
        if (t.id !== taskId) return t;
        const rawStart = targetStartMin !== undefined ? targetStartMin : t.startMin;
        const clampedStart =
          targetLane === 'backlog'
            ? 0
            : Math.max(0, Math.min(timelineSpanMin - 15, snapToStep(rawStart, 15)));
        return {
          ...t,
          laneId: targetLane,
          startMin: clampedStart,
        };
      })
    );
  };

  const adjustTaskTiming = (taskId: string, deltaStart: number, deltaDur = 0) => {
    setHasManualTaskEdits(true);
    setTasks((prev) =>
      prev.map((t) => {
        if (t.id !== taskId) return t;
        const nextDur = Math.max(15, Math.min(timelineSpanMin, t.durationMin + deltaDur));
        const nextStart = Math.max(
          0,
          Math.min(timelineSpanMin - 15, t.startMin + deltaStart)
        );
        return { ...t, startMin: nextStart, durationMin: nextDur };
      })
    );
  };

  const autoSequenceLane = (laneId: ShiftLaneId) => {
    if (laneId === 'backlog') return;
    setHasManualTaskEdits(true);
    setTasks((prev) => {
      const laneTasks = prev
        .filter((t) => t.laneId === laneId)
        .sort((a, b) => a.startMin - b.startMin);
      const startMap = new Map<string, number>();
      let cursor = 0;
      laneTasks.forEach((t) => {
        startMap.set(t.id, cursor);
        cursor += t.durationMin;
      });
      return prev.map((t) =>
        t.laneId === laneId && startMap.has(t.id)
          ? { ...t, startMin: startMap.get(t.id)! }
          : t
      );
    });
  };

  const autoSequenceAllLanes = () => {
    setHasManualTaskEdits(true);
    setTasks((prev) => {
      const startMap = new Map<string, number>();
      (['shift-1', 'shift-2', 'shift-3'] as const).forEach((laneId) => {
        const laneTasks = prev
          .filter((t) => t.laneId === laneId)
          .sort((a, b) => a.startMin - b.startMin);
        let cursor = 0;
        laneTasks.forEach((t) => {
          startMap.set(t.id, cursor);
          cursor += t.durationMin;
        });
      });
      return prev.map((t) =>
        startMap.has(t.id) ? { ...t, startMin: startMap.get(t.id)! } : t
      );
    });
  };

  const handleAddTask = (e: React.FormEvent) => {
    e.preventDefault();
    const cleanTitle = newTaskTitle.trim();
    if (!cleanTitle) return;
    const dur = Math.max(15, Math.min(480, snapToStep(newTaskDuration || 60, 15)));
    const laneTasks = tasks.filter((t) => t.laneId === newTaskLane);
    const nextStart =
      newTaskLane === 'backlog'
        ? 0
        : Math.min(
            timelineSpanMin - 15,
            laneTasks.reduce((acc, t) => Math.max(acc, t.startMin + t.durationMin), 0)
          );
    const nextNum = 101 + tasks.length;
    const newId = `t-${Date.now()}`;

    setHasManualTaskEdits(true);
    setTasks((prev) => [
      ...prev,
      {
        id: newId,
        code: `T-${nextNum}`,
        titleAr: cleanTitle,
        titleEn: cleanTitle,
        category: newTaskCategory,
        laneId: newTaskLane,
        startMin: nextStart,
        durationMin: dur,
      },
    ]);
    setSelectedTaskId(newId);
    setNewTaskTitle('');
    setShowAddForm(false);
  };

  const handleDeleteTask = (taskId: string) => {
    setHasManualTaskEdits(true);
    setTasks((prev) => prev.filter((t) => t.id !== taskId));
    if (selectedTaskId === taskId) setSelectedTaskId(null);
  };

  const handleResetTasks = () => {
    setHasManualTaskEdits(false);
    setSelectedTaskId(null);
    setTasks(buildInitialTasks({ setupTimeMin, executionTimeMin, actualOutputUnits }));
  };

  // --- Mode 2: Weekly Roster Pattern Reallocation (Drag & Drop Staff across Patterns 1..7) ---
  const [customRosterAssignments, setCustomRosterAssignments] = useState<
    Record<number, number>
  >({});
  const [draggedEmpId, setDraggedEmpId] = useState<number | null>(null);
  const [hoveredPattern, setHoveredPattern] = useState<number | null>(null);
  const [selectedEmpId, setSelectedEmpId] = useState<number | null>(null);

  // Reset custom employee pattern overrides if the ILP solution size changes
  useEffect(() => {
    setCustomRosterAssignments({});
    setSelectedEmpId(null);
  }, [result.totalStaff, result.totalWeeklyCost]);

  const effectiveRoster = useMemo(() => {
    return roster.map((emp) => ({
      ...emp,
      assignedPattern: customRosterAssignments[emp.id] ?? emp.pattern,
    }));
  }, [roster, customRosterAssignments]);

  const hasCustomRosterEdits = Object.keys(customRosterAssignments).length > 0;

  const rosterPatternCounts = useMemo(() => {
    const counts = [0, 0, 0, 0, 0, 0, 0];
    effectiveRoster.forEach((emp) => {
      if (emp.assignedPattern >= 1 && emp.assignedPattern <= 7) {
        counts[emp.assignedPattern - 1] += 1;
      }
    });
    return counts;
  }, [effectiveRoster]);

  const liveWeeklyCoverage = useMemo(() => {
    const cov = [0, 0, 0, 0, 0, 0, 0];
    result.patterns.forEach((p, idx) => {
      const count = rosterPatternCounts[idx];
      p.workDays.forEach((w, dIdx) => {
        if (w === 1) cov[dIdx] += count;
      });
    });
    return cov;
  }, [result.patterns, rosterPatternCounts]);

  const liveCoverageDeficits = useMemo(
    () => liveWeeklyCoverage.map((c, idx) => c - (result.need[idx] ?? 0)),
    [liveWeeklyCoverage, result.need]
  );

  const hasAnyShortage = liveCoverageDeficits.some((d) => d < 0);

  const moveEmployeeToPattern = (empId: number, targetPattern: number) => {
    setCustomRosterAssignments((prev) => ({
      ...prev,
      [empId]: targetPattern,
    }));
    setSelectedEmpId(null);
  };

  return (
    <section
      aria-labelledby="interactive-gantt-heading"
      className="bg-white border border-[#E3E0D8] p-6 sm:p-8 space-y-6"
    >
      {/* Header & Mode Tabs */}
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 pb-5 border-b border-[#EFECE4]">
        <div>
          <div className="flex items-center gap-2 text-xs font-semibold text-[#9E7823] mb-1">
            <ArrowLeftRight className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
            <span>
              {isAr
                ? 'سحب وإفلات تفاعلي لإعادة التوزيع'
                : 'Drag-and-Drop Task & Shift Reallocation'}
            </span>
          </div>
          <h3 id="interactive-gantt-heading" className="text-lg sm:text-xl font-bold text-[#122D4A]">
            {isAr
              ? 'مخطط جانت التفاعلي للوردية والإنتاج (Gantt Chart)'
              : 'Interactive Production & Shift Scheduling Gantt Chart'}
          </h3>
          <p className="text-xs text-[#5A6B7C] mt-1">
            {isAr
              ? 'اسحب أي مهمة إنتاجية وأفلتها بين الورديات أو الفترات الزمنية لإعادة جدولتها فوراً، أو أعد توزيع الموظفين بين أنماط الأسبوع السبعة.'
              : 'Drag and drop production work orders across shift lanes and time slots, or reallocate employees across the 7 weekly shift patterns with live capacity checks.'}
          </p>
        </div>

        {/* Mode Switcher */}
        <div
          role="tablist"
          aria-label={isAr ? 'وضع مخطط جانت' : 'Gantt Chart Mode'}
          className="flex flex-wrap items-center gap-1 bg-[#FAF9F6] border border-[#E3E0D8] p-1 self-start lg:self-auto"
        >
          <button
            type="button"
            role="tab"
            aria-selected={ganttMode === 'production'}
            onClick={() => setGanttMode('production')}
            className={`inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold transition-colors whitespace-nowrap shrink-0 ${
              ganttMode === 'production'
                ? 'bg-[#122D4A] text-white'
                : 'text-[#4A5E73] hover:text-[#122D4A]'
            }`}
          >
            <Clock className="w-3.5 h-3.5 shrink-0" />
            <span>
              {isAr ? 'الخط الزمني للمهام والورديات' : 'Production Timeline Gantt'}
            </span>
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={ganttMode === 'roster'}
            onClick={() => setGanttMode('roster')}
            className={`inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold transition-colors whitespace-nowrap shrink-0 ${
              ganttMode === 'roster'
                ? 'bg-[#122D4A] text-white'
                : 'text-[#4A5E73] hover:text-[#122D4A]'
            }`}
          >
            <CalendarDays className="w-3.5 h-3.5 shrink-0" />
            <span>
              {isAr ? 'إعادة توزيع الموظفين (7 أيام)' : 'Weekly Staff Pattern Gantt'}
            </span>
          </button>
        </div>
      </div>

      {ganttMode === 'production' ? (
        <div className="space-y-5">
          {/* Live KPI Bar + Action Controls */}
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
            <div className="bg-[#FAF9F6] border border-[#E3E0D8] p-3.5">
              <span className="block text-[11px] text-[#5A6B7C]">
                {isAr ? 'إجمالي الزمن المخصص' : 'Total Allocated Load'}
              </span>
              <span className="font-mono-num text-lg font-bold text-[#122D4A]" dir="ltr">
                {ganttSummary.totalAllocated} min
              </span>
            </div>
            <div className="bg-[#FAF9F6] border border-[#E3E0D8] p-3.5">
              <span className="block text-[11px] text-[#5A6B7C]">
                {isAr ? 'أعلى نسبة إشغال وردية' : 'Peak Shift Utilization'}
              </span>
              <span
                className={`font-mono-num text-lg font-bold ${
                  ganttSummary.peakUtil > 100 ? 'text-[#C5221F]' : 'text-[#137333]'
                }`}
                dir="ltr"
              >
                {ganttSummary.peakUtil}%
              </span>
            </div>
            <div
              className={`border p-3.5 ${
                ganttSummary.overlapCount > 0 || ganttSummary.overCapLanes > 0
                  ? 'bg-[#FCE8E6] border-[#F2B8B5] text-[#C5221F]'
                  : 'bg-[#E6F4EA] border-[#B7DFC3] text-[#137333]'
              }`}
            >
              <span className="block text-[11px] opacity-85">
                {isAr ? 'تعارضات أو تجاوز سعة' : 'Conflicts / Overloads'}
              </span>
              <span className="text-sm font-bold inline-flex items-center gap-1.5 mt-0.5">
                {ganttSummary.overlapCount > 0 || ganttSummary.overCapLanes > 0 ? (
                  <>
                    <AlertTriangle className="w-4 h-4 shrink-0" />
                    <span className="font-mono-num">
                      {ganttSummary.overlapCount + ganttSummary.overCapLanes}{' '}
                      {isAr ? 'تنبيه' : 'Alert(s)'}
                    </span>
                  </>
                ) : (
                  <>
                    <CheckCircle2 className="w-4 h-4 shrink-0" />
                    <span>{isAr ? 'متوازن بدون تعارض' : 'Conflict-Free'}</span>
                  </>
                )}
              </span>
            </div>
            <div className="bg-[#FAF9F6] border border-[#E3E0D8] p-3.5">
              <span className="block text-[11px] text-[#5A6B7C]">
                {isAr ? 'مهام قائمة الانتظار' : 'Staging Backlog'}
              </span>
              <span className="font-mono-num text-lg font-bold text-[#122D4A]">
                {ganttSummary.backlogCount}
              </span>
            </div>
          </div>

          {/* Toolbar: Legend + Add Task + Auto-Sequence + Reset */}
          <div className="flex flex-wrap items-center justify-between gap-3 bg-[#FAF9F6] border border-[#E3E0D8] p-3.5">
            <div className="flex flex-wrap items-center gap-4 text-[11px] text-[#4A5E73]">
              {(Object.keys(CATEGORY_STYLE) as TaskCategory[]).map((cat) => (
                <span key={cat} className="inline-flex items-center gap-1.5 font-medium">
                  <span className={`w-3 h-3 inline-block ${CATEGORY_STYLE[cat].bg}`} />
                  <span>{isAr ? CATEGORY_STYLE[cat].labelAr : CATEGORY_STYLE[cat].labelEn}</span>
                </span>
              ))}
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                onClick={() => setShowAddForm((prev) => !prev)}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold bg-white border border-[#E3E0D8] text-[#122D4A] hover:border-[#122D4A] transition-colors whitespace-nowrap shrink-0"
              >
                <Plus className="w-3.5 h-3.5 text-[#9E7823]" />
                <span>{isAr ? 'إضافة مهمة' : 'Add Task'}</span>
              </button>
              <button
                type="button"
                onClick={autoSequenceAllLanes}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold bg-white border border-[#E3E0D8] text-[#0B5394] hover:border-[#0B5394] transition-colors whitespace-nowrap shrink-0"
              >
                <Sparkles className="w-3.5 h-3.5" />
                <span>{isAr ? 'ترتيب تلقائي ومنع التداخل' : 'Auto-Sequence Lanes'}</span>
              </button>
              <button
                type="button"
                onClick={handleResetTasks}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold bg-white border border-[#E3E0D8] text-[#5A6B7C] hover:text-[#122D4A] hover:border-[#122D4A] transition-colors whitespace-nowrap shrink-0"
              >
                <RotateCcw className="w-3.5 h-3.5" />
                <span>{isAr ? 'مزامنة مع المدخلات' : 'Sync Defaults'}</span>
              </button>
            </div>
          </div>

          {/* Inline Add Task Form */}
          {showAddForm && (
            <form
              onSubmit={handleAddTask}
              className="bg-[#FAF9F6] border border-[#D5D0C5] p-4 grid grid-cols-1 sm:grid-cols-12 gap-3 items-end"
            >
              <label className="sm:col-span-4 block">
                <span className="block text-[11px] font-semibold text-[#122D4A] mb-1">
                  {isAr ? 'اسم المهمة الإنتاجية' : 'Task Name'}
                </span>
                <input
                  type="text"
                  required
                  value={newTaskTitle}
                  onChange={(e) => setNewTaskTitle(e.target.value)}
                  placeholder={isAr ? 'مثال: تبديل خط التعبئة' : 'e.g. Packaging Changeover'}
                  className="w-full px-3 py-1.5 text-xs bg-white border border-[#E3E0D8] focus:border-[#122D4A] focus:outline-none"
                />
              </label>
              <label className="sm:col-span-2 block">
                <span className="block text-[11px] font-semibold text-[#122D4A] mb-1">
                  {isAr ? 'المدة (دقيقة)' : 'Duration (min)'}
                </span>
                <input
                  type="number"
                  min={15}
                  max={480}
                  step={15}
                  value={newTaskDuration}
                  onChange={(e) => setNewTaskDuration(Number(e.target.value))}
                  className="w-full px-3 py-1.5 text-xs font-mono-num bg-white border border-[#E3E0D8] focus:border-[#122D4A] focus:outline-none"
                />
              </label>
              <label className="sm:col-span-2 block">
                <span className="block text-[11px] font-semibold text-[#122D4A] mb-1">
                  {isAr ? 'التصنيف' : 'Category'}
                </span>
                <select
                  value={newTaskCategory}
                  onChange={(e) => setNewTaskCategory(e.target.value as TaskCategory)}
                  className="w-full px-2.5 py-1.5 text-xs bg-white border border-[#E3E0D8] focus:border-[#122D4A] focus:outline-none"
                >
                  {(Object.keys(CATEGORY_STYLE) as TaskCategory[]).map((cat) => (
                    <option key={cat} value={cat}>
                      {isAr ? CATEGORY_STYLE[cat].labelAr : CATEGORY_STYLE[cat].labelEn}
                    </option>
                  ))}
                </select>
              </label>
              <label className="sm:col-span-2 block">
                <span className="block text-[11px] font-semibold text-[#122D4A] mb-1">
                  {isAr ? 'الوردية المستهدفة' : 'Target Shift'}
                </span>
                <select
                  value={newTaskLane}
                  onChange={(e) => setNewTaskLane(e.target.value as ShiftLaneId)}
                  className="w-full px-2.5 py-1.5 text-xs bg-white border border-[#E3E0D8] focus:border-[#122D4A] focus:outline-none"
                >
                  {lanes.map((lane) => (
                    <option key={lane.id} value={lane.id}>
                      {isAr ? lane.titleAr : lane.titleEn}
                    </option>
                  ))}
                </select>
              </label>
              <div className="sm:col-span-2 flex gap-2">
                <button
                  type="submit"
                  className="flex-1 px-3 py-1.5 text-xs font-semibold bg-[#122D4A] text-white hover:bg-[#0D2136] transition-colors whitespace-nowrap"
                >
                  {isAr ? 'إضافة' : 'Add'}
                </button>
              </div>
            </form>
          )}

          {/* Selected Task Reallocation & Fine-Tuning Inspector */}
          {selectedTask && (
            <div className="bg-[#EEF4FB] border border-[#C6DAEE] p-3.5 flex flex-wrap items-center justify-between gap-3 text-xs">
              <div className="flex flex-wrap items-center gap-2.5">
                <span className="font-mono-num font-bold text-[#0B5394]">
                  {selectedTask.code}
                </span>
                <span className="font-bold text-[#122D4A]">
                  {isAr ? selectedTask.titleAr : selectedTask.titleEn}
                </span>
                <span className="font-mono-num text-[#4A5E73]" dir="ltr">
                  [{selectedTask.startMin}m → {selectedTask.startMin + selectedTask.durationMin}m ·{' '}
                  {selectedTask.durationMin}m]
                </span>
              </div>

              <div className="flex flex-wrap items-center gap-2">
                <label className="inline-flex items-center gap-1.5">
                  <span className="text-[11px] font-semibold text-[#4A5E73]">
                    {isAr ? 'الوردية:' : 'Lane:'}
                  </span>
                  <select
                    value={selectedTask.laneId}
                    onChange={(e) =>
                      reallocateTask(selectedTask.id, e.target.value as ShiftLaneId)
                    }
                    className="px-2 py-1 text-xs bg-white border border-[#C6DAEE] text-[#122D4A] font-semibold focus:outline-none"
                  >
                    {lanes.map((l) => (
                      <option key={l.id} value={l.id}>
                        {isAr ? l.titleAr : l.titleEn}
                      </option>
                    ))}
                  </select>
                </label>

                {selectedTask.laneId !== 'backlog' && (
                  <div className="inline-flex items-center border border-[#C6DAEE] bg-white" dir="ltr">
                    <button
                      type="button"
                      onClick={() => adjustTaskTiming(selectedTask.id, -15, 0)}
                      title="Move earlier by 15 min"
                      className="px-2 py-1 hover:bg-[#FAF9F6] text-[#122D4A] font-mono-num"
                    >
                      <ChevronLeft className="w-3.5 h-3.5 inline" /> 15m
                    </button>
                    <span className="px-1.5 text-[10px] text-[#7B8B9C] border-x border-[#E3E0D8]">
                      Start
                    </span>
                    <button
                      type="button"
                      onClick={() => adjustTaskTiming(selectedTask.id, 15, 0)}
                      title="Move later by 15 min"
                      className="px-2 py-1 hover:bg-[#FAF9F6] text-[#122D4A] font-mono-num"
                    >
                      15m <ChevronRight className="w-3.5 h-3.5 inline" />
                    </button>
                  </div>
                )}

                <div className="inline-flex items-center border border-[#C6DAEE] bg-white" dir="ltr">
                  <button
                    type="button"
                    onClick={() => adjustTaskTiming(selectedTask.id, 0, -15)}
                    className="px-2 py-1 hover:bg-[#FAF9F6] text-[#122D4A] font-mono-num"
                  >
                    -15m
                  </button>
                  <span className="px-1.5 text-[10px] text-[#7B8B9C] border-x border-[#E3E0D8]">
                    Dur
                  </span>
                  <button
                    type="button"
                    onClick={() => adjustTaskTiming(selectedTask.id, 0, 15)}
                    className="px-2 py-1 hover:bg-[#FAF9F6] text-[#122D4A] font-mono-num"
                  >
                    +15m
                  </button>
                </div>

                <button
                  type="button"
                  onClick={() => handleDeleteTask(selectedTask.id)}
                  className="inline-flex items-center gap-1 px-2.5 py-1 bg-white border border-[#F2B8B5] text-[#C5221F] hover:bg-[#FCE8E6] transition-colors"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                  <span>{isAr ? 'حذف' : 'Remove'}</span>
                </button>
              </div>
            </div>
          )}

          {/* Main Interactive Drag-and-Drop Timeline Gantt Grid */}
          <div className="overflow-x-auto border border-[#E3E0D8]">
            <div className="min-w-[880px]">
              {/* Timeline Axis Header */}
              <div className="grid grid-cols-[230px_1fr] bg-[#F4F2EC] border-b border-[#E3E0D8] text-[#122D4A]">
                <div className="px-4 py-2.5 text-xs font-bold border-e border-[#E3E0D8] flex items-center justify-between">
                  <span>{isAr ? 'الوردية / خط الإنتاج' : 'Shift / Production Lane'}</span>
                  <span className="text-[10px] font-mono-num text-[#5A6B7C]">
                    Cap: {shiftCapacityMin}m
                  </span>
                </div>
                <div
                  className="grid font-mono-num text-[10px] font-semibold text-[#5A6B7C]"
                  dir="ltr"
                  style={{
                    gridTemplateColumns: `repeat(${timeTicks.length}, minmax(0, 1fr))`,
                  }}
                >
                  {timeTicks.map((tick) => (
                    <div
                      key={tick}
                      className="py-2.5 px-1.5 border-r border-[#E3E0D8] last:border-r-0 text-left"
                    >
                      {tick}m
                    </div>
                  ))}
                </div>
              </div>

              {/* Shift Rows */}
              <div className="divide-y divide-[#E3E0D8]">
                {lanes.map((lane) => {
                  const st = laneStats.get(lane.id)!;
                  const isBacklog = lane.id === 'backlog';
                  const isLaneHovered = dropPreview?.laneId === lane.id;

                  return (
                    <div
                      key={lane.id}
                      className={`grid grid-cols-[230px_1fr] transition-colors ${
                        isLaneHovered ? 'bg-[#FFF8E1]/40' : 'bg-white'
                      }`}
                    >
                      {/* Lane Label & Capacity Status */}
                      <div className="p-3.5 border-e border-[#E3E0D8] flex flex-col justify-between gap-2 bg-[#FAF9F6]">
                        <div>
                          <div className="flex items-center justify-between gap-1.5">
                            <span className="text-xs font-bold text-[#122D4A]">
                              {isAr ? lane.titleAr : lane.titleEn}
                            </span>
                          </div>
                          <span className="block text-[10px] font-mono-num text-[#5A6B7C] mt-0.5">
                            {lane.windowLabel}
                          </span>
                        </div>

                        {!isBacklog ? (
                          <div className="space-y-1">
                            <div className="flex items-center justify-between text-[10px] font-mono-num">
                              <span
                                className={
                                  st.isOverCapacity
                                    ? 'text-[#C5221F] font-bold'
                                    : 'text-[#122D4A] font-semibold'
                                }
                              >
                                {st.allocatedMin} / {lane.capacityMin}m ({st.utilizationPct}%)
                              </span>
                              {st.overlappingIds.size > 0 && (
                                <button
                                  type="button"
                                  onClick={() => autoSequenceLane(lane.id)}
                                  className="text-[#C5221F] font-bold underline underline-offset-2"
                                >
                                  {isAr ? 'فك التداخل' : 'Fix Overlap'}
                                </button>
                              )}
                            </div>
                            <div className="h-1.5 w-full bg-[#E3E0D8] overflow-hidden">
                              <div
                                className={`h-full transition-all ${
                                  st.isOverCapacity
                                    ? 'bg-[#C5221F]'
                                    : st.overlappingIds.size > 0
                                    ? 'bg-[#9E7823]'
                                    : 'bg-[#137333]'
                                }`}
                                style={{ width: `${Math.min(100, st.utilizationPct)}%` }}
                              />
                            </div>
                          </div>
                        ) : (
                          <span className="text-[10px] text-[#5A6B7C]">
                            {isAr
                              ? 'اسحب المهام من هنا إلى أي وردية'
                              : 'Drag tasks here or into a shift'}
                          </span>
                        )}
                      </div>

                      {/* Drop Zone Track */}
                      {isBacklog ? (
                        <div
                          onDragOver={(e) => {
                            e.preventDefault();
                            setDropPreview({ laneId: 'backlog', startMin: 0 });
                          }}
                          onDragLeave={() => setDropPreview(null)}
                          onDrop={(e) => {
                            e.preventDefault();
                            const tId = e.dataTransfer.getData('text/plain') || draggedTaskId;
                            if (tId) reallocateTask(tId, 'backlog', 0);
                            setDraggedTaskId(null);
                            setDropPreview(null);
                          }}
                          className={`p-3 flex flex-wrap items-center gap-2 min-h-[76px] ${
                            isLaneHovered ? 'bg-[#FFF8E1]/60 ring-1 ring-inset ring-[#C89B3C]' : ''
                          }`}
                        >
                          {st.tasks.length === 0 ? (
                            <span className="text-xs text-[#7B8B9C] italic">
                              {isAr
                                ? 'لا توجد مهام معلقة — اسحب أي مهمة هنا لتفريغ الوردية مؤقتاً.'
                                : 'No staged tasks — drop any task here to temporarily unassign it from a shift.'}
                            </span>
                          ) : (
                            st.tasks.map((task) => {
                              const cat = CATEGORY_STYLE[task.category];
                              const isSelected = selectedTaskId === task.id;
                              return (
                                <div
                                  key={task.id}
                                  draggable
                                  onDragStart={(e) => {
                                    e.dataTransfer.setData('text/plain', task.id);
                                    e.dataTransfer.effectAllowed = 'move';
                                    setDraggedTaskId(task.id);
                                  }}
                                  onDragEnd={() => {
                                    setDraggedTaskId(null);
                                    setDropPreview(null);
                                  }}
                                  onClick={() =>
                                    setSelectedTaskId((curr) =>
                                      curr === task.id ? null : task.id
                                    )
                                  }
                                  className={`cursor-grab active:cursor-grabbing px-3 py-2 border text-xs flex items-center gap-2 ${cat.bg} ${cat.border} ${cat.text} ${
                                    isSelected ? 'ring-2 ring-[#C89B3C]' : ''
                                  }`}
                                >
                                  <GripVertical className="w-3.5 h-3.5 opacity-80 shrink-0" />
                                  <span className="font-mono-num font-bold">{task.code}</span>
                                  <span className="font-semibold">
                                    {isAr ? task.titleAr : task.titleEn}
                                  </span>
                                  <span className="font-mono-num opacity-85">
                                    ({task.durationMin}m)
                                  </span>
                                </div>
                              );
                            })
                          )}
                        </div>
                      ) : (
                        <div
                          className="relative min-h-[82px]"
                          dir="ltr"
                          onDragOver={(e) => {
                            e.preventDefault();
                            const rect = e.currentTarget.getBoundingClientRect();
                            const ratio = Math.max(
                              0,
                              Math.min(0.98, (e.clientX - rect.left) / rect.width)
                            );
                            const snapped = snapToStep(ratio * timelineSpanMin, 15);
                            setDropPreview({ laneId: lane.id, startMin: snapped });
                          }}
                          onDragLeave={(e) => {
                            if (!e.currentTarget.contains(e.relatedTarget as Node)) {
                              setDropPreview(null);
                            }
                          }}
                          onDrop={(e) => {
                            e.preventDefault();
                            const tId = e.dataTransfer.getData('text/plain') || draggedTaskId;
                            if (tId) {
                              const rect = e.currentTarget.getBoundingClientRect();
                              const ratio = Math.max(
                                0,
                                Math.min(0.98, (e.clientX - rect.left) / rect.width)
                              );
                              const snapped = snapToStep(ratio * timelineSpanMin, 15);
                              reallocateTask(tId, lane.id, snapped);
                            }
                            setDraggedTaskId(null);
                            setDropPreview(null);
                          }}
                          onClick={(e) => {
                            // Touch/click convenience: if a task is selected and user clicks empty track, move it there
                            if (selectedTaskId && e.target === e.currentTarget) {
                              const rect = e.currentTarget.getBoundingClientRect();
                              const ratio = Math.max(
                                0,
                                Math.min(0.95, (e.clientX - rect.left) / rect.width)
                              );
                              const snapped = snapToStep(ratio * timelineSpanMin, 15);
                              reallocateTask(selectedTaskId, lane.id, snapped);
                            }
                          }}
                        >
                          {/* Background Vertical Time Grid Columns */}
                          <div
                            className="absolute inset-0 grid pointer-events-none"
                            style={{
                              gridTemplateColumns: `repeat(${timeTicks.length}, minmax(0, 1fr))`,
                            }}
                          >
                            {timeTicks.map((tick) => (
                              <div
                                key={tick}
                                className="border-r border-[#EFECE4] last:border-r-0 h-full"
                              />
                            ))}
                          </div>

                          {/* Shift Capacity Limit Marker */}
                          {shiftCapacityMin < timelineSpanMin && (
                            <div
                              className="absolute top-0 bottom-0 border-r-2 border-dashed border-[#C5221F] pointer-events-none z-10"
                              style={{ left: `${(shiftCapacityMin / timelineSpanMin) * 100}%` }}
                            />
                          )}

                          {/* Drop Slot Ghost Indicator */}
                          {dropPreview?.laneId === lane.id && (
                            <div
                              className="absolute top-2 bottom-2 w-12 bg-[#C89B3C]/25 border-2 border-dashed border-[#9E7823] pointer-events-none z-10 flex items-center justify-center text-[10px] font-mono-num font-bold text-[#7A5B11]"
                              style={{
                                left: `${Math.min(
                                  92,
                                  (dropPreview.startMin / timelineSpanMin) * 100
                                )}%`,
                              }}
                            >
                              {dropPreview.startMin}m
                            </div>
                          )}

                          {/* Draggable Task Bars */}
                          <div className="relative h-full p-2 space-y-1.5">
                            {st.tasks.map((task) => {
                              const cat = CATEGORY_STYLE[task.category];
                              const leftPct = Math.min(
                                95,
                                (task.startMin / timelineSpanMin) * 100
                              );
                              const widthPct = Math.max(
                                6,
                                Math.min(100 - leftPct, (task.durationMin / timelineSpanMin) * 100)
                              );
                              const isOverlap = st.overlappingIds.has(task.id);
                              const isSelected = selectedTaskId === task.id;
                              const isDragging = draggedTaskId === task.id;

                              return (
                                <div
                                  key={task.id}
                                  draggable
                                  onDragStart={(e) => {
                                    e.dataTransfer.setData('text/plain', task.id);
                                    e.dataTransfer.effectAllowed = 'move';
                                    setDraggedTaskId(task.id);
                                    setSelectedTaskId(task.id);
                                  }}
                                  onDragEnd={() => {
                                    setDraggedTaskId(null);
                                    setDropPreview(null);
                                  }}
                                  onClick={(e) => {
                                    e.stopPropagation();
                                    setSelectedTaskId((curr) =>
                                      curr === task.id ? null : task.id
                                    );
                                  }}
                                  style={{
                                    marginLeft: `${leftPct}%`,
                                    width: `${widthPct}%`,
                                  }}
                                  title={`${task.code}: ${
                                    isAr ? task.titleAr : task.titleEn
                                  } (${task.startMin}m – ${task.startMin + task.durationMin}m)`}
                                  className={`relative z-20 cursor-grab active:cursor-grabbing px-2.5 py-1.5 border flex items-center justify-between gap-1.5 text-[11px] transition-shadow select-none ${
                                    cat.bg
                                  } ${cat.border} ${cat.text} ${
                                    isOverlap ? 'ring-2 ring-[#FCE8E6] outline outline-2 outline-[#C5221F]' : ''
                                  } ${isSelected ? 'ring-2 ring-[#C89B3C] shadow-md' : ''} ${
                                    isDragging ? 'opacity-50' : 'opacity-100'
                                  }`}
                                >
                                  <div className="flex items-center gap-1.5 min-w-0">
                                    <GripVertical className="w-3 h-3 shrink-0 opacity-80" />
                                    <span className="font-mono-num font-bold shrink-0">
                                      {task.code}
                                    </span>
                                    <span className="font-medium truncate">
                                      {isAr ? task.titleAr : task.titleEn}
                                    </span>
                                  </div>
                                  <span className="font-mono-num text-[10px] opacity-90 shrink-0">
                                    {task.durationMin}m
                                  </span>
                                </div>
                              );
                            })}
                          </div>
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>
            </div>
          </div>

          <p className="text-[11px] text-[#5A6B7C]">
            {isAr
              ? 'تلميح: اسحب أي مهمة وأفلتها في وردية أو توقيت جديد (يُقاس بوحدة 15 دقيقة)، أو اضغط على أي مهمة لتعديل توقيتها ومدتها أو نقلها عبر القائمة.'
              : 'Tip: Drag any task bar onto another shift lane or time slot (snaps to 15-minute increments), or click any task to fine-tune start time, duration, or shift lane.'}
          </p>
        </div>
      ) : (
        /* Mode 2: Weekly Pattern & Employee Drag-and-Drop Reallocation */
        <div className="space-y-5">
          <div className="flex flex-wrap items-center justify-between gap-3 bg-[#FAF9F6] border border-[#E3E0D8] p-3.5">
            <div className="flex flex-wrap items-center gap-3 text-xs">
              <span
                className={`inline-flex items-center gap-1.5 font-bold ${
                  hasAnyShortage ? 'text-[#C5221F]' : 'text-[#137333]'
                }`}
              >
                {hasAnyShortage ? (
                  <>
                    <AlertTriangle className="w-4 h-4 shrink-0" />
                    <span>
                      {isAr
                        ? 'تنبيه: إعادة التوزيع الحالية تسببت في عجز تغطية بأحد الأيام'
                        : 'Warning: Manual reallocation created a staffing shortage'}
                    </span>
                  </>
                ) : (
                  <>
                    <CheckCircle2 className="w-4 h-4 shrink-0" />
                    <span>
                      {isAr
                        ? 'التغطية الأسبوعية مكتملة 100% لجميع الأيام'
                        : '100% Daily Staffing Coverage Maintained'}
                    </span>
                  </>
                )}
              </span>
              {selectedEmpId !== null && (
                <span className="text-[11px] text-[#0B5394] font-semibold">
                  {isAr
                    ? `تم تحديد الموظف #${selectedEmpId} — اضغط على أي نمط لنقله`
                    : `Employee #${selectedEmpId} selected — click any pattern row to reallocate`}
                </span>
              )}
            </div>

            {hasCustomRosterEdits && (
              <button
                type="button"
                onClick={() => {
                  setCustomRosterAssignments({});
                  setSelectedEmpId(null);
                }}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold bg-white border border-[#E3E0D8] text-[#122D4A] hover:border-[#122D4A] transition-colors whitespace-nowrap shrink-0"
              >
                <RotateCcw className="w-3.5 h-3.5 text-[#9E7823]" />
                <span>
                  {isAr ? 'الرجوع للحل الأمثل (ILP)' : 'Reset to ILP Optimal'}
                </span>
              </button>
            )}
          </div>

          {effectiveRoster.length === 0 ? (
            <div className="p-8 text-center text-sm text-[#5A6B7C] border border-[#E3E0D8] bg-[#FAF9F6]">
              {isAr
                ? 'لا يوجد موظفون مجدولون حالياً (تأكد من وجود حل ممكن واحتياج > 0).'
                : 'No staff scheduled yet (ensure feasible solution with daily demand > 0).'}
            </div>
          ) : (
            <div className="overflow-x-auto border border-[#E3E0D8]">
              <table className="w-full text-xs border-collapse min-w-[780px]">
                <thead>
                  <tr className="bg-[#F4F2EC] border-b border-[#E3E0D8] text-[#122D4A]">
                    <th className="py-2.5 px-3 text-start font-semibold w-52">
                      {isAr ? 'النمط الأسبوعي (العدد)' : 'Weekly Pattern (Count)'}
                    </th>
                    {days.map((d) => (
                      <th key={d} className="py-2.5 px-2 text-center font-semibold w-16">
                        {d}
                      </th>
                    ))}
                    <th className="py-2.5 px-3 text-start font-semibold">
                      {isAr
                        ? 'الموظفون المخصصون (اسحب وأفلت بين الأنماط)'
                        : 'Assigned Staff (Drag & Drop Between Patterns)'}
                    </th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#EFECE4]">
                  {result.patterns.map((p, idx) => {
                    const count = rosterPatternCounts[idx];
                    const patternEmployees = effectiveRoster.filter(
                      (emp) => emp.assignedPattern === p.pattern
                    );
                    const isHovered = hoveredPattern === p.pattern;

                    return (
                      <tr
                        key={p.pattern}
                        onDragOver={(e) => {
                          e.preventDefault();
                          setHoveredPattern(p.pattern);
                        }}
                        onDragLeave={() => setHoveredPattern(null)}
                        onDrop={(e) => {
                          e.preventDefault();
                          const rawId = e.dataTransfer.getData('text/plain');
                          const empId = rawId ? Number(rawId) : draggedEmpId;
                          if (empId && Number.isFinite(empId)) {
                            moveEmployeeToPattern(empId, p.pattern);
                          }
                          setDraggedEmpId(null);
                          setHoveredPattern(null);
                        }}
                        onClick={() => {
                          if (selectedEmpId !== null) {
                            moveEmployeeToPattern(selectedEmpId, p.pattern);
                          }
                        }}
                        className={`transition-colors ${
                          isHovered
                            ? 'bg-[#FFF8E1]'
                            : count > 0
                            ? 'bg-white'
                            : 'bg-[#FAF9F6]/70'
                        } ${selectedEmpId !== null ? 'cursor-pointer hover:bg-[#EEF4FB]/70' : ''}`}
                      >
                        <td className="py-2.5 px-3 font-medium text-[#122D4A]">
                          <div className="flex items-center justify-between gap-2">
                            <span>{patternDesc[idx]}</span>
                            <span className="font-mono-num font-bold text-[#0B5394]">
                              ×{count}
                            </span>
                          </div>
                        </td>
                        {p.workDays.map((w, dIdx) => (
                          <td key={dIdx} className="p-1.5">
                            <div
                              className={`h-6 flex items-center justify-center text-[10px] font-bold ${
                                w === 1
                                  ? count > 0
                                    ? 'bg-[#122D4A] text-white'
                                    : 'bg-[#CBD5E1] text-[#334155]'
                                  : 'bg-[#EFECE4] text-[#7B8B9C]'
                              }`}
                            >
                              {w === 1 ? (isAr ? 'دوام' : 'ON') : isAr ? 'راحة' : 'OFF'}
                            </div>
                          </td>
                        ))}
                        <td className="py-2 px-3">
                          <div className="flex flex-wrap items-center gap-1.5 min-h-[28px]">
                            {patternEmployees.length === 0 ? (
                              <span className="text-[11px] text-[#94A3B8]">
                                {isAr ? 'أفلت موظفاً هنا...' : 'Drop employee here...'}
                              </span>
                            ) : (
                              <>
                                {patternEmployees.slice(0, 14).map((emp) => {
                                  const isSel = selectedEmpId === emp.id;
                                  return (
                                    <button
                                      key={emp.id}
                                      type="button"
                                      draggable
                                      onDragStart={(e) => {
                                        e.dataTransfer.setData('text/plain', String(emp.id));
                                        e.dataTransfer.effectAllowed = 'move';
                                        setDraggedEmpId(emp.id);
                                      }}
                                      onDragEnd={() => {
                                        setDraggedEmpId(null);
                                        setHoveredPattern(null);
                                      }}
                                      onClick={(e) => {
                                        e.stopPropagation();
                                        setSelectedEmpId((curr) =>
                                          curr === emp.id ? null : emp.id
                                        );
                                      }}
                                      className={`cursor-grab active:cursor-grabbing inline-flex items-center gap-1 px-2 py-1 text-[11px] font-semibold border transition-colors ${
                                        isSel
                                          ? 'bg-[#9E7823] text-white border-[#7A5B11]'
                                          : 'bg-[#FAF9F6] text-[#122D4A] border-[#D5D0C5] hover:border-[#122D4A]'
                                      }`}
                                    >
                                      <GripVertical className="w-3 h-3 opacity-70" />
                                      <span className="truncate max-w-[110px]">{emp.name}</span>
                                    </button>
                                  );
                                })}
                                {patternEmployees.length > 14 && (
                                  <span className="text-[11px] font-mono-num text-[#5A6B7C] px-1">
                                    +{patternEmployees.length - 14}
                                  </span>
                                )}
                              </>
                            )}
                          </div>
                        </td>
                      </tr>
                    );
                  })}

                  {/* Live Coverage vs. Need Summary Row */}
                  <tr className="bg-[#F4F2EC] border-t border-[#D5D0C5] font-bold text-[#122D4A]">
                    <td className="py-2.5 px-3">
                      <span className="inline-flex items-center gap-1.5">
                        <Layers className="w-3.5 h-3.5 text-[#9E7823]" />
                        <span>{isAr ? 'الفائض / النقص المباشر' : 'Live Coverage Delta'}</span>
                      </span>
                    </td>
                    {liveCoverageDeficits.map((diff, dIdx) => (
                      <td
                        key={dIdx}
                        className={`py-2.5 px-2 text-center font-mono-num ${
                          diff < 0
                            ? 'bg-[#FCE8E6] text-[#C5221F]'
                            : 'bg-[#E6F4EA] text-[#137333]'
                        }`}
                      >
                        <div>{liveWeeklyCoverage[dIdx]}</div>
                        <div className="text-[10px]">
                          ({diff > 0 ? `+${diff}` : diff})
                        </div>
                      </td>
                    ))}
                    <td className="py-2.5 px-3 text-[11px] font-medium text-[#4A5E73]">
                      {isAr
                        ? 'يعكس التغطية الفعلية مقارنة بالاحتياج المطلوب لكل يوم'
                        : 'Shows live staffed headcount and daily surplus/shortage against required need'}
                    </td>
                  </tr>
                </tbody>
              </table>
            </div>
          )}
        </div>
      )}
    </section>
  );
};

export default InteractiveShiftGanttChart;
