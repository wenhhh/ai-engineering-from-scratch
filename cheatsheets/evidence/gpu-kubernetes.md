# Evidence: cheatsheets/gpu-kubernetes.md

缩写: P17 = phases/17-infrastructure-and-production, L03 = P17/03-gpu-autoscaling-kubernetes, L10 = P17/10-cold-start-mitigation, L11 = P17/11-multi-region-kv-locality, d = docs/en.md, c = code/main.py, KES = projects/kubernetes-event-storyboard, S1 = projects/kubernetes-event-storyboard/stages/01-parse-snapshots, S2 = projects/kubernetes-event-storyboard/stages/02-group-occurrences, S3 = projects/kubernetes-event-storyboard/stages/03-connect-revisions, S4 = projects/kubernetes-event-storyboard/stages/04-export-storyboard.

## 常用任务 (task-table)
- consolidationPolicy: WhenEmpty: L03/d:39
- consolidateAfter: 1h: L03/d:40, 43
- WhenEmptyOrUnderutilized 会导致驱逐: L03/d:33
- DCGM_FI_DEV_GPU_UTIL 是错误指标: L03/d:59, 94
- min_workers=1 热备池: L03/d:88, L10/d:46
- EC2NodeClass 中的快照 ID: L10/d:34
- kv.cache.block_added 路由: L11/d:33
- simulate(strategy, reqs): L03/c:55

## GPU 节点池的安全中断策略 (annotated-code)
- disruption、consolidationPolicy: WhenEmpty、consolidateAfter: 1h: L03/d:37-41
- 绝不驱逐运行中任务，空置一小时后回收: L03/d:43

## 三层自动扩缩容架构 (architecture, 7 nodes, 7 edges)
- Pending Pods 需 8 张 H100，Karpenter NodePool: L03/d:31
- ~45-60s 供给耗时: L03/d:31, 92
- KAI Scheduler 组调度、拓扑与队列: L03/d:47-53, 123
- NVLink 互联域: L03/d:51
- Dynamo Planner 与 llm-d WVA 扩缩副本: L03/d:70, 78
- 队列深度与 KV 缓存利用率信号: L03/d:63-66
- vLLM 副本服务请求: L03/d:61, 13

## main.py 中的三种扩缩策略 (comparison)
- DUTY_CYCLE util > TARGET_GPU_UTIL，replicas_target += 1，util < 20: L03/c:90-101
- QUEUE_DEPTH qd > 5，max(1, qd // 5)，qd == 0: L03/c:102-107
- KAI_GANG qd > 3，max(2, qd // 3)，qd == 0: L03/c:108-113
- len(queue): L03/c:103, 109
- 运行结果对比: L03/c:172-174

## 模拟器常量默认值 (defaults)
- NODE_PROVISION_SEC 50: L03/c:18
- CLUSTER_AUTOSCALER_SEC 110: L03/c:19
- MODEL_LOAD_SEC 45: L03/c:20
- HPA_TICK_SEC 15: L03/c:26
- TARGET_GPU_UTIL 70: L03/c:27
- MAX_REPLICAS 16: L03/c:24
- CACHE_HIT_MS 80: L11/c:21
- CACHE_MISS_MS 800: L11/c:22

## 缓存感知路由流程 (flow)
1. 对前缀（前 512 Token）哈希: L11/d:31
2. 副本发布 KV 缓存事件: L11/d:31
3. vLLM Router 维护 kv.cache.block_added 索引: L11/d:33
4. 选择命中的副本: L11/d:31
5. 未命中时回退至最浅队列副本: L11/d:33
6. GLOBAL 计入 rtt，超过 CACHE_MISS_MS 时留在本地: L11/c:90-100
7. 按数据驻留边界切分路由器: L11/d:81

## 故障排查 (troubleshooting)
- 100% 时 HPA 不扩容，无法区分 10 与 100 个排队请求: L03/d:19, 59
- 显存 HPA 不缩容因预分配 KV 池: L03/d:61
- 8 个 Pod 中 7 个空等，需组调度: L03/d:23, 49
- WhenEmptyOrUnderutilized 会驱逐运行中请求: L03/d:33, 95
- 凌晨 2 点超时源于 3 分钟拉起耗时: L03/d:21. 热备池: L03/d:88
- 轮询使命中率降至 8%: L11/d:19
- 缺少 tokenizer 与 quant 配置导致拒启: L11/d:23, 64-69. 三文件清单: L11/d:71-75
- 使用独立 Services 分别配 HPA: L03/d:84

## 事件故事板项目 (annotated-code)
- project_test.py --init、--stage 1 --strict、--all --solution --strict: KES/README.md:15-17
- cd solution，go run . --input fixtures/rollout.json --out /tmp/context-pack.json: KES/README.md:25-26
- node --experimental-strip-types cli.ts /tmp/context-pack.json /tmp/timeline.html: KES/README.md:27
- kubectl get events -A -o json: S1/docs/en.md:40

## 故事板处理阶段 (flow)
1. Parse([]byte)(Bundle,error) 校验 observedAt 与 items 数组: S1/docs/en.md:25, KES/solution/main.go:93-98
2. Group(Bundle)([]Row,error) 取最大计数再求和: S2/docs/en.md:13, 25, KES/solution/main.go:142-167
3. 追溯 ownerReferences 至 deployment.kubernetes.io/revision: S3/docs/en.md:13, 25, KES/solution/main.go:213
4. Export(Bundle)(Pack,error) 输出 schemaVersion 1 并脱敏: S4/docs/en.md:13, 25, KES/solution/main.go:238
5. parsePack(text) 校验: S4/docs/en.md:25, KES/solution/main.ts:1-28
6. timeline(pack) 生成转义 HTML 与 Warning 过滤: S4/docs/en.md:13, 25, KES/solution/main.ts:37-45

## 故事板常见错误 (command-table)
- bundle exceeds one MiB (1<<20): KES/solution/main.go:82-83
- trailing JSON: KES/solution/main.go:91
- observedAt must be RFC3339: KES/solution/main.go:94
- invalid occurrence range or count: KES/solution/main.go:122-123
- event UID changed identity: KES/solution/main.go:139-140
- invalid or duplicate workload UID: KES/solution/main.go:128-129
- invalid context pack: KES/solution/main.ts:10

## 问答 (qa)
- Karpenter ~45-60s 对比 Cluster Autoscaler ~90-120s: L03/d:92
- 预填充看队列深度，解码看 KV 压力: L03/d:84
- 440 ms 往返对比 800 降 80 ms，保持同区: L11/d:54
- 80 vs 800 ms 相差 10 倍: L11/d:42-45
- 计数 2 与 4 合并为 4 而非 6: S2/docs/en.md:17
- 冲突 revision 保持未知，勿按名字猜测: S3/docs/en.md:13, 17

## 实用技巧 (tips)
- 备份 tokenizer.json、tokenizer.model: L11/d:66
- 备份 quantize_config.json、vllm_config.yaml: L11/d:67, 69
- 每季度灾备演练: L11/d:77
- KAI 二级调度器加注解启用: L03/d:55
- 张量并行限制在单 NVLink 域: L03/d:51
- 实时对话与语音保留 min_workers=1-2: L10/d:62
