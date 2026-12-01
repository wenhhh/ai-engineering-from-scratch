---
id: training-memory-checkpoints
title: 训练显存、梯度累积与检查点
code: TM
subtitle: 解决 NaN 步、显存上限、累积缩放与断点续训故障：梯度裁剪、AMP、重计算与原子检查点。
hue: 20
sources: phases/10-llms-from-scratch/34-gradient-checkpointing, phases/19-capstone-projects/45-gradient-clipping-amp, phases/19-capstone-projects/46-gradient-accumulation, phases/19-capstone-projects/47-checkpoint-save-resume, phases/19-capstone-projects/80-checkpoint-sharded-resume, phases/19-capstone-projects/81-end-to-end-distributed-train
source_hash: 0ea0fe65eca26d48
---

## 训练异常现象
type: troubleshooting
from: phases/19-capstone-projects/45-gradient-clipping-amp/docs/en.md, phases/19-capstone-projects/46-gradient-accumulation/docs/en.md, phases/19-capstone-projects/47-checkpoint-save-resume/docs/en.md, phases/10-llms-from-scratch/34-gradient-checkpointing/docs/en.md

| 现象 | 原因 | 修复方法 |
|---|---|---|
| 仅跑一个批次后损失直线飙升 | 梯度范数尖峰且未裁剪 | 使用 `clip_grad_norm_`，设 `max_norm = 1.0` |
| 单步之后全部权重变成 NaN | FP16 溢出为 Inf 进而转成 NaN | 使用 `torch.amp.GradScaler` 跳过异常步 |
| 缩放因子自始至终一成不变 | 跳过分支上漏调 `scaler.update()` | 每一步都必须调用 `scaler.update()` |
| 裁剪作用在放大后的梯度上 | 在反缩放之前就执行了梯度裁剪 | 务必先调用 `scaler.unscale_(optimizer)` |
| 每个 epoch 跳过数百步 | 模型动态范围已超出 FP16 承载 | 跳过率超过 5% 时触发告警 |
| 优化器步长放大了 16 倍 | 微批次损失未做除法缩放 | 将损失除以 `accum_steps` |
| 断点恢复后损失曲线不一致 | 检查点中未保存随机数状态 | 保存 `capture_rng_state()` 的返回值 |
| 激活值显存装不下 | 反向传播默认保留全部前向激活 | 使用 `torch.utils.checkpoint.checkpoint(fn, input)` |

## 检查点加载失败
type: troubleshooting
from: phases/19-capstone-projects/80-checkpoint-sharded-resume/docs/en.md, phases/19-capstone-projects/80-checkpoint-sharded-resume/code/main.py, phases/19-capstone-projects/47-checkpoint-save-resume/code/main.py, phases/19-capstone-projects/47-checkpoint-save-resume/docs/en.md

| 现象 | 原因 | 修复方法 |
|---|---|---|
| `world_size mismatch` | 在不同的并行规模下恢复训练 | 严格在与保存时相同的 `world_size` 上恢复 |
| `sha256 mismatch on rank` | 分片文件在刷盘中途被截断 | 先写入 `.tmp`、执行 `fsync`，再原子重命名 |
| `shard file missing` | 各 rank 分片文件数少于清单记录 | 枚举全部清单分片并逐一核验存在性 |
| `unknown schema` | 载荷的 schema 字符串不以 `ckpt` 开头 | 依据 schema 版本号分派迁移分支 |
| 恢复 100 步后损失突然变为 NaN | 清单已更新但背后仍是残缺分片 | 原子写入搭配加载时 SHA-256 校验 |
| 训练中途磁盘空间耗尽 | 缺少旧检查点轮换清理 | 用 `rotate_checkpoints` 仅保留最近 K 份 |

## 安全的 AMP 训练步
type: annotated-code
lang: python
from: phases/19-capstone-projects/45-gradient-clipping-amp/code/main.py, phases/19-capstone-projects/45-gradient-clipping-amp/docs/en.md

```python
optimizer.zero_grad(set_to_none=True)  # 将梯度置为 None 以节省显存
with torch.amp.autocast(device_type="cuda"):  # FP16 前向计算
    loss = loss_fn(model(inputs), targets)
if not torch.isfinite(loss).all().item():  # 反向传播前先检查损失有限性
    return skip("non_finite_loss")  # 此处不调用 scaler.update
scaler.scale(loss).backward()  # 按缩放因子放大后反向传播
scaler.unscale_(optimizer)  # 必须先反缩放，再做梯度裁剪
if has_non_finite_grad(model.parameters()):
    scaler.update()  # 将缩放因子减半
    return skip("non_finite_grad")
pre, post = clip_global_l2_norm(params, max_norm)
scaler.step(optimizer)
scaler.update()  # 按状态翻倍或减半缩放因子
```

## 累积梯度，仅在最后一步同步
type: annotated-code
lang: python
from: phases/19-capstone-projects/46-gradient-accumulation/code/main.py, phases/19-capstone-projects/46-gradient-accumulation/docs/en.md

```python
accum_steps = len(micro_batches)
zero_grads(model)
for i, (x, y) in enumerate(micro_batches):
    is_last = i == accum_steps - 1
    if no_sync_until_last and not is_last:
        with no_sync_context(model):  # DDP 跳过本次 all-reduce 通信
            loss = loss_scaled_for_accum(model(x), y, accum_steps, loss_fn)
            loss.backward()  # 梯度累加进 param.grad
    else:
        loss = loss_scaled_for_accum(model(x), y, accum_steps, loss_fn)
        loss.backward()  # 每个有效步仅做一次全局同步
optimizer.step()  # 每个有效大批次更新一次参数
```

## 代码中的任务函数
type: task-table
span: 2
from: phases/19-capstone-projects/45-gradient-clipping-amp/docs/en.md, phases/19-capstone-projects/45-gradient-clipping-amp/code/main.py, phases/19-capstone-projects/46-gradient-accumulation/code/main.py, phases/10-llms-from-scratch/34-gradient-checkpointing/docs/en.md, phases/19-capstone-projects/47-checkpoint-save-resume/code/main.py, phases/19-capstone-projects/80-checkpoint-sharded-resume/code/main.py

| 任务 | 代码 |
|---|---|
| 按全局 L2 范数裁剪梯度 | `clip_grad_norm_(parameters, max_norm)` |
| 读取当前损失缩放因子 | `scaler.get_scale()` |
| 对微批次损失做累积缩放 | `loss_scaled_for_accum(logits, target, accum_steps, loss_fn)` |
| 反向传播时重计算分段 | `checkpoint(fn, input)` |
| 原子保存完整训练状态 | `save_checkpoint(model, optimizer, scheduler, state, out_path)` |
| 安全加载不可信检查点文件 | `torch.load(path, map_location="cpu", weights_only=True)` |
| 按 rank 保存与加载分片 | `save_sharded(per_rank_state, dest_dir, step)` |
| 恢复并校验每一个分片 | `load_sharded(src_dir, expected_world_size)` |

## 分片原子保存流程
type: architecture
from: phases/19-capstone-projects/80-checkpoint-sharded-resume/docs/en.md, phases/19-capstone-projects/80-checkpoint-sharded-resume/code/main.py

```arch
node | s0 | 1,1 | rank 0 状态 | 参数与优化器分片 | gpu
node | s1 | 1,2 | rank 1 状态 | 每个 rank 一文件 | gpu
node | t0 | 2,1 | rank0.bin.tmp | 写入/刷新/fsync | store
node | t1 | 2,2 | rank1.bin.tmp | 写入/刷新/fsync | store
node | man | 3,1 | manifest.json.tmp | world_size, step, shards | store
node | ren | 3,2 | os.replace | 先分片后清单 | process
node | load | 4,1 | load_sharded | 逐分片校验 sha256 | process
edge | s0 | t0 |
edge | s1 | t1 |
edge | t0 | man | sha256
edge | t1 | man | sha256
edge | man | ren |
edge | ren | load | 恢复
```

## Epoch 中途保存与恢复
type: flow
from: phases/19-capstone-projects/47-checkpoint-save-resume/docs/en.md, phases/19-capstone-projects/47-checkpoint-save-resume/code/main.py

1. **save_checkpoint**: 打包模型、优化器、调度器、步数计数器与随机数状态。
2. **atomic_save**: 先写入临时文件，再调用 `os.replace` 原子替换。
3. **load_checkpoint**: 传入 `weights_only=True` 调用 `torch.load`。
4. **restore_rng_state**: 依次恢复 Python、NumPy 与 PyTorch 的随机数生成器状态。
5. **Training loop**: 从 `batch_in_epoch` 继续训练，损失偏差低于 `1e-4`。

## 运行课程演示
type: command-table
from: phases/19-capstone-projects/45-gradient-clipping-amp/docs/en.md, phases/19-capstone-projects/46-gradient-accumulation/docs/en.md, phases/19-capstone-projects/46-gradient-accumulation/code/main.py, phases/19-capstone-projects/47-checkpoint-save-resume/code/main.py, phases/19-capstone-projects/80-checkpoint-sharded-resume/docs/en.md, phases/19-capstone-projects/81-end-to-end-distributed-train/docs/en.md

| 命令 | 作用 |
|---|---|
| `python3 code/main.py` | 第 45 课：运行 20 步，输出标有 STEP 或 SKIP 的明细行 |
| `--num-steps 100` | 第 46 课：跑更长步数以观察完整曲线 |
| `--accum-grid 1,2,4,8,16` | 第 46 课：扫描不同梯度累积步数 |
| `--total-steps 24 --interrupt-at 10` | 第 47 课：断点中断与恢复演示窗口 |
| `python3 code/main.py` | 第 80 课：4 个分片加清单，校验逐字节无损重载 |
| `python3 code/main.py` | 第 81 课：4 rank 跑 20 步，输出 RESUME VERIFIED |

## 代码默认参数
type: defaults
from: phases/19-capstone-projects/45-gradient-clipping-amp/code/main.py, phases/10-llms-from-scratch/34-gradient-checkpointing/code/main.py, phases/19-capstone-projects/80-checkpoint-sharded-resume/code/main.py, phases/19-capstone-projects/47-checkpoint-save-resume/code/main.py, phases/19-capstone-projects/81-end-to-end-distributed-train/code/main.py

| 设置项 | 默认值 | 说明 |
|---|---|---|
| `DEFAULT_MAX_NORM` | 1.0 | `AmpTrainState` 的梯度裁剪阈值 |
| CPU 上 `amp_dtype` | `torch.bfloat16` | CUDA 上默认为 `torch.float16` |
| `window` | 1000 | `rolling_skip_rate` 统计窗口步数 |
| `k` | 4 | 每个重计算检查点分段包含的层数 |
| `attention_fraction` | 0.15 | 选择性重计算模式下注意力的计算占比 |
| `keep_last` | 5 | `rotate_checkpoints` 保留的最新检查点数 |
| `CHECKPOINT_SCHEMA` | ckpt.v1 | 检查点载荷中的版本标识字符串 |
| `CHECKPOINT_STEP` | 10 | 第 81 课触发分片保存的步数 |

## 显存与计算开销公式
type: concepts
from: phases/10-llms-from-scratch/34-gradient-checkpointing/docs/en.md, phases/19-capstone-projects/46-gradient-accumulation/docs/en.md, phases/19-capstone-projects/81-end-to-end-distributed-train/docs/en.md

- **每层激活显存**: 约 `12 * B * L * d` 个浮点数。
- **d=8192, L=8192, B=1**: BF16 下单层约 1.6 GB，64 层总计约 103 GB。
- **全量激活重计算**: 额外增加约 33% FLOPs，单步耗时从 3 单位变成 4 单位。
- **选择性重计算**: 仅重计算注意力层，额外算力开销仅约 5%。
- **sqrt(L) 法则**: 每隔 $\sqrt{L}$ 层设一个检查点，64 层模型共设 8 个。
- **有效批大小**: `micro_batch * accum_steps` 再乘以数据并行总卡数。
- **ZeRO-1 优化器显存**: 每张卡仅需 `12P/N` 字节。

## 常见问答
type: qa
from: phases/19-capstone-projects/45-gradient-clipping-amp/docs/en.md, phases/19-capstone-projects/46-gradient-accumulation/docs/en.md, phases/19-capstone-projects/47-checkpoint-save-resume/docs/en.md, phases/19-capstone-projects/80-checkpoint-sharded-resume/docs/en.md, phases/10-llms-from-scratch/34-gradient-checkpointing/docs/en.md

- **为什么 CPU 上的 GradScaler 什么也不做？** CPU autocast 使用 BF16，不需要动态损失缩放。
- **损失缩放因子什么时候变化？** 连续多步无溢出后翻倍；一旦发生跳过则立即减半。
- **梯度累积能节省训练时间吗？** 不能，`accum_steps` 翻倍则单步墙钟时间也翻倍。
- **为什么要传 `weights_only=True`？** `.pt` 本质上是 pickle 文件，反序列化会执行任意代码；请用 torch 2.6 及以上版本。
- **为什么要按 rank 分文件保存？** 写入带宽可线性扩展：单进程写 4 小时，64 进程只需 4 分钟。

## 实践提示
type: tips
from: phases/19-capstone-projects/45-gradient-clipping-amp/docs/en.md, phases/19-capstone-projects/47-checkpoint-save-resume/docs/en.md, phases/19-capstone-projects/81-end-to-end-distributed-train/docs/en.md

- 务必保证 `autocast` 设备与优化器所在设备一致。
- 校验失败应抛出 `ValueError` 而非 `assert`，因为 `python -O` 会剥离断言。
- 当训练损失突然跳升超过 2 倍时，立即回滚到上一个检查点。
