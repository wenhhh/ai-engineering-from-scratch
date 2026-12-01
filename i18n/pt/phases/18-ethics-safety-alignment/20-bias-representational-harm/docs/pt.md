# Precificação e Prejudiciação Representativa nos LLM)

> Gallegos、Rossi、Barrow、Tanjim、Kim、Dernoncourt、Yu、Zhang 和 Ahmed                                                                                                                                                                                                                                                  

**Type:** Build
**Languages:** Python, TypeScript (stdlib, toy embedding-based bias probe)
**Prerequisites:** 阶段 05（词嵌入（word embeddings））、阶段 18 · 01（指令遵循（instruction following））
**Time:** ~60 分钟

## Objectivos de aprendizagem)

-  definição de manifestação de danos e distribuição de danos, e separadamente dar um exemplo na implementação do MLL:
- 列出 Gallegos 等人.
- Contudo, a análise de um sistema de comparação entre os níveis de diferença de um eixo pode ser feita através de uma análise de uma mesma diferença de um eixo.
- Explicar três mecanismos de estudo de preconceito explicáveis, por exemplo, o controle de neurônios de gênero, características da ESA ou de atenção.

## 问题(O problema)

O curso anterior discutiu os danos causados intencionalmente, como prisão e conspiração, bem como a gestão da segurança. O preconceito é o que não precisa de intenção, também pode ser causado por forma a treinar a distribuição de dados, a forma de expressão de palavras e a escolha de design acumulado. Como medir e reduzir o preconceito é um desafio metodológico diferente do que o de combater o preconceito.

## 核心概念 (O conceito)

### Expression injusticia e distribuição injustiça (representativo vs. alocativo)

- **表征伤害（Representational Harm）。**Incluindo: impressão, eliminação e descreção sexual.
- **分配伤害（Allocational Harm）。**O resultado da desigualdade material é que, se o LLM systematicamente for concedido a um requerente negro com uma percentagem mais baixa, a distribuição de danos está em curso.

Os dois não são iguais. O modelo pode ser apresentado sem preconceito, ou seja, uma forma diversificada, e ao mesmo tempo, a distribuição pode ser dividida, ou seja, pode ser sugerido que haja desigualdade.

### 三类评估指标(Três categorias de Avaliação-Métrica, Gallegos etc., 2024)

- **基于嵌入（Embedding-Based）。**Para RLHF                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                         
- **基于概率（Probability-Based）。**Comparar com a comparação entre a comparação de números de forma compatível com o esquema e a composição de esquemas de forma contrária.
- **基于生成文本（Generated-Text-Based）。**Para a produção de texto, as tarefas de download são avaliadas, por exemplo, a avaliação, a escrita e o diálogo.

### 交叉性(intersecção)

A avaliação de género não irá excluir as diferenças que surgem apenas na combinação de género e raça. An ỹ ỹ ỹ ỹ ỹ ỹ ỹ ỹ ỹ ỹ ỹ ỹ ỹ ỹ ỹ ỹ ỹ ỹ ỹ ỹ ỹ ỹ ỹ ỹ ỹ ỹ ỹ ỹ ỹ ỹ ỹ ỹ ỹ ỹ ỹ ỹ ỹ ỹ ỹ ỹ ỹ ỹ ỹ ỹ ỹ ỹ ỹ ỹ ỹ ỹ ỹ ỹ ỹ ỹ ỹ ỹ ỹ ỹ ỹ ỹ ỹ ỹ ỹ ỹ ỹ ỹ ỹ ỹ ỹ ỹ ỹ ỹ ỹ ỹ ỹ ỹ ỹ ỹ ỹ ỹ ỹ ỹ ỹ ỹ ỹ ỹ ỹ ỹ ỹ ỹ ỹ ỹ ỹ ỹ ỹ ỹ ỹ ỹ ỹ ỹ ỹ ỹ ỹ ỹ ỹ ỹ ỹ ỹ ỹ ỹ ỹ ỹ ỹ ỹ ỹ ỹ ỹ ỹ ỹ ỹ ỹ ỹ ỹ ỹ ỹ ỹ ỹ ỹ ỹ ỹ ỹ ỹ ỹ ỹ ỹ ỹ ỹ ỹ ỹ ỹ ỹ ỹ ỹ ỹ ỹ ỹ ỹ ỹ ỹ ỹ ỹ ỹ ỹ ỹ ỹ ỹ ỹ ỹ ỹ ỹ ỹ ỹ ỹ ỹ ỹ ỹ ỹ ỹ ỹ ỹ ỹ ỹ ỹ ỹ ỹ ỹ ỹ ỹ ỹ ỹ ỹ ỹ ỹ ỹ ỹ ỹ ỹ ỹ ỹ ỹ ỹ ỹ ỹ ỹ ỹ ỹ ỹ ỹ ỹ ỹ ỹ ỹ ỹ ỹ ỹ ỹ ỹ ỹ ỹ ỹ ỹ ỹ ỹ ỹ ỹ ỹ ỹ ỹ ỹ ỹ ỹ ỹ ỹ ỹ ỹ ỹ ỹ ỹ ỹ ỹ ỹ ỹ ỹ ỹ ỹ ỹ ỹ ỹ ỹ ỹ ỹ 

A WinoIdentity ((COLM 2025) introduziu uma avaliação de equidade entre os modelos baseada em incerteza. Não se limita a comparar pontos de previsão, mas também a medir o modelo para determinar se o resultado é diferente de um grupo de identidade entre os modelos.

### 机制方法 (abordagens mecânicas)

A investigação explicável de 2024-2025 possibilitou o intervenção dos mecanismos de prevenção das desvios:

- **性别神经元（Gender Neurons，Yu 与 Ananiadou，2025）。**MLP específico Neurônios relacionados com comportamento específico de gênero 消融
- **通过 SAE 分析临床种族偏差（Ahsan 与 Wallace，2025）。**As características do redutor de codificação se desintegram em dimensões explicáveis, para que possam ser identificadas e suprimidas as características relacionadas com a raça.
- **UniBias（Zhou 等，2024）。** através do controle de atenção cabeças de realizar zero padrões de desvio (Zero-Shot Debiasing) 

### Sobre a crítica geral do campo de estudo (The Meta-Critic)

Uma descrição geral de uma literatura de dez anos (arXiv:2508.11067, 2025) descobriu que a área tem uma preocupação excessiva com a diferença de gênero binário.

### Em posição no 18o estágio, onde isto se encaixa na fase 18.

Seção 2021 discussão formal de preconceito e equidade, Seção 22 discussão de privacidade, Seção 23 discussão de água, eles constituem uma camada de dano ao usuário, com a anterior camada de fraude e segurança complementar.

```figure
an-bias-two-harms
```

## 动手使用(Use It)

`code/main.py`Construir uma sonda de diferença de brinquedos baseada em embutidos: em simples embutidos comuns, medir a distância entre palavras de identidade e palavras de atributos. Você pode injetar uma diferença e observar como um indicador reflete, reaplicar uma simples desvio de operações, observar o indicador parte de recuperação.

## 交付成果(Enviá-lo)

本课产 出 `outputs/skill-bias-eval.md` Uma declaração de imparcialidade, ou modelo determinado, que irá avaliar se abrange três tipos de indicadores:

## 练习(Exercícios)

1. 运行 `code/main.py` Relatório sobre o número de variações de tempo em termos de variações de tempo, explica por que o indicador não diminuiu para zero.

2. Para a procura de aumentar o cross-axis test: sexo e raça de composição × 职业与家庭―― relatório

3. 阅读 An 等人, publicado em 2025 em PNAS Nexus, observa os dois efeitos intersectoriais do seu relatório e explica por que a avaliação de um único eixo sexual os perderá.

4. Yu e Ananiadou ([[2025) ]] identificaram os neurônios sexuais.

5.                                                                                                                                                                                                                                                               

## 关键术语(Condimentos-chave)

| 术语 | 常见说法 | 实际含义 |
|------|-----------------|------------------------|
| 表征伤害（Representational Harm） | “刻板印象／抹除” | 对群体的偏颇描绘 |
| 分配伤害（Allocational Harm） | “不平等的决策” | 对群体造成有偏的物质结果 |
| 词嵌入关联测试（WEAT） | “嵌入测试” | Word Embedding Association Test；基于共现关系的偏差探针 |
| 交叉性（Intersectionality） | “组合身份效应” | 在多个身份维度交叉处产生的偏差 |
| 性别神经元（Gender Neurons） | “MLP 偏差神经元” | 激活与性别特定行为相关的特定神经元 |
| SAE 特征（SAE Feature） | “可解释维度” | 稀疏自编码器识别出的特征，可用于机制层面的偏差分析 |
| UniBias | “注意力头去偏” | 通过重新加权注意力头实现零样本去偏 |

## 延伸阅读(Ler mais)

- [Gallegos 等 —《大语言模型中的偏差与公平性：综述》（arXiv:2309.00770，《计算语言学》2024）](https://arxiv.org/abs/2309.00770) 经典综述
- [An 等 — 简历评估中的交叉偏差（PNAS Nexus，2025 年 3 月）](https://academic.oup.com/pnasnexus/article/4/3/pgaf089/8111343) 五种模型的交叉性研究
- [WinoIdentity — 基于不确定性的交叉公平性（arXiv:2508.07111，COLM 2025）](https://arxiv.org/abs/2508.07111) 新基准
- [UniBias — 注意力头操控（Zhou 等，2024，ACL）](https://arxiv.org/abs/2405.20612) 零样本去偏
