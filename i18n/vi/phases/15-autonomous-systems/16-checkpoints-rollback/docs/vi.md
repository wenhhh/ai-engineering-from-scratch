# 检查点与回滚(Chỉ điểm kiểm tra và Rollback)

> Mỗi lần chuyển giao trạng thái của biểu đồ công việc phải được duy trì. Trong quá trình công việc, sau khi hết hạn thuê, một quá trình khác bắt đầu từ điểm kiểm tra mới nhất. Cloudflare Durable Objects có thể được duy trì trạng thái trong vài giờ và thậm chí vài tuần.

**Type:** Learn
**Languages:** Python（标准库，检查点与回滚状态机）, TypeScript
**Prerequisites:** 阶段 15 · 12（持久执行，Durable execution），阶段 15 · 15（先提案后提交，Propose-then-commit）
**Time:** ~60 分钟

## 问题(Vấn đề)

持久执行 (第 12 课)让智能体能在崩后恢复;先提案后提交 (第 15 课)让已批准的操作有可查的. 本课将两者结合起来: Nếu được phê duyệt的操作执行到一半就崩,恢复后会发生什么?

Thực tế hệ thống kết nối khác nhau:

- **LangGraph**Để chuyển chuyển trạng thái của mỗi biểu đồ vào PostgreSQL.`interrupt()`暂停,该暂停本身也持久化.
- **Cloudflare Durable Objects**按键 giữ trạng thái số giờ đến vài tuần, sẽ được đặt cùng với tính toán và lưu trữ động tác đã được phê duyệt.
- **Microsoft Agent Framework**Trong dòng công việc API  Khám phá `Checkpoint`Cơ chế cơ bản, để tái tập trung

Trong các trường hợp thực sự có hiệu lực là: 等键防重执行 + 前置条件检查确认状态仍符合批准时依据 + 动作后验证确认副作用发生 + 验证失败时回滚──

## 概念(The Concept)

### Mỗi lần chuyển động đều kéo dài

图 trạng thái chuyển giao, là một bước của dòng công việc từ một trạng thái đã được đặt tên vào trạng thái khác.  đơn giản thực hiện chỉ ở một điểm gửi cụ thể duy trì; sản xuất thực hiện sẽ duy trì mỗi trạng thái chuyển giao.

### 租约恢复 (tái thuê lại)

Sau khi quá trình làm việc sụp đổ, dòng công việc sẽ không bị mất; Thuê mà quá trình đó có, tức là trong một khoảng thời gian hạn chế chịu trách nhiệm thực hiện nhiệm vụ này) sẽ hết hạn, một quá trình khác便可读取最新检查点并继续执行.

### 等性加前置条件 (Tình trạng tự do cộng với các điều kiện tiên quyết)

仅等性不够──设工作流获准余额 > $1000 时从 A 向 B 转账 $100,提交、中途崩、恢复──若只检查等键,转账执行一次,是正确的──但若崩到恢复之间,另一流工作使A 余额降至$500,等检查仍通过,前置条件却不成立──没有前置条件检查,就会造成过支──

Mỗi động tác có hậu quả cần:

- **幂等键（Idempotency key）**:防重复执行。
- **前置条件检查（Precondition check）**: xác nhận trạng thái vẫn phù hợp với nội dung đã được phê duyệt.

### 动作后验证 (trình kiểm tra sau hành động)

工具返回 200不是验证──真实验证重新读取目标状态, xác nhận tác dụng phụ xảy ra──模式包括:

- Database cập nhật:`UPDATE ... RETURNING *`,再断言回行符合预期状态――
- 邮件发送: nộp sau trong đã gửi thư 检查消息 ID。
- 文件写入:回读文件并计算哈希──
- API 调用: tiếp theo đối với mục tiêu nguồn lực `GET`

Thất bại chứng minh có nghĩa là tình trạng bất thường đã biết, bắt đầu quay lại.

### 回滚计划(Rollback kế hoạch)

Trước đề xuất sau nộp bài học thứ 15 của mỗi có chất lượng hậu quả động tác đều mang lại kế hoạch quay lại:

- **带内回滚（In-band rollback）**: tác dụng phụ ngược trực tiếp,`INSERT`后 `DELETE`, gửi sau`Send-correction-email`
- **补偿事务（Compensating transaction）**:用新动作抵消原动作,标准 SAGA 模式──
- **带外回滚（Out-of-band rollback）**: báo cảnh sát nhân loại 暂停工作流 保留异常状态调查

Không hoạt động quay lại (không thể hủy bỏ) phải được trong đề xuất rõ ràng.

### 欧盟 AI 法案第 14 条的运行解读(EU AI Act Điều 14 đọc hoạt động)

第 14 条 yêu cầu hệ thống cao风险有效人工监督──实施者在运行层解读为:

- 审计者可查询检查点──
- Tròn đã tập luyện, ít nhất một lần từ cuối đến cuối thử nghiệm.
- 重新部署 vẫn giữ hồ sơ kiểm toán, điểm kiểm tra sau đó phải cung cấp lưu trữ lâu dài.
- 验证失败告警,而非静默写日志──

Nếu dòng công việc nộp trong sự sụp đổ, phục hồi, hoàn thành các tác dụng phụ, nhưng không xác minh thêm đường quay trở lại, bạn không thể vượt qua điều 14 kiểm tra.

### 关键失效模式:重复执行(Phương thức thất bại mạnh: thực hiện hai lần)

Các tai nạn sản xuất phổ biến nhất trong lĩnh vực này:

1. 动作获批, 等键 k⋅
2. 提交开始,执行, trả lại 200。
3. 持久化已提交状态前崩──
4. 恢复后见已批准但未提交,重新执行──
5. 副作用 xảy ra hai lần.

缓解: thực hiện trước kéo dài  thực hiện trong 意图,带等键 thực hiện, chỉ trong động tác sau khi kiểm tra thành công chỉ đánh dấu  đã gửi . Nếu động tác xảy ra và tình trạng viết thất bại,就知道应验证并必要时重试; Nếu tình trạng viết thành công và động tác thất bại,就恢复路径验证并确保恰好执行一次.

```figure
checkpoint-replay
```

## 实际应用( Sử dụng nó)

`code/main.py` thực hiện带检查点、等性、前置条件检查、验证和回滚的工作流──驱动程序模拟四种场景:正常运行、崩后重试(等检查阻止重复执行)

## 交付成果(Ship It)

`outputs/skill-rollback-rehearsal.md`Để đề xuất quy trình làm việc thiết kế quay lại diễn tập kiểm tra, và kiểm tra kiểm tra điểm sau cuối của quỹ đạo kiểm tra kéo dài.

## 练习(Các bài tập)

1. 运行 `code/main.py`,验证四场景――提交中崩场景需要确认跨重试动作恰好执行一次――

2. 修改先标完成,再执行模式,让状态写入发生在动作后.

3. Để thực hiện các động tác sản xuất cụ thể như: 向 Slack 频道发帖设计回滚计划,分类为带内、补偿、带外并解释──

4. 选择熟悉工作流,找出全部状态转移,标注持久性要求(持久化 / 不持久化),统计当前未持久化的转移──

5. 设计端到端回滚演练测试,运行真实工作流、使其崩、确认回滚路触发──测试断言什么?

## 关键术语(Key Terms)

| 术语 | 常见说法 | 实际含义 |
|---|---|---|
| 检查点（Checkpoint） | “存档点” | 每次图状态转移都持久化 |
| 租约（Lease） | “工作进程声明” | 执行某次运行的短期声明，崩溃后过期 |
| 前置条件（Precondition） | “状态门禁” | 断言状态仍符合获准动作 |
| 动作后验证（Post-action verify） | “回读检查” | 确认副作用确实在目标系统发生 |
| 带内回滚（In-band rollback） | “直接撤销” | 用逆操作逆转副作用 |
| 补偿事务（Compensating transaction） | “SAGA 撤销” | 用新动作抵消原动作 |
| 先标记完成（Mark-as-done-first） | “状态写入顺序” | 从提交返回前持久化已提交状态 |
| 第 14 条（Article 14） | “欧盟 AI 法案人工监督” | 运行要求：可查询检查点、已演练回滚、可审计轨迹 |

## 延伸阅读(Vì tiếp tục đọc)

- [Microsoft Agent Framework：检查点与 HITL](https://learn.microsoft.com/en-us/agent-framework/workflows/human-in-the-loop): kiểm tra điểm cơ chế 租约恢复。
- [Cloudflare Agents：人在回路](https://developers.cloudflare.com/agents/concepts/human-in-the-loop/):Thể vật bền 作为状态底座──
- [欧盟 AI 法案第 14 条：人工监督](https://artificialintelligenceact.eu/article/14/):监管基线。
- [Anthropic：在实践中衡量智能体自主性](https://www.anthropic.com/research/measuring-agent-autonomy): Long-time workflow có thể tin cậy
- [Anthropic：Claude Code Agent SDK 智能体循环](https://code.claude.com/docs/en/agent-sdk/agent-loop):Claude Code Routines 工作流形态。
