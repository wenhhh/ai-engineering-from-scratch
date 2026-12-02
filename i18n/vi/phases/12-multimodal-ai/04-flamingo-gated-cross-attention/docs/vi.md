# Flamingo với dùng trong mô hình VLM của门控交叉注意力(Flamingo và Gated Cross-Attention cho VLM ít bắn)

> DeepMind của Flamingo(2022) đã làm hai điều đầu tiên: chứng minh một mô hình có thể xử lý bất kỳ giao lưu nào của hình ảnh, video và văn bản chuỗi; chứng minh VLM có thể học trong văn bản dưới đây, cung cấp bao gồm ba nhóm hình ảnh, mô tả) ví dụ nhỏ mô hình提示词后, không cần bất kỳ bước thang nào,就能为新图像生成描述.

**Type:** Learn
**Languages:** Python, TypeScript（标准库，门控交叉注意力 + Perceiver 重采样器演示）
**Prerequisites:** 阶段 12 · 03（BLIP-2 Q-Former）
**Time:** ~120 分钟

## Học tập mục tiêu (Sự học tập mục tiêu)

- 解释门控交叉注意力如何通过 tanh(gate) = 0, trong sự khởi đầu 保留结 LLM 的文本能力──
- 理 Perceiver 重采样器: thông qua giao thông chú ý sẽ N 个图像块转换为固定 K 个潜在查询。
- 描述 Flamingo 如何通过尊重图像位置的因果掩码处理交错图文序列──
- 复现少样本多模态提示词结构:3 个图像描述示例, sau đó là chờ truy vấn hình ảnh

## 问题(Vấn đề)

BLIP-2 sẽ đưa 32 từ hình ảnh vào các tầng nhập của LLM. Điều này áp dụng cho mỗi từ gợi ý từ một张图像. Nhưng nếu bạn muốn để * nhiều张* hình ảnh với văn bản nhập vào, ví dụ:  đây là hình ảnh A, mô tả nó; đây là hình ảnh B, mô tả nó; bây giờ là hình ảnh C, mô tả nó, sẽ làm thế nào?

Phản ứng của Flamingo là hoàn toàn không thay đổi LLM 输入流―― trong các khối LLM đã có, các khối LLM được đưa vào các khối khác nhau trong các khối khác nhau. Các từ văn bản vẫn luôn luôn được trải qua các khối LLM. Mỗi vài khối LLM, các từ văn bản cũng sẽ thông qua một lớp kiểm soát mới đối với các đặc điểm hình ảnh để chuyển đổi sự chú ý.

Flamingo trả lời câu hỏi thứ hai là: làm thế nào để xử lý số lượng hình ảnh biến đổi trong mỗi câu hỏi ≠ 0、1 hoặc多张)? sử dụng Perceiver 重采采器: một mô-đun chuyển hướng tập trung tập trung tập trung tập trung tập trung tập trung tập trung tập trung tập trung tập trung tập trung tập trung tập trung tập trung tập trung tập trung tập trung tập trung tập trung tập trung tập trung tập trung tập trung tập trung tập trung tập trung tập trung tập trung tập trung tập trung tập trung tập trung tập trung tập trung tập trung tập trung tập trung tập trung tập trung tập trung tập trung tập trung tập trung tập trung tập trung tập trung tập trung tập trung tập trung tập trung tập trung tập trung tập trung tập trung tập trung tập trung tập trung tập trung tập trung tập trung tập trung tập trung tập trung tập trung tập trung tập trung tập trung tập trung tập trung tập trung tập trung tập trung tập trung tập trung tập trung tập trung tập trung tập trung tập trung tập trung tập trung tập trung tập trung tập trung tập trung tập trung tập trung tập trung tập trung tập trung tập trung tập trung tập trung tập trung tập trung tập trung tập trung tập trung tập trung tập trung tập trung tập trung tập trung tập trung tập trung tập trung tập trung tập trung tập trung tập trung tập trung tập trung tập trung tập trung tập trung tập trung tập trung tập trung tập trung tập trung tập trung tập trung tập trung tập trung tập trung tập trung tập trung tập trung tập trung tập trung tập trung tập trung tập trung tập trung tập trung tập trung tập trung tập trung tập trung tập trung tập trung tập trung tập trung tập trung tập trung tập trung tập trung tập trung tập trung tập trung tập trung tập trung tập trung tập trung tập trung tập trung tập trung tập trung tập trung tập trung tập trung tập trung tập trung tập trung tập trung tập trung tập trung tập trung tập trung tập trung tập trung tập trung tập trung tập trung tập trung tập trung tập trung tập trung tập trung tập trung tập trung tập trung tập trung tập trung tập trung tập trung tập trung tập trung tập trung tập trung tập trung tập trung tập trung tập trung tập trung tập trung tập trung tập trung tập trung tập trung tập trung tập trung tập trung tập trung tập trung tập trung tập trung tập trung tập trung tập trung tập trung tập trung tập trung tập trung tập trung tập trung tập trung tập trung vào tập trung vào tập trung vào tập trung vào tập trung vào tập trung vào tập trung vào tập trung vào

## 概念(The Concept)

### 结的 LLM(The đông lạnh LLM)

Flamingo Từ结的Chinchilla 70B LLM 起步──全部 70B 权重保持不动,既有文本自注意力和前网络(FFN) hoạt động bình thường──

### Đánh giá重采样器(Đánh giá mẫu lại)

Đối với mỗi bức ảnh trong lời khuyên,ViT 生成 $N$个图像块词元──Perceiver 重采样器具有固定 $K$个可学习潜在向量(Flamingo 使用 $K=64$(■) Mỗi khối có hai bước:

1. 交叉注意力:$K$个 tiềm năng $N$个图像块词元(Q từ tiềm năng,K/V từ图像块) ⋅
2.  tiềm năng động lượng nội bộ tự tập trung + FFN。

Sau 6 khối hình ảnh, bất kể ViT tạo ra bao nhiêu khối hình ảnh, xuất đều là $K=64$个 1024 维视觉词元──224x224 图像(196 图像块) và 480x480 图像(900 图像块)均输出 64 重采样词元──

Đối với video, trọng mẫu theo thời gian ứng dụng: mỗi khối hình ảnh tạo ra 64 khối lượng tiềm năng, thời gian vị trí lập trình để phân biệt mô hình$t=0$Với$t=N$完整视频变成 $T \cdot 64$个视觉词元──

### 门控交叉注意力 (tránh chú ý qua cửa)

Trong LLM, mỗi phần$M$层(Flamingo 使用 $M=4$) vào một khối tập trung tập trung:

```
x_after_llm_block = llm_block(x_before)
cross = cross_attn(x_after, resampler_output)
gated = tanh(alpha) * cross + x_after
x_before_next_block = gated
```

- `alpha`là khởi nghiệp cho số lượng học được bằng không.
- `tanh(0) = 0`, vì vậy, trong thời gian khởi nghiệp, chi phí đóng góp là 0.
- 随着 `alpha`偏离零,交叉注意力贡献平滑增大──
- Còn lại kết nối (Restaurant connection) có nghĩa là ngay cả khi cửa được mở hoàn toàn, cũng sẽ không bao gồm văn bản của LLM chỉ sẽ thêm thông tin trực quan vào nó.

Đây là một trong những lựa chọn thiết kế quan trọng nhất của Flamingo: điều kiện hình ảnh để thêm thêm thêm thêm thêm vào, được kiểm soát, và khi khởi động là 0.

### 用于交错输入的掩码交叉注意力 (khám phá giao diện giao diện giao diện giao diện giao diện giao diện giao diện giao diện giao diện giao diện giao diện giao diện giao diện giao diện giao diện giao diện giao diện giao diện giao diện giao diện giao diện giao diện giao diện giao diện giao diện giao diện giao diện giao diện giao diện giao diện giao diện giao diện giao diện giao diện giao diện giao diện giao diện giao diện giao diện giao diện giao diện giao diện giao diện giao diện giao diện giao diện giao diện giao diện giao diện giao diện giao diện giao diện giao diện giao diện giao diện giao diện giao diện giao diện giao diện giao diện giao diện giao diện giao diện giao diện giao diện giao diện giao diện giao diện giao diện giao diện giao dịch giao dịch giao dịch giao dịch giao dịch giao dịch giao dịch giao dịch giao dịch giao dịch giao dịch giao dịch giao dịch giao dịch giao dịch giao dịch giao dịch giao dịch giao dịch giao dịch giao dịch giao dịch giao dịch giao dịch giao dịch giao dịch giao dịch giao dịch giao dịch giao dịch giao dịch giao dịch giao dịch giao dịch giao dịch giao dịch giao dịch giao dịch giao dịch giao dịch giao dịch giao dịch giao dịch giao dịch giao dịch giao dịch giao dịch giao dịch giao dịch giao dịch giao dịch giao dịch giao dịch giao dịch giao dịch giao dịch giao dịch giao dịch giao dịch giao dịch giao dịch giao dịch giao dịch giao dịch giao dịch giao dịch giao dịch giao dịch giao dịch

Trong các từ gợi ý như vậy, mỗi từ văn chỉ có thể nhìn thấy các hình ảnh nằm trong chuỗi trước đó.`t`                                                                                                                                                                                                                                                              `i_t`Trong số đó có một số`i_t``t`之前最近的图像), từ từ tất cả các hình ảnh khác sẽ được che giấu.

### 上下文内少样本学习( Trong ngữ cảnh học tập ít bắn)

Flamingo 提示词如下:

```
<image1> 一张猫的照片。 <image2> 一张狗的照片。 <image3> 一张
```

模型看补全模式后,输出鸟或图像 3 中实际展示的对象) ⋅无需梯度步骤──结 LLM's 上下文学习能力通过门控交叉注意力可延续, đây chính là kết luận cốt lõi của bài luận và tầm quan trọng của nó──

### 训练数据(Dữ liệu đào tạo)

Flamingo sử dụng ba tập huấn:

1. MultiModal MassiveWeb(M3W):43M 个包含交错图文的网页,重建阅读顺序──
2. Hình-TXT Cặp: ALIGN(1.8B đối với) LTIP(312M đối với), tổng số khoảng 2.1B đối với。
3. Video-Text Pairs ((VTP):27M 个短视频片段──

OBELICS(2023) là một phần của các mô hình Flamingo sử dụng nó để tập luyện.

### OpenFlamingo và Otter

OpenFlamingo(2023) là mở复现──架构相同:结 LLaMA hoặc MPT 上的感知器 重采样器 +门控交叉注意力──提供 3B、4B、9B 检查点──由于基础 LLM 更小、数据更少,质量落后于 Flamingo──

Otter(2023) dựa trên OpenFlamingo, trong nhiều mô hình hướng dẫn tập dữ liệu MIMIC-IT 上 thực hiện chỉ thị nhỏ chỉnh sửa (Instruction tuning), cho thấy门控交叉注意力 cũng áp dụng cho chỉ thị theo dõi.

### 后继者(Các hậu duệ)

- Idefics / Idefics2 / Idefics3: Hugging Face's门控交叉注意力谱系,逐步简化(Idefics2 去掉重采样器,改用带自适应池化的直接图像块词元)
- Từ Flamingo đến Chameleon chuyển đổi: đến năm 2024, nhiều đội chuyển sang sự kết hợp sớm (Fusion Early, 12.11 课); trong môi trường sản xuất của hệ thống xương kết nối, Flamingo vẫn đang được sử dụng để tập trung vào giao dịch.
- Gemini's giao lưu: khái niệm thừa hưởng tính linh hoạt của Flamingo, nhưng cơ chế cụ thể thuộc về thông tin chuyên dụng.

### (Bí dụ: BLIP-2)

| | BLIP-2 | Flamingo |
|---|---|---|
| 视觉桥接器 | 输入处使用一次 Q-Former | 每隔 M 层使用门控交叉注意力 |
| 视觉词元 | 每图 32 个 | 每图、每个交叉注意力层 64 个 |
| 冻结 LLM | 是 | 是 |
| 上下文内少样本能力 | 弱 | 强，是论文核心 |
| 交错输入 | 无原生支持 | 支持，是设计目标 |
| 训练数据 | 130M 对 | 约 2.1B 对 + 27M 视频片段 + 43M 交错网页 |
| 参数量 | 训练 188M | 训练约 10B（交叉注意力层） |
| 计算量 | 8 个 A100 上数天 | 数千 TPUv4 上数周 |

预算 giới hạn của đơn sơ VQA  chọn BLIP-2──交错输入、少样本或多图像推理选择 Flamingo/Idefics2──

```figure
cross-attention-fusion
```

## 实际应用( Sử dụng nó)

`code/main.py`演示:

1. Sử dụng 8 个 có thể học được xử lý khối lượng tiềm năng 36 个模拟图像块词元的感知重采样器(纯 Python 交叉注意力)
2. 门控交叉注意力步骤:`alpha = 0`→ 输出等于输入(LLM 不变); sau đó `alpha = 2.0`→ 混入视觉贡献──
3. 交错掩码构建器,为(图像 1)(文本 1)(图像 2)(文本 2)序列生成二维注意力掩码。

## 交付成果(Ship It)

本课交付 `outputs/skill-gated-bridge-diagnostic.md` Định định mở VLM cấu hình (có sử dụng máy lấy hình nặng  giao thông tập trung tần suất 门控方案), nó nhận ra Flamingo 谱系元素并 giải thích 结策略── có thể được sử dụng để chẩn đoán làm thế nào giảm hiệu suất văn bản, câu trả lời có thể là cửa mở quá lớn  quá nhanh.

## 练习(Các bài tập)

1. 计算 Flamingo-9B's Visual Parameter: 9B LLM + 1.4B 门控交叉注意力层 + 64M 重采样器──训练参数占总参数比例是多少?

2. Sử dụng PyTorch  thực hiện các sự khác biệt trong việc kiểm soát`y = tanh(alpha) * cross + x`❖ Thông qua thí nghiệm`alpha=0`时,初始化阶段严格满足 `y==x`

3. 阅读 OpenFlamingo 第 3.2 节(arXiv:2308.01390), hiểu mỗi câu提示词图像数量不同时,如何处理一批中的多张图像──描述其填充策略──

4. Tại sao sự chú ý của Flamingo ẩn giấu để văn bản từ ngữ* chỉ tập trung vào hình ảnh gần đây nhất* đặt trước, chứ không phải tất cả hình ảnh đặt trước?

5. 上下文内少样本:为一个新弗拉明戈 变体构建提示词,包含4 个图像 → 图像的示例.

## 关键术语(Key Terms)

| 术语（Term） | 常见说法 | 准确含义 |
|------|----------------|------------------------|
| Perceiver 重采样器（Perceiver resampler） | “固定潜在向量交叉注意力” | 从可变数量输入图像块生成固定 K 个词元的模块 |
| 门控交叉注意力（Gated cross-attention） | “Tanh 门控桥接器” | 残差层 `y = tanh(alpha)*cross + x`，alpha 可学习，初始化为 0 |
| 交错输入（Interleaved input） | “混合序列” | 图像和文本按阅读顺序自由混合的提示词格式 |
| 冻结 LLM（Frozen LLM） | “没有 LLM 梯度” | 文本 LLM 的权重不更新，只训练重采样器 + 交叉注意力层 |
| 少样本（Few-shot） | “上下文内示例” | 在提示词中给出少量（图像、答案）对，模型无需微调就能泛化 |
| OBELICS | “交错网页语料” | 包含 141M 个网页的开放数据集，图像和文本按阅读顺序排列 |
| Chinchilla | “70B 冻结基座” | Flamingo 冻结的文本 LLM，来自 DeepMind 的 Chinchilla 论文 |
| 门控调度（Gate schedule） | “alpha 如何变化” | 训练过程中交叉注意力门打开的速率 |
| 交叉注意力频率（Cross-attn frequency） | “每隔 M 层” | 门控交叉注意力块的插入频率，Flamingo 使用 $M=4$ |
| OpenFlamingo | “开放复现” | MosaicML/LAION 的 3-9B 开放检查点，与 Flamingo 架构相同 |

## 延伸阅读(Vì tiếp tục đọc)

- [Alayrac 等人：Flamingo（arXiv:2204.14198）](https://arxiv.org/abs/2204.14198):原始论文──
- [Awadalla 等人：OpenFlamingo（arXiv:2308.01390）](https://arxiv.org/abs/2308.01390): mở trả lại
- [Laurençon 等人：OBELICS（arXiv:2306.16527）](https://arxiv.org/abs/2306.16527):交错网页语料──
- [Jaegle 等人：Perceiver IO（arXiv:2107.14795）](https://arxiv.org/abs/2107.14795):通用 Perceiver 架构。
- [Li 等人：Otter（arXiv:2305.03726）](https://arxiv.org/abs/2305.03726)Đạo diễn: Giao thông Quyền thông
- [Laurençon 等人：Idefics2（arXiv:2405.02246）](https://arxiv.org/abs/2405.02246):Flamingo 方法的现代简化──
