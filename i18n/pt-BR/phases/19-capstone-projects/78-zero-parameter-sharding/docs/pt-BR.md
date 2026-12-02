# ZeRO 优化器状态分片(ZeRO Optimizer Estado de Sharding)

> Adam para cada parâmetro existente duas matrizes de estimativa, em média para flutuar32──70 bilhões de parâmetros modelo carregando 56 GB  estado do optimizador──ZeRO fase 1 irá dividir em N                                                                                                                                                                                                                                                                                                                                                                                                                                                                        

**Type:** Build
**Languages:** Python
**Prerequisites:** 阶段 19 路线 C 第 42–49 课
**Time:** ~90 分钟

## Objectivos de aprendizagem)

- 将优化器状态(一阶矩、二阶矩、fp32 主副本) 分到N 个级别,各拥有1/N。
- Use reduce_scatter  apenas entregar cada nível  própria parte de gradiente e, reutilizar tudo 广播更新参数分片。
- 計算阶段 1、2、3 相对普通 DDP 的内存节省表──
- 根据模型大小和带宽预算论证阶段 1、2、3 的选择──

## 问题(O problema)

Normal DDP  duplicar tudo: cada classificação tem um parâmetro completo, gradiente e estado do optimizador.

ZeRO 阶段 1 分片优化器状态,各级 持有1/N的亚当矩――反向后,不再全归归整梯度并本地更新,而是减少_scatter,让各级只收到自身分片的梯度和──这个级别 更新主参数的自身分片,再聚聚聚聚聚聚聚聚聚聚聚聚聚聚聚聚聚聚聚聚聚聚聚聚聚聚聚聚聚聚聚聚聚聚聚聚聚聚聚聚聚聚聚聚聚聚聚聚聚聚聚聚聚聚聚聚聚聚聚聚聚聚聚聚聚聚聚聚聚聚聚聚聚聚聚聚聚聚聚聚聚聚聚聚聚聚聚聚聚聚聚聚聚聚聚聚聚聚聚聚聚聚聚聚聚聚聚聚聚聚聚聚聚聚聚聚聚聚聚聚聚聚聚聚聚聚聚聚聚聚聚聚聚聚聚聚聚聚聚聚聚聚聚聚聚聚聚聚聚聚聚聚聚聚聚聚聚聚聚聚聚聚聚聚聚聚聚聚聚聚聚聚聚聚聚聚聚聚聚聚聚聚聚聚聚聚聚聚聚聚聚聚聚聚聚聚聚聚聚聚聚聚聚聚聚聚聚聚聚聚聚聚聚聚聚聚聚聚聚聚聚聚聚聚聚聚聚聚聚聚聚聚聚聚聚聚聚聚聚聚聚聚聚聚聚聚聚聚聚聚聚聚聚聚聚聚聚聚聚聚聚聚聚聚聚聚聚聚聚聚聚聚聚聚聚聚聚聚聚聚聚聚聚聚聚聚聚聚聚聚聚聚聚聚聚聚聚聚聚聚聚聚聚聚聚聚聚聚聚聚聚聚聚聚聚聚聚聚聚聚聚聚聚聚聚聚聚聚聚聚聚聚聚聚聚聚聚聚聚聚聚聚聚聚聚聚聚聚聚聚聚聚聚聚聚聚聚聚聚聚聚聚聚聚聚聚聚聚聚聚聚聚聚聚聚聚聚聚聚聚聚聚聚聚聚聚聚聚聚聚聚聚聚聚聚聚聚聚聚聚聚聚聚聚聚聚聚聚聚聚聚聚聚聚聚聚聚聚聚聚聚聚聚聚聚聚聚聚聚聚聚聚聚聚

## 概念(O conceito)

```mermaid
flowchart TD
  A[完整模型上前向 + 反向] --> B[各 rank 梯度完成]
  B --> C[reduce_scatter 梯度]
  C --> D[rank r 持有梯度和分片 r]
  D --> E[用本地优化器状态对分片 r 执行 Adam 更新]
  E --> F[更新后的参数分片 r]
  F --> G[allgather 参数分片]
  G --> H[下一次前向再次看到完整模型]
```

### ZeRO 阶段(Etapes do ZeRO)

| 阶段 | 分片对象 | 每 rank 内存 | 每步通信 |
|-------|----------------|------------------|---------------|
| DDP | 无 | params + grads + optim | 1x allreduce |
| ZeRO-1 | 优化器状态 | params + grads + optim/N | 1x reduce_scatter + 1x allgather |
| ZeRO-2 | 优化器 + 梯度 | params + grads/N + optim/N | 1x reduce_scatter + 1x allgather |
| ZeRO-3 | 优化器 + 梯度 + 参数 | params/N + grads/N + optim/N | 每层 1x allgather + 每层 1x reduce_scatter |

O orçamento de estado do sistema de optimização é dominado, portanto, a fase 1 收益最便宜──fase 2 需要梯度分片累积逻辑,但带宽相同──fase 3(FSDP)

### 内存数学与实际数值 (Memória matemática, números reais)

P 参数模型 usando Adam 混合精度 training时:

| 项 | 普通方案 | ZeRO-1 | 原因 |
|------|---------|--------|-----|
| fp16 参数 | 2P bytes | 2P bytes | 前向需要 |
| fp16 梯度 | 2P bytes | 2P bytes | 反向需要 |
| fp32 主副本 | 4P bytes | 4P/N bytes | 仅优化器使用 |
| fp32 一阶矩 | 4P bytes | 4P/N bytes | 仅优化器使用 |
| fp32 二阶矩 | 4P bytes | 4P/N bytes | 仅优化器使用 |
| 总计 | 16P bytes | 4P + 12P/N bytes |   |

N=8 时,普通 16P,ZeRO-1 5.5P, baixa 65%──N=64 时,普通 16P,ZeRO-1 4.19P, baixa 74%──

### redução_dispersão 为何优于先所有reduce 再分片(Por que reduzir_dispersão bate todoreduce-then-shard)

Reduza_esparcamento 恰好交交付各级 拥有的分片; cada grau 字节数与allreduce相等(因为 allreduce 是 reduce_scatter +allgather),只是后半段替换为稍后的参数分片全部聚了──净通信与DDP相等,内存则被分摊──

```figure
cd-zero-shard
```

## 动手实现(Construir)

`code/main.py`实现:

- `flatten_params(module)`和 `unflatten_into(module, flat)`O modelo é um conjunto de elementos que se compõem de forma a tornar-se simples.
- `ZeroOptimizer(model, world_size, rank, lr)`: possui este rank 的主副本及 Adam 矩分片。
- `step()`Para a planeação de um sistema de redução de escatamento, para a classificação de um sistema de distribuição de dados, para a aplicação de um sistema de distribuição de dados, para a aplicação de um sistema de distribuição de dados, para a aplicação de um sistema de distribuição de dados, para a aplicação de um sistema de distribuição de dados, para a aplicação de um sistema de distribuição de dados, para a aplicação de um sistema de distribuição de dados, para a aplicação de um sistema de distribuição de dados, para a aplicação de um sistema de distribuição de dados, para a aplicação de um sistema de distribuição de dados, para a aplicação de dados, para a aplicação de dados, para a aplicação de dados, para a nova configuração de dados, para a implementação de dados.
- 演示训练三层 MLP 20 步,并与普通 DDP基线并排印一步内存预算──

运行:

```bash
python3 code/main.py
```

输出: perda gradual com o gráfico de memória, mostrando ZeRO-1 Cada rank só possui 1/N do estado do optimizador, enquanto DDP possui uma duplicação completa.

## Modelo de produção em silêncio)

O ZeRO é bastante estável, disponível para entrega.

**分片检查点很重要。**ZeRO-1  Otimizador está distribuído em cada nível, checkpoint deve registrar a propriedade.

**混合精度是重点。**O ZeRO é uma técnica de precisão mista, dividida em fp32 主副本── não é necessário executar o ZeRO, vai pagar o fp32 主副本内存税, mas não é contra o fp16 前向收益──生产总总部 ZeRO 与 autocast 或 bf16 权重结合──

**阶段 1 近乎免费获益。**带宽通信与DDP相似,内存节省随着N 线性增长,唯一成本是优化器分片簿记――生产默认阶段 1,除非梯度或参数分片内存也成问题――阶段 2 在不增加额外带宽的前提下分片梯度;只有阶段 3 才会分片参数本身,并以阶层通信换取那部分内存节省――

## 实际应用(Use It)

Modelo de produção:

- **DeepSpeed ZeRO。**参考实现──`deepspeed_config.json`选择阶段 1/2/3 与分区大小──
- **PyTorch FSDP。**PyTorch Orig生对应方案`ShardingStrategy.SHARD_GRAD_OP`Para a ZeRO-2,`FULL_SHARD`Para a ZeRO-3:
- **HuggingFace Accelerate。**Embalagem DeepSpeed e FSDP

## 交付成果(Enviá-lo)

No capítulo 79, o curso de fluxo de água e sua execução são as seguintes: não no mesmo modelo entre os estados de melhoramento de pedaços, mas através de um nível dividido em camadas.

## 练习(Exercícios)

1.  expandindo para ZeRO-2: reverso verso será não sua própria divisão de partes limpa, deixando cada nível apenas sobreviver sua própria divisão de gradientes.
2. 增加内存分析器,印级 0 实际 fp32 字节用量与公式预测的对比──
3. 测量普通 DDP 与 ZeRO-1 每步实际时间, 分分前向、反向和通信──
4. 实现 ZeRO-1 梯度剪:对本地范数平方 allreduce,跨所有分片计算 L2 范数。
5. Utilize allreduce e não reduce_scatter 实现朴素 ZeRO,测量通信时间差, Utilize数值论证 reduce_scatter 选择。

## 关键术语(Condimentos-chave)

| 术语 | 常见说法 | 实际含义 |
|------|----------------|------------------------|
| ZeRO-1 | “优化器分片” | 每 rank 持有 fp32 主副本 + Adam 矩的 1/N |
| ZeRO-2 | “梯度也分片” | reduce_scatter 后各 rank 还丢弃非自身分片梯度 |
| ZeRO-3 | “参数分片” | 每 rank 持有 fp16 参数的 1/N，前向每层 allgather |
| 主副本（Master copy） | “fp32 权重” | 优化器更新的高精度参数副本 |
| 归约散发（Reduce_scatter） | “拆分求和结果” | 仅交付各 rank 自身分片的梯度和 |

## 延伸阅读(Ler mais)

- [Rajbhandari 等：ZeRO：面向万亿参数模型训练的内存优化（Memory Optimizations Toward Training Trillion Parameter Models）](https://arxiv.org/abs/1910.02054)
- [DeepSpeed ZeRO 文档](https://www.deepspeed.ai/tutorials/zero/)
- [PyTorch FSDP 文档](https://pytorch.org/docs/stable/fsdp.html)
- 阶段 19 第 76 课:本课依赖的减少_散散和所有聚
- 阶段 19 第 80 课: ZeRO 状态必需的分片检查点
