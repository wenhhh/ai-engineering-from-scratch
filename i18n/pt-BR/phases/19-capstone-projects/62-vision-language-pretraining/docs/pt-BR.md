# 视觉语言预训练 (Vício-Linguagem Pre-treinamento)

> 编码器、投影层和解码器已连接好──现在将它们一起训练──学习由两个目标驱动:图像文本对损失的图像图像图文对损失的图像图像图文对损失的图像图像图文对损失的图像图像图像对损失的图像图像对损失的图像图像对损失的图像对损失的图像对损失的图像对损失的图像对损失的图像对损失的图像对损失的图像对损失的图像对损失的图像对损失的图像对损失的图像对损失的图像对损失的图像对损失的图像对损失的图像对损失的图像对损失的图像对损失的图像对损失的图像对损失的图像对损失的图像对损失的图像对损失的图像对损失的图像对损失的图像对损失的图像对损失的图像对比.

**Type:** Build
**Languages:** Python
**Prerequisites:** 阶段 19 第 30–37 课（路线 B 基础）
**Time:** ~90 分钟

## Objectivos de aprendizagem)

- Em um conjunto de imagens descrição para a implementação da InfoNCE para a perda comparativa (contrastante perda)
- O resultado da análise foi o resultado da análise de resultados.
- 合成 contém 200 imagens de imagens de imagens de imagens de imagens de imagens de imagens de imagens de imagens de imagens de imagens de imagens de imagens de imagens de imagens de imagens de imagens de imagens de imagens de imagens de imagens de imagens de imagens de imagens de imagens de imagens de imagens de imagens de imagens de imagens de imagens de imagens de imagens de imagens de imagens de imagens de imagens de imagens de imagens de imagens de imagens de imagens de imagens de imagens de imagens de imagens de imagens de imagens de imagens de imagens de imagens de imagens de imagens de imagens de imagens de imagens de imagens de imagens de imagens de imagens de imagens de imagens de imagens de imagens de imagens de imagens de imagens de imagens de imagens de imagens de imagens de imagens de imagens de imagens de imagens de imagens de imagens de imagens de imagens de imagens de imagens de imagens de imagens de imagens de imagens de imagens de imagens de imagens de imagens de imagens de imagens de imagens de imagens de imagens de imagens de imagens de imagens de imagens de imagens de imagens de imagens de imagens de imagens de imagens de imagens de imagens de imagens de imagens de imagens de imagens de imagens de imagens de imagens de imagens de imagens de imagens de imagens de imagens de imagens de imagens de imagens de imagens de imagens de imagens de imagens de imagens de imagens de imagens de imagens de imagens de imagens de imagens de imagens de imagens de imagens de imagens de imagens de imagens de imagens de imagens de imagens de imagens de imagens de imagens de imagens de imagens de imagens de imagens de imagens de imagens de imagens de imagens de imagens de imagens de imagens de imagens de imagens de imagens de imagens de imagens de imagens de imagens de imagens de imagens de imagens de imagens de imagens de imagens de imag
- 运行 50 步演示训练循环,观察两项损失下降──

## 问题(O problema)

视觉语言模型需要两种能力──一是排序(Ranking): dados, descrição, encontrar imagens certas em vários quadros──二是生成(Generação): dados, escrever descrição──只预训其中一能力,就只能得到半系统──CLIP 擅长排序,却无法生成描述──GPT-4V 能生成描述,但使用独立检索头执行排序──多目标预训可以在一轮训练中获得两种能力──

Informações sobre a NCE  responsável pela classificação                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                   `N^2 - N`Não se encaixa em como um exemplo negativo, então em obter.`(N, N)`O sistema de cálculo de perda de imagem é o sistema de cálculo de perda de imagem.

## 概念(O conceito)

```mermaid
flowchart TB
  Batch[N 对图像描述样本组成的批次] --> Enc[视觉编码器]
  Batch --> Tok[对描述分词]
  Enc --> Pool[CLS 池化 + 投影]
  Tok --> TxtEnc[文本编码器均值池化]
  Pool --> ImgEmb[图像嵌入 N x D]
  TxtEnc --> TxtEmb[文本嵌入 N x D]
  ImgEmb --> Sim[相似度矩阵 N x N]
  TxtEmb --> Sim
  Sim --> CL[双向 InfoNCE]
  Enc --> Dec[交叉注意力解码器]
  Tok --> Dec
  Dec --> LM[语言建模交叉熵]
  CL --> Total[对比损失 + LM 损失]
  LM --> Total
```

### 一段话理解 InfoNCE(InfoNCE em um parágrafo)

Empregar N 个图像嵌入按行堆叠,再将 N 个文本嵌入按行堆叠――都做L2归结――计算`N x N`- Não .`S = I T^T / tau`, entre os `tau`É possível aprender temperatura. É o mesmo que é o caso de um elemento de curvatura.`argmax`沿对角线排列: 第 `i`O maior elemento do 行                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                         `i`列──对列对称地执行同样操作──总损失为两者的平均值──这是用八行代码实现的CLIP 损失──

### 温度重要性 (temperatura é importante)

温度(Temperatura)`tau`Controle a suavidade de temperatura`tau = 0.01`O nível de temperatura é muito alto, a temperatura é muito alta, a temperatura é muito baixa, a temperatura desaparece.`tau`Como um estudo de matemática, aqui também é exibido.

### 语言建模损失(perda de modelagem de linguagem)

O sistema de código através do meio de um meio de referência da informação é um sistema de dados que permite a informação de forma rápida e rápida.

### 组合损失 (combinação das perdas)

`total = contrastive + lm_weight * lm`, entre os `lm_weight`É um esquema de múltiplas tarefas, que é usado em CoCa e BLIP, mas o peso não é o mesmo; SigLIP só retém as perdas em relação às perdas, e substitui a softmax em sigmoide.

| 组件 | 损失面 | 影响对象 |
|-----------|--------------|---------|
| InfoNCE | 联合空间中的样本对排序 | 编码器 + 投影层 + 文本头 |
| LM | 以图像为条件的词元预测 | 编码器 + 投影层 + 解码器 |
| 组合 | 多任务 | 整个模型栈 |

### Por que 50 passos é suficiente para uma demonstração)

O material de simulação é composto por 200 imagens e descrições de dados aleatórios para amostras de composição. O volume é de 16, executando 50 passos de descida de gradiente aleatório.

```figure
ch-infonce-diagonal
```

## 动手实现(Construir)

`code/main.py`实现:

- `MultimodalModel`O sistema de codificação de dados é um sistema de codificação de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de
- `info_nce_loss(image_emb, text_emb, temperature)`O que é o problema?
- `lm_loss(logits, target_ids, padding_id)`O que é que eu quero dizer?
- `make_mock_corpus(seed, n_pairs)`Retorno: 200 para a determinação (imagem, descrição ID)
-                                                                                                                                                                                                                                                               

运行:

```bash
python3 code/main.py
```

输出: em relação às perdas`ln(16) = 2.77`降至2.4 左右;LM 损失从随机均基线 `ln(512) ≈ 6.24`降至约 4.7──两者降至证明梯度连接正确──真实模型会训练数百万步,但动态规律相同──

## 实际应用(Use It)

Os modelos a seguir adotam o mesmo esquema de perda:

- **CLIP（2021）。** Utilize apenas imagens em texto em relação à perda,                                                                                                                                                                                                                                                        
- **CoCa（2022）。**Em um modelo, a composição de imagens em texto em relação à perda e a descrição de imagens LM  perda, é o modelo de construção do curso.
- **BLIP（2022）和 BLIP-2。**Para a perda comparativa + LM                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                      
- **SigLIP（2023）。**Utilize sigmoid 样本对损失替代 InfoNCE; assume o mesmo efeito em relação à mesma, mas a forma da função é diferente.
- **LLaVA 系列。**两阶段训练:第一阶段为对齐(结 LM 上的余弦目标),第二阶段解 LM 并加入 LM 损失──第60课对应第一阶段,本课对应第二阶段──

## 测试(Tests)

`code/test_main.py`覆盖:

- Informações sobre a perda de imagens/texto em linha de texto
- Quando a matriz de similaridade é composta por grandes números positivos, a informação                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                            
- LM 损失正确屏蔽填充位置──
- 模型前向传播可无误地产生两项损失──
- 5 步训练循环降低组合损失──

运行测试:

```bash
python3 -m unittest code/test_main.py
```

## 练习(Exercícios)

1. Utilize SigLIP 风格的 sigmoid 样本对损失替换 InfoNCE,对模拟语料上的收情况──

2. 添加难负例挖掘(Hard-negative mining) 步骤: cada lote, entre os anteriores lote, escolher as mais difíceis amostras de não-contra-esquina para aumentar a entrada.

3. Em conjunto, em conjunto, adicione imagens em texto em conjunto.

4. O modelo de linguagem é substituído por um sequência de identificação de descrição de uma cadeia de Marco, que é uma matriz de transferência da cadeia em termos de imagem.

5. - Não .`lm_weight = 0`和 `lm_weight = 1` training the same model── comparar contra perda;LM 损失不应使排序目标退化──

## 关键术语(Condimentos-chave)

| 术语 | 含义 |
|------|---------------|
| 噪声对比估计（InfoNCE） | 在相似度矩阵上计算交叉熵 |
| 温度（Temperature） | 控制对比 softmax 尖锐程度的标量 |
| 难负例（Hard negative） | 让模型感到混淆的非对角线样本对，可用于采样 |
| 语言模型损失（LM loss） | 描述生成侧的标准下一词元交叉熵 |
| 联合嵌入空间（Joint embedding space） | 图像和文本向量投影后所在的共享空间 |

## 延伸阅读(Ler mais)

- CLIP 论文: original对比学习方案
- CoCa 论文: em um modelo combinado em relação ao aprendizado e à descrição de gerência.
- SigLIP 论文:sigmoid 样本对损失变体及其扩展性更好的原因──
