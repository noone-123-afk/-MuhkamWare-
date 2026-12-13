/**
 * MuhkamWare — Decision Tree Utility Functions
 * دوال مساعدة عالية الدقة لتحويل العملات، تنسيق الأرقام، والنسب المئوية
 */

import Decimal from 'decimal.js';
import type { DecisionEngineInput } from './decisionTreeEngine';

export type SupportedCurrency = 'SAR' | 'USD' | 'EUR' | 'AED' | 'EGP' | 'KWD' | 'GBP';

/**
 * Reference exchange rates relative to 1 USD (configurable per call via customRates).
 */
export const DEFAULT_USD_FX_RATES: Record<SupportedCurrency, number> = {
  USD: 1.0,
  SAR: 3.75,
  AED: 3.6725,
  EUR: 0.92,
  GBP: 0.79,
  KWD: 0.307,
  EGP: 49.5,
};

/**
 * تحويل مبلغ مالي بين عملتين بدقة Decimal.js
 */
export function convertCurrencyAmount(
  amount: number,
  fromCurrency: string,
  toCurrency: string,
  customRates?: Partial<Record<string, number>>
): number {
  if (!Number.isFinite(amount)) return Number.NaN;
  const from = fromCurrency.trim().toUpperCase();
  const to = toCurrency.trim().toUpperCase();
  if (from === to) return new Decimal(amount).toDecimalPlaces(2).toNumber();

  const rates: Record<string, number> = {
    ...DEFAULT_USD_FX_RATES,
    ...(customRates ?? {}),
  };

  const fromRate = rates[from];
  const toRate = rates[to];
  if (!fromRate || !toRate || fromRate <= 0 || toRate <= 0) {
    throw new Error(`Unsupported currency conversion: ${from} -> ${to}`);
  }

  return new Decimal(amount)
    .div(fromRate)
    .times(toRate)
    .toDecimalPlaces(2)
    .toNumber();
}

/**
 * تحويل كامل مدخلات مصفوفة القرار (العوائد + التكاليف المبدئية + تكلفة الدراسة) إلى عملة موحدة
 */
export function convertDecisionInputCurrency(
  input: DecisionEngineInput,
  targetCurrency: string,
  customRates?: Partial<Record<string, number>>
): DecisionEngineInput {
  const from = (input.currency || input.currencies?.[0] || 'USD').trim().toUpperCase();
  const to = targetCurrency.trim().toUpperCase();

  return {
    ...input,
    currency: to,
    currencies: [to],
    studyCost:
      input.studyCost !== undefined
        ? convertCurrencyAmount(input.studyCost, from, to, customRates)
        : undefined,
    upfrontCosts: input.upfrontCosts?.map((c) =>
      convertCurrencyAmount(c, from, to, customRates)
    ),
    payoffMatrix: input.payoffMatrix.map((row) =>
      row.map((cell) => convertCurrencyAmount(cell, from, to, customRates))
    ),
  };
}

/**
 * تنسيق الأرقام الهندسية والمالية بفواصل واضحة
 */
export function formatEngineeringNumber(
  value: number,
  decimals = 2,
  locale = 'en-US'
): string {
  if (!Number.isFinite(value)) return '—';
  return value.toLocaleString(locale, {
    minimumFractionDigits: 0,
    maximumFractionDigits: Math.max(0, decimals),
  });
}

/**
 * تنسيق المبلغ مع رمز العملة
 */
export function formatCurrencyAmount(
  value: number,
  currency = 'SAR',
  decimals = 2
): string {
  if (!Number.isFinite(value)) return `— ${currency}`;
  return `${formatEngineeringNumber(value, decimals)} ${currency.trim().toUpperCase()}`;
}

/**
 * حساب النسبة المئوية بدقة Decimal.js
 */
export function calculatePercentage(
  part: number,
  total: number,
  decimals = 2
): number {
  if (!Number.isFinite(part) || !Number.isFinite(total) || total === 0) {
    return 0;
  }
  return new Decimal(part)
    .div(total)
    .times(100)
    .toDecimalPlaces(decimals)
    .toNumber();
}

/**
 * تحويل النسبة المئوية (مثل 35) إلى احتمال عشري (0.35)
 */
export function toProbabilityFraction(percentage: number, decimals = 6): number {
  if (!Number.isFinite(percentage)) return 0;
  return new Decimal(percentage)
    .div(100)
    .toDecimalPlaces(decimals)
    .toNumber();
}

/**
 * تنسيق الاحتمال العشري كنسبة مئوية مقروءة (مثل 0.35 -> "35.0%")
 */
export function toPercentageLabel(probability: number, decimals = 1): string {
  if (!Number.isFinite(probability)) return '0%';
  return `${new Decimal(probability).times(100).toFixed(decimals)}%`;
}

/**
 * تطبيع متجه الاحتمالات بدقة Decimal.js ليصبح المجموع 1.0000 تماماً
 */
export function normalizeProbabilitiesDecimal(probabilities: number[]): number[] {
  if (probabilities.length === 0) return [];
  const safe = probabilities.map((p) =>
    Number.isFinite(p) && p > 0 ? new Decimal(p) : new Decimal(0)
  );
  const sum = safe.reduce((acc, p) => acc.plus(p), new Decimal(0));

  if (sum.lte(0)) {
    const even = new Decimal(1).div(probabilities.length).toDecimalPlaces(4);
    const out = probabilities.map(() => even.toNumber());
    const rem = new Decimal(1).minus(
      even.times(probabilities.length - 1)
    );
    out[out.length - 1] = Math.max(0, rem.toDecimalPlaces(4).toNumber());
    return out;
  }

  const normalized = safe.map((p) => p.div(sum).toDecimalPlaces(4).toNumber());
  const headSum = normalized
    .slice(0, -1)
    .reduce((acc, v) => acc.plus(v), new Decimal(0));
  normalized[normalized.length - 1] = Math.max(
    0,
    new Decimal(1).minus(headSum).toDecimalPlaces(4).toNumber()
  );
  return normalized;
}

/**
 * استخراج نطاق العوائد (الحد الأدنى والأقصى والمدى) من مصفوفة القرار
 */
export function computePayoffSpan(payoffMatrix: number[][]): {
  min: number;
  max: number;
  span: number;
} {
  const flat = payoffMatrix.flat().filter((v) => Number.isFinite(v));
  if (flat.length === 0) return { min: 0, max: 0, span: 0 };
  const min = Math.min(...flat);
  const max = Math.max(...flat);
  return {
    min,
    max,
    span: new Decimal(max).minus(min).toDecimalPlaces(2).toNumber(),
  };
}

/**
 * تنسيق الأرقام مع فاصل الآلاف وعدد محدد من المنازل العشرية
 */
export const formatNumber = (
  value: number | string | Decimal,
  decimals = 2
): string => {
  const num = value instanceof Decimal ? value.toNumber() : Number(value);
  if (!Number.isFinite(num)) return '—';
  return num.toLocaleString('en-US', {
    minimumFractionDigits: Math.max(0, decimals),
    maximumFractionDigits: Math.max(0, decimals),
  });
};

/**
 * تنسيق العملة برمزها التقليدي ($، د.أ، €، £، ر.س، د.إ)
 */
export const formatCurrency = (
  value: number | string | Decimal,
  currency = 'USD',
  decimals = 2
): string => {
  const symbols: Record<string, string> = {
    USD: '$',
    JOD: 'د.أ',
    EUR: '€',
    GBP: '£',
    SAR: 'ر.س',
    AED: 'د.إ',
  };
  const code = currency.trim().toUpperCase();
  const symbol = symbols[code] || code;
  const formatted = formatNumber(value, decimals);
  return `${symbol} ${formatted}`;
};

/**
 * تنسيق النسبة المئوية (من نظام عشري 0..1 أو نسبة مئوية 0..100)
 */
export const formatPercentage = (
  value: number | string | Decimal,
  isDecimal = true,
  decimals = 2
): string => {
  const dec = value instanceof Decimal ? value : new Decimal(value);
  const percentage = isDecimal ? dec.times(100) : dec;
  return `${percentage.toFixed(Math.max(0, decimals))}%`;
};

/**
 * تحويل العملة باستخدام جدول أسعار صرف مباشر (مثل { USD_JOD: 0.709 }) أو خريطة أسعار مرجعية
 */
export const convertCurrency = (
  value: number,
  from: string,
  to: string,
  rates: Record<string, number> = {}
): number => {
  const fromCode = from.trim().toUpperCase();
  const toCode = to.trim().toUpperCase();
  if (fromCode === toCode) return value;

  const pairRate = rates[`${fromCode}_${toCode}`];
  if (typeof pairRate === 'number' && Number.isFinite(pairRate) && pairRate > 0) {
    return new Decimal(value).times(pairRate).toNumber();
  }

  const fromRate = rates[fromCode] ?? DEFAULT_USD_FX_RATES[fromCode as SupportedCurrency];
  const toRate = rates[toCode] ?? DEFAULT_USD_FX_RATES[toCode as SupportedCurrency];
  if (fromRate && toRate && fromRate > 0 && toRate > 0) {
    return new Decimal(value).div(fromRate).times(toRate).toNumber();
  }

  throw new Error(`سعر الصرف غير متاح: ${fromCode} إلى ${toCode}`);
};

/**
 * توليد معرّف فريد لعقد وشجرات القرار
 */
export const generateId = (): string =>
  `dt_${Date.now()}_${Math.random().toString(36).slice(2, 11)}`;

/**
 * استنساخ عميق للكائن
 */
export const deepClone = <T>(obj: T): T => JSON.parse(JSON.stringify(obj)) as T;

/**
 * التحقق من صحة صيغة البريد الإلكتروني
 */
export const isValidEmail = (email: string): boolean => {
  const regex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  return regex.test(email.trim());
};

/**
 * دالة تأخير التنفيذ (Debounce)
 */
export const debounce = <Args extends unknown[]>(
  func: (...args: Args) => void,
  wait: number
): ((...args: Args) => void) => {
  let timeout: ReturnType<typeof setTimeout> | undefined;
  return (...args: Args) => {
    if (timeout !== undefined) clearTimeout(timeout);
    timeout = setTimeout(() => {
      timeout = undefined;
      func(...args);
    }, wait);
  };
};

/**
 * دالة تحديد معدل التنفيذ (Throttle)
 */
export const throttle = <Args extends unknown[]>(
  func: (...args: Args) => void,
  limit: number
): ((...args: Args) => void) => {
  let inThrottle = false;
  return (...args: Args) => {
    if (!inThrottle) {
      func(...args);
      inThrottle = true;
      setTimeout(() => {
        inThrottle = false;
      }, limit);
    }
  };
};

/**
 * تحميل البيانات كملف JSON في المتصفح
 */
export const downloadJSON = (
  data: unknown,
  filename = 'decision-tree-data.json'
): void => {
  const json = JSON.stringify(data, null, 2);
  const blob = new Blob([json], { type: 'application/json' });
  const url = URL.createObjectURL(blob);

  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
};

/**
 * تحليل نص CSV إلى مصفوفة كائنات مهيكلة
 */
export const parseCSV = (csv: string): Array<Record<string, string | number>> => {
  const lines = csv
    .trim()
    .split(/\r?\n/)
    .filter((l) => l.trim().length > 0);
  if (lines.length < 2) return [];
  const headers = lines[0].split(',').map((h) => h.trim());

  return lines.slice(1).map((line) => {
    const values = line.split(',').map((v) => v.trim());
    const obj: Record<string, string | number> = {};
    headers.forEach((header, idx) => {
      const raw = values[idx] ?? '';
      obj[header] =
        raw !== '' && !Number.isNaN(Number(raw)) ? Number(raw) : raw;
    });
    return obj;
  });
};

/**
 * حساب الإحصائيات الأساسية لمصفوفة قيم (المتوسط، الوسيط، الأدنى، الأقصى، الانحراف المعياري)
 */
export const calculateStatistics = (
  values: number[]
): { mean: number; median: number; min: number; max: number; stdDev: number } => {
  if (!values || values.length === 0) {
    throw new Error('مصفوفة القيم فارغة');
  }

  const sorted = [...values].sort((a, b) => a - b);
  const n = sorted.length;

  const meanDec = values
    .reduce((sum, v) => sum.plus(v), new Decimal(0))
    .div(n);
  const mean = meanDec.toNumber();

  const median =
    n % 2 === 0
      ? new Decimal(sorted[n / 2 - 1]).plus(sorted[n / 2]).div(2).toNumber()
      : sorted[Math.floor(n / 2)];

  const min = sorted[0];
  const max = sorted[n - 1];

  const varianceDec = values
    .reduce((sum, v) => sum.plus(new Decimal(v).minus(meanDec).pow(2)), new Decimal(0))
    .div(n);
  const stdDev = varianceDec.sqrt().toNumber();

  return { mean, median, min, max, stdDev };
};

/**
 * قلب مصفوفة العوائد بين تمثيل [حالة][بديل] (صيغة الكتب المرجعية) و [بديل][حالة]
 */
export function transposePayoffMatrix<T>(matrix: T[][]): T[][] {
  if (!Array.isArray(matrix) || matrix.length === 0) return [];
  const colCount = matrix[0]?.length ?? 0;
  return Array.from({ length: colCount }, (_, colIdx) =>
    matrix.map((row) => row[colIdx])
  );
}

export default {
  formatNumber,
  formatCurrency,
  formatPercentage,
  convertCurrency,
  generateId,
  deepClone,
  isValidEmail,
  debounce,
  throttle,
  downloadJSON,
  parseCSV,
  calculateStatistics,
  transposePayoffMatrix,
  convertCurrencyAmount,
  convertDecisionInputCurrency,
  formatEngineeringNumber,
  formatCurrencyAmount,
  calculatePercentage,
  toProbabilityFraction,
  toPercentageLabel,
  normalizeProbabilitiesDecimal,
  computePayoffSpan,
};

