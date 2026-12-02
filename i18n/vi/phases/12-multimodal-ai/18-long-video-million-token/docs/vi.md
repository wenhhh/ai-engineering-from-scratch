# 百万词元上下文中的长视频理解(Việc hiểu video dài trong Million-Token Context)

> 1 小时、24 FPS 4K video thông qua phân chia hình ảnh khối và nhúng, sẽ tạo ra khoảng 6 triệu từ. 2 小时播客节目的转录文本有约 30,000 từ. Một bộ phim dài Blu-ray hoàn chỉnh, ngay cả khi sử dụng cục bộ sưng tập, cũng có hàng trăm ngàn từ. Google Gemini 1.5 (March 2024) đã mở ra thời đại này với 1000 triệu từ trên nội dung dưới đây, có thể hoàn thành một cách đáng tin cậy trong video dài đến một giờ. LWM (LWM) u 等人,2024 (February 2024) cho thấy đường mở rộng của sự chú ý của vòng tròn (Ring attention)  LongVILA và Video-XL (Lang ViLA) sử dụng quy mô đầu vào tiếp tục mở rộng.

**Type:** Build
**Languages:** Python（标准库，大海捞针模拟器 + 智能体式检索路由器）, TypeScript
**Prerequisites:** 阶段 12 · 17（视频时间词元）
**Time:** ~180 分钟

## Học tập mục tiêu (Sự học tập mục tiêu)

- 计算不同率和池化配置 下长视频的视觉词元总数──
- 解释四条扩展路径:直接扩大上下文(Gemini 1.5)、环形注意力(LWM)、词元压缩(LongVILA / Video-XL)、智能体式检索(VideoAgent)。
- Trong tỷ lệ xác thực và chậm trễ trên so sánh ban đầu trên video video video video ngôn ngữ mô hình (VLM) với thông minh cơ thể tìm kiếm video VLM (VideoAgent) 👇
- Để 30 phút video thiết kế đại hải捞针 test,并 đo lường tỷ lệ triệu hồi của vị trí phút cụ thể.

## 问题(Vấn đề)

采用Qwen2.5-VL 尺寸图像块,在384 原生分辨率下,单约有729个词元──使用3x3 池化后,每为81个词元──30 分钟片段按1 FPS 采样 = 1800  = 145,800个词元──2025年开放 VLM 勉强可以处理──若为2 FPS,则有291,600个词元,只有最大的下文才能容纳──

2 小时电影在 1 FPS 下有 583k个词元──它 vượt quá phạm vi của hầu hết các mô hình mở năm 2026, cần Gemini 2.5 Pro hoặc tăng cường hơn──

Từ đó xuất hiện bốn đường mở rộng.

## 概念(The Concept)

### 路径 1:直接扩大上下文(Path 1: Khối cảnh thô (Gemini 1.5, Claude Opus))

Sử dụng nhiều phần cứng giải quyết vấn đề.

Gemini 1.5 Pro 发布时支持 1M 词元; Gemini 1.5 Ultra  đạt 10M; Gemini 2.5 Pro năm 2026 能可靠处理数小时视频──论文(arXiv:2403.05530) ghi nhận đạt 99,7% của tỷ lệ triệu hồi 词元 trong khoảng 9.5M 词元范围内.

工程实现:带储层次结构 (局部 + 全局 + 稀疏) 定制注意力实现,加上混合专家 (MOE)专家路由,以提高长上下文效率──完整细节未公开,也未开源──

### 路径 2:环形注意力(Path 2: Sự chú ý vòng (LWM, LongVILA))

环形注意力将长序列分布在设备组成的环上,每个设备保存一个分块――每个设备按环形模式将分块发送到下一个设备,计算局部注意力并聚,从而实现整个序列注意力――

LWM ((Liu 等人,2024) áp dụng phương pháp này đào tạo 1M 词元 trên mô hình văn bản.

LongVILA(arXiv:2408.10188) sẽ sử dụng mô hình này cho VLM──1400 视频、每 192 个词元 = 268k 上下文, sử dụng 8 路并行的环形注意力训练──

### 路径 3:词元压缩(Path 3: Cấp nén mã (Video-XL, LongVA))

比直接扩大上下文更便宜: trong LLM 见序列 trước khi thực hiện mạnh áp suất.

Video-XL(arXiv:2409.14485) sử dụng video摘要词元: mỗi đoạn có N   tạo ra một 摘要词元, đối với N  thực hiện chú ý.

LongVA 通过长上下文迁移技术将 LLM 上下文从200k 扩展到2M──先在长上下文文文文上训练,再通过共享表示迁移到长上下文视频──

词元压缩 theo thời gian cụ thể  率召回换取可扩展性──模型大致知道发生了什么,但有时会遗漏精确──

### 路径 4:智能体式检索(Path 4: Nhận thức thông tin (VideoAgent))

Không đưa video hoàn chỉnh vào LLM, mà sẽ video như cơ sở dữ liệu, sử dụng LLM 查询 nó.

VideoAgent ((arXiv:2403.10517):

1. LLM 阅读问题──
2. LLM Xin xin kiểm tra công cụ tìm kiếm các đoạn phim liên quan
3. 工具返回匹配片段的时间──
4. LLM 通过VLM 阅读这些片段──
5. LLM  tổ chức trả lời, hoặc phát hành sau đó

Đây là cách để LLM được sử dụng như một mô hình của một thể chất thông minh.

### Đại海捞针基准(Thông trong một đống cỏ chuẩn)

标准长上下文测试: Trong video, bạn cần đặt một hình ảnh hoặc một dấu ấn văn bản khác nhau, và đưa ra một câu hỏi cần nhớ để trả lời.

Chỉ số:不同视频长度和标记位置 下 Recall@k。

Gemini 2.5 Pro trong 90 phút dài nhất đạt được >99% 召回率──開放 72B 模型(Qwen2.5-VL-72B、InternVL3-78B) trong 30 phút khoảng 85-90%, vượt quá 60 phút sau giảm──

Trong 2+ giờ video, VideoAgent có thể phù hợp hoặc vượt quá mô hình dưới đây gốc, vì miễn là công cụ đủ tốt, kiểm tra sẽ tìm thấy rễ.

### 选择哪条路径(Đang nào chọn)

对于要求前沿准确率的15 分钟片段:开放 72B + 原生上下文通常可行──选择 Qwen2.5-VL-72B──

Đối với 30 phút đến 1 giờ nội dung: mở chương trình với LongVILA hoặc Video-XL; đóng chương trình với Gemini 2.5 Pro.

Đối với 2+ phần trong thời gian: sử dụng VideoAgent hoặc mô hình tìm kiếm tương tự.

### 2026 年生产模式 (tình hình sản xuất năm 2026)

Trong thực tế, sản xuất 频道流水线 sử dụng các phương pháp hỗn hợp:

1. Đối với toàn bộ video thực hiện động thái 率采样 + 强池化(得到100k 词元全局表示)
2. 交给72B VLM 生成全局摘要──
3. Nếu người dùng đặt ra câu hỏi chi tiết, hãy thực hiện kiểm tra thông minh cho chỉ số.

Nó kết hợp với việc xử lý văn bản trực tiếp trên để hiểu toàn diện với việc kiểm tra chi tiết địa phương.

```figure
mm-video-token-budget
```

## 动手使用(Tận dụng nó)

`code/main.py`- Có thể là:

- 计算不同率与池化配置, từ 1分到3小时视频的词元预算──
- 模拟大海捞针测试: 在随机时间插入标记,提出问题,计算召回率──
- 包含智能体式检索路由模拟器, chọn cụ thể段送入下游 VLM。

运行预算表,体会规模差距──

## 交付成果(Ship It)

本课产 出 `outputs/skill-long-video-strategy-planner.md`❖ Với thời gian và độ phức tạp của truy vấn, nó chọn giữa việc mở rộng trực tiếp trên văn bản, nén và truy vấn thông minh, và tính toán dự kiến chậm trễ và chất lượng.

## 练习(Các bài tập)

1. 45 分钟讲座,1 FPS, mỗi 81 词元── tổng số từ元 là bao nhiêu?

2. 设计大海捞针测试: trong vài phút đầu tiên nhập dấu hiệu?

3. Trong 1 小时视频 trên so sánh trực tiếp sử dụng trên video dưới đây của Qwen2.5-VL-72B(80k trên video dưới đây) với VideoAgent(Claude 3.5 + 检索) ・・・

4. Trong khi đó, tổng số lượng tập trung tập trung tập trung tập trung tập trung tập trung tập trung tập trung tập trung tập trung tập trung tập trung tập trung tập trung tập trung tập trung tập trung tập trung tập trung tập trung tập trung tập trung tập trung tập trung tập trung tập trung tập trung tập trung tập trung tập trung tập trung tập trung tập trung tập trung tập trung tập trung tập trung tập trung tập trung tập trung tập trung tập trung tập trung tập trung tập trung tập trung tập trung tập trung tập trung tập trung tập trung tập trung tập trung tập trung tập trung tập trung tập trung tập trung tập trung tập trung tập trung tập trung tập trung tập trung tập trung tập trung tập trung tập trung tập trung tập trung tập trung tập trung tập trung tập trung tập trung tập trung tập trung tập trung tập trung tập trung tập trung tập trung tập trung tập trung tập trung tập trung tập trung tập trung tập trung tập trung tập trung tập trung tập trung tập trung tập trung tập trung tập trung tập trung tập trung tập trung tập trung tập trung tập trung tập trung tập trung tập trung tập trung tập trung tập trung tập trung tập trung tập trung tập trung tập trung tập trung tập trung tập trung tập trung tập trung tập trung tập trung tập trung tập trung tập trung tập trung tập trung tập trung tập trung tập trung tập trung tập trung tập trung tập trung tập trung tập trung tập trung tập trung tập trung tập trung tập trung tập trung tập trung tập trung tập trung tập trung tập trung tập trung tập trung tập trung tập trung tập trung tập trung tập trung tập trung tập trung tập trung tập trung tập trung tập trung tập trung tập trung tập trung tập trung tập trung tập trung tập trung tập trung tập trung tập trung tập trung tập trung tập trung tập trung tập trung tập trung tập trung tập trung tập trung tập trung tập trung tập trung tập trung tập trung tập trung tập trung tập trung tập trung tập trung tập trung tập trung tập trung tập trung tập trung tập trung tập trung tập trung tập trung tập trung tập trung tập trung tập trung tập trung tập trung tập trung tập trung tập trung tập trung tập trung tập trung tập trung tập trung tập trung tập trung tập trung tập trung tập trung tập trung tập trung tập trung tập trung tập trung tập trung tập trung tập trung tập trung tập trung tập trung tập trung tập trung tập trung tập trung tập trung tập trung tập trung tập trung tập trung tập trung tập trung tập trung tập trung tập trung tập trung tập trung tập trung tập trung tập trung tập trung tập trung tập trung tập trung tập trung tập

5. 阅读 Gemini 1.5 第 5 节 大海捞针测试――论文 Có gì được tìm thấy về tỷ lệ triệu hồi ở 1M và 10M 词元边界?

## 关键术语(Key Terms)

| 术语 | 常见说法 | 实际含义 |
|------|-----------------|------------------------|
| 直接扩大上下文（Brute context） | “只是更多词元” | 将 LLM 上下文扩展到数百万词元，一次处理所有内容 |
| 环形注意力（Ring attention） | “LWM 式并行” | 每台设备保存分块并轮转的分布式注意力模式 |
| 词元压缩（Token compression） | “摘要词元” | 在 LLM 前通过可学习压缩器减少每片段的词元 |
| 大海捞针（Needle-in-haystack） | “NIH 测试” | 在随机位置插入独特标记，测试时要求模型回忆 |
| 智能体式检索（Agentic retrieval） | “LLM 作为查询规划器” | LLM 请求检索工具查找相关片段，通过 VLM 阅读并组织答案 |
| VideoAgent | “视频检索模式” | 典型的智能体式检索设计：问题 -> 工具 -> 片段 -> 答案 |

## 延伸阅读(Vì tiếp tục đọc)

- [Gemini 团队：Gemini 1.5（arXiv:2403.05530）](https://arxiv.org/abs/2403.05530)
- [Liu 等人：LWM / RingAttention（arXiv:2402.08268）](https://arxiv.org/abs/2402.08268)
- [Xue 等人：LongVILA（arXiv:2408.10188）](https://arxiv.org/abs/2408.10188)
- [Shu 等人：Video-XL（arXiv:2409.14485）](https://arxiv.org/abs/2409.14485)
- [Wang 等人：VideoAgent（arXiv:2403.10517）](https://arxiv.org/abs/2403.10517)
