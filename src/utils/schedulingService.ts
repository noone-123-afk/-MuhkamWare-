/**
 * MuhkamWare — Production, Shift Scheduling & Internal Transport Service Layer
 * طبقة الخدمة والتنسيق بين التحقق المسبق (Pre-CHK) والمحرك الحسابي (Engine) والتحقق البعدي (Output CHK)
 */

import Decimal from 'decimal.js';
import type { ChkSuiteReport } from './chkEngine';
import type { SchedulingChkInputData } from './schedulingChk';
import {
  getValidationReport,
  type SchedulingMiddlewareReport,
  toSchedulingChkSuiteReport,
  validationMiddleware,
} from './schedulingChkMiddleware';
import {
  calculateCycleTime,
  calculateInternalTransportCost,
  calculateOee,
  calculateOeeFromShopFloorData,
  calculateShiftCapacity,
  calculateUtilizationRate,
  type CycleTimeResult,
  type InternalTransportResult,
  type OeeResult,
  type ShiftCapacityResult,
  type UtilizationResult,
} from './schedulingEngine';
import {
  formatFixedDecimal,
  formatSchedulingCurrency,
  formatSchedulingNumber,
  formatSchedulingPercentage,
  normalizeSchedulingData,
  type SchedulingRawInput,
} from './schedulingUtils';

export interface SchedulingServiceInput extends SchedulingRawInput {
  mode?: 'shift' | 'oee' | 'integrated';
  /** في وضع OEE أو المدمج يمكن تمرير A, P, Q جاهزة أو بيانات الورشة الفعلية */
  availability?: number;
  performance?: number;
  qualityRate?: number;
  /** سقف التوقف المسموح أو مسارات النقل الإضافية */
  weeklyNeed?: number[];
  maxStaff?: number | null;
  mheCount?: number;
}

export interface SchedulingComputedResults {
  cycleTime: CycleTimeResult;
  shiftCapacity: ShiftCapacityResult;
  utilization: UtilizationResult;
  oee: OeeResult | null;
  transport: InternalTransportResult | null;
  summary4Decimals: {
    netAvailableTimeMin: string;
    taktTimeMinPerUnit: string;
    effectiveCapacityUnits: string;
    utilizationPercent: string;
    oeePercent: string | null;
    transportCost: string | null;
  };
}

export interface SchedulingServiceResponse {
  success: boolean;
  status: 'ok' | 'validation_failed' | 'engine_error';
  executedAt: string;
  currency: string;
  results: SchedulingComputedResults | null;
  recommendation: string | null;
  recommendationAr: string | null;
  recommendationEn: string | null;
  chkPreReport: SchedulingMiddlewareReport;
  chkPostReport: SchedulingMiddlewareReport | null;
  chkReport: ChkSuiteReport;
  humanReadableReport: string;
  auditLog: string[];
  error: string | null;
}

/**
 * توليد توصية هندسية مهنية تفسر مؤشرات الجدولة والـ OEE والنقل.
 * Generates an actionable bilingual engineering recommendation interpreting KPI results.
 *
 * @param results المخرجات المحسوبة من المحرك
 * @param language لغة التوصية المطلوبة ('ar' | 'en')
 * @returns نص التوصية الهندسية
 */
export function generateEngineeringRecommendation(
  results: SchedulingComputedResults,
  language: 'ar' | 'en' = 'ar'
): string {
  const { utilization, shiftCapacity, oee, transport } = results;
  const notesAr: string[] = [];
  const notesEn: string[] = [];

  if (utilization.utilizationPercent > 100) {
    notesAr.push(
      `معدل الاستخدام (${utilization.utilizationPercent.toFixed(2)}%) يتجاوز السعة القصوى؛ يُوصى بإضافة وردية أو ساعات عمل إضافي أو تقسيم الدفعة على خط موازٍ.`
    );
    notesEn.push(
      `Utilization (${utilization.utilizationPercent.toFixed(2)}%) exceeds 100% capacity; add overtime, an extra shift, or split load across a parallel line.`
    );
  } else if (utilization.utilizationPercent >= 85) {
    notesAr.push(
      `معدل الاستخدام مرتفع جداً (${utilization.utilizationPercent.toFixed(2)}%) ويقترب من الاختناق؛ يُوصى بتقليل وقت التجهيز (SMED) أو جدولة هامش أمان.`
    );
    notesEn.push(
      `Utilization is high (${utilization.utilizationPercent.toFixed(2)}%) near the bottleneck threshold; apply SMED setup reduction or buffer capacity.`
    );
  } else {
    notesAr.push(
      `معدل الاستخدام متوازن (${utilization.utilizationPercent.toFixed(2)}%) مع هامش زمني فائض قدره ${shiftCapacity.slackTimeMin.toFixed(1)} دقيقة.`
    );
    notesEn.push(
      `Capacity utilization is well balanced (${utilization.utilizationPercent.toFixed(2)}%) leaving ${shiftCapacity.slackTimeMin.toFixed(1)} min of slack time.`
    );
  }

  const setupShare = new Decimal(shiftCapacity.setupTimeMin)
    .div(shiftCapacity.shiftDurationMin)
    .times(100)
    .toNumber();
  if (setupShare > 25) {
    notesAr.push(
      `زمن التجهيز يستنزف ${setupShare.toFixed(1)}% من الوردية؛ طبّق التجهيز السريع (SMED) لاستعادة السعة المهدرة.`
    );
    notesEn.push(
      `Setup consumes ${setupShare.toFixed(1)}% of the shift; deploy SMED quick-changeover to recover lost capacity.`
    );
  }

  if (oee) {
    if (oee.oeePercent < 65) {
      notesAr.push(
        `الفعالية الشاملة OEE = ${oee.oeePercent.toFixed(2)}% (أقل من الحد المقبول 65%)؛ راجع الأعطال والسرعة ونسبة المعيبة فوراً.`
      );
      notesEn.push(
        `OEE = ${oee.oeePercent.toFixed(2)}% (< 65% threshold); investigate downtime, speed losses, and scrap immediately.`
      );
    } else if (oee.oeePercent >= 85) {
      notesAr.push(
        `أداء عالمي المستوى: OEE = ${oee.oeePercent.toFixed(2)}% (≥ 85%).`
      );
      notesEn.push(
        `World-class equipment effectiveness achieved: OEE = ${oee.oeePercent.toFixed(2)}% (≥ 85%).`
      );
    } else {
      notesAr.push(
        `مستوى OEE مقبول (${oee.oeePercent.toFixed(2)}%) مع فرصة للرفع نحو المعيار العالمي 85%.`
      );
      notesEn.push(
        `OEE is moderate (${oee.oeePercent.toFixed(2)}%) with optimization headroom toward the 85% benchmark.`
      );
    }
  }

  if (transport) {
    notesAr.push(
      `كلفة النقل الداخلي المجدول = ${formatSchedulingNumber(transport.totalTransportCost, 2)} (${transport.tripsCount} رحلات).`
    );
    notesEn.push(
      `Scheduled internal transport cost = ${formatSchedulingNumber(transport.totalTransportCost, 2)} across ${transport.tripsCount} trip(s).`
    );
  }

  return (language === 'ar' ? notesAr : notesEn).join(' ');
}

/**
 * دورة الخدمة الكاملة للتحليل الهندسي وجدولة الورشيات والنقل:
 * 1. تطبيع المدخلات وتوحيد الوحدات
 * 2. تشغيل بوابة التحقق المسبقة (Pre-CHK)
 * 3. استدعاء دوال المحرك الحسابي المعزول (Engine)
 * 4. تشغيل بوابة التحقق البعدية (Output CHK) لضمان منطقية المخرجات (مثل OEE <= 100%)
 * 5. إرجاع كائن النتائج الكامل والتوصية وتقرير الفحص
 */
export function performFullCalculation(
  rawInput: SchedulingServiceInput,
  language: 'ar' | 'en' = 'ar'
): SchedulingServiceResponse {
  const executedAt = new Date().toISOString();
  const auditLog: string[] = [];

  try {
    const norm = normalizeSchedulingData(rawInput);

    const hasTransport =
      norm.transportDistance !== undefined &&
      norm.transportQuantity !== undefined &&
      norm.costPerUnitDistance !== undefined;

    const chkInput: SchedulingChkInputData = {
      demand: norm.demand,
      shiftDuration: norm.shiftDuration,
      idealCycleTime: norm.idealCycleTime,
      cycleTime: norm.cycleTime,
      setupTime: norm.setupTime,
      downtime: norm.downtime,
      totalProduced: norm.totalProduced,
      defectiveUnits: norm.defectiveUnits,
      availability: rawInput.availability,
      performance: rawInput.performance,
      qualityRate: rawInput.qualityRate,
      mheSpeedMPerMin: norm.mheSpeedMPerMin,
      trafficFactor: norm.trafficFactor,
      mheCount: rawInput.mheCount,
      weeklyNeed: rawInput.weeklyNeed,
      maxStaff: rawInput.maxStaff,
      transportRoutes: hasTransport
        ? [
            {
              routeName: 'Primary Route',
              quantity: norm.transportQuantity!,
              batchCapacity: norm.batchCapacity,
              distanceMeters: norm.transportDistance!,
              loadUnloadTimeMin: norm.loadUnloadTimeMin,
            },
          ]
        : undefined,
    };

    // 1. Pre-CHK Gate
    const chkPreReport = validationMiddleware(chkInput, null, { lang: language });
    if (!chkPreReport.canProceed) {
      auditLog.push(
        language === 'ar'
          ? `فشل الفحص المسبق عند: ${chkPreReport.criticalErrors.map((e) => e.code).join(', ')}`
          : `Pre-validation halted at: ${chkPreReport.criticalErrors.map((e) => e.code).join(', ')}`
      );

      return {
        success: false,
        status: 'validation_failed',
        executedAt,
        currency: norm.currency,
        results: null,
        recommendation: null,
        recommendationAr: null,
        recommendationEn: null,
        chkPreReport,
        chkPostReport: null,
        chkReport: toSchedulingChkSuiteReport(chkPreReport),
        humanReadableReport: getValidationReport(chkPreReport, language),
        auditLog,
        error:
          language === 'ar' ? chkPreReport.message : chkPreReport.messageEn,
      };
    }

    // 2. Engine Execution
    const shiftCapacity = calculateShiftCapacity(
      norm.shiftDuration,
      norm.setupTime,
      norm.cycleTime,
      norm.demand
    );
    const cycleTime = calculateCycleTime(
      norm.demand,
      shiftCapacity.netAvailableTimeMin
    );
    const utilization = calculateUtilizationRate(
      shiftCapacity.requiredRunTimeMin,
      shiftCapacity.netAvailableTimeMin
    );

    let oee: OeeResult | null = null;
    if (
      rawInput.availability !== undefined &&
      rawInput.performance !== undefined &&
      rawInput.qualityRate !== undefined
    ) {
      oee = calculateOee(
        rawInput.availability,
        rawInput.performance,
        rawInput.qualityRate
      );
    } else if (norm.totalProduced !== undefined) {
      oee = calculateOeeFromShopFloorData({
        plannedOperatingTimeMin: norm.shiftDuration,
        downtimeMin: norm.downtime,
        setupTimeMin: norm.setupTime,
        actualOutput: norm.totalProduced,
        idealOutputInAvailableTime: norm.idealOutputInAvailableTime,
        idealCycleTimeMin: norm.idealCycleTime,
        defectiveUnits: norm.defectiveUnits,
      });
    }

    let transport: InternalTransportResult | null = null;
    if (hasTransport) {
      transport = calculateInternalTransportCost(
        norm.transportDistance!,
        norm.transportQuantity!,
        norm.costPerUnitDistance!,
        {
          batchCapacity: norm.batchCapacity,
          speedPerMin: norm.mheSpeedMPerMin,
          loadUnloadTimeMin: norm.loadUnloadTimeMin,
          trafficFactor: norm.trafficFactor,
        }
      );
    }

    // 3. Output CHK Gate (CHK-Output)
    const chkPostReport = validationMiddleware(
      chkInput,
      {
        utilizationRate: utilization.utilizationPercent,
        availability: oee?.availabilityRatio,
        performance: oee?.performanceRatio,
        qualityRate: oee?.qualityRatio,
        runTime: new Decimal(norm.shiftDuration)
          .minus(norm.setupTime)
          .minus(norm.downtime)
          .toNumber(),
      },
      { lang: language }
    );

    if (oee && oee.oeePercent > 100.0001) {
      throw new Error(
        language === 'ar'
          ? `فشل CHK للمخرجات: قيمة OEE (${oee.oeePercent}%) لا يمكن أن تتجاوز 100%.`
          : `Output CHK failed: OEE (${oee.oeePercent}%) cannot exceed 100%.`
      );
    }

    if (!chkPostReport.canProceed) {
      return {
        success: false,
        status: 'validation_failed',
        executedAt,
        currency: norm.currency,
        results: null,
        recommendation: null,
        recommendationAr: null,
        recommendationEn: null,
        chkPreReport,
        chkPostReport,
        chkReport: toSchedulingChkSuiteReport(chkPostReport),
        humanReadableReport: getValidationReport(chkPostReport, language),
        auditLog,
        error:
          language === 'ar' ? chkPostReport.message : chkPostReport.messageEn,
      };
    }

    const computed: SchedulingComputedResults = {
      cycleTime,
      shiftCapacity,
      utilization,
      oee,
      transport,
      summary4Decimals: {
        netAvailableTimeMin: formatFixedDecimal(shiftCapacity.netAvailableTimeMin, 4),
        taktTimeMinPerUnit: cycleTime.cycleTimeFixed4,
        effectiveCapacityUnits: shiftCapacity.effectiveCapacityFixed4,
        utilizationPercent: utilization.utilizationFixed4,
        oeePercent: oee ? oee.oeePercentFixed4 : null,
        transportCost: transport ? transport.totalCostFixed4 : null,
      },
    };

    const recommendationAr = generateEngineeringRecommendation(computed, 'ar');
    const recommendationEn = generateEngineeringRecommendation(computed, 'en');
    const recommendation = language === 'ar' ? recommendationAr : recommendationEn;

    auditLog.push(
      language === 'ar'
        ? `نجاح الحساب: Takt=${cycleTime.cycleTimeFixed4} د/وحدة · السعة=${shiftCapacity.effectiveCapacityFixed4} · الاستخدام=${formatSchedulingPercentage(utilization.utilizationPercent, false, 2)}${
            transport ? ` · النقل=${formatSchedulingCurrency(transport.totalTransportCost, norm.currency)}` : ''
          }`
        : `Calculation complete: Takt=${cycleTime.cycleTimeFixed4} min/u · Cap=${shiftCapacity.effectiveCapacityFixed4} · U=${formatSchedulingPercentage(utilization.utilizationPercent, false, 2)}${
            transport ? ` · Transport=${formatSchedulingCurrency(transport.totalTransportCost, norm.currency)}` : ''
          }`
    );

    return {
      success: true,
      status: 'ok',
      executedAt,
      currency: norm.currency,
      results: computed,
      recommendation,
      recommendationAr,
      recommendationEn,
      chkPreReport,
      chkPostReport,
      chkReport: toSchedulingChkSuiteReport(chkPostReport),
      humanReadableReport: getValidationReport(chkPostReport, language),
      auditLog,
      error: null,
    };
  } catch (err: unknown) {
    const message =
      err instanceof Error ? err.message : 'Unexpected scheduling engine error.';
    const fallbackChk = validationMiddleware(
      {
        demand: Number.NaN,
        shiftDuration: Number.NaN,
        idealCycleTime: Number.NaN,
        setupTime: Number.NaN,
      },
      null,
      { lang: language }
    );
    auditLog.push(message);

    return {
      success: false,
      status: 'engine_error',
      executedAt,
      currency: (rawInput.currency || 'USD').trim().toUpperCase(),
      results: null,
      recommendation: null,
      recommendationAr: null,
      recommendationEn: null,
      chkPreReport: fallbackChk,
      chkPostReport: null,
      chkReport: toSchedulingChkSuiteReport(fallbackChk),
      humanReadableReport: message,
      auditLog,
      error: message,
    };
  }
}

export default {
  performFullCalculation,
  generateEngineeringRecommendation,
};
