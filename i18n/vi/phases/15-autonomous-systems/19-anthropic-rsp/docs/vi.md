# Antropic 负责任扩展政策(Quản lý quy mô có trách nhiệm) v3.0

> RSP v3.0 được ban hành vào ngày 24 tháng 2 năm 2026, thay thế chính sách năm 2023  Các biện pháp giảm thiểu được chia thành hai tầng: hành động của nhân chủng sẽ có một khía cạnh, cũng như các đề xuất của toàn ngành (bao gồm RAND SL-4 tiêu chuẩn an toàn)  Bản mới đưa ra đường lối an toàn phía trước (Frontier Safety Roadmap) và báo cáo rủi ro (Risk Report) được thiết lập để lưu trữ duy trì, chứ không phải là giao dịch một lần; loại bỏ các cam kết tạm dừng năm 2023; giới thiệu AI R&D-4   AI: một bước qua giai đoạn này, Anthropic  phải phát hành một trường hợp khẳng định), giải thích các biện pháp giảm thiểu và giảm thiểu  Claude Opus 4.6  chưa vượt qua giá trị này  Trong thông cáo của SPV v3.0 nói:  Được nắm bắt được khả năng loại bỏ các thay đổi mở rộng, rắc rối về thời hạn hạn hạn hạn hạn hạn hạn hạn hạn hạn hạn hạn hạn hạn hạn hạn hạn hạn hạn hạn hạn hạn hạn hạn hạn hạn hạn hạn hạn hạn hạn hạn hạn hạn hạn RAI 1.0 năm 2023;  RAI có những cam kết giảm bớt rõ ràng nhất về mức độ giảm thiểu của các khoản giảm thiểu.

**Type:** Learn
**Languages:** Python（标准库，RSP 阈值决策引擎）, TypeScript
**Prerequisites:** 阶段 15 · 06（自动化对齐研究，AAR），阶段 15 · 07（递归自我改进，RSI）
**Time:** 约 45 分钟

## 问题(Vấn đề)

Chính sách mở rộng được phát hành bởi phòng thí nghiệm tiền tuyến, có tài liệu kỹ thuật, quản lý và chuyển tín hiệu đến cơ quan quản lý. RSP v3.0 là tài liệu chính sách hiện tại của nhân chủng.

Phân tích chính sách này, cách hữu ích nhất là đối phó với sự thay đổi của v3.0 và v2.0.  Tăng thêm là sơ bộ đường lối an ninh tiên tiến  báo cáo风险 và AI R&D-4  giá trị; loại bỏ là cam kết tạm dừng năm 2023; phân chia lại là các biện pháp giảm thiểu, phân chia thành các hành động đơn phương và các đề xuất ngành công nghiệp  Các biện pháp đánh giá bên ngoài An toàn hơnAI Đưa đánh giá từ 2.2 ((v2) xuống 1.9 ((v3.0)  Điều này giải thích, mở rộng chính sách ngay cả khi được viết rõ hơn, yêu cầu thực tế cũng có thể dễ dàng hơn.

## 概念(The Concept)

### 两层缓解措施安排 (Tế hoạch giảm thiểu hai cấp)

- **Anthropic 单方面行动（unilateral actions）**Bất kể các phòng thí nghiệm khác làm gì, các thành phố nhân đạo sẽ thực hiện các biện pháp bao gồm đạt được giá trị dừng đào tạo, các biện pháp an toàn cụ thể, triển khai cụ thể.
- **全行业建议（industry-wide recommendations）**:Anthropic 认为行业应共同采取措施, trong đó có RAND SL-4 安全标准──这些不是Anthropic 自身的承诺,而是政策倡议──

Không có cấu trúc hai tầng như vậy trong v2. Điều này có nghĩa là người đọc cần xem xét từng cam kết rơi vào nơi nào.

### AI R&D-4 值(Giới hạn R&D-4 AI)

Đây là một trong những khả năng quan trọng tiếp theo được xác định bởi RSP v3.0  giá trị. cụ thể: mô hình có thể có chi phí cạnh tranh, sẽ có tỷ lệ đáng kể AI nghiên cứu tự động hóa. Một khi Anthropic  nghĩ mô hình vượt qua giá trị này, nó phải được phát hành trước khi tiếp tục mở rộng, giải thích các biện pháp giảm nguy cơ và giảm thiểu.

Theo v3.0 công bố, Claude Opus 4.6 chưa vượt qua giá trị này. Tài liệu bổ sung: Nếu có thể loại bỏ khả năng này, nó đang trở nên ngày càng khó khăn.

Chương 6 ️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️

### Ước tính đường bộ an toàn và báo cáo rủi ro (Broadmaps and Risk Reports)

v3.0 sẽ phát triển hai loại tài liệu để duy trì liên tục:

- **前沿安全路线图（Frontier Safety Roadmap）**: Facing future documentation, description of the safety work in the plan, dự đoán năng lực và nghiên cứu các biện pháp giảm thiểu
- **风险报告（Risk Report）**Đối với các tài liệu về mô hình cụ thể đã được xuất bản, mô tả các khả năng và các rủi ro còn sót lại đã được quan sát thấy.

两都公开发布,并按声明频率更新──它的价值取决于:读者能够对照人类在线图中说要做的事,与风险报告中报告的实际情况──

### 删除暂停条款(Từ bỏ điều khoản tạm dừng)

RSP năm 2023 包含明确暂停承诺:如果模型跨越特定能力值,就暂停训练,直至缓解措施就绪──v3.0 用更宽松的表述取代明确暂停要求:发布正面论证,若缓解措施充分便可继续──SaferAI 和其他分析师直接指出,这是新文档中最明显倒退──

 Phương luận chính sách ủng hộ sự thay đổi này là: vì cơ sở năng lực tự mình đã điều chỉnh lại quy mô, giá trị định lượng năm 2023 sẽ trở nên không thể đạt được dưới cơ sở năng lực năm 2026 .

### SaferAI 的降级(SaferAI's downgrade)

SaferAI là một tổ chức độc lập để đánh giá các tài liệu về RSP. Trong số các đánh giá công khai của mình, năm 2023 Anthropic RSP đạt 2.2 điểm trong bảng xếp hạng, 4.0 điểm đối với các RSP tốt nhất trước đây, 1.0 điểm đối với chính sách danh nghĩa ứng dụng)

Các yếu tố giảm cấp được cung cấp bởi SAFEAI bao gồm:
- 定性值取代定量值──
- 暂停承诺被删除──
- AI R&D-4  giá trị đối phó các biện pháp giảm thiểu, được mô tả là 正面论证, chứ không phải là các biện pháp cụ thể
- 评审机制依赖Anthropic的安全顾问组(Safety Advisory Group),独立监督有限──

### 本课不是什么(Điều bài học này không)

Đây không phải là một chương trình tuân thủ. Không có quy định bất hợp pháp, không có quy định bắt buộc của Anthropic.

```figure
a5-rsp-ladder
```

## 动手使用(Tận dụng nó)

`code/main.py`Thực hiện một động cơ quyết định nhỏ, mô phỏng cấu trúc đánh giá giá giá trị RSP: cho mô hình ứng cử viên và một nhóm giá trị đo năng lực, trả lại liệu R&D-4 có vượt qua AI  giá trị , luận án phải chứa bao gồm những phần nào, cũng như liệu có thể tiếp tục triển khai ; thực hiện cố ý duy trì đơn giản; mục đích là để biểu hiện rõ ràng các logic trong tài liệu.

## 交付成果(Ship It)

`outputs/skill-scaling-policy-review.md`以 v3.0 để xem xét,审查扩展政策 ((Anthropic、OpenAI、DeepMind或内部政策), bao gồm hai tầng cấu trúc、值、暂停承诺和独立评审──

## 练习(Các bài tập)

1. 运行 `code/main.py` nhập vào ba mức độ khác nhau của mô hình tổng hợp  xác nhận  giá trị đánh giá phù hợp với dự kiến, và tạo ra đúng khuôn mặt 

2. 完整阅读 RSP v3.0(32页)  Tìm ra tất cả các cam kết nằm trong  toàn ngành 层  层                                                                                                                                                                                                                                             

3. 阅读 SaferAI's RSP 评分方法──将其评分准则应用于文档,复现 v3.0 的 1.9 分──评分表中哪一行对降级影响最大?

4. Thỏa thuận tạm dừng năm 2023 đã được xóa bỏ. Đề xuất một cam kết thay thế, cũng thừa nhận vấn đề tái điều chỉnh quy mô chuẩn bị năm 2026:

5. Để so sánh RSP v3.0 với OpenAI  chuẩn bị khung (v2 (第 20 课) để so sánh.

## 关键术语(Key Terms)

| 术语 | 常见说法 | 实际含义 |
|---|---|---|
| 负责任扩展政策（RSP） | “Anthropic 的扩展政策” | Responsible Scaling Policy；v3.0 于 2026 年 2 月 24 日生效 |
| AI R&D-4 | “研究自动化阈值” | 以有竞争力的成本，将大量 AI 研究自动化的能力 |
| 正面论证（Affirmative case） | “安全性论证” | 公开论证风险已被识别、缓解措施充分 |
| 前沿安全路线图（Frontier Safety Roadmap） | “未来计划” | 持续维护的文档，描述计划中的安全工作及预期能力 |
| 风险报告（Risk Report） | “模型回顾” | 持续维护的文档，描述发布后观察到的能力及残余风险 |
| 两层缓解措施（Two-tier mitigation） | “单方面与行业层面” | 将 Anthropic 的承诺与行业建议分开列示 |
| 暂停承诺（Pause commitment） | “2023 年条款” | 明确承诺暂停训练；v3.0 已删除 |
| SaferAI 评级（SaferAI rating） | “独立 RSP 评分” | 第三方评分准则；v3.0 得分 1.9（v2 为 2.2） |

## 延伸阅读(Vì tiếp tục đọc)

- [Anthropic — 负责任扩展政策（Responsible Scaling Policy）v3.0](https://anthropic.com/responsible-scaling-policy/rsp-v3-0) 完整的 32 页政策──
- [Anthropic — RSP v3.0 公告（announcement）](https://www.anthropic.com/news/responsible-scaling-policy-v3) 相比 v2 的变更摘要──
- [Anthropic — 前沿安全路线图（Frontier Safety Roadmap）](https://www.anthropic.com/responsible-scaling-policy/roadmap) RSP v3.0 引用的持续维护文档──
- [Anthropic — 2026 年 2 月风险报告（Risk Report: February 2026）](https://www.anthropic.com/feb-2026-risk-report) Nhìn lại báo cáo xuất bản thời gian của mô hình tiền tuyến Claude Opus 4.6
- [Anthropic — 测量实际中的智能体自主性（Measuring agent autonomy in practice）](https://www.anthropic.com/research/measuring-agent-autonomy) Liên kết AI R&D-4 với thực nghiệm tự chủ.
