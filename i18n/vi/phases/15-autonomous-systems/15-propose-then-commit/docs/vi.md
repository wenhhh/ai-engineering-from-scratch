# 人在回路:先提案后提交 (Hàm nhân trong vòng lặp: đề xuất-sau-thành công)

> 2026 năm đối với người ta trên đường (HITL) sự đồng thuận rất cụ thể: không phải là hỏi thông minh, người dùng click phê duyệt, mà là đề xuất trước khi nộp (Propose-then-commit)  đề xuất động tác, như vậy, để kiểm tra viên thể hiện ý định, dữ liệu máu, liên quan đến quyền hạn, phạm vi ảnh hưởng và kế hoạch quay lại; chỉ được xác nhận rõ ràng sau khi nộp; thực hiện hậu quả của kiểm tra thực sự xảy ra.`interrupt()`配 PostgreSQL 检查点、Microsoft Agent Framework của `RequestInfoEvent`、Cloudflare của `waitForApproval()`Các biện pháp giảm thiểu đã được ghi nhận là mang lại những thách thức rõ ràng của các thách thức và phản ứng.

**Type:** Learn
**Languages:** Python（标准库，带幂等性的先提案后提交状态机）, TypeScript
**Prerequisites:** 阶段 15 · 12（持久执行，Durable execution），阶段 15 · 14（告警触发机制，Tripwires）
**Time:** ~60 分钟

## 问题(Vấn đề)

Đối mặt với một hoạt động của một cơ thể thông minh, người dùng phải quyết định xem liệu có được phê duyệt hay không. Nếu ngay lập tức đưa ra quyết định, có thể không được kiểm tra; nếu theo các bước kiểm tra rõ ràng, mặc dù sẽ chậm hơn, kết quả sẽ đáng tin cậy hơn.

Năm 2023 HITL 模式是同步提示:智能体想给 X 发正文为 Y 的邮件,批准吗?用户点批准,大家觉得安全.

Mô hình nộp trước năm 2026 sẽ HITL yêu cầu lưu trữ trong kho lưu trữ lâu dài, kèm theo dữ liệu cấu trúc,并 yêu cầu xác nhận rõ ràng sau khi nộp thực hiện.`interrupt()`、Microsoft Agent Framework `RequestInfoEvent`、Cloudflare `waitForApproval()`❖ API 名称不同,采用模式相同──

## 概念(The Concept)

### 先提案后提交状态机 (Tạm dịch:                                                                                                                                                                                                                                                          

1. **提案（Propose）。**智能体生成拟议动作,持久化到存储(PostgreSQL、Redis、Durable Object), bao gồm:
   - 意图: Tại sao làm
   - 数据血缘(Dữ liệu dòng dõi):
   - 涉及权限: 哪些范围 / 文件 / 端点
   - 影响范围(Blast radius): worst坏情况
   - 回滚计划: đệ trình sau khi làm thế nào để hủy bỏ
   - 等键(Key tự do): mỗi đề xuất duy nhất, tái gửi trở lại cùng một hồ sơ
2. **呈现（Surface）。**审查者查看提案和全部元数据──审查者 là con người, không phải là một cơ thể thông minh tự kiểm tra──
3. **提交（Commit）。**明确 xác nhận, rồi thực hiện động tác.
4. **验证（Verify）。**执行后回读并确认副作用──验证失败即进入已知异常状态,启动告警──

### 等键(Cách khóa tự do)

Không có khóa, ngay sau khi cố tình, thử lại có thể lặp lại thực hiện được phê duyệt động tác. Ví dụ: phê duyệt người dùng từ A sang B chuyển khoản $ 100, mạng động、 dòng chảy làm việc tái thử; chỉ phê duyệt một lần, nhưng chuyển khoản hai lần.

Đây là mô hình tương tự như sử dụng API của Stripe, AWS.

### 持久性: quá trình rút lại sau vì sao vẫn có thể giữ lại ghi chép phê duyệt

Đợi đợi yêu cầu phê duyệt là một trạng thái, không do cơ thể thông minh tự lưu giữ.`interrupt()`Với PostgreSQL  kiểm tra điểm cộng tác sử dụng, không chỉ phụ thuộc vào trạng thái trong bộ nhớ: ngay cả hai ngày sau khi nhận được phê duyệt, trạng thái lưu lượng工作仍然完整.

### 皮图章式批准与挑战应答(Tình hiệu cao su phê duyệt và giảm thiểu thách thức và phản ứng)

默认 HITL 界面(批准 / 拒绝按)产生快速但未经真实审查的批准──已记录的缓解是挑战应答清单:启动批准按前,必须对具体问题明确作答──形式例如:

-  Bạn hiểu điều này sẽ chạm đến những gì tài nguyên?
- 你已验证影响范围可接受吗?
-  thất bại khi bạn có kế hoạch quay lại?

Việc này không phải để tăng quy trình hình thức, mà để buộc phải hoàn thành kiểm tra cần thiết. Nếu nhà kiểm tra không thể chọn một điều gì đó, nên yêu cầu làm rõ, giao dịch với người thích hợp hơn để xử lý, hoặc từ chối theo giá trị mặc định an toàn.

### 什么算有实质后果 (Điều gì được tính là hậu quả)

Không phải tất cả các động tác đều cần đề xuất trước khi nộp.

- **有实质后果的动作**(始终 HITL):不可逆写入、金融交易、对外通信、生产数据库变更、破坏性文件系统操作──
- **可逆动作**(có lúc HITL): 编辑文件,预发布环境修改, có rõ ràng quay lại.
- **读取与检查**(从不HITL):读文件列资源调用只读API。

### 动作后验证 (trình kiểm tra sau hành động)

 chuyển giao đã được thực hiện  không bằng với  thay đổi bên ngoài dự kiến đã xảy ra                                                                                                                                                                                                                                                   `RETURNING`Các giao dịch cơ sở dữ liệu, hoặc trong AWS `PutObject`后调用 `GetObject`

### 欧盟 AI 法案第 14 条(EU AI Act Điều 14)

Điều 14 条 yêu cầu EU high risk AI 系统受到有效人工监督──有效不是装饰词,监管表述明确排除皮图章模式──在微软代理治理工具包合规文档中带挑战应答的前提议后提交模式能经受第14条审查──

```figure
mx-propose-then-commit
```

## 实际应用( Sử dụng nó)

`code/main.py`Sử dụng Python  tiêu chuẩn thư viện để thực hiện đề xuất trước sau khi gửi trạng thái机. JSON 文件作为持久存储,等键为:  线_id、action_signature) 的哈希.

## 交付成果(Ship It)

`outputs/skill-hitl-design.md`审查 đề xuất HITL 工作流是否符合前提议后提交形态,标记元数据、等性、验证、挑战应答缺失──

## 练习(Các bài tập)

1. 运行 `code/main.py`, xác nhận đã phê duyệt đề xuất tái thử sử dụng hồ sơ lâu dài 、 không tái thực hiện¬¬¬

2. 给 đề xuất ghi chép tăng `rollback`字段,模拟验证失败的执行,展示自动触发回滚──

3. 阅读 Microsoft Agent Framework của `RequestInfoEvent`文档, tìm ra API có và máy chơi game thiếu các đoạn dữ liệu, tham gia và giải thích nó phòng ngừa gì.

4. Để thực hiện các động thái cụ thể như: 向公开Twitter 账号发帖设计挑战应答清单──审查 viên phải trả lời ba câu hỏi nào, tại sao?

5. 选择同步批准吗 提示已足够、无需持久存储情况, giải thích lý do及接受风险类别──

## 关键术语(Key Terms)

| 术语 | 常见说法 | 实际含义 |
|---|---|---|
| 先提案后提交（Propose-then-commit） | “两阶段批准” | 持久提案 + 明确提交 + 验证 |
| 幂等键（Idempotency key） | “可安全重试的令牌” | 每提案唯一，第二次执行为空操作 |
| 数据血缘（Data lineage） | “来自哪里” | 导致提案的具体源内容 |
| 影响范围（Blast radius） | “最坏情况” | 动作出错后的影响范围 |
| 橡皮图章（Rubber-stamp） | “快速批准” | 未真实审查就点击批准 |
| 挑战应答（Challenge-and-response） | “强制清单” | 审查者必须明确确认具体问题 |
| RequestInfoEvent | “MS Agent Framework 基本机制” | 带结构化元数据的持久 HITL 请求 |
| `interrupt()` / `waitForApproval()` | “框架基本机制” | LangGraph / Cloudflare 中相同形态的等价实现 |

## 延伸阅读(Vì tiếp tục đọc)

- [Microsoft Agent Framework：人在回路](https://learn.microsoft.com/en-us/agent-framework/workflows/human-in-the-loop)- Có thể là:`RequestInfoEvent`、được phê duyệt lâu dài.
- [Cloudflare Agents：人在回路](https://developers.cloudflare.com/agents/concepts/human-in-the-loop/)- Có thể là:`waitForApproval()`Với các vật thể bền.
- [Anthropic：在实践中衡量智能体自主性](https://www.anthropic.com/research/measuring-agent-autonomy)HITL 缓解长时程风险。
- [欧盟 AI 法案第 14 条：人工监督](https://artificialintelligenceact.eu/article/14/): 高风险系统监管基线。
- [Anthropic：Claude 的宪法（2026 年 1 月）](https://www.anthropic.com/news/claudes-constitution):监督的宪法框架──
