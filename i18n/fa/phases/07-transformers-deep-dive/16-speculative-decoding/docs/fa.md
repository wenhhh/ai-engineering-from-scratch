# 推测解码:起草、验证、重复(تشخیص حدس زدنی  مسود، تایید، تکرار)

> خود بازگشت راه حل کد در یک خط است، هر کلمه منتظر یک بعدی است.

**Type:** Build
**Languages:** Python, Rust
**Prerequisites:** 阶段 7 · 07（GPT 因果语言模型），阶段 7 · 12（KV 缓存与 Flash Attention）
**Time:** ~60 分钟

## 问题(مشکل)

70B 大语言模型在 H100 上采样一个词元约30 ms,3B 草稿模型约3 ms──如果让3B 提前起草 5 词元,再使用 70B *一次*验证全部 5 词,总计 $5 \times 3 + 30 = 45$ms, بیشترین پذیرش 5 个词元; مستقیما تولید می شود`5×30 = 150 ms`                                                                                                                                                                                                                                                              

این تکنیک باید در حال حفظ توزیع باشد. لاویاتان و غیره) در سال 2023 با نمونه های پیشنهادی مشابه چین و غیره ارائه شده است، تضمین تولید و تولید تولید و تولید مستقل مدل های بزرگ.**分布完全相同**✿ ✿ ✿ ✿ ✿ ✿ ✿ ✿ ✿ ✿ ✿ ✿ ✿ ✿ ✿ ✿ ✿ ✿ ✿ ✿ ✿ ✿ ✿ ✿ ✿ ✿ ✿ ✿ ✿ ✿ ✿ ✿ ✿ ✿ ✿ ✿ ✿ ✿ ✿ ✿ ✿ ✿ ✿ ✿ ✿ ✿ ✿ ✿ ✿ ✿ ✿ ✿ ✿ ✿ ✿ ✿ ✿ ✿ ✿ ✿ ✿ ✿ ✿ ✿ ✿ ✿ ✿ ✿ ✿ ✿ ✿ ✿ ✿ ✿ ✿ ✿ ✿ ✿ ✿ ✿ ✿ ✿ ✿ ✿ ✿ ✿ ✿ ✿ ✿ ✿ ✿ ✿ ✿ ✿ ✿ ✿ ✿ ✿

چهار طبقه طرح验证组合主导 2026 سال推理:

1. **标准推测解码（Vanilla speculative，Leviathan，2023）。**独立草稿模型,如 Llama 3 1B,加验证模型,如 Llama 3 70B──
2. **Medusa（Cai，2024）。**验证模型                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                          `t+1..t+k`, بدون نیاز به مدل طرح مستقل
3. **EAGLE 家族（Li，2024、2025）。**轻量草稿复用验证模型隐藏状态, نسبت به برنامه استاندارد دارای نرخ پذیرش بالاتر, معمولا 34 倍
4. **前瞻解码（Lookahead decoding，Fu，2024）。**جکوبی 代,完全不需要草稿模型──自我推测,较小众但无需依赖──

در سال 2026 تمام تولیدات و تکنیک های تولید شده به طور متضمن ارائه ارائه ارائه ارائه شده است.

## مفهوم

### 核心算法 (الگوریتم اصلی)

给定验证模型 $M_q$با مدل طرح ارزان تر$M_p$:

1. 设 $x_1 \ldots x_k$برای حل شده
2. **起草**:用 $M_p$از بازگشت مطرح شد$d_{k+1}, d_{k+2}, \ldots, d_{k+N}$,草稿概率为$p_1 \ldots p_N$
3. **并行验证**: در$x_1 \ldots x_k, d_{k+1}, \ldots, d_{k+N}$اونم يه بار هم مياد$M_q$، موقعيت رو بدست آور$k+1 \ldots k+N+1$                 $q_1 \ldots q_{N+1}$
4. **从左至右接受或拒绝草稿词元**: برای هرکس$i$، به احتمال زیاد$\min(1, q_i(d_i) / p_i(d_i))$قبول می کنم
5. در موقعیت$j$اولین رد شدن، از تقسیم بندی$(q_j - p_j)_+$采样 $t_j$✿ رها شده$j$بعد همه طرح ها
6. اگر همه$N$قبول کردم$q_{N+1}$额外采样一个 $t_{N+1}$,即免费奖励词元。

تکنیک های توزیع تفاوت کلیدی ریاضی هستند، تا توزیع محصول دقیق به طور یکسان باشد.$M_q$از صفر تا صفر

### 什么决定加速比 ((چيزي که سرعت را تعیین مي کند))

设 $\alpha$برای هر طرح کلمه:$c$برای طرح و هزینه های تایید:

- 朴素生成每词元调用一次大模型──
- $\alpha$较高时,推测解码每 $(1 - \alpha^{N+1}) / (1 - \alpha) \approx 1/(1-\alpha)$个词元调用一次大模型──

تجربه ی نمادین:$\alpha = 0.75$$N = 5$时,大模型调用减少3倍――草稿成本是5倍低调用成本,总实际耗时减少约2.5倍――

**$\alpha$ 取决于：**

- 草稿 نزدیک بودن به آزمایش مدل میزان                                                                                                                                                                                                                                                           $\alpha$
- 解码策略──贪心草稿对贪心验证模型时$\alpha$高; درجه حرارت采样更难匹配, پذیرش نرخ پایین
- 任务类型──代码和结构化输出更可预测,接受率更高;自由创作接受率更低──

### مدوسا:没有草稿模型的草稿(مدوسا  طرح بدون طرح مدل)

مادوسا با استفاده از نمونه ی تایید اضافی در خارج از کشور`t`:

```
共享主干 → 隐藏状态 h_t
    ├── head_0：预测 t+1 的词元（标准语言模型头）
    ├── head_1：预测 t+2 的词元
    ├── head_2：预测 t+3 的词元
    ├── head_3：预测 t+4 的词元
```

هر یک از آنها ارزش منطقی خود را صادر می کند. در هنگام پیشنهاد از هر نمونه برای تشکیل یک سلسله نامزد، دوباره با استفاده از برنامه توجه به درخت یک بار به سمت پیش و بررسی، در عین حال به نظر می رسد تمام نامزد ادامه.

优点是没有第二模型――缺点是增加训练可参数,需要约1B 词元的监督微调阶段,接受率略低于具有优质草稿模型的标准推测解码――

### ارگ: دوبل استفاده از حالت پنهان شده بهتر است

EAGLE-1/2/3 ((Li 等,20242025) با استفاده از مدل طرح تراسمور کوچک، معمولاً 1 لایه، مدل دریافت گواهینامه آخرین لایه پنهان است. در این طرح مشخصه های مدل گواهینامه نشان داده می شود که پیش بینی و انتشار گواهینامه با توزیع بالا مرتبط است، نرخ پذیرش از برنامه استاندارد حدود 0.6  افزایش یافته تا 0.85 + ٬ اینها نرخ پذیرش کلمه به کلمه در کليک بحث است. در جریان تولید مخلوط، مرحله 17 · 05  طبق برنامه EAGLE-3، میزان پذیرش حجم حوزه خاص ممکن است پایین تر باشد.

EAGLE-3(2025) افزایش کاندیدایازی درخت جستجو。vLLM 和 SGLang 将 EAGLE-2/3 作为 Llama 3/4 与 Qwen 3 的默认推测路径。

### KV 缓存的协调( رقص مخزن KV)

验证把 $N$个草稿词元一次前向送入验证模型,其 KV 缓存增长 $N$ اگر بخشی از طرح را رد کند، باید به صورت پیش فرض در طول آن بازگردانده شود

生产实现 `--speculative-config`、TensorRT-LLM's LookaheadDecoder) با استفاده از موقت KV 缓冲区 برای پردازش این مسئله:

```figure
draft-verify-tokens
```

## 动手实现(بنیادش کنید)

参见 `code/main.py` اجرای الگوریتم های اصلی پیشنهاد، یعنی رد کردن مراحل و توزیع باقی مانده، شامل:

- 大模型:对手写分布执行确定性软max,便于解析验证接受概率数学。
- 草稿模型: برای توزیع مدل های بزرگ ایجاد اختلال
- 接受/ رد چرخه، تولید یک توزیع در حاشیه مشابه با نمونه مستقیم

`code/main.rs`Rust 移植 نسخه از نمایش را در اختیار دارد، تنها با استفاده از استاندارد با Python متفاوت است اما نتیجه گیری چاپ شده با هم مطابقت دارد.

```bash
python3 code/main.py
rustc --edition 2021 -O code/main.rs -o /tmp/lesson && /tmp/lesson
```

### 第1 步: رد کردن 步骤

```python
def accept_or_reject(q_prob, p_prob, draft_token, u):
    ratio = q_prob / p_prob if p_prob > 0 else float("inf")
    return u < min(1.0, ratio)
```

`u`همدستانه`q_prob`نمونه ی اثبات احتمالات کلمه ی طرح را به ارمغان می آورد`p_prob`این طرح در حال حاضر در حال حاضر در حال حاضر در حال انجام است.

### 第2 步:残差分布 (پای دوم: توزیع باقی مانده)

```python
def residual_dist(q, p):
    raw = [max(0.0, qi - pi) for qi, pi in zip(q, p)]
    s = sum(raw)
    return [r / s for r in raw]
```

از هر عنصر`q`减去 `p`, منفی ارزش به طور قطع به صفر, تکرار یکپارچه شدن.

### 第3 步:一次推测步骤( مرحله 3: یک مرحله حدس زدنی)

```python
def spec_step(prefix, q_model, p_model, N, rng):
    drafts = []
    p_probs = []
    ctx = list(prefix)
    for _ in range(N):
        p_dist = p_model(ctx)
        d = sample(p_dist, rng)
        drafts.append(d)
        p_probs.append(p_dist[d])
        ctx.append(d)

    q_dists = [q_model(prefix + drafts[:i]) for i in range(N + 1)]

    for i, d in enumerate(drafts):
        u = rng.random()
        q_prob = q_dists[i][d]
        p_prob = p_probs[i]
        if u < min(1.0, q_prob / p_prob if p_prob > 0 else float("inf")):
            prefix = prefix + [d]
        else:
            res = residual_dist(q_dists[i], p_model(prefix))
            prefix = prefix + [sample(res, rng)]
            return prefix
    prefix = prefix + [sample(q_dists[N], rng)]
    return prefix
```

接受五个,加一个奖励词元,一次验证前向产生六个词元──

### 第4 步:测量接受率 ( مرحله 4: میزان پذیرش اندازه گیری)

در یک طرح مختلف در زیر کیفیت 10،000 بار اجرا شده است، رابطه بین نرخ پذیرش و توزیع طرح و تایید (Kullback) ، باید رابطه مشخصی را مشاهده کند.

### 第5 步:验证分布等价性 ( مرحله 5: برابری توزیع را بررسی کنید)

实测推测循环生成词元的直方图,应与直接从验证模型采样的直方图一致──这是利维亚坦定理的实践体现,卡方检查可确认差异在采样差内──

## 实际应用(استفاده کنید)

تولید:

```bash
# vLLM with EAGLE
vllm serve meta-llama/Llama-3.1-70B-Instruct \
    --speculative-config '{"method": "eagle", "model": "/models/llama-3.1-eagle-70b", "draft_tensor_parallel_size": 1, "num_speculative_tokens": 5}'

# vLLM with vanilla draft model
vllm serve meta-llama/Llama-3.1-70B-Instruct \
    --speculative-config '{"method": "draft_model", "model": "meta-llama/Llama-3.2-1B-Instruct", "num_speculative_tokens": 5}'
```

تا سال 2026، TensorRT-LLM سریعترین مسیر مدیسا را ارائه می دهد.`faster-whisper`برای همس زدن بزرگ 封装了小草稿模型的推测解码

**选择草稿方案：**

| 策略 | 何时选择 | 加速比 |
|----------|--------------|---------|
| 标准草稿（1B/3B Llama 家族） | 快速原型，无需训练 | 1.8–2.3× |
| Medusa 头 | 可以微调验证模型 | 2–3× |
| EAGLE-2 / 3 | 生产环境，追求最高速度 | 3–4× |
| 前瞻解码 | 无草稿、无训练、无额外参数 | 1.3–1.6× |

**何时不使用推测解码：**

- 单序列只生成15 个词元,额外开销占主导.
- با درجه حرارت بالا یا خلاقیت بالا$\alpha$میره پایین
- در ادامه، طرح طرح ها به طور قابل توجهی افزایش می یابد.

## 交付成果(باده اش)

参见 `outputs/skill-spec-decode-picker.md`△ این مهارت برای جدیدترسیم ◎ انتخاب ◎ راه حل ◎ استاندارد ◎ مدوسا ◎ EAGLE ◎ پیش)

## تمرینات

1. **简单。**运行 `code/main.py`, در 50,000 词元 تایید توزیع پیشنهاد شده با مدل تایید مستقیم نمونه توزیع مطابق, کارت آزمون p > 0.05。
2. **中等。**در$\alpha = 0.5, 0.7, 0.85$下绘制加速比((每大模型前向产生的词元数) درباره $N$    $\alpha$最优 $N$△  提示: هر تجربی تست شده$(1 - \alpha^{N+1}) / (1 - \alpha)$◊)
3. **困难。**实现微型medusa:取第14 课综合实践 GPT,添加 3 额外语言模型头,预测 t+2、t+3、t+4── 上用联合多头损失训练,与截断相同模型得到的标准草稿比较接受率在小巧克力上
4. **困难。**实现回滚: از 10 词元前 KV 缓存开始,输入 5 草稿,模拟在位置 3 拒绝――验证下次代读取缓存正确对应前加前 2 已接受草稿──

## 关键术语(شهرهای کلیدی)

| 术语 | 常见说法 | 实际含义 |
|------|-----------------|-----------------------|
| 草稿模型（Draft model） | “便宜的那个” | 提出候选词元的较小模型，通常比验证模型便宜 10–50 倍。 |
| 验证模型（Verifier） | “大的那个” | 我们要保持其分布的目标模型，每推测步骤运行一次。 |
| 接受率（Acceptance rate，$\alpha$） | “草稿多常正确” | 验证模型接受草稿的逐词元概率，通常 0.7–0.9。 |
| 残差分布（Residual distribution） | “拒绝后的备用分布” | 归一化的 `(q - p)_+`，拒绝时从中采样可保留验证模型分布。 |
| 奖励词元（Bonus token） | “免费的那个” | 全部 N 个草稿被接受时，再从验证模型下一步分布采样一个。 |
| Medusa | “无独立草稿的推测” | 验证模型上的多个语言模型头并行预测 t+1..t+k。 |
| EAGLE | “隐藏状态草稿” | 以验证模型最后一层隐藏状态为条件的微型 Transformer 草稿。 |
| 前瞻解码（Lookahead decoding） | “Jacobi 迭代” | 通过不动点迭代自我推测，无需草稿模型。 |
| 树注意力（Tree attention） | “同时验证多个候选” | 同时考虑多条草稿续写的分支验证。 |
| KV 回滚（KV rollback） | “撤销拒绝的草稿” | 临时 KV 缓冲区，接受时提交，拒绝时丢弃。 |

## 延伸阅读( ادامه مطلب)

- [Leviathan、Kalman、Matias（2023）：通过推测解码实现 Transformer 快速推理（Fast Inference from Transformers via Speculative Decoding）](https://arxiv.org/abs/2211.17192): الگوریتم های اصلی و تعیین قیمت های برابر
- [Chen 等（2023）：用推测采样加速大语言模型解码（Accelerating Large Language Model Decoding with Speculative Sampling）](https://arxiv.org/abs/2302.01318): هم期 مطرح,伯努利 انکار اثبات واضح
- [Cai 等（2024）：Medusa：具有多个解码头的简易大语言模型推理加速框架（Medusa: Simple LLM Inference Acceleration Framework with Multiple Decoding Heads）](https://arxiv.org/abs/2401.10774): مِدُسا 论文与树注意力验证。
- [Li 等（2024）：EAGLE：推测采样需要重新思考特征不确定性（EAGLE: Speculative Sampling Requires Rethinking Feature Uncertainty）](https://arxiv.org/abs/2401.15077):Eagle-1, Hid Hidden Status Conditions草稿
- [Li 等（2024）：EAGLE-2：用动态草稿树加速语言模型推理（EAGLE-2: Faster Inference of Language Models with Dynamic Draft Trees）](https://arxiv.org/abs/2406.16858):Eagle-2،动态树深度
- [Li 等（2025）：EAGLE-3：通过训练时测试扩大大语言模型推理加速（EAGLE-3: Scaling up Inference Acceleration of Large Language Models via Training-Time Test）](https://arxiv.org/abs/2503.01840):EGLE-3:
- [Fu 等（2024）：用前瞻解码打破大语言模型推理的串行依赖（Break the Sequential Dependency of LLM Inference Using Lookahead Decoding）](https://arxiv.org/abs/2402.02057):无草稿的前方案──
- [vLLM 文档：推测解码（Speculative Decoding）](https://docs.vllm.ai/en/latest/features/spec_decode.html): وارد تمام چهار طرح های تولید معمولی
- [SafeAILab / EAGLE 参考实现](https://github.com/SafeAILab/EAGLE):EGLE-1/2/3 参考代码──
