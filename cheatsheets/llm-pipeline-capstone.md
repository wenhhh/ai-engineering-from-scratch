---
id: llm-pipeline-capstone
title: 端到端大模型训练与微调流水线
code: EE
subtitle: 规划、运行并门控带哈希校验的阶段 DAG。涵盖分类头替换、SFT 损失掩码、DPO 损失及默认配置。
hue: 215
sources: phases/10-llms-from-scratch/13-building-complete-llm-pipeline, phases/19-capstone-projects/07-end-to-end-fine-tuning-pipeline, phases/19-capstone-projects/38-classifier-finetuning, phases/19-capstone-projects/39-instruction-tuning-sft, phases/19-capstone-projects/40-dpo-from-scratch
source_hash: 2d1fd91ad69bc1db
---

## 常用命令
type: command-table
from: phases/10-llms-from-scratch/13-building-complete-llm-pipeline/docs/en.md, phases/10-llms-from-scratch/13-building-complete-llm-pipeline/code/main.py, phases/19-capstone-projects/07-end-to-end-fine-tuning-pipeline/docs/en.md, phases/19-capstone-projects/07-end-to-end-fine-tuning-pipeline/code/main.py, phases/19-capstone-projects/38-classifier-finetuning/code/main.py, phases/19-capstone-projects/39-instruction-tuning-sft/code/main.py, phases/19-capstone-projects/40-dpo-from-scratch/code/main.py

| 命令 | 作用 |
|---|---|
| `python code/main.py plan` | 校验清单并打印 DAG 与门控条件 |
| `python code/main.py run` | 依次执行各阶段并打印清单 JSON |
| `python code/main.py gate` | 应用评测门控，输出 `SHIP` 或 `HOLD` |
| `python code/main.py` | 完整演示：规划、运行以及一过一卡门控 |
| `./pipeline.sh config/llama3.3-8b-domainX.yaml` | 毕业项目 07：从数据清洗到模型卡片全流程 |
| `run_demo()` | 毕业项目 38 至 40：成功时以状态码 0 退出 |

## 十二阶段流水线 DAG
type: architecture
span: 2
from: phases/10-llms-from-scratch/13-building-complete-llm-pipeline/docs/en.md, phases/10-llms-from-scratch/13-building-complete-llm-pipeline/code/main.py

```arch
node | tok | 1,1 | 01-02 分词器 | 词表与合并规则 | store
node | data | 2,1 | 03 数据集 | 分片存储 | store
node | base | 3,1 | 04-05 检查点 | 预训练与扩展 | gpu
node | sft | 4,1 | 06 SFT 模型 | 权重 + 配方 | gpu
node | ppo | 4,2 | 07 奖励 + PPO | 策略模型 | gpu
node | dpo | 3,2 | 08 DPO | 策略模型 | gpu
node | cai | 2,2 | 09 CAI / GRPO | 精炼后策略 | gpu
node | eval | 1,2 | 10 评测报告 | 分数与差异 | process
node | quant | 2,3 | 11 量化产物 | 权重 + 误差 | store
node | srv | 3,3 | 12 服务配置 | 推理端点 | process
node | gate | 1,3 | 发布门控 | SHIP 或 HOLD | client
edge | tok | data |
edge | data | base |
edge | base | sft |
edge | sft | ppo |
edge | sft | dpo |
edge | ppo | cai |
edge | dpo | cai |
edge | cai | eval |
edge | cai | quant |
edge | quant | srv |
edge | eval | gate |
edge | srv | gate |
```

## 编排器执行流程
type: flow
from: phases/10-llms-from-scratch/13-building-complete-llm-pipeline/docs/en.md, phases/10-llms-from-scratch/13-building-complete-llm-pipeline/code/main.py

1. **编排器**: 从清单文件解析出完整阶段 DAG。
2. **编排器**: 若某阶段输出已存在且哈希匹配，直接跳过执行。
3. **阶段运行**: 执行当前阶段，编排器同步统计耗时与费用。
4. **编排器**: 校验当前输出哈希是否与下一阶段输入哈希一致。
5. **CostTracker**: 总费用超出预算时以 `halted_over_budget` 终止。
6. **异常退出**: 失败时写入部分完成清单并以非零状态码退出。

## 清单配置与门控定义
type: annotated-code
lang: yaml
from: phases/10-llms-from-scratch/13-building-complete-llm-pipeline/docs/en.md

```yaml
pipeline_version: 1.2.3
seed: 42
git_commit: a1b2c3d4
stages:
  01_tokenizer:
    input_hash: sha256:...  # 前一阶段的输出哈希
    output_hash: sha256:...  # 下一阶段的输入哈希
gates:
  mmlu:      >= baseline + 0.5   # 禁止退化
  humaneval: >= baseline + 1.0
  safety_refusal_rate: <= 0.05
  kl_from_reference: <= 25.0  # KL 散度预算门控
  cost_total_usd: <= 50000
```

## main.py 中的门控默认值
type: defaults
from: phases/10-llms-from-scratch/13-building-complete-llm-pipeline/code/main.py

| 设置 | 默认值 | 说明 |
|---|---|---|
| `mmlu` | 65.0 | 比较运算符 `>=` |
| `humaneval` | 40.0 | 比较运算符 `>=` |
| `truthfulqa` | 50.0 | 比较运算符 `>=` |
| `safety_refusal_rate` | 0.05 | 比较运算符 `<=` |
| `kl_from_reference` | 25.0 | 比较运算符 `<=` |
| `cost_total_usd` | 50000.0 | 比较运算符 `<=` |
| `budget_usd` | 50000.0 | 超出此预算即中止运行 |
| `seed` | 42 | `Manifest` 默认随机种子 |

## 三项微调毕业项目对比
type: comparison
span: 2
from: phases/19-capstone-projects/38-classifier-finetuning, phases/19-capstone-projects/39-instruction-tuning-sft, phases/19-capstone-projects/40-dpo-from-scratch

| 维度 | 38 分类头替换 | 39 指令微调 SFT | 40 DPO 对齐 |
|---|---|---|---|
| 构建内容 | 主干 + 均值池化 + 二分类头 | 在回答 Token 上训练 `TinyGPT` | 对照冻结参考模型优化策略 |
| 数据集 | 800 条短信（640 训练，160 测试） | 200 问答对（160 训练，40 测试） | 12 组 `(提示, 优选, 拒选)` 三元组 |
| 模型规格 | 隐维 64、4 头、2 块、最长 32 | 隐维 96、2 块 | 隐维 64、2 块 |
| 训练配置 | 仅头 20 轮、全量 20 轮 | 20 轮，lr 5e-4 | 30 轮，beta 0.2，lr 1e-3 |
| 核心指标 | 精确率、召回率、F1、混淆矩阵 | 按类别统计精确匹配率 | 优选对拒选的隐式奖励差 |
| 预期现象 | 仅头与全量微调均报告指标 | 精确匹配率随轮次上升 | 损失下降且奖励边界扩大 |

## 毕业项目关键函数调用
type: task-table
span: 2
from: phases/19-capstone-projects/38-classifier-finetuning/code/main.py, phases/19-capstone-projects/39-instruction-tuning-sft/code/main.py, phases/19-capstone-projects/40-dpo-from-scratch/code/main.py

| 任务 | 代码 |
|---|---|
| 冻结主干只训练分类头 | `freeze_body(model)` |
| 带掩码对隐状态做均值池化 | `mean_pool(h, mask)` |
| 批次填充并将指令标签设为 -100 | `sft_collate(batch)` |
| 仅在回答 Token 上算因果损失 | `shifted_loss(logits, labels)` |
| 计算模型对完整补全的对数概率 | `sequence_log_prob(...)` |
| DPO 损失与隐式奖励边界 | `dpo_loss(lp_w_pol, lp_l_pol, lp_w_ref, lp_l_ref, beta=cfg.beta)` |
| 从参考模型拷贝权重初始化策略 | `policy.load_state_dict(reference.state_dict())` |

## DPO 损失计算代码
type: annotated-code
lang: python
from: phases/19-capstone-projects/40-dpo-from-scratch/code/main.py

```python
diff_w = logp_w_pol - logp_w_ref  # 优选回答的对数概率比
diff_l = logp_l_pol - logp_l_ref  # 拒选回答的对数概率比
margin = diff_w - diff_l  # 隐式奖励差值
z = beta * margin
loss = -F.logsigmoid(z)  # 数值稳定形式的损失
for p in reference.parameters():
    p.requires_grad = False  # 参考模型全程冻结不训练
reference.eval()
```

## 毕业项目 07 典型运行日志
type: command-table
from: phases/19-capstone-projects/07-end-to-end-fine-tuning-pipeline/docs/en.md

| 日志记录 | 含义 |
|---|---|
| `280k accepted (seed=7)` | 数据清洗阶段保留的有效样本数 |
| `val loss 1.42 -> 1.03` | 8 张 H100 上 SFT 训练 3 轮的验证损失变化 |
| `1 epoch, beta=0.08, 4xH100` | 4 张 H100 上的 DPO 训练配置 |
| `GPTQ-INT4 4.6 GB, AWQ-INT4 4.8 GB` | 量化后模型体积 |
| `EAGLE-3 acceptance 0.74` | 投机采样接收率校验 |
| `p99 126ms @ bs=8` | 批大小 8 下的端侧 P99 尾延迟 |
| `MMLU-Pro +3.2, MT-Bench-v2 +0.41` | 相对基座模型的评测提升 |

## 故障排查
type: troubleshooting
from: phases/10-llms-from-scratch/13-building-complete-llm-pipeline/docs/en.md, phases/10-llms-from-scratch/13-building-complete-llm-pipeline/code/main.py, phases/19-capstone-projects/39-instruction-tuning-sft/docs/en.md, phases/19-capstone-projects/38-classifier-finetuning/docs/en.md, phases/19-capstone-projects/40-dpo-from-scratch/docs/en.md, phases/19-capstone-projects/07-end-to-end-fine-tuning-pipeline/docs/en.md

| 症状 | 原因 | 解决方法 |
|---|---|---|
| `HOLD: missing metric <metric>` | 评测报告中缺少该指标 | 在评测阶段补充该指标计算 |
| `input hash missing for stage` | 上游产物尚未写入存储 | 重新执行对应上游阶段 |
| `halted_over_budget` | 累计成本超过 `budget_usd` | 在 plan 阶段修正预算估算 |
| 把 DPO 模型误送入 SFT 路径 | 阶段产物未做强类型校验 | 引入带签名的强类型产物契约 |
| 模型连指令提示词一起背诵预测 | 未配置 SFT 损失掩码 | 将指令、填充与边界标签设为 `-100` |
| 在 800 条样本上全量微调过拟合 | 小数据集冲垮了预训练主干 | 冻结主干，仅训练分类头 |
| MMLU-Pro 准确率反常暴涨 | 训练数据存在基准数据污染 | 用 MinHash 检测并剔除重叠样本 |
| DPO 倾向生成极短回复 | 存在长度偏置（length bias） | 将对数概率除以补全序列长度 |

## 回滚策略与实用技巧
type: tips
from: phases/10-llms-from-scratch/13-building-complete-llm-pipeline/docs/en.md, phases/19-capstone-projects/40-dpo-from-scratch/docs/en.md

- 每次必先运行免费的 `plan`，确认无误再执行昂贵的 `run`。
- 重跑成本极低的阶段：分词器、评测、量化与推理服务配置。
- 重跑成本中等的阶段：SFT、DPO、CAI，始终保留好基座权重。
- 重跑成本极高的阶段：预训练，务必保留最近一个通过检验的检查点。
- 第 06 阶段失败会使 06-12 全部失效；第 11 阶段失败仅使 11-12 失效。
- 通过内容哈希寻址产物，`latest.pt` 这类可变文件名是隐患之源。
- 预训练总算力估算公式：6 x 参数量 x Token 数。

## 问答
type: qa
from: phases/10-llms-from-scratch/13-building-complete-llm-pipeline/docs/en.md, phases/19-capstone-projects/40-dpo-from-scratch/docs/en.md, phases/19-capstone-projects/39-instruction-tuning-sft/docs/en.md

- **哪两个门控能拦住绝大多数灾难？** 性能回归门控与 KL 散度预算门控。
- **流水线要求可复现还是完全比特级确定？** 要求可复现；不同硬件浮点存在 1e-5 级差异。
- **为什么配分函数 log Z(x) 会在 DPO 中消去？** 因为对于同一提示下的优选与拒选回答，它是完全相同的。
- **为什么评测精确匹配率时要用贪心解码？** 引入温度采样会使评测结果带有随机波动。
