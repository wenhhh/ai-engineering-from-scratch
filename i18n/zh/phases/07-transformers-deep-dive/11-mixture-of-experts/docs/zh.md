# 混合专家(专家组合,中外部)

> 密 70B变压器为每个词元激活所有参数;671B MoE 每个词元只激活 37B,但在各种基准测试中胜出.稀疏性是这十年最重要的扩展思想.

**Type:** Build
**Languages:** Python, Rust
**Prerequisites:** 阶段 7 · 05（完整 Transformer），阶段 7 · 07（GPT）
**Time:** ~45 分钟

## 问题问题问题

密变压器 推理浮点运算量等于参数乘以2 (前向传播) ⋅扩大密模型,每个词元必须支付全部成本――到2024年,前沿模型撞上计算墙:要显然变聪明,每个词元FLOPs就必须指数增长――

混合专家打破这个关联.$E$个独立专家,加一个为每一个词选择 $k$个专家的路由器――总参数 = $E \times \text{FFN size}$动态 动态 动态 动态 动态 动态 动态 动态 动态 动态 动态 动态 动态 动态 动态 动态 动态 动态 动态 动态 动态 动态 动态 动态 动态 动态 动态 动态 动态 动态 动态 动态 动态 动态 动态 动态 动态 动态 动态 动态 动态 动态 动态$k \times \text{FFN size}$△2026年典型配置为$E=256$,我知道.$k=8$│ 存储随$E$扩展,计算随$k$扩展.

2026年前沿模型几乎全是MoE:DeepSeek-V3(总计671B / 激活37B) 、混合8×22B、Qwen2.5-MoE、Llama 4、Kimi K2、gpt-oss──人工分析 独立排行榜前10 名开源模型全部是MoE──

## 概念:概念

![MoE 层：路由器为每词元从 E 个专家中选择 k 个](../assets/moe.svg)

### 替换FFN(FFN交换)

密变压器 模块:

```
h = x + attn(norm(x))
h = h + FFN(norm(h))
```

模块:

```
h = x + attn(norm(x))
scores = router(norm(h))              # (N_tokens, E)
top_k = argmax_k(scores)              # 每词元从 E 个专家中选择 k 个
h = h + sum_{e in top_k}(
        gate(scores[e]) * Expert_e(norm(h))
    )
```

每个专家都是独立的FFN,通常为SwiGLU.`k`个专家,获得其输出门控混合.

### 负载均衡问题 (负载平衡问题)

如果路由器把90%的词汇送入专家3,其他专家就会饿了.

1. **辅助负载均衡损失（Auxiliary load-balancing loss）**增加与专家使用率差比例的惩罚──有效,但增加一个超参数和第二级信号──
2. **专家容量与词元丢弃（Expert capacity + token dropping）**专家最多处理 $C \times N/E$个词元,溢出词元跳过这个层――损害质量――
3. **无辅助损失均衡（Auxiliary-loss-free balancing）**由于这些问题,我们必须要做出更多的努力,以便在2024年中获得更好的教育.

查各专家使用率高于或低于目标,将偏置调整.`±γ`△选择使用`scores + bias`专家概率仍在使用中不变`scores`◎ 路由与表达由此解──

### 共享专家(共享专家)

通过"深度搜索" (DeepSeek-V2/V3) 专家将分为*共享*与*路由*两类.

### 细粒度专家(细粒专家)

经典的Moe:GShard,Switch 中,每个专家与完整的FFN同宽.`E`较小(864),`k`较小(12)。

现代细粒度 MoE(DeepSeek-V3、Qwen-MoE) 中,每个专家更窄,为FFN 大小的1/8──$E$较大(256+),$k$也更大(8+) △总参数相同,组合数却增长得更快,每词元有$\binom{256}{8} \approx 400$质量提高,延迟不变.

### 成本概况(成本配置文件)

每个词元、每层:

| 配置 | 每词元激活参数 | 总参数 |
|--------|-----------------------|--------------|
| Mixtral 8×22B | ~39B | 141B |
| Llama 3 70B（稠密） | 70B | 70B |
| DeepSeek-V3 | 37B | 671B |
| Kimi K2（MoE） | ~32B | 1T |

密拉马370B几乎在所有基准测试中击败了 DeepSeek-V3.**每词元实际激活 FLOPs 更少**参数更多意味着知识更多,激活FLOPs更多意味着每字元计算更多.

### 代价:内存(捕获:记忆)

不管哪些专家激活,全部专家都驻留在GPU──671B 模型的fp16 权重需要约1.3TB 显存──部署前沿MoE 需要专家并行(专家并行:将专家分片到多个GPU,经网络路由词元──延迟由全互联网(所有) 通信而不是矩阵乘法主导──

```figure
expert-routing
```

## 动手实现(建立它)

参见`code/main.py`纯标准库构建紧密的MoE层,包括:

- `n_experts=8`个类SwiGLU 专家(为演示,每个只有一层线性层)
- 路由上方
- 软max 归一化门控权重
- 通过每一个专家偏置实现无助损失平衡

`code/main.rs`是包含相同的函数和演示的Rust移植版本,仅使用标准库.随机数与Python不同,但印出的结论一致.

```bash
python3 code/main.py
rustc --edition 2021 -O code/main.rs -o /tmp/lesson && /tmp/lesson
```

### 第1步:路由器(第一步:路由器)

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

偏置影响选择,不影响门控制权重――这就是DeepSeek-V3的技巧:偏置正确负载不均,却不改变模型预测方向――

### 第2步:让100个词元通过路由器(第二步:通过路由器运行100个代币)

随着各专家的激活频率. 没有偏置时,使用率倾斜;加入偏置更新循环后.`-γ`由于缺乏专家`+γ`),数次代内使用率收到平均分布.

### 第3步:比较参数量 (步骤3:参数数量比较)

印发MoE配置的密等效应参数――仿深度搜索V3:256 个路由专家、1个共享专家、8个激活专家,d_model=7168──总参数惊人,激活数量是密拉马370B的七分之一──

## 实际应用 (使用它)

抱着脸 加载方式:

```python
from transformers import AutoModelForCausalLM, AutoTokenizer
model = AutoModelForCausalLM.from_pretrained("mistralai/Mixtral-8x22B-v0.1")
```

通过"SGLang"提供最快的专家并行路径――两者均自动处理顶级选择与专家并行――

**何时选择 MoE：**
- 预计以更低的每字元推理成本获得前沿质量.
- 拥有足够的现实基础设施和专家合作.
- 工作负载侧重词元生成(聊天、代码),而非长上下文(长文档) 』

**何时不选 MoE：**
- 边缘部署:不管激活多少FLOP,必须支付全部储存成本.
- 延迟关键的单用户服务:专家路由增加开销.
- 小模型(<7B):MoE的质量优势仅仅在超过6B 激活参数的计算值后出现.

## 交付成果(发送它)

参见`outputs/skill-moe-configurator.md`△该技能根据参数预算,训练词元与部署目标,为新MOE 选择E、k 和共享专家布局──

## 练习(练习)

1. **简单。**运行`code/main.py`观察如何在50次代中平衡专家使用率
2. **中等。**用哈希的路由器取代学习路由器 (确定性,无需学习) .
3. **困难。**实现组对策略优化 (Group Relative Policy Optimization,GRPO)式轨迹匹配路由 (DeepSeek-V3.2 技巧):记录推理时激活的专家,梯度计算时强制使用相同路由――在玩具策略梯度环境中测量影响――

## 关键术语(关键条款)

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

## 延伸阅读(进一步阅读)

- [Shazeer 等（2017）：超大规模神经网络：稀疏门控混合专家层（Outrageously Large Neural Networks: The Sparsely-Gated Mixture-of-Experts Layer）](https://arxiv.org/abs/1701.06538)思想起源.
- [Fedus、Zoph、Shazeer（2022）：Switch Transformer：用简单高效的稀疏性扩展至万亿参数模型（Switch Transformer: Scaling to Trillion Parameter Models with Simple and Efficient Sparsity）](https://arxiv.org/abs/2101.03961),,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,.
- [Jiang 等（2024）：Mixtral 专家混合（Mixtral of Experts）](https://arxiv.org/abs/2401.04088)混合物 8×7B
- [DeepSeek-AI（2024）：DeepSeek-V3 技术报告（DeepSeek-V3 Technical Report）](https://arxiv.org/abs/2412.19437)预测:MLA、无辅助损失 MoE 与多词元预测
- [Wang 等（2024）：混合专家的无辅助损失负载均衡策略（Auxiliary-Loss-Free Load Balancing Strategy for Mixture-of-Experts）](https://arxiv.org/abs/2408.15664)基于偏偏的平衡论文
- [Dai 等（2024）：DeepSeekMoE：迈向混合专家语言模型的极致专家专门化（DeepSeekMoE: Towards Ultimate Expert Specialization in Mixture-of-Experts Language Models）](https://arxiv.org/abs/2401.06066)课程: 课程: 课程: 课程: 课程: 课程: 课程: 课程: 课程: 课程: 课程: 课程: 课程: 课程: 课程: 课程: 课程: 课程: 课程: 课程: 课程: 课程: 课程: 课程: 课程: 课程: 课程: 课程: 课程: 课程: 课程: 课程: 课程: 课程: 课程: 课程: 课程: 课程: 课程: 课程: 课程: 课程: 课程: 课程: 课程: 课程: 课程: 课程: 课程: 课程: 课程: 课程: 课程: 课程: 课程: 课程: 课程: 课程: 课程: 课程: 课程: 课程: 课程: 课程: 课程: 课程: 课程: 课程: 课程: 课程: 课程: 课程: 课程: 课程: 课程: 课程: 课程: 课程: 课程: 课程: 课程: 课程: 课程: 课程: 课程: 课程: 课程: 课程: 课程: 课程: 课程: 课程: 课程: 课程: 课程:
- [Kim 等（2022）：DeepSpeed-MoE：推进混合专家推理与训练（DeepSpeed-MoE: Advancing Mixture-of-Experts Inference and Training）](https://arxiv.org/abs/2201.05596)专家论文:原始共享专家论文:
