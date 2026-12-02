# Desde zero realizar dados并行 DDP(Dados paralelas DDP Do zero)

> DistribuídoDataParallel é todo redução 之上的子;; modelo de embalagem, a partir de rank 0 广播初始参数, faz com que cada rank 起点一致, para cada parâmetro instalar contra o sentido 子 para executar em relação à escala redução,剩下就是梯度下降;; todo o modelo é de apenas 200 行。

**Type:** Build
**Languages:** Python
**Prerequisites:** 阶段 19 路线 C 第 42–49 课
**Time:** ~90 分钟

## Objectivos de aprendizagem)

- 连接具有 `DistributedDataParallel`形式的包装器,广播初始参数和反向传播后全归约梯度──
- - Não .`torch.multiprocessing.spawn`Iniciar N 个 CPU rank, adoção de gloo 后端和基于文件的会议──
- Para o mesmo modelo e data sequência de treinamento, mostrar a graduação de parâmetros de igual valor, provar a graduação de igual e igual corretão.
- 论证分桶 (梯度融合) 和重叠 (反向时通信) como será possível operar DDP 变为生产 DDP──

## 问题(O problema)

 possui 10 bilhões de parâmetros e 12 GB  modelo ativo não pode colocar em um bloco de GPU de nível de consumo.

Não há nenhuma escala de sincronização, N 个副本到第二步就分离――它不再是一个模型使用更多数据训练,而是恰恰共享初级权重的 N 个独立模型──同步做得差了(每参数一次全部减少,无重叠、无分桶),网络成为瓶,GPU空等传输──DDP's技术在让梯度同步相对计算近乎免费──标准Torch DDP 通过梯度分桶上,所有减少与下层反转叠、NVLink's NCCL 实现──在上使用我们 gloo 实践者,获得相同认识──

## 概念(O conceito)

```mermaid
sequenceDiagram
  participant R0 as rank 0
  participant R1 as rank 1
  participant R2 as rank 2
  participant R3 as rank 3
  R0->>R1: 广播参数
  R0->>R2: 广播参数
  R0->>R3: 广播参数
  Note over R0,R3: 在各自分片上前向 + 反向
  R0->>R1: 全归约梯度桶
  R1->>R2: 全归约梯度桶
  R2->>R3: 全归约梯度桶
  R3->>R0: 全归约梯度桶
  Note over R0,R3: 基于相同梯度执行 optimizer.step
```

### DDP 所需三种操作 (As três operações necessárias do DDP)

| 阶段 | 集合通信 | 原因 |
|-------|-----------|-----|
| 初始化 | 从 rank 0 广播 | 各 rank 从相同参数开始 |
| 反向后 | 全归约各梯度 | 优化器基于平均梯度更新 |
| 某些时候 | 广播缓冲区 | 批归一化运行统计保持同步 |

### Porquê média e não soma)

Todos os níveis de aprendizagem são diferentes, mas não são necessários para a redução de um nível de aprendizagem.

### Porquê gradientes de balde)

Transformador tem milhares de parametros. Por volume uma vez todos reduzirão, pagando milhares de vezes.

### Por que fixar a semente?

Cada categoria deve ser usada.`torch.manual_seed(seed + rank)`- Não, não.`torch.manual_seed(seed)`Para os parâmetros, a difusão iniciada pela classificação 0 é a chave para manter as cópias em conformidade, cobrindo cada classificação. A distribuição inicial de sementes é um seguro: uma vez que a difusão é saltada ou falha, a inicialização de acordo com a classificação permite que cada cópia tenha diferentes direitos de partida, mas apenas com base na graduação de sincronia nunca pode trazê-los de volta em conformidade.

```figure
ci-ddp-grad-sync
```

## 动手实现(Construir)

`code/main.py`实现:

- `MiniMLP`: três níveis MLP, pequeno a poucos segundos, grande a suficiente para mostrar logística de ligação.
- `DistributedDataParallel(model, world_size)`: construção, re-embaçamento, seu`sync_grads`Reduzir a procura e a gradiência de acumulação em tamanho mundial.
- `worker(rank, world_size, ...)`O ciclo de treinamento completo, contendo o gloo `torch.distributed`Ini始化、前向、反向、同步、更新──
- `_reference_single_process_loop(...)`Em um único ranking, em cima da mesma data sequência, o mesmo modelo é treinado para ser usado para testar o preço de parâmetros de cada tipo.

运行:

```bash
python3 code/main.py
```

输出: gráfico de treinamento passo a passo, em comparação com o processo único e 4o grau DDP de perda e parâmetros de experiência e . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . .

## Modelo de produção em silêncio)

Três modos de fazer DDP 足足足稳健,可供交付──

**找出未使用参数。**Alguns caminhos de direção anterior têm condições de saltar os parâmetros ([[) ]] ([[) ]] ([[) ]] ([[) ]] ([[) ]] ([[) ]] ([[) ]] ([[) ]] ([[) ]] ([[) ]] ([[) ]] ([[) ]] ([[) ]] ([[) ]] ([[) ]] ([[) ]] ([[) ]] ([[) ]] ([[) ]] ([[) ]] ([[) ]] ([[) ]] ([[) ]] ([[) ]] ([[) ([[) ]] ([[) (]]) ([[) (]]) (]]) ([[) (]]) (]]) ([[) (]]) (]]) ([[) (]] (]]) (]]) (]] (]]) (]]) (]] (]]) (]] (]]) (]]) (]] (]]) (]] (]]) (]] (]]) (]] (]]) (]] (]]) (]] (]]) (]] (]]) (]] (]]) (]] (]]) (]] (]]) (]] (]]) (]]) (]] (]]) (]] (]]) (]] (]]) (]]) (]] (]]) (]]) (]] (]]) (]] (]]) (]]) (]] (]]) (]]) (]] (]]) (]] (]]) (]]) (]] (]]) (]]) (]] (]]) (]]) (]] (]]) (]]) (]]) (]] (]]) (]]) (]] (]]) (]]) (]] (]]) (]]) (]] (]]) (]]) (]] (]]) (]]) (]] (]]) (]]) (]]) (`find_unused_parameters=True`让DDP 归约前查看哪些参数获得梯度──代价是每步遍历计算图,因此前向不分支时应关闭──

**静态图优化。**Cada passo para o tempo estável,`static_graph=True`允许 DDP 预计算桶调度──大时很重要: por cada passo, alguns milênios, acumulação de 10.000 步便可观──

**梯度累积需谨慎。**累积 K 个微批次不逐步同步,可带来10倍吞吐收益──DDP 提供上下文管理器 `no_sync()`, para parar de voltar para trás, tudo reduzir.

## 实际应用(Use It)

Modelo de produção:

- **PyTorch DDP。**標準实现──`torch.nn.parallel.DistributedDataParallel(model)`连接分桶、重叠和 no_sync 上下文──
- **HuggingFace Accelerate。**增加处理 `torchrun`环境变量和模型包装的启动器, o nível inferior ainda é o mesmo DDP──
- **Megatron-LM 数据并行。**Para o grande conjunto de modelos, o DDP e a quantidade de dados são em conjunto; a parte de dados em conjunto ainda é inversa para o retorno total.

## 交付成果(Enviá-lo)

Seção 78                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                           

## 练习(Exercícios)

1. Aumento de um grande e configurável barril de gradiente, reduzindo a aceleração em relação a cada parâmetro em modelos mais profundos.
2. - Não .`no_sync()`实现为上下文管理器,验证 K 个微批次累积与单进程基线一致――
3. 增加 `find_unused_parameters`模式,让前向有时跳过一个MLP层;不设标志时运行应死锁──
4. Vai ficar em paz .`torch.distributed.barrier()`Simultaneamente, a sociedade baseia-se em redução da diferença entre o sistema de redução e o sistema de redução de barreiras.
5. Em lote 1 ̊16 ̊256 ̊2 ̊2 ̊2 ̊2 ̊2 ̊2 ̊2 ̊2 ̊2 ̊2 ̊2 ̊2 ̊2 ̊2 ̊2 ̊2 ̊2 ̊2 ̊2 ̊2 ̊2 ̊2 ̊2 ̊2 ̊2 ̊2 ̊2 ̊2 ̊2 ̊2 ̊2 ̊2 ̊2 ̊2 ̊2 ̊2 ̊2 ̊2 ̊2 ̊2 ̊2 ̊2 ̊2 ̊2 ̊2 ̊2 ̊2 ̊2 ̊2 ̊2 ̊2 ̊2 ̊2 ̊2 ̊2 ̊2 ̊2 ̊2 ̊2 ̊2 ̊2 ̊2 ̊2 ̊2 ̊2 ̊2 ̊2 ̊2 ̊2 ̊2 ̊2 ̊2 ̊2 ̊2 ̊2 ̊2 ̊

## 关键术语(Condimentos-chave)

| 术语 | 常见说法 | 实际含义 |
|------|----------------|------------------------|
| 分布式数据并行（DDP） | “数据并行” | 每步广播参数、全归约梯度的包装器 |
| 桶（Bucket） | “融合梯度” | 将 N 个小 allreduce 合为一个大操作 |
| 重叠（Overlap） | “隐藏通信” | 后续层仍在反向计算时发起 allreduce |
| no_sync | “累积” | 为梯度累积跳过反向后的 allreduce |
| find_unused | “有分支的前向” | 归约前检测无梯度参数 |

## 延伸阅读(Ler mais)

- [PyTorch DistributedDataParallel 文档](https://pytorch.org/docs/stable/generated/torch.nn.parallel.DistributedDataParallel.html)
- [PyTorch DDP 内部机制（Internals）教程](https://pytorch.org/tutorials/intermediate/ddp_tutorial.html)
- [Li 等：PyTorch Distributed：加速数据并行训练的经验（Experiences on Accelerating Data Parallel Training）](https://arxiv.org/abs/2006.15704)
- 阶段 19 第 76 课:DDP Dependence of Collection通信
- 阶段 19 第 78 课:ZeRO 分片用 reduce_scatter 替换逐参数 allreduce
