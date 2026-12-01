# 评估驱动的智能体开发 (Desenvolvimento de agentes de equilíbrio)

> Antropic 建议:从简单提示词开始,通过全面评估优化,只需要增加多步骤智能体系统――评估不是最后一步,而是驱动第十四阶段所有其他选择的外层循环――

**Type:** Learn + Build
**Languages:** Python（标准库）, TypeScript
**Prerequisites:** 第 14 阶段全部内容。
**Time:** 约 60 分钟

## Objectivos de aprendizagem)

- 列出三个评估层:静态基准、自定义离线、在线生产,以及各自用途──
- 解释评估器优化器的密切循环──
- 描述 2026 years best practice: avaliação e código colocados juntos, em operação no CI, para PR 把关──
- A fase 14 de cada aula está ligada aos exemplos de avaliação gerados por ela.

## 问题(O problema)

O corpo inteligente, através de demonstrações, vai falhar na produção de forma imprevisível. O ponto de partida é que o modelo em geral tem capacidade, e não se o corpo inteligente entrega o produto corretamente. A resposta é a avaliação contínua em três níveis, e irá mapear cada regra e a regra aprendida para o uso de avaliação.

## 概念(O conceito)

### 三个评估层 (três camadas de avaliação)

1. **静态基准（Static benchmarks）**O número de dados verificados ou divulgados no SWE-bench+ é de 32,67% (ou seja, de 32%, ou seja, de 32%, ou de 32%, ou de 32%, ou de 32%, ou de 32%, ou de 32%, ou de 32%, ou de 32%, ou de 32%, ou de 32%, ou de 32%, ou de 32%, ou de 32%, ou de 32%, ou de 32%, ou de 32%, ou de 32%, ou de 32%, ou de 32%, ou de 32%, ou de 32%, ou de 32%, ou de 32%, ou de 32%, ou de 32%, de 32%, ou de 32%, de 32%, de 32%, de 32%, de 32%, de 32%, de 32%, de 32%, de 32%, de 32%, de 32%, de 32%, de 32%, de 32%, de 32%, de 32%, de 32%, de 32%, de 32%, de 32%, de 32%, de 32%, de 32%, de 32%, de 32%, de 32%, de 32%, de 32%, de 32%, de 32%, de 32%, de 32%, de 32%, de 32%, de 32%, de 32%, de 32%, de 32%, de 32%, de 32%, de 32%, de 32%, de 32%, de 32%, de 32%, de 32%, de 32%, de 32%, de 32%, de 32%, de 32%, de 32%, de 32%, de 32%, de 32%, de 32%, de 32%, de 32%, de 32%, de 32%, de 32%, de 32%, de 32%, de 32%, de 32%, de 32%, de 32%, de 32%, de 32%, de 32%, de 32%, de 32%, de 32%, de 32%, de 32%, de 32%, de 32%, de 32%, de 32%, de 32 de 32 de 32 de 31 de 31 de 31 de 31 de 31 de 31 de 31 de 31 de 31 de 31 de 31 de 31 de 31 de 31 de 31 de 31 de 31 de 31 de 31 de 31 de 31 de 31 de 31 de 31 de 31 de 31 de 31 de 31 de 31 de 31 de 31 de 31 de 31 de 31 de 31 de 31 de 31 de 31 de 31 de 31 de 31 de 31 de 31 de 31 de 31 de 31 de 31 de 31 de 31 de 31 de 31 de 31 de 31 de 31 de 31 de 31 de 31 de 31 de 31 de 31 de 31 de 31 de 31 de 31 de 31 de 31 de

2. **自定义离线评估（Custom offline evals）**: para os produtos:
   - LLM 作为裁判 (Langfuse、Fenix、Opik,第 24 课)
   - Baseada em execução:运行补丁,检查测试――
   - Baseado em trilha: seria a sequência de movimentos comparada com o trilha do ouro; OSWorld-Human mostra o número de passos de topo inteligentes para o caminho do ouro 1,42.7 

3. **在线评估（Online evals）**: face向生产:
   - É um bom momento para o meu amigo.
   - 护触发告警 (第 16、21 课) ⋅
   - 逐步成本与延迟跟踪 (cada passo, custos e atrasos de acompanhamento)

### 评估器优化器(Evaluador-optimizador,Antropico)

                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                             

1. 提议者生成输出──
2. 评估器判断──
3. 改进, até que o avaliador determine através.

É a promoção da auto-reforma, § 5o (Classe 5) e para qualquer processo de inteligência que precise de garantia de confiabilidade, pode ser inserido em um ciclo de avaliação e optimização em nível externo.

### 2026 年最佳实践(2026 melhores práticas)

- 评估与代码 
- Todas as relações públicas são feitas em CI.
-                                                                                                                                                                                                                                                               
- Cada um dos cuidados é projetado para um caso de avaliação.
- Cada regra de aprendizagem, como Refleção, regra de aprendizagem pro-fluxo de trabalho, é um exemplo de falha.

### 串联第 14 阶段(Leiando a Fase 14 juntos)

No capítulo 14, a maioria dos cursos gerará exemplos de avaliação, abaixo estão os conteúdos mais típicos:

| 课程 | 生成的评估用例 |
|--------|------------------------|
| 01 智能体循环（Agent Loop） | 预算耗尽、无限循环守卫 |
| 02 ReWOO | 工具失败时规划器正确重规划 |
| 03 Reflexion | 重试时应用学到的反思 |
| 05 Self-Refine/CRITIC | 裁判判定改进后的输出通过 |
| 06 工具使用（Tool Use） | 参数强制转换有效，未知工具被拒绝 |
| 07-10 记忆（Memory） | 检索引用匹配来源，过期事实失效 |
| 12 工作流模式（Workflow Patterns） | 每种模式产生正确输出 |
| 13 LangGraph | 恢复准确重现状态 |
| 14 AutoGen 参与者（Actors） | 死信队列捕获崩溃处理器 |
| 16 OpenAI Agents SDK | 护栏针对正确输入触发拦截 |
| 17 Claude Agent SDK | 子智能体结果返回编排器 |
| 19-20 基准（Benchmarks） | SWE-bench Verified 分数、WebArena 成功率、OSWorld 效率 |
| 21 计算机使用（Computer Use） | 逐步骤安全捕获注入 DOM |
| 23 OTel | 跨度发出必需属性 |
| 26 失效模式（Failure Modes） | 检测器标注已知失败 |
| 27 提示词注入（Prompt Injection） | PVE 拒绝被投毒的检索内容 |
| 28 编排（Orchestration） | 监督者路由到正确专家 |
| 29 运行时形态（Runtime Shapes） | 死信队列处理 N% 的失败 |

Se o conjunto de avaliação tiver casos de uso para cada linha, você já cobre a parte central da fase 14.

### 评估驱动开发的失效点 (em que o desenvolvimento orientado pela avaliação falha)

- **没有基线（No baseline）。** sem avaliação do estado normal final conhecido, difícil de interpretar, 
- **LLM 裁判缺乏事实依据（LLM-judge without grounding）。**裁判也会幻觉──采用Critic 模式 (第 05 课), usar ferramentas externas para julgar fornecer base──
- **对评估过拟合（Over-fitting to evals）。** a avaliação da utilização de produtos de qualidade e de qualidade,
- **不稳定评估（Flaky evals）。**Não-confiança de uso caso de erro de comunicação, deve ser fixado com o estado de conservação de sementes.

```figure
ae-eval-three-layers
```

## 动手实现(Construir)

`code/main.py`É usado o padrão de implementação do quadro de avaliação de execução:

- 带类别(marca de referência、custom、online) de uso
- Esperem a sua escrita.
- 评估器优化器循环: 提议、判断、改进, até que seja aprovado ou atingido o número máximo de rotas.
- CI 门禁:汇总通过率,以及相对基线的回归──

运行:

```
python3 code/main.py
npx tsx code/main.ts
```

输出: caso a caso através ou fracaso 归归标志 CI 门禁裁决。

## 实际应用(Use It)

- A avaliação dos exemplos de uso escritos no mesmo armazém de código do corpo inteligente.
- Cada PR é executado através de CI.
- Voltando a fazer a construção fracassar.
- continuo seguimento de taxa de passagem
- Cada falha de produção está ligada a um novo caso de uso.

## 交付成果(Enviá-lo)

`outputs/skill-eval-suite.md`Para a construção de produtos inteligentes, três níveis de avaliação de conjunto, incluindo CI 门禁和回归跟踪.

## 练习(Exercícios)

1. 選一次生产失败,编写可复现的评估用例──智能体现在能通过吗?
2. Para a sua própria área de construção contendo fatos, linguagem, alcance de três dimensões de LLM                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                      
3. A avaliação dos conjuntos de infraestrutura para a construção de infraestruturas, de volta >= 5% 
4. Indicador de eficiência de tráfego: Quantos passos o corpo inteligente levou em relação ao tráfego de ouro?
5. O que é necessário para que a fase 14 seja reformulada em um conjunto de exemplos de avaliação?

## 关键术语(Condimentos-chave)

| 术语 | 常见说法 | 实际含义 |
|------|----------------|------------------------|
| 静态基准（Static benchmark） | “现成评估” | SWE-bench、GAIA、AgentBench、WebArena、OSWorld |
| 自定义离线评估（Custom offline eval） | “领域评估” | 针对产品形态使用 LLM 裁判、执行或轨迹评估 |
| 在线评估（Online eval） | “生产评估” | 会话回放、护栏告警、成本和延迟跟踪 |
| 评估器优化器（Evaluator-optimizer） | “提议—判断—改进” | 迭代直到裁判判定通过 |
| CI 门禁（CI gate） | “合并阻断器” | 评估回归时使构建失败 |
| 基线（Baseline） | “最后已知正常状态” | 用于检测回归的参考分数 |
| 轨迹效率（Trajectory efficiency） | “相对黄金轨迹的步骤数” | 智能体步骤数除以人类专家最少步骤数 |

## 延伸阅读(Ler mais)

- [Anthropic《构建有效的智能体》（Building Effective Agents）](https://www.anthropic.com/research/building-effective-agents)A partir de simples, avaliar o seu desempenho
- [OpenAI，SWE-bench Verified](https://openai.com/index/introducing-swe-bench-verified/): artificial 选基准
- [Berkeley 函数调用排行榜（Function Calling Leaderboard）](https://gorilla.cs.berkeley.edu/leaderboard.html): ferramentas utilizando
- [Langfuse 文档](https://langfuse.com/)A avaliação e a reintegração das práticas
