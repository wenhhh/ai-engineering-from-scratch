# 构建有责任归属与退役机制的反棘轮 (Construire a Feedback Ratchet with Ownership and Retirement)

> 交付关闭一次构建循环,也开启学习循环. 证据必须改变系统,否则就会成为无人负责的遥测.

**Type:** Learn + Build
**Languages:** Python（标准库）, TypeScript
**Prerequisites:** 阶段 14 第 46、53 课
**Time:** 约 75 分钟

## Học tập mục tiêu (Sự học tập mục tiêu)

- Chuyển đổi hành vi và hành vi của người dùng để trở thành hành động của người chịu trách nhiệm.
- Để chuyển mỗi tín hiệu đến các văn bản trên, đánh giá, chính sách, vận hành hoặc chờ để làm việc.
- Ưu tiên về vấn đề tái phát dựa trên mức độ nghiêm trọng và tần suất.
- 给每项控制设定退役条件――
- Kết hợp bằng chứng, cân nhắc và trách nhiệm thuộc về đối tượng rõ ràng truyền đạt một quyết định giao hàng.

## 反就是基础设施(Feedback là cơ sở hạ tầng)

团队 ngay cả khi thu thập hồ sơ theo dõi, kết quả đánh giá, hỗ trợ công việc và nhật ký tai nạn, cũng có thể không có bất kỳ kinh nghiệm nào được rút ra từ đó.

Chuyện như sau:

1. 观察具体信号;
2. Để kết nối với hiệu ứng, ràng buộc hoặc giả định;
3. Tìm ra có thể xử lý sớm nhất các hệ thống của nguyên nhân;
4.  tạo ra những thay đổi biên giới;
5. 验证复发可能性降低;
6. 复查该控制是否应保留──

## 路由到责任层 (Luận đường đến tầng sở hữu)

| 信号 | 归宿 |
|---|---|
| 假阳性、回归、错误结果 | 评估或测试 |
| 缺少上下文、重复工作、过时事实 | 上下文来源或检索路由 |
| 不安全动作或权限缺口 | 政策或权限边界 |
| 超时、重试风暴、依赖不可用 | 运行时控制 |
| 新产品需求或未解权衡 | 已界定的待办项 |

Trong trường hợp kiểm tra hoặc quyền hạn để làm cho thất bại không thể xảy ra, đừng thêm một đoạn lời khuyên nữa.

```mermaid
flowchart LR
  S[信号] --> O[成效或约束]
  O --> R[根因]
  R --> D[责任层]
  D --> C[持久控制]
  C --> V[验证]
  V --> N[下一次运行]
  N --> S
```

## 责任归属是控制的一部分 (Bản quyền là một phần của kiểm soát)

Mỗi hoạt động cần:

- Một người chịu trách nhiệm;
- Ưu tiên dựa trên hậu quả và tình huống tái phát;
- Để thay đổi sản phẩm;
- chứng minh biến đổi của chứng minh;
- 复查或到期窗口;
- 退役条件。

Nếu không ai chịu trách nhiệm, thì vẫn chỉ là một ghi chép quan sát được sắp xếp.

## 退役过时控制(Từ chức kiểm soát)

Phản ứng với các chính sách tích lũy hệ thống, chính sách có thể trở nên mâu thuẫn và đắt tiền.

- 架构或工作流变化;
- 更低层不变量替代更高层指令;
- Ứng dụng phòng ngừa thất bại trong cửa sổ chọn không xuất hiện;
-  kiểm soát số lần ngăn chặn công việc hợp pháp nhiều hơn số lần ngăn ngừa tổn thương.

退役也需要证据. Đừng chỉ vì kiểm soát trông cũ, hãy xóa nó.

## 连接构建与编程智能体反(Connect Build và Coding-Agent Feedback)

Đồng 1 vòng dịch vụ:

- 产品证据改成效框架、假设、切片或测量计划──
- 编程智能体纠正改变测试、上下文、范围、自动化或交接──
- 事故 có thể thay đổi biên giới sản phẩm cùng với cơ sở làm việc thông minh.

Do đó, định hướng xây dựng không phải là giai đoạn lập trình trước khi kết thúc, mà là tiếp tục trải qua mỗi thay đổi đã được chấp nhận.

## 动手实现(Construit It)

实验对信号分类, tạo ra người chịu trách nhiệm trong các hoạt động, xếp hạng ưu tiên,并写入 `outputs/feedback-backlog.json`

```bash
python3 code/main.py
npx tsx code/main.ts
python3 -m unittest discover code/tests -v
```

添加运行时超时信号, xác nhận nó là đường đến vận hành, chứ không phải là thường chờ đợi để làm việc.

## 实践实验:在受挫后承担一项决策 (Emphasis Lab: Cho phép mình quyết định sau khi thất bại)

Trong một bộ phim về ngành nghề của bạn, bạn chọn một dòng công việc, thúc đẩy nó đi qua một quyết định, một thí nghiệm nhỏ và một đánh giá, và ghi lại bằng chứng.[职业交付证据模板](https://github.com/rohitg00/ai-engineering-from-scratch/blob/main/phases/14-agent-engineering/54-build-the-feedback-ratchet/outputs/career-delivery-evidence.md)Ở giữa.

Python 实验 chỉ tạo ra các ví dụ chờ đợi hành động, nó không quan sát người dùng thực tế, cũng không đo lường hiệu quả干预, cũng không thể chứng minh khả năng chiến thắng trong nghề nghiệp.

### 1. Định nghĩa những gì đã xảy ra)

记录用户,任务,当前工作流以及你原本希望改善的结果――链接 一条经授权观察记录,脱敏后的支持工作单记录,或可复制任务轨迹――明确区分你亲眼观察的事实,他人转述的内容以及你的推断――

Tìm ra một trường hợp thất bại: giả định thất bại một lần, kết quả không thể sử dụng, chi phí ngoài ý định, hoặc sự chậm trễ của giao tiếp.

Nếu bạn tạm thời không thể tiếp cận người dùng thực tế, bạn có thể thực hiện một lần rõ ràng với đồng nghiệp hoặc theo tình huống đã được thiết lập để thực hiện các bài tập 模拟.

### 2. Trong phạm vi quyền lực tiến hành (Doanh nghiệp của bạn)

列出 những điều chưa rõ ràng, và chọn các hành động có chi phí thấp nhất và có thể đảo ngược để loại bỏ số lượng chưa rõ ràng có tác động lớn nhất.

Ví dụ, trong thời gian chờ đợi giấy phép sử dụng dữ liệu khách hàng, bạn có thể chuẩn bị trước một bài kiểm tra miễn dịch trực tuyến.

### 3. 比较方案并向决策负责人汇报(3. So sánh các lựa chọn và thông báo cho chủ sở hữu quyết định)

Vì không cần biết chi tiết thực hiện, người đọc viết một bản báo ngắn về quyết định, bao gồm:

- Các vấn đề của người dùng và bằng chứng thúc đẩy việc điều chỉnh kế hoạch;
- Ít nhất hai chương trình dự phòng, trong trường hợp hợp hợp lý nên bao gồm chương trình nhân sự có chi phí thấp hơn hoặc chương trình không xây dựng;
- Trong chất lượng, giao tiếp thiết kế, đầu tư công việc, cân bằng giữa chi phí vận hành và rủi ro;
- Các đề xuất của bạn, những vấn đề còn lại không chắc chắn và những vấn đề cần được đưa ra;
- Ứng viên chịu trách nhiệm quyết định  Những người có lợi ích bị ảnh hưởng và thời hạn cuối cùng cần đưa ra quyết định 

Xin một người đồng nghiệp đóng vai trò bị ảnh hưởng, các bên liên quan, đặt ra câu hỏi về một trong những cân nhắc này. ghi lại quan điểm phản đối này, cũng như cách nó thay đổi (hoặc không thay đổi) kế hoạch đề xuất của bạn.

### 4. 运行有边界的实验(4. Run a Bounded Experiment)

Tùy thuộc vào câu hỏi bạn cần trả lời, chọn thử nghiệm nguyên mẫu ̊小范围试点还是生产环境工作── trước khi kết quả thu thập, trước tiên xác định đối tượng ̊ dữ liệu ̊ quyền hạn ̊持续时间 ̊回滚方式, cũng như tiếp tục ̊调整或停止的判定条件──

Từ điểm khởi động của người dùng, khởi động hoàn toàn trong suốt quá trình giao tiếp cho đến khi hoàn thành nhiệm vụ, và bao gồm một tình huống xuất lỗi hoặc thiếu dữ liệu.

Việc kiểm tra và sửa đổi nhân tạo được tính vào toàn bộ dòng công việc. Ngay cả khi mô hình phản ứng nhanh hơn, toàn bộ nhiệm vụ vẫn có thể trở nên chậm hơn hoặc khó khăn hơn để giành được sự tin tưởng.

### 5. Đối với kết quả với kinh tế tính toán (7).

Sử dụng cùng một chỉ số định nghĩa, quy mô tổng thể mẫu nhiệm vụ, cách thu thập và cửa sổ quan sát có thể so sánh, ghi lại các đường cơ sở và tiếp theo theo dữ liệu.

Đưa vào ít nhất một chỉ số kết quả người dùng, một chỉ số chất lượng hoặc an toàn, cũng như thời gian tổng thể của kiểm tra nhân tạo. Nếu kết quả không đạt được mục tiêu, cũng như ghi lại.

Kết hợp mô hình điều chỉnh, thử nghiệm lại, hỗ trợ dịch vụ và kiểm tra nhân tạo, ước tính chi phí đơn vị cho mỗi nhiệm vụ hoàn thành thành công.

借助 hiện tại [FinOps for LLMs 课程](https://aiengineeringfromscratch.com/lesson?path=phases/17-infrastructure-and-production/27-finops-llms)Thấu hiểu sâu hơn về chi phí thuộc về lợi ích kinh tế đơn vị.

### 6. 闭环收尾(6. Đóng vòng lặp)

Theo tiêu chuẩn được thiết lập trước đó, đề xuất tiếp tục, điều chỉnh hoặc ngừng. Nếu bằng chứng chưa đầy đủ, chỉ ra dữ liệu quan sát thiếu sót và các thử nghiệm có biên giới tiếp theo. ghi lại kết quả quyết định của người chịu trách nhiệm cuối cùng; nếu chưa đưa ra quyết định, thì rõ ràng là bị đánh dấu là chờ đợi.

 chọn một mục tiêu nhằm cải tiến bản thân quy trình giao dịch: khung nhiệm vụ rõ ràng hơn, người dùng truy cập sớm hơn, kiểm tra tốt hơn, thanh toán tốt hơn, quy mô giao tiếp nhỏ hơn, hoặc các trường hợp đánh giá nghiêm ngặt hơn, và xác định người chịu trách nhiệm với ngày kiểm toán.

Trong khi đó, dựa trên bằng chứng quyết định giữ lại, sửa đổi hay loại bỏ việc cải tiến, và ghi lại việc làm theo lựa chọn này.

## 交付产物(Đồ tạo được vận chuyển)

sẽ[career-delivery-evidence.md](https://github.com/rohitg00/ai-engineering-from-scratch/blob/main/phases/14-agent-engineering/54-build-the-feedback-ratchet/outputs/career-delivery-evidence.md)复制 vào dự án của riêng bạn,并附上证据链接将其填写完整――保持仓库内检查入库的模板可复制――将决策简报、交互走查、量度对应与带责任人的后续行动一并归档到您职业作品集产品――

## 验证方式(Điểm tra nó)

Sử dụng bảng xếp hạng nhận xét nhân tạo này cùng với đồng nghiệp.**已满足（met）****需改进（needs work）**Hoặc**未观察到（not observed）**, kết hợp bằng chứng hoặc các quan sát thiếu sót cụ thể. Chỉ cần điền vào biểu mẫu, không thể cho thấy phán đoán của bạn đủ vững chắc.

| 检查项 | 达到要求的证据 |
|---|---|
| 工作流依据充分 | 有可追溯的观察记录支撑问题陈述；转述主张、推断与模拟场景均已明确标注。 |
| 权限边界清晰 | 后续可逆工作明确清晰，任何受限行动均在等待真正的决策负责人批准。 |
| 权衡沟通充分 | 记录了可信的备选方案、利益相关方质疑、推荐方案以及明确的决策请求。 |
| 交互经过验证 | 走查覆盖成功路径、失败情况、恢复过程以及人工审查投入。 |
| 结果完成对比 | 基线与后续跟进的口径一致；样本量、护栏、成本与对比局限均清晰可见。 |
| 正视并承担受挫 | 证据切实推动了继续/调整/停止的决策与有责任人跟进的下一步行动。 |
| 流程持续改进 | 有一项工作流改进指定了负责人、复盘日期以及基于证据的保留/修订/退役结论。 |

Ngay cả khi tất cả các bước mô phỏng đều được thông qua, hành vi người dùng thực sự chưa được quan sát vẫn là một khoảng trống. Trong tuyên bố tập hợp tác phẩm, giữ lại ranh giới này, và chỉ ra việc khắc phục khoảng trống cần thiết lần tiếp theo.

## 练习(Các bài tập)

1. Một vụ tai nạn với một người dùng đã chuyển thành hành động ròng ròng.
2. Chỉ định có thể ngăn chặn mỗi lần tái phát ở tầng đầu tiên.
3. Để thử nghiệm xuất thêm lệnh kiểm chứng hoặc quan sát.
4. 为政策规则定义退役条件――
5. Một lần đã được chấp nhận sẽ được đưa vào khung nhiệm vụ tiếp theo.

## 延伸阅读(Vì tiếp tục đọc)

- [Basili、Caldiera 与 Rombach：目标—问题—度量方法（The Goal Question Metric Approach）](https://www.cs.toronto.edu/~sme/CSC444F/handouts/GQM-paper.pdf), thảo luận thông qua mục tiêu hướng tới đo lường để đạt được tổ chức học.
- [Fagerholm 等：持续实验的构建模块（Building Blocks for Continuous Experimentation）](https://doi.org/10.1145/2601248.2601276), thảo luận sẽ kết nối bằng chứng với vòng lặp công nghệ và tổ chức phát triển sản phẩm liên tục.
- [Nuseibeh 与 Easterbrook：需求工程路线图（Requirements Engineering: A Roadmap）](https://www.cs.toronto.edu/~sme/papers/2000/ICSE2000.pdf), thảo luận nhu cầu theo tiến trình chu kỳ đời của hệ thống.

## 保留产物 (Những gì bạn giữ)

Bảo trì`outputs/feedback-backlog.json`作为路由示例,并将您填写完成职业交付证据作为个人决策记录──两者共同为产品判断与交付──产品判断和交付) 路线结尾,并为下一个成效框架提供输入──
