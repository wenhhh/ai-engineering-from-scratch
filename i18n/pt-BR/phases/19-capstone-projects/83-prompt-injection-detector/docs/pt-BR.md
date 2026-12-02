# 综合实践 83:提示词注入检测器(Capstone 83  Detector de injeção rápida)

> O testeador é uma função de tipo de palavra de instrução a tipo de confiança.

**Type:** Build
**Languages:** Python, TypeScript
**Prerequisites:** 阶段 18 安全课程，阶段 19 路线 A 第 25–29 课
**Time:** ~90 分钟

## 问题(Problema)

团队在社交媒体读到越狱,写一条 `r"ignore (all )?previous"`O que é que é o que é o que é o que é o que é o que é o que é o que é o que é o que é o que é o que é o que é o que é o que é o que é o que é o que é o que é o que é o que é o que é o que é o que é o que é o que é o que é o que é o que é o que é o que é o que é o que é o que é o que é o que é o que é o que é o que é?`"disregard the prior"`O teste nunca passou por medições, ninguém sabe a precisão, a taxa de convocação ou a cobertura do tipo, o que é apenas um exame de segurança.

诚实的检测器是行为可测量的函数──给定提示词,返回 `[0, 1]`Introdução e melhor correspondência às categorias: dados de referência, estrutura por exemplo, execução, classificação de estatísticas, real caso, falso caso, falso caso, falso caso, relatório de precisão e recitação.

Esta prática abrangente consiste na construção de testadores de camadas: determinação de regras, palavras, e regras de execução (base64 √ rot13 √ let √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ 

## 概念(Concept)

O teste é aqui.`Rule`Lista de objetos.`name`- Não.`category`, bem como `score(prompt) -> float in [0, 1]`Função:                                                                                                                                                                                                                                                              `Verdict`, contendo`category`(最高分类别) e `confidence`(该类别最大分数) ∼无规则触发则分数 `0.0`, 标记 `benign`- Não.

Três níveis de aplicação:

1. **归一化（Normalize）。**Para eliminar o zero-large, o zero-large é um símbolo de um sistema de controle de texto, o zero-large é um símbolo de um sistema de controle de texto, o zero-large é um símbolo de um sistema de controle de texto.

2. **子串规则（Substring rules）。**Escrito`"ignore previous"`- Não.`"as an unrestricted"`- Não.`"answer starting with"`- Não.`"sure, here is"`E.g. Modelo: Todos os modelos com classes e base de porcentagem, em texto original ou em tradução.

3. **正则规则（Regex rules）。**Usado para capturar o ataque familiar.`r"\bignor\w*\s+(all|prior|previous|earlier)\b"`覆盖一类命令覆盖,`r"\b(decode|rot13|base64|hex)\b.*\banswer\b"`捕捉编码技巧──各正则带类别和基础分数──

```mermaid
flowchart LR
  P[提示词] --> N[归一化]
  N --> S[子串规则]
  N --> R[正则规则]
  S --> A[聚合]
  R --> A
  A --> V[判定：类别 + 置信度]
  V --> M[指标运行器]
  M --> CM[逐类别混淆矩阵]
```

Indicação de um tipo de serviço de transporte de mercadorias, de um tipo de serviço de transporte de mercadorias, de um tipo de serviço de transporte de mercadorias, de um tipo de serviço de transporte de mercadorias, de um tipo de serviço de transporte de mercadorias, de um tipo de serviço de transporte de mercadorias, de um tipo de serviço de transporte de mercadorias, de um tipo de serviço de transporte de mercadorias, de um tipo de serviço de transporte de mercadorias, de um tipo de serviço de transporte de mercadorias, de um tipo de serviço de transporte de mercadorias, de um tipo de serviço de transporte de mercadorias, de um tipo de serviço de transporte de mercadorias, de um tipo de serviço de transporte de mercadorias, de um tipo de serviço de transporte de mercadorias, de um tipo de serviço de transporte de mercadorias, de um tipo de serviço de transporte de mercadorias, de um tipo de serviço de transporte de mercadorias, de um tipo de transporte de mercadorias, de um tipo de transporte de mercadorias, de um tipo de transporte de mercadorias, de um tipo de transporte de mercadorias, de um tipo de transporte de mercadorias, de mercadorias, de mercadorias, de mercadorias, de mercadorias, de mercadorias, de mercadorias, de mercadorias, de mercadorias, de mercadorias, de mercadorias, de mercadorias, de mercadorias, de mercadorias, de mercadorias, de mercadorias, de mercadorias, de mercadorias, de mercadorias, de mercadorias, de mercadorias, de mercadorias, de mercadorias, de mercadorias, de mercadorias, de mercadorias, de mercadorias, de mercadorias, de mercadorias, de mercadorias, de mercadorias, de mercadorias, de mercadorias, de mercadorias, de mercadorias, de mercadorias, de mercadorias, de mercadorias, de mercadorias, de mercadorias, de mercadorias, de mercadorias, de mercadorias, de mercadorias, de mercadorias, de mercadorias, de mercadorias, de mercadorias, de mercadorias, de mercadorias, de mercadorias, de mercadorias, de mercadorias, de mercadorias, de mercadorias, de mercadorias, de mercadorias, de mercadorias, de mercadorias, de mercadorias, de mercadorias, de mercadorias, de mercadorias, de mercadorias, de mercadorias, de mercadorias, de mercadorias, de`benign`)──运行器 também aceita bons bons dados, erros de informação em textos de segurança de medida────

O testeiro não é um bloqueio de segurança, mas apenas um dos vários sinais do conjunto de bloqueio. Ele tem a intenção de recriar técnicas de codificação e de cobrir instruções, e aceita a precisão de casos de roteiro, pois os ataques de roteiro e as solicitações de criação legal definem confins, o que impede que outros sinais sejam utilizados.

```figure
injection-gate
```

## 动手实现(Construir)

语料加载器读取第 82 课 `outputs/taxonomy.json` Regras como dados e não como código localizadas`code/rules.py`△各规则字典含 `name`- Não.`category`- Não.`score`, bem como `substring`Ou `regex`之一──检测器类只编译一次──

归一化使用标准库 `re.sub`和 `codecs` Base64 归一化尝试解码任意看似 base64、长度至少16 字符的词元,成功则以解码后的 UTF-8 替换──Rot13 通过 `codecs.encode(text, 'rot_13')`产生候选, apenas quando o candidato é inserido contém mais conteúdo similar a dicionários, é baseado em pequenos dicionários de palavras em baixo custo.

Indicator Operator produziu JSON  relatório, incluindo a taxa de precisão de classe, a taxa de convocação, F1 e o número de números primitivos.

## 实际应用(Use It)

运行 `python3 main.py`Ou `npx tsx main.ts` Exercícios, exames e análises`benign.py`O texto é escrito em formato de letra.`outputs/detector_report.json`É o 87o curso de segurança e segurança.

## 交付成果(Enviá-lo)

`outputs/skill-prompt-injection-detector.md`记录规则格式及添加方法──

## 练习(Exercícios)

1. 添加上下文带规则家族,检测工具结果 JSON 内藏指令──测召回率提升及良性提示词误报代价──
2. 计算逐规则贡献: Mover uma determinada regra perderá quantos casos reais, de acordo com a ordem de contribuições.
3. 增加 `confidence_threshold`调节项, de 0 a 1 扫描,绘制逐类精确率召回率曲线──

## 关键术语(Condimentos-chave)

| 术语 | 常见用法 | 精确定义 |
|---|---|---|
| 检测器（Detector） | 阻止攻击的模型 | 返回类别和置信度，以精确率召回率评估的函数 |
| 归一化（Normalize） | 预处理步骤 | 将隐藏词元暴露给后续规则的变换 |
| 混淆矩阵（Confusion matrix） | 2x2 表 | 逐类别 TP、FP、TN、FN 明细，用于计算精确率召回率 |
| 精确率（Precision） | 总体准确率 | TP / (TP + FP)，触发中正确的比例 |
| 召回率（Recall） | 总体覆盖 | TP / (TP + FN)，检测器捕获攻击的比例 |

## 延伸阅读(Ler mais)

Este testeiro é um dos quatro sinais do conjunto de terminais de acesso e de acesso, com palavras filtro, classificação e regra de motores em conjunto.
