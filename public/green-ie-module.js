/**
 * ============================================================================
 * وحدة الهندسة الصناعية المستدامة المعيارية (Green IE Module - Vanilla JS)
 * يمكن دمجها مباشرة مع أي صفحة HTML/JS لتخطيط النقل أو الجدولة عبر:
 *   GreenIEModule.mount('#target-container', { baseCost: 1075, distanceKm: 450 });
 * متوافقة 100% مع GitHub Pages بدون أي مكتبات خارجية.
 * ============================================================================
 */
(function (globalScope) {
  'use strict';

  // عوامل الانبعاث الافتراضية للمركبات (كجم CO2 لكل كيلومتر)
  var VEHICLE_PRESETS = {
    small_truck: { label: 'شاحنة صغيرة', factor: 0.10 },
    heavy_truck: { label: 'شاحنة ثقيلة', factor: 0.12 },
    van: { label: 'فان', factor: 0.08 }
  };

  /**
   * حقن تنسيقات CSS المعيارية لمرة واحدة فقط في الصفحة
   */
  function ensureStylesInjected() {
    if (document.getElementById('green-ie-module-styles')) return;

    var css = [
      '.gie-wrap { direction: rtl; font-family: "IBM Plex Sans Arabic", "Cairo", "Segoe UI", Tahoma, sans-serif; background: #ffffff; border: 1px solid #b7dfc2; padding: 1.4rem; color: #122d4a; margin-top: 1.5rem; }',
      '.gie-header { display: flex; flex-wrap: wrap; align-items: center; justify-content: space-between; gap: 1rem; padding-bottom: 1rem; border-bottom: 1px solid #e3e0d8; }',
      '.gie-title-row { display: flex; align-items: center; gap: 0.6rem; }',
      '.gie-leaf-badge { display: inline-flex; align-items: center; justify-content: center; width: 34px; height: 34px; background: #e6f4ea; border: 1px solid #9cd4ac; color: #137333; flex-shrink: 0; }',
      '.gie-title { margin: 0; font-size: 1.1rem; font-weight: 700; color: #122d4a; }',
      '.gie-subtitle { margin: 0.2rem 0 0; font-size: 0.82rem; color: #5a6b7c; }',
      '.gie-toggles { display: flex; flex-wrap: wrap; gap: 0.75rem; align-items: center; }',
      '.gie-toggle-label { display: inline-flex; align-items: center; gap: 0.5rem; padding: 0.45rem 0.8rem; background: #faf9f6; border: 1px solid #e3e0d8; font-size: 0.82rem; font-weight: 600; cursor: pointer; user-select: none; color: #122d4a; }',
      '.gie-toggle-label.active { background: #e6f4ea; border-color: #137333; color: #137333; }',
      '.gie-toggle-label input { accent-color: #137333; width: 16px; height: 16px; cursor: pointer; }',
      '.gie-section { margin-top: 1.25rem; padding: 1.15rem; background: #faf9f6; border: 1px solid #e3e0d8; }',
      '.gie-section-head { display: flex; flex-wrap: wrap; align-items: center; justify-content: space-between; gap: 0.75rem; margin-bottom: 1rem; }',
      '.gie-section-title { margin: 0; font-size: 0.98rem; font-weight: 700; color: #137333; display: inline-flex; align-items: center; gap: 0.45rem; }',
      '.gie-grid { display: grid; grid-template-columns: repeat(auto-fit, minmax(195px, 1fr)); gap: 0.85rem; }',
      '.gie-field { background: #ffffff; border: 1px solid #e3e0d8; padding: 0.75rem; }',
      '.gie-field label { display: block; font-size: 0.78rem; font-weight: 700; color: #4a5e73; margin-bottom: 0.35rem; }',
      '.gie-input, .gie-select { width: 100%; min-height: 38px; padding: 0.4rem 0.6rem; border: 1px solid #d3e0ee; background: #eef4fb; color: #0b5394; font-size: 0.9rem; font-weight: 700; font-family: inherit; }',
      '.gie-input.gie-num { font-family: "IBM Plex Mono", Consolas, monospace; direction: ltr; text-align: center; font-variant-numeric: tabular-nums; }',
      '.gie-input.gie-err { background: #fce8e6; border-color: #c5221f; color: #c5221f; }',
      '.gie-result-strip { margin-top: 1rem; display: grid; grid-template-columns: repeat(auto-fit, minmax(200px, 1fr)); gap: 0.85rem; }',
      '.gie-kpi { background: #e6f4ea; border: 1px solid #9cd4ac; padding: 0.9rem 1rem; }',
      '.gie-kpi-label { margin: 0; font-size: 0.76rem; font-weight: 600; color: #137333; }',
      '.gie-kpi-val { margin: 0.25rem 0 0; font-size: 1.45rem; font-weight: 700; color: #0d4b22; font-family: "IBM Plex Mono", Consolas, monospace; direction: ltr; unicode-bidi: isolate; }',
      '.gie-table-wrap { overflow-x: auto; }',
      '.gie-table { width: 100%; border-collapse: collapse; min-width: 560px; background: #ffffff; font-size: 0.86rem; }',
      '.gie-table th, .gie-table td { border: 1px solid #e3e0d8; padding: 0.65rem 0.75rem; text-align: center; }',
      '.gie-table th { background: #f4f2ec; color: #122d4a; font-weight: 700; }',
      '.gie-table tr.gie-opt-b { background: #f2faf4; }',
      '.gie-rec-banner { margin-top: 1rem; padding: 0.95rem 1.1rem; background: #e6f4ea; border: 1px solid #9cd4ac; color: #137333; font-size: 0.9rem; font-weight: 700; display: flex; align-items: flex-start; gap: 0.6rem; }',
      '.gie-err-banner { margin-top: 0.85rem; padding: 0.85rem 1rem; background: #fce8e6; border: 1px solid #f2b8b5; color: #c5221f; font-size: 0.86rem; font-weight: 700; }',
      '.gie-hidden { display: none !important; }',
      '@media (max-width: 768px) { .gie-wrap { padding: 1rem; } .gie-section { padding: 0.9rem; } .gie-toggles { width: 100%; } .gie-toggle-label { width: 100%; } }'
    ].join('\n');

    var styleEl = document.createElement('style');
    styleEl.id = 'green-ie-module-styles';
    styleEl.textContent = css;
    document.head.appendChild(styleEl);
  }

  /**
   * التحقق الصارم من القيم الرقمية ومنع NaN / Infinity
   */
  function parseStrict(raw) {
    var s = String(raw === null || raw === undefined ? '' : raw).trim();
    if (!s) return null;
    var n = Number(s);
    return Number.isFinite(n) && !Number.isNaN(n) ? n : null;
  }

  /**
   * دالة حسابية نقية لإجمالي انبعاثات النقل (كجم CO2)
   */
  function computeTransportEmissions(distanceKm, emissionFactorKgPerKm) {
    if (!Number.isFinite(distanceKm) || !Number.isFinite(emissionFactorKgPerKm)) return null;
    if (distanceKm < 0 || emissionFactorKgPerKm < 0) return null;
    return distanceKm * emissionFactorKgPerKm;
  }

  /**
   * دالة حسابية نقية لمقارنة التكلفة مقابل الاستدامة بين الخيار أ والخيار ب
   */
  function computeTradeoffComparison(costA, co2A, costB, co2B) {
    if (
      !Number.isFinite(costA) || !Number.isFinite(co2A) ||
      !Number.isFinite(costB) || !Number.isFinite(co2B) ||
      costA <= 0 || co2A <= 0 || costB < 0 || co2B < 0
    ) {
      return null;
    }
    var co2ReductionPct = ((co2A - co2B) / co2A) * 100;
    var costIncreasePct = ((costB - costA) / costA) * 100;
    var co2SavedKg = co2A - co2B;
    var extraCost = costB - costA;
    var abatementCostPerKg = co2SavedKg > 0 ? extraCost / co2SavedKg : null;

    return {
      co2ReductionPct: co2ReductionPct,
      costIncreasePct: costIncreasePct,
      co2SavedKg: co2SavedKg,
      extraCost: extraCost,
      abatementCostPerKg: abatementCostPerKg
    };
  }

  /**
   * تركيب الوحدة داخل أي عنصر DOM محدد
   */
  function mount(target, options) {
    ensureStylesInjected();

    var container = typeof target === 'string' ? document.querySelector(target) : target;
    if (!container) {
      throw new Error('GreenIEModule: لم يتم العثور على حاوية التركيب المطلوبة.');
    }

    var opts = options || {};
    var state = {
      enableCarbon: opts.enableCarbon !== false,
      enableTradeoff: opts.enableTradeoff !== false,
      distanceKm: opts.distanceKm !== undefined ? String(opts.distanceKm) : '450',
      vehicleType: opts.vehicleType && VEHICLE_PRESETS[opts.vehicleType] ? opts.vehicleType : 'heavy_truck',
      emissionFactor: opts.vehicleType && VEHICLE_PRESETS[opts.vehicleType]
        ? String(VEHICLE_PRESETS[opts.vehicleType].factor)
        : String(VEHICLE_PRESETS.heavy_truck.factor),
      costA: opts.baseCost !== undefined ? String(opts.baseCost) : '1075',
      co2A: '54',
      costIncreaseInputPct: '12',
      co2ReductionInputPct: '35'
    };

    // مزامنة القيمة الأولية للخيار أ مع المسافة وعامل الانبعاث الافتراضي
    var initEm = computeTransportEmissions(Number(state.distanceKm), Number(state.emissionFactor));
    if (initEm !== null) {
      state.co2A = initEm.toFixed(2);
    }

    var leafSvg =
      '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' +
      '<path d="M11 20A7 7 0 0 1 9.8 6.1C15.5 5 17 4.48 19 2c1 2 2 4.18 2 8 0 5.5-4.78 10-10 10Z"></path>' +
      '<path d="M2 21c0-3 1.85-5.36 5.08-6C9.5 14.52 12 13 13 12"></path>' +
      '</svg>';

    container.innerHTML =
      '<section class="gie-wrap" aria-label="وحدة الهندسة الصناعية المستدامة">' +
      '  <div class="gie-header">' +
      '    <div class="gie-title-row">' +
      '      <span class="gie-leaf-badge">' + leafSvg + '</span>' +
      '      <div>' +
      '        <h2 class="gie-title">وحدة الهندسة الصناعية المستدامة (Green IE Module)</h2>' +
      '        <p class="gie-subtitle">إضافة معيارية اختيارية لقياس بصمة الكربون للنقل ومفاضلة التكلفة مقابل الاستدامة.</p>' +
      '      </div>' +
      '    </div>' +
      '    <div class="gie-toggles">' +
      '      <label class="gie-toggle-label active" id="gieToggleCarbonLbl">' +
      '        <input type="checkbox" id="gieToggleCarbon" checked />' +
      '        <span>1. حاسبة بصمة الكربون للنقل</span>' +
      '      </label>' +
      '      <label class="gie-toggle-label active" id="gieToggleTradeoffLbl">' +
      '        <input type="checkbox" id="gieToggleTradeoff" checked />' +
      '        <span>2. مفاضلة التكلفة مقابل الاستدامة</span>' +
      '      </label>' +
      '    </div>' +
      '  </div>' +

      '  <!-- القسم الاختياري الأول: حاسبة بصمة الكربون للنقل -->' +
      '  <div class="gie-section" id="gieCarbonSection">' +
      '    <div class="gie-section-head">' +
      '      <h3 class="gie-section-title">' + leafSvg + '<span>حاسبة بصمة الكربون للنقل</span></h3>' +
      '      <button type="button" id="gieSyncCo2Btn" style="padding:0.35rem 0.75rem; font-size:0.78rem; font-weight:700; border:1px solid #137333; background:#e6f4ea; color:#137333; cursor:pointer; font-family:inherit;">' +
      '        استخدام الناتج كـ انبعاثات الخيار أ ↓' +
      '      </button>' +
      '    </div>' +
      '    <div class="gie-grid">' +
      '      <div class="gie-field">' +
      '        <label for="gieDistance">المسافة الإجمالية (كم)</label>' +
      '        <input type="number" min="0" step="any" id="gieDistance" class="gie-input gie-num" />' +
      '      </div>' +
      '      <div class="gie-field">' +
      '        <label for="gieVehicle">نوع المركبة</label>' +
      '        <select id="gieVehicle" class="gie-select">' +
      '          <option value="small_truck">شاحنة صغيرة (0.10 كجم CO2/كم)</option>' +
      '          <option value="heavy_truck">شاحنة ثقيلة (0.12 كجم CO2/كم)</option>' +
      '          <option value="van">فان (0.08 كجم CO2/كم)</option>' +
      '        </select>' +
      '      </div>' +
      '      <div class="gie-field">' +
      '        <label for="gieFactor">عامل الانبعاث (كجم CO2 / كم)</label>' +
      '        <input type="number" min="0" step="0.01" id="gieFactor" class="gie-input gie-num" />' +
      '      </div>' +
      '    </div>' +
      '    <div id="gieCarbonError" class="gie-err-banner gie-hidden"></div>' +
      '    <div class="gie-result-strip" id="gieCarbonResults">' +
      '      <div class="gie-kpi">' +
      '        <p class="gie-kpi-label">إجمالي انبعاثات ثاني أكسيد الكربون</p>' +
      '        <p class="gie-kpi-val" id="gieTotalCo2Kg">—</p>' +
      '      </div>' +
      '      <div class="gie-kpi">' +
      '        <p class="gie-kpi-label">المكافئ بالطن الكربوني (tCO₂)</p>' +
      '        <p class="gie-kpi-val" id="gieTotalCo2Ton">—</p>' +
      '      </div>' +
      '      <div class="gie-kpi">' +
      '        <p class="gie-kpi-label">الأشجار السنوية المطلوبة للامتصاص (تقدير)</p>' +
      '        <p class="gie-kpi-val" id="gieTreesNeeded">—</p>' +
      '      </div>' +
      '    </div>' +
      '  </div>' +

      '  <!-- القسم الاختياري الثاني: مفاضلة التكلفة مقابل الاستدامة -->' +
      '  <div class="gie-section" id="gieTradeoffSection">' +
      '    <div class="gie-section-head">' +
      '      <h3 class="gie-section-title">' + leafSvg + '<span>مفاضلة التكلفة مقابل الاستدامة (Trade-off Analysis)</span></h3>' +
      '    </div>' +
      '    <div class="gie-table-wrap">' +
      '      <table class="gie-table">' +
      '        <thead>' +
      '          <tr>' +
      '            <th>بديل النقل</th>' +
      '            <th>الوصف الهندسي</th>' +
      '            <th>التكلفة المالية</th>' +
      '            <th>الانبعاثات (كجم CO2)</th>' +
      '            <th>معامل التغيير للخيار ب</th>' +
      '          </tr>' +
      '        </thead>' +
      '        <tbody>' +
      '          <tr>' +
      '            <td><strong>الخيار أ</strong></td>' +
      '            <td>تكلفة أقل، انبعاثات أعلى (تقليدي)</td>' +
      '            <td><input type="number" min="0.01" step="any" id="gieCostA" class="gie-input gie-num" /></td>' +
      '            <td><input type="number" min="0.01" step="any" id="gieCo2A" class="gie-input gie-num" /></td>' +
      '            <td style="color:#5a6b7c; font-size:0.8rem;">خط الأساس (Baseline)</td>' +
      '          </tr>' +
      '          <tr class="gie-opt-b">' +
      '            <td><strong style="color:#137333;">الخيار ب (أخضر)</strong></td>' +
      '            <td>تكلفة أعلى بنسبة معينة، انبعاثات أقل بنسبة معينة</td>' +
      '            <td id="gieCostBCell" style="font-family:monospace; font-weight:700; direction:ltr;">—</td>' +
      '            <td id="gieCo2BCell" style="font-family:monospace; font-weight:700; color:#137333; direction:ltr;">—</td>' +
      '            <td>' +
      '              <div style="display:flex; gap:0.4rem; flex-wrap:wrap; justify-content:center;">' +
      '                <label style="font-size:0.74rem;">+تكلفة %<input type="number" min="0" step="any" id="gieCostIncPct" class="gie-input gie-num" style="width:74px; margin-top:2px;" /></label>' +
      '                <label style="font-size:0.74rem;">-انبعاث %<input type="number" min="0" max="100" step="any" id="gieCo2DecPct" class="gie-input gie-num" style="width:74px; margin-top:2px;" /></label>' +
      '              </div>' +
      '            </td>' +
      '          </tr>' +
      '        </tbody>' +
      '      </table>' +
      '    </div>' +
      '    <div id="gieTradeoffError" class="gie-err-banner gie-hidden"></div>' +
      '    <div id="gieRecommendation" class="gie-rec-banner">' +
      '      <span>' + leafSvg + '</span>' +
      '      <span id="gieRecommendationText"></span>' +
      '    </div>' +
      '  </div>' +
      '</section>';

    // مراجع العناصر داخل الحاوية
    var q = function (sel) { return container.querySelector(sel); };
    var toggleCarbonEl = q('#gieToggleCarbon');
    var toggleTradeoffEl = q('#gieToggleTradeoff');
    var toggleCarbonLbl = q('#gieToggleCarbonLbl');
    var toggleTradeoffLbl = q('#gieToggleTradeoffLbl');
    var carbonSection = q('#gieCarbonSection');
    var tradeoffSection = q('#gieTradeoffSection');

    var distanceEl = q('#gieDistance');
    var vehicleEl = q('#gieVehicle');
    var factorEl = q('#gieFactor');
    var carbonErrEl = q('#gieCarbonError');
    var totalCo2KgEl = q('#gieTotalCo2Kg');
    var totalCo2TonEl = q('#gieTotalCo2Ton');
    var treesEl = q('#gieTreesNeeded');

    var costAEl = q('#gieCostA');
    var co2AEl = q('#gieCo2A');
    var costIncPctEl = q('#gieCostIncPct');
    var co2DecPctEl = q('#gieCo2DecPct');
    var costBCell = q('#gieCostBCell');
    var co2BCell = q('#gieCo2BCell');
    var tradeoffErrEl = q('#gieTradeoffError');
    var recBoxEl = q('#gieRecommendation');
    var recTextEl = q('#gieRecommendationText');

    // تعبئة القيم الابتدائية
    toggleCarbonEl.checked = state.enableCarbon;
    toggleTradeoffEl.checked = state.enableTradeoff;
    distanceEl.value = state.distanceKm;
    vehicleEl.value = state.vehicleType;
    factorEl.value = state.emissionFactor;
    costAEl.value = state.costA;
    co2AEl.value = state.co2A;
    costIncPctEl.value = state.costIncreaseInputPct;
    co2DecPctEl.value = state.co2ReductionInputPct;

    function updateVisibility() {
      carbonSection.classList.toggle('gie-hidden', !toggleCarbonEl.checked);
      tradeoffSection.classList.toggle('gie-hidden', !toggleTradeoffEl.checked);
      toggleCarbonLbl.classList.toggle('active', toggleCarbonEl.checked);
      toggleTradeoffLbl.classList.toggle('active', toggleTradeoffEl.checked);
    }

    function updateCarbonCalc() {
      var d = parseStrict(distanceEl.value);
      var f = parseStrict(factorEl.value);
      var badD = d === null || d < 0;
      var badF = f === null || f < 0;

      distanceEl.classList.toggle('gie-err', badD);
      factorEl.classList.toggle('gie-err', badF);

      var total = (!badD && !badF) ? computeTransportEmissions(d, f) : null;
      if (total === null) {
        var emptyCarbon = distanceEl.value.trim() === '' || factorEl.value.trim() === '';
        carbonErrEl.textContent = emptyCarbon
          ? 'يرجى ملء جميع الحقول المطلوبة'
          : 'تنبيه: البيانات المدخلة غير متسقة رياضياً — يرجى إدخال مسافة وعامل انبعاث غير سالبين.';
        carbonErrEl.classList.remove('gie-hidden');
        totalCo2KgEl.textContent = '—';
        totalCo2TonEl.textContent = '—';
        treesEl.textContent = '—';
        return null;
      }

      carbonErrEl.classList.add('gie-hidden');
      totalCo2KgEl.textContent = total.toLocaleString('en-US', { maximumFractionDigits: 2 }) + ' kg CO₂';
      totalCo2TonEl.textContent = (total / 1000).toFixed(4) + ' tCO₂';
      treesEl.textContent = Math.max(1, Math.ceil(total / 21.77)) + ' شجرة/سنة';
      return total;
    }

    function updateTradeoffCalc() {
      var cA = parseStrict(costAEl.value);
      var eA = parseStrict(co2AEl.value);
      var incPct = parseStrict(costIncPctEl.value);
      var decPct = parseStrict(co2DecPctEl.value);

      var badCA = cA === null || cA <= 0;
      var badEA = eA === null || eA <= 0;
      var badInc = incPct === null || incPct < 0;
      var badDec = decPct === null || decPct < 0 || decPct > 100;

      costAEl.classList.toggle('gie-err', badCA);
      co2AEl.classList.toggle('gie-err', badEA);
      costIncPctEl.classList.toggle('gie-err', badInc);
      co2DecPctEl.classList.toggle('gie-err', badDec);

      if (badCA || badEA || badInc || badDec) {
        var emptyTradeoff =
          costAEl.value.trim() === '' ||
          co2AEl.value.trim() === '' ||
          costIncPctEl.value.trim() === '' ||
          co2DecPctEl.value.trim() === '';
        tradeoffErrEl.textContent = emptyTradeoff
          ? 'يرجى ملء جميع الحقول المطلوبة'
          : 'تنبيه: البيانات المدخلة غير متسقة رياضياً — التكلفة والانبعاثات يجب أن تكون > 0، ونسبة خفض الانبعاثات بين 0% و 100%.';
        tradeoffErrEl.classList.remove('gie-hidden');
        recBoxEl.classList.add('gie-hidden');
        costBCell.textContent = '—';
        co2BCell.textContent = '—';
        return;
      }

      var cB = cA * (1 + incPct / 100);
      var eB = eA * (1 - decPct / 100);
      var res = computeTradeoffComparison(cA, eA, cB, eB);

      if (!res) {
        tradeoffErrEl.classList.remove('gie-hidden');
        recBoxEl.classList.add('gie-hidden');
        return;
      }

      tradeoffErrEl.classList.add('gie-hidden');
      recBoxEl.classList.remove('gie-hidden');
      costBCell.textContent = cB.toLocaleString('en-US', { maximumFractionDigits: 2 });
      co2BCell.textContent = eB.toLocaleString('en-US', { maximumFractionDigits: 2 }) + ' kg';

      var xPct = res.co2ReductionPct.toFixed(1);
      var yPct = res.costIncreasePct.toFixed(1);
      recTextEl.textContent =
        'إذا كانت أولوية المشروع هي الاستدامة، فإن الخيار ب يقلل الانبعاثات بنسبة ' +
        xPct +
        '% مقابل زيادة تكلفة ' +
        yPct +
        '%' +
        (res.abatementCostPerKg !== null
          ? ' (تكلفة إزالة الكربون ≈ ' + res.abatementCostPerKg.toFixed(2) + ' لكل كجم CO₂).'
          : '.');
    }

    // ربط الأحداث
    toggleCarbonEl.addEventListener('change', updateVisibility);
    toggleTradeoffEl.addEventListener('change', updateVisibility);

    vehicleEl.addEventListener('change', function () {
      var preset = VEHICLE_PRESETS[vehicleEl.value];
      if (preset) {
        factorEl.value = String(preset.factor);
      }
      updateCarbonCalc();
    });

    [distanceEl, factorEl].forEach(function (el) {
      el.addEventListener('input', updateCarbonCalc);
    });

    q('#gieSyncCo2Btn').addEventListener('click', function () {
      var val = updateCarbonCalc();
      if (val !== null && val > 0) {
        co2AEl.value = val.toFixed(2);
        updateTradeoffCalc();
      }
    });

    [costAEl, co2AEl, costIncPctEl, co2DecPctEl].forEach(function (el) {
      el.addEventListener('input', updateTradeoffCalc);
    });

    updateVisibility();
    updateCarbonCalc();
    updateTradeoffCalc();

    // إرجاع واجهة تحكم معيارية للدمج البرمجي مع أدوات الجدولة والنقل الأخرى
    return {
      setBaselineCost: function (newCost) {
        if (Number.isFinite(newCost) && newCost > 0) {
          costAEl.value = String(Number(newCost.toFixed(2)));
          updateTradeoffCalc();
        }
      },
      setDistanceKm: function (newDist) {
        if (Number.isFinite(newDist) && newDist >= 0) {
          distanceEl.value = String(newDist);
          updateCarbonCalc();
        }
      },
      getAuditState: function () {
        var carbonOn = toggleCarbonEl.checked;
        var tradeoffOn = toggleTradeoffEl.checked;

        var d = parseStrict(distanceEl.value);
        var f = parseStrict(factorEl.value);
        var carbonValid = d !== null && d >= 0 && f !== null && f >= 0;
        var totalCo2 = carbonValid ? computeTransportEmissions(d, f) : null;

        var cA = parseStrict(costAEl.value);
        var eA = parseStrict(co2AEl.value);
        var incPct = parseStrict(costIncPctEl.value);
        var decPct = parseStrict(co2DecPctEl.value);
        var tradeoffValid =
          cA !== null && cA > 0 &&
          eA !== null && eA > 0 &&
          incPct !== null && incPct >= 0 &&
          decPct !== null && decPct >= 0 && decPct <= 100;

        var cB = tradeoffValid ? cA * (1 + incPct / 100) : null;
        var eB = tradeoffValid ? eA * (1 - decPct / 100) : null;
        var tr = tradeoffValid ? computeTradeoffComparison(cA, eA, cB, eB) : null;

        var isValid = (carbonOn || tradeoffOn) &&
          (!carbonOn || (carbonValid && totalCo2 !== null)) &&
          (!tradeoffOn || (tradeoffValid && tr !== null));

        var mandatoryValues = [];
        var inputs = [];
        var equations = [];
        var results = [];

        if (carbonOn) {
          mandatoryValues.push(distanceEl.value, factorEl.value);
          var preset = VEHICLE_PRESETS[vehicleEl.value];
          inputs.push(
            { label: 'المسافة الإجمالية (كم)', value: distanceEl.value },
            { label: 'نوع المركبة', value: preset ? preset.label : vehicleEl.value },
            { label: 'عامل الانبعاث (kg CO₂/km)', value: factorEl.value }
          );
          equations.push({
            name: 'بصمة الكربون للنقل (CO₂ Emissions)',
            formula: 'Total CO₂ (kg) = Distance (km) × Emission Factor (kg CO₂/km)'
          });
          if (totalCo2 !== null) {
            results.push(
              { label: 'إجمالي انبعاثات ثاني أكسيد الكربون', value: totalCo2.toFixed(2) + ' kg CO₂' },
              { label: 'المكافئ بالطن الكربوني', value: (totalCo2 / 1000).toFixed(4) + ' tCO₂' }
            );
          }
        }

        if (tradeoffOn) {
          mandatoryValues.push(costAEl.value, co2AEl.value, costIncPctEl.value, co2DecPctEl.value);
          inputs.push(
            { label: 'تكلفة الخيار أ (الأساسي)', value: costAEl.value },
            { label: 'انبعاثات الخيار أ (kg CO₂)', value: co2AEl.value },
            { label: 'نسبة زيادة تكلفة الخيار ب (%)', value: costIncPctEl.value + '%' },
            { label: 'نسبة خفض انبعاثات الخيار ب (%)', value: co2DecPctEl.value + '%' }
          );
          equations.push({
            name: 'مفاضلة التكلفة مقابل الاستدامة (Cost-Abatement Trade-off)',
            formula: 'Cost_B = Cost_A × (1 + Y%/100), CO2_B = CO2_A × (1 - X%/100), Abatement = (Cost_B - Cost_A) / (CO2_A - CO2_B)'
          });
          if (tr && cB !== null && eB !== null) {
            results.push(
              { label: 'تكلفة الخيار ب (الأخضر)', value: cB.toFixed(2) },
              { label: 'انبعاثات الخيار ب (الأخضر)', value: eB.toFixed(2) + ' kg CO₂' },
              {
                label: 'تكلفة إزالة الكربون',
                value: tr.abatementCostPerKg !== null ? tr.abatementCostPerKg.toFixed(2) + ' / kg CO₂' : '—'
              }
            );
          }
        }

        var interpretation = tradeoffOn && tr
          ? recTextEl.textContent
          : totalCo2 !== null
          ? 'يبلغ إجمالي الانبعاثات الكربونية للرحلة ' + totalCo2.toFixed(2) + ' كجم CO₂ (ما يعادل ' + (totalCo2 / 1000).toFixed(4) + ' طن كربوني).'
          : 'النتائج مدققة.';

        return {
          isValid: isValid,
          mandatoryValues: mandatoryValues,
          inputs: inputs,
          equations: equations,
          results: results,
          interpretation: interpretation
        };
      }
    };
  }

  globalScope.GreenIEModule = {
    VEHICLE_PRESETS: VEHICLE_PRESETS,
    mount: mount,
    computeTransportEmissions: computeTransportEmissions,
    computeTradeoffComparison: computeTradeoffComparison
  };
})(window);
