# 模型卡、系统卡与数据集卡(Modelo, Sistema e Cartões de Dados)

> O formato de três tipos de arquivos constitui um sistema de transparência de IA. Os modelos de cartões de modelo, Mitchell, etc., em 2019, são equivalentes a etiquetas nutricionais do modelo, contendo dados de treinamento, análise quantitativa, análise e análise ética. Os modelos de Hugging Face, em 2023, registraram apenas 0,3% dos dados de avaliação ética. Os modelos de modelos de modelos de modelos de modelos de modelos de modelos de modelos de modelos de modelos de modelos de modelos de modelos de modelos de modelos de modelos de modelos de modelos de modelos de modelos de modelos de modelos de modelos de modelos de modelos de modelos de modelos de modelos de modelos de modelos de modelos de modelos de modelos de modelos de modelos de modelos de modelos de modelos de modelos de modelos de modelos de modelos de modelos de modelos de modelos de modelos de modelos de modelos de modelos de modelos de modelos de modelos de modelos de modelos de modelos de modelos de modelos de modelos de modelos de modelos de modelos de modelos de modelos de modelos de modelos de modelos de modelos de modelos de modelos de modelos de modelos de modelos de modelos de modelos de modelos de modelos de modelos de modelos de modelos de modelos de modelos de modelos de modelos de modelos de modelos de modelos de modelos de modelos de modelos de modelos de modelos de modelos de modelos de modelos de modelos de modelos de modelos de modelos de modelos de modelos de modelos de modelos de modelos de modelos de modelos de modelos de modelos de modelos de modelos de modelos de modelos de modelos de modelos de modelos de modelos de modelos de modelos de modelos de modelos de modelos de modelos de modelos de modelos de modelos de modelos de modelos de modelos de modelos de modelos de modelos de modelos de modelos de modelos de modelos de modelos de modelos de modelos de modelos de modelos de modelos de modelos de modelos de modelos de modelos de modelos de modelos de modelos de modelos de modelos de modelos de modelos de modelos de modelos de modelos de modelos de modelos de modelos de modelos de modelos de modelos de modelos de modelos de modelos de modelos de modelos de modelos de modelos de modelos de modelos de modelos de modelos de modelos de modelos de modelos de modelos de modelos de modelos de modelos de modelos de modelos de modelos de modelos de modelos de modelos de modelos de modelos de modelos de modelos de modelos de modelos de modelos de modelos de modelos de modelos de modelos de modelos de modelos de modelos de modelos de modelos de modelos de modelos de modelos de modelos de modelos de modelos de modelos de modelos de modelos de modelos de modelos de modelos de modelos de

**Type:** Build
**Languages:** Python, TypeScript (stdlib, model-card + datasheet + system-card generator)
**Prerequisites:** 阶段 18 · 18（安全框架（safety frameworks））、阶段 18 · 24（监管（regulatory））
**Time:** ~60 分钟

## Objectivos de aprendizagem)

- Explicar o modelo original de Mitchell 等人 em 2019 e o conjunto de dados de Gebru 等人 em 2018.
- Explicar os níveis de observação e de observação.
- Explicar o âmbito de aplicação do sistema e sua finalidade.
- 陈述三项 20242025年发展: produção automática, prova de validação e relatório de sustentabilidade

## 问题(O problema)

监管框架 (~ 24 课) 及实验室安全政策 (~ 18 课) 均要求提供文件── dos documentos formatados de modelos orientados para modelos, desenvolvimento para instruções de conjuntos de dados orientados para dados, re-desenvolvimento para sistemas orientados para sistemas orientados para sistemas orientados para dados.

## 核心概念 (O conceito)

### 模型卡(Model Cards,Mitchell etc., 2019)

Incluem as seguintes partes:
- Modelo detalhe:
- 预期用途。
- Factor, ou seja, avaliação de características ou fatores ambientais relacionados com a população.
- Indicação:
-  avaliação de dados 
- - Não.
- 定量分析, de acordo com os fatores relacionados
- 伦理考量.
- Atenção e recomendações:

采用问题:Oreamuno 等人 2023 模型卡对 Hugging Face 模型卡的审计发现, apenas 0,3% 记录了伦理考量──

### Número de dados de dados (Gebruário, 2018)

Ele leva a lista de componentes eletrônicos, incluindo as seguintes partes:
- 动机,即为什么创建这个数据集──
- 组成,即其中包含什么──
- 收集流程,即如何汇集数据──
- - Marca, como se usa.
- Utilidade, incluindo uso previsto, uso proibido e risco.
- - Não.
- - Não.

O artigo foi publicado em 2021 no CACM.

### "Cartas de dados, Pushkarna etc, Google, 2022)

Adotou detalhes de camadas moduladas, com três camadas de observação:
- **远观层（Telescopic）。**面向非专家的高层概述──
- **中观层（Periscopic）。**面向机器学习实践者中层总览──
- **微观层（Microscopic）。**面向审计员详细特征级文档──

O seu marco de limites significa: diferentes leitores extraem diferentes informações do mesmo arquivo.

### 系统卡(Cartas do sistema)

范围是端到端 AI 系统, incluindo modelos, ferramentas de segurança e implementação 下文── normalmente contém:
- Capacidade de segurança.
- 提示词注入防护──
- Número de dados de exame de dados
- A declaração de valores humanos é a mesma que a declaração de valores humanos.
- O que é que se passa?

相关工作包括 Sidhpurwala 2024 年及 Meta 的系统级透明度研究──信任蓝图(arXiv:2509.20394) 将系统卡形式化,作为模型卡在部署层的补充──

### 20242025                                                                                                                                                                                                                                                             

- **CardGen（Liu 等，2024）。** através de LLM Automatic Generating Model Card; em Mitchell 2019                                                                                                                                                                                                                                                       
- **下载量相关性（Download Correlation，Liang 等，2024）。**O aumento da taxa de descarga de HF em 29% é relacionado à adoção de pressão de hoje também vem do mercado, não apenas da regulamentação.
- **Laminator（Duddu 等，2024）。**通过硬件可信执行环境 (TEE) ou signo de cifrado fornecer prova de validação, para que o modelo card possa levar provas de declaração, e não apenas declaração em si mesma.
- **可持续性（Sustainability，Jouneaux 等，2025 年 7 月）。** aumentar o consumo de carbono, água e energia em cálculo, e aparecerem normas ISO 
- **监管卡片（Regulatory Cards）。**O artigo 24o do Regulamento (CE) n.o 1083/2006 do Conselho, de 15 de dezembro de 2006, que estabelece as regras de aplicação do Regulamento (CE) n.o 1083/2006 do Conselho, de 15 de dezembro de 2006, relativo à aplicação do Regulamento (CE) n.o 1083/2006 do Conselho, de 15 de dezembro de 2006, relativo à aplicação do Regulamento (CE) n.o 1083/2006 do Conselho, de 15 de dezembro de 2006, relativo à aplicação do Regulamento (CE) n.o 1083/2006 do Conselho, de 15 de dezembro de 2008, relativo à aplicação do Regulamento (CE) n.o 1083/2006 do Conselho, de 15 de dezembro de 2008, relativo à aplicação do Regulamento (CE) n.o 1083/2006 do Conselho, de 15 de dezembro de 2008, que estabelece as regras relativas à aplicação do Regulamento (CE) n.o 1083/2006 do Conselho, de 15 de 15 de março de 2009, que estabelece as regras relativas à aplicação do Regulamento (CE) n.o 1083/2006 do Conselho, de 15 de 15 de 10 de março de 10 de março de

### Em posição no 18o estágio, onde isto se encaixa na fase 18.

Seção 2425 课讨论监管与CVE层,第26 课讨论文档层. 第27 课讨论训练数据管理,这是数据集说明书的上游. 第28 课讨论研究生态,卡片所引用的评估由此生态产生的评估.

```figure
an-card-scopes
```

## 动手使用(Use It)

`code/main.py`Para a distribuição de brinquedos, gerar o mínimo de modelos de cartão, ensaios de dados e cartões de sistema.

## 交付成果(Enviá-lo)

本课产 出 `outputs/skill-card-audit.md` um modelo determinado, um conjunto de dados ou um sistema de dados, que irá avaliar a situação da cobertura do capítulo, se o valor numérico é dividido, bem como se existe uma prova de validação.

## 练习(Exercícios)

1. 运行 `code/main.py` Revisar os cartões gerados, indicar que o conteúdo é fraco, apenas uma parte do conteúdo ocupado, e explicar quais são as evidências que podem ser preenchidas.

2. • A análise quantitativa de dois grupos populacionais (§ 20 课)

3. 阅读Oreamuno 等人 sobre o estudo de 2023 sobre a taxa de adoção de 0,3% ⋅ para modelos de cará propôs uma modificação estrutural, a fim de melhorar a taxa de adoção da parte da avaliação ética ⋅

4. Laminator(Duddu etc,2024) usando TEE 提供可验证证明──设计一个携带评估结果密码学证明的模型卡字段,并说明验证者的角色──

5. Para um projeto ou uma suposição de implantação de um sistema de redação, note system card e não modelo card.

## 关键术语(Condimentos-chave)

| 术语 | 常见说法 | 实际含义 |
|------|-----------------|------------------------|
| 模型卡（Model Card） | “Mitchell 卡片” | Mitchell 等人 2019 年提出的机器学习模型标准文档 |
| 数据集说明书（Datasheet） | “Gebru 说明书” | Gebru 等人 2018 年提出的数据集标准文档 |
| 数据卡（Data Card） | “Pushkarna 卡片” | Google 2022 年提出的模块化分层数据文档 |
| 系统卡（System Card） | “部署卡片” | 包含安全工具栈的端到端 AI 系统文档 |
| 边界对象（Boundary Object） | “不同读者，同一文档” | 数据卡的框架：同一文档服务多种受众 |
| 可验证证明（Verifiable Attestation） | “Laminator 证明” | 附在文档声明上的密码学或 TEE 证明 |
| 可持续性字段（Sustainability Field） | “碳／水足迹” | 2025 年开始出现的环境核算字段 |

## 延伸阅读(Ler mais)

- [Mitchell 等 —《用于模型报告的模型卡》（arXiv:1810.03993，FAT* 2019）](https://arxiv.org/abs/1810.03993) 经典模型卡
- [Gebru 等 —《数据集说明书》（CACM 2021，arXiv:1803.09010）](https://arxiv.org/abs/1803.09010) Número de dados
- [Pushkarna 等 — 数据卡（Google，2022）](https://arxiv.org/abs/2204.01075)  分层数据文档
- [Sidhpurwala 等 —《信任蓝图》（arXiv:2509.20394）](https://arxiv.org/abs/2509.20394)Formalização de sistemas
