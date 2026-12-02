# O programa de formação em matéria de formação profissional (LLC) é um programa de formação profissional de formação profissional.

> O LLM lançou um conjunto de componentes mais complicados da implementação de software: sem testes de unidades, sem padrões de desativação, sem sinal de atraso. O processo é: 1) padrão de sombra, copiar as solicitações de produção para um modelo candidato, registar e comparar resultados, sem afetar o usuário; pode detectar problemas de distribuição evidentes, mas não garante a qualidade. 2) Lançamento de canários, em 10% → 25% → 50% → 75% → 100% de fluxo de troca gradual, em cada passo imposto, acompanhamento de atraso de cada requisito, custo de cada pedido, erro e taxa de rejeição, distribuição de saída e taxa de usuário. 3) Reaccionabilidade, a diferença de seleção de valor A/B é verificada em segundos não é inequívoca: GPU não pode satisfazer a mesma regra, o mesmo valor de troca de troca de tempo, o mesmo valor de troca de troca de tempo, mesmo que seja possível, pode ser de 15%, por vezes mais rápido, por vezes mais rápido, mas também pode ser de 15%, por vezes mais rápido, se o modelo for usado para completar o mesmo processo de troca de tempo, por vezes mais rápido, por vezes mais rápido, por vezes mais rápido, por vezes, por vezes mais rápido, por vezes, por vezes, por vezes mais rápido, por vezes, por vezes, por vezes, por vezes, por vezes, por vezes, por vezes, por vezes, por vezes, por vezes, por vezes, por vezes, por vezes, por vezes, por vezes, por vezes, por vezes, por vezes, por vezes, por vezes, por vezes, por vezes, por vezes, por vezes, por vezes, por vezes, por vezes, por vezes, por vezes, por vezes, por vezes, por vezes, por vezes, por vezes, por vezes, por vezes, por vezes, por vezes, por vezes, por vezes, por vezes, por vezes, por vezes, por vezes, por vezes, por vezes, por vezes, por vezes, por vezes, por vezes, por vezes, por vezes, por vezes, por vezes, por vezes, por vezes, por vezes, por vezes, por vezes, por vezes, por vezes, por vezes, por vezes, por vezes, por vezes, por vezes, por vezes, por vezes, por

**Type:** Learn
**Languages:** Python（标准库，简化的金丝雀推进模拟器）
**Prerequisites:** 阶段 17 · 13（可观测性），阶段 17 · 21（A/B 测试）
**Time:** ~60 分钟

## Objectivos de aprendizagem)

- 区分影子模式 (→ "Não afeta o comparativo dos usuários")                                                                                                                                                                                                                                                     
- 列出五项 LLM                                                                                                                                                                                                                                                            
- Explicação de por que a incerteza do LLM (até 15%) alterou o significado da publicação.
- Design a rotolha completa em poucos segundos, ou seja, estratégia de troca, em vez de passar algumas horas a redeploga-la.

## 问题(O problema)

Você publicou um novo modelo. Os comentários online mostram que a taxa de precisão aumentou 3%, então foi ativado diretamente na produção.

Estas situações podem ser evitadas. O modelo de sombra pode ser visto por qualquer usuário antes de descobrir 40% de aumento de custos; o sistema de lançamento de um modelo de lançamento pode parar em 10%; o sistema de lançamento de um modelo de lançamento pode ser usado em apenas 30 segundos.

## 概念(O conceito)

### 影子模式(modo sombra)

O modelo candidato recebe a mesma solicitação que o modelo de produção; output only records, não retorna ao usuário, portanto não afeta o usuário.

- output content, comparado com produção
- 词元数量, para calcular a diferença de custo.
- 延迟── Não sei.
- 拒答与错误── Não, não.

Pode detectar custos altos, degradação de duração, mudanças de resposta óbvias e erros de funcionamento claros, mas não pode detectar diferenças de qualidade que o usuário percebe.

### O lançamento do Canário

Em um processo típico, o fluxo de mudança é de 1% → 10% → 25% → 50% → 75% → 100%.

1. **延迟分位数（latency percentiles）**P50、P95、P99。 incumprimento:
2. **每请求成本（cost per request）**• custos em dólares mixtos:
3. **错误与拒答率（error / refusal rate）**5xx 加显然拒答──违规条件: attained 2 倍基准──
4. **输出长度分布（output length distribution）**O valor médio é igual ao P99¬, violação das condições: distribuição ocorre em deslocamento¬.
5. **用户反馈率（user-feedback rate）**• Ponto de trabalho e de apresentação de trabalhos:

### Não-determinismo é a nova variação)

As mesmas entradas e saídas são diferentes.

- GPU 浮点运算不满足结合律, diferentes batches de浮点归约顺序不同.
- Batas de grandes variações, a mesma palavra pode estar localizada em 128 ou 16 batas de pedidos.
- 采样, temperatura >0:

Os resultados da medição mostram que, no mesmo conjunto de avaliações, a taxa de precisão entre diferentes operações varia até 15%.

### 成本是变量 (Costo é uma variável)

O modelo de efeito é bom 20%, mas a cada refação pode ser caro 3 vezes mais.

### O "Rollback" é a arma.

- 策略开关(功能开关系统): porcentagem de modificações na configuração, em poucos segundos pode ser concluída.
- 模型固定(注册表摘要): modelo fixo não será automaticamente atualizado。
- 回滚 = 恢复开关 + 将固定摘要设回上一版本──应花几秒,而不是几小时──

Se o seu serviço tiver de ser re-implementado para voltar a funcionar, deve primeiro reparar isso, reiniciar a publicar.

### 工具( ferramentas)

**Argo Rollouts**- Não .**Flagger**Kubernetes 渐进式交付控制器,可与 Istio/Linkerd 的加权路由集成──

**Istio 加权路由（Istio weighted routing）**O que é o "serviço"

**KServe / Seldon Core**:内置金丝雀能力的模型服务──

**功能开关（feature flags）**Lançamento:Darkly、Flagsmith、Unleash──切换策略,无需重新部署──

### Indicador de frequência de verificação

De acordo com o volume de tráfego, cada 515 minutos de verificação é de 1% de cada minuto de 1.000 pedidos (ou seja, 10 pedidos de entrada em um arco-íris) Por exemplo, cada 515 minutos de janela tem 50150 pontos de dados; suficiente para avaliar o atraso, mas o usuário contra o ruído é maior.

### A/B 步骤可选(A etapa A/B é opcional)

Se o novo modelo for claramente diferente, por exemplo, comportamento, curva de custo ou mudança de linguagem, deve ser realizado A/B testes com 50% de tráfego após a passagem. Se for apenas uma versão melhorada do mesmo comportamento, a passagem pode ser promovida diretamente para 100%.

### 应记住的数字 (números que você deve lembrar)

- Introdução: 1% → 10% → 25% → 50% → 75% → 100%
- Limites de incerteza: a mesma entrada varia em mais de 15% entre diferentes operações.
- 五项金丝雀指标:延迟、成本、错误与拒答、输出长度、用户反──
- 成本门禁:比基准高20%以上即违规──
- Não é apenas um minuto.

```figure
i4-canary-ramp
```

## 动手使用(Use It)

`code/main.py`O relatório de publicação de que estágio cessou, bem como o que provocou o bloqueio.

## 交付成果(Enviá-lo)

本课产 出 `outputs/skill-rollout-runbook.md` Baseado em modelos de candidatura, base e tolerância ao risco, design shadow → 金丝雀 → 100% de solução

## 练习(Exercícios)

1. 运行 `code/main.py`O que é que a linha de ferro está a fazer?
2. A taxa de precisão de novo modelo aumentou 3%, mas o custo por pedido aumentou 18%.
3. Design end to end em menos de 60 segundos, lista de infraestrutura necessária.
4. Suas avaliações mostram incerteza de ±7%... Como definir o limite de erro de comunicação?
5. O modelo de sombra entra em crescimento de 40% antes de ser descoberto.

## 关键术语(Condimentos-chave)

| 术语 | 常见说法 | 实际含义 |
|------|----------------|------------------------|
| 影子模式（Shadow mode） | “复制给新版本” | 将请求发给候选版本用于记录，不影响用户 |
| 金丝雀（Canary） | “渐进流量” | 在门禁约束下逐步向用户发布 |
| 门禁（Gates） | “发布检查” | 阻止继续推进的指标阈值 |
| 非确定性（Non-determinism） | “LLM 波动” | 无法彻底消除的跨运行差异 |
| 策略开关（Policy flag） | “切开关回滚” | 配置层回滚，耗时几秒而非几小时 |
| 模型固定（Model pin） | “注册表摘要” | 对模型版本的不可变引用 |
| Argo Rollouts | “K8s 渐进发布” | Kubernetes 原生金丝雀与回滚控制器 |
| KServe | “推理 K8s” | 提供金丝雀基础能力的模型服务 |
| Istio 加权路由（Istio weighted） | “网格分流” | 服务网格流量拆分器 |

## 延伸阅读(Ler mais)

- [TianPan：在不破坏生产环境的前提下发布 AI 功能](https://tianpan.co/blog/2026-04-09-llm-gradual-rollout-shadow-canary-ab-testing)
- [MarkTechPost：安全部署机器学习模型](https://www.marktechpost.com/2026/03/21/safely-deploying-ml-models-to-production-four-controlled-strategies-a-b-canary-interleaved-shadow-testing/)
- [APXML：高级 LLM 部署模式](https://apxml.com/courses/mlops-for-large-models-llmops/chapter-4-llm-deployment-serving-optimization/advanced-llm-deployment-patterns)
- [Argo Rollouts 文档](https://argo-rollouts.readthedocs.io/)
- [Flagger 文档](https://docs.flagger.app/)
