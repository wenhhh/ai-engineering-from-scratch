# 编写保留判断空间的规格(Escrever especificações que preservam o julgamento)

> Há regras úteis fixadas e invariavelmente evidenciadas, ao mesmo tempo que abrem opções de implementação reversíveis.

**Type:** Learn + Build
**Languages:** Python（标准库）, TypeScript
**Prerequisites:** 阶段 14 第 50 课
**Time:** 约 75 分钟

## Objectivos de aprendizagem)

- 区分成效、不变量、示例、非目标与证明──
- Marcar as decisões para ser bloqueadas, definidas ou encarregadas.
- Em escolha custo baixo e oposição, manter o espaço de julgamento inteligente.
- 后果或公开行为变化时要求人工检查点──

## 两个糟糕极端 (Dois Extremos Ruins)

As tarefas de prescrição insuficiente impedem as exigências reais do sistema de adivinhação do corpo inteligente; as tarefas de prescrição exceto fazem com que seja realizada de acordo com um projeto que já pode ter sido errôneo.

Há um meio de via executável:

| 方面 | 用途 |
|---|---|
| 成效（Outcome） | 可观察结果 |
| 不变量（Invariants） | 必须始终成立的条件 |
| 示例（Examples） | 揭示意图的具体案例 |
| 非目标（Non-goals） | 有意排除的相邻行为 |
| 决策政策（Decision Policy） | 哪些选择锁定、有界或委托 |
| 证明（Proof） | 完成前需要的证据 |

## 三种决策模式 (Três modos de decisão)

- **锁定（Locked）：**O corpo inteligente deve ser escolhido.
- **有界（Bounded）：**O corpo inteligente pode ser escolhido dentro de uma limitação definida.
- **委托（Delegated）：**O corpo inteligente tem o direito de escolha, e deve ser explicado.

```mermaid
flowchart LR
  D[决策] --> C{后果与可逆性}
  C -->|后果重大| L[锁定]
  C -->|已知安全范围| B[有界]
  C -->|成本低且可逆| A[委托]
  L --> H[人工检查点]
  B --> P[智能体在限制内提出方案]
  A --> I[智能体实现并证明]
```

## 通过示例规定行为 (especificar o comportamento através de exemplos)

Exemplos: um grupo de casos normais, de fronteiras, de falhas e de proibições, que permitam que os construtores e verificadores tenham objetos específicos.

Demonstrar que o exemplo não pode substituir a variação.

## 证明必须匹配主张(Pruva Deve corresponder à alegação)

- 单元测试证明局部函数契约──
- 网络测试证明序列化与传输行为──
- 浏览器操作流程证明界面路径──
- Reagirem a um processo de representação de provas.
- 审计日志证明 O limite de direitos é respeitado.

Não aceites provas de nível inferior para provar a existência de nível superior.

## "Tenho intenção de preservar os desconhecidos "

 regulamentação pode ser dito  implementar qualquer escolha que possa retornar dentro do orçamento do tempo 🏼 🏼 🏼 🏼 🏼 🏼 🏼 🏼 🏼 🏼 🏼 🏼 🏼 🏼 🏼 🏼 🏼 🏼 🏼 🏼 🏼 🏼 🏼 🏼 🏼 🏼 🏼 🏼 🏼 🏼 🏼 🏼 🏼 🏼 🏼 🏼 🏼 🏼 🏼 🏼 🏼 🏼 🏼 🏼 🏼 🏼 🏼 🏼 🏼 🏼 🏼 🏼 🏼 🏼 🏼 🏼 🏼 🏼 🏼 🏼 🏼 🏼 🏼 🏼 🏼 🏼 🏼 🏼 🏼 🏼 🏼 🏼 🏼 🏼 🏼 🏼 🏼 🏼 🏼 🏼 🏼 🏼 🏼 🏼 🏼 🏼 ♀ ♀ ♀ ♀ ♀ ♀ ♀ ♀ ♀ ♀ ♀ ♀ ♀ ♀ ♀ ♀ ♀ ♀ ♀ ♀ ♀ ♀ ♀ ♀ ♀ ♀ ♀ ♀ ♀ ♀ ♀ ♀ ♀ ♀ ♀ ♀ ♀ ♀ ♀ ♀ ♀ ♀ ♀ ♀ ♀ ♀ ♀ ♀ ♀ ♀ ♀ ♀ ♀ ♀ ♀ ♀ ♀ ♀ ♀ ♀ ♀ ♀ ♀ ♀ ♀ ♀ ♀ ♀ ♀ ♀ ♀ ♀ ♀ ♀ ♀ ♀ ♀ ♀ ♀ ♀ ♀ ♀ ♀ ♀ ♀ ♀ ♀ ♀ ♀ ♀ ♀ ♀ ♀ ♀ ♀ ♀ ♀ ♀ ♀ ♀ ♀ ♀ ♀ ♀ ♀ ♀ ♀ ♀ ♀ ♀ ♀ ♀ ♀ 

Quando as provas mudam, as regras também devem evoluir.

## 动手实现(Construir)

实验证契约的各个方面,检查决策模式,并写入 `outputs/executable-specification.json`- Não.

```bash
python3 code/main.py
npx tsx code/main.ts
python3 -m unittest discover code/tests -v
```

A produção será transferida para a produção, mas não será transferida para a produção.

## 练习(Exercícios)

1. O processo de transformação de um só trabalho em norma será de seis aspectos:
2. Usar um constante em vez de dois exemplos.
3. Marcar cada decisão, e explicar a base de cada bloqueio ou seleção.
4. Por cada número de provas adicionadas.
5. 移除一项没有证据或风险依据的约束──

## 延伸阅读(Ler mais)

- [Nuseibeh 与 Easterbrook：需求工程路线图（Requirements Engineering: A Roadmap）](https://www.cs.toronto.edu/~sme/papers/2000/ICSE2000.pdf), discutir os objetivos, especificar as regras, verificar a relação entre o consenso e o desenvolvimento.
- [Zave 与 Jackson：需求工程的四个暗角（Four Dark Corners of Requirements Engineering）](https://doi.org/10.1145/237432.237434), discussão de assuntos ambientais, necessidades e regras.
- [Gotel 与 Finkelstein：需求可追溯性问题分析（An Analysis of the Requirements Traceability Problem）](https://doi.org/10.1109/ICRE.1994.292398), discutir a necessidade de conservação de que é que existe e de que é que se trata.

## 保留产物 (O que você guarda)

- Não .`outputs/executable-specification.json` tornou-se um acordo comum entre os programadores e os revisores artificiais.
