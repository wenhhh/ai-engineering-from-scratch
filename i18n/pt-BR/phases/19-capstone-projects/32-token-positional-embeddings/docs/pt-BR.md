# 词元与位置嵌入 (Token e posições embutidas)

> ID é um número inteiro, o modelo precisa de um veículo.

**Type:** Build
**Languages:** Python
**Prerequisites:** 阶段 04 的课程、阶段 07 的 Transformer 课程、本阶段第 30 和 31 课
**Time:** ~90 分钟

## Objectivos de aprendizagem)
- 构建词元嵌入(Token embedding)查找表,将词汇表 ID 映射为密向量(Dense vector)。
- Construir por localização (Index de localização)
- 构建按位置索引、没有参数的固定正弦位置嵌入(Inposição sinusoidal embuída) 
- A palavra emite e a posição emite se tornou um único ingresso no bloco do transformador.
- Comparar emplacamentos de longa duração com emplacamentos de cordas (Length Generalization) e número de parâmetros.

```figure
cc-embedding-lookup
```

## 总体框架(O quadro)

O primeiro passo da ID do modelo é procurar uma linha. Cada linha da matriz corresponde a uma ID do formulário, cada linha corresponde a uma dimensão do modelo.

词元 ID 本身不携带顺序信息――模型需要第二种信号,告诉它位置 1 与位置 17 不同――常见的两种选择是可学习位置嵌入 (二张查找表,每个位置一行) 和固定正弦位置嵌入 (固定正弦位置嵌入) ⋅ Esta escolha traz diferentes resultados──可学习表本身是参数,受模型训练所使用的最大上下文长度限制──正弦表理论上不可学习参数,公式可以扩展到任意位置,但本课的`SinusoidalPositionalEmbedding`预先计算长度为 `max_context_length`                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                             `forward`Em cada limite, os módulos são anormais; portanto, os dois módulos são fortemente restritos ao máximo de longo da descrição. Mesmo que o nível seja grande o suficiente, o modelo pode continuar a funcionar mal após a duração do treinamento.

Esta aula construiu estas duas posições embutidas, e as separou com a combinação de palavras embutidas, formando um único ingresso do seguinte aula.

## 形状契约(O contrato de forma)

嵌入阶段输入一批形状为 `(B, T)`                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                             `(B, T, D)`                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                             `D`É a dimensão do modelo. Cada lote tem a mesma dimensão.`T`, cada posição tem a mesma dimensão de vector .`D`- Não.

```mermaid
flowchart LR
    A["(B, T) 词元 ID"] --> B[词元嵌入查找]
    B --> C["(B, T, D) 词元向量"]
    A --> D[位置广播 0..T-1]
    D --> E[位置嵌入查找]
    E --> F["(B, T, D) 位置向量"]
    C --> G[逐元素求和]
    F --> G
    G --> H["(B, T, D) 注意力输入"]
```

组合操作是求和,而非拼接(Concatenation)`D`保持不变,并让模型在每个层的个性化决定由词元含义或位置占主导.

## 词元嵌入矩阵(A matriz de incorporação de tokens)

O que é que é um "conjunto"`(V, D)`                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                             `V`É um grande número de palavras que se traduzem em "PyTorch"`nn.Embedding(V, D)`提供它──初始化时,各元素采样自幅度较小的高斯分布;; Gaussian distribution; para o modelo de tamanho do transformador, o costume é que o valor médio seja de zero, o padrão seja de aproximadamente`0.02` Em comparação com a configuração inicial precisa, é mais importante garantir que os processos sejam uniformes.

Antes de divulgar apenas uma vez.`(B, T)`映射为                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                          `(B, T, D)`O número de pontos de sobreposição. O número de passagens de sobreposição.

Há um detalhe: palavras embutidas em um modelo e projeção de saída em um modelo, projeção de saída) Frequentemente compartilha o peso, ou seja, o peso ligado.

## 可学习位置嵌入 (a inserção posicional aprendida)

Posições de aprendizagem embutidas é o segundo.`nn.Embedding`, forma `(max_context_length, D)`, em ID de localização`0, 1, 2, ..., T-1`Porquê? Porquê? Porquê? Porquê? Porquê?

O problema do modelo de aprendizagem é que o modelo de aprendizagem é apenas localizado.`T-1`Não posso consultar a localização .`T`, porque essa linha não existe. Adoptação de este programa de produção de nível apenas para o modelo de decodificador (modelo de decodificador) irá colocar o máximo de duração de texto abaixo no arquiteturo, e recusar a processar mais longa entrada.

## 正弦位置嵌入 (a inserção posicional sinusoidal)

O posicionamento de um núcleo é uma função de um núcleo de um núcleo de um núcleo.`p`Com características`i`产生如下结果:

```python
angle = p / (10000 ** (2 * (i // 2) / D))
emb[p, 2k]     = sin(angle)
emb[p, 2k + 1] = cos(angle)
```

A função não tem parâmetros. Cada posição tem um único eixo.

Sim , escolher .`sin`Com`cos`Trazer um carácter: posição`p + k`O volume é a posição.`p`Para a quantidade de funções lineares. Isso torna a atenção mais fácil de aprender para o desvio de posição em relação.

Esta aula é uma vez calculada o conjunto de cordas em construção, em direção à divulgação.

## 组合方式 (a composição)

输入管线顺序完成三件事:读取词元 ID、查找词元向量、加上位置向量,然后返回求和结果──

```mermaid
sequenceDiagram
    participant Caller
    participant Layer
    participant TokEmb
    participant PosEmb
    Caller->>Layer: forward(形状为 (B, T) 的 ID)
    Layer->>TokEmb: ids -> (B, T, D)
    Layer->>PosEmb: 0..T-1 -> (T, D)
    Layer->>Layer: tok + pos（沿 B 广播）
    Layer->>Caller: (B, T, D)
```

求和步骤中的广播沿批次维度复制 `(T, D)`位置张量──执行 unsqueeze 后,位置张量形为 `(1, T, D)`, portanto, PyTorch 会自动处理广播──

## Contrastante análise)

Esta aula é realizada em duas variantes, em uma mesma entrada, e imprime dois resultados de diagnóstico.

O primeiro é o número de parâmetros.`max_context_length * D`个参数,正弦变体则不增加参数──

O segundo é a similaridade de restantes sinos entre as localizações adjacentes embutidas ([[Cosine similarity]]) ∼ Função de cordas de linha, de modo que a similaridade de seus variantes diminui e é previsível ∼ Variantes de aprendizado de forma independente, quando iniciadas, a similaridade é quase sempre presente ∼ Depois do treino, os variantes de aprendizado geralmente formam uma estrutura de aprendizado semelhante a uma estrutura de aprendizado, mas deve ser encontrada a partir dos dados ∼

## 本课不涉及的内容(O que esta lição não faz)

O sistema de codificação rotária (RoPE) ou AliBi, são as escolhas comuns dos transformadores de classe de produção moderna.`(B, T, D)`A construção de blocos de atenção, um dos quais é uma expansão opcional, é a inclusão de um rotador em uma consulta e uma projeção de chave.

O treinamento requer perda, perda requer modelo de saída, enquanto o modelo de saída também requer atenção e linguagem modelo de cabeça (LM)

## 如何阅读代码(Como ler o código)

`main.py`Definir três módulos:`TokenEmbedding`包装 `nn.Embedding(V, D)`- Não .`LearnedPositionalEmbedding`包装 `nn.Embedding(L, D)`- Não .`SinusoidalPositionalEmbedding`预先计算表并以缓冲区 (buffer) forma de fornecimento`EmbeddingComposer`Apresentação da base do arquivo Impressão de forma, número de parâmetros e localização adjacente`code/tests/test_embeddings.py`O teste central fixa a forma, o comportamento de difusão, a quantidade de parâmetros e a fórmula de cordas.

- E depois, o modelo.`D`De 64 改为 32, observar como os seus movimentos mudam.
