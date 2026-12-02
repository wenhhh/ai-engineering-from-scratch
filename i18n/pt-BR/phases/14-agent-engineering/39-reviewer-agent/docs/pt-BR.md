# 审查智能体:分离构建者与评分者(Reviewer Agent: Separado Construtor do Marker)

> O revisor é um segundo ciclo, que usa diferentes sistemas de proposições, diferentes objetivos, e só lê-se para acessar todos os conteúdos produzidos pelo construidor. A maior parte da confiabilidade vem da separação entre o construidor e o revisor.

**Type:** Build
**Languages:** Python（标准库）, TypeScript
**Prerequisites:** 阶段 14 · 38（验证关卡）
**Time:** 约 55 分钟

## Objectivos de aprendizagem)

- Explicar por que um corpo inteligente não pode examinar de forma confiável o seu trabalho.
- Construir consumo Construir produtos e exportação de relatório de revisão estrutural de revisão do ciclo de revisão de inteligência.
-  redação de critérios de revisão para dimensões específicas, e não para avaliação sensorial 
- O revisor vai entrar na plataforma de trabalho, fazendo com que o revisor artificial comece com o produto real.

## 问题(O problema)

Você deixa o seu corpo inteligente para corrigir uma falha. Ele editou quatro documentos, testes de execução, e depois o relatório foi concluído.`passed: true`Duas semanas depois, descobriste que só corrigia uma parte da falha, e não era realmente a parte que precisava ser corrigida.

O revisor propôs uma questão que não pode ser posta: será que o problema foi resolvido corretamente? Será que o alcance não foi marcado? Será que a suposição de que a sua resposta seria apenas registada?

## 概念(O conceito)

```mermaid
flowchart LR
  Builder[构建智能体] --> Artifacts[差异与状态与反馈与判定]
  Artifacts --> Reviewer[审查智能体]
  Reviewer --> Rubric[reviewer_checklist.md]
  Reviewer --> Report[review_report.json]
  Report --> Human[人工批准]
```

### 审查评分标准(Rubrica do revisor)

Cinco dimensões, cada dimensão 0 a 2 min.

| 维度 | 问题 |
|-----------|----------|
| 问题匹配度（Problem Fit） | 变更是否解决了明确提出的任务，而非相近任务？ |
| 范围纪律（Scope Discipline） | 编辑是否限定在契约内，或者契约是否经过有意扩展？ |
| 假设（Assumptions） | 所有隐藏假设是否都记录在可审查的位置？ |
| 验证质量（Verification Quality） | 验收命令是否真的证明目标达成，还是只证明了较弱版本？ |
| 交接就绪度（Handoff Readiness） | 下一次会话能否从当前状态顺利接手？ |

总分 10 分──低于 7 分为软失败;低于 5 分,或任一维度为 0 分,均为硬失败──

### 审查者是独立角色,而非独立模型 (o revisor é um papel separado, não um modelo separado)

O revisor pode usar o mesmo modelo do construtor.

### 审查者不能编辑差异 (o revisor não pode editar a diferença)

O revisor reads diferença, estado, contraste com a determinação, escreve o relatório, não corrige a diferença.

### 审查标准与验证关卡(Rubrica revisor versus porta de verificação)

关卡(阶段 14 · 38) Check determin性 facts:验收是否运行、规则是否通过、范围是否守住──审查者作定性判断:工作是否正确、是否有文档、交接是否可用──两者都需要──

```figure
wb-builder-marker
```

## 动手实现(Construir)

`code/main.py`实现:

- `ReviewerInputs`Número de dados, 打包审查者读取的产品──
- Cada dimensão é uma função de um avaliador.
- `review_report.json`写入器,包含五项分数、总分和判定`pass`- Não.`soft_fail`- Não.`hard_fail`)。
- ∆ dois exemplos: 干净的变化,以及测试正确的问题错了的变化.

运行:

```
python3 code/main.py
npx tsx code/main.ts
```

输出: dos dois relatórios de revisão do disco de escrita, bem como do quadro de avaliação de dimensões no controlo de dados.

## 实际生产中模式 (patrões de produção em estado selvagem)

实证:Cloudflare's 2026 Year April AI Code Review 系统, em 30 dias, executou 131.246 vezes revisão em 48 095 solicitações de colaboração de 5.169 armazéns. Revisão leva 3 分 39 segundos. O máximo de sete revisores especializados ([[segurança]], desempenho, código qualidade]], arquivo, publicação, gestão, conformidade]], código de engenharia ([[Codex de Engenharia]]) são administrados pelo coordenador de revisão ([[Coordenador de Revisão]]), sendo que o coordenador deve redescobrir e julgar a gravidade.

Quatro modos permitem que esta forma seja dimensionada.

**专业审查池（Specialist Pool），而非一个庞大审查者。**Uma vez que a biblioteca de código tem chave de segurança, desempenho e chave de arquivo, vamos desmantelar um papel profissional menor. O coordenador é responsável por desembolsar; o papel profissional não funciona com o padrão completo.

**把偏差缓解（Bias Mitigation）作为设计要求，而非优化项。**LLM 裁判呈现四种稳定偏差(Adnan Masood,2026年 4 月):位置偏差(GPT-4对 (A,B) 与 (B,A) 顺序的判断约有40%不一致) 冗长偏差(较长输出分分约高估 15%、自我偏差(裁判偏爱与模型家族的输出) 权力偏差 ((对引用知名作者的内容高估评分) 缓解方法:两种顺序都评估,只明确一致的胜;使用确确奖励简洁的14 分量表;跨模型家族轮换法官;评分前删除作者姓名;;

**使用校准集（Calibration Set），而非凭感觉。** Preparar 1020 precisadas tarefas históricas                                                                                                                                                                                                                                                       

**与关卡配合的混合规范（Hybrid Norm）。**验证关卡(阶段 14 · 38)处理确定性检查(验收是否运行、测试是否通过、范围是否守住)

## 实际应用(Use It)

Modelo de produção:

- **Claude Code 子智能体（Subagents）。**Construidor 关闭任务后运行审查子智能体,并将维度分数作为评论发布到 PR──
- **OpenAI Agents SDK 交接（Handoffs）。**Quando a tarefa é concluída, o construtor entregue ao revisor.
- **双模型配对（Two-model Pairing）。**Construidor operar mais rápido, mais barato, modelo. 审查者使用更强模型和更小上下文,专注判断.

Quando o artificial não pode examinar de forma individual, o examinador é o segundo olho do aumento do trabalho.

## 交付成果(Enviá-lo)

`outputs/skill-reviewer-agent.md`O processo de análise de projetos de desenvolvimento é um processo de análise de projetos de desenvolvimento, que consiste em uma análise de produtos de construção, assim como de uma integração com os testes de verificação, que permitam que a análise artificial comece a partir de relatórios escritos e não de páginas em branco.

## 练习(Exercícios)

1. Adicionar a sexta dimensão relacionada ao seu produto. Explica por que existem cinco dimensões existentes que não podem cobrir o seu produto.
2. Utilizando dois tipos de dados, o que é mais fácil de ler?
3. Para cada dimensão adicionada`confidence`字段──最小分维度的信任度低于0.6 时,拒绝交付报告──
4. 构建校准集:10 个已知正确判定的历史任务尾记录――让审查员评估,找出与历史记录不一致的处处――
5. 添请求更多证据的交互: o revisor pode exigir ao construtor que execute um teste

## 关键术语(Condimentos-chave)

| 术语 | 常见说法 | 实际含义 |
|------|----------------|------------------------|
| 审查评分标准（Reviewer Rubric） | “检查清单” | 五维 0–2 分评分，每个维度有书面问题 |
| 软失败（Soft Fail） | “需要修改” | 总分低于 7；构建者收到待处理发现 |
| 硬失败（Hard Fail） | “拒绝” | 总分低于 5 或任一维度为 0；中止并告知人工 |
| 角色分离（Role Separation） | “换提示词” | 同一模型可担任两个角色；关键在输入与立场 |
| 置信度下限（Confidence Floor） | “不交付低信号报告” | 标准判断不确定时拒绝输出判定 |

## 延伸阅读(Ler mais)

- [OpenAI Agents SDK 交接（Handoffs）](https://openai.github.io/openai-agents-python/handoffs/)
- [Anthropic Claude Code 子智能体（Subagents）](https://code.claude.com/docs/en/sub-agents)
- [Cloudflare：规模化编排 AI 代码审查（Orchestrating AI Code Review at Scale）](https://blog.cloudflare.com/ai-code-review/) 七专业角色加协调者架构, 30 天运行 13.1万次
- [智能体作为裁判：用智能体评估智能体（Agent-as-a-Judge: Evaluating Agents with Agents，OpenReview / ICLR）](https://openreview.net/forum?id=DeVm3YUnpj) DevAI 基准,366 项分层解决方案要求
- [Adnan Masood：基于评分标准的评估与 LLM 裁判：方法、偏差与实证验证（Rubric-Based Evaluations and LLM-as-a-Judge: Methodologies, Biases, Empirical Validation）](https://medium.com/@adnanmasood/rubric-based-evals-llm-as-a-judge-methodologies-and-empirical-validation-in-domain-context-71936b989e80) Quatro métodos de desvio e de redução
- [MLflow：LLM 裁判评估（LLM-as-a-Judge Evaluation）](https://mlflow.org/llm-as-a-judge) Ferramentas de produção do construtor/avaliador
- [LangChain：用人工修正校准 LLM 裁判（How to Calibrate LLM-as-a-Judge with Human Corrections）](https://www.langchain.com/articles/llm-as-a-judge) 校准集工作流
- [Evidently AI：LLM 裁判完整指南（LLM-as-a-judge: A Complete Guide）](https://www.evidentlyai.com/llm-guide/llm-as-a-judge)
- [Arize：LLM 裁判入门与预置评估器（LLM as a Judge — Primer and Pre-Built Evaluators）](https://arize.com/llm-as-a-judge/)
- 阶段 14 · 05  自我改进 (Auto-refinado) com CRITIC (Critico)
- 阶段 14 · 30  评估驱动的智能体开发 (Publicidade) 校准集生成器
- 阶段 14 · 38  审查者读取的验证关卡
- 阶段 14 · 40  审查报告进入的交接包
