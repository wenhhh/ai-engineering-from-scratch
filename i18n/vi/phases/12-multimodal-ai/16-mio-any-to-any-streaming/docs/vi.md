# MIO và bất kỳ mô hình tùy chọn đến bất kỳ mô hình tùy chọn của流式多模态模型(MIO và bất kỳ mô hình đa mô hình trực tuyến bất kỳ người nào)

> GPT-4o đã giới thiệu một loạt các mô hình mở không thể tái tạo được:能够听语音、看视频并实时开口回应的智能体── đến cuối năm 2024, câu trả lời của open态 là MIO(Wang 等人,2024 年 9 月) ⋅ MIO sẽ tập trung văn bản, hình ảnh,语音和音乐词汇, đào tạo một biến thể因果器 (因果变换器) trên chuỗi交交换,并 hỗ trợ từ bất kỳ mô hình tạo ra bất kỳ mô hình nào.

**Type:** Learn
**Languages:** Python, TypeScript（标准库，四模态词元分配器 + 流式解码循环）
**Prerequisites:** 阶段 12 · 11（Chameleon），阶段 6（语音与音频）
**Time:** ~120 分钟

## Học tập mục tiêu (Sự học tập mục tiêu)

- 设计一个容纳文本、图像、语音和音乐词元且不会发生冲突的共享词表――
- So sánh SEED-Tokenizer (图像) và SpeechTokenizer (speechTokenizer) 残差向量化 (残留-VQ,语音) trong cân nặng giữa nồng độ và tái xây dựng.
- Giải thích từng bước xây dựng các chương trình bốn giai đoạn của khả năng tạo ra mô hình tương tác tùy ý.
- 列出三种开放的任意模态互转配方及其主要权衡:MIO、AnyGPT、Unified-IO 2。

## 问题(Vấn đề)

宣称 xây dựng mô hình đa dạng thống nhất dễ dàng, để thực hiện ở quy mô lớn nhưng rất khó. Cho đến năm 2024, hầu hết các mô hình chuyển đổi tùy chọn vẫn tiếp tục sử dụng dòng chảy: mô hình hình: mô hình hình hình: mô hình văn bản biểu hiện → mô hình tiếng → 音频.

工程挑战 bao gồm:

- Mỗi mô hình phải có một bộ máy, cần phải giữ đủ thông tin để hỗ trợ xây dựng lại, và tạo ra tốc độ mà bộ máy biến đổi có thể xử lý.
- Một từ表 phải được phân phối cho văn bản ((32k+) 、图像 ((8k+) 、语音 ((4k+) 、音乐 ((8k+) ∞) phân phối không gian ~~ ít nhất cần 50.000条目 ~~
- 训练数据必须覆盖所有输入输出组合(文本→图像、图像→语音、语音→图像等),否则模型必须自行组合能力──
- 推理必须足够快地流式输出词元, để đáp ứng yêu cầu chậm chạp của cuộc đối thoại

## 概念(The Concept)

### 四种模态的四个分词器 (Trong bốn hình thức)

MIO của分词器:

- 文本:标准字节对编码(BPE),词表约32,000──
- 图像:SEED-Tokenizer(2023), một loại hình ảnh phân từ, có 8192 个码本条目, mỗi张图像生成 32 个词元──
- 语音:SpeechTokenizer 残差 VQ(2023), sẽ 16kHz 波形编码为 8 个分层码本; tầng nhất表示粗粒度内容,后层补充律和说话人身份──MIO 保留内容层加上前三音色层,每层1024 个编码,共 4096 个语音 ID──
- 音乐:类似的残差 VQ(Meta 的 MusicGen / Encodec 系列),4-8 个码本──MIO 本身并没有附带音乐分词器(

Mỗi mô hình đều tạo ra một số lượng đầy đủ từ. Từ được nhận dạng không tương quan trong biểu tượng chia sẻ từ:

```
text:   0..31999
image:  32000..40191  （8192 个图像词元）
speech: 40192..44287  （4 个码本 x 1024 个语音词元）
music:  44288..52479  （8192 个音乐词元，玩具示例的扩展）
sep:    52480..52485  （<image>, <speech>, <music>, </...>）
```

Tổng计: khoảng 52k 词表──输入嵌入和输出投影覆盖整个词表──

### 流式解码(Streaming decode)

语音生成使用残差 VQ──变换器预测基础层(第0层)语音词元;并行解码的残差量化器预测后续层──每个第0层词元大约对应 16kHz 下的50ms 音频──

流式处理模式:

1. Người dùng đối với 麦克风说话; thực时音频分词器每50ms 输出语音词元。
2. MIO 在词元到达时处理它们 (MIO 在词元到达时处理它们)
3. 输出词元生成后立即流式传出;并行语音解码器以约50-150ms 延迟将其转换为音频采样──
4. 首音频字节时间:MIO 论文未报告具体延迟数值── 下面的预算将该设计估计在最优约300ms,而GPT-4o 约250ms──

Mini-Omni(arXiv:2408.16725)、GLM-4-Voice(arXiv:2412.02612) và Moshi(arXiv:2410.00037) là mô hình ngôn ngữ lớn truyền thống (LLM) thiết kế, đặc biệt là Moshi, trên một GPU đã thực hiện 160ms 往返延迟。

### 四阶段课程 (quá giai đoạn chương trình giảng dạy)

Chương trình đào tạo của MIO:

1. 阶段 1:对齐――使用大规模模态配对语料:文本图像、文本语音、文本音乐―― mỗi loại配对使用自己的词词表分段――训练共享词表――
2. 阶段 2:交错──使用多模态交错文档(带图像和视频的博客、带转录文本的播客等)  训练跨模态上下文能力──
3. 阶段 3: tăng cường tiếng nói, tăng dữ liệu âm thanh, nâng cao chất lượng tiếng nói, đồng thời không mất khả năng văn bản.
4. 阶段 4:监督微调(SFT) ――跨模态指令微调:视觉问答、图像描述、旁白、语音到语音对话。

缺少某阶段会削弱特定能力:跳过阶段 2,模型会失去跨模态上下文能力;跳过阶段 3,语音质量就差──

### 视觉思维链 (trường dây tư duy hình ảnh)

MIO đã giới thiệu ví dụ:模型输出中间图像词元, như một bước suy luận.

1. 输出 `<image>`词元,染场景(来自输入图像或草图)
2. 输出分析草图的文本──
3. 输出最终答案──

染出的中间图像充当草稿纸. 空间推理任务上的基准表现得到提升.

### 任意模态互转的竞争方案(Các đối thủ cạnh tranh trong bất kỳ-to- bất kỳ)

- AnyGPT(arXiv:2402.12226): 4 种模态(文本、图像、语音、音乐),设计相似──
- Unified-IO 2(arXiv:2312.17172): tăng hình ảnh động tác
- NExT-GPT(arXiv:2309.05519):LLM + 模态专属扩散解码器──不是单模型方案──
- CoDi(arXiv:2305.11846):可组合扩散, thông qua chia sẻ tiềm năng biểu hiện để thực hiện bất kỳ mô hình chuyển đổi.

MIO gần nhất với các từ nguyên chất của bất kỳ mô hình chuyển đổi nào.

### 延迟预算

Đối với các sản phẩm đối thoại, sự chậm trễ của mỗi bộ phận là rất quan trọng:

- 麦克风到音频词元: khoảng 50ms。
- 预填充(音频词元 + 历史):8B 模型上约100ms。
- 首个输出词元: khoảng 50ms。
- 并行残差 VQ + 语音解码器: khoảng 100-150ms。

总首音频字节时间: tối thiểu khoảng 300ms。GPT-4o 宣称 khoảng 250ms。Moshi 宣称 160ms。MIO và AnyGPT 均未公布实测数值, vì vậy vui lòng xem ngân sách này như ước tính, chứ không phải là kết quả thử nghiệm基准。

### Tại sao bất cứ mô hình nào khác nhau vẫn khó khăn

Ngay cả đến năm 2026, mô hình chuyển đổi tùy ý mở vẫn còn ở hai chiều sau mô hình nguồn đóng:

- 语音质量──残差 VQ 分词器有损;相比 ElevenLabs 级别的声音,对话语音听起来像机器──
- 跨模态推理──让模型把你看到的东西唱出来, tỷ lệ thất bại vẫn cao hơn nhiệm vụ trực quan.

Những vấn đề này vẫn là vấn đề nghiên cứu mở.

```figure
any-to-any-stream
```

## 动手使用(Tận dụng nó)

`code/main.py`- Có thể là:

- 定义四模态词表 phân phối并打印。
- 通过分词器路由器处理一组多模态输入(文本、图像、音频片段、音乐)
- 模拟文本转语响应的流式解码,并统计延迟──
- 根据编码器、预填充和码器延迟计算预期首音频字节时间──

## 交付成果(Ship It)

本课产 出 `outputs/skill-any-to-any-pipeline-auditor.md` Định định quy tắc sản phẩm giao tiếp (输入模态、输出模态、延迟目标), nó sẽ kiểm toán MIO 系列设计选择,并计算延迟预算。

## 练习(Các bài tập)

1. Các sản phẩm của bạn nhận được tiếng nhập và quay lại tiếng xuất. Mục tiêu ngân sách là gì?

2. SpeechTokenizer 残差 VQ 使用 8 个码本──说明 tại sao phải并行解码残差层(而不是串行),以及能节省多少延迟──

3. 词表包含 32k 文本 + 8k 图像 + 4k 语音──再加入 8k 音乐和约10个分隔符──当隐藏维度为4096 时,嵌入矩阵的参数开销是多少?

4. 视觉思维链会输出中间图像―― những vấn đề nào sẽ được hưởng lợi? những vấn đề nào sẽ bị tổn hại bởi các từ phụ?

5. 阅读 Moshi(arXiv:2410.00037)。 mô tả 内心独白技术,并与MIO的视觉思维链比较──

## 关键术语(Key Terms)

| 术语 | 常见说法 | 实际含义 |
|------|-----------------|------------------------|
| 任意模态互转（Any-to-any） | “多模态输入输出” | 单个模型能够沿任意方向接收并输出文本、图像、语音和音乐 |
| 残差向量量化（Residual-VQ） | “语音分词器栈” | 多码本词元化，每层添加信息；基础层表示内容，后续层表示韵律 |
| SEED-Tokenizer | “图像编码” | MIO 使用的离散图像分词器，具有 8192 个码本条目，每张图像 32 个词元 |
| 视觉思维链（Chain-of-visual-thought） | “视觉草稿纸” | 模型在最终回答前生成中间图像，作为推理步骤 |
| 首音频字节时间（Time-to-first-audio-byte） | “TTFAB” | 从用户语音到首个音频输出的延迟；对话体验要求 <500ms |
| 四阶段课程（Four-stage curriculum） | “训练配方” | 按顺序依次为对齐 -> 交错 -> 语音增强 -> SFT |

## 延伸阅读(Vì tiếp tục đọc)

- [Wang 等人：MIO（arXiv:2409.17692）](https://arxiv.org/abs/2409.17692)
- [Zhan 等人：AnyGPT（arXiv:2402.12226）](https://arxiv.org/abs/2402.12226)
- [Lu 等人：Unified-IO 2（arXiv:2312.17172）](https://arxiv.org/abs/2312.17172)
- [Wu 等人：NExT-GPT（arXiv:2309.05519）](https://arxiv.org/abs/2309.05519)
- [Tang 等人：CoDi（arXiv:2305.11846）](https://arxiv.org/abs/2305.11846)
