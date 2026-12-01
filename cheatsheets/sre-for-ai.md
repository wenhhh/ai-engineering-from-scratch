---
id: sre-for-ai
title: AI 系统的 SRE、故障处置与复盘
code: IP
subtitle: 用多智能体分诊 LLM 线上事故、对每次修复动作设审批门禁、撰写有据可查的复盘报告并压缩日志上下文。
hue: 352
sources: phases/17-infrastructure-and-production/23-sre-for-ai, phases/17-infrastructure-and-production/24-chaos-engineering-llm, phases/19-capstone-projects/06-devops-troubleshooting-agent, projects/postmortem-writer, projects/log-volume-reduction-lab
source_hash: 4ca8a87bc544f7a2
---

## 故障现象与处置
type: troubleshooting
from: phases/17-infrastructure-and-production/23-sre-for-ai/code/main.py, phases/17-infrastructure-and-production/23-sre-for-ai/docs/en.md, phases/19-capstone-projects/06-devops-troubleshooting-agent/code/ts/src/agent.ts, phases/19-capstone-projects/06-devops-troubleshooting-agent/docs/en.md, phases/19-capstone-projects/06-devops-troubleshooting-agent/code/main.py, projects/log-volume-reduction-lab/README.md

| 现象 | 原因 | 修复方法 |
|---|---|---|
| checkout 服务错误率飙升 | KV 缓存暴涨导致 vLLM OOM | 重启 Pod 并将 `--gpu-memory-utilization` 降至 0.85 |
| 报错前 GPU 显存已达 98% | 突发并发下 KV 缓存 OOM | 执行标准运行手册 RB-017 |
| 两个模型给出的根因不一致 | 可能存在根因幻觉 | 将双方假设并列呈现并升级人工处理 |
| Pod 在 10 分钟内两次 OOMKilled | 内存请求 256Mi 过低 | 将请求调至 512Mi、上限设为 1Gi |
| auth-svc 陷入 CrashLoopBackOff | 探针路径被改成了 /ready | 将探针路径改回 /healthz |
| 镜像 `checkout-api:v2.41` /healthz 失败 | 14 分钟前发布了错误版本 | 经审批后回滚至 v2.40 |
| `blocked: no slack approval` | 破坏性工具尚无审批人 | 在 Slack 审批卡片通过批准 |
| 上下文中丢失罕见磁盘满日志 | 预算 8 下使用了均匀采样 | 改用 `rarity` 稀疏度优先采样策略 |

## 多智能体故障分诊
type: flow
from: phases/17-infrastructure-and-production/23-sre-for-ai/docs/en.md, phases/17-infrastructure-and-production/23-sre-for-ai/code/main.py

1. **Supervisor**: 将线上故障拆分为若干子查询任务。
2. **Log agent**: 检索日志并找出出现最频繁的错误模式。
3. **Metric agent**: 查询 PromQL，定位错误发生前的 GPU 显存尖峰。
4. **Runbook agent**: 检索运维文档，匹配已知运行手册（Runbook）。
5. **Supervisor**: 归并根因假设；两个及以上智能体达成一致则置信度高。
6. **Human**: 审批或修正根因假设及其支撑证据。
7. **Action**: 仅执行受限的安全动作，例如重启单个 Pod。

## K8s 排障智能体架构
type: architecture
from: phases/19-capstone-projects/06-devops-troubleshooting-agent/docs/en.md

```arch
node | hook | 1,1 | 告警 Webhook | PagerDuty/Alertmanager | client
node | recv | 2,1 | FastAPI 接收器 | 受损对象与 SLO 违约 | process
node | agent | 3,1 | 根因智能体 | 采样/遍历/假设 | model
node | graph | 2,2 | K8s 知识图谱 | 归属与调度关系 | store
node | tele | 3,2 | 遥测切片 | Prometheus/Loki/Tempo | store
node | slack | 4,1 | Slack 简报 | Top-3 与审批按钮 | client
node | argo | 4,2 | ArgoCD 回滚钩子 | 审批通过后触发 | process
node | audit | 4,3 | 审计日志 | 候选与已执行记录 | store
edge | hook | recv | webhook
edge | recv | agent | 告警
edge | agent | graph | 遍历
edge | agent | tele | 近 15 分钟
edge | agent | slack | 排序假设
edge | slack | argo | 已批准
edge | argo | audit | 追加
```

## 修复操作权限边界
type: comparison
from: phases/17-infrastructure-and-production/23-sre-for-ai/docs/en.md, phases/19-capstone-projects/06-devops-troubleshooting-agent/code/main.py, phases/19-capstone-projects/06-devops-troubleshooting-agent/docs/en.md

| 维度 | 安全、窄边界 | 不安全、宽边界 |
|---|---|---|
| Pod 与代码 | 重启单个 Pod | 部署新版本代码 |
| 发布变更 | 回滚指定某次发布 | 修改服务拓扑结构 |
| 容量调整 | 在预批区间内扩缩容 | 修改资源配额上限 |
| 配置与权限 | 启用预先批准的特性开关 | 更改 IAM、修改数据库 |
| RBAC 动词 | get, list, describe | delete, exec, scale |
| 毕业项目工具 | `kubectl_get`, `promql`, `logql` | `kubectl_delete`, `argocd_rollback` |
| 审批门禁 | 立即自动执行 | 必须经过 Slack 人工审批 |

## 假设排序评分公式
type: annotated-code
lang: python
from: phases/19-capstone-projects/06-devops-troubleshooting-agent/code/main.py

```python
def score(self) -> float:
    recency_w = max(0.0, 1.0 - self.recency_mins / 60.0)  # 超过 60 分钟降为 0
    path_w = 1.0 / (1 + self.path_len)  # 图谱路径越短得分越高
    return (recency_w * 0.35 +
            self.specificity * 0.35 +  # 取值 0..1
            min(len(self.citations), 5) / 5 * 0.2 +  # 引用最多计 5 条
            path_w * 0.1)
```

## 运行实验与工具
type: task-table
span: 2
from: phases/17-infrastructure-and-production/23-sre-for-ai/docs/en.md, phases/19-capstone-projects/06-devops-troubleshooting-agent/code/main.py, phases/19-capstone-projects/06-devops-troubleshooting-agent/code/ts/README.md, projects/postmortem-writer/README.md, projects/log-volume-reduction-lab/README.md

| 任务 | 代码 |
|---|---|
| 第 23 课多智能体分诊模拟器 | `code/main.py` |
| 带审批门禁的 K8s 图谱智能体 | `python main.py` |
| Slack 骨架自检与测试 | `npm start` 与 `npm test` |
| 启动 Slack 交互服务端 | `npm run serve` |
| 从示例事件生成复盘数据包 | `go run . --events ../examples/events.jsonl --review ../examples/review.json --out /tmp/incident-packet` |
| 编译日志上下文精简工具 | `rustc --edition 2021 main.rs -o /tmp/log-context` |
| 预算 8 稀疏度优先压缩日志 | `/tmp/log-context fixtures/burst.log 8 rarity /tmp/context.jsonl` |
| 生成罕见模板覆盖率报告 | `python3 main.py fixtures/burst.log /tmp/context.jsonl --out /tmp/coverage.json` |

## 代码中的上限与默认值
type: defaults
from: phases/19-capstone-projects/06-devops-troubleshooting-agent/code/ts/src/slack_verify.ts, projects/log-volume-reduction-lab/solution/main.rs, projects/log-volume-reduction-lab/solution/main.py, projects/postmortem-writer/solution/integration.go

| 设置项 | 默认值 | 说明 |
|---|---|---|
| `REPLAY_WINDOW_SECONDS` | 60 * 5 | 超出窗口的 Slack 请求视为过期 |
| `SIGNATURE_VERSION` | v0 | 基于 `v0:ts:body` 的 HMAC SHA-256 |
| `rare_max` | 2 | 罕见日志模板出现次数上限 |
| 日志输入大小上限 | 1_048_576 | 单位字节，即 1 MiB |
| 日志记录数上限 | 10_000 | 单次输入最大行数 |
| 单行日志长度上限 | 4096 | 每行最大字节数 |
| 事件 JSONL 大小上限 | 2<<20 | 复盘事件文件大小上限 |
| 论断与行动项上限 | 100 | 每份评审各自最多 100 条 |

## 复盘数据包校验规则
type: concepts
from: projects/postmortem-writer/solution/stage1.go, projects/postmortem-writer/solution/stage2.go, projects/postmortem-writer/solution/stage3.go, projects/postmortem-writer/solution/integration.go, projects/postmortem-writer/solution/main.go, projects/postmortem-writer/README.md

- **事件（Event）**: 每行 JSONL 必须包含 `id`、`second`、`kind` 与 `message`。
- **时间线（Timeline）**: 按 `second` 升序排列，时间戳相同时按 ID 排序。
- **论断（Claim）**: 文本非空，且至少引用一个已存在的不同事件 ID。
- **引文（Quote）**: 每条证据 ID 提供的引文必须是原消息的精确子串。
- **审批（Approval）**: 状态为 `approved` 时必须具备匹配的 `sourceSHA256` 与审核人。
- **行动项（Action）**: 状态为 `open`、`doing` 或 `done`；仅 `open` 允许无负责人。
- **输出产物**: 生成 `index.html`、`packet.json` 与 `packet.txt`，权限设为 `0600`。

## 常见错误字符串
type: command-table
from: projects/postmortem-writer/solution/integration.go, projects/postmortem-writer/solution/types.go, projects/log-volume-reduction-lab/solution/main.rs, projects/log-volume-reduction-lab/solution/main.py

| 错误字符串 | 触发原因 |
|---|---|
| `review source changed` | 评审文件中的哈希与事件文件不一致 |
| `approval requires matching source and reviewer` | 已批准论断缺少匹配哈希或审核人 |
| `quote for <id>` | 引文为空或未出现在对应事件消息中 |
| `budget exceeded` | 事件数、论断数或字节数超出上限 |
| `conflict` | 事件 ID 或证据 ID 发生重复 |
| `expected LEVEL<TAB>message` | 日志行中缺少制表符分隔 |
| `group count mismatch` | 压缩上下文计数与源文件不一致 |
| `invalid locator` | `firstLine` 或 `lastLine` 越界 |

## 常见问答
type: qa
from: phases/17-infrastructure-and-production/23-sre-for-ai/docs/en.md, phases/19-capstone-projects/06-devops-troubleshooting-agent/docs/en.md, projects/postmortem-writer/solution/stage4.go, projects/log-volume-reduction-lab/README.md

- **审计日志记录什么？** 记录每条被评估、已执行或获批的命令，以及具体批准人。
- **毕业项目合格线是多少？** 在 20 起合成故障上根因定位准确率至少达到 80%。
- **生成根因假设要多快？** 从告警触发到发出 Slack 简报，P50 低于 5 分钟。
- **只做故障预测够吗？** 不够，没有自动或半自动处置的预测只是仪表盘。
- **复盘数据包能证明因果关系吗？** 不能，它只校验溯源一致性，因果仍需人工审定。
- **日志采样选均匀还是稀疏度优先？** 选稀疏度优先（`rarity`）；预算 8 下均匀采样会漏掉第 138 行。

## 实践提示
type: tips
from: phases/17-infrastructure-and-production/23-sre-for-ai/docs/en.md, phases/17-infrastructure-and-production/24-chaos-engineering-llm/docs/en.md, projects/log-volume-reduction-lab/README.md

- 运行手册应固定包含现象（Symptom）、假设（Hypothesis）、验证（Verify）与处置（Act）四节。
- 将运行手册与历史复盘存入向量库，供故障时检索引用。
- 实施混沌工程前，先备齐 SLI/SLO、可观测性、自动回滚、运行手册与值班体系。
- 每月举办一次故障演练日（Game Day），并以正式复盘收尾。
- 将日志上下文发送给助手前，先完成敏感信息预脱敏。
