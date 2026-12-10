import Decimal from 'decimal.js';
import {
  buildChkSuite,
  convertTimeUnit,
  decimalRound,
  evaluateChk04UnitConsistency,
  evaluateChk05NonNegativity,
  evaluateChk06Precedence,
  type ChkSuiteReport,
  type TimeUnit,
} from './chkEngine';

export interface LineTaskInput {
  id: string;
  nameAr: string;
  nameEn: string;
  time: number; // in selected unit
  predecessors: string[]; // task IDs
}

export interface LineBalanceInput {
  availableTime: number;
  timeUnit: TimeUnit; // 'min' | 'hr'
  dailyDemand: number;
  tasks: LineTaskInput[];
}

export interface BalancedStation {
  stationNumber: number;
  tasks: Array<{
    id: string;
    nameAr: string;
    nameEn: string;
    timeMin: number;
    predecessors: string[];
  }>;
  stationTimeMin: number;
  idleTimeMin: number;
  utilizationPct: number;
}

export interface LineBalanceResult {
  valid: boolean;
  errorType: 'empty' | 'math' | null;
  errorMessageAr: string | null;
  errorMessageEn: string | null;
  availableTimeMin: number;
  taktTimeMin: number;
  totalTaskTimeMin: number;
  theoreticalMinStationsExact: number;
  theoreticalMinStations: number;
  actualStations: number;
  lineEfficiencyPct: number;
  balanceDelayPct: number;
  totalIdleTimeMin: number;
  stations: BalancedStation[];
  chkReport: ChkSuiteReport;
}

export const DEFAULT_LINE_BALANCE_INPUT: LineBalanceInput = {
  availableTime: 480, // 8 hours in minutes
  timeUnit: 'min',
  dailyDemand: 60,
  tasks: [
    { id: 'A', nameAr: 'تحضير الهيكل الأساسي', nameEn: 'Prepare Base Frame', time: 5, predecessors: [] },
    { id: 'B', nameAr: 'تثبيت وحدة الطاقة', nameEn: 'Mount Power Unit', time: 3, predecessors: ['A'] },
    { id: 'C', nameAr: 'تركيب الدوائر والحساسات', nameEn: 'Install Sensors & Wiring', time: 6, predecessors: ['A'] },
    { id: 'D', nameAr: 'تجميع الغطاء الواقي', nameEn: 'Assemble Protective Housing', time: 4, predecessors: ['B', 'C'] },
    { id: 'E', nameAr: 'معايرة واختبار الأداء', nameEn: 'Calibration & QA Test', time: 5, predecessors: ['D'] },
    { id: 'F', nameAr: 'التغليف النهائي والملصق', nameEn: 'Final Packaging & Labeling', time: 3, predecessors: ['E'] },
  ],
};

function detectCycleAndMissing(tasks: LineTaskInput[]): {
  hasMissingPredecessors: boolean;
  hasCycle: boolean;
} {
  const idSet = new Set(tasks.map((t) => t.id.trim().toUpperCase()));
  let hasMissing = false;
  const inDegree = new Map<string, number>();
  const adj = new Map<string, string[]>();

  idSet.forEach((id) => {
    inDegree.set(id, 0);
    adj.set(id, []);
  });

  for (const task of tasks) {
    const curId = task.id.trim().toUpperCase();
    for (const rawPred of task.predecessors) {
      const predId = rawPred.trim().toUpperCase();
      if (!predId) continue;
      if (!idSet.has(predId) || predId === curId) {
        hasMissing = true;
        continue;
      }
      adj.get(predId)!.push(curId);
      inDegree.set(curId, (inDegree.get(curId) ?? 0) + 1);
    }
  }

  const queue: string[] = [];
  inDegree.forEach((deg, id) => {
    if (deg === 0) queue.push(id);
  });

  let visited = 0;
  while (queue.length > 0) {
    const node = queue.shift()!;
    visited++;
    for (const next of adj.get(node) ?? []) {
      const nextDeg = (inDegree.get(next) ?? 0) - 1;
      inDegree.set(next, nextDeg);
      if (nextDeg === 0) queue.push(next);
    }
  }

  return {
    hasMissingPredecessors: hasMissing,
    hasCycle: visited < idSet.size,
  };
}

/**
 * Pure processing engine for Assembly Line Balancing using Ranked Positional Weight (RPW)
 * + Decimal.js precision.
 */
export function solveLineBalancing(input: LineBalanceInput): LineBalanceResult {
  const availableValid = Number.isFinite(input.availableTime) && input.availableTime > 0;
  const demandValid = Number.isFinite(input.dailyDemand) && input.dailyDemand > 0;
  const availableTimeMin = availableValid
    ? convertTimeUnit(input.availableTime, input.timeUnit, 'min')
    : Number.NaN;

  const hasEmptyTaskFields =
    !Number.isFinite(input.availableTime) ||
    !Number.isFinite(input.dailyDemand) ||
    input.tasks.length === 0 ||
    input.tasks.some((t) => !t.id.trim() || !Number.isFinite(t.time));

  const nonNegRule = evaluateChk05NonNegativity([
    { labelAr: 'وقت الإنتاج المتاح', labelEn: 'Available Time', value: input.availableTime, strictlyPositive: true },
    { labelAr: 'الطلب اليومي', labelEn: 'Daily Demand', value: input.dailyDemand, strictlyPositive: true },
    ...input.tasks.map((t) => ({
      labelAr: `زمن المهمة ${t.id || '?'}`,
      labelEn: `Task ${t.id || '?'} Time`,
      value: t.time,
      strictlyPositive: true,
    })),
  ]);

  const normalizedTasks = input.tasks.map((t) => ({
    ...t,
    id: t.id.trim().toUpperCase(),
    timeMin: Number.isFinite(t.time)
      ? convertTimeUnit(t.time, input.timeUnit, 'min')
      : Number.NaN,
    predecessors: t.predecessors.map((p) => p.trim().toUpperCase()).filter(Boolean),
  }));

  const taktTimeMin =
    availableValid && demandValid
      ? new Decimal(availableTimeMin).div(new Decimal(input.dailyDemand)).toDecimalPlaces(4).toNumber()
      : Number.NaN;

  const { hasMissingPredecessors, hasCycle } = detectCycleAndMissing(normalizedTasks);
  const exceedsTaktCount = Number.isFinite(taktTimeMin)
    ? normalizedTasks.filter((t) => Number.isFinite(t.timeMin) && t.timeMin > taktTimeMin + 1e-6).length
    : 0;

  const chk04 = evaluateChk04UnitConsistency({
    inputUnitLabelAr: input.timeUnit === 'hr' ? 'ساعة' : 'دقيقة',
    inputUnitLabelEn: input.timeUnit === 'hr' ? 'Hours' : 'Minutes',
    normalizedUnitLabelAr: 'دقيقة / وحدة',
    normalizedUnitLabelEn: 'min / unit',
    isNormalized: availableValid && demandValid && nonNegRule.status === 'pass',
  });

  const chk06 = evaluateChk06Precedence({
    hasMissingPredecessors,
    hasCycle,
    exceedsTaktCount,
    taskCount: normalizedTasks.length,
  });

  const chkReport = buildChkSuite([nonNegRule, chk04, chk06]);

  if (hasEmptyTaskFields || !chkReport.allPassed || !Number.isFinite(taktTimeMin)) {
    const errorType: 'empty' | 'math' = hasEmptyTaskFields ? 'empty' : 'math';
    return {
      valid: false,
      errorType,
      errorMessageAr:
        errorType === 'empty'
          ? 'يرجى ملء جميع الحقول المطلوبة'
          : 'تنبيه: البيانات المدخلة غير متسقة رياضياً — راجع ورقة الفحص الذاتي (CHK) للتفاصيل.',
      errorMessageEn:
        errorType === 'empty'
          ? 'Please fill in all required fields.'
          : 'Validation alert: inputs contain mathematical or precedence conflicts (see CHK Sheet).',
      availableTimeMin: Number.isFinite(availableTimeMin) ? availableTimeMin : 0,
      taktTimeMin: Number.isFinite(taktTimeMin) ? taktTimeMin : 0,
      totalTaskTimeMin: 0,
      theoreticalMinStationsExact: 0,
      theoreticalMinStations: 0,
      actualStations: 0,
      lineEfficiencyPct: 0,
      balanceDelayPct: 0,
      totalIdleTimeMin: 0,
      stations: [],
      chkReport,
    };
  }

  // Compute Ranked Positional Weight (RPW) = task time + sum of all following tasks
  const taskMap = new Map(normalizedTasks.map((t) => [t.id, t]));
  const successorsMap = new Map<string, string[]>();
  normalizedTasks.forEach((t) => successorsMap.set(t.id, []));
  normalizedTasks.forEach((t) => {
    t.predecessors.forEach((p) => {
      successorsMap.get(p)?.push(t.id);
    });
  });

  const collectAllSuccessors = (id: string, acc = new Set<string>()): Set<string> => {
    for (const s of successorsMap.get(id) ?? []) {
      if (!acc.has(s)) {
        acc.add(s);
        collectAllSuccessors(s, acc);
      }
    }
    return acc;
  };

  const rpwMap = new Map<string, number>();
  normalizedTasks.forEach((t) => {
    const desc = collectAllSuccessors(t.id);
    let weight = new Decimal(t.timeMin);
    desc.forEach((dId) => {
      const dt = taskMap.get(dId);
      if (dt) weight = weight.plus(new Decimal(dt.timeMin));
    });
    rpwMap.set(t.id, weight.toNumber());
  });

  // Assign tasks sequentially to workstations respecting precedence & Takt Time
  const assigned = new Set<string>();
  const stations: BalancedStation[] = [];

  while (assigned.size < normalizedTasks.length) {
    let remainingTime = new Decimal(taktTimeMin);
    const stationTasks: BalancedStation['tasks'] = [];
    let addedInStation = true;

    while (addedInStation) {
      addedInStation = false;
      const candidates = normalizedTasks
        .filter((t) => {
          if (assigned.has(t.id)) return false;
          const predsReady = t.predecessors.every((p) => assigned.has(p));
          if (!predsReady) return false;
          return new Decimal(t.timeMin).lte(remainingTime.plus(1e-6));
        })
        .sort((a, b) => (rpwMap.get(b.id) ?? 0) - (rpwMap.get(a.id) ?? 0));

      if (candidates.length > 0) {
        const chosen = candidates[0];
        assigned.add(chosen.id);
        remainingTime = remainingTime.minus(new Decimal(chosen.timeMin));
        stationTasks.push({
          id: chosen.id,
          nameAr: chosen.nameAr,
          nameEn: chosen.nameEn,
          timeMin: decimalRound(chosen.timeMin, 3),
          predecessors: chosen.predecessors,
        });
        addedInStation = true;
      }
    }

    const stationTimeDec = stationTasks.reduce(
      (sum, t) => sum.plus(new Decimal(t.timeMin)),
      new Decimal(0)
    );
    const idleDec = Decimal.max(0, new Decimal(taktTimeMin).minus(stationTimeDec));
    const utilPct = stationTimeDec.div(new Decimal(taktTimeMin)).times(100);

    stations.push({
      stationNumber: stations.length + 1,
      tasks: stationTasks,
      stationTimeMin: stationTimeDec.toDecimalPlaces(3).toNumber(),
      idleTimeMin: idleDec.toDecimalPlaces(3).toNumber(),
      utilizationPct: utilPct.toDecimalPlaces(2).toNumber(),
    });
  }

  const totalTaskTimeDec = normalizedTasks.reduce(
    (sum, t) => sum.plus(new Decimal(t.timeMin)),
    new Decimal(0)
  );
  const theoreticalExact = totalTaskTimeDec.div(new Decimal(taktTimeMin));
  const theoreticalMinStations = Math.ceil(theoreticalExact.toNumber() - 1e-9);
  const actualStations = stations.length;
  const lineEfficiency = totalTaskTimeDec
    .div(new Decimal(actualStations).times(new Decimal(taktTimeMin)))
    .times(100);
  const balanceDelay = new Decimal(100).minus(lineEfficiency);
  const totalIdle = stations.reduce(
    (sum, s) => sum.plus(new Decimal(s.idleTimeMin)),
    new Decimal(0)
  );

  return {
    valid: true,
    errorType: null,
    errorMessageAr: null,
    errorMessageEn: null,
    availableTimeMin: decimalRound(availableTimeMin, 2),
    taktTimeMin: decimalRound(taktTimeMin, 3),
    totalTaskTimeMin: totalTaskTimeDec.toDecimalPlaces(3).toNumber(),
    theoreticalMinStationsExact: theoreticalExact.toDecimalPlaces(3).toNumber(),
    theoreticalMinStations,
    actualStations,
    lineEfficiencyPct: lineEfficiency.toDecimalPlaces(2).toNumber(),
    balanceDelayPct: balanceDelay.toDecimalPlaces(2).toNumber(),
    totalIdleTimeMin: totalIdle.toDecimalPlaces(3).toNumber(),
    stations,
    chkReport,
  };
}
