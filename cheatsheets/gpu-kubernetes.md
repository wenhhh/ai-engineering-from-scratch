---
id: gpu-kubernetes
title: Kubernetes 上的 GPU 自动扩缩容
code: GP
subtitle: Karpenter 节点扩容、KAI 组调度、队列深度扩副本、缓存感知路由与事件故事板。
hue: 212
sources: phases/17-infrastructure-and-production/03-gpu-autoscaling-kubernetes, phases/17-infrastructure-and-production/10-cold-start-mitigation, phases/17-infrastructure-and-production/11-multi-region-kv-locality, projects/kubernetes-event-storyboard
source_hash: 41718e1b42abff9e
---

## 常用任务
type: task-table
from: phases/17-infrastructure-and-production/03-gpu-autoscaling-kubernetes, phases/17-infrastructure-and-production/10-cold-start-mitigation, phases/17-infrastructure-and-production/11-multi-region-kv-locality

| 任务 | 代码 |
|---|---|
| 禁止驱逐运行中的 GPU 任务 | `consolidationPolicy: WhenEmpty` |
| 节点空置一小时后再回收 | `consolidateAfter: 1h` |
| 避开会误杀推理任务的默认策略 | 不用 `WhenEmptyOrUnderutilized` |
| 勿按 GPU 占空比扩缩容 | 不用 `DCGM_FI_DEV_GPU_UTIL` |
| 保持至少一个热备副本 | `min_workers=1` |
| 用 NVMe 上的权重快照启动节点 | 在 `EC2NodeClass` 中填快照 ID |
| 按已缓存前缀路由请求 | `kv.cache.block_added` |
| 对比三种扩缩容策略 | `simulate(strategy, reqs)` |

## GPU 节点池的安全中断策略
type: annotated-code
lang: yaml
from: phases/17-infrastructure-and-production/03-gpu-autoscaling-kubernetes/docs/en.md

```yaml
# Karpenter NodePool，GPU 节点池配置
disruption:
  consolidationPolicy: WhenEmpty  # 绝不驱逐正在运行的任务
  consolidateAfter: 1h  # 节点完全空置 1 小时后再整合回收
```

## 三层自动扩缩容架构
type: architecture
from: phases/17-infrastructure-and-production/03-gpu-autoscaling-kubernetes

```arch
node | pend | 1,1 | Pending Pods | 需要 8 张 H100 | client
node | karp | 2,1 | Karpenter | NodePool，~45-60s | process
node | node | 3,1 | GPU 节点 | NVLink 互联域 | gpu
node | kai | 2,2 | KAI Scheduler | 组调度、拓扑、队列 | process
node | app | 1,3 | Dynamo / llm-d WVA | 副本控制器 | process
node | sig | 2,3 | 指标信号 | 队列深度、KV 利用率 | queue
node | vllm | 3,3 | vLLM 副本 | 处理推理请求 | model
edge | pend | karp | 供给节点
edge | karp | node | 加入节点
edge | pend | kai | 全有或全无
edge | kai | node | 调度放置
edge | sig | app | 消费指标
edge | app | vllm | 扩缩副本
edge | vllm | sig | 上报指标
```

## main.py 中的三种扩缩策略
type: comparison
span: 2
from: phases/17-infrastructure-and-production/03-gpu-autoscaling-kubernetes/code/main.py, phases/17-infrastructure-and-production/03-gpu-autoscaling-kubernetes/docs/en.md

| 维度 | DUTY_CYCLE | QUEUE_DEPTH | KAI_GANG |
|---|---|---|---|
| 触发信号 | `DCGM_FI_DEV_GPU_UTIL` | `len(queue)` | `len(queue)` |
| 扩容条件 | `util > TARGET_GPU_UTIL` | `qd > 5` | `qd > 3` |
| 扩容步长 | `replicas_target += 1` | `max(1, qd // 5)` | `max(2, qd // 3)` |
| 缩容条件 | `util < 20` | `qd == 0` | `qd == 0` |
| 实际效果 | 积压请求被丢弃 | 及时响应请求积压 | 避免部分分配导致卡死 |

## 模拟器常量默认值
type: defaults
from: phases/17-infrastructure-and-production/03-gpu-autoscaling-kubernetes/code/main.py, phases/17-infrastructure-and-production/11-multi-region-kv-locality/code/main.py

| 设置 | 默认值 | 说明 |
|---|---|---|
| `NODE_PROVISION_SEC` | 50 | Karpenter 约 45-60 秒 |
| `CLUSTER_AUTOSCALER_SEC` | 110 | 较慢的对照基准 |
| `MODEL_LOAD_SEC` | 45 | 70B 权重加载加引擎初始化 |
| `HPA_TICK_SEC` | 15 | 控制循环采样间隔 |
| `TARGET_GPU_UTIL` | 70 | 占空比扩缩容目标阈值 |
| `MAX_REPLICAS` | 16 | 最大副本数上限 |
| `CACHE_HIT_MS` | 80 | 前缀命中时的 TTFT |
| `CACHE_MISS_MS` | 800 | 冷预填充时的 TTFT |

## 缓存感知路由流程
type: flow
from: phases/17-infrastructure-and-production/11-multi-region-kv-locality

1. **路由器**: 对提示词前缀（例如前 512 个 Token）计算哈希。
2. **副本节点**: 分配或驱逐 KV 缓存块时实时发布缓存事件。
3. **vLLM 路由器**: 将 `kv.cache.block_added` 索引为「前缀哈希到副本」映射。
4. **路由器**: 将请求发送至缓存命中的副本节点。
5. **路由器**: 未命中任何缓存时，选择当前队列最浅的副本。
6. **全局路由器**: 将跨区 RTT 计入命中成本，超过 `CACHE_MISS_MS` 时留在本地区域。
7. **数据驻留**: 先按数据驻留合规边界划分路由器，再查缓存索引。

## 故障排查
type: troubleshooting
from: phases/17-infrastructure-and-production/03-gpu-autoscaling-kubernetes, phases/17-infrastructure-and-production/11-multi-region-kv-locality, phases/17-infrastructure-and-production/10-cold-start-mitigation

| 症状 | 原因 | 解决方法 |
|---|---|---|
| 利用率 100% 时 HPA 却不扩容 | 占空比无法区分 10 个与 100 个排队请求 | 改按队列深度或 KV 利用率扩缩 |
| 显存 HPA 永远不缩容 | vLLM 会预先占满 KV 显存池 | 取消将 GPU 显存作为扩缩信号 |
| 8 个 Pod 里 7 个空等烧钱 | 未启用组调度（gang scheduling） | 启用 KAI Scheduler 全有或全无调度 |
| 运行中的推理 Pod 被驱逐 | 使用了 `WhenEmptyOrUnderutilized` | 改为 `WhenEmpty` 加 `consolidateAfter: 1h` |
| 凌晨两点请求超时失败 | 新节点拉起耗时 3 分钟 | 采用 Karpenter 配合温备节点池 |
| KV 缓存命中率跌到 8% | 使用了轮询（round-robin）负载均衡 | 切换为缓存感知路由器 |
| 灾备区副本拒绝启动 | 分词器或量化配置未同步 | 备份完整三文件灾备清单 |
| 预填充与解码共用一个 HPA | 两类 Pod 触发指标不同 | 通过独立 `Service` 分别配置 HPA |

## 事件故事板项目
type: annotated-code
lang: bash
span: 2
from: projects/kubernetes-event-storyboard/README.md, projects/kubernetes-event-storyboard/stages/01-parse-snapshots/docs/en.md

```bash
python3 scripts/project_test.py kubernetes-event-storyboard --init /tmp/kubernetes-event-storyboard-work
python3 scripts/project_test.py kubernetes-event-storyboard --stage 1 --path /tmp/kubernetes-event-storyboard-work --strict
python3 scripts/project_test.py kubernetes-event-storyboard --all --solution --strict
cd projects/kubernetes-event-storyboard/solution
go run . --input fixtures/rollout.json --out /tmp/context-pack.json  # Go 打包上下文
node --experimental-strip-types cli.ts /tmp/context-pack.json /tmp/timeline.html  # 生成 HTML
kubectl get events -A -o json  # 导出你自己的集群事件快照
```

## 故事板处理阶段
type: flow
from: projects/kubernetes-event-storyboard/solution/main.go, projects/kubernetes-event-storyboard/solution/main.ts, projects/kubernetes-event-storyboard/stages

1. **Parse**: `Parse([]byte)(Bundle,error)` 校验 `observedAt` 与两组 items 数组。
2. **Group**: `Group(Bundle)([]Row,error)` 对每个事件 UID 取最大计数后求和。
3. **Connect**: 沿 ownerReferences 追溯至 `deployment.kubernetes.io/revision`。
4. **Export**: `Export(Bundle)(Pack,error)` 输出带脱敏的 `schemaVersion` 1 报文。
5. **parsePack**: `parsePack(text)` 校验版本号、计数与时间顺序。
6. **timeline**: `timeline(pack)` 返回已转义且支持 Warning 过滤的 HTML。

## 故事板常见错误
type: command-table
from: projects/kubernetes-event-storyboard/solution/main.go, projects/kubernetes-event-storyboard/solution/main.ts

| 错误信息 | 含义 |
|---|---|
| `bundle exceeds one MiB` | 输入体积超过 1<<20 字节 |
| `trailing JSON` | 事件包末尾存在多余 JSON 数据 |
| `observedAt must be RFC3339` | 采集时间戳格式不合法 |
| `invalid occurrence range or count` | 末次时间早于首次，或计数小于 1 |
| `event UID changed identity` | 同一事件 UID 被复用于不同对象或原因 |
| `invalid or duplicate workload UID` | 工作负载 UID 为空或重复 |
| `invalid context pack` | TypeScript 端拒绝加载 Go 导出的包 |

## 问答
type: qa
from: phases/17-infrastructure-and-production/03-gpu-autoscaling-kubernetes, phases/17-infrastructure-and-production/11-multi-region-kv-locality, projects/kubernetes-event-storyboard/stages

- **选 Karpenter 还是 Cluster Autoscaler？** Karpenter 约 45-60 秒拉起节点，Cluster Autoscaler 拉起 GPU 节点约需 90-120 秒。
- **预填充 Pod 与解码 Pod 各自看什么信号？** 预填充 Pod 看队列深度，解码 Pod 按 KV 缓存压力扩缩容。
- **应该跨区域路由以命中缓存吗？** 很少值得：440 ms 的跨区往返延迟会吞掉 800 降到 80 ms 的收益。
- **轮询负载均衡的代价有多大？** 缓存命中约 80 ms，未命中约 800 ms，相差整整 10 倍。
- **两次快照同一事件计数分别为 2 和 4？** 属于同一系列，真实计数是 4 而不是 6。
- **发现两个不同 revision 怎么办？** revision 保持未知，绝不根据名字猜测。

## 实用技巧
type: tips
from: phases/17-infrastructure-and-production/11-multi-region-kv-locality, phases/17-infrastructure-and-production/03-gpu-autoscaling-kubernetes, phases/17-infrastructure-and-production/10-cold-start-mitigation

- 将 `tokenizer.json` 或 `tokenizer.model` 与模型权重一同备份。
- 同时备份 `quantize_config.json` 与 `vllm_config.yaml`。
- 每季度执行一次跨区灾备演练。
- 将 KAI 作为二级调度器运行，通过注解显式指派给 GPU 任务。
- 张量并行工作负载务必限制在同一个 NVLink 域内。
- 仅为实时对话与语音链路保留 `min_workers=1-2` 的常驻热副本。
