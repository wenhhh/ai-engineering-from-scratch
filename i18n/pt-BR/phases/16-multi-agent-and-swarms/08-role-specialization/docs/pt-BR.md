# 角色专门化:规划者、批评者、执行者、验证者(Rolo Especialização  Planejador, Crítico, Executivo, Verificador)

> 2026 ano mais comum de vários inteligentes: um planejamento, um executar, um criticar ou verificar. MetaGPT(arXiv:2308.00352) será formalizado em codificação em papel提示词中的标准操作规程(Standard Operating Procedure,SOP): product manager、架构师、项目经理、工程师、质量保证工程师,遵循`Code = SOP(Team)` ChatDev (ArXiv:2307.07924)  ChatChain (Chain)                                                                                                                                                                                                                                                   

**Type:** Learn + Build
**Languages:** Python (stdlib), TypeScript
**Prerequisites:** Phase 16 · 04 原语模型（Primitive Model）, Phase 16 · 05 监督者（Supervisor）
**Time:** ~60 分钟

## 问题(Problema)

O resultado geral foi o aumento do número de sistemas inteligentes.

 a solução não é mais inteligentes, mas sim diferentes inteligentes.  a distribuição de diferentes papéis, a um crítico, o planejador, o que não tem ferramentas, a um verificador, o objecto de teste.

## 概念(Concept)

### 四种标准角色 (Os quatro papéis canônicos)

**规划者（Planner）。**读取目标,产出步骤列表或规范──工具: conhecimento, investigação, documentação, produção, desenvolvimento, desenvolvimento, desenvolvimento, desenvolvimento, desenvolvimento, desenvolvimento, desenvolvimento, desenvolvimento, desenvolvimento, desenvolvimento, desenvolvimento, desenvolvimento, desenvolvimento, desenvolvimento, desenvolvimento, desenvolvimento, desenvolvimento, desenvolvimento, desenvolvimento, desenvolvimento, desenvolvimento, desenvolvimento, desenvolvimento, desenvolvimento, desenvolvimento, desenvolvimento, desenvolvimento, desenvolvimento, desenvolvimento, desenvolvimento, desenvolvimento, desenvolvimento, desenvolvimento, desenvolvimento, desenvolvimento, desenvolvimento, desenvolvimento, desenvolvimento, desenvolvimento, desenvolvimento, desenvolvimento, desenvolvimento, desenvolvimento, desenvolvimento, desenvolvimento, desenvolvimento, desenvolvimento, desenvolvimento, desenvolvimento, desenvolvimento, desenvolvimento, desenvolvimento e desenvolvimento.

**执行者（Executor）。**Cada passo do plano de leitura, produzir e entregar objetos.

**批评者（Critic）。**Segundo o planejador intentou revisar o executor.

**验证者（Verifier）。**读取交付物,运行确定性检查──工具:测试运行器、类型检查器、模式校验器──输出:通过/失败及证据──

objetividade do crítico 、 ≠ posição, geralmente baseada em LLM; ≠ determinação do verificador, geralmente baseada em código.

### MetaGPT's SOP 模式(MetaGPT's SOP pattern)

MetaGPT(arXiv:2308.00352)将软件工程 SOP 编码为角色提示词:

- **产品经理（Product Manager）**编写产品需求文档 (PRD)
- **架构师（Architect）**产出系统设计──
- **项目经理（Project Manager）**- Desligar as tarefas.
- **工程师（Engineer）**Realização:
- **质量保证工程师（QA Engineer）**运行测试──

Cada papel tem um rigoroso modelo de entrada e saída.`Code = SOP(Team)`O SOP definirá o LLM                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                      

### ChatDev's communication式去幻觉 (A desalucinação comunicativa de ChatDev)

ChatDev  增加一个关键动作: quando o executor precisa de detalhes específicos não dados no plano, primeiro, perguntar ao designer novamente.

实现方式:角色提示词包含需要未提供具体信息时,先按角色名称询问相关角色,再产出结果──

### 验证者为何最重要 (por que o verificador é o mais importante)

Cemri 等人 (MAST) acompanhou 1642 vezes o número de dispositivos inteligentes executados fracassados. 21,3% é a falta de verificação.

O relatório da PwC (CrewAI) de 2025 (CrewAI) mostra que, após um ciclo de verificação estruturada, a taxa de precisão aumentou de 10% para 70%.

### 批评者与验证者 (Critico contra verificador)

- O crítico é o LLM de matéria de entrega de avaliação.
- O verificador é um processo de determinação que opera sobre o objeto de entrega.

Os críticos encontram que os testadores não podem expressar os problemas de gosto; os testadores encontram que apenas surgem durante a execução; os críticos não vêem as falhas.

### 反模式(O anti-patrão)

系统每个角色都是LLM,每个角色的输出都是我看没问题──这是典型的MAST故障模式──至少增加一个通过/失败的验证者──

### 框架映射(Mapa de quadro)

- **CrewAI**- Não .`Agent(role, goal, backstory)`É um curso de aprendizagem especializado.
- **LangGraph**O que é que é o que é o que é o que é o que é o que é o que é o que é o que é o que é o que é o que é o que é o que é o que é o que é o que é o que é o que é o que é o que é o que é o que é o que é o que é o que é o que é o que é o que é o que é o que é o que é o que é o que é o que é o que é?
- **AutoGen**:GroupChat 中使用单词名称、面向特定角色的可谈话的代理──
- **OpenAI Agents SDK**O papel é especializado em agentes.

```figure
swarm-roles
```

## 动手实现(Construir)

`code/main.py`实现构建简单 Python 函数的 4 角色流水线:

- **规划者（Planner）**产出规范── Não é o que se passa?
- **执行者（Executor）**O que é que eu faço?
- **批评者（Critic）**模拟 LLM, salientando os problemas evidentes:
- **验证者（Verifier）**Em uma caixa`exec`) 中运行生成代码, us test usage instance检验──

A demonstração é executada duas vezes: uma vez o executor gera código correto, o crítico e o verificador são aprovados; outra vez o executor gera código desviado da norma, o crítico faz o código parecer razoável e perde falhas, o verificador faz o teste e encontra falhas.

运行:

```
python3 code/main.py
npx tsx code/main.ts
```

## 实际应用(Use It)

`outputs/skill-role-designer.md`接收任务,产出角色名单(3-5 个角色) 、 cada papel de entrada, saída e modo de verificação.

## 交付成果(Enviá-lo)

检查清单:

- **至少一个确定性验证者。**绝不全部使用 LLM。
- **每个角色明确输入输出模式。**规划者回归规范而非散文; executação
- **沟通式去幻觉。**信息缺失时执行者必须询问规划者,绝不编造――
- **批评者/验证者顺序。**Antes de começar, você deve ter um bom trabalho.
- **循环预算。**評論者與執行者最多修改 2 轮,再升级交由人类──

## 练习(Exercícios)

1. 运行 `code/main.py`, observador como os testadores detectam as falhas dos críticos.`return`O teste de análise estática de número seguinte como verificador extra pode detectar quais problemas que o teste perdeu durante a execução?
2. 增加第五个角色需求分析员,将用户愿望转换为可交付规范── quais são as questões de comunicação que devem ser submetidas?
3. 阅读 MetaGPT 第 3 节智能体 (Agencias) ,列出其 5 角色的输入输出模式──
4. 阅读 ChatDev 聊天链图(arXiv:2307.07924 图 3), aponta o comunicado em relação ao fantasma onde se rompe o ciclo original sem limites.
5. A PwC ganha 7 vezes a taxa de precisão do ciclo de verificação.

## 关键术语(Condimentos-chave)

| 术语 | 常见说法 | 实际含义 |
|------|----------------|------------------------|
| 角色专门化（Role specialization） | “不同智能体，不同工作” | 为规划者/执行者/批评者/验证者调校不同系统提示词。 |
| SOP 模式（SOP pattern） | “编码的标准操作规程” | MetaGPT 思路：每个角色严格的输入输出模式把团队变成流水线。 |
| 沟通式去幻觉（Communicative dehallucination） | “先问，别编” | ChatDev 模式：缺细节时执行者问规划者，而非编造。 |
| 批评者（Critic） | “LLM 评审员” | 主观、有立场的评审者，发现品味问题，但可能被合理文字蒙蔽。 |
| 验证者（Verifier） | “确定性检查” | 基于代码判定通过/失败，如测试运行器、类型检查器、模式校验器，不会被蒙蔽。 |
| 验证缺口（Verification gap） | “没人检查” | 占 MAST 失败的 21.3%。交付答案时未运行本能发现缺陷的检查。 |
| 修改循环（Revision loop） | “批评者退回” | 批评者拒绝后，执行者根据反馈重跑，需要预算。 |
| 全 LLM 反模式（All-LLM anti-pattern） | “我看没问题” | 每个角色都是 LLM，没有确定性检查，是典型 MAST 故障。 |

## 延伸阅读(Ler mais)

- [Hong 等：MetaGPT，多智能体协作元编程（MetaGPT: Meta Programming for Multi-Agent Collaboration）](https://arxiv.org/abs/2308.00352):SOP 作为角色提示词的参考论文
- [Qian 等：软件开发沟通智能体（Communicative Agents for Software Development，ChatDev）](https://arxiv.org/abs/2307.07924): Chatting链 + 沟通式去幻觉
- [Cemri 等：多智能体 LLM 系统为何失败（Why Do Multi-Agent LLM Systems Fail?）](https://arxiv.org/abs/2503.13657)MAST, FAS, CA, CA, CA, CA, CA, CA, CA, CA, CA, CA, CA, CA, CA, CA, CA, CA, CA, CA, CA, CA, CA, CA, CA, CA, CA, CA, CA, CA, CA, CA, CA, CA, CA, CA, CA, CA, CA, CA, CA, CA, CA, CA, CA, CA, CA, CA, CA, CA, CA, CA, CA, CA, CA, CA, CA, CA, CA, CA, CA, CA, CA, CA, CA, CA, CA, CA, CA, CA, CA, CA, CA, CA, CA, CA, CA, CA, CA, CA, CA, CA, CA, CA, CA, CA, CA, CA, CA, CA, CA, CA, CA, CA, CA, CA, CA, CA, CA, CA, CA, CA, CA, CA, CA, CA, CA, CA, CA, CA, CA, CA, CA, CA, CA, CA, CA, CA, CA, CA, CA, CA, CA, CA, CA, CA, CA, CA, CA, CA, CA, CA, CA, CA, CA, CA, CA, CA, CA, CA, CA, CA, CA, CA, CA, CA, CA, CA, CA, CA, CA, CA, CA, CA, CA, CA, CA, CA, CA, CA, CA, CA, CA, CA, CA, CA, CA, CA, CA, CA, CA, CA, CA, CA, CA, CA, CA, CA, CA, CA, CA, CA, CA, CA, CA, CA, CA, CA, CA, CA, CA, CA, CA, CA, CA, CA, CA, CA, CA, CA, CA, CA, CA, CA, CA, CA, CA, CA, CA, CA, CA, CA, CA, CA, CA, CA, CA, CA, CA, CA, CA, CA, CA, CA, CA, CA, CA, CA, CA, CA, CA, CA, CA, CA, CA, CA, CA, CA, CA, CA, CA, CA, CA, CA, CA, CA, CA, CA, CA, CA, CA, CA, CA, CA,
- [CrewAI 文档：智能体角色（Agent roles）](https://docs.crewai.com/en/introduction): produção rol definição de contacto
