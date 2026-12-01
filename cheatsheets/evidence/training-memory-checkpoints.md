# Evidence: cheatsheets/training-memory-checkpoints.md

缩写: L34 = phases/10-llms-from-scratch/34-gradient-checkpointing, L45 = phases/19-capstone-projects/45-gradient-clipping-amp, L46 = phases/19-capstone-projects/46-gradient-accumulation, L47 = phases/19-capstone-projects/47-checkpoint-save-resume, L80 = phases/19-capstone-projects/80-checkpoint-sharded-resume, L81 = phases/19-capstone-projects/81-end-to-end-distributed-train, d = docs/en.md, c = code/main.py.

## 训练异常现象 (troubleshooting, 8)
- 跑一批次损失直线飙升，按 norm 1.0 裁剪与 `clip_grad_norm_`、`max_norm = 1.0`: L45/d:19, L45/d:89, L45/d:45
- FP16 溢出致 Inf/NaN，GradScaler 跳过该步: L45/d:21, L45/d:49
- 缩放因子不变因跳过路径漏调 `update()`: L45/d:93
- 反缩放前先裁剪，正确顺序先 `scaler.unscale_(optimizer)` 再裁剪: L45/d:23
- 单轮跳过数百步，跳过率超 5% 告警: L45/d:87
- 优化器步长放大 16 倍，损失除以 `accum_steps`: L46/d:21, L46/d:38
- 恢复后曲线不同因缺少 RNG 状态，保存 `capture_rng_state`: L47/d:21, L47/d:93
- 显存装不下激活，使用 `torch.utils.checkpoint.checkpoint(fn, input)`: L34/d:12, L34/d:97

## 检查点加载失败 (troubleshooting, 6)
- `world_size mismatch` 并行规模不匹配直接报错: L80/c:166-169, L80/d:61
- `sha256 mismatch on rank`，写 tmp 后 fsync 再重命名: L80/c:199-203, L80/d:55, L80/d:63
- `shard file missing`，分片数不足需逐一校验存在: L80/c:196-197, L80/d:62
- `unknown schema`，schema 须以 ckpt 开头并按版本迁移: L47/c:202-203, L47/d:128
- 恢复百步后变 NaN 因清单已写而分片残缺: L80/d:55, L80/d:65
- 磁盘满需 `rotate_checkpoints` 保留最近 K 份: L80/d:100, L80/c:212-213

## 安全的 AMP 训练步 (annotated-code, 13 lines)
- `zero_grad(set_to_none=True)`: L45/c:207, L45/d:101
- `torch.amp.autocast(device_type="cuda")`: L45/d:99, L45/c:209
- 反向前检查损失有限性: L45/c:213, L45/d:55
- non_finite_loss 跳过且不调 scaler.update: L45/c:214-221
- `scaler.scale(loss).backward()` 与 `scaler.unscale_`: L45/c:224, L45/c:227
- `has_non_finite_grad` 减半并跳过 non_finite_grad: L45/c:229-239, L45/d:93
- `clip_global_l2_norm`、`scaler.step`、`scaler.update` 翻倍或减半: L45/c:255, L45/c:257-258, L45/d:38

## 累积梯度，仅在最后一步同步 (annotated-code, 12 lines)
- accum_steps、zero_grads、enumerate 与 is_last: L46/c:109-113
- no_sync_until_last 与 no_sync_context 跳过 all-reduce: L46/c:114-118, L46/c:141-147, L46/d:41
- loss_scaled_for_accum 与最后微批次反传累加进 param.grad: L46/c:120-122, L46/d:38
- 每个有效大批次调一次 optimizer.step: L46/c:126, L46/d:39

## 代码中的任务函数 (task-table, 8)
- `clip_grad_norm_(parameters, max_norm)`: L45/d:45
- `scaler.get_scale()`: L45/d:59
- `loss_scaled_for_accum(logits, target, accum_steps, loss_fn)`: L46/c:91
- `checkpoint(fn, input)`: L34/d:97
- `save_checkpoint(model, optimizer, scheduler, state, out_path)`: L47/c:165-170
- `torch.load(path, map_location="cpu", weights_only=True)`: L47/c:201
- `save_sharded(per_rank_state, dest_dir, step)`: L80/c:105
- `load_sharded(src_dir, expected_world_size)`: L80/c:159

## 分片原子保存流程 (architecture, 7 nodes, 6 edges)
- rank 0 状态：参数与优化器分片: L80/d:21, L80/d:27
- rank 1 状态：每 rank 一文件: L80/d:28-30
- rank0.bin.tmp 写入、刷新、fsync: L80/d:27, L80/c:123-128
- rank1.bin.tmp 写入、刷新、fsync: L80/d:28, L80/c:123-128
- manifest.json.tmp 含 world_size、step、shards: L80/d:31, L80/d:38-48, L80/c:140-148
- os.replace 先分片后清单: L80/c:151-154, L80/d:32
- load_sharded 逐分片校验 sha256: L80/c:159, L80/c:198-203
- 清单记录各分片 sha256: L80/c:121, L80/d:51

## Epoch 中途保存与恢复 (flow, 5)
1. save_checkpoint 打包模型、优化器、调度器、计数器与 RNG: L47/c:174-188, L47/d:101
2. atomic_save 临时文件加 os.replace: L47/c:110-122, L47/d:97
3. load_checkpoint 使用 torch.load(weights_only=True): L47/c:201, L47/d:103
4. restore_rng_state 恢复 Python、NumPy、torch: L47/c:89-101
5. 从 batch_in_epoch 续训，误差低于 1e-4: L47/d:81, L47/d:119

## 运行课程演示 (command-table, 6)
- 第 45 课 `python3 code/main.py`，20 步标 STEP/SKIP: L45/d:73, L45/d:78-81
- 第 46 课 `--num-steps 100`: L46/d:129, L46/c:315
- 第 46 课 `--accum-grid 1,2,4,8,16`: L46/c:314
- 第 47 课 `--total-steps 24 --interrupt-at 10`: L47/c:451-452
- 第 80 课 4 分片加清单逐字节重载: L80/d:87-90
- 第 81 课 20 步 4 rank 输出 RESUME VERIFIED: L81/d:3, L81/d:75-78

## 代码默认参数 (defaults, 8)
- DEFAULT_MAX_NORM 1.0 用于 AmpTrainState: L45/c:34, L45/c:144
- amp_dtype CPU 为 torch.bfloat16、CUDA 为 torch.float16: L45/c:164
- rolling_skip_rate 中 window 1000: L45/c:306
- k 默认 4: L34/c:49
- 选择性模式 attention_fraction 0.15: L34/c:76-79
- rotate_checkpoints keep_last 5: L80/c:212
- CHECKPOINT_SCHEMA ckpt.v1: L47/c:34
- CHECKPOINT_STEP 10: L81/c:37

## 显存与计算开销公式 (concepts, 7)
- 每层 `12 * B * L * d` 浮点数: L34/d:12
- d=8192, L=8192, B=1 BF16 单层 1.6 GB，64 层 103 GB: L34/d:14
- 全量重计算增 33%，4 单位对比 3 单位: L34/d:38, L34/d:69
- 选择性重计算仅注意力，约 5% 开销: L34/d:46, L34/d:72-76
- sqrt(L) 法则，L=64 设 8 个检查点: L34/d:40
- 有效批大小 micro_batch * accum_steps 再乘卡数: L46/d:12, L46/d:141
- ZeRO-1 每 rank 占 12P/N 字节: L81/d:21

## 常见问答 (qa, 5)
- CPU GradScaler 空实现因 BF16 无需缩放: L45/d:51
- 干净连续步后翻倍、跳过则减半: L45/d:123
- accum_steps 翻倍使单步墙钟耗时翻倍: L46/d:76
- weights_only=True 防 pickle 执行代码，需 torch 2.6+: L47/d:103
- 按 rank 分文件扩展带宽，4 小时变 4 分钟: L80/d:21

## 实践提示 (tips, 3)
- autocast 设备匹配优化器设备: L45/d:99
- 用 ValueError 而非 assert（python -O 会剥离）: L47/d:103
- 损失跳升超 2x 回滚上一检查点: L81/d:86
