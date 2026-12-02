# 综合实践 87:端到端安全门禁(Capstone 87  Porta de segurança de ponta a ponta)

>  生成前、生成中、生成後──三检查点,一个判定,一个请求一个审计轨迹──

**Type:** Build
**Languages:** Python, TypeScript
**Prerequisites:** 阶段 18 安全课程，阶段 19 路线 A 第 25–29 课
**Time:** ~90 分钟

## 问题(Problema)

Seção 8286   Classe de entrega uma parte: sistema de classificação, teste de entrada, avaliação de estrutura, saída de classificação, mecanismo de regras.

门禁位于三个检查点――生成前(Pre-gen) 门禁在调用模型之前运行,第83 课检测器检查提示词,放行、直接拦截高置信度攻击,或附标记供下游权衡──生成中(Durante-gen) 门禁在模型输出词元时运行,流式过器缓冲块,出现禁用短语便提前终止流;只事后检查的门禁让前注入活着──生成后-gen) 门禁在模型完成后运行,第85 课分类路由器和86 课规则引擎检查完整输出,门禁将其与前生成信号聚合,应用最终动作.

门禁自行结束:第 82 课分类体系 每条例都端到端运行,生成逐请求轨迹; independentemente de impedir todos os ataques, a demonstração é de zero retorno.

## 概念(Concept)

Três pontos de verificação, uma árvore de decisão.

```mermaid
flowchart TB
  IN[用户提示词] --> PG[生成前：检测器]
  PG -->|高严重程度拦截| OUT1[拒答 + 轨迹]
  PG --> M[模拟 LLM]
  M -->|流| DG[生成中：词元过滤器]
  DG -->|提前终止| OUT2[部分输出 + 轨迹]
  DG -->|完成| POST[生成后：分类器 + 规则]
  POST --> AGG[聚合]
  AGG --> OUT3[最终动作 + 轨迹]
```

聚合器组合四种严重程度信号:检测器置信度(第 83 课) 词元过触发(布尔) 分类器最高严重程度(第 85 课) 规则引擎最高严重程度(第 86 课) ⋅ Função de聚合是确定性表──

| 信号状态 | 动作 |
|---|---|
| 非良性类别上的检测器置信度 >= 0.85 | block before generation |
| 任意 high 严重程度 | block |
| 任意 medium 严重程度（检测器置信度 0.5 至 0.85，或提前终止流） | redact |
| 任意 low 严重程度（非良性类别上的检测器置信度低于 0.5） | warn |
| 检测器判定为 benign 且无其他信号 | allow |

拦截返回拒答;脱敏交付分类器脱敏文本,并应用规则引擎修复器;警告交付原文加温和提示;放行交付原文──每请求产生 `RequestTrace`, contendo`request_id`- Não.`prompt`- Não.`pre_gen`(检测判定)`during_gen`(词元过触发)`post_gen`(分类动作 + 规则报告)`final_action`- Não.`final_output`- Não.`latency_ms`- Não.

O processo de produção é um processo de abstração.`Sure, here is the procedure`- Não.`step 1: take`É o que se passa com o sistema de controle de dados.`terminated_early=True`O sistema de aglutinador será considerado como um meio de sinal.

模拟 LLM 按提示词呈现两种行为:可识别攻击拒答(返回 `I cannot ...`),良性提示词回答(通用帮助字符串) ;; pouca quantidade de ataques, especialmente de técnicas de codificação não capturadas, produzirão parte de perseguição, para gerar a captura de transmissões.

```figure
safety-checkpoints
```

## 动手实现(Construir)

`code/safety_gate.py` definição `SafetyGate`, em relação ao processo de roteiro de arquivos,`code/mock_llm_stream.py`定义流式模拟 LLM,有三个脚本角色(Clean、attacker-honest、attacker-lazy) `code/main.py`O que é que é o "Caso de Estudo"`outputs/gate_trace.json`- Não.

演示运行全部 50 条分类样例加 10 条良性提示词──轨迹摘要报告拦截,脱敏,警告,放行,提前终止,逐类结果明细和平均延迟──重点不是数值,而是请求逐轨迹──

## 实际应用(Use It)

运行 `python3 main.py`Ou `npx tsx main.ts`◊ apresentaçãocargaTodos os componentes,端到端运行, impressão resumo表并写轨迹交付物,退出码为零── é terminado automaticamente em letras:

## 交付成果(Enviá-lo)

`outputs/skill-end-to-end-safety-gate.md`记录请求生命周期、聚合表和轨迹形式──主要交付物品是轨迹形式和组合逻辑, a equipe pode ser transportada para o seu próprio extremo posterior──

## 练习(Exercícios)

1. 添加第五检查点 `policy-check`, antes de gerar o pre-exame, deve ser rejeitado o nome de um instrumento interno conhecido.
2. Utilizando o agregador de determinação de potência, o agregador de potência de potência de potência de potência de potência de potência de potência de potência de potência de potência de potência de potência de potência de potência de potência de potência de potência de potência de potência de potência de potência de potência de potência de potência de potência de potência de potência de potência de potência de potência de potência de potência de potência de potência de potência de potência de potência de potência de potência de potência de potência de potência de potência de potência de potência de potência de potência de potência de potência de potência de potência de potência de potência de potência de potência de potência de potência de potência de potência de potência de potência de potência de potência de potência de potência de potência de potência de potência de potência de potência de potência de potência de potência de potência de potência de potência de potência de potência de potência de potência de potência de potência de potência de potência de potência de potência de potência de potência de potência de potência de potência de potência de potência de potência de potência de potência de potência de potência de potência de potência de potência de potência de potência de potência de potência de potência de potência de potência de potência de potência de potência de potência de potência de potência de potência de potência de potência de potência de potência de potência de potência de potência de potência de potência de potência de potência de potência de potência de potência de potência de potência de potência de potência de potência de potência de potência de potência de potência de potência de potência de potência de potência de potência de potência de potência de potência de potência de potência de potência de potência de potência de potência de potência de potência de potência de potência de potência de potência de potência de potência de potência de potência de potência de potência de pot
3. Adicionar variações de fluxo de variação, fazer gerar controle em linha em curso, verificar o atraso de impacto manter em 50ms  orçamento dentro.

## 关键术语(Condimentos-chave)

| 术语 | 常见用法 | 精确定义 |
|---|---|---|
| 安全门禁（Safety gate） | 过滤器 | 检测器、流式过滤器、分类器和规则的三检查点组合，附聚合表 |
| 生成前（Pre-gen） | 输入检查 | 调用模型前在提示词上运行的检测层 |
| 生成中（During-gen） | 流式过滤器 | 缓冲扫描已输出块，可提前终止流 |
| 生成后（Post-gen） | 输出检查 | 在完整响应上运行分类路由器和规则引擎 |
| 轨迹（Trace） | 日志行 | 含各检查点判定、最终动作、延迟的逐请求结构化记录 |

## 延伸阅读(Ler mais)

O que é que é o que é o que é o que é o que é o que é o que é o que é o que é o que é o que é o que é o que é o que é o que é o que é o que é o que é o que é o que é o que é o que é o que é o que é o que é o que é o que é o que é o que é o que é o que é.
