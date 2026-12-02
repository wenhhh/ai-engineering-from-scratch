# Địa điểm đáng tin cậy của AI: nhiều sự kiện thông minh 运行手册与预测检测(SRE cho AI  Multi-Agent Incident Response, Runbook, Kỹ thuật phát hiện dự đoán)

> AI SRE  thông qua RAG  để LLM dựa trên cơ sở hạ tầng dữ liệu (日志、运行手册、服务拓) dựa trên, tự động xử lý khảo sát, hồ sơ ghi chép và giai đoạn phối hợp. Mô hình cấu trúc năm 2026 là nhiều bộ trí thông minh sắp xếp:日志、 chỉ mục、运行手册 như các bộ trí thông minh chuyên dụng được giám sát bởi các bộ trí thông minh phối hợp; AI đưa ra giả định và hỏi, phê duyệt nhân tạo cần quyết định. Datadog Bits AI và Azure SRE Agent API có nghĩa là giao hàng sản phẩm quản lý.

**Type:** Learn
**Languages:** Python, TypeScript（标准库，简化的多智能体事件初步诊断模拟器）
**Prerequisites:** 阶段 17 · 13（可观测性），阶段 17 · 24（混沌工程）
**Time:** ~60 分钟

## Học tập mục tiêu (Sự học tập mục tiêu)

- 绘制多智能体 AI SRE 架构:监督智能体、日志/指标/运行手册专用智能体,以及人工审批门禁──
- 解释 tại sao tự động sửa chữa nên bị giới hạn trong khởi động lại Pod 恢复部署, chứ không phải cấu trúc dịch vụ tái cấu trúc rộng rãi.
- 指出 NeuBird Hawkeye's đối kháng mô hình đánh giá: hai mô hình phù hợp tăng độ tin tưởng, không phù hợp tăng cấp xử lý.
- 引用 MIT 提前检测 89% kết quả của故障,并说明运维约束: không có dự đoán của kế tiếp chỉ là một bộ dụng cụ.

## 问题(Vấn đề)

值班工程师凌晨3点收到警报:结账服务错误率高──他查看 Datadog、Loki、三份运行手册和部署日志──30分钟后才发现根因是KV 缓存增长导致VLLM内存不足(OOM)──重启 Pod 后,错误消失──

Trong năm 2026, cuộc khảo sát có thể tự động hóa trong 20 phút trước.

完全自主修复是另一个问题──重启 Pod:安全──扩大 GPU 池:策略允许时安全──重新设计服务架构:绝对不行──关键是明确划出狭窄权限边界──

## 概念(The Concept)

### 多智能体架构(Phương pháp kiến trúc đa đại lý)

```
             事件
              │
              ▼
          监督智能体
         /    |    \
        ▼     ▼     ▼
   日志智能体 指标智能体 运行手册智能体
        │     │     │
        └─────┴─────┘
              │
              ▼
          假设与证据
              │
              ▼
           人工审批
              │
              ▼
        行动（有限集合）
```

监督智能体将事件拆为子查询――专用智能体可访问日志搜索、PromQL、文档检索等工具――监督智能体综合结果,将假设和证据呈现给人工――人工批准或调整调查方向――

### 自动修复范围(Tầm xử lý tự động)

**安全的有限操作**: Rồi khởi động Pod 恢复指定部署  mở rộng nguồn lực trong phạm vi phê duyệt  kích hoạt chức năng phê duyệt 

**不安全的广泛操作**: thay đổi dịch vụ mở rộng, thay đổi giới hạn tài nguyên, triển khai mã mới, thay đổi IAM, thay đổi cơ sở dữ liệu.

宣称设置后就不用管的说法夸大能力──随着AI SRE trưởng thành, tập hợp hoạt động an toàn sẽ mở rộng, nhưng biên giới thực sự tồn tại──

### đối kháng đánh giá (Nơi đây là:

Hai mô hình phân tích độc lập cùng một sự kiện. Nếu gốc rễ của phán đoán phù hợp, độ tin cậy cao hơn; nếu không phù hợp, thì hướng đến nâng cấp nhân tạo, đồng thời thể hiện hai giả thuyết.

### 运维记忆 (Tưởng thức hoạt động)

团队流动会在不易察觉的情况下削弱传统SRE,因为经验知识随人离开. AI SRE sẽ运行手册和事后复盘存入向量数据库, mỗi khi sự kiện mới xảy ra, AI vẫn có lịch sử hoàn chỉnh.

### 事前事件预测(Tầm đoán trước sự cố)

MIT 2025 nghiên cứu: LLM trong lịch sử 日志、GPU 温度、API 错误模式训练, trong test集提前 1015分钟预测 89% của故障──

现实检查:没有行动的预测只是仪表盘――运维问题是预测到故障后,我们做什么?提前排空流量、呼召值班人员,还是自动扩容?

### 2026 年的产品(Sản phẩm năm 2026)

- **Datadog Bits AI**:Datadog 內托管 SRE 助手。
- **Azure SRE Agent**Đen xanh, sống thật.
- **NeuBird Hawkeye**: đối kháng đánh giá và vận hành ký ức
- **PagerDuty AIOps**: sơ bộ chẩn đoán và tái chẩn đoán
- **Incident.io Autopilot**Sự kiện: sự kiện chỉ huy và phối hợp.

### 运行手册即代码(Runbook như mã)

运行手册正从 Confluence 页面演进为版本化 Markdown, sử dụng triệu chứng, giả định,验证,行动等结构化章节。 结构化运行手册能改善RAG 检索。 bất kỳ AI SRE 推进都应先将非结构化运行手册改为结构化形式──

### 应记住的数字(Các con số bạn nên nhớ)

- MIT 提前检测:89% của故障,提前 1015 分钟──
- 多智能体初步诊断:监督智能体 + 日志/指标/运行手册智能体 + 人工。
- 安全自动修复集合: tái khởi động Pod、恢复部署、在边界扩缩──
- Đối với đánh giá đối kháng: hai mô hình phân tích độc lập, phù hợp để tăng độ tin tưởng.

```figure
i4-incident-agents
```

## 动手使用(Tận dụng nó)

`code/main.py`模拟多智能体初步诊断:日志智能体发现错误,指标智能体发现 CPU 激增,运行手册智能体匹配已知问题――监督智能体对假设排序――

## 交付成果(Ship It)

本课产 出 `outputs/skill-ai-sre-plan.md` Nó dựa trên quy hoạch, số lượng sự kiện và sự trưởng thành của đội, thiết kế chương trình tiếp thị AI SRE

## 练习(Các bài tập)

1. 运行 `code/main.py` Nếu日志 và chỉ số khác nhau, giám sát thông minh sẽ giải quyết được như thế nào?
2. Để dịch vụ của bạn được xác định, hãy tự động sửa lại động tác của mình.
3. 编写结构化运行手册模板,包含章节、必填字段和验证命令──
4. 预测检测提前 12 分钟触发. Chiến lược của bạn là gì: gọi nhân viên dự phòng 提前排空, hay cả hai làm?
5. 论证三人团队 nên áp dụng AI SRE vào năm 2026, vẫn chờ đợi.

## 关键术语(Key Terms)

| 术语 | 常见说法 | 实际含义 |
|------|----------------|------------------------|
| AI SRE | “值班智能体” | 由 LLM 支持的事件调查与协调 |
| 监督智能体（Supervisor agent） | “编排器” | 将事件拆为子查询的顶层智能体 |
| 专用智能体（Specialized agent） | “领域智能体” | 可访问日志、指标、运行手册工具的子智能体 |
| 自动修复（Auto-remediation） | “AI 来修” | 有限的预批准动作，不是广泛重构架构 |
| 运维记忆（Operational memory） | “向量化运行手册” | 向量数据库中的复盘与运行手册，供 RAG 使用 |
| 对抗式评估（Adversarial eval） | “双模型检查” | 独立分析，一致则提高置信度 |
| NeuBird Hawkeye | “对抗式的那个” | 采用对抗式评估与记忆模式的产品 |
| Bits AI | “Datadog 的 SRE 智能体” | Datadog 托管的 AI SRE |
| 事前事件预测（Pre-incident prediction） | “提前检测” | 提前 10–15 分钟预测故障 |

## 延伸阅读(Vì tiếp tục đọc)

- [incident.io：2026 年 AI SRE 完整指南](https://incident.io/blog/what-is-ai-sre-complete-guide-2026)
- [InfoQ：以人为中心的 SRE AI](https://www.infoq.com/news/2026/01/opsworker-ai-sre/)
- [DZone：2026 年 SRE 中的 AI](https://dzone.com/articles/ai-in-sre-whats-actually-coming-in-2026)
- [Datadog Bits AI 产品页](https://www.datadoghq.com/product/bits-ai/)
- [NeuBird Hawkeye 产品页](https://www.neubird.ai/)
- [awesome-ai-sre 资源列表](https://github.com/agamm/awesome-ai-sre)
