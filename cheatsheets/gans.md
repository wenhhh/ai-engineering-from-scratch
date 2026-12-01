---
id: gans
title: 从 DCGAN 到 StyleGAN 的生成对抗网络
code: GA
subtitle: 损失函数、DCGAN 代码、Pix2Pix、CycleGAN 与 StyleGAN。涵盖默认值、失效特征与修复方法。
hue: 12
sources: phases/08-generative-ai/01-generative-models-taxonomy-history, phases/08-generative-ai/03-gans-generator-discriminator, phases/08-generative-ai/04-conditional-gans-pix2pix, phases/08-generative-ai/05-stylegan, phases/04-computer-vision/09-image-generation-gans
source_hash: e8cb6dad45f34477
---

## StyleGAN 生成器架构
type: architecture
from: phases/08-generative-ai/05-stylegan/docs/en.md

```arch
node | z | 1,1 | z | N(0, I)，512 维 | store
node | map | 2,1 | 映射网络 | 8 层 MLP | model
node | w | 3,1 | W 中的 w | 近似解耦表示 | store
node | const | 1,2 | 可学习常量 | 4×4×512 | store
node | synth | 2,2 | 合成块 | 上采样、卷积、AdaIN、噪声 | gpu
node | img | 3,2 | 生成图像 | 4 倍增至 1024 | client
node | noise | 1,3 | 逐层噪声 | 可学习逐通道缩放 | process
edge | z | map |
edge | map | w |
edge | w | synth | 每块注入 AdaIN
edge | const | synth |
edge | noise | synth |
edge | synth | img | 分辨率翻倍
```

## 单次训练步
type: flow
from: phases/04-computer-vision/09-image-generation-gans/docs/en.md, phases/08-generative-ai/03-gans-generator-discriminator/docs/en.md, phases/08-generative-ai/03-gans-generator-discriminator/code/main.py

1. **采样**: 抽取一个真实样本批次，并从 N(0, I) 采样噪声 `z`。
2. **D 步**: 真实图像对标签 1 打分，`G(z).detach()` 对标签 0 打分。
3. **G 步**: 生成新的假样本，将 `D(G(z))` 对标签 1 打分。
4. **交替**: 每个批次先更新一次 D，再更新一次 G。
5. **探针**: 每 100 步统计各模态样本数，低于 50 即发出告警。
6. **抽检**: 每个 epoch 结束时人工查看 64 张生成样本。
7. **均衡**: 理想稳态下 `p_G = p_data`，且 D 对所有输入均输出 0.5。

## 损失与核心公式
type: concepts
from: phases/04-computer-vision/09-image-generation-gans/docs/en.md, phases/08-generative-ai/03-gans-generator-discriminator/docs/en.md, phases/08-generative-ai/04-conditional-gans-pix2pix/docs/en.md, phases/08-generative-ai/05-stylegan/docs/en.md

- **极小极大目标**: $\min_G \max_D \; \mathbb{E}_x[\log D(x)] + \mathbb{E}_z[\log(1 - D(G(z)))]$
- **D 损失**: 二元交叉熵，真实样本标签为 1，假样本标签为 0。
- **G 损失**: $-\log D(G(z))$，即非饱和形式的目标函数。
- **WGAN**: $\text{loss}_D = \mathbb{E}[D(\text{fake})] - \mathbb{E}[D(\text{real})]$，$\text{loss}_G = -\mathbb{E}[D(\text{fake})]$。
- **Pix2Pix 生成器**: $-\log D(x, G(x)) + \lambda \cdot \lVert y - G(x) \rVert_1$。
- **循环一致性**: $F(G(x)) \approx x$ 且 $G(F(y)) \approx y$。
- **AdaIN**: $y_{\text{scale}} \cdot \frac{x - \mathrm{mean}(x)}{\mathrm{std}(x)} + y_{\text{bias}}$。
- **截断技巧**: $w' = \hat{w} + \psi \cdot (w - \hat{w})$，$\psi < 1$ 时牺牲多样性换取画质。

## DCGAN train_step 实现
type: annotated-code
lang: python
from: phases/04-computer-vision/09-image-generation-gans/code/main.py, phases/04-computer-vision/09-image-generation-gans/docs/en.md

```python
opt_d.zero_grad()
d_real = D(real)                    # 输出 logits，仅在损失内做 sigmoid
d_fake = D(G(z).detach())           # 阻断梯度回传到 G
loss_d = (F.binary_cross_entropy_with_logits(d_real, torch.ones_like(d_real))
          + F.binary_cross_entropy_with_logits(d_fake, torch.zeros_like(d_fake)))
loss_d.backward()
opt_d.step()
opt_g.zero_grad()
d_fake = D(G(z))                    # 第二次前向保留计算图
loss_g = F.binary_cross_entropy_with_logits(d_fake, torch.ones_like(d_fake))
loss_g.backward()                   # 非饱和生成器损失
opt_g.step()
```

## 代码中的任务
type: task-table
from: phases/04-computer-vision/09-image-generation-gans/code/main.py, phases/04-computer-vision/09-image-generation-gans/docs/en.md, phases/08-generative-ai/04-conditional-gans-pix2pix/code/main.py, phases/08-generative-ai/05-stylegan/code/main.py

| 任务 | 代码 |
|---|---|
| 构建生成器 | `Generator(z_dim=64, img_channels=3, feat=32)` |
| 对 D 卷积层加谱归一化 | `spectral_norm(c)` |
| 创建优化器 | `Adam(lr=2e-4, betas=(0.5, 0.999))` |
| 在评估模式下采样 | `sample(G, n=8, z_dim=z_dim, device=device)` |
| 统计参数量 | `sum(p.numel() for p in G.parameters())` |
| 为 G 或 D 注入条件 | `inp = z + one_hot(c, num_classes)` |
| 将 z 映射为 w | `w = mapping(z, mapping_net)` |
| 对 w 做截断 | `w_bar[i] + psi * (w_test[i] - w_bar[i])` |

## 四类 GAN 横向对比
type: comparison
from: phases/04-computer-vision/09-image-generation-gans/docs/en.md, phases/08-generative-ai/04-conditional-gans-pix2pix/docs/en.md, phases/08-generative-ai/05-stylegan/docs/en.md
span: 2

| 维度 | DCGAN | Pix2Pix | CycleGAN | StyleGAN |
|---|---|---|---|---|
| 输入形式 | 随机噪声 z | 图像 x，用 dropout 作噪声 | 来自域 X 的图像 | z 映射为潜变量 w |
| 生成器 | 转置卷积加 tanh 输出 | 带跳连的 U-Net | G: X 到 Y，F: Y 到 X | 常量输入加每块 AdaIN |
| 附加损失 | 无 | λ 乘以 L1 损失 | 循环一致性损失 | StyleGAN2 路径长度正则 |
| 数据要求 | 纯无条件图像 | 成对数据 (x, y) | 非成对图像 | 窄分布领域（如人脸） |
| 典型用途 | 32x32 基础基线 | 草图转真实照片 | 马斑马互转、季节迁移 | 写实人脸与属性编辑 |

## 单步生成对比多步迭代
type: comparison
from: phases/08-generative-ai/04-conditional-gans-pix2pix/docs/en.md, phases/08-generative-ai/05-stylegan/docs/en.md

| 维度 | Pix2Pix | SD-Img2Img | SDXL-Turbo | ControlNet + SDXL |
|---|---|---|---|---|
| 步数 | 1 | 20 | 1-4 | 20-30 |
| 单张 L4 上 512² 耗时 | 约 30 ms | 约 1.2 s | 约 0.15-0.35 s | 约 3-5 s |

## 默认值
type: defaults
from: phases/04-computer-vision/09-image-generation-gans/docs/en.md, phases/04-computer-vision/09-image-generation-gans/code/main.py, phases/08-generative-ai/04-conditional-gans-pix2pix/docs/en.md, phases/08-generative-ai/05-stylegan/docs/en.md

| 设置 | 默认值 | 说明 |
|---|---|---|
| Adam `lr` | 2e-4 | G 与 D 的 DCGAN 默认学习率 |
| Adam `betas` | (0.5, 0.999) | 较低的 beta1 |
| `z_dim` | 64 | 32x32 DCGAN 的噪声维度 |
| D LeakyReLU 斜率 | 0.2 | 应用于 D 的全部层 |
| Pix2Pix L1 权重 λ | 100 | 初始取值，后续逐步退火 |
| PatchGAN 感受野 | 约 70×70 | 每个输出单元对应的像素区域 |
| 截断系数 ψ | 0.7 | 追求多样性时设 1.0 |
| TTUR 倍率 | 2–4 | D 的学习步幅快于 G |

## 故障排查
type: troubleshooting
from: phases/04-computer-vision/09-image-generation-gans/docs/en.md, phases/08-generative-ai/03-gans-generator-discriminator/docs/en.md, phases/08-generative-ai/04-conditional-gans-pix2pix/docs/en.md, phases/08-generative-ai/05-stylegan/docs/en.md

| 症状 | 原因 | 解决方法 |
|---|---|---|
| D 损失低、G 损失震荡、样本趋同 | 模式坍缩 | 小批量判别、谱归一化、条件标签 |
| D 准确率接近 100%，G 损失巨大不动 | D 压倒性获胜 | 缩小 D、降 D 学习率、标签平滑 |
| 双方损失无趋势地剧烈震荡 | 训练震荡不收敛 | 采用 TTUR 或 Wasserstein 损失 |
| D 准确率超过 95% | D 过强 | 将 D 学习率降低 2-5 倍 |
| 某类真实模式始终不出现 | G 记住了单一模式 | 给 D 输入加噪，或改用 WGAN-GP |
| 生成结果忽略条件信号 | D 中条件信号太弱 | 尽早给 D 注入条件，用投影判别器 |
| Pix2Pix 输出图像偏模糊 | L1 权重过大 | 训练稳定后逐步调低 λ |
| 图像出现水滴状伪影 | AdaIN 归零了特征均值 | 改用 StyleGAN2 的权重解调 |

## 术语表
type: glossary
from: phases/08-generative-ai/03-gans-generator-discriminator/docs/en.md, phases/04-computer-vision/09-image-generation-gans/docs/en.md, phases/08-generative-ai/04-conditional-gans-pix2pix/docs/en.md, phases/08-generative-ai/05-stylegan/docs/en.md

- **DCGAN**: 跨步卷积、批归一化，G 用 ReLU、D 用 LeakyReLU。
- **WGAN-GP**: Wasserstein 距离配合梯度惩罚项。
- **SN**: 谱归一化（spectral norm），约束 D 每层的 Lipschitz 常数。
- **TTUR**: 双时间尺度更新规则，为 G 和 D 设不同学习率。
- **cGAN**: 条件 GAN，G(z, c) 与 D(x, c) 同时接收条件输入。
- **PatchGAN**: D 输出 N × N 网格，对每个图像局部块打分。
- **AdaIN**: 自适应实例归一化，先归一化再用 w 缩放与平移。
- **FID**: Fréchet Inception 距离，数值越低越好。

## 选型指南
type: tips
from: phases/04-computer-vision/09-image-generation-gans/docs/en.md, phases/08-generative-ai/03-gans-generator-discriminator/docs/en.md, phases/08-generative-ai/04-conditional-gans-pix2pix/docs/en.md, phases/08-generative-ai/05-stylegan/docs/en.md, phases/08-generative-ai/01-generative-models-taxonomy-history/docs/en.md

- **GAN**: 10 ms 内实时生成、风格迁移与图像到图像转换。
- **StyleGAN3**: 固定姿态下的写实级人脸生成。
- **Pix2Pix**: 拥有数千对成对样本、窄领域任务且追求高速推理。
- **CycleGAN**: 缺乏成对数据时的跨域图像翻译。
- **冻结映射网络**: 仅用少量图像完成域适应迁移。
- **扩散模型或流匹配**: 任何多模态或开放域生成任务。

## 常见问题
type: qa
from: phases/04-computer-vision/09-image-generation-gans/docs/en.md, phases/08-generative-ai/04-conditional-gans-pix2pix/docs/en.md, phases/08-generative-ai/05-stylegan/docs/en.md, phases/08-generative-ai/01-generative-models-taxonomy-history/docs/en.md

- **为什么在 D 步里写 `G(z).detach()`？** 阻止在更新 D 时把梯度回传进生成器 G。
- **为什么用非饱和损失？** 训练初期 `D(G(z))` 接近 0，原始极小极大损失会让 G 梯度消失。
- **为什么采样前要切换 eval 模式？** 让批归一化改用训练累积的滑动统计量。
- **为什么 D 要同时看 (x, y) 成对输入？** 没有输入 x，D 就无法校验生成图与原图的一致性。
- **为什么 StyleGAN 至今仍在生产使用？** 单次前向即可出图，4090 上生成 1024² 人脸不到 10 ms。
- **GAN 能直接给出概率密度 p(x) 吗？** 不能，它是隐式密度模型，只能采样而无法求似然。
