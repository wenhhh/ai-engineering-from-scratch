# Desde zero realizar o conjunto de comunicações (Ops Coletivos desde o zero)

> Os quatro tipos de comunicação de conjunto de treinamento distribuído são todos redução, transmissão, reúne e reduzir_dispersão.`multiprocessing.Queue`网格上实现一次,对照参考实现验证,路线其余部分就变成连接工作.

**Type:** Build
**Languages:** Python
**Prerequisites:** 阶段 19 路线 C 第 42–49 课
**Time:** ~90 分钟

## Objectivos de aprendizagem)

- 分两轮实现环形全归约(Ring allreduce): Primeiro reduzir-dispersar, re reunir,并证明 per rank Cada elemento comunicação volume é 2 ((N-1) /N 字节。
- Baseado em`multiprocessing.Queue`"Não é preciso que o homem seja um homem de bom humor".
- Usando o mesmo tipo de entrada e entrada.`torch.distributed`O que é que é o que é o que é o que é o que é o que é o que é o que é o que é o que é o que é o que é o que é o que é o que é o que é o que é o que é o que é o que é o que é o que é o que é o que é o que é o que é o que é o que é o que é.
- De acordo com o formato de grupo 延迟下限和带宽上限,论证选择环形还是树形――

## 问题(O problema)

N 个级 上的朴素 allreduce 将张量向根发送 N 次,再广播回来 N 次.$O(N)$增长,根成为瓶,实际时间下限是最慢链路使用时乘 N。环形所有减少将其摊为 $2(N-1)$- Não .$T/N$de blocos, que cada grau de número de bits descenda$2T(N-1)/N$ Com o aumento da tendência aproximada $2T$且不管集群规模多大都不会超过它. N小且链路延迟高时,树形所有减少胜出,因为深度为$\log_2(N)$跳,而非 $2(N-1)$◊ Formação de grupo com o maior erro, GPU mais lento em tempo de decisão

Este caminho envolve cada estrutura de treinamento distribuído depende dessas quatro linguagens originais. PiTorch DDP cada barril de parâmetros executar uma vez todosreduce 同步梯度. ZeRO utiliza reduce_scatter 分片优化器状态, use allgather 广播更新参数. FSDP transformará todo o processo de avanço para todos reunidos 加减少_scatter.

## 概念(O conceito)

```mermaid
flowchart LR
  R0[rank 0] --> Q01[(队列 0 到 1)]
  Q01 --> R1[rank 1]
  R1 --> Q12[(队列 1 到 2)]
  Q12 --> R2[rank 2]
  R2 --> Q23[(队列 2 到 3)]
  Q23 --> R3[rank 3]
  R3 --> Q30[(队列 3 到 0)]
  Q30 --> R0
```

### 两轮环形全归约(Anel todos reduzir em duas passagens)

Em cada um dos passos, a primeira rodada reduz-esparre  operação N-1 步步。 em cada um dos passos, a primeira rodada r r r r r r r r r r r r r r r r r r r r r r r r r r r r r r r r r r r r r r r r r r r r r r r r r r r r r r r r r r r r r r r r r r r r r r r r r r r r r r r r r r r r r r r r r r r r r r r r r r r r r r r r r r r r r r r r r r r r r r r r r r r r r r r r r r r r r r r r r r r r r r r r r r r r r r r r r r r r r r r r r r r r r r r r r r r r r r r r r r r r r r r r r r r r r r r r r r r r r r r r r r r r r r r r r r r r r r r r r r r r r r r r r r r r r r r r r r r r r r r r r r r r r r r r r r r r r r r r r r r r r r r r r r r r r r r r r r r r r r r r r r r r r r r r r r r r r r r r r r r r r r r r r r r r r r r r r r r r r r r r r r r r r r r r r r r r r r r r r r r r r r r r r r r r r r r r r r r r r r r r r r r r r r r r r r r r r r r r r r r r r r r r r r r r r r r r r r r r r r r r r r r r r r r r r r r r r r r r r r r r r r r r r r r r r r r r r r r r r r r r r r r r r r r r r r r r r r r r r r r r r r r r r r r r r r r r r r

| 原语 | 每 rank 字节数 | 步数 | 使用场景 |
|-----------|---------------|-------|-------------|
| 环形全归约（Ring allreduce） | 2T(N-1)/N | 2(N-1) | 大 T、高带宽同构集群 |
| 树形全归约（Tree allreduce） | T log2(N) | 2 log2(N) | 小 T 或高延迟链路 |
| 广播（Broadcast） | T | log2(N) 树 | 参数初始化、标量配置 |
| 全收集（Allgather） | T(N-1)/N | N-1 | 分片前向、ZeRO 取消分片 |
| 归约散发（Reduce_scatter） | T(N-1)/N | N-1 | ZeRO 梯度分片 |

### 队列网格作为 NCCL 替身(Mesa de fila como substituinte para NCCL)

NCCL em PCIe e NVLink, em operação, adotando hardware para descarregar.`multiprocessing.Queue`, pode ser fornecido por um único produtor, um único consumidor, um único ponto de ordem para o ponto de entrega, e, portanto, existe Python, mas o modo de comunicação com o NCCL reduz a forma de todo o mesmo.

### 对照 gloo 验证(Verificar contra gloo)

Cada idioma original tem uma unidade de teste: em tamanho mundial igual, usando a mesma quantidade de fotos para o final do processo inicial.`torch.distributed`输出──环形 allreduce 与 gloo 差异超过 float32 epsilon,测试即失败──对照参考实现验证不可省略;否则原语会一直看似正确,直到真实训练第10,000步才暴露问题──

```figure
ci-ring-allreduce
```

## 动手实现(Construir)

`code/main.py`实现:

- `Mesh`类:将 N 个 `multiprocessing.Queue`接成环,为每级 曝光 `send(dst, tensor)`和 `recv(src)`- Não.
- `ring_allreduce(mesh, rank, world_size, tensor)`O que é o "caráter de trabalho"?
- `broadcast(mesh, rank, world_size, tensor, src)`A primeira é a "Cidade do Rio".
- `allgather(mesh, rank, world_size, tensor)`: execução N-1 次轮转――
- `reduce_scatter(mesh, rank, world_size, tensor)`:allreduce 的前半段──
- `_gloo_reference(op, world_size, tensor)`Com um sorriso`torch.distributed`处理同一输入,作逐字节相同比较──

运行:

```bash
python3 code/main.py
```

输出:逐原语验证表,对比队列网格与 gloo 输出,随后是证明 2T(N-1) /N 缩放规律的逐级 字节计数──

## Modelo de produção em silêncio)

Três modos de fazer o original suficientemente estável, disponível para entrega.

**allreduce 前对梯度分桶。**O modelo de 10 bilhões de parametros tem milhares de milhares de gradientes de volume. Por cada quantidade, uma vez reduzida, vai pagar N 次延迟下限.

**通信与计算重叠。**O sistema de comunicação digital digital (PYTORCH DDP) é um sistema de comunicação digital que permite a comunicação digital através de um sistema de comunicação digital.

**按消息大小选环或树，不凭信仰。**NCCL 带拓检测器, aproximadamente 1 MB 以上消息选环,以下选树──交叉点由带宽与延迟决定:1 MB 以上,带宽项 2T(N-1) /N 主导,环胜;以下,log2(N) 跳数胜──硬编码一种拓会在不匹配的消息大小上损吞吞──

## 实际应用(Use It)

Modelo de produção:

- **PyTorch DDP。**Contrastão de transmissão para a transmissão de transmissão`dist.all_reduce`△桶大小可调;100Gbit 以太网下默认 25 MB 合理。
- **DeepSpeed ZeRO。**Use redução de dispersação, divisão de gradiente, em frente e para frente, use todo o conjunto, reconstruir o conjunto completo de parametros.
- **FSDP。**Antes de começar, juntar-se-á a primeira camada, calcular-se-á a segunda, reduzir-se-á a dispersação, voltar-se-á a perder a primeira.

## 交付成果(Enviá-lo)

Em 7781 课使用队列网格原语──第 77 课将所有减少 接入 DDP,第 78 课将减少_scatter 接入 ZeRO,第 79 课使用点对点发送与 recv(而非集合通信)传递流水线激活,第 81 课在端到端演示中组合四者──

## 练习(Exercícios)

1. 添加树形 allreduce 变体,按消息大小切换环与树,测量交叉点──
2. 添加 `recv_timeout_ms`, fazendo estagnar o ranking                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                     
3. " Quatro idiomas originais "`multiprocessing.Queue`替换为 TCP 套接字,保留相同测试,使用真实网络──
4. 添加带宽观测子, será de rank 字节计数记录到JSONL。
5. Em 4 rango, a quantidade de 1KB,1MB,116MB de comprimento comparado com o tempo real da árvore, em ponto de intersecção de experiências.

## 关键术语(Condimentos-chave)

| 术语 | 常见说法 | 实际含义 |
|------|----------------|------------------------|
| 全归约（Allreduce） | “跨 rank 求和” | 调用后每 rank 持有相同归约张量 |
| 环（Ring） | “快速拓扑” | N-1 个 T/N 大小的块沿环流动两遍 |
| 树（Tree） | “对数拓扑” | 沿二叉树归约，深度 log2(N) 跳 |
| 全收集（Allgather） | “拼接分片” | 每 rank 最终拥有其他所有 rank 的分片 |
| 归约散发（Reduce_scatter） | “拆分求和结果” | 每 rank 最终只拥有一个块的和 |
| 桶（Bucket） | “融合小张量” | 将 N 个小 allreduce 合成一个大操作 |

## 延伸阅读(Ler mais)

- [PyTorch Distributed：NCCL 集合通信（NCCL collectives）](https://pytorch.org/docs/stable/distributed.html#collective-functions)
- [Horovod 环形全归约（Ring allreduce）论文](https://arxiv.org/abs/1802.05799)
- [NCCL 拓扑与算法选择（Topology and algorithm selection）](https://docs.nvidia.com/deeplearning/nccl/user-guide/docs/index.html)
- [Patarasuk 和 Yuan：带宽最优全归约算法（Bandwidth optimal allreduce algorithms）](https://www.cs.fsu.edu/~xyuan/paper/09jpdc.pdf)
- 阶段 10 第 05 课: Formação distribuída
- 阶段 19 第 77 课: Baseadas nessas línguas originais
