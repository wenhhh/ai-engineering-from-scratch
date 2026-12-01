# 编写保留判断空间的规格(Escribe especificaciones que preserven el juicio)

> La norma es la que fija la constante y la evidencia, al mismo tiempo que abre la opción de realización inversa.

**Type:** Learn + Build
**Languages:** Python（标准库）, TypeScript
**Prerequisites:** 阶段 14 第 50 课
**Time:** 约 75 分钟

## 学习目标 (Objetivos de aprendizaje)

- 区分成效、不变量、示例、非目标与证明──
- La decisión será marcada como un bloqueo, un límite o una comisión.
- En la elección de bajo costo y opcional, mantener el espacio de juicio inteligente.
- 后果或公开行为改变时要求人工检查点──

## 两个糟糕极端(Dos malos extremos)

 Las tareas de falta de regulación obligan a los requisitos reales del sistema de suposición de inteligencia; las tareas de falta de regulación hacen que se realice según un diseño que ya puede haberse producido errores

Hay un camino intermedio útil que puede ejecutarse:

| 方面 | 用途 |
|---|---|
| 成效（Outcome） | 可观察结果 |
| 不变量（Invariants） | 必须始终成立的条件 |
| 示例（Examples） | 揭示意图的具体案例 |
| 非目标（Non-goals） | 有意排除的相邻行为 |
| 决策政策（Decision Policy） | 哪些选择锁定、有界或委托 |
| 证明（Proof） | 完成前需要的证据 |

## 三种决策模式 (Tres modos de decisión)

- **锁定（Locked）：**智能体不得选择――用于公开兼容性、权限、安全、不可逆成本或产品承诺――
- **有界（Bounded）：**智能体可在明确限制内选择;; para buscar presupuesto ̇重试次数、 permitir depender o familiar familiar de la conexión ̇
- **委托（Delegated）：**智能体拥有选择权,并必须解释――用于本地结构、名称、可逆重构和实现细节――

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

## 通过示例规定行为 (especificar el comportamiento a través de ejemplos)

Ejemplo: Un grupo de casos normales, fronteras, fracasos y prohibiciones, que permitan a los constructores y verificadores tener objetos específicos.

Ejemplo no puede sustituir la constante. Un caso no puede demostrar la norma de seguridad universal.

## 证明必须匹配主张(La prueba debe coincidir con la reclamación)

- 单元测试证明局部函数契约──
- 网络测试证明序列化与传输行为──
- 浏览器操作流程证明界面路径──
- De hecho, el hecho de que el Estado miembro haya adoptado un procedimiento de ejecución de la ley no puede ser justificado.
- 审计日志证明 Se respetan los límites de los derechos.

No acepte la evidencia de nivel bajo para demostrar la tendencia de nivel alto.

## Tengo intención de conservar los desconocidos

规则可以说实现可选择任何可以在时间预算内回归的只有读取来源── esto no es un claro, sino que tiene límites con los requisitos de prueba de decisión deliberada encargada──

 Cuando los datos cambian, las normas también deben evolucionar                                                                                                                                                                                                                                                        

## 动手实现(Construirlo)

实验证契约的每方面,检查决策模式,并写入 `outputs/executable-specification.json`¿Qué es eso?

```bash
python3 code/main.py
npx tsx code/main.ts
python3 -m unittest discover code/tests -v
```

La producción se transfiere de la producción a la producción, pero no se adapta a los requisitos del producto.

## 练习(Ejercicios)

1. Se realizarán seis aspectos de la transformación de la obra en el orden del día.
2. Con un constante con dos ejemplos sustituye tres instrucciones de realización.
3.  Marcar cada decisión, y explicar las bases de cada bloqueo o elección.
4. Por cada cantidad de pruebas añadidas.
5.  Remover un elemento sin pruebas o riesgos basados en la obligación

## 延伸阅读(Lea más)

- [Nuseibeh 与 Easterbrook：需求工程路线图（Requirements Engineering: A Roadmap）](https://www.cs.toronto.edu/~sme/papers/2000/ICSE2000.pdf), discutir objetivos, especificar las normas, verificar, poner en común y desarrollar relaciones.
- [Zave 与 Jackson：需求工程的四个暗角（Four Dark Corners of Requirements Engineering）](https://doi.org/10.1145/237432.237434), Discus区环境假设、需求与规则──
- [Gotel 与 Finkelstein：需求可追溯性问题分析（An Analysis of the Requirements Traceability Problem）](https://doi.org/10.1109/ICRE.1994.292398), discutir por qué existe la necesidad de retención y su origen.

## 保留产物 (Lo que guardas)

Mantener`outputs/executable-specification.json` Se convirtió en un convenio común entre los organismos inteligentes programadores y los examinadores artificiales
