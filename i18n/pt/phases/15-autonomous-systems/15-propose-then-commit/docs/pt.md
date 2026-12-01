# O que é que é o "Human-in-the-Loop": "Propõe-Então Compromete")

> O consenso entre os participantes no ciclo de trabalho (HITL) é muito específico: não é uma consulta inteligente, o usuário clique no seu consentimento, mas uma proposta posteriormente apresentada.`interrupt()`配 PostgreSQL 检查点、Microsoft Agent Framework `RequestInfoEvent`、Cloudflare de `waitForApproval()`O que é um desafio é que o governo não tenha feito uma revisão de um acordo com o governo federal.

**Type:** Learn
**Languages:** Python（标准库，带幂等性的先提案后提交状态机）, TypeScript
**Prerequisites:** 阶段 15 · 12（持久执行，Durable execution），阶段 15 · 14（告警触发机制，Tripwires）
**Time:** ~60 分钟

## 问题(O problema)

Em relação a uma operação de um corpo inteligente, o usuário deve decidir se é aprovada. Se for imediatamente decidido, é muito provável que não seja realizada a revisão; se for feita uma revisão de passos definidos, embora seja mais lenta, o resultado será mais confiável.

O modelo HITL de 2023 é o seguinte:  O sistema inteligente quer enviar um e-mail para X 发正文为 Y, aprovação? O sistema de usuário aprovação, todos sentem segurança.

O modelo de apresentação de propostas anteriores de 2026 em HITL, que solicita a conservação até o armazém permanente, juntamente com dados estruturados, e requer a confirmação de que a apresentação de execução e execução dos SDK de gestão inteligente foram realizadas em cada um deles:`interrupt()`、Microsoft Agent Framework `RequestInfoEvent`Cloudflare`waitForApproval()` Apí nome diferente, o modelo de adoção é o mesmo.

## 概念(O conceito)

### Antes de apresentar uma proposta, depois de apresentar uma proposta, a máquina de proposição e depois de compromisso)

1. **提案（Propose）。**智能体生成拟议动作,持久化到存储(PostgreSQL、Redis、Durable Object), incluindo:
   - 意图: Por que fazer
   - Número de dados:
   - 涉及权限: quais são os seus domínios / 文件 / 端点
   - 影响范围(Radio de explosão): pior situação
   - 回滚计划: como retirar após a apresentação
   - 等键(Clé de independência): cada proposta única, re-submitida para devolver o mesmo registro
2. **呈现（Surface）。**O revisor é um homem, não um corpo inteligente.
3. **提交（Commit）。**明确确认,然后执行动作──
4. **验证（Verify）。**执行后回读并确认副作用──验证失败即进入已知异常状态,启动告警──

### 等键(A chave de independência)

等键,瞬时故障后的重试可能重复执行已批准动作──例如, usuário aprovação  de A para B 转账 $100,网络动、工作流重试; apenas aprovação uma vez, mas转账两次──等键将批准绑定到单一唯一副作用,第二次执行为空操作──

Este é o mesmo que o Stripe, AWS API de uso  e outros modelos.

### 持久性: processo de retirada de dados

O processo de espera de aprovação é um estado, não é um processo de conservação do organismo inteligente.`interrupt()`Com PostgreSQL checkpoint co-usage, não dependendo apenas do estado de memória: mesmo dois dias depois de receber a aprovação, o estado do fluxo de trabalho ainda está completo.

### 皮图章式批准与挑战应答(Aplicações de selos de borracha e a mitigação dos desafios e respostas)

默认 HITL 界面(批准 / 拒绝按) produzir rápida, mas não através da verdadeira revisão de aprovação.

- Você entende que isso vai tocar em que recursos?
-  Você já experimentou o impacto do alcance aceitável?
-  quando você não consegue, você tem planos para voltar?

O processo não é feito para aumentar o processo formal, mas para forçar a conclusão necessária de inspeções. Se o revisor não puder fazer uma seleção, deve exigir a clarificação, o tratamento por pessoas mais adequadas ou a rejeição, de acordo com o valor de segurança.

### O que conta como consequência)

Não é necessário apresentar todas as propostas.

- **有实质后果的动作**(始终 HITL): não é possível escrever, não é possível fazer transações financeiras, não é possível fazer comunicações externas, não é possível produzir alterações na base de dados, não é possível fazer operações de sistemas de documentos destrutivos.
- **可逆动作**(quando HITL): local de edição de documentos, pré-publicação de alterações ambientais, cópia de texto de texto.
- **读取与检查**(从不HITL): read文件、列资源、调用只读API。

### 动作后验证 (verificação pós-ação)

 a operação de submissão já foi executada  não é igual à alteração externa esperada já ocorreu .  a condição de rede pode fazer com que o fluxo de trabalho seja errado para que a operação seja bem sucedida, enquanto o final não é realmente preservado .  Portanto, o final de submissão também deve re-leitar o recurso-alvo, confirmar o resultado de execução .`RETURNING`Transações de banco de dados, ou em AWS `PutObject`后调用 `GetObject`- Não.

### 欧盟 AI 法案第 14 条(Lei da UE sobre IA Artigo 14)

Seção 14 Artigo Requisitos da UE Alto risco AI sistema é vigente supervisão artificial  vigente não é um termo de decoração, a regulação expressão explicitamente excluir 皮图章模式 em Microsoft Agent Governance Toolkit 合规文档,带挑战应答的前提议后提交模式能经受第 14 条审查

```figure
mx-propose-then-commit
```

## 实际应用(Use It)

`code/main.py`Usar Python standards library implementing precedentproposal 提交 status机──JSON 文件作为持久存储,等键为: 线_id、action_signature) 的哈希──驱动模拟三种情况:正常批准、瞬时故障后重试(不得重复执行)、默认皮图章与挑战应答流程对比──

## 交付成果(Enviá-lo)

`outputs/skill-hitl-design.md`审查拟议 HITL 工作流是否符合前提案后提交形态,标记元数据、等性、验证、挑战应答缺失──

## 练习(Exercícios)

1. 运行 `code/main.py`, confirmar a proposta aprovada, reprovar a re-exerção, não re-exercar, re-exercar, re-exercar, re-exercar, re-exercar, re-exercar, re-exercar, re-exercar, re-exercar, re-exercar, re-exercar, re-exercar, re-exercar, re-exercar, re-exercar, re-exercar, re-exercar, re-exercar, re-exercar, re-exercar, re-exercar, re-exercar, re-exercar, re-exercar, re-exercar, re-exercar, re-exercar, re-exercar, re-exercar, re-exercar, re-exercar, re-exercar, re-exercar, re-exercar, re-exercar, re-exercar, re-exercar, re-exercar, re-exercar, re-exercar, re-exercar, re-exercar, re-exercar, re-exercar, re-exercar, re-exercar, re-exercar, re-exercar, re-exercar, re-exercar, re-exercar, re-exercar, re-exercar, re-exercar, re-exercar, re-exercar, re-exercar, re-exercar, re-exercar, re-exercar, re-exercar, re-exer, re-exer, re-exer, re-exercar, re-exercar, re-exer, re-exer, re-exer, re-exer,

2. 给提案记录增加 `rollback`字段,模拟验证失败的执行,展示自动触发回滚──

3. 阅读 Microsoft Agent Framework `RequestInfoEvent`文档, encontrar API e ferramentas de jogo em falta de dados, join and explain it

4. Para a acção específica como  para o público Twitter                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                   

5. 选择同步批准吗提示已足够、无需持久存储情况,解释原因及接受风险类别──

## 关键术语(Condimentos-chave)

| 术语 | 常见说法 | 实际含义 |
|---|---|---|
| 先提案后提交（Propose-then-commit） | “两阶段批准” | 持久提案 + 明确提交 + 验证 |
| 幂等键（Idempotency key） | “可安全重试的令牌” | 每提案唯一，第二次执行为空操作 |
| 数据血缘（Data lineage） | “来自哪里” | 导致提案的具体源内容 |
| 影响范围（Blast radius） | “最坏情况” | 动作出错后的影响范围 |
| 橡皮图章（Rubber-stamp） | “快速批准” | 未真实审查就点击批准 |
| 挑战应答（Challenge-and-response） | “强制清单” | 审查者必须明确确认具体问题 |
| RequestInfoEvent | “MS Agent Framework 基本机制” | 带结构化元数据的持久 HITL 请求 |
| `interrupt()` / `waitForApproval()` | “框架基本机制” | LangGraph / Cloudflare 中相同形态的等价实现 |

## 延伸阅读(Ler mais)

- [Microsoft Agent Framework：人在回路](https://learn.microsoft.com/en-us/agent-framework/workflows/human-in-the-loop)- Não .`RequestInfoEvent`、perdurada aprovação―
- [Cloudflare Agents：人在回路](https://developers.cloudflare.com/agents/concepts/human-in-the-loop/)- Não .`waitForApproval()`Com objetos duráveis.
- [Anthropic：在实践中衡量智能体自主性](https://www.anthropic.com/research/measuring-agent-autonomy)O que é que é que é?
- [欧盟 AI 法案第 14 条：人工监督](https://artificialintelligenceact.eu/article/14/)O sistema de vigilância é um sistema de vigilância.
- [Anthropic：Claude 的宪法（2026 年 1 月）](https://www.anthropic.com/news/claudes-constitution)O Conselho de Administração da República da República da Lituânia
