# 评估:FID、CLIP 分数与人类偏好(Học  FID, CLIP Score, Ưu tiên của con người)

> Mỗi bảng xếp hạng mô hình sản xuất đều trích dẫn FID, CLIP, tỷ lệ người thích và tỷ lệ thắng cược. Mỗi số có mô hình thất bại có thể được sử dụng cố ý.

**Type:** Build
**Languages:** Python, TypeScript
**Prerequisites:** 阶段 8 · 01（分类），阶段 2 · 04（评估指标）
**Time:** ~45 分钟

## 问题(Vấn đề)

生成模型按*样本质量(样本质量) *和*条件遵循(Conditioning Adherence) *评判──两者都没有闭式度量──模型要染色10,000张图像,某种方法要给它们数字,你还必须相信这些数字能跨模型类别、分辨率、结构比较──三种指标经受 2014至2026年考试:

- **弗雷歇起始距离（Fréchet Inception Distance，FID）。**Sự khởi đầu 网络特征空间中真实与生成分布间的距离,越低越好──
- **CLIP 分数（CLIP Score）。**生成图像的 CLIP 图像嵌入与提示词的 CLIP 文本嵌入间余弦相似度,越高越好,衡提示词遵循──
- **人类偏好（Human Preference）。**两个模型在同一提示词上对决,由人类 (或 GPT-4级模型) 选择更好,再汇总为 Elo 分数――

Bạn cũng sẽ gặp: 起始分数(Inception Score,IS;基本退役) 核起始距离(Kernel Inception Distance,KID) 、CMMD、ImageReward、PickScore、HPSv2、MJHQ-30k──每种都修正前一种的某项不足──

## 概念(The Concept)

![FID、CLIP 与偏好：三个维度，不同失效模式](../assets/evaluation.svg)

### FID:样本质量(FID  chất lượng mẫu)

Heusel 等(2017)。步骤:

1. 提取 N 张真实图像与 N 张生成图像的 创始-v3特征(2048 维) 』
2. Đối với mỗi nhóm, phân bố cao, tính trung bình$\mu_r, \mu_g$Với sự khác biệt$\Sigma_r, \Sigma_g$
3. $\text{FID} = \lVert \mu_r - \mu_g \rVert^2 + \mathop{\mathrm{Tr}}\left(\Sigma_r + \Sigma_g - 2 \cdot (\Sigma_r \cdot \Sigma_g)^{0.5}\right)$

Giải thích: đặc điểm không gian phân bố giữa hai số lượng cao hơn khoảng cách phân bố càng thấp hơn

失效模式:
- **小 N 时有偏。**FID trong phân bố đặc điểm tính toán trung bình,小 N 低估协方差, đưa ra FID thấp.$N \ge 10{,}000$
- **依赖 Inception。**Inception-v3 trong ImageNet 上训练──远离 ImageNet 领域 ([[人脸]],美术、文字图像) sẽ được vô nghĩa FID──应使用领域专用特征提取器──
- **刷分。**过拟合Inception先验可降低 FID, nhưng không nâng cao hình ảnh质量──用下文 CMMD 应对──

### CLIP 分数:提示词遵循(CLIP điểm  nhanh chóng tuân thủ)

Radford 等(2021)。对生成图像与提示词:

```text
clip_score = cos_sim( CLIP_image(x_gen), CLIP_text(prompt) )
```

Trong 30k 张 tạo hình ảnh trên trung bình, nhận được mô hình có thể so sánh với số lượng.

失效模式:
- **CLIP 自身盲点。**CLIP được kết hợp với các hình dạng màu đỏ trên các hình cầu xanh.
- **短提示词偏差。**Trong dữ liệu thực tế, short提示词 có nhiều CLIP 图像匹配──长提示词在机器上分数较低──
- **提示词刷分。**提示词加入高质量、4k、杰作会升高 CLIP 分数, nhưng không cải thiện hình ảnh ràng buộc。

CMMD(Jayasumana 等,2024)修复部分问题: dùng CLIP đặc征替换Inception, dùng最大平均值差异 (Minimal Mean Discrepancy,MMD) thay đổi khoảng cách nghỉ,更能检测细微质量差异──

### 人类偏好:评判依据 (Phân biệt của con người)

提示选择词集合, dùng mô hình A、B 生成,将配对展示给人类或强大语言模型 (LLM) 裁判,把胜负汇总为 Elo 或 Bradley-Terry 分数――基准包括:

- **PartiPrompts（Google）**1,600 个多样提示词,12 类──
- **HPSv2**:107k 人类标注, được sử dụng rộng rãi như tự động đại diện chỉ số.
- **ImageReward**Thì: 37k 提示词与图像偏好对,MIT 许可证──
- **PickScore**: trong Pick-a-Pic của 2.6M                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                   
- **Chatbot Arena 式图像竞技场**- Có thể là:https://imagearena.ai/Đúng vậy.

失效模式:
- **裁判差异。**Không chuyên gia và chuyên gia sở thích khác nhau, cả hai đều sử dụng.
- **提示词分布。**精选提示词可能偏某类模型, phải ghi lại phân bố.
- **LLM 裁判奖励投机（Reward Hacking）。**GPT-4 sẽ bị lừa dối nhưng sai lầm, để giao tiếp với nhân loại.

## 组合使用(Tận dụng cùng nhau)

生产评估报告应包含:

1. Trong 10k đến 30k mẫu, tương đối để lại phân phối thực FID(chất lượng mẫu)
2. Như một số mẫu tương đối với lời khuyên của CLIP 分数/CMMD(遵循)
3. 相对前一模型的盲测竞技场胜率(总体偏好)
4. 失效模式分析:随机抽取 50 输出,标记已知问题(手部解剖、文字染、物体数量一致性)

Chỉ số đơn vị đều không thể tin cậy.

```figure
gx-fid-distributions
```

## 动手实现(Construit It)

`code/main.py`Trong tổng hợp đặc điểm  trên thực hiện FID、类 CLIP 分数与 Elo 汇总(with四维向量替代Inception特征) 

- 小 N 与大 N 的 FID 计算及其偏差──
- Đặc điểm tập hợp giữa các chuỗi tương tự dạng của CLIP 分数──
- 合成偏好流驱动的 Elo 更新规则──

### 第 1 步:四行实现 FID(Bước 1: FID trong bốn dòng)

```python
def fid(real_features, gen_features):
    mu_r, cov_r = mean_and_cov(real_features)
    mu_g, cov_g = mean_and_cov(gen_features)
    mean_diff = sum((a - b) ** 2 for a, b in zip(mu_r, mu_g))
    trace_term = trace(cov_r) + trace(cov_g) - 2 * sqrt_cov_product(cov_r, cov_g)
    return mean_diff + trace_term
```

### 第 2 步:CLIP 式余弦相似度(Step 2: CLIP-style cosine-similarity)

```python
def clip_like(image_feat, text_feat):
    dot = sum(a * b for a, b in zip(image_feat, text_feat))
    norm = math.sqrt(dot_self(image_feat) * dot_self(text_feat))
    return dot / max(norm, 1e-8)
```

### 第 3 步:Elo 汇总(Bước 3: Lập hợp Elo)

```python
def elo_update(r_a, r_b, winner, k=32):
    expected_a = 1 / (1 + 10 ** ((r_b - r_a) / 400))
    actual_a = 1.0 if winner == "a" else 0.0
    r_a_new = r_a + k * (actual_a - expected_a)
    r_b_new = r_b - k * (actual_a - expected_a)
    return r_a_new, r_b_new
```

## 常见陷(Thân thủng)

- **N=1000 的 FID。**N 低于 10k 时这种启发式不可靠――报告低 N FID 的论文是刷分――
- **跨分辨率比较 FID。**Sự khởi đầu của 299×299 缩放会改变特征分布, chỉ trong độ phân giải phù hợp
- **仅报告一个种子。**Ít nhất là chạy 3 giống, báo cáo tiêu chuẩn khác nhau.
- **负向提示词抬高 CLIP 分数。**Một số dòng nước thông qua qua quá trình chuẩn bị lời khuyên từ nâng cao CLIP, kiểm tra xem quá trình và.
- **提示词重叠造成 Elo 偏差。**两模型若训练时都见过基准提示词,Elo 就无意义──使用留出提示词集──
- **付费众包人评偏差。**Prolific、MTurk 标注者偏年轻、偏技术友好──混合招募美术/设计专家──

## 实际应用( Sử dụng nó)

Chương trình đánh giá sản xuất năm 2026:

| 支柱 | 最低要求 | 推荐 |
|--------|---------|-------------|
| 样本质量 | 10k 样本对留出真实集的 FID | 加 5k CMMD 与逐类子集 FID |
| 提示词遵循 | 30k CLIP 分数 | 加 HPSv2、ImageReward、视觉问答（Visual Question Answering，VQA）式问答 |
| 偏好 | 相对基线的 200 对盲测 | 加 2000 对人评、LLM 裁判、Chatbot Arena |
| 失效分析 | 人工标记 50 个 | 人工标记 500 个，加自动安全分类器 |

Bốn trụ cột được đặt trong một báo cáo để tạo ra kết luận.

## 交付成果(Ship It)

保存 `outputs/skill-eval-report.md` kỹ năng nhận các mô hình mới kiểm tra điểm và cơ sở, xuất bản kế hoạch đánh giá đầy đủ: lượng mẫu, chỉ số, tiêu chuẩn tiêu chuẩn, tiêu chuẩn hạt nhân.

## 练习(Các bài tập)

1. **简单。**运行 `code/main.py`❖ Trong phân bố tổng hợp tương tự so sánh N=100 với N=1000 của FID, báo cáo độ phân biệt chiều rộng.
2. **中等。**Sử dụng các đặc điểm CLIP 式 để thực hiện CMMD (xem các công thức Jayasumana, v.v.2024), so sánh nó với FID về độ nhạy cảm của sự khác biệt chất lượng.
3. **困难。**复现 HPSv2 设置: từ Pick-a-Pic 子集取 1000 个图像与提示词对,根据偏好微调小型 CLIP 评分器,测量与留出集的一致性──

## 关键术语(Key Terms)

| 术语 | 常见说法 | 实际含义 |
|------|-----------------|-----------------------|
| FID | “弗雷歇起始距离” | 真实与生成 Inception 特征高斯拟合之间的弗雷歇距离。 |
| CLIP 分数（CLIP Score） | “图文相似度” | CLIP 图像与文本嵌入间余弦相似度。 |
| CMMD | “FID 替代品” | CLIP 特征 MMD，偏差更小，无高斯假设。 |
| IS | “起始分数” | Exp KL(p(y|x) || p(y))；与现代模型质量相关性差，已退役。 |
| HPSv2 / ImageReward / PickScore | “学习得到的偏好代理” | 在人类偏好上训练的小模型，用作自动裁判。 |
| Elo | “国际象棋等级分” | 配对胜负的 Bradley-Terry 汇总。 |
| PartiPrompts | “基准提示词集” | Google 精选的 1,600 个提示词，覆盖 12 类。 |
| FD-DINO | “自监督替代品” | 使用 DINOv2 特征的弗雷歇距离（FD），更适合 ImageNet 之外领域。 |

## 生产说明:评估也是推理负载(Lưu ý sản xuất: đánh giá cũng là một khối lượng công việc suy luận)

Đối với 10k mẫu tính toán FID, có nghĩa là tạo ra 10k 张图像──单张 L4 上,10242、50 步 SDXL cơ sở đơn yêu cầu tính toán khoảng 11 小时──评估预算 thực sự tồn tại, hoàn toàn thuộc về offline tính toán tình hình: tối đa hóa吞吐量, bỏ qua đầu từ元时间(TTFT)──

- **增大批次，忽略延迟。**离线评估 là sử dụng lượng lớn nhất của bộ nhớ tĩnh ⋅80GB H100 上用 `pipe(...).images`和 `num_images_per_prompt=8`, thực tế mất thời gian hơn một yêu cầu nhanh 4 đến 6 lần.
- **缓存真实特征。**Trình đặc điểm chỉ chạy* một lần*, lưu giữ cho`.npz`, đừng đánh giá lại mỗi lần.

持续集成 (Continuous Integration,CI) /回归门禁: mỗi PR 在 500 样本子集上运行 FID 与 CLIP 分数(约 30 分钟); mỗi đêm运行完整 10k FID、HPSv2 和 Elo。

## 延伸阅读(Vì tiếp tục đọc)

- [Heusel 等（2017）：双时间尺度更新规则训练的 GAN 收敛到局部纳什均衡（GANs Trained by a Two Time-Scale Update Rule Converge to a Local Nash Equilibrium，FID）](https://arxiv.org/abs/1706.08500):FID 论文。
- [Jayasumana 等（2024）：重新思考 FID：迈向更好的图像生成评估指标（Rethinking FID: Towards a Better Evaluation Metric for Image Generation，CMMD）](https://arxiv.org/abs/2401.09603):CMMD:
- [Radford 等（2021）：从自然语言监督学习可迁移视觉模型（Learning Transferable Visual Models from Natural Language Supervision，CLIP）](https://arxiv.org/abs/2103.00020): CLIP:
- [Wu 等（2023）：HPSv2：全面的人类偏好分数（HPSv2: A Comprehensive Human Preference Score）](https://arxiv.org/abs/2306.09341): HPSv2
- [Xu 等（2023）：ImageReward：学习和评估文生图的人类偏好（ImageReward: Learning and Evaluating Human Preferences for Text-to-Image Generation）](https://arxiv.org/abs/2304.05977):ImageReward:
- [Yu 等（2023）：扩展自回归模型以生成内容丰富的文生图（Scaling Autoregressive Models for Content-Rich Text-to-Image Generation，Parti + PartiPrompts）](https://arxiv.org/abs/2206.10789):PartiPrompts。
- [Stein 等（2023）：揭示生成模型评估指标的缺陷（Exposing flaws of generative model evaluation metrics）](https://arxiv.org/abs/2306.04675):失效模式综述──
