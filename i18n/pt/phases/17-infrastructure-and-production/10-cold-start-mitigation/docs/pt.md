# 无服务器 LLM 的冷启动缓解(Cold Start Mitigation for Serverless LLM)

> O modelo de 70B em geração de primeiros palavras previamente cerca de 3-8 minutos. Em um cenário sem servidor, não é pré-calor, mas um intervalo de serviço.`min_workers=1`O sistema de transferência de dados de dados (em inglês: ServerlessLLM's NVMe→DRAM→HBM 流水线,延迟降低10-200 倍), é um sistema de transferência de dados (KB) em vez de KV 缓存(GB) em linha.

**Type:** Learn
**Languages:** Python, TypeScript (标准库，简化冷启动路径模拟器)
**Prerequisites:** 阶段 17 · 02（推理平台经济性，Inference Platform Economics）、阶段 17 · 03（GPU 自动扩缩容，GPU Autoscaling）
**Time:** ~60 分钟

## Objectivos de aprendizagem)

- 列出冷启动缓解的五层,并为每层说出一个工具或模式──
- Para o modelo 70B, por ponto de criação, peso de download, peso de carga em HBM, motor inicialização e cálculo do tempo de arranque total.
- 解释在线迁移为何传输输入词元(KB) em vez de KV 缓存(GB),以及代价是重新计算──
- Explicar o pre-calor: 付费, 付费, 接受冷启动尾延迟; indicar que deve ser configurado `min_workers > 0`O SLA 值──

## 问题背景 (O problema)

无服务器 LLM 端点夜间缩容容到零, morning 8 点流量突增──

1. Karpenter  criar GPU 节点:45-60s。
2. O recipiente tem um peso de 30 GB.
3. O motor vai carregar em HBM:45-120s, depende do tamanho do modelo e da velocidade de armazenamento.
4. VLLM ou TRT-LLM Ini始化 CUDA 图、KV 缓存池、分词器:10-30s。

                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                             `min_workers=1`Depois, o problema parece desaparecer, mas agora você precisa de todo o tempo para um bloco de GPUs em aberto.

O objetivo da redução do funcionamento do servidor é manter a economia do servidor, ao mesmo tempo em que se aproxima do atraso do serviço aberto.

## 核心概念 (O conceito)

### 第 1 层:预置节点镜像(Layer 1  imagens pré-sementadas de nós,Bottlerocket)

AWS Bottlerocket 双卷架构将操作系统与数据分开.`EC2NodeClass`O peso já desapareceu no local NVMe, 2o passo e 3o passo.

GCP para solução é a configuração de um dispositivo de armazenamento de imagem de máquina virtual, Azure usa o mesmo modelo de armazenamento de imagem.

### 第 2 层:模型流式加载(Layer 2  streaming modelo,Run:ai Streamer modelo)

Não é necessário carregar o arquivo completo para responder ao primeiro pedido, mas, em vez disso, cada camada vai transferir o peso para o GPU 显存, o primeiro Transformer 块留留后即可处理。NVIDIA Run:ai Model Streamer em 2026 vLLM 中原生提供, suportar S3、GCS、本地 NVMe。 através de sobreposição I/O e computação, o tempo de carga do grande modelo é aproximadamente reduzido em metade。

### 第 3 层:GPU 显存快照(Layer 3  Snapshots da memória da GPU, Modal)

Modal em primeiro carregamento para o estado de produção de GPU, incluindo o peso, CUDA 图、KV 缓存区域──后续重启直接反序列化到HBM,比重启动快10倍,最接近2秒启动预热 GPU──代价是快照绑定 GPU 拓,如果卡珀特转移到另一个 SKU,就要重启查点──

### 第 4 层:预热池(Layer 4  piscinas quentes,min_workers=1)

A solução mais simples é manter sempre uma cópia pronta, custo para um bloco de GPU, taxa de tempo todo.$0.85-$1,50/hora evitar 30s Frio inicialização; Grande modelo mais planeamento: gastar $4/hora evitar 5 minutos Frio inicialização.

### 第 5 层:分层加载(Layer 5  carga em camadas,ServerlessLLM)

ServidorlessLLM vai armazenar em camadas:NVMe 快且容量大,DRAM 中等并承担中层,HBM 小但访问即时――权重预载到DRAM,再按需载入HBM──论文报告,相比简单磁盘到HBM加载,冷载延迟降低10-200倍── produção adotada ainda em fase inicial, mas já há vLLM 集成──

### 第 6 层:在线迁移,额外模式(Layer 6  migração ao vivo, padrão de bônus)

节点因竞价实例回收或排空而不可用时,传统模式是冷启动另副本,并排空请求队列──在线迁移(Live migration) será输入词元, apenas número de KB, transferido para o ponto-alvo do modelo carregado, novamente lá re-calculação KV 缓存──重算比通过网络传输数 GB 的 KV 缓存便宜,适用于分离部署──

### 预热池计算(A matemática da piscina quente)

Para o serviço P99 TTFT SLA para 2s, a questão não é se é necessária uma reserva de pré-calor, mas sim quanto pré-calor será distribuído para quais rotas.

- High value inter-route, como on-line chatting、语音智能体:`min_workers=1-2`- Não.
- 后台批处理路径,如夜间分类:允许缩到零,可接受 5-10 分钟冷启动──
-  高级付费档位: Setup per rent户 `min_workers`, utilizar capacidade especial:

### 先测量再优化 (Messura antes de otimizar)

Novo ponto 70B  modelo de início frio de desintegração, abaixo para exemplo:

| 阶段 | 时间 | 缓解措施 |
|-------|------|-----------|
| 节点创建 | 50s | Bottlerocket + 预置镜像、预热池 |
| 镜像拉取 | 180s | 预置数据卷，可消除 |
| 权重载入 HBM | 75s | 模型流式加载减半；GPU 快照消除 |
| 引擎初始化 | 20s | 持久化 CUDA 图缓存 |
| 首次前向 | 3s | 固有延迟下限 |
| **原始冷启动总计** | **328s** | |
| **缓解后总计** | **~15s** | 降低 22 倍 |

### 应记住的数值 (números que você deve lembrar)

- Modal: 2-4s, usando GPU 快照──
- Baseado em 5-10s, pre-calor inferior a um segundo.
- O primeiro 70B: 3-8 minutos.
- Run:ai Model Streamer:权重加载约加速 2倍──
- ServidorlessLLM 分层加载:延迟降低 10-200 倍,为论文数值──

```figure
cold-start-pipeline
```

## 实际应用(Use It)

`code/main.py`Para as medidas de alívio, a construção de vias de inicialização a frio durante a abertura e a fechadura, o relatório sobre o total de tempo de consumo e o custo da piscina de pré-calor, bem como a taxa de recuperação de perdas e de desequilíbrio de pedidos de custos de recuperação da piscina de pré-calor superior a posterior utilização.

## 交付成果(Enviá-lo)

本课产 出 `outputs/skill-cold-start-planner.md` De acordo com a SLA, a escala do modelo e o formato do fluxo, escolher quais medidas de alívio podem ser adicionadas.

## 练习(Exercícios)

1. 运行 `code/main.py` Quando a taxa de solicitação calculada for atingida, o preço de pré-calor é mais barato do que o preço de início de um pedido de SLO extra.
2. 部署 13B 模型,P99 TTFT SLA 为 3s──选择能达到目标、层数最小的缓解组合──
3. Bottlerocket  pré-imposição eliminação de imagem de retorno, mas o peso ainda precisa de um rápido contato com HBM── rápido contato com o NVMe 读取为 7 GB/s 时,计算 70B 模型实际耗时──
4. 无服务器服务商 Modal 提供 GPU 快照,团队以快照泄露个人身份信息(PII) 为由拒绝──论证 Opinião das duas partes:真实风险是什么,如何通过临时快照、加密、命名空间隔离缓解?
5. 设计分档预热池策略:付费用户、试用用户、批处理负载各需要多少预热副本?展示计算。

## 关键术语(Condimentos-chave)

| 术语 | 常见说法 | 实际含义 |
|------|----------------|------------------------|
| 冷启动（Cold start） | “长时间停顿” | 新副本从请求到首词元的时间 |
| 预热池（Warm pool） | “最少常开实例” | `min_workers >= 1`，至少一个副本就绪 |
| 预置镜像（Pre-seeded image） | “预制 AMI” | 容器权重预先驻留的节点镜像 |
| Bottlerocket | “AWS 节点系统” | AWS 面向容器优化的操作系统，支持双卷快照 |
| 模型流式加载器（Model streamer） | “流式加载” | 重叠权重 I/O 与计算准备 |
| GPU 快照（GPU snapshot） | “恢复检查点到 HBM” | 序列化加载后 GPU 状态，重启时反序列化 |
| 分层加载（Tiered loading） | “NVMe + DRAM + HBM” | 存储层级结构，按需加载 |
| 在线迁移（Live migration） | “移动词元” | 传输 KB 级输入，在目标重算 KV |
| `min_workers` | “预热副本数” | 无服务器最少保活数量 |
| 缩容到零（Scale-to-zero） | “完全无服务器” | 空闲不收费，但承担完整冷启动代价 |

## 延伸阅读(Ler mais)

- [Modal：冷启动性能](https://modal.com/docs/guide/cold-start)O programa de investigação e investigação foi desenvolvido em
- [AWS Bottlerocket 仓库](https://github.com/bottlerocket-os/bottlerocket)O que é que se passa?
- [NVIDIA Run:ai Model Streamer 仓库](https://github.com/run-ai/runai-model-streamer)O que é o "preparar"
- [Baseten — 冷启动（Cold starts）](https://docs.baseten.co/deployment/autoscaling/cold-starts) 预热操作指南──
- [ServerlessLLM 论文（USENIX OSDI'24）](https://www.usenix.org/conference/osdi24/presentation/fu)A primeira é a "Casa de Desenho".
- [NVIDIA：Kubernetes 上的分离式 LLM 推理](https://developer.nvidia.com/blog/deploying-disaggregated-llm-inference-workloads-on-kubernetes/): 分离式部署的在线迁移──
