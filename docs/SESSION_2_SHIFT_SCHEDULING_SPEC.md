# الجلسة 2 — الخطوة 1: التوثيق الهندسي والرياضي الشامل
# Session 2 — Step 1: Production, Shift Scheduling & Transport Logistics Specification

**المنصة:** مُحْكَمْوِير (`MuhkamWare`) — قسم الهندسة الصناعية  
**الأداة:** جدولة الورشيات والنقل (`Production & Shift Scheduling + Transport Logistics`)  
**المعادلات الأساسية:** `Utilization Rate, Cycle Time, ILP Shift Optimization, Transport Abatement Trade-off`  
**الفحص الرئيسي:** `CHK-02: وقت التنفيذ ≤ المتاح`

---

## 1. الهدف المهني للأداة ومتى تُستخدم في الصناعة
تهدف أداة **تخطيط وجدولة الورشيات والنقل** إلى ربط **قدرة الورش التشغيلية وزمن الدورة** مع **الجدولة المثلى للقوى العاملة الأسبوعية** و**البصمة الكربونية وتكلفة النقل اللوجستي** ضمن منصة واحدة، لمنع أي جدول تشغيل مستحيل زمنياً (`CHK-02`) وتقليص تكاليف الأجور والهدر الزمني والانبعاثات.

**حالات الاستخدام الصناعي:**
1. **جدولة خطوط الإنتاج والورش:** التحقق من أن مجموع زمن تشغيل الدفعات وزمن الإعداد (`Setup`) يقع داخل الوقت المتاح للوردية، وحساب `Cycle Time` و`Utilization Rate`.
2. **تخطيط الورديات الأسبوعية (`24/7` أو `7-Day Roster`):** توزيع الموظفين على أنماط العمل (5 أيام عمل + يومي راحة متتاليين) بأقل تكلفة أجور أسبوعية دون عجز في أي يوم.
3. **إدارة تغيير القوالب (`SMED / Setup`):** مراقبة نسبة زمن الإعداد إلى وقت الوردية وعرض تسلسل العمليات على مخطط جانت التفاعلي.
4. **موازنة النقل والتوزيع الأخضر (`Green Transport Trade-off`):** تقييم مسارات الشحن المرافقة للورديات ومقارنة تكلفة خفض الكربون الحدية (`MAC`) لأسطول الشاحنات والفان.

---

## 2. المعادلات الرياضية الكاملة (LaTeX) وتعريف المتغيرات

### أ. تطبيع الوحدات وزمن التنفيذ والطاقة الإنتاجية
1. **تطبيع الوقت المتاح للوردية (`CHK-04`):**
$$T_{\text{avail (min)}} = \begin{cases} T_{\text{avail}} \times 60, & \text{Unit} = \text{hr} \\ T_{\text{avail}}, & \text{Unit} = \text{min} \end{cases}$$

2. **زمن التنفيذ الإنتاجي والزمن الكلي المستهلك:**
$$T_{\text{exec}} = Q_{\text{actual}} \times t_{\text{unit}}, \qquad T_{\text{used}} = T_{\text{exec}} + T_{\text{setup}}$$

3. **قيد السعة الحرج (`CHK-02`):**
$$T_{\text{exec}} + T_{\text{setup}} \le T_{\text{avail (min)}} \quad \land \quad T_{\text{setup}} \le 0.50 \cdot T_{\text{avail (min)}}$$

4. **زمن الدورة المطلوب (`Cycle Time`) والهامش المتبقي (`Slack / Idle Time`):**
$$\text{Cycle Time} = \frac{T_{\text{avail (min)}}}{D_{\text{daily}}} \; [\text{min/unit}], \qquad T_{\text{slack}} = \max\left(0,\; T_{\text{avail (min)}} - T_{\text{used}}\right)$$

5. **معدل استغلال السعة (`Utilization Rate`) ونسبة زمن الإعداد (`Setup Ratio`):**
$$U_{\text{rate}} = \left(\frac{Q_{\text{actual}}}{C_{\max}}\right) \times 100\%, \qquad \text{Setup Ratio} = \left(\frac{T_{\text{setup}}}{T_{\text{avail (min)}}}\right) \times 100\%$$

---

### ب. نموذج البرمجة الخطية الصحيحة لجدولة الورديات (`Two-Phase Simplex + Branch-and-Bound ILP`)
6. **دالة الهدف — تقليل إجمالي تكلفة العمالة الأسبوعية:**
$$\min Z = \sum_{p=1}^{7} \left(\sum_{d=1}^{7} a_{p,d}\, c_d\right) x_p, \qquad x_p \in \mathbb{Z}_{\ge 0}$$

7. **قيود التغطية اليومية والسقف الأقصى للطاقم:**
$$\sum_{p=1}^{7} a_{p,d}\, x_p \ge \text{Need}_d \quad (\forall d \in \{1,\dots,7\}), \qquad \sum_{p=1}^{7} x_p \le M_{\max}$$

8. **مصفوفة أنماط العمل والراحة (5 أيام عمل / يومي راحة متتاليين):**
$$a_{p,d} = \begin{cases} 0, & d = p \;\lor\; d = (p \bmod 7) + 1 \quad (\text{راحة}) \\ 1, & \text{غير ذلك} \quad (\text{عمل}) \end{cases}$$

9. **الحد الأدنى النظري للطاقم (`Theoretical Lower Bound`) والفائض اليومي (`Surplus`):**
$$N_{\text{lower}} = \left\lceil \frac{\sum_{d=1}^{7} \text{Need}_d}{5} \right\rceil, \qquad \text{Coverage}_d = \sum_{p=1}^{7} a_{p,d}\, x_p, \qquad \text{Surplus}_d = \text{Coverage}_d - \text{Need}_d \ge 0$$

---

### ج. معادلات النقل واللوجستيات المستدامة المرافقة للورديات (`Green Transport & Trade-off`)
10. **انبعاثات رحلات النقل (`Transport Carbon Footprint`):**
$$\text{CO}_2\text{e}_{\text{transport}} = D_{\text{km}} \times \text{EF}_{\text{vehicle}} \quad [\text{kg CO}_2\text{e}]$$
*(ثوابت المركبات: فان $0.08$، شاحنة صغيرة $0.10$، شاحنة ثقيلة $0.12\;\text{kg CO}_2\text{e/km}$).*

11. **تحليل المفاضلة بين التكلفة وخفض الكربون (`Marginal Abatement Cost — MAC`):**
$$C_B = C_A \cdot \left(1 + \frac{\Delta C\%}{100}\right), \qquad E_B = E_A \cdot \left(1 - \frac{\Delta E\%}{100}\right), \qquad \text{MAC} = \frac{C_B - C_A}{E_A - E_B} \quad [\$/\text{kg CO}_2\text{e}]$$

---

## 3. المدخلات المطلوبة (`Inputs Specification`)

| الاسم | الرمز | الوحدة | النوع | القيود الهندسية والمنطقية |
|---|---|---|---|---|
| الوقت المتاح للوردية | $T_{\text{avail}}$ | `hr` أو `min` | رقم عشري | $T_{\text{avail}} > 0$ |
| الطلب اليومي | $D_{\text{daily}}$ | `unit/day` | رقم عشري | $D_{\text{daily}} > 0$ |
| زمن تشغيل الوحدة | $t_{\text{unit}}$ | `min/unit` | رقم عشري | $t_{\text{unit}} \ge 0$ |
| زمن الإعداد وتغيير القوالب | $T_{\text{setup}}$ | `min` | رقم عشري | $0 \le T_{\text{setup}} \le 0.5\, T_{\text{avail (min)}}$ |
| الإنتاج الفعلي المجدول | $Q_{\text{actual}}$ | `units` | رقم عشري | $Q_{\text{actual}} \ge 0$ |
| السعة القصوى للماكينة | $C_{\max}$ | `units/shift` | رقم عشري | $C_{\max} > 0$ |
| احتياج العمالة (7 أيام) | $\text{Need}_{1..7}$ | `staff/day` | مصفوفة أعداد | قيم محدودة $\ge 0$ |
| الأجر اليومي (7 أيام) | $c_{1..7}$ | عملة / يوم | مصفوفة عشري | قيم محدودة $\ge 0$ |
| الحد الأقصى للطاقم | $M_{\max}$ | `staff` | عدد صحيح أو فارغ | اختياري؛ إذا حُدد يجب $M_{\max} \ge N_{\text{lower}}$ |
| مسافة النقل ومعامل المركبة | $D_{\text{km}}, \text{EF}_v$ | `km`, `kg/km` | رقم عشري | قيم محدودة $\ge 0$ |

---

## 4. المخرجات المتوقعة (`Outputs Specification`)

| الاسم | الرمز | الوحدة | التفسير المهني |
|---|---|---|---|
| إجمالي الزمن المستهلك | $T_{\text{used}}$ | `min` | الزمن الكلي للتنفيذ والإعداد؛ يحكم حالة القبول الهندسي في `CHK-02` |
| زمن الدورة | $\text{CT}$ | `min/unit` | وتيرة الإنتاج المطلوبة في الدقيقة لمطابقة الطلب اليومي |
| معدل الاستغلال | $U_{\text{rate}}$ | `%` | كفاءة تشغيل الماكينة نسبة إلى طاقتها القصوى ($>100\%$ يعني عبء زائد) |
| إجمالي الموظفين الأمثل | $N^*$ | `staff` | أقل طاقم صحيح يلبي احتياج الأسبوع بالكامل وفق أنماط الوردية |
| التكلفة الأسبوعية المثلى | $Z^*$ | عملة / أسبوع | الحد الأدنى لتكلفة الأجور الأسبوعية عبر حل `ILP` |
| الفائض اليومي | $\text{Surplus}_d$ | `staff` | الفائض التشغيلي لكل يوم لتوزيع مهام الصيانة والاحتياط |
| مخطط جانت التفاعلي | — | جدول زمني | توزيع دفعات الإعداد والتشغيل والجودة والصيانة عبر الورديات |
| تكلفة تجنب الكربون الحدية | $\text{MAC}$ | عملة / `kg CO₂e` | تكلفة إزالة كل كيلوجرام كربون عند التحول لنقل أنظف |

---

## 5. المعايير الدولية المرجعية
- **ISO 9001:2015 (البند 8.5.1)** — ضبط عمليات الإنتاج وتقديم الخدمة وتوافر الموارد.
- **ISO 22400-2:2014** — مؤشرات الأداء التصنيعية القياسية (`Utilization`, `Setup Ratio`, `Cycle Time`).
- **Lean Manufacturing / SMED (`Shingo`)** — خفض زمن الإعداد وتحسين انسيابية الوردية.
- **Dantzig (1954) & Winston (2004)** — نماذج البرمجة الخطية الصحيحة لتغطية الورديات (`Set-Covering ILP`).
- **GHG Protocol (Mobile Combustion Scope 1/3)** — معيار احتساب انبعاثات النقل اللوجستي.
