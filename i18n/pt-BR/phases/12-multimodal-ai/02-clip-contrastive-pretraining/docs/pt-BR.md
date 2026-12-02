# CLIP Comparado à Comparativa de Língua de Visão Pre-Training

> O CLIP da OpenAI(2021) provou uma ideia suficiente para suportar o desenvolvimento subsequente de cinco anos: apenas usar imagens de páginas web com ruído para descrever e comparar perdas(Perdas contrastáveis), já poderão ser combinadas em espaço de veículo em um mesmo formato com um codificador de imagens e um codificador de texto. Não há etiqueta de supervisão, 400M de dados foram obtidos.

**Type:** Build
**Languages:** Python, TypeScript（标准库，InfoNCE + sigmoid 损失实现）
**Prerequisites:** 阶段 12 · 01（ViT 图像块）、阶段 7（变换器，Transformers）
**Time:** ~180 分钟

## Objectivos de aprendizagem)

- From互信息(Mutual information) 推导 InfoNCE 损失,实现数值稳定的向量化版本──
- Explicação de por que o sigmoide 成对损失 (SigLIP) pode ser expandido para 32768+ de grandeza de lote, sem necessidade de softmax.
- 通過构造文本模板 ( através de construção de texto)`a photo of a {class}`)并对余弦相似度取 argmax,执行 ImageNet 零样本分类──
- Explicar os quatro meios de regulação fornecidos pelo CLIP / SigLIP 预训练:

## 问题(O problema)

O CLIP                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                           

 Descrição de dados gratuitos em rede forneceu mais de um bilhão de amostras para marcas de marcas de marcas.

A resposta do CLIP é: "Dizem imagens para a tarefa de correspondência visual". "Dizem que cada imagem em N-1 se corresponde a sua própria descrição". "Sinais de vigilância" "Estas duas coisas pertencem a um par, o resto de N-1 não pertence a". "Não há necessidade de etiqueta de classe, não há necessidade de etiqueta artificial, só há necessidade de comparação de perda".

 O espaço de inserção obtido pode completar além do objetivo de treinamento CLIP .ImageNet 零样本分类之所以有效, é porque 张猫的照片.

## 概念(O conceito)

### 双编码器 (O codificador duplo)

CLIP tem duas torres:

-  imagem codificador `f`:ViT ou ResNet, para cada imagem de saída de um D 维向量──
- 文本编码器 `g`: pequeno transformador, para cada descrição

两座塔都将输出归结为单位长度──由于两座塔都范数均为 1,相似度为 由于两座塔都均为 1,相似度为 由于两座塔都均为 1,相似度为 由于两座塔都均为 1,相似度为 由于两座塔都均为 1,相似度为 由于两座塔都均为 1,相似度为 由于两座塔都均为 1,相似度为`cos(f(x), g(y)) = f(x)^T g(y)`- Não.

对于含 $N$个(图像、描述) para os lotes, construção de forma`(N, N)`de ressemblança`S`- Não .

```math
S[i, j] = \cos(f(x_i), g(y_j)) / \tau
```

Entre eles `tau`É possível aprender temperatura, temperatura, CLIP inicialmente 0.07, em um espaço de estudo em números)

### Informações sobre o INFONCE 损失(InfoNCE perda)

CLIP para行和列使用对称交叉(entropia cruzada):

```
loss_i2t = CE(S, labels=identity)     # each image's positive is its own caption
loss_t2i = CE(S^T, labels=identity)   # each caption's positive is its own image
loss = (loss_i2t + loss_t2i) / 2
```

É o que é InfoNCE. 交叉中的软max 强制每张图像与自描述的匹配程度高于批次内的其他所有描述. 负样本就是批次中的其他全部样本. 较大的批次 = 更多负样本 = 更强信号.

### 温度(Temperatura)

`tau`Controle a suavidade de máxima ponta.$\tau$→ 分布尖,产生难负样本挖掘(Hard negative mining)$\tau$→ Distribuição de dados, todos os padrões contribuem para o desenvolvimento.$\log(1/\tau)$,并进行截断以防崩──SigLIP 2 固定初始 $\tau$, transformando e usando pode aprender a colocar.

### Por que o sigmoide é melhor?

Softmax  necessita de uma matriz de semelhança completa. Em treinamento distribuído, cada inserção deve ser coletada em cada dupla, e depois calcular softmax.

SigLIP Used per element sigmoid  substituir softmax: para cada par `(i, j)`, perda para o correspondente se são para a correspondência para a segunda classe de .

```math
L = -\frac{1}{N} \sum_{(i, j)} \Big[ y_{ij} \log \mathop{\mathrm{sigmoid}}(S[i,j]) + (1-y_{ij}) \log \mathop{\mathrm{sigmoid}}(-S[i,j]) \Big]
```

- Não .`i == j`, , ,`y_ij = 1`O seglip 2 pode ser expandido a baixo custo para 32k-512k volumes, enquanto o seglip precisa aumentar a comunicação em proporção.

### 零样本分类(Classificação de tiro zero)

给定 N 个类别名称,为每类构建一个文本模板:

```
"一张{class}的照片"
```

Use um codificador de texto embutidos em cada modelo, use um codificador de imagem embutidos em imagem.

提示词模板很重要──CLIP Originis论文对每个类别使用80个模板(普通、艺术、照片、绘画等),并对嵌入取平均,使ImageNet表现提升3个百分点──现代用法通常选择一个两个模板──

### 线性探测与微调 (sondes lineares e ajustes finos)

零样本是基线――线性探测(Linear probe, isto é, em 结的 CLIP特征之上为目标类训练一线性层) em tarefas de domínio superior a zero样本――

### SigLIP 2: NaFlex 与密集特征(SigLIP 2: NaFlex e características densas)

SigLIP 2(2025) 新增:
- NaFlex: Single Modelo Processamento de largura e resolução de variação.
- Melhor divisão e profundidade de avaliação características, orientadas para o uso em VLM como rede de estrutura óssea.
- 多语言: usar 100+ 种语言训练, enquanto CLIP 仅使用英语──
- A dimensão dos parâmetros alcança 1B, enquanto o CLIP máxima é de 400M.

Em 2026 aberta no VLM, SigLIP 2 SO400m/14 é uma torre de visão padrão.

### 模型家族: ALIGN、BASIC、OpenCLIP、EVA-CLIP(ALIGN, BASIC, OpenCLIP, EVA-CLIP)

ALIGN(Google,2021): A mesma forma de pensar que o CLIP, com 1,8B de dados, 90% de ruído, prova que os dados de ruído podem ser expandidos.

### 零样本上限 (O teto de tiro zero)

O limite de desempenho de imagem de imagem de um modelo CLIP 类 零样本表现上限为76% (CCLIP-G、OpenCLIP-G)  Para melhorar ainda mais, é necessário um grande número de dados (SigLIP 2 达到80%+) ou alterações de estrutura (监督输出头、更多参数)  Este está a funcionar; o valor real é o espaço de inserção utilizado pelo VLM para o download.

```figure
multimodal-fusion
```

## 实际应用(Use It)

`code/main.py`实现:

1. 玩具双编码器(基于哈希的图像特征、文本字符特征),让你不用呆呆 就能观察InfoNCE的形态──
2. 純 Python InfoNCE 损失(通過日記-総額-exp 保证数值稳定) ▽
3. Utilizado em relação ao sigmoide 成对损失.
4. 零样本分类流程:计算与一组文本提示词的余弦相似度,通过 argmax 得到预测──

运行它并观察损失曲线──绝对数值来自玩具示例,但曲线形态与真实CLIP 训练机的输出一致──

## 交付成果(Enviá-lo)

本课交付 `outputs/skill-clip-zero-shot.md` dado um conjunto de imagens (por meio de rotas) e lista de categorias de objetivos, ele usa CLIP 模板 construção de texto de sugestão, usando o checkpoint de declaração, por exemplo `openai/clip-vit-large-patch14`) embutidos em ambos os lados,并返带相似度分数的 top-1 / top-5 预测──

## 练习(Exercícios)

1. Manual de cálculo de um contendo 4 para batas de amostras de InfoNCE──construção de 4x4 Similaridade de matrizes, cálculo softmax, extração de contra-esquina, cálculo交叉── usando manual de cálculo para verificar Python 实现──

2. SigLIP Além de temperatura também usar paramétricos de posicionamento `b`- Não .`S'[i,j] = S[i,j]/tau + b`◊ quando as categorias são gravemente desequilibradas (para cada série de negativos, muito mais do que para a verdadeira),`b`O que é que acontece?

3. 构建猫狗零样本分类器──尝试两个提示词模板:`a photo of a {class}`和 `a picture of a {class}`◊ Precision rate de medição em 100 张试试图图片.

4. 計算 512  GPU 量 32k 时软max InfoNCE与 sigmoid 成对损失的通信成本──哪种按 $O(N)$扩展,哪种按 $O(N^2)$扩展?引用 SigLIP 第 4 节──

5. 阅读 OpenCLIP 缩放定律论文(arXiv:2212.07143,Cherti 等人) ◦ Based on diagrams复现其数据缩放结论:

## 关键术语(Condimentos-chave)

| 术语（Term） | 常见说法 | 准确含义 |
|------|----------------|------------------------|
| InfoNCE | “对比损失” | 对批次相似度矩阵计算交叉熵；每项的正样本是其配对项，其余全部是负样本 |
| Sigmoid 损失（Sigmoid loss） | “SigLIP 损失” | 逐对二元交叉熵；无需 softmax 或全收集，在分布式训练中可低成本扩展 |
| 温度（Temperature） | “tau” | 在 softmax/sigmoid 前缩放未归一化分数（Logits）的标量；控制分布的尖锐程度 |
| 零样本（Zero-shot） | “无需微调的分类” | 使用文本提示词构建类别嵌入，按余弦相似度分类；不对目标类别训练 |
| 提示词模板（Prompt template） | “一张……的照片” | 包围类别名称的文本框架；影响零样本准确率 1-5 个百分点 |
| 双编码器（Dual encoder） | “双塔” | 一个图像编码器 + 一个文本编码器，输出位于共享 D 维空间 |
| 难负样本（Hard negative） | “难以区分的干扰项” | 与正样本足够相似、模型必须努力才能分开的负样本 |
| 线性探测（Linear probe） | “冻结 + 一层” | 只在冻结特征之上训练线性分类器；衡量特征质量 |
| NaFlex | “原生灵活分辨率” | SigLIP 2 不经缩放就接收任意宽高比和分辨率图像的能力 |
| 温度缩放（Temperature scaling） | “对数参数化的 tau” | CLIP 将 `log(1/tau)` 参数化以改善梯度行为；通过截断防止坍塌到接近零的 tau |

## 延伸阅读(Ler mais)

- [Radford 等人：《从自然语言监督中学习可迁移的视觉模型（Learning Transferable Visual Models From Natural Language Supervision）》（arXiv:2103.00020）](https://arxiv.org/abs/2103.00020)O que é que se passa?
- [Zhai 等人：《语言图像预训练的 Sigmoid 损失（Sigmoid Loss for Language Image Pre-Training）》（arXiv:2303.15343）](https://arxiv.org/abs/2303.15343)- Não, não.
- [Tschannen 等人：SigLIP 2（arXiv:2502.14786）](https://arxiv.org/abs/2502.14786):多语言 + NaFlex。
- [Jia 等人：ALIGN（arXiv:2102.05918）](https://arxiv.org/abs/2102.05918)O uso de dados de rede de ruído é amplo.
- [Cherti 等人：《对比式语言图像学习的可复现缩放定律（Reproducible scaling laws for contrastive language-image learning）》（arXiv:2212.07143）](https://arxiv.org/abs/2212.07143)O "OpenCLIP" é um código de lei.
