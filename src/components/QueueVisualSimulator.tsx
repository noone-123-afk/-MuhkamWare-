import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  Activity,
  AlertTriangle,
  CheckCircle2,
  Pause,
  Play,
  RotateCcw,
  SlidersHorizontal,
} from 'lucide-react';
import {
  type CoreQueueMetrics,
  type RateTimeUnit,
  solveCoreQueueSystem,
} from '../utils/queueingSolver';
import { InfoTooltip } from './InfoTooltip';

export interface QueueVisualSimulatorProps {
  lambda: number;
  mu: number;
  c: number;
  capacityK: number | null;
  baseUnit: RateTimeUnit;
  metrics: CoreQueueMetrics;
  isAr: boolean;
  onApplyWhatIf?: (nextLambda: number, nextMu: number, nextC: number) => void;
}

interface SimAgent {
  id: number;
  status: 'arriving' | 'queued' | 'serving' | 'departing';
  x: number;
  y: number;
  serverIndex: number | null;
  remainingServiceSec: number;
  totalServiceSec: number;
}

function sampleExp(meanSec: number): number {
  const u = Math.max(1e-6, Math.random());
  return -meanSec * Math.log(u);
}

export const QueueVisualSimulator: React.FC<QueueVisualSimulatorProps> = ({
  lambda,
  mu,
  c,
  capacityK,
  baseUnit,
  metrics,
  isAr,
  onApplyWhatIf,
}) => {
  // Interactive What-If local state (initialized from baseline, synced on explicit reset or major baseline shift)
  const [whatIfLambda, setWhatIfLambda] = useState<number>(lambda);
  const [whatIfMu, setWhatIfMu] = useState<number>(mu);
  const [whatIfC, setWhatIfC] = useState<number>(c);

  useEffect(() => {
    setWhatIfLambda(lambda);
    setWhatIfMu(mu);
    setWhatIfC(c);
  }, [lambda, mu, c]);

  const whatIfMetrics = useMemo(
    () =>
      solveCoreQueueSystem({
        lambda: whatIfLambda,
        mu: whatIfMu,
        c: whatIfC,
        capacityK,
        baseUnit,
      }),
    [whatIfLambda, whatIfMu, whatIfC, capacityK, baseUnit]
  );

  // Utilization Heatmap Zone Classification
  const rhoPct = metrics.rho * 100;
  const heatZone = useMemo(() => {
    if (metrics.rho < 0.6) {
      return {
        tone: 'green',
        bg: 'bg-[#E6F4EA]',
        border: 'border-[#B7DFC3]',
        text: 'text-[#137333]',
        barColor: '#137333',
        icon: CheckCircle2,
        titleAr: 'فائض في سعة الخدمة (Underutilized / Excess Capacity)',
        titleEn: 'Excess Service Capacity (Low Utilization)',
        descAr:
          'نسبة الإشغال أقل من 60%. الخوادم مرتاحة وزمن الانتظار قريب من الصفر، لكن قد توجد تكلفة خوادم غير مستغلة.',
        descEn:
          'Utilization is below 60%. Servers have ample slack and queue wait is minimal, though idle capacity cost may exist.',
      };
    }
    if (metrics.rho < 0.85) {
      return {
        tone: 'optimal',
        bg: 'bg-[#EEF4FB]',
        border: 'border-[#BFD6EE]',
        text: 'text-[#0B5394]',
        barColor: '#0B5394',
        icon: Activity,
        titleAr: 'منطقة التشغيل المثلى (Optimal Operating Zone)',
        titleEn: 'Optimal Operating Zone (60% – 85%)',
        descAr:
          'توازن هندسي مثالي بين استغلال الخوادم وتكلفة انتظار العملاء (60% ≤ ρ < 85%).',
        descEn:
          'Healthy engineering balance between server productivity and acceptable customer wait times (60% ≤ ρ < 85%).',
      };
    }
    return {
      tone: 'danger',
      bg: 'bg-[#FCE8E6]',
      border: 'border-[#F2B8B5]',
      text: 'text-[#C5221F]',
      barColor: '#C5221F',
      icon: AlertTriangle,
      titleAr: 'تحذير حرج — خطر الاختناق (Bottleneck Risk Zone: ρ ≥ 85%)',
      titleEn: 'Critical Bottleneck Risk Warning (ρ ≥ 85%)',
      descAr:
        'النظام على حافة الانفجار غير الخطي: أي زيادة طفيفة في معدل الوصول λ ستسبب طوابير طويلة وتضاعف زمن الانتظار.',
      descEn:
        'System is entering non-linear explosion territory: even a tiny surge in arrival rate λ causes severe queue buildup.',
    };
  }, [metrics.rho]);

  const HeatIcon = heatZone.icon;

  // =========================================================
  // Animated Visual Queue Simulator State & Canvas Loop
  // =========================================================
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const containerRef = useRef<HTMLDivElement | null>(null);
  const [isPlaying, setIsPlaying] = useState<boolean>(true);
  const [simSpeed, setSimSpeed] = useState<1 | 2 | 5>(1);
  const [counters, setCounters] = useState({
    arrived: 0,
    inQueue: 0,
    inService: 0,
    departed: 0,
    blocked: 0,
  });

  // Check prefers-reduced-motion
  const [reducedMotion, setReducedMotion] = useState(false);
  useEffect(() => {
    if (typeof window !== 'undefined' && window.matchMedia) {
      const mq = window.matchMedia('(prefers-reduced-motion: reduce)');
      setReducedMotion(mq.matches);
      if (mq.matches) setIsPlaying(false);
    }
  }, []);

  const simRef = useRef<{
    agents: SimAgent[];
    nextId: number;
    timeUntilArrival: number;
    arrived: number;
    departed: number;
    blocked: number;
    lastTickMs: number;
    lastUiSyncMs: number;
  }>({
    agents: [],
    nextId: 1,
    timeUntilArrival: 0.4,
    arrived: 0,
    departed: 0,
    blocked: 0,
    lastTickMs: 0,
    lastUiSyncMs: 0,
  });

  const resetSimulation = () => {
    simRef.current = {
      agents: [],
      nextId: 1,
      timeUntilArrival: 0.25,
      arrived: 0,
      departed: 0,
      blocked: 0,
      lastTickMs: performance.now(),
      lastUiSyncMs: 0,
    };
    setCounters({ arrived: 0, inQueue: 0, inService: 0, departed: 0, blocked: 0 });
  };

  useEffect(() => {
    resetSimulation();
  }, [lambda, mu, c, capacityK, baseUnit]);

  useEffect(() => {
    const canvas = canvasRef.current;
    const wrapper = containerRef.current;
    if (!canvas || !wrapper) return;

    let animId = 0;

    // Normalize visual cadence so regardless of /hour vs /min scale, visual flow stays readable (~0.5–4 arrivals/sec)
    // while strictly preserving exact relative ratio λ / (c * μ) = ρ!
    const safeLambda = Math.max(0.01, lambda);
    const safeMu = Math.max(0.01, mu);
    const baseArrivalSec = Math.max(0.28, Math.min(2.6, 1.4 / Math.max(0.35, Math.sqrt(safeLambda / Math.max(1, c)))));
    // Keep exact ratio: meanServiceSec / meanInterarrivalSec = λ / μ
    const visualLambdaPerSec = 1 / baseArrivalSec;
    const visualMuPerSec = visualLambdaPerSec * (safeMu / safeLambda);
    const visualServiceMeanSec = Math.max(0.35, 1 / Math.max(0.05, visualMuPerSec));

    const displayedServers = Math.min(c, 10);
    const hiddenServers = Math.max(0, c - displayedServers);

    const drawFrame = (nowMs: number) => {
      const rect = wrapper.getBoundingClientRect();
      const dpr = Math.min(2, window.devicePixelRatio || 1);
      const width = Math.max(320, Math.floor(rect.width));
      const height = 250;

      if (canvas.width !== Math.floor(width * dpr) || canvas.height !== Math.floor(height * dpr)) {
        canvas.width = Math.floor(width * dpr);
        canvas.height = Math.floor(height * dpr);
        canvas.style.width = `${width}px`;
        canvas.style.height = `${height}px`;
      }

      const ctx = canvas.getContext('2d');
      if (!ctx) return;
      ctx.save();
      ctx.scale(dpr, dpr);

      const st = simRef.current;
      const rawDt = st.lastTickMs > 0 ? Math.min(0.08, (nowMs - st.lastTickMs) / 1000) : 0.016;
      st.lastTickMs = nowMs;
      const dt = isPlaying && !reducedMotion ? rawDt * simSpeed : 0;

      // Layout coordinates (strict LTR pipeline: Arrival -> Queue -> Servers -> Departure)
      const arrivalX = 36;
      const queueEndX = Math.max(150, width * 0.56);
      const queueStartX = Math.max(85, width * 0.16);
      const serverX = Math.max(queueEndX + 55, width * 0.72);
      const departX = width - 32;

      if (dt > 0) {
        st.timeUntilArrival -= dt;
        if (st.timeUntilArrival <= 0) {
          st.timeUntilArrival = sampleExp(baseArrivalSec);
          const activeInSystem = st.agents.filter(
            (a) => a.status === 'arriving' || a.status === 'queued' || a.status === 'serving'
          ).length;

          if (capacityK !== null && activeInSystem >= capacityK) {
            st.blocked++;
          } else {
            st.arrived++;
            st.agents.push({
              id: st.nextId++,
              status: 'arriving',
              x: arrivalX,
              y: height * 0.52 + (Math.random() - 0.5) * 18,
              serverIndex: null,
              remainingServiceSec: 0,
              totalServiceSec: 0,
            });
          }
        }

        // Advance serving agents & free finished servers
        const busyServers = new Set<number>();
        for (const ag of st.agents) {
          if (ag.status === 'serving' && ag.serverIndex !== null) {
            ag.remainingServiceSec -= dt;
            if (ag.remainingServiceSec <= 0) {
              ag.status = 'departing';
              ag.serverIndex = null;
              st.departed++;
            } else {
              busyServers.add(ag.serverIndex);
            }
          }
        }

        // Move queued agents into free servers
        const queuedList = st.agents.filter((a) => a.status === 'queued');
        for (let sIdx = 0; sIdx < c; sIdx++) {
          if (!busyServers.has(sIdx) && queuedList.length > 0) {
            const nextAg = queuedList.shift()!;
            nextAg.status = 'serving';
            nextAg.serverIndex = sIdx;
            const dur = sampleExp(visualServiceMeanSec);
            nextAg.totalServiceSec = dur;
            nextAg.remainingServiceSec = dur;
            busyServers.add(sIdx);
          }
        }

        // Position targets & smooth interpolation
        const remainingQueue = st.agents.filter((a) => a.status === 'queued');
        const boothGap = (height - 46) / Math.max(1, displayedServers);

        for (const ag of st.agents) {
          if (ag.status === 'arriving') {
            ag.x += dt * 165;
            if (ag.x >= queueStartX) {
              ag.status = 'queued';
              // Instant grab if a server is free
              let freeIdx: number | null = null;
              for (let sIdx = 0; sIdx < c; sIdx++) {
                if (!busyServers.has(sIdx)) {
                  freeIdx = sIdx;
                  break;
                }
              }
              if (freeIdx !== null && remainingQueue.length === 0) {
                ag.status = 'serving';
                ag.serverIndex = freeIdx;
                const dur = sampleExp(visualServiceMeanSec);
                ag.totalServiceSec = dur;
                ag.remainingServiceSec = dur;
                busyServers.add(freeIdx);
              }
            }
          } else if (ag.status === 'queued') {
            const qPos = remainingQueue.indexOf(ag);
            const col = qPos % 10;
            const row = Math.floor(qPos / 10);
            const targetX = Math.max(queueStartX, queueEndX - 18 - col * 22);
            const targetY = height * 0.52 + (row === 0 ? 0 : (row % 2 === 1 ? -1 : 1) * Math.ceil(row / 2) * 22);
            ag.x += (targetX - ag.x) * Math.min(1, dt * 10);
            ag.y += (targetY - ag.y) * Math.min(1, dt * 10);
          } else if (ag.status === 'serving' && ag.serverIndex !== null) {
            const visualSlot = ag.serverIndex % displayedServers;
            const targetY = 26 + visualSlot * boothGap + boothGap * 0.5;
            ag.x += (serverX + 18 - ag.x) * Math.min(1, dt * 12);
            ag.y += (targetY - ag.y) * Math.min(1, dt * 12);
          } else if (ag.status === 'departing') {
            ag.x += dt * 210;
          }
        }

        // Remove exited agents
        st.agents = st.agents.filter((a) => a.x <= departX + 24);
      }

      // ================= RENDERING =================
      ctx.fillStyle = '#FAF9F6';
      ctx.fillRect(0, 0, width, height);

      // Subtle architectural grid
      ctx.strokeStyle = '#EFECE4';
      ctx.lineWidth = 1;
      for (let gx = 40; gx < width; gx += 40) {
        ctx.beginPath();
        ctx.moveTo(gx, 0);
        ctx.lineTo(gx, height);
        ctx.stroke();
      }

      // Queue Lane Background Box
      const laneTop = 36;
      const laneHeight = height - 62;
      ctx.fillStyle = '#FFFFFF';
      ctx.strokeStyle = '#E3E0D8';
      ctx.lineWidth = 1;
      ctx.fillRect(queueStartX - 10, laneTop, queueEndX - queueStartX + 20, laneHeight);
      ctx.strokeRect(queueStartX - 10, laneTop, queueEndX - queueStartX + 20, laneHeight);

      // Zone Header Labels
      ctx.fillStyle = '#5A6B7C';
      ctx.font = '600 10px Inter, Tahoma, sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText(isAr ? 'الوصول (λ)' : 'ARRIVALS (λ)', arrivalX + 8, 20);
      ctx.fillText(
        isAr ? 'طابور الانتظار (FIFO)' : 'WAITING QUEUE (FIFO)',
        (queueStartX + queueEndX) / 2,
        20
      );
      ctx.fillText(
        isAr ? `الخوادم (${c})` : `SERVERS (c=${c})`,
        serverX + 22,
        20
      );
      ctx.fillText(isAr ? 'المغادرة' : 'EXIT', departX - 8, 20);

      // Draw Server Booths
      const boothGap = (height - 46) / Math.max(1, displayedServers);
      const boothH = Math.max(15, Math.min(34, boothGap - 6));
      for (let sIdx = 0; sIdx < displayedServers; sIdx++) {
        const by = 26 + sIdx * boothGap + (boothGap - boothH) * 0.5;
        const occupant = st.agents.find(
          (a) => a.status === 'serving' && (a.serverIndex ?? 0) % displayedServers === sIdx
        );

        ctx.fillStyle = occupant ? '#E6F4EA' : '#FFFFFF';
        ctx.strokeStyle = occupant ? '#137333' : '#CBD5E1';
        ctx.lineWidth = 1.5;
        ctx.fillRect(serverX - 6, by, 54, boothH);
        ctx.strokeRect(serverX - 6, by, 54, boothH);

        // Progress bar inside busy booth
        if (occupant && occupant.totalServiceSec > 0) {
          const pct = Math.max(
            0,
            Math.min(1, 1 - occupant.remainingServiceSec / occupant.totalServiceSec)
          );
          ctx.fillStyle = '#137333';
          ctx.fillRect(serverX - 6, by + boothH - 3, 54 * pct, 3);
        }

        ctx.fillStyle = '#122D4A';
        ctx.font = '600 9.5px monospace';
        ctx.textAlign = 'left';
        ctx.fillText(`S${sIdx + 1}`, serverX - 2, by + boothH * 0.62);
      }

      if (hiddenServers > 0) {
        ctx.fillStyle = '#9E7823';
        ctx.font = '700 10px monospace';
        ctx.textAlign = 'center';
        ctx.fillText(`+${hiddenServers} servers`, serverX + 21, height - 8);
      }

      // Draw Agents (Customers)
      for (const ag of st.agents) {
        // Skip overlapping overflow in hidden booths gracefully
        ctx.beginPath();
        ctx.arc(ag.x, ag.y, 7.5, 0, Math.PI * 2);
        if (ag.status === 'arriving') {
          ctx.fillStyle = '#0B5394';
        } else if (ag.status === 'queued') {
          ctx.fillStyle = metrics.rho >= 0.85 ? '#C5221F' : '#B45309';
        } else if (ag.status === 'serving') {
          ctx.fillStyle = '#137333';
        } else {
          ctx.fillStyle = '#64748B';
        }
        ctx.fill();
        ctx.strokeStyle = '#FFFFFF';
        ctx.lineWidth = 1.5;
        ctx.stroke();
      }

      // Sync React counters every ~180ms
      if (nowMs - st.lastUiSyncMs > 180) {
        st.lastUiSyncMs = nowMs;
        const inQueue = st.agents.filter((a) => a.status === 'queued').length;
        const inService = st.agents.filter((a) => a.status === 'serving').length;
        setCounters({
          arrived: st.arrived,
          inQueue,
          inService,
          departed: st.departed,
          blocked: st.blocked,
        });
      }

      ctx.restore();
      animId = requestAnimationFrame(drawFrame);
    };

    animId = requestAnimationFrame(drawFrame);
    return () => cancelAnimationFrame(animId);
  }, [lambda, mu, c, capacityK, isPlaying, simSpeed, reducedMotion, isAr, metrics.rho]);

  // =========================================================
  // Non-Linear Explosion Curve (Lq as ρ -> 1.00)
  // =========================================================
  const explosionCurve = useMemo(() => {
    const rhos: number[] = [];
    for (let r = 0.1; r <= 0.961; r += 0.04) {
      rhos.push(Number(r.toFixed(2)));
    }
    const pts = rhos.map((r) => {
      const testLambda = r * whatIfC * whatIfMu;
      const res = solveCoreQueueSystem({
        lambda: testLambda,
        mu: whatIfMu,
        c: whatIfC,
        capacityK,
        baseUnit,
      });
      return {
        rho: r,
        lq: res.valid && res.stable ? res.Lq : 0,
      };
    });
    const maxLq = Math.max(5, ...pts.map((p) => p.lq));
    return { pts, maxLq };
  }, [whatIfC, whatIfMu, capacityK, baseUnit]);

  const unitShort = baseUnit === 'hour' ? (isAr ? 'س' : 'hr') : isAr ? 'د' : 'min';
  const sliderLambdaMax = Math.max(lambda * 1.9, c * mu * 1.15, 5);
  const sliderMuMax = Math.max(mu * 2.2, lambda * 1.5, 5);
  const maxC = Math.max(c + 10, 20);

  return (
    <div className="space-y-6">
      {/* 1. Server Utilization Heatmap */}
      <section className={`border p-5 ${heatZone.bg} ${heatZone.border}`}>
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div className="flex items-start gap-3">
            <HeatIcon className={`w-5 h-5 shrink-0 mt-0.5 ${heatZone.text}`} />
            <div>
              <div className="flex flex-wrap items-center gap-2">
                <h3 className={`text-sm font-bold ${heatZone.text}`}>
                  {isAr ? heatZone.titleAr : heatZone.titleEn}
                </h3>
                <InfoTooltip
                  text={
                    isAr
                      ? 'خريطة حرارة الإشغال: أقل من 60% فائض سعة، 60–85% منطقة مثلى، وأعلى من 85% ينذر بتضخم أسي في الطابور.'
                      : 'Utilization Heatmap: <60% excess capacity, 60–85% optimal balance, >=85% triggers exponential queue buildup.'
                  }
                />
              </div>
              <p className="text-xs text-[#2B3E50] mt-1">
                {isAr ? heatZone.descAr : heatZone.descEn}
              </p>
            </div>
          </div>

          <div className="text-end shrink-0">
            <p className="text-[11px] font-semibold text-[#5A6B7C]">
              {isAr ? 'كثافة المرور الفعلية (ρ)' : 'Traffic Intensity (ρ)'}
            </p>
            <p className={`text-2xl font-bold font-mono-num tabular-nums ${heatZone.text}`}>
              {rhoPct.toFixed(1)}%
            </p>
          </div>
        </div>

        {/* 3-zone Visual Bar */}
        <div className="mt-4 space-y-1.5" dir="ltr">
          <div className="relative h-3.5 bg-white border border-[#D5D0C5] overflow-hidden flex">
            <div className="h-full bg-[#137333]/20 border-r border-[#D5D0C5]" style={{ width: '60%' }} />
            <div className="h-full bg-[#0B5394]/20 border-r border-[#D5D0C5]" style={{ width: '25%' }} />
            <div className="h-full bg-[#C5221F]/25" style={{ width: '15%' }} />
            <div
              className="absolute top-0 bottom-0 transition-all duration-300"
              style={{
                width: `${Math.min(100, Math.max(0, rhoPct))}%`,
                backgroundColor: heatZone.barColor,
                opacity: 0.85,
              }}
            />
          </div>
          <div className="flex justify-between text-[10px] font-mono-num text-[#4A5E73]">
            <span>0%</span>
            <span>60% ({isAr ? 'مثالي' : 'Optimal'})</span>
            <span>85% ({isAr ? 'اختناق' : 'Bottleneck'})</span>
            <span>100%</span>
          </div>
        </div>
      </section>

      {/* 2. Animated Visual Queue Simulator */}
      <section className="bg-white border border-[#E3E0D8] p-5 sm:p-6 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3 pb-4 border-b border-[#EFECE4]">
          <div>
            <h3 className="text-base font-bold text-[#122D4A]">
              {isAr
                ? 'المحاكاة البصرية الحية لتدفق الطابور (Visual Queue Simulator)'
                : 'Live Visual Queue Flow Simulator'}
            </h3>
            <p className="text-xs text-[#5A6B7C] mt-0.5">
              {isAr
                ? 'محاكاة زمنية متناسبة مع معدل الوصول (λ) وسرعة الخدمة (μ) عبر الخوادم الفعلية (c).'
                : 'Real-time stochastic flow proportional to arrival rate (λ), service speed (μ), and active servers (c).'}
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() => setIsPlaying((p) => !p)}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold bg-[#122D4A] text-white hover:bg-[#0D2136]"
            >
              {isPlaying ? <Pause className="w-3.5 h-3.5" /> : <Play className="w-3.5 h-3.5" />}
              <span>{isPlaying ? (isAr ? 'إيقاف' : 'Pause') : isAr ? 'تشغيل' : 'Play'}</span>
            </button>
            <button
              type="button"
              onClick={resetSimulation}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold bg-[#FAF9F6] border border-[#E3E0D8] hover:border-[#122D4A] text-[#122D4A]"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              <span>{isAr ? 'تصفير' : 'Reset'}</span>
            </button>
            <div className="flex items-center border border-[#E3E0D8] bg-[#FAF9F6]">
              {([1, 2, 5] as const).map((spd) => (
                <button
                  key={spd}
                  type="button"
                  onClick={() => setSimSpeed(spd)}
                  className={`px-2.5 py-1.5 text-[11px] font-mono-num font-bold ${
                    simSpeed === spd
                      ? 'bg-[#122D4A] text-white'
                      : 'text-[#4A5E73] hover:text-[#122D4A]'
                  }`}
                >
                  {spd}x
                </button>
              ))}
            </div>
          </div>
        </div>

        <div ref={containerRef} className="w-full border border-[#E3E0D8] overflow-hidden" dir="ltr">
          <canvas ref={canvasRef} className="block w-full h-[250px]" />
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-5 gap-3 text-xs">
          <div className="bg-[#FAF9F6] border border-[#E3E0D8] px-3 py-2">
            <span className="text-[#5A6B7C] block text-[11px]">
              {isAr ? 'وصلوا للمحطة' : 'Arrived'}
            </span>
            <span className="font-mono-num font-bold text-base text-[#0B5394] tabular-nums">
              {counters.arrived}
            </span>
          </div>
          <div className="bg-[#FAF9F6] border border-[#E3E0D8] px-3 py-2">
            <span className="text-[#5A6B7C] block text-[11px]">
              {isAr ? 'في الطابور الآن' : 'Waiting in Queue'}
            </span>
            <span
              className={`font-mono-num font-bold text-base tabular-nums ${
                counters.inQueue > c ? 'text-[#C5221F]' : 'text-[#B45309]'
              }`}
            >
              {counters.inQueue}
            </span>
          </div>
          <div className="bg-[#FAF9F6] border border-[#E3E0D8] px-3 py-2">
            <span className="text-[#5A6B7C] block text-[11px]">
              {isAr ? 'قيد الخدمة' : 'Busy Servers'}
            </span>
            <span className="font-mono-num font-bold text-base text-[#137333] tabular-nums">
              {counters.inService} / {c}
            </span>
          </div>
          <div className="bg-[#FAF9F6] border border-[#E3E0D8] px-3 py-2">
            <span className="text-[#5A6B7C] block text-[11px]">
              {isAr ? 'أنهوا الخدمة' : 'Departed'}
            </span>
            <span className="font-mono-num font-bold text-base text-[#122D4A] tabular-nums">
              {counters.departed}
            </span>
          </div>
          <div className="bg-[#FAF9F6] border border-[#E3E0D8] px-3 py-2">
            <span className="text-[#5A6B7C] block text-[11px]">
              {capacityK !== null
                ? isAr
                  ? 'مرفوضون (سعة K)'
                  : 'Blocked (Cap K)'
                : isAr
                ? 'طول النظري Lq'
                : 'Theoretical Lq'}
            </span>
            <span className="font-mono-num font-bold text-base text-[#122D4A] tabular-nums">
              {capacityK !== null ? counters.blocked : metrics.Lq.toFixed(2)}
            </span>
          </div>
        </div>
      </section>

      {/* 3. What-If Interactive Sliders + Non-Linear Explosion Curve */}
      <section className="bg-white border border-[#E3E0D8] p-5 sm:p-6 space-y-5">
        <div className="flex flex-wrap items-center justify-between gap-3 pb-4 border-b border-[#EFECE4]">
          <div className="flex items-center gap-2">
            <SlidersHorizontal className="w-4 h-4 text-[#9E7823]" />
            <div>
              <h3 className="text-base font-bold text-[#122D4A]">
                {isAr
                  ? 'تحليل الحساسية التفاعلي والمنحنى غير الخطي (What-If Analysis)'
                  : 'Interactive What-If Sliders & Non-Linear Queue Explosion Curve'}
              </h3>
              <p className="text-xs text-[#5A6B7C]">
                {isAr
                  ? 'حرّك المنزلقات لمراقبة كيف تنفجر Lq و Wq بشكل غير خطي كلما اقتربت ρ من 100%.'
                  : 'Scrub λ, μ, and c to observe how Lq and Wq explode non-linearly as ρ approaches 100%.'}
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() => {
                setWhatIfLambda(lambda);
                setWhatIfMu(mu);
                setWhatIfC(c);
              }}
              className="px-3 py-1.5 text-xs font-medium bg-[#FAF9F6] border border-[#E3E0D8] hover:border-[#122D4A] text-[#122D4A]"
            >
              {isAr ? 'مزامنة مع المدخلات' : 'Sync to Baseline'}
            </button>
            {onApplyWhatIf && whatIfMetrics.valid && whatIfMetrics.stable && (
              <button
                type="button"
                onClick={() => onApplyWhatIf(whatIfLambda, whatIfMu, whatIfC)}
                className="px-3 py-1.5 text-xs font-semibold bg-[#122D4A] text-white hover:bg-[#0D2136]"
              >
                {isAr ? 'اعتماد القيم في النموذج' : 'Apply to Model'}
              </button>
            )}
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          {/* Sliders & Live Readout */}
          <div className="lg:col-span-5 space-y-4">
            <div className="bg-[#FAF9F6] border border-[#E3E0D8] p-4 space-y-3">
              <div>
                <div className="flex justify-between text-xs font-semibold text-[#122D4A] mb-1">
                  <span>{isAr ? `معدل الوصول (λ / ${unitShort})` : `Arrival Rate (λ / ${unitShort})`}</span>
                  <span className="font-mono-num text-[#0B5394] tabular-nums">
                    {whatIfLambda.toFixed(2)}
                  </span>
                </div>
                <input
                  type="range"
                  min={Math.max(0.1, Number((lambda * 0.2).toFixed(2)))}
                  max={sliderLambdaMax}
                  step={sliderLambdaMax > 20 ? 0.5 : 0.05}
                  value={whatIfLambda}
                  onChange={(e) => setWhatIfLambda(Number(e.target.value))}
                  className="w-full accent-[#122D4A]"
                />
              </div>

              <div>
                <div className="flex justify-between text-xs font-semibold text-[#122D4A] mb-1">
                  <span>{isAr ? `معدل الخدمة (μ / ${unitShort})` : `Service Rate (μ / ${unitShort})`}</span>
                  <span className="font-mono-num text-[#0B5394] tabular-nums">
                    {whatIfMu.toFixed(2)}
                  </span>
                </div>
                <input
                  type="range"
                  min={Math.max(0.1, Number((mu * 0.2).toFixed(2)))}
                  max={sliderMuMax}
                  step={sliderMuMax > 20 ? 0.5 : 0.05}
                  value={whatIfMu}
                  onChange={(e) => setWhatIfMu(Number(e.target.value))}
                  className="w-full accent-[#122D4A]"
                />
              </div>

              <div>
                <div className="flex justify-between text-xs font-semibold text-[#122D4A] mb-1">
                  <span>{isAr ? 'عدد الخوادم (c)' : 'Servers (c)'}</span>
                  <span className="font-mono-num text-[#0B5394] tabular-nums">{whatIfC}</span>
                </div>
                <input
                  type="range"
                  min={1}
                  max={maxC}
                  step={1}
                  value={whatIfC}
                  onChange={(e) => setWhatIfC(Math.round(Number(e.target.value)))}
                  className="w-full accent-[#122D4A]"
                />
              </div>
            </div>

            {!whatIfMetrics.stable ? (
              <div className="bg-[#FCE8E6] border border-[#F2B8B5] p-3.5 text-xs text-[#C5221F] font-semibold">
                {isAr
                  ? `تحذير: عند هذه القيم تصبح ρ = ${(whatIfMetrics.rho * 100).toFixed(1)}% ≥ 100% — ينهار النظام وينمو الطابور إلى ما لا نهاية.`
                  : `Warning: ρ = ${(whatIfMetrics.rho * 100).toFixed(1)}% ≥ 100% — queue explodes infinitely.`}
              </div>
            ) : (
              <div className="grid grid-cols-3 gap-2.5 text-xs">
                <div className="border border-[#E3E0D8] p-3 bg-white">
                  <span className="text-[#5A6B7C] block text-[11px]">ρ</span>
                  <span
                    className={`font-mono-num font-bold text-base tabular-nums ${
                      whatIfMetrics.rho >= 0.85 ? 'text-[#C5221F]' : 'text-[#122D4A]'
                    }`}
                  >
                    {(whatIfMetrics.rho * 100).toFixed(1)}%
                  </span>
                </div>
                <div className="border border-[#E3E0D8] p-3 bg-white">
                  <span className="text-[#5A6B7C] block text-[11px]">Lq</span>
                  <span className="font-mono-num font-bold text-base text-[#122D4A] tabular-nums">
                    {whatIfMetrics.Lq.toFixed(2)}
                  </span>
                </div>
                <div className="border border-[#E3E0D8] p-3 bg-white">
                  <span className="text-[#5A6B7C] block text-[11px]">
                    {isAr ? 'Wq (د)' : 'Wq (min)'}
                  </span>
                  <span className="font-mono-num font-bold text-base text-[#122D4A] tabular-nums">
                    {whatIfMetrics.WqMinutes.toFixed(2)}
                  </span>
                </div>
              </div>
            )}
          </div>

          {/* Non-linear SVG Curve */}
          <div className="lg:col-span-7 bg-[#FAF9F6] border border-[#E3E0D8] p-4" dir="ltr">
            <div className="flex items-center justify-between mb-2">
              <span className="text-xs font-bold text-[#122D4A]">
                {isAr
                  ? `منحنى تضخم طول الطابور Lq مقابل كثافة المرور ρ (عند c = ${whatIfC})`
                  : `Non-Linear Queue Length Lq vs. Traffic Intensity ρ (at c = ${whatIfC})`}
              </span>
              <span className="text-[11px] font-mono-num text-[#C5221F]">
                {isAr ? 'حد الانهيار ρ = 1.00' : 'Asymptote ρ = 1.00'}
              </span>
            </div>

            <svg viewBox="0 0 540 220" className="w-full h-52 overflow-visible">
              {/* Grid lines */}
              {[0.25, 0.5, 0.75, 1].map((frac) => {
                const y = 185 - frac * 155;
                return (
                  <g key={frac}>
                    <line x1={48} y1={y} x2={516} y2={y} stroke="#E3E0D8" strokeDasharray="3 3" />
                    <text x={42} y={y + 3} textAnchor="end" fontSize="9.5" fill="#5A6B7C">
                      {(explosionCurve.maxLq * frac).toFixed(1)}
                    </text>
                  </g>
                );
              })}

              {/* Highlight danger zone rho >= 0.85 */}
              <rect
                x={48 + ((0.85 - 0.1) / 0.9) * (516 - 48)}
                y={30}
                width={((1.0 - 0.85) / 0.9) * (516 - 48)}
                height={155}
                fill="#FCE8E6"
                opacity={0.7}
              />

              {/* Asymptote line at rho = 1.0 */}
              <line x1={516} y1={24} x2={516} y2={185} stroke="#C5221F" strokeWidth="1.5" strokeDasharray="4 3" />

              {/* Axes */}
              <line x1={48} y1={185} x2={516} y2={185} stroke="#122D4A" strokeWidth="1.2" />
              <line x1={48} y1={24} x2={48} y2={185} stroke="#122D4A" strokeWidth="1.2" />

              {/* Curve path */}
              <path
                d={explosionCurve.pts
                  .map((p, idx) => {
                    const x = 48 + ((p.rho - 0.1) / 0.9) * (516 - 48);
                    const y = 185 - (Math.min(p.lq, explosionCurve.maxLq) / explosionCurve.maxLq) * 155;
                    return `${idx === 0 ? 'M' : 'L'} ${x.toFixed(1)} ${y.toFixed(1)}`;
                  })
                  .join(' ')}
                fill="none"
                stroke="#0B5394"
                strokeWidth="2.5"
              />

              {/* Baseline Dot */}
              {metrics.stable && metrics.rho >= 0.05 && metrics.rho <= 0.98 && (
                <circle
                  cx={48 + ((Math.max(0.1, metrics.rho) - 0.1) / 0.9) * (516 - 48)}
                  cy={185 - (Math.min(metrics.Lq, explosionCurve.maxLq) / explosionCurve.maxLq) * 155}
                  r={4.5}
                  fill="#9E7823"
                  stroke="#FFFFFF"
                  strokeWidth="1.5"
                />
              )}

              {/* Active What-If Dot */}
              {whatIfMetrics.stable && whatIfMetrics.rho >= 0.05 && whatIfMetrics.rho <= 0.98 && (
                <g>
                  <circle
                    cx={48 + ((Math.max(0.1, whatIfMetrics.rho) - 0.1) / 0.9) * (516 - 48)}
                    cy={185 - (Math.min(whatIfMetrics.Lq, explosionCurve.maxLq) / explosionCurve.maxLq) * 155}
                    r={6}
                    fill={whatIfMetrics.rho >= 0.85 ? '#C5221F' : '#137333'}
                    stroke="#FFFFFF"
                    strokeWidth="2"
                  />
                </g>
              )}

              {/* X-Axis Labels */}
              {[0.1, 0.3, 0.5, 0.7, 0.85, 1.0].map((r) => {
                const x = 48 + ((r - 0.1) / 0.9) * (516 - 48);
                return (
                  <text key={r} x={x} y={202} textAnchor="middle" fontSize="9.5" fill="#4A5E73">
                    {Math.round(r * 100)}%
                  </text>
                );
              })}
              <text x={282} y={216} textAnchor="middle" fontSize="10" fill="#122D4A" fontWeight="600">
                Traffic Intensity ρ = λ / (c·μ)
              </text>
            </svg>
          </div>
        </div>
      </section>
    </div>
  );
};

export default QueueVisualSimulator;
