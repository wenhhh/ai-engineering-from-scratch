# 检查点与回滚(Pontos de verificação e Rollback)

> O processo de trabalho deve ser continuado. O processo de trabalho deve ser interrompido. O contrato deve ser concluído. O processo de trabalho deve ser interrompido. O processo de trabalho deve ser interrompido. Os objetos duráveis podem ser interrompidos durante horas ou semanas.

**Type:** Learn
**Languages:** Python（标准库，检查点与回滚状态机）, TypeScript
**Prerequisites:** 阶段 15 · 12（持久执行，Durable execution），阶段 15 · 15（先提案后提交，Propose-then-commit）
**Time:** ~60 分钟

## 问题(O problema)

持久执行 (第 12 课) 让智能体能在崩后恢复; 先提案后提交 (第 15 课) 让批准操作有可查可见. 持久执行 (第 12 课) 让智能体能在崩后恢复; 先提案后提交 (第 15 课) 让批准操作有可查可见. 持久执行 (第 12 课) 让智能体能在崩后恢复; 先提案后提交 (第 15 课) 让批准操作有可查可见. 持久执行 (第 12 课) 让智能体在崩后恢复; 先提案后提交 (第 15 课) 让批准操作有可查可查可; 让批准操作有可查可查可. 本课将两者结合起来: se a批准操作执行到一半就崩后,恢复后会发生什么?

O sistema de ligação é diferente:

- **LangGraph**Transferir o estado de cada gráfico do ponto de verificação para PostgreSQL.`interrupt()`O que é que é que é?
- **Cloudflare Durable Objects**按键保持状态数小时到数周,将已批准动作的计算与存储放在一起──
- **Microsoft Agent Framework**Em trabalho  exposição `Checkpoint` mecanismo básico,                                                                                                                                                                                                                                                            

Em cada caso, a combinação realmente válida é: 等键防重复执行 + 前置条件检查确认状态仍符合批准时依据 + 动作后验证确认副作用发生 + 验证失败时回滚──

## 概念(O conceito)

### Cada transição persiste)

图状态转移, é um processo de trabalho que passa de um estado designado para outro. 简单实现只在特定提交点持续;生产实现则会持续每次状态转移. 简单实现只在特定提交点持续;生产实现则会持续每次状态转移. 简单实现只增加少量写入,但能从任一记录的状态恢复,并租交接后准确继续执行,可靠性收益远大于成本.

### 租约恢复 (Regulamentação do arrendamento)

O contrato de arrendamento, ou seja, o contrato de arrendamento, que, durante um período limitado, é responsável pela execução da tarefa seguinte, vai expirar, e outro processo pode ler o último ponto de verificação e continuar a executar.

### 等性加前置条件 (Idementidade mais condições prévias)

等性不够──设工作流获准余额 > $1000 时从 A 向 B 转账 $100, submetido , intermédio , recuperação, se apenas verifica, etc.

Cada movimento com resultados concretos requer:

- **幂等键（Idempotency key）**:防重复执行──
- **前置条件检查（Precondition check）**O Estado de Confirmação continua a cumprir o que já foi aprovado.

### 动作后验证 (verificação pós-ação)

工具返回 200不是验证──真实验证重新读取目标状态, confirmar que os efeitos secundários ocorrerão──模式包括:

- Database actualização:`UPDATE ... RETURNING *`, reafirmação de regresso ao estado previsto.
- 邮件发送: enviado em emissão em emissão emissão emissão emissão emissão emissão emissão emissão emissão emissão emissão emissão emissão emissão emissão emissão emissão emissão emissão emissão emissão emissão emissão emissão emissão emissão emissão emissão emissão emissão emissão emissão emissão emissão emissão emissão emissão emissão emissão emissão emissão emissão emissão emissão emissão emissão emissão emissão emissão emissão emissão emissão emissão emissão emissão emissão emissão emissão emissão emissão emissão emissão emissão emissão emissão emissão emissão emissão emissão emissão emissão emissão emissão emissão emissão emissão emissão emissão emissão emissão emissão emissão emissão emissão emissão emissão emissão emissão emissão emissão emissão emissão emissão emissão emissão emissão emissão emissão emissão emissão emissão emissão emissão emissão emissão emissão emissão emissão emissão emissão emissão emissão emissão emissão emissão emissão emissão emissão emissão emissão emissão emissão emissão emissão emissão emissão emissão emissão emissão emissão emissão emissão emissão emissão emissão emissão emissão emissão emissão emissão emissão emissão emissão emissão emissão emissão emissão emissão emissão emissão emissão emissão emissão emissão emissão emissão emissão emissão emissão emissão emissão emissão emissão emissão emissão emissão emissão emissão emissão emissão emissão emissão emissão emissão emissão emissão emissão emissão emissão emissão emissão emissão emissão emissão emissão emissão emissão emissão emissão emissão emissão emissão emissão emissão emissão emissão emissão emissão emissão emissão emissão emissão emissão emissão emissão emissão emissão emissão emissão emissão emissão emissão emissão emissão emissão emissão emissão emissão emissão emissão emissão emissão emissão emissão emissão emissão emissão emissão emissão emissão emissão em nome de deissão emissão em nome de de de deissão emissão emissão emissão emissão emissão emissão em nome de de de de de de de de
- 文件写入:回读文件并计算哈希──
- API 调用: subsequentemente à meta`GET`- Não.

O teste de falha significa estado de anomalia conhecido, iniciação de rolagem.

### 回滚计划( planos de retorno)

Pre-proposição posterior submissão (§ 15 课) de cada um dos seus resultados

- **带内回滚（In-band rollback）**: efeitos secundários reversos directos,`INSERT`后  `DELETE`, Envio após`Send-correction-email`- Não.
- **补偿事务（Compensating transaction）**O que é o "São Paulo"
- **带外回滚（Out-of-band rollback）**O processo de investigação de emergência e de desenvolvimento de novas tecnologias de informação e comunicação

Não é necessário que o sistema de controlo seja aplicado em todos os casos.

### 欧盟 AI 法案第 14 条的运行解读(Lei da AI da UE Artigo 14 leitura operacional)

Seção 14 条要求高风险系统有效人工监督──实施者在运行层解读为:

- O auditor pode consultar o ponto de inspecção.
- Já fiz o exercício, pelo menos uma vez de ponta a ponta.
- O registro de auditoria continua a ser mantido após a nova implantação, o ponto de inspecção deve ser fornecido em um armazém permanente.
- O que é que é que é?

Se o fluxo de trabalho for apresentado em colapso, recuperação, conclusão de efeitos secundários, mas não tiver sido verificado o caminho de regresso, não poderá ser aprovado o artigo 14.o

### 关键失效模式:重复执行(O modo de falha aguda: o duplo executar)

Os acidentes de produção mais comuns no sector:

1. 动作获批, 等键 k⋅
2. 提交开始,执行,返回 200。
3. 持久化已提交状态前崩──
4. 恢复后见已批准但未提交,重新执行
5. Dois efeitos secundários ocorreram.

缓解: execução pre-perdurada  executar 意图,带等键 execução, apenas em movimento após a verificação de sucesso é marcado  já enviado .

```figure
checkpoint-replay
```

## 实际应用(Use It)

`code/main.py`                                                                                                                                                                                                                                                              

## 交付成果(Enviá-lo)

`outputs/skill-rollback-rehearsal.md`Para a proposta de trabalho, o projeto de revisão e a análise de resultados da revisão e da análise de resultados.

## 练习(Exercícios)

1. 运行 `code/main.py`,验证四场景――提交中崩场景需要确认跨重试动作恰好执行一次――

2. Modificação  Pré-exercício, re-execução  Modelo, deixe o estado escrito ocorrer em movimento                                                                                                                                                                                                                                                

3. Para a produção específica, como por exemplo, para Slack, o canal de transmissão de mensagens, o programa de desenvolvimento de projetos, o programa de produção, o programa de produção, o programa de produção, o programa de produção, o programa de produção, o programa de produção, o programa de produção, o programa de produção, o programa de produção, o programa de produção, o programa de produção, o programa de produção, o programa de produção, o programa de produção, o programa de produção, o programa de produção, o programa de produção e o programa de produção, o programa de produção, o programa de produção e a produção de produtos, o programa de produção e a produção de produtos, o programa de produção e a produção de produtos, o programa de produção e a produção de produtos, o programa de produção e a produção, o programa de produção e a produção de produtos e a produção, o programa de produção e a produção de produtos e a partir de produtos.

4. 选择熟悉工作流,找出全部状态转移,标注持久性要求(持久化 / 不持久化),统计当前未持久化的转移──

5. 设计端到端回滚演练测试,运行真实工作流、使其崩、确认回滚路触发──测试断言什么?

## 关键术语(Condimentos-chave)

| 术语 | 常见说法 | 实际含义 |
|---|---|---|
| 检查点（Checkpoint） | “存档点” | 每次图状态转移都持久化 |
| 租约（Lease） | “工作进程声明” | 执行某次运行的短期声明，崩溃后过期 |
| 前置条件（Precondition） | “状态门禁” | 断言状态仍符合获准动作 |
| 动作后验证（Post-action verify） | “回读检查” | 确认副作用确实在目标系统发生 |
| 带内回滚（In-band rollback） | “直接撤销” | 用逆操作逆转副作用 |
| 补偿事务（Compensating transaction） | “SAGA 撤销” | 用新动作抵消原动作 |
| 先标记完成（Mark-as-done-first） | “状态写入顺序” | 从提交返回前持久化已提交状态 |
| 第 14 条（Article 14） | “欧盟 AI 法案人工监督” | 运行要求：可查询检查点、已演练回滚、可审计轨迹 |

## 延伸阅读(Ler mais)

- [Microsoft Agent Framework：检查点与 HITL](https://learn.microsoft.com/en-us/agent-framework/workflows/human-in-the-loop)O sistema de inspecção e de aluguel é de novo estabelecido.
- [Cloudflare Agents：人在回路](https://developers.cloudflare.com/agents/concepts/human-in-the-loop/)Objetos duráveis 作为状态底座。
- [欧盟 AI 法案第 14 条：人工监督](https://artificialintelligenceact.eu/article/14/)A Comissão Europeia
- [Anthropic：在实践中衡量智能体自主性](https://www.anthropic.com/research/measuring-agent-autonomy)O processo de trabalho é de longo prazo.
- [Anthropic：Claude Code Agent SDK 智能体循环](https://code.claude.com/docs/en/agent-sdk/agent-loop):Code de claude Routines 工作流形态。
