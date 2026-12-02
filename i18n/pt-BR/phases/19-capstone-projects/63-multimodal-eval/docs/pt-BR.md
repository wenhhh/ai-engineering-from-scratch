# 多模态评估 (Evaluar com mais de um modelo)

> O treinamento é apenas metade do ciclo, a outra metade é a medição. Este curso consiste em construir três tipos de avaliação a partir de componentes básicos: análise de descrição de imagem, com R@1、R@5、R@10  relatório; perguntas de visão, com relatório de precisão de correspondência completa; geração de descrição de imagem, com relatório BLEU-4.

**Type:** Build
**Languages:** Python
**Prerequisites:** 阶段 19 第 58–62 课（路线 E 基础：编码器、Transformer、投影、交叉注意力融合、预训练）
**Time:** ~90 分钟

## Objectivos de aprendizagem)

- Baseada na semelhança entre imagem e descrição de inserção, a matriz calcula Recall@K。
- Para ver as imagens, os problemas) mapeados para o modelo de resposta fixa, calcular a taxa de precisão (VQA)
- Não utiliza uma biblioteca externa, baseada em termos de gerado e de referência.
- Utilize o modelo de treinamento do 62o curso construção de conjunto de compostos, implementar todas as três avaliações.

## 问题(O problema)

 Perda de treinamento Quando o período de treinamento entra na plataforma, as pessoas facilmente declaram que um modelo multimodelo está concluído                                                                                                                                                                                                                                               

- **检索（Retrieval，R@1、R@5、R@10）。**Construir uma pesquisa descreve um conjunto de embutidos, em função da similaridade de restantes cordas, para a classificação de todas as imagens no grupo de avaliação, relatar se a imagem se encontra no primeiro 1、 primeiro 5、 primeiro 10 名── em função do mesmo processo de imagem em formato de texto.
- **视觉问答（Visual question answering，完全匹配）。**给定(图像,问题),模型输出答案词元──完全匹配对每一个样本只做二元判断:预测答案是否等于参考答案?再在评估集中取平均值──
- **描述生成（Captioning，BLEU-4）。**生成描述,计算对参考描述的几何平均值的 1 元到 4 元语法精确率,并施加简短惩罚──标准形式采用多参考(每张图像对应多条参考描述) ⋅

Cada indicador é uma pequena função. Esta aula é realizada com código, fazendo com que a matemática seja concretamente visível, o processo de avaliação também seja sempre controlado por você.

## 概念(O conceito)

```mermaid
flowchart TB
  Model[训练后的多模态模型] --> Embed[评估集上的联合嵌入]
  Embed --> Sim[相似度矩阵]
  Sim --> R1[R at 1]
  Sim --> R5[R at 5]
  Sim --> R10[R at 10]
  Model --> VQA[为每个问题预测答案词元]
  VQA --> EM[完全匹配准确率]
  Model --> Caps[生成的描述]
  Caps --> BLEU[与参考描述比较 BLEU-4]
```

### From相似度矩阵计算 Recall@K(Recall@K de uma matriz de semelhança)

Construir imagens e descrição entre as configurações `(N, N)`O recall@K é a proporção de coras de linha de linha de linha de linha de linha de linha de linha de linha de linha de linha de linha de linha de linha de linha de linha de linha de linha de linha de linha de linha de linha de linha de linha de linha de linha de linha de linha de linha de linha de linha de linha de linha de linha de linha de linha de linha de linha de linha de linha de linha de linha de linha de linha de linha de linha de linha de linha de linha de linha de linha de linha de linha de linha de linha de linha de linha de linha de linha de linha de linha de linha de linha de linha de linha de linha de linha de linha de linha de linha de linha de linha de linha de linha de linha de linha de linha de linha de linha de linha de linha de linha de linha de linha de linha de linha de linha de linha de linha de linha de linha de linha de linha de linha de linha de linha de linha de linha de linha de linha de linha de linha de linha de linha de linha de linha de linha de linha de linha de linha de linha de linha de linha de linha de linha de linha de linha de linha de linha de linha de linha de linha de linha de linha de linha de linha de linha de linha de linha de linha de linha de linha de linha de linha de linha de linha de linha de linha de linha de linha de linha de linha de linha de linha de linha de linha de linha de linha de linha de linha de linha de linha de linha de linha de linha de linha de linha de linha de linha de linha de linha de linha de linha de linha de linha de linha de linha de linha de linha de linha de linha de linha de linha de linha de linha de linha de linha de linha de linha de linha de linha de linha de linha de linha de linha de linha de linha de linha de linha de linha de linha de linha de linha de linha de linha de linha de linha de linha de linha de linha de linha de linha de linha de linha de linha de linha de linha de linha de linha de linha de linha de linha de linha de linha de linha de linha de linha de linha de linha de linha de linha de linha de linha de linha de linha de linha de linha de linha de linha de linha de linha de linha de linha de linha de linha de linha de linha de linha de linha de linha de linha de linha de linha de linha de linha de linha de linha de linha de linha de linha

### VQA 完全匹配(VQA exacta correspondência)

Para cada imagem, problema, resposta), codificar imagem, problema de inserção, através de um descifrador de combinação, e ler o seguinte:

### BLEU-4(BLEU-4)

```math
\text{BLEU-4} = \text{BP} \cdot \exp\big(\text{mean}(\log p_1, \log p_2, \log p_3, \log p_4)\big)
```

Entre eles,`p_n`Por correção de n 元语法精确率 (n) (()),`BP`Por um breve castigo:

```math
\text{BP} = \begin{cases} 1 & \text{if generated length} > \text{reference length} \\ \exp(1 - r/g) & \text{otherwise, where } r \text{ is reference length and } g \text{ is generated} \end{cases}
```

- Não, não.`p_n`Para o zero, é necessário um tratamento simplificado.

### 合成评估套件(Suite de avaliação sintética)

 Adoptação do mesmo modelo de linguagem em formato de semente, usando sementes de semente deixadas em memória construção de 50 conjuntos de avaliação de amostras.

- `pairs`:50 para uso em busca de imagens, identificação de descrição)
- `vqa`50 个(imagem, problema ID, resposta ID) 三元组。
- `caps`:50 个(图像,[referência descrição ID,...])条目,每张图像最多 3 条参考。

O conjunto é determinado pelo gerador, separado do material de treinamento, portanto, o indicador é baseado em dados nunca vistos no modelo.

| 指标 | 范围 | 随机基线（N=50） |
|--------|-------|------------------------|
| R@1 | 0 至 1 | 0.02 (1 / N) |
| R@5 | 0 至 1 | 0.10 |
| R@10 | 0 至 1 | 0.20 |
| VQA EM | 0 至 1 | 1 / vocab |
| BLEU-4 | 0 至 1 | 很小但不为零 |

No treino de 50 passos em dados sintéticos, não espere que o índice seja alto, mas espere que seja alto na linha de base, é exatamente o que é o conteúdo da demonstração.

```figure
ch-recall-window
```

## 动手实现(Construir)

`code/main.py`实现:

- `recall_at_k(sim_matrix, k)`Para dois sentidos de volta`[0, 1]`內浮点值──
- `vqa_exact_match(predictions, references)`: retorn `int`O valor médio dos resultados comparados:
- `bleu4(generated, references, smoothing=True)`O que é que eu quero dizer?
- `build_eval_suite(seed, n_samples, vocab_size, max_len)`O relatório foi elaborado em conformidade com o artigo 3.o, n.o 1, do Regulamento (CE) n.o 1069/2008.
- `evaluate(model, suite)`:运行全部三项指标并返回数值组成 `dict`- Não.
- 演示加载 第62 课刚初始化的多模态模型,先评估,再训练 50 步并重新评估,印前后指标──

运行:

```bash
python3 code/main.py
```

输出: 前后指标表显示检索从接近随机水平升升到反映模型学到的信号, VQA 超过随机水平, BLEU-4 também tem um aumento(合成结构足以升升4 元语法精确率) 

## 实际应用(Use It)

Cada indicador é directamente ligado à base de produção:

- **检索。**MS-COCO 5K val e Flickr30K são todos os mesmos R@K  problemas na mesma matriz de similaridade; ImageNet 零样本任务 também usa a mesma matriz (((cada classe 条提示词嵌入), mas relata que a top-1 分类准确率, isto é, R@1在类提示词上的.
- **VQA。**VQA v2、GQA、OK-VQA utilizam a mesma estrutura de correspondência completa (VQA v2 utilizou uma taxa de precisão mais baixa para substituir uma resposta única)
- **BLEU-4。**MS-COCO 描述生成、NoCaps、Flickr30K 描述生成均使用BLEU-4,以及 CIDEr 和 METEOR──增加 CIDEr 只需再添加一个函数──

Para o real base, substituir com o real carregador.`build_eval_suite`, conservação de funções.

## 测试(Tests)

`code/test_main.py`覆盖:

- recall@k em perfeita unidade de similaridade reproduz 1,0; quando k < N 时, em reproduzir reproduz 0,0 ⋅
- recall@k 遵守 `k <= N`- Não.
- O resultado é totalmente em consonância com o que foi publicado.
- 词表互不相交时,blue4 返回 0.0──
- VQA  Valor de correspondência total é igual a proporção de proporções de amostras em relação à sua proporção.
- constru_eval_suite  retornar número de esperados de amostra对、VQA 项和描述条目──

运行测试:

```bash
python3 -m unittest code/test_main.py
```

## 练习(Exercícios)

1. Em descrição de gerar indicadores, inscrever CIDEr──CIDEr para n 元语法 adoção de TF-IDF加权, recompensa grande quantidade de informação

2. ¢ realçar a taxa de precisão VQA: para cada problema há várias respostas pessoais, há uma taxa de precisão correspondente.`min(human_count / 3, 1)` This is a revisão VQA v2

3. 添加能防止 NaN `bleu4`变体, fazer o seu processamento空生成序列时不崩──

4. Em R@K 之外计算平均倒数排名(Medio de classificação recíproca,MRR) ――MRR é sensível à posição específica do mesmo em K 名 前;R@K 关注它是否进入前 K 名 ・・・

5. Durante o treino, seis pontos de verificação (n.o 0、10、20、30、40、50 步) para avaliar o modelo e traçar a curva de aprendizagem.

## 关键术语(Condimentos-chave)

| 术语 | 含义 |
|------|---------------|
| 前 K 项召回率（R@K） | 正确匹配进入前 K 个结果的查询所占比例 |
| 完全匹配（Exact match） | 最简单的 VQA 评分：预测答案等于参考答案 |
| BLEU-4 | 1 至 4 元语法精确率的几何均值，附带简短惩罚 |
| 多参考（Multi-reference） | 描述生成指标接受每张图像的多条参考描述 |
| 留出（Held-out） | 评估集使用与训练语料分离的种子采样 |

## 延伸阅读(Ler mais)

- VQA v2 论文: soft准确率公式和数据集统计──
- CIDEr 论文:TF-IDF 加权的 n 元语法描述生成指标──
- BLEU 原始论文(Papineni 等,2002):平滑变体──
- MS-COCO 描述生成评估脚本:标准参考实现──
