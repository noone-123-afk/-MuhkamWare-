import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import ExcelJS from 'exceljs';
import { evaluateBreakEvenAnalysis } from '../breakEvenEngine';
import { evaluateTimeStudy } from '../timeStudyEngine';
import { buildIETemplateWorkbook } from '../ieTemplatesExcel';
import { IE_EXCEL_TEMPLATES } from '../../data/ieExtras';
import {
  ACADEMY_BRANCHES,
  ACADEMY_PILLARS,
  getAllAcademySubSpecialties,
} from '../../data/academyData';

describe('Break-Even & CVP Engine (Phase 1)', () => {
  it('computes exact BEP units, revenue, operating profit, MOS%, and target units', () => {
    const res = evaluateBreakEvenAnalysis({
      fixedCosts: 40000,
      variableCostPerUnit: 30,
      sellingPricePerUnit: 50,
      expectedUnits: 3200,
      targetProfit: 20000,
    });

    assert.equal(res.success, true);
    assert.ok(res.results);
    assert.equal(res.results.unitContributionMargin, 20);
    assert.equal(res.results.contributionMarginPercent, 40);
    assert.equal(res.results.breakEvenUnits, 2000);
    assert.equal(res.results.breakEvenRevenue, 100000);
    assert.equal(res.results.operatingProfitAtExpected, 24000);
    assert.equal(res.results.marginOfSafetyUnits, 1200);
    assert.equal(res.results.marginOfSafetyPercent, 37.5);
    assert.equal(res.results.unitsForTargetProfit, 3000);
    assert.equal(res.chkReport.allPassed, true);
  });

  it('blocks break-even calculation when Selling Price <= Variable Cost (CHK-BE-02)', () => {
    const res = evaluateBreakEvenAnalysis({
      fixedCosts: 25000,
      variableCostPerUnit: 60,
      sellingPricePerUnit: 55,
      expectedUnits: 1000,
    });

    assert.equal(res.success, false);
    assert.equal(res.results, null);
    const be02 = res.chkReport.rules.find((r) => r.id === 'CHK-BE-02');
    assert.equal(be02?.status, 'fail');
  });

  it('emits CHK-BE-04 warning when Margin of Safety drops below 15%', () => {
    const res = evaluateBreakEvenAnalysis({
      fixedCosts: 40000,
      variableCostPerUnit: 30,
      sellingPricePerUnit: 50,
      expectedUnits: 2100, // BEP = 2000 -> MOS = 4.76% < 15%
    });

    assert.equal(res.success, true);
    assert.ok(res.results);
    const be04 = res.chkReport.rules.find((r) => r.id === 'CHK-BE-04');
    assert.equal(be04?.status, 'fail');
    assert.equal(be04?.priority, 'Warning');
  });
});

describe('Time & Motion Study Engine (Phase 1)', () => {
  it('calculates additive Observed, Normal, and Standard Time + output rates', () => {
    const res = evaluateTimeStudy({
      observedCyclesSec: [24, 25, 23, 26, 24],
      performanceRatingPct: 105,
      personalAllowancePct: 5,
      fatigueAllowancePct: 4,
      delayAllowancePct: 3,
      allowanceMethod: 'additive',
      shiftDurationMin: 480,
    });

    assert.equal(res.success, true);
    assert.ok(res.results);
    assert.equal(res.results.meanObservedSec, 24.4);
    assert.equal(res.results.normalTimeSec, 25.62);
    // 25.62 * 1.12 = 28.6944
    assert.ok(Math.abs(res.results.standardTimeSec - 28.694) < 0.01);
    assert.equal(res.results.sampleAdequate, true);
    assert.equal(res.chkReport.allPassed, true);
  });

  it('supports ILO allowance formula ST = NT / (1 - A)', () => {
    const res = evaluateTimeStudy({
      observedCyclesSec: [20, 20, 20],
      performanceRatingPct: 100,
      personalAllowancePct: 10,
      fatigueAllowancePct: 5,
      delayAllowancePct: 5, // Total = 20%
      allowanceMethod: 'ilo',
      shiftDurationMin: 480,
    });

    assert.equal(res.success, true);
    assert.ok(res.results);
    // NT = 20, ST = 20 / 0.80 = 25.0
    assert.equal(res.results.normalTimeSec, 20);
    assert.equal(res.results.standardTimeSec, 25);
    assert.equal(res.results.standardUnitsPerHour, 144);
  });

  it('detects >±35% outlier cycle and flags inadequate sample size', () => {
    const res = evaluateTimeStudy({
      observedCyclesSec: [20, 21, 52, 20],
      performanceRatingPct: 100,
      personalAllowancePct: 5,
      fatigueAllowancePct: 4,
      delayAllowancePct: 3,
    });

    assert.equal(res.success, true);
    assert.ok(res.results);
    assert.ok(res.results.outlierCycleIndices.includes(3));
    assert.equal(res.results.sampleAdequate, false);
    const tm04 = res.chkReport.rules.find((r) => r.id === 'CHK-TM-04');
    const tm05 = res.chkReport.rules.find((r) => r.id === 'CHK-TM-05');
    assert.equal(tm04?.status, 'fail');
    assert.equal(tm05?.status, 'fail');
  });

  it('rejects non-positive cycles or invalid ratings', () => {
    const res = evaluateTimeStudy({
      observedCyclesSec: [12, 0, 14],
      performanceRatingPct: 250,
      personalAllowancePct: 5,
      fatigueAllowancePct: 5,
      delayAllowancePct: 5,
    });

    assert.equal(res.success, false);
    assert.equal(res.results, null);
  });
});

describe('Protected Excel Templates (.xlsx Sheet Protection)', () => {
  it('applies sheetProtection while unlocking only input cells on Break-Even, Time Study & EOQ', async () => {
    const targetIds = ['breakeven-cvp', 'work-study-standard-time', 'eoq-rop-safety'];

    for (const id of targetIds) {
      const spec = IE_EXCEL_TEMPLATES.find((t) => t.id === id);
      assert.ok(spec, `Expected template spec ${id} in IE_EXCEL_TEMPLATES`);

      const bytes = await buildIETemplateWorkbook(spec, 'ar');
      assert.equal(bytes[0], 0x50); // 'P'
      assert.equal(bytes[1], 0x4b); // 'K'

      const wb = new ExcelJS.Workbook();
      await wb.xlsx.load(bytes.buffer as ArrayBuffer);

      assert.equal(wb.worksheets.length, 3, `Expected 3 worksheets in ${id}`);
      for (const ws of wb.worksheets) {
        const sp = (ws as unknown as { sheetProtection?: { sheet?: boolean } })
          .sheetProtection;
        assert.ok(sp && sp.sheet === true, `Expected worksheet ${ws.name} in ${id} to be protected`);
      }

      const modelSheet = wb.worksheets[1];
      let unlockedCount = 0;
      let lockedFormulaCount = 0;
      modelSheet.eachRow((row) => {
        row.eachCell((cell) => {
          if (cell.protection?.locked === false) unlockedCount += 1;
          if (cell.formula && cell.protection?.locked !== false) {
            lockedFormulaCount += 1;
          }
        });
      });

      assert.ok(unlockedCount >= 4, `Expected editable unlocked input cells in ${id}`);
      assert.ok(lockedFormulaCount >= 3, `Expected protected formula cells in ${id}`);
    }
  });
});

describe('MuhkamWare 9-Branch Digital Academy Data Integrity', () => {
  it('enforces 2 pillars, 9 branches, 24 sub-specialties, valid Excel IDs, and 5-question quizzes', () => {
    assert.equal(ACADEMY_PILLARS.length, 2);
    assert.equal(ACADEMY_BRANCHES.length, 9);

    const subs = getAllAcademySubSpecialties();
    assert.equal(subs.length, 24);

    const templateIds = new Set(IE_EXCEL_TEMPLATES.map((t) => t.id));

    for (const sub of subs) {
      assert.ok(sub.intro.whatIsAr.length > 10);
      assert.ok(sub.intro.whyImportantEn.length > 10);
      assert.ok(sub.concepts.length >= 2, `Missing concepts in ${sub.slug}`);
      assert.ok(
        templateIds.has(sub.tools.excelTemplateId),
        `Invalid Excel templateId "${sub.tools.excelTemplateId}" on ${sub.slug}`
      );
      assert.ok(sub.caseStudy.impactMetricAr.length > 5);
      assert.ok(sub.learningPath.length >= 2, `Missing learning path in ${sub.slug}`);
      assert.equal(
        sub.quiz.length,
        5,
        `Expected strictly 5 quiz questions on ${sub.slug}, got ${sub.quiz.length}`
      );
      for (const q of sub.quiz) {
        assert.equal(q.optionsAr.length, q.optionsEn.length);
        assert.ok(q.correctIndex >= 0 && q.correctIndex < q.optionsAr.length);
      }
    }
  });
});
