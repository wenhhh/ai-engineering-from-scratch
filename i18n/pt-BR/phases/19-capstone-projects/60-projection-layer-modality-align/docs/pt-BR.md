# 模态对齐投影层(Projeção de camada para Alignment de Modalidade)

> O visual editor gera imagens, o textbook decodeador recebe textbooks, ambos estão em diferentes vectores de espaço. Uma pequena máquina de percepção de dois níveis (MLP) projetará imagens para o texto, repassando o seu tempo com o tempo de produção.

**Type:** Build
**Languages:** Python
**Prerequisites:** 阶段 19 第 30–37 课（方向 B 基础）
**Time:** ~90 分钟

## Objectivos de aprendizagem)

- Construir dois níveis de MLP  projeção,将图像特征映射到文本嵌入空间──
- 构建模拟文本嵌入表(不使用预训练分词器,也不使用真实语料) ⋅
- 计算投影后图像词元与配对图像描述嵌入之间的余弦对齐损失──
- 结视觉编码器和文本表, apenas treinamento de projeção。

## 问题(O problema)

Você já tem um visual editor ((第 5859 课), generar dimensão para`vision_hidden = 768`O que você quer é um formato embuxado.`text_hidden = 512`O texto de um desenhador não é assim: eles estão em um grupo de bases aprendidas no desenhador durante o treinamento de pré-visão pura, sem relação com o volume de palavras do desenhador.

两层 MLP 投影(线性、GELU、线性) Connecting these two space── é suficientemente pequeno`768 * 1024 + 1024 * 512 = 1.3M`个参数), pode ser concluído em um único GPU em poucos minutos, e é a única parte que precisa ser aprendida no estágio completo.

## 概念(O conceito)

```mermaid
flowchart LR
  Image[图像夹具] --> Enc[冻结的 ViT 编码器]
  Enc --> Tok[图像词元 B x N x 768]
  Tok --> Pool[CLS 池化]
  Pool --> Proj[两层 MLP 投影]
  Proj --> Img[图像嵌入 B x 512]
  Caption[配对图像描述 ID] --> Tab[冻结的文本表]
  Tab --> Txt[文本嵌入 B x 512]
  Img --> Loss[余弦对齐损失]
  Txt --> Loss
```

### 投影前先池化(Pulgação antes da projeção)

O visual editor produz 197 palavras, o texto em parte é apenas um tipo de descrição embutida. Para todos os dois, cada modelo precisa de um tipo de imagem. CLS 池化最简单: 取编码器的第一个词并对其投影.

### Por que é duas camadas e não uma?

A projeção de forma única pode girar e diminuir, mas quando as curvas dos dois espaços não se correspondem, não pode corrigir a sua base. A GELU entre as duas camadas lineares fornece uma curva não linear, experimentando o suficiente para integrar os traços e os modelos de linguagem do CLIP em uma projeção mais profunda.

| 层 | 形状 | 参数量 |
|-------|-------|------------|
| fc1 | `(vision_hidden, projection_hidden)` | `768 * 1024 + 1024` |
| 激活 | GELU | 0 |
| fc2 | `(projection_hidden, text_hidden)` | `1024 * 512 + 512` |

Um .`768 -> 1024 -> 512`Há cerca de 130 milhões de parâmetros.

### 余弦对齐损失 (perda de alinhamento de cossinos)

Não significa que não.`image_emb == text_emb`对齐 significa "em espaço unido",`image_emb`Com`text_emb`Indicação para a mesma direcção.`1 - cos_sim(image, text)`O curso de formação em geral, que vai de 0 ((completamente em conjunto) a 2 ((direção em contra) , impulsiona este valor de cada amostra em direcção a zero.

### 结编码器是关键(Encoder congelado é o truque)

O visual editor possui 86 milhões de parâmetros, o texto apresenta ainda vários milhões de parâmetros. Todos os parâmetros são impossíveis de serem utilizados para treinamento de linguagem em simulação. Após os dois, apenas os 130 milhões de parâmetros de projeção são alterados, o treinamento em conjunto de dados é feito em centenas de passos para reduzir os perdas.

```figure
ch-projection-bridge
```

## 动手构建(Construir)

`code/main.py`实现:

- `MLPProjector(in_dim, hidden_dim, out_dim)`: possui GELU 激活的两层线性 MLP──
- `MockTextEmbedding(vocab_size, dim)`A partir da primeira fase, a produção de um produto deve ser feita em conformidade com o método de produção.
- `make_pair(seed, vocab_size)`A descrição é uma sequência de IDs curtas; a descrição é inserida através de palavras inseridas em um conjunto de dados.
- `cosine_alignment_loss(image_emb, text_emb)`: cada um`1 - cos_sim`目標──
- Um ciclo de treinamento: em 32 fases, em um ciclo de treinamento de projeção de 200 passos, o visual editor e o texto permanecem em funcionamento, a cada 25 passos perdendo impressão.

运行:

```bash
python3 code/main.py
```

输出: training report mostra, perdas de inicial de cerca de 1,07 降至200 步内约0.80,说明只依赖投影就能将图像词元拉向文本空间――程序还将打印对样本最终的余弦相似度――

## Use It)

O mesmo padrão aparece em vários VLMs:

- **LLaVA 1.5。**两层 GELU MLP de CLIP-ViT-L 隐藏维度投影到LLaMA 嵌入维度──结视觉编码器、结大语言模型(LLM), apenas treinar projeção(随后在第二阶段解 LLM) 
- **BLIP-2。**Q-Former 让 32 个可学习查询词元通过交叉注意力读取图像词元,再投影到LLM 嵌入维度──Q-Former 最终的投影头对应本课的MLP──
- **MiniGPT-4。**Usando uma projeção de linha única, vai BLIP-2 Q-Former 输出映射到Vicuna 嵌入维度──
- **Qwen-VL。**Utiliza um adaptador de atenção de várias camadas, mas a última parte ainda é projetada para o modelo de linguagem (LM) em seu nível de inserção.

As estruturas são diferentes, mas o mesmo papel:

## 测试(Tests)

`code/test_main.py`覆盖:

- 投影器输出形符合配置的 `out_dim`
- 结文嵌入表中, activar `requires_grad`Número de parâmetros é de zero
- Perda de restro do mesmo vector é de zero, perda de vector de contra-peso é de 2
- Depois de uma transmissão inversa, a gradiência pode passar através do projector.
- O ciclo de treinamento de 0o passo a 200o passo reduziu as perdas

运行测试:

```bash
python3 -m unittest code/test_main.py
```

## 练习(Exercícios)

1. Substituir a acumulação CLS por uma acumulação média de 196 blocos de imagem, em comparação com a perda final após 200 passos. A acumulação média geralmente é mais rápida em dados sintéticos; a CLS é mais eficiente em amostras em imagens naturais.

2. Para o seu custo, o seu valor é de aproximadamente R$ 5 milhões.`cos / tau`), observar `tau`过小梯度噪音) ou过大损失停留在较高平台) quando acontecer o que?

3. Substituir dois níveis de MLP por níveis de linha, quantificar a perda de diferença.

4. Para o poder de projector adicionar um pequeno aumento de peso L2 惩罚, observe a sua interação com o restringimento em conjunto.

5. O teste de teste de teste de teste de teste de teste de teste de teste de teste de teste de teste de teste de teste de teste de teste de teste de teste de teste de teste de teste de teste de teste de teste de teste de teste de teste de teste de teste de teste de teste de teste de teste de teste de teste de teste de teste de teste de teste de teste de teste de teste de teste de teste de teste de teste de teste de teste de teste de teste de teste de teste de teste de teste de teste de teste de teste de teste de teste de teste de teste de teste de teste de teste de teste de teste de teste de teste de teste de teste de teste de teste de teste de teste de teste de teste de teste de teste de teste de teste de teste de teste de teste de teste de teste de teste de teste de teste de teste de teste de teste de teste de teste de teste de teste de teste de teste de teste de teste de teste de teste de teste de teste de teste de teste de teste de teste de teste de teste de teste de teste de teste de teste de teste de teste de teste de teste de teste de teste de teste de teste de teste de teste de teste de teste de teste de teste de teste de teste de teste de teste de teste de teste de teste de teste de teste de teste de teste de teste de teste de teste de teste de teste de teste de teste de teste de teste de teste de teste de teste de teste de teste de teste de teste de teste de teste de teste de teste de teste de teste de teste de teste de teste de teste de teste de teste de teste de teste de teste de teste de teste de teste de teste de teste de teste de teste de teste de teste de teste de teste de teste de teste de teste de teste de teste de teste de teste de teste de teste de teste de teste de teste de teste de teste de teste de teste de teste de teste de teste de teste de teste de teste de teste de teste de teste de teste de teste de teste de teste de teste de teste de teste de teste de teste de teste de teste de teste de teste de teste de teste de teste de teste de teste de teste de teste de teste de teste de teste de teste de teste de teste de teste de teste de teste de teste de teste de teste de teste de teste de teste de teste de teste de teste de teste de teste de teste de teste de teste de teste de teste de teste de teste de teste de teste de teste de teste

## 关键术语(Condimentos-chave)

| 术语 | 含义 |
|------|---------------|
| 模态对齐（Modality Alignment） | 使图像和文本嵌入能够在同一个共享空间中比较 |
| 投影头（Projection Head） | 将一个空间映射到另一个空间的小模块，通常是两层 MLP |
| 余弦相似度（Cosine Similarity） | 点积除以两个 L2 范数的乘积 |
| 冻结编码器（Frozen Encoder） | 视觉（或文本）模型的全部参数都设置为 `requires_grad=False` |
| 模拟语料（Mock Corpus） | 用于训练的合成配对数据，避免依赖数据集下载 |

## 延伸阅读(Ler mais)

- LLaVA 论文,了解两阶段训练(先训练投影,再解语言模型)
- BLIP-2 论文,了解作为可学习投影替代方案的Q-Former──
- Qwen-VL 技术报告,了解作为更深投影头的交叉注意力适配器──
