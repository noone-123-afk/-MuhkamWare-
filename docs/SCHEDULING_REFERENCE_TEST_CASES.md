# MuhkamWare Production & Shift Scheduling — Reference Test Cases (`docs/SCHEDULING_REFERENCE_TEST_CASES.md`)

> **Benchmark Validation & Verification (V&V) Reference Suite**  
> All numerical expectations are verified at 4-decimal precision (`Decimal.js`, 20 significant digits, `ROUND_HALF_UP`) and automatically asserted in `src/utils/__tests__/schedulingEngine.test.ts`, `src/utils/__tests__/schedulingService.test.ts`, and `src/utils/__tests__/schedulingUiSuite.test.ts`.

---

## Table of Contents

1. [Test Case 1: Standard Production Shift Capacity & Takt Analysis](#test-case-1-standard-production-shift-capacity--takt-analysis)
2. [Test Case 2: Comprehensive Shop-Floor OEE & Quality Loss Evaluation](#test-case-2-comprehensive-shop-floor-oee--quality-loss-evaluation)
3. [Test Case 3: Edge & Intentional Capacity Failure (`CHK-SCH-02` Critical Halt)](#test-case-3-edge--intentional-capacity-failure-chk-sch-02-critical-halt)
4. [Step 1 Case Study Parity (2-Machine OEE + 3-Station Internal Transport)](#step-1-case-study-parity)
5. [Summary Verification Matrix](#summary-verification-matrix)

---

## Test Case 1: Standard Production Shift Capacity & Takt Analysis

### Metadata
- **Arabic Title:** حالة 1: الوردية الإنتاجية القياسية (8 ساعات)
- **English Title:** Case 1: Standard 8-Hour Production Shift Capacity & Utilization
- **Academic Reference:** Heizer, J., Render, B., & Munson, C. *Operations Management* (13th ed.), Ch. 7S (Effective Capacity & Utilization).

### Input JSON

```json
{
  "shiftDuration": 480,
  "timeUnit": "min",
  "demand": 100,
  "setupTime": 30,
  "cycleTime": 4,
  "idealCycleTime": 4,
  "currency": "USD"
}
```

### Step-by-Step Manual Mathematical Solution

1. **Net Available Production Time ($T_{\text{net}}$):**
   $$T_{\text{net}} = T_{\text{shift}} - T_{\text{setup}} = 480 - 30 = 450.0000\;\text{min}$$
2. **Required Cycle / Takt Time ($\text{CT}_{\text{req}}$):**
   $$\text{CT}_{\text{req}} = \frac{T_{\text{net}}}{D} = \frac{450}{100} = 4.5000\;\text{min/unit}$$
3. **Effective Shift Capacity ($C_{\text{eff}}$ & Whole Deliverable Units):**
   $$C_{\text{eff}} = \frac{T_{\text{net}}}{t_{\text{cycle}}} = \frac{450}{4} = 112.5000\;\text{units}, \qquad C_{\text{whole}} = \lfloor 112.5000 \rfloor = 112\;\text{units}$$
4. **Required Run Time, Total Shift Time & Slack:**
   $$T_{\text{run}} = 100 \times 4 = 400.0000\;\text{min}, \qquad T_{\text{total}} = 30 + 400 = 430.0000\;\text{min}, \qquad T_{\text{slack}} = 480 - 430 = 50.0000\;\text{min}$$
5. **Utilization Rates:**
   - **Net Productive Capacity Utilization ($U_{\text{eff}}$):**
     $$U_{\text{eff}} = \left(\frac{400}{450}\right) \times 100\% = 88.8889\%$$
   - **Total Shift Time Occupancy ($U_{\text{shift}}$):**
     $$U_{\text{shift}} = \left(\frac{430}{480}\right) \times 100\% = 89.5833\%$$
   - **Setup Overhead Ratio:**
     $$\text{Setup Ratio} = \left(\frac{30}{480}\right) \times 100\% = 6.25\% \le 25\% \quad (\text{CHK-SCH-05 PASS})$$

### Expected Service Outputs (4 Decimal Places)

```json
{
  "status": "ok",
  "summary4Decimals": {
    "netAvailableTimeMin": "450.0000",
    "taktTimeMinPerUnit": "4.5000",
    "effectiveCapacityUnits": "112.5000",
    "utilizationPercent": "88.8889",
    "oeePercent": null,
    "transportCost": null
  },
  "wholeUnitsCapacity": 112,
  "shiftTimeUtilizationPercent": 89.5833,
  "slackTimeMin": 50
}
```

---

## Test Case 2: Comprehensive Shop-Floor OEE & Quality Loss Evaluation

### Metadata
- **Arabic Title:** حالة 2: حساب الفعالية الشاملة للمعدات (`OEE`) وخسائر التوقف والجودة
- **English Title:** Case 2: Comprehensive Shop-Floor OEE (`A × P × Q`) Benchmark
- **Academic Reference:** Nakajima, S. (1988). *Introduction to TPM* & ISO 22400-2:2014 (OEE Pillar Formulation).

### Input JSON

```json
{
  "shiftDuration": 400,
  "demand": 300,
  "setupTime": 0,
  "downtime": 40,
  "cycleTime": 1,
  "idealCycleTime": 1,
  "totalProduced": 300,
  "idealOutputInAvailableTime": 360,
  "defectiveUnits": 15,
  "currency": "USD"
}
```

### Step-by-Step Manual Mathematical Solution

1. **Net Run Time & Availability ($A$):**
   $$T_{\text{run}} = T_{\text{planned}} - T_{\text{down}} = 400 - 40 = 360\;\text{min}$$
   $$A = \frac{360}{400} = 0.900000 \quad (90.0000\%)$$
2. **Performance Efficiency ($P$):**
   $$P = \frac{Q_{\text{actual}}}{Q_{\text{ideal}}} = \frac{300}{360} = \frac{5}{6} \approx 0.833333 \quad (83.3333\%)$$
3. **Quality Rate ($Q$):**
   $$Q = \frac{Q_{\text{actual}} - Q_{\text{def}}}{Q_{\text{actual}}} = \frac{300 - 15}{300} = \frac{285}{300} = 0.950000 \quad (95.0000\%)$$
4. **Overall Equipment Effectiveness ($\text{OEE}$):**
   $$\text{OEE} = A \times P \times Q = \frac{9}{10} \times \frac{5}{6} \times \frac{19}{20} = \frac{57}{80} = 0.712500 \quad (71.2500\%)$$
   > **Precision Note:** `schedulingEngine.ts` retains full rational fraction arithmetic inside `Decimal.js` (`360/400 * 300/360 * 285/300`) until final output rounding, avoiding premature truncation drift (`0.90 * 0.8333 * 0.95 = 71.2472%`).

### Expected Service Outputs (4 Decimal Places)

```json
{
  "status": "ok",
  "oee": {
    "availabilityPercent": 90,
    "performancePercent": 83.3333,
    "qualityPercent": 95,
    "oeePercent": 71.25,
    "oeePercentFixed4": "71.2500",
    "oeeRatioFixed4": "0.7125"
  },
  "chkPreCanProceed": true,
  "chkPostCanProceed": true
}
```

---

## Test Case 3: Edge & Intentional Capacity Failure (`CHK-SCH-02` Critical Halt)

### Metadata
- **Arabic Title:** حالة 3 (حدّية / فشل مقصود): تجاوز السعة الزمنية للوردية (`CHK-SCH-02`)
- **English Title:** Case 3 (Boundary Failure): Impossible Shift Time Budget Halted at `CHK-SCH-02`
- **Purpose:** Verify that `validationMiddleware` detects physically impossible workloads before invoking the engine and immediately halts calculation (`status: 'validation_failed'`).

### Input JSON

```json
{
  "shiftDuration": 240,
  "setupTime": 200,
  "cycleTime": 5,
  "idealCycleTime": 5,
  "demand": 50
}
```

### Step-by-Step Verification Analysis

1. **Required Run Time ($T_{\text{run}}$):**
   $$T_{\text{run}} = D \times t_{\text{cycle}} = 50 \times 5 = 250\;\text{min}$$
2. **Total Shift Budget Needed ($T_{\text{total}}$):**
   $$T_{\text{total}} = T_{\text{setup}} + T_{\text{run}} = 200 + 250 = 450\;\text{min} > 240\;\text{min}$$
   Even ignoring setup entirely ($250 > 240$), the shift cannot physically complete 50 units.
3. **Triggered CHK Rules:**
   - **Critical Failure (`CHK-SCH-02`):** Total required time (`450 min`) exceeds shift duration (`240 min`) — **Execution Halted (`canProceed: false`)**.
   - **Warning (`CHK-SCH-05`):** Setup overhead consumes `200 / 240 = 83.33% > 25%`.
   - **Warning (`CHK-SCH-04`):** Planned utilization `(250 + 200) / 240 = 187.50% > 100%`.

### Expected Service Response

```json
{
  "success": false,
  "status": "validation_failed",
  "results": null,
  "chkPostReport": null,
  "chkPreReport": {
    "isValid": false,
    "canProceed": false,
    "criticalErrorCodes": ["CHK-SCH-02"],
    "warningCodes": ["CHK-SCH-04", "CHK-SCH-05"]
  }
}
```

---

## Step 1 Case Study Parity

Automated verification in `schedulingEngine.test.ts` additionally locks exact numerical parity with the Step 1 Industrial Engineering Case Studies:

| Case Study Target | Parameters | Verified Result |
|---|---|---|
| **Machine M1 (`OEE` with Setup)** | $T_{\text{plan}}=480,\; T_{\text{setup}}=30,\; T_{\text{down}}=18,\; t_{\text{ideal}}=3.0,\; Q=120,\; Q_{\text{def}}=6$ | `A = 90.00%`, `P = 83.3333%`, `Q = 95.00%`, **`OEE = 71.2500%`** |
| **Machine M2 (`OEE` with Setup)** | $T_{\text{plan}}=480,\; T_{\text{setup}}=30,\; T_{\text{down}}=50,\; t_{\text{ideal}}=2.5,\; Q=125,\; Q_{\text{def}}=5$ | `A = 83.3333%`, `P = 78.1250%`, `Q = 96.00%`, **`OEE = 62.5000%`** |
| **3-Station Internal Transport** | Leg 1 (`W1→W2`, 120m, 300u, cap 25) + Leg 2 (`W2→W3`, 180m, 240u, cap 20), $v=60\text{ m/min}$, $f=1.15$, `$25/hr + $0.50/km` | `Total Time = 220.8 min`, `Total Distance = 7,200 m`, **`Cost = $95.60`** |

---

## Summary Verification Matrix

| Metric | Reference Case 1 | Reference Case 2 | Reference Case 3 |
|---|---|---|---|
| **Shift Duration ($T_{\text{shift}}$)** | `480.0000 min` | `400.0000 min` | `240.0000 min` |
| **Net Available Time ($T_{\text{net}}$)** | `450.0000 min` | `400.0000 min` | — (`Halted`) |
| **Cycle / Takt Time** | `4.5000 min/u` | `1.3333 min/u` | — |
| **Effective Capacity** | `112.5000 u` (`112`) | `400.0000 u` (`400`) | — |
| **Capacity Utilization** | `88.8889%` | `75.0000%` | `187.50%` (Rejected) |
| **OEE** | `N/A` | **`71.2500%`** (`A=90%, P=83.3333%, Q=95%`) | `N/A` |
| **CHK Gate Status** | `12 / 12 PASS` | `12 / 12 PASS` | **`CHK-SCH-02 FAIL (Halted)`** |
