# Preenchimento/Decodificação desagregada: NVIDIA Dynamo e llm-d

> Preencher a pré-enchimento (preencher) de limitações de capacidade de cálculo, descifrar o código (decodear) de restrições de memória. Em função do mesmo bloco de GPU, o Planner Dynamiler + SLA Planner irá desperdiçar um dos recursos. A estrutura separada irá colocá-los em uma reserva de recursos independente, e passar pelo NIXL. RDMA/InfiniBand, ou voltar para o TCP) Transmitir KV 缓存.$2M 量级的推理支出节省 30–40%，即每年 $600800K.$2M→$600800K números são um resultado interno abrangente, não um único caso publicado, apenas aplicado a uma referência numérica, e não a uma referência baseada em:

**Type:** Learn
**Languages:** Python, TypeScript（标准库，简化的分离与混部对比模拟器）
**Prerequisites:** 阶段 17 · 04（服务引擎内部机制），阶段 17 · 08（推理指标）
**Time:** ~75 分钟

## Objectivos de aprendizagem)

- Explicar por que preenchimento e decodificação necessitam de diferentes GPUs, distribuição e quantificação dos desperdícios causados pela mistura.
- 绘制分离架构:预填充池、解码池、通过NIXL 传输 KV 的链路,以及路由器──
- 指出分离架构不划算的条件,即短提示词和短输出──
- 区分 NVIDIA Dynamo (位于服务之上) com llm-d (Kubernetes 原生),并将两者匹配到适当运维环境──

## 问题(O problema)

Você está em 8 blocos H100 上运行 Llama 3.3 70B. Para o longo提示词加短输出混合工作负载, a maior parte do cálculo ocorre na fase de pré-reempimento, GPU durante o decodificação.

O impacto sobre o orçamento é que: 2040% do tempo de GPU é gasto em recursos incomparáveis. Você compra capacidade de cálculo H100, mas com um código de execução com restrições de memória; ou compra H100 de banda larga HBM, mas com preenchimento de execução com restrições de cálculo.

A estrutura separada será preenchida e o código colocado em uma piscina de recursos independentes, de acordo com a sua quantidade determinada.

## 概念(O conceito)

### Por que os gargalos de garrafa diferem)

**预填充（prefill）**Em uma única fase de transmissão, a transformer domina toda a entrada. A matriz é dominada pela multiplicidade de números, por isso a capacidade de cálculo é limitada.

**解码（decode）**Por isso, é possível fornecer cerca de 3 TB/s. Apenas em alta e alta emissão, a eficiência de processamento em lote é boa, pois o custo da leitura pode ser distribuído em lote inteiro.

Em geral, o H100 é um sistema de computador com capacidade de carga de carga de carga de carga de carga de carga de carga de carga de carga de carga de carga de carga de carga de carga de carga de carga de carga de carga de carga de carga de carga de carga de carga de carga de carga de carga de carga de carga de carga de carga de carga de carga de carga de carga de carga de carga de carga de carga de carga de carga de carga de carga de carga de carga de carga de carga de carga de carga de carga de carga de carga de carga de carga de carga de carga de carga de carga de carga de carga de carga de carga de carga de carga de carga de carga de carga de carga de carga de carga de carga de carga de carga de carga de carga de carga de carga de carga de carga de carga de carga de carga de carga de carga de carga de carga de carga de carga de carga de carga de carga de carga de carga de carga de carga de carga de carga de carga de carga de carga de carga de carga de carga de carga de carga de carga de carga de carga de carga de carga de carga de carga de carga de carga de carga de carga de carga de carga de carga de carga de carga de carga de carga de carga de carga de carga de carga de carga de carga de carga de carga de carga de carga de carga de carga de carga de carga de carga de carga de carga de carga de carga de carga de carga de carga de carga de carga de carga de carga de carga de carga de carga de carga de carga de carga de carga de carga de carga de carga de carga de carga de carga de carga de carga de carga de carga de carga de carga de carga de carga de carga de carga de carga de carga de carga de carga de carga de carga de carga de carga de carga de carga de carga de carga de carga de carga de carga de carga de carga de carga de carga de carga de carga de carga de carga de carga de carga de carga de carga de carga de carga de carga de carga de carga de carga de carga de carga de carga de carga de carga de carga de carga de carga de carga de carga de carga de carga de carga de carga de carga de carga de carga de carga de carga de carga de carga de carga de carga de carga de carga de carga de carga de carga de carga de carga de carga de carga de carga de carga de carga de carga de carga de carga de carga de carga de carga de carga de carga de carga

### 架构(A arquitetura)

```
            ┌──────────────┐
  请求 →    │    路由器    │ ───────────────────────┐
            └──────┬───────┘                        │
                   │                                │
                   ▼（仅提示词）                    │
            ┌──────────────┐    KV 缓存     ┌───────▼──────┐
            │   预填充池   │ ─── NIXL ────► │    解码池    │
            │ （计算密集） │                │ （内存密集） │
            └──────────────┘                └──────┬───────┘
                                                   │ 词元
                                                   ▼
                                                 客户端
```

NIXL é um mecanismo de transferência de NVIDIA. Há RDMA/InfiniBand 时使用它们,否则回归TCP. O atraso de transferência é inegável.

### Dinamo vs llm-d(Dynamo vs llm-d)

**NVIDIA Dynamo**(GTC 2025 发布,1.0 官方可用):
- Como um arranjador de operações em vLLM、SGLang 和 TRT-LLM 之上──
- Planner Profiiler μέτρηση工作φόρτωση,SLA Planner Automatic configurar pré-reempenho e desmantelamento proporção
- 核心使用 Rust,并支持 Python 扩展──
- 吞吐量增益:NVIDIA 报告 DeepSeek-R1 MoE 在 GB200 NVL72 + Dynamo 上、中等延迟区间内提升 6 倍(developer.nvidia.com,2025-06);社区关于完整的Blackwell + Dynamo + DeepSeek-R1 服务最高30 倍报告缺少单一一手来源,应视为趋势性描述;;
- GB300 NVL72 + Dynamo: segundo Dynamo 产品页(developer.nvidia.com,未注明期),MoE 吞吐量相比Hopper 最高提升 50 倍──

**llm-d**(Red Hat + AWS,Kubernetes 原生):
- Preenchimento, desmantelamento e routers separados como Serviço Kubernetes independente.
- 按角色配置 HPA,预填充使用队列深度信号,解码使用 KV利用率信号──
- `topologyConstraint packDomain: rack`A pre-reempenha e o desmantelamento dos exemplos serão concentrados na mesma estrutura, para conseguir a alta banda larga KV                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                 
- Ilm-d 0.5(2026):分层 KV 卸载、缓存感知 LoRA 路由、UCCL 网络、缩容到零──

Se quiser usar um sistema de gestão de dados localizado no serviço, escolha a Dynamo. Se quiser utilizar a capacidade de base de dados de Kubernetes, não decidiu colocar o sistema de gestão de dados em um sistema de gestão de dados CNCF, escolha a Dynamo.

### 经济性 (Economia)

内部综合结果, não casos individuais publicados, apenas para referência numérica:

- O custo anual do serviço é de 2 milhões de dólares.
- 切换为使用Dynamo's分离式服务──
- Peço-quota não muda, P99 延迟 SLA 不变──
-  relatório 省为每年 $600K–$800K, redução de 3040%
- Não há novos hardware.

Este número vem de um conjunto de informações divulgadas por vários clientes, não é um único caso citável. O ponto de dados público mais próximo é: Baseten utiliza Dynamo KV 路由后,TTFT acelerou 2 vezes, aumentou a throughput 61%; baseten.co,2025-10); VAST + CoreWeave prevê que, na KV, a taxa de destino é de 4060% , o número de palavras disponíveis para cada dólar aumentará 60130% vastdata.com,2025-12) 

### 何时不应分离 (quando não se desagregar)

- 提示词少于512词元,且输出少于200词元:传输开销超过收益──
- 小型集群 ((<4 块 GPU): não pode formar suficientemente grande quantidade de recursos disponíveis.
- A equipe não pode operar em função do papel, mas não é fácil de transportar.
- 没有 RDMA 网络:TCP 的传输开销更高──

### 路由器与阶段 17 · 11 的集成(O roteador se integra com a fase 17 · 11)

O dispositivo de desligação tem capacidade de percepção de cache KV (fase 17 · 11);; o pedido vai cair até o reservatório de desligação de seu predecessor; se não for adequado, então, o caminho de desligação será executado em conformidade com o preenchimento do cache.

### Blackwell 上的MoE 才能体现显著收益(MoE em Blackwell é onde os números reais estão)

GB300 NVL72 + Dynamo 相比 Hopper基准, mostrou 50 vezes mais MoE 吞吐量── MoE 专家路由在预填充阶段偏重计算,在解码阶段偏重内存,在解码阶段偏重内存,在专家缓存,在专家缓存,在专家缓存,在专家缓存,在专家缓存,在专家缓存,在专家缓存,在专家缓存,在专家缓存,在专家缓存,在专家缓存,在专家缓存,在专家缓存,在专家缓存,在专家缓存,在专家缓存阶段偏重内存,在专家缓存阶段偏重计算中,在专家缓存阶段偏重计算中,在专家缓存阶段偏重计算中,在专家缓存阶段偏重计算中,在专家缓存阶段偏重计算中,在专家缓存阶段偏重计算中,在专家缓存阶段偏重计算中,在专家缓存阶段偏重计算中,因此,分离架构可以同时优化两方面──2026年前沿模型服务以 MoE为主,包括 DeepSeek-V3和未来的 GPT-5变变变变变变化.

### 应记住的数字 (números que você deve lembrar)

基准数字会变化,NVIDIA 和推理服务 季度都会发布更新结果──引用 引用 引用 引用 引用 引用 引用 引用 引用 引用 引用 引用 引用 引用 引用 引用 引用 引用 引用 引用 引用 引用 引用 引用 引用 引用 引用 引用 引用 引用 引用 引用 引用 引用 引用 引用 引用 引用 引用 引用 引用 引用 引用 引用 引用 引用 引用 引用 引用 引用 引用 引用 引用 引用 引用 引用 引用 引用 引用 引用 引用 引用 引用 引用 引用 引用 引用 引用 引用 引用 引用 引用 引用 引用 引用 引用 引用 引用 引用 引用 引用 引用 引用 引用 引用 引用 引用 引用 引用 引用 引用 引用 引用 引用 引用 引用 引用 引用 引用 引用 引用 引用 引用 引用

- GB200 NVL72 + Dynamo 上的DeepSeek-R1:中等延迟区间内,相比基准吞吐量约提升6倍(developer.nvidia.com,2025-06);社区对完整Blackwell + Dynamo 服务最高30倍的说法是趋势性汇总,缺少单一手来源──
- GB300 NVL72 + Dynamo:相比Hopper,MoE 吞吐量最高提升 50 倍(developer.nvidia.com,未注明期)
- 省参考值,内部综合结果而不是单个案例: em caso de SLA não mudar, de$2M 支出中节省 $600? 800K?
- 分离值:提示词 >512 词元,且输出 >200 词元。
-  através de NIXL 传输 KV:70B FP8 模型上,4K 提示词的 KV 传输需要 2080ms──

```figure
prefill-decode-split
```

## 动手使用(Use It)

`code/main.py`模拟混部与分离式服务,报告吞吐量、每请求成本,以及提示词长度达到什么值分离更有利的时值, 模拟混部与分离式服务,报告吞吐量、每请求成本,以及提示词长度达到什么值分离更有利的时值, 模拟混部与分离式服务, 模拟混部与分离式服务, 模拟混部与分离式服务, 模拟混部与分离式服务, 模拟混部与分离式服务, 模拟混部与分离式服务, 模拟混部与分离式服务, 模拟混分量与分离的时间, 模拟混分量与分离的时间, 模拟分离的时间, 模拟分离的时间, 模拟分离的时间, 模拟分离的时间, 模拟分离的时间, 模拟分离的时间, 模拟分离的时间, 模拟分离的时间, 模拟分离的时间, 模拟的时间, 模拟分离的时间, 模拟的时间, 模拟分离的时间, 模拟的时间, 模拟的时间, 模拟和分离的时间, 模拟的时间, 模拟的时间, 模拟的时间, 模拟的时间, 模拟的时间, 模拟的时间

## 交付成果(Enviá-lo)

本课产 出 `outputs/skill-disaggregation-decider.md` Dependendo da carga de trabalho e do grupo, decidir se é adotada uma estrutura separada.

## 练习(Exercícios)

1. 运行 `code/main.py`                                                                                                                                                                                                                                                              
2. Para P99                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                           
3. Para usar completamente Kubernetes, não há um grupo preferido para Python, escolha um entre o Dynamo e o llm-d.
4. 计算 KV 传输成本:70B FP8 上的4K 预填充 = 约500 MB KV──RDMA 100 GB/s 下,传输 = 5ms;TCP 10 GB/s 下 = 50ms──哪个会影响你的SLA?
5. O MoE 专家路由会改变 KV 访问模式―― Se o MoE for cada palavra activar diferentes especialistas, como se apresenta o estrangeiro?

## 关键术语(Condimentos-chave)

| 术语 | 常见说法 | 实际含义 |
|------|----------------|------------------------|
| 分离式服务（Disaggregated serving） | “拆开预填充与解码” | 为两个阶段使用独立 GPU 池 |
| NIXL | “NVIDIA 传输” | Dynamo 的节点间 KV 传输机制（RDMA/TCP） |
| NVIDIA Dynamo | “编排器” | 位于 vLLM/SGLang/TRT-LLM 之上的协调器 |
| llm-d | “Kubernetes 原生” | Red Hat + AWS 的 K8s 分离式服务栈 |
| Planner Profiler | “Dynamo 自动配置” | 测量工作负载，配置资源池比例 |
| SLA Planner | “Dynamo 策略” | 自动匹配预填充与解码速率，以满足 SLO |
| `packDomain: rack` | “llm-d 拓扑” | 将预填充与解码放在同一机架，以加快 KV 传输 |
| UCCL | “统一集合通信” | llm-d 0.5 中支持缩容到零的网络层 |
| MoE 专家路由（MoE expert routing） | “逐词元选择专家” | DeepSeek-V3 的模式，分离架构有助于优化 |

## 延伸阅读(Ler mais)

- [NVIDIA：Dynamo 简介](https://developer.nvidia.com/blog/introducing-nvidia-dynamo-a-low-latency-distributed-inference-framework-for-scaling-reasoning-ai-models/)
- [NVIDIA：在 Kubernetes 上部署分离式 LLM 推理](https://developer.nvidia.com/blog/deploying-disaggregated-llm-inference-workloads-on-kubernetes/)
- [TensorRT-LLM 分离式服务博客](https://nvidia.github.io/TensorRT-LLM/blogs/tech_blog/blog5_Disaggregated_Serving_in_TensorRT-LLM.html)
- [llm-d 的 GitHub 仓库](https://github.com/llm-d/llm-d)
- [llm-d 0.5 发布说明](https://github.com/llm-d/llm-d/releases)
