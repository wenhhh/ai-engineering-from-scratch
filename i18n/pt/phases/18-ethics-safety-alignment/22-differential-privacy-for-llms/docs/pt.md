# Grande linguagem modelo de diferença de privacidade (Defensivo de privacidade para LLM)

> DP-SGD  ainda é método padrão: injectar ruído em uma atualização de gradiente, fornecer um sucesso formalizado (epsilon, delta) garante. É bastante grande no cálculo, na memória e na utilização; o parâmetro de alta eficiência da diferença de privacidade micro, ou seja, LoRA + DP-SGD, é uma configuração comum em 2025  ACM 2025)  dois tipos de evidências parecem contraditórias: baseadas em especulações de membros baseadas em Pinheiro, Duan, etc.

**Type:** Build
**Languages:** Python, TypeScript (stdlib, DP-SGD noise-injection and ε-δ accountant demonstration)
**Prerequisites:** 阶段 01 · 09（信息论（information theory））、阶段 10 · 01（大模型训练（large-model training））
**Time:** ~60 分钟

## Objectivos de aprendizagem)

- 定义 (epsilon, delta) -差分隐私,并陈述 DP-SGD 的操作步骤──
- Explicação de 20242025 anos de evidências contradictorias:
- Explicar PMixED, bem como por que a previsão de privacidade pode substituir o treinamento DP.
- Explicação através de LLM Contr reversos diferenciação de privacidade Ataques

## 问题(O problema)

LLM 会记忆数据──Carlini 等人 2021 anos mostrou que o modelo de produção de linguagem pode ser baseado em um pedido de texto de treinamento por letra. Diferença de privacidade.

## 核心概念 (O conceito)

### (ε, δ) -差分隐私 (privalidade diferencial)

Se para qualquer um dos dois conjuntos de dados de uma única amostra, bem como qualquer evento $S$, como algoritmos$M$均满足下式,则称其为 $(\varepsilon, \delta)$- DP:

```math
P(M(D) \in S) \le e^{\varepsilon} \cdot P(M(D') \in S) + \delta.
```

Sua significação é: a distribuição de saída é suficientemente próxima, a proximidade é feita por ε 参数化, portanto, eliminando a probabilidade como a exceção de δ, não é possível deduzir de forma confiável qualquer contribuição individual.

### DP-SGD

Abadi  et al. em 2016 propuseram padrões:
1. 采样一个小批次 (Miní-Batch)
2. 計算逐样本梯度 (Gradientes por exemplo)
3. Cortar a gradiência de cada amostra para o valor C.
4. Para a graduação de corte e a redução de diferença,$\sigma \cdot C$O ruído é alto.
5. Utilize com ruído e actualizar os parâmetros.

Costos de privacidade por contabilista de privacidade (Moments Accountant) Tracking, por exemplo Roccounting Accountant) Rényi DP 记账器. LLM 文献中报告的 ε 值随着威胁模型、数据敏感性和效用目标明显变化; não há universalidade安全的默认 ε. Alguns exemplos públicos de cenários de treinamento de LLM 大致采用 ε ≈ 110, mas estes são apenas exemplos, não são recomendações de默认更低.

### LoRA + DP-SGD

Para a execução completa do modelo de vanguarda, o custo do DP-SGD é difícil de suportar. LoRA (Hu 等,2022) vai limitar a taxa de atualização em adaptadores pequenos, reduzindo assim a demanda de armazenamento de cada escala de amostra. LoRA + DP-SGD é a configuração habitual de 2025.

### 20242025 年の証拠矛盾 (O conflito entre 2024 e 2025)

两条证据路线 é:

- **金丝雀 MIA（Canary MIA，Duan 等，2024）。**Para o treinamento de dados inserir em padrões únicos, os membros da medição sugerem que os atacantes podem reconhecê-los.
- **训练数据提取（Training-Data Extraction，Carlini，2021；Nasr 等，2025）。**Usando o modelo de sugestão, a medida pode ser feita de forma gradual.

Explicação de 3 de março de 2025 ((arXiv:2503.06808) aponta que as duas medidas são diferentes. MIA                                                                                                                                                                                                                                                                                                                                                                                                                                                                                               

O novo design da linha de linha de linha de linha de linha de linha de linha de linha de linha de linha de linha de linha de linha de linha de linha de linha de linha de linha de linha de linha de linha de linha de linha de linha de linha de linha de linha de linha de linha de linha de linha de linha de linha de linha de linha de linha de linha de linha de linha de linha de linha de linha de linha de linha de linha de linha de linha de linha de linha de linha de linha de linha de linha de linha de linha de linha de linha de linha de linha de linha de linha de linha de linha de linha de linha de linha de linha de linha de linha de linha de linha de linha de linha de linha de linha de linha de linha de linha de linha de linha de linha de linha de linha de linha de linha de linha de linha de linha de linha de linha de linha de linha de linha de linha de linha de linha de linha de linha de linha de linha de linha de linha de linha de linha de linha de linha de linha de linha de linha de linha de linha de linha de linha de linha de linha de linha de linha de linha de linha de linha de linha de linha de linha de linha de linha de linha de linha de linha de linha de linha de linha de linha de linha de linha de linha de linha de linha de linha de linha de linha de linha de linha de linha de linha de linha de linha de linha de linha de linha de linha de linha de linha de linha de linha de linha de linha de linha de linha de linha de linha de linha de linha de linha de linha de linha de linha de linha de linha de linha de linha de linha de linha de linha de linha de linha de linha de linha de linha de linha de linha de linha de linha de linha de linha de linha de linha de linha de linha de linha de linha de linha de linha de linha de linha de linha de linha de linha de linha de linha de linha de linha de linha de linha de linha de linha de linha de linha de linha de linha de linha de linha de linha de linha de linha de linha de linha de linha de linha de linha de linha de linha de linha de linha de linha de linha de linha de linha de linha de linha de linha de linha de linha de linha de linha de linha de linha de linha de linha de linha de linha de linha de linha de linha de linha de linha de linha de linha de linha de linha de linha de linha de linha de linha de

### DP 训练的替代方案 (alternativas à formação em DP)

- **PMixED（arXiv:2403.15638）。**Em sua análise, a previsão de privacidade é feita através de uma mistura de especialistas; cada especialista vê apenas uma parte dos dados do treinamento, juntando-se ao ruído para realizar o DP.
- **DP 合成数据生成（DP Synthetic Data Generation，Google Research，2024）。**Primeiro, com DP-SGD, para realizar LoRA, reaproveitar dados sintetizados, finalmente, com o treinamento de dados sintetizados.

Ambos evitaram o custo de utilização do treinamento completo de DP, mas adotaram modelos de ameaça diferentes.

### 通過LLM 反逆转差分隐私(Reversão diferencial da privacidade através do LLM Feedback)

Este é um novo ataque de 2025: o número de dados de confiança do modelo de treinamento DP será usado como interfaz de consulta, para re-identificar indivíduos. Mesmo que o resultado não seja divulgado, a distribuição de dados também poderá ser divulgada.

 modo de defesa é: não exposição de confiança, ou de fazer uma intercepção ou quantificação antes da exposição.

### Em posição no 18o estágio, onde isto se encaixa na fase 18.

Seção 2021 discussão de preconceito e equidade, Seção 22 discussão de privacidade, Seção 23 discussão de gestão de fontes de dados a nível de supervisão, Seção 27 discussão de gestão de fontes de dados a nível de supervisão, Seção 23 discussão de privacidade, Seção 23 discussão de privacidade, Seção 23 discussão de privacidade, Seção 23 discussão de privacidade, Seção 23 discussão de privacidade, Seção 23 discussão de privacidade, Seção 23 discussão de privacidade, Seção 23 discussão de privacidade, Seção 23 discussão de privacidade, Seção 23 discussão de privacidade, Seção 23 discussão de privacidade, Seção de privacidade, Seção de privacidade, Seção de privacidade, Seção de privacidade, Seção de privacidade, Seção de privacidade, Seção de privacidade, Seção de privacidade, Seção de privacidade, Seção, Seção de privacidade, Seção, Seção de privacidade, Seção, Seção, Seção, Seção, Seção, etc.

```figure
an-dp-clip-noise
```

## 动手使用(Use It)

`code/main.py`Em jogo de segunda classe em um conjunto de dados em que se simula DP-SGD. Você pode analisar o número de ruído multiplicado σ e cortar o número de fânulas C, acompanhar (ε, δ)  orçamento e taxa de precisão.

## 交付成果(Enviá-lo)

本课产 出 `outputs/skill-dp-audit.md` A declaração DP da DP da deposição do modelo de linguagem, que irá auditá-lo (ε, δ) valores numéricos, avaliar o processo de avaliação do MIA, bem como se avaliou o caminho de ataque da exposição à confiança.

## 练习(Exercícios)

1. 运行 `code/main.py`Esboço$\sigma \in \lbrace 0.5, 1.0, 2.0 \rbrace$, relatório (ε, δ) e a taxa de exacção, e aponta a sua utilidade em qualquer ponto de desaceleração.

2. 实现金丝雀样本插入和对数损失测试――测量 $\sigma = 1.0$时,DP-SGD 前后的检出率──

3. 阅读Nasr 等人 2025 sobre o estudo sobre a extração de dados de treinamento.

4. Utilize PMixED ((arXiv:2403.15638) Design a uma implementação totalmente em execução em tempo de análise.

5. 概述 através de LLM 反逆转 DP的攻击――design a restricting confidence percentage leakage's contra-ataque,并估算其部署成本――

## 关键术语(Condimentos-chave)

| 术语 | 常见说法 | 实际含义 |
|------|-----------------|------------------------|
| DP | “(ε, δ)-差分隐私” | 形式化隐私：相邻数据集发生变化时，输出分布仍接近 |
| DP-SGD | “注入噪声的 SGD” | 梯度裁剪加高斯噪声，是标准 DP 训练方法 |
| LoRA + DP-SGD | “高效隐私微调” | 对低秩适配器执行 DP-SGD，是 2025 年的标准配置 |
| 成员推断攻击（MIA） | “成员推断” | 判断某个样本是否出现在训练数据中的攻击 |
| 金丝雀样本（Canary） | “插入的水印样本” | 用于测量 DP 泄露的独特训练样本 |
| PMixED | “隐私推理混合方案” | 通过下一词元分布上的混合专家实现推理时 DP |
| DP 逆转（DP Reversal） | “置信度泄露攻击” | 将模型置信度作为查询接口进行重新识别的攻击 |

## 延伸阅读(Ler mais)

- [Abadi 等 — DP-SGD（arXiv:1607.00133）](https://arxiv.org/abs/1607.00133) 标准 DP 训练算法
- [Carlini 等 —《提取训练数据》（arXiv:2012.07805）](https://arxiv.org/abs/2012.07805) 经典提取论文
- [Duan 等 — LLM 上的金丝雀 MIA（arXiv:2402.07841，2024）](https://arxiv.org/abs/2402.07841) Success Limited of MIA
- [Kowalczyk 等 — 审计 LLM 的 DP（arXiv:2503.06808，2025 年 3 月）](https://arxiv.org/abs/2503.06808) 解释证据矛盾
- [PMixED（arXiv:2403.15638）](https://arxiv.org/abs/2403.15638) 推理时隐私预测
