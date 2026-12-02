# 开放权重 VLM 方案: thực sự quan trọng yếu tố

> 20242026 năm mở quyền VLM  văn bản đầy đủ tiêu thụ kế hoạch. MM1 của Apple đã thử nghiệm 13 loại bộ phận hợp tác bộ máy lập trình hình ảnh, bộ kết nối và bộ kết dữ liệu; Molmo của Allen AI chứng minh chi tiết mô tả nhân tạo tốt hơn GPT-4V 蒸; Cambrian-1 đã thực hiện 20+ loại bộ kết hợp so sánh; Idefics2 明确了五维设计空间; Prismatic VLMs trên các cơ sở quản lý so sánh 27 loại chương trình đào tạo. Trong nhiều kết quả, một số ít kết luận được thành lập: bộ kết hợp hình ảnh quan trọng hơn cấu trúc bộ kết nối, bộ kết hợp dữ liệu quan trọng hơn, chi tiết mô tả nhân tạo tốt hơn bộ kết hợp dữ liệu.

**Type:** Learn + lab
**Languages:** Python, TypeScript（标准库，消融表解析器 + 方案选择器）
**Prerequisites:** 阶段 12 · 05（LLaVA 基线）
**Time:** ~180 分钟

## Học tập mục tiêu (Sự học tập mục tiêu)

- Nói về VLM 五维设计空间: hình ảnh编码器, kết nối器,LLM, dữ liệu hỗn hợp, độ phân giải điều chỉnh.
- 阅读 MM1 / Idefics2 / Cambrian-1 消融表,预测哪个调节项影响给定基准──
- 根据计算预算和任务组合,为新VLM 选择方案 (编码器,连接器,数据,分辨率)
- 解释相同词元数下,为什么详细人工描述优于GPT-4V 蒸──

## 问题(Vấn đề)



2023 năm này model(LLaVA-1.5、InstructBLIP、MiniGPT-4) sử dụng mô tả đối với dự kiến đào tạo + LLaVA-Instruct-150k── như là một đường cơ bản không sai, nhưng MMMU lên hạn khoảng 35%──

Năm 2024 mô hình này (MM1、Idefics2、Molmo、Cambrian-1、Prismatic VLMs) đã được thực hiện kết thúc như tiêu hủy. Kết quả là cả ý tưởng của con người, và có giá trị thực hành.

## 概念(The Concept)

### 五维设计空间 ((Thành công trình thiết kế 5 trục)

Idefics2(Laurençon  et al., 2024) liệt kê những kích thước này:

1. 图像编码器(Image encoder) ――CLIP ViT-L/14、SigLIP SO400m/14、DINOv2 ViT-g/14、InternViT-6B──不同编码器的图像块大小、分辨率和预训目标不同──
2. 连接器(Connector) ・MLP(2-4 层)、Q-Former(32 查询 + 交叉注意力)、Perceiver 重采样器(64 查询)、C-Abstractor(卷积 + 双线性池化)。
3. 语言模型 (Language model) ⋅ Llama-3 8B / 70B、Mistral 7B、Phi-3、Gemma-2、Qwen2.5。
4. 训练数据(Dữ liệu đào tạo)  mô tả đối với ((CC3M、LAION) 交错数据(OBELICS、MMC4)  chỉ định dữ liệu(LLaVA-Instruct、ShareGPT4V、PixMo、Cauldron) 
5. 分辨率调度 (分辨率调度) ◎ cố định 224/336/448、AnyRes、原生动态分辨率──训练中逐步提高或始终不变──

Mỗi sản xuất VLM đều được lựa chọn trên các kích thước khác nhau. Phần lớn sự khác biệt của số lượng MMMU được giải thích bởi kích thước 1⁄4, chứ không phải là sự lựa chọn của các thiết bị kết nối.

### 维度 1:编码器优于连接器(Axis 1: encoder > connector)

MM1 第 3.2 节 表明: từ CLIP ViT-L/14 换 thành SigLIP SO400m/14,MMMU 提升 3+ 个百分点;连接器 từ MLP 换 thành Perceiver 重采样器,提升不到 1 个百分点──Idefics2 复现结果:SigLIP > CLIP;相同词元数下,Q-Former ≈ MLP ≈ Perceiver──

Cambrian-1 Cambrian 视觉编码器对决(Cambrian Vision Encoders Match-Up) (Tong 等人,2024) trên trung tâm视觉基准(CV-Bench) đã chạy 20+ 个编码器──榜首混合了DINOv2 和 SigLIP,CLIP 位居中游,ImageBind 和 ViT-MAE 较低──CLIP ViT-L 与 DINOv2 ViT-g/14 在CV-Bench 上相差约 5-7个百分点──

2026 năm mở rộng VLM's mặc định lập trình là SigLIP 2 SO400m/14, được sử dụng với các đặc điểm mật, đôi khi với DINOv2 ViT-g/14 đặc điểm拼接(Cambrian's空间视觉聚合器(Space Vision Aggregator)采用此法)。

### 维度 2: kết nối thiết bị thiết kế差别不大(Axis 2: thiết kế kết nối là một rửa)

MM1、Idefics2、Prismatic 和 MM-Interleaved đều đạt được kết luận tương tự: số lượng các từ hình ảnh cố định, cấu trúc thiết bị kết nối hầu như không ảnh hưởng đến kết quả.

Thực sự quan trọng là số từ. Nhiều từ trong chương trình LLM 计算 = trong một phạm vi nhất định, hiệu suất tốt hơn, sau đó thu nhập giảm.

Q-Former và MLP so sánh là vấn đề chi phí, chứ không phải vấn đề chất lượng: bất kể độ phân giải hình ảnh như thế nào, Q-Former sẽ giới hạn từ số 32-64; MLP 输出 toàn bộ các khối hình ảnh từ số:

### 维度 3:LLM 规模决定上限(Trục 3: kích thước LLM đặt giới hạn)

Trong mỗi bài luận VLM, sẽ LLM từ 7B gấp đôi đến 13B, đều ổn định mang lại MMMU 2-4% điểm nâng cấp. Đến 70B, hầu hết các chuẩn bị xu hướng đến 和.

Đó là lý do nổi bật của Qwen2.5-VL-72B và Claude Opus 4.7 trên MMMU-Pro và ScreenSpot-Pro: mô hình ngôn ngữ rất lớn.

### 维度 4: dữ liệu,详细人工描述优于蒸(Axis 4: dữ liệu  chi tiết người phụ đề vượt trội chưng cất)

Molmo + PixMo(Deitke 等人,2024) là những gì mọi người nên đọc trong năm 2024.

Molmo-72B trong tất cả 11基准 đánh bại Llama-3.2-90B-Vision. Sự khác biệt đến từ mô tả chất lượng, chứ không phải cấu trúc.

ShareGPT4V(Chen 等人,2023)和 Cauldron(Idefics2) cũng theo ý tưởng này,混合人工与GPT-4V 描述──趋势明确:面向 2026年前沿,描述密度 > 描述数量 > 蒸便利性──

### 维度 5:分辨率及其调度 ((Axis 5: độ phân giải và lịch trình của nó)

Idefics2 消融结果:384 -> 448 提升 1-2 个百分点;通过图像分拆(AnyRes) từ 448 -> 980, trên OCR基准再提升 3-5 个百分点── cố định độ phân giải đào tạo ở trung bình và tỷ lệ độ xác thực ở trong giai đoạn bước vào nền tảng; dần dần nâng cao độ phân giải( từ 224 开始,以 448 hoặc kết thúc độ phân giải nguyên sinh) đào tạo nhanh hơn, cuối cùng hiệu suất cao hơn──

Cambrian-1 nghiên cứu cân bằng giữa độ phân giải và từ: dưới số lượng tính toán cố định, có thể chọn nhiều từ có độ phân giải thấp hơn, hoặc ít từ có độ phân giải cao hơn.

Chương trình sản xuất năm 2026: giai đoạn 1 trong tập luyện phân giải cố định 384; giai đoạn 2  đối với nhiệm vụ đặc OCR sử dụng tối đa 1280 động thái phân giải.

### Prismatic 受控比较 (Phân so sánh được kiểm soát theo Prismatic)

Các VLM Prismatic ((Karamcheti 等人,2024) kiểm soát tất cả các chiều kích.

- Mỗi hình ảnh từ số giải thích khoảng 60% của sự khác biệt.
- 编码器选择解释 khoảng 20%
- 连接器架构解释 khoảng 5%
- 其他所有因素 (数据混合、调度器、学习率) giải thích phần còn lại khoảng 15%

Đây chỉ là một phân tích thô sơ, nhưng nó là câu trả lời rõ ràng nhất trong văn bản về những gì cần phải được tiêu thụ trước.

### 2026 年的选择方案 (một người chọn cho năm 2026)

Theo các bằng chứng, các chương trình VLM mới được thông qua vào năm 2026 bao gồm:

- 编码器:带 NaFlex 的原生分辨率 SigLIP 2 SO400m/14;若需要分割/依关联(Grounding), với DINOv2 ViT-g/14 拼接以获取密集特征──
- 连接器:作用于图像块词元的两层 MLP──除非词元受限,否则跳过Q-Former──
- LLM:Qwen2.5 / Llama-3.1 / Gemma 2,按目标延迟选择;重成本选 7B,重质量选 70B。
- 数据:PixMo + ShareGPT4V + Cauldron, bổ sung lại nhiệm vụ chỉ định cụ thể dữ liệu.
- 分辨率:动态(长边最小 256、最大 1280 像素)
- 调度: giai đoạn 1 đối với 齐( chỉ投影器), giai đoạn 2 全量微调, giai đoạn 3 任务特定微调──

Mỗi lựa chọn được chọn đều có thể được bắt nguồn từ cuối bài học này.

```figure
l5-vlm-recipe-knobs
```

## 实际应用( Sử dụng nó)

`code/main.py`là máy phân tích và chọn các chương trình. Nó đã lập trình phiên bản ngắn gọn của MM1 và Idefics2 của bảng phân tích, để bạn hỏi:

-  Đặt ra ngân sách X và nhiệm vụ Y, những gì chiến thắng?
-  Trong 7B Llama 上将 SigLIP 换 thành CLIP, dự kiến MMMU 差异是多少?
- Để có được sự tin tưởng 80% của câu trả lời, bạn nên đầu tiên tiêu thụ ở mức nào?

输出 là một danh sách các chương trình sắp xếp về sự khác biệt cơ sở dự kiến, cũng như những đề xuất về những gì đã được tiêu thụ trước đó.

## 交付成果(Ship It)

本课交付 `outputs/skill-vlm-recipe-picker.md` Đặt mục tiêu: Bộ phận nhiệm vụ, ngân sách và dự án trì hoãn, nó phát hành các chương trình hoàn chỉnh (nói: 编码器, kết nối, LLM, dữ liệu hỗn hợp, phân giải), và sử dụng các ý tưởng của các kỹ sư mỗi khi khởi động một dự án VLM mới.

## 练习(Các bài tập)

1. 阅读 MM1 第 3.2 节.  Phương án 2B LLM 预算 50M 图像时, 编码器 nào thắng?

2. Cambrian-1 发现,拼音 DINOv2 + SigLIP 在视觉中心基准上优于单独使用任一,但在MMMU上没有增加信号――预测哪些基准升升,哪些保持不变――

3. 目标是基于2B LLM's mobile UI 智能体――选择编码器、连接器、分辨率和数据混合――使用具体消融表论证的每个选择――

4. Molmo  cung cấp 4B 和 72B 模型──4B 能与闭源 7B VLM 竞争,72B trong 11/11 个基准上击败Llama-3.2-90B-Vision── điều này có gì cho giả định của LLM quy mô nền tảng?

5. 设计一个消融表,在7B VLM上将数据混合质量与编码器质量的影响分离――至少需要几次训练?提出四维设置――

## 关键术语(Key Terms)

| 术语（Term） | 常见说法 | 准确含义 |
|------|-----------------|------------------------|
| 消融（Ablation） | “调整一个旋钮” | 多次训练仅在设计空间的一个维度上不同，其他所有因素保持不变 |
| 连接器（Connector） | “桥接器” / “投影器” | 将视觉编码器输出映射到 LLM 词元空间的可训练模块（MLP、Q-Former、Perceiver） |
| 详细人工描述（Detailed human caption） | “密集描述” | 多句人工撰写的描述（通常 80-300 词元），比网页替代文字更丰富 |
| 蒸馏（Distillation） | “GPT-4V 描述” | 由更强专有 VLM 生成的训练数据；方便，但容易继承幻觉 |
| AnyRes / 动态分辨率（dynamic res） | “高分辨率路径” | 通过分块或 M-RoPE 输入大于编码器原生分辨率的图像 |
| 分辨率渐增（Resolution ramp） | “课程式训练” | 从低分辨率开始并逐渐提高的训练调度，加快对齐学习 |
| 视觉中心基准（Vision-centric bench） | “CV-Bench / BLINK” | 强调细粒度视觉感知，而非语言密集推理的评估 |
| PixMo | “Molmo 的数据” | Allen AI 的 712K 张密集描述图像数据集；将人工语音转录为密集描述 |

## 延伸阅读(Vì tiếp tục đọc)

- [McKinzie 等人：MM1（arXiv:2403.09611）](https://arxiv.org/abs/2403.09611)
- [Laurençon 等人：Idefics2 /《构建 VLM 时的重要因素（What matters building VLMs）》（arXiv:2405.02246）](https://arxiv.org/abs/2405.02246)
- [Deitke 等人：Molmo 与 PixMo（arXiv:2409.17146）](https://arxiv.org/abs/2409.17146)
- [Tong 等人：Cambrian-1（arXiv:2406.16860）](https://arxiv.org/abs/2406.16860)
- [Karamcheti 等人：Prismatic VLMs（arXiv:2402.07865）](https://arxiv.org/abs/2402.07865)
