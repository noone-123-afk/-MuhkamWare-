import React, { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  AlertTriangle,
  ArrowLeft,
  ArrowRight,
  Check,
  Download,
  MapPin,
  Network,
  Plus,
  Sparkles,
  Trash2,
} from 'lucide-react';
import { useLanguage } from '../contexts/LanguageContext';
import { IE_EXCEL_TEMPLATES } from '../data/ieExtras';
import { downloadIETemplateXlsx } from '../utils/ieTemplatesExcel';
import { EOQCalculator } from './EOQCalculator';
import { AbcXyzInventoryStudio } from './AbcXyzInventoryStudio';
import { MethodologyTransparencyButton } from './MethodologyTransparencyButton';
import {
  type CustomerDemandNode,
  type DistanceMetric,
  type DistributionHub,
  NETWORK_PRESETS,
  type NetworkPresetId,
  findOptimalHubSubset,
  solveDistributionNetwork,
} from '../utils/supplyChainNetwork';

export type SupplyChainTab = 'all' | 'eoq' | 'abc-xyz' | 'network';

interface SupplyChainLogisticsViewProps {
  initialTab?: SupplyChainTab;
}

const HUB_COLORS = ['#122D4A', '#0B5394', '#137333', '#9E7823', '#7C3AED'];

export const SupplyChainLogisticsView: React.FC<SupplyChainLogisticsViewProps> = ({
  initialTab = 'all',
}) => {
  const { lang, t, localizedPath } = useLanguage();
  const isAr = lang === 'ar';
  const BackArrow = isAr ? ArrowRight : ArrowLeft;
  const iePath = localizedPath('/departments/industrial-engineering');

  const [activeTab, setActiveTab] = useState<SupplyChainTab>(initialTab);
  const [downloadingId, setDownloadingId] = useState<string | null>(null);

  // ============================================================================
  // Distribution Network Optimization Map State
  // ============================================================================
  const [presetId, setPresetId] = useState<NetworkPresetId>('regional');
  const [metric, setMetric] = useState<DistanceMetric>(NETWORK_PRESETS.regional.metric);
  const [kmScale, setKmScale] = useState<number>(NETWORK_PRESETS.regional.kmScale);
  const [freightRate, setFreightRate] = useState<number>(
    NETWORK_PRESETS.regional.freightRatePerUnitKm
  );
  const [hubs, setHubs] = useState<DistributionHub[]>(() =>
    NETWORK_PRESETS.regional.hubs.map((h) => ({ ...h }))
  );
  const [customers, setCustomers] = useState<CustomerDemandNode[]>(() =>
    NETWORK_PRESETS.regional.customers.map((c) => ({ ...c }))
  );
  const [selectedNode, setSelectedNode] = useState<{
    type: 'hub' | 'customer';
    id: string;
  } | null>(null);
  const [addingCustomerMode, setAddingCustomerMode] = useState(false);

  const loadNetworkPreset = (id: NetworkPresetId) => {
    const p = NETWORK_PRESETS[id];
    setPresetId(id);
    setMetric(p.metric);
    setKmScale(p.kmScale);
    setFreightRate(p.freightRatePerUnitKm);
    setHubs(p.hubs.map((h) => ({ ...h })));
    setCustomers(p.customers.map((c) => ({ ...c })));
    setSelectedNode(null);
    setAddingCustomerMode(false);
  };

  const netResult = useMemo(
    () => solveDistributionNetwork(hubs, customers, metric, kmScale, freightRate),
    [hubs, customers, metric, kmScale, freightRate]
  );

  const optimalRecommendation = useMemo(
    () => findOptimalHubSubset(hubs, customers, metric, kmScale, freightRate),
    [hubs, customers, metric, kmScale, freightRate]
  );

  const isAlreadyGlobalOptimal = useMemo(() => {
    if (!optimalRecommendation) return false;
    const currentOpen = hubs
      .filter((h) => h.open)
      .map((h) => h.id)
      .sort()
      .join(',');
    const bestOpen = [...optimalRecommendation.openHubIds].sort().join(',');
    return currentOpen === bestOpen;
  }, [hubs, optimalRecommendation]);

  const applyGlobalOptimalHubs = () => {
    if (!optimalRecommendation) return;
    const bestSet = new Set(optimalRecommendation.openHubIds);
    setHubs((prev) => prev.map((h) => ({ ...h, open: bestSet.has(h.id) })));
  };

  const toggleHubOpen = (hubId: string) => {
    setHubs((prev) =>
      prev.map((h) => (h.id === hubId ? { ...h, open: !h.open } : h))
    );
  };

  const updateHubField = (
    hubId: string,
    field: 'fixedCost' | 'capacity' | 'x' | 'y',
    val: number
  ) => {
    setHubs((prev) =>
      prev.map((h) =>
        h.id === hubId
          ? {
              ...h,
              [field]:
                field === 'x' || field === 'y'
                  ? Math.max(5, Math.min(95, Number.isFinite(val) ? val : 50))
                  : Math.max(0, Number.isFinite(val) ? val : 0),
            }
          : h
      )
    );
  };

  const updateCustomerField = (
    custId: string,
    field: 'demand' | 'x' | 'y',
    val: number
  ) => {
    setCustomers((prev) =>
      prev.map((c) =>
        c.id === custId
          ? {
              ...c,
              [field]:
                field === 'x' || field === 'y'
                  ? Math.max(5, Math.min(95, Number.isFinite(val) ? val : 50))
                  : Math.max(0, Number.isFinite(val) ? val : 0),
            }
          : c
      )
    );
  };

  const removeCustomer = (custId: string) => {
    if (customers.length <= 2) return;
    setCustomers((prev) => prev.filter((c) => c.id !== custId));
    if (selectedNode?.type === 'customer' && selectedNode.id === custId) {
      setSelectedNode(null);
    }
  };

  const handleSvgMapClick = (e: React.MouseEvent<SVGSVGElement>) => {
    if (!addingCustomerMode) return;
    const svg = e.currentTarget;
    const rect = svg.getBoundingClientRect();
    const px = ((e.clientX - rect.left) / rect.width) * 820;
    const py = ((e.clientY - rect.top) / rect.height) * 460;
    const gx = Math.round(Math.max(8, Math.min(92, ((px - 50) / 720) * 100)));
    const gy = Math.round(Math.max(8, Math.min(92, ((py - 40) / 380) * 100)));
    const nextIdx = customers.length + 1;
    const newId = `c-custom-${Date.now()}`;
    setCustomers((prev) => [
      ...prev,
      {
        id: newId,
        code: `Z${nextIdx}`,
        nameAr: `منطقة عملاء ${nextIdx}`,
        nameEn: `Zone ${nextIdx}`,
        x: gx,
        y: gy,
        demand: 2000,
      },
    ]);
    setAddingCustomerMode(false);
    setSelectedNode({ type: 'customer', id: newId });
  };

  const handleDownloadTemplate = async (templateId: string) => {
    const spec = IE_EXCEL_TEMPLATES.find((tpl) => tpl.id === templateId);
    if (!spec) return;
    try {
      setDownloadingId(templateId);
      await downloadIETemplateXlsx(spec, lang);
    } finally {
      setDownloadingId(null);
    }
  };

  const showEoq = activeTab === 'all' || activeTab === 'eoq';
  const showAbcXyz = activeTab === 'all' || activeTab === 'abc-xyz';
  const showNetwork = activeTab === 'all' || activeTab === 'network';

  // SVG Coordinate mapper for Distribution Map (grid 0..100 -> px)
  const mapToPx = (gx: number, gy: number) => ({
    px: 50 + (gx / 100) * 720,
    py: 40 + (gy / 100) * 380,
  });

  const hubColorMap = useMemo(() => {
    const m: Record<string, string> = {};
    hubs.forEach((h, idx) => {
      m[h.id] = HUB_COLORS[idx % HUB_COLORS.length];
    });
    return m;
  }, [hubs]);

  return (
    <div className="max-w-[1200px] mx-auto px-6 py-12 lg:py-16 space-y-8">
      {/* Breadcrumb & Back */}
      <div className="flex flex-wrap items-center justify-between gap-4 pb-6 border-b border-[#E3E0D8]">
        <div className="flex flex-wrap items-center gap-2 text-xs text-[#5A6B7C]">
          <Link to={localizedPath('/')} className="hover:text-[#122D4A] transition-colors">
            {t.nav.home}
          </Link>
          <span aria-hidden="true">/</span>
          <Link to={iePath} className="hover:text-[#122D4A] transition-colors">
            {isAr ? 'قسم الهندسة الصناعية' : 'Industrial Engineering'}
          </Link>
          <span aria-hidden="true">/</span>
          <span className="text-[#122D4A] font-semibold">
            {isAr
              ? 'المحور 03: سلاسل الإمداد والعمليات اللوجستية'
              : 'Axis 03: Supply Chain & Logistics'}
          </span>
        </div>

        <Link
          to={iePath}
          className="inline-flex items-center gap-2 text-xs font-semibold text-[#122D4A] hover:underline underline-offset-4 whitespace-nowrap shrink-0"
        >
          <BackArrow className="w-3.5 h-3.5" />
          <span>{isAr ? 'العودة إلى الهندسة الصناعية' : 'Back to Industrial Engineering'}</span>
        </Link>
      </div>

      {/* Title & Actions Header */}
      <section className="pb-6 border-b border-[#E3E0D8] flex flex-col lg:flex-row lg:items-end justify-between gap-5">
        <div>
          <div className="flex items-center gap-2.5 text-xs text-[#5A6B7C] mb-2">
            <span className="font-mono-num font-semibold text-[#9E7823]">03</span>
            <span aria-hidden="true">·</span>
            <span>
              {isAr
                ? 'Supply Chain Engineering · EOQ & Network Optimization'
                : 'سلاسل الإمداد واللوجستيات · EOQ وتصميم شبكات التوزيع'}
            </span>
          </div>
          <h1
            style={{ textWrap: 'balance' }}
            className="text-3xl sm:text-4xl font-bold text-[#122D4A] mb-2.5"
          >
            {isAr
              ? 'مختبر سلاسل الإمداد والعمليات اللوجستية التفاعلي'
              : 'Supply Chain & Logistics Interactive Studio'}
          </h1>
          <p className="text-sm sm:text-base text-[#4A5E73] max-w-[70ch] leading-relaxed">
            {isAr
              ? 'بيئة هندسية متكاملة لحساب الكمية الاقتصادية للطلب (EOQ) ومخزون الأمان ونقطة إعادة الطلب مع منحنى التكاليف، إلى جانب خريطة بصرية تفاعلية لتحسين شبكات التوزيع وتخصيص المراكز والسعات بأقل تكلفة كلية.'
              : 'Unified industrial engineering workspace combining an interactive EOQ, Safety Stock & Reorder Point calculator with a live spatial distribution network optimization map.'}
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <MethodologyTransparencyButton toolId="network-lp" />
          <button
            type="button"
            disabled={downloadingId === 'eoq-rop-safety'}
            onClick={() => handleDownloadTemplate('eoq-rop-safety')}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold bg-white border border-[#E3E0D8] hover:border-[#122D4A] text-[#122D4A] whitespace-nowrap shrink-0"
          >
            <Download className="w-3.5 h-3.5 text-[#137333]" />
            <span>{isAr ? 'نموذج 3.1 EOQ (.xlsx)' : '3.1 EOQ (.xlsx)'}</span>
          </button>
          <button
            type="button"
            disabled={downloadingId === 'inventory-abc-xyz-rop'}
            onClick={() => handleDownloadTemplate('inventory-abc-xyz-rop')}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold bg-white border border-[#E3E0D8] hover:border-[#122D4A] text-[#122D4A] whitespace-nowrap shrink-0"
          >
            <Download className="w-3.5 h-3.5 text-[#137333]" />
            <span>{isAr ? 'نموذج ABC-XYZ وROP (.xlsx)' : 'ABC-XYZ & ROP (.xlsx)'}</span>
          </button>
          <button
            type="button"
            disabled={downloadingId === 'freight-route-comparison'}
            onClick={() => handleDownloadTemplate('freight-route-comparison')}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold bg-white border border-[#E3E0D8] hover:border-[#122D4A] text-[#122D4A] whitespace-nowrap shrink-0"
          >
            <Download className="w-3.5 h-3.5 text-[#137333]" />
            <span>{isAr ? 'نموذج 3.2 النقل (.xlsx)' : '3.2 Freight (.xlsx)'}</span>
          </button>
        </div>
      </section>

      {/* Workspace Mode Tabs */}
      <div className="flex flex-wrap items-center gap-2">
        {(
          [
            {
              id: 'all',
              label: isAr
                ? 'عرض المختبر الكامل (EOQ + ABC-XYZ + الشبكة)'
                : 'Full Studio (EOQ + ABC-XYZ + Network)',
            },
            {
              id: 'eoq',
              label: isAr ? '3.1 حاسبة EOQ ومخزون الأمان' : '3.1 EOQ & Inventory Control',
            },
            {
              id: 'abc-xyz',
              label: isAr ? '3.1 مصفوفة ABC-XYZ وROP' : '3.1 ABC-XYZ Matrix & ROP',
            },
            {
              id: 'network',
              label: isAr
                ? '3.2 خريطة تحسين شبكة التوزيع'
                : '3.2 Distribution Network Map',
            },
          ] as const
        ).map((tab) => {
          const active = activeTab === tab.id;
          return (
            <button
              key={tab.id}
              type="button"
              onClick={() => setActiveTab(tab.id)}
              className={`px-4 py-2 text-xs font-semibold border transition-colors whitespace-nowrap shrink-0 ${
                active
                  ? 'bg-[#122D4A] text-white border-[#122D4A]'
                  : 'bg-white text-[#4A5E73] border-[#E3E0D8] hover:border-[#122D4A] hover:text-[#122D4A]'
              }`}
            >
              {tab.label}
            </button>
          );
        })}
      </div>

      {/* =====================================================================
          SECTION 1: Interactive EOQ, Safety Stock & Cost Curve Analyzer
         ===================================================================== */}
      {showEoq && <EOQCalculator />}

      {/* =====================================================================
          SECTION 1b: 2D Inventory Matrix (ABC-XYZ), Safety Stock & ROP Studio
         ===================================================================== */}
      {showAbcXyz && <AbcXyzInventoryStudio />}

      {/* =====================================================================
          SECTION 2: Interactive Visual Map for Distribution Network Optimization
         ===================================================================== */}
      {showNetwork && (
        <section className="bg-white border border-[#E3E0D8] p-6 sm:p-8 space-y-6">
          {/* Header & Presets */}
          <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-4 pb-4 border-b border-[#EFECE4]">
            <div>
              <div className="flex items-center gap-2 text-xs font-semibold text-[#9E7823] mb-1">
                <Network className="w-3.5 h-3.5" />
                <span>
                  {isAr
                    ? '3.2 تصميم شبكات التوزيع واللوجستيات · Capacitated Facility Location LP'
                    : '3.2 Distribution Network Design · Capacitated Facility Location LP'}
                </span>
              </div>
              <h2 className="text-xl font-bold text-[#122D4A]">
                {isAr
                  ? 'الخريطة البصرية التفاعلية لتحسين شبكة التوزيع ومواقع المستودعات'
                  : 'Interactive Visual Map for Distribution Network Optimization'}
              </h2>
              <p className="text-xs text-[#5A6B7C] mt-1 max-w-[72ch]">
                {isAr
                  ? 'انقر على أي مركز توزيع على الخريطة لفتحه أو إغلاقه، وراقب إعادة توجيه تدفقات الشحن آلياً بأقل تكلفة عبر البرمجة الخطية للنقل، أو استخدم المحسّن الشامل لإيجاد المزيج الأمثل للمستودعات.'
                  : 'Click any Distribution Center on the map to toggle Open/Closed, modify demands or capacities, and watch the Transportation LP re-optimize flows in real time—or run Global Optimal Hub Search.'}
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                onClick={applyGlobalOptimalHubs}
                disabled={isAlreadyGlobalOptimal || !optimalRecommendation}
                className={`inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold border transition-colors whitespace-nowrap shrink-0 ${
                  isAlreadyGlobalOptimal
                    ? 'bg-[#E6F4EA] text-[#137333] border-[#CEEAD6]'
                    : 'bg-[#122D4A] text-white border-[#122D4A] hover:bg-[#0D2136]'
                }`}
              >
                <Sparkles className="w-3.5 h-3.5" />
                <span>
                  {isAlreadyGlobalOptimal
                    ? isAr
                      ? 'الشبكة عند الحل الأمثل الشامل'
                      : 'Global Optimal Active'
                    : isAr
                    ? 'إيجاد المزيج الأمثل للمراكز'
                    : 'Find Global Optimal Hubs'}
                </span>
              </button>

              <button
                type="button"
                onClick={() => setAddingCustomerMode((v) => !v)}
                className={`inline-flex items-center gap-1.5 px-3 py-2 text-xs font-semibold border transition-colors whitespace-nowrap shrink-0 ${
                  addingCustomerMode
                    ? 'bg-[#FFF8E1] text-[#7A5B11] border-[#9E7823]'
                    : 'bg-[#FAF9F6] text-[#122D4A] border-[#E3E0D8] hover:border-[#122D4A]'
                }`}
              >
                <Plus className="w-3.5 h-3.5" />
                <span>
                  {addingCustomerMode
                    ? isAr
                      ? 'انقر على الخريطة لإضافة عميل'
                      : 'Click Map to Place Zone'
                    : isAr
                    ? 'إضافة منطقة طلب'
                    : 'Add Customer Zone'}
                </span>
              </button>
            </div>
          </div>

          {/* Scenario Preset & Transport Parameter Controls */}
          <div className="flex flex-wrap items-center justify-between gap-3 bg-[#FAF9F6] border border-[#E3E0D8] p-3.5">
            <div className="flex flex-wrap items-center gap-2">
              {(Object.keys(NETWORK_PRESETS) as NetworkPresetId[]).map((id) => {
                const active = presetId === id;
                const p = NETWORK_PRESETS[id];
                return (
                  <button
                    key={id}
                    type="button"
                    onClick={() => loadNetworkPreset(id)}
                    className={`px-3 py-1.5 text-xs font-semibold border transition-colors whitespace-nowrap shrink-0 ${
                      active
                        ? 'bg-[#122D4A] text-white border-[#122D4A]'
                        : 'bg-white text-[#4A5E73] border-[#E3E0D8] hover:border-[#122D4A]'
                    }`}
                  >
                    {isAr ? p.labelAr : p.labelEn}
                  </button>
                );
              })}
            </div>

            <div className="flex flex-wrap items-center gap-3 text-xs">
              <label className="inline-flex items-center gap-1.5">
                <span className="text-[#5A6B7C] font-semibold">
                  {isAr ? 'مقياس المسافة:' : 'Distance:'}
                </span>
                <select
                  value={metric}
                  onChange={(e) => setMetric(e.target.value as DistanceMetric)}
                  className="px-2 py-1 text-xs font-semibold bg-white border border-[#E3E0D8] text-[#122D4A]"
                >
                  <option value="euclidean">
                    {isAr ? 'إقليدية (مباشرة)' : 'Euclidean (Direct)'}
                  </option>
                  <option value="manhattan">
                    {isAr ? 'مانهاتن (شبكة طرق)' : 'Manhattan (Grid Road)'}
                  </option>
                </select>
              </label>

              <label className="inline-flex items-center gap-1.5">
                <span className="text-[#5A6B7C] font-semibold">
                  {isAr ? 'تعرفة الشحن ($/وحدة·كم):' : 'Rate ($/unit·km):'}
                </span>
                <input
                  type="number"
                  min={0.02}
                  max={5}
                  step={0.02}
                  value={freightRate}
                  onChange={(e) =>
                    setFreightRate(Math.max(0.01, Number(e.target.value) || 0.01))
                  }
                  className="w-20 px-2 py-1 text-xs font-mono-num font-bold text-[#0B5394] bg-[#EEF4FB] border border-[#D3E0EE]"
                />
              </label>
            </div>
          </div>

          {/* KPI Summary Strip */}
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3">
            <div className="bg-[#FFF8E1] border border-[#E6C770] p-3.5">
              <span className="block text-[11px] font-semibold text-[#7A5B11]">
                {isAr ? 'التكلفة الكلية للشبكة' : 'Total Network Cost'}
              </span>
              <span className="font-mono-num text-xl font-bold text-[#122D4A]">
                ${netResult.totalNetworkCost.toLocaleString('en-US', { maximumFractionDigits: 0 })}
              </span>
              <span className="block text-[10px] font-mono-num text-[#5A6B7C] mt-0.5">
                {isAr ? 'ثابتة + شحن سنوي' : 'Fixed + Freight/yr'}
              </span>
            </div>

            <div className="bg-white border border-[#E3E0D8] p-3.5">
              <span className="block text-[11px] text-[#5A6B7C]">
                {isAr ? 'التكلفة الثابتة للمراكز' : 'Fixed Facility Cost'}
              </span>
              <span className="font-mono-num text-lg font-bold text-[#122D4A]">
                ${netResult.fixedFacilityCost.toLocaleString('en-US', { maximumFractionDigits: 0 })}
              </span>
              <span className="block text-[10px] font-mono-num text-[#5A6B7C] mt-0.5">
                {netResult.openHubCount} / {hubs.length}{' '}
                {isAr ? 'مراكز مفتوحة' : 'Hubs Open'}
              </span>
            </div>

            <div className="bg-white border border-[#E3E0D8] p-3.5">
              <span className="block text-[11px] text-[#5A6B7C]">
                {isAr ? 'تكلفة النقل والتوزيع' : 'Total Freight Cost'}
              </span>
              <span className="font-mono-num text-lg font-bold text-[#0B5394]">
                ${netResult.totalFreightCost.toLocaleString('en-US', { maximumFractionDigits: 0 })}
              </span>
              <span className="block text-[10px] font-mono-num text-[#5A6B7C] mt-0.5">
                {netResult.flows.length} {isAr ? 'مسار نشط' : 'Active Lanes'}
              </span>
            </div>

            <div className="bg-white border border-[#E3E0D8] p-3.5">
              <span className="block text-[11px] text-[#5A6B7C]">
                {isAr ? 'متوسط مسافة التوصيل' : 'Avg Weighted Dist.'}
              </span>
              <span className="font-mono-num text-lg font-bold text-[#122D4A]">
                {netResult.avgWeightedDistanceKm.toFixed(1)} km
              </span>
              <span className="block text-[10px] font-mono-num text-[#5A6B7C] mt-0.5">
                {metric === 'euclidean' ? 'L2 Euclidean' : 'L1 Manhattan'}
              </span>
            </div>

            <div className="bg-white border border-[#E3E0D8] p-3.5">
              <span className="block text-[11px] text-[#5A6B7C]">
                {isAr ? 'استغلال السعة الكلية' : 'Network Utilization'}
              </span>
              <span className="font-mono-num text-lg font-bold text-[#122D4A]">
                {netResult.networkUtilizationPct.toFixed(1)}%
              </span>
              <span className="block text-[10px] font-mono-num text-[#5A6B7C] mt-0.5">
                {netResult.totalServedUnits.toLocaleString('en-US')} /{' '}
                {netResult.totalOpenCapacity.toLocaleString('en-US')}
              </span>
            </div>

            <div
              className={`p-3.5 border ${
                netResult.feasible
                  ? 'bg-[#E6F4EA] border-[#CEEAD6]'
                  : 'bg-[#FCE8E6] border-[#F6AEA9]'
              }`}
            >
              <span className="block text-[11px] font-semibold text-[#122D4A]">
                {isAr ? 'تغطية الطلب (Fill Rate)' : 'Demand Fill Rate'}
              </span>
              <span
                className={`font-mono-num text-lg font-bold ${
                  netResult.feasible ? 'text-[#137333]' : 'text-[#C5221F]'
                }`}
              >
                {netResult.serviceCoveragePct.toFixed(1)}%
              </span>
              <span className="block text-[10px] font-mono-num text-[#4A5E73] mt-0.5">
                {netResult.totalShortageUnits === 0
                  ? isAr
                    ? 'تغطية 100% للطلب'
                    : 'Zero Shortage'
                  : isAr
                  ? `عجز: ${netResult.totalShortageUnits.toLocaleString('en-US')}`
                  : `Short: ${netResult.totalShortageUnits.toLocaleString('en-US')}`}
              </span>
            </div>
          </div>

          {/* Interactive Spatial Map + Inspector Sidebar */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
            {/* SVG Spatial Map Canvas */}
            <div className="lg:col-span-8 bg-[#FAF9F6] border border-[#E3E0D8] p-3 space-y-2.5">
              <div className="flex flex-wrap items-center justify-between gap-2 px-1 text-[11px] text-[#4A5E73]">
                <div className="flex flex-wrap items-center gap-3">
                  <span className="inline-flex items-center gap-1.5 font-semibold text-[#122D4A]">
                    <span className="w-3 h-3 bg-[#122D4A] inline-block" />
                    {isAr ? 'مركز مفتوح (انقر للتبديل)' : 'Open DC (Click to Toggle)'}
                  </span>
                  <span className="inline-flex items-center gap-1.5">
                    <span className="w-3 h-3 border border-dashed border-[#64748B] bg-white inline-block" />
                    {isAr ? 'مركز مغلق' : 'Closed Candidate'}
                  </span>
                  <span className="inline-flex items-center gap-1.5">
                    <span className="w-3 h-3 rounded-full bg-[#9E7823] inline-block" />
                    {isAr ? 'منطقة طلب عملاء' : 'Customer Demand Zone'}
                  </span>
                </div>
                <span className="font-mono-num text-[#5A6B7C]">
                  100×100 Grid · Scale {kmScale} km/unit
                </span>
              </div>

              <svg
                viewBox="0 0 820 460"
                onClick={handleSvgMapClick}
                className={`w-full h-auto bg-white border border-[#E3E0D8] ${
                  addingCustomerMode ? 'cursor-crosshair' : 'cursor-default'
                }`}
                role="img"
                aria-label={
                  isAr
                    ? 'خريطة تفاعلية لتحسين شبكة التوزيع اللوجستية'
                    : 'Interactive Distribution Network Optimization Visual Map'
                }
              >
                {/* Spatial Grid Lines */}
                <g stroke="#F1EFE9" strokeWidth="1">
                  {[0, 20, 40, 60, 80, 100].map((v) => {
                    const x = 50 + (v / 100) * 720;
                    const y = 40 + (v / 100) * 380;
                    return (
                      <React.Fragment key={v}>
                        <line x1={x} y1={40} x2={x} y2={420} />
                        <line x1={50} y1={y} x2={770} y2={y} />
                        <text
                          x={x}
                          y={438}
                          textAnchor="middle"
                          fontSize="9"
                          fill="#94A3B8"
                          fontFamily="ui-monospace, monospace"
                        >
                          {Math.round(v * kmScale)}km
                        </text>
                      </React.Fragment>
                    );
                  })}
                </g>

                {/* Subtle Service Coverage Rings around Open Hubs */}
                {netResult.hubSummaries
                  .filter((hs) => hs.hub.open)
                  .map((hs) => {
                    const { px, py } = mapToPx(hs.hub.x, hs.hub.y);
                    const color = hubColorMap[hs.hub.id] || '#122D4A';
                    return (
                      <circle
                        key={`ring-${hs.hub.id}`}
                        cx={px}
                        cy={py}
                        r={88}
                        fill={color}
                        fillOpacity={0.04}
                        stroke={color}
                        strokeOpacity={0.22}
                        strokeDasharray="4 4"
                      />
                    );
                  })}

                {/* Flow Assignment Lines */}
                {netResult.flows.map((flow) => {
                  const hub = hubs.find((h) => h.id === flow.hubId);
                  const cust = customers.find((c) => c.id === flow.customerId);
                  if (!hub || !cust) return null;
                  const from = mapToPx(hub.x, hub.y);
                  const to = mapToPx(cust.x, cust.y);
                  const color = hubColorMap[hub.id] || '#122D4A';
                  const isHighlighted =
                    !selectedNode ||
                    (selectedNode.type === 'hub' && selectedNode.id === hub.id) ||
                    (selectedNode.type === 'customer' && selectedNode.id === cust.id);
                  const strokeW = Math.max(1.5, Math.min(6.5, flow.units / 700));
                  const midX = (from.px + to.px) / 2;
                  const midY = (from.py + to.py) / 2;

                  return (
                    <g
                      key={`${flow.hubId}-${flow.customerId}`}
                      opacity={isHighlighted ? 0.92 : 0.16}
                    >
                      <line
                        x1={from.px}
                        y1={from.py}
                        x2={to.px}
                        y2={to.py}
                        stroke={color}
                        strokeWidth={strokeW}
                      />
                      {isHighlighted && (
                        <g>
                          <rect
                            x={midX - 28}
                            y={midY - 9}
                            width={56}
                            height={16}
                            rx={2}
                            fill="#FFFFFF"
                            stroke="#E3E0D8"
                            strokeWidth="0.8"
                          />
                          <text
                            x={midX}
                            y={midY + 2}
                            textAnchor="middle"
                            fontSize="8.5"
                            fontWeight="700"
                            fill={color}
                            fontFamily="ui-monospace, monospace"
                          >
                            {flow.distanceKm}km · {flow.units}
                          </text>
                        </g>
                      )}
                    </g>
                  );
                })}

                {/* Customer Demand Nodes */}
                {customers.map((cust) => {
                  const { px, py } = mapToPx(cust.x, cust.y);
                  const r = Math.max(8, Math.min(16, 6 + cust.demand / 450));
                  const unmet = netResult.unmetByCustomerId[cust.id] ?? 0;
                  const isSelected =
                    selectedNode?.type === 'customer' && selectedNode.id === cust.id;
                  return (
                    <g
                      key={cust.id}
                      className="cursor-pointer"
                      onClick={(e) => {
                        e.stopPropagation();
                        setSelectedNode(
                          isSelected ? null : { type: 'customer', id: cust.id }
                        );
                      }}
                    >
                      {isSelected && (
                        <circle
                          cx={px}
                          cy={py}
                          r={r + 5}
                          fill="none"
                          stroke="#122D4A"
                          strokeWidth="1.8"
                        />
                      )}
                      <circle
                        cx={px}
                        cy={py}
                        r={r}
                        fill={unmet > 0 ? '#FCE8E6' : '#FFF8E1'}
                        stroke={unmet > 0 ? '#C5221F' : '#9E7823'}
                        strokeWidth="2"
                      />
                      <text
                        x={px}
                        y={py + 3}
                        textAnchor="middle"
                        fontSize="8.5"
                        fontWeight="700"
                        fill="#122D4A"
                        fontFamily="ui-monospace, monospace"
                      >
                        {cust.code}
                      </text>
                      <text
                        x={px}
                        y={py + r + 11}
                        textAnchor="middle"
                        fontSize="9"
                        fontWeight="600"
                        fill="#4A5E73"
                        fontFamily="ui-monospace, monospace"
                      >
                        {cust.demand.toLocaleString('en-US')}
                      </text>
                    </g>
                  );
                })}

                {/* Distribution Hub Nodes */}
                {netResult.hubSummaries.map((hs) => {
                  const { hub, utilizationPct } = hs;
                  const { px, py } = mapToPx(hub.x, hub.y);
                  const color = hubColorMap[hub.id] || '#122D4A';
                  const isSelected =
                    selectedNode?.type === 'hub' && selectedNode.id === hub.id;
                  return (
                    <g
                      key={hub.id}
                      className="cursor-pointer"
                      onClick={(e) => {
                        e.stopPropagation();
                        toggleHubOpen(hub.id);
                        setSelectedNode({ type: 'hub', id: hub.id });
                      }}
                    >
                      {isSelected && (
                        <rect
                          x={px - 19}
                          y={py - 19}
                          width={38}
                          height={38}
                          fill="none"
                          stroke="#9E7823"
                          strokeWidth="1.8"
                        />
                      )}
                      <rect
                        x={px - 14}
                        y={py - 14}
                        width={28}
                        height={28}
                        fill={hub.open ? color : '#FFFFFF'}
                        stroke={hub.open ? '#FFFFFF' : '#64748B'}
                        strokeWidth={hub.open ? '2' : '1.5'}
                        strokeDasharray={hub.open ? undefined : '4 2'}
                      />
                      <text
                        x={px}
                        y={py + 3}
                        textAnchor="middle"
                        fontSize="8.5"
                        fontWeight="700"
                        fill={hub.open ? '#FFFFFF' : '#64748B'}
                        fontFamily="ui-monospace, monospace"
                      >
                        {hub.code}
                      </text>
                      <rect
                        x={px - 26}
                        y={py - 28}
                        width={52}
                        height={12}
                        fill="#FFFFFF"
                        stroke="#E3E0D8"
                        strokeWidth="0.8"
                      />
                      <text
                        x={px}
                        y={py - 19}
                        textAnchor="middle"
                        fontSize="8.5"
                        fontWeight="700"
                        fill={hub.open ? color : '#64748B'}
                        fontFamily="ui-monospace, monospace"
                      >
                        {hub.open ? `${utilizationPct.toFixed(0)}% Cap` : 'CLOSED'}
                      </text>
                    </g>
                  );
                })}

                {/* Compass Indicator */}
                <g transform="translate(788, 30)">
                  <circle cx="0" cy="0" r="14" fill="#FAF9F6" stroke="#E3E0D8" />
                  <text
                    x="0"
                    y="3"
                    textAnchor="middle"
                    fontSize="9"
                    fontWeight="700"
                    fill="#122D4A"
                    fontFamily="ui-monospace, monospace"
                  >
                    N↑
                  </text>
                </g>
              </svg>
            </div>

            {/* Right Sidebar: Hub Capacity Controls & Selected Node Details */}
            <div className="lg:col-span-4 space-y-4">
              {/* Candidate Hubs Capacity & Status */}
              <div className="bg-[#FAF9F6] border border-[#E3E0D8] p-4 space-y-3">
                <div className="flex items-center justify-between">
                  <h3 className="text-xs font-bold text-[#122D4A]">
                    {isAr ? 'مراكز التوزيع المرشحة (Hubs)' : 'Candidate Distribution Hubs'}
                  </h3>
                  <span className="font-mono-num text-[11px] text-[#9E7823] font-semibold">
                    {netResult.openHubCount} {isAr ? 'مفتوح' : 'Open'}
                  </span>
                </div>

                <div className="space-y-2.5">
                  {netResult.hubSummaries.map((hs) => {
                    const { hub, allocatedUnits, utilizationPct } = hs;
                    const color = hubColorMap[hub.id] || '#122D4A';
                    return (
                      <div
                        key={hub.id}
                        className={`bg-white border p-3 space-y-2 ${
                          hub.open ? 'border-[#E3E0D8]' : 'border-dashed border-[#CBD5E1] opacity-75'
                        }`}
                      >
                        <div className="flex items-center justify-between gap-2">
                          <div className="flex items-center gap-2 min-w-0">
                            <span
                              className="w-2.5 h-2.5 shrink-0"
                              style={{ backgroundColor: hub.open ? color : '#94A3B8' }}
                            />
                            <span className="text-xs font-bold text-[#122D4A] truncate">
                              {hub.code} · {isAr ? hub.nameAr : hub.nameEn}
                            </span>
                          </div>
                          <button
                            type="button"
                            onClick={() => toggleHubOpen(hub.id)}
                            className={`px-2 py-0.5 text-[11px] font-semibold border whitespace-nowrap shrink-0 ${
                              hub.open
                                ? 'bg-[#E6F4EA] text-[#137333] border-[#CEEAD6]'
                                : 'bg-[#FAF9F6] text-[#5A6B7C] border-[#E3E0D8]'
                            }`}
                          >
                            {hub.open
                              ? isAr
                                ? 'مفتوح'
                                : 'Open'
                              : isAr
                              ? 'مغلق'
                              : 'Closed'}
                          </button>
                        </div>

                        <div className="grid grid-cols-2 gap-2 text-[11px]">
                          <label className="block">
                            <span className="text-[#5A6B7C] block">
                              {isAr ? 'التكلفة الثابتة ($)' : 'Fixed Cost ($)'}
                            </span>
                            <input
                              type="number"
                              min={0}
                              step={5000}
                              value={hub.fixedCost}
                              onChange={(e) =>
                                updateHubField(hub.id, 'fixedCost', Number(e.target.value))
                              }
                              className="w-full px-2 py-1 font-mono-num font-bold text-[#0B5394] bg-[#EEF4FB] border border-[#D3E0EE]"
                            />
                          </label>
                          <label className="block">
                            <span className="text-[#5A6B7C] block">
                              {isAr ? 'السعة القصوى' : 'Max Capacity'}
                            </span>
                            <input
                              type="number"
                              min={500}
                              step={500}
                              value={hub.capacity}
                              onChange={(e) =>
                                updateHubField(hub.id, 'capacity', Number(e.target.value))
                              }
                              className="w-full px-2 py-1 font-mono-num font-bold text-[#0B5394] bg-[#EEF4FB] border border-[#D3E0EE]"
                            />
                          </label>
                        </div>

                        {hub.open && (
                          <div className="space-y-1">
                            <div className="flex justify-between text-[10px] font-mono-num text-[#4A5E73]">
                              <span>
                                {allocatedUnits.toLocaleString('en-US')} /{' '}
                                {hub.capacity.toLocaleString('en-US')}
                              </span>
                              <span>{utilizationPct.toFixed(1)}%</span>
                            </div>
                            <div className="h-1.5 bg-[#EFECE4] overflow-hidden">
                              <div
                                className="h-full transition-all"
                                style={{
                                  width: `${Math.min(100, utilizationPct)}%`,
                                  backgroundColor:
                                    utilizationPct > 95 ? '#9E7823' : color,
                                }}
                              />
                            </div>
                          </div>
                        )}
                      </div>
                    );
                  })}
                </div>
              </div>

              {/* Global Optimum Comparison Callout */}
              {optimalRecommendation && !isAlreadyGlobalOptimal && (
                <div className="bg-[#FFF8E1] border border-[#E6C770] p-3.5 text-xs space-y-2">
                  <div className="font-bold text-[#7A5B11] flex items-center gap-1.5">
                    <Sparkles className="w-3.5 h-3.5" />
                    <span>
                      {isAr
                        ? 'توصية التحسين الشامل (Global Optimum)'
                        : 'Global Optimum Opportunity'}
                    </span>
                  </div>
                  <p className="text-[#3B4E62] leading-relaxed">
                    {isAr
                      ? `التكلفة الأدنى الممكنة للشبكة هي $${optimalRecommendation.result.totalNetworkCost.toLocaleString('en-US', { maximumFractionDigits: 0 })} (وفر محتمل: $${Math.max(0, netResult.totalNetworkCost - optimalRecommendation.result.totalNetworkCost).toLocaleString('en-US', { maximumFractionDigits: 0 })}).`
                      : `Lowest achievable network cost is $${optimalRecommendation.result.totalNetworkCost.toLocaleString('en-US', { maximumFractionDigits: 0 })} (potential savings: $${Math.max(0, netResult.totalNetworkCost - optimalRecommendation.result.totalNetworkCost).toLocaleString('en-US', { maximumFractionDigits: 0 })}).`}
                  </p>
                  <button
                    type="button"
                    onClick={applyGlobalOptimalHubs}
                    className="w-full py-1.5 text-xs font-semibold bg-[#122D4A] text-white hover:bg-[#0D2136]"
                  >
                    {isAr ? 'تطبيق التصميم الأمثل الآن' : 'Apply Optimal Hub Design'}
                  </button>
                </div>
              )}
            </div>
          </div>

          {/* Customer Demand Editor & Optimal Flow Ledger */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 pt-2">
            {/* Customer Demand Nodes Editor */}
            <div className="lg:col-span-5 bg-[#FAF9F6] border border-[#E3E0D8] p-4 space-y-3">
              <div className="flex items-center justify-between">
                <h3 className="text-xs font-bold text-[#122D4A] flex items-center gap-1.5">
                  <MapPin className="w-3.5 h-3.5 text-[#9E7823]" />
                  <span>
                    {isAr ? 'مناطق الطلب (Customer Zones)' : 'Customer Demand Nodes'}
                  </span>
                </h3>
                <span className="font-mono-num text-[11px] text-[#5A6B7C]">
                  Σ = {netResult.totalDemand.toLocaleString('en-US')}
                </span>
              </div>

              <div className="overflow-x-auto bg-white border border-[#E3E0D8]">
                <table className="w-full text-xs border-collapse">
                  <thead>
                    <tr className="bg-[#F4F2EC] text-[#122D4A] border-b border-[#E3E0D8]">
                      <th className="py-2 px-3 text-start font-semibold">
                        {isAr ? 'المنطقة' : 'Zone'}
                      </th>
                      <th className="py-2 px-2 text-end font-semibold">X</th>
                      <th className="py-2 px-2 text-end font-semibold">Y</th>
                      <th className="py-2 px-2 text-end font-semibold">
                        {isAr ? 'الطلب' : 'Demand'}
                      </th>
                      <th className="py-2 px-2 text-center font-semibold" />
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[#EFECE4]">
                    {customers.map((c) => (
                      <tr
                        key={c.id}
                        className={`hover:bg-[#FAF9F6] ${
                          selectedNode?.type === 'customer' && selectedNode.id === c.id
                            ? 'bg-[#FFF8E1]'
                            : ''
                        }`}
                      >
                        <td className="py-1.5 px-3 font-medium text-[#122D4A]">
                          <span className="font-mono-num font-bold text-[#9E7823] me-1">
                            {c.code}
                          </span>
                          <span>{isAr ? c.nameAr : c.nameEn}</span>
                        </td>
                        <td className="py-1.5 px-2 text-end">
                          <input
                            type="number"
                            min={5}
                            max={95}
                            value={c.x}
                            onChange={(e) =>
                              updateCustomerField(c.id, 'x', Number(e.target.value))
                            }
                            className="w-12 px-1 py-0.5 text-end font-mono-num bg-[#EEF4FB] border border-[#D3E0EE] text-[#0B5394]"
                          />
                        </td>
                        <td className="py-1.5 px-2 text-end">
                          <input
                            type="number"
                            min={5}
                            max={95}
                            value={c.y}
                            onChange={(e) =>
                              updateCustomerField(c.id, 'y', Number(e.target.value))
                            }
                            className="w-12 px-1 py-0.5 text-end font-mono-num bg-[#EEF4FB] border border-[#D3E0EE] text-[#0B5394]"
                          />
                        </td>
                        <td className="py-1.5 px-2 text-end">
                          <input
                            type="number"
                            min={0}
                            step={100}
                            value={c.demand}
                            onChange={(e) =>
                              updateCustomerField(c.id, 'demand', Number(e.target.value))
                            }
                            className="w-16 px-1.5 py-0.5 text-end font-mono-num font-bold bg-[#EEF4FB] border border-[#D3E0EE] text-[#0B5394]"
                          />
                        </td>
                        <td className="py-1.5 px-2 text-center">
                          {customers.length > 2 && (
                            <button
                              type="button"
                              aria-label={isAr ? 'حذف المنطقة' : 'Remove Zone'}
                              onClick={() => removeCustomer(c.id)}
                              className="text-[#94A3B8] hover:text-[#C5221F] p-0.5"
                            >
                              <Trash2 className="w-3.5 h-3.5" />
                            </button>
                          )}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>

            {/* Audited Optimal Allocation Ledger */}
            <div className="lg:col-span-7 bg-[#FAF9F6] border border-[#E3E0D8] p-4 space-y-3">
              <div className="flex items-center justify-between">
                <h3 className="text-xs font-bold text-[#122D4A]">
                  {isAr
                    ? 'جدول التخصيص الأمثل للمسارات والتكاليف (LP Allocation Ledger)'
                    : 'Audited Optimal Freight Allocation Ledger'}
                </h3>
                <span className="font-mono-num text-[11px] text-[#137333] font-semibold">
                  {netResult.flows.length} {isAr ? 'مسار نشط' : 'Active Flows'}
                </span>
              </div>

              {netResult.flows.length === 0 ? (
                <div className="bg-white border border-[#E3E0D8] p-6 text-center text-xs text-[#5A6B7C]">
                  {isAr
                    ? 'افتح مركز توزيع واحداً على الأقل لتشغيل نموذج التخصيص الأمثل.'
                    : 'Open at least one Distribution Center to compute optimal freight allocations.'}
                </div>
              ) : (
                <div className="overflow-x-auto bg-white border border-[#E3E0D8] max-h-[340px]">
                  <table className="w-full text-xs border-collapse">
                    <thead>
                      <tr className="bg-[#F4F2EC] text-[#122D4A] border-b border-[#E3E0D8] sticky top-0">
                        <th className="py-2.5 px-3 text-start font-semibold">
                          {isAr ? 'مركز التوزيع' : 'Origin Hub'}
                        </th>
                        <th className="py-2.5 px-3 text-start font-semibold">
                          {isAr ? 'منطقة العميل' : 'Customer Zone'}
                        </th>
                        <th className="py-2.5 px-3 text-end font-semibold">
                          {isAr ? 'المسافة' : 'Distance'}
                        </th>
                        <th className="py-2.5 px-3 text-end font-semibold">
                          {isAr ? 'الكمية المشحونة' : 'Units'}
                        </th>
                        <th className="py-2.5 px-3 text-end font-semibold">
                          {isAr ? 'حصة الطلب' : 'Share'}
                        </th>
                        <th className="py-2.5 px-3 text-end font-semibold">
                          {isAr ? 'تكلفة الشحن' : 'Freight Cost'}
                        </th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-[#EFECE4]">
                      {netResult.flows.map((f) => (
                        <tr
                          key={`${f.hubId}-${f.customerId}`}
                          className="hover:bg-[#FAF9F6]"
                        >
                          <td className="py-2 px-3 font-semibold text-[#122D4A]">
                            <span
                              className="inline-block w-2 h-2 me-1.5"
                              style={{ backgroundColor: hubColorMap[f.hubId] || '#122D4A' }}
                            />
                            <span className="font-mono-num">{f.hubCode}</span> ·{' '}
                            {isAr ? f.hubNameAr : f.hubNameEn}
                          </td>
                          <td className="py-2 px-3 text-[#3B4E62]">
                            <span className="font-mono-num font-bold text-[#9E7823]">
                              {f.customerCode}
                            </span>{' '}
                            · {isAr ? f.customerNameAr : f.customerNameEn}
                          </td>
                          <td className="py-2 px-3 text-end font-mono-num text-[#4A5E73]">
                            {f.distanceKm} km
                          </td>
                          <td className="py-2 px-3 text-end font-mono-num font-bold text-[#122D4A]">
                            {f.units.toLocaleString('en-US')}
                          </td>
                          <td className="py-2 px-3 text-end font-mono-num text-[#4A5E73]">
                            {f.shareOfCustomer.toFixed(0)}%
                          </td>
                          <td className="py-2 px-3 text-end font-mono-num font-bold text-[#0B5394]">
                            ${f.freightCost.toLocaleString('en-US', { maximumFractionDigits: 0 })}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </div>
          </div>

          {/* Audit Status Footer */}
          <div className="flex flex-wrap items-center justify-between gap-2 text-xs pt-3 border-t border-[#EFECE4]">
            <span
              className={`inline-flex items-center gap-1.5 font-medium ${
                netResult.feasible ? 'text-[#137333]' : 'text-[#C5221F]'
              }`}
            >
              {netResult.feasible ? (
                <Check className="w-3.5 h-3.5" />
              ) : (
                <AlertTriangle className="w-3.5 h-3.5" />
              )}
              <span>
                {netResult.feasible
                  ? isAr
                    ? 'فحص التدقيق: تم تلبية 100% من طلب المناطق ضمن قيود سعة المراكز المفتوحة بأدنى تكلفة نقل'
                    : 'Audit Pass: 100% of regional demand satisfied within open hub capacities at minimum LP freight cost'
                  : isAr
                  ? `تنبيه سعة: السعة المفتوحة (${netResult.totalOpenCapacity.toLocaleString('en-US')}) أقل من الطلب الكلي (${netResult.totalDemand.toLocaleString('en-US')}) — افتح مركزاً إضافياً`
                  : `Capacity Alert: Open capacity (${netResult.totalOpenCapacity.toLocaleString('en-US')}) is below total demand (${netResult.totalDemand.toLocaleString('en-US')}) — open an additional hub`}
              </span>
            </span>
            <code dir="ltr" className="font-mono-num text-[11px] text-[#5A6B7C]">
              min Σ f_i·y_i + ΣΣ r·d_ij·x_ij s.t. Σ_j x_ij ≤ Cap_i·y_i
            </code>
          </div>
        </section>
      )}
    </div>
  );
};
