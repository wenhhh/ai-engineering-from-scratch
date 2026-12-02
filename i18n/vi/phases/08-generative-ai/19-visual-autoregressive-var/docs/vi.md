# 视觉自回归建模:下一尺度预测(Visual Autoregressive Modeling (VAR): Dự đoán quy mô tiếp theo)

> 扩散模型沿时间代采样 (代采样) 去噪步骤)  VAR 沿尺度代采样:预测 1x1 词元,再预测 2x2、4x4,直到最终分辨率,各尺度以前一个尺度为条件──2024年论文显示, VAR trong việc tạo hình ảnh phù hợp với quy tắc缩缩 GPT, và trong cùng một lập trình ngân sách chiến thắng DiT──本课构建其核心机制──

**Type:** Build
**Languages:** Python (with PyTorch)
**Prerequisites:** 阶段 7 第 03 课（多头注意力），阶段 8 第 06 课（DDPM）
**Time:** ~90 分钟

## 问题(Vấn đề)

Bản thân trở lại: Autoregressive,AR) tạo ra chủ导语言建模, vì sự mở rộng của nó có thể dự đoán:更多计算,更多参数,更低困惑度,更好输出.

两者都受生成顺序困扰──像素和词元排列成二维网格,AR 模型却必须按一维光顺序访问──早期角落像素不知道图像最终会成什么样──生成质量随规模升级的表现不如文本上的GPT,相同计算量下从未达到扩散质量──

视觉自归归(Visual Autoregressive,VAR) thông qua thay đổi tạo đối tượng giải quyết顺序问题──它不逐个空间位置预测图像词元,而以增分辨率预测整张图像──第 1 步:预测 1x1 词元(整图摘要);第 2 步:预测 2x2 词元网格(粗特征);第 3 步:预测 4x4 网格;第 K 步:预测最终 (H/8) 网格──

Mỗi thước quan tâm đến tất cả các thước trước đây (đối với các thước trước đó), tự thước trong trong cùng đi.

## 概念(The Concept)

### VQ-VAE 多尺度分词器(VQ-VAE Multi-Scale Tokenizer)

VAR 需要**多尺度离散分词器（Multi-scale Discrete Tokenizer）**❖ đối với hình ảnh$x$, nó tạo ra phân giải dần tăng lên của từ từ mạng

```text
x -> 编码器（encoder） -> 潜变量 f
f -> 在此分辨率分词： 1x1: 词元网格 z_1 形状为 (1, 1)
f -> 在此分辨率分词： 2x2: 词元网格 z_2 形状为 (2, 2)
...
f -> 在此分辨率分词： (H/p)x(W/p): 词元网格 z_K 形状为 (H/p, W/p)
```

Mỗi$z_k$Sử dụng cùng một mã本(典型大小 4096 至 16384)。 Mỗi thước分词 không độc lập, đào tạo yêu cầu mỗi thước残差求和可重建 $f$- Có thể là:

```math
f \approx \mathop{\mathrm{upsample}}(\mathop{\mathrm{embed}}(z_1), \text{target\_size}) + \cdots + \mathop{\mathrm{upsample}}(\mathop{\mathrm{embed}}(z_K), \text{target\_size})
```

Đây là**残差向量量化（Residual Vector Quantization，Residual VQ）**变体――尺度 $k$捕获尺度 $1 \ldots k-1$遗漏的内容──解码器接收所有尺寸嵌入之并产生图像──

多尺度 VQ 分词器只训练一次 (类似 VQGAN),然后结――全部生成工作由上层自归模型完成――

### 下一尺度预测(Phán đoán quy mô tiếp theo)

生成模型 là Transformer, nó nhìn thấy tất cả các từ ở trước, dự đoán các từ ở dưới.

输入序列结构:
```text
[START, z_1 tokens, z_2 tokens, z_3 tokens, ..., z_K tokens]
```

位置嵌入同时编码尺度索引与尺度内空间位置──注意按尺度顺序因果,在尺度内部则分块交互:尺度$k$、 vị trí $(i, j)$Từ ngữ có thể quan tâm đến quy mô$1 \ldots k$Tất cả các từ, bao gồm cả kích thước$k$Ưu điểm của mỗi vị trí. Ở đây không có quy mô trong thứ tự, cũng không có quy mô trong kết quả, do đó tất cả các vị trí của cùng quy mô đều được dự đoán.

 Training loss: mỗi thước $k$, cho định trước tất cả các thước từ, dự đoán $z_k$◊ đối với phân tán VQ 编码 sử dụng交叉损失── cấu trúc giống như GPT, chỉ có 序列现在具有尺寸结构──

### 生成 (Năm)

推理时:
```text
生成 z_1 = 从以下分布采样： p(z_1)                    # 1 个词元
生成 z_2 = 从以下分布采样： p(z_2 | z_1)              # 并行生成 4 个词元
生成 z_3 = 从以下分布采样： p(z_3 | z_1, z_2)         # 并行生成 16 个词元
...
解码：f = 对尺度 1..K 嵌入并上采样后求和
image = VAE_decoder(f)
```

$K = 10$Trong khi đó, tạo cần 10 lần Transformer 前向传播── mỗi lần cùng đi tạo ra toàn bộ kích thước, không có kích thước trong từng từ tự trở lại──256x256 图像 cần 10 lần truyền, còn DiT cần 28 đến 50 lần──

### 下一尺度为何优于下一词元(Tại sao Next-Scale thắng Next-Token)

3 cơ cấu ưu thế:
1. **由粗到细符合自然图像统计。**Khả năng cảm nhận hình ảnh và tập dữ liệu hình ảnh có quy tắc liên quan đến quy mô: quy tắc sử dụng quy tắc này:
2. **尺度内并行生成。**Không giống như GPT 式词元自归归,VAR 一步产生某尺度全部词元──有效生成长度按对数尺度而非线性增长──
3. **没有生成顺序偏差。**尺度 k 词元能看到全部尺度 k-1; không có 左侧或上方偏差迫使早期词元在后续上下文出现前做出决定──

### 缩放定律(Chính định quy mô)

Tian 等 chứng minh VAR trên ImageNet FID theo đường cong cong cong, giống như GPT. Sự bối rối của các số liệu hoặc số lượng tính toán tăng gấp đôi, sai lệch có thể được giảm một cách đáng tin cậy. Nó là mô hình tạo hình ảnh của hành vi cong này được thể hiện rõ ràng như mô hình ngôn ngữ đầu tiên. Do đó, quy mô của VAR có thể được biểu hiện dựa trên dự đoán số lượng tính toán, và không cần phải đoán kinh nghiệm từng cấu trúc.

### 与扩散的关系(Sự liên hệ với Sự pha trộn)

VAR có cùng một cách nén dữ liệu với sự phổ biến: tất cả đều làm cho việc tạo ra các chuỗi các vấn đề nhỏ dễ dàng hơn.

- 扩散: từng bước tăng tiếng ồn, học rút khỏi từng bước.
- VAR: từng bước tăng độ phân giải, học dự đoán

它们沿问题不同轴推进,都产生可计算条件分布――实证上 VAR 推理更快(传播次数更少、尺度内全并行),在类别条件 ImageNet 上匹敌或胜过 DiT──文本条件 VAR(VARclip、HART) là hướng nghiên cứu tích cực──

```figure
gx-var-next-scale
```

## 动手实现(Construit It)

Trong `code/main.py`Trung bạn sẽ:
1. Trong tổng hợp hình ảnh dữ liệu (二维高斯环) xây dựng mô hình nhỏ**多尺度 VQ 分词器**
2. 训练 **VAR 式 Transformer**,执行词元的下一尺度预测──
3. 调用 Transformer 四次(四个尺度)并解码完成采样──
4. 验证尺度顺序训练使生成在尺度内部并行──

Đó là việc thực hiện đồ chơi. Điểm quan trọng là nhìn vào quy mô cấu trúc tập trung vào quy mô và quy mô trong cùng hành trình tạo ra công việc thực sự.

## 交付成果(Ship It)

本课产生 `outputs/skill-var-tokenizer-designer.md`, để thiết kế nhiều kích thước phân từ: kích thước số, tỷ lệ kích thước, kích thước, kích thước, kích thước, kích thước, kích thước, kích thước, kích thước, kích thước, kích thước, kích thước, kích thước, kích thước, kích thước, kích thước, kích thước, kích thước, kích thước, kích thước, kích thước, kích thước, kích thước, kích thước, kích thước, kích thước, kích thước, kích thước, kích thước, kích thước, kích thước, kích thước, kích thước, kích thước, kích thước, kích thước, kích thước, kích thước, kích thước, kích thước, kích thước, kích thước, kích thước, kích thước, kích thước, kích thước, kích thước, kích thước, kích thước, kích thước, kích thước, kích thước, kích thước, kích thước, kích thước, kích thước, kích thước, kích thước, kích thước, kích thước, kích thước, kích thước, kích thước, kích thước, kích thước, kích thước, kích thước, kích thước, kích thước, kích thước, kích thước, kích thước, kích thước, kích thước, kích thước, kích thước, kích thước, kích thước, kích thước, kích thước, kích thước, kích thước, kích thước, kích thước, kích thước, kích thước, kích thước, kích thước, kích thước, kích thước, kích thước, kích thước, kích thước, kích thước, kích thước, kích thước, kích thước, kích thước, kích thước, kích thước, kích thước, kích thước, kích thước, kích thước, kích thước, kích thước, kích thước, kích thước, kích thước, kích thước, kích thước, kích thước, kích thước, kích thước, kích thước, kích thước, kích thước, kích thước, kích thước, kích thước, và kích thước, kích thước, kích thước, kích thước, kích thước, và kích thước, kích thước, kích thước, và kích thước, kích thước, kích thước, và kích thước,

## 练习(Các bài tập)

1. **尺度数消融（Scale Count Ablation）。**Sử dụng 4、6、8、10 mô hình đào tạo VAR, đo lường sự liên hệ giữa chất lượng xây dựng lại và số lần truyền tự quay lại.

2. **码本大小（Codebook Size）。**训练码本大小为 512、4096、16384 的分词器──更大码本重建更好,但更难预测──找出收益转折点──

3. **尺度内并行检查（Parallel-within-scale Check）。**Đối với các phương pháp tập luyện VAR 显式测量注意力模式──尺度 k 内, mô hình có tập trung vào vị trí qua尺度 chứ không phải vào vị trí trong尺度?验证掩码实现──

4. **VAR 与 DiT 缩放（VAR vs DiT Scaling）。**Trong cùng một nhiệm vụ điều kiện phân loại ImageNet, để phù hợp với ngân sách số liệu (như 33M,130M、458M) đào tạo VAR với DiT── vẽ FID với quan hệ tính toán lượng──VAR nên dẫn đầu DiT trên từng quy mô, trong quy mô nhỏ kết quả của bài luận tái hiện──

5. **文本条件（Text Conditioning）。**扩展 VAR, thông qua tự适应层归归一化(Adaptive Layer Normalization,adaLN)接收文本嵌入(CLIP 池化) như là điều kiện额外――这是HART方案――文本对齐采样 FID 提高多少?

## 关键术语(Key Terms)

| 术语 | 常见说法 | 实际含义 |
|------|----------------|----------------------|
| VAR | “视觉自回归” | 在 VQ 词元网格金字塔上通过下一尺度预测生成图像 |
| 下一尺度预测（Next-scale Prediction） | “先粗后细” | 模型以此前所有尺度为条件，在递增分辨率尺度上预测词元 |
| 多尺度 VQ 分词器（Multi-scale VQ Tokenizer） | “残差 VQ” | 产生 K 个递增分辨率词元网格的 VQ-VAE，解码器对所有尺度求和 |
| 尺度 k（Scale k） | “金字塔第 k 层” | K 个分辨率层之一，从 k=1 的 1x1 到 k=K 的 (H/p)x(W/p) |
| 尺度内并行（Parallel-within-scale） | “每尺度一次前向传播” | 尺度 k 全部词元在一次 Transformer 传播中预测，而非自回归 |
| 跨尺度因果（Causal-across-scales） | “尺度顺序注意力” | 尺度 $k$ 词元可关注尺度 $1 \ldots k$ 的全部内容，不能关注 $k+1 \ldots K$ |
| 残差 VQ（Residual VQ） | “相加式分词” | 每尺度词元编码低尺度遗留残差，解码器对所有尺度嵌入求和 |
| VAR 缩放定律（VAR Scaling Law） | “图像 GPT 缩放” | FID 随计算量遵循可预测幂律，类似语言模型困惑度 |
| HART | “混合 VAR 与文本” | 文本条件 VAR 变体，将 MaskGIT 式迭代解码与 VAR 尺度结构结合 |
| 尺度位置嵌入（Scale Position Embedding） | “(scale, row, col) 三元组” | 位置编码同时携带尺度索引与尺度内空间坐标 |

## 延伸阅读(Vì tiếp tục đọc)

- [Tian 等，2024：视觉自回归建模：通过下一尺度预测实现可扩展图像生成（Visual Autoregressive Modeling: Scalable Image Generation via Next-Scale Prediction）](https://arxiv.org/abs/2404.02905):VAR 论文,权威参考
- [Peebles 与 Xie，2022：使用 Transformer 的可扩展扩散模型（Scalable Diffusion Models with Transformers）](https://arxiv.org/abs/2212.09748): DiT, di lan rộng đối với đường cơ bản
- [Esser 等，2021：驯服 Transformer 以合成高分辨率图像（Taming Transformers for High-Resolution Image Synthesis）](https://arxiv.org/abs/2012.09841): VQGAN, VAR nhiều kích thước phân từ器扩展的分词器家族
- [van den Oord 等，2017：神经离散表示学习（Neural Discrete Representation Learning）](https://arxiv.org/abs/1711.00937):VQ-VAE, chia rẽ
- [Tang 等，2024：HART：使用混合自回归 Transformer 高效生成视觉内容（HART: Efficient Visual Generation with Hybrid Autoregressive Transformer）](https://arxiv.org/abs/2410.10812):文本条件 VAR
