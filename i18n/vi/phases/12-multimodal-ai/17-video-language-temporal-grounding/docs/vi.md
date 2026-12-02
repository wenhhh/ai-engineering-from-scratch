# 视频语言模型:时间词元与定位(Video-Language Models: Temporal Tokens and Grounding)

> Video không phải là một chồng hình ảnh. Trong 5 giây, các đoạn phim có chứa các kết quả theo thứ tự, động tác động từ và thời gian sự kiện, mô hình hình ảnh không thể thể thể hiện được những nội dung này. Video-LLaMA, Zhang, và những người khác, năm 2023 tháng 6 năm) đã giới thiệu mô hình video mở đầu tiên có khả năng nghe theo video có khả năng.

**Type:** Build
**Languages:** Python（标准库，帧采样器 + 时间定位评估器）, TypeScript
**Prerequisites:** 阶段 12 · 08（LLaVA-OneVision）
**Time:** ~180 分钟

## Học tập mục tiêu (Sự học tập mục tiêu)

- 解释 tại sao thời gian vị trí lập trình có thể độc lập với các bộ lập trình trực quan ảnh hưởng đến hiệu suất của mô hình ngôn ngữ trực quan (VLM).
- Từ góc độ số lượng từ mỗi giây và tỷ lệ xác định vị trí, so sánh trung bình, tỷ lệ động thái và tỷ lệ biến động.
- 描述每片段 Q-former(Video-LLaMA) 、逐池化(Video-LLaVA) 和逐词元时间对齐 M-RoPE(Qwen2.5-VL) 的设计──
- 列出四个视频基准:VideoMME、TempCompass、EgoSchema、Video-MMMU。

## 问题(Vấn đề)

30 FPS có 1 phút video có 1800 ──按每 196 视觉词元计算(224 分辨率 ViT-B), tổng cộng 352k 词元, vượt quá mức độ trên của bất kỳ LLM nào năm 2024──

Có ba phương pháp giảm thiểu:

1. Đối với các mẫu:
2. Đối với mỗi hình ảnh khối từ được thực hiện tăng cường quy mô (x3 hoặc 4x4 双线性池化)
3. 通过 Q-former 压缩,将 16 片段作为输入,输出 64 个词元──

Mỗi loại cân nặng đều khác nhau.

时间位置编码是另一个维度:模型如何知道第5 在第6 之前?选项包括简单的一维时间旋转位置编码(RoPE,Video-LLaMA) 、学习式时间嵌入(Video-LLaVA) 和时间对齐 M-RoPE(Qwen2.5-VL,完整三维) 👇

## 概念(The Concept)

### Video-LLaMA: 每片段 Q-former + 音频分支(Video-LLaMA: Q-former per clip + branch âm thanh)

Video-LLaMA(2023) là chương trình LLM video mở đầu tiên.

- 以 2 FPS 采样 16 片段(即 8 秒)
- 逐 ViT đặc điểm -> 在全部 16 上执行交叉注意力的视频 Q-former -> 32 个可学习查询 -> LLM。
- 并行音频分支:波形 -> ImageBind 音频编码器 -> 音频 Q-former -> 32 个查询 -> LLM。

优势:视听联合推理──弱点:片段长度固定,不支持任意时间定位──

### VideoChat 与 Video-LLaVA(VideoChat và Video-LLaVA)

VideoChat giữ lại ý tưởng của Video-LLaMA, nhưng bỏ đi các âm thanh và đơn giản hóa cấu trúc.

两者都无法处理长视频, đều là 8-16 系统──

### Qwen2.5-VL với thời gian đối齐 M-RoPE(Qwen2.5-VL và thời gian phù hợp M-RoPE)

Qwen2.5-VL giữ lại M-RoPE của Qwen2-VL(多模态旋转位置嵌入,Multimodal Rotary Position Embedding),并将其时间轴与绝对时间对齐.

Khác biệt quan trọng với thời gian đơn giản:

- Sử dụng thời gian tuyệt đối, chứ không phải chỉ dẫn. Mô hình nhìn thấy là trong 4.2 giây, không phải trong 15 giây.
- 按词元旋转,而非按片段──每个视觉词元根据自己的时间独立旋转──
- 兼容动态率──如果这里按 2 FPS、那里按 4 FPS 采样,时间对齐 M-RoPE 原生支持这种不均间隔──

时间对齐 M-RoPE 支持猫在几秒跳起? 这类查询──模型可以输出在 4.2秒──视频-LLaMA只能说在片段开头──

### 采样策略(Quát lược lấy mẫu)

均采样: trong suốt thời gian内均采样 N ── đơn giản, nhưng sẽ mất động lực đỉnh ──

动态率(Dynamic FPS): Theo động lực tự thích ứng với các mẫu hình.

事件驱动:运行轻量检测器, 在动作发生处增加采样──VideoAgent 使用该方式──

关键 + 上下文: 在镜头边界及其相邻若干采样――用于电影类内容――

### 逐池化(Bơi bơi mỗi khung)

Với 1 FPS, mỗi 5 phút có 576 từ tính, 5 phút có 172.800 từ tính.

3x3 双线性池化 sẽ giảm xuống còn 64 个词元 -> 5 分共 19,200 个词元── đây là điểm trung điểm thích hợp của hầu hết các nhiệm vụ──

Đối với không gian chi tiết không quan trọng hơn thông minh cơ thể làm việc dòng, có thể sử dụng hơn mạnh mẽ hơn bể hóa(6x6 -> 每 16 个词元) ⋅

### 四个视频基准(Các tiêu chuẩn video bốn)

- VideoMME: toàn diện video hiểu,覆盖短、中、长视频。
- TempCompass:细粒度时间推理,之前 / 后问题──
- EgoSchema:长时域第一人称视频──
- Video-MMMU:多模态、多学科视频问题──

完整的视频 VLM 评估应覆盖四者──它们强调不同维度:TempCompass 专注顺序,EgoSchema 专注 3+ 分钟推理,VideoMME 跨越多种时长──

### 定位输出格式(Tập trình đầu ra cơ bản)

时间定位的输出格式:

- 猫大约4秒跳起来──易解,但不精确──
-  cấu trúc JSON:`{"event": "jump", "start": 4.1, "end": 4.3}` Quwen2.5VL  đối với mô hình đào tạo này
- 基于词元: đặc biệt `<time>4.1</time>`词元与答案交错──部分视频模型采用这种方式; còn Qwen2.5VL 则把时间编码在M-RoPE 位置 ID,并以文本或JSON 形式作答──

基于词元的格式对下游使用最准确──Qwen2.5-VL của JSON 输出格式可以直接解析──

### 2026 年最佳实践(2026 thực hành tốt nhất)

对于2026 年的视频 VLM:

- 编码器:SigLIP 2 或原生分辨率 ViT, và LLM 中配合时间对齐 M-RoPE(Qwen2.5-VL)
- 采样:动态率(根据运动选择 1-4), đặt tối đa số trên giới hạn
- 逐池化:3x3 双线性──
- 输出:包含时间和事件字段的结构化 JSON。
- 基准: tiêu dùng nhiệm vụ sử dụng VideoMME + TempCompass;长时域 sử dụng EgoSchema。

```figure
video-temporal-patches
```

## 动手使用(Tận dụng nó)

`code/main.py`包含:

- 均与动态 率采采器
- 简化时间定位评估器: được định hình xảy ra trong thời gian T của  thực sự đánh dấu 事件和模型输出, trong phạm vi dung lượng khác nhau đánh giá tỷ lệ chính xác.
- Đối với Video-LLaMA(16 ,Q-ex) 、Video-LLaVA(8 ,MLP) 、Qwen2.5-VL(动态率 + 时间对齐 M-RoPE) ⋅

## 交付成果(Ship It)

本课产 出 `outputs/skill-video-vlm-frame-planner.md` Giấy các nhiệm vụ video định hình (监控,动作识别,定位时间,摘要), nó sẽ chọn các thiết bị lấy mẫu, các yếu tố hóa, các định dạng xuất và tỷ lệ xác định dự kiến.

## 练习(Các bài tập)

1. Đối với 3 phút, chọn trung bình hoặc động thái 率采样.

2. Thời gian đối với M-RoPE  cụ thể tăng thêm những gì đơn giản thời gian nhúng biểu không thể cung cấp khả năng?

3. 编写 VLM có thể học cách phát ra thời gian định vị JSON 模式──包含错误情况──

4. 阅读 Video-LLaVA 第3节 投影前对齐──为什么比分训练图像编码器和视频编码器优越?

5. Theo xếp hạng VideoMME, đến năm 2026, sự khác biệt giữa mô hình mở mạnh nhất và mô hình độc quyền mạnh nhất là bao nhiêu?

## 关键术语(Key Terms)

| 术语 | 常见说法 | 实际含义 |
|------|-----------------|------------------------|
| 时间定位（Temporal grounding） | “带时间定位的答案” | VLM 输出事件发生的具体时间戳范围 |
| 时间对齐 M-RoPE（Time-aligned M-RoPE） | “TMRoPE” | 时间轴跟随绝对时间戳的三维旋转位置编码；Qwen2.5-VL 将其用于视频，Qwen2.5-Omni 将其音视频形式命名为 TMRoPE |
| 动态帧率（Dynamic FPS） | “运动感知采样” | 高运动片段采更多帧，静态片段采更少帧 |
| 帧池化（Frame pooling） | “逐帧空间压缩” | 在进入 LLM 前，通过双线性插值减少每帧图像块 |
| 视频 Q-former（Video Q-former） | “片段压缩器” | 将 N 帧映射为 K 个可学习查询的交叉注意力瓶颈 |
| VideoMME | “视频基准” | 全面的短、中、长视频基准，包含 2500+ 个样本 |

## 延伸阅读(Vì tiếp tục đọc)

- [Zhang 等人：Video-LLaMA（arXiv:2306.02858）](https://arxiv.org/abs/2306.02858)
- [Li 等人：VideoChat（arXiv:2305.06355）](https://arxiv.org/abs/2305.06355)
- [Lin 等人：Video-LLaVA（arXiv:2311.10122）](https://arxiv.org/abs/2311.10122)
- [Qwen 团队：Qwen2.5-VL（arXiv:2502.13923）](https://arxiv.org/abs/2502.13923)
- [Lin 等人：VILA-1.5（arXiv:2312.07533）](https://arxiv.org/abs/2312.07533)
