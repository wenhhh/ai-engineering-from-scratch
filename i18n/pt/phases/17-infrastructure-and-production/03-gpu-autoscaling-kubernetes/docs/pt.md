# Kubernetes GPU Automatic expansion capacity(GPU Autoscaling em Kubernetes):Carpenter、KAI Scheduler

> Auto-expansão capacidades têm três camadas, em vez de uma camada. Carpenter 动态创建节点,耗时不到一分钟,比集群自动扩展器 快 40% ・KAI Scheduler 负责组调度 (Gang scheduling) 拓感知 (Topologia consciência) 分层队列 (hierárquico filas) 防止8 缺 1 部分分配陷:七节点等待缺失 GPU 块,但持续产生费用.`DCGM_FI_DEV_GPU_UTIL`∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆`WhenEmptyOrUnderutilized`策略在推理途中终止 GPU 作业──

**Type:** Learn
**Languages:** Python, TypeScript (标准库，队列深度扩缩容器的简化模拟器)
**Prerequisites:** 阶段 17 · 02（推理平台经济性，Inference Platform Economics）、阶段 17 · 04（服务引擎内部机制，Serving Engine Internals）
**Time:** ~75 分钟

## Objectivos de aprendizagem)

- 绘制扩缩容三层结构(节点创建、成组调度、应用层),指明各层工具──
- Explica porquê .`DCGM_FI_DEV_GPU_UTIL`Não adaptado para o vLLM, o HPA sinal, e diz que existem dois sinais alternativos:
- Descrição do grupo de regulação, bem como do programa KAI Prevenir la parte de distribuição de falhas: 8 blocos de GPU com 7 blocos em branco, etc.
- Indicando que o GPU está em funcionamento`WhenEmptyOrUnderutilized`),并说明2026 年的安全替代设置──

## 问题背景 (O problema)

O grupo em Kubernetes entregou o serviço de LLM, configurar HPA para`DCGM_FI_DEV_GPU_UTIL`Por sinal, a taxa de utilização do tempo de trabalho tem sido de 100%, o HPA não se expande, pois já considera que o recurso está cheio.

Outro problema é o ponto de utilização do Cluster Autoscaler.

Há também um problema: você precisa de implementar através de 2 nodos usando os 70B de 8 blocos de GPUs. O grupo tem 7 blocos vazios de GPUs distribuídos em 3 nodos. Também precisa de adicionar 1 bloco. O Cluster Autoscaler é o único que falta.

Três níveis de resposta a três tipos de falhas.

## 核心概念 (O conceito)

### 第 1 层:节点创建(Layer 1  provisioning node,Carpenter)

Carpenter 监视等中的 Pod, created节点在约45-60秒内; Cluster Autoscaler 创建 GPU 节点通常需要90-120秒──依据`NodePool`约束动态选择实例类型── Se o Pod 需要 8 blocos H100,而集群没有匹配节点,Karpenter 会直接创建一个,而不是扩展现有节点组──

**整合陷阱（The consolidation trap）**Carpenter 默认的`consolidationPolicy: WhenEmptyOrUnderutilized`Para a GPU 池 é muito perigoso. O terminal de GPU 节 节 节 节 节 节 节 节 节 节 节 节 节 节 节 节 节 节 节 节 节 节 节 节 节 节 节 节 节 节 节 节 节 节 节 节 节 节 节 节 节 节 节 节 节 节 节 节 节 节 节 节 节 节 节 节 节 节 节 节 节 节 节 节 节 节 节 节 节 节 节 节 节 节 节 节 节 节 节 节 节 节 节 节 节 节 节 节 节 节 节 节 节 节 节 节 节 节 节 节 节 节 节 节 节 节 节 节 节 节 节 节 节 节 节 节 节 节 节 节 节 节 节 节 节 节 节 节 节 节 节 节 节 节 节 节 节 节 节 节 节 节 节 节 节 节 节 节 节 节 节 节 节 节 节 节 节 节 节 节 节 节 节 节 节 节 节 节 节 节 节 节 节 节 节 节 节 节 节 节 节 节 节 节 节 节 节 节 节 节 节 节 节 节 节 节 节 节 节 节 节 节 节 节 节 节 节 节 节 节 节 节 节 节 节 节 节 节 节 节 节 节 节 节 节 节 节 节 节 节 节 节 节 节 节 节 节 节 节 节 节 节 节 节 节 节 节 节

Configuração de segurança da GPU:

```yaml
disruption:
  consolidationPolicy: WhenEmpty
  consolidateAfter: 1h
```

Permite que Karpenter integre os pontos de verdadeiros espaços em uma hora, mas não expulse o trabalho no operário.

### 第 2 層:成组调度 (Layer 2)  agendamento de gangues, KAI Agendador)

KAI Scheduler( inicial nome nome Karp,后更名) processar em formato emérito kube-scheduler Não tem capacidade:

**成组调度（Gang scheduling）**O que é necessário é um pod de avaliação distribuído de 8 blocos de GPU, ou 8 blocos juntos, ou tudo não iniciação, ou então surge uma parte distribuída em uma armadilha: 8 de cada um dos pods iniciação, espera ilimitada e continua gastando dinheiro.

**拓扑感知（Topology awareness）**Identifique quais GPUs estão em conjunto com o NVLink, quais estão na mesma estrutura, quais estão entre eles através do InfiniBand  ligação, segundo o que está sendo colocado em pódium.

**分层队列（Hierarchical queues）**A equipe B pode fazer o seu trabalho de treinamento para roubar os recursos de produção do grupo A.

KAI  como auxiliar de regulador e de programação e de implementação, através de trabalho e carga de dados, fornece um conjunto de dados.

### 第 3 层: aplicação级信号(Layer 3  sinais de nível de aplicação)

**HPA 陷阱（The HPA trap）**- Não .`DCGM_FI_DEV_GPU_UTIL`É um indicador de ocupação de espaço, medida por cada intervalo de GPU é ou não está em trabalho.

Pior ainda, o VLLM e outros motores vão distribuir KV 缓存显存, 上限由 `--gpu-memory-utilization`Decidir: mesmo que apenas uma solicitação, a utilização da HPA em evidência permaneça em cerca de 90%, com base na HPA em evidência, nunca será reduzida.

**2026 年的替代信号（2026 replacement signals）**- Não .

- 队列深度(Devida da fila): espera pré-reemplenha(Prefill) de pedidos
- KV 缓存利用率(KV cache utilization): distribuição para blocos de sequência activa.
- Cada vice-presidente P99 TTFT:对应你的SLA 信号──
- Éficaz de produção: por segundo para satisfazer todas as suas necessidades.

NVIDIA Dynamo Planner 和 llm-d Workload Variant Autoscaler Utilize estes sinais expandidos副本, em LLM 服务中完全替代HPA──

### 何時使用哪种工具 (quando usar o quê)

| 扩缩容决策 | 工具 |
|----------------|------|
| 增删节点 | Karpenter |
| 调度多 GPU 作业 | KAI Scheduler |
| 增删副本 | Dynamo Planner / llm-d WVA，或基于队列深度的自定义 HPA |
| 选择 GPU 类型 | Karpenter NodePool |
| 抢占低优先级资源 | KAI Scheduler 队列 |

### Preenchimento e decodificação desagregados complicam tudo)

Se for utilizado o preenchimento e o decodificação separados (fase 17 · 17), haverá dois tipos de pod e diferentes gatos:`Services`Não tente usar o mesmo HPA  administrar os dois.

### O início frio é importante aqui também.

节点创建耗时会在冷启动缓解(阶段 17 · 10) 中变成用户可感知延迟──卡普丁 需要45-60秒预热,再加上加载20GB 模型和初始化引擎,从零启动的请求需要2-5分钟──对SLO 关键路径保留预热池(`min_workers=1`), ou em aplicação em nível de uso similar Modal 的检查点机制 (Checkpointing) 

### 应记住的数值 (números que você deve lembrar)

- GPU 节点创建:Carpenter 约45-60s,Cluster Autoscaler 约90-120s──
- A programação de programas de gestão de custos de gestão de custos de gestão de custos de gestão de custos de gestão de custos de gestão de custos de gestão de custos de gestão de custos de gestão de custos de gestão de custos de gestão de custos de gestão de custos de gestão de custos de gestão de custos de gestão de custos de gestão de custos de gestão de custos de gestão de custos de gestão de custos de gestão de custos de gestão de custos de gestão de custos de gestão de custos de gestão de custos de gestão de custos de gestão de custos de gestão de custos de gestão de custos de gestão de custos de gestão de custos de gestão de custos de gestão de custos de gestão de custos de gestão de custos de gestão de custos de gestão de custos de gestão de custos de custos de gestão de custos de gestão de custos de custos de gestão de custos de custos de gestão de custos de custos de gestão de custos de custos de gestão de custos de custos de gestão de custos de custos de gestão de custos de custos de custos de gestão de custos de custos de risco de risco de risco de risco de risco de risco de risco de risco de risco de risco de risco de risco de risco de risco de risco de risco de risco de risco de risco de risco de risco de risco de risco de risco de risco de risco de risco de risco de risco de risco de risco de risco de risco de risco de risco de risco de risco de risco de risco de risco de risco de risco de risco de risco de risco de risco de risco de risco de risco de risco de risco de risco de risco de risco de risco de risco de risco de risco de risco de risco de risco de risco de risco de risco de risco de risco de risco de risco de risco de risco de risco de risco de risco de risco de risco de risco de risco de risco de risco de risco de risco de risco de risco de risco de risco de risco de risco de risco de risco de risco de risco de risco de risco de risco de risco de risco de risco de risco de risco de risco de risco de risco de risco de risco de risco de risco de risco de risco de risco de risco de risco de risco de risco de risco de risco de risco de risco de risco de risco de risco de risco de risco de risco de risco de risco de risco de risco de risco de risco de risco de risco de risco de risco de risco de risco de risco de risco de risco de risco de risco de risco de risco de risco de risco de risco de risco de risco de risco de risco de risco de
- `DCGM_FI_DEV_GPU_UTIL`Não é adequado para HPA 信号, deve utilizar a profundidade da linha de frente ou a taxa de utilização de KV.
- Carpenter `WhenEmptyOrUnderutilized`会终止运行中的 GPU 作业──推理应使用 `WhenEmpty + consolidateAfter: 1h`- Não.

```figure
autoscaling
```

## 实际应用(Use It)

`code/main.py`Em突发 GPU 工作负载上模拟三层扩缩容器,比较简单HPA(占空比) 队列深度HPA 和 KAI 成组调度扩缩容量,报告未满足请求数、空 GPU 分钟数和综合分分──

## 交付成果(Enviá-lo)

本课产 出 `outputs/skill-gpu-autoscaler-plan.md` De acordo com o modelo de carga de trabalho e o SLO, desenhar um esquema de expansão automática de três níveis.

## 练习(Exercícios)

1. 运行 `code/main.py`◊ Em termos de carga, o volume de água em que se encontra o HPA é reduzido, e a profundidade da linha de requisições para o tratamento do HPA é reduzida.
2. Para H100 SXM5 上运行 Llama 3.3 70B FP8 的集群设计  Karpenter NodePool──指定 `capacity-type`- Não.`disruption.consolidationPolicy`- Não.`consolidateAfter`, bem como impedir que as cargas de trabalho não GPU entrem nesses pontos de contaminação (Taint)
3. 团队报告部署卡在等待, pois 有GPU可用,但Pod 无法调度── diagnóstico problema pertence a Karpenter、cube-scheduler ou KAI Scheduler; quais indicadores podem ser confirmados?
4. Por separar o depósito de pré-reempenho do PO e o RELATIO DO PO, separar o seleção de diferentes amplificadores.
5. Uma 24x7 produção de serviço média de 60 vezes por dia ocorre perda de pedido de eventos, P99 TTFT > 10s `WhenEmptyOrUnderutilized`整合陷带来的成本──

## 关键术语(Condimentos-chave)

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

## 延伸阅读(Ler mais)

- [KAI Scheduler GitHub 仓库](https://github.com/kai-scheduler/KAI-Scheduler): design document and configuration examples。
- [Karpenter 中断控制](https://karpenter.sh/docs/concepts/disruption/): integrar estratégias e GPU segurança configuração em formato em formato em formato em formato em formato em formato em formato em formato em formato em formato em formato em formato em formato em formato em formato em formato em formato em formato em formato em formato em formato em formato em formato em formato em formato em formato em formato em formato em formato em formato em formato em formato em formato em formato em formato em formato em formato em formato em formato em formato em formato de formato em formato em formato em formato em formato de formato em formato em formato em formato de formato em formato em formato em formato de formato em formato em formato de formato em formato em formato de formato em formato de formato em formato em formato de formato em formato em formato de formato em formato de formato em formato em formato de formato em formato de formato em formato de formato em formato de formato em formato de formato em formato de formato em formato de formato em formato de formato de formato em formato de formato.
- [NVIDIA：Kubernetes 上的分离式 LLM 推理](https://developer.nvidia.com/blog/deploying-disaggregated-llm-inference-workloads-on-kubernetes/)Dinamo Planner 扩缩容信号──
- [Ray 文档：RayClusters 的 KAI Scheduler](https://docs.ray.io/en/latest/cluster/kubernetes/k8s-ecosystem/kai-scheduler.html)Ray está a trabalhar.
- [AWS EKS 计算与扩缩容最佳实践](https://docs.aws.amazon.com/eks/latest/best-practices/aiml-compute.html)O que é que é o que é o que é?
- [llm-d GitHub 仓库](https://github.com/llm-d/llm-d)Carga de trabalho Variante Autoscaler 设计。
