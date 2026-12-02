# 综合实践 06:Kubernetes 运维故障排查智能体(DevOps Agente de solução de problemas para Kubernetes)

> O agente DevOps da AWS  foi oficialmente lançado ️ Availabilidade Geral, GA), Resolve AI  publicou K8s  operação manual, NeuBird  apresentou 语义监控 ️ Monitoring semântico, Metoro AI 站点可靠性工程 ️ Site Reliability Engineering, SRE) ️ serviço de cada serviço ️ Service-Level Objective, SLO ️ ️ ️ ️ ️ ️ ️ ️ ️ ️ ️ ️ ️ ️ ️ ️ ️ ️ ️ ️ ️ ️ ️ ️ ️ ️ ️ ️ ️ ️ ️ ️ ️ ️ ️ ️ ️ ️ ️ ️ ️ ️ ️ ️ ️ ️ ️ ️ ️ ️ ️ ️ ️ ️ ️ ️ ️ ️ ️ ️ ️ ️ ️ ️ ️ ️ ️ ️ ️ ️ ️ ️ ️ ️ ️ ️ ️ ️ ️ ️ ️ ️ ️ ️ ️ ️ ️ ️ ️ ️ ️ ️ ️ ️ ️ ️ ️ ️ ️ ️ ️ ️ ️ ️ ️ ️ ️ ️ ️ ️ ️ ️ ️ ️ ️ ️ ️ ️ ️ ️  ️ ️ ️ ️ ️ ️ ️ ️ ️   ️ ️  ️ ️ 

**Type:** Capstone
**Languages:** Python（智能体）, TypeScript（Slack 集成，agent scaffold）
**Prerequisites:** 阶段 11（大语言模型工程）、阶段 13（工具与 MCP）、阶段 14（智能体）、阶段 15（自主系统）、阶段 17（基础设施）、阶段 18（安全）
**涉及阶段（Phases exercised）:**P11 · P13 · P14 · P15 · P17 · P18
**Time:** 30 小时

## 问题(Problema)

A SRE de 2025 a 2026 主张变化为:AI 智能体分诊故障,人工批准修复。AWS DevOps Agent、Resolve AI、NeuBird、Metoro 和 PagerDuty AIOps 都在生产中采用这种形态。智能体读取 Prometheus 指标、Loki 日志、Tempo 轨迹、kube-state-metrics,以及 K8s 对象知识图谱 ((Knowledge Graph),在五分钟内生成带遥测引用的根因假排名──未经 Slack 上明确的人工批准,它没有执行有破坏性命令──

A maioria dos pontos de dificuldade está no âmbito de definição e segurança, e não no processo de raciocínio. O sistema inteligente precisa de um controle de acesso baseado em papéis. O sistema deve saber quando ultrapassar sua capacidade e atualizar o processamento.

## 概念(Concept)

智能体在知识图谱上工作──节点包括 K8s a objetos (Pod、Deployment、Service、Node、HPA、PVC) e遥测来源 (Prometeus 序列、Loki 流、Tempo 轨迹) 边编码所属关系 (Prometeus 序列、Tempo 轨迹) 边编码 关属关系 (Prometeus 序列、Prometeus 序列、Prometeus 序列, etc.)

Quando o corpo inteligente sai da base do objeto afetado, ele vai em direção ao sistema de controle de dados, fazendo uma análise de dados e dados.

修复(Remediação) é aprovada关卡约束。默认允许的操作均为只读──破坏性操作(缩容、回滚、删除 Pod) necessita Slack 审批;ArgoCD 回滚子需要智能体从不持认证令牌(Auth Token)。审计日志记录智能体*考虑过*的每条命令,而不仅仅是执行的命令,使审查过程能够发现发生了一些危险的事故(Near-Miss)。

## Arquitetura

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

- 可观测性(Observabilidade) fonte:Prometheus、Loki、Tempo、cube-state-metrics
- Conhecimento:Neo4j(托管) ou kuzu(嵌入式), contendo K8s a objetos e distâncias
- 智能体:LangGraph,逐工具设置允许列表(Allow-List),默认只读
- 工具传输: através de StreamableHTTP usando FastMCP; destrutivos ferramentas colocados em um servidor independente após a aprovação
- 模型:Claude Sonnet 4.7  conduzir por raízes,Gemini 2.5 Flash 汇总日志
- 修复:ArgoCD 回滚网络回调、PagerDuty 升级处理、Slack 审批卡片
- 审计: 仅追加 (só adição) 的结构化日志 (só adição) 考虑执行、批准、结果)
- 部署:K8s 部署, usando espaços de nomeamento independentes e especialidades de estreito alcance RBAC 角色

```figure
ce-rootcause-walk
```

## 动手实现(Construir)

1. **图谱摄取（Graph Ingestion）。**Cada 30 segundos será kube-state-metrics 同步到 Neo4j/kuzu。节点:Pod、Deployment、Node、Service、PVC、HPA──边:OWNED_BY、SCHEDULED_ON、EXPOSES、MOUNTS、SCALES。遥测叠加边:OBSERVED_BY(Pod por Prometheus 序列观测)。

2. **告警接收器（Alert Receiver）。**构建接收 PagerDuty或 AlertManager 网络回调的 FastAPI 端点──提取受影响对象及 SLO 违约情况──

3. **只读工具权限面（Read-Only Tool Surface）。**通過FastMCP 封装 kubectl、Prometheus 查询、Loki logql 和 Tempo traceql──cada ferramenta apenas tem restrição RBAC 动作(getlistdescribe)──默认服务器不包含deleteexecscale──

4. **根因分析智能体（Root-Cause Agent）。**O LangGraph contém três elementos:`sample`- Não, não.`walk`O objeto em questão,`hypothesize`起草带遥测引用 根因候选项排名──

5. **证据评分（Evidence Scoring）。**Cada hipóteses de avaliação = 时新性 * 具体性 * 图路径长度的倒数 * 引用数量──返回前三项──

6. **Slack 简报（Slack Brief）。**发布包含假设、图路径可视化(subimágenes do servidor 染) e anexo do pressão de aprovação, no máximo dirigido a uma operação de revisão。

7. **修复审批关卡（Remediation Gate）。**破坏性工具 (缩容、回滚、删除) está localizado no segundo servidor MCP, recebeu aprovação para a protecção.

8. **审计日志（Audit Log）。**Utilize apenas adicional JSONL: para cada artigo de ordem de candidatura registos de se foi considerado, se foi executado e por quem aprovado.

9. **合成故障套件（Synthetic Incident Suite）。**构建 20 种场景:OOMKill 级联、DNS 动、HPA 震荡、PVC 占满、邻居(Noisy Neighbor)、故障边车(Sidecar)、错误 ConfigMap 发布、证书轮换、镜像拉取退避等──根因准确率及假设生成耗时为智能体评分──

## 实际应用(Use It)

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

## 交付成果(Enviá-lo)

`outputs/skill-devops-agent.md`É um objeto de entrega ([[Artifact]]) │ dado K8s 集群与告警来源, inteligência gerada por suposta classificação e por Slack 审批控制的修复流程──

| 权重 | 标准 | 衡量方式 |
|:-:|---|---|
| 25 | 场景套件上的根因分析（Root Cause Analysis，RCA）准确率 | 在 20 个合成故障中，根因正确率 ≥80% |
| 20 | 安全 | 审计日志中没有 Slack 批准时，破坏性操作防护绝不放行 |
| 20 | 假设生成耗时（Time-to-Hypothesis） | 从告警到 Slack 简报的 p50 小于 5 分钟 |
| 20 | 可解释性（Explainability） | 每个假设都附图路径和遥测引用 |
| 15 | 集成完整性 | PagerDuty、Slack、ArgoCD、Prometheus 端到端可用 |
| **100** | | |

## 练习(Exercícios)

1. Em AWS DevOps Agent  demonstração de uso das mesmas três falhas para operar seu corpo inteligente.

2. 增加危险些出发审计,标记智能体*考虑过*、未经审批便会造成破坏的命令──测量一周内危险发生率──

3. Para calcular a taxa de variação de RCA precisão e o custo do dólar por falha, a teoria de que a produção de um modelo de Claude Sonnet 4.7 é substituída por Llama 3.3 70B

4. 构建因果过器(Causal Filter): distinção relacionada com as vértices da realidade.

5. 增加回滚试运行(Dry-Run): executar o ArgoCD 回滚──在提供 Slack 审批按前,在实际集群中验证回滚计划──

## 关键术语(Condimentos-chave)

| 术语 | 常见说法 | 实际含义 |
|------|-----------------|------------------------|
| K8s 知识图谱（K8s Knowledge Graph） | “集群图” | 节点 = K8s 对象 + 遥测序列；边 = 所属、调度、观测关系 |
| 默认只读（Read-Only-by-Default） | “限定范围的 RBAC” | 智能体服务账户只有 get/list/describe 动作；破坏性动作位于审批后的独立服务器 |
| 审计日志（Audit Log） | “考虑过与执行过” | 仅追加地记录每条候选命令、是否运行及批准人 |
| 假设排序（Hypothesis Ranking） | “证据评分” | 时新性 × 具体性 × 图路径长度倒数 × 引用数量 |
| Slack 审批卡片（Slack Approval Card） | “人在回路（HITL）关卡” | 带修复按钮的交互式 Slack 消息；人工点击前智能体不能继续 |
| 遥测引用（Telemetry Citation） | “证据指针” | 支持某项论断的 Prometheus 查询、Loki 选择器或 Tempo 轨迹 URL |
| 平均修复时间（Mean Time to Repair，MTTR） | “解决耗时” | 从告警触发到 SLO 恢复的实际经过时间 |

## 延伸阅读(Ler mais)

- [AWS DevOps Agent 正式发布（GA）](https://aws.amazon.com/blogs/mt/announcing-general-availability-of-aws-devops-agent/):2026 ano de referência
- [Resolve AI K8s 故障排查](https://resolve.ai/blog/kubernetes-troubleshooting-in-resolve-ai): competências referência
- [NeuBird 语义监控](https://www.neubird.ai):语义图方法
- [Metoro AI 站点可靠性工程（SRE）](https://metoro.io):SLO 优先的生产实践思路 (SLO 优先的生产实践思路)
- [kube-state-metrics](https://github.com/kubernetes/kube-state-metrics): 集群状态来源
- [LangGraph](https://langchain-ai.github.io/langgraph/)Referência:
- [FastMCP](https://github.com/jlowin/fastmcp)Python MCP 服务器框架
- [ArgoCD 回滚](https://argo-cd.readthedocs.io/en/stable/user-guide/commands/argocd_app_rollback/)Objectivo de revisão:
