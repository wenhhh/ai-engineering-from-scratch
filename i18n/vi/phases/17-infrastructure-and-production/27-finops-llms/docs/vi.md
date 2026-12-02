# LLM của FinOps:单位经济性与多租户归因(FinOps cho LLM  Đơn vị kinh tế và Multi-Tenant Attribution)

> 传统 FinOps 无法直接处理 LLM 支出. 成本来自词元交易,而不是资源运行时间. 标签也无法直接映射,因为 API 调用是交易,不是资产. 提示词设计. 上下文窗口. 输出长度等工程决策同时也是财务决策.`user_id`) dùng cho việc định giá và tăng mua ghế; theo nhiệm vụ`task_id`+ `route`(v) sử dụng cho các sản phẩm chức năng và chi phí ưu tiên; theo thuê`tenant_id`(v) dùng trong các đơn vị kinh tế và kéo dài. Từ phần phân chia thành các lời khuyên. Từ, công cụ, ký ức, đáp ứng bốn tầng, kết hợp thành một thùng chi phí sẽ che giấu chi phí. Các sản phẩm của nhiều nhà thuê bao được giới hạn theo quy trình chi phí: theo dòng thuê nhà giới hạn, giá trị lên đến 23 lần giá trị cao nhất dự kiến, xác định trở lại 429 và sau khi thử nghiệm; chi phí hàng ngày giới hạn lên đến 1.53 lần giá trị hợp đồng lên, kích hoạt giới hạn lưu lượng nhận và báo cáo; chi phí z điểm > 4 lần kích hoạt khi phát hành dừng khẩn cấp, tự động tạm dừng và gọi nhân viên.

**Type:** Learn
**Languages:** Python, TypeScript（标准库，带紧急停止开关的简化成本归因模拟器）
**Prerequisites:** 阶段 17 · 13（可观测性），阶段 17 · 14（缓存）
**Time:** ~60 分钟

## Học tập mục tiêu (Sự học tập mục tiêu)

- 解释 传统 FinOps 标签与档位为何无法直接处理 LLM 支出,并指出三个新归因维度──
- 列出提示词、工具、记忆、响应四个词元层, giải thích một cái phí桶 tại sao sẽ che đậy chi phí.
- 为多租户产品设计分级约束:限流 → 支出上限 → 紧急停止开关――
-  chọn mỗi lần đã giải quyết truy vấn hoặc chi phí cho mỗi sản phẩm như là chỉ số đơn vị, thay vì số tiền mỗi triệu từ.

## 问题(Vấn đề)

Tài khoản cho thấy 40.000 đô la, nhưng bạn không biết:
- n thuê nhà đã chi tiền này.
- 哪项产品功能驱动支出──
- Có hay không có người dùng duy nhất lạm dụng;;
- 元凶是提示词膨胀、工具调用,还是记忆放大──

Ứng dụng tích hợp nhãn bên cung cấp phù hợp với EC2、S3 và các nguồn tài nguyên đám mây, vì nhãn sẽ truyền đến tài khoản chi tiết.

## 概念(The Concept)

### 三个归因维度 (Tri chiều tính phân bổ)

**按用户（per-user）**, sử dụng `user_id`: ai đã chi tiêu nhiều tiền.

**按任务（per-task）**, sử dụng `task_id`+ `route`: Các sản phẩm nào có chức năng chi tiêu nhiều tiền.

**按租户（per-tenant）**, sử dụng `tenant_id`: khách hàng có lợi ;; dùng cho đơn vị kinh tế ;; giá cả và giá trị hạng ;;

Từ ngày đầu tiên, việc làm lại là tồi tệ hơn.

### 四个词元层 (tứ lớp biểu tượng)

| 层 | 示例 | 典型总量占比 |
|-------|---------|---------------------|
| 提示词（Prompt） | 系统与用户输入 | 40–60% |
| 工具（Tool） | 回传给模型的工具调用结果 | 20–40%，智能体工作负载 |
| 记忆（Memory） | 先前对话或检索文档 | 10–30% |
| 响应（Response） | 模型输出 | 10–30% |

Đặt bốn tầng vào cùng một thùng phí, sẽ làm cho tối ưu hóa thiếu cơ sở.

### 分级约束(Càn cột thực thi)

1. **按租户限流（rate limit）**: dự đoán đỉnh trị 23倍──返回带 `Retry-After`Người thuê sẽ gặp hạn chế, nhưng sẽ không nhận được khoản thanh toán bất ngờ.

2. **按租户每日支出上限（daily spend cap）**: Hợp đồng giới hạn lên 1,53 倍──触发后收紧限流,并通知客户成功团队──

3. **紧急停止开关（kill switch）**: đối với thuê cơ sở, chi tiêu điểm z >4。 tự động tạm dừng thuê, gọi nhân viên nhân viên,并 nâng cấp cho vận chuyển维与客户成功团队。

### 归因模式(Tình thức phân loại)

- **打标签后聚合（tag-and-aggregate）**: viết vào dữ liệu yêu cầu đầu, sau đó tập hợp.
- **遥测关联器（telemetry joiner）**Thông qua ID theo dõi 关联链路与账单――准确率最高,成熟团队采用这种方式――
- **抽样与外推（sampling + extrapolation）**: rút mô 510% 后乘倍数──粗估支出成本低,但会漏掉长尾──
- **基于模型的分摊（model-based allocation）**: Thường quay lại suy đoán các yếu tố thúc đẩy chi phí, được sử dụng cho dữ liệu lịch sử không có nhãn.
- **事件溯源（event-sourced）**Đánh giá như một sự kiện trong dòng chảy, như Kafka / Kinesis, thực时处理.
- **实时流处理（real-time streaming）**Đài bảng trong 2 giây cấp mới.

### 单位指标是每项成果成本(Cost per X là chỉ số đơn vị)

Mỗi triệu từ đô la là ngôn ngữ nhà cung cấp.

- Mỗi trang đã giải quyết chi phí của đơn khách hàng.
- Chi phí của mỗi bài viết
- Chi phí của mỗi nhiệm vụ thành công của một người thông minh.
- Mỗi người dùng sẽ có một phút để trả giá.

Để kết quả của sản phẩm có kết nối với chi phí, nếu không thì tối ưu hóa không có điểm nào.

### 成本归因链路结构(Phương thức theo dõi tính toán chi phí)

```
trace_id: abc123
  user_id: u_42
  tenant_id: t_7
  task_id: task_classify_doc
  route: model_haiku
  layers:
    prompt_tokens: 1800
    tool_tokens: 600
    memory_tokens: 400
    response_tokens: 150
  cost_usd: 0.0135
  cached_input: true
  batch: false
```

Mỗi lần调用 đều phát hành bản ghi này, lưu vào hồ dữ liệu, theo từng kích thước tập hợp. Nó thuộc về giai đoạn 17 · 13 của khả quan.

### 叠加节省的技术组合(Lưu trữ hợp chất)

组合为缓存 + 批处理 + 路由 + 网关──四者都使用时:
- L2 缓存 (阶段 17 · 14): nhập khẩu chi phí giảm xuống còn 1/10
- 批处理 (阶段 17 · 15): 5折。
- 路由到低成本模型 (阶段 17 · 16): chi phí giảm 60%
- 网关效率 (阶段 17 · 19):冗余与重试──

Kết quả tốt nhất có thể đạt được khoảng 510% chi phí đơn giản.

### 应记住的数字(Các con số bạn nên nhớ)

- 归因维度: người dùng, nhiệm vụ, thuê nhà.
- 四个词元层:提示词、工具、记忆、响应──
- 紧急停止开关: chi tiêu điểm z >4
- Chỉ số đơn vị: Chi phí truy vấn đã được giải quyết mỗi lần, không phải là số tiền USD mỗi triệu từ.
- 叠加优化:可能降至基准约510%

```figure
i4-spend-ladder
```

## 动手使用(Tận dụng nó)

`code/main.py`模拟带三级约束的多租户 LLM 服务,注入一个滥用租户,展示紧急停止开关触发

## 交付成果(Ship It)

本课产 出 `outputs/skill-finops-plan.md` Nó dựa trên sản phẩm và quy mô, thiết kế thuộc về mô hình và phân loại.

## 练习(Các bài tập)

1. 运行 `code/main.py`                                                                                                                                                                                                                                                              
2. 设计按租户,按任务的成本仪表盘.
3. Các đơn vị kinh tế của nhà thuê lớn nhất là负面.
4. 计算客服产品每张已解决工单的成本: mỗi工单 3M词元, mỗi ngày khoảng 800 张工单, tất cả các nhập khẩu đều theo GPT-5 缓存费率 $0.125/M(发布时标价;请查查实时费率表)计算──
5. 论证事后补标是否可能有效,何时可以接受?

## 关键术语(Key Terms)

| 术语 | 常见说法 | 实际含义 |
|------|----------------|------------------------|
| 按用户归因（Per-user attribution） | “用户级成本” | 每次调用都标记 `user_id` |
| 按任务归因（Per-task attribution） | “功能成本” | `task_id` + `route` 标识产品功能 |
| 按租户归因（Per-tenant attribution） | “客户成本” | `tenant_id`，用于单位经济性 |
| 四个词元层（Four token layers） | “成本层” | 提示词 + 工具 + 记忆 + 响应 |
| 限流（Rate limit） | “429 防护” | 网关执行的租户级上限 |
| 每日支出上限（Daily spend cap） | “每日额度” | 带告警的租户预算 |
| 紧急停止开关（Kill switch） | “自动暂停” | 支出 z-score >4 触发自动停用 |
| 每次解决成本（Cost per resolved） | “产品单位指标” | 成本关联产品结果，而非词元 |
| 遥测关联器（Telemetry joiner） | “链路到账单” | 准确率最高的归因模式 |
| 叠加优化（Stacked optimization） | “缓存、批处理、路由、网关” | 叠加节省至基准的约 5–10% |

## 延伸阅读(Vì tiếp tục đọc)

- [FinOps Foundation：AI 的 FinOps 概览](https://www.finops.org/wg/finops-for-ai-overview/)
- [FinOps School：2026 年单位成本指南](https://finopsschool.com/blog/cost-per-unit/)
- [Digital Applied：2026 年 LLM 智能体成本归因](https://www.digitalapplied.com/blog/llm-agent-cost-attribution-guide-production-2026)
- [PointFive：Azure OpenAI 中的托管 LLM](https://www.pointfive.co/blog/finops-for-ai-economics-of-managed-llms-in-azure-open-ai)
