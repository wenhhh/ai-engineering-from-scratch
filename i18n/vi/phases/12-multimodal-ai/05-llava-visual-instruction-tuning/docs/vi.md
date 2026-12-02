# LLaVA 与视觉指令微调(LLaVA và điều chỉnh hướng dẫn thị giác)

> LLaVA(4 tháng 4 năm 2023) là cấu trúc đa mô hình được sao chép nhiều nhất trên toàn cầu. Nó sử dụng hai tầng MLP thay thế BLIP-2 của Q-Former, sử dụng các từ đơn giản拼接 thay thế Flamingo của bàn giao thông quan tâm, và sử dụng GPT-4 dựa trên mô tả văn bản thuần túy tạo ra 158k 轮视指令数据训练.

**Type:** Build
**Languages:** Python, TypeScript（标准库，投影器 + 指令模板构建器）
**Prerequisites:** 阶段 12 · 02（CLIP）、阶段 11（LLM 工程，LLM Engineering：指令微调）
**Time:** ~180 分钟

## Học tập mục tiêu (Sự học tập mục tiêu)

- 构建两层多层感知机(MLP)投影器,将 ViT 图像块嵌入(1024 维)映射到 LLM 嵌入维度(4096 维)。
- LLaVA 两阶段方案:(1) trong 558k 描述对上对齐投影机;(2) trong GPT-4 生成的 158k 轮数据进行视觉指令微调)
- 构构包含图像词元占位符、系统提示词和用户/助手轮次的 LLaVA 形式提示词──
- 解释为何尽管Q-Former 在词元预算上占优,社区仍从Q-Former 转向MLP。

## 问题(Vấn đề)

BLIP-2 của Q-Former (第 12.03 课) sẽ hình ảnh nén thành 32 个词元――结构清晰、效率高、基准表现好, nhưng có hai vấn đề――

首先,Q-Former có thể đào tạo, nhưng mất mát của nó không phải là nhiệm vụ cuối cùng.

Thứ hai, Q-Former 需要188M参数;在LLaVA所处的2023年规模下,必须与目标LLM 协同设计;;更换LLM,必须重新训练Q-Former;更换视觉编码器,也重新训练;; mỗi bộ phận là một dự án nghiên cứu độc lập;;

LLaVA's Answer is simple and surprising: lấy 576 hình ảnh của ViT, để mỗi người trải qua hai tầng MLP`1024 → 4096 → 4096`), sẽ được gửi vào LLM 输入序列──没有瓶,没有针对特殊目标的阶段 1 预训,只使用直接的LM 损失训练MLP──

LLaVA có một phần lớn dữ liệu được tạo ra bằng cách sử dụng dữ liệu chỉ thị tạo ra GPT-4 trong văn bản thuần túy.

Kết quả là một trong 8 A100 trên hoạt động một ngày, trên MMMU trên đánh bại VLM của Flamingo, và giao cho cộng đồng mở kiểm tra điểm mở rộng. Đến cuối năm 2023, nó đã tạo ra 50+ phần tử.

## 概念(The Concept)

### 架构(Khảo trúc)

LLaVA-1.5 quy mô 7B:
- 视觉编码器:CLIP ViT-L/14 @ 336(阶段 1 结,阶段 2 可选解)
- 投影器(Projector): sử dụng GELU 激活的两层 MLP,`1024 → 4096 → 4096`
- LLM:Vicuna-7B v1.5(13B 变体使用Vicuna-13B;后来的分支转向Llama-3.1-8B)

图像 + 文本提示词的前向传播:

```
img -> ViT -> 576 个 1024 维图像块
patches -> MLP -> 576 个 4096 维词元
prompt: system + "<image>" 占位符 + 用户问题
用 576 个投影后的词元替换 <image> 词元
将完整序列输入 LLM
解码响应
```

图像占据 LLM 上下文的 576 个词元──上下文为 2048 时,留给文本 1472 个词元; 上下文为 32k 时,这一点占用几乎可以忽略──

### 阶段 1:投影器对齐(Phase 1: sắp xếp máy chiếu)

结 ViT,结 LLM, chỉ đào tạo hai tầng MLP──数据集是558k 个图像描述对LAION-CC-SBU)──损失在投影后的图像词元条件下,对描述进行语言建模──

批量为 128、单个训练轮次(Epoch),几小时就能完成──投影器学习将 ViT 空间映射到 LLM 空间,没有任务特定监督──

### 阶段 2:视觉指令微调(Phase 2: điều chỉnh hướng dẫn thị giác)

解投影器 (仍可训练) ――解 LLM (通常全量,有时使用 LoRA) ――使用158k 轮视觉指令数据训练──

在命令数据――Liu 等人通过以下方式生成:
1. 取一张 COCO 图像──
2. 提取文本描述(5 条人工描述 + 边界框列表)
3. 用三个提示词模板发送给 GPT-4:
   - Đối thoại: tạo ra một đoạn trò chuyện quay lại với người dùng và trợ lý xung quanh hình ảnh này.
   - 详细描述:对图像做丰富、详细的描述──
   - 复杂推理:  đưa ra một câu hỏi cần phải đưa ra một ý kiến về hình ảnh, sau đó trả lời nó.
4. 将 GPT-4 输出解析为(指令、回答) 对。

Trong suốt quá trình này, không liên lạc trực tiếp với hình ảnh, chỉ sử dụng mô tả văn bản. GPT-4 sẽ tạo ra hình ảnh có vẻ hợp lý.

### Tại sao cộng đồng đã sao chép chương trình này?

- 无需调节阶段 1 Khí hư đặc biệt, toàn bộ sử dụng LM 损失──
- n luyện máy chiếu chỉ cần vài giờ, chứ không phải vài ngày.
- Chỉ cần luyện tập lại, để thay thế LLM.
- 视觉指令数据流水线 sử dụng GPT-4, chi phí tái tạo dữ liệu trong lĩnh vực mới thấp.

### LLaVA-1.5 với LLaVA-NeXT

LLaVA-1.5(2023 年 10 月) 新增:
- 将学术任务数据 ((VQA、OKVQA、RefCOCO)
- Có một hệ thống tốt hơn.
- Sử dụng hai tầng MLP 投影器 thay thế tầng đơn tuyến ban đầu,并 sử dụng 336px của CLIP ViT-L/14(576 个词元) thay thế 224px(256 个词元)。 training序列长度 vẫn duy trì cho 2048 个词元。
- Một trong những bài viết trong bài viết này là:

LLaVA-NeXT(2024 年 1 月) 新增:
- AnyRes: sẽ cắt hình ảnh độ phân giải cao bằng 336x336  cắt các khối kết hợp 2x2 hoặc 1x3 网格, thêm một张 toàn bộ phân giải thấp缩略图. Mỗi khối trở thành 576 个词元──2x2 网格加缩略图. Mỗi bức hình khoảng tạo ra 2880 个视觉词元──1x3 网格 剪块减少, do đó tiêu thụ từ cũng giảm hơn── hiện tại OCR và biểu đồ nhiệm vụ tăng lên.
- 混合 ShareGPT4V(高质量 GPT-4V 描述) 的更好指令数据──
- 更强基础 LLM(Mistral-7B、Yi-34B)

### LLaVA-OneVision

Chương 12.08 课程 sẽ thảo luận sâu hơn về OneVision. Nói ngắn gọn, nó sử dụng cùng một máy chiếu, nhưng thông qua chương trình đào tạo (Curriculum) để một mô hình đơn thuần bao gồm đơn sơ, nhiều hình ảnh và video, chia sẻ hình ảnh từ ngữ.

### 与 Q-Former 比较(So sánh với Q-Former)

| | Q-Former（BLIP-2） | MLP（LLaVA） |
|---|---|---|
| 每张图像的视觉词元 | 32 | 576（基础）或约 2880（AnyRes，2x2 网格） |
| 可训练参数 | 188M + LM | ~22M（7B）+ LM |
| 阶段 1 损失 | ITC+ITM+ITG | 仅 LM |
| LLM 替换 | 需要重新训练 | 最少量重新训练即可替换 |
| 多图像 | 不便 | 自然支持（拼接） |
| 视频 | 不便 | 自然支持（逐帧拼接） |
| 词元预算 | 小 | 大 |

MLP 胜在简单和词元灵活性,Q-Former 胜在词元预算── đến cuối năm 2023,词元预算 đã không còn là một ràng buộc chính.

### 提示词格式 (tình thức nhắc)

```
一个好奇的人类与人工智能助手之间的对话。助手会对人类的问题给出有帮助、详细且礼貌的回答。USER: <image> 详细描述这张图像。ASSISTANT: 图像展示了……
```

`<image>`Trong khi đó, các từ được sử dụng để tạo ra một hệ thống hình ảnh, có thể được sử dụng để tạo ra một hệ thống hình ảnh.

### 参数经济性 (nền kinh tế tham số)

LLaVA-1.5-7B 参数明细:
- CLIP ViT-L/14 @ 336:303M(阶段 1 结,阶段 2 常解)
- 投影器(2 个线性层): khoảng 22M 可训练参数──
- Llama-7B:7B:
- 总计:7.3B 参数──阶段 2 可训练部分:完整 7B + 22M 投影器──

阶段 2 训练成本:8xA100 上约 20 小时──这是关键数字:一天、一个节点、可复现──这是LLaVA 广泛传播的原因──

```figure
mm-llava-projector
```

## 实际应用( Sử dụng nó)

`code/main.py`实现:

1. 纯 Python 两层 MLP 投影器(玩具规模维度为 16 → 32 → 32)。
2. 提示词构建流水线: hệ thống提示词 + 将 `<image>`替换为 N 个投影词元 + 用户轮次 + 助手生成占位符。
3. 可视化 576 词元视觉块在LLM 上下文中的占占占占占占占占占占占占占占占占占占占占占占占占占占占占占占占占占占占占占占占占占占占占占占占占占占占占占占占占占占占占占占占占占占占占占占占占占占占占占占占占占占占占占占占占占占占占占占占占占占占占占占占占占占占占占占占占占占占占占占占占占占占占占占占占占占占占占占占占占占占占占占占占占占占占占占占占占占占占占占占占占占占占占占占占占占占占占占占占占占占占占占占占占占占占占占占占占占占占占占占占占占占占占占占占占占占占占占占占占占占占占占占占占占占占占占占占占占占占占占占占占占占占占占占占占占占占占占占占占占占占占占占占占占占占占占占占占占占占占占占占占占占占占占占占占占占占占占占占占占占占占占占占占占占占占占占占占占占占占占占占占占占占占占占占占占占占占占占占占占占占占占占占占占占占占占占占占占占占占占占占占占占占占占占占占占占占占占占占占占占占占占占占占占占占占占占占占占占占占占占占占占占占占占占占占占占占占占占占占占占占占占占占占占占占占占占占占占占占占占占占占占占占占占占占占占占占占占占占占占占占占占占占占占占占占占占占占占占占占占占占占占占占占占占占占占占占

## 交付成果(Ship It)

本课交付 `outputs/skill-llava-vibes-eval.md` Đưa ra LLaVA Family Checkpoint, nó thực hiện bao gồm 10 条提示词的直观评估 (Vibes-eval): 3 条描述、3 条 VQA、2 条推理、2 条拒绝,并报告便于人类阅读的评分表── đây không phải là một bài kiểm tra基准, mà là xác nhận máy chiếu với LLM 良好连接的冒烟测试 (Smoke test) ⋅

## 练习(Các bài tập)

1. 计算 `1024 → 4096 → 4096`双层 MLP 投影机的可训练参数──含 GELU 和偏置时,它占用LLaVA-13B比例是多少?

2. 构建一个拒绝场景的 LLaVA提示词:图像包含私人个体――写出预期助手答――为什么LLaVA 应在零样本情况下拒绝,又需要什么训练数据强化这种拒绝?

3. 阅读 LLaVA-NeXT 博客的 AnyRes 部分──计算 1344x672 图像在 AnyRes 下的视觉词元数,与 336x336 时的基础 576 词元比较──

4. LLaVA 阶段 1 投影器使用描述上的 LM 损失训练──如果跳过阶段 1,直接进入阶段 2(视觉指令微调),会怎样?引用

5. LLaVA-Instruct-150k sử dụng GPT-4 và COCO  mô tả hướng dẫn sản xuất.

## 关键术语(Key Terms)

| 术语（Term） | 常见说法 | 准确含义 |
|------|----------------|------------------------|
| 投影器（Projector） | “MLP 桥接器” | 采用 GELU 的两层 MLP，将 ViT 维度映射为 LLM 维度 |
| 图像词元（Image token） | “<image> 占位符” | 推理前被 N 个投影视觉词元替换的提示词标记 |
| 视觉指令微调（Visual instruction tuning） | “LLaVA 阶段 2” | 使用 GPT-4 生成的（图像、指令、回答）三元组训练 |
| 阶段 1 对齐（Stage 1 alignment） | “投影器预训练” | 冻结 ViT 和 LLM，使用描述上的 LM 损失训练投影器 |
| AnyRes | “多裁剪分块” | 将高分辨率图像切成瓦片网格，并拼接每块的视觉词元 |
| LLaVA-Instruct | “GPT-4 生成” | 使用 COCO 描述 + GPT-4 合成的 158k 个指令—回答对 |
| 视觉编码器冻结（Vision encoder freeze） | “锁定骨干网络” | CLIP 权重在阶段 1 不更新，有时阶段 2 也不更新 |
| ShareGPT4V | “更好的描述” | GPT-4V 生成的 1M 条密集描述，用于更高质量对齐 |
| 视觉问答（VQA） | “Visual question answering” | 回答关于图像的自由形式问题的任务 |
| Prismatic VLMs | “设计空间论文” | Karamcheti 2024 年的消融实验，系统测试投影器和数据选择 |

## 延伸阅读(Vì tiếp tục đọc)

- [Liu 等人：《视觉指令微调（Visual Instruction Tuning）》（arXiv:2304.08485）](https://arxiv.org/abs/2304.08485):LLaVA 论文。
- [Liu 等人：《通过视觉指令微调改进基线（Improved Baselines with Visual Instruction Tuning）》（arXiv:2310.03744）](https://arxiv.org/abs/2310.03744):LLaVA-1.5。
- [Chen 等人：ShareGPT4V（arXiv:2311.12793）](https://arxiv.org/abs/2311.12793):密集描述数据集──
- [Karamcheti 等人：Prismatic VLMs（arXiv:2402.07865）](https://arxiv.org/abs/2402.07865): design空间消融──
- [Li 等人：LLaVA-OneVision（arXiv:2408.03326）](https://arxiv.org/abs/2408.03326):统一单图,多图,视频.
