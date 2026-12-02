# 推测解码:起草、验证、重复(Sự giải mã dự đoán  Dự thảo, xác minh, lặp lại)

> Bản thân trở lại mã giải mã là hàng loạt, mỗi từ chờ đợi trước một. Ước đoán mã giải mã phá vỡ chuỗi phụ thuộc này: mô hình chi phí thấp bắt đầu N 个 từ, mô hình chi phí cao một lần trước tiến hành kiểm tra tất cả N 个. Ước thảo chính xác khi, một lần mô hình lớn tiến tới hoàn thành N 次生成.

**Type:** Build
**Languages:** Python, Rust
**Prerequisites:** 阶段 7 · 07（GPT 因果语言模型），阶段 7 · 12（KV 缓存与 Flash Attention）
**Time:** ~60 分钟

## 问题(Vấn đề)

70B                                                                                                                                                                                                                                                              $5 \times 3 + 30 = 45$ms, tối đa chấp nhận 5 个词元; trực tiếp tạo nên`5×30 = 150 ms`                                                                                                                                                                                                                                                              

Kỹ thuật này phải duy trì phân phối. Leviathan v.v. (được đưa ra vào năm 2023) và các mô hình thử nghiệm cùng kỳ, đảm bảo các chuỗi xuất và các chuỗi phát triển độc lập của mô hình lớn.**分布完全相同**Không hy sinh chất lượng, chỉ tăng tốc.

4 loại bản thảo 验证组合主导 2026 年推理:

1. **标准推测解码（Vanilla speculative，Leviathan，2023）。**独立草稿模型,如 Llama 3 1B,加验证模型,如 Llama 3 70B──
2. **Medusa（Cai，2024）。**Nhiều giải pháp trên mô hình chứng minh và các vị trí dự đoán`t+1..t+k`, không cần mô hình bản thảo độc lập
3. **EAGLE 家族（Li，2024、2025）。**轻量草稿复用验证模型隐藏状态, có tỷ lệ chấp nhận cao hơn so với quy trình tiêu chuẩn, thường nhanh hơn 34倍.
4. **前瞻解码（Lookahead decoding，Fu，2024）。**Jacobi 代, hoàn toàn không cần mô hình bản thảo.

Năm 2026 tất cả các công nghệ sản xuất 默认提供推测解码──vLLM、TensorRT-LLM、SGLang、llama.cpp 至少都支持标准方案和EAGLE-2.

## 概念(The Concept)

### 核心算法 (Điều cơ bản của thuật toán)

给定验证模型 $M_q$Với mô hình bản thảo rẻ hơn$M_p$- Có thể là:

1. 设 $x_1 \ldots x_k$Vì đã giải mã trước 🏼
2. **起草**:用 $M_p$自归提出 $d_{k+1}, d_{k+2}, \ldots, d_{k+N}$,草稿概率为 $p_1 \ldots p_N$
3. **并行验证**: trong $x_1 \ldots x_k, d_{k+1}, \ldots, d_{k+N}$上运行 một lần $M_q$, lấy vị trí$k+1 \ldots k+N+1$                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                             $q_1 \ldots q_{N+1}$
4. **从左至右接受或拒绝草稿词元**: đối với mỗi người$i$, theo tỷ lệ$\min(1, q_i(d_i) / p_i(d_i))$接受──
5. Ở vị trí $j$Lần đầu tiên từ chối, từ phân phối$(q_j - p_j)_+$采样 $t_j$                                                                                                                                                                                                                                                              $j$之后所有草稿──
6. Nếu tất cả$N$个都接受, từ $q_{N+1}$额外采样一个 $t_{N+1}$,即免费奖励词元──

Các kỹ thuật phân bố chênh lệch là quan trọng trong toán học, để phân bố xuất chính xác bằng với $M_q$Từ 0 đến 0

### 什么决定加速比 ((Điều gì quyết định tốc độ)

设 $\alpha$Đối với mỗi bản thảo từ元 dự kiến chấp nhận tỷ lệ,$c$Đối với dự thảo và chi phí kiểm tra:

- 朴素生成每词元调用一次大模型──
- $\alpha$较高时,推测解码 mỗi $(1 - \alpha^{N+1}) / (1 - \alpha) \approx 1/(1-\alpha)$个词元调用一次大模型──

典型经验:$\alpha = 0.75$$N = 5$Trong khi đó, việc sử dụng mô hình lớn giảm 3 lần.

**$\alpha$ 取决于：**

- 草稿接近验证模型的程度──同家族、同训数据可显著提高$\alpha$
- 解码策略──贪心草稿对贪心验证模型时 $\alpha$Cao; nhiệt độ có thể phù hợp hơn, tỷ lệ chấp nhận giảm.
- 任务类型──代码和结构化输出更可预测, tỷ lệ chấp nhận cao hơn; tự do创作 chấp nhận thấp hơn──

### Medusa:没有草稿模型的草稿(Medusa  dự thảo mà không có mô hình dự thảo)

Medusa sử dụng mô hình chứng minh trên thêm đầu tư thay thế mô hình thảo luận.`t`- Có thể là:

```
共享主干 → 隐藏状态 h_t
    ├── head_0：预测 t+1 的词元（标准语言模型头）
    ├── head_1：预测 t+2 的词元
    ├── head_2：预测 t+3 的词元
    ├── head_3：预测 t+4 的词元
```

Mỗi đầu đầu đầu đầu đầu đầu đầu đầu đầu đầu đầu đầu đầu đầu đầu đầu đầu đầu đầu đầu đầu đầu đầu đầu đầu đầu đầu đầu đầu đầu đầu đầu đầu đầu đầu đầu đầu đầu đầu đầu đầu đầu đầu đầu đầu đầu đầu đầu đầu đầu đầu đầu đầu đầu đầu đầu đầu đầu đầu đầu đầu đầu đầu đầu đầu đầu đầu đầu đầu đầu đầu đầu đầu đầu đầu đầu đầu đầu đầu đầu đầu đầu đầu đầu đầu đầu đầu đầu đầu đầu đầu đầu đầu đầu đầu đầu đầu đầu đầu đầu đầu đầu đầu đầu đầu đầu đầu đầu đầu đầu đầu đầu đầu đầu đầu đầu đầu đầu đầu đầu đầu đầu đầu đầu đầu đầu đầu đầu đầu đầu đầu đầu đầu đầu đầu đầu đầu đầu đầu đầu đầu đầu đầu đầu đầu đầu đầu đầu đầu đầu đầu đầu đầu đầu đầu đầu đầu đầu đầu đầu đầu đầu đầu đầu đầu đầu đầu đầu đầu đầu đầu đầu đầu đầu đầu đầu đầu đầu đầu đầu đầu đầu đầu đầu đầu đầu đầu đầu đầu đầu đầu đầu đầu đầu đầu đầu đầu đầu đầu đầu đầu đầu đầu đầu đầu đầu đầu đầu đầu đầu đầu đầu đầu đầu đầu đầu đầu đầu đầu đầu đầu đầu đầu đầu đầu đầu đầu đầu đầu đầu đầu đầu đầu đầu đầu đầu đầu đầu đầu đầu đầu đầu đầu đầu đầu đầu đầu đầu đầu đầu đầu đầu đầu đầu đầu đầu đầu đầu đầu đầu đầu đầu đầu đầu đầu đầu đầu đầu đầu đầu đầu đầu đầu đầu đầu đầu đầu đầu đầu đầu đầu đầu đầu đầu đầu đầu đầu đầu đầu đầu đầu đầu đầu đầu đầu đầu đầu đầu đầu đầu đầu đầu đầu đầu đầu đầu đầu đầu đầu đầu đầu đầu đầu đầu đầu đầu đầu đầu đầu đầu đầu đầu đầu đầu đầu đầu đầu đầu đầu đầu đầu đầu đầu đầu đầu đầu đầu đầu đầu đầu đầu đầu đầu đầu đầu đầu đầu đầu đầu đầu đầu đầu đầu đầu đầu đầu đầu đầu đầu đầu đầu đầu đầu đầu đầu đầu đầu đầu đầu đầu đầu đầu đầu đầu đầu đầu đầu đầu đầu đầu đầu đầu đầu đầu đầu đầu đầu đầu đầu đầu đầu đầu đầu đầu đầu đầu đầu đầu đầu đầu đầu đầu đầu đầu đầu đầu đầu đầu đầu đầu đầu đầu đầu đầu đầu đầu đầu đầu đầu đầu đầu đầu đầu đầu đầu đầu đầu đầu đầu đầu đầu đầu đầu đầu đầu đầu đầu đầu đầu đầu đầu đầu đầu đầu đầu đầu đầu đầu đầu đầu đầu đầu đầu đầu đầu đầu đầu đầu đầu đầu đầu đầu đầu đầu đầu đầu đầu đầu đầu đầu đầu đầu đầu đầu đầu đầu đầu đầu đầu đầu đầu đầu đầu đầu đầu đầu đầu đầu đầu đầu đầu đầu đầu đầu đầu đầu đầu đầu đầu đầu đầu đầu đầu đầu đầu đầu đầu đầu đầu

优点是没有第二模型――缺点是增加训练参数,需要约1B词元的监督微调阶段,接受率略低于具有优质草稿模型的标准推测解码――

### Eagle: Reuse hidden state get better草稿 ((Eagle  bản thảo tốt hơn bằng cách tái sử dụng các trạng thái ẩn)

EAGLE-1/2/3 ((Li 等,20242025) sử dụng mô hình Transformer mô hình sơ đồ, thường là 1 tầng, mô hình nhận chứng nhận là tầng cuối cùng của trạng thái ẩn.

EAGLE-3(2025) tăng thêm ứng cử viên viết bài viết cây tìm kiếm。vLLM 和 SGLang sẽ EAGLE-2/3 作为Llama 3/4 与Qwen 3 的默认推测路径。

### KV 缓存的协调(KV cache nhảy)

验证把 $N$个草稿词元一次前向送入验证模型,其 KV 缓存增长 $N$ Nếu từ chối một phần bản thảo, phải quay lại để lưu trữ cho đến khi đã chấp nhận trước  độ dài

生产实现(vLLM của `--speculative-config`、TensorRT-LLM của LookaheadDecoder) sử dụng tạm thời KV 缓冲区 xử lý vấn đề này:

```figure
draft-verify-tokens
```

## 动手实现(Construit It)

参见 `code/main.py` thực hiện các thuật toán cơ bản, tức là từ chối các bước và phân bố chênh lệch, bao gồm:

- 大模型: đối với tác giả viết phân bố thực hiện xác định tính softmax, dễ dàng để phân tích xác định chấp nhận xác suất toán học。
- 草稿模型: đối với phân bố mô hình lớn
- Chuyện chấp nhận/ từ chối, tạo ra phân bố bên cạnh giống như mẫu trực tiếp.

`code/main.rs`Rust 移植 phiên bản của biểu diễn có cùng hàm với, chỉ sử dụng standard library.

```bash
python3 code/main.py
rustc --edition 2021 -O code/main.rs -o /tmp/lesson && /tmp/lesson
```

### 第 1 步: từ chối 步骤(Bước 1: bước từ chối)

```python
def accept_or_reject(q_prob, p_prob, draft_token, u):
    ratio = q_prob / p_prob if p_prob > 0 else float("inf")
    return u < min(1.0, ratio)
```

`u`là số bình thường,`q_prob`là xác định mô hình trao cơ hội của phác thảo từ,`p_prob`Đó là xác suất mô hình bản thảo. Leviathan  định lý, việc đưa ra quyết định này cộng với việc từ chối các mẫu dư thừa, xác định việc phân phối mô hình chứng minh.

### 第 2 步:残差分布 (Phase 2: phân phối dư thừa)

```python
def residual_dist(q, p):
    raw = [max(0.0, qi - pi) for qi, pi in zip(q, p)]
    s = sum(raw)
    return [r / s for r in raw]
```

个元素 từ `q`减去 `p`, giá trị âm tính là 0, tái hợp, tái hợp, tái phân phối.

### 第 3 步:一次推测步骤(Bước 3: một bước đầu cơ)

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

### 第 4 步:测量接受率 (Phase 4: đo lường tỷ lệ chấp nhận)

Trong một loạt các bài viết khác nhau, có thể xem xét các quan hệ giữa tỷ lệ chấp nhận và phân bố bản thảo/thiết kế.

### 第5 步:验证分布等价性 (Phase 5: kiểm tra sự tương đương phân phối)

Thực nghiệm 推测 vòng tạo từ, nên phù hợp với trực tiếp từ các mô hình thử nghiệm. Đây là thực tế của lý thuyết Leviathan, các bài kiểm tra có thể xác nhận sự khác biệt trong các sai lầm trong các mẫu.

## 实际应用( Sử dụng nó)

生产部署:

```bash
# vLLM with EAGLE
vllm serve meta-llama/Llama-3.1-70B-Instruct \
    --speculative-config '{"method": "eagle", "model": "/models/llama-3.1-eagle-70b", "draft_tensor_parallel_size": 1, "num_speculative_tokens": 5}'

# vLLM with vanilla draft model
vllm serve meta-llama/Llama-3.1-70B-Instruct \
    --speculative-config '{"method": "draft_model", "model": "meta-llama/Llama-3.2-1B-Instruct", "num_speculative_tokens": 5}'
```

截至 2026年中, TensorRT-LLM 提供最快的梅杜萨路径──`faster-whisper`Để thầm lớn 封装了小草稿模型的推测解码──

**选择草稿方案：**

| 策略 | 何时选择 | 加速比 |
|----------|--------------|---------|
| 标准草稿（1B/3B Llama 家族） | 快速原型，无需训练 | 1.8–2.3× |
| Medusa 头 | 可以微调验证模型 | 2–3× |
| EAGLE-2 / 3 | 生产环境，追求最高速度 | 3–4× |
| 前瞻解码 | 无草稿、无训练、无额外参数 | 1.3–1.6× |

**何时不使用推测解码：**

- 单序列 chỉ tạo ra 15 个词元,额外开销占主导.
- Tăng sáng tạo hoặc nhiệt độ cao,$\alpha$会下降.
- Trong bộ phận bảo tồn, mô hình bản thảo sẽ tăng khả năng lưu trữ.

## 交付成果(Ship It)

参见 `outputs/skill-spec-decode-picker.md`△该技能为新推理负载选择推测解码策略(标准、Medusa、EAGLE、前) 与调节参数(N、草稿温度)

## 练习(Các bài tập)

1. **简单。**运行 `code/main.py`, trên 50.000 từ xác nhận phân bố đoán và mô hình xác nhận trực tiếp theo phân bố, kiểm tra tính p > 0.05。
2. **中等。**Trong $\alpha = 0.5, 0.7, 0.85$下绘制加速比(每大模型前向产生的词元数) về $N$       $\alpha$最优 $N$△  提示: mỗi验证调用的预期词元数 = $(1 - \alpha^{N+1}) / (1 - \alpha)$◊)
3. **困难。**实现微型Medusa:取第14 课综合实践 GPT,添加 3 额外语言模型头,预测 t+2、t+3、t+4── 上用联合多头损失训练,与截断相同模型得到的标准草稿比较接受率在小学上使用联合多头损失训练,与截断相同模型得到的标准草稿比较率──
4. **困难。**实现回滚: từ 10 词元前 KV 缓存开始,输入 5 草稿,模拟在位置 3 拒绝――验证下次代读取缓存正确对应前加前 2 已接受草稿──

## 关键术语(Key Terms)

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

## 延伸阅读(Vì tiếp tục đọc)

- [Leviathan、Kalman、Matias（2023）：通过推测解码实现 Transformer 快速推理（Fast Inference from Transformers via Speculative Decoding）](https://arxiv.org/abs/2211.17192): Core algorithm và giá trị tương đương
- [Chen 等（2023）：用推测采样加速大语言模型解码（Accelerating Large Language Model Decoding with Speculative Sampling）](https://arxiv.org/abs/2302.01318): cùng kỳ đề xuất, Bernuly từ chối chứng minh rõ ràng.
- [Cai 等（2024）：Medusa：具有多个解码头的简易大语言模型推理加速框架（Medusa: Simple LLM Inference Acceleration Framework with Multiple Decoding Heads）](https://arxiv.org/abs/2401.10774): Medusa 论文与树注意力验证。
- [Li 等（2024）：EAGLE：推测采样需要重新思考特征不确定性（EAGLE: Speculative Sampling Requires Rethinking Feature Uncertainty）](https://arxiv.org/abs/2401.15077):EGLE-1, 隐藏状态条件草稿
- [Li 等（2024）：EAGLE-2：用动态草稿树加速语言模型推理（EAGLE-2: Faster Inference of Language Models with Dynamic Draft Trees）](https://arxiv.org/abs/2406.16858):EAGLE-2, động thái 树深度
- [Li 等（2025）：EAGLE-3：通过训练时测试扩大大语言模型推理加速（EAGLE-3: Scaling up Inference Acceleration of Large Language Models via Training-Time Test）](https://arxiv.org/abs/2503.01840):EGLE-3:
- [Fu 等（2024）：用前瞻解码打破大语言模型推理的串行依赖（Break the Sequential Dependency of LLM Inference Using Lookahead Decoding）](https://arxiv.org/abs/2402.02057):无草稿的前方案──
- [vLLM 文档：推测解码（Speculative Decoding）](https://docs.vllm.ai/en/latest/features/spec_decode.html): nhập vào tất cả bốn phương pháp điển hình của sản xuất
- [SafeAILab / EAGLE 参考实现](https://github.com/SafeAILab/EAGLE):EGLE-1/2/3 参考代码──
