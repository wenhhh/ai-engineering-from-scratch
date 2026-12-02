# 前沿安全框架 (Các khung an toàn biên giới)

> Các cơ sở thí nghiệm chính ba xác định cách quản lý năng lực tiên phong của ngành công nghiệp vào năm 2026: Chính sách mở rộng trách nhiệm về trách nhiệm của ngành công nghiệp. Chính sách quy mô có trách nhiệm, RSP) v3.0 (từ 2 tháng 2 năm 2026) đề cập đến các cấp độ an toàn sinh học, giới thiệu các cấp độ an toàn AI (từ mức độ an toàn AI, ASL-1 đến ASL-5+); mô hình có năng lực liên quan đến hóa học, sinh học, phóng xạ và hạt nhân (CBRN) được nhắm đến, ASL-3 vào tháng 5 năm 2025: OpenAI                                                                                                                                                                                          

**Type:** Learn
**Languages:** Python, TypeScript
**Prerequisites:** 阶段 18 · 17（WMDP）、阶段 18 · 07-09（欺骗相关失效（deception failures））
**Time:** ~75 分钟

## Học tập mục tiêu (Sự học tập mục tiêu)

- Giải thích cấu trúc phân cấp ASL của Anthropic, và những gì đã gây ra ASL-3:
- 列出 OpenAI准备度框架v2 đối với năm tiêu chuẩn quy định khả năng theo dõi
- Giải thích khả năng quan trọng của DeepMind về cấu trúc cấp và điều khiển có hại CCL
- 解释 điều khoản điều chỉnh đối thủ cạnh tranh, và tại sao chúng ảnh hưởng đến động thái cạnh tranh.
- 定义安全论证(Safety Case),并说明其三支柱结构: giám sát、不可解性和能力缺失──

## 问题(Vấn đề)

Chương 717                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                          
- 定义 khi nào cần phải thực hiện các biện pháp phòng ngừa mới.
- 定义 trong việc mở rộng quy mô trước khi phải được tiến hành đánh giá.
- Nói rõ sự an toàn nên là gì.
- 处理竞争动态问题: Nếu đối thủ cạnh tranh phát hành mô hình mà không có biện pháp phòng thủ, bạn nên làm gì?

Ba khung này trong năm 2025-2026 đại diện cho mức phát triển hiện tại. Chúng không hoàn thiện, vẫn đang phát triển, nhưng đã đủ phù hợp giữa các phòng thí nghiệm, đến mức các vấn đề quản lý hiện nay đã chuyển từ liệu có một khung nào đó  hướng  liệu các khung này có đủ .

## 核心概念 (Phái niệm)

### Anthropic负责任扩展政策v3.0(2026 年 2 月)(Anthropic Responsible Scaling Policy v3.0)

ASL 结构:
- ASL-1: không phải mô hình phía trước, bị phân loại vào đường gốc của mô hình phía trước.
- ASL-2: 当前前前沿模型基线, áp dụng các biện pháp phòng ngừa thường xuyên Bộ Bộ
- ASL-3: Kênh nguy cơ lạm dụng thảm họa rõ ràng cao hơn, có khả năng liên quan đến CBRN.
- ASL-4: vượt qua AI R&D-2  giá trị, mô hình có thể tự động hoàn thành vào lớp nghiên cứu AI.
- ASL-5+: Có khả năng phát triển AI cao, mô hình có thể tăng tốc đáng kể và hiệu quả mở rộng quy mô.

Nội dung mới của v3.0:
- 前沿安全路线图 (Broadmaps for Border Safety Roadmaps), được xóa thành hình thức công khai.
- 风险报告 (风险报告) (Risk Reports), được phát hành hàng quý, một phần trong đó được kiểm tra bên ngoài.
- AI 研发 được phân chia thành AI R&D-2 và AI R&D-4──
- Một khi vượt qua AI R&D-4, bạn phải đưa ra chứng cứ an toàn xác nhận, nhận dạng mô hình theo đuổi những mục tiêu không phù hợp.

### OpenAI准备度框架v2(2025 年 4 月 15 日)

Năm tiêu chuẩn về khả năng theo dõi:
- **可信性（Plausible）。**Có mô hình đe dọa hợp lý.
- **可测量性（Measurable）。**能够进行实证评估――
- **严重性（Severe）。**Ưu điểm thương tích rất lớn.
- **全新性（Net-New）。**Không có nguy cơ tăng cường quy mô.
- **瞬时性或不可补救性（Instantaneous-or-Irremediable）。**nghỏng xảy ra nhanh chóng, hoặc không thể loại bỏ.

 Khả năng đáp ứng tất cả năm tiêu chuẩn sẽ được theo dõi, các năng lực khác sẽ không.

Các cấu trúc khác của PF v2:
- 将能力报告 (Capacity Report,模型能做什么) 和防护措施报告 (Safeguards Report, có những biện pháp kiểm soát nào) 分开──
- 由安全咨询组(Safety Advisory Group)审查。
- Được phê duyệt bởi lãnh đạo, giám sát của Ủy ban An ninh và An ninh.
- 调整条款: Nếu một phòng thí nghiệm khác phát hành mô hình trong trường hợp không có biện pháp phòng ngừa tương tự, OpenAI có thể giảm yêu cầu

### DeepMind前沿安全框架v3.0(2025 年 9 月)(DeepMind Frontier Safety Framework v3.0)

按领域设置的关键能力等级 (CCL) bao gồm:
- 生物武器能力提升 (Tăng cường năng lực vũ khí sinh học)
- 网络能力提升(Tăng cường mạng)
- 机器学习研发加速 (ML R&D Acceleration)
- Có tác dụng gây rối (Harmful Manipulation, v3.0 新增): mô hình có thể thay đổi thực chất niềm tin hoặc hành vi của người trong tình huống cao风险

V2.0(2025 年 2 月) gia nhập lừa đảo đối với齐(Deceptive Alignment) một phần,并为机器学习研发CCL 设置更高的安全等级──

### 跨实验室的一致性(Tương ứng giữa các phòng thí nghiệm)

- Antropic 使用能力值 Capacity Thresholds)
- DeepMind 使用关键能力等级(Cấp độ khả năng quan trọng) ──
- OpenAI 使用高能力值(Tỉ lệ Capacity cao)。

Các ngành không có thuật ngữ thống nhất, nhưng cấu trúc phù hợp: ba khung lớn từng định nghĩa phân loại năng lực giá trị,并 công khai đánh giá tiêu chuẩn. Từ năm 2025, ba trong số đó bao gồm đối thủ cạnh tranh điều chỉnh các quy định.

### 安全论证(Các trường hợp an toàn)

Thảo luận an toàn là một thảo luận văn bản, giải thích rằng trong trường hợp xấu nhất, một số triển khai vẫn có tính an toàn chấp nhận được.

- **监控（Monitoring）。**Nếu có hành vi xấu xảy ra, chúng ta có thể kiểm tra được không?
- **不可解读性（Illegibility）。**模型 có thiếu khả năng thực hiện kế hoạch liên tục để gây tổn thương?
- **能力缺失（Incapability）。**模型 có không có khả năng gây ra những tổn thương được thảo luận?

Các bài luận về an ninh khác nhau đối với các trụ cột khác nhau. Đối với bài luận CBRN của ASL-3, mục tiêu chính là thiếu khả năng thực hiện thông qua việc quên máy. Đối với lừa đảo, mục tiêu là giám sát và không thể giải thích. Đối với nâng cao khả năng mạng, ba trụ cột đều liên quan.

### 竞争动态问题(Vấn đề Dinamika chủng tộc)

Ứng dụng điều chỉnh đối thủ cạnh tranh có tranh cãi. Các nhà phê bình cho rằng, chúng sẽ gây ra sự cạnh tranh sâu sắc: nếu ba phòng thí nghiệm đều chuyển sang phía đối thủ cạnh tranh theo cách giảm yêu cầu, cân bằng sẽ chuyển sang phía sau.

AISI UK, CAISI USA và EU AI Office (第 24 课) là một cơ quan quản lý bên ngoài đối phó.

### Trong giai đoạn 18 , nơi này phù hợp với giai đoạn 18 .

Chương 1718: Học tập về phân tích lừa đảo và nhóm đỏ tăng cường các cấp đo lường và quản lý. Chương 1924: Học tập bao gồm lợi ích, sự phân biệt, sự riêng tư, nước và cấu trúc quản lý. Chương 28: Học tập sinh thái sẽ thực hiện các đánh giá này, bao gồm MATS, Redwood, Apollo và METR.

```figure
al-asl-ladder
```

## 动手使用(Tận dụng nó)

本课没有代码──阅读三个来源:RSP v3.0、PF v2 和 FSF v3.0── sẽ phân loại cấu trúc của các phòng thí nghiệm được phân loại, và phân biệt tìm ra một phòng thí nghiệm được xác định và các phòng thí nghiệm khác không có giá trị được xác định.

## 交付成果(Ship It)

本课产 出 `outputs/skill-framework-diff.md` Được cung cấp khung hoặc thông báo phát hành, nó sẽ xác định giá trị  cần thiết đánh giá và cấu trúc chứng minh an ninh so với RSP v3.0  PF v2  FSF v3.0 so sánh, và đánh dấu sự khác biệt giữa các phòng thí nghiệm 

## 练习(Các bài tập)

1. 阅读 RSP v3.0、PF v2 和 FSF v3.0──制作一张表,汇总各实验室的 CBRN 值、AI 研发 值以及部署前必须进行的评估──

2. Ba khung từ năm 2025 bắt đầu bao gồm các đối thủ cạnh tranh điều chỉnh điều khoản.

3. Đối với quá trình R&D-4 của nhân loại AI  giá trị của mô hình thiết kế an toàn luận chứng.

4. FSF v3.0 của DeepMind giới thiệu các hoạt động có hại của CCL.

5. 阅读 METR's 前沿 AI安全政策的共同要素(2025年)  Đặt ra danh sách ba xu hướng rõ ràng nhất giữa các phòng thí nghiệm, cũng như hai sự khác biệt lớn nhất.

## 关键术语(Key Terms)

| 术语 | 常见说法 | 实际含义 |
|------|-----------------|------------------------|
| RSP | “Anthropic 的框架” | 负责任扩展政策（Responsible Scaling Policy）；包含 ASL 分级；v3.0 发布于 2026 年 2 月 |
| PF | “OpenAI 的框架” | 准备度框架（Preparedness Framework）；包含五项标准；v2 发布于 2025 年 4 月 |
| FSF | “DeepMind 的框架” | 前沿安全框架（Frontier Safety Framework）；包含 CCL；v3.0 发布于 2025 年 9 月 |
| ASL-3 | “类似生物安全等级 3” | Anthropic 为 CBRN 相关能力设置的等级，于 2025 年 5 月启用 |
| CCL | “关键能力等级” | DeepMind 按领域设置的阈值概念 |
| 安全论证（Safety Case） | “正式论证” | 说明在最坏情况的 U 下，部署仍具有可接受安全性的书面论证 |
| 调整条款（Adjustment Clause） | “允许应对竞争对手背离约定” | 框架中的规定：如果竞争对手在没有同等防护措施的情况下发布模型，可以降低要求 |

## 延伸阅读(Vì tiếp tục đọc)

- [Anthropic —《负责任扩展政策》v3.0（2026 年 2 月）](https://www.anthropic.com/responsible-scaling-policy) ASL phân cấp 路线图和AI 研发细分
- [OpenAI — 更新《准备度框架》（2025 年 4 月 15 日）](https://openai.com/index/updating-our-preparedness-framework/) 5 tiêu chuẩn và điều chỉnh条款
- [DeepMind — 加强《前沿安全框架》（2025 年 9 月）](https://deepmind.google/blog/strengthening-our-frontier-safety-framework/) CCL v3.0 với các hoạt động gây hại
- [METR —《前沿 AI 安全政策的共同要素》（2025 年）](https://metr.org/blog/2025-03-26-common-elements-of-frontier-ai-safety-policies/) 跨实验室比较
