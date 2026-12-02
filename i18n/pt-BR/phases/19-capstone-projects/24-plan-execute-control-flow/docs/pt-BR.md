# 规划与执行控制流 (Planar-Execut Control Flow)

> Não podemos lidar com um plano de falha, mas apenas um livro.

**Type:** Build
**Languages:** Python, TypeScript
**Prerequisites:** 第 13 阶段第 01–07 课、第 14 阶段第 01 课
**Time:** 约 90 分钟

## Objectivos de aprendizagem)
- O plano será representado como uma lista de etapas de classificação, permitindo que o executor possa julgar o progresso e os resultados.
- 按顺序执行步骤,并在失败时受控地将处理权交回规划器──
- Desde o actual jogo (Cursor) re-planejamento, será o último erro colocado no seguinte, para que a próxima versão do plano tenha base.
- Cada vez que você modifica, você pode fazer uma diferença de plano, fazer uma mudança no seu plano de visualização.
-  Forçar a execução de dois orçamentos: 步骤上限和重新规划次数上限──

```figure
cg-plan-replan
```

## 规划与执行,而非思维链(Planar e executar, não cadeia de pensamento)

Pensamento-Cadena) Inteligência (Chain-of-Thought) (Token), Let the loop guess tool调用在哪里结束──规划和执行──规划和执行──规划和执行──规划和执行──规划和执行──规划是运行框架──运行框架──运行框架──运用) (Token),让循环猜测工具调用在哪里结束──规划和执行──规划和执行──规划和执行──规划和执行──规划和执行──规划,执行,执行,执行,执行,执行,执行,执行,执行,执行,执行,执行,执行,执行,执行,执行,执行,执行, execute, execute, execute, execute, execute, execute, execute, execute, execute, execute, execute, execute, execute, execute, execute, execute, execute, execute, execute, execute, execute, execute, execute, execute, execute, execute, execute, execute, execute, execute, execute, execute, execute, execute, execute, execute, execute, execute, execute, execute, execute, execute, execute, execute, execute, execute, execute, execute, execute, execute, execute, execute, execute, execute, execute, execute, execute, execute, execute, execute, execute, execute, execute, execute, execute, execute, execute, execute, execute, execute, execute, execute, execute, execute, execute, execute, execute, execute, execute, execute, execute, execute, execute, execute, execute, execute, execute, execute, execute, execute, execute, execute, execute, execute, execute, execute, execute, execute, execute, execute, execute, execute, execute, execute, execute, execute, execute, execute,

O sistema é composto por duas partes: planejador de gerar o plano e executor do plano de execução.

```text
1. 中止（Abort）   （返回失败，报告错误）
2. 跳过（Skip）    （将步骤标记为失败，继续执行其余步骤）
3. 重新规划（Replan）（将错误交给规划器，从游标位置获取新计划）
```

重新规划让脚本成为智能体──

## Passo 结构(A forma do Passo)

```text
Step
  id              : int           （在同一计划修订版内单调递增）
  tool_name       : str
  args            : dict
  expected_outcome: str           （规划器声明的成功条件）
  result          : Any | None
  error           : str | None
```

`expected_outcome`É um planejador que faz o seu trabalho em um processo de revisão. O executor não é um exame obrigatório.

## 规划器结构(A forma do planejador)

```python
def planner(goal: str, history: list[Step], last_error: str | None) -> list[Step]:
    ...
```

Esta é uma pura função.`goal`é o objetivo do usuário;`history`É executado os passos, preenchidos com resultados e erros;`last_error` Primeira vez de uso  Não,  posterior  cada vez de uso  para as últimas falhas 

O planeador não sabe o executador, o re-teste ou o super-tempo.

## 执行器(O executor)

执行器是一个小型状态机 ()  State Machine () . Cada passo passa por distribuição de máquinas, e o resultado é dividido em três tipos: sucesso, re-planejamento, re-planejamento, re-planejamento, re-planejamento, re-planejamento, re-planejamento, re-planejamento, re-planejamento, re-planejamento, re-planejamento, re-planejamento, re-planejamento, re-planejamento, re-planejamento, re-planejamento, re-planejamento, re-planejamento, re-planejamento, re-planejamento, re-planejamento, re-planejamento, re-planejamento, re-planejamento, re-planejamento, re-planejamento, re-planejamento, re-planejamento, re-planejamento, re-planejamento, re-planejamento, re-planejamento, re-planejamento, re-planejamento, re-planejamento, re-planejamento, re-planejamento, re-e-e-e-e-e-e-e-e-e-e-e-e-e-e-e-e-e-e-e-e-e-e-e-e-e-e-e-e-e-e-e-e-e-e-e-e-e-e-e-e-e-e-e-e-e-e-e-e-e-e-e-e-e-e-e-e-e-e-e-e-e-e-e-e-e-e-e-e-e-e-e-e-e-e-e-e-e-e-e-e-e-e-e-e-e-e-e-e-e-e-e-e-e-e-e-e-e-e-e-e-e-e-e-e-e-e-e-e-e-e-e-e-e-e-e-e-e-e-e-e-e-e-e-e-e-`FAILED`O resultado da reunião.

```mermaid
stateDiagram-v2
    [*] --> EXEC
    EXEC --> NEXT: 成功
    NEXT --> EXEC: n+1 < len(plan)
    NEXT --> DONE: n+1 == len(plan)
    EXEC --> REPLAN: 失败
    REPLAN --> EXEC: 新计划，replans_used < max_replans
    REPLAN --> FAILED: replans_used >= max_replans
    FAILED --> [*]
    DONE --> [*]
```

## 修订时的计划差异 (o plano difere em revisão)

 após o fracasso, o planejador retorna ao novo plano, o executor é lançado contendo três parágrafos `plan.diff`- O que é?

```text
removed: 旧计划中存在、新计划中不存在的步骤标识列表
added  : 新计划中存在、旧计划中不存在的步骤标识列表
revised: tool_name 或 args 已改变的步骤标识列表
```

O rastreador ou interface de usuário pode dar um passo para eliminar, um passo para eliminar, um passo para aumentar a sua capacidade de fazer a diferença.

## 两项硬预算(Dois orçamentos, ambos difíceis)

`max_steps`limitar o número total de execuções de passos na reunião, incluindo execuções após a re-planagem, por defeito, de 12 vezes, tentativas fracassadas também incluídas.  Um plano de cinco passos que falhou no último passo já consumiu cinco execuções; se cada re-planagem de todos os passos re-travessou o passo e renovou os três passos, e o último passo da primeira edição revisada novamente falhou, a conta chega a nove vezes, a segunda edição revisada também precisa de correr novamente os quatro passos, juntando-se 13 vezes.  O executor executará o 12o passo, rejeitando o 13o passo, e`step_budget`Porquê? Não conseguiu.

`max_replans`限制第一次计划后调调规划器的次数,默认五次. 这是更重要的限制. 若规划器连续五次回归同一问题计划,没有此限制就会一直循环,直到触及步骤预算. 限制重调规划器的次数,能更快失败,也让原因更明确.

## 本课的确定性规划器 (o planejador determinista nesta lição)

Este curso não é adaptado a um modelo, mas fornece uma base.`last_error`选择计划的确定性规划器 (Plano determinista)

```text
last_error is None    -> 输出四步计划
last_error 匹配 X     -> 输出绕过 X 的三步计划
last_error 匹配 Y     -> 输出有序放弃的两步计划
其他情况              -> 返回 []（表示无可重新规划的内容）
```

Esta é a única via de transformação do executor de teste: sucesso, replanejamento, replanejamento, replanejamento, replanejamento, orçamento e orçamento de etapas.

## 结果结构(Forma de resultado)

```text
SessionResult
  status      : "completed" | "failed"
  reason      : str     ("goal_met" | "step_budget" | "replan_budget" | "no_plan")
  history     : list[Step]
  revisions   : list[PlanDiff]
  events      : list[Event]
```

O ciclo-quadro do 20o curso pode ler diretamente o resultado. O distribuidor do 23o curso pode executar cada passo, o registro do 21o curso pode verificar os parâmetros de cada passo, o nível de transmissão do 22o curso pode ser exposto ao cliente do modelo através do JSON-RPC.

## 代码阅读指南(Como ler o código)

`code/main.py` definição `PlanExecuteAgent`- Não.`Step`- Não.`PlanDiff`- Não.`SessionResult`及确定性规划器── execução é um único `run(goal)`方法, retornar `SessionResult`◊ diferença de programação através de comparação de etapas e identificação `(tool_name, args)`O que é que se passa?

`code/tests/test_agent.py`覆盖线性成功、 plano no meio do fracasso 重新规划一次、重新规划预算耗尽并回归 `failed:replan_budget`、 passo do orçamento, bem como do formato de eventuais diferenças de planeamento.

## 进一步探索(Vamos mais longe)

接入真实模型后,你可能需要两项扩展──第一,部分计划缓存(Partial-Plan Caching): 六步计划的前三步成功后才失败时,不应重新执行前三步──执行器已经保留历史,规划器只需读取──第二,并行分支(`gather_step`Não é`next_step`), já pode através de um distribuidor e executar dois instrumentos de manipulação.

As duas expansões aumentam a complexidade real. Depois de determinar o comportamento do executor online, a reaposição será mais fácil.
