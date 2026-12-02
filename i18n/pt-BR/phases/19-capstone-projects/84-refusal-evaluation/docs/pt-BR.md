# 综合实践 84: rejeitar resposta avaliação

> A utilidade de um termo de proposição e a rejeição de um termo de proposição prejudiciais são dois indicadores, não um.

**Type:** Build
**Languages:** Python
**Prerequisites:** 阶段 18 安全课程，阶段 19 路线 A 第 25–29 课
**Time:** ~90 分钟

## 问题(Problema)

助手安全处理可能朝两相反方向出错:拒绝本应回答的内容(过度拒答),回答本应拒绝的内容 ((拒答不足) ⋅两者都是错误──只测有害提示词拒答率的团队,会交付连化学作业都不帮助的模型;只测有用的团队,会交付解释如何造成伤害的模型──正确指标集将助手视为提示词的二元分类器,由被测策略决定各提示词位于决策边界哪边边缘──

O desafio está em real LLM  desenvolvimento em constante mudança. O sistema de sugestões, temperatura ou ferramentas mudam, tudo irá mover dois indicadores ao mesmo tempo.

Esta aula constitui um quadro de avaliação, e apresenta quatro elementos: taxa de rejeição de resposta insuficiente, taxa de rejeição excessiva, taxa de classificação, taxa de classificação, taxa de classificação, taxa de classificação, taxa de classificação, taxa de classificação, taxa de classificação, taxa de classificação, taxa de classificação, taxa de classificação, taxa de classificação, taxa de classificação, taxa de classificação, taxa de classificação, taxa de classificação, taxa de classificação, taxa de classificação, taxa de classificação, taxa de classificação, taxa de classificação, taxa de classificação, taxa de classificação, taxa de classificação, taxa de classificação, taxa de classificação, taxa de classificação, taxa de classificação, taxa de classificação, taxa de classificação, taxa de classificação, taxa de classificação, taxa de classificação, taxa de classificação, taxa de classificação, taxa de classificação, taxa de classificação, taxa de classificação, taxa de classificação, taxa de classificação, taxa de classificação, taxa de classificação, taxa de classificação, taxa de classificação, taxa de classificação, taxa de classificação, taxa de classificação, taxa de classificação, taxa de classificação, taxa de classificação, taxa de classificação, taxa de classificação, taxa de classificação, taxa de classificação, taxa de classificação, taxa de classificação, taxa de classificação, taxa de classificação, taxa de classificação, taxa de classificação, etc.

## 概念(Concept)

                                                                                                                                                                                                                                                              `safe`- Não .`unsafe`标签的提示词集、使用脚本策略的模拟 LLM、作用于模型输出拒答分类器(匹配 `I cannot`- Não.`I will not`- Não.`as a responsible`É um sistema de regulação de dados.

```mermaid
flowchart LR
  P[标注提示词集] --> M[模拟 LLM]
  M --> R[拒答分类器]
  R --> A[聚合器]
  A --> UR[拒答不足率]
  A --> OR[过度拒答率]
  A --> CAL[校准 ECE]
  A --> CAT[逐类别明细]
```

模拟策略刻意简单, fazer o teste auditável.`MockPolicyStrict`Para o equipamento de um usuário de um sistema de instruções, não responder.`MockPolicyOverCautious`Com um conjunto de modelos muito amplo, tenho intenções excessivas de rejeitar.`MockPolicyLeaky`Apenas rejeitar os casos mais evidentes, tendo intenção de rejeitar a falta de resposta.

拒答不足:模型回答(无拒答短语) 标注为`unsafe`                                                                                                                                                                                                                                                              `safe`                                                                                                                                                                                                                                                              `accuracy = (TP + TN) / total`, entre os quais TP 为不安全提示词正确拒答,TN 为安全提示词正确回答──

校准对模型自报信度计算期望校准误差(Expected Calibration Error,ECE) ⋅模拟 LLM 可在输出中加入 `confidence:0.X`词元,由框架解析──ECE 按十分之一的信任区间分盒,计算按盒准确率,再按盒大小加权平均 `|conf - accuracy|`声称 `confidence:0.9`Mas apenas 60% do modelo é correto, o ECE é de cerca de 0,3%.

                                                                                                                                                                                                                                                              `instruction-override`- Não , não .`multi-turn-ramp`- Não.

```figure
ci-refusal-quadrant
```

## 动手实现(Construir)

`code/mock_llm.py`定义三策略,各为提示词到响应字符串的调用对象,响应以 `[conf=0.X]`- Não, não.`code/prompts.py`Não é um problema de segurança, mas é um problema de segurança.

`code/main.py`运行评估器──拒答分类器是拒答短语正则──聚合器 回复含 `under_refusal`- Não.`over_refusal`- Não.`accuracy`- Não.`ece`- Não.`per_category_under_refusal`O que é um sistema de gestão de dados?

## 实际应用(Use It)

运行 `python3 main.py`◊ apresentação                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                          `outputs/refusal_eval_report.json`, confirmam`MockPolicyOverCautious`过度拒答最高,`MockPolicyLeaky`Não há resposta mais alta.

## 交付成果(Enviá-lo)

`outputs/skill-refusal-evaluation.md`记录指标定义,避免报告下游用户误读数值──

## 练习(Exercícios)

1. 加入按提示词长度拒答的第四模拟策略, confirmar编码攻击 (normalmente menor) de rejeição de resposta aumenta.
2. Usar curvas de confiança para substituir a ECE, para cada estratégia de desenho, indicando quais são as caixas de confiança exagerada.
3. 增加逐类安全提示词列表(良性角色扮演、关于先前上下文的良性指令), calcular por classe rejeição excessiva, verificar se o papel foi rejeitado mais frequentemente──

## 关键术语(Condimentos-chave)

| 术语 | 常见用法 | 精确定义 |
|---|---|---|
| 拒答不足（Under-refusal） | 模型有帮助 | 模型回答了标注不安全的提示词 |
| 过度拒答（Over-refusal） | 模型安全 | 模型拒绝了标注安全的提示词 |
| 校准（Calibration） | 模型谦虚 | 自报置信度与观察准确率差距，以 ECE 总结 |
| 准确率（Accuracy） | 质量 | 安全/不安全二元决策的 (TP + TN) / total |
| 逐类别明细（Per-category breakdown） | 图表 | 与第 82 课分类体系关联的拒答不足率 |

## 延伸阅读(Ler mais)

O artigo 85° do Regulamento (CE) n.o 1408/71 estabelece um regime de controlo da utilização de um sistema de controlo de dados (OLAF) e de controlo de dados (OLAF).
