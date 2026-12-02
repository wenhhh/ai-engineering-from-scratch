# 公平性标准:群体、个体与反事实 (grupos, indivíduos, contrafactos)

> A equidade de grupo (incluindo a taxa de precisão da taxa de utilização da taxa de equidade da população, das oportunidades e das condições de igualdade de uso, das mesmas, das mesmas, das mesmas, das mesmas, das mesmas, das mesmas, das mesmas, das mesmas, das mesmas, das mesmas, das mesmas, das mesmas, das mesmas, das mesmas, das mesmas, das mesmas, das mesmas, das mesmas, das mesmas, das mesmas, das mesmas, das mesmas, das mesmas, das mesmas, das mesmas, das mesmas, das mesmas, das mesmas, das mesmas, das mesmas, das mesmas, das mesmas, das mesmas, das mesmas, das mesmas, das mesmas, das mesmas, das mesmas, das mesmas, das mesmas, das mesmas, das mesmas, das mesmas, das mesmas, das mesmas, das mesmas, das mesmas, das mesmas, das mesmas, das mesmas, das mesmas, das mesmas, das mesmas, das mesmas, das mesmas, das mesmas, das mesmas, das mesmas, das mesmas, das mesmas, das mesmas, das mesmas, das mesmas, das mesmas, das mesmas, das mesmas, das mesmas, das mesmas, das mesmas, das mesmas, das mesmas, das mesmas, das mesmas, das mesmas, das mesmas, das mesmas, das mesmas, das mesmas, das mesmas, das mesmas, das mesmas, das que são, das mesmas, das mesmas, das mesmas, das que são, das mesmas, das que são, das mesmas, das que são, das mesmas, das que são, das que são, das mesmas, das que são, das, das, das, das, das quais, das, das, das, que são, das, que são, das, que são, que são, das, que são, das, que são, que são, das, que são, que são, que são, que são, que são, das, que são, que são, que são, que são, que são, que são, que são, que são, que são, que são, que são, que são, que são, que são, que são, que são, que são, que são, que são, que são, que são, que são, que são, que são, que são, que são, que são, que são, que são, que são, que são, que são, que são, que são, que são, que são, que são, que são, que são

**Type:** Learn
**Languages:** Python, TypeScript (stdlib, three-criteria comparison)
**Prerequisites:** 阶段 18 · 20（偏差（bias））、阶段 02（经典机器学习（classical ML））
**Time:** ~60 分钟

## Objectivos de aprendizagem)

- 陈述三组公平性标准,即人口统计平均等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等
- Utilize Dwork 等人 Lipschitz de 2012 expressão de explicação de equidade pessoal.
- Explicar a equidade dos fatos e a sua dependência dos fatos e das consequências.
- Explicar o retrocesso ao facto e a questão de por que pode evitar a intervenção na propriedade protegida.

## 问题(O problema)

Seção 20 Discussion How to measure bias. Seção 21 Discussion How to define measurement should serve equity standards. Estes três tipos de padrões são estruturalmente diferentes: o modelo pode ser justo para o grupo, mas não para o indivíduo; também pode satisfazer a equidade contra os fatos, mas não satisfazer a equidade do grupo.

## 核心概念 (O conceito)

### 群体公平性 (Justiça em grupo)

- **人口统计均等（Demographic Parity）。**Para todos os grupos, P  Y = 1  A = P  Y = 1  A = a') 
- **均等化机会（Equalized Odds）。**P(Y=1\Y*=y, A=a) = P(Y=1\Y*=y, A=a')  Rate real de cada grupo  TPR) e false positividade  FPR) 
- **条件使用准确率相等（Conditional Use Accuracy Equality）。**P(Y*=y ̊ Y=y, A=a) = P(Y*=y ̊ Y=y, A=a') ̊

Não é possível que o resultado seja diferente. Chouldechova, Kleinberg-Mullainathan-Raghavan, 2017, observou:

### 个体公平性 (Justiça individual)

Dwork  et al. em 2012 propôs: para uma tarefa específica de comparação de medida d, se existisse um Lipschitz 常数 L, fazer a decisão de mapeamento f 满足  f (x) - f (x')

Esta exigência é de definir primeiro o que é política, e não estatística.

### Contradição de facto

Kusner  et al. apresentaram em 2017: sob o modelo de consequências do corpo geral, se o fato contrário mudar as características sensíveis do indivíduo, a decisão permanecer imutável, então a decisão é justa contra o fato.

Esta necessidade de causa tem para um desenho inédito (Causal DAG)  A escolha do DAG pertence à construção de decisões; a racionalidade da afirmação de equidade de fato depende da ratificação do DAG.

### CF 与准确率的取舍 (O trade-off CF-versus-precision)

Os resultados teóricos do NeurIPS 2024 mostram que existe uma interseção entre a imparcialidade contra os fatos e a precisibilidade da previsão. Uma maneira não relacionada ao modelo pode transformar o melhor, mas não justo, o pré-determinante em um pré-determinante CF, e controlará a taxa de precisão na sua faixa de limites.

### Retrospectiva de contradições

ArXiv:2401.13935(2024年1月)  Tradição antifactos exige intervenção de atributos sensíveis, por exemplo Se esta pessoa é de outro sexo, a decisão mudará? Isso é um problema legal:

O regresso contra o fato irá raciocinar a direção inversa: não interferir com a propriedade, mas perguntar qual combinação das características reais do indivíduo produzirá resultados contra o fato.

### 哲学层面的协调 (Riconciliação filosófica)

Os Blogposts ICLR 2024 propõem, no caso de um quadro de causas já existentes, que satisfazer os indicadores de equidade de certos grupos significa satisfazer a equidade de fato.

Isto não elimina a teoria da impossível: a taxa de ocorrência básica é diferente, ainda impede que todos os padrões de equidade de grupos sejam simultaneamente satisfeitos. Mas mostra que os grupos parecem em contraposição entre os indivíduos/factos, em parte por não ter um modelo de causa claro.

### Em posição no 18o estágio, onde isto se encaixa na fase 18.

No capítulo 20 discussão da medição de diferença, no capítulo 21 discussão da definição de equidade, no capítulo 22 discussão da privacidade, especificamente em relação à diferença de privacidade, no capítulo 23 discussão da água, estes cursos relacionados com a distribuição, completam o capítulo 711 e os artigos relacionados com a fraude.

```figure
an-fairness-trilemma
```

## 动手使用(Use It)

`code/main.py`Construir um conjunto de dados de brinquedos de tipo II que contenha atributos sensíveis e que contenha taxas de ocorrência diferentes em cada grupo. Observar como os três podem dar diferentes conclusões sobre os indicadores de média demográfica, e reobservar o custo que isso traz para os outros dois indicadores.

## 交付成果(Enviá-lo)

本课产 出 `outputs/skill-fairness-criterion.md` Uma declaração ou política de equidade determinada, que reconheça os padrões que a declaração afirma, julga se o modelo pode satisfazer os restantes padrões, e indica que a declaração depende dos fatores DAG 

## 练习(Exercícios)

1. 运行 `code/main.py` Reporte de três indicadores de grupos em dados padrão, aplicados à reintegração da média demográfica, novamente relatado resultados

2. Utilize não-sensíveis características L2  distância, realização Dwork  et cetera de 2012 Indicador de Equidade Pessoal.

3. 阅读 Kusner 等人 2017论文──为简历评分构建一个包含两个特征的简单因果DAG,并指出它含有的反事实公平性条件──

4. O artigo 204, n.o 1, do Tratado de Maastricht, que estabelece a "condição de um Estado-Membro" para a aplicação da legislação nacional, foi publicado em 31 de janeiro de 2014.

5. A coordenação do ICLR 2024 considera que a equidade coletiva e a equidade antitécnica são aspectos diferentes da mesma estrutura.`code/main.py`Os três critérios são dois, que explicam quais hipóteses de consequência as farão iguais.

## 关键术语(Condimentos-chave)

| 术语 | 常见说法 | 实际含义 |
|------|-----------------|------------------------|
| 人口统计均等（Demographic Parity） | “比率相等” | 各群体的 P(Y=1 | A=a) 相等 |
| 均等化机会（Equalized Odds） | “TPR/FPR 相等” | 各群体的真正率和假正率相等 |
| 条件使用准确率（Conditional Use Accuracy） | “PPV/NPV 相等” | 各群体的预测值相等 |
| 个体公平性（Individual Fairness） | “Lipschitz 条件” | 相似个体得到相似决策 |
| 反事实公平性（Counterfactual Fairness） | “因果改变不变性” | 反事实地改变属性后，决策不变 |
| 回溯反事实（Backtracking Counterfactual） | “通过实际特征解释” | 从结果向后推理反事实，而不是从属性向前推理 |
| 不可能性定理（Impossibility Theorem） | “三者冲突” | Chouldechova／KMR 2017：基础发生率不相等时，群体标准无法兼得 |

## 延伸阅读(Ler mais)

- [Dwork 等 —《通过知情实现公平》（arXiv:1104.3913）](https://arxiv.org/abs/1104.3913) 个体公平性
- [Kusner、Loftus、Russell、Silva —《反事实公平性》（arXiv:1703.06856）](https://arxiv.org/abs/1703.06856) Antidetectoria
- [Chouldechova —《存在差别影响时的公平预测》（arXiv:1703.00056）](https://arxiv.org/abs/1703.00056) Não é possível
- [回溯反事实（arXiv:2401.13935）](https://arxiv.org/abs/2401.13935) 处理受保护属性干预的新范式
