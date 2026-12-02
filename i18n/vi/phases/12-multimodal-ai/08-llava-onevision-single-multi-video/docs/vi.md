# LLaVA-OneVision: một mô hình xử lý đơn图、多图与视频(LLaVA-OneVision: Một hình ảnh, nhiều hình ảnh, video trong một mô hình)

> LLaVA-OneVision (Li 等人,2024 tháng 8), trước khi mở VLM thế giới có hệ thống phân loại độc lập với nhau: xử lý mô hình đơn LLaVA-1.5, Mantis、VILA, mô hình nhiều mô hình, cũng như Video-LLaVA、Video-LLaMA, mô hình video等. Mỗi mô hình vượt qua các điểm chuẩn của riêng mình, nhưng không thể vượt qua các cảnh khác. LLaVA-OneVision 主张, thông qua tập hợp các chương trình đào tạo (Curriculum), có thể khiến một mô hình dẫn đầu trong ba trường hợp; tác dụng chuyển giao nhiệm vụ hiện nay, bao gồm chuyển giao kỹ năng đơn đến video, thậm chí tốt hơn tổng hợp của mô hình chuyên dụng.

**Type:** Build
**Languages:** Python, TypeScript（标准库，词元预算求解器 + 课程规划器）
**Prerequisites:** 阶段 12 · 05（LLaVA）、阶段 12 · 06（任意分辨率）
**Time:** ~180 分钟

## Học tập mục tiêu (Sự học tập mục tiêu)

- 设计 trong đơn hình, nhiều hình ảnh và video đầu vào giữ cân bằng giữa thị giác từ ngân sách.
- 安排 từ đơn图向视频迁移技能的训练课程, tránh thảm họa 遗忘 (đáng quên thảm họa)
- 解释 tại sao mô hình thống nhất của các số lượng tương tự tốt hơn mô hình chuyên dụng khi quy trình giảng dạy đúng.
- Nói ra LLaVA-OneVision  báo cáo có 3 xu hướng:多摄像头推理、标记集提示(Set-of-mark prompting)、iPhone 截图智能体──

## 问题(Vấn đề)

单图、多图和视频分别提出不同的要求对模型而言.

单图需要高分辨率词元 (AnyRes,约 2880个视觉词元), để nhận ra OCR 和细节──

Nhiều hình ảnh cần một số hình ảnh độ phân giải trung bình (khoảng 576 từ), để đưa ra các ý tưởng qua hình ảnh.

视频需要许多低分辨率(池化后每约196 词元), để nắm bắt thời gian động thái──每样本预算:8-32 ,每 196 词元,总计 1600-6200 词元──

Khi tập mô hình độc lập, bạn có thể chọn một ngân sách.

OneVision 之前,默认答案是训练一个场景,忽略其他场景──Video-LLaVA 通过额外训练阶段为图像模型补充视频能力──LLaVA-Next 通过分块加入多图支持──没有任何能妥善处理全部三种场景──

## 概念(The Concept)

### OneVision 词元预算(Budget mã thông báo OneVision)

LLaVA-OneVision không cố định một số từ cụ thể, mà cân bằng số từ hình ảnh lớn nhất của mỗi mẫu, khiến ba cảnh nằm trong cùng một khu vực khoảng 6.000 đến 9.000 từ và sử dụng phân phối khác nhau theo cảnh:

- 单图:AnyRes-Max-9( tối đa 9 个块加 1 个基础视图), mỗi 384x384 视图经 SigLIP SO400M 产生 729 个词元──上限:729 * (1 + 9) = 7290 个词元──
- 多图: mỗi张图像分辨率为 384(不分块),不池化,729 词元──最多 12 张图像 → 8748 词元──
- 视频: tối đa 32 , độ phân giải 384, sử dụng 2x2 双线性池化 → 每 196 词元──总计:32 * 196 = 6272 词元──

Phân bố này sẽ giữ lượng tổng lớn nhất ở cùng một cấp độ, tránh một tình huống nào đó chủ yếu trên các kịch bản hoặc thang độ.`code/main.py`规划器 sử dụng ngân sách giáo dục nhỏ hơn 4096 để thể hiện cùng một logic cân bằng.

### 三阶段课程 (Mục trình giảng dạy 3 giai đoạn)

LLaVA-OneVision 分三阶段训练:

1. 单图监督微调(SFT,SI 阶段)  Tất cả dữ liệu là đơn图加文本, trong độ phân giải cao AnyRes 输入上训练,教授感知、OCR 和细粒度理解──使用 LLaVA-NeXT 数据及 OneVision 专用单图数据──
2. OneVision SFT(OV 阶段) ――混合单图 + 多图 + 视频(均采样), theo统一词元预算训练,教会模型处理异构批次形状──不重置权重,从SI 阶段继续──
3. 任务迁移 (Task transfer,TT 阶段)  tiếp tục sử dụng mục tiêu nhiệm vụ tập hợp, thường tùy thuộc vào sản phẩm và trọng lượng phụ của bản vẽ hoặc video  thuộc vào các bộ phận nhỏ có thể lựa chọn 

关键 là trình tự của khóa học. Ngay cả khi dữ liệu giống nhau, hình ảnh cũng không giống như hình ảnh.

### Tại sao chương trình giảng dạy tập luyện hiệu quả (Why curriculum works)

单图训练建立感觉基础;图像块词元携带细粒度视觉特征;LLM学习将其与文本整合;多图和视频引入结构挑战; chẳng hạn như 哪张图是哪张、什么先发生;没有扎实感觉基础,这些很难学会;

Nếu tất cả các trường hợp cùng nhau từ 0 đào tạo, mô hình sẽ không phù hợp trên cảm giác, trong cấu trúc quá phù hợp với nhiều hình ảnh / dữ liệu video. Kết quả là mô hình theo mô hình tính toán qua hình ảnh, nhưng sự hiểu biết về hình ảnh là yếu.

 trình tự của chương trình để mô hình trước tiên có được khả năng cảm nhận từ giai đoạn SI, sau đó từ giai đoạn OV có được khả năng kết hợp với thời gian, đồng thời giữ lại hai thứ.

### 跨场景涌现技能(Khả năng giao diện kịch bản mới nổi)

LLaVA-OneVision 论文报告三项涌现能力:

1. Nhiều hình ảnh tư vấn. Trong khi tập luyện, sử dụng nhiều hình ảnh và video; trong khi tập luyện, cần hiểu nhiều hình ảnh lái xe.
2. 标记集提示──用户使用编号标记图中对象,模型推理标记3 相对标记7 正在做什么──训练中既没有标记也没有标记,而是通过空间依据关联与多图引用的组合学会──
3. iPhone 截图智能体──用户提供 iPhone 屏幕截图,要求规划下一次点击──模型训练过 UI 截图、用户工作流视频和多图前后对照,因此泛化为智能体用途──

Những điều này không phải là một nhiệm vụ được đào tạo trực tiếp, mà xuất hiện từ cấu trúc kết hợp của chương trình.

### 视觉词元池化(Visual-token pooling)

词元预算要求池化.OneVision 在二维图像块网格上使用双线性插值.Bilinar interpolation.24x24 = 576 个图像块变成12x12 = 144 倍因子.

Mỗi trường hợp của trường hợp là siêu参数 (Hyperparameter) ⋅更少池化 = 更多词元 = 更丰富表示;更多池化 = 更少词元 = 能放入更多/图像。

### LLaVA-OneVision-1.5

LLaVA-OneVision-1.5 (ArXiv 2509.23661) được mở rộng hoàn toàn trong các tập huấn dữ liệu, trọng lượng và mã hóa mô hình. Nó đã bù đắp khoảng cách với mô hình độc quyền trên một số chuẩn mực, và cho phép nhiều người hơn sử dụng chương trình.

### Đối với Qwen2.5-VL đối với Qwen2.5-VL

Qwen2.5-VL(第 12.09 课) chọn khác nhau. Nó sử dụng M-RoPE 和动态 FPS, thay thế được định lượng.

```figure
l5-onevision-budget
```

## 实际应用( Sử dụng nó)

`code/main.py`Đối với OneVision VLM 规划课程与预算―― cho mỗi mẫu từ từ ngân sách và mục tiêu khung cảnh tập hợp (ví dụ: 40% 单图,30% 多图,30% 视频), nó sẽ:

- Đối với mỗi trường hợp phân phối phân giải, các yếu tố và số lượng.
-  kiểm tra mọi trường hợp đều có thể đưa vào ngân sách chung.
- 报告预期词元数、LLM 浮点运算量(FLOPs), cũng như những tình huống词元不足.
- 打印逐阶段训练调度──

Sử dụng nó để lập kế hoạch OneVision 微调, hoặc kiểm tra chi phí yêu cầu cá nhân của VLM 部署 có hợp lý không.

## 交付成果(Ship It)

本课交付 `outputs/skill-onevision-budget-planner.md` Đưa ra mục tiêu phân phối nhiệm vụ và mỗi mẫu ngân sách, nó phát ra bất kỳ yếu tố nào, từng phần, số lượng video và trọng lượng giai đoạn khóa học.

## 练习(Các bài tập)

1. 产品支持 80% 单图、10% 多图(2-4 张图像) 、10% 视频(8-16 ) 。 thiết kế từ元预算──不做重度多图处理节省出的额外预算, nên đặt ở đâu?

2. LLaVA-OneVision 第 4.3 节(涌现能力)                                                                                                                                                                                                                                                       

3. 交换课程顺序:先多图,再单图,最后视频──预测哪些基准会下降,以及原因──

4. 论文报告的视频基准训练每样只用8. . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . .

5. Để phân tích hình ảnh 24x24 khối hai đường đến 12x12, mỗi chiều kích được giảm 2 lần, do đó số lượng từ giảm xuống còn một phần tư.

## 关键术语(Key Terms)

| 术语（Term） | 常见说法 | 准确含义 |
|------|-----------------|------------------------|
| OneVision 场景（OneVision scenario） | “单图、多图或视频” | 统一 VLM 处理的三种输入形状之一；跨场景保持预算平衡 |
| 词元预算（Token budget） | “每样本多少词元” | LLM 在每个训练/推理样本中看到的视觉词元总数，LLaVA-OneVision 中上限约为 6k 到 9k |
| 课程（Curriculum） | “训练顺序” | 为涌现迁移而选择的阶段顺序：单图 → 多图 → 视频 |
| 双线性池化（Bilinear pooling） | “缩减词元” | 对二维图像块网格应用双线性插值，在保留局部性的同时减少词元数 |
| 涌现技能（Emergent skill） | “没训练过，仍能做到” | 由于课程组合而在推理时出现、没有匹配训练数据的能力 |
| AnyRes-k | “k 图块设置” | k 个固定分辨率子图块加一张缩略图，典型 $k \in \lbrace 4, 9 \rbrace$ |
| 任务迁移（Task transfer） | “跨场景泛化” | 通过共享骨干网络，将单图学到的技能应用于视频，反之亦然 |

## 延伸阅读(Vì tiếp tục đọc)

- [Li 等人：LLaVA-OneVision（arXiv:2408.03326）](https://arxiv.org/abs/2408.03326)
- [LLaVA-OneVision-1.5：完全开放框架（Fully Open Framework）（arXiv:2509.23661）](https://arxiv.org/abs/2509.23661)
- [Lin 等人：Video-LLaVA（arXiv:2311.10122）](https://arxiv.org/abs/2311.10122)
- [Lin 等人：VILA（arXiv:2312.07533）](https://arxiv.org/abs/2312.07533)
- [Wang 等人：Qwen2-VL（arXiv:2409.12191）](https://arxiv.org/abs/2409.12191)
