# Janus-Pro:统一多模态模型的解编码器 (Discoupled Encoders for Unified Multimodal Models)

> 统一多模态模型存在不可避免的矛盾――理解需要语义特征,即 SigLIP或 DINOv2 输出、富含概念级信息的向量――生成需要便于重建编码,即能组合重出清晰像素的向量化(VQ) 词元――单个编码器无法兼容这两个目标――Janus(DeepSeek,2024 年 10 月) 和 Janus-Pro(DeepSeek,2025 年 1 月) 认为解决办法是停止强:将两个编码器解──将两个编码器解──任务之间共享变换器.

**Type:** Build
**Languages:** Python, TypeScript（标准库，双编码器路由 + 共享主体信号）
**Prerequisites:** 阶段 12 · 13（Transfusion），阶段 12 · 14（Show-o）
**Time:** ~120 分钟

## Học tập mục tiêu (Sự học tập mục tiêu)

- 解释 tại sao chia sẻ một bộ lập trình đơn sẽ làm tổn hại đến sự hiểu biết hoặc sản xuất chất lượng.
- 描述 Janus-Pro 的路由:理解任务的输入使用 SigLIP 特征,生成任务的输入和输出都使用 VQ 词元。
- 追踪 làm cho Janus-Pro có được sự thành công trong việc mở rộng quy mô dữ liệu hỗn hợp.
- 比较解架构(Janus-Pro) 、合连续架构(Transfusion) 和合离散架构(Show-o) ⋅

## 问题(Vấn đề)

统一模型让理解与生成共享变换器主体──此前的尝试(Chameleon、Show-o、Transfusion) đều ở hai hướng sử dụng cùng một hình ảnh分词器──这种分词器是一种折中:

- 针对重建(生成)优化:VQ-VAE 能捕获细粒度像素细节, nhưng từ tạo ra trong ngữ nghĩa liên贯性较弱──
- 针对语义(理解) Optimization:SigLIP 嵌入会将猫的图像聚集到猫词元附近,但无法实现良好重建──

Show-o và Transfusion đã trả giá cho điều này, một trong những hướng chất lượng bị tổn thương rõ ràng. Janus-Pro đề xuất:

## 概念(The Concept)

### 解视觉编码(Công lập hình ảnh không kết hợp)

Thiết kế của Janus-Pro sẽ được chia thành hai bộ lập trình:

- hiểu đường径──输入图像 → SigLIP-SO400m → 2 层多层感知机(MLP)→ 变换器主体──
- 生成路径──输入图像(如果以现有图像为条件)→ VQ 分词器 → 词元 ID → 变换器主体──
- 输出生成──变换器预测的图像词元 → VQ 解码器 → 像素──

变换器 chủ thể chia sẻ.

输入通过提示词格式区分:`<understand>`标签路由到 SigLIP;`<generate>`路由到VQ── cũng có thể xác định đường dẫn dựa trên nhiệm vụ ẩn式──

### Tại sao nó hoạt động)

Nghĩ mất nhận được đặc điểm SigLIP, CLIP 风格预训已经使 những đặc điểm này phù hợp với biểu hiện ngữ义相似性――由于输入特征更适合该任务, mô hình có hiệu suất cảm giác cơ sở tốt hơn Show-o / Transfusion――

生成损失接收 VQ 词元,分词器 đã đưa ra những từ này nhằm mục đích xây dựng lại để được tối ưu hóa.

共享变换器主体接触两种输入分布(SigLIP 和 VQ),并学习处理两者──其主张是:

### 数据规模扩展:Janus 与 Janus-Pro(Dữ liệu quy mô  Janus vs Janus-Pro)

Janus(原版,arXiv 2410.13848) giới thiệu hiểu, nhưng quy mô nhỏ hơn(1.3B 参数,数据有限)。Janus-Pro(arXiv 2501.17811) mở rộng quy mô:

- 参数 tăng lên đến 7B (từ 1,3B)
- 阶段 1 对齐) 图文对对从 72M 增加到90M
- 阶段 2 (统一训练) số liệu từ 26M tăng lên 72M.
- 阶段 3 新增 200k 条 hình ảnh tạo chỉ thị mẫu.

Kết quả là:Janus-Pro-7B trên MMMU tương đương với LLaVA (60.3 đối với khoảng 58), và trên GenEval vượt qua DALL-E 3(0.80 đối với 0.67);; một mô hình mở, trong hai hướng của khả năng thống nhất đều có sức cạnh tranh;;

### JanusFlow:整流流变体(JanusFlow  biến thể dòng chảy được chỉnh sửa)

JanusFlow(arXiv 2411.07975) sẽ thay thế VQ 生成路径 thành整流流(Triều chỉnh dòng chảy) tạo路径(连续)。 phân chia này đã trở thành một cách hiểu được SigLIP + dùng để tạo整流流──质量上限进一步提高──架构仍然是解编码器加共享主体──

### 共享主体的职责 (Tác vụ của cơ quan chung)

变换器主体处理统一序列, nhưng đối diện với hai loại phân bố nhập.

- 对于理解:接收 SigLIP 特征 + 文本词元 → 自回归地输出文本。
- 对于生成:接收文本词元 +(可选的图像 VQ 词元)→ 自归地输出图像 VQ 词元。

Mỗi khối của chủ thể đều không có mô hình đặc quyền trọng lượng. Nó là Quên hoặc Llama  nội bộ thường thấy văn bản biến đổi, thêm vào hai đầu vào thích ứng.

Ý nghĩa là, điều này có nghĩa là Janus-Pro  chủ thể có thể từ dự kiến đào tạo mô hình ngôn ngữ lớn (LLM) khởi tạo.

### 与 InternVL-U比较(So sánh với InternVL-U)

InternVL-U (第 12.10 课) là chương trình tiếp theo của năm 2026.

- Tự do của người dân
- 解编码器路由(SigLIP 输入,VQ + 扩散头输出)
- 统一的理解 + 生成 + 编辑。

InternVL-U sẽ đưa các lựa chọn cấu trúc của Janus-Pro vào một khuôn khổ lớn hơn.

### 局限(Cài hạn)

解编码器 tăng cường phức tạp cấu trúc. 需要训练两个分词器,维护两条输入路径,应对两组故障模式.

Đối với các sản phẩm không cần hiểu, khả năng của Janus-Pro vượt quá nhu cầu, nên chọn Stable Diffusion 3 / Flux 模型。

Đối với cả hai sản phẩm cần thiết, Janus-Pro hiện là một tài liệu tham khảo mở cấu trúc.

```figure
l5-janus-decouple
```

## 动手使用(Tận dụng nó)

`code/main.py`模拟 Janus-Pro 路由:

- 两个模拟编码器:类 SigLIP 编码器(生成 256 维语义向量) 和类 VQ 编码器(生成整数编码)
- Một tùy thuộc vào nhiệm vụ thẻ chọn bộ lập trình viên của lời khuyên từ đường bộ.
- Một chủ đề chung (được thay thế) bất kể từ từ từ từ nào, đều có thể xử lý chúng.
- Từ giai đoạn 1 (đối với) chuyển đổi đến giai đoạn 3 (đối với) chỉ định nhỏ调) của gia hạn quyền chọn lọc调度.

印 3 个示例的路由路径:图像问答、文生图(T2I) 图像编辑──

## 交付成果(Ship It)

本课产 出 `outputs/skill-decoupled-encoder-picker.md`❖ Đưa ra một mong muốn đồng thời đạt được chất lượng gần như tiền tuyến của sản phẩm với khả năng hiểu biết, nó sẽ chọn giữa Janus-Pro、JanusFlow và InternVL-U, và đưa ra các đề xuất quy mô dữ liệu cụ thể.

## 练习(Các bài tập)

1. Janus-Pro-7B trên GenEval lên vượt qua DALL-E 3  Giải thích tại sao một mô hình mở 7B có thể trong việc tạo ra tương đương với mô hình chuyên nghiệp phía trước, nhưng không thể trong việc hiểu được làm điều này 

2. 实现路由函数:给定提示词文本,将其分类为 `understand`Hoặc`generate`                                                                                                                                                                                                                                                              

3. JanusFlow sẽ thay đổi VQ 路径 thành toàn dòng.

4. Để xây dựng Janus-Pro, đề xuất nhiệm vụ thứ tư, bằng cách thêm một giải pháp để xử lý. Ví dụ: hình ảnh chia sẻ (DINO) 风格 (深度)  MiDaS 风格) 

5. 阅读 Janus-Pro 第 4.2 节 về nội dung mở rộng quy mô dữ liệu  So với Janus, giai đoạn dữ liệu nào đóng góp lớn nhất vào nâng cao chất lượng hình ảnh văn bản?

## 关键术语(Key Terms)

| 术语 | 常见说法 | 实际含义 |
|------|-----------------|------------------------|
| 解耦编码（Decoupled encoding） | “两个视觉编码器” | 每个方向使用独立的分词器或编码器：理解侧面向语义，生成侧面向重建 |
| 共享主体（Shared body） | “一个变换器” | 单个变换器处理任一编码器的输出；没有模态专属权重 |
| 用于理解的 SigLIP（SigLIP for understanding） | “语义特征” | CLIP 系列视觉塔，提供丰富的概念特征，但重建能力较弱 |
| 用于生成的 VQ（VQ for generation） | “重建编码” | 能清晰解码还原为像素的向量量化词元 |
| JanusFlow | “整流流变体” | 用连续流匹配生成头取代 VQ 的 Janus-Pro |
| 路由标签（Routing tag） | “任务标签” | 选择输入编码器的提示词标记（`<understand>` / `<generate>`） |

## 延伸阅读(Vì tiếp tục đọc)

- [Wu 等人：Janus（arXiv:2410.13848）](https://arxiv.org/abs/2410.13848)
- [Chen 等人：Janus-Pro（arXiv:2501.17811）](https://arxiv.org/abs/2501.17811)
- [Ma 等人：JanusFlow（arXiv:2411.07975）](https://arxiv.org/abs/2411.07975)
- [InternVL-U（arXiv:2603.09877）](https://arxiv.org/abs/2603.09877)
- [Dong 等人：DreamLLM（arXiv:2309.11499）](https://arxiv.org/abs/2309.11499)
