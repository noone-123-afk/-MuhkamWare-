# وثيقة المواصفات الرياضية والهندسية الدقيقة — قسم الهندسة الصناعية (المرحلة الأولى)
# MuhkamWare Industrial Engineering Department — Phase 1 Engineering & Mathematical Specification

**الإصدار:** 1.0 (المرحلة الأولى: التصميم الهندسي والمواصفات)  
**المعيار المعماري:** معيار مُحْكَمْوِير الرباعي (`MuhkamWare 4-Layer Standard`)  
**الدقة العددية:** حسابات عشرية معزولة باستخدام `Decimal.js` + `Log-Gamma` + خوارزمية `Two-Phase Simplex / Branch-and-Bound`  
**المرجعية المعيارية:** ISO 9001 · ISO 50001 · ISO 14040/14044 · Lean Six Sigma · ASTM/Montgomery · Heizer & Render · Groover · Taha  

---

## 1. المعيار الهندسي الرباعي ووسيط الفحص الذاتي (`MuhkamWare Standard & CHK Middleware`)

تلتزم جميع الأدوات الست في قسم الهندسة الصناعية بفصل المسؤوليات وفق أربع طبقات مستقلة:

1. **لوحة المدخلات (Input Panel):** حقول رقمية ثنائية اللغة (`AR RTL` / `EN LTR`) مزودة بوحدات قياس إلزامية (`min`/`hr`، `kWh`/`GJ`، `$/tCO₂e`، إلخ) مع تطبيع تلقائي للوحدات قبل استدعاء محرك الحل.
2. **محرك المعادلات المعزول (Isolated Processing Engine — `src/utils/*Solver.ts`):** دوال نقية (`Pure Functions`) خالية من أي اعتماد على React أو DOM، تستخدم `Decimal.js` لمنع أخطاء الفاصلة العائمة (`IEEE-754`)، و`Log-Gamma / Log-Sum-Exp` لمنع تجاوز سعة المضروب (`c!`).
3. **لوحة المخرجات المرئية (Visual Output Dashboard):** بطاقات KPI عالية الوضوح، رسوم بيانية تفاعلية SVG/D3 (شجرة قرارات D3، مصفوفة حساسية، مخطط جانت، محاكاة طوابير، مخططات `X̄-R`، وتوزيع بؤر LCA).
4. **ورقة الفحص الذاتي الموثقة (`CHK Sheet` — `src/utils/chkEngine.ts` + `src/components/ChkSheetPanel.tsx`):** بوابة تحقق صارمة تظهر بصرياً باللون الأخضر (`PASS`) أو الأحمر (`FAIL`) وتوقف الحسابات فوراً عند خرق أي قيد هندسي أو فيزيائي.

### مصفوفة قواعد وسيط التحقق (`CHK Rules Registry`)

| رمز الفحص | النطاق / الأداة | الشرط الرياضي الدقيق | التوافق المعياري الدولي |
|---|---|---|---|
| **CHK-01** | شجرة القرارات وتحليل بايز | $\left\|\sum_{i} P_i - 1.00\right| \le \varepsilon$ ($\varepsilon = 10^{-6}$ في الشجرة الصارمة، $\pm 0.001$ في المصفوفة) + توحيد العملة | ISO 31000 / OR Decision V&V |
| **CHK-02** | جدولة الإنتاج والورشيات / احتمالات الشجرة | **الجدولة:** $T_{\text{run}} + T_{\text{setup}} \le T_{\text{available}}$ و $T_{\text{setup}} \le 0.5\,T_{\text{available}}$ <br> **القرارات:** $\forall i:\; 0.00 \le P_i \le 1.00$ | Lean / TPM Scheduling & Probability Bounds |
| **CHK-03** | صفوف الانتظار / تماثل مصفوفة القرار | **الطوابير:** $\rho = \frac{\lambda}{c \cdot \mu} < 1$ (للمصدر اللانهائي) <br> **القرارات:** تماثل أبعاد المصفوفة $M \times N$ وسلامة العوائد الرقمية | Kendall Queueing Stability / Model Integrity |
| **CHK-04** | جدولة الإنتاج، موازنة الخط، الاستدامة، لوحة التدقيق | توحيد وحدات القياس تلقائياً (`hr ↔ min`، `kWh ↔ GJ`) قبل التشغيل + تطابق الجاهزية التنفيذية 100% | ISO 50001 / Metrology Traceability |
| **CHK-05** | جميع الأدوات الست | فحص اللا سلبية واكتمال القيم المحدودة ($\ge 0$ أو $> 0$ حسب القيد الفيزيائي، ورفض `NaN` / `Infinity`) | Zero-Defect Input Hygiene |
| **CHK-06** | موازنة خط التجميع (`ALB`) | خلو شبكة الأسبقية من الدورات الحلقية (تحقق DAG بخوارزمية Kahn)، عدم وجود أسلاف مفقودة، وأن يكون $\max_i t_i \le T_{\text{takt}}$ | Lean Takt & DAG Topological Integrity |
| **CHK-Q1** | نظام صفوف الانتظار | $\lambda > 0$، $\mu > 0$، $c \ge 1$، (وفي $M/M/c/K$: $K \ge c$) | Kendall's Notation Domain Constraints |
| **CHK-Q2** | نظام صفوف الانتظار | شرط الاستقرار الحرج: $\lambda < c\mu \iff \rho < 1$ للمصادر اللانهائية؛ وتنبيه أحمر قاطع إذا $\rho \ge 1$ | Ergodicity Condition (Heizer & Render / Taha) |
| **CHK-Q3** | نظام صفوف الانتظار | التكامل العددي لعدد الخوادم $c \in \mathbb{Z}^+$ وسعة النظام $K \in \mathbb{Z}^+$ | Discrete Capacity Integrity |

---

## 2. المواصفات الدقيقة للأدوات الست

---

### الأداة (1): تحليل شجرة القرارات وحساب المخاطرة (`Decision Tree & EVPI Analysis`)
**الملفات المرجعية في النظام:** `src/utils/decisionTreeSolver.ts` · `src/components/DecisionTreeEvpiView.tsx` · `src/components/D3DecisionTreeDiagram.tsx` · `src/components/DecisionSensitivityMatrix.tsx` · `src/components/DecisionBreakEvenChart.tsx` · `src/components/DecisionEviiBayesPanel.tsx` · `src/components/DecisionMonteCarloPanel.tsx` · `src/utils/decisionTreeExcel.ts`

1. **المدخلات الإلزامية والوحدات:**
   - نمطان للإدخال: **مصفوفة العوائد (`Payoff Matrix`)** من $m \ge 2$ بدائل و $n \ge 2$ حالات طبيعة، أو **شجرة قرار متعددة المراحل (`Multi-Stage Tree`)** بعقد قرار (`decision`) وعقد فرصة (`chance`) وعقد نهاية (`terminal`).
   - لكل بديل: اسم البديل + التكلفة الأولية (`Upfront Cost` بوحدة العملة الموحدة).
   - لكل حالة طبيعة / فرع فرصة: الاحتمال $P_i \in [0, 1]$ + العائد الصافي $V_i$.
   - معامل تحمل المخاطرة $R > 0$ (لنظرية المنفعة الأسية CARA) + مصفوفة الاحتمالات الشرطية $P(I_k \mid S_j)$ وتكلفة الدراسة الاستشارية (لحساب `EVII`) + حد الخسارة المستهدف (لمحاكاة مونت كارلو $10{,}000$ محاولة).

2. **محرك المعادلات الرياضية:**
   - **القيمة النقدية المتوقعة (الطيّ العكسي Backward Induction):**
     $$\text{EMV}_j = \sum_{i=1}^{n} P_i \cdot V_{j,i} - C_{\text{upfront}, j}, \qquad \text{EMV}^* = \max_{j} \text{EMV}_j$$
   - **العائد المتوقع مع المعلومات الكاملة (`EPPI`) وقيمة المعلومات الكاملة (`EVPI`):**
     $$\text{EPPI} = \sum_{i=1}^{n} P_i \cdot \max_{j}\left(V_{j,i} - C_{\text{upfront},j}\right), \qquad \text{EVPI} = \max\left(0,\; \text{EPPI} - \text{EMV}^*\right)$$
   - **مؤشرات المخاطرة الإحصائية لكل بديل:**
     $$\sigma_j^2 = \sum_{i=1}^{n} P_i \cdot (X_{j,i} - \text{EMV}_j)^2, \qquad \sigma_j = \sqrt{\sigma_j^2}, \qquad \text{CV}_j = \begin{cases} \frac{\sigma_j}{|\text{EMV}_j|} \times 100\%, & |\text{EMV}_j| \ge 10^{-6} \\ 0\%, & |\text{EMV}_j| < 10^{-6} \end{cases}$$
     - تصنيف المخاطرة: منخفض ($\text{CV} \le 15\%$)، متوسط ($15\% < \text{CV} \le 30\%$)، مرتفع ($\text{CV} > 30\%$ مع إطلاق تحذير هندسي تلقائي وتقييم قاعدة التحوّط إذا كان البديل الآمن أقل بفارق $< 10\%$).
   - **نقطة التعادل الاحتمالية (`Break-Even Probability`):**
     $$p(X_1) + (1-p)(Y_1) = p(X_2) + (1-p)(Y_2) \implies p^* = \frac{Y_2 - Y_1}{(X_1 - Y_1) - (X_2 - Y_2)} \in [0, 1]$$
   - **نظرية المنفعة المتوقعة (`Expected Utility — CARA`) والمكافئ المؤكد (`CE`):**
     $$U(x) = 1 - e^{-x/R}, \qquad \text{EU}_j = \sum_i P_i \, U(X_{j,i}), \qquad \text{CE}_j = -R \ln\left(\sum_i P_i \, e^{-X_{j,i}/R}\right)$$
   - **التحديث البايزي وقيمة المعلومات غير الكاملة (`EVII`):**
     $$P(S_j \mid I_k) = \frac{P(S_j)\,P(I_k \mid S_j)}{\sum_m P(S_m)\,P(I_k \mid S_m)}, \qquad \text{EVII} = \max(0,\; \text{EMV}_{\text{with } I} - \text{EMV}^*)$$

3. **قواعد الفحص الذاتي (`CHK`):** `CHK-01` ($\sum P_i = 1.00 \pm 10^{-6}$)، `CHK-02` ($P_i \in [0, 1]$)، `CHK-03` (تماثل المصفوفة وسلامة الأرقام)، `CHK-05`.
4. **المعايير الدولية:** ISO 31000 (إدارة المخاطر) · معيار تحليل القرارات الهندسية (Clemen & Reilly / Heizer & Render).
5. **حالة اختبار معيارية (`V&V Benchmark`):** توسعة المصنع مقابل المقاول الخارجي مقابل الوضع الحالي ($P = [0.6, 0.4]$؛ عوائد التوسعة $[500{,}000,\; -200{,}000]$، المقاول $[300{,}000,\; 50{,}000]$، الحالي $[150{,}000,\; 100{,}000]$) $\Rightarrow$ $\text{EMV}^* = 220{,}000$، $\text{EPPI} = 340{,}000$، $\text{EVPI} = 120{,}000$.

---

### الأداة (2): تخطيط وجدولة الإنتاج والورديات (`Production & Shift Scheduling`)
**الملفات المرجعية في النظام:** `src/utils/shiftSchedulingSolver.ts` · `src/components/ShiftSchedulingProductView.tsx` · `src/components/InteractiveShiftGanttChart.tsx` · `src/utils/shiftScheduleExcel.ts`

1. **المدخلات الإلزامية والوحدات:**
   - احتياج العمالة اليومي للأيام السبعة `need[0..6]` (موظف/يوم) + تكلفة اليوم الواحد `dayCost[0..6]` ($/يوم) + حد أقصى اختياري للطاقم `maxStaff`.
   - معطيات الطاقة والوردية: الوقت المتاح للوردية $T_{\text{available}}$ بوحدة (`hr` أو `min`)، الطلب اليومي $D_{\text{daily}}$ (وحدة/يوم)، زمن التشغيل للوحدة $t_{\text{unit}}$ (دقيقة/وحدة)، زمن الإعداد $T_{\text{setup}}$ (دقيقة)، الإنتاج الفعلي $Q_{\text{actual}}$ (وحدة)، والطاقة القصوى $C_{\max}$ (وحدة/وردية).

2. **محرك المعادلات الرياضية:**
   - **نموذج البرمجة الخطية الصحيحة المختلطة (ILP عبر `Two-Phase Simplex + Branch-and-Bound`) لجدول 5 أيام عمل / يومي راحة متصلين:**
     $$\min Z = \sum_{p=1}^{7} \left(\sum_{d=1}^{7} a_{p,d}\, c_d\right) x_p \quad \text{s.t.} \quad \sum_{p=1}^{7} a_{p,d}\, x_p \ge \text{Need}_d \;\; \forall d \in \{1..7\},\quad \sum_{p=1}^{7} x_p \le M_{\max},\quad x_p \in \mathbb{Z}_{\ge 0}$$
     حيث $a_{p,d} = 0$ إذا وقع اليوم $d$ في يومي الراحة $p$ أو $(p \bmod 7) + 1$، ويساوي $1$ عدا ذلك.
   - **الحد الأدنى النظري للموظفين:**
     $$N_{\text{lower}} = \left\lceil \frac{\sum_{d=1}^{7} \text{Need}_d}{5} \right\rceil$$
   - **مؤشرات كفاءة الورشة وزمن الدورة:**
     $$T_{\text{exec}} = Q_{\text{actual}} \times t_{\text{unit}}, \qquad T_{\text{used}} = T_{\text{exec}} + T_{\text{setup}}$$
     $$\text{Cycle Time} = \frac{T_{\text{available (min)}}}{D_{\text{daily}}}, \qquad \text{Utilization Rate} = \frac{Q_{\text{actual}}}{C_{\max}} \times 100\%$$

3. **المخرجات المرئية والتصدير:** مخطط جانت تفاعلي (`InteractiveShiftGanttChart`) يوضح ساعات التشغيل والإعداد والفائض، جدول تغطية الأيام السبعة والفائض، وكود Solver/VBA وملف Excel بصيغ ديناميكية (`SUMPRODUCT`).
4. **قواعد الفحص الذاتي (`CHK`):** `CHK-02` ($T_{\text{exec}} + T_{\text{setup}} \le T_{\text{available}}$ وزمن الإعداد $\le 50\%$)، `CHK-04` (تطبيع `hr ↔ min`)، `CHK-05`.
5. **المعايير الدولية:** ISO 9001 (بند 8.5 ضبط الإنتاج وتقديم الخدمة) · مبادئ التخطيط الرشيق (Lean/SMED لزمن الإعداد).
6. **حالة اختبار معيارية (`V&V Benchmark`):** مصفوفة الاحتياج `[8, 6, 7, 9, 12, 14, 10]` بتكلفة `[30, 30, 30, 30, 35, 40, 40]` مع وردية $8\text{ hr}$ ($480\text{ min}$) وطلب $480$ وحدة/يوم $\Rightarrow$ $N_{\text{optimal}} = 14$ موظفاً بتكلفة أسبوعية مثلى، وزمن دورة $= 1.000\text{ min/unit}$.

---

### الأداة (3): قياس مخاطر المشاريع وصفوف الانتظار (`Queuing Theory & Risk System`)
**الملفات المرجعية في النظام:** `src/utils/queueingSolver.ts` · `src/components/QueueingCalculatorView.tsx` · `src/components/QueueVisualSimulator.tsx` · `src/components/QueueEconomicPanel.tsx` · `src/components/QueueAdvancedModelsPanel.tsx` · `src/utils/queueingExcel.ts`

1. **المدخلات الإلزامية والوحدات:**
   - معدل الوصول $\lambda$ ومعدل الخدمة لكل خادم $\mu$ مع اختيار وحدة الزمن ($\text{عميل/ساعة}$ أو $\text{عميل/دقيقة}$) وتوحيد تلقائي.
   - عدد الخوادم $c \in \mathbb{Z}^+$، السعة الاختيارية $K \ge c$ (لنموذج $M/M/c/K$)، معاملات التكلفة الاقتصادية $C_w$ (انتظار) و $C_s$ (خادم)، ومعاملات النماذج المتقدمة: حجم المجتمع المحدود $N$ ($M/M/c//N$)، عتبة التراجع $B$ ومعدل النفاد $\theta$، ومعاملات محاكاة DES ($10{,}000$ عميل).

2. **محرك المعادلات الرياضية (بدقة `Log-Gamma` و `Log-Sum-Exp`):**
   - **كثافة المرور والعرض المعروض:**
     $$a = \frac{\lambda}{\mu}, \qquad \rho = \frac{\lambda}{c \cdot \mu}$$
   - **احتمال الخلو $P_0$ واحتمال الانتظار (Erlang C — $P_w$) لنموذج $M/M/c/\infty$:**
     $$P_0 = \left[\sum_{n=0}^{c-1} \frac{a^n}{n!} + \frac{a^c}{c!(1-\rho)}\right]^{-1}, \qquad P_w = \frac{a^c}{c!(1-\rho)}\, P_0$$
     حيث يُحسب $\ln(n!) = \ln\Gamma(n+1)$ بتقريب Lanczos لمنع Overflow حتى $c \ge 500$.
   - **مؤشرات الأداء وقانون ليتل (`Little's Law`):**
     $$L_q = \frac{P_w \cdot \rho}{1 - \rho}, \qquad L_s = L_q + a, \qquad W_q = \frac{L_q}{\lambda}, \qquad W_s = W_q + \frac{1}{\mu} = \frac{L_s}{\lambda}$$
   - **مستوى الخدمة (`Service Level` خلال زمن مستهدف $t$):**
     $$\text{SL}(t) = 1 - P_w \cdot e^{-(c\mu - \lambda)\,t}$$
   - **التحليل الاقتصادي الأمثل $c^*$:**
     $$\text{TC}(c) = C_w \cdot L(c) + C_s \cdot c \implies c^* = \arg\min_{c \ge c_{\min}} \text{TC}(c)$$
   - **النماذج المتقدمة:** $M/M/c/K$ (احتمال الحجب $P_K$ والمعدل الفعّال $\lambda_{\text{eff}} = \lambda(1-P_K)$)، المصدر المحدود $M/M/c//N$، العزوف والتخلي (Balking & Reneging)، ومحاكاة الأحداث المتقطعة DES ($G/G/c$ لـ $10{,}000$ حالة وصول).

3. **قواعد الفحص الذاتي (`CHK`):** `CHK-Q1` ($\lambda, \mu > 0,\; c \ge 1$)، `CHK-Q2 / CHK-03` (إيقاف فوري وتحذير أحمر قاطع إذا $\rho \ge 1$ في النماذج اللانهائية)، `CHK-Q3` ($c, K \in \mathbb{Z}^+$)، `CHK-04` (توحيد الساعات/الدقائق).
4. **المعايير الدولية:** رموز كيندال القياسية (`Kendall's Notation`) · ISO 9001 (جودة زمن الاستجابة ومستوى الخدمة SLA).
5. **حالة اختبار معيارية (`V&V Benchmark` — Heizer & Render):** $\lambda = 6\text{ /hr}$، $\mu = 8\text{ /hr}$، $c = 1$ ($M/M/1$) $\Rightarrow$ $\rho = 0.75$، $L_s = 3.0$، $L_q = 2.25$، $W_s = 0.5\text{ hr } (30\text{ min})$، $W_q = 0.375\text{ hr } (22.5\text{ min})$.

---

### الأداة (4): موازنة خط التجميع (`Assembly Line Balancing — Takt & RPW`)
**الملفات المرجعية في النظام:** `src/utils/lineBalancingSolver.ts` · `src/components/AssemblyLineBalancingView.tsx`

1. **المدخلات الإلزامية والوحدات:**
   - وقت الإنتاج المتاح يومياً $T_{\text{available}}$ بوحدة (`min` أو `hr`)، والطلب اليومي المطلوب $D_{\text{daily}}$ (وحدة/يوم).
   - جدول المهام: رمز المهمة (ID)، الوصف ثنائي اللغة، زمن المهمة $t_i$ (مُطبّع إلى الدقائق)، وقائمة المهام السابقة (`Predecessors`).

2. **محرك المعادلات الرياضية (خوارزمية الأوزان الموضعية `RPW` + `Decimal.js`):**
   - **زمن الإيقاع (`Takt Time`):**
     $$T_{\text{takt}} = \frac{T_{\text{available (min)}}}{D_{\text{daily}}}$$
   - **الحد الأدنى النظري للمحطات:**
     $$N_{\min} = \left\lceil \frac{\sum_{i=1}^{m} t_i}{T_{\text{takt}}} \right\rceil$$
   - **الوزن الموضعي الترتيبي (`Ranked Positional Weight`):**
     $$\text{RPW}(i) = t_i + \sum_{k \in \text{Successors}^*(i)} t_k$$
     تُرتب المهام الجاهزة تنازلياً حسب $\text{RPW}(i)$ وتُسند إلى المحطة الحالية طالما كان الزمن المتبقي $\ge t_i$.
   - **كفاءة الخط ونسبة الفاقد (`Balance Delay`) والزمن الضائع:**
     $$\eta_{\text{line}} = \left(\frac{\sum_{i=1}^{m} t_i}{N_{\text{actual}} \times T_{\text{takt}}}\right) \times 100\%, \qquad \text{Balance Delay} = 100\% - \eta_{\text{line}}, \qquad T_{\text{idle, total}} = \sum_{s=1}^{N_{\text{actual}}} (T_{\text{takt}} - T_{\text{station}, s})$$

3. **قواعد الفحص الذاتي (`CHK`):** `CHK-04` (تحويل `hr ↔ min`)، `CHK-05` ($t_i > 0, T_{\text{available}} > 0, D > 0$)، `CHK-06` (التحقق الطوبولوجي بخوارزمية Kahn لعدم وجود دورات حلقية `DAG`، عدم فقدان أسلاف، وشرط $t_i \le T_{\text{takt}}$ لكل مهمة).
4. **المعايير الدولية:** Lean Manufacturing (Takt Time Balancing) · Heizer & Render (Ch. 9) · Groover (Work Systems).
5. **حالة اختبار معيارية (`V&V Benchmark`):** وقت متاح $= 480\text{ min}$، طلب $= 60\text{ units/day}$، $6$ مهام (`A=5, B=3 [A], C=6 [A], D=4 [B,C], E=5 [D], F=3 [E]`) بمجموع $\sum t_i = 26\text{ min}$ $\Rightarrow$ $T_{\text{takt}} = 8.0\text{ min}$، $N_{\min} = 4$، $N_{\text{actual}} = 4$، كفاءة الخط $= 81.25\%$، إجمالي الخمول $= 6.0\text{ min}$.

---

### الأداة (5): خرائط ضبط الجودة الإحصائية وقدرة العملية (`SPC X̄-R Charts & Process Capability`)
**الملفات المرجعية في النظام:** `src/utils/spcChartsSolver.ts` · `src/components/SpcCapabilityCalculator.tsx`

1. **المدخلات الإلزامية والوحدات:**
   - مصفوفة العينات الفرعية (`Subgroups`) لعدد $k \ge 2$ عينة فرعية، بحجم موحد للعينة $n \in [2, 10]$ قراءات لكل سطر، بوحدة القياس الفيزيائية الخاصة بخط الإنتاج (مم، جم، بار، إلخ).
   - حدود المواصفات الهندسية: الحد الأعلى (`USL`)، الحد الأدنى (`LSL`)، متوسط العملية $\bar{X}$، والانحراف المعياري $\sigma > 0$ (لحسابات $C_p / C_{pk}$).

2. **محرك المعادلات الرياضية (ثوابت `ASTM / Montgomery` لـ $n = 2..10$ بدقة `Decimal.js`):**
   - **متوسطات ومدى العينات الفرعية:**
     $$\bar{X}_i = \frac{1}{n}\sum_{j=1}^{n} x_{i,j}, \qquad R_i = \max_j(x_{i,j}) - \min_j(x_{i,j}), \qquad \bar{\bar{X}} = \frac{1}{k}\sum_{i=1}^{k}\bar{X}_i, \qquad \bar{R} = \frac{1}{k}\sum_{i=1}^{k} R_i$$
   - **حدود الرقابة لخريطة المتوسط ($\bar{X}$ Chart) وخريطة المدى ($R$ Chart):**
     $$\text{UCL}_{\bar{X}} = \bar{\bar{X}} + A_2 \bar{R}, \qquad \text{CL}_{\bar{X}} = \bar{\bar{X}}, \qquad \text{LCL}_{\bar{X}} = \bar{\bar{X}} - A_2 \bar{R}$$
     $$\text{UCL}_R = D_4 \bar{R}, \qquad \text{CL}_R = \bar{R}, \qquad \text{LCL}_R = D_3 \bar{R}$$
   - **تمييز النقاط الخارجة عن السيطرة (`Out-of-Control`):** تمييز تلقائي باللون الأحمر لأي نقطة تحقق $\bar{X}_i > \text{UCL}_{\bar{X}}$ أو $\bar{X}_i < \text{LCL}_{\bar{X}}$ أو $R_i > \text{UCL}_R$ أو $R_i < \text{LCL}_R$.
   - **مؤشرات قدرة العملية (`Process Capability`):**
     $$C_p = \frac{\text{USL} - \text{LSL}}{6\sigma}, \qquad C_{pu} = \frac{\text{USL} - \bar{X}}{3\sigma}, \qquad C_{pl} = \frac{\bar{X} - \text{LSL}}{3\sigma}, \qquad C_{pk} = \min(C_{pu},\; C_{pl})$$

3. **قواعد الفحص الذاتي (`CHK`):** `CHK-05` (تجانس حجم العينة $n \in [2, 10]$ وعدد العينات $k \ge 2$ وسلامة الأرقام)، والتحقق الرياضي $\text{USL} > \text{LSL}$ و $\sigma > 0$.
4. **المعايير الدولية:** ISO 9001 (بند 9.1 المراقبة والقياس والتحليل) · Lean Six Sigma (DMAIC Control Phase) · Montgomery Statistical Quality Control.
5. **حالة اختبار معيارية (`V&V Benchmark`):** تشغيل CNC بحدود $\text{USL} = 52$، $\text{LSL} = 48$، $\bar{X} = 50.2$، $\sigma = 0.5$ $\Rightarrow$ $C_p = 1.333$، $C_{pu} = 1.200$، $C_{pl} = 1.467$، $C_{pk} = 1.200$.

---

### الأداة (6): الاستدامة والبصمة الكربونية والطاقة (`Sustainable Operations, Energy SEC & Carbon Footprint`)
**الملفات المرجعية في النظام:** `src/components/SustainableIECalculator.tsx` · `src/components/GreenIETransportModule.tsx` · `src/utils/ieTemplatesExcel.ts`

1. **المدخلات الإلزامية والوحدات:**
   - **الإنتاج والخردة:** الإنتاج السنوي السليم $U_{\text{good}}$ (وحدة/سنة)، نسبة الخردة الحالية $s \in [0, 0.95)$، الوزن الصافي للمادة للوحدة $m_{\text{net}}$ ($\text{kg/unit}$).
   - **الطاقة والوقود:** الكهرباء السنوية $E_{\text{elec}}$ ($\text{kWh}$)، معامل انبعاث الشبكة $\text{EF}_{\text{grid}}$ ($\text{kg CO}_2\text{e/kWh}$)، تعرفة الكهرباء ($\$/\text{kWh}$)، الوقود الحراري $F_{\text{GJ}}$ ($\text{GJ}$)، معامل انبعاث الوقود $\text{EF}_{\text{fuel}}$ ($\text{kg CO}_2\text{e/GJ}$).
   - **سلسلة التوريد والنفايات:** نسبة المحتوى المعاد تدويره $r \in [0, 1]$، معاملات المادة البكر والمعاد تدويرها ($\text{kg CO}_2\text{e/kg}$)، مسافة الشحن $D_{\text{km}}$ ($\text{km}$) ومعامل الشحن ($\text{kg CO}_2\text{e/ton-km}$)، النفايات الصناعية $W_{\text{kg}}$ ($\text{kg/yr}$)، وسعر الكربون ($\$/\text{tCO}_2\text{e}$).
   - **سيناريو التحسين الأخضر:** حصة الطاقة الشمسية PV ($\%$)، نسبة خفض طاقة العملية ($\le 85\%$)، نسبة الخردة المستهدفة ($\le s$)، والاستثمار الرأسمالي الأخضر (`Green CAPEX`).

2. **محرك المعادلات الرياضية (وفق منهجية `GHG Protocol` و `ISO 14040/14044 LCA` و `ISO 50001`):**
   - **كثافة الطاقة النوعية (`SEC`):**
     $$E_{\text{total (kWh-eq)}} = E_{\text{elec}} + \left(F_{\text{GJ}} \times 277.7778\right), \qquad \text{SEC} = \frac{E_{\text{total (kWh-eq)}}}{U_{\text{good}}}\; [\text{kWh/unit}]$$
   - **عقوبة الخردة والمواد المتجسدة (`Gross Mass & Blended EF`):**
     $$m_{\text{gross}} = \frac{m_{\text{net}}}{1 - s}, \qquad \text{EF}_{\text{mat}} = (1-r)\,\text{EF}_{\text{virgin}} + r\,\text{EF}_{\text{recycled}}$$
   - **البصمة الكربونية الإجمالية (`CO2e = Σ Activity × Emission Factor`):**
     $$\text{CO}_2\text{e}_{\text{total (kg)}} = (E_{\text{elec}}\cdot\text{EF}_{\text{grid}}) + (F_{\text{GJ}}\cdot\text{EF}_{\text{fuel}}) + (m_{\text{gross}}\cdot U_{\text{good}}\cdot\text{EF}_{\text{mat}}) + \left(\frac{m_{\text{gross}} U_{\text{good}}}{1000}\cdot D_{\text{km}}\cdot\text{EF}_{\text{tr}}\right) + (W_{\text{kg}}\cdot\text{EF}_{\text{waste}})$$
     $$\text{CO}_2\text{e}_{\text{tons}} = \frac{\text{CO}_2\text{e}_{\text{total (kg)}}}{1000}, \qquad \text{Carbon Intensity} = \frac{\text{CO}_2\text{e}_{\text{total (kg)}}}{U_{\text{good}}}\; [\text{kg CO}_2\text{e/unit}]$$
   - **العائد الاقتصادي وفترة الاسترداد البسيطة (`Green Payback`):**
     $$\text{Savings}_{\text{annual}} = \Delta E_{\text{grid}}\cdot P_{\text{elec}} + \Delta M_{\text{scrap}}\cdot P_{\text{mat}} + \Delta\text{CO}_2\text{e}_{\text{tons}}\cdot P_{\text{carbon}}, \qquad \text{Payback} = \frac{\text{CAPEX}_{\text{green}}}{\text{Savings}_{\text{annual}}}\; [\text{years}]$$

3. **قواعد الفحص الذاتي (`CHK`):** `CHK-04` (تطبيع `GJ` إلى `kWh-eq` و `kg` إلى `tCO₂e`)، `CHK-05` (لا سلبية الطاقة والمواد والنفايات وتسعير الكربون وحد الخردة $< 95\%$).
4. **المعايير الدولية:** ISO 50001 (نظم إدارة الطاقة و SEC) · ISO 14040 / 14044 (تقييم دورة الحياة LCA) · GHG Protocol (Scope 1, Scope 2, Embodied Scope 3) · أهداف التنمية المستدامة UN SDG 9, 12, 13.
5. **حالة اختبار معيارية (`V&V Benchmark`):** $50{,}000$ وحدة، خردة $5\%$، كهرباء $120{,}000\text{ kWh}$ ($\text{EF}=0.52$)، وقود $180\text{ GJ}$ ($\text{EF}=56.1$)، وزن $1.2\text{ kg}$ ($\text{Recycled}=20\%$) $\Rightarrow$ $\text{SEC} = 3.40\text{ kWh/unit}$ وحساب تلقائي لبؤر الانبعاث الست وتخفيضات سيناريو الطاقة الشمسية وكفاءة الخردة.

---

## 3. خارطة المراحل القادمة (المقترحة للتنفيذ فور الاعتماد)

- **المرحلة الثانية (تحسينات هندسية وترابطية في الواجهة والمحركات):**
  1. عرض شارات المعايير الدولية (**ISO 9001** / **ISO 50001** / **ISO 14040** / **Lean Six Sigma**) داخل بطاقات ورقة الفحص الذاتي (`ChkSheetPanel.tsx`) لكل أداة.
  2. إضافة تصدير Excel موثق بالصيغ الحية (`ExcelJS`) لأداتي **موازنة خط التجميع (`ALB`)** و**خرائط الرقابة (`SPC`)** أسوة بأدوات شجرة القرارات والورديات والطوابير.
  3. توحيد أزرار تحميل "حالة اختبار معيارية من المراجع (Heizer & Render / Groover / Montgomery)" في كل أداة للتحقق الفوري أمام المستخدم.
- **المرحلة الثالثة (الاختبار والتحقق الشامل):** بناء وحدة اختبار `V&V` مؤتمتة تتحقق من تطابق المخرجات مع القيم المرجعية بهامش دقة $\le 10^{-4}$ وتأكيد جاهزية `tsc --noEmit` و `vite build`.
