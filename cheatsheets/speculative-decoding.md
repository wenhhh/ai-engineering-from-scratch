---
id: speculative-decoding
title: 投机解码：草稿模型、EAGLE 与 MTP
code: SD
subtitle: 在不损失生成质量的前提下草稿并验证：标准草稿、Medusa、EAGLE-3 与 MTP、加速比公式、vLLM 配置及门禁。
hue: 252
sources: phases/07-transformers-deep-dive/16-speculative-decoding, phases/10-llms-from-scratch/15-speculative-decoding-eagle3, phases/10-llms-from-scratch/18-multi-token-prediction, phases/10-llms-from-scratch/25-speculative-decoding, phases/17-infrastructure-and-production/05-eagle3-speculative-decoding, phases/19-capstone-projects/14-speculative-decoding-server
source_hash: defbe2502f92af6a
---

## 草稿方案横向对比
type: comparison
from: phases/10-llms-from-scratch/15-speculative-decoding-eagle3/docs/en.md, phases/10-llms-from-scratch/18-multi-token-prediction/docs/en.md, phases/07-transformers-deep-dive/16-speculative-decoding/docs/en.md

| 维度 | 标准草稿模型（Vanilla） | Medusa | EAGLE-3 | MTP（DeepSeek-V3） |
|---|---|---|---|---|
| 草稿方式 | 独立小型 LLM | 验证器顶层附加 LM 头 | 多层特征融合 + TTT | 1 个 Transformer 块 + 投影 |
| 训练时机 | 复用已有小模型 | 验证器上的 SFT 阶段 | 预训练之后 | 预训练期间同步训练 |
| 训练成本 | 无 | ~1B SFT 词元 | ~60–200B 词元 | 预训练约慢 10% |
| `α` 接受率 | 0.55–0.70 | 0.65–0.75 | 0.88–0.92 | 深度 1 时 0.80+ |
| 加速比 | 1.8–2.3× | 2–3× | 3.5–6.5× | 1.8× |
| 第二模型 | 需要 | 不需要 | 极小草稿头 | 不需要，属主模型一部分 |
| 复用权重 | 可 | 需微调 | 可 | 不可，需重训 |

## 单步投机解码流程
type: flow
from: phases/07-transformers-deep-dive/16-speculative-decoding/docs/en.md, phases/10-llms-from-scratch/15-speculative-decoding-eagle3/docs/en.md

1. **Draft**: 廉价草稿模型 $M_p$ 提出 $N$ 个候选词元，概率为 $p_1 \ldots p_N$。
2. **Verify**: 验证器 $M_q$ 在前缀加草稿上单次前向，返回 $q_1 \ldots q_{N+1}$。
3. **Accept**: 从左向右依次以概率 $\min(1, q_i(d_i) / p_i(d_i))$ 接受。
4. **Reject**: 遇到首个拒绝时从归一化的 $(q_j - p_j)_+$ 采样，并丢弃后续草稿。
5. **Bonus**: 当全部 $N$ 个都获接受时，从 $q_{N+1}$ 额外采样 1 个奖励词元。
6. **Roll back**: 将 KV 缓存回滚截断至已接受的前缀长度。
7. **Result**: 输出分布与单独运行验证器完全一致。

## 代码中的投机循环
type: annotated-code
lang: python
from: phases/10-llms-from-scratch/15-speculative-decoding-eagle3/code/main.py

```python
for i, d in enumerate(drafts):
    u = rng.random()
    ratio = q_prob / p_prob if p_prob > 0 else float("inf")   # q 为验证器，p 为草稿模型
    if u < min(1.0, ratio):
        emitted.append(d)
        kv.extend(1)   # 接受：KV 缓存前进一步
    else:
        correction = sample(residual(q, p), rng)   # 从归一化的 (q - p)+ 残差采样
        emitted.append(correction)
        kv.truncate_to(prefix_len + len(emitted))   # 回滚多余的 KV 缓存
        return emitted, 1   # 消耗一次验证器前向
bonus = sample(q, rng)   # 全部 N 个均被接受：免费多拿一个词元
emitted.append(bonus)
```

## 服务部署栈
type: architecture
from: phases/19-capstone-projects/14-speculative-decoding-server/docs/en.md

```arch
node | client | 1,1 | 请求入口 | chat completions | client
node | server | 2,1 | vLLM 或 SGLang | 每卡一个副本 | process
node | draft | 3,1 | 草稿头 | EAGLE-3 或 ngram | model
node | target | 4,1 | 目标模型 | FP8 或 INT4 量化 | gpu
node | verify | 4,2 | 验证前向 | 单次校验 k 个草稿 | process
node | stream | 3,2 | 词元流 | 已接受前缀返客户端 | client
node | metrics | 2,2 | 监控指标 | 接受率/排队/p99 | store
node | hpa | 1,2 | HPA | 按排队等待扩缩 | queue
edge | client | server |
edge | server | draft |
edge | draft | target | k 词元
edge | target | verify |
edge | verify | stream | 接受与重采
edge | stream | metrics |
edge | metrics | hpa |
```

## 常用命令
type: command-table
span: 2
from: phases/07-transformers-deep-dive/16-speculative-decoding/docs/en.md, phases/10-llms-from-scratch/15-speculative-decoding-eagle3/docs/en.md, phases/10-llms-from-scratch/25-speculative-decoding/code/main.py

| 命令 | 作用 |
|---|---|
| `vllm serve <model> --speculative-config '{"method": "eagle", "model": "<draft>", "num_speculative_tokens": 5}'` | 启用 EAGLE 草稿头 |
| `--speculative-config '{"method": "draft_model", "model": "meta-llama/Llama-3.2-1B-Instruct", "num_speculative_tokens": 5}'` | 启用标准独立草稿模型 |
| `--speculative-config '{"model": "<draft>", "num_speculative_tokens": 5, "method": "eagle3"}'` | 启用 EAGLE-3 草稿 |
| `python main.py --vocab 64 --alpha 0.75 --k 4 --samples 50000` | 运行拒绝采样规则、alpha 扫描与树掩码演示 |

## 课程核心函数
type: task-table
from: phases/07-transformers-deep-dive/16-speculative-decoding/code/main.py, phases/10-llms-from-scratch/15-speculative-decoding-eagle3/code/main.py, phases/10-llms-from-scratch/18-multi-token-prediction/code/main.py, phases/10-llms-from-scratch/25-speculative-decoding/code/main.py, phases/17-infrastructure-and-production/05-eagle3-speculative-decoding/code/main.py, phases/19-capstone-projects/14-speculative-decoding-server/code/main.py

| 任务 | 代码 |
|---|---|
| 计算拒绝后的残差分布 | `residual(q, p)` |
| 含 KV 回滚的单步投机 | `spec_step(q, p, N, kv, rng)` |
| 每次验证期望产出词元数 | `expected_tokens_per_verify(alpha, N)` |
| 单词元实际墙钟耗时 | `wall_time_per_token(alpha, N, c)` |
| 给定配置的理论加速比 | `expected_speedup(p)` |
| 构造树形验证注意力掩码 | `tree_attention_mask(tree)` |
| 校验采样分布无偏性 | `chi_square(observed, expected)` |
| 读取实测草稿接受率 | `m.acceptance_rate(k)` |

## 加速比数学模型
type: concepts
from: phases/10-llms-from-scratch/15-speculative-decoding-eagle3/docs/en.md, phases/10-llms-from-scratch/25-speculative-decoding/docs/en.md, phases/17-infrastructure-and-production/05-eagle3-speculative-decoding/docs/en.md, phases/10-llms-from-scratch/18-multi-token-prediction/docs/en.md

- **每次验证产出词元数**: $\mathbb{E}[\text{accepted}] = \frac{1 - \alpha^{N+1}}{1 - \alpha}$。
- **示例**: `α = 0.8, K = 4` 时每次前向产出 3.36 个词元。
- **单词元墙钟时间**: `(N * c + 1) / E[accepted]`，其中 `c = cost(draft) / cost(verifier)`。
- **最大杠杆**: 接受率 `α` 对加速比的影响远大于草稿步长 `N`。
- **生产近似式**: `S(alpha, K) = (1 + K*alpha) / (1 + verify_overhead)`。
- **盈亏平衡点**: `alpha_breakeven = verify_overhead / K`，该阈值随并发增大而升高。
- **MTP 损失**: $L_{\text{MTP}} = \frac{\lambda}{D} \sum_{k=1}^{D} L_k$，`lambda` 先取 0.3 后降为 0.1。

## 脚本默认参数
type: defaults
from: phases/10-llms-from-scratch/25-speculative-decoding/code/main.py, phases/17-infrastructure-and-production/05-eagle3-speculative-decoding/code/main.py

| 设置项 | 默认值 | 说明 |
|---|---|---|
| `--vocab` | 32 | 词表大小，至少为 2 |
| `--alpha` | 0.75 | 目标接受率，范围 `(0, 1]` |
| `--k` | 4 | 草稿长度，至少为 1 |
| `--samples` | 20000 | 采样样本数 |
| `--seed` | 0 | 随机种子 |
| `n_tokens` | 1000 | `simulate_tail` 每次模拟的词元数 |

## 故障排查
type: troubleshooting
from: phases/17-infrastructure-and-production/05-eagle3-speculative-decoding/docs/en.md, phases/07-transformers-deep-dive/16-speculative-decoding/docs/en.md, phases/10-llms-from-scratch/15-speculative-decoding-eagle3/docs/en.md, phases/10-llms-from-scratch/25-speculative-decoding/docs/en.md

| 现象 | 原因 | 修复方法 |
|---|---|---|
| 部署后毫无加速 | 投机解码需显式开启 | 显式配置 `speculative_config` |
| 平均 ITL 下降但 P99 ITL 上升 | 被拒绝的草稿需两次前向 | 上线前紧盯 P99 ITL 并调参 |
| 线上流量 `α` 低于 0.55 | 草稿模型仅在通用语料训练 | 训练领域草稿模型或直接关闭 |
| `α` 骤降 | 高温度创意采样导致分布发散 | 回退为普通自回归解码 |
| 高并发下无收益 | 批处理已经打满 GPU 算力 | 在目标并发下实测盈亏平衡点 |
| 拒绝后缓存状态错乱 | `j-1` 之后的缓存条目未清理 | 截断回滚至已接受前缀长度 |
| 小模型上增益微弱 | 草稿相对目标模型省不了多少算力 | 3B 以下模型跳过投机解码 |

## 各草稿方案适用时机
type: tips
from: phases/07-transformers-deep-dive/16-speculative-decoding/docs/en.md, phases/10-llms-from-scratch/18-multi-token-prediction/docs/en.md, phases/17-infrastructure-and-production/05-eagle3-speculative-decoding/docs/en.md, phases/10-llms-from-scratch/15-speculative-decoding-eagle3/docs/en.md

- 无需训练快速原型验证：选用标准小草稿模型。
- 具备微调验证器条件时：选用 Medusa 预测头。
- 生产环境追求极致速度：选用 EAGLE-2 或 EAGLE-3。
- 不想带草稿、不训练也不增参数：选用 lookahead，预期加速 1.3–1.6×。
- 掌控预训练流水线且隐藏维 >= 4096：选用 MTP。
- 最适合交互对话低延迟、代码与 JSON 生成以及长文本续写。
- 输出不足 50 词元或 batch-1 离线作业时跳过投机解码。

## 术语缩写
type: glossary
from: phases/10-llms-from-scratch/15-speculative-decoding-eagle3/docs/en.md, phases/17-infrastructure-and-production/05-eagle3-speculative-decoding/docs/en.md, phases/10-llms-from-scratch/18-multi-token-prediction/docs/en.md, phases/19-capstone-projects/14-speculative-decoding-server/docs/en.md

- **α**: 接受率（Acceptance Rate），验证器接受单个草稿词元的概率。
- **K 或 N**: 草稿长度，通常每次目标模型前向验证 4–8 个词元。
- **EAGLE**: 基于验证器隐藏状态预测的轻量草稿头。
- **TTT**: 训练时测试（Training-Time Test），草稿在训练阶段消费自身输出。
- **MTP**: 多词元预测（Multi-Token Prediction），一次预测后方第 `k` 个词元。
- **P99 ITL**: 开启投机解码后必须监控的尾延迟指标，切勿只看 P50。
- **HPA**: 水平自动扩缩器，应依据队列等待时间而非 CPU 使用率扩缩容。

## 常见问答
type: qa
from: phases/07-transformers-deep-dive/16-speculative-decoding/docs/en.md, phases/10-llms-from-scratch/15-speculative-decoding-eagle3/docs/en.md, phases/10-llms-from-scratch/18-multi-token-prediction/docs/en.md, phases/17-infrastructure-and-production/05-eagle3-speculative-decoding/docs/en.md

- **投机解码会牺牲输出质量吗？** 不会，数学上输出与原验证器分布严格等价。
- **为什么常规解码给投机留出了加速空间？** 解码阶段受内存带宽限制，大量计算单元处于闲置。
- **在 vLLM V1 中如何读取接受率 alpha？** 用 `spec_decode_metrics.accepted_tokens_per_request` 除以草稿长度。
- **EAGLE-3 做了哪些改进？** 去掉特征回归损失，改用训练时测试（TTT）方式训练。
- **为什么 MTP 天然适合作为草稿模块？** 其串行预测模块保留了与解码器一致的因果链条。
