import React, { useMemo, useRef, useState } from 'react';
import {
  hierarchy,
  linkHorizontal,
  tree as d3Tree,
  type HierarchyPointLink,
  type HierarchyPointNode,
} from 'd3';
import { Download, FileImage, Maximize2, ZoomIn, ZoomOut } from 'lucide-react';
import type { EvaluatedNode, TreeNodeType } from '../utils/decisionTreeSolver';

interface D3DecisionTreeDiagramProps {
  root: EvaluatedNode;
  isAr: boolean;
  isValid: boolean;
  optimalRootChildOverrideId?: string | null;
}

export async function captureSvgElementToPngDataUrl(
  selector = '#muhkamware-dtree-svg'
): Promise<string | null> {
  const svgEl = document.querySelector<SVGSVGElement>(selector);
  if (!svgEl) return null;
  const vb = svgEl.viewBox?.baseVal;
  const w = vb && vb.width > 0 ? vb.width : Number(svgEl.getAttribute('width')) || 760;
  const h = vb && vb.height > 0 ? vb.height : Number(svgEl.getAttribute('height')) || 340;

  const clone = svgEl.cloneNode(true) as SVGSVGElement;
  clone.setAttribute('xmlns', 'http://www.w3.org/2000/svg');
  clone.setAttribute('width', String(w));
  clone.setAttribute('height', String(h));

  const bgRect = document.createElementNS('http://www.w3.org/2000/svg', 'rect');
  bgRect.setAttribute('width', String(w));
  bgRect.setAttribute('height', String(h));
  bgRect.setAttribute('fill', '#FFFFFF');
  clone.insertBefore(bgRect, clone.firstChild);

  const serialized = new XMLSerializer().serializeToString(clone);
  const svgBlob = new Blob([serialized], { type: 'image/svg+xml;charset=utf-8' });
  const url = URL.createObjectURL(svgBlob);

  return new Promise((resolve) => {
    const img = new Image();
    img.onload = () => {
      const scale = 2;
      const canvas = document.createElement('canvas');
      canvas.width = Math.round(w * scale);
      canvas.height = Math.round(h * scale);
      const ctx = canvas.getContext('2d');
      if (ctx) {
        ctx.fillStyle = '#FFFFFF';
        ctx.fillRect(0, 0, canvas.width, canvas.height);
        ctx.scale(scale, scale);
        ctx.drawImage(img, 0, 0, w, h);
        try {
          resolve(canvas.toDataURL('image/png'));
        } catch {
          resolve(null);
        }
      } else {
        resolve(null);
      }
      URL.revokeObjectURL(url);
    };
    img.onerror = () => {
      URL.revokeObjectURL(url);
      resolve(null);
    };
    img.src = url;
  });
}

interface TreeDatum {
  node: EvaluatedNode;
  parentType: TreeNodeType | null;
  isOptimalPath: boolean;
  children?: TreeDatum[];
}

function toTreeDatum(
  node: EvaluatedNode,
  parentType: TreeNodeType | null,
  isOptimalPath: boolean
): TreeDatum {
  return {
    node,
    parentType,
    isOptimalPath,
    children:
      node.children.length > 0
        ? node.children.map((ch) => {
            const childOpt =
              isOptimalPath &&
              (node.type !== 'decision' || node.optimalChildId === ch.id);
            return toTreeDatum(ch, node.type, childOpt);
          })
        : undefined,
  };
}

function truncateLabel(text: string, maxLen = 24): string {
  if (text.length <= maxLen) return text;
  return `${text.slice(0, maxLen - 1)}…`;
}

function safeNum(val: number, fallback = 0): number {
  return Number.isFinite(val) ? val : fallback;
}

function toTreeDatumWithOverride(
  node: EvaluatedNode,
  parentType: TreeNodeType | null,
  isOptimalPath: boolean,
  optimalRootChildOverrideId?: string | null,
  isRoot = false
): TreeDatum {
  const chosenId =
    isRoot && optimalRootChildOverrideId ? optimalRootChildOverrideId : node.optimalChildId;
  return {
    node,
    parentType,
    isOptimalPath,
    children:
      node.children.length > 0
        ? node.children.map((ch) => {
            const childOpt =
              isOptimalPath && (node.type !== 'decision' || chosenId === ch.id);
            return toTreeDatumWithOverride(ch, node.type, childOpt, undefined, false);
          })
        : undefined,
  };
}

export const D3DecisionTreeDiagram: React.FC<D3DecisionTreeDiagramProps> = ({
  root,
  isAr,
  isValid,
  optimalRootChildOverrideId,
}) => {
  const [zoom, setZoom] = useState(1);
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const svgRef = useRef<SVGSVGElement | null>(null);

  const layout = useMemo(() => {
    const datum = toTreeDatumWithOverride(
      root,
      null,
      true,
      optimalRootChildOverrideId,
      true
    );
    const rootHier = hierarchy<TreeDatum>(datum, (d) => d.children);

    const rowHeight = 90;
    const colWidth = 255;
    const treeBuilder = d3Tree<TreeDatum>()
      .nodeSize([rowHeight, colWidth])
      .separation((a, b) => (a.parent === b.parent ? 1.05 : 1.3));

    const pointRoot = treeBuilder(rootHier);
    const nodes = pointRoot.descendants();
    const links = pointRoot.links();

    let minX = Infinity;
    let maxX = -Infinity;
    let minY = Infinity;
    let maxY = -Infinity;

    for (const n of nodes) {
      if (n.x < minX) minX = n.x;
      if (n.x > maxX) maxX = n.x;
      if (n.y < minY) minY = n.y;
      if (n.y > maxY) maxY = n.y;
    }

    const padTop = 68;
    const padBottom = 68;
    const padRootSide = 165;
    const padLeafSide = 255;

    const width = Math.max(720, safeNum(maxY - minY, 300) + padRootSide + padLeafSide);
    const height = Math.max(300, safeNum(maxX - minX, 160) + padTop + padBottom);
    const offsetX = padRootSide - safeNum(minY, 0);
    const offsetY = padTop - safeNum(minX, 0);

    const getPx = (pt: HierarchyPointNode<TreeDatum>) => {
      const base = safeNum(pt.y, 0) + offsetX;
      return isAr ? width - base : base;
    };
    const getPy = (pt: HierarchyPointNode<TreeDatum>) => safeNum(pt.x, 0) + offsetY;

    const linkGen = linkHorizontal<
      HierarchyPointLink<TreeDatum>,
      HierarchyPointNode<TreeDatum>
    >()
      .x(getPx)
      .y(getPy);

    return { nodes, links, width, height, getPx, getPy, linkGen };
  }, [root, isAr, optimalRootChildOverrideId]);

  const selectedNode = useMemo(() => {
    if (!selectedId) return layout.nodes[0]?.data ?? null;
    return (
      layout.nodes.find((n) => n.data.node.id === selectedId)?.data ??
      layout.nodes[0]?.data ??
      null
    );
  }, [layout.nodes, selectedId]);

  const buildSerializableSvg = (): string | null => {
    const svgEl = svgRef.current;
    if (!svgEl) return null;
    const clone = svgEl.cloneNode(true) as SVGSVGElement;
    clone.setAttribute('xmlns', 'http://www.w3.org/2000/svg');
    clone.setAttribute('width', String(layout.width));
    clone.setAttribute('height', String(layout.height));

    // Inject solid crisp background rect behind dot pattern so PNG/SVG viewers render cleanly
    const bgRect = document.createElementNS('http://www.w3.org/2000/svg', 'rect');
    bgRect.setAttribute('width', String(layout.width));
    bgRect.setAttribute('height', String(layout.height));
    bgRect.setAttribute('fill', '#FAF9F6');
    clone.insertBefore(bgRect, clone.firstChild);

    return new XMLSerializer().serializeToString(clone);
  };

  const handleExportSvg = () => {
    const serialized = buildSerializableSvg();
    if (!serialized) return;
    const blob = new Blob([serialized], { type: 'image/svg+xml;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `muhkamware-decision-tree-${isAr ? 'ar' : 'en'}.svg`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  };

  const handleExportPng = () => {
    const serialized = buildSerializableSvg();
    if (!serialized) return;
    const svgBlob = new Blob([serialized], { type: 'image/svg+xml;charset=utf-8' });
    const url = URL.createObjectURL(svgBlob);
    const img = new Image();
    img.onload = () => {
      const scale = 2; // High-DPI 2x export
      const canvas = document.createElement('canvas');
      canvas.width = Math.round(layout.width * scale);
      canvas.height = Math.round(layout.height * scale);
      const ctx = canvas.getContext('2d');
      if (ctx) {
        ctx.fillStyle = '#FAF9F6';
        ctx.fillRect(0, 0, canvas.width, canvas.height);
        ctx.scale(scale, scale);
        ctx.drawImage(img, 0, 0, layout.width, layout.height);
        canvas.toBlob((pngBlob) => {
          if (!pngBlob) return;
          const pngUrl = URL.createObjectURL(pngBlob);
          const a = document.createElement('a');
          a.href = pngUrl;
          a.download = `muhkamware-decision-tree-${isAr ? 'ar' : 'en'}.png`;
          document.body.appendChild(a);
          a.click();
          document.body.removeChild(a);
          URL.revokeObjectURL(pngUrl);
        }, 'image/png');
      }
      URL.revokeObjectURL(url);
    };
    img.onerror = () => {
      URL.revokeObjectURL(url);
    };
    img.src = url;
  };

  return (
    <div className="space-y-3">
      {/* Toolbar: Legend + Image Exports + Zoom */}
      <div className="flex flex-wrap items-center justify-between gap-3 pb-3 border-b border-[#EFECE4] text-xs">
        <div className="flex flex-wrap items-center gap-4 text-[#4A5E73]">
          <span className="inline-flex items-center gap-1.5">
            <span className="inline-block w-3 h-3 bg-[#122D4A] border border-[#122D4A]" />
            <span>{isAr ? 'عقدة قرار □' : 'Decision □'}</span>
          </span>
          <span className="inline-flex items-center gap-1.5">
            <span className="inline-block w-3 h-3 rounded-full bg-[#C89B3C] border border-[#8C6819]" />
            <span>{isAr ? 'عقدة فرصة ○' : 'Chance ○'}</span>
          </span>
          <span className="inline-flex items-center gap-1.5">
            <span className="inline-block w-0 h-0 border-y-[5px] border-y-transparent border-s-[9px] border-s-[#4A5E73]" />
            <span>{isAr ? 'نهاية ◁' : 'Terminal ◁'}</span>
          </span>
          <span className="inline-flex items-center gap-1.5">
            <span className="inline-block w-5 h-[3.5px] bg-[#137333]" />
            <span className="font-semibold text-[#137333]">
              {isAr ? 'المسار الأمثل (EMV*)' : 'Optimal Path (EMV*)'}
            </span>
          </span>
          <span className="inline-flex items-center gap-1.5">
            <span dir="ltr" className="font-mono-num font-bold text-[#64748B] line-through">
              //
            </span>
            <span>{isAr ? 'فرع مستبعد (Pruning)' : 'Pruned Suboptimal Branch'}</span>
          </span>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <div className="flex items-center gap-1.5">
            <button
              type="button"
              onClick={handleExportPng}
              className="inline-flex items-center gap-1 px-2.5 py-1.5 text-[11px] font-semibold bg-[#FAF9F6] border border-[#E3E0D8] hover:border-[#122D4A] text-[#122D4A]"
              title={isAr ? 'تصدير صورة PNG عالية الدقة (2x)' : 'Export High-Res PNG (2x)'}
            >
              <FileImage className="w-3.5 h-3.5" />
              <span>PNG</span>
            </button>
            <button
              type="button"
              onClick={handleExportSvg}
              className="inline-flex items-center gap-1 px-2.5 py-1.5 text-[11px] font-semibold bg-[#FAF9F6] border border-[#E3E0D8] hover:border-[#122D4A] text-[#122D4A]"
              title={isAr ? 'تصدير رسم متجهي SVG' : 'Export Vector SVG'}
            >
              <Download className="w-3.5 h-3.5" />
              <span>SVG</span>
            </button>
          </div>

          <div className="flex items-center gap-1.5" dir="ltr">
            <button
              type="button"
              onClick={() => setZoom((z) => Math.max(0.6, Number((z - 0.15).toFixed(2))))}
              className="p-1.5 bg-[#FAF9F6] border border-[#E3E0D8] hover:border-[#122D4A] text-[#122D4A]"
              aria-label={isAr ? 'تصغير' : 'Zoom out'}
            >
              <ZoomOut className="w-3.5 h-3.5" />
            </button>
            <span className="px-2 font-mono-num text-[11px] font-semibold text-[#122D4A] min-w-[46px] text-center">
              {Math.round(zoom * 100)}%
            </span>
            <button
              type="button"
              onClick={() => setZoom((z) => Math.min(1.6, Number((z + 0.15).toFixed(2))))}
              className="p-1.5 bg-[#FAF9F6] border border-[#E3E0D8] hover:border-[#122D4A] text-[#122D4A]"
              aria-label={isAr ? 'تكبير' : 'Zoom in'}
            >
              <ZoomIn className="w-3.5 h-3.5" />
            </button>
            <button
              type="button"
              onClick={() => setZoom(1)}
              className="p-1.5 bg-[#FAF9F6] border border-[#E3E0D8] hover:border-[#122D4A] text-[#122D4A]"
              aria-label={isAr ? 'إعادة ضبط التكبير' : 'Reset zoom'}
            >
              <Maximize2 className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>
      </div>

      {/* Scrollable D3 SVG Canvas */}
      <div
        dir="ltr"
        className="w-full overflow-auto bg-[#FAF9F6] border border-[#E3E0D8]"
        style={{ maxHeight: '560px' }}
      >
        <svg
          id="muhkamware-dtree-svg"
          ref={svgRef}
          style={{ direction: 'ltr' }}
          width={Math.round(layout.width * zoom)}
          height={Math.round(layout.height * zoom)}
          viewBox={`0 0 ${layout.width} ${layout.height}`}
          className="block select-none"
          role="img"
          aria-label={isAr ? 'مخطط شجرة القرارات الرسومي' : 'Graphical Decision Tree Diagram'}
        >
          {/* Subtle engineering dot grid */}
          <defs>
            <pattern
              id="dtree-grid"
              width="24"
              height="24"
              patternUnits="userSpaceOnUse"
            >
              <circle cx="1" cy="1" r="0.8" fill="#E3E0D8" />
            </pattern>
          </defs>
          <rect width={layout.width} height={layout.height} fill="url(#dtree-grid)" />

          {/* Branch Links */}
          <g>
            {layout.links.map((link) => {
              const childDatum = link.target.data;
              const parentDatum = link.source.data;
              const childNode = childDatum.node;
              const isOptimalEdge = childDatum.isOptimalPath && isValid;
              const isPruned =
                isValid &&
                parentDatum.node.type === 'decision' &&
                !childDatum.isOptimalPath;

              const sx = layout.getPx(link.source);
              const sy = layout.getPy(link.source);
              const tx = layout.getPx(link.target);
              const ty = layout.getPy(link.target);
              const midX = (sx + tx) / 2;
              const midY = (sy + ty) / 2;
              const dPath = layout.linkGen(link) ?? '';

              return (
                <g key={`${parentDatum.node.id}-${childNode.id}`}>
                  <path
                    d={dPath}
                    fill="none"
                    stroke={
                      isOptimalEdge
                        ? '#137333'
                        : isPruned
                        ? '#CBD5E1'
                        : '#64748B'
                    }
                    strokeWidth={isOptimalEdge ? 3.5 : 1.75}
                    strokeDasharray={isPruned ? '5 4' : undefined}
                  />

                  {/* Pruned branch double-slash hatch mark */}
                  {isPruned && (
                    <g transform={`translate(${sx + (tx - sx) * 0.28}, ${sy + (ty - sy) * 0.28})`}>
                      <line
                        x1="-4"
                        y1="7"
                        x2="1"
                        y2="-7"
                        stroke="#64748B"
                        strokeWidth="2"
                      />
                      <line
                        x1="2"
                        y1="7"
                        x2="7"
                        y2="-7"
                        stroke="#64748B"
                        strokeWidth="2"
                      />
                    </g>
                  )}

                  {/* Edge Probability / Branch Flow Annotation */}
                  {(parentDatum.node.type === 'chance' || childNode.branchCashFlow !== 0) && (
                    <text
                      x={midX}
                      y={midY - 8}
                      textAnchor="middle"
                      fontSize="10.5"
                      fontFamily="ui-monospace, SFMono-Regular, Menlo, monospace"
                      fontWeight={600}
                      fill={isOptimalEdge ? '#0F5C29' : isPruned ? '#94A3B8' : '#475569'}
                      style={{
                        paintOrder: 'stroke',
                        stroke: '#FAF9F6',
                        strokeWidth: 4,
                        strokeLinejoin: 'round',
                      }}
                    >
                      {[
                        parentDatum.node.type === 'chance'
                          ? `P=${(safeNum(childNode.probability) * 100).toFixed(1)}%`
                          : '',
                        childNode.branchCashFlow !== 0
                          ? `${childNode.branchCashFlow >= 0 ? '+' : ''}${safeNum(
                              childNode.branchCashFlow
                            ).toLocaleString('en-US')}`
                          : '',
                      ]
                        .filter(Boolean)
                        .join(' · ')}
                    </text>
                  )}
                </g>
              );
            })}
          </g>

          {/* Nodes */}
          <g>
            {layout.nodes.map((pt) => {
              const { node, isOptimalPath } = pt.data;
              const cx = layout.getPx(pt);
              const cy = layout.getPy(pt);
              const isSelected = selectedNode?.node.id === node.id;
              const isOpt = isOptimalPath && isValid;
              const invalidChance = node.type === 'chance' && !node.probValid;
              const shortLabel = truncateLabel(node.label, 24);
              const isLeaf = node.type === 'terminal' || !pt.children || pt.children.length === 0;
              const leafLabelX = isAr ? -18 : 18;
              const leafTextAnchor = isAr ? 'end' : 'start';

              return (
                <g
                  key={node.id}
                  transform={`translate(${cx}, ${cy})`}
                  onClick={() => setSelectedId(node.id)}
                  className="cursor-pointer"
                >
                  <title>
                    {`${node.label} | ${
                      node.type === 'terminal' ? 'Payoff' : 'EMV'
                    }: ${safeNum(node.ev).toLocaleString('en-US', {
                      maximumFractionDigits: 2,
                    })}`}
                  </title>

                  {/* Selection ring */}
                  {isSelected && (
                    <circle
                      cx={0}
                      cy={0}
                      r={18}
                      fill="none"
                      stroke="#0B5394"
                      strokeWidth={1.5}
                      strokeDasharray="3 2"
                    />
                  )}

                  {/* Node Shape */}
                  {node.type === 'decision' ? (
                    <rect
                      x={-11}
                      y={-11}
                      width={22}
                      height={22}
                      fill={isOpt ? '#137333' : '#FFFFFF'}
                      stroke={isOpt ? '#0F5C29' : '#64748B'}
                      strokeWidth={isOpt ? 2.5 : 2}
                    />
                  ) : node.type === 'chance' ? (
                    <circle
                      cx={0}
                      cy={0}
                      r={11}
                      fill={
                        invalidChance
                          ? '#FCE8E6'
                          : isOpt
                          ? '#E6F4EA'
                          : '#F8FAFC'
                      }
                      stroke={
                        invalidChance
                          ? '#C5221F'
                          : isOpt
                          ? '#137333'
                          : '#94A3B8'
                      }
                      strokeWidth={invalidChance ? 2.5 : 2}
                      strokeDasharray={invalidChance ? '3 2' : undefined}
                    />
                  ) : (
                    <polygon
                      points={isAr ? '9,-9 -11,0 9,9' : '-9,-9 11,0 -9,9'}
                      fill={isOpt ? '#137333' : '#94A3B8'}
                      stroke={isOpt ? '#0F5C29' : '#64748B'}
                      strokeWidth={1.5}
                    />
                  )}

                  {/* Node Title */}
                  <text
                    x={isLeaf ? leafLabelX : 0}
                    y={isLeaf ? -5 : -18}
                    textAnchor={isLeaf ? leafTextAnchor : 'middle'}
                    fontSize="11.5"
                    fontWeight={isOpt ? 700 : 600}
                    fill={isOpt ? '#0F5C29' : '#64748B'}
                    textDecoration={!isOpt && pt.parent?.data.node.type === 'decision' ? 'line-through' : undefined}
                    style={{
                      paintOrder: 'stroke',
                      stroke: '#FAF9F6',
                      strokeWidth: 4,
                      strokeLinejoin: 'round',
                    }}
                  >
                    {shortLabel}
                  </text>

                  {/* Node Rollback EV / Terminal Payoff */}
                  <text
                    x={isLeaf ? leafLabelX : 0}
                    y={isLeaf ? 12 : 25}
                    textAnchor={isLeaf ? leafTextAnchor : 'middle'}
                    fontSize="11"
                    fontFamily="ui-monospace, SFMono-Regular, Menlo, monospace"
                    fontWeight={700}
                    fill={
                      invalidChance
                        ? '#C5221F'
                        : node.ev < 0
                        ? '#C5221F'
                        : isOpt
                        ? '#137333'
                        : '#475569'
                    }
                    style={{
                      paintOrder: 'stroke',
                      stroke: '#FAF9F6',
                      strokeWidth: 4,
                      strokeLinejoin: 'round',
                    }}
                  >
                    {invalidChance && node.probSum !== null
                      ? `ΣP=${(safeNum(node.probSum) * 100).toFixed(0)}%`
                      : `${node.type === 'terminal' ? '' : 'EV '}${safeNum(
                          node.ev
                        ).toLocaleString('en-US', {
                          maximumFractionDigits: 0,
                        })}`}
                  </text>
                </g>
              );
            })}
          </g>
        </svg>
      </div>

      {/* Selected Node Inspector Strip */}
      {selectedNode && (
        <div className="flex flex-wrap items-center justify-between gap-3 px-4 py-2.5 bg-[#FAF9F6] border border-[#E3E0D8] text-xs">
          <div className="flex flex-wrap items-center gap-2">
            <span className="font-semibold text-[#5A6B7C]">
              {isAr ? 'العقدة المحددة:' : 'Selected Node:'}
            </span>
            <span className="font-bold text-[#122D4A]">{selectedNode.node.label}</span>
            <span className="text-[#5A6B7C]">
              (
              {selectedNode.node.type === 'decision'
                ? isAr
                  ? 'قرار □'
                  : 'Decision □'
                : selectedNode.node.type === 'chance'
                ? isAr
                  ? 'فرصة ○'
                  : 'Chance ○'
                : isAr
                ? 'نهاية ◁'
                : 'Terminal ◁'}
              )
            </span>
          </div>

          <div className="flex flex-wrap items-center gap-4 font-mono-num">
            {selectedNode.parentType === 'chance' && (
              <span className="text-[#0B5394] font-semibold">
                P = {(safeNum(selectedNode.node.probability) * 100).toFixed(1)}%
              </span>
            )}
            {selectedNode.node.branchCashFlow !== 0 && (
              <span className="text-[#4A5E73]">
                {isAr ? 'التدفق:' : 'Flow:'}{' '}
                {safeNum(selectedNode.node.branchCashFlow).toLocaleString('en-US')}
              </span>
            )}
            <span className="font-bold text-[#122D4A]">
              {selectedNode.node.type === 'terminal'
                ? isAr
                  ? 'العائد:'
                  : 'Payoff:'
                : isAr
                ? 'القيمة المتوقعة:'
                : 'Rollback EMV:'}{' '}
              {safeNum(selectedNode.node.ev).toLocaleString('en-US', {
                maximumFractionDigits: 2,
              })}
            </span>
          </div>
        </div>
      )}
    </div>
  );
};
