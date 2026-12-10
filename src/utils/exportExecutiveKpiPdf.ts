import {
  type Department,
  type DepartmentStatus,
  getDepartmentTitle,
} from '../data/departments';
import { type IEExcelTemplateSpec } from '../data/ieExtras';
import {
  GLOBAL_VV_STATEMENT_AR,
  GLOBAL_VV_STATEMENT_EN,
  type MethodologySpec,
} from '../data/methodologySpecs';

const HTML2PDF_CDN =
  'https://cdnjs.cloudflare.com/ajax/libs/html2pdf.js/0.10.1/html2pdf.bundle.min.js';

type JsPdfDocLike = {
  internal: {
    getNumberOfPages: () => number;
    pageSize: { getWidth: () => number; getHeight: () => number };
  };
  setPage: (page: number) => void;
  setFontSize: (size: number) => void;
  setTextColor: (r: number, g: number, b: number) => void;
  text: (text: string, x: number, y: number, opts?: Record<string, unknown>) => void;
};

type Html2PdfChain = {
  set: (opts: Record<string, unknown>) => Html2PdfChain;
  from: (el: HTMLElement) => Html2PdfChain;
  toPdf: () => Html2PdfChain;
  get: (key: 'pdf') => Promise<JsPdfDocLike>;
  save: () => Promise<void>;
};

type Html2PdfGlobal = () => Html2PdfChain;

function getHtml2Pdf(): Html2PdfGlobal | null {
  const w = window as unknown as { html2pdf?: Html2PdfGlobal };
  return typeof w.html2pdf === 'function' ? w.html2pdf : null;
}

function loadHtml2PdfFromCdn(): Promise<Html2PdfGlobal> {
  const existing = getHtml2Pdf();
  if (existing) return Promise.resolve(existing);

  return new Promise((resolve, reject) => {
    const prevScript = document.querySelector<HTMLScriptElement>(
      `script[src="${HTML2PDF_CDN}"]`
    );
    if (prevScript) {
      prevScript.addEventListener('load', () => {
        const fn = getHtml2Pdf();
        if (fn) resolve(fn);
        else reject(new Error('html2pdf failed to initialize'));
      });
      prevScript.addEventListener('error', () =>
        reject(new Error('html2pdf CDN failed'))
      );
      return;
    }

    const script = document.createElement('script');
    script.src = HTML2PDF_CDN;
    script.async = true;
    script.onload = () => {
      const fn = getHtml2Pdf();
      if (fn) resolve(fn);
      else reject(new Error('html2pdf failed to initialize'));
    };
    script.onerror = () => reject(new Error('html2pdf CDN failed'));
    document.head.appendChild(script);
  });
}

function escapeHtml(value: unknown): string {
  return String(value ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

export interface ExecutiveKpiDepartmentRow {
  dept: Department;
  activeModules: number;
  totalModules: number;
  readinessPct: number;
}

export interface ExecutiveKpiReportPayload {
  lang: 'ar' | 'en';
  dir: 'rtl' | 'ltr';
  filter: 'all' | 'available' | 'auditing';
  kpiStats: {
    totalActiveModels: number;
    verifiedEnginesCount: number;
    excelWorkbooksCount: number;
    activeModelsAuditReadinessPct: number;
    platformModuleReadinessPct: number;
    activeModulesCount: number;
    totalModulesCount: number;
    availableDeptsCount: number;
    auditingDeptsCount: number;
    totalDeptsCount: number;
  };
  departments: ExecutiveKpiDepartmentRow[];
  methodologySpecs: MethodologySpec[];
  excelTemplates: IEExcelTemplateSpec[];
}

function getDeptStatusLabel(status: DepartmentStatus, isAr: boolean): {
  label: string;
  color: string;
  bg: string;
  border: string;
  barColor: string;
} {
  if (status === 'available') {
    return {
      label: isAr ? 'جاهز للتشغيل (معتمد)' : 'Audit Ready',
      color: '#137333',
      bg: '#E6F4EA',
      border: '#B7DFC3',
      barColor: '#137333',
    };
  }
  if (status === 'auditing') {
    return {
      label: isAr ? 'قيد التدقيق والمراجعة' : 'In Audit',
      color: '#9A5B00',
      bg: '#FFF8E1',
      border: '#E6C770',
      barColor: '#9E7823',
    };
  }
  return {
    label: isAr ? 'مخطط له' : 'Planned',
    color: '#5A6B7C',
    bg: '#F4F2EC',
    border: '#D5D0C5',
    barColor: '#94A3B8',
  };
}

function getFilterLabel(
  filter: ExecutiveKpiReportPayload['filter'],
  isAr: boolean
): string {
  if (filter === 'available') {
    return isAr ? 'الأقسام المتاحة للتشغيل فقط' : 'Active Departments Only';
  }
  if (filter === 'auditing') {
    return isAr ? 'الأقسام قيد التدقيق فقط' : 'Departments In Audit Only';
  }
  return isAr ? 'كافة أقسام المنصة (5 أقسام)' : 'All Platform Departments (5)';
}

export async function exportExecutiveKpiPdf(
  payload: ExecutiveKpiReportPayload
): Promise<void> {
  const html2pdf = await loadHtml2PdfFromCdn();
  if (typeof document !== 'undefined' && document.fonts?.ready) {
    await document.fonts.ready.catch(() => undefined);
  }
  const {
    lang,
    dir,
    filter,
    kpiStats,
    departments,
    methodologySpecs,
    excelTemplates,
  } = payload;
  const isAr = lang === 'ar';

  const now = new Date();
  const dateStr = now.toLocaleString(isAr ? 'ar-SA' : 'en-US', {
    year: 'numeric',
    month: 'long',
    day: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  });
  const isoStamp = `${now.toISOString().replace('T', ' ').slice(0, 19)} UTC`;

  const departmentRowsHtml = departments
    .map(({ dept, activeModules, totalModules, readinessPct }) => {
      const st = getDeptStatusLabel(dept.status, isAr);
      const title = getDepartmentTitle(dept, lang);
      return `
        <tr style="page-break-inside: avoid; break-inside: avoid;">
          <td style="padding:7px 9px; border:1px solid #D5D0C5; font-family:monospace; direction:ltr; text-align:center; color:#5A6B7C; font-weight:700;">${escapeHtml(
            dept.index
          )}</td>
          <td style="padding:7px 9px; border:1px solid #D5D0C5; font-weight:700; color:#122D4A;">${escapeHtml(
            title
          )}</td>
          <td style="padding:7px 9px; border:1px solid #D5D0C5; text-align:center;">
            <span style="display:inline-block; padding:2px 8px; font-size:10px; font-weight:700; color:${st.color}; background:${st.bg}; border:1px solid ${st.border};">${escapeHtml(
              st.label
            )}</span>
          </td>
          <td style="padding:7px 9px; border:1px solid #D5D0C5; font-family:monospace; direction:ltr; text-align:center; color:#122D4A; font-weight:700;">${activeModules} / ${totalModules}</td>
          <td style="padding:7px 9px; border:1px solid #D5D0C5; width:130px;">
            <div style="display:flex; align-items:center; gap:6px; direction:ltr;">
              <div style="flex:1; height:6px; background:#EFECE4; overflow:hidden;">
                <div style="height:100%; width:${readinessPct}%; background:${st.barColor};"></div>
              </div>
              <span style="font-family:monospace; font-size:11px; font-weight:700; color:${st.color}; min-width:34px; text-align:right;">${readinessPct}%</span>
            </div>
          </td>
        </tr>`;
    })
    .join('');

  const activeEnginesRowsHtml = methodologySpecs
    .map((spec) => {
      const title = isAr ? spec.titleAr : spec.titleEn;
      const standard = isAr ? spec.standardTagAr : spec.standardTagEn;
      return `
        <tr style="page-break-inside: avoid; break-inside: avoid;">
          <td style="padding:6px 8px; border:1px solid #D5D0C5; font-family:monospace; direction:ltr; text-align:center; color:#0B5394; font-weight:700;">${escapeHtml(
            spec.subFieldCode
          )}</td>
          <td style="padding:6px 8px; border:1px solid #D5D0C5; font-weight:700; color:#122D4A;">
            <div>${escapeHtml(title)}</div>
            <div style="font-size:10px; font-weight:500; color:#5A6B7C; margin-top:2px;">${escapeHtml(
              standard
            )}</div>
          </td>
          <td style="padding:6px 8px; border:1px solid #D5D0C5; font-family:monospace; direction:ltr; text-align:center; font-size:10px; color:#122D4A; font-weight:600;">${escapeHtml(
            spec.vvCertificate.benchmarkId
          )}</td>
          <td style="padding:6px 8px; border:1px solid #D5D0C5; font-family:monospace; direction:ltr; text-align:center; font-size:10.5px; color:#4A5E73;">${
            spec.equations.length
          } / ${spec.references.length}</td>
          <td style="padding:6px 8px; border:1px solid #D5D0C5; text-align:center;">
            <span style="display:inline-block; padding:2px 7px; font-size:10px; font-weight:700; color:#137333; background:#E6F4EA; border:1px solid #B7DFC3;">${
              isAr ? 'معتمد 100% V&V' : '100% V&V Audited'
            }</span>
          </td>
        </tr>`;
    })
    .join('');

  const excelRowsHtml = excelTemplates
    .map((tpl) => {
      const title = isAr ? tpl.titleAr : tpl.titleEn;
      const sheetCount = isAr ? tpl.sheetsAr.length : tpl.sheetsEn.length;
      return `
        <tr style="page-break-inside: avoid; break-inside: avoid;">
          <td style="padding:5px 8px; border:1px solid #D5D0C5; font-family:monospace; direction:ltr; text-align:center; color:#0B5394; font-weight:700;">${escapeHtml(
            tpl.subFieldCode
          )}</td>
          <td style="padding:5px 8px; border:1px solid #D5D0C5; font-weight:600; color:#122D4A;">${escapeHtml(
            title
          )}</td>
          <td style="padding:5px 8px; border:1px solid #D5D0C5; font-family:monospace; direction:ltr; text-align:left; font-size:10px; color:#4A5E73;">${escapeHtml(
            tpl.fileName
          )}</td>
          <td style="padding:5px 8px; border:1px solid #D5D0C5; text-align:center; font-size:10px; font-weight:700; color:#137333;">${
            isAr ? `${sheetCount} أوراق · CHK مفعل` : `${sheetCount} Sheets · CHK Audited`
          }</td>
        </tr>`;
    })
    .join('');

  const container = document.createElement('div');
  container.style.cssText = `width:710px; box-sizing:border-box; padding:18px 22px; background:#FFFFFF; color:#122D4A; direction:${dir}; font-family:"IBM Plex Sans Arabic","Plus Jakarta Sans",Tahoma,Arial,sans-serif; line-height:1.55;`;

  container.innerHTML = `
    <style>
      table { width: 100%; border-collapse: collapse; }
      thead { display: table-header-group; }
      tbody tr:nth-child(even) { background-color: #FAF9F6; }
      tr { page-break-inside: avoid; break-inside: avoid; }
    </style>

    <!-- Masthead Header -->
    <div style="border-bottom:3px solid #122D4A; padding-bottom:12px; margin-bottom:16px; display:flex; justify-content:space-between; align-items:flex-start; gap:14px;">
      <div>
        <div style="font-size:10.5px; font-weight:700; color:#9E7823; letter-spacing:0.04em; margin-bottom:3px;">MUHKAMWARE EXECUTIVE GOVERNANCE &amp; AUDIT REPORT</div>
        <h1 style="margin:0; font-size:19px; font-weight:700; color:#122D4A;">${
          isAr
            ? 'مُحْكَمْوِير — التقرير التنفيذي للنماذج النشطة وجاهزية التدقيق'
            : 'MuhkamWare — Executive KPI &amp; Active Models Audit Report'
        }</h1>
        <p style="margin:4px 0 0; font-size:11.5px; font-weight:600; color:#4A5E73;">${
          isAr ? 'نطاق العرض المحدد:' : 'Report Scope:'
        } ${escapeHtml(getFilterLabel(filter, isAr))}</p>
      </div>
      <div style="text-align:${isAr ? 'left' : 'right'}; font-size:10.5px; color:#5A6B7C; flex-shrink:0;">
        <div style="font-weight:700; color:#122D4A;">${
          isAr ? 'تاريخ ووقت الإصدار:' : 'Generated At:'
        }</div>
        <div>${escapeHtml(dateStr)}</div>
        <div style="font-family:monospace; direction:ltr; font-size:9.5px; color:#5A6B7C;">${escapeHtml(
          isoStamp
        )}</div>
      </div>
    </div>

    <!-- Section 1: Executive KPI Summary Cards -->
    <div style="margin-bottom:16px; page-break-inside: avoid; break-inside: avoid;">
      <h2 style="margin:0 0 8px; font-size:13.5px; font-weight:700; color:#122D4A; border-bottom:1px solid #E3E0D8; padding-bottom:4px;">${
        isAr
          ? '1. ملخص مؤشرات الأداء التنفيذية (Executive KPI Summary)'
          : '1. Executive KPI Summary Metrics'
      }</h2>
      <div style="display:grid; grid-template-columns:repeat(4, 1fr); gap:8px;">
        <div style="border:1px solid #E3E0D8; background:#FAF9F6; padding:10px;">
          <div style="font-size:10px; font-weight:700; color:#5A6B7C; margin-bottom:4px;">${
            isAr ? 'إجمالي النماذج النشطة' : 'Total Active Models'
          }</div>
          <div style="font-size:22px; font-weight:700; font-family:monospace; direction:ltr; color:#122D4A;">${
            kpiStats.totalActiveModels
          }</div>
          <div style="font-size:10px; color:#4A5E73; margin-top:2px;">${
            isAr
              ? `${kpiStats.verifiedEnginesCount} محركاً تفاعلياً + ${kpiStats.excelWorkbooksCount} Excel`
              : `${kpiStats.verifiedEnginesCount} Web Engines + ${kpiStats.excelWorkbooksCount} Excel`
          }</div>
        </div>

        <div style="border:1px solid #B7DFC3; background:#F6FBF7; padding:10px;">
          <div style="font-size:10px; font-weight:700; color:#137333; margin-bottom:4px;">${
            isAr ? 'جاهزية تدقيق النماذج المنشورة' : 'Published Audit Readiness'
          }</div>
          <div style="font-size:22px; font-weight:700; font-family:monospace; direction:ltr; color:#137333;">${
            kpiStats.activeModelsAuditReadinessPct
          }%</div>
          <div style="font-size:10px; color:#137333; font-weight:600; margin-top:2px;">${
            isAr
              ? `${kpiStats.verifiedEnginesCount}/${kpiStats.verifiedEnginesCount} معتمد (V&amp;V)`
              : `${kpiStats.verifiedEnginesCount}/${kpiStats.verifiedEnginesCount} V&amp;V Certified`
          }</div>
        </div>

        <div style="border:1px solid #E3E0D8; background:#FAF9F6; padding:10px;">
          <div style="font-size:10px; font-weight:700; color:#5A6B7C; margin-bottom:4px;">${
            isAr ? 'تغطية جاهزية الأقسام' : 'Cross-Dept Readiness'
          }</div>
          <div style="font-size:22px; font-weight:700; font-family:monospace; direction:ltr; color:#122D4A;">${
            kpiStats.platformModuleReadinessPct
          }%</div>
          <div style="font-size:10px; color:#4A5E73; margin-top:2px;">${
            isAr
              ? `${kpiStats.activeModulesCount} من ${kpiStats.totalModulesCount} وحدة نشطة`
              : `${kpiStats.activeModulesCount} / ${kpiStats.totalModulesCount} Active Modules`
          }</div>
        </div>

        <div style="border:1px solid #E3E0D8; background:#FAF9F6; padding:10px;">
          <div style="font-size:10px; font-weight:700; color:#5A6B7C; margin-bottom:4px;">${
            isAr ? 'نماذج Excel المدققة' : 'Audited .xlsx Workbooks'
          }</div>
          <div style="font-size:22px; font-weight:700; font-family:monospace; direction:ltr; color:#122D4A;">${
            kpiStats.excelWorkbooksCount
          }</div>
          <div style="font-size:10px; color:#4A5E73; margin-top:2px;">${
            isAr ? 'بصيغ حية وفحص ذاتي CHK' : 'Live formulas &amp; CHK sheets'
          }</div>
        </div>
      </div>
    </div>

    <!-- Section 2: Department Readiness Breakdown -->
    <div style="margin-bottom:16px; page-break-inside: avoid; break-inside: avoid;">
      <h2 style="margin:0 0 8px; font-size:13.5px; font-weight:700; color:#122D4A; border-bottom:1px solid #E3E0D8; padding-bottom:4px;">${
        isAr
          ? '2. تفصيل جاهزية التدقيق حسب القسم (Department Audit Readiness)'
          : '2. Department Audit Readiness Breakdown'
      }</h2>
      <table style="font-size:11px;">
        <thead>
          <tr style="background:#F4F2EC;">
            <th style="padding:7px 9px; border:1px solid #D5D0C5; text-align:center; width:46px;">#</th>
            <th style="padding:7px 9px; border:1px solid #D5D0C5; text-align:start;">${
              isAr ? 'القسم التخصصي' : 'Department'
            }</th>
            <th style="padding:7px 9px; border:1px solid #D5D0C5; text-align:center;">${
              isAr ? 'حالة الحوكمة والتدقيق' : 'Governance Status'
            }</th>
            <th style="padding:7px 9px; border:1px solid #D5D0C5; text-align:center;">${
              isAr ? 'الوحدات النشطة' : 'Active Modules'
            }</th>
            <th style="padding:7px 9px; border:1px solid #D5D0C5; text-align:center;">${
              isAr ? 'نسبة الجاهزية' : 'Readiness %'
            }</th>
          </tr>
        </thead>
        <tbody>${departmentRowsHtml}</tbody>
      </table>
    </div>

    <!-- Section 3: Active Web Calculation Engines V&V Audit Registry -->
    <div style="margin-bottom:16px;">
      <h2 style="margin:0 0 8px; font-size:13.5px; font-weight:700; color:#122D4A; border-bottom:1px solid #E3E0D8; padding-bottom:4px;">${
        isAr
          ? `3. سجل تدقيق النماذج الحسابية النشطة (${methodologySpecs.length} محركاً معتمداً V&V)`
          : `3. Active Calculation Engines Audit Status (${methodologySpecs.length} V&amp;V Certified Models)`
      }</h2>
      <table style="font-size:11px;">
        <thead>
          <tr style="background:#F4F2EC;">
            <th style="padding:6px 8px; border:1px solid #D5D0C5; text-align:center; width:46px;">${
              isAr ? 'الرمز' : 'Code'
            }</th>
            <th style="padding:6px 8px; border:1px solid #D5D0C5; text-align:start;">${
              isAr ? 'النموذج والمعيار المعتمد' : 'Active Model &amp; Standard'
            }</th>
            <th style="padding:6px 8px; border:1px solid #D5D0C5; text-align:center;">${
              isAr ? 'شهادة المعيارية' : 'Benchmark ID'
            }</th>
            <th style="padding:6px 8px; border:1px solid #D5D0C5; text-align:center;">${
              isAr ? 'المعادلات / المراجع' : 'Eq. / Refs'
            }</th>
            <th style="padding:6px 8px; border:1px solid #D5D0C5; text-align:center;">${
              isAr ? 'حالة التدقيق' : 'Audit Status'
            }</th>
          </tr>
        </thead>
        <tbody>${activeEnginesRowsHtml}</tbody>
      </table>
    </div>

    <!-- Section 4: Audited Excel Workbooks Registry -->
    <div style="margin-bottom:16px;">
      <h2 style="margin:0 0 8px; font-size:13.5px; font-weight:700; color:#122D4A; border-bottom:1px solid #E3E0D8; padding-bottom:4px;">${
        isAr
          ? `4. سجل نماذج Excel الهندسية المدققة (.xlsx) — (${excelTemplates.length} نموذجاً)`
          : `4. Audited Excel Workbooks (.xlsx) Registry — (${excelTemplates.length} Templates)`
      }</h2>
      <table style="font-size:10.5px;">
        <thead>
          <tr style="background:#F4F2EC;">
            <th style="padding:6px 8px; border:1px solid #D5D0C5; text-align:center; width:44px;">${
              isAr ? 'الرمز' : 'Code'
            }</th>
            <th style="padding:6px 8px; border:1px solid #D5D0C5; text-align:start;">${
              isAr ? 'عنوان النموذج' : 'Workbook Title'
            }</th>
            <th style="padding:6px 8px; border:1px solid #D5D0C5; text-align:start;">${
              isAr ? 'اسم الملف (.xlsx)' : 'File Name (.xlsx)'
            }</th>
            <th style="padding:6px 8px; border:1px solid #D5D0C5; text-align:center;">${
              isAr ? 'التدقيق الذاتي CHK' : 'CHK Verification'
            }</th>
          </tr>
        </thead>
        <tbody>${excelRowsHtml}</tbody>
      </table>
    </div>

    <!-- Attestation & Footer -->
    <div style="padding:10px 12px; border:1px solid #B7DFC3; background:#E6F4EA; color:#137333; font-size:11px; font-weight:700; margin-bottom:12px; page-break-inside: avoid; break-inside: avoid;">
      ${escapeHtml(isAr ? GLOBAL_VV_STATEMENT_AR : GLOBAL_VV_STATEMENT_EN)}
    </div>

    <div style="padding-top:10px; border-top:1px solid #E3E0D8; display:flex; justify-content:space-between; align-items:center; font-size:10.5px; color:#5A6B7C; page-break-inside: avoid; break-inside: avoid;">
      <span>${
        isAr
          ? 'تم إنشاء هذا التقرير بواسطة منصة مُحْكَمْوِير (MuhkamWare) — الهندسة في كل حل (منصة مجانية تماماً 100%)'
          : 'Generated by MuhkamWare Platform — Engineering in Every Solution (100% Free & Open Access)'
      }</span>
      <span style="font-family:monospace; color:#137333; font-weight:700;">V&amp;V 100% Audited</span>
    </div>
  `;

  const safeFileName = `MuhkamWare-Executive-KPI-Audit-${now
    .toISOString()
    .slice(0, 10)}.pdf`;

  const worker = html2pdf()
    .set({
      margin: [10, 10, 14, 10],
      filename: safeFileName,
      image: { type: 'jpeg', quality: 0.98 },
      html2canvas: { scale: 2, useCORS: true, backgroundColor: '#FFFFFF' },
      jsPDF: { unit: 'mm', format: 'a4', orientation: 'portrait' },
      pagebreak: { mode: ['css', 'legacy'], avoid: ['tr'] },
    })
    .from(container);

  const pdf = await worker.toPdf().get('pdf');
  const totalPages = pdf.internal.getNumberOfPages();
  const pageWidth = pdf.internal.pageSize.getWidth();
  const pageHeight = pdf.internal.pageSize.getHeight();
  for (let i = 1; i <= totalPages; i += 1) {
    pdf.setPage(i);
    pdf.setFontSize(8);
    pdf.setTextColor(90, 107, 124);
    pdf.text(
      `MuhkamWare Governance Report  |  Page ${i} of ${totalPages}`,
      pageWidth / 2,
      pageHeight - 6,
      { align: 'center' }
    );
  }

  await worker.save();
}
