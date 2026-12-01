# DualPipe 并行(DualPipe Paralelismo)

> DeepSeek-V3 em 2,048 blocos H800 processador gráfico (GPU) em formação, mistura de especialistas, MoE) distribuída em diferentes pontos.

**Type:** Learn
**Languages:** Python (stdlib, schedule simulator), Rust
**Prerequisites:** 阶段 10 · 05（分布式训练、FSDP、DeepSpeed）、阶段 10 · 14（开放模型架构与 MoE）
**Time:** 约 60 分钟

## Objectivos de aprendizagem)

- Explicar quatro componentes do DualPipe (PROV/REUTER) e por que se arranja uma janela sobreposta:
- 解释大规模流水线气泡问题,区分实际工程与宣传语中的无气泡──
- Hand工追踪 8 个流水线并行(Pipeline Parallelism,PP) processo、16 个微批次(Micro-Batch) DualPipe 调度, confirmar正反向流填补彼此的空时隙──
- 陈述 DualPipeV(Sea AI Lab,2025): elimina duplicar o número de parâmetros, em especial em uma pequena bolha de vapor em preço de uma corrida de alta densidade.

## 问题(O problema)

Em cerca de 2k blocos H800 GPUs, encontramos três garrafas superpuestas:

1. **内存压力（Memory Pressure）。**Cada bloco de GPU 保存模型的一部分──在 8k 序列、61 层、128 个头下,激活内存(Activation Memory) Muito grande──
2. **流水线气泡（Pipeline Bubbles）。**传统流水线并行(GPipe、1F1B) Deixe a GPU esperar esta fase de entrada ou gradiente 时空──在 8 个阶段下, mesmo usando 1F1B 调度, também pode haver cerca de 12% do tempo de GPU 消耗在气泡──
3. **跨节点全互连（Cross-Node All-to-All）。**带专家并行 MoE 将专家分散在各节点中.  Cada vez que o primeiro passo é iniciado, a partir de um ponto de interação, a palavra-chave será enviada para o especialista, e a comunicação será iniciada novamente.

Cada problema tem um único esquema: gradiente de verificação (gradente de verificação) resolver o armazenamento, Zero Bubble (mar artificial) Laboratório de 2023) resolver o fluxo de água (fluxo de água), especialistas e comunicações no núcleo (núcleo) resolver a interação total.

報告結果:流水線氣泡幾乎消除,DeepSeek-V3 14.8T 词元訓練中 GPU utilization rate exceção de 95%──

## 概念(O conceito)

### 流水线并行回顾(Refrescar o paralelismo do pipeline)

A distribuição de N 层模型 para P 个设备――设备 `i`保存层 `i * N/P .. (i+1) * N/P - 1` Micro-bots de equipamento 0 para frente para P-1, novamente para frente para P-1 para frente para 0;. Cada equipamento só recebe o produto do equipamento anterior para começar a avançar, só o equipamento inferior para subir para subir para começar a avançar.

GPipe(Huang 等人,2019) uma vez a regulação de uma pequena parte, desperdiçou a maior parte do tempo da GPU ⋅1F1B(Narayanan 等人,2021) em relação à execução de várias pequenas partes de frente e contra-direção.

DualPipe mais adiante, a partir desta base, adicionar dois pensamentos:

### 思路 1:工作块分解(Idea 1: decomposição de pedaços)

Cada bloco de trabalho anterior é dividido em quatro partes:

- **注意力（Attention）。**Q/K/V 投影、注意力和输出投影──
- **全互连分发（All-to-All Dispatch）。**跨节点通信,将词元送往对应专家──
- **多层感知机（Multilayer Perceptron，MLP）。**MoE 专家计算──
- **全互连合并（All-to-All Combine）。**跨节点通信,将专家输出送回──

O DualPipe irá dividir a totalidade da ligação entre o seu bloco de trabalho e o seu próximo bloco de trabalho, e irá juntar a totalidade da ligação com o MLP  calcular o seu bloco subsequente.

### 思路 2:双向调度(Ideia 2: programação bidirecional)

A diferença entre os dois tipos de fluxo de água é que o fluxo de água é de um tipo de fluxo de água que é de um tipo de fluxo de água.

Por isso, equipamento.`i` deve simultaneamente conservar a camada do fluxo de água `i`E o lado de trás.`P - 1 - i` É o significado do DualPipe: cada dispositivo mantém duas cópias das camadas do modelo necessárias, em cada direção uma. Na escala do DeepSeek-V3, o custo de cópia de parâmetros é duplicado.

O ponto chave é que, em uma direção, o fluxo de direção anterior e o fluxo de direção contrária se superponham, de forma acessível, na regulação de direção única, para produzir a posição original das bolhas, eliminando assim as bolhas.

### Hand工追踪调度 (Um cronograma rastreado à mão)

考虑 P = 4 个进程 (Rank) 、8 个微批次,分为 4 个正向和 4 个逆向──时间从左向右推进,各行为设备进程──

```
           时间（Time）→
进程 0:  F1 F2 F3 F4  F5R F6R F7R F8R  B1 B2 B3 B4  ...
进程 1:     F1 F2 F3  F4/F5R F6R F7R   B1 B2 ...
进程 2:        F1 F2  F3/F5R F4/F6R    B1 ...
进程 3:           F1  F2/F5R F3/F6R    ...
```

F4/F5R significa: processo 1 em um mesmo espaço de tempo, simultaneamente executando os pequenos grupos de 4 de frente de linha de fluxo de esquerda para direita) e os pequenos grupos de 5 de frente de esquerda para esquerda) This is the specific operation meaning of 双向

交叉流在进程 2 较早重叠,在进程 0 和 P-1 最晚重叠──调度中稳定的阶段,每个进程都将 X 方向的前向与 Y 方向的反向重叠──计算持续繁忙,前向所需的全互连分发藏在反向计算内,全互连合并藏在前向计算内,气泡被挤出──

### 气泡核算 (contabilidade de bolhas)

标准 1F1B 流水线气泡, isto é, cada processo desperdiça o tempo:

```
bubble_1F1B = (P - 1) * forward_chunk_time
```

A melhorão da bolha zero reduziu a bolha, mas não foi reduzida a zero. Na fase de estabilização, quando o número de pequenas partículas pode ser duplicado da profundidade da linha de fluxo, a bolha é reduzida a zero.

 propaganda é  sem bolhas; significado técnico é 气泡不随微批次数增长;; análise posterior do Sea AI Lab (DualPipeV / Cut-in-half) aponta que apenas os especialistas e as empresas não são totalmente sem bolhas; existem EP 驱动的全互连通信时,总会有调度折中;;

### DualPipeV 改进(DualPipeV  o refinamento)

Sea AI Lab(2025) descobriu, não para o propósito de comunicação, duplicar o parâmetro de duplicação é um tipo de perda.

权衡如下:

| 特性 | DualPipe | DualPipeV | 1F1B | Zero Bubble |
|---------|---------|-----------|------|------------|
| 每设备参数副本数 | 2 | 1 | 1 | 1 |
| 气泡随微批次数的变化 | 恒定 | 小幅增长 | 增长 | 增长 |
| 计算与通信重叠 | 完全 | 部分 | 极少 | 部分 |
| 适用情形 | EP 密集的 MoE | 稠密模型或轻量 EP | 基线 | 任意流水线 |

### Sobre 14.8T 词元训练的意义 (o que significa para uma corrida de 14.8T-token)

DeepSeek-V3 em 2,048 blocos H800 GPUs 上预训练 14.8T 词元, consome cerca de 2.8M GPUs 小时――使用简单 1F1B 时,1215% 会损失于流水线气泡,即 340420K GPU 小时,足够训练一个完整的70B 模型──DualPipe 收回其中大部分──没有内部日志很难直接量化贡献,但论文声称整个训练的平均 GPU利用率超过95%──

Para treinamentos de menor escala (((menos de 1k blocos de GPU), DualPipe  é muito complexo: a bolha em relação ao custo total é menor, 密模型训练也很少遇到全互连瓶── para milhares de blocos de GPUs, é praticamente indispensável.

### Em sua posição técnica, onde está na pilha.

- Com**完全分片数据并行（Fully Sharded Data Parallel，FSDP）**互补(阶段 10 · 05) ・・・FSDP 将模型参数分片到各进程,DualPipe 调度跨进程计算,两者可以组合──
- 兼容 **ZeRO-3**梯度分片──双副本复制的状态记录必须与 ZeRO的分片梯度协同──
- 需要针对集群拓调优的**自定义全互连内核（Custom All-to-All Kernels）**O projeto de investigação é um dos principais objetivos da investigação.

```figure
expert-capacity
```

## Use It)

`code/main.py`É fluido de água, recebe`(P, n_micro_batches, schedule)`, imprimir 1F1B、Zero Bubble、DualPipe 和 DualPipeV de cada fase de estabilidade utilizável.

O valor do simulador é: alterar o número de unidades, observar como a proporção de bolhas 1F1B cresce, enquanto o DualPipe não vai.

Atenções ao treinamento:

- 选择能整除微批次的流水线并行深度──
- 确保专家并行网格(Mesh)支持双向全互连──DeepSeek 内核可作为参考──
- 首次使用预计要花一周调试调度本身, estado registros detalhes繁──
- Prosso monitorizado GPU utilization rate, não apenas olhar para o total.

## 交付成果(Enviá-lo)

本课产 出 `outputs/skill-dualpipe-planner.md` Formas de formação e formação de grupos de especificações (GPU, Número, Toponímia, Conexão e Modelo), que irá sugerir estratégias de fluxo de água, algoritmos de regulação e proporção de bolhas de previsão sob a escala de objetivo.

## 练习(Exercícios)

1. Utilização `(P=8, micro_batches=16, schedule=dualpipe)`和 `(P=8, micro_batches=16, schedule=1f1b)`运行 `code/main.py` calcular a diferença de utilização da GPU, expressando-se em milhões de palavras recebidas por cada treinamento da GPU.

2. Manual de desenho`(P=4, micro_batches=8, schedule=dualpipe)`O quadro de regulação. Em cada espaço de tempo, marque as pequenas quantidades de ID e direção, para descobrir a primeira vez que não há espaço de bolhas.

3. 阅读DeepSeek-V3 技术报告(arXiv:2412.19437) 的图 5──找到DualPipe 前向工作块内全互连分发的重叠窗口,解释计算调度如何隐藏它──

4. Diferente cálculo DualPipe em 70B 密模型、P=8 流水线阶段, bem como 671B MoE 模型、P=16 阶段时的两倍参数开销――说明 MoE 情况下开销比例为何较小:大部分参数属于专家,已分成较大的 EP组──

5. Em seu artigo, o artigo 3.4.o, refere-se ao aumento do DualPipe e à Chimera.

## 关键术语(Condimentos-chave)

| 术语 | 常见说法 | 实际含义 |
|------|----------------|------------------------|
| 流水线气泡（Pipeline Bubble） | “各进程空闲时间” | 流水线阶段等待输入或梯度而浪费的 GPU 周期 |
| 一前向一反向（One Forward One Backward，1F1B） | “默认流水线调度” | 交错执行一次前向和一次反向，是 DualPipe 对比的基线 |
| Zero Bubble | “Sea AI Lab 2023” | 将反向拆为 B（输入梯度）和 W（权重梯度），几乎填满流水线 |
| DualPipe | “DeepSeek-V3 调度” | 双向流水线加计算通信重叠，气泡不随微批次数增长 |
| DualPipeV | “减半” | V 形改进，去掉两倍参数复制，代价是气泡稍大 |
| 工作块（Chunk） | “流水线工作单元” | 一个微批次经过一个流水线阶段的一次前向或反向 |
| 全互连分发（All-to-All Dispatch） | “把词元送给专家” | 将词元路由到指定 MoE 专家的跨节点通信 |
| 全互连合并（All-to-All Combine） | “取回专家输出” | MLP 后收集专家输出的跨节点通信 |
| 专家并行（Expert Parallelism，EP） | “专家分布在各 GPU” | 将 MoE 专家分片到各进程，让不同 GPU 保存不同专家 |
| 流水线并行（Pipeline Parallelism，PP） | “层分布在各 GPU” | 将模型层分片到各进程，是 DualPipe 调度的维度 |
| 气泡比例（Bubble Fraction） | “浪费的 GPU 时间” | (bubble_time / total_time)，DualPipe 将其推向零 |

## 延伸阅读(Ler mais)

- [DeepSeek-AI：DeepSeek-V3 技术报告（arXiv:2412.19437），第 3.3.2 节和图 5](https://arxiv.org/abs/2412.19437):DualPipe  principal referência:
- [DeepSeek：DualPipe GitHub 仓库](https://github.com/deepseek-ai/DualPipe)O modelo de dupla-pipe V (Cut-in-half) é um modelo de dupla-pipe V (Cut-in-half).
- [Qi 等人：零气泡流水线并行（arXiv:2401.10241，Sea AI Lab 2023）](https://arxiv.org/abs/2401.10241)A "Bubá Zero"
- [Sea AI Lab：去掉 Dual 后，DualPipe 可以更好](https://sail.sea.com/blog/articles/63): promover DeepSeek 关闭 EP 模式设计的 DualPipeV 分析──
- [Narayanan 等人：PipeDream / 1F1B（arXiv:1806.03377，2018–2021）](https://arxiv.org/abs/1806.03377)O que é o "DualPipe"
- [Huang 等人：GPipe（arXiv:1811.06965，2018）](https://arxiv.org/abs/1811.06965)O que é o problema?
