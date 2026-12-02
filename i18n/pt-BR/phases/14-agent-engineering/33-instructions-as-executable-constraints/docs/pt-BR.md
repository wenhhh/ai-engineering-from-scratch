# 将智能体指令变成可执行约束 (Instruções do agente como restrições executáveis)

> Apenas expressando expressão escrita de expectativa, instrução é apenas vontade; escrito em conjunto de verificações, instrução para se tornar teste.

**Type:** Build
**Languages:** Python（标准库）, TypeScript
**Prerequisites:** 第 14 阶段 · 32（最小工作台）
**Time:** 约 50 分钟

## Objectivos de aprendizagem)

- 区分路由文字与操作规则──
- A partir de agora, o sistema de controle de dados será aplicado em todos os dispositivos.
- 实现规则检查器, 根据规则集为运行评分──
- Para que o conjunto de regras seja mais fácil de comparar, permita que o revisor possa ver as alterações.

## 问题(O problema)

典型 `AGENTS.md`Como entrar em um trabalho, exigir um teste completo, não ter certeza sobre o que fazer. Três dias depois, a alteração do teste foi proibida, também nunca foi feita, porque não sabe onde está a fronteira.

A instrução específica é operacional, só há vontade quando não há. A solução é a redação de regras de trabalho que podem ser explicadas.

## 概念(O conceito)

                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                             `docs/agent-rules.md`, , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , ,

```mermaid
flowchart LR
  Router[AGENTS.md] --> Rules[docs/agent-rules.md]
  Rules --> Checker[rule_checker.py]
  Checker --> Report[rule_report.json]
  Report --> Reviewer[审查者]
```

### 覆盖多数规则的五类 (quatro categorias que cobrem a maioria das regras)

| 类别 | 规则回答的问题 | 示例 |
|----------|---------------------------|---------|
| 启动（Startup） | 工作开始前必须满足什么？ | “状态文件存在且未过期” |
| 禁止（Forbidden） | 什么绝不能发生？ | “不要修改 `scripts/release.sh`” |
| 完成定义（Definition of done） | 什么证明任务完成？ | “pytest 以 0 退出且验收项通过” |
| 不确定性（Uncertainty） | 智能体不确定时怎么办？ | “创建问题笔记，而非猜测” |
| 审批（Approval） | 什么需要人工批准？ | “任何新依赖、任何生产写入” |

Não pode ser incluído em uma das cinco classes de regras, normalmente deve ser separado em duas secções.

### 规则机器可读(As regras são leitíveis por máquina)

Cada regra tem um pequeno sinal de identidade.`check`字段,后者指向 `rule_checker.py`Função do meio: aumento de regras significa aumento de inspecção, inspector com o trabalho.

### 规则便于差异比较(As regras são diferentes)

 regras guardadas em um único Markdown 文件, cada item um título.  re-nomear em diferença visível, novas regras são colocadas em seu próprio categoria.  过时规则应删除,而不是注释掉,因为工作台是事实来源,不是记录团队上季度想法的聊天日志.

### 规则与框架护(Regulas versus guarda-redes)

框架护, como OpenAI Agents SDK 护、LangGraph 中断, 运行时层执行规则──本课规则集是这些护实现的人类可读、可审查契约──两者都需要: 运行时在轮次中捕获违规, 规则集证明运行时在做正确的事──

### 渐进披露:地图,不是百科全书(Divulgação progressiva: um mapa, não uma enciclopédia)

`AGENTS.md`Não tem que ser um problema de saúde, mas não há problemas de saúde, não há problemas de saúde, não há problemas de saúde, não há problemas de saúde, não há problemas de saúde, não há problemas de saúde, não há problemas de saúde, não há problemas de saúde, não há problemas de saúde, não há problemas de saúde, não há problemas de saúde, não há problemas de saúde, não há problemas de saúde, não há problemas de saúde, não há problemas de saúde, não há problemas de saúde, não há problemas de saúde, não há problemas de saúde, não há problemas de saúde, não há problemas de saúde, não há problemas de saúde, não há problemas de saúde, não há problemas de saúde, não há problemas de saúde, não há problemas de saúde, não há problemas de saúde, não há problemas de saúde, não há problemas de saúde, não há problemas de saúde, não há problemas de saúde, não há problemas de saúde, não há problemas de saúde, não há problemas de saúde, não há problemas de saúde, não há problemas de saúde, não há problemas de saúde, não há problemas de saúde, não há problemas de saúde, não há problemas de saúde, não há problemas de saúde, não há problemas de saúde, não há problemas de saúde, não há problemas de saúde, não há problemas de saúde, não há problemas de saúde, não há problemas de saúde, não há problemas de saúde, não há problemas de saúde, e não há problemas de saúde, e não há problemas de saúde, e não há problemas de saúde.

 solucionamento não é apenas um resumo de um documento, mas uma forma de leitura de um texto, que só contém um ponto de referência, o que envolve a carga de dados.

```
AGENTS.md                  # 路由入口，少于 50 行：仓库是什么、去哪里看、五条硬规则
docs/
  agent-rules.md           # 完整规则集（本课）
  architecture.md          # 任务涉及模块边界时加载
  testing.md               # 任务编写或运行测试时加载
  deploy.md                # 仅发布工作加载，受审批规则限制
feature_list.json          # 待办清单（阶段 14 · 36）
```

| 层级 | 所在位置 | 何时读取 | 大小预算 |
|------|----------|-----------|-------------|
| 路由器（Router） | `AGENTS.md` | 每个会话，始终 | 约 50 行以内 |
| 规则（Rules） | `docs/agent-rules.md` | 每个会话启动时 | 每类一屏 |
| 主题文档（Topic docs） | `docs/<topic>.md` | 仅任务涉及该主题时 | 按需深入 |

两种测试确保分层名副其实――可达性测试: O corpo inteligente deve pular do router no máximo dois saltos para chegar a qualquer regra, portanto o router deve ser ligado por caminho a cada documento de assunto, e não por descrição escrita―― Novidade test: o router deve ser curto o suficiente, para que o revisor tenha cada PR que re leia; é o único meio de evitar que ele fique em silêncio.

```figure
wb-rule-checkoff
```

## 动手实现(Construir)

`code/main.py`提供:

- A regulamentação é carregada para dados de classe.`agent-rules.md`- Resolve.
- `rule_checker.py`式检查函数, cada `check`引用对应一个.
- Por isso, não é necessário que o governo do Estado do Rio de Janeiro se apresente a sua intenção de violar as duas regras.

运行:

```
python3 code/main.py
npx tsx code/main.ts
```

输出:解析后的规则集、运行追踪、逐规则通过或失败,以及保存在脚本旁的 `rule_report.json`- Não.

## Modelo de produção em silêncio)

Três modos de decidir regras de agrupamento pode manter um trimestre, também uma semana de corrompimento.

**编写时标注严重性。**Cada regra é o que é.`severity`- Não .`block`- Não.`warn`Ou `info` Inspector reporting, `block`时拒绝──多数团队早期夸大严重性,截止日期压力下又静默削弱;编写时标注迫使事先校准──配合验证门禁(第 14 阶段 · 38),对任何`block`规则的覆盖都签名写入 `overrides.jsonl`审计日志──

**以规则过期强制审查。**Cada regra é o que é.`expires_at`日期,默认编写后 90 天──未过期规则连续 60 天零违规时,检查器发出警告; 下季度审查要说明保留理由,要降为`info`Data da Cloudflare Produção de Código de AI Review (data de 5169 armazéns executados 131.246 vezes revisado) mostra que o conjunto de regras de prazo de excesso de prazo é evidente para manter cada armazém em 30 条内; não há mecanismo de prazo de excesso de prazo para aumentar para 80 多条, e a maioria nunca foi iniciada.

**Markdown 为源，JSON 为缓存。** `agent-rules.md`é a redacção de documentos;`agent-rules.lock.json`O marcador não entra em cada rodada, pois o marcador só carrega pequenas JSONs pré-construídas e estruturais.`package.json`- Não .`package-lock.json`- Não.`Cargo.toml`- Não .`Cargo.lock`É o mesmo.

## 实际应用(Use It)

Produção:

- Claude Code、Codex、Cursor read rules when meeting starts, rejeitação de movimentos quando citação de regras―
- O OpenAI Agents SDK 护将相同检查注册为输入和输出护──Markdown 提供文档层的支能力,SDK 提供运行时层的支能力(Workbench Surfaces) ⋅
- LangGraph 中断在执行中的节点违反规则时触发──中断处理器读取规则、询问人类,再恢复──

規則集 可在三者之间移植, pois é apenas Markdown加函数名──

## 交付成果(Enviá-lo)

`outputs/skill-rule-set-builder.md`Entrevista de responsáveis por projetos, classificará as instruções existentes em cinco categorias,`agent-rules.md`和检查器──

## 练习(Exercícios)

1. O produto realmente precisa de aumentar a sexta classe, porque não pode ser incluído em uma das cinco classes.
2. 扩展检查器,使规则可携带严重性`block`- Não.`warn`- Não.`info`), relatório de acordo com o relatório geral.
3. O sistema de controle de dados é um sistema de controle de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de
4. Cada regra aumenta 过期 字段──90 天 没有检查失败后,规则进入审查──
5. 找一份真实 `AGENTS.md`Quantas coisas podem ser operadas, quantas coisas são apenas desejos?

## 关键术语(Condimentos-chave)

| 术语 | 常见说法 | 实际含义 |
|------|----------------|------------------------|
| 操作规则（Operational rule） | “真实指令” | 工作台运行时可检查的规则 |
| 愿望规则（Aspirational rule） | “小心” | 没有检查的规则，应删除或升级 |
| 完成定义（Definition of done） | “验收” | 有文件依据、客观的任务完成证明 |
| 阻断级别（Block severity） | “硬规则” | 违规时停止运行，只有运维人员才能批准例外放行 |
| 规则过期（Rule expiry） | “清扫过时规则” | N 天无失败的规则进入退役评审 |

## 延伸阅读(Ler mais)

- [OpenAI Agents SDK 护栏（Guardrails）](https://openai.github.io/openai-agents-python/guardrails/)
- [LangGraph 中断（Interrupts）](https://langchain-ai.github.io/langgraph/how-tos/human_in_the_loop/breakpoints/)
- [Anthropic《构建有效的智能体》（Building Effective Agents）](https://www.anthropic.com/research/building-effective-agents)
- [Rick Hightower，Agent RuleZ：确定性策略引擎（A Deterministic Policy Engine）](https://medium.com/@richardhightower/agent-rulez-a-deterministic-policy-engine-for-ai-coding-agents-9489e0561edf): produção em bloco/alerta/informação  gravidade
- [Cloudflare《大规模编排 AI 代码审查》（Orchestrating AI Code Review at Scale）](https://blog.cloudflare.com/ai-code-review/)- 13,1 mil revisões, regulamentação e experiência
- [microservices.io《GenAI 开发平台，第 1 部分：护栏》（GenAI development platform — part 1: guardrails）](https://microservices.io/post/architecture/2026/03/09/genai-development-platform-part-1-development-guardrails.html)• defesa de profundidade entre as regras e os CI
- [类型检查的合规：确定性护栏（Type-Checked Compliance: Deterministic Guardrails，arXiv 2604.01483）](https://arxiv.org/pdf/2604.01483)O "Lean 4" é o limite superior do "check"
- [logi-cmd/agent-guardrails](https://github.com/logi-cmd/agent-guardrails)O programa de investigação e desenvolvimento de projetos de investigação e desenvolvimento tecnológico (PED) é um dos principais programas de investigação e desenvolvimento de projetos de investigação e desenvolvimento tecnológico.
- 第 14 阶段 · 32: 本规则集嵌入的最小工作台
- § 14 阶段 · 38: Regras de consumo relatório de verificação
- § 14 阶段 · 39: Regras de avaliação de revisão
