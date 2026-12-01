# 库伯内特斯GPU自动扩缩容量(GPU自动扩展在库伯内特斯):卡普内特,KAI 计程器与成组调度

> 自动扩展容量有三层,而不是一层. 卡巴中心动态创建节点,耗时不到一分钟,比集群自动扩展器快 40% 卡伊计划器 负责组调度 (Gang scheduling) 拓感知 (Topology awareness) 和分层队列 (hierarchical queues) 防止8 缺1的部分分配陷:七节点等待缺1块 GPU,但持续产生费用.`DCGM_FI_DEV_GPU_UTIL`测量是占空比:100% 既可能对应 10 个请求,也可能对应 100 个.`WhenEmptyOrUnderutilized`策略在推理中终止GPU作业.

**Type:** Learn
**Languages:** Python, TypeScript (标准库，队列深度扩缩容器的简化模拟器)
**Prerequisites:** 阶段 17 · 02（推理平台经济性，Inference Platform Economics）、阶段 17 · 04（服务引擎内部机制，Serving Engine Internals）
**Time:** ~75 分钟

## 学习目标 (学习目标)

- 绘制扩缩容量三层结构节点创建,成组调度,应用层),指明各层工具.
- 解释为什么`DCGM_FI_DEV_GPU_UTIL`不适合作为vLLM的HPA信号,并表示出两个替代信号:队列深度和KV缓存利用率.
- 描述组调度以及KAI调度器 防止部分分配故障:8块GPU中有7块空等等.
- 指示会终止运行中 GPU 作业的卡宾特整合策略`WhenEmptyOrUnderutilized`),并说明2026年的安全替代设置.

## 问题背景问题

团队在 Kubernetes 上交付了LLM服务,配置HPA以`DCGM_FI_DEV_GPU_UTIL`为信号――工作时段利用率一直是100%,HPA从不扩容,因为它已经认为资源满载――你手动增加副本后,TTFT下降,HPA却仍然不扩容――这个信号在误导你――

另一个问题是节点使用集群自动测量器.

还有一个问题:你部署需要跨2个节点使用8块GPU的70B模型――集群有7块空GPU分布在3个节点上,还需要再加1块――集群自动缩放器缺少1块GPU创建节点――库伯尼特启动最后一个GPU块时,那7块已预留的GPU空转等4分钟,持续花钱――

两层应对三种故障模式.2026年GPU 感知扩容量不是开 HPA,而是组合节点创建,组组调和基于应用信号的扩容量.

## 核心概念 (概念)

### 第1层:节点创建 (节点配置,卡普中心)

卡珀特 监视等待中的Pod,在约45-60秒内创建节点;集群自动测量器 创建GPU节点通常需要90-120秒.`NodePool`约束动态选择实例类型――如果Pod 需要8块H100,而集群没有匹配节点,卡普内特会直接创建一个,而不是扩展现有节点组――

**整合陷阱（The consolidation trap）**卡普林特默认的`consolidationPolicy: WhenEmptyOrUnderutilized`对GPU池很危险. 它将终止运行中的GPU节点,将将Pod 迁至更便宜的规格更合适的实例. 对推理工作负载而言,这意味着驱逐运行中的请求,并重新加载70B模型的新节点,损失数分钟容量并导致请求失败.

 GPU 池的安全设置:

```yaml
disruption:
  consolidationPolicy: WhenEmpty
  consolidateAfter: 1h
```

它允许卡珀特在一小时后整合真正空的节点,但不会驱逐运行中的作业.

### 第2层:成组调度 (第2层)

卡尔普 (KAI Scheduler) 处理默认的卡尔普 (KAI Scheduler) 不具备能力:

**成组调度（Gang scheduling）**需要8块GPU的分布式推理Pod,或者8块一起启动,或者都不启动.否则就会出现部分分配陷:

**拓扑感知（Topology awareness）**根据此位置,Pods──DeepSeek-V3 67B 张量并行工作负载必须保持在同一 NVLink 域,KAI 计划器将遵守这一要求──

**分层队列（Hierarchical queues）**只有优先级规则允许,B团队的训练作业才能抢占A团队的紧张生产资源.

作为辅助调度器和辅助调度器并列部署,通过工作负载注解选择使用它.

### 第3层:应用级信号(3层 应用级信号)

**HPA 陷阱（The HPA trap）**其他:`DCGM_FI_DEV_GPU_UTIL`占空比指标,测量每采用间隔的GPU 是否在工作中.100%的利用率既可能意味着10个并发请求,也可能意味着100个;两种情况下GPU都忙碌.根据占空比扩缩容量无异于盲目的决策.

更糟糕的是,VLLM等引擎会预先分配KV 缓存显存,上限由 `--gpu-memory-utilization`根据显现存储的HPA,即使只有一个请求,显现存储占用量也保持在90%左右,永远不会缩小.

**2026 年的替代信号（2026 replacement signals）**其他:

- 队列深度:等待预填充:预填充:预填充:
- 缓存利用率 (KV cache utilization):分配给活跃序列的块占比.
- 每副本 P99 TTFT:对应你的SLA信号.
- 有效吞吐量:每秒满足全部服务等级目标:SLO) 的请求数量:

通过NVIDIA 动态规划器和 llm-d 工作负载变量自动测量器,在LLM 服务中完全取代HPA──

### 何时使用哪种工具(何时使用什么)

| 扩缩容决策 | 工具 |
|----------------|------|
| 增删节点 | Karpenter |
| 调度多 GPU 作业 | KAI Scheduler |
| 增删副本 | Dynamo Planner / llm-d WVA，或基于队列深度的自定义 HPA |
| 选择 GPU 类型 | Karpenter NodePool |
| 抢占低优先级资源 | KAI Scheduler 队列 |

### 预填充与解码分离会增加复杂性(分类的预填充/解码复杂化使一切复杂)

如果采用预填充和解码分离 (阶段17 · 17),就会有两类Pod 和不同触发信号:预填充Pod 根据队列深度扩张容量,解码Pod 根据KV 缓存压力扩张容量.`Services`按角色配置HPA──不要尝试使用同一个HPA管理两者──

### 寒冷开始也在这里很重要.

节点创建耗时会在冷启动缓解(阶段 17 · 10) 中变成用户可感知的延迟──卡普内塔需要45-60秒预热,再加上加载20GB模型和初始化引擎,从零启动的请求需要2-5分钟──对SLO 关键路径保留预热池(`min_workers=1`),或在应用层使用类似的模块的检查点机制 (检查点) .

### 应记住的数值 (你应该记住的数字)

-  GPU 节点创建:卡普特约45-60s,集群自动测量器约90-120s──
- 防止部分分配浪费,即8 缺陷
- `DCGM_FI_DEV_GPU_UTIL`不适合作为HPA信号,应使用队列深度或KV利用率.
- 匠`WhenEmptyOrUnderutilized`会终止运行中的GPU 作业――推理应使用`WhenEmpty + consolidateAfter: 1h`,我知道.

```figure
autoscaling
```

## 实际应用 (使用它)

`code/main.py`在突发 GPU 工作负载上模拟三层扩展容器,比较简单的 HPA(占空比) 、队列深度 HPA 和 KAI 成组调整扩展容量,报告未满足的请求数、空 GPU 分钟数和综合分分分──

## 交付成果(发送它)

本课产出发 `outputs/skill-gpu-autoscaler-plan.md`△根据集群拓、工作负载形态和SLO,设计三层自动扩展容量方案.

## 练习(练习)

1. 运行`code/main.py`突发负载下,简单占空比HPA丢弃,而队列深度HPA处理的请求有多少?
2. 为H100 SXM5 上运行 Llama 3.3 70B FP8 的集群设计 卡珀特 NodePool──指定 `capacity-type`,我知道.`disruption.consolidationPolicy`,我知道.`consolidateAfter`防止非GPU工作负载进入这些节点的污点.
3. 团队报告部署卡在等待中,因为有可用的GPU,但Pod无法调节──诊断问题属于卡宾特,布时间表或KAI时间表;哪些指标可以确认?
4. 为分离部署的预填充和解码 分别选择不同的扩容容信号,并论证.
5. 一个24×7生产服务平均每天出现60次丢失请求事件,P99 TTFT > 10s――计算`WhenEmptyOrUnderutilized`整合陷带来的成本.

## 关键术语(关键条款)

| 术语 | 常见说法 | 实际含义 |
|------|----------------|------------------------|
| Karpenter | “节点创建器” | Kubernetes 节点扩缩容器，创建耗时不到一分钟 |
| Cluster Autoscaler | “旧扩缩容器” | 较早的 Kubernetes 节点扩缩容器，按组扩容且较慢 |
| KAI Scheduler | “GPU 调度器” | 提供成组调度、拓扑和队列的辅助调度器 |
| 成组调度（Gang scheduling） | “全有或全无” | 原子调度 N 个 Pod，或全部延后 |
| 拓扑感知（Topology awareness） | “机架感知” | 依据 NVLink、IB 和机架位置放置 Pod |
| `DCGM_FI_DEV_GPU_UTIL` | “GPU 利用率” | 占空比指标，不适合作为 LLM 扩缩容信号 |
| 队列深度（Queue depth） | “等待的请求” | 预填充受限扩缩容的正确 HPA 信号 |
| KV 缓存利用率（KV cache utilization） | “显存压力” | 解码受限扩缩容的正确 HPA 信号 |
| 节点整合（Consolidation） | “Karpenter 整合” | 终止节点，迁往更便宜的实例类型 |
| `WhenEmpty + 1h` | “安全整合” | 不驱逐运行中 GPU 作业的策略 |

## 延伸阅读(进一步阅读)

- [KAI Scheduler GitHub 仓库](https://github.com/kai-scheduler/KAI-Scheduler)设计档案和配置示例
- [Karpenter 中断控制](https://karpenter.sh/docs/concepts/disruption/)整合策略语义和GPU安全默认配置.
- [NVIDIA：Kubernetes 上的分离式 LLM 推理](https://developer.nvidia.com/blog/deploying-disaggregated-llm-inference-workloads-on-kubernetes/)动力计划器 扩缩容信号
- [Ray 文档：RayClusters 的 KAI Scheduler](https://docs.ray.io/en/latest/cluster/kubernetes/k8s-ecosystem/kai-scheduler.html)雷集成模式.
- [AWS EKS 计算与扩缩容最佳实践](https://docs.aws.amazon.com/eks/latest/best-practices/aiml-compute.html)专项指南.
- [llm-d GitHub 仓库](https://github.com/llm-d/llm-d)工作负载变量自动尺设计
