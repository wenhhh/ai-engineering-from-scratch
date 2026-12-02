# 全模态模型:Qwen2.5-Omni 与思考器-发声器拆分(Omni Mô hình: Qwen2.5-Omni và Thinker-Talker Split)

> GPT-4o trong năm 2024 tháng 5 của sản phẩm trình bày vì vậy có sự đảo lộn, không phải vì mô hình tầng dưới, mà vì hình dạng sản phẩm: bạn qua ngữ cảnh giao diện nói chuyện, mô hình nhìn thấy hình ảnh thấy, và không đến 250ms trong mở cửa đáp ứng. Open生态 trong năm 2024 năm còn lại thời gian và 2025 năm竞争 để thực hiện trải nghiệm sản phẩm này.

**Type:** Build
**Languages:** Python（标准库，流式流水线延迟模拟器 + 语音活动检测循环）, TypeScript
**Prerequisites:** 阶段 12 · 19（音频大语言模型），阶段 12 · 16（任意模态互转）
**Time:** ~180 分钟

## Học tập mục tiêu (Sự học tập mục tiêu)

- 将推理流水线拆成思考器 (?? 文本推理) 和发声器 (语音合成)
- 逐组件计算对话交互的首音频字节时间(TTFAB) ngân sách。
- Mô tả trong bộ tư vấn TMRoPE trong video, âm thanh và văn bản theo thời gian để định vị.
- 列出两种实时对话模式半双工与全双工,并解释语音活动检测(VAD)轮流发言如何驱动半双工交接──

## 问题(Vấn đề)

实时语音助手 phải nhanh chóng hoàn thành nhiều thứ:

1. 听用户──实时语音词元化,通过语音活动检测(VAD) phán đoán người dùng何时说完──
2.                                                                                                                                                                                                                                                               
3. 思考──以对话历史为条件组织响应──
4. Nói thoại──合成音频词元,解码成波形,流式送到用户扬声器──

Mỗi bước đều tăng chậm lại.                                                                                                                                                                                                                                                            

Mỗi bộ phận đều cần xử lý theo quy trình.

## 概念(The Concept)

### 思考器与发声器 (Thinker and Talker)

Qwen2.5 Omni của chia rẽ:

- 思考器:7B-80B 文本生成变换器──接收交错的文本 + 图像 + 音频词元,输出表示要说什么的文本词元──
- 发声器:较小的语音生成变换器(200M-1B) ――接收思考器的文本输出词元及最近的语音上下文词元,输出离散语音词元(残差向量量化(Restable-VQ)索引)。
- 语音解码器:流式波形解码器(SNAC、MoVQGAN 系列), thực时将语音词元转换为音频采样。

Sự phân tách này rất quan trọng. Máy nghĩ phải đủ lớn để đưa ra một ý kiến tốt. Máy phát âm có thể nhỏ hơn, vì công việc của nó là ở địa phương: chuyển văn bản thành từ ngữ. Máy phát âm lớn hơn sẽ không thể biểu hiện tốt hơn, chỉ chậm hơn.

两者并行运行:

1. 思考器输出文本词元 $t_i$
2. 发声器接收 $t_i$(通過流式方式),输出语音词元 $s_i, s_{i+1}, \ldots, s_{i+k}$
3. 语音解码器随到随处理语音词元,并输出音频采样。
4. Khi máy suy nghĩ xử lý đến văn本词元 $t_{i+3}$Khi, bộ phát âm đã được phát hành$t_0, \ldots, t_{i+2}$Đối với các âm thanh.

### TMRoPE:按时间对齐的多模态位置(TMRoPE  thời gian liên kết với các vị trí đa mô hình)

思考器 cần tích hợp hình ảnh (ví dụ: với 4 FPS đến) 音频 ( mỗi 50 giây đến) và cuộc nói chuyện lịch sử văn bản。 đơn giản序列序列(先所有图像,再所有音频,再文本) 会丢失时间对齐──

TMRoPE dành cho mỗi từ phân phối tuyệt đối thời gian──视觉词元在 t=2.3s,音频词元在 t=2.32s,用户说停的文本词元在 t=2.35s──旋转位置编码(RoPE) theo thời gian旋转注意力, mô hình sẽ xem chúng xảy ra trên thời gian──

Đó là để ông ấy một bên lôi kéo một bên nói rằng bạn tốt hơn để có được cơ sở hạ tầng thành lập: mô hình sẽ video với video với âm thanh xem như một khái niệm thời gian.

### 流式语音合成(Sínhết học phát biểu phát sóng)

语音词元必须流式输出──Mini-Omni(Xie 和 Wu,2024) đề xuất语言模型能够听说,说,并同时以流式方式思考:思考器输出词元与发音器输出词元交错在同一序列中──思考器一旦确定下一个文本词元,发音器就立即启动──没有批次边界──

Moshi(Défossez 等人,2024 年 10 月) là sự thực hiện mở nhanh nhất. Một đơn A100 trên TTFAB là 160ms.

### VAD 与轮流发言(VAD và chuyển tiếp)

语音活动检测在输入侧运行── có hai mô hình:

- 半双工(Half-duplex): người dùng nói,模型听;模型说, người dùng nghe。 thông qua VAD 静音检测(约200ms)
- 全双工(Full-duplex): cả hai bên có thể nói cùng lúc.

Qwen2.5 - Omni 默认支持半双工,通过静音值轮流发言──全双工需要应用层处理──

### Qwen3-Omni(2025 年 11 月)

Đây là phiên bản sau đây. Ứng dụng Qwen3-80B 思考器, phát thanh viên lớn hơn và cải tiến TMRoPE-v2 延迟接近 GPT-4o 250ms 权重开放 

### 生产延迟预算 (Budget về thời gian trễ sản xuất)

典型流式交互:

- 麦克风 -> 音频词元:40-80ms。
- 预填充(提示词 + 历史):7B 时 100-200ms,70B 时多得多──
- 首个思考器文本词元:40ms。
- 发声器处理首个文本词元:20ms。
- 首批语音词元确定:40ms。
- Còn lại VQ 解码:30ms.
- 语音波形解码:50-80ms。

Tổng TTFAB:7B 时 320-490ms,70B 时 600-900ms。 chất lượng phía trước thường có nghĩa là 70B+, do đó có khoảng cách chậm trễ phía trước.

### 词元速率计算(Token rate toán học)

16kHz 语音、50 Hz 基础语音词元 nghĩa là mỗi giây đầu ra cần 50 语音词元。发声器 phải đầu ra ≥50 tok/s 才能跟上。 trên H100, điển hình LLM 吞吐量 là 30-80 tok/s,小型(200-300M)发声器足够快;7B 发声器则会落后。

Đó là lý do tại sao các bộ phát thanh nhỏ chuyên dụng tồn tại, chứ không phải sử dụng mô hình chính trực tiếp.

```figure
l5-thinker-talker
```

## 动手使用(Tận dụng nó)

`code/main.py`- Có thể là:

- 用模拟词元输出速率模拟思考器-发声器流水线──
- Đối với quy mô mô mô hình và tỷ lệ mô hình được tính toán TTFAB.
- 演示 dựa trên giá trị của VAD 静音值的半双工轮流发言──

## 交付成果(Ship It)

本课产 出 `outputs/skill-omni-streaming-budget.md`△ cho định thực thời gian các sản phẩm tiếng Anh mục tiêu TTFAB 和功能集合(视觉输入、双语、全双工), chọn Qwen2.5Omni、Qwen3-Omni、Moshi hoặc Mini-Omni,并 xác định kích thước của bộ máy suy nghĩ/ phát thanh viên。

## 练习(Các bài tập)

1. 目标 TTFAB 为300ms──采用7B 思考器和300M 发声器,写出每个组件的延迟──

2. Qwen2.5-Omni Sử dụng TMRoPE。 đối với người dùng trong t=1s  bắt đầu nói chuyện、摄像头 trong t=1.2s  nắm bắt đến lời khuyên của động lực, mô tả mô hình nhìn thấy nội dung。

3.                                                                                                                                                                                                                                                               

4. 阅读 Moshi 论文第 4 节. 描述内心独白的分离方式,以及为什么它避免了思考器发音器分离.

5. 计算吞吐量预算: Để theo cấp độ cơ bản của 50 từ mỗi giây 16kHz 语音, bộ phát thanh phải nhiều tốc độ phát từ?

## 关键术语(Key Terms)

| 术语 | 常见说法 | 实际含义 |
|------|-----------------|------------------------|
| 思考器（Thinker） | “推理大脑” | 生成要说的内容的大型文本生成变换器 |
| 发声器（Talker） | “生成语音的嘴” | 根据思考器文本生成离散语音词元的小型变换器 |
| TTFAB | “延迟预算” | 首音频字节时间：从用户说话结束到首个音频采样输出 |
| TMRoPE | “时间对齐 RoPE” | 在视觉、音频、文本间使用绝对时间戳的位置编码 |
| 半双工（Half-duplex） | “轮流发言” | 用户与模型交替；VAD 静音检测用户是否说完 |
| 全双工（Full-duplex） | “同时” | 模型可同时说和听；能给出回应性附和 |
| 内心独白（Inner monologue） | “Moshi 分离” | 思考流与发声流交错的单模型设计 |

## 延伸阅读(Vì tiếp tục đọc)

- [Xu 等人：Qwen2.5-Omni（arXiv:2503.20215）](https://arxiv.org/abs/2503.20215)
- [Qwen 团队：Qwen3-Omni（arXiv:2509.17765）](https://arxiv.org/html/2509.17765v1)
- [Xie 与 Wu：Mini-Omni（arXiv:2408.16725）](https://arxiv.org/abs/2408.16725)
- [Défossez 等人：Moshi（arXiv:2410.00037）](https://arxiv.org/abs/2410.00037)
- [Zeng 等人：GLM-4-Voice（arXiv:2412.02612）](https://arxiv.org/abs/2412.02612)
