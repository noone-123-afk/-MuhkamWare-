import React, { useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  AlertTriangle,
  ArrowDownUp,
  ArrowLeft,
  ArrowRight,
  Check,
  CheckSquare,
  Download,
  Loader2,
  Play,
  Plus,
  RotateCcw,
  Trash2,
} from 'lucide-react';
import { useLanguage } from '../contexts/LanguageContext';

interface NoulAnswer {
  type: 'noul';
  noul: number;
  confidence: number;
}

interface ChoiceAnswer {
  type: 'choice';
  choice: string;
  probabilities: Record<string, number>;
  confidence: number;
}

interface ScoreAnswer {
  type: 'score';
  score: number;
  probabilities: Record<string, number>;
  legend: Record<string, string>;
  confidence: number;
}

type DecisionAnswer = NoulAnswer | ChoiceAnswer | ScoreAnswer;

interface EvaluateApiResponse {
  model: string;
  answers: Record<string, DecisionAnswer>;
  usage?: {
    total_input_tokens?: number;
    total_output_tokens?: number;
    total_tokens?: number;
  } | null;
  latencyMs?: number;
  error?: string;
}

interface TriageItem {
  id: string;
  title: string;
  refTag: string;
  text: string;
  answers?: Record<string, DecisionAnswer>;
  latencyMs?: number;
  error?: string;
  status: 'idle' | 'running' | 'done' | 'error';
}

interface ChoiceOptionDef {
  key: string;
  labelAr: string;
  labelEn: string;
  description: string;
}

interface TriagePresetConfig {
  id: 'capex' | 'supplier' | 'custom';
  titleAr: string;
  titleEn: string;
  subtitleAr: string;
  subtitleEn: string;
  gateKey: string;
  gateLabelAr: string;
  gateLabelEn: string;
  gateInstructions: string;
  gateTrueDesc: string;
  gateFalseDesc: string;
  secondaryGateKey: string;
  secondaryGateLabelAr: string;
  secondaryGateLabelEn: string;
  secondaryGateInstructions: string;
  choiceKey: string;
  choiceLabelAr: string;
  choiceLabelEn: string;
  choiceInstructions: string;
  choiceOptions: ChoiceOptionDef[];
  scoreKey: string;
  scoreLabelAr: string;
  scoreLabelEn: string;
  scoreInstructions: string;
  scoreLevels: string[];
  itemsAr: Omit<TriageItem, 'status'>[];
  itemsEn: Omit<TriageItem, 'status'>[];
}

const CAPEX_PRESET: TriagePresetConfig = {
  id: 'capex',
  titleAr: 'فرز وتقييم مشاريع التوسع والأتمتة (CapEx)',
  titleEn: 'CapEx & Industrial Automation Triage',
  subtitleAr: 'تصنيف مقترحات المصانع عبر بوابات الجدوى، التوجيه الإداري، وسلم الجاهزية.',
  subtitleEn: 'Evaluate plant capital requests with yes/no feasibility gates, routing choice, and readiness rubric.',
  gateKey: 'roi_justified',
  gateLabelAr: 'جدوى العائد الاقتصادي',
  gateLabelEn: 'ROI Justified',
  gateInstructions:
    'Does this proposal provide quantifiable operational savings, throughput gains, or payback justification?',
  gateTrueDesc: 'Includes concrete cost savings, capacity gain, payback, or defect reduction figures.',
  gateFalseDesc: 'Vague benefits, missing cost baseline, or purely speculative request.',
  secondaryGateKey: 'safety_compliant',
  secondaryGateLabelAr: 'الالتزام بالسلامة والمعايير',
  secondaryGateLabelEn: 'Safety & ISO Clear',
  secondaryGateInstructions:
    'Can this proposal proceed without unresolved safety, environmental, or regulatory compliance blockers?',
  choiceKey: 'routing_decision',
  choiceLabelAr: 'قرار التوجيه',
  choiceLabelEn: 'Routing Decision',
  choiceInstructions: 'Which capital governance path should process this proposal?',
  choiceOptions: [
    {
      key: 'fast_track',
      labelAr: 'اعتماد سريع',
      labelEn: 'Fast-Track Approval',
      description: 'Clear ROI, verified metrics, low implementation risk, ready for execution.',
    },
    {
      key: 'engineering_audit',
      labelAr: 'تدقيق هندسي ومالي',
      labelEn: 'Engineering & Financial Audit',
      description: 'Promising operational impact but needs formal feasibility verification or pilot.',
    },
    {
      key: 'defer_scope',
      labelAr: 'تأجيل لاستكمال البيانات',
      labelEn: 'Defer / Incomplete Scope',
      description: 'Lacks cost baseline, clear KPIs, or readiness for current cycle.',
    },
    {
      key: 'other',
      labelAr: 'تصعيد إداري خاص',
      labelEn: 'Executive Escalation',
      description: 'Safety override, non-standard policy exception, or outside capital scope.',
    },
  ],
  scoreKey: 'readiness_score',
  scoreLabelAr: 'مقياس الجاهزية (0–3)',
  scoreLabelEn: 'Readiness Score (0–3)',
  scoreInstructions: 'Rate the operational readiness and engineering rigor of this proposal from lowest to highest.',
  scoreLevels: [
    'Unstructured: Missing financial baseline, unclear scope, or high unmitigated risk.',
    'Early Concept: Operational bottleneck named, but payback and technical plan are incomplete.',
    'Audit-Ready: Quantified throughput or cost impact with minor open technical validations.',
    'Execution-Ready: Complete ROI case, clear schedule, safety clearance, and verifiable KPIs.',
  ],
  itemsAr: [
    {
      id: 'cap-1',
      title: 'أتمتة خط التعبئة بخلية روبوتية',
      refTag: 'CAPEX-104 · 140k USD',
      text: 'تركيب ذراع تعبئة أوتوماتيكي على الخط رقم 2 لرفع الطاقة من 420 إلى 610 وحدة/ساعة وتقليل التالف بنسبة 3.8%. التكلفة 140,000 دولار بفترة استرداد 14 شهراً مع شهادة سلامة CE مكتملة وجدول تركيب خلال عطلة الصيانة.',
    },
    {
      id: 'cap-2',
      title: 'تحديث منظومة التبريد دون دراسة حمل',
      refTag: 'CAPEX-112 · 95k USD',
      text: 'نطلب الموافقة على استبدال مبردات القسم الشرقي بمبلغ 95,000 دولار لأن الأجهزة الحالية قديمة وقد تتحسن الكفاءة مستقبلاً. لم يتم قياس استهلاك الطاقة الحالي أو مقارنة عروض الموردين بعد.',
    },
    {
      id: 'cap-3',
      title: 'حساسات مراقبة اهتزاز المحركات (IoT)',
      refTag: 'CAPEX-119 · 38k USD',
      text: 'نشر 24 حساس صيانة تنبؤية على ضواغط الهواء الحرجة لتقليل التوقف غير المخطط بنسبة متوقعة 35% (وفر سنوي 52,000 دولار). العرض الفني مكتمل وبانتظار اختبار التوافق مع نظام SCADA الحالي.',
    },
    {
      id: 'cap-4',
      title: 'تعديل طارئ لصمامات خط الكيماويات',
      refTag: 'CAPEX-125 · 28k USD',
      text: 'توجد تسريبات متكررة في صمامات الأمان بالقسم C تتطلب إيقافاً ومراجعة فورية من فريق السلامة المهنية وحماية البيئة قبل أي تشغيل إضافي.',
    },
  ],
  itemsEn: [
    {
      id: 'cap-1',
      title: 'Robotic Palletizing Cell — Line 2',
      refTag: 'CAPEX-104 · $140k',
      text: 'Install an automated palletizing cell on Packaging Line 2 to lift throughput from 420 to 610 units/hr and cut scrap by 3.8%. Total CapEx is $140,000 with a verified 14-month payback, full CE machine-guarding sign-off, and shutdown installation schedule.',
    },
    {
      id: 'cap-2',
      title: 'East Wing Chiller Replacement (No Audit)',
      refTag: 'CAPEX-112 · $95k',
      text: 'Requesting $95,000 to replace East Wing chillers because existing units feel old and energy bills might drop. No baseline kWh logging, vendor quotes, or payback sensitivity calculations have been attached yet.',
    },
    {
      id: 'cap-3',
      title: 'Predictive Vibration Sensors for Compressors',
      refTag: 'CAPEX-119 · $38k',
      text: 'Deploy 24 IIoT vibration sensors on critical plant air compressors to reduce unplanned downtime by ~35% (estimated $52,000/yr savings). Vendor BOM is complete, pending PLC/SCADA integration security check.',
    },
    {
      id: 'cap-4',
      title: 'Chemical Relief Valve Emergency Bypass',
      refTag: 'CAPEX-125 · $28k',
      text: 'Recurring pressure relief leaks on Line C require urgent EHS compliance inspection and safety interlock redesign before normal production can resume.',
    },
  ],
};

const SUPPLIER_PRESET: TriagePresetConfig = {
  id: 'supplier',
  titleAr: 'فرز وتصنيف تقارير جودة الموردين (CAPA)',
  titleEn: 'Supplier Quality & CAPA Triage',
  subtitleAr: 'تصنيف حالات عدم المطابقة وتقييم شدة الخطر وتحديد مسار التصحيح المناسب.',
  subtitleEn: 'Screen incoming quality nonconformances with stop-line risk gates, disposition routing, and severity scoring.',
  gateKey: 'line_stop_risk',
  gateLabelAr: 'خطر توقف الخط أو السلامة',
  gateLabelEn: 'Line-Stop / Safety Risk',
  gateInstructions:
    'Does this nonconformance pose an immediate production line-stop risk, safety hazard, or customer failure?',
  gateTrueDesc: 'Functional failure, safety hazard, dimension out of tolerance causing assembly jam.',
  gateFalseDesc: 'Cosmetic mark, documentation typo, or non-critical packaging variance.',
  secondaryGateKey: 'root_cause_documented',
  secondaryGateLabelAr: 'توثيق السبب الجذري',
  secondaryGateLabelEn: 'Root Cause Documented',
  secondaryGateInstructions:
    'Did the supplier provide verifiable root-cause analysis and measurable containment actions?',
  choiceKey: 'qa_disposition',
  choiceLabelAr: 'مسار المعالجة',
  choiceLabelEn: 'QA Disposition',
  choiceInstructions: 'Which quality disposition action is required for this supplier case?',
  choiceOptions: [
    {
      key: 'quarantine_hold',
      labelAr: 'حجز فوري وفحص 100%',
      labelEn: 'Lot Quarantine & 100% Sort',
      description: 'Block lot immediately due to critical functional, safety, or line-stop exposure.',
    },
    {
      key: 'capa_8d',
      labelAr: 'إلزام المورد بتقرير 8D',
      labelEn: 'Formal 8D CAPA Audit',
      description: 'Recurring or process-level deviation needing formal root cause and Cpk proof.',
    },
    {
      key: 'concession_waiver',
      labelAr: 'قبول مشروط (Waiver)',
      labelEn: 'Engineering Concession',
      description: 'Minor cosmetic or non-functional variance safe for assembly use.',
    },
    {
      key: 'other',
      labelAr: 'تحويل للمشتريات / القانونية',
      labelEn: 'Commercial Escalation',
      description: 'Commercial billing, delivery delay, or contract dispute outside QA disposition.',
    },
  ],
  scoreKey: 'severity_rubric',
  scoreLabelAr: 'شدة عدم المطابقة (0–3)',
  scoreLabelEn: 'Severity Rubric (0–3)',
  scoreInstructions: 'Score the operational severity of this supplier quality event from lowest to highest.',
  scoreLevels: [
    'Cosmetic: Surface blemish or label typo with zero functional impact.',
    'Minor Deviation: Within reworkable bounds; workaround available with no line delay.',
    'Major Nonconformance: Requires sorting, containment, or supplier corrective action.',
    'Critical Failure: Immediate line stoppage, assembly jam, or field safety hazard.',
  ],
  itemsAr: [
    {
      id: 'sup-1',
      title: 'تفاوت قطر العمود المعدني عن التسامح',
      refTag: 'NCR-408 · المورد Alpha',
      text: 'عينة 18% من الشحنة خارج حد التسامح (+0.45 مم) مما سبب توقف آلة التجميع مرتين اليوم. لم يرسل المورد تحليل السبب الجذري بعد.',
    },
    {
      id: 'sup-2',
      title: 'خدش طفيف في التغليف الكرتوني الخارجي',
      refTag: 'NCR-411 · المورد Delta',
      text: 'وجود خدوش سطحية في الكرتون الخارجي لـ 6 صناديق فقط؛ القطع الداخلية سليمة ومطابقة للفحص الأبعادي بنسبة 100%.',
    },
    {
      id: 'sup-3',
      title: 'هبوط مؤشر Cpk للحام إلى 0.92',
      refTag: 'NCR-415 · المورد Orion',
      text: 'مراجعة بيانات SPC الدورية أظهرت انخفاض Cpk إلى 0.92 مقارنة بالحد المطلوب 1.33. أرفق المورد خطة إعادة معايرة وتقرير 8D مبدئي.',
    },
  ],
  itemsEn: [
    {
      id: 'sup-1',
      title: 'Out-of-Tolerance Shaft Diameter',
      refTag: 'NCR-408 · Vendor Alpha',
      text: '18% of incoming batch measures +0.45mm above upper spec limit, jamming automated assembly fixtures twice this shift. Supplier has not submitted root cause.',
    },
    {
      id: 'sup-2',
      title: 'Outer Carton Surface Scuffing',
      refTag: 'NCR-411 · Vendor Delta',
      text: 'Minor scuff marks on 6 exterior shipping cartons only; internal precision housings passed 100% dimensional inspection with zero functional defects.',
    },
    {
      id: 'sup-3',
      title: 'Weld Strength Cpk Dropped to 0.92',
      refTag: 'NCR-415 · Vendor Orion',
      text: 'Quarterly SPC review shows process capability Cpk slipped from 1.45 to 0.92 (target 1.33). Supplier submitted initial 8D containment and electrode calibration schedule.',
    },
  ],
};

function clonePreset(preset: TriagePresetConfig): TriagePresetConfig {
  return JSON.parse(JSON.stringify(preset)) as TriagePresetConfig;
}

function csvCell(val: string | number): string {
  const s = String(val);
  if (s.includes(',') || s.includes('"') || s.includes('\n')) {
    return `"${s.replace(/"/g, '""')}"`;
  }
  return s;
}

export const DecisionTriageView: React.FC = () => {
  const { lang, localizedPath } = useLanguage();
  const isAr = lang === 'ar';
  const BackArrow = isAr ? ArrowRight : ArrowLeft;

  const [presetId, setPresetId] = useState<'capex' | 'supplier' | 'custom'>('capex');
  const [config, setConfig] = useState<TriagePresetConfig>(() => clonePreset(CAPEX_PRESET));
  const [items, setItems] = useState<TriageItem[]>(() =>
    (isAr ? CAPEX_PRESET.itemsAr : CAPEX_PRESET.itemsEn).map((it) => ({ ...it, status: 'idle' }))
  );
  const [selectedItemId, setSelectedItemId] = useState<string>('cap-1');

  const [sortOrder, setSortOrder] = useState<'desc' | 'asc'>('desc');
  const [filterChoice, setFilterChoice] = useState<string>('all');
  const [batchRunning, setBatchRunning] = useState(false);
  const [globalError, setGlobalError] = useState<string | null>(null);
  const [showRuleEditor, setShowRuleEditor] = useState(false);

  // Sync preset items when toggling AR/EN if untouched
  useEffect(() => {
    if (presetId === 'capex') {
      setItems((prev) =>
        prev.every((p) => p.status === 'idle')
          ? (isAr ? CAPEX_PRESET.itemsAr : CAPEX_PRESET.itemsEn).map((it) => ({
              ...it,
              status: 'idle',
            }))
          : prev
      );
    } else if (presetId === 'supplier') {
      setItems((prev) =>
        prev.every((p) => p.status === 'idle')
          ? (isAr ? SUPPLIER_PRESET.itemsAr : SUPPLIER_PRESET.itemsEn).map((it) => ({
              ...it,
              status: 'idle',
            }))
          : prev
      );
    }
  }, [isAr, presetId]);

  const loadPreset = (target: 'capex' | 'supplier') => {
    const src = target === 'capex' ? CAPEX_PRESET : SUPPLIER_PRESET;
    setPresetId(target);
    setConfig(clonePreset(src));
    const list = (isAr ? src.itemsAr : src.itemsEn).map((it) => ({
      ...it,
      status: 'idle' as const,
    }));
    setItems(list);
    setSelectedItemId(list[0]?.id ?? '');
    setFilterChoice('all');
    setGlobalError(null);
  };

  const buildQuestionsPayload = () => {
    const choiceCriteria: Record<string, string> = {};
    config.choiceOptions.forEach((opt) => {
      if (opt.key.trim()) {
        choiceCriteria[opt.key.trim()] = opt.description.trim();
      }
    });

    return {
      [config.gateKey]: {
        type: 'noul' as const,
        instructions: config.gateInstructions,
        criteria: {
          true_description: config.gateTrueDesc,
          false_description: config.gateFalseDesc,
        },
      },
      [config.secondaryGateKey]: {
        type: 'noul' as const,
        instructions: config.secondaryGateInstructions,
      },
      [config.choiceKey]: {
        type: 'choice' as const,
        instructions: config.choiceInstructions,
        criteria: choiceCriteria,
      },
      [config.scoreKey]: {
        type: 'score' as const,
        instructions: config.scoreInstructions,
        criteria: config.scoreLevels.filter((l) => l.trim().length > 0),
      },
    };
  };

  const evaluateSingleItem = async (item: TriageItem): Promise<void> => {
    setGlobalError(null);
    setItems((prev) =>
      prev.map((it) =>
        it.id === item.id ? { ...it, status: 'running', error: undefined } : it
      )
    );

    try {
      const response = await fetch('/api/decisions/evaluate', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          inputText: `${item.title}\n${item.text}`,
          contextMeta: item.refTag ? { reference: item.refTag } : undefined,
          questions: buildQuestionsPayload(),
        }),
      });

      const payload = (await response.json()) as EvaluateApiResponse;
      if (!response.ok || !payload.answers) {
        const msg =
          payload.error ||
          (isAr
            ? `فشل التقييم (رمز ${response.status})`
            : `Evaluation failed (HTTP ${response.status})`);
        setItems((prev) =>
          prev.map((it) =>
            it.id === item.id ? { ...it, status: 'error', error: msg } : it
          )
        );
        setGlobalError(msg);
        return;
      }

      setItems((prev) =>
        prev.map((it) =>
          it.id === item.id
            ? {
                ...it,
                status: 'done',
                answers: payload.answers,
                latencyMs: payload.latencyMs,
                error: undefined,
              }
            : it
        )
      );
    } catch (err: unknown) {
      const msg =
        err instanceof Error
          ? err.message
          : isAr
          ? 'تعذر الاتصال بخادم التقييم.'
          : 'Unable to reach evaluation server.';
      setItems((prev) =>
        prev.map((it) =>
          it.id === item.id ? { ...it, status: 'error', error: msg } : it
        )
      );
      setGlobalError(msg);
    }
  };

  const evaluateAllItems = async () => {
    if (items.length === 0 || batchRunning) return;
    setBatchRunning(true);
    setGlobalError(null);
    try {
      await Promise.all(items.map((item) => evaluateSingleItem(item)));
    } finally {
      setBatchRunning(false);
    }
  };

  const addQueueItem = () => {
    const uid = `case-${Date.now().toString(36)}`;
    const next: TriageItem = {
      id: uid,
      title: isAr ? 'طلب تقييم جديد' : 'New Evaluation Item',
      refTag: isAr ? 'CASE-NEW' : 'CASE-NEW',
      text: isAr
        ? 'أدخل تفاصيل الطلب أو الحالة ليتم فرزها وتسجيل نقاطها وتحديد المسار المناسب.'
        : 'Enter proposal or incident details to classify, score against the rubric, and route.',
      status: 'idle',
    };
    setItems((prev) => [...prev, next]);
    setSelectedItemId(uid);
  };

  const removeQueueItem = (id: string) => {
    if (items.length <= 1) return;
    setItems((prev) => {
      const next = prev.filter((it) => it.id !== id);
      if (selectedItemId === id) {
        setSelectedItemId(next[0]?.id ?? '');
      }
      return next;
    });
  };

  const updateItemField = (id: string, field: 'title' | 'refTag' | 'text', val: string) => {
    setItems((prev) =>
      prev.map((it) =>
        it.id === id ? { ...it, [field]: val, status: 'idle', answers: undefined, error: undefined } : it
      )
    );
  };

  const getScoreValue = (it: TriageItem): number | null => {
    const ans = it.answers?.[config.scoreKey];
    return ans?.type === 'score' ? ans.score : null;
  };

  const getChoiceKey = (it: TriageItem): string | null => {
    const ans = it.answers?.[config.choiceKey];
    return ans?.type === 'choice' ? ans.choice : null;
  };

  const getChoiceOptionLabel = (key: string): string => {
    const found = config.choiceOptions.find((o) => o.key === key);
    if (!found) return key;
    return isAr ? found.labelAr : found.labelEn;
  };

  const sortedAndFilteredItems = useMemo(() => {
    const filtered =
      filterChoice === 'all'
        ? items
        : items.filter((it) => getChoiceKey(it) === filterChoice);

    return [...filtered].sort((a, b) => {
      const sa = getScoreValue(a);
      const sb = getScoreValue(b);
      if (sa === null && sb === null) return 0;
      if (sa === null) return 1;
      if (sb === null) return -1;
      return sortOrder === 'desc' ? sb - sa : sa - sb;
    });
  }, [items, filterChoice, sortOrder, config.scoreKey, config.choiceKey]);

  const selectedItem =
    items.find((it) => it.id === selectedItemId) ?? items[0] ?? null;

  const evaluatedCount = items.filter((it) => it.status === 'done').length;

  const handleExportCsv = () => {
    const maxScore = Math.max(1, config.scoreLevels.length - 1);
    const lines: string[] = [
      [
        csvCell(isAr ? 'الترتيب' : 'Rank'),
        csvCell(isAr ? 'العنوان' : 'Title'),
        csvCell(isAr ? 'المرجع' : 'Reference'),
        csvCell(isAr ? config.gateLabelAr : config.gateLabelEn),
        csvCell(isAr ? config.secondaryGateLabelAr : config.secondaryGateLabelEn),
        csvCell(isAr ? config.choiceLabelAr : config.choiceLabelEn),
        csvCell(isAr ? 'الثقة %' : 'Choice Confidence %'),
        csvCell(isAr ? config.scoreLabelAr : config.scoreLabelEn),
      ].join(','),
    ];

    sortedAndFilteredItems.forEach((it, idx) => {
      const g1 = it.answers?.[config.gateKey];
      const g2 = it.answers?.[config.secondaryGateKey];
      const ch = it.answers?.[config.choiceKey];
      const sc = it.answers?.[config.scoreKey];

      lines.push(
        [
          csvCell(idx + 1),
          csvCell(it.title),
          csvCell(it.refTag),
          csvCell(g1?.type === 'noul' ? `${(g1.noul * 100).toFixed(1)}%` : '—'),
          csvCell(g2?.type === 'noul' ? `${(g2.noul * 100).toFixed(1)}%` : '—'),
          csvCell(ch?.type === 'choice' ? getChoiceOptionLabel(ch.choice) : '—'),
          csvCell(ch?.type === 'choice' ? `${(ch.confidence * 100).toFixed(1)}%` : '—'),
          csvCell(sc?.type === 'score' ? `${sc.score.toFixed(2)} / ${maxScore}` : '—'),
        ].join(',')
      );
    });

    const blob = new Blob([`\uFEFF${lines.join('\r\n')}`], {
      type: 'text/csv;charset=utf-8;',
    });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `muhkamware-decision-triage-${new Date().toISOString().slice(0, 10)}.csv`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  };

  const maxScoreIndex = Math.max(1, config.scoreLevels.length - 1);

  return (
    <div className="max-w-[1200px] mx-auto px-6 py-12 lg:py-16 space-y-8">
      {/* Breadcrumb */}
      <div className="flex flex-wrap items-center justify-between gap-4 pb-6 border-b border-[#E3E0D8]">
        <div className="flex flex-wrap items-center gap-2 text-xs text-[#5A6B7C]">
          <Link to={localizedPath('/')} className="hover:text-[#122D4A]">
            {isAr ? 'الرئيسية' : 'Home'}
          </Link>
          <span aria-hidden="true">/</span>
          <Link
            to={localizedPath('/departments/industrial-engineering')}
            className="hover:text-[#122D4A]"
          >
            {isAr ? 'قسم الهندسة الصناعية' : 'Industrial Engineering'}
          </Link>
          <span aria-hidden="true">/</span>
          <span className="text-[#122D4A] font-semibold">
            {isAr ? 'الفرز والتقييم والقرار (Sort, Score & Decide)' : 'Sort, Score & Decide'}
          </span>
        </div>

        <Link
          to={localizedPath('/departments/industrial-engineering')}
          className="inline-flex items-center gap-2 text-xs font-semibold text-[#122D4A] hover:underline underline-offset-4 whitespace-nowrap shrink-0"
        >
          <BackArrow className="w-3.5 h-3.5" />
          <span>{isAr ? 'العودة إلى الهندسة الصناعية' : 'Back to Industrial Engineering'}</span>
        </Link>
      </div>

      {/* Header */}
      <section className="flex flex-col lg:flex-row lg:items-end justify-between gap-6 pb-8 border-b border-[#E3E0D8]">
        <div className="max-w-[68ch]">
          <p className="text-xs font-medium text-[#9E7823] mb-2">
            {isAr
              ? 'محرك الفرز والقرارات المعاير · Gemini Decision 1'
              : 'Calibrated Triage, Classification & Rubric Scoring · Gemini Decision 1'}
          </p>
          <h1
            style={{ textWrap: 'balance' }}
            className="text-3xl sm:text-4xl font-bold text-[#122D4A] mb-3"
          >
            {isAr
              ? 'منصة الفرز والتقييم والترتيب (Sort, Score & Decide)'
              : 'Sort, Score & Decide: Calibrated Intake & Rubric Engine'}
          </h1>
          <p className="text-base text-[#4A5E73] leading-relaxed">
            {isAr
              ? 'قيّم الطلبات الهندسية وتقارير الجودة في وقت واحد عبر بوابات نعم/لا الاحتمالية، تصنيف التوجيه متعدد الفئات، وسلم التقييم المتدرج مع ترتيب تلقائي حسب الأولوية.'
              : 'Evaluate engineering proposals and quality reports simultaneously across calibrated yes/no gates, multi-class routing choices, and ordered rubric scores with automatic priority ranking.'}
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-3 shrink-0">
          <button
            type="button"
            onClick={evaluateAllItems}
            disabled={batchRunning || items.length === 0}
            className="inline-flex items-center gap-2 px-5 py-3 text-sm font-semibold text-white bg-[#122D4A] hover:bg-[#0D2136] disabled:opacity-60 transition-colors whitespace-nowrap shrink-0"
          >
            {batchRunning ? (
              <Loader2 className="w-4 h-4 animate-spin" />
            ) : (
              <Play className="w-4 h-4" />
            )}
            <span>
              {batchRunning
                ? isAr
                  ? 'جاري التقييم والترتيب...'
                  : 'Scoring Queue...'
                : isAr
                ? 'تقييم وترتيب الكل'
                : 'Sort, Score & Decide All'}
            </span>
          </button>

          <button
            type="button"
            onClick={handleExportCsv}
            disabled={evaluatedCount === 0}
            className="inline-flex items-center gap-1.5 px-4 py-3 text-xs font-semibold border border-[#E3E0D8] bg-white hover:border-[#122D4A] text-[#122D4A] disabled:opacity-40 whitespace-nowrap shrink-0"
          >
            <Download className="w-4 h-4 text-[#137333]" />
            <span>{isAr ? 'تصدير النتائج CSV' : 'Export CSV'}</span>
          </button>
        </div>
      </section>

      {/* Preset & Filter Toolbar */}
      <section className="bg-white border border-[#E3E0D8] p-5 space-y-4">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 pb-4 border-b border-[#EFECE4]">
          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() => loadPreset('capex')}
              className={`px-3.5 py-2 text-xs font-semibold border transition-colors whitespace-nowrap shrink-0 ${
                presetId === 'capex'
                  ? 'bg-[#122D4A] text-white border-[#122D4A]'
                  : 'bg-[#FAF9F6] text-[#122D4A] border-[#E3E0D8] hover:border-[#122D4A]'
              }`}
            >
              {isAr ? 'مشاريع التوسع (CapEx)' : 'CapEx Proposals'}
            </button>
            <button
              type="button"
              onClick={() => loadPreset('supplier')}
              className={`px-3.5 py-2 text-xs font-semibold border transition-colors whitespace-nowrap shrink-0 ${
                presetId === 'supplier'
                  ? 'bg-[#122D4A] text-white border-[#122D4A]'
                  : 'bg-[#FAF9F6] text-[#122D4A] border-[#E3E0D8] hover:border-[#122D4A]'
              }`}
            >
              {isAr ? 'جودة الموردين (CAPA)' : 'Supplier Quality (CAPA)'}
            </button>
            <button
              type="button"
              onClick={() => {
                setPresetId('custom');
                setShowRuleEditor((v) => !v);
              }}
              className={`px-3.5 py-2 text-xs font-semibold border transition-colors whitespace-nowrap shrink-0 ${
                showRuleEditor
                  ? 'bg-[#FFF8E1] text-[#7A5B11] border-[#C89B3C]'
                  : 'bg-white text-[#122D4A] border-[#E3E0D8] hover:border-[#122D4A]'
              }`}
            >
              {showRuleEditor
                ? isAr
                  ? 'إخفاء محرر المعايير'
                  : 'Hide Rubric & Rules Editor'
                : isAr
                ? 'تخصيص الأسئلة وسلم التقييم'
                : 'Customize Rules & Rubric'}
            </button>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() => setSortOrder((s) => (s === 'desc' ? 'asc' : 'desc'))}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold border border-[#E3E0D8] bg-[#FAF9F6] hover:border-[#122D4A] text-[#122D4A] whitespace-nowrap shrink-0"
            >
              <ArrowDownUp className="w-3.5 h-3.5" />
              <span>
                {sortOrder === 'desc'
                  ? isAr
                    ? 'الترتيب: الأعلى درجة أولاً'
                    : 'Sort: Highest Score First'
                  : isAr
                  ? 'الترتيب: الأقل درجة أولاً'
                  : 'Sort: Lowest Score First'}
              </span>
            </button>

            <select
              value={filterChoice}
              onChange={(e) => setFilterChoice(e.target.value)}
              aria-label={isAr ? 'تصفية حسب القرار' : 'Filter by routing choice'}
              className="py-1.5 px-3 text-xs font-semibold bg-[#FAF9F6] border border-[#E3E0D8] text-[#122D4A]"
            >
              <option value="all">
                {isAr ? 'كل مسارات التوجيه' : 'All Routing Choices'}
              </option>
              {config.choiceOptions.map((opt) => (
                <option key={opt.key} value={opt.key}>
                  {isAr ? opt.labelAr : opt.labelEn}
                </option>
              ))}
            </select>

            <button
              type="button"
              onClick={addQueueItem}
              className="inline-flex items-center gap-1 px-3 py-1.5 text-xs font-semibold bg-white border border-[#E3E0D8] hover:border-[#122D4A] text-[#122D4A] whitespace-nowrap shrink-0"
            >
              <Plus className="w-3.5 h-3.5" />
              <span>{isAr ? 'إضافة حالة' : 'Add Item'}</span>
            </button>
          </div>
        </div>

        {/* Customizable Rules & Rubric Drawer */}
        {showRuleEditor && (
          <div className="bg-[#FAF9F6] border border-[#E3E0D8] p-5 space-y-5">
            <div className="flex flex-wrap items-center justify-between gap-2 pb-3 border-b border-[#E3E0D8]">
              <h2 className="text-sm font-bold text-[#122D4A]">
                {isAr
                  ? 'تخصيص معايير القرار (نعم/لا + التصنيف + سلم التقييم)'
                  : 'Decision Policy & Rubric Configuration'}
              </h2>
              <button
                type="button"
                onClick={() => loadPreset(presetId === 'supplier' ? 'supplier' : 'capex')}
                className="inline-flex items-center gap-1 text-xs font-semibold text-[#5A6B7C] hover:text-[#122D4A]"
              >
                <RotateCcw className="w-3 h-3" />
                <span>{isAr ? 'استعادة الافتراضي' : 'Reset Default'}</span>
              </button>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-4 text-xs">
              <label className="block space-y-1">
                <span className="font-semibold text-[#122D4A]">
                  {isAr ? 'سؤال البوابة 1 (Yes/No - noul):' : 'Gate 1 Question (Yes/No - noul):'}
                </span>
                <input
                  type="text"
                  value={config.gateInstructions}
                  onChange={(e) =>
                    setConfig((p) => ({ ...p, gateInstructions: e.target.value }))
                  }
                  className="w-full px-3 py-2 bg-white border border-[#E3E0D8] text-[#122D4A]"
                />
              </label>

              <label className="block space-y-1">
                <span className="font-semibold text-[#122D4A]">
                  {isAr ? 'سؤال البوابة 2 (Yes/No - noul):' : 'Gate 2 Question (Yes/No - noul):'}
                </span>
                <input
                  type="text"
                  value={config.secondaryGateInstructions}
                  onChange={(e) =>
                    setConfig((p) => ({ ...p, secondaryGateInstructions: e.target.value }))
                  }
                  className="w-full px-3 py-2 bg-white border border-[#E3E0D8] text-[#122D4A]"
                />
              </label>

              <label className="block space-y-1">
                <span className="font-semibold text-[#122D4A]">
                  {isAr ? 'تعليمات التصنيف (choice):' : 'Routing Question (choice):'}
                </span>
                <input
                  type="text"
                  value={config.choiceInstructions}
                  onChange={(e) =>
                    setConfig((p) => ({ ...p, choiceInstructions: e.target.value }))
                  }
                  className="w-full px-3 py-2 bg-white border border-[#E3E0D8] text-[#122D4A]"
                />
              </label>

              <label className="block space-y-1">
                <span className="font-semibold text-[#122D4A]">
                  {isAr ? 'تعليمات سلم الدرجات (score):' : 'Rubric Question (score):'}
                </span>
                <input
                  type="text"
                  value={config.scoreInstructions}
                  onChange={(e) =>
                    setConfig((p) => ({ ...p, scoreInstructions: e.target.value }))
                  }
                  className="w-full px-3 py-2 bg-white border border-[#E3E0D8] text-[#122D4A]"
                />
              </label>
            </div>

            <div className="space-y-2 text-xs">
              <p className="font-semibold text-[#122D4A]">
                {isAr
                  ? 'مستويات سلم الدرجات (مرتبة من الأدنى 0 إلى الأعلى):'
                  : 'Ordered Score Rubric Levels (Lowest Index 0 First):'}
              </p>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-2.5">
                {config.scoreLevels.map((lvl, idx) => (
                  <div key={idx} className="flex items-center gap-2">
                    <span className="w-7 h-8 flex items-center justify-center bg-white border border-[#E3E0D8] font-mono-num font-bold text-[#122D4A] shrink-0">
                      {idx}
                    </span>
                    <input
                      type="text"
                      value={lvl}
                      onChange={(e) => {
                        const next = [...config.scoreLevels];
                        next[idx] = e.target.value;
                        setConfig((p) => ({ ...p, scoreLevels: next }));
                      }}
                      className="w-full px-2.5 py-1.5 bg-white border border-[#E3E0D8] text-[#122D4A]"
                    />
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}

        {/* Real Error Banner if API call fails (zero simulated fallbacks) */}
        {globalError && (
          <div className="bg-[#FCE8E6] border border-[#F2B8B5] p-4 flex items-start gap-3 text-xs text-[#C5221F]">
            <AlertTriangle className="w-4 h-4 shrink-0 mt-0.5" />
            <div className="space-y-1">
              <p className="font-bold">
                {isAr ? 'تعذر إتمام التقييم عبر Decisions API' : 'Decisions API Evaluation Error'}
              </p>
              <p>{globalError}</p>
            </div>
          </div>
        )}

        {/* Sorted & Scored Queue Table */}
        <div className="overflow-x-auto border border-[#E3E0D8]">
          <table className="w-full text-xs sm:text-sm border-collapse min-w-[820px]">
            <thead>
              <tr className="bg-[#F4F2EC] border-b border-[#E3E0D8] text-[#122D4A]">
                <th className="py-2.5 px-3 text-center font-semibold w-14">#</th>
                <th className="py-2.5 px-3 text-start font-semibold">
                  {isAr ? 'الحالة / المقترح' : 'Case / Proposal'}
                </th>
                <th className="py-2.5 px-3 text-center font-semibold">
                  {isAr ? config.gateLabelAr : config.gateLabelEn}
                </th>
                <th className="py-2.5 px-3 text-center font-semibold">
                  {isAr ? config.secondaryGateLabelAr : config.secondaryGateLabelEn}
                </th>
                <th className="py-2.5 px-3 text-start font-semibold">
                  {isAr ? config.choiceLabelAr : config.choiceLabelEn}
                </th>
                <th className="py-2.5 px-3 text-center font-semibold">
                  {isAr ? config.scoreLabelAr : config.scoreLabelEn}
                </th>
                <th className="py-2.5 px-3 text-center font-semibold">
                  {isAr ? 'إجراء' : 'Action'}
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#E3E0D8]">
              {sortedAndFilteredItems.map((it, idx) => {
                const isSelected = selectedItem?.id === it.id;
                const g1 = it.answers?.[config.gateKey];
                const g2 = it.answers?.[config.secondaryGateKey];
                const ch = it.answers?.[config.choiceKey];
                const sc = it.answers?.[config.scoreKey];

                return (
                  <tr
                    key={it.id}
                    onClick={() => setSelectedItemId(it.id)}
                    className={`cursor-pointer transition-colors ${
                      isSelected ? 'bg-[#FFFDF6]' : 'hover:bg-[#FAF9F6]'
                    }`}
                  >
                    <td className="py-2.5 px-3 text-center font-mono-num tabular-nums font-bold text-[#5A6B7C]">
                      {idx + 1}
                    </td>

                    <td className="py-2.5 px-3">
                      <p className="font-bold text-[#122D4A]">{it.title}</p>
                      <p className="text-[11px] font-mono-num text-[#5A6B7C] mt-0.5">
                        {it.refTag}
                        {it.latencyMs ? ` · ${it.latencyMs}ms` : ''}
                      </p>
                    </td>

                    <td className="py-2.5 px-3 text-center font-mono-num tabular-nums">
                      {g1?.type === 'noul' ? (
                        <div>
                          <span
                            className={`font-bold ${
                              g1.noul >= 0.5 ? 'text-[#137333]' : 'text-[#C5221F]'
                            }`}
                          >
                            {g1.noul >= 0.5
                              ? isAr
                                ? 'نعم'
                                : 'Yes'
                              : isAr
                              ? 'لا'
                              : 'No'}{' '}
                            ({(g1.noul * 100).toFixed(0)}%)
                          </span>
                        </div>
                      ) : (
                        <span className="text-[#94A3B8]">—</span>
                      )}
                    </td>

                    <td className="py-2.5 px-3 text-center font-mono-num tabular-nums">
                      {g2?.type === 'noul' ? (
                        <span
                          className={`font-bold ${
                            g2.noul >= 0.5 ? 'text-[#137333]' : 'text-[#C5221F]'
                          }`}
                        >
                          {g2.noul >= 0.5
                            ? isAr
                              ? 'نعم'
                              : 'Yes'
                            : isAr
                            ? 'لا'
                            : 'No'}{' '}
                          ({(g2.noul * 100).toFixed(0)}%)
                        </span>
                      ) : (
                        <span className="text-[#94A3B8]">—</span>
                      )}
                    </td>

                    <td className="py-2.5 px-3">
                      {ch?.type === 'choice' ? (
                        <div>
                          <span className="block font-semibold text-[#122D4A]">
                            {getChoiceOptionLabel(ch.choice)}
                          </span>
                          <span className="text-[11px] font-mono-num tabular-nums text-[#5A6B7C]">
                            {isAr ? 'الثقة:' : 'Conf:'} {(ch.confidence * 100).toFixed(1)}%
                          </span>
                        </div>
                      ) : it.status === 'running' ? (
                        <span className="text-xs text-[#9E7823] font-medium">
                          {isAr ? 'قيد الفرز...' : 'Evaluating...'}
                        </span>
                      ) : it.status === 'error' ? (
                        <span className="text-xs text-[#C5221F] font-semibold">
                          {isAr ? 'خطأ' : 'Error'}
                        </span>
                      ) : (
                        <span className="text-[#94A3B8] text-xs">
                          {isAr ? 'بانتظار التقييم' : 'Pending'}
                        </span>
                      )}
                    </td>

                    <td className="py-2.5 px-3 text-center font-mono-num tabular-nums">
                      {sc?.type === 'score' ? (
                        <div>
                          <span className="font-bold text-[#122D4A]">
                            {sc.score.toFixed(2)} / {maxScoreIndex}
                          </span>
                          <span className="block text-[10px] text-[#5A6B7C]">
                            {((sc.score / maxScoreIndex) * 100).toFixed(0)}%
                          </span>
                        </div>
                      ) : (
                        <span className="text-[#94A3B8]">—</span>
                      )}
                    </td>

                    <td
                      className="py-2.5 px-3 text-center"
                      onClick={(e) => e.stopPropagation()}
                    >
                      <div className="inline-flex items-center gap-1.5">
                        <button
                          type="button"
                          onClick={() => evaluateSingleItem(it)}
                          disabled={it.status === 'running'}
                          className="inline-flex items-center gap-1 px-2.5 py-1 text-[11px] font-semibold bg-white border border-[#E3E0D8] hover:border-[#122D4A] text-[#122D4A] disabled:opacity-50 whitespace-nowrap"
                        >
                          {it.status === 'running' ? (
                            <Loader2 className="w-3 h-3 animate-spin" />
                          ) : (
                            <CheckSquare className="w-3 h-3" />
                          )}
                          <span>{isAr ? 'فحص' : 'Run'}</span>
                        </button>
                        {items.length > 1 && (
                          <button
                            type="button"
                            onClick={() => removeQueueItem(it.id)}
                            className="p-1 text-[#5A6B7C] hover:text-[#C5221F] border border-transparent hover:border-[#F2B8B5]"
                            aria-label={isAr ? 'حذف العنصر' : 'Remove item'}
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        )}
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </section>

      {/* Selected Case Editor + Calibrated Distribution Breakdown */}
      {selectedItem && (
        <section className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          {/* Left: Editable Case Payload */}
          <div className="lg:col-span-6 bg-white border border-[#E3E0D8] p-6 space-y-4">
            <div className="flex items-center justify-between gap-3 pb-3 border-b border-[#EFECE4]">
              <h2 className="text-base font-bold text-[#122D4A]">
                {isAr ? 'بيانات الحالة المحددة' : 'Selected Case Input'}
              </h2>
              <button
                type="button"
                onClick={() => evaluateSingleItem(selectedItem)}
                disabled={selectedItem.status === 'running'}
                className="inline-flex items-center gap-1.5 px-3.5 py-1.5 text-xs font-semibold bg-[#122D4A] text-white hover:bg-[#0D2136] disabled:opacity-50 whitespace-nowrap"
              >
                {selectedItem.status === 'running' ? (
                  <Loader2 className="w-3.5 h-3.5 animate-spin" />
                ) : (
                  <Play className="w-3.5 h-3.5" />
                )}
                <span>{isAr ? 'تقييم هذه الحالة' : 'Evaluate This Item'}</span>
              </button>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 text-xs">
              <label className="sm:col-span-2 block space-y-1">
                <span className="font-semibold text-[#122D4A]">
                  {isAr ? 'العنوان' : 'Title'}
                </span>
                <input
                  type="text"
                  value={selectedItem.title}
                  onChange={(e) =>
                    updateItemField(selectedItem.id, 'title', e.target.value)
                  }
                  className="w-full px-3 py-2 bg-[#FAF9F6] border border-[#E3E0D8] text-[#122D4A] font-medium focus:border-[#122D4A] focus:outline-none"
                />
              </label>

              <label className="block space-y-1">
                <span className="font-semibold text-[#122D4A]">
                  {isAr ? 'المرجع / الكود' : 'Reference Tag'}
                </span>
                <input
                  type="text"
                  value={selectedItem.refTag}
                  onChange={(e) =>
                    updateItemField(selectedItem.id, 'refTag', e.target.value)
                  }
                  className="w-full px-3 py-2 bg-[#FAF9F6] border border-[#E3E0D8] font-mono-num text-[#122D4A] focus:border-[#122D4A] focus:outline-none"
                />
              </label>
            </div>

            <label className="block space-y-1 text-xs">
              <span className="font-semibold text-[#122D4A]">
                {isAr
                  ? 'وصف الحالة / المعطيات الهندسية'
                  : 'Case Description / Technical Context'}
              </span>
              <textarea
                rows={5}
                value={selectedItem.text}
                onChange={(e) =>
                  updateItemField(selectedItem.id, 'text', e.target.value)
                }
                className="w-full p-3 bg-[#FAF9F6] border border-[#E3E0D8] text-xs sm:text-sm text-[#122D4A] leading-relaxed focus:border-[#122D4A] focus:outline-none"
              />
            </label>
          </div>

          {/* Right: Calibrated Probability Breakdown */}
          <div className="lg:col-span-6 bg-white border border-[#E3E0D8] p-6 space-y-5">
            <div className="pb-3 border-b border-[#EFECE4] flex items-center justify-between gap-2">
              <h2 className="text-base font-bold text-[#122D4A]">
                {isAr
                  ? 'توزيع الاحتمالات المعاير (Calibrated Breakdown)'
                  : 'Calibrated Probability Breakdown'}
              </h2>
              {selectedItem.status === 'done' && (
                <span className="inline-flex items-center gap-1 text-xs font-semibold text-[#137333]">
                  <Check className="w-3.5 h-3.5" />
                  <span>{isAr ? 'مكتمل (0 رموز إخراج)' : 'Evaluated (0 output tokens)'}</span>
                </span>
              )}
            </div>

            {selectedItem.error ? (
              <div className="bg-[#FCE8E6] border border-[#F2B8B5] p-4 text-xs text-[#C5221F]">
                {selectedItem.error}
              </div>
            ) : !selectedItem.answers ? (
              <div className="bg-[#FAF9F6] border border-[#E3E0D8] p-6 text-center space-y-3">
                <p className="text-xs sm:text-sm text-[#4A5E73]">
                  {isAr
                    ? 'اضغط «تقييم هذه الحالة» أو «تقييم وترتيب الكل» لعرض الاحتمالات المعايرة عبر بوابات نعم/لا، فئة التوجيه، وسلم الدرجات.'
                    : 'Click "Evaluate This Item" or "Sort, Score & Decide All" to inspect calibrated yes/no probabilities, category distributions, and rubric weights.'}
                </p>
              </div>
            ) : (
              <div className="space-y-5 text-xs">
                {/* Choice Probability Bars */}
                {(() => {
                  const ch = selectedItem.answers?.[config.choiceKey];
                  if (ch?.type !== 'choice') return null;
                  const entries = Object.entries(ch.probabilities).sort(
                    ([, a], [, b]) => b - a
                  );
                  return (
                    <div className="space-y-2.5">
                      <p className="font-bold text-[#122D4A]">
                        {isAr ? config.choiceLabelAr : config.choiceLabelEn}
                      </p>
                      <div className="space-y-2">
                        {entries.map(([optKey, prob]) => {
                          const isTop = optKey === ch.choice;
                          return (
                            <div key={optKey} className="space-y-1">
                              <div className="flex items-center justify-between gap-2">
                                <span
                                  className={
                                    isTop ? 'font-bold text-[#122D4A]' : 'text-[#4A5E73]'
                                  }
                                >
                                  {isTop ? '★ ' : ''}
                                  {getChoiceOptionLabel(optKey)}
                                </span>
                                <span
                                  dir="ltr"
                                  className="font-mono-num tabular-nums font-bold text-[#122D4A]"
                                >
                                  {(prob * 100).toFixed(1)}%
                                </span>
                              </div>
                              <div className="w-full h-2 bg-[#F4F2EC] overflow-hidden">
                                <div
                                  className={isTop ? 'h-full bg-[#122D4A]' : 'h-full bg-[#94A3B8]'}
                                  style={{ width: `${Math.max(1, prob * 100)}%` }}
                                />
                              </div>
                            </div>
                          );
                        })}
                      </div>
                    </div>
                  );
                })()}

                {/* Score Rubric Distribution */}
                {(() => {
                  const sc = selectedItem.answers?.[config.scoreKey];
                  if (sc?.type !== 'score') return null;
                  const entries = Object.entries(sc.probabilities).sort(
                    ([a], [b]) => Number(a) - Number(b)
                  );
                  return (
                    <div className="pt-4 border-t border-[#EFECE4] space-y-2.5">
                      <div className="flex items-center justify-between gap-2">
                        <p className="font-bold text-[#122D4A]">
                          {isAr ? config.scoreLabelAr : config.scoreLabelEn}
                        </p>
                        <span
                          dir="ltr"
                          className="font-mono-num tabular-nums font-bold text-[#9E7823]"
                        >
                          {sc.score.toFixed(2)} / {maxScoreIndex}
                        </span>
                      </div>
                      <div className="space-y-2">
                        {entries.map(([lvlIdx, prob]) => (
                          <div key={lvlIdx} className="space-y-1">
                            <div className="flex items-center justify-between gap-2">
                              <span className="text-[#4A5E73] truncate max-w-[82%]">
                                {lvlIdx}: {sc.legend?.[lvlIdx] ?? config.scoreLevels[Number(lvlIdx)]}
                              </span>
                              <span
                                dir="ltr"
                                className="font-mono-num tabular-nums font-bold text-[#122D4A] shrink-0"
                              >
                                {(prob * 100).toFixed(1)}%
                              </span>
                            </div>
                            <div className="w-full h-1.5 bg-[#F4F2EC] overflow-hidden">
                              <div
                                className="h-full bg-[#C89B3C]"
                                style={{ width: `${Math.max(1, prob * 100)}%` }}
                              />
                            </div>
                          </div>
                        ))}
                      </div>
                    </div>
                  );
                })()}
              </div>
            )}
          </div>
        </section>
      )}
    </div>
  );
};
