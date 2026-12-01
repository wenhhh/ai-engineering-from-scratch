# Evidence: cheatsheets/gans.md

缩写: T = phases/08-generative-ai/01-generative-models-taxonomy-history, G3 = phases/08-generative-ai/03-gans-generator-discriminator, P2P = phases/08-generative-ai/04-conditional-gans-pix2pix, SG = phases/08-generative-ai/05-stylegan, CV9 = phases/04-computer-vision/09-image-generation-gans. d = docs/en.md, c = code/main.py.

## StyleGAN 生成器架构 (architecture, 7 nodes, 6 edges)
- z 服从 N(0, I)，512 维: SG/d:22
- 映射网络为 8 层 MLP: SG/d:14, 22
- W 空间中的 w 近似解耦: SG/d:124
- 可学习常量 4×4×512: SG/d:14, 24
- 合成块包含上采样、卷积、AdaIN 与噪声: SG/d:24
- 图像分辨率从 4 倍增到 1024: SG/d:24
- 逐层噪声与可学习逐通道缩放因子: SG/d:34
- 每个分辨率块注入 AdaIN: SG/d:3, 14

## 单次训练步 (flow, 7 steps)
1. 真实批次与 z ~ N(0, I): CV9/d:31, G3/d:28
2. D 对真实图打分趋近 1、对 G(z).detach() 打分趋近 0: CV9/c:58-61, CV9/d:186-188
3. 新生成假图，D(G(z)) 趋近 1: CV9/c:66-67, G3/d:88
4. 一次 D 步接一次 G 步: G3/d:37, CV9/d:174
5. 每 100 步探针统计每模态样本数，低于 50 告警: G3/c:174-180
6. 每个 epoch 结束检查 64 张样本: CV9/d:102
7. p_G = p_data 时 D 处处输出 0.5: CV9/d:54

## 损失与核心公式 (concepts, 8)
- 极小极大公式: CV9/d:49
- D 损失为 real=1、fake=0 的二元交叉熵: G3/d:34
- 非饱和 G 损失 -log D(G(z)): G3/d:35, CV9/d:63
- WGAN loss_D 与 loss_G: G3/d:133
- 带 lambda L1 的 Pix2Pix loss_G: P2P/d:32
- 循环一致性 F(G(x)) ≈ x 与 G(F(y)) ≈ y: P2P/d:41
- AdaIN 公式: SG/d:29
- 截断 w' = ŵ + ψ(w − ŵ)，ψ < 1 权衡多样性与画质: SG/d:36

## DCGAN train_step 实现 (annotated-code, 12 lines)
- opt_d.zero_grad、d_real 与带 detach 的 d_fake: CV9/c:57-59
- loss_d 由两项 BCE-with-logits 组成: CV9/c:60-61
- D 反向传播与更新: CV9/c:62-63
- G 步使用 D(G(z)) 与 ones_like: CV9/c:65-69
- 仅在损失内应用 Sigmoid: CV9/d:170
- detach 阻止梯度流入 G: CV9/d:202

## 代码中的任务 (task-table, 8)
- Generator(z_dim=64, img_channels=3, feat=32): CV9/c:105
- spectral_norm(c): CV9/c:37
- Adam(lr=2e-4, betas=(0.5, 0.999)): CV9/d:239
- sample(G, n=8, z_dim=z_dim, device=device): CV9/c:123
- sum(p.numel() for p in G.parameters()): CV9/c:110
- inp = z + one_hot(c, num_classes): P2P/c:49
- w = mapping(z, mapping_net): SG/c:90
- w_bar[i] + psi * (w_test[i] - w_bar[i]): SG/c:110

## 四类 GAN 横向对比 (comparison, 5 rows)
- 输入：噪声 z (CV9/d:42)、图像 x 加 dropout 噪声 (P2P/d:20)、域 X 图像 (P2P/d:41)、z 映射为 w (SG/d:14)
- 生成器：转置卷积加 tanh (CV9/d:31, 76)、带跳连 U-Net (P2P/d:24)、G: X->Y 与 F: Y->X (P2P/d:41)、常量加 AdaIN (SG/d:24)
- 附加损失：lambda L1 (P2P/d:32, 37)、循环一致性 (P2P/d:41)、StyleGAN2 路径长度正则 (SG/d:43)
- 数据：成对 (P2P/d:14)、非成对 (P2P/d:41)、窄领域人脸 (SG/d:48, 100)
- 用途：32x32 图像 (CV9/d:13)、草图转照片 (P2P/d:100)、马斑马与四季迁移 (P2P/d:41)、人脸与编辑 (SG/d:48, 101)

## 单步生成对比多步迭代 (comparison, 2 rows)
- 步数 1、20、1-4、20-30: P2P/d:139-142
- 单 L4 上 512² 延迟 ~30 ms、~1.2 s、~0.15-0.35 s、~3-5 s: P2P/d:137-142

## 默认值 (defaults, 8)
- lr 2e-4: CV9/c:107-108, CV9/d:239
- betas (0.5, 0.999) 较低 beta1: CV9/d:239
- z_dim 64: CV9/c:100, CV9/d:117
- D 全层 LeakyReLU 0.2: CV9/d:77
- lambda 100 逐步退火: P2P/d:37, 89-90
- 每输出单元 ~70×70 感受野: P2P/d:26
- psi 0.7，多样性设 1.0: SG/d:36, 93
- TTUR 倍率 2-4: CV9/d:96, 307

## 故障排查 (troubleshooting, 8)
- 模式坍缩特征与修复: CV9/d:85, 94
- D 压倒性获胜特征与修复: CV9/d:86, 95
- 损失震荡特征与修复: CV9/d:87, 96
- D 准确率超 95%，将 D 学习率降 2-5 倍: G3/d:105
- G 记住单模式，D 输入加噪或 WGAN-GP: G3/d:106
- 忽略条件信号，尽早注入或用投影判别器: P2P/d:88
- L1 权重过高导致模糊，逐步退火: P2P/d:90
- 水滴伪影，改用权重解调: SG/d:91

## 术语表 (glossary, 8)
- DCGAN 规范: CV9/d:73-77, G3/d:47
- WGAN-GP: G3/d:48
- 谱归一化约束 Lipschitz 常数: CV9/d:308
- TTUR 双学习率规则: CV9/d:307
- cGAN G(z, c) 与 D(x, c): P2P/d:125
- PatchGAN N × N 网格: P2P/d:26
- AdaIN: SG/d:125
- FID 越低越好: CV9/d:103

## 选型指南 (tips, 6)
- GAN 用于 10 ms 内实时、风格迁移与图图转换: CV9/d:283
- StyleGAN3 用于固定姿态人脸: G3/d:117
- Pix2Pix 适用数千对样本、窄任务与快推理: P2P/d:109
- CycleGAN 无需成对数据: P2P/d:41
- 冻结映射网络做域适应: SG/d:104
- 扩散或流匹配适用多模态开放域: G3/d:122

## 常见问题 (qa, 6)
- detach 阻断回传到 G 的梯度: CV9/d:202
- D(G(z)) 趋近 0 引发梯度消失: CV9/d:58
- eval 模式使用批归一化滑动统计量: CV9/d:253
- D 需成对输入以校验一致性: P2P/d:22, 91
- 4090 上 StyleGAN3 生成 1024² 不足 10 ms: SG/d:107, 134
- GAN 为隐式密度模型，无法给出 p(x): T/d:26, 114
