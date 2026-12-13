import React, { useState } from 'react';
import { AlertCircle, CheckCircle2, FileText, X } from 'lucide-react';
import { useLanguage } from '../contexts/LanguageContext';

export interface AuditReportItem {
  label: string;
  value: string | number;
}

export interface AuditReportEquation {
  name: string;
  formula: string;
}

export interface AuditReportExportButtonProps {
  toolName: string;
  fileName: string;
  isValid: boolean;
  mandatoryValues?: unknown[];
  inputs: AuditReportItem[];
  equations: AuditReportEquation[];
  results: AuditReportItem[];
  interpretation: string;
  variant?: 'default' | 'compact';
  className?: string;
  getDiagramPngDataUrl?: () => Promise<string | null>;
  diagramCaption?: string;
}

const HTML2PDF_CDN =
  'https://cdnjs.cloudflare.com/ajax/libs/html2pdf.js/0.10.1/html2pdf.bundle.min.js';

function escapeHtml(value: unknown): string {
  return String(value ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

type Html2PdfChain = {
  set: (opts: Record<string, unknown>) => Html2PdfChain;
  from: (el: HTMLElement) => Html2PdfChain;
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

export const AuditReportExportButton: React.FC<AuditReportExportButtonProps> = ({
  toolName,
  fileName,
  isValid,
  mandatoryValues = [],
  inputs,
  equations,
  results,
  interpretation,
  variant = 'default',
  className = '',
  getDiagramPngDataUrl,
  diagramCaption,
}) => {
  const { lang, dir } = useLanguage();
  const isAr = lang === 'ar';

  const [exporting, setExporting] = useState(false);
  const [toast, setToast] = useState<{ type: 'ok' | 'err'; text: string } | null>(
    null
  );

  const showToastNotice = (type: 'ok' | 'err', text: string) => {
    setToast({ type, text });
    window.setTimeout(() => {
      setToast((curr) => (curr?.text === text ? null : curr));
    }, 5000);
  };

  const handleExportPdf = async () => {
    // 1. Pre-export validation checking mandatory numeric values & overall validity
    const hasBadMandatory = mandatoryValues.some((val) => {
      if (val === null || val === undefined || String(val).trim() === '') {
        return true;
      }
      const n = Number(val);
      return !Number.isFinite(n) || Number.isNaN(n);
    });

    if (!isValid || hasBadMandatory || inputs.length === 0) {
      showToastNotice(
        'err',
        isAr
          ? 'تعذر إنشاء التقرير: يرجى التأكد من صحة جميع المدخلات أولاً'
          : 'Cannot generate report: please verify all mandatory numeric inputs first.'
      );
      return;
    }

    setExporting(true);
    try {
      const html2pdf = await loadHtml2PdfFromCdn();
      const now = new Date();
      const dateStr = now.toLocaleString(isAr ? 'ar-SA' : 'en-US', {
        year: 'numeric',
        month: 'long',
        day: 'numeric',
        hour: '2-digit',
        minute: '2-digit',
      });
      const isoStamp = `${now.toISOString().replace('T', ' ').slice(0, 19)} UTC`;

      const inputsHtml = inputs
        .map(
          (item) => `
          <tr>
            <td style="padding:7px 10px; border:1px solid #d5d0c5; font-weight:600; color:#122d4a;">${escapeHtml(
              item.label
            )}</td>
            <td style="padding:7px 10px; border:1px solid #d5d0c5; font-family:monospace; direction:ltr; text-align:center; color:#0b5394; font-weight:700;">${escapeHtml(
              item.value
            )}</td>
          </tr>`
        )
        .join('');

      const eqHtml = equations
        .map(
          (eq, idx) => `
          <div style="padding:8px 10px; border:1px solid #e3e0d8; background:#faf9f6; margin-bottom:6px;">
            <div style="font-size:11px; font-weight:700; color:#122d4a; margin-bottom:3px;">${
              idx + 1
            }. ${escapeHtml(eq.name)}</div>
            <div style="font-family:monospace; font-size:11px; direction:ltr; text-align:left; color:#0b5394; font-weight:700;">${escapeHtml(
              eq.formula
            )}</div>
          </div>`
        )
        .join('');

      const resHtml = results
        .map(
          (res) => `
          <tr>
            <td style="padding:7px 10px; border:1px solid #d5d0c5; font-weight:600; color:#122d4a;">${escapeHtml(
              res.label
            )}</td>
            <td style="padding:7px 10px; border:1px solid #d5d0c5; font-family:monospace; direction:ltr; text-align:center; color:#137333; font-weight:700;">${escapeHtml(
              res.value
            )}</td>
          </tr>`
        )
        .join('');

      const diagramPng = getDiagramPngDataUrl
        ? await getDiagramPngDataUrl().catch(() => null)
        : null;
      const diagramHtml = diagramPng
        ? `
        <div style="margin-bottom:16px;">
          <h2 style="margin:0 0 8px; font-size:14px; font-weight:700; color:#122d4a; border-bottom:1px solid #e3e0d8; padding-bottom:4px;">${escapeHtml(
            diagramCaption || (isAr ? 'مخطط شجرة القرارات' : 'Decision Tree Diagram')
          )}</h2>
          <div style="padding:8px; border:1px solid #d5d0c5; background:#faf9f6; text-align:center;">
            <img src="${diagramPng}" alt="Decision Tree" style="max-width:100%; max-height:280px; object-fit:contain; display:block; margin:0 auto;" />
          </div>
        </div>`
        : '';

      const container = document.createElement('div');
      container.style.cssText = `width:740px; padding:24px 28px; background:#ffffff; color:#122d4a; direction:${dir}; font-family:"IBM Plex Sans Arabic","Plus Jakarta Sans",Tahoma,Arial,sans-serif; line-height:1.6;`;
      container.innerHTML = `
        <div style="border-bottom:3px solid #122d4a; padding-bottom:14px; margin-bottom:18px; display:flex; justify-content:space-between; align-items:flex-start; gap:16px;">
          <div>
            <div style="font-size:11px; font-weight:700; color:#9e7823; margin-bottom:4px;">MUHKAMWARE ENGINEERING AUDIT REPORT</div>
            <h1 style="margin:0; font-size:20px; font-weight:700; color:#122d4a;">مُحْكَمْوِير - تقرير تدقيق هندسي</h1>
            <p style="margin:4px 0 0; font-size:13px; font-weight:600; color:#4a5e73;">${escapeHtml(
              toolName
            )}</p>
          </div>
          <div style="text-align:${isAr ? 'left' : 'right'}; font-size:11px; color:#5a6b7c;">
            <div style="font-weight:700; color:#122d4a;">${
              isAr ? 'تاريخ ووقت الإنشاء:' : 'Generated At:'
            }</div>
            <div>${escapeHtml(dateStr)}</div>
            <div style="font-family:monospace; direction:ltr; font-size:10px;">${escapeHtml(
              isoStamp
            )}</div>
          </div>
        </div>

        <div style="margin-bottom:16px;">
          <h2 style="margin:0 0 8px; font-size:14px; font-weight:700; color:#122d4a; border-bottom:1px solid #e3e0d8; padding-bottom:4px;">${
            isAr ? '1. المدخلات (Inputs)' : '1. Model Inputs'
          }</h2>
          <table style="width:100%; border-collapse:collapse; font-size:12px;">
            <thead>
              <tr style="background:#f4f2ec;">
                <th style="padding:7px 10px; border:1px solid #d5d0c5; text-align:start;">${
                  isAr ? 'المتغير' : 'Parameter'
                }</th>
                <th style="padding:7px 10px; border:1px solid #d5d0c5; text-align:center;">${
                  isAr ? 'القيمة' : 'Value'
                }</th>
              </tr>
            </thead>
            <tbody>${inputsHtml}</tbody>
          </table>
        </div>

        ${diagramHtml}

        <div style="margin-bottom:16px;">
          <h2 style="margin:0 0 8px; font-size:14px; font-weight:700; color:#122d4a; border-bottom:1px solid #e3e0d8; padding-bottom:4px;">${
            isAr ? '2. المنهجية والمعادلات (Methodology)' : '2. Applied Methodology & Equations'
          }</h2>
          ${eqHtml}
        </div>

        <div style="margin-bottom:16px;">
          <h2 style="margin:0 0 8px; font-size:14px; font-weight:700; color:#122d4a; border-bottom:1px solid #e3e0d8; padding-bottom:4px;">${
            isAr ? '3. النتائج والتفسير الهندسي (Results)' : '3. Results & Engineering Interpretation'
          }</h2>
          <table style="width:100%; border-collapse:collapse; font-size:12px; margin-bottom:10px;">
            <thead>
              <tr style="background:#f4f2ec;">
                <th style="padding:7px 10px; border:1px solid #d5d0c5; text-align:start;">${
                  isAr ? 'المخرج الهندسي' : 'Output Metric'
                }</th>
                <th style="padding:7px 10px; border:1px solid #d5d0c5; text-align:center;">${
                  isAr ? 'القيمة' : 'Value'
                }</th>
              </tr>
            </thead>
            <tbody>${resHtml}</tbody>
          </table>
          <div style="padding:10px 12px; border:1px solid #9cd4ac; background:#e6f4ea; color:#137333; font-size:12px; font-weight:700;">
            ${escapeHtml(interpretation)}
          </div>
        </div>

        <div style="margin-top:18px; padding-top:10px; border-top:1px solid #e3e0d8; display:flex; justify-content:space-between; font-size:11px; color:#5a6b7c;">
          <span>تم إنشاء هذا التقرير بواسطة منصة مُحْكَمْوِير (MuhkamWare) - الهندسة في كل حل</span>
          <span style="font-family:monospace; color:#137333; font-weight:700;">V&amp;V 100% Audited</span>
        </div>
      `;

      const safeFileName = `${fileName.replace(/[^a-zA-Z0-9_-]+/g, '-')}-${now
        .toISOString()
        .slice(0, 10)}.pdf`;

      await html2pdf()
        .set({
          margin: [10, 10, 10, 10],
          filename: safeFileName,
          image: { type: 'jpeg', quality: 0.98 },
          html2canvas: { scale: 2, useCORS: true },
          jsPDF: { unit: 'mm', format: 'a4', orientation: 'portrait' },
        })
        .from(container)
        .save();

      showToastNotice(
        'ok',
        isAr
          ? 'تم تصدير تقرير التدقيق الهندسي (PDF) بنجاح.'
          : 'Engineering Audit Report (PDF) exported successfully.'
      );
    } catch {
      showToastNotice(
        'err',
        isAr
          ? 'تعذر إنشاء التقرير: يرجى التحقق من الاتصال ثم إعادة المحاولة.'
          : 'Could not load PDF generator. Check your connection and retry.'
      );
    } finally {
      setExporting(false);
    }
  };

  return (
    <>
      <button
        type="button"
        onClick={handleExportPdf}
        disabled={exporting}
        className={`inline-flex items-center gap-1.5 border border-[#122D4A]/30 bg-white hover:bg-[#122D4A] text-[#122D4A] hover:text-white transition-colors font-semibold whitespace-nowrap shrink-0 disabled:opacity-50 ${
          variant === 'compact' ? 'px-2.5 py-1.5 text-[11px]' : 'px-3 py-1.5 text-xs'
        } ${className}`}
      >
        <FileText className="w-3.5 h-3.5 text-[#9E7823] shrink-0" />
        <span>
          {exporting
            ? isAr
              ? 'جاري التصدير...'
              : 'Exporting PDF...'
            : isAr
            ? 'تصدير تقرير التدقيق (PDF)'
            : 'Export Audit Report (PDF)'}
        </span>
      </button>

      {toast && (
        <div
          dir={dir}
          role="alert"
          className={`fixed bottom-6 ${
            isAr ? 'left-6' : 'right-6'
          } z-50 max-w-md border px-4 py-3 shadow-xl flex items-start gap-2.5 text-xs font-bold ${
            toast.type === 'ok'
              ? 'bg-[#E6F4EA] border-[#9CD4AC] text-[#137333]'
              : 'bg-[#FCE8E6] border-[#F2B8B5] text-[#C5221F]'
          }`}
        >
          {toast.type === 'ok' ? (
            <CheckCircle2 className="w-4 h-4 shrink-0 mt-0.5" />
          ) : (
            <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
          )}
          <span className="leading-relaxed">{toast.text}</span>
          <button
            type="button"
            onClick={() => setToast(null)}
            aria-label={isAr ? 'إغلاق الإشعار' : 'Dismiss notification'}
            className="ms-auto p-0.5 opacity-75 hover:opacity-100"
          >
            <X className="w-3.5 h-3.5" />
          </button>
        </div>
      )}
    </>
  );
};

export default AuditReportExportButton;
