---
id: gpt-from-scratch-training
title: 从零训练与加载 GPT 模型
code: TL
subtitle: 搭建 1.24 亿参数 GPT、用 AdamW 与余弦预热训练、加载 GPT-2 权重并设置流水线门控。
hue: 28
sources: phases/19-capstone-projects/35-gpt-model-assembly, phases/19-capstone-projects/36-training-loop-eval, phases/19-capstone-projects/37-loading-pretrained-weights, phases/19-capstone-projects/44-cosine-lr-warmup, phases/10-llms-from-scratch/13-building-complete-llm-pipeline
source_hash: 06e61dd1d80fe8c1
---

## 运行课程示例
type: command-table
from: phases/19-capstone-projects/35-gpt-model-assembly/docs/en.md, phases/19-capstone-projects/36-training-loop-eval/docs/en.md, phases/19-capstone-projects/37-loading-pretrained-weights/docs/en.md, phases/19-capstone-projects/44-cosine-lr-warmup/docs/en.md, phases/10-llms-from-scratch/13-building-complete-llm-pipeline/docs/en.md

| 命令 | 作用 |
|---|---|
| `python3 code/main.py` (35) | 统计 1.24 亿参数并用极小配置生成文本 |
| `python3 code/main.py` (36) | 训练极小模型，写入 `outputs/losses.jsonl` |
| `python3 code/main.py` (37) | 生成 `outputs/gpt2-stub.safetensors` 并加载校验 |
| `python3 code/main.py` (44) | 跑 20 步并打印每步学习率、梯度范数与文本曲线 |
| `python code/main.py plan` | 校验清单、估算成本并打印执行 DAG |
| `python code/main.py run` | 依次执行各阶段并写入 `manifest.out.yaml` |
| `python code/main.py gate` | 应用评测门控，输出 `SHIP` 或 `HOLD` |
| `build_param_groups(model, weight_decay)` | 构造 AdamW 参数组，区分权重衰减与不衰减组 |

## GPTConfig 默认配置（124M）
type: defaults
from: phases/19-capstone-projects/35-gpt-model-assembly/code/main.py, phases/19-capstone-projects/35-gpt-model-assembly/docs/en.md

| 设置 | 默认值 | 说明 |
|---|---|---|
| `vocab_size` | 50257 | 词嵌入表的行数 |
| `context_length` | 1024 | 位置嵌入表的行数 |
| `d_model` | 768 | 嵌入向量宽度 |
| `num_heads` | 12 | `d_model` 必须能被其整除 |
| `num_layers` | 12 | 共十二个 `TransformerBlock` 模块 |
| `mlp_expansion` | 4 | MLP 隐藏层宽度为 `d_model` 的 4 倍 |
| `dropout` | 0.1 | 极小演示配置设为 0.0 |
| `weight_tying` | True | `lm_head` 与 `tok_embed` 共享权重 |

## GPTModel 前向传播
type: architecture
from: phases/19-capstone-projects/35-gpt-model-assembly/code/main.py, phases/19-capstone-projects/35-gpt-model-assembly/docs/en.md

```arch
node | ids | 1,1 | Token ids | 形状 B, T | client
node | tok | 2,1 | tok_embed | 50257, 768 | store
node | pos | 2,2 | pos_embed | 1024, 768 可学习 | store
node | add | 3,1 | 相加 | embed_dropout | process
node | blk | 4,1 | 12 个模块 | pre-LN TransformerBlock | model
node | ln | 4,2 | final_ln | LayerNorm | process
node | head | 3,2 | lm_head | logits B, T, 50257 | model
edge | ids | tok | ids
edge | ids | pos | 0 到 T-1
edge | tok | add |
edge | pos | add |
edge | add | blk |
edge | blk | ln |
edge | ln | head |
edge | head | tok | 权重绑定
```

## 构建、计数与采样
type: annotated-code
lang: python
from: phases/19-capstone-projects/35-gpt-model-assembly/code/main.py

```python
ref_model = GPTModel(GPTConfig())  # 1.24 亿参考模型
count_parameters(ref_model)  # 统计唯一参数，绑定权重只计一次
GPTModel(GPTConfig(weight_tying=False))  # 额外增加 vocab_size * d_model 参数
self.lm_head.weight = self.tok_embed.weight  # 共享引用，切勿深拷贝
generate(tiny_model, prompt, max_new_tokens=12,
         temperature=0.8, top_k=20, seed=42)  # temperature 必须为正数
top_k_filter(logits, top_k)  # 其余 logits 置为 -inf
window = tokens[:, -model.cfg.context_length:]  # 滑动窗口截断
```

## 单次训练步流程
type: flow
from: phases/19-capstone-projects/36-training-loop-eval/code/main.py, phases/19-capstone-projects/36-training-loop-eval/docs/en.md

1. **make_batches**: 目标序列由输入序列向左错移一位得到。
2. **学习率调度**: `cosine_with_warmup` 更新每个参数组的 `group["lr"]`。
3. **calc_loss_batch**: 前向计算，展平为 `(batch * seq, vocab)` 后算交叉熵。
4. **反向传播**: `loss.backward()` 后以 `max_norm=1.0` 调用 `clip_grad_norm_`。
5. **AdamW**: 以 `betas=(0.9, 0.95)` 执行 `optimizer.step()`。
6. **日志记录**: 将 `{"step", "train_loss", "lr"}` 追加写入 `losses.jsonl`。
7. **定期探针**: 每隔 `eval_every` 步执行 `evaluate_model` 与 `generate_and_print_sample`。

## 训练循环核心代码
type: annotated-code
lang: python
from: phases/19-capstone-projects/36-training-loop-eval/code/main.py

```python
optimizer = torch.optim.AdamW(
    build_param_groups(model, cfg.weight_decay),  # 分离衰减参数组
    lr=cfg.max_lr, betas=(0.9, 0.95))
for step in range(cfg.num_steps):
    lr = cosine_with_warmup(step, cfg.warmup_steps, cfg.num_steps, cfg.max_lr, cfg.min_lr)
    for group in optimizer.param_groups:
        group["lr"] = lr
    inputs, targets = next(train_loader)
    optimizer.zero_grad(set_to_none=True)
    loss = calc_loss_batch(model, inputs, targets)  # 展平计算交叉熵
    loss.backward()
    torch.nn.utils.clip_grad_norm_(model.parameters(), max_norm=cfg.grad_clip)
    optimizer.step()
```

## 调度公式与规模数字
type: concepts
from: phases/19-capstone-projects/44-cosine-lr-warmup/docs/en.md, phases/19-capstone-projects/35-gpt-model-assembly/docs/en.md, phases/10-llms-from-scratch/13-building-complete-llm-pipeline/docs/en.md

- **线性预热**: 在 `warmup_steps` 之前按 `lr_max * step / warmup_steps` 递增。
- **余弦退火**: `lr_min + 0.5 * (lr_max - lr_min) * (1 + cos(pi * progress))`。
- **下限钳位**: 超过 `total_steps` 后学习率保持在 `lr_min`。
- **预热步占比**: 通常占总步数的 1% 到 3%。
- **下限比例**: 将 `lr_min` 设为 `lr_max` 的 10% 可维持优化器持续学习。
- **权重绑定收益**: 省去 50257 乘 768 约 3800 万个参数。
- **残差初始化**: 将输出投影层按 `1 / sqrt(2 * num_layers)` 缩放。
- **预训练算力估算**: 约等于 6 x 参数量 x Token 数。

## GPT-2 与本地模型参数名映射
type: comparison
span: 2
from: phases/19-capstone-projects/37-loading-pretrained-weights/docs/en.md, phases/19-capstone-projects/37-loading-pretrained-weights/code/main.py

| 参数用途 | GPT-2 文件键名 | 本地模型属性名 |
|---|---|---|
| 词元嵌入 | `wte.weight` | `tok_embed.weight` |
| 位置嵌入 | `wpe.weight` | `pos_embed.weight` |
| LayerNorm 1 缩放 | `h.N.ln_1.weight` | `blocks.N.ln1.scale` |
| 融合 QKV（需转置） | `h.N.attn.c_attn.weight` | `blocks.N.attn.qkv.weight` |
| 注意力输出（需转置） | `h.N.attn.c_proj.weight` | `blocks.N.attn.out_proj.weight` |
| MLP fc1（需转置） | `h.N.mlp.c_fc.weight` | `blocks.N.mlp.fc1.weight` |
| MLP fc2（需转置） | `h.N.mlp.c_proj.weight` | `blocks.N.mlp.fc2.weight` |
| 最终 LayerNorm | `ln_f.weight`, `ln_f.bias` | `final_ln.scale`, `final_ln.shift` |

## 加载 safetensors 权重
type: annotated-code
lang: python
from: phases/19-capstone-projects/37-loading-pretrained-weights/code/main.py

```python
make_stub_safetensors(STUB_PATH, cfg, seed=42)  # 生成离线测试权重文件
model = GPTModel(cfg)
report = load_safetensors(model, STUB_PATH, verbose=False)
report.summary()  # 汇总 loaded/missing/unexpected/shape_mismatch
report.ok()  # 无 missing 且无 shape_mismatch
model.lm_head.weight.data_ptr() == model.tok_embed.weight.data_ptr()  # 确认已绑定
```

## 故障排查
type: troubleshooting
from: phases/19-capstone-projects/36-training-loop-eval/docs/en.md, phases/19-capstone-projects/37-loading-pretrained-weights/docs/en.md, phases/19-capstone-projects/44-cosine-lr-warmup/docs/en.md

| 症状 | 原因 | 解决方法 |
|---|---|---|
| 损失接近 0 但模型毫无学习 | 目标未做错位偏移 | 将目标设为位置 1..T |
| LayerNorm 缩放权重衰减到 0 | 对缩放参数施加了权重衰减 | 将 scale 与 bias 放入无衰减参数组 |
| 单个异常批次毁掉数小时训练 | 梯度突发爆炸 | 在 `step` 前调用 `clip_grad_norm_` |
| 加载权重前后生成样本完全一样 | 名称映射未命中任何张量 | 检查 `LoadReport` 输出报告 |
| 报告中出现 `shape_mismatch` | 维度与当前配置不匹配 | 加载器不会赋值，修正模型配置 |
| 训练后期出现差 1 步学习率跳变 | 拼接了三段独立调度代码 | 用基于 `step` 的单函数并测试边界 |

## 流水线评测门控默认值
type: defaults
from: phases/10-llms-from-scratch/13-building-complete-llm-pipeline/code/main.py

| 设置 | 默认值 | 说明 |
|---|---|---|
| `mmlu` | 65.0 | 不得低于该分数 |
| `humaneval` | 40.0 | 不得低于该分数 |
| `truthfulqa` | 50.0 | 不得低于该分数 |
| `safety_refusal_rate` | 0.05 | 不得高于该拒绝率 |
| `kl_from_reference` | 25.0 | 不得高于该 KL 散度 |
| `cost_total_usd` | 50000.0 | 不得高于该总成本 |
| `budget_usd` | 50000.0 | 超出预算即中止流水线 |
| `seed` | 42 | 清单默认随机种子 |

## 问答
type: qa
from: phases/19-capstone-projects/37-loading-pretrained-weights/docs/en.md, phases/19-capstone-projects/36-training-loop-eval/docs/en.md, phases/19-capstone-projects/44-cosine-lr-warmup/docs/en.md

- **加载权重时为什么要转置？** `c_attn`、`c_proj` 和 `c_fc` 采用 conv1d 布局，而 `nn.Linear` 需要转置后的形状。
- **为什么训练中途要打印生成样本？** 损失只是标量，抽样文本能立刻暴露模型是否坍缩成重复输出同一个 Token。
- **为什么要预先固定切片评估批次？** 使用完全一致的评估批次才能让不同轮次的验证损失具备可比性。
- **恢复训练时学习率调度从哪里读步数？** 从检查点保存的 `global_step` 读取，而不是依赖局部计数器。
