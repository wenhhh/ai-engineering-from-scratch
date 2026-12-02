# Từ CLIP đến BLIP-2:作为模态桥接器的 Q-Former( Từ CLIP đến BLIP-2  Q-Former như cầu Modality)

> CLIP có thể đối mặt với hình ảnh và văn bản, nhưng không thể tạo ra mô tả, trả lời câu hỏi hoặc cuộc hội thoại. BLIP-2(Salesforce,2023) sử dụng một bộ phận nối cầu có thể đào tạo nhỏ để giải quyết vấn đề này:32 个学习可查询向量通过交叉注意力(Cross-attention) chú ý đến các đặc điểm của ViT, tiếp tục tiếp cận trực tiếp với  kết nối vào dòng chảy nhập của LLM. 188M 参数的桥接器将 ViT-g/14 kết nối với Flan-T5-XXL 等等 11B  LLM 相连.

**Type:** Build
**Languages:** Python, TypeScript（标准库，交叉注意力 + 可学习查询演示）
**Prerequisites:** 阶段 12 · 02（CLIP）、阶段 7（变换器，Transformers）
**Time:** ~180 分钟

## Học tập mục tiêu (Sự học tập mục tiêu)

-  giải thích tại sao 结视觉编码器与结 LLM 结 结 结 结 结 结 结 结 结 结 结 结 结 结 结 结 结 结 结 结 结 结 结 结 结 结 结 结 结 结 结 结 结 结 结 结 结 结 结 结 结 结 结 结 结 结 结 结 结 结 结 结 结 结 结 结 结 结 结 结 结 结 结 结 结 结 结 结 结 结 结 结 结 结 结 结 结 结 结 结 结 结 结 结 结 结 结 结 结 结 结 结 结 结 结 结 结 结 结 结 结 结 结 结 结 结 结 结 结 结 结 结 结 结 结 结 结 结 结 结 结 结 结 结 结 结 结 结 结 结 结 结 结 结 结 结  结 结     结 结 结    
- Thực hiện một khối tập trung, để số lượng cố định của các truy vấn có thể học tập tập tập trung vào các đặc điểm hình ảnh bên ngoài.
- 理 BLIP-2 的两阶段预训:先学习表示(ITC + ITM + ITG),再学习生成(结解码器下的 LM 损失) ⋅
- So sánh máy chiếu MLP đơn giản hơn sử dụng Q-Former với LLaVA, bài luận của họ trong những trường hợp nào có lợi hơn.

## 问题(Vấn đề)

Bạn có một kết nối ViT, mỗi张图像生成 256  1408 维图像块词元; còn có một kết nối của 7B LLM, yêu cầu 4096 维词元嵌入──直观的桥接器是从1408到4096的线性层──有效,但将全部 256 图像块词元送进 LLM 上下文,每张图像会额外消耗 256 词元──一批32张图像中,仅视觉模态就占用8192 词元──

Vấn đề của BLIP-2 là: liệu có thể nén 256 từ hình ảnh để biểu hiện ít hơn nhiều từ ((ví dụ 32), trong khi vẫn giữ đủ thông tin, để LLM tạo mô tả, trả lời câu hỏi và đưa ra các lý luận về hình ảnh?

答案是 Q-Former──32 个可学习查询向量对 ViT 图像块词元进行交叉注意,生成为 LLM使用的32 词元视觉摘要──总数 188M 参数,在接触 LLM 之前就用对比、匹配和生成目标训练──

## 概念(The Concept)

### 可学习查询(Các câu hỏi có thể học được)

Kỹ năng cốt lõi của Q-Former là: không để văn bản của LLM tập trung trực tiếp vào các khối hình ảnh, mà là đưa ra một nhóm mới 32  thể học hỏi `Q`,让*它们*关注图像块――查询 là các tham số mô hình, trong quá trình tập luyện; mỗi张图像 đều sử dụng 32 câu hỏi tương tự――

Sau đó, mỗi truy vấn có một bản tóm tắt của hình ảnh, ví dụ: mô tả các đối tượng chính mô tả bối cảnh số lượng đối tượng thống kê, ví dụ.

### 架构(Kiến trúc)

Q-Former là một bộ chuyển đổi nhỏ có hai đường dẫn:

1. 查询路径:32 个查询量先经过彼此的自注意,再对结 ViT 的图像块词元进行交叉注意,最后经过前网络(FFN)。
2. 文本路径:类 BERT 文本编码器与查询路径共享自注意和FFN 权重──文本路径禁用交叉注意──

 training时两条路径都运行──查询和文本通过共享自注意交互,因此对于需要文本的任务(ITM、ITG),查询可以以文本为条件──推理时向VLM 交接,只运行查询路径,生成32 视觉词元──

### 两阶段训练 (Trong giai đoạn đào tạo)

BLIP-2 分两个阶段预训:

阶段 1:表示学习(不使用 LLM)
- 图文对比(Image-text contrastive,ITC): trong池化查询词元与文本 CLS 词元之间应用 CLIP 式对比──
- 图文匹配(Image-text matching,ITM):
- 基于图像的文本生成 (图像基基文生成,ITG): Để điều kiện truy vấn, sử dụng các mô hình ngôn ngữ kết quả trên văn bản, bắt buộc mã truy vấn có thể được sử dụng để tạo nội dung văn bản.

Chỉ tập Q-Former。ViT 结,不涉涉 LLM。

阶段 2: tạo học. 接入结 LLM(OPT-2.7B hoặc Flan-T5-XL等)  Thông qua lớp nhỏ线性将 32 个查询输出投影到 LLM 的嵌入维度, đặt văn本提示词之前── 在拼接的提示词 + 图像 + 描述序列上使用语言模型(LM) 损失, chỉ đào tạo线性投影和 Q-Former──

阶段 2 后,Q-Former + 投影构成完整视觉适配器──推理路径为:图像 → ViT → Q-Former → 线性投影 → 前置于文本 → 结 LLM 输出结果──

### 参数经济性 (Phân tích kinh tế)

BLIP-2 配置为 ViT-g/14(1.1B,结) + OPT-6.7B(6.7B,结) + Q-Former(188M,训练) = 总计 8B, chỉ đào tạo 188M。Q-Former chỉ chiếm khoảng 2,4% của hệ thống hoàn chỉnh

Về chất lượng, BLIP-2 ở 0 mẫu hình ảnh câu trả lời (((VQA) trên đạt hoặc vượt quá Flamingo-80B, đồng thời nhỏ 50 lần.

### InstructBLIP 与感知指令的 Q-Former(InstructBLIP và Q-Former biết hướng dẫn)

InstructBLIP(2023) cho Q-Former  tăng thêm nhập khẩu: chỉ thị văn bản bản bản thân mình。交叉注意力时,查询现在能访问图像块和 chỉ thị。查询可以针对不同命令专门处理(数汽车描述情绪), thay vì học tập một tập tin cố định đơn lẻ。 nó đã đạt được cơ sở nâng cao trên nhiệm vụ để lại。

### MiniGPT-4 与仅训练投影器的方法(MiniGPT-4 và phương pháp chỉ chiếu)

MiniGPT-4 Bảo tồn Q-Former, nhưng kết thúc tất cả các phần khác, chỉ tập luyện đầu tư trực tuyến.

### Tại sao LLaVA  chọn hơn đơn giản của các giải pháp( Tại sao LLaVA đi đơn giản hơn)

LLaVA(2023,第 12.05 课) sử dụng máy cảm nhận đa tầng thông thường (double layered sensing machine) (MLP) thay thế Q-Former, sẽ đưa mỗi ViT 图像块词元投投投投到LLM 空间──24x24 网格 mỗi张图像产生 576 个词元,全部送进LLM──压缩更差,却让LLM 能关注原始图像块──此时存在争议; đến cuối năm 2023, nó chiếm ưu thế, vì thị chỉ định dữ liệu ((LVA-Instruct-150k) chứng minh MLP 能 được đào tạo để giữ lại đủ tín hiệu──权衡 là:LLaVA 更快填满下文, nhưng có thể tự nhiên mở rộng đến nhiều hình ảnh và video──

Đến năm 2026, lĩnh vực này được chia thành hai tuyến: từ元预算 quan trọng (长视频,多图像)

### 门控交叉注意力:先驱 Flamingo(Gated cross-attention: Flamingo, tổ tiên)

Flamingo (第 12.04 课) trước BLIP-2, đã sử dụng cùng một ý tưởng chuyển giao chú ý, nhưng đã được áp dụng cho mỗi tầng của LLM, chứ không phải là một chiếc cầu nối đơn lẻ. BLIP-2 cho thấy, chỉ có thể được nén đến tầng nhập và vẫn còn hiệu quả.

### 2026 năm của hậu thừa kế (The 2026 descendants)

- Q-Trước:BLIP-2、InstructBLIP、MiniGPT-4,以及多数出于词元预算考虑的视频语言模型──
- Chuyên gia nhận thức 重采样器(chuyên nhân nhận thức):Flamingo 的变体(第 12.04 课);Idefics 家族、鷹、OmniMAE。
- MLP 投影器(MLP Projector):LLaVA、LLaVA-NeXT、LLaVA-OneVision、Cambrian-1。
- 注意力池化(Công viên:VILA、PaliGemma。

Các giải pháp đều có hiệu quả. Vấn đề quyết định là bạn bị ràng buộc từ ngân sách từ, hay chất lượng từ.

```figure
modality-projection
```

## 实际应用( Sử dụng nó)

`code/main.py`Sử dụng tiêu chuẩn xây dựng Q-Former 式交叉注意力:

1. 模拟 256 个图像块词元(128 维)
2. 实例化 32 个可学习查询(128 维)
3. 执行缩放点积交叉注意力(Q đến từ truy vấn,K/V đến từ hình ảnh)
4. 通过线性层投影到 LLM 维度 ((512) ⋅
5. 输出 32 个可直接交给LLM 的视觉词元──

Tất cả các phép toán học đều sử dụng Python tinh khiết (WEB trong khối lượng trên vòng tròn) ⋅ Mặc dù là ví dụ đồ chơi, nhưng hình dạng chính xác── quy trình sẽ in chú ý trọng lực lực矩阵, để bạn thấy mỗi truy vấn từ những hình ảnh khối lấy thông tin──

## 交付成果(Ship It)

本课交付 `outputs/skill-modality-bridge-picker.md` Đưa ra mục tiêu VLM 配置(Visual Codifier từ元数、LLM 上下文预算、部署约束、质量目标), nó sẽ đưa ra các khuyến nghị giữa Q-Former、MLP và Perceiver 重采采器, kèm với lý do ngắn gọn và ước tính số lượng của mỗi loại thiết bị nối.

## 练习(Các bài tập)

1. Sử dụng PyTorch 实现交叉注意力块──验证 Khi có 32 查询、256 个键/值, trọng lượng trọng lượng của tập hợp là 32 x 256, và tối đa mềm 后每行和为 1──

2. BLIP-2 阶段 1 中,Q-Former 同时运行 ITC、ITM、ITG 三种损失──使用伪代码写出各自前向函数签名──哪种要求文本编码器路径启用?

3. So sánh số lượng: Q-Former: 12 tầng, ẩn kích thước 768) với hai tầng MLP 投影器: 1408 → 4096, hai tầng) ・LLM đạt được quy mô nào?

4. 阅读 BLIP-2 论文(arXiv:2301.12597) 第 3.2 节, hiểu Q-Former 如何初始化──解释为什么从BERT-base初始化(而不是随机初始化)能加快收──

5. Đối với một đoạn lấy 1 FPS trong 60  10 phút video, tính toán Q-Former( mỗi  32 词元) và MLP 投影器( mỗi  576 词元) của từng  từ元开销── 在提示词文文留出任何空间之前, mỗi loại桥接器最多能将多少放入 128k 词元的 LLM 上下文窗口?

## 关键术语(Key Terms)

| 术语（Term） | 常见说法 | 准确含义 |
|------|----------------|------------------------|
| Q-Former | “查询变换器（Querying transformer）” | 带 32 个可学习查询向量的小型变换器，通过交叉注意力关注冻结 ViT 特征 |
| 可学习查询（Learnable queries） | “视觉软提示词” | 固定的一组参数，作为交叉注意力的查询端；按模型学习，由所有输入共享 |
| 交叉注意力（Cross-attention） | “Q 来自这里，K/V 来自那里” | 查询、键和值来自不同来源的注意力；查询借此从 ViT 图像块中提取信息 |
| ITC | “图文对比（Image-text contrastive）” | 应用于 Q-Former 池化查询与文本 CLS 之间的 CLIP 式损失 |
| ITM | “图文匹配（Image-text matching）” | 对经难负样本挖掘的样本对进行二分类，迫使查询辨别细粒度不匹配 |
| ITG | “基于图像的文本生成（Image-grounded text generation）” | 以查询为条件生成文本的因果 LM 损失，迫使查询编码可解码为文本的内容 |
| 两阶段预训练（Two-stage pretraining） | “先表示，后生成” | 阶段 1 单独训练 Q-Former（ITC/ITM/ITG）；阶段 2 接入冻结 LLM，只训练投影 + Q-Former |
| 冻结骨干网络（Frozen backbone） | “不微调” | 视觉编码器和 LLM 权重固定，只训练桥接器 |
| 投影头（Projection head） | “线性映射到 LLM 维度” | 将 Q-Former 输出映射到 LLM 嵌入维度的最终线性层 |
| Perceiver 重采样器（Perceiver resampler） | “Flamingo 的版本” | 类似的可学习查询交叉注意力；Flamingo 对每张图像运行一次以生成固定潜在表示，然后在每个 LLM 层通过门控交叉注意力读取它们 |

## 延伸阅读(Vì tiếp tục đọc)

- [Li 等人：BLIP-2（arXiv:2301.12597）](https://arxiv.org/abs/2301.12597): bài luận cốt lõi
- [Li 等人：BLIP（arXiv:2201.12086）](https://arxiv.org/abs/2201.12086): sử dụng ITC/ITM/ITG 三目标的前身──
- [Li 等人：ALBEF（arXiv:2107.07651）](https://arxiv.org/abs/2107.07651):先对齐再融合,阶段 1 训练的概念先驱
- [Dai 等人：InstructBLIP（arXiv:2305.06500）](https://arxiv.org/abs/2305.06500):感知指示的Q-Former──
- [Zhu 等人：MiniGPT-4（arXiv:2304.10592）](https://arxiv.org/abs/2304.10592): chỉ tập luyện phương pháp của máy chiếu
- [Jaegle 等人：Perceiver IO（arXiv:2107.14795）](https://arxiv.org/abs/2107.14795): dùng để tìm hiểu các kiến trúc chung của sự chú ý giao lưu
