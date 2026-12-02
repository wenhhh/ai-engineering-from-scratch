# 水印(Tài đánh dấu nước)  SynthID、Signature ổn định、C2PA

> 三种技术构成 2026 năm AI tạo ra hệ thống truy cập nguồn gốc nội dung. SYNTHID(Google DeepMind) vào tháng 8 năm 2023 ra mắt hình ảnh thủy印, tháng 5 năm 2024 mở rộng sang văn bản và video(Gemini + Veo), tháng 10 năm 2024 thông qua Responsible GenAI Toolkit  mở nguồn văn bản thủy印, và vào tháng 11 năm 2025 ra mắt Gemini 3 Pro  thống nhất kiểm tra đa phương tiện truyền thông. Trong tháng 11 năm 2025 Gemini 3 Pro ra mắt một bộ kiểm tra dữ liệu thông tin liên tục. Trong tháng 2 năm 2024, hình ảnh và video thủy印 có thể chịu được sự suy giảm, cắt ảnh, cắt ảnh,  và tỷ lệ học biến đổi. Trong năm 2024, ICCV 2023, ICCV 230, Xiv 230, nhưng thông tin thông tin được lưu giữ trong nước, mỗi nguồn thông tin đều có chứa 10% các nguồn dữ liệu được cắt cắt, được phân tích dữ liệu được phân tích, được phân tích, được phân tích, được phân tích, được phân tích, được phân tích, được phân tích, được phân tích, được phân tích, được phân tích, được phân tích, được phân tích, được phân tích, được phân tích, được phân tích, được phân tích, được phân tích, được phân tích, được phân tích, được phân tích, được phân tích, được phân tích, và được phân tích.

**Type:** Build
**Languages:** Python, TypeScript (stdlib, token-watermark embed + detect)
**Prerequisites:** 阶段 10 · 04（采样（sampling））、阶段 01 · 09（信息论（information theory））
**Time:** ~75 分钟

## Học tập mục tiêu (Sự học tập mục tiêu)

- Nói chi tiết từ:                                                                                                                                                                                                                                                             
- Nói rõ Đơn vị ký kết ổn định, cũng như tấn công vào năm 2024 để loại bỏ nó.
- 陈述作用 C2PA,以及为什么它与水印互补.
- Nói rõ những giới hạn quan trọng: tín hiệu phụ thuộc vào mô hình, đối diện với sự cố trong thời gian viết lại, cũng như giữ cho các cuộc tấn công ngữ nghĩa.

## 问题(Vấn đề)

20232024 năm, giả mạo sâu (deepfakes) với AI tạo nội dung vào tình hình chính trị và tiêu dùng quy mô lớn.

## 核心概念 (Phái niệm)

### 文本水印(Tài liệu đánh dấu nước,SynthID-text 风格)

Kirchenbauer 等人 đã đề xuất vào năm 2023 một cơ chế được Google đưa vào sản xuất như sau:

1. Trong mỗi bước giải mã, đối với các từ trước K 个 được thực hiện, sẽ biểu hiện giả theo thời gian phân chia thành 绿色和红色集合.
2. Đối với các logic của tập hợp màu xanh lá cây cộng với δ, tạo ra các mẫu hướng về tập hợp màu xanh lá cây.
3. Số lượng từ xanh trong văn bản được tạo ra sẽ cao hơn dự kiến trong bất kỳ trường hợp nào.

检测时,重新对每前进行哈希,统计生成文本中的绿色词元,并计算 z 分数(Z-Score) ――有水印文本的 z 分数 >0,人类文本则 ~0──

Bản chất bao gồm:
- Người đọc khó nhận ra, vì δ 足够小, chất lượng mất mát rất nhẹ.
- 掌握词表划分函数即可检测──
- 无法抵抗改写: 重写文本会破坏信号──

SynthID-text 于 2024 年 10 月通过 Google's Responsible GenAI Toolkit 开源──

### Đăng ký ổn định (图像)

Bài luận của Fernandez và người khác ICCV 2023 论文 thông qua điều chỉnh nhỏ các hình ảnh tiềm ẩn, để mỗi bức ảnh được tạo ra đều được nhúng trong các biểu hiện tiềm ẩn.

Stable Signature of May 2024 RarXiv:2405.07145) cho thấy: bộ điều chỉnh nhỏ có thể giữ lại chất lượng hình ảnh đồng thời di chuyển nước điền.

### SynthID 统一检测器(2025 年 11 月)(SynthID Unified Detector)

Với Gemini 3 Pro, một bộ kiểm tra đa phương tiện được tung ra, thông qua một API 读取文本、图像、音频和视频中的 SynthID 信号, thống nhất công cụ truy xuất nguồn gốc của Google.

### C2PA

内容来源与真实性联盟 (Coalition for Content Provenance and Authenticity) đã thiết lập thông qua mã hóa học ký hiệu, có thể hiển thị 变化的元数据标准, xem C2PA 2.2 说明文档(2025);; C2PA 清单(Manifest) ghi chép nguồn gốc tuyên bố, bao gồm ai tạo,何时创建以及经历了什么变化,并使用创始人的密钥签名;;

Nó có chứa:
- Các dữ liệu có thể được cất, nhưng nước ấn không dễ dàng được cất.
- Nội dung dữ liệu có thể chứa chuỗi nguồn đầy đủ;
- C2PA phụ thuộc vào nền tảng sử dụng; 水印会自动嵌入.

Google trong Tìm kiếm, quảng cáo và về hình ảnh này

### 局限(Cài hạn)

- **依赖特定模型（Model-Specific）。**SynthID để kích hoạt mô hình SynthID tạo nội dung thêm nước印. Không kích hoạt mô hình SynthID tạo nội dung sẽ không có nước印, do đó không có tín hiệu SynthID không phải là chứng minh nội dung thực.
- **改写（Paraphrase）。**文本水印不能在保持语义的改写后保留──
- **变换攻击（Transformation Attacks）。**ArXiv:2508.20228(2025) đã thể hiện giữ các cuộc tấn công ngữ nghĩa, có thể phá hủy văn bản và nhiều hình ảnh nước印。
- **微调移除（Fine-Tune Removal）。**Theo Signature ổn định không ổn định, các điều chỉnh nhỏ sau khi tạo có thể di chuyển vào dấu ấn nước.

### 欧盟人工智能法案第 50 条(EU AI Act Điều 50)

AI 生成内容标记的透明度守则(Transparency Code) được công bố vào tháng 12 năm 2025; bản thảo thứ hai được công bố vào tháng 3 năm 2026; theo[欧盟委员会状态页面](https://digital-strategy.ec.europa.eu/en/policies/code-practice-ai-generated-content), dự kiến vào tháng 6 năm 2026 ⋅ định稿 ⋅截至 2026 ⋅ 4月, ⋅ định luật vẫn là bản thảo, thời gian biểu có thể thay đổi ⋅ yêu cầu phải áp dụng các biện pháp kỹ thuật trên ⋅ quy định cấp độ ⋅ nội dung giả mạo sâu sắc phải được đánh dấu ⋅

### Trong giai đoạn 18 , nơi này phù hợp với giai đoạn 18 .

Chương 2223 课讨论模型输出, bao gồm dữ liệu cá nhân và nguồn tín hiệu.

```figure
an-watermark-greenlist
```

## 动手使用(Tận dụng nó)

`code/main.py`构建一个玩具文本水印──词元是整数 0.N-1;带水印的采样偏向哈希定义的绿色集合──检测器计算绿色词元的 z 分数── bạn có thể quan sát 1000 词元生成文本的检测情况,查看改写如何破坏信号,并测量人类文本的误报率──

## 交付成果(Ship It)

本课产 出 `outputs/skill-provenance-audit.md` Đưa ra tuyên bố về nguồn gốc có thể truy xuất được, nó sẽ kiểm tra cơ chế ký kết của C2PA, cũng như các mô hình khác nhau.

## 练习(Các bài tập)

1. 运行 `code/main.py`◊ báo cáo mang dòng nước ấn 1000 từ tạo văn bản và văn bản viết của con người, và xác định tỷ lệ sai lệ 95% 置信值以下──

2. 实现 một kiểu viết lại, sẽ thay đổi 30% từ thành từ đồng nghĩa, sau đó tái đo z 分数──

3. 阅读 Kirchenbauer 等人 2023 论文第 6节中关于鲁棒性内容──为什么改写会使文本水印失效,而图像水印能经剪?

4. 设计一个采用SynthID-text + C2PA 元数据的部署――描述消费者看到的来源链,并分别指出每个组件的失效模式――

5. 2024  Kết quả của SIGNATURE STABLE 并不稳定 cho thấy, Micro调会移除图像水印―― thiết kế một cách hạn chế việc triển khai các biện pháp kiểm soát tấn công, ví dụ yêu cầu các điểm kiểm tra Micro调 đăng ký xuất bản――

## 关键术语(Key Terms)

| 术语 | 常见说法 | 实际含义 |
|------|-----------------|------------------------|
| SynthID | “Google 的水印” | 跨模态来源信号，覆盖文本、图像、音频和视频 |
| 词元水印（Token Watermark） | “Kirchenbauer 式” | 通过有偏采样嵌入的文本水印，可用绿色词元 z 分数检测 |
| Stable Signature | “图像水印” | 通过微调解码器嵌入的水印，发表于 ICCV 2023 |
| C2PA | “元数据标准” | 采用密码学签名、能够显露篡改的来源元数据 |
| 改写鲁棒性（Paraphrase Robustness） | “换种说法会不会破坏它” | 文本水印的一项性质，目前仍有限 |
| 微调移除（Fine-Tune Removal） | “对抗性去水印” | 通过微调解码器移除图像水印的攻击 |
| 跨模态检测器（Cross-Modal Detector） | “统一 SynthID” | 2025 年 11 月推出的跨模态统一 API |

## 延伸阅读(Vì tiếp tục đọc)

- [Kirchenbauer 等 —《大语言模型的水印》（ICML 2023，arXiv:2301.10226）](https://arxiv.org/abs/2301.10226) 词元水印机
- [Fernandez 等 — Stable Signature（ICCV 2023，arXiv:2303.15435）](https://arxiv.org/abs/2303.15435) 图像水印论文
- [《Stable Signature 并不稳定》（arXiv:2405.07145）](https://arxiv.org/abs/2405.07145) 移除 tấn công
- [Google DeepMind — SynthID](https://deepmind.google/models/synthid/) 跨模态水印
- [C2PA 2.2 说明文档（2025）](https://c2pa.org/specifications/specifications/2.2/explainer/Explainer.html) 元数据标准
