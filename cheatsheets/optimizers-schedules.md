---
id: optimizers-schedules
title: 优化器与学习率调度
code: OL
subtitle: 选用 SGD、Adam 或 AdamW，规划学习率衰减曲线，并安全地执行梯度裁剪、缩放与累积。
hue: 28
sources: phases/03-deep-learning-core/06-optimizers, phases/03-deep-learning-core/09-learning-rate-schedules, phases/19-capstone-projects/44-cosine-lr-warmup, phases/19-capstone-projects/45-gradient-clipping-amp, phases/19-capstone-projects/46-gradient-accumulation
source_hash: 6af6a467fef2cb6e
---

## 优化器横向对比
type: comparison
span: 2
from: phases/03-deep-learning-core/06-optimizers/docs/en.md, phases/03-deep-learning-core/06-optimizers/code/main.py

| 优化器 | 默认参数 | 行为特性 |
|---|---|---|
| `SGD` | `lr=0.01` | 所有权重共用同一学习率，容易在峡谷中来回震荡 |
| `SGDMomentum` | `lr=0.01, beta=0.9` | 约保留最近 10 步梯度均值，3,000-5,000 步收敛而非 10,000 步 |
| RMSProp | `epsilon=1e-8` | 将每个梯度除以滑动均方根（RMS） |
| `Adam` | `lr=0.001, beta1=0.9, beta2=0.999` | 结合动量、RMSProp 与偏差校正 |
| `AdamW` | `weight_decay=0.01` | 与 Adam 相同，但权重衰减不乘以自适应缩放因子 |

## 参数更新公式
type: concepts
from: phases/03-deep-learning-core/06-optimizers/docs/en.md

- **SGD**: $w = w - \text{lr} \cdot g$
- **动量法（Momentum）**: $m_t = \beta m_{t-1} + g$，随后 $w = w - \text{lr} \cdot m_t$
- **RMSProp**: $s_t = \beta s_{t-1} + (1 - \beta) g^2$，更新步长为 $\text{lr} \cdot g / (\sqrt{s_t} + \epsilon)$
- **Adam 一二阶矩**: $m_t = \beta_1 m_{t-1} + (1 - \beta_1) g$ 且 $v_t = \beta_2 v_{t-1} + (1 - \beta_2) g^2$
- **偏差校正**: $\hat{m} = m_t / (1 - \beta_1^t)$，在最初约 10 步尤为关键。
- **Adam 更新步**: $w = w - \text{lr} \cdot \hat{m} / (\sqrt{\hat{v}} + \epsilon)$
- **AdamW 更新步**: 先执行 Adam 更新步，再对权重直接施加 $- \text{lr} \cdot \lambda w$。

## 优化器选用场景
type: tips
from: phases/03-deep-learning-core/06-optimizers/docs/en.md

- 训练 Transformer 或大语言模型用 AdamW：lr=1e-4，wd=0.01-0.1。
- 训练 CNN 或 ResNet 用 SGD + Momentum：lr=0.1，momentum=0.9，weight_decay=1e-4。
- 训练生成对抗网络（GAN）用 Adam：lr=2e-4，beta1=0.5。
- 微调模型用 AdamW：lr=2e-5，wd=0.01。
- 尚不确定最佳组合时默认用 AdamW：lr=3e-4，wd=0.01。
- 默认配置失效时先调 lr，再调 $\beta_2$，几乎不用改 $\beta_1$ 或 $\epsilon$。

## 调度器对比
type: command-table
span: 2
from: phases/03-deep-learning-core/09-learning-rate-schedules/docs/en.md, phases/03-deep-learning-core/09-learning-rate-schedules/code/main.py, phases/19-capstone-projects/44-cosine-lr-warmup/code/main.py

| 调度器 | 作用 |
|---|---|
| `constant_schedule(step, lr=0.01)` | 每步学习率保持不变，适合小模型与调试 |
| `step_decay_schedule(step, lr=0.1, step_size=100, gamma=0.1)` | 到固定步数按 gamma 折减学习率，突降可能引发损失尖峰 |
| `cosine_schedule(step, lr=0.01, total_steps=1000, lr_min=1e-5)` | 从 lr 余弦衰减至 lr_min，中等预算的安全默认选择 |
| `warmup_cosine_schedule(step, lr=0.01, total_steps=1000, warmup_steps=100, lr_min=1e-5)` | 先线性预热再余弦衰减，适合大预算训练 |
| `one_cycle_schedule(step, lr=0.01, total_steps=1000)` | 从 lr/25 升至峰值再降至 lr/10000，适合小预算 |
| `CosineWithWarmup(warmup_steps, total_steps, lr_max, lr_min)` | 带边界校验的预热加余弦衰减，末端钉死在 `lr_min` |
| `InverseSqrtWarmup(warmup_steps, lr_max)` | 线性预热后按 `lr_max * sqrt(warmup_steps / step)` 衰减 |
| `LinearWarmupConstant(warmup_steps, lr_max)` | 线性预热后恒定保持 `lr_max`，常作消融基线 |

## 调度策略选择流程
type: flow
from: phases/03-deep-learning-core/09-learning-rate-schedules/docs/en.md

1. **总步数未知**: 使用恒定学习率并配合手动衰减。
2. **大预算（数天或数周）**: 使用预热加余弦衰减，预热占总步数的 1-5%。
3. **中等预算**: 使用余弦退火，将 lr_min 设为 lr_max / 10。
4. **小预算（数小时）**: 使用 1cycle 策略，先通过 LR 范围测试确定 lr_max。
5. **微调 Llama 或 GPT**: 使用 `get_cosine_schedule_with_warmup`，预热占总步数的 3-5%。

## 带线性预热的余弦退火
type: annotated-code
lang: python
from: phases/19-capstone-projects/44-cosine-lr-warmup/code/main.py

```python
def lr(self, step: int) -> float:
    if step < 0:
        raise ValueError(f"step must be non-negative, got {step}")
    if self.warmup_steps > 0 and step <= self.warmup_steps:
        return self.lr_max * (step / self.warmup_steps)   # 第 0 步时正好返回 0
    if step >= self.total_steps:
        return self.lr_min                                 # 触底钳位，不向外外推
    decay_span = max(1, self.total_steps - self.warmup_steps)
    progress = (step - self.warmup_steps) / decay_span
    cosine = 0.5 * (1.0 + math.cos(math.pi * progress))
    return self.lr_min + (self.lr_max - self.lr_min) * cosine
```

## 单步梯度裁剪与缩放
type: annotated-code
lang: python
from: phases/19-capstone-projects/45-gradient-clipping-amp/code/main.py, phases/19-capstone-projects/45-gradient-clipping-amp/docs/en.md

```python
self.optimizer.zero_grad(set_to_none=True)
with torch.amp.autocast(device_type=self.device_type, dtype=self.amp_dtype):
    predictions = self.model(inputs)
    loss = self._loss_fn(predictions, targets)
if not torch.isfinite(loss).all().item():   # 直接跳过，不调用 update()
    return self._record_skip(...)
self.scaler.scale(loss).backward()
self.scaler.unscale_(self.optimizer)        # 先反缩放再执行梯度裁剪
if has_non_finite_grad(self.model.parameters()):
    self.scaler.update()                     # 跳过更新，缩放因子减半
pre_clip, post_clip = clip_global_l2_norm(list(self.model.parameters()), self.max_norm)
self.scaler.step(self.optimizer)
self.scaler.update()                         # 每步按需倍增或减半缩放因子
```

## 梯度累积
type: annotated-code
lang: python
from: phases/19-capstone-projects/46-gradient-accumulation/docs/en.md, phases/19-capstone-projects/46-gradient-accumulation/code/main.py

```python
accumulation_steps = effective_batch // (micro_batch * world_size)
for x, y in chunks(x_full, y_full, n):    # 拆分为 n 个微批次
    scaled = criterion(model(x), y) / n     # 必须在反向传播前除以 n
    scaled.backward()                       # 梯度自动累加进 param.grad
opt.step()                                  # 每个有效大批次只更新一次
with no_sync_context(model):                # 除最后一个微批次外均跳过同步
    loss.backward()
```

## 必知默认数值
type: defaults
from: phases/03-deep-learning-core/06-optimizers/docs/en.md, phases/03-deep-learning-core/09-learning-rate-schedules/docs/en.md, phases/19-capstone-projects/44-cosine-lr-warmup/docs/en.md, phases/19-capstone-projects/45-gradient-clipping-amp/docs/en.md, phases/19-capstone-projects/46-gradient-accumulation/docs/en.md

| 设置 | 默认值 | 说明 |
|---|---|---|
| Adam/AdamW lr | 1e-4 to 3e-4 | 微调阶段使用 1e-5 到 5e-5 |
| 预热比例 | 1-5% | 第 44 课建议占总步数的 1-3% |
| `lr_min` | 10 percent | 相对 `lr_max` 的比例；设为零会令末尾训练停滞 |
| 阶梯衰减 | $\gamma = 0.1$ | step_size = 30 表示每 30 轮学习率降为 1/10 |
| `max_norm` | 1.0 | 语言模型训练的默认裁剪阈值 |
| 缩放因子 | `2^17` | 健康训练通常稳定在 `2^17` 或 `2^18` 附近 |
| 跳过率告警 | 5 percent | 在 1,000 步滚动窗口内触发告警 |
| 梯度累积校验 | `max_abs_diff < 1e-4` | 整批训练与微批次累积的差异容限 |

## 故障排查
type: troubleshooting
from: phases/03-deep-learning-core/06-optimizers/docs/en.md, phases/03-deep-learning-core/09-learning-rate-schedules/docs/en.md, phases/19-capstone-projects/44-cosine-lr-warmup/docs/en.md, phases/19-capstone-projects/45-gradient-clipping-amp/docs/en.md, phases/19-capstone-projects/46-gradient-accumulation/docs/en.md

| 现象 | 原因 | 修复方法 |
|---|---|---|
| 损失爆炸、权重出现 NaN | 学习率过高（lr > 0.01） | 调低学习率并加入预热 |
| 损失下降极其缓慢 | 学习率过低（lr < 0.00001） | 提高学习率，优先扫描 `lr_max` |
| 损失在极小值附近震荡 | 后期恒定学习率偏大 | 改用余弦衰减或阶梯衰减 |
| 遇到某批次损失陡然飙升 | 梯度范数出现尖峰 | 将全局 L2 范数裁剪至 1.0 |
| 缩放因子自始至终不变 | 跳过分支漏掉 `update()` | 确保每步末尾调用 `scaler.update()` |
| 优化器步长放大了 16 倍 | 多个微批次损失直接求和 | 每个微批次损失先除以 `accum_steps` |
| 调度曲线出现诡异偏差 | 先调用了 `scheduler.step()` | 务必先调用 `optimizer.step()` |
| 长程预热无法随规模扩展 | 预热步数写死了绝对步数 | 改按总步数的百分比设置预热 |

## 常见问题
type: qa
from: phases/03-deep-learning-core/06-optimizers/docs/en.md, phases/03-deep-learning-core/09-learning-rate-schedules/docs/en.md, phases/19-capstone-projects/45-gradient-clipping-amp/docs/en.md, phases/19-capstone-projects/46-gradient-accumulation/docs/en.md

- **为什么 Adam 需要预热？** 其一阶、二阶矩估计初始化为零，最初几步的统计方差极大。
- **为什么用 AdamW 而不是 Adam 加 L2 正则？** 解耦后每个参数都能获得同比例的权重衰减。
- **为什么 CNN 常选 SGD？** SGD 倾向于找到更平坦的极小值点，往往泛化更好。
- **使用 1cycle 策略需要提前知道什么？** 必须预先确定训练的总步数。
- **梯度累积能节省训练时间吗？** 不能。将 `accum_steps` 翻倍，每次优化器更新的耗时也会翻倍。
- **CPU 上的 autocast 需要损失缩放吗？** 不需要。CPU autocast 默认采用 BF16 格式。
