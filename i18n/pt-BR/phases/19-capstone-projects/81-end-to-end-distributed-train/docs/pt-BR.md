# 端到端分布式训练 (Trenagem distribuída de fim em fim)

> Seção 76 a 80                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                         

**Type:** Build
**Languages:** Python
**Prerequisites:** 阶段 19 路线 C 第 42–49 课
**Time:** ~90 分钟

## Objectivos de aprendizagem)

- A partir de agora, o grupo de pesquisadores irá desenvolver um novo programa de formação de pesquisadores.
- Em pequenos componentes de linguagem, transcende 4 个模拟级 训练两层 Transformer 语言模型 20 步──
- Impressão de gráficos de perda gradual, análise de arquivos de cada categoria, bem como de pontos de verificação de cada categoria, em tamanho mundial, após a recuperação.
- 论证组合: 论证组合: 论证组合: 论证组合: 论证组合: 论证组合: 论证组合: 论证组合: 论证组合: 论证组合: 论证组合: 论证组合: 论证组合: 论证组合: 论证组合: 论证组合: 论证组合: 论证组合: 论证组合: 论证组组合: 论证组组组组组组组组组组组组组组组组组组组组组组组组组组组组组组组组组组组组组组组组组组组组组组组组组组组组组组组组组组组组组组组组组组组组组组组组组组组组组组组组组组组组组组组组组组组组组组组组组组组组组组组组组组组组组组组组组组组组组组组组组组组组组组组组组组组组组组组组组组组组组组组组组组组组组组组组组组组组组组组组组组组组组组组组组组组组组组组组组组组组组组组组组组组组组组组组组组组组组组组组组组组组组组组组组组组组组组组组组组组组组组组组组组组组组组组组组组组组组组组组组组组组组组组组组组组组组组组组组组组组组组组组组组组组组组组组组组组组组组组组组组组组组组组组组组组组组组组组组组组组组组组组组组组组组组组组组组组组组组组组组组组组组组组组组组组组组组组组组组组组组组组组组组组组组组组组组组组组组组组组组组组组组组组组组组组组组组组组组组组组组组组组组组

## 问题(O problema)

综合实践(Capstone)证明各部分能配合──第 76 课实现集合通信,第 77 课包装为DDP,第 78 课用减少_scatter 分片优化器状态,第 79 课分析流水线,第 80 课保存 分片检查点──每课独立并有自己的测试──真实训练同时使用所有原语;组合错误会导致损失发散、检查点无法恢复,或逐级内存应降却增长──

Esta é a primeira fase do processo de análise de dados que se deve fazer para determinar o valor de um sistema de controle de dados.

## 概念(O conceito)

```mermaid
flowchart TB
  A[启动 4 个 rank] --> B[广播 GPT 初始参数]
  B --> C[循环 20 步：rank 本地批次前向 + 反向]
  C --> D[ZeRO-1 更新：reduce_scatter 梯度 + 分片 Adam + allgather 参数]
  D --> E[第 10 步：保存分片检查点]
  E --> F[继续到第 20 步]
  F --> G[内存分析 + 恢复验证 + 退出 0]
```

### 微型 GPT(O mini GPT)

模型刻意小:2 个 变压器块、嵌入维度 32、4 个注意力头、词表 64、序列长 16、批大小 4,只有几千参数──又足够大,可检查所有连接决策:多头注意力走标准掩码路径,LayerNorm 有需要同步的权重,语言模型头是投影回词表的独立线性层──同时小到4 CPU级 运行20 步只需几秒──

### 组合规则(As regras de composição)

| 课程部分 | 负责内容 | 留给循环的工作 |
|--------------|--------------|----------------------------|
| DDP 广播 | 初始参数同步 | 构造时调用一次 |
| ZeRO-1 更新 | 梯度同步、主副本更新、参数广播 | 每步调用一次，替代 optimiser.step |
| 分片检查点 | 持久化逐 rank 状态，带 sha256 清单 | 通过 allgather 收集状态后，在 rank 0 调用 |
| 训练循环 | 前向、反向、损失日志 | 按顺序调用上述三者 |

循环不需要知道减少_scatter或聚文件──ZeRO与检查点模块暴露狭接口,由循环组合──

### Porquê um pequeno GPT e não apenas um MLP)

第 77 课 MLP 足以验证梯度同步──微型 GPT 增加三点:覆盖词表的独立语言模型头本课为清晰不共享权重;完整 GPT 通常与词元嵌入共享);softmax+交叉损失(比 MSE有更多数值边界);不对称前向(嵌入后,每层注意力再会 MLP)──综合实践若坚持 MLP,掩盖组合是否正确处理 LayerNorm或嵌入层梯度形――

### Autorealizado significa saída 0 ((A autorealizado significa saída 0)

循环固定运行 20 步后退出──无 `while True`, não há ninguém que possa intervir, não há ninguém que possa recuperar o seu estado externo, não há ninguém que possa manter o seu funcionamento, não há ninguém que possa manter o seu funcionamento, não há ninguém que possa intervir, não há ninguém que possa recuperar o seu estado externo, não há ninguém que possa manter o seu funcionamento, não há ninguém que possa intervir, não há ninguém que possa intervir, não há ninguém que possa intervir, não há ninguém que possa recuperar o seu estado externo, não há ninguém que possa manter o seu funcionamento, não há ninguém que possa intervir, não há ninguém que possa intervir, não há ninguém que possa intervir, não há ninguém que possa intervir, não há ninguém que possa intervir, não há ninguém que retomar o seu estado externo, não há ninguém que possa intervir, não há ninguém que possa intervir, não há ninguém que possa intervir, não há ninguém que possa intervir, não há ninguém que possa intervir, não há ninguém que possa intervir, não há que não há qualquer outro que possa intervir, não há que não há que não haver qualquer outro que possa intervir.

```figure
ci-distributed-assembly
```

## 动手实现(Construir)

`code/main.py`实现:

- `MiniGPT`Transformador,带掩码自注意力和独立语言模型头――
- `make_corpus(seed, total_tokens)`:确定性下一词元预测数据──
- `_train_worker`: cada classificação  iniciação;广播初始参数、运行循环、调用 ZeRO 更新,在第十步写分片检查点──
- `verify_resume`O processo de recuperação de dados é o mesmo que o processo de recuperação de dados.
- `main`A análise de memória e os resultados de verificação

运行:

```bash
python3 code/main.py
```

输出:20 行损失表、4 行逐级内存分析、检查点清单,成功时输出 RESUME VERIFIED──

## Modelo de produção em silêncio)

Três modalidades de combinação de sistemas de gestão de dados

**每 K 分钟而非每 K 步保存。**步时随序列长度和微批次数变化──10 分钟保存周期不论模型大小都覆盖相同计算时间──本课为简单按步,生产按实际时间──

**尽早检测发散。**O processo de produção foi reversamente incorporado ao NaN                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                 

**跨 rank 聚合内存分析。**O nível de produção é de aproximadamente um milhão de pessoas, mas o nível de produção é de aproximadamente um milhão de pessoas.

## 实际应用(Use It)

Modelo de produção:

- **DeepSpeed。**Uma configuração do conjunto DDP、ZeRO、流水线和活性检查点──本课是其结构缩影──
- **PyTorch FSDP。**O primeiro é o uso de um sistema de gestão de dados.`ShardingStrategy.SHARD_GRAD_OP`de `FullyShardedDataParallel`Para a ZeRO-2.
- **NeMo 和 Megatron-LM。**Para o maior modelo aumentar a quantidade de juntas, restantes componentes estrutura é a mesma.

## 交付成果(Enviá-lo)

Este processo de desenvolvimento e desenvolvimento de um sistema de formação de base base de dados é um processo de desenvolvimento de um sistema de formação de base de dados de base de dados.

## 练习(Exercícios)

1. Para a atenção, adicionar a quantidade de massa e a perda de massa, verificar a perda de massa e a unidade de classe, reduzir a produção de massa e reduzir a produção de massa.
2. 跨 4 微批次累积梯度, prova é igual a um grande批次梯度.
3. 加入真正从第十步恢复训练到第二十步的路径,最终损失与原运行相同. 加入真正从第十步恢复训练到第二十步的路径,最终损失与原运行相同.
4. A partir de agora, o número de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de
5. 加入损失突增时回滚上检查点的 NaN 防护, através de um único passo de aprendizagem multiplicando o número de forças de aumento, inspeção回滚──

## 关键术语(Condimentos-chave)

| 术语 | 常见说法 | 实际含义 |
|------|----------------|------------------------|
| 端到端（End-to-end） | “全部连起来” | 一次运行组合各部分，而非逐部分单元测试 |
| 内存分析（Memory profile） | “每 rank GB” | 各 rank 参数、梯度、优化器状态所占字节 |
| 恢复契约（Resume contract） | “保存和加载” | 检查点往返后逐 rank 状态逐字节相同 |
| 自行结束（Self-terminating） | “有界运行” | 固定步数，完成退出 0，无人在回路 |

## 延伸阅读(Ler mais)

- [DeepSpeed 端到端训练（End-to-end training）教程](https://www.deepspeed.ai/getting-started/)
- [PyTorch FSDP 高级（Advanced）教程](https://pytorch.org/tutorials/intermediate/FSDP_advanced_tutorial.html)
- [Megatron-LM 训练脚本（Training script）参考](https://github.com/NVIDIA/Megatron-LM)
- 阶段 19 第 7680 课:本课组合的各部分
- 阶段 17:将组合迁移到真实集群
