# 失败模式:MAST、群体思维、单一化与级联错误(Modos de falha  MAST, Groupthink, Monocultura, Erros em cascata)

> O sistema de referência de 2026 é:**MAST**(Cemri 等,NeurIPS 2025,arXiv:2503.13657) ―― é originado em 7                                                                                                                                                                                                                                                  **41–86.7% 的失败率** três categorias fundamentais:**规范问题（Specification Problems）**(41,77%), incluindo o papel discriminatório, a definição das tarefas e a definição das tarefas;**协调失败（Coordination Failures）**(36,94%), incluindo o problema de comunicação, o estado de ausência;**验证缺口（Verification Gaps）**(21,30%), incluindo a falta de verificação, a falta de verificação de qualidade,**群体思维（Groupthink）**Familias(arXiv:2508.05687) Mais adiante incluem: single化塌(同基础模型 → 相关失败) ̇从众偏差(智能体强化彼此错误) ̇心智理论不足、混合动机动态、级联可靠性失败。级联案例:支付失败触发单重试,订单重试触发库存重试,最终压库存服务的重试风暴(几秒内负载变化10倍,需要断机) ̇ memorização: um fantasma de um organismo inteligente entra em memória compartilhada, 下游智能体将其成现实;准确逐渐降低,使根因诊断困难──**STRATUS**O relatório (NeurIPS 2025) , utilizando testes / diagnósticos / verificações inteligentes especializados, pode aumentar a taxa de sucesso de sua redução para 1,5 vezes.

**Type:** Learn
**Languages:** Python (stdlib), TypeScript
**Prerequisites:** Phase 16 · 13 共享记忆（Shared Memory）, Phase 16 · 14 共识与拜占庭容错（Consensus and BFT）, Phase 16 · 15 投票与辩论拓扑（Voting and Debate Topology）
**Time:** ~75 分钟

## 问题(Problema)

O número de sistemas inteligentes que falham em tarefas reais é de 4186.7% (Cemri 等) em 2025 para 7 MAS de código aberto 测得)  Isso não pode ser feito por mais alguns sistemas inteligentes 调试解决── fracassos têm razões estruturais── MAST 分类体系提供类别── 本课将各类映射到具体检查,诊断和缓解模式,让这些数字不再显得任意──

A prática de produção de 2026 é considerar o modelo de falha como um modelo de entrada de design.

## 概念(Concept)

### MÁST 类别(categórias MÁST)

**规范问题（Specification Problems，占失败的 41.77%）。**智能体任务定义不够严密――, por exemplo:

- 角色歧义: dois seres inteligentes se consideram censores.
- 任务规则不足: apenas diz 总结这个, enquanto o usuário quer um ângulo específico
- Sucesso estándares implica: o corpo inteligente não pode julgar se é bem sucedido.

缓解措施:
- 编写显式角色契约──每个智能体的提示说明它做什么,*以及不做什么*──
- Para cada tarefa, a definição deve ser apresentada.
- 执行前规范检查:调度前,由独立智能体审查任务定义──

**协调失败（Coordination Failures，36.94%）。**Comunicação ou estado de incapacidade.

Por exemplo:
- 两个智能体未同步就更新共享状态──
- 智能体之间消息丢失 (quadrão não consegue fazer nada)
- 状态漂移:智能体 A 认为任务完成,智能体 B 仍在执行──

缓解措施:
- 具有乐观并发控制的版本化共享状态──
- 关键消息采用显式确认 (): Continuar novamente até receber a confirmação.
- 定期進行狀態同步检查点,提前检测漂移──

**验证缺口（Verification Gaps，21.30%）。**Não houve controlo independente da exportação.

Por exemplo:
- Um corpo inteligente afirma ser bem sucedido, mas não tem provas.
- 智能体链中的每一环都信任前一环的输出──
- 涌现的组合行为缺少测试覆盖──

缓解措施:
- 独立验证智能体 (第 13 课) ∼只读、独立访问来源──
- 显式交接契约:B 开始前,A de saída deve passar por um inspector C。
- 记录结果, para que o assunto seja analisado.

### GROUP THINK FAMILY, arXiv: 2508.05687)

Quando os seres inteligentes se igualam ou se imitam, surgem cinco fracassos relacionados:

**单一化坍塌（Monoculture collapse）。**Paralelamente, o modelo de formação ou o treinamento de dados → 相关错误──三智能体共享一个LLM 时,也共享其幻觉──

**从众偏差（Conformity bias）。**O corpo inteligente é o maior ou mais confiante parceiro de voz, mesmo que o outro seja errado.

**心智理论不足（Deficient ToM）。**O "inteligência" não pode construir a fé um do outro, coordinar-se.

**混合动机动态（Mixed-motive dynamics）。**O incentivo para a evolução do corpo inteligente é o resultado intermediário, mas não pode satisfazer qualquer um dos dois.

**级联可靠性失败（Cascading reliability failures）。**O erro de um componente é causado pelo erro de um componente.

### 级联案例:重试风暴 (exemplo em cascata)

典型的2026年事故模式:

```
支付服务有 10% 的请求失败
   ↓
订单智能体重试支付（采用指数退避，但做法简单）
   ↓
每次重试都进行新的订单库存检查
   ↓
库存服务承受正常值 2 倍的负载
   ↓
库存服务开始超时
   ↓
每个订单都重试库存检查
   ↓
库存服务承受正常值 10 倍的负载
   ↓
集群宕机
```

修复方式很经典:**熔断器（circuit breakers）** Quando a taxa de erro excede o valor, através do caixe ou do resultado em formato embutido, retornar o caminho mais curto.

O interruptor é uma das poucas medidas de alívio do fracasso de vários sistemas inteligentes que podem ser usadas diretamente a partir de sistemas distribuídos sem necessidade de modificação.

### Recuperar o processo de envenenamento da memória, revisitar)

Reconsiderando a 13a lição: um corpo inteligente transforma-se em um fato de memória compartilhada, o corpo inteligente baseia-se em um fato contaminado.

Os sintomas são a taxa de precisão que diminui gradualmente. Não se desmorona, mas é difícil identificar a causa da sua lenta deslocação.

缓解措施: 仅添日志、来源追踪、不可被写入的验证者──第 13 课已介绍──

### STRATUS:用于失败检测的专门智能体 (agentes especializados para detecção de falhas)

STRATUS(NeurIPS 2025) Relatório, deployment:

- **检测智能体（Detection agent）。**观察症状模式(高分歧、重试突增、准确率漂移)
- **诊断智能体（Diagnosis agent）。**De acordo com os sintomas, a hipótese pode ser causada pelo
- **验证智能体（Validation agent）。** Após a implementação de medidas de alívio, se os sintomas do exame foram eliminados.

É o que vai ser o SRE 风格 应应应应应用于智能体系统──三角色都是具有专门提示的 LLM 智能体──

### 失败模式审计 (Auditão de modo de falha)

Uma das melhores práticas de 2026 é a de realizar o auditório de padrões de fracasso em cada trimestre (e em cada versão importante)

1. **轨迹样本（Trace sample）。**收集约1000 条真实执行轨迹──
2. **分类（Categorize）。**O que é que se passa com o sistema de gestão de dados?
3. **计算分类失败率（Compute failure-by-category rate）。**Que tipos dominam o teu sistema?
4. **排序缓解措施（Rank mitigations）。**Qual é a reforma que elimina mais falhas?
5. **选择 2–3 项缓解措施（Pick 2-3 mitigations）。**实施,并下季度重新审计──

Continuar a executar esta norma é mais importante do que escolher concretamente.

### 系统静默失败时(Quando os sistemas falham silenciosamente)

O sistema mais perigoso de falha é o silêncio da verdade. O sistema pode ser monitorado. O sistema que parece ser razoável, mas que produz erros, não pode passar por um teste de registro de falhas.

应投入:
- 基于抽样的人工审查──
- 黄金数据集回归测试──
- Para importantes saídas, realizarem-se inspecções de intervalo entre os sistemas inteligentes.

### 失败与缓慢失败 (Falha versus fracasso lento)

Alguns fracassos acontecem imediatamente, outros acontecem lentamente.

Prática de engenharia de 2026: para o desacelerado fracaso de um indicador de função, em漂移成为可见错误前捕捉它――一致率、重试率、输出长度分布、相邻智能体版本间的编辑距离, são indicadores de função úteis――

```figure
a5-retry-cascade
```

## 动手构建(Construir)

`code/main.py`实现:

- `FailureTaxonomy`:将模拟事故归归 MAST + 群体思维类别──
- `CircuitBreaker`Modelo clássico: taxa de erro superior ao valor
- `RetryStormSimulator`O que é que é o que é o que é o que é o que é o que é o que é o que é o que é o que é o que é o que é o que é o que é o que é o que é o que é o que é o que é o que é o que é o que é o que é o que é o que é o que é o que é o que é o que é o que é o que é o que é?
- `DetectionAgent`O que é um sistema de gestão de dados?

运行:

```
python3 code/main.py
npx tsx code/main.ts
```

预期输出:
- 无断器的重试风暴:库存错误暴增 (断器的重试风暴:库存错误暴增)
- Há um módulo de resposta de baixa qualidade.
- 检测智能体标记该模式,并指出 MAST 类别──

## 实际使用(Use It)

`outputs/skill-mast-auditor.md`Para sistemas multi-inteligentes executar MAST 风格失败模式审计──轨迹 → 分类 → 缓解措施排序──

## 交付上线(Navio Ele)

O modelo de falha do ambiente de produção:

- **每季度进行 MAST 审计（MAST audit per quarter）。**Não apenas fazer auditoria anual. Quando o sistema cresce, a classe de distribuição muda.
- **处处部署熔断器（Circuit breakers everywhere）。**Cada emissor de serviço dependente deve ter um nível de erro de 510% em cada estação de saída.
- **黄金数据集（Golden datasets）。**O tipo de teste de regresso é feito por meio de um teste de retorno.
- **STRATUS 三角色（STRATUS trio）。**检测 + 诊断 + 验证智能体监控生产── desde que o teste do inteligente corpo começou; sintomas mais ruídos aumentam quando o diagnóstico──
- **失败预算（Failure budget）。**Por exemplo, a taxa de falha é definida como SLO.

## 练习(Exercícios)

1. 运行 `code/main.py`── confirmação 断器限制了重试风暴──改变失败值并观察权衡──
2. Realizar um**缓慢失败代理指标（slow-failure proxy）**A taxa de coincidência é de aproximadamente 0,5% em relação ao número de unidades de produção.
3. 阅读 Cemri 等(arXiv:2503.13657) ――select its 7 个 MAS 系统中的一个,映射前三大失败类别──这些与 MAST的预测相比怎么样?
4. 阅读群体思维论文(arXiv:2508.05687) 指出五种模式中,哪种最难在生产环境检测提出一个代理标标──
5. Para que você entenda que um sistema multi-inteligente que concebe STRATUS 风格检查,诊断,验证三角色――检查关注哪些症状?检查推什么缓解措施?验证如何确认它们有效?

## 关键术语(Condimentos-chave)

| 术语 | 常见说法 | 实际含义 |
|------|----------------|------------------------|
| MAST | “2026 年分类体系” | Cemri 2025；3 个根本类别 + 14 种失败子类型。 |
| 规范问题（Specification Problem） | “角色歧义” | 任务或角色定义不足，智能体不知道该做什么。 |
| 协调失败（Coordination Failure） | “状态漂移” | 智能体之间通信或同步故障。 |
| 验证缺口（Verification Gap） | “无人检查” | 未经独立验证就接受输出。 |
| 群体思维家族（Groupthink family） | “同质化失败” | 单一化、从众、ToM 不足、混合动机、级联。 |
| 单一化坍塌（Monoculture collapse） | “相同模型，相同幻觉” | 共享基础模型或训练数据导致的相关错误。 |
| 重试风暴（Retry storm） | “级联错误放大” | 一次失败触发重试，放大下游负载。 |
| 熔断器（Circuit breaker） | “按错误率快速失败” | 错误率超过阈值时断开，以默认结果短路返回。 |
| STRATUS | “事故响应三角色” | 检测 + 诊断 + 验证智能体。缓解成功率提高到 1.5 倍。 |
| 记忆投毒（Memory poisoning） | “幻觉传播” | 共享记忆事实被污染，下游智能体据此推理。 |

## 延伸阅读(Ler mais)

- [Cemri 等：多智能体 LLM 系统为何失败？（Why Do Multi-Agent LLM Systems Fail?）](https://arxiv.org/abs/2503.13657)MAST, NeurIPS 2025:
- [多智能体 LLM 中的群体思维失败（Groupthink failures in multi-agent LLMs）](https://arxiv.org/abs/2508.05687)A partir de um sistema de cinco classes.
- [STRATUS：用于 MAS 事故响应的专门智能体（specialized agents for MAS incident response）](https://neurips.cc/)O novo programa de investigação é o NeurIPS 2025 论文集条目(检测 + 诊断 + 验证) 👇
- [Release It!：稳定性模式（stability patterns，Nygard）](https://pragprog.com/titles/mnee2/release-it-second-edition/)O que é o "Classical Breakdown"?
- [Anthropic：多智能体研究系统（Multi-agent research system）](https://www.anthropic.com/engineering/multi-agent-research-system)A produção é uma das principais causas de que a indústria da indústria da indústria da indústria da indústria da indústria da indústria da indústria da indústria da indústria da indústria.
