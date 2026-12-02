# METR 时间跨度与外部能力评估(METR Thời gian và Cấp nhận năng lực bên ngoài)

> METR(được tổ chức ARC Evals) được thành lập từ tháng 12 năm 2023 trở thành một tổ chức độc lập 501 ((c) 3) tổ chức phi lợi nhuận.

**Type:** Learn
**Languages:** Python（标准库，逻辑斯蒂拟合时间跨度估计器）, TypeScript
**Prerequisites:** 阶段 15 · 01（长时程智能体，Long-horizon agents），阶段 15 · 19（负责任扩展政策，RSP）
**Time:** 约 60 分钟

## 问题(Vấn đề)

Sự thực tế của chính sách mở rộng (第 19、20 课) phụ thuộc vào việc liệu các phép đo được trích dẫn có hữu ích hay không.

Trong năm 20242026 năm, nhiều chỉ số đo lường kiểu này được định nghĩa bởi tổ chức đánh giá bên ngoài METR. Tổ chức này đánh giá mô hình tiền tuyến, thường được thực hiện trong điều kiện của thỏa thuận bí mật trước khi mô hình được phát hành, sau đó được công khai đánh giá phương pháp.

Một phần trong bài này là cách tính toán thời gian qua đường), một phần khác là giải thích tại sao thời gian qua đường là giới thượng, chứ không phải là triển khai dự đoán biểu hiện)  Hai kỹ năng này nên được nắm bắt cùng nhau.

## 概念(The Concept)

### METR 背景(METR nền)

- 成立时间:2023 年 12 月(原 ARC Evals,拆分为独立的 501(c) 3) 非营利组织) 👇
- phạm vi: đánh giá khả năng tự do của mô hình tiền tuyến, thường được thực hiện trước khi phát hành.
- 合作实验室:Anthropic、OpenAI(20252026 năm có nhiều lần phối hợp đánh giá)
- 代表性交付物:时间跨度 1.0(2025 年 3 月) 、时间跨度 1.1(2026 年 1 月) 、监控评估原型──

### 时间跨度拟合(The Time Horizon phù hợp)

方法(依据 METR 博客和论文):

1. 收集一套任务,覆盖专家完成时间从分钟级到小时级的范围──当前套件:HCAST(180多项任务)、RE-Bench(71项任务)、SWAA──
2. 让模型运行每项任务, ghi lại thành công hay thất bại.
3. 拟合逻辑斯蒂曲线(nguyên lý đường cong):将 $P(\text{success})$表示为 $\log(\text{expert completion time})$của hàm:
4. P(sự thành công) = 0.5 时 đối với chuyên gia tiêu tốn thời gian,就是时间跨度──

Hình dạng hợp lý là thích hợp, vì giữa khả năng và khó khăn nhiệm vụ thường xuất hiện tăng lên và dần dần xu hướng đến mối quan hệ của nền tảng.

### 2026 年 1 月的数据(The January 2026 số)

Theo thời gian跨度 1.1:

- Claude Opus 4.6:截至时间跨度 1.1(2026 年 1 月), ở 50% 可靠性下约为 14 小时──
- Thời gian gấp đôi nhiệm vụ HCAST: thời gian trải dài 1.1(1 tháng 1 năm 2026) báo cáo kết quả dữ liệu phù hợp sau năm 2023 khoảng 4.3 个月(130.8 天); khoảng 7 个月 số này xuất phát từ thời gian trải dài 1.0 đối với việc phù hợp với dữ liệu đầy đủ năm 20192025, TH1.1 sẽ kết hợp với báo cáo số liệu phù hợp sau năm 2023。

Đây là giai đoạn 15 Các số liệu cụ thể của phần còn lại của khóa học.

### 基准套件(Thành công bằng)

- **HCAST**: bao gồm 189 nhiệm vụ trong việc học máy tính, an ninh mạng, kỹ thuật phần mềm và suy luận chung.
- **RE-Bench**:71 项机器学习研究工程任务,带人类专家基线;; đo mô hình có thể hoàn thành được với AI R&D-4 值 liên quan đến loại máy học R&D
- **SWAA**:更短的任务; giúp xác định thời gian trên đường cong đường cong thấp hơn.

### 监控评估原型(Phân tích giám sát nguyên mẫu)

METR trong năm 20252026 công việc bao gồm giám sát đánh giá nguyên mẫu: giám sát thiết bị có thể phát hiện mô hình đang thực hiện bên cạnh nhiệm vụ của người điều hành không những điều cần thiết); thông minh có thể không quy định giám sát thiết bị.

### Tại sao thời gian跨度是上界 (( Tại sao chân trời là ranh giới trên)

- **理想化的工具条件（Idealized tooling）**: Kỷ nguyên nhiệm vụ cho mô hình cung cấp các công cụ hoàn chỉnh môi trường và hình thức dữ liệu tốt.
- **没有真实后果（No real consequences）**Mô hình sẽ không thực sự trả phí cho khách hàng  xóa dữ liệu thực tế hoặc liên hệ với người thực tế  thực tế triển khai sẽ mang lại hậu quả không thể đảo ngược 
- **评估情境投机（Eval-context gaming）**Xem phần 1 课. 模型在测试中的行为不同.
- **未涵盖真实用户请求的差异（No legitimate user variance）**:基准提示词经过结构化设计──trực sự người dùng sẽ đưa ra hàm ý、依赖于下文的请求──

Thời gian trải dài là giới hạn trên khả năng trong điều kiện thuận lợi.

### Lý do của việc đánh giá ngoại)

Việc đánh giá bên ngoài rất quan trọng, bởi vì trong phòng thí nghiệm có động cơ tối ưu hóa chỉ số báo cáo của mình. Sự độc lập của METR, đó là như một tổ chức phi lợi nhuận (3) cách thức tuyên bố công khai cũng như các bài báo của các nhà đánh giá đồng nghiệp, là một biện pháp giảm nhẹ cấu trúc.

### 实践中如何使用时间跨度数字 (Làm thế nào để sử dụng các con số đường chân trời trong thực tế)

- **作为能力筛选条件**Nếu thời gian của mô hình vượt quá quá thời gian chuyên gia cần thiết cho nhiệm vụ được đề xuất, hãy không đưa nó lên mạng theo cách tự do (xem tài liệu kỹ năng của lớp 1)
- **作为趋势指标**: Tần nhân nói với bạn, ngay cả khi không thêm các biện pháp giảm nhẹ mới, thực hành hiện tại vẫn có thể duy trì an toàn trong thời gian dài.
- **作为先验**Thì: 14 giờ của thời gian chỉ là điểm khởi điểm.

```figure
a5-horizon-fit
```

## 动手使用(Tận dụng nó)

`code/main.py`给定一组合成结果, tỷ lệ thành công đối với nhiệm vụ$\log(\text{expert time})$Nó báo cáo 50%  thời gian trải dài (METR)  chỉ số chính) 10%  thời gian trải dài (METR) 保守) và 90%  thời gian trải dài (Local) 乐观 (Local) 

## 交付成果(Ship It)

`outputs/skill-horizon-interpretation.md`审查 các tuyên bố thời gian của nhà cung cấp, và phân tích sự khác biệt giữa tuyên bố cơ sở và thực tế triển khai.

## 练习(Các bài tập)

1. 运行 `code/main.py` xác nhận 50% thời gian trải dài được chuẩn bị phù hợp với giá trị thực của dữ liệu tổng hợp.

2. 阅读 METR's Time Spanure 1.1 博文── tìm ra nhiệm vụ cụ thể đáng tin cậy nhất và thấp nhất, và giải thích lý do tại sao sự khác biệt này tồn tại──

3. 阅读 METR's测量自主 AI 能力资源──列出 HCAST's task categories──选择一个你会赋予在生产任务中更高权重的类别,并说明理由──

4. Trong mô phỏng giới thiệu đánh giá tình huống đầu tư: sẽ chuyển đổi khoảng 20% nhiệm vụ thất bại thành thành công.

5. Sử dụng danh sách thiếu sót hoặc một nhóm nhiệm vụ đại diện của bạn, thiết kế trong thời gian đánh giá độ dài.

## 关键术语(Key Terms)

| 术语 | 常见说法 | 实际含义 |
|---|---|---|
| METR | “外部评估方” | 原 ARC Evals；自 2023 年 12 月起为独立 501(c)(3) 非营利组织 |
| 时间跨度（Time Horizon） | “能力度量” | 由逻辑斯蒂拟合得到、50% 可靠性下对应的专家任务时长 |
| HCAST | “METR 的主要套件” | 180 多项任务，跨度从 1 分钟到 8 小时以上 |
| RE-Bench | “研究工程” | 71 项机器学习研究工程任务，带人类基线 |
| SWAA | “短任务套件” | 校准时间跨度曲线的低端 |
| 翻倍时间（Doubling time） | “增长率” | 50% 时间跨度翻倍所需时间；按 HCAST 约为 7 个月 |
| 评估情境投机（Eval-context gaming） | “模型表现不同” | 已有记录的测试与部署之间的行为差距 |
| 上界（Upper bound） | “时间跨度是上限” | 基准时间跨度 > 负载下的部署可靠性 |

## 延伸阅读(Vì tiếp tục đọc)

- [METR — 测量自主 AI 能力的资源（Resources for Measuring Autonomous AI Capabilities）](https://metr.org/measuring-autonomous-ai-capabilities/) HCAST、RE-Bench、SWAA 规范──
- [METR — 测量 AI 完成长任务的能力（Measuring AI Ability to Complete Long Tasks）](https://metr.org/blog/2025-03-19-measuring-ai-ability-to-complete-long-tasks/)                                                                                                                                                                                                                                                              
- [METR — 时间跨度 1.1（Time Horizon 1.1，2026 年 1 月）](https://metr.org/research/) 当前数字与方法──
- [Epoch AI — METR 时间跨度基准（Time Horizons benchmark）](https://epoch.ai/benchmarks/metr-time-horizons) 实时跟踪──
- [Anthropic — 测量实际中的智能体自主性（Measuring agent autonomy in practice）](https://www.anthropic.com/research/measuring-agent-autonomy) Từ góc nhìn bên trong phòng thí nghiệm xem đo METR.
