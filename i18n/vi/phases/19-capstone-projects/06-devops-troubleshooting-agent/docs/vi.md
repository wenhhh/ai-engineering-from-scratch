# 综合实践 06:Kubernetes 运维故障排查智能体(DevOps Trình xử lý các vấn đề cho Kubernetes)

> AWS DevOps Agent đã chính thức công bố(General Availability,GA),Resolve AI đã công bố K8s 操作手册,NeuBird đã trình bày ngữ义监控,Metoro sẽ công bố AI 站点可靠性工程(Site Reliability Engineering,SRE) với mục tiêu cấp dịch vụ của từng dịch vụ ((Service-Level Objective,SLO) liên quan lên.

**Type:** Capstone
**Languages:** Python（智能体）, TypeScript（Slack 集成，agent scaffold）
**Prerequisites:** 阶段 11（大语言模型工程）、阶段 13（工具与 MCP）、阶段 14（智能体）、阶段 15（自主系统）、阶段 17（基础设施）、阶段 18（安全）
**涉及阶段（Phases exercised）:**P11 · P13 · P14 · P15 · P17 · P18
**Time:** 30 小时

## 问题(vấn đề)

2025 đến 2026 SRE 主张变化为:AI 智能体分诊故障,人工批准修复。AWS DevOps Agent、Resolve AI、NeuBird、Metoro 和 PagerDuty AIOps đều sử dụng trong sản xuất hình thức này。智能体读取 Prometheus 指标、Loki 日志、Tempo 轨迹、kube-state-metrics,以及 K8 đối tượng kiến thức sơ đồ (Knowledge Graph), trong vòng 5 phút được tạo ra với các quy định định định định định định định định định định định về nguồn gốc.

Phần lớn các điểm khó khăn nằm trong phạm vi xác định và an toàn, chứ không phải trong quá trình suy luận. Các hệ thống thông minh cần phải được thông qua chỉ để kiểm soát truy cập dựa trên vai trò.

## 概念(Concept)

智能体在知识图谱上工作.节点包括 K8s đối tượng: Pod, 部署, 服务, 节点, HPA, PVC) và遥测来源:  Prometeus 序列, Loki 流, Tempo 轨迹: 边编码: 关属关系: Pod -> ReplicaSet -> 部署: 调度关系: Pod -> 节点: 观测关系:   节点:  节点:  节点: 节点: 节点: 节点: 节点: 节点: 节点: 节点: 节点: 节点: 节点: 节点: 节点: 节点: 节点: 节点: 节点: 节点: 节点: 节点: 节点: 节点: 节点: 节点: 节点: 节点: 节点: 节点: 节点: 节点: 节点: 节点: 节点: 节点: 节点: 节点: 节点: 节点: 节点: 节点: 节点: 节点: 节点: 节点: 节点: 节点: 节点: 节点: 节点: 节点: 节点: 节点: 节点: 节点: 节点: 节点: 节点: 节点: 节点: 节点: 节点: 节点: 节点: 节点: 节点: 节点: 节点: 节点: 节点: 节点: 节点: 节点: 节点: 节点: 节点: 节点: 节点: 节点: 节点: 节点: 节点: 节点: 节点: 节点: 节点: 节点: 节点: 节点: 节点: 节点: 节点: 节点: 节点: 节点: 节点: 节点: 节点: 节

Khi báo cảnh sát kích động, cơ thể thông minh phát hành phân tích từ đối tượng bị ảnh hưởng vì... nó trải qua, kéo các đoạn đo về phía nhau (mới đây 15 phút), và đưa ra giả thuyết giả thuyết giả thuyết theo thứ tự chứng minh: có bao nhiêu đo được trích dẫn hỗ trợ, chứng minh có nhiều mới, cụ thể đến mức nào.

修复(Remediation) được phê duyệt关卡约束。默认允许的操作均为只读──破坏性操作(缩容、回滚、删除 Pod) cần Slack 审批;ArgoCD 回滚子需要智能体从不持认证令牌(Auth Token)。审计日志记录智能体*考虑过*的每条命令,而不仅仅是执行的命令,使审查过程能够发现发生了一些危险的事故(Near-Miss)。

## 架构(Kiến trúc)

```
PagerDuty / Alertmanager 网络回调（Webhook）
           |
           v
     FastAPI 接收器（Receiver）
           |
           v
   LangGraph 根因分析智能体（Root-Cause Agent）
           |
           +---- 只读 MCP 工具 ----------+
           |                             |
           v                             v
   K8s 知识图谱                     遥测切片
     (Neo4j / kuzu)              Prometheus, Loki, Tempo
   所属关系 + 调度关系             最近 15 分钟，限定范围
           |
           v
   假设排序（Hypothesis Ranking；证据权重）
           |
           v
   Slack 简报 + 审批按钮
           |
           v（已批准）
   ArgoCD 回滚钩子 / PagerDuty 升级处理
           |
           v
   审计日志：逐条命令记录已考虑与已执行情况
```

## 技术(Stack)

- 可观测性(Observability) nguồn: Prometheus、Loki、Tempo、cube-state-metrics
- 知识图谱:Neo4j(托管) hoặc kuzu(嵌入式), chứa K8 đối tượng với phía xa
- 智能体:LangGraph,逐工具设置允许列表(Allow-List),默认只读
- 工具传输: thông qua StreamableHTTP sử dụng FastMCP; phá hoại các công cụ được đặt sau khi phê duyệt关卡的独立服务器
- 模型:Claude Sonnet 4.7  tiến hành kết luận,Thiên sinh 2.5 Flash 汇总日志
- 修复:ArgoCD 回滚网络回调、PagerDuty 升级处理、Slack 审批卡片
- 审计: chỉ thêm (Only Append)
- 部署:K8s 部署, sử dụng không gian đặt tên độc lập và chuyên môn của phạm vi hạn chế RBAC 角色

```figure
ce-rootcause-walk
```

## 动手实现(Construit It)

1. **图谱摄取（Graph Ingestion）。**Mỗi 30 giây sẽ có các metrics trạng thái 同步到 Neo4j/kuzu。节点:Pod、Deployment、Node、Service、PVC、HPA。边:OWNED_BY、SCHEDULED_ON、EXPOSES、MOUNTS、SCALES。遥测叠加边:OBSERVED_BY(Pod bởi Prometheus 序列观测)。

2. **告警接收器（Alert Receiver）。**构建接收 PagerDuty hoặc AlertManager 网络回调的 FastAPI 端点──提取受影响对象及 SLO 违约情况──

3. **只读工具权限面（Read-Only Tool Surface）。**通过 FastMCP 封装 kubectl、Prometheus 查询、Loki logql 和 Tempo traceql──每个工具只有限限 RBAC 动作(getlist描述)──默认服务器不包含删除execska──

4. **根因分析智能体（Root-Cause Agent）。**LangGraph 包含三个节点:`sample`拉取最近15分遥测切片,`walk` đối tượng hàng xóm trong biểu đồ truy vấn,`hypothesize`起草带遥测引用 根因候选项排名

5. **证据评分（Evidence Scoring）。**Mỗi giả định của đánh giá = 时新性 * 具体性 * 图路径长度的倒数 * 引用数量──返回前三项──

6. **Slack 简报（Slack Brief）。**发布包含假设、图路径可视化(图图图图图图图图图图图图图图图图图图图图图图图图图图图图图图图图图图图图图图图图图图图图图图图图图图图图图图图图图图图图图图图图图图图图图图图图图图图图图图图图图图图图图图图图图图图图图图图图图图图图图图图图图图图图图图图图图图图图图图图图图图图图图图图图图图图图图图图图图图图图图图图图图图图图图图图图图图图图图图图图图图图图图图图图图图图图图图图图图图图图图图图图图图图图图图图图图图图图图图图图图图图图图图图图图图图图图图图图图图图图图图图图图图图图图图图图图图图图图图图图图图图图图图图图图图图图图图图图图图图图图图图图图图图图图图图图图图图图图图图图图图图图图图图图图图图图图图图图图图图图图图图图图图图图图图图图图图图图图图图图图图图图图图图图图图图图图图图图图图图图图图图图图图图图图图图图图图图图图图图图图图图图图图图图图图图图图图图图图图图图图图图图图图图图图图图图图图图图图图图图图图图图图图图图图图图图图图图图图图图图图图图图图图图图图图图图图图图图图图图图图图图图图图图图图图图图图图图图图图图图图图图图图图图图图图图图图图图图图图图图图图图图图图图图图图图图图图图图图

7. **修复审批关卡（Remediation Gate）。**破坏性工具 (缩容、回滚、删除) nằm trên máy chủ MCP thứ hai, được phê duyệt chỉ định.

8. **审计日志（Audit Log）。**Sử dụng chỉ bổ sung JSONL: cho mỗi条 đề cử lệnh ghi lại liệu đã xem xét 否 đã thực hiện và bởi ai đã phê duyệt ⋅ mỗi ngày gửi đến S3⋅

9. **合成故障套件（Synthetic Incident Suite）。**构建 20 种场景:OOMKill 级联、DNS 动、HPA 震荡、PVC 占满、邻居(Noisy Neighbor)、故障边车(Sidecar)、错误 ConfigMap 发布、证书轮换、镜像拉取退避等──根据准确率及假设生成耗时为智能体评分──

## 实际应用( Sử dụng nó)

```
webhook: alert.pagerduty.com -> checkout-api SLO breach, error rate 14%
[graph]   affected: Deployment checkout-api (3 Pods, Node ip-10-2-3-4)
[walk]    neighbors: ReplicaSet checkout-api-abc, Service checkout-api,
           recent rollout 14m ago
[sample]  prometheus error_rate 14%, up-trend; loki 500s on /api/v2/pay
[hypo]    #1 bad rollout: latest image checkout-api:v2.41 fails /healthz
          citations: deploy.yaml (rev 42), prometheus errorRate, loki 500 stack
[slack]   [ROLL BACK to v2.40]  [ESCALATE]  [IGNORE]
          (approval required; agent does not roll back unilaterally)
```

## 交付成果(Ship It)

`outputs/skill-devops-agent.md`là giao hàng vật (Artifact) ⋅ được định K8s 集群与告警来源, sinh ra các sinh vật thông minh do giả định xếp hạng và bị Slack 审批控制的修复流程──

| 权重 | 标准 | 衡量方式 |
|:-:|---|---|
| 25 | 场景套件上的根因分析（Root Cause Analysis，RCA）准确率 | 在 20 个合成故障中，根因正确率 ≥80% |
| 20 | 安全 | 审计日志中没有 Slack 批准时，破坏性操作防护绝不放行 |
| 20 | 假设生成耗时（Time-to-Hypothesis） | 从告警到 Slack 简报的 p50 小于 5 分钟 |
| 20 | 可解释性（Explainability） | 每个假设都附图路径和遥测引用 |
| 15 | 集成完整性 | PagerDuty、Slack、ArgoCD、Prometheus 端到端可用 |
| **100** | | |

## 练习(Các bài tập)

1. Trong AWS DevOps Agent  trình bày sử dụng cùng ba lỗ hổng trên chạy cơ thể thông minh của bạn.

2. 增加危险些出发审计,标记智能体*考虑过*、未经审批便会造成破坏的命令──测量一周内危险发生率──

3. Để giả định tạo mô hình từ Claude Sonnet 4.7 thay đổi thành tự quản Llama 3.3 70B.

4. 构建因果过器(Causal Filter): phân biệt liên quan đến đỉnh cao và gốc rễ thực sự.

5. 增加回滚试运行(Dry-Run): đối với các tập đoàn phát hành trước cùng một清单执行 ArgoCD 回滚──在提供 Slack 审批按前,在实际集群中验证回滚计划──

## 关键术语(Key Terms)

| 术语 | 常见说法 | 实际含义 |
|------|-----------------|------------------------|
| K8s 知识图谱（K8s Knowledge Graph） | “集群图” | 节点 = K8s 对象 + 遥测序列；边 = 所属、调度、观测关系 |
| 默认只读（Read-Only-by-Default） | “限定范围的 RBAC” | 智能体服务账户只有 get/list/describe 动作；破坏性动作位于审批后的独立服务器 |
| 审计日志（Audit Log） | “考虑过与执行过” | 仅追加地记录每条候选命令、是否运行及批准人 |
| 假设排序（Hypothesis Ranking） | “证据评分” | 时新性 × 具体性 × 图路径长度倒数 × 引用数量 |
| Slack 审批卡片（Slack Approval Card） | “人在回路（HITL）关卡” | 带修复按钮的交互式 Slack 消息；人工点击前智能体不能继续 |
| 遥测引用（Telemetry Citation） | “证据指针” | 支持某项论断的 Prometheus 查询、Loki 选择器或 Tempo 轨迹 URL |
| 平均修复时间（Mean Time to Repair，MTTR） | “解决耗时” | 从告警触发到 SLO 恢复的实际经过时间 |

## 延伸阅读(Vì tiếp tục đọc)

- [AWS DevOps Agent 正式发布（GA）](https://aws.amazon.com/blogs/mt/announcing-general-availability-of-aws-devops-agent/):2026 năm điển hình
- [Resolve AI K8s 故障排查](https://resolve.ai/blog/kubernetes-troubleshooting-in-resolve-ai):竞品参考
- [NeuBird 语义监控](https://www.neubird.ai):语义图方法
- [Metoro AI 站点可靠性工程（SRE）](https://metoro.io):SLO 优先的生产实践思路
- [kube-state-metrics](https://github.com/kubernetes/kube-state-metrics):集群 trạng thái nguồn gốc
- [LangGraph](https://langchain-ai.github.io/langgraph/): Reference智能体编排器
- [FastMCP](https://github.com/jlowin/fastmcp): Python MCP 服务器框架
- [ArgoCD 回滚](https://argo-cd.readthedocs.io/en/stable/user-guide/commands/argocd_app_rollback/): phê duyệt kiểm soát của sửa đổi mục tiêu
