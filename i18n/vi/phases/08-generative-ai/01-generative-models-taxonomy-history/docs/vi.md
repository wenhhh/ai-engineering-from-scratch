# 生成模型:分类与历史(Tình mẫu tạo ra  Đánh giá và Lịch sử)

> Các mô hình hình, văn bản, video và mô hình 3D đều có thể được phân loại vào năm loại lớn nhất.

**Type:** Learn
**Languages:** Python, TypeScript
**Prerequisites:** 阶段 2（机器学习基础），阶段 3（深度学习核心），阶段 7 · 14（Transformer）
**Time:** ~45 分钟

## 问题(Vấn đề)

生成模型 (Generative Model) chỉ làm một việc: Định định từ phân bố không biết$p_{\text{data}}(x)$Các mẫu tập luyện được rút ra, xuất hiện có vẻ từ các mẫu mới phân bố giống nhau.

难点是  khó điểm là$p_{\text{data}}$Trong không gian có hàng triệu hình ảnh (với 512x512 RGB hình ảnh khoảng 786k hình ảnh), mẫu được phân phối trên một số hình dạng rất nhỏ, trong đó có thể chỉ có 10M ví dụ.

Trong 12 năm qua, có 5 loại phương pháp đã được để lại.

## 概念(The Concept)

![生成模型的五大类：按建模对象分类](../assets/taxonomy.svg)

**1. 显式密度，可精确计算（Explicit Density, Tractable）。**sẽ$\log p(x)$写成实际可计算的求和──自归归模型(Autoregressive Model, ví dụ như PixelCNN、WaveNet、GPT) phân giải $p(x) = \prod_i p(x_i \mid x_{<i})$△归一化流(Normalizing Flow, như RealNVP、Glow) sử dụng đơn giản基分布的可逆变换构造 $p(x)$△优点:精确似然、清晰的训练损失──缺点:自归推理是串行的(长序列慢),流需要可逆架构(限制架构选择)

**2. 显式密度，近似计算（Explicit Density, Approximate）。**Vì vậy$\log p(x)$构造证据下界(Evidence Lower Bound,ELBO)并优化它──变分自编码器(Variational Autoencoder,VAE;Kingma,2013)采用带变分后验的编码器与解码器──扩散模型(Diffusion Model,如DDPM;Ho,2020) 训练去噪器,隐式优化加权 ELBO──扩散是 2026年图像、视频和3D 的主流骨干──

**3. 隐式密度（Implicit Density）。** hoàn toàn nhảy qua mật độ; học tạo mẫu của máy tạo $G(z)$和区分真假的判斷器 $D(x)$ Đó là tạo ra đối kháng mạng lưới,GAN;Goodfellow,2014)                                                                                                                                                                                                                                                     

**4. 基于分数／连续时间（Score-based / Continuous-time）。**直接学习对数密度梯度 $\nabla_x \log p(x)$,即分数(Score) ・Song与Ermon(2019)证明分数匹配(Score Matching) sẽ được phổ biến quảng bá cho随机微分方程(Stochastic Differential Equation,SDE) ・流匹配(Flow Matching;Lipman,2023) là phương pháp 热门 từ 2024 đến 2026 năm:

**5. 离散编码上的词元自回归（Token-based Autoregressive）。**Sử dụng biến số hóa quy mô từ lập trình viên (VECTOR QUANTIZED VAE, VQ-VAE) hoặc残差量化器 để nén dữ liệu cao thành chuỗi chia rẽ ngắn, sử dụng lại Transformer 建模序列──Parti、MuseNet、AudioLM、VALL-E 和 Sora của các khối phân từ器 đều sử dụng cách này── đây là thứ 1 类加上学习得到的分词器(Tokenizer)──

## 简史 ((Một lịch sử ngắn)

| 年份 | 模型 | 重要意义 |
|------|-------|-----------------|
| 2013 | VAE（Kingma） | 首个具有可用训练损失的深度生成模型。 |
| 2014 | GAN（Goodfellow） | 隐式密度，无需似然，却生成了惊人清晰的样本。 |
| 2015 | DRAW、PixelCNN | 序列式图像生成。 |
| 2017 | Glow、RealNVP | 可逆流；用深层模型计算精确似然。 |
| 2017 | Progressive GAN | 首次生成百万像素人脸。 |
| 2019 | StyleGAN / StyleGAN2 | 在人脸这一领域，照片级真实感仍难以超越。 |
| 2020 | DDPM（Ho） | 扩散走向实用。 |
| 2021 | CLIP、DALL-E 1、VQGAN | 文生图进入主流。 |
| 2022 | Imagen、Stable Diffusion 1、DALL-E 2 | 潜空间扩散加文本条件成为普及能力。 |
| 2022 | ControlNet、LoRA | 精细控制预训练扩散模型。 |
| 2023 | SDXL、Midjourney v5、流匹配（Flow Matching） | 扩大规模并改善训练动力学。 |
| 2024 | Sora、Stable Diffusion 3、Flux.1 | 视频扩散；流匹配胜出。 |
| 2025 | Veo 2、Kling 1.5、Runway Gen-3、Nano Banana | 生产级视频。 |
| 2026 | 一致性（Consistency）与整流流（Rectified Flow） | 从扩散骨干实现单步采样。 |

## 五问初 ((Phân tích 5 câu hỏi)

看到新生成模型论文时,先回答以下五问,再读方法部分──

1. **建模对象是什么？**像素,潜变量,离散词元, 3D 高斯,网格,还是波形?
2. **密度是显式还是隐式？**Author ư viết ra $\log p(x)$- Không .
3. **采样一次完成还是迭代完成？**代 có nghĩa là suy nghĩ chậm hơn; đơn次生成 thường có nghĩa là chống lại tập luyện hoặc hơi.
4. **条件是无条件、类别、文本、图像，还是姿态？**Nó quyết định thiệt hại và cấu trúc.
5. **评估采用弗雷歇起始距离（Fréchet Inception Distance，FID）、CLIP 分数、起始分数（Inception Score，IS）、人类偏好，还是任务准确率？**Mỗi loại có một mô hình thất bại đã được biết đến.

Trong giai đoạn này, mỗi lớp bạn sẽ trả lời lại 5 câu hỏi này.

```figure
autoencoder-bottleneck
```

## 动手实现(Construit It)

Mã khóa này là một phần dễ nhìn thấy: sử dụng ba phương pháp chơi game: mật độ hạt nhân, phân tán hình thẳng, máy tạo GAN gần đây) từ mẫu phù hợp với một phân bố hỗn hợp cao, để bạn thấy rõ sự khác biệt giữa mật độ rõ ràng và ẩn trong các vấn đề in trên một màn hình.

运行 `code/main.py`Nó được phân phối từ hai mô hình cao điểm, lấy 2000 mẫu, rồi in:

```text
explicit density (histogram): p(x in [-0.5, 0.5]) ≈ 0.38
approximate density (KDE):     p(x in [-0.5, 0.5]) ≈ 0.41
implicit (nearest-sample gen): 20 new samples printed, no p(x)
```

Lưu ý: hai phương pháp trước cho phép bạn hỏi có khả năng xuất hiện điểm này hay không?

## 实际应用( Sử dụng nó)

Năm 2026, nhiệm vụ nào cần phải được thực hiện?

| 任务 | 最佳类别 | 原因 |
|------|-------------|-----|
| 窄领域照片级人脸 | StyleGAN 2/3 | 仍然最清晰，推理最快。 |
| 通用文生图 | 潜空间扩散（Latent Diffusion）与流匹配 | SD3、Flux.1、DALL-E 3。 |
| 快速文生图 | 整流流与蒸馏（Distillation） | SDXL-Turbo、SD3-Turbo、LCM。 |
| 文生视频 | 扩散 Transformer 与流匹配 | Sora、Veo 2、Kling。 |
| 语音与音乐 | 基于词元的自回归（AR；AudioLM、VALL-E、MusicGen）或流匹配（AudioCraft 2） | 离散词元可低成本扩展。 |
| 3D 场景 | 高斯泼溅（Gaussian Splatting）拟合与扩散先验 | 3D-GS 用于重建，扩散用于新视角。 |
| 密度估计（不采样） | 流（Flow） | 唯一具有精确 $\log p(x)$ 的类别。 |
| 仿真／物理 | 流匹配、分数 SDE | 直线路径、平滑向量场。 |

## 交付成果(Ship It)

保存为 `outputs/skill-model-chooser.md`

Các kỹ năng nhận nhiệm vụ mô tả,输出: 1) 应使用模型类别, 2) 三个开放方案和三托管方案的排列表, 3) 应关注可能失效模式, 4) 计算与时间预算.

## 练习(Các bài tập)

1. **简单。**判断以下五款产品的模型类别与骨干:ChatGPT image、Midjourney v7、Sora、Runway Gen-3、ElevenLabs。证据应来自公开技术报告──
2. **中等。**Bài báo tuyên bố có thể tăng tốc hơn 100 lần hơn so với việc phổ biến.
3. **困难。**选择一个关注的领域 (如蛋白质结构、CAD、分子、轨迹) ⋅ đối với mô hình trong lĩnh vực này hiện nay tiên tiến nhất (State of the Art, SOTA) ⋅ trả lời 5 câu hỏi đầu tiên,并勾绘更好的模型会改变什么──

## 关键术语(Key Terms)

| 术语 | 常见说法 | 实际含义 |
|------|-----------------|-----------------------|
| 生成模型（Generative Model） | “生成新东西” | 学习 $p_{\text{data}}(x)$ 的采样器，也可能提供 $\log p(x)$。 |
| 显式密度（Explicit Density） | “可以计算它” | 模型提供闭式或可计算的 $\log p(x)$。 |
| 隐式密度（Implicit Density） | “GAN 风格” | 只有采样器，无法计算给定点的 $p(x)$。 |
| 证据下界（ELBO） | “证据下界” | $\log p(x)$ 的可计算下界；VAE 与扩散优化它。 |
| 分数（Score） | “对数密度的梯度” | $\nabla_x \log p(x)$；扩散和 SDE 模型学习这个场。 |
| 流形假设（Manifold Hypothesis） | “数据分布在曲面上” | 高维数据集中于低维流形，解释了降维为何有效。 |
| 自回归（Autoregressive） | “预测下一个部分” | 将联合分布分解为条件分布的乘积。 |
| 潜变量（Latent） | “压缩编码” | 解码器可据以重建输入的低维表示。 |

## 生产说明:五类模型,五种推理形态(Lưu ý sản xuất: năm gia đình, năm hình dạng suy luận)

Mỗi loại mô hình đối ứng với các mô hình khác nhau của dịch vụ giá cả của các dịch vụ.

- **自回归（第 1、5 类）。**串行解码主导延迟;键值缓存(KV-cache) 、连续批处理(Continuous Batching) 和推测解码(Speculative Decoding) 都可直接应用──
- **VAE／扩散／流匹配（第 2、4 类）。**Không có giải pháp về LLM 意义上的解码──成本 = `num_steps × step_cost`, trong số đó `step_cost`Trong khi đó, các công ty đã được triển khai để phát triển các sản phẩm và các sản phẩm khác nhau.
- **GAN（第 3 类）。**Một lần trước đến truyền tải, không có điều chỉnh, không có cache KV, không có thời gian đầu tiên của thời gian.

论文摘要中比扩散更快,应解读为更少步数 × 相同步成本或相同步数 × 更低步数成本──其余都是营销说法──

## 延伸阅读(Vì tiếp tục đọc)

- [Goodfellow 等（2014）：生成对抗网络（Generative Adversarial Nets）](https://arxiv.org/abs/1406.2661):GAN 论文。
- [Kingma 与 Welling（2013）：自编码变分贝叶斯（Auto-Encoding Variational Bayes）](https://arxiv.org/abs/1312.6114):VAE 论文。
- [Ho、Jain、Abbeel（2020）：去噪扩散概率模型（Denoising Diffusion Probabilistic Models）](https://arxiv.org/abs/2006.11239):DDPM 论文。
- [Song 等（2021）：通过 SDE 进行基于分数的生成建模（Score-Based Generative Modeling through SDEs）](https://arxiv.org/abs/2011.13456):将扩散视为 SDE。
- [Lipman 等（2023）：用于生成建模的流匹配（Flow Matching for Generative Modeling）](https://arxiv.org/abs/2210.02747):流匹配论文──
- [Esser 等（2024）：扩展整流流 Transformer 以合成高分辨率图像（Scaling Rectified Flow Transformers for High-Resolution Image Synthesis）](https://arxiv.org/abs/2403.03206): Sự pha trộn ổn định 3。
