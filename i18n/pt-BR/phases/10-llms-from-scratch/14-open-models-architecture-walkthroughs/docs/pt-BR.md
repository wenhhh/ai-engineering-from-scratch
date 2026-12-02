# 开放模型:架构详解(Open Models: Arquitetura Passagens)

> No quarto curso, você construiu o modelo GPT-2 Small. Em 2026 ano, o modelo de abertura de frente ainda pertence à mesma família, apenas fez cinco mudanças específicas: usar RMSNorm  substituir LayerNorm, SwiGLU  substituir GELU, RoPE  substituir o código de posição de aprendizagem, GQA ou MLA  substituir o MHA completo, e em larga escala adotar um mixto especializado em especialistas, MoE)  Você já tem domínio de 95% da cobertura matemática.

**Type:** Learn
**Languages:** Python (stdlib), Rust
**Prerequisites:** 阶段 10，第 04、05、12 课（预训练、扩展、推理）
**Time:** ~45 分钟

## Objectivos de aprendizagem)

- 阅读 Llama 3、Mistral、Mixtral、Gemma 2、Qwen 2.5 和 DeepSeek-V3 的 config.json,并解释每个字段
-  indicar mudanças específicas de estrutura em relação a cada modelo GPT-2 Small, e 
-  Baseado apenas na configuração, calcular o parametro do modelo aberto arbitrário  cache de tamanho e activar memória
- De acordo com o atraso, a memória e a capacidade de restrição, para a implantação do objetivo escolher o modelo aberto adequado

## 问题(O problema)

No quarto curso, você escreveu um modelo de formato GPT-2 com 350 linhas de numpy. Llama 3 405B, mas há 200 páginas de relatório técnico, você intuitivamente percebe que os dois são completamente diferentes, na verdade não.

Este curso é uma diferença comparativa. Para cada família de modelos abertos principais, nós precisamos listar em relação ao GPT-2 o que mudou, o que mudou, o que custa.

Realização: Quando Meta  lançar Llama 5 ou DeepSeek  lançar V4, você não precisa re-estabelecer um modelo cognitivo.

## 概念(O conceito)

### Não é o que é o núcleo Invariante.

Todos os modelos de auto-regressão e abertura têm a seguinte estrutura:

- 词元嵌入矩阵(Token Embedding Matrix,vocab_size x hidden_dim)
- N 个解码器块堆叠:归一化、自注意力、残差、归一化、MLP、残差。
- Finalmente, a unificação com a projeção para o tamanho do vocab_size é feita com o direito de partilha de embedos.
- 因果掩码 (Causal Mask) 和下一词元交叉损失 (Cross-entropy Loss)

A estrutura é estes, o resto são opções de design.

### "As seis botões que realmente se movem"

Cada modelo aberto de 2024-2026 é dividido em seis projetos:

1. **归一化（Normalization）。**LayerNorm -> RMSNorm。
2. **位置编码（Positional Encoding）。**O que é o "R" ou "R"?
3. **激活函数（Activation）。**GELU -> SwiGLU(or GeGLU)
4. **注意力头共享（Attention Head Sharing）。**MHA -> GQA -> MQA -> MLA。
5. **稠密与稀疏 MLP（Dense vs Sparse MLP）。**密 -> 混合专家──
6. **预归一化位置（Pre-norm Placement）。**O que é o que é o que é o que é o que é o que é o que é o que é o que é o que é o que é o que é o que é o que é o que é o que é o que é o que é o que é o que é o que é o que é o que é o que é o que é o que é o que é o que é?

Outras coisas, como a taxa de aprendizagem, a taxa de aprendizagem, a taxa de mistura de dados, a quantidade de grandes quantidades e a duração de texto, estão em uma configuração de treinamento, e não em uma estrutura.

### 选项 1:均方根归归一化(Nob 1: RMSNorm)

層归一化 (LayerNorm) 次减减平均值、除以标准差、缩放并平移──均方根归一化 (Rot Mean Square Normalization, RMSNorm) 均方根归一化 (Rot Mean Square Normalization, RMSNorm) 仅保留缩放:

```math
\mathop{\mathrm{RMSNorm}}(x) = \frac{x}{\sqrt{\mathop{\mathrm{mean}}(x^2) + \epsilon}} \cdot \gamma
```

Não diminui o valor médio, não há preconceito, cada palavra é menor uma vez em uma linha de quadros.

代价:无──收益:少量吞吐量提升,代码更简单──

### 选项 2:旋转位置嵌入(Nob 2: RoPE)

O GPT-2 está em um sistema de localização de 1024 slots.

                                                                                                                                                                                                                                                              

```
q_rotated = rotate(q, angle(pos))
k_rotated = rotate(k, angle(pos))
score = q_rotated . k_rotated
```

Llama、Mistral、Qwen、DeepSeek 和 Gemma 都使用 RoPE。Gemma 2 采用混合方式:多数层使用 RoPE,其他层使用局部滑动窗口注意力。

### 选项 3:Swish 门控线性单元(Knob 3: SwiGLU)

MLP do GPT-2`x -> gelu(xW1 + b1) -> (...)W2 + b2`✿Swish 门控线性单元(Swish Gated Linear Unit,SwiGLU,Shazeer,2020) será activado substituído por门控乘积:

```math
\mathop{\mathrm{SwiGLU}}(x) = (xW_1) \cdot \mathop{\mathrm{sigmoid}}(xW_1) \cdot xV
```

Em seguida, os dois paralelos de projeção substituem um projeção, por Swish  activar para realizar um controle.`ff_dim = 4 * hidden`,SwiGLU 就使用 `ff_dim = (2/3) * 4 * hidden = 8/3 * hidden`- Não.

### 选项 4:注意力头共享(Knob 4: Attention Head Sharing)

GPT-2 使用**多头注意力（Multi-Head Attention，MHA）**Cada um tem o seu próprio Q 、K 、V 投影。

**多查询注意力（Multi-Query Attention，MQA，Shazeer，2019）**让所有头共享一个K 和一个V;; 关键值缓存缩小数_head 倍, típico modelo pode ser reduzido de 12 a 32 倍;;

**分组查询注意力（Grouped-Query Attention，GQA，Ainslie 等，2023）**É um programa de desenvolvimento de um sistema de desenvolvimento de sistemas de gestão de recursos humanos.$G$组,组内共享 一 K 和 一 V。Llama 3 8B 使用 32 个 Q 头和 8 个 KV 头($G=8$), portanto, o valor de cache em relação ao MHA completo                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                

**多头潜在注意力（Multi-Head Latent Attention，MLA，DeepSeek，2024）**A K e a V                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                         

| 方案 | KV 头 | 键值缓存 | 准确性 |
|--------|----------|----------|----------|
| MHA | num_heads | 完整 | 最好 |
| GQA | num_groups (G < num_heads) | 缩小 num_heads / G 倍 | 接近 MHA |
| MQA | 1 | 缩小 num_heads 倍 | 略有损失 |
| MLA | 潜在表示，逐头解压 | 小于 MQA | 接近 MHA |

Para modelos com mais de 13B de parâmetros, GQA ou MLA, na verdade, se tornaram necessários.

### 选项 5:混合专家(Knob 5: Mistura de Especialistas)

密 MLP para cada palavra activar todos os parâmetros。 MoE MLP Cada bloco contém K 个专家, bem como para cada palavra escolher top-k 专家(normalmente top-2) de routers(Router)。 apenas o peso do especialista escolhido participar da divulgação anterior do palavra。

```
router_logits = xW_r
indices, weights = top_k(router_logits, k=2)
output = sum_i weights[i] * expert[indices[i]](x)
```

吸引力在于: pode possuir 64 especialistas em 7B, o total de componentes é grande, mas cada palavra-valor só funciona 2 deles, portanto, cada palavra-valor calculado é equivalente a 7B.

```mermaid
graph LR
    I["词元隐藏状态（Hidden State）"] --> R["路由器（Router）\n(linear -> softmax)"]
    R --> T["Top-k 选择"]
    T --> E1["专家 1\n(MLP)"]
    T --> E2["专家 2\n(MLP)"]
    T --> EN["专家 64\n(MLP，未使用)"]
    E1 --> S["加权求和（Weighted Sum）"]
    E2 --> S
    S --> O["输出（Output）"]

    style EN fill:#eeeeee,stroke:#999,color:#999
    style E1 fill:#1a1a2e,stroke:#51cf66,color:#fff
    style E2 fill:#1a1a2e,stroke:#51cf66,color:#fff
    style R fill:#1a1a2e,stroke:#e94560,color:#fff
```

优点: igual quantidade de cálculo, mais parâmetros, maior capacidade。缺点: especialista ainda precisa de armazenamento, portanto, o serviço necessário é de alta qualidade para o modelo; rouuter load balance dificuldade;对齐时微调路由器本身就是一个研究领域。

### 选项 6: reserva预归一化(Knob 6: Pre-norma permanece)

O primeiro modelo de transformer foi o GPT-2 que começou a ser aplicado em cada subcampaio.

### 逐模型差异比较(Modelo por modelo Diferença)

A Comissão Europeia, em nome da Comissão,

| 模型 | 年份 | 总参数 | 活跃参数 | 归一化 | 激活 | 位置 | 注意力 | MoE | 上下文 |
|-------|------|-------------|---------------|------|-----------|----------|-----------|-----|---------|
| GPT-2 Small | 2019 | 124M | 124M | LayerNorm | GELU | 学习式 | MHA (12 头) | 否 | 1k |
| Llama 3 8B | 2024 | 8B | 8B | RMSNorm | SwiGLU | RoPE | GQA (32/8) | 否 | 128k |
| Llama 3 70B | 2024 | 70B | 70B | RMSNorm | SwiGLU | RoPE | GQA (64/8) | 否 | 128k |
| Llama 3 405B | 2024 | 405B | 405B | RMSNorm | SwiGLU | RoPE | GQA (128/16) | 否 | 128k |
| Mistral 7B | 2023 | 7.2B | 7.2B | RMSNorm | SwiGLU | RoPE | GQA | 否 | 32k |
| Mixtral 8x7B | 2023 | 47B | 13B | RMSNorm | SwiGLU | RoPE | GQA | 是（8 个专家，top-2） | 32k |
| Gemma 2 9B | 2024 | 9B | 9B | RMSNorm (前置+后置) | GeGLU | RoPE + 滑动窗口 | GQA | 否 | 8k |
| Qwen 2.5 72B | 2024 | 72B | 72B | RMSNorm | SwiGLU | RoPE (YaRN) | GQA (64/8) | 否 | 128k |
| DeepSeek V2 236B | 2024 | 236B | 21B | RMSNorm | SwiGLU | RoPE | MLA | 是（160 个专家，top-6） | 128k |
| DeepSeek V3 | 2024 | 671B | 37B | RMSNorm | SwiGLU | RoPE | MLA | 是（256 个专家，top-8） | 128k |
| Spark-X2.5 4B | 2026 | 4.1B | 4.1B | RMSNorm | GeGLU | RoPE + 滑动窗口（3:1） | GQA（16/4），门控输出 | 否 | 1M |

逐列查看:RMSNorm 已普遍使用;SwiGLU 或近亲GeGLU 已普遍使用;RoPE 已普遍使用;7B 以上普遍使用 GQA, excepto por MLA 替代──高端模型的差异在MoE──

### 阅读 config.json(Lendo um config.json)

Llama 3 8B  Configuração:

```
{
  "hidden_size": 4096,
  "intermediate_size": 14336,
  "num_hidden_layers": 32,
  "num_attention_heads": 32,
  "num_key_value_heads": 8,
  "max_position_embeddings": 131072,
  "rope_theta": 500000.0,
  "rms_norm_eps": 1e-5,
  "vocab_size": 128256
}
```

Cada parágrafo corresponde ao que já realizou.
A nova configuração adicionou vários parágrafos que alteram os resultados do cálculo, de modo que o calculador os lê quando esses parágrafos existem:

- `head_dim`Quando não é igual a`hidden_size / num_attention_heads`时显式设置──Gemma 2 9B 隐藏维度为 3584 头号为 16,但`head_dim`Por isso, o Q  projeção é 3584 x 4096, e não quadrado.
- `tie_word_embeddings`Llama 3 8B não compartilha o peso, se calcular apenas uma vez a inserção, perderá 525M de parâmetros.
- `layer_types`Com`sliding_window`: quais níveis estão preocupados com o texto completo, quais níveis estão preocupados apenas com o texto recente.

- `hidden_size`- Não, não.
- `intermediate_size`MLP 隐藏维度,为隐藏的3.5倍, 来自SwiGLU 的计算──
- `num_hidden_layers`A profundidade é muito grande.
- `num_attention_heads`- Não, não.
- `num_key_value_heads`:KV 头数(GQA)。
- `max_position_embeddings`O que é que é isso?
- `rope_theta`O que é o "Rope" é um "meto" que é um "meto" de "meto" que é um "meto" de "meto" de "meto" (meto) que é um "meto" de "meto" (meto) que é um "meto" de "meto" (meto) que é um "meto" de "meto" (meto) que é um "meto" (meto) que é um "meto" (meto) que é um "meto" (meto) que é um "meto" (meto) que é um "meto" (meto) que é um "meto" (meto) que é um "meto" (meto) que é um "meto" (meto) que é um "meto" (meto) que é um "meto" (meto)
- `rms_norm_eps`: Número de valores de estabilidade
- `vocab_size`:词元数量──

 apenas com estes parágrafos,  podemos calcular o total de parametros  o valor-chave  o valor-chave  o valor-chave  o valor-chave                                                                                                                                                                                                                                        `code/main.py`- Não.

### 激活内存预算(Agenda de memória de ativação)

参数超过几十亿后,激活值主导训练内存──使用梯度检查点 (级检查点) 

```
activation_mem ~ batch_size * seq_len * hidden_size * num_layers * bytes_per_element
```

Llama 3 8B,批大小 1,序列长度 8192,BF16,32 层,隐藏维度 4096: usar o ponto de inspecção apenas com o valor ativado de cerca de 8 GB, não usar é de 40 GB.

### 键值缓存预算(KV Cache orçamento)

Maximum up below:

```
kv_cache = 2 * num_layers * num_kv_heads * head_dim * max_seq_len * bytes_per_element
```

Llama 3 8B,128k 上下文,BF16,head_dim = oculto / num_heads = 128:
Cada sequência é feita por`2 * 32 * 8 * 128 * 131072 * 2 = 17.2 GB`- Não.

8B 权重采用BF16为16GB──单一128k 序列的键值缓存就大于权重──这种内存压力推动了GQA、MLA和键值缓存量化研究──

O formulário supõe que cada camada irá armazenar toda a sequência.

```
kv_cache = 2 * num_kv_heads * head_dim * bytes_per_element
           * (full_layers * max_seq_len + sliding_layers * min(W, max_seq_len))
```

Spark-X2.5 4B Cada uma tem uma camada de atenção completa em conjunto com três camadas de janela$W = 512$(BF16): 36 camadas têm 9 camadas de atenção total e 27 camadas de janela deslizante. Em seu 1M de palavras, cada sequência em BF16 tem cerca de 38,7 GB. (BF16): 36 GiB. (BF16): Se todas as 36 camadas estiverem armazenadas na totalidade da história, então são necessárias 154,6 GB. (BF14): quase todas as vendas são provenientes da camada de atenção total, por isso, na análise do modelo, a proporção da atenção total e a camada de janela deslizante é o primeiro número a ser lido.

### Diferentes modelos de vantagem de cena ((quando cada modelo ganha)

- **单张 80GB GPU，不用 MoE**Llama 3 8B、Mistral 7B、Gemma 2 9B──部署容易,工具广泛──
- **单节点（8 张 80GB），大容量**Llama 3 70B Qwen 2.5 72B 密开放模型中最高能力──
- **最强开放能力，接受 MoE 复杂度**Profundidade: Procurar V3、Mixtral 8x22B。 unidades activ跃浮点运算能力最佳──
- **长上下文需求**O que é que é o problema?
- **低延迟服务**Gemma 2 9B ((滑动窗口减少长上下文计算)
- **小内存预算下的长上下文**A estrutura de um sistema de câmbio de câmbio de câmbio de câmbio de câmbio de câmbio de câmbio de câmbio de câmbio de câmbio de câmbio de câmbio de câmbio de câmbio de câmbio de câmbio de câmbio de câmbio de câmbio de câmbio de câmbio de câmbio de câmbio de câmbio de câmbio de câmbio de câmbio de câmbio de câmbio de câmbio de câmbio de câmbio de câmbio de câmbio de câmbio de câmbio de câmbio de câmbio de câmbio de câmbio de câmbio de câmbio de câmbio de câmbio de câmbio de câmbio de câmbio de câmbio de câmbio de câmbio de câmbio de câmbio de câmbio de câmbio de câmbio de câmbio de câmbio de câmbio de câmbio de câmbio de câmbio de câmbio de câmbio de câmbio de câmbio de câmbio de câmbio de câmbio de câmbio de câmbio de câmbio de câmbio de câmbio de câmbio de câmbio de câmbio de câmbio de câmbio de câmbio de câmbio de câmbio de câmbio de câmbio de câmbio de câmbio de câmbio de câmbio de câmbio de câmbio de câmbio de câmbio de câmbio de câmbio de câmbio de câmbio de câmbio de câmbio de câmbio de câmbio de câmbio de câmbio de câmbio de câmbio de câmbio de câmbio de câmbio de câmbio de câmbio de câmbio de câmbio de câmbio de câmbio de câmbio de câmbio de câmbio de câmbio de câmbio de câmbio de câmbio de câmbio de câmbio de câmbio de câmbio de câmbio de câmbio de câmbio de câmbio de câmbio de câmbio de câmbio de câmbio de câmbio de câmbio de câmbio de câmbio de câmbio de câmbio de câmbio de câmbio de câmbio de câmbio de câmbio de câmbio de câmbio de câmbio de câmbio de câmbio de câmbio de câmbio de câmbio de câmbio de câmbio de câmbio de câmbio de câmbio de câmbio de câmbio de câmbio de câmbio de câmbio de câmbio de câmbio de câmbio de câmbio de câmbio de câmbio de câmbio de câmbio de

```figure
rmsnorm-vs-layernorm
```

## 动手实现(Construir)

Este código é um calculador. Foi dado qualquer config.json, imprimir os componentes parametros, o máximo sobre o seguinte de dados, o valor de cache, o exemplo de MLP Swift, bem como a construção de um breve julgamento.

```python
config = {
    "hidden_size": 4096, "intermediate_size": 14336,
    "num_hidden_layers": 32, "num_attention_heads": 32,
    "num_key_value_heads": 8, "vocab_size": 128256,
    "max_position_embeddings": 131072,
}
```

脚本逐字段遍历架构,计算嵌入、注意力(考虑 GQA 缩减,并配置指定时使用显式 `head_dim`(MLP ⋅ Layer Integration ⋅ Layer Integration ⋅ Layer Integration ⋅ Layer Integration ⋅ Layer Integration ⋅ Layer Integration ⋅ Layer Integration ⋅ Layer Integration ⋅ Layer Integration ⋅ Layer Integration ⋅ Layer Integration ⋅ Layer Integration ⋅ Layer Integration ⋅ Layer Integration ⋅ Layer Integration ⋅ Layer Integration ⋅ Layer Integration ⋅ Layer Integration ⋅ Layer Integration ⋅ Layer Integration ⋅ Layer Integration ⋅ Layer Integration ⋅ Layer Integration ⋅ Layer Integration ⋅ Layer Integration ⋅ Layer Integration ⋅ Layer Integration ⋅ Layer ⋅ Layer ⋅ Layer ⋅ Layer ⋅ Layer ⋅ Layer ⋅ Layer ⋅ Layer ⋅ Layer ⋅ Layer ⋅ Layer ⋅ Layer ⋅ Layer ⋅ Layer ⋅ L ⋅ L ⋅ L ⋅ L ⋅ L ⋅ L ⋅ L ⋅ L ⋅ L ⋅ L ⋅ L ⋅ L ⋅ L ⋅ L ⋅ L ⋅ L ⋅ L ⋅ L ⋅ L ⋅ L ⋅ L ⋅ L ⋅ L ⋅ L ⋅ L ⋅ L ⋅ L ⋅ L ⋅ L ⋅ L ⋅ L ⋅ L ⋅ L ⋅ L ⋅ L ⋅ L ⋅ L ⋅                                                                                                                                                                                

Para o modelo, o total de parâmetros e o número de parâmetros do público são totalmente iguais: Llama 3 8B = 8,030,261,248, Gemma 2 9B = 9,241,705,984, Spark-X2.5 4B = 4,112,079,360;; Qwen 2.5 72B 相差 819,200, isto é o exercício 1.

实现见 `code/main.py`- Não.

## 实际应用(Use It)

Use脚本自带的Llama 3 8B、Mistral 7B、Mixtral 8x7B 和 DeepSeek V3 配置运行计算器,比较参数分布──注意 MoE 模型总参数远超密模型,活跃参数却往往更小── também deve ser observado,DeepSeek V3 总参数更多,键值缓存却小于Llama 3 405B,这是MLA的作用──

 Comparar Gemma 2 9B com Spark-X2.5 4B。 Para ambos, o script também imprimirá o valor de chave necessário para o cache, bem como assumir que cada camada seja para todo o foco.  Gemma 2 em 8k em baixo abaixo abaixo em 1:1  交换, portanto, economia limitada; Spark-X2.5 em 1M em baixo baixo adoção 3:1 配比和 512 词元窗口, portanto, pode economizar 4 vezes 内存。

Então, entre qualquer configuração do modelo local, leia o texto, e julgue se a sua GPU pode ou não aceitar.

## 交付成果(Enviá-lo)

本课产 出 `outputs/skill-open-model-picker.md` dar-lhe-á um objetivo de implantação (GPU 类型,显存,上下文长度,延迟预算) e um processo de avaliação (长上下文), que irá recomendar um modelo aberto, um esquema de quantificação da 11a classe, bem como uma recomendação da 12a classe, e explicará claramente as bases das seis estruturas escolhidas.

## 练习(Exercícios)

1. De HuggingFace 阅读 Qwen 2.5 72B 配置, de zero calcular os números de elementos ⋅ comparar com HF 报告值, encontrar fontes de diferença, por exemplo, a dimensão de ⋅ KV  共享系数等──

2. DeepSeek V3 utiliza 256 especialistas top-8 路由──计算激活专家占总专家比例,并与 Mixtral 8x7B 的 8选2比较──从稀疏25%转向更密集的稀疏3%), para a capacidade de cada floating point运算 significa o que?

3. 計算 Llama 3 405B 在 128k 上下文下 FP8 和 BF16 键值缓存──FP8 为 BF16 的一半──单个 8张H100节点(每张80GB,共 640GB,减权重内存)能够并行服务多少序列?

4. Gemma 2 交换使用完整注意与滑动窗口注意层――如果一半层使用4096 词元滑动窗口而非完整上下文,写出键值缓存公式――总上下文为8k 时能节省多少内存?

5. Encontre um modelo aberto de avanço de recente prazo publicado após a redação deste curso, identifique qual dos seis projetos ele escolheu, se introduzir o sétimo item. Quando a nova estrutura for publicada, o curso já será obsoleto; o objetivo é atualizar o quadro, sem precisar reconstruir seu modelo cognitivo.

## 关键术语(Condimentos-chave)

| 术语 | 常见说法 | 实际含义 |
|------|----------------|----------------------|
| 均方根归一化（RMSNorm） | “不减均值的 LayerNorm” | 仅按均方根归一化，带可学习缩放，成本更低、效果与 LayerNorm 相当 |
| 旋转位置嵌入（RoPE） | “旋转位置” | 按依赖位置的角度，成对旋转 Q 与 K 向量的二维分量；借助缩放技巧可外推到训练长度之外 |
| Swish 门控线性单元（SwiGLU） | “新的 MLP 激活” | 带 Swish 的门控线性单元：`(xW1) * sigmoid(xW1) * xV`，2024 年后开放模型的标准 |
| 分组查询注意力（GQA） | “折中注意力” | Q 头分为 G 组，每组共享一个 K 和一个 V 头；缩小键值缓存，避免 MQA 的准确性损失 |
| 多头潜在注意力（MLA） | “DeepSeek 的注意力” | 将 K/V 压缩为共享低秩潜在表示，逐头解压，为大型模型提供最小键值缓存 |
| 混合专家（MoE） | “稀疏专家” | 每块 N 个 MLP，路由器逐词元选择 top-k，总参数巨大，活跃参数少 |
| Top-k 路由（Top-k Routing） | “每词元选 k 个专家” | 路由器为每个专家评分，激活最高的 k 个；典型 k 从 2（Mixtral）到 8（DeepSeek） |
| 又一种 RoPE 扩展（Yet another RoPE extension，YaRN） | “拉伸 RoPE” | 插值旋转角，在推理时将上下文从 8k 扩展到 128k 以上 |
| 滑动窗口注意力（Sliding-window Attention） | “不关注全部内容” | 每个词元仅关注最近 $W$ 个词元，将每词元注意力成本限制为 $O(W)$，Gemma 2 与早期 Mistral 使用 |
| 活跃参数（Active Params） | “每词元运行的部分” | MoE 模型中参与每个词元前向传播的参数量，远小于总参数量，决定每词元 FLOPs |

## 延伸阅读(Ler mais)

- [Dubey 等，2024：《Llama 3 模型家族》](https://arxiv.org/abs/2407.21783)密 Llama 3 Familiar arquitetura e treinamento referência
- [DeepSeek-AI，2024：《DeepSeek-V3 技术报告》](https://arxiv.org/abs/2412.19437)MLA 无辅助损失负载均衡及 671B MoE
- [Jiang 等，2024：《Mixtral 专家模型》](https://arxiv.org/abs/2401.04088): Classic MoE 开放模型论文
- [Su 等，2021：《RoFormer：以旋转位置嵌入增强 Transformer》](https://arxiv.org/abs/2104.09864): RoPE 论文
- [Shazeer，2020：《GLU 变体改进 Transformer》](https://arxiv.org/abs/2002.05202):SwiGLU、GeGLU 等变体
- [Ainslie 等，2023：《GQA：训练广义多查询 Transformer 模型》](https://arxiv.org/abs/2305.13245):GQA 论文
- [Gemma 2 Team，2024：《Gemma 2：以实用规模改进开放语言模型》](https://arxiv.org/abs/2408.00118): completa e balançante concentração mistura, pre-regulamentação e posterior regulamentação
- [Qwen Team，2024：《Qwen 2.5 技术报告》](https://arxiv.org/abs/2412.15115)YaRN 上下文扩展及长上下文 treinamento
