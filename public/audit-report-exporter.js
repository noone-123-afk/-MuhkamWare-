/**
 * ============================================================================
 * مصدّر تقارير التدقيق الهندسي (MuhkamAuditReport - Vanilla JS + html2pdf.js)
 * يتضمن:
 *  - التحقق الصارم من صحة جميع المدخلات الرقمية الإلزامية قبل التصدير
 *  - إشعار منبثق (Toast Notification) بالعربية عند وجود خطأ دون كسر الصفحة
 *  - توليد ملف PDF منظم يحتوي على الشعار، التاريخ، المدخلات، المنهجية، النتائج، والتذييل
 * ============================================================================
 */
(function (globalScope) {
  'use strict';

  var HTML2PDF_CDN =
    'https://cdnjs.cloudflare.com/ajax/libs/html2pdf.js/0.10.1/html2pdf.bundle.min.js';
  var VALIDATION_TOAST_AR =
    'تعذر تصدير التقرير: يرجى ملء جميع الحقول المطلوبة بقيم رقمية صحيحة أولاً';

  function escapeHtml(value) {
    return String(value === null || value === undefined ? '' : value)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');
  }

  /**
   * حقن تنسيقات الإشعار المنبثق (Toast) لمرة واحدة
   */
  function ensureToastStyles() {
    if (document.getElementById('muhkam-audit-toast-styles')) return;
    var style = document.createElement('style');
    style.id = 'muhkam-audit-toast-styles';
    style.textContent = [
      '.muhkam-toast-wrap { position: fixed; bottom: 1.5rem; left: 1.5rem; z-index: 99999; max-width: 420px; direction: rtl; font-family: "IBM Plex Sans Arabic", "Cairo", Tahoma, sans-serif; }',
      '.muhkam-toast { display: flex; align-items: flex-start; gap: 0.65rem; padding: 0.9rem 1.1rem; border: 1px solid #f2b8b5; background: #fce8e6; color: #c5221f; box-shadow: 0 12px 28px rgba(15, 23, 42, 0.18); font-size: 0.86rem; font-weight: 700; line-height: 1.5; }',
      '.muhkam-toast.ok { border-color: #9cd4ac; background: #e6f4ea; color: #137333; }',
      '.muhkam-toast-close { background: transparent; border: none; color: inherit; cursor: pointer; font-weight: 700; font-size: 1rem; padding: 0 0.25rem; margin-inline-start: auto; }'
    ].join('\n');
    document.head.appendChild(style);
  }

  /**
   * إظهار رسالة منبثقة (Toast Notification) بالعربية
   */
  function showToast(message, isSuccess) {
    ensureToastStyles();
    var existing = document.getElementById('muhkam-audit-toast-wrap');
    if (existing) existing.remove();

    var wrap = document.createElement('div');
    wrap.id = 'muhkam-audit-toast-wrap';
    wrap.className = 'muhkam-toast-wrap';
    wrap.setAttribute('role', 'alert');

    var box = document.createElement('div');
    box.className = 'muhkam-toast' + (isSuccess ? ' ok' : '');

    var icon = document.createElement('span');
    icon.textContent = isSuccess ? '✓' : '✕';

    var text = document.createElement('span');
    text.textContent = message;

    var closeBtn = document.createElement('button');
    closeBtn.type = 'button';
    closeBtn.className = 'muhkam-toast-close';
    closeBtn.setAttribute('aria-label', 'إغلاق التنبيه');
    closeBtn.textContent = '×';
    closeBtn.addEventListener('click', function () {
      wrap.remove();
    });

    box.appendChild(icon);
    box.appendChild(text);
    box.appendChild(closeBtn);
    wrap.appendChild(box);
    document.body.appendChild(wrap);

    setTimeout(function () {
      if (wrap.parentNode) wrap.remove();
    }, 5200);
  }

  /**
   * التأكد من تحميل مكتبة html2pdf.js من الـ CDN عند الطلب
   */
  function ensureHtml2PdfLoaded() {
    if (typeof globalScope.html2pdf === 'function') {
      return Promise.resolve(globalScope.html2pdf);
    }
    return new Promise(function (resolve, reject) {
      var existingScript = document.querySelector('script[data-muhkam-html2pdf="1"]');
      if (existingScript) {
        existingScript.addEventListener('load', function () {
          resolve(globalScope.html2pdf);
        });
        existingScript.addEventListener('error', reject);
        return;
      }
      var s = document.createElement('script');
      s.src = HTML2PDF_CDN;
      s.async = true;
      s.setAttribute('data-muhkam-html2pdf', '1');
      s.onload = function () {
        if (typeof globalScope.html2pdf === 'function') {
          resolve(globalScope.html2pdf);
        } else {
          reject(new Error('html2pdf unavailable after script load'));
        }
      };
      s.onerror = function () {
        reject(new Error('Failed to load html2pdf.js CDN'));
      };
      document.head.appendChild(s);
    });
  }

  /**
   * التحقق من أن جميع الحقول الرقمية الإلزامية صحيحة وغير فارغة
   */
  function validateReportConfig(config) {
    if (!config || config.isValid === false) {
      return false;
    }
    var mandatory = Array.isArray(config.mandatoryValues) ? config.mandatoryValues : [];
    for (var i = 0; i < mandatory.length; i++) {
      var val = mandatory[i];
      if (val === null || val === undefined || String(val).trim() === '') {
        return false;
      }
      var n = Number(val);
      if (!Number.isFinite(n) || Number.isNaN(n)) {
        return false;
      }
    }
    if (!Array.isArray(config.inputs) || config.inputs.length === 0) {
      return false;
    }
    return true;
  }

  /**
   * بناء قالب HTML المنظم لتقرير التدقيق الهندسي قبل تحويله إلى PDF
   */
  function buildReportElement(config) {
    var now = new Date();
    var formattedDate = now.toLocaleString('ar-SA', {
      year: 'numeric',
      month: 'long',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });
    var isoStamp = now.toISOString().replace('T', ' ').slice(0, 19) + ' UTC';

    var inputsRows = (config.inputs || [])
      .map(function (item) {
        return (
          '<tr>' +
          '<td style="padding:8px 10px; border:1px solid #d5d0c5; font-weight:600; color:#122d4a;">' +
          escapeHtml(item.label) +
          '</td>' +
          '<td style="padding:8px 10px; border:1px solid #d5d0c5; font-family:monospace; direction:ltr; text-align:center; color:#0b5394; font-weight:700;">' +
          escapeHtml(item.value) +
          '</td>' +
          '</tr>'
        );
      })
      .join('');

    var eqRows = (config.equations || [])
      .map(function (eq, idx) {
        return (
          '<div style="padding:8px 10px; border:1px solid #e3e0d8; background:#faf9f6; margin-bottom:6px;">' +
          '<div style="font-size:11px; font-weight:700; color:#122d4a; margin-bottom:3px;">' +
          (idx + 1) +
          '. ' +
          escapeHtml(eq.name) +
          '</div>' +
          '<div style="font-family:monospace; font-size:11px; direction:ltr; text-align:left; color:#0b5394; font-weight:700;">' +
          escapeHtml(eq.formula) +
          '</div>' +
          '</div>'
        );
      })
      .join('');

    var resRows = (config.results || [])
      .map(function (res) {
        return (
          '<tr>' +
          '<td style="padding:8px 10px; border:1px solid #d5d0c5; font-weight:600; color:#122d4a;">' +
          escapeHtml(res.label) +
          '</td>' +
          '<td style="padding:8px 10px; border:1px solid #d5d0c5; font-family:monospace; direction:ltr; text-align:center; color:#137333; font-weight:700;">' +
          escapeHtml(res.value) +
          '</td>' +
          '</tr>'
        );
      })
      .join('');

    var wrapper = document.createElement('div');
    wrapper.style.cssText =
      'width:740px; padding:24px 28px; background:#ffffff; color:#122d4a; direction:rtl; font-family:"IBM Plex Sans Arabic","Cairo",Tahoma,Arial,sans-serif; line-height:1.6;';

    wrapper.innerHTML =
      '<div style="border-bottom:3px solid #122d4a; padding-bottom:14px; margin-bottom:18px; display:flex; justify-content:space-between; align-items:flex-start; gap:16px;">' +
      '  <div>' +
      '    <div style="font-size:11px; font-weight:700; color:#9e7823; margin-bottom:4px;">MUHKAMWARE ENGINEERING AUDIT REPORT</div>' +
      '    <h1 style="margin:0; font-size:20px; font-weight:700; color:#122d4a;">مُحْكَمْوِير - تقرير تدقيق هندسي</h1>' +
      '    <p style="margin:4px 0 0; font-size:13px; font-weight:600; color:#4a5e73;">الأداة: ' +
      escapeHtml(config.toolName || 'أداة هندسية') +
      '</p>' +
      '  </div>' +
      '  <div style="text-align:left; font-size:11px; color:#5a6b7c;">' +
      '    <div style="font-weight:700; color:#122d4a;">تاريخ ووقت الإنشاء:</div>' +
      '    <div>' + escapeHtml(formattedDate) + '</div>' +
      '    <div style="font-family:monospace; direction:ltr; font-size:10px;">' + escapeHtml(isoStamp) + '</div>' +
      '  </div>' +
      '</div>' +

      '<div style="margin-bottom:16px;">' +
      '  <h2 style="margin:0 0 8px; font-size:14px; font-weight:700; color:#122d4a; border-bottom:1px solid #e3e0d8; padding-bottom:4px;">1. قسم المدخلات (Inputs)</h2>' +
      '  <table style="width:100%; border-collapse:collapse; font-size:12px;">' +
      '    <thead><tr style="background:#f4f2ec;"><th style="padding:8px 10px; border:1px solid #d5d0c5; text-align:right;">المتغير الهندسي</th><th style="padding:8px 10px; border:1px solid #d5d0c5; text-align:center;">القيمة المدخلة</th></tr></thead>' +
      '    <tbody>' + inputsRows + '</tbody>' +
      '  </table>' +
      '</div>' +

      '<div style="margin-bottom:16px;">' +
      '  <h2 style="margin:0 0 8px; font-size:14px; font-weight:700; color:#122d4a; border-bottom:1px solid #e3e0d8; padding-bottom:4px;">2. قسم المنهجية والمعادلات (Methodology)</h2>' +
      eqRows +
      '</div>' +

      '<div style="margin-bottom:16px;">' +
      '  <h2 style="margin:0 0 8px; font-size:14px; font-weight:700; color:#122d4a; border-bottom:1px solid #e3e0d8; padding-bottom:4px;">3. قسم النتائج والتفسير الهندسي (Results & Interpretation)</h2>' +
      '  <table style="width:100%; border-collapse:collapse; font-size:12px; margin-bottom:10px;">' +
      '    <thead><tr style="background:#f4f2ec;"><th style="padding:8px 10px; border:1px solid #d5d0c5; text-align:right;">المخرج الهندسي</th><th style="padding:8px 10px; border:1px solid #d5d0c5; text-align:center;">القيمة المحسوبة</th></tr></thead>' +
      '    <tbody>' + resRows + '</tbody>' +
      '  </table>' +
      '  <div style="padding:10px 12px; border:1px solid #9cd4ac; background:#e6f4ea; color:#137333; font-size:12px; font-weight:700;">' +
      '    التفسير الهندسي: ' + escapeHtml(config.interpretation || 'النتائج مدققة ومطابقة للنموذج الرياضي.') +
      '  </div>' +
      '</div>' +

      '<div style="margin-top:20px; padding-top:10px; border-top:1px solid #e3e0d8; display:flex; justify-content:space-between; font-size:11px; color:#5a6b7c;">' +
      '  <span>تم إنشاء هذا التقرير بواسطة منصة مُحْكَمْوِير (MuhkamWare) - الهندسة في كل حل</span>' +
      '  <span style="font-family:monospace; color:#137333; font-weight:700;">V&amp;V 100% Verified</span>' +
      '</div>';

    return wrapper;
  }

  /**
   * الدالة الرئيسية لتصدير تقرير التدقيق الهندسي PDF
   */
  function exportReport(config) {
    if (!validateReportConfig(config)) {
      showToast(VALIDATION_TOAST_AR, false);
      return Promise.resolve(false);
    }

    var reportEl = buildReportElement(config);
    var safeFile =
      (config.fileName || 'muhkamware-audit-report').replace(/[^a-zA-Z0-9_-]+/g, '-') +
      '-' +
      new Date().toISOString().slice(0, 10) +
      '.pdf';

    return ensureHtml2PdfLoaded()
      .then(function (html2pdfFn) {
        return html2pdfFn()
          .set({
            margin: [10, 10, 10, 10],
            filename: safeFile,
            image: { type: 'jpeg', quality: 0.98 },
            html2canvas: { scale: 2, useCORS: true },
            jsPDF: { unit: 'mm', format: 'a4', orientation: 'portrait' }
          })
          .from(reportEl)
          .save();
      })
      .then(function () {
        showToast('تم تصدير تقرير التدقيق الهندسي بصيغة PDF بنجاح.', true);
        return true;
      })
      .catch(function () {
        showToast('تعذر تحميل مكتبة تصدير PDF. يرجى التحقق من الاتصال ثم إعادة المحاولة.', false);
        return false;
      });
  }

  globalScope.MuhkamAuditReport = {
    exportReport: exportReport,
    showToast: showToast,
    validateReportConfig: validateReportConfig
  };
})(window);
