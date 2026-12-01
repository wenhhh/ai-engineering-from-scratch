# Jamba:SSM e Transformador 混合架构(Hybrid SSM-Transformer)

> 状态空间模型,SSM) 与变压器 追求的侧重点不同──变压器 以二次复杂度的注意换取质量;SSM 通过递推推(Recurrence) 实现线性时间推理和恒定内存,但质量落后──AI21 的 Jamba(2024 年 3 月) 和 Jamba 1.5 月) 将两者放入同一模型:每7层 Mamba 配 1层 Transformer,隔块应用混合专家(Mixture of Experts,MoE),256k 上文窗口装入单块 80GB GPU──Mamba课-3MICLR 2026) 通过复数空间和多输出多输出Multi-Input Multi-Output,MIMO 影像SSM──未完整阅读两类方案解释这两类架构,这两类架构的推广,中文中文中文中文中文中文中文中文中文中文中文中文中文中文中文中文中文中文中文中文中文中文中文中文中文中文中文中文中文中文中文中文中文中文中文中文中文中文中文中文中文中文中文中文中文中文中文中文中文中文中文中文中文中文中文中文中文中文中文中文中文中文中文中文中文中文中文中文中文中文中文中文中文中文中文中文中文中文中文中文中文中文中文中文中文中文中文中文中文中文中文中文中文中文中文中文中文中文中文中文中文中文中文中文中文中文中文中文中文中文中文中文中文中文中文中文中文中文中文中文中文中文中文中文中文中文中文中文中文中文中文中文中文中文中文中文中文中文中文中文中文中文中文中文中文中文中文中文中文中文中文中文中文中文中

**Type:** Learn
**Languages:** Python (stdlib, layer-mix calculator), Rust
**Prerequisites:** 阶段 10 · 14（开放模型架构）、阶段 10 · 17（原生稀疏注意力）
**Time:** 约 60 分钟

## Objectivos de aprendizagem)

- Explicar três componentes básicos do bloco Jamba: Transformer 层、Mamba 层和 MoE, bem como 1:7、separado usando o intersecção do MoE.
- A forma de apresentação do MSS e o porquê de conseguirem realizar o método de memória permanente.
- 计算 Jamba 在 256k 上下文下键值缓存(Key-Value Cache,KV Cache) ocupação, em comparação com puro Transformer
- Explicar três inovações do Mamba-3: índice de separação de forma exponencial-trapezoidal) 复数状态更新 (Complex-Valued State Update) 、MIMO, bem como suas respectivas soluções.

## 问题(O problema)

A complexidade da atenção com a sequência de comprimento de segundo crescimento, o modelo espacial de estado é linear. Esta diferença aumenta: 256k palavras, quando o transformador de cada cabeça de uma matriz de atenção tem 65B elementos; o estado de passagem do SSM é grande e fixo, sem relação com a sequência de comprimento.

纯SSM 模型(Mamba、Mamba-2) em pequena escala confusão ((Perplexidade) Com Transformer 相当,但在状态跟踪 ((State Tracking) 任务上落后,某些上下文内检索 (((In-Context Retrieval)类别也会失败──直观上,SSM将历史压入固定状态,历史变长时会丢失信息;注意力精确记住所有内容,却付出第二次成本──

直接的解决方案是两者兼用:精确回忆重要位置使用变压器层,其他位置使用SSM层,再调节比例。Jamba 首次以生产级规模发布此混合方案:总参数 52B、激活参数 12B、256k 上下文、单块 80GB GPU。Jamba 1.5家族将扩展到总参数 398B、激活参数 94B、Mamba−3(ICLR 2026) é a melhor base de SSM, que pode ser construída novamente como base para um modelo misturado。

O estudo foi realizado em um estudo de estudos sobre a formação de um sistema de pensamento.

## 概念(O conceito)

### Uma página compreender SSM ((Um SSM em uma página)

status espaço modelo através de fixa grande estado `h`处理序列  processamento`x_1, ..., x_N`- Não .

```math
\begin{aligned}
h_t &= A h_{t-1} + B x_t \\
y_t &= C h_t
\end{aligned}
```

Cada passo, estado através de linhas de movimento`A`演化,接收输入 `B x_t`, exportação`C h_t`- Não.`A, B, C`Pode aprender.`y_t`Só preciso.`h_{t-1}`和 `x_t`Não precisa de mais cedo.`x`内存恒定, cada palavra é considerada complexa$O(1)$- Não.

建模质量                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                         `A`O sistema de cálculo é um sistema de cálculo de alta eficiência.`A, B, C`换为数据依赖参数,这就是选择性(Selective) 的来源──Mamba-2(2024) 进一步简化结构,Mamba-3(2026) 另在特定位置加入复杂性──

关键性质:对于解码器大语言模型(Large Language Model,LLM),SSM 层可以直接替代注意力层,用每层固定大小状态替代不断增长的KV 缓存──

### Jamba 块(O bloco Jamba)

Jamba 块 baseado em dois números:

- `l`Atenção: concentração em relação à Mamba.`l = 8`,即每7层 Mamba配 1层变压器,每组 7 Mamba + 1 注意力 = 8层。
- `e`: MoE 频率──Jamba 使用 `e = 2`, em seguida, aplicam-se a MoE

块内层序列:

```
M  M  M  M  M  M  M  A    （7 层 Mamba + 1 层注意力（Attention））
|  M  |  M  |  M  |  M    （| 表示该位置应用 MoE）
```

Cada bloco de Jamba contém 8 camadas.

### Por exemplo, por que a proporção 1: 7)

AI21  conduziu a experimentação de dissipação (Ablação): que atenção com Mamba, por exemplo, pode obter a melhor unidade de parâmetros confuso e capacidade de memória no texto em conjunto durante a avaliação?

- Atenção excessiva: 1:1: Qualidade melhorada, mas memória e velocidade variam.
- Atenção: 1:15): o seu registro de dados foi bem, mas o seu registro de dados foi falhado.
- O melhor é 1: 7 ou 1: 8

直观理解:Transformer Layer é responsável por precisar o recordo e o estado de acompanhamento, Mamba Layer é de baixo custo para completar a maior parte do processamento.

### 位置编码(Codificação de posição)

Mamba Layer é uma plataforma de comunicação que permite a criação de um sistema de comunicação de dados e de dados.

### O orçamento da memória)

对于 Jamba-1 的形状(32 层:28 Mamba + 4 注意力,隐藏维度 4096,32 个注意力头):

- KV 缓存(仅注意力层):256k、BF16 下为 `2 * 4 * 32 * 128 * 256k * 2 = 16 GB`, apenas 4 níveis de atenção contribuem para o cache-storage. Jamba já publicado utiliza 8 níveis de GQA de KV, reduzindo-o a 4 GB, ou seja, o número no artigo Jamba.
- SSM  estado: cada palavra元前为 `28 * hidden * state_size`, mas cada estado de camada é grande e fixa, não se segue a sequência de crescimento de comprimento.`28 * 4096 * 16 * 2 = 3.7 MB`- Não.

Comparado com o mesmo concebido dimensão ̊ 32 ̊ 32 ̊ 32 ̊ ̊ ̊ ̊ ̊ ̊ ̊ ̊ ̊ ̊ ̊ ̊ ̊ ̊ ̊ ̊ ̊ ̊ ̊ ̊ ̊ ̊ ̊ ̊ ̊ ̊ ̊ ̊ ̊ ̊ ̊ ̊ ̊ ̊ ̊ ̊ ̊ ̊ ̊ ̊ ̊ ̊ ̊ ̊ ̊ ̊ ̊ ̊ ̊ ̊ ̊ ̊ ̊ ̊ ̊ ̊ ̊ ̊ ̊ ̊ ̊ ̊ ̊ ̊ ̊ ̊ ̊ ̊ ̊ ̊ ̊ ̊ ̊ ̊ ̊ ̊ ̊ ̊ ̊ ̊ ̊ ̊ ̊ ̊ ̊ ̊ ̊ ̊ ̊ ̊ ̊ ̊ ̊ ̊ ̊ ̊ ̊ ̊ ̊ ̊ ̊ ̊ ̊ ̊ ̊ ̊ ̊ ̊ ̊ ̊ ̊ ̊ ̊ ̊ ̊ ̊ ̊ ̊ ̊ ̊ ̊ ̊ ̊ ̊ ̊ ̊ ̊ ̊ ̊ ̊ ̊ ̊ ̊ ̊ ̊ ̊ ̊ ̊ ̊ ̊ ̊ ̊ ̊ ̊ ̊ ̊ ̊ ̊ ̊ ̊ ̊ ̊ ̊                                                                                                                                                                                        `2 * 32 * 32 * 128 * 256k * 2 = 128 GB`△KV 缓存缩小 8 倍──即使对比大多数2024年模型采用分组查询注意力(Grouped-Query Attention,GQA)(8) 基线(`2 * 32 * 8 * 128 * 256k * 2 = 32 GB`), com 32 KV 头的 1:7 混合模型(16 GB) ainda se reduz 2 倍── já lançado Jamba 为 4 GB, reduzido 8 倍──

É o que a AI21 diz:  um único bloco de 80 GB de GPU  suporta 256k 上下文── completa MHA 纯变体的 KV 缓存装不下; até mesmo a GQA 基线 também não tem espaço para o权重和激活, enquanto o Jamba pode──

### Mamba-3:2026 基线 純SSM 純SSM 基线(Mamba-3: a linha de base de MMS puro em 2026)

Mamba-3(ICLR 2026, arXiv:2603.15569) para puro SSM 引入三项创新:

1. **指数梯形离散化（Exponential-Trapezoidal Discretization）。**Usando a expressão de um poder de repassagem mais forte para substituir a Mamba-2 de OLAFA (Euler-Method Discretization) ⋅ operações semelhantes a volumes são usadas para a entrada de estado no repassagem central, e não para`x_t`Fazer um volume externo.

2. **复数状态更新（Complex-Valued State Update）。**Mamba - 3 reinstalação de novo de números de contato, igual ao valor de dados dependentes de um roteiro embutidos, recuperando a capacidade de rastreamento de perda de estado de números de contato anteriores.

3. **多输入多输出投影（Multi-Input Multi-Output，MIMO）。**Utilizando o modelo de projeção de valor em vez de cada característica, a projeção de quantidade de dados, aumentando a capacidade de construção e a utilização de hardware em caso de atraso no desenrolar.

Em 1,5B, a média de baixa precisão de Mamba-3 é de 0,6 pontos percentuais acima da Gated DeltaNet; MIMO variação reúne 1,2 pontos, o total aumenta 1,8 pontos.

Mamba-3 ainda não foi usado para produção em grande escala de modelos mistos, mas é claramente a candidata da próxima geração de modelos Jamba.

### 何时选择混合模型 ((quando chegar a um híbrido)

混合模型在以下情况占优:

- 上下文足够长(64k 以上), fazendo o KV 缓存 de puro Transformer tornar-se carga。
- 任务同时涉及短程结构 (adaptado ao SSM) 和长程回忆 (necessário Transformer)
- Espero que o KV de um único GPU esteja em sua própria caixa de armazenamento.

混合模型在以下情况不占优:

- 上下文短(小于16k),SSM 开销没有价值,纯变压器即可──
- 任务需要注意所有位置之间的,例如深度推理和跨文档交叉引用, 混合模型中的注意层稀少会产生负面影响.
- 扩展至万亿参数前沿模型──目前纯变压器 + MLA + MoE(DeepSeek-V3 式) 在能力竞争中领先──

### 竞争格局(O cenário competitivo)

| 模型 | 家族 | 规模 | 独特主张 |
|-------|--------|------|-------------|
| Mamba-2 | 纯 SSM | 3B | 线性时间、恒定内存 |
| Jamba | 混合 | 52B/12B | 80GB 上支持 256k |
| Jamba 1.5 Large | 混合 | 398B/94B | 企业级长上下文 |
| Mamba-3 | 纯 SSM | 1.5B（论文） | 恢复状态跟踪 |
| DeepSeek-V3 | 纯 Transformer + MoE | 671B/37B | 前沿能力 |

2026 ano de esquema: Pure Transformer MoE 主导前沿能力,混合模型则占占占占据 256k以上以上下文的细分领域──Mamba-3 status跟踪进步可能让下一代混合比例进一步降低,即更多SSM、更少注意──

```figure
swiglu-ffn
```

## Use It)

`code/main.py`É um calculador de memória de estrutura mista.

- 目標上下文の KV 缓存──
- SSM  estado内存。
- Diversas formas de modelo estão em N.

计算器支持:

- 纯变压器 基线,KV 缓存随 N 增长──
- Jamba 式 1:7 混合──
- 純SSM,完全没有KV 缓存──

 Valores de forma já publicados são directamente provenientes de Jamba-1 e Jamba-1.5 论文,假想变体则通过外推得到──

Os principais aspectos da implementação:

- A produção de produtos de qualidade e de qualidade (vLLM、SGLang) apoia Jamba 和 Mamba, mas precisa de verificar a versão específica.
- 256k 上下文下,Jamba's内存优势体现为并发请求吞吐量──同样显存(Video RAM,VRAM)能容纳更多Jamba 序列──
- Mamba-3 não foi utilizado em produção, sendo que está sendo estudado em 1,5B de escala.

## 交付成果(Enviá-lo)

本课产 出 `outputs/skill-hybrid-picker.md` Foram definidos os requisitos de carga de trabalho (incluindo a distribuição de tamanho, a estrutura de tarefas, o orçamento de memória), que são recomendados entre um modelo híbrido de transformador e um SSM puro, definindo o peso entre memória e qualidade.

## 练习(Exercícios)

1. 运行 `code/main.py`, calcular 32 层纯变压器 (隐藏维度 4096、32 头) 及同形 Jamba-1 混合模型在 256k 上下文的 KV 缓存――验证 AI21 论文声称的约8倍内存缩减――

2. Modificar calculador,模拟 1:3 混合(4 Mamba: 1 Atenção) e 1:15 混合(14 Mamba: 1 Atenção) ・・・ desenhar KV 缓存随比例变化的曲线──what proportion below KV 缓存等于SSM 状态内存?

3. 阅读 Jamba 论文(arXiv:2403.19887) 第 3 节──解释为何 Mamba-2 更快,AI21 却采用 Mamba-1──提示:混合架构消融部分记录原因──

4. 計算 Jamba 1.5 Large(总参数 398B、激活参数 94B)隔层使用 MoE 的参数开销──与DeepSeek-V3(37B/671B) 的激活比例比较,解释为为 Jamba 架构使激活比例更高──

5. 阅读 Mamba-3 论文(arXiv:2603.15569) 节三.

## 关键术语(Condimentos-chave)

| 术语 | 常见说法 | 实际含义 |
|------|----------------|------------------------|
| 状态空间模型（State Space Model，SSM） | “固定状态递推” | 使用可学习递推 `h_t = A h_{t-1} + B x_t` 的层，每词元内存恒定 |
| 选择性 SSM（Selective SSM） | “Mamba 的技巧” | 数据依赖的 A、B、C 参数，以线性时间提供类似门控的选择性 |
| 注意力与 Mamba 比例（Attention-to-Mamba Ratio） | “多少注意力层” | Jamba 中 `l = 8` 表示每 7 层 Mamba 配 1 层注意力 |
| Jamba 块（Jamba Block） | “8 层组” | 1 层注意力 + 7 层 Mamba，交替位置应用 MoE |
| SSM 状态（SSM State） | “隐藏缓冲区” | 每层固定大小状态，在 Mamba 层替代 KV 缓存 |
| 256k 上下文（256k Context） | “Jamba 的代表性数字” | Jamba-1 可在单块 80GB GPU 容纳的序列长度，纯 Transformer 在此规模做不到 |
| Mamba-3 | “2026 年纯 SSM” | 当前最佳纯 SSM 架构，采用复数状态与 MIMO，可作为重建混合模型的基线 |
| 多输入多输出（Multi-Input Multi-Output，MIMO） | “多输入多输出” | Mamba-3 用矩阵值投影替代逐特征标量投影的创新 |
| 指数梯形离散化（Exponential-Trapezoidal Discretization） | “Mamba-3 递推” | 更有表达力的递推，涵盖 Mamba-2 欧拉法离散化 |
| 混合架构（Hybrid Architecture） | “混合注意力与 SSM” | 交错排列 Transformer 和 SSM 层的模型，Jamba 是生产范例 |

## 延伸阅读(Ler mais)

- [Lieber 等人：Jamba，一种混合 Transformer-Mamba 语言模型（arXiv:2403.19887）](https://arxiv.org/abs/2403.19887)O que é o "Jamba" (Jamba)
- [AI21：Jamba 1.5，大规模混合 Transformer-Mamba（arXiv:2408.12570）](https://arxiv.org/abs/2408.12570): expand expand后的家族,公开 398B/94B 和 12B/52B 版本──
- [Gu、Dao：Mamba，以选择性状态空间实现线性时间序列建模（arXiv:2312.00752）](https://arxiv.org/abs/2312.00752)Jamba Lo-basado na seleção SSM
- [Dao、Gu：Mamba-2（arXiv:2405.21060）](https://arxiv.org/abs/2405.21060)A simplificação estruturada do estado espacial
- [Lahoti 等人：Mamba-3（arXiv:2603.15569，ICLR 2026）](https://arxiv.org/abs/2603.15569)O estado de MIMO e 2026 é o único SSM
- [Gu 等人：用结构化状态空间高效建模长序列（arXiv:2111.00396）](https://arxiv.org/abs/2111.00396)O que é o "S4 论文,LLM 中 SSM 谱系的起点──
