# Atenção de Esparça Nativa, Profundos Buscar NSA)

> Em 64k 词元, a atenção ocupa 70 a 80% do atraso do código. Em cada laboratório de modelo aberto há soluções. Em DeepSeek, a NSA (ACL 2025) pode ser mantida em três ramificações de atenção: três ramificações de atenção em simultâneo, separadamente processando palavras de grosseira compressada, três ramificações de retenção seletiva, bem como fornecendo uma janela de deslizamento em baixo, repassando o conjunto de controle de portas de aprendizagem.

**Type:** Build
**Languages:** Python (stdlib), Rust
**Prerequisites:** 阶段 7 第 12 课（键值缓存、FlashAttention）、阶段 7 第 15 课（注意力变体）、阶段 10 第 16 课（差分注意力）
**Time:** ~60 分钟

## Objectivos de aprendizagem)

- Explicar os três aspectos da NSA, bem como o que cada um captura.
- Explicar a NSA por que é possível treinar a vida, enquanto que os métodos de atenção rara são usados apenas para a hipótese.
- Em forma de bloco de compressão de tamanho e seleção de top-k para variação, calcula a NSA em 64k acima abaixo em relação à quantidade de economia de atenção completa.
- Usar Python standards library em sequências curtas de síntese para realizar três componentes, verificando o controle de peso.

## 问题(O problema)

序列长度为N 时, total atenção cada nível requer `O(N^2)`时间与 `O(N)`O cálculo e a memória têm uma grande demanda de dados. A teoria da observação da NSA diz que a atenção ocupa 70 a 80% do total de atraso do código.

稀疏注意力(Sparse Attention) é uma resposta evidente. Em anteriores tentativas, o modelo de preparação para a atenção é dividido em dois tipos.

O modelo inicialmente foi desenvolvido em uma área de pesquisa de pesquisa de pesquisa de pesquisa de pesquisa de pesquisa de pesquisa de pesquisa de pesquisa de pesquisa de pesquisa de pesquisa de pesquisa de pesquisa de pesquisa de pesquisa de pesquisa de pesquisa de pesquisa de pesquisa de pesquisa de pesquisa de pesquisa de pesquisa de pesquisa de pesquisa de pesquisa de pesquisa de pesquisa de pesquisa de pesquisa de pesquisa de pesquisa de pesquisa de pesquisa de pesquisa de pesquisa de pesquisa de pesquisa de pesquisa de pesquisa de pesquisa de pesquisa de pesquisa de pesquisa de pesquisa de pesquisa de pesquisa de pesquisa de pesquisa de pesquisa de pesquisa de pesquisa de pesquisa de pesquisa de pesquisa de pesquisa de pesquisa de pesquisa de pesquisa de pesquisa de pesquisa de pesquisa de pesquisa de pesquisa de pesquisa de pesquisa de pesquisa de pesquisa de pesquisa de pesquisa de pesquisa de pesquisa de pesquisa de pesquisa de pesquisa de pesquisa de pesquisa de pesquisa de pesquisa de pesquisa de pesquisa de pesquisa de pesquisa de pesquisa de pesquisa de pesquisa de pesquisa de pesquisa de pesquisa de pesquisa de pesquisa de pesquisa de pesquisa de pesquisa de pesquisa de pesquisa de pesquisa de pesquisa de pesquisa de pesquisa de pesquisa de pesquisa de pesquisa de pesquisa de pesquisa de pesquisa de pesquisa de pesquisa de pesquisa de pesquisa de pesquisa de pesquisa de pesquisa de pesquisa de pesquisa de pesquisa de pesquisa de pesquisa de pesquisa de pesquisa de pesquisa de pesquisa de pesquisa de pesquisa de pesquisa de pesquisa de pesquisa de pesquisa de pesquisa de pesquisa de pesquisa de pesquisa de pesquisa de pesquisa de pesquisa de pesquisa de pesquisa de pesquisa de pesquisa de pesquisa de pesquisa de pesquisa de pesquisa de pesquisa de pesquisa de pesquisa de pesquisa de pesquisa de pesquisa de pesquisa de pesquisa de pesquisa de pesquisa de pesquisa de pesquisa de pesquisa de pesquisa de pesquisa de pesquisa de pesquisa em pesquisa de pesquisa de pesquisa de pesquisa de pesquisa de pes

## 概念(O conceito)

### 三个并行分支 (três ramos paralelos)

Para cada consulta, a NSA tem três visões de cache de valores-chave:

1. **压缩分支（Compressed Branch）。**词元按大小 `l`Por um pequeno MLP, os blocos são geralmente 32 ou 64.

2. **选择分支（Selected Branch）。**Utilizando o número de atenção de um bloco de compressão, pode-se identificar os blocos mais relevantes para a consulta atual.

3. **滑动窗口分支（Sliding-window Branch）。**查询关注 Recent `W`个词元, normalmente para 512, obter localmente sobre o seguinte.

Três brancas de saída através de um conjunto de portas e portas:

```math
\text{out} = g_{\text{cmp}} \cdot \text{out}_{\text{cmp}} + g_{\text{sel}} \cdot \text{out}_{\text{sel}} + g_{\text{win}} \cdot \text{out}_{\text{win}}
```

`g_cmp, g_sel, g_win`É um pequeno MLP para pesquisa para entrada e saída de controle de entrada.

### Por que é isso "naturalmente treinável")

选择 top-k 块是离散步骤,离散操作会中断梯度流 (gradiente fluxo)  以往稀疏注意力研究  以往稀疏注意力研究  以往稀疏注意力研究  以往稀疏注意力研究  以往稀疏注意力研究  以往稀疏注意力研究  以往稀疏注意力研究  以往稀疏注意力研究  以往稀疏注意力研究  以往稀疏注意力研究  以往稀疏注意力研究  以往稀疏注意力研究  以往稀疏注意力研究  以往稀疏注意力研究  以往稀疏注意力研究  以往稀疏注意力研究  以往稀疏的反向传播  以至于限制训练  以连续使用  以至于不至于在推理中得到真正稀疏性  以至于在推理中得到真正稀疏性 

NSA contorna este problema: a secção de compressão em si é orientada para uma sequência completa, a atenção de grosseira de pouca quantidade.`top_k`O índice seleção em si não tem gradiente: ele só controla quais blocos estão dentro do seu histórico.

É por isso que a NSA pode ser usada para treinamento preliminar de ponta a ponta.

### 硬件适配内核 (núcleo alinhado com hardware)

NSA interna nuclear em relação ao GPU moderno. O ciclo exterior é feito em função do GQA, o ciclo interno é feito em função do KV, o que permite que cada bloco seja armazenado em modo estático.

Relatório de trabalho Triton 内核在 64k 解码时比 FlashAttention 快9倍,且加速随序列长度增长──前向和反向内核均已提供──

### 计算预算 (Budget do cálculo)

Que`N`Por ordem de longo prazo,`l`Para comprimir blocos de tamanho,`k`Por cima, escolha número,`w`Por uma janela de movimento,`b`Por escolher um bloco de tamanho, normalmente é igual a `l`- Não.

- 压缩分支: cada consulta `O(N/l)`个键,总计 `O(N * N / l)`- Não.
- 选择分支: cada consulta `O(k * b)`个键,总计 `O(N * k * b)`- Não.
- 滑动分支: cada consulta `O(w)`个键,总计 `O(N * w)`- Não.

总计:`O(N * (N/l + k*b + w))`- Não.

- Não .`N = 64k, l = 64, k = 16, b = 64, w = 512`, por custo de consulta`1000 + 1024 + 512 = 2536 keys`, completa atenção para`64000 keys`, calcular volume reduzido 25 vezes.

- Não .`N = 128k, l = 64, k = 16, b = 64, w = 512`, por custo de consulta`2000 + 1024 + 512 = 3536 keys`, completa atenção para`128000 keys`, redução 36 vezes, aumento da duração da sequência, esse é o objetivo central.

### Comparar com outros métodos

| 方法 | 可微 | 真实推理加速 | 远距离召回 |
|--------|---------------|----------------------|-------------------|
| 仅滑动窗口 | 是 | 是 | 失败 |
| 跨步 / 块稀疏 | 是 | 是 | 部分 |
| KV 剪枝（H2O、StreamingLLM） | 不适用，推理时方法 | 是 | 部分 |
| MoBA（Moonshot） | 部分 | 是 | 良好 |
| NSA | 是，原生可微 | 是，64k 时 9 倍 | 与完整注意力相当 |

O MoE é um sistema de aprendizagem de aprendizagem de aprendizagem de aprendizagem de aprendizagem de aprendizagem de aprendizagem de aprendizagem de aprendizagem de aprendizagem de aprendizagem de aprendizagem de aprendizagem de aprendizagem de aprendizagem de aprendizagem de aprendizagem de aprendizagem de aprendizagem de aprendizagem de aprendizagem de aprendizagem de aprendizagem de aprendizagem de aprendizagem de aprendizagem de aprendizagem de aprendizagem de aprendizagem de aprendizagem de aprendizagem de aprendizagem de aprendizagem de aprendizagem de aprendizagem de aprendizagem de aprendizagem de aprendizagem de aprendizagem de aprendizagem de aprendizagem de aprendizagem de aprendizagem de aprendizagem de aprendizagem de aprendizagem de aprendizagem de aprendizagem de aprendizagem de aprendizagem de aprendizagem de aprendizagem de aprendizagem de aprendizagem de aprendizagem de aprendizagem de aprendizagem de aprendizagem de aprendizagem de aprendizagem de aprendizagem de aprendizagem de aprendizagem de aprendizagem de aprendizagem de aprendizagem de aprendizagem de aprendizagem de aprendizagem de aprendizagem de aprendizagem de aprendizagem de aprendizagem de aprendizagem de aprendizagem de aprendizagem de aprendizagem de aprendizagem de aprendizagem de aprendizagem de aprendizagem de aprendizagem de aprendizagem de aprendizagem de aprendizagem de aprendizagem de aprendizagem de aprendizagem de aprendizagem de aprendizagem de aprendizagem de aprendizagem de aprendizagem de aprendizagem de aprendizagem de aprendizagem de aprendizagem de aprendizagem de aprendizagem de aprendizagem de aprendizagem de aprendizagem de aprendizagem de aprendizagem de aprendizagem de aprendizagem de aprendizagem de aprendizagem de aprendizagem de aprendizagem de aprendizagem de aprendizagem de aprendizagem de aprendizagem de aprendizagem de aprendizagem de aprendizagem de aprendizagem de aprendizagem de aprendizagem de aprendizagem de aprendizagem de aprendizagem de aprendizagem de aprendizagem de aprendizagem

```figure
sliding-window-attention
```

## 动手实现(Construir)

`code/main.py`Em breve, a sequência de síntese realiza três brancas, e mostra:

- 压缩 MLP:为教学清晰,使用简单平均值池化(Mean Pooling)基线;真实 NSA 使用可学习 MLP。
- Por compressão por divisão de números movidos por top-k blocos de seleção.
- Recentemente`w`个词元上的滑动窗口注意力──
- - Não, não.
- Comparado com a atenção completa, a quantidade de impressão calculada

### 第 1 步:将词元压缩为块(Passo 1: comprimir tokens em blocos)

```python
def compress(K, l):
    n = len(K)
    n_blocks = (n + l - 1) // l
    out = []
    for b in range(n_blocks):
        start, end = b * l, min((b + 1) * l, n)
        block = K[start:end]
        summary = [sum(row[d] for row in block) / len(block) for d in range(len(K[0]))]
        out.append(summary)
    return out
```

### 第 2 步: compressão分支注意力(Passo 2: atenção com o ramo comprimido)

Para a consulta e a compressão de tecidos operação softmax Atenção.

### 第 3 步:top-k 块选择(Passo 3: seleção do bloco top-k)

选择分数最高的   escolher o número mais alto`k`个压缩块的索引,载入其原始未压缩词元,再计算注意力──

### 第 4 步:滑动窗口注意力(Passo 4: atenção para o deslizamento da janela)

取最近 `w`个词元, para eles operar normas de atenção.

### 第 5 步:门控与组合(Passo 5: porta + combinação)

Em inquérito, o MLP pequeno para a entrada é gerado por três portas, o resultado final é o aumento de três brancas de saída e o resultado final é o aumento de três brancas.

### 第 6 步:计算量计数(Passo 6: contagem computacional)

Imprimir os números de cada um dos seus departamentos e o número total de suas perguntas, com atenção total.`N`Comparar: 1024 词元合成序列,`l = 32, k = 4, w = 128`时,NSA Cada consulta preocupação `32 + 128 + 128 = 288`O total de atenção é de 1024, reduzido 3,5 vezes.

## 实际应用(Use It)

A NSA  foi usada para DeepSeek 自身长上下文预训流水线──截至2026年4月,公开推理集成状态为:

- **DeepSeek 内部**O que é o "processo de pesquisa" (processos de pesquisa) é um processo de pesquisa e pesquisa de dados.
- **vLLM**A NSA está a apoiar o DeepSeek-V3.x.
- **SGLang**A NSA publicou o seu "base", "Production Pathways Following VLLM" (Restaurantes de Produção de Produtos e Serviços de Informação para a Segurança da Informação).
- **llama.cpp / CPU**Não é suportado; em termos de CPU, a separação do núcleo interno não vale a pena.

适合使用 NSA情况:

- objectivo sobre o texto seguinte: mais de 64 mil, e calcular o orçamento de formação pré-estrutura ou de formação contínua.
- O Departamento de Segurança Pública (Depseek) está a apoiar a NSA.

Caso de incapacidade:

- O modelo de treinamento de atenção tem sido implementado, sem treinamento contínuo não é possível modificar a NSA.
- A produção de energia é inferior a 16 mil, e a venda de energia é superior à economia.
- Batch-1 交互聊天──延迟敏感解码会受益, mas apenas长上下文时才成立──

## 交付成果(Enviá-lo)

本课产 出 `outputs/skill-nsa-integrator.md` fornecer um programa de treinamento prévio, gerar um programa de integração da NSA: blocos comprimidos de tamanho, cima-k, janelas de movimento, portas controladas MLP, largura, seleção nuclear, bem como adequar para provar que a estrutura foi modificada de forma razoável.

## 练习(Exercícios)

1. Em 1024 词元合成序列上运行 `code/main.py` Usar três grupos de pré-sese`(l, k, w)`, imprimir a quantidade de cálculo.

2. O compressor de ionização de valor médio será substituído por um MLP de dois níveis, de aprendizado, de dimensão oculta 32 ̊.

3. 实现门控 MLP,以查询为输入,输出三个标量――展示合理行为:随机查询时近似均加权,命中远远块时主要加权选择分支――

4. 计算支持 NSA's 70B 模型在 128k 上下文的键值缓存预算,8 KV 头、头维度 128、BF16──与完整注意力和MLA相比,第10阶段第14课已显示MLA 数值──查找 NSA 细粒度分支键值缓存等完整注意力时序列长度──

5. 阅读 NSA 论文(arXiv:2502.11089) 第 4 节, usados três frases explicar por que repetir com compressão分支注意力分数做顶-k 选择, em vez de um único cálculo rotadas por分数──答案必联系梯度流──

## 关键术语(Condimentos-chave)

| 术语 | 常见说法 | 实际含义 |
|------|----------------|------------------------|
| 压缩分支（Compressed Branch） | “粗粒度视图” | 对块平均键计算注意力，每查询 $O(N/l)$ 个键，提供全局上下文 |
| 选择分支（Selected Branch） | “Top-k 块” | 对压缩分支分数最高的 `k` 个块进行细粒度注意力 |
| 滑动窗口（Sliding Window） | “局部上下文” | 对最近 `W` 个词元计算注意力，捕获短程模式 |
| 原生可训练性（Native Trainability） | “开着稀疏做预训练” | 稀疏模式在预训练中学习，而非推理时外挂 |
| 压缩块大小 l（Compression Block Size l） | “粗粒度视图的组大小” | 合成一个摘要的词元数，通常 32-64 |
| Top-k | “保留哪些块” | 读取原始词元的压缩块数量，通常 16 |
| 滑动窗口 W（Sliding Window W） | “局部注意力半径” | 通常 512，更短损害局部连贯性，更长浪费计算 |
| 分支门控（Branch Gate） | “如何混合三路” | 逐位置 MLP 输出，为三个分支贡献加权 |
| 硬件适配（Hardware Alignment） | “内核友好的稀疏” | 选择使实际 GPU 内核能兑现理论加速的稀疏模式 |
| DeepSeek 稀疏注意力（DSA） | “NSA 后继” | Deepseek Sparse Attention，DeepSeek 技术谱系中 NSA 之后的架构 |

## 延伸阅读(Ler mais)

- [Yuan 等：《原生稀疏注意力：适配硬件且可原生训练的稀疏注意力》（arXiv:2502.11089，ACL 2025 最佳论文）](https://arxiv.org/abs/2502.11089): original论文
- [《DeepSeek-V3 技术报告》（arXiv:2412.19437）](https://arxiv.org/abs/2412.19437)A NSA 面向的架构家族
- [Moonshot AI：《MoBA：面向长上下文大语言模型的混合块注意力》（arXiv:2502.13189）](https://arxiv.org/abs/2502.13189)O estudo, em conjunto, tem como objetivo:
- [Beltagy 等：《Longformer：长文档 Transformer》（arXiv:2004.05150）](https://arxiv.org/abs/2004.05150):滑动窗口的起源
- [Xiao 等：《StreamingLLM：使用注意力汇聚点的高效流式语言模型》（arXiv:2309.17453）](https://arxiv.org/abs/2309.17453)A NSA 改进的推理时稀疏基线
- [Dao 等：《FlashAttention-2》（arXiv:2307.08691）](https://arxiv.org/abs/2307.08691)A NSA interna nuclear está em 64k 时超的完整注意力基线
