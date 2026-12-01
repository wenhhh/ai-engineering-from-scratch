# Evidence: cheatsheets/sre-for-ai.md

缩写: L23 = phases/17-infrastructure-and-production/23-sre-for-ai. L24 = phases/17-infrastructure-and-production/24-chaos-engineering-llm. C06 = phases/19-capstone-projects/06-devops-troubleshooting-agent. PMW = projects/postmortem-writer. LVR = projects/log-volume-reduction-lab.

## 故障现象与处置 (troubleshooting)
- checkout 错误率、KV 缓存激增致 vLLM OOM，重启 Pod 与 --gpu-memory-utilization 0.85: L23/code/main.py:25, 48, 78; L23/docs/en.md:19
- 尖峰前 GPU 显存 98%，突发并发下 RB-017 KV 缓存 OOM: L23/code/main.py:36, 46-48
- 结论分歧时保留双方假设并升级: L23/docs/en.md:62
- 10 分钟内两次 OOMKilled，256Mi 升至 512Mi/1Gi: C06/code/ts/src/agent.ts:16, 21
- auth-svc CrashLoopBackOff，/ready 改回 /healthz: C06/code/ts/src/agent.ts:38-43
- checkout-api:v2.41 /healthz 失败，14m 前发布，经审批回滚 v2.40: C06/docs/en.md:97-102
- "blocked: no slack approval" 拒绝状态: C06/code/main.py:179
- 预算 8 均匀采样漏掉磁盘满日志，rarity 保留: LVR/README.md:34

## 多智能体故障分诊 (flow)
- Supervisor 拆分子查询: L23/docs/en.md:50
- Log agent 搜日志找最高频错误词元: L23/docs/en.md:50, L23/code/main.py:20-21
- Metric agent PromQL 查到 4 分钟前 GPU 显存 98%: L23/code/main.py:32-36
- Runbook agent 文档检索匹配运行手册: L23/docs/en.md:50, L23/code/main.py:42-46
- Supervisor 归并根因，agreement >= 2 置信: L23/code/main.py:53-61
- 人工审批或重定向: L23/docs/en.md:50
- 窄边界安全动作: L23/docs/en.md:47, 54, L23/code/main.py:96

## K8s 排障智能体架构 (architecture)
- Alert webhook（PagerDuty 或 Alertmanager）: C06/docs/en.md:28, 75
- FastAPI 接收器解析受损对象与 SLO 违约: C06/docs/en.md:31, 75
- 根因智能体采样、遍历、假设: C06/docs/en.md:79
- K8s 知识图谱记录归属与调度: C06/docs/en.md:39-41
- 遥测切片 Prometheus、Loki、Tempo 近 15 分钟: C06/docs/en.md:39-41, 21
- Slack 简报 Top-3 与审批按钮: C06/docs/en.md:21, 47
- 批准后触发 ArgoCD 回滚钩子: C06/docs/en.md:49-50
- 审计日志记录候选与执行动作: C06/docs/en.md:53

## 修复操作权限边界 (comparison)
- 重启 Pod vs 部署新代码: L23/docs/en.md:54, 56
- 回滚特定发布 vs 修改拓扑: L23/docs/en.md:54, 56
- 界内扩缩容 vs 修改资源上限: L23/docs/en.md:54, 56
- 预批特性开关 vs 改 IAM 与数据库: L23/docs/en.md:54, 56
- RBAC 动词 get/list/describe vs delete/exec/scale: C06/docs/en.md:77
- read_only_tools 与 destructive_tools 工具名: C06/code/main.py:164-165
- 破坏性动作需 Slack 审批: C06/docs/en.md:85, C06/code/main.py:169-179

## 假设排序评分公式 (annotated-code)
- score 函数与权重 0.35, 0.35, 0.2, 0.1: C06/code/main.py:89-95
- specificity 取值 0..1: C06/code/main.py:86

## 运行实验与工具 (task-table)
- code/main.py 分诊模拟器: L23/docs/en.md:99
- python main.py 运行示例: C06/code/main.py:9
- npm start 与 npm test: C06/code/ts/README.md:32-33
- npm run serve 启动服务: C06/code/ts/README.md:34
- go run . 运行示例文件: PMW/README.md:33
- rustc --edition 2021 编译: LVR/README.md:26
- /tmp/log-context ... 8 rarity 压缩: LVR/README.md:27
- python3 main.py ... --out /tmp/coverage.json 覆盖报告: LVR/README.md:28

## 代码中的上限与默认值 (defaults)
- REPLAY_WINDOW_SECONDS 60 * 5 过期窗口: C06/code/ts/src/slack_verify.ts:5, 18-19
- SIGNATURE_VERSION v0，HMAC sha256 v0:ts:body: C06/code/ts/src/slack_verify.ts:4, 21-24
- rare_max 2 默认值: LVR/solution/main.py:7
- 1_048_576 字节上限: LVR/solution/main.rs:35
- 10_000 行记录上限: LVR/solution/main.rs:40
- 每行 4096 字节上限: LVR/solution/main.rs:43
- 2<<20 事件 JSONL 上限: PMW/solution/integration.go:57
- 100 条论断与行动项上限: PMW/solution/integration.go:110

## 复盘数据包校验规则 (concepts)
- JSONL id、second、kind、message 字段: PMW/solution/integration.go:66-71
- 按 second 排序，同秒按 ID: PMW/solution/stage2.go:15-20
- 论断非空且含已知不同 ID: PMW/solution/stage3.go:6-21
- 引文须为精确子串: PMW/solution/integration.go:137-141
- approved 须匹配 sourceSHA256 与审核人: PMW/solution/integration.go:131-132
- 行动项状态 open/doing/done，非 open 须有负责人: PMW/solution/integration.go:148-149
- index.html、packet.json、packet.txt 与 0600 权限: PMW/solution/main.go:39, 45, 49, PMW/README.md:33

## 常见错误字符串 (command-table)
- review source changed 错误: PMW/solution/integration.go:107-108
- approval requires matching source and reviewer 错误: PMW/solution/integration.go:131-132
- quote for id 错误: PMW/solution/integration.go:139-140
- budget exceeded 对应 ErrLimit: PMW/solution/types.go:6, PMW/solution/integration.go:57-58, 80-81, 98-99
- conflict 对应 ErrConflict 重复 ID: PMW/solution/types.go:7, PMW/solution/stage1.go:23-24, PMW/solution/stage3.go:18-19
- expected LEVEL<TAB>message 错误: LVR/solution/main.rs:46
- group count mismatch 错误: LVR/solution/main.py:23-24
- invalid locator（firstLine/lastLine）: LVR/solution/main.py:25-26

## 常见问答 (qa)
- 审计日志记录候选、执行、批准与批准人: C06/docs/en.md:64, 87, 136
- 20 起事故 >= 80% 根因正确率: C06/docs/en.md:111
- p50 低于 5 分钟: C06/docs/en.md:113
- 无动作的预测只是仪表盘: L23/docs/en.md:72
- 仅校验溯源，因果需人工审阅: PMW/solution/stage4.go:22
- 预算 8 均匀采样漏掉第 138 行: LVR/README.md:34

## 实践提示 (tips)
- 运行手册包含四节结构: L23/docs/en.md:84
- 运行手册与复盘存入向量库: L23/docs/en.md:66
- 混沌工程五项前置条件: L24/docs/en.md:29-33
- 每月演练日加复盘: L24/docs/en.md:70
- 发送前预脱敏输入日志: LVR/README.md:34
