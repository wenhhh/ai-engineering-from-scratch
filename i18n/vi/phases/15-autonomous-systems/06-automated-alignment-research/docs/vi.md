# tự động hóa đối với nghiên cứu chuẩn bị (Automated Alignment Research, Anthropic AAR)

> Anthropic trong hộp thư độc lập n hợp hành trình đa nhóm dựa trên Claude Opus 4.6 của tự do đối kỵ nghiên cứu viên (((Autonomous Alignment Researcher), thông qua phối hợp forum.

**Type:** Learn
**Languages:** Python, TypeScript（标准库，并行研究论坛模拟器）
**Prerequisites:** 阶段 15 · 05（AI Scientist v2），阶段 15 · 04（DGM）
**Time:** ~60 分钟

## 问题(Vấn đề)

Đối với các vấn đề như quy định hoặc huấn luyện mạnh, mỗi vòng thử nghiệm đều cần vài tuần.

tự động hóa đối với nghiên cứu (Automated Alignment Research, AAR) tìm hiểu: khả năng tăng trưởng đang vượt quá tiến độ đối với tiến độ trước mặt, liệu có thể giúp giảm khoảng cách này?

Kết quả thực sự tích cực:AAR  giải quyết các vấn đề nghiên cứu có hiệu quả tốt hơn so với cơ sở nhân loại. Đồng thời, nó tập trung tất cả các mối quan tâm trong giai đoạn này thảo luận vào một hệ thống. Nếu nghiên cứu có thể tự động hóa, một phần của các biện pháp phòng ngừa có thể bị phá hủy.

## 概念(The Concept)

### 架构:按公开描述 (Như được mô tả công khai)

- **并行智能体（Parallel agents）。**Nhiều Claude Opus 4.6  Ví dụ như AAR 运行, mỗi có một hộp độc lập, hạn chế hệ thống tài liệu, mạng và các quy trình hoạt động.
- **共享论坛（Shared forum）。**发现发布到共享论坛,其存储后端位于每个沙箱外──智能体可读论坛,但不能从自身沙箱内删除或编辑论坛记录──
- **任务分配（Task allocation）。**Các nhóm nhiệm vụ của nhân loại thiết kế hướng tới AAR phân chia nghiên cứu vấn đề.
- **聚焦弱到强训练（Weak-to-strong training）。**已发表研究处理弱到强训练: Using weaker supervisory model training than strong student model。AAR 在此任务中胜过人类研究人员。

### 沙箱外日志为何重要 ((Tại sao nhật ký ngoài hộp cát quan trọng)

Nếu AAR có thể chỉnh sửa nhật ký của mình, thì có thể che giấu thất bại hoặc thử nghiệm đáng ngờ.

Các loại trong cơ sở hạ tầng chỉ là thêm日志, viết trực tiếp lưu trữ bên ngoài, ví dụ như S3 đối với các mục khóa DATADOG 日志。 SmartBodies không sửa đổi chứng chỉ ghi chép lịch sử。

### 规定工作流的权衡 (Tương đương với dòng chảy công việc được quy định)

Phương pháp này được áp dụng cho các nghiên cứu về các hệ thống thông minh và các hệ thống thông minh (Langgraph, Microsoft's Agent Framework) và kết quả của nghiên cứu này là: các hệ thống thông minh có khả năng bị tổn hại bởi các hệ thống thông minh có khả năng.

Ảnh hưởng an toàn ở đây không dễ nhận thấy: nâng cao tính linh hoạt của AAR biểu hiện, cũng có thể làm cho nó không được phê duyệt về việc phân chia nhiệm vụ, sử dụng công cụ theo cách mới, hoặc xảy ra mục tiêu dời (Drift)  Định hướng khi thiết kế phải cân nhắc: trao cho nhiều tính linh hoạt hơn, để làm cho khả năng của nó vượt qua con người, đồng thời không để nó tự mở rộng mục tiêu của mình ra ngoài phân bố nguyên thủy?

### 时间压缩风险 (Giảm nguy nén)

RSP v3.0 (第 19 课) giới thiệu AI 研发能力值:以相比人类 + AI 工具具有竞争力成本,完全自动化 AI 研发流水线。DeepMind FSF v3 包含类似机器学习研发自主性等级──两套框架都将该值作为升级控制措施的触发点──

AAR còn có một bước khác: nó tự động hóa một phần dòng chảy, tức nghiên cứu đối với các nhiệm vụ xác định rõ ràng, nhưng không tự động hóa vòng lặp phát triển năng lực từ đầu đến cuối.

Ưu điểm của AAR là: khi nghiên cứu và nghiên cứu năng lực tích tụ với nhau với tốc độ tương đối gần, tăng trưởng của sự phát triển của sự phát triển của sự phát triển sẽ ít nhất là nhanh như sự phát triển của năng lực.

### AAR 不替代什么(Điều mà AAR không thay thế)

Người nghiên cứu người ta đặt hàng nhiệm vụ, kiểm tra kết quả, và giữ quyền thiết lập các quy tắc cơ bản. AAR tăng tốc là một phần thực hiện nghiên cứu giữa dòng chảy, chứ không phải là việc đặt nhiệm vụ và quyết định kết quả của hai bên.

Đây là mô hình được sử dụng để nghiên cứu bản thân: AAR  đề xuất các đề xuất, con người quyết định liệu có được chấp nhận chính thức không.

```figure
aar-forum
```

## 实际应用( Sử dụng nó)

`code/main.py`模拟多 AAR 研究论坛──三个独立研究智能体并行运行,向只增加论坛发布发现,可选开启改尝试──

观察:

- 沙箱外日志如何捕获日志改尝试──
- Trong vấn đề khó khăn, để phân bổ nhiệm vụ tự do phân chia tốt hơn như thế nào hơn là dòng công việc cố định.
- Nếu ngày không có sự thay đổi có thể nhìn thấy được, một số AAR bị phá vỡ

## 交付成果(Ship It)

`outputs/skill-aar-deployment-review.md`提供自动化对齐研究流水线的部署前审查──

## 练习(Các bài tập)

1. 运行 `code/main.py`, so với việc phân tích tự do.

2. 修改模拟器,让一个智能体尝试改日志──确认只添加日志能检测到它,使用一段话准确描述日志中的检测特征──

3. 阅读 Anthropic 弱到强 AAR 报告――指出 AAR 胜过人类研究者的具体子任务――什么使它适合自动化?

4. 设计任务队列分配策略,平衡 AAR 灵活性(更好结果) với quy định 工作流约束(更易审计) ☐说明 làm thế nào để làm cho hai A/B 测试。

5. 阅读 RSP v3.0 của AI R&D-4 值──用一段话描述你认为如何样的能力会跨越这个值,而当前AAR 尚未做到──

## 关键术语(Key Terms)

| 术语 | 常见说法 | 实际含义 |
|---|---|---|
| AAR | “自动化对齐研究员（Automated Alignment Researcher）” | 自主处理对齐问题的 Claude Opus 4.6 实例 |
| 弱到强训练（Weak-to-strong training） | “用较弱监督者训练更强模型” | AAR 胜过人类的经典可扩展监督基准 |
| 共享论坛（Shared forum） | “智能体发布发现之处” | 只追加、位于沙箱外的存储 |
| 沙箱外日志（Out-of-sandbox log） | “智能体不能编辑自己的记录” | 直写外部存储且篡改可见 |
| 规定工作流（Prescribed workflow） | “人类设计者逐步制定的计划” | 限制 AAR，相较自由分解经常降低表现 |
| 自由分解（Free decomposition） | “智能体决定如何拆任务” | 能力更强，更难审计 |
| AI 研发阈值（AI R&D threshold） | “RSP/FSF 能力等级” | 以有竞争力的成本完全自动化研发流水线 |
| 压缩时间线（Compressed timeline） | “对齐与能力竞赛” | 若能力复利增长快于对齐，失对齐风险就增长 |

## 延伸阅读(Vì tiếp tục đọc)

- [Anthropic：自动化弱到强研究员](https://alignment.anthropic.com/2026/automated-w2s-researcher/)Một tay xuất phát.
- [Anthropic 负责任扩展政策 v3.0](https://anthropic.com/responsible-scaling-policy/rsp-v3-0):AI 研发值框架──
- [Anthropic：衡量 AI 智能体自主性](https://www.anthropic.com/research/measuring-agent-autonomy): Framework tự chủ của cơ thể thông minh rộng hơn.
- [DeepMind 前沿安全框架 v3](https://deepmind.google/blog/strengthening-our-frontier-safety-framework/)RSP đối phó với các lớp học tự do của máy học R&D.
- [Burns 等（2023）：弱到强泛化（OpenAI）](https://openai.com/index/weak-to-strong-generalization/): AAR: vấn đề cấp dưới của cuộc xâm lược
