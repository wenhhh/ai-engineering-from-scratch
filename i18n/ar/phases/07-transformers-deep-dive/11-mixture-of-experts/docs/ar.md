# 混合专家(خليط من الخبراء، وزارة الخارجية)

> 密 70B المحول للكل الكلمة تنشيط جميع العناصر ؛671B MoE كل كلمة تنشيط 37B فقط ، لكنها نجحت في مختلف اختبارات الهيئة التحتية.

**Type:** Build
**Languages:** Python, Rust
**Prerequisites:** 阶段 7 · 05（完整 Transformer），阶段 7 · 07（GPT）
**Time:** ~45 分钟

## مشكلة (المشكلة)

密 المحول 推理浮点运算量等于参数乘以 2 ((前向传播) ∼扩大密模型, كل كلمة يجب أن تدفع كل التكلفة── بحلول عام 2024، قبل المحور النموذج ضرب على الحساب الجدار: يجب أن يتغير بشكل واضح, كل كلمة FLOPs على ضرورة نمو المؤشر──

混合专家打破 this关联──将每个FFN 替换为 $E$个独立专家,加一个为每词元选择 $k$个专家的路由器──总参数 = $E \times \text{FFN size}$, في كل كلمة$k \times \text{FFN size}$◊2026 عام نموذج$E=256$.$k=8$الاحتفاظ$E$扩展,计算随 $k$扩展‬

2026 年前沿模型几乎全是 MoE:DeepSeek-V3(总计 671B / 激活 37B) ✓ مزيج 8×22B、Qwen2.5-MoE、Llama 4、Kimi K2、gpt-oss── تحليل اصطناعي 独立排行榜前 10 名开源模型全部是 MoE──

## مفهوم (المفهوم)

![MoE 层：路由器为每词元从 E 个专家中选择 k 个](../assets/moe.svg)

### 替换 FFN(الـ FFN swap)

密 محول 模块:

```
h = x + attn(norm(x))
h = h + FFN(norm(h))
```

الموقع:

```
h = x + attn(norm(x))
scores = router(norm(h))              # (N_tokens, E)
top_k = argmax_k(scores)              # 每词元从 E 个专家中选择 k 个
h = h + sum_{e in top_k}(
        gate(scores[e]) * Expert_e(norm(h))
    )
```

كل متخصص هو FFN مستقل، عادةً تُطلق على SwiGLU.`k`个专家,获得其输出门控混合──

### 负载均衡问题 (مشكلة توازن الحمل)

إذا كان المجهاز يُرسل 90% من الكلمات إلى المختصين، فإن المختصين الآخرين سوف يضعون جائعين.

1. **辅助负载均衡损失（Auxiliary load-balancing loss）**(تحول المتحول  مختلط)  إضافة مع معدل استخدام المختصين  الفعالة، ولكن إضافة إشارة فائقة المعايير والدرجة الثانية
2. **专家容量与词元丢弃（Expert capacity + token dropping）**(مبدء مبكر) ✿ كل متخصص$C \times N/E$个词元,溢出词元跳过这个层――损害质量――
3. **无辅助损失均衡（Auxiliary-loss-free balancing）**(DeepSeek-V3)── زيادة كل تخصص قابل للتعلم، تغيير الممرات على رأس الخيارات── تحديد الممرات خارج التدريب، لا يعاقبهم، هو الهدف الرئيسي لعام 2024──

ممارسة DeepSeek-V3 هي: بعد كل خطوة تدريبية، فإن استخدام كل متخصص في المراقبة مرتفع أو أقل من الهدف، سيتم تعديلها.`±γ` اختيار استخدام `scores + bias`، للاستخدام المختص في التحكم في المجال المحتمل لا يزال يستخدم`scores`                                                                                                                                                                                                                                                              

### 共享专家(خبراء مشترك)

DeepSeek-V2/V3 أيضاً سوف يتم تقسيم المختبرين إلى * المشتركة* و* الطريق* من فئتين. كل كلمة تمر عبر جميع المختبرين المشتركين، طريق المختبرين من خلال أعلى الخيارات.

### 细粒度专家(خبراء في الحبوب الخفيفة)

في كل الممثل مع FFN كامل مع مع宽.`E`较小(864),`k`较小(12)。

现代细粒度 MoE(DeepSeek-V3、Qwen-MoE) 中,每个专家更窄,为FFN 大小的1/8──$E$较大(256+) ،$k$أيضاً أكبر ((8+) ✿) ✿$\binom{256}{8} \approx 400$الملايين من المحتملات

### 成本概况 (ملف التكلفة)

كل كلمة

| 配置 | 每词元激活参数 | 总参数 |
|--------|-----------------------|--------------|
| Mixtral 8×22B | ~39B | 141B |
| Llama 3 70B（稠密） | 70B | 70B |
| DeepSeek-V3 | 37B | 671B |
| Kimi K2（MoE） | ~32B | 1T |

DeepSeek-V3 في كل اختبارات التجربة**每词元实际激活 FLOPs 更少**◊ المعاملات أكثر يعني المعرفة أكثر, تحريك FLOPs 更多 يعني كل كلمة يعد أكثر.

### 代价:内存(القبض: الذاكرة)

بغض النظر عن أي متخصصين ينشطون ، جميع المهتمين في GPU.

```figure
expert-routing
```

## 动手实现(بنيها)

参见 `code/main.py`بمستخدمة القواعد المحددة، يحتوي على:

- `n_experts=8`个类 SwiGLU 专家(للمثبات، كل واحد فقط
- أعلى-ك=2 路由
- softmax 归一化门控权重
- من خلال كل تخصص في تحقيق التوازن

`code/main.rs`يحتوي على نفس الوظيفة مع النسخة Rust 移植 من التعبير، فقط باستخدام المقاييس.

```bash
python3 code/main.py
rustc --edition 2021 -O code/main.rs -o /tmp/lesson && /tmp/lesson
```

### 第 1 步:路由器(خطوة 1: الجهاز التوجيه)

```python
def route(hidden, W_router, top_k, bias):
    scores = [sum(h * w for h, w in zip(hidden, W_router[e])) for e in range(len(W_router))]
    biased = [s + b for s, b in zip(scores, bias)]
    top_idx = sorted(range(len(biased)), key=lambda i: -biased[i])[:top_k]
    # softmax over ORIGINAL scores of the chosen experts
    chosen = [scores[i] for i in top_idx]
    m = max(chosen)
    exps = [math.exp(c - m) for c in chosen]
    s = sum(exps)
    gates = [e / s for e in exps]
    return top_idx, gates
```

偏置影响选择,不影响门控制权重──这是DeepSeek-V3 الممارسة:偏置纠正负载不均,但不改变模型预测方向──

### 第2 步:让100 个词元通过路由器(خطوة 2: تشغيل 100 رموز عبر الجهاز التوجيه)

تتبع كل المختبرين في التشغيل في كثير من الأحيان.`-γ`, استخدام不足专家为`+γ`),عدد مرات                                                                                                                                                                                                                                                            

### 第3 步:比较参数量(خطوة 3: مقارنة عدد المعلمات)

印印 MOE 配置的密等效效参数──仿 DeepSeek-V3:256 个路由专家、1个共享专家、8个激活专家,d_model=7168──总参数惊人,激活数是密 Llama 3 70B 的七分之一──

## 实际应用(استعمل ذلك)

" تعاطف الوجه "

```python
from transformers import AutoModelForCausalLM, AutoTokenizer
model = AutoModelForCausalLM.from_pretrained("mistralai/Mixtral-8x22B-v0.1")
```

2026 سنة التفكير في الإنتاج، vLLM 原生支持 MoE 路由,SGLang 提供最快的专家并行路径──都均自动处理顶级选择与专家并行──

**何时选择 MoE：**
- أمل الحصول على جودة متقدمة في الميزانية
- هناك ما يكفي من البنية التحتية المختصة والمعروفة.
- 工作负载侧重词元生成(聊天、代码),而非长上下文(长文档) 』

**何时不选 MoE：**
- 边缘部署:不管激活多少 FLOP, يجب أن تدفع كل تكاليف التخزين
- 延迟关键的单用户服务:专家路由增加开销.
- 小模型(<7B):تظهر ميزات الجودة في MOE فقط بعد أن تتجاوز حوالي 6B القدر الحسابي للعنصرين المفعولين

## 交付成果(شحن ذلك)

参见 `outputs/skill-moe-configurator.md` هذه المهارات حسب الميزانية المحددة  تعليمي الكلمات والتنفيذ الأهداف، لـ MoE  اختيار E ̊k 和 مشاركة المهنيين وضعها 

## 练习(تمارين)

1. **简单。**运行 `code/main.py`, مشاهدة كيفية استخدام المتوازن في 50 مرات
2. **中等。**استخدام رواتيرات على أساس هاشة استبدال رواتيرات التعلم ((تحديدية 无需学习) ◊ مقارنة الجودة والتوازن ◊ لماذا أفضل رواتيرات التعلم؟
3. **困难。**实现组相对策略优化(Group Relative Policy Optimization,GRPO)式轨迹匹配路由(DeepSeek-V3.2 技巧): سجل التفكير عند نشاط الخبراء، درجة الحساب عند إجبار استخدام نفس الطريق.

## 关键术语(شروط مفتاح)

| 术语 | 常见说法 | 实际含义 |
|------|-----------------|-----------------------|
| 专家（Expert） | “许多 FFN 之一” | 独立前馈网络，其参数专用于 FFN 计算的稀疏部分。 |
| 路由器（Router） | “门控” | 为每词元对各专家打分的小型线性层，再做 top-k 选择。 |
| Top-k 路由（Top-k routing） | “每词元 k 个激活专家” | 每词元的 FFN 计算恰好经过 k 个专家，按门控加权。 |
| 辅助损失（Auxiliary loss） | “负载均衡惩罚” | 惩罚专家使用率倾斜的额外损失项。 |
| 无辅助损失（Auxiliary-loss-free） | “DeepSeek-V3 的技巧” | 只在路由器选择上使用每专家偏置实现均衡，不增加梯度。 |
| 共享专家（Shared expert） | “始终启用” | 所有词元都经过的额外专家，用于捕捉共同知识。 |
| 专家并行（Expert parallelism） | “按专家分片” | 将不同专家分布到不同 GPU，经网络路由词元。 |
| 稀疏性（Sparsity） | “激活参数小于总参数” | 比值 $k \times \text{expert size} / (E \times \text{expert size})$；DeepSeek-V3 为 37/671 ≈ 5.5%。 |

## 延伸阅读(تعالي القراءة)

- [Shazeer 等（2017）：超大规模神经网络：稀疏门控混合专家层（Outrageously Large Neural Networks: The Sparsely-Gated Mixture-of-Experts Layer）](https://arxiv.org/abs/1701.06538)فكرتها
- [Fedus、Zoph、Shazeer（2022）：Switch Transformer：用简单高效的稀疏性扩展至万亿参数模型（Switch Transformer: Scaling to Trillion Parameter Models with Simple and Efficient Sparsity）](https://arxiv.org/abs/2101.03961): كلاسيكي مو إيه، سويتش
- [Jiang 等（2024）：Mixtral 专家混合（Mixtral of Experts）](https://arxiv.org/abs/2401.04088): مزيج 8 × 7B
- [DeepSeek-AI（2024）：DeepSeek-V3 技术报告（DeepSeek-V3 Technical Report）](https://arxiv.org/abs/2412.19437):MLA、无辅助损失 MoE 与多词元预测(متعددة الألواح التنبؤ،MTP)
- [Wang 等（2024）：混合专家的无辅助损失负载均衡策略（Auxiliary-Loss-Free Load Balancing Strategy for Mixture-of-Experts）](https://arxiv.org/abs/2408.15664): على أساس تحليل التوازن
- [Dai 等（2024）：DeepSeekMoE：迈向混合专家语言模型的极致专家专门化（DeepSeekMoE: Towards Ultimate Expert Specialization in Mixture-of-Experts Language Models）](https://arxiv.org/abs/2401.06066): هذا المادة تحديدات استخدام المجهزة المشتركة
- [Kim 等（2022）：DeepSpeed-MoE：推进混合专家推理与训练（DeepSpeed-MoE: Advancing Mixture-of-Experts Inference and Training）](https://arxiv.org/abs/2201.05596):原始共享专家论文。
