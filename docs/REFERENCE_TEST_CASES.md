# MuhkamWare — Reference Test Cases (حالات الاختبار المرجعية)

> **Benchmark Validation & Verification (V&V) Reference Suite**  
> All numerical expectations are verified at 4-decimal precision (`Decimal.js`, 20 significant digits, `ROUND_HALF_UP`) and covered by automated unit tests in `src/utils/__tests__/decisionTreeEngine.test.ts`, `src/utils/__tests__/decisionTreeService.test.ts`, and `src/utils/__tests__/decisionTreeUiSuite.test.ts`.  
> **Production & Shift Scheduling Benchmarks:** See [`docs/SCHEDULING_REFERENCE_TEST_CASES.md`](./SCHEDULING_REFERENCE_TEST_CASES.md).

---

## Table of Contents

1. [Test Case 1: Standard Manufacturing Investment Decision (3×3)](#test-case-1-standard-manufacturing-investment-decision-33)
2. [Test Case 2: Renewable Energy Source Selection (4×3)](#test-case-2-renewable-energy-source-selection-43)
3. [Test Case 3: Edge & Deterministic Boundary Case ($P \in \{0, 1\}$, $C_{\text{study}} = 0$, $\text{EVPI} = 0$)](#test-case-3-edge--deterministic-boundary-case)
4. [Summary Verification Matrix](#summary-verification-matrix)

---

## Test Case 1: Standard Manufacturing Investment Decision (3×3)

### Metadata & Academic Reference
- **Arabic Title:** حالة 1: قرار استثمار في خط إنتاج
- **English Title:** Case 1: Production Line Expansion Investment Decision
- **Academic Reference:** Heizer, J., Render, B., & Munson, C. *Operations Management: Sustainability and Supply Chain Management* (13th ed.), Chapter 5 / Decision Theory Module.
- **Matrix Dimensions:** $m = 3$ alternatives $\times$ $n = 3$ states of nature.

### Input JSON (`state-by-alt` Orientation)

```json
{
  "decisionLabel": "قرار استثمار في خط إنتاج",
  "numAlternatives": 3,
  "numStates": 3,
  "probabilities": [0.3, 0.5, 0.2],
  "stateNames": ["رواج قوي", "رواج معتدل", "ركود"],
  "alternativeNames": ["توسيع المصنع", "إنشاء خط جديد", "عدم التوسع"],
  "payoffOrientation": "state-by-alt",
  "payoffMatrix": [
    [500000, 400000, 300000],
    [200000, 300000, 250000],
    [-100000, 0, 50000]
  ],
  "currencies": ["USD"],
  "currency": "USD",
  "studyCost": 50000
}
```

### Step-by-Step Manual Mathematical Solution

1. **Expected Monetary Value ($\text{EMV}_j = \sum_{i=1}^{3} P_i \cdot V_{ij}$):**
   - **Alternative 1 (`توسيع المصنع`):**
     $$\text{EMV}_1 = 0.3(500{,}000) + 0.5(200{,}000) + 0.2(-100{,}000) = 150{,}000 + 100{,}000 - 20{,}000 = 230{,}000.0000$$
   - **Alternative 2 (`إنشاء خط جديد`):**
     $$\text{EMV}_2 = 0.3(400{,}000) + 0.5(300{,}000) + 0.2(0) = 120{,}000 + 150{,}000 + 0 = 270{,}000.0000$$
   - **Alternative 3 (`عدم التوسع`):**
     $$\text{EMV}_3 = 0.3(300{,}000) + 0.5(250{,}000) + 0.2(50{,}000) = 90{,}000 + 125{,}000 + 10{,}000 = 225{,}000.0000$$
2. **Optimal Expected Value ($\text{EMV}^*$):**
   $$\text{EMV}^* = \max(230{,}000, 270{,}000, 225{,}000) = 270{,}000.0000 \quad (\text{Alternative 2: إنشاء خط جديد})$$
3. **Expected Payoff with Perfect Information ($\text{EPPI}$):**
   $$\text{EPPI} = 0.3 \max(500\text{k}, 400\text{k}, 300\text{k}) + 0.5 \max(200\text{k}, 300\text{k}, 250\text{k}) + 0.2 \max(-100\text{k}, 0, 50\text{k})$$
   $$\text{EPPI} = 0.3(500{,}000) + 0.5(300{,}000) + 0.2(50{,}000) = 150{,}000 + 150{,}000 + 10{,}000 = 310{,}000.0000$$
4. **Expected Value of Perfect Information ($\text{EVPI}$):**
   $$\text{EVPI} = \text{EPPI} - \text{EMV}^* = 310{,}000.0000 - 270{,}000.0000 = 40{,}000.0000$$
5. **Net Expected Value ($\text{Net EMV}$) & Study Feasibility:**
   $$\text{Net EMV} = \text{EMV}^* - C_{\text{study}} = 270{,}000.0000 - 50{,}000.0000 = 220{,}000.0000$$
   Since $C_{\text{study}} = 50{,}000 > \text{EVPI} = 40{,}000$, **do not purchase the study** (`reject_study`).

### Expected Service Outputs (4 Decimal Places)

```json
{
  "emv": ["230000.0000", "270000.0000", "225000.0000"],
  "emvStar": "270000.0000",
  "optimalIndex": 1,
  "optimalAlternative": "إنشاء خط جديد",
  "eppi": "310000.0000",
  "evpi": "40000.0000",
  "netEMV": "220000.0000",
  "studyVerdict": "reject_study"
}
```

### Expected CHK Results (`CHK-01` .. `CHK-07`)

| Code | Rule | Priority | Status | Measured Value |
| :--- | :--- | :--- | :--- | :--- |
| **CHK-01** | Probability Sum ($\sum P_i = 1.0$) | Critical | `pass` | `ΣP = 1.0000` |
| **CHK-02** | Probability Bounds ($0 \le P_i \le 1$) | Critical | `pass` | `3/3 in [0, 1]` |
| **CHK-03** | Alternatives & States Count ($m, n \ge 2$) | Critical | `pass` | `m = 3 · n = 3` |
| **CHK-04** | Payoff Matrix Completeness | Critical | `pass` | `9/9 complete` |
| **CHK-05** | Unified Currency Consistency | Warning | `pass` | `Unit: USD` |
| **CHK-06** | Cost Non-Negativity ($C_{\text{study}} \ge 0$) | Critical | `pass` | `C_study = 50,000` |
| **CHK-07** | EVPI Sanity ($\text{EVPI} \ge 0$) | Warning | `pass` *(Economic Alert: $C_{\text{study}} > \text{EVPI}$)* | `EVPI = 40,000` |

---

## Test Case 2: Renewable Energy Source Selection (4×3)

### Metadata & Academic Reference
- **Arabic Title:** حالة 2: اختيار مصدر الطاقة المتجددة
- **English Title:** Case 2: Renewable Energy Source Selection Under Weather Uncertainty
- **Academic Reference:** Adapted from *Renewable Energy Decision Analysis* (2024) & Render, B., Stair, R. M., & Hanna, M. E. *Quantitative Analysis for Management* (13th ed.), Ch. 3.
- **Matrix Dimensions:** $m = 3$ alternatives $\times$ $n = 4$ states of nature.

### Input JSON (`state-by-alt` Orientation)

```json
{
  "decisionLabel": "اختيار مصدر الطاقة المتجددة",
  "numAlternatives": 3,
  "numStates": 4,
  "probabilities": [0.4, 0.3, 0.2, 0.1],
  "stateNames": ["شمس مشرقة", "شمس جزئية", "غائم", "عاصف"],
  "alternativeNames": ["محطة شمسية", "محطة رياح", "نظام هجين"],
  "payoffOrientation": "state-by-alt",
  "payoffMatrix": [
    [800000, 300000, 600000],
    [500000, 400000, 550000],
    [200000, 600000, 500000],
    [-50000, 700000, 400000]
  ],
  "currencies": ["USD"],
  "currency": "USD",
  "studyCost": 75000
}
```

### Step-by-Step Manual Mathematical Solution

1. **Expected Monetary Value ($\text{EMV}_j = \sum_{i=1}^{4} P_i \cdot V_{ij}$):**
   - **Alternative 1 (`محطة شمسية`):**
     $$\text{EMV}_1 = 0.4(800\text{k}) + 0.3(500\text{k}) + 0.2(200\text{k}) + 0.1(-50\text{k}) = 320\text{k} + 150\text{k} + 40\text{k} - 5\text{k} = 505{,}000.0000$$
   - **Alternative 2 (`محطة رياح`):**
     $$\text{EMV}_2 = 0.4(300\text{k}) + 0.3(400\text{k}) + 0.2(600\text{k}) + 0.1(700\text{k}) = 120\text{k} + 120\text{k} + 120\text{k} + 70\text{k} = 430{,}000.0000$$
   - **Alternative 3 (`نظام هجين`):**
     $$\text{EMV}_3 = 0.4(600\text{k}) + 0.3(550\text{k}) + 0.2(500\text{k}) + 0.1(400\text{k}) = 240\text{k} + 165\text{k} + 100\text{k} + 40\text{k} = 545{,}000.0000$$
2. **Optimal Expected Value ($\text{EMV}^*$):**
   $$\text{EMV}^* = \max(505{,}000, 430{,}000, 545{,}000) = 545{,}000.0000 \quad (\text{Alternative 3: نظام هجين})$$
3. **Expected Payoff with Perfect Information ($\text{EPPI}$):**
   $$\text{EPPI} = 0.4(800\text{k}) + 0.3(550\text{k}) + 0.2(600\text{k}) + 0.1(700\text{k}) = 320\text{k} + 165\text{k} + 120\text{k} + 70\text{k} = 675{,}000.0000$$
4. **Expected Value of Perfect Information ($\text{EVPI}$):**
   $$\text{EVPI} = 675{,}000.0000 - 545{,}000.0000 = 130{,}000.0000$$
5. **Net Expected Value ($\text{Net EMV}$) & Study Feasibility:**
   $$\text{Net EMV} = 545{,}000.0000 - 75{,}000.0000 = 470{,}000.0000$$
   Since $C_{\text{study}} = 75{,}000 \le \text{EVPI} = 130{,}000$, **the study is economically justified** (`buy_study`), saving up to $55{,}000.0000$ in upper-bound information value.

### Expected Service Outputs (4 Decimal Places)

```json
{
  "emv": ["505000.0000", "430000.0000", "545000.0000"],
  "emvStar": "545000.0000",
  "optimalIndex": 2,
  "optimalAlternative": "نظام هجين",
  "eppi": "675000.0000",
  "evpi": "130000.0000",
  "netEMV": "470000.0000",
  "studyVerdict": "buy_study"
}
```

### Expected CHK Results (`CHK-01` .. `CHK-07`)

| Code | Rule | Priority | Status | Measured Value |
| :--- | :--- | :--- | :--- | :--- |
| **CHK-01** | Probability Sum ($\sum P_i = 1.0$) | Critical | `pass` | `ΣP = 1.0000` |
| **CHK-02** | Probability Bounds ($0 \le P_i \le 1$) | Critical | `pass` | `4/4 in [0, 1]` |
| **CHK-03** | Alternatives & States Count ($m, n \ge 2$) | Critical | `pass` | `m = 3 · n = 4` |
| **CHK-04** | Payoff Matrix Completeness | Critical | `pass` | `12/12 complete` |
| **CHK-05** | Unified Currency Consistency | Warning | `pass` | `Unit: USD` |
| **CHK-06** | Cost Non-Negativity ($C_{\text{study}} \ge 0$) | Critical | `pass` | `C_study = 75,000` |
| **CHK-07** | EVPI Sanity ($\text{EVPI} \ge 0$) | Warning | `pass` | `EVPI = 130,000` |

---

## Test Case 3: Edge & Deterministic Boundary Case

### Metadata & Academic Reference
- **Arabic Title:** حالة 3 (حدّية): يقين تام ($P \in \{0, 1\}$) وتكلفة دراسة صفرية ($\text{EVPI} = 0$)
- **English Title:** Case 3 (Boundary): Deterministic State Certainty ($P_1 = 1.0, P_2 = 0.0$), Zero Study Cost, and Zero EVPI
- **Academic Reference:** Raiffa, H. (1968). *Decision Analysis: Introductory Lectures on Choices under Uncertainty*, Ch. 2 (Information Value Under Certainty); ISO 31000 boundary testing.
- **Purpose:** Verify degenerate boundary stability when one state carries 100% probability ($P_1 = 1.0$), the other carries 0% ($P_2 = 0.0$), $C_{\text{study}} = 0$, and zero uncertainty forces $\text{EVPI} = 0$ without floating-point negative `-0.0000` drift.

### Input JSON (`alt-by-state` Standard Orientation)

```json
{
  "decisionLabel": "حالة حدية: يقين تام وتكلفة دراسة صفرية",
  "numAlternatives": 2,
  "numStates": 2,
  "probabilities": [1.0, 0.0],
  "stateNames": ["نمو مؤكد", "انكماش صفري الاحتمال"],
  "alternativeNames": ["الخيار القياسي", "الخيار التحوطي"],
  "payoffMatrix": [
    [450000, 120000],
    [320000, 320000]
  ],
  "currencies": ["USD"],
  "currency": "USD",
  "studyCost": 0
}
```

### Step-by-Step Manual Mathematical Solution

1. **Expected Monetary Value ($\text{EMV}_j$):**
   - **Alternative 1 (`الخيار القياسي`):**
     $$\text{EMV}_1 = 1.0(450{,}000) + 0.0(120{,}000) = 450{,}000.0000$$
   - **Alternative 2 (`الخيار التحوطي`):**
     $$\text{EMV}_2 = 1.0(320{,}000) + 0.0(320{,}000) = 320{,}000.0000$$
2. **Optimal Expected Value ($\text{EMV}^*$):**
   $$\text{EMV}^* = \max(450{,}000, 320{,}000) = 450{,}000.0000 \quad (\text{Alternative 1: الخيار القياسي})$$
3. **Expected Payoff with Perfect Information ($\text{EPPI}$):**
   $$\text{EPPI} = 1.0 \max(450{,}000, 320{,}000) + 0.0 \max(120{,}000, 320{,}000) = 450{,}000.0000 + 0 = 450{,}000.0000$$
4. **Expected Value of Perfect Information ($\text{EVPI}$):**
   $$\text{EVPI} = \text{EPPI} - \text{EMV}^* = 450{,}000.0000 - 450{,}000.0000 = 0.0000$$
5. **Net Expected Value ($\text{Net EMV}$) & Study Feasibility:**
   $$\text{Net EMV} = 450{,}000.0000 - 0.0000 = 450{,}000.0000$$
   With $\text{EVPI} = 0$ and $C_{\text{study}} = 0$, the outcome is already fully deterministic (`no_study`).

### Expected Service Outputs (4 Decimal Places)

```json
{
  "emv": ["450000.0000", "320000.0000"],
  "emvStar": "450000.0000",
  "optimalIndex": 0,
  "optimalAlternative": "الخيار القياسي",
  "eppi": "450000.0000",
  "evpi": "0.0000",
  "netEMV": "450000.0000",
  "studyVerdict": "no_study"
}
```

### Expected CHK Results (`CHK-01` .. `CHK-07`)

| Code | Rule | Priority | Status | Measured Value |
| :--- | :--- | :--- | :--- | :--- |
| **CHK-01** | Probability Sum ($\sum P_i = 1.0$) | Critical | `pass` | `ΣP = 1.0000` |
| **CHK-02** | Probability Bounds ($0 \le P_i \le 1$) | Critical | `pass` | `2/2 in [0, 1]` |
| **CHK-03** | Alternatives & States Count ($m, n \ge 2$) | Critical | `pass` | `m = 2 · n = 2` |
| **CHK-04** | Payoff Matrix Completeness | Critical | `pass` | `4/4 complete` |
| **CHK-05** | Unified Currency Consistency | Warning | `pass` | `Unit: USD` |
| **CHK-06** | Cost Non-Negativity ($C_{\text{study}} \ge 0$) | Critical | `pass` | `C_study = 0` |
| **CHK-07** | EVPI Sanity ($\text{EVPI} \ge 0$) | Warning | `pass` | `EVPI = 0` |

---

## Summary Verification Matrix

| Metric | Test Case 1 (Heizer & Render) | Test Case 2 (Renewable Energy) | Test Case 3 (Deterministic Edge) |
| :--- | :---: | :---: | :---: |
| **Dimensions ($m \times n$)** | $3 \times 3$ | $3 \times 4$ | $2 \times 2$ |
| **$\text{EMV}^*$** | `270000.0000` | `545000.0000` | `450000.0000` |
| **Optimal Index** | `1` | `2` | `0` |
| **$\text{EPPI}$** | `310000.0000` | `675000.0000` | `450000.0000` |
| **$\text{EVPI}$** | `40000.0000` | `130000.0000` | `0.0000` |
| **$\text{Net EMV}$** | `220000.0000` | `470000.0000` | `450000.0000` |
| **Study Verdict** | `reject_study` | `buy_study` | `no_study` |
| **CHK Gate Status** | `7 / 7 Pass` | `7 / 7 Pass` | `7 / 7 Pass` |
