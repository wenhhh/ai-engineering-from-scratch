# Desde zero implementar dados distribuídos并行与FSDP (Distributed Data Parallel and FSDP from Scratch)

> O treinamento do processo é uma das duas regras de comunicação conjunta: o parâmetro de difusão no início, o gradiente médio na direção inversa após a difusão, e não permite que os processos se dividam entre os passos atuais.

**Type:** Build
**Languages:** Python
**Prerequisites:** 阶段 19 第 42 至 45 课
**Time:** ~90 分钟

## Objectivos de aprendizagem)

- Utilização `gloo`后端,在 N 个进程编号(Rank)间建立进程组(Process group),无需特殊硬件──
- 实现最小分布式数据并行(Distributed Data Parallel, DDP) embalagem, construção, construção,
- 证明逐进程梯度的全归约结果匹配拼接输入上的单进程梯度──
- 实现全分片数据并行(Full Sharded Data Parallel, FSDP)参数分片示意: cada processo tem pedaços, antes de se divulgar, depois de se libertar,

## 问题(O problema)

O modelo pode colocar num dispositivo, o conjunto de dados não pode. O orçamento de otimização requer por segundo ver N 倍样本. O primeiro meio é o conjunto de dados: cada processo utiliza o mesmo modelo para processar diferentes pedaços de lote, otimizador actualizar o primeiro nível. O segundo meio é o FSDP: o modelo também não entra num dispositivo.

难点是状态管理――参数在进程间漂移,运行会静默损坏――只平均梯度不平均损失,看板就会误导――集合通信后端无法就拓达成一致,运行会永久挂起――解决办法是亲手写一次集合通信,不再信任自己无法复现的包装器――

Este curso está em funcionamento na CPU, não é suposto ser feito.`gloo`后端随每 PyTorch 构建提供,可使用 `torch.multiprocessing`工作 process;多 GPU 节点上切为 `nccl`, estrutura não muda.

## 概念(O conceito)

```mermaid
flowchart TB
  init[rank 0 进程] --> seed[在 rank 0 按种子初始化模型]
  init --> spawn[启动 ranks 1..N-1]
  spawn --> pg[init_process_group: backend, world_size, master_addr, master_port]
  pg --> bcast[从 rank 0 广播模型参数]
  bcast --> loop[每进程训练循环]
  loop --> shard[每进程：自己的批次切片]
  shard --> fwd[本地前向 + 反向传播]
  fwd --> ar[all_reduce 梯度，除以 world_size]
  ar --> step[各进程用同一梯度执行 optimizer.step]
  step --> loop
```

### 关键的两种集合通信 ((Os dois coletivos que importam)

| 集合通信 | 作用 | 时机 |
|------------|--------------|------|
| `broadcast` | 将一个进程的张量复制到其他全部进程 | 参数初始化、调度器状态、任意一对多同步 |
| `all_reduce` | 跨所有进程对张量求和、均值或最大值，每进程得到结果 | 反向传播后平均梯度 |
| `all_gather` | 各进程贡献一个张量，每进程得到拼接结果 | 逻辑值收集、FSDP 参数解除分片 |

O DDP 契约是构建时 `broadcast`, contra-transmissão`all_reduce` O FSDP demonstra aumento de cada nível de`all_gather`- Não.

### 梯度平均匹配单进程梯度(A média de gradientes corresponde a gradiente de um único processo)

N 个进程各用B 样本批次训练,必须产生与单进程 N*B 批次训练相同的梯度――是逐进程梯度求和再除以N,得到平均损失梯度,恰好等于整批次采用平均值归约的交叉梯度――本课断手工全归约梯度与单进程参考梯度之间`max-abs-diff < 1e-3`- Não.

### FSDP demonstração

```mermaid
flowchart LR
  param[完整参数] --> split[拆为 N 个等长扁平分片]
  split --> r0[rank 0 持有分片 0]
  split --> r1[rank 1 持有分片 1]
  split --> rN[rank N-1 持有分片 N-1]
  r0 --> gather[前向传播前 all_gather]
  r1 --> gather
  rN --> gather
  gather --> full[每进程持有完整张量]
  full --> fwd[经过本层前向传播]
  fwd --> drop[释放完整张量，只留分片]
```

Geração de dados: Geração de dados: Geração de dados: Geração de dados: Geração de dados: Geração de dados: Geração de dados: Geração de dados: Geração de dados: Geração de dados: Geração de dados: Geração de dados: Geração de dados: Geração de dados: Geração de dados: Geração de dados: Geração de dados: Geração de dados: Geração de dados: Geração de dados: Geração de dados: Geração de dados: Geração de dados: Geração de dados: Geração de dados: Geração de dados: Geração de dados: Geração de dados: Geração de dados: Geração de dados: Geração de dados: Geração de dados: Geração de dados: Geração de dados: Geração de dados: Geração de dados: Geração de dados: Geração de dados: Geração de dados: Geração de dados: Geração de dados: Geração de dados: Geração de dados: Geração de dados: Geração de dados: Geração de dados: Geração de dados: Geração de dados: Geração de dados: Geração de dados: Geração de dados: Geração de dados: Geração de dados: Geração de dados: Geração de dados: Geração de dados: Geração de dados: Geração de dados: Geração de dados: Geração de dados: Geração de dados: Geração de dados: Geração de dados: Geração de dados: Geração de dados: Geração de dados: Geração de dados: Geração de dados: Geração de dados é de dados é de dados é de dados é de dados é de dados é de dados é de dados é de dados é de dados é de dados é de dados é de dados é de dados é de dados é de dados é de dados é de dados é de dados é de dados é de dados é de dados é de dados é de dados é de dados é de dados é de dados é de dados é de dados é de dados é de dados é de dados é de dados é

### CPU 与 gloo 后端(CPU e o backend gloo)

O objetivo de produção é CUDA, mas a CPU tem o mesmo código de roteiro.`gloo`É o CPU 集合通信后端, em comparação com o GPU `nccl`- Não há nada de diferente.`backend="gloo"`Iniciatividade processual, uso `torch.multiprocessing`Não é`torchrun` iniciação do processo;                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                        `torch.distributed`多 GPU 节点只需要改为 `backend="nccl"`、 aparelhos 张量, bem como usos `torchrun`- Começando.

```figure
cg-allreduce-ring
```

## 动手实现(Construir)

`code/main.py`É possível fazer entrega.

### 第 1 步:建立进程组(Passo 1: apresentar o grupo de processos)

```python
os.environ["MASTER_ADDR"] = "127.0.0.1"
os.environ["MASTER_PORT"] = str(port)
dist.init_process_group(backend="gloo", rank=rank, world_size=world_size)
```

`MASTER_ADDR`和 `MASTER_PORT`É um ponto de encontro: todos os processos estão conectados ao mesmo terminal do mesmo aparelho.

### 第 2 步:构造时广播(Étodo 2: transmissão na construção)

`MinimalDDP.__init__`遍历所有参数和缓冲区,调用 `dist.broadcast(tensor, src=0)` O valor de 0 se torna padrão inicial.

### 第 3 步:反向传播后全归约梯度(Passo 3: reduzir todos os gradientes após o retorno)

```python
def all_reduce_grads_(module, world_size):
    for p in module.parameters():
        if p.grad is None:
            p.grad = torch.zeros_like(p.data)
        dist.all_reduce(p.grad.data, op=dist.ReduceOp.SUM)
        p.grad.data.div_(world_size)
```

Cada processo acaba obtendo a mesma média de gradiente. Otimizador atualiza-se em cada processo para se tornar a mesma função de entrada, portanto, os parâmetros permanecem em sintonia durante o funcionamento.

### 第 4 步:证明等价(Passo 4: provar a equivalência)

`manual_all_reduce_matches_single_process`Em rango 0 construir o mesmo modelo, será total de aproximadamente posterior gradiente com um processo único para a comparação de gradiente de cálculo de inserção de inserção, o máximo diferença absoluta é de aproximadamente 1e-8。

### 第 5 步:FSDP 往返(Passo 5: viagem de ida e volta do FSDP)

`fsdp_round_trip_sketch`Para que os parâmetros sejam planos, preenchidos.`world_size`O resultado de cada processo de reconstrução é igual ao valor original. É o passo de extração de pedaços.

运行:

```bash
python3 code/main.py
```

默认 processos 总数为 2――两个 CPU 进程启动,通过 `gloo`通信,以零退出──`outputs/ddp-demo.json`记录 cada processo parameters and、 total regresso posterior gradiente范数、FSDP 往返结果、手工与参考梯度差──

## 实际应用(Use It)

O processo de produção é o mesmo que o processo de produção.`DistributedDataParallel`增加: fazer total regeneração com gradiente de sobreposição de transmissão inversa 子, fazer vários gradientes pequenos sintetizar uma vez de comunicação coletiva, bem como o total regeneração do uso do 46 课堂`no_sync`É um bom trabalho.

PyTorch FSDP 增加: per layer平参数视图,让每个进程拥有连续缓冲区;下一层解除分片与当前层计算重叠;以及可选的分片 CPU 卸载(Offload) ・・・

Forma não muda: iniciação, reversão, parâmetros em movimento,

## 交付成果(Enviá-lo)

`outputs/skill-distributed-fsdp-ddp.md`Programa de formação: Utilização de CPU`gloo`GPU Usado`nccl`建立进程组, using construção时广播、反向后归约的DDP外层包装模型,可选地根据FSDP示意的全部_gather 模式分片参数──

## 练习(Exercícios)

1. - Não .`--world-size 4`运行, confirmar que os parâmetros dos processos são inferiores a 1e-3。
2. - Não .`dist.all_reduce(op=dist.ReduceOp.AVG)`替换手工平均,计时比较──
3.  para DDP  embalagem adicionar reversão de propagação                                                                                                                                                                                                                                                      
4. 实现 FSDP 重新分片:前向传播后以本地分片代替完整张量,确认每进程内存下降──
5. Em CUDA 机器上切后端为 `nccl`, registar quais são as alterações ambientais, quais não são.

## 关键术语(Condimentos-chave)

| 术语 | 常见说法 | 实际含义 |
|------|-----------------|------------------------|
| 后端（Backend） | “gloo 或 nccl” | 实现集合通信的库，gloo 用于 CPU，nccl 用于 GPU |
| 进程总数（World size） | “总 rank 数” | 组内进程数，组是集合通信操作单位 |
| 进程编号（Rank） | “工作进程 ID” | 组内进程标识，从零编号 |
| 全归约（All-reduce） | “梯度求和” | 跨所有进程对张量求和，每进程得到相同结果 |
| 解除分片（Unshard） | “收集参数” | 通过 all_gather 从各进程切片重建完整张量 |

## 延伸阅读(Ler mais)

- PyTorch `torch.distributed`文档:本课依赖的集合通信语义──
- `gloo`Lista de coleções de comunicações:`nccl`基本操作形式相同──
- 阶段 19 第 46 课: 用 `no_sync`包裹 DDP 全归约的梯度累积模式──
- 阶段 19 第 47 课: aplica-se ao DDP e ao FSDP 运行的检查点布局──
- PyTorch FSDP 文档:此处参数分片示意的生产实现──
