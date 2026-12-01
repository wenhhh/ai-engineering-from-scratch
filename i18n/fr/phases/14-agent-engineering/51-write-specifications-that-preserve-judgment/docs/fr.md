# 编写保留判断空间的规格(Écrire des spécifications qui préservent le jugement)

> Il existe des règles utiles pour fixer l'imvariabilité et la preuve, tout en ouvrant des options de réalisation inverse.

**Type:** Learn + Build
**Languages:** Python（标准库）, TypeScript
**Prerequisites:** 阶段 14 第 50 课
**Time:** 约 75 分钟

## Objectifs d'apprentissage)

- 区分成效、不变量、例、非目标与证明──
- La décision est marquée par un verrouillage, une limite ou un mandat.
- En choisissant un coût faible et à l'inverse, il faut garder un espace de jugement intelligent.
- Les résultats ou les changements de comportement public nécessitent un contrôle artificiel.

## Deux mauvais extrêmes)

Les tâches de la réglementation insuffisante obligent les exigences réelles du système de spéculation de l'intelligence; les tâches de la réglementation trop détaillées le rendent conforme à une conception qui pourrait avoir été mise en œuvre de manière erronée.

Le moyen moyen d'utilisation est celui d'exécuter le contrat:

| 方面 | 用途 |
|---|---|
| 成效（Outcome） | 可观察结果 |
| 不变量（Invariants） | 必须始终成立的条件 |
| 示例（Examples） | 揭示意图的具体案例 |
| 非目标（Non-goals） | 有意排除的相邻行为 |
| 决策政策（Decision Policy） | 哪些选择锁定、有界或委托 |
| 证明（Proof） | 完成前需要的证据 |

## 三种决策模式(Tre modes de décision)

- **锁定（Locked）：**智能体不得选择――用于公开兼容性、权限、安全、不可逆成本或产品承诺――
- **有界（Bounded）：**智能体可在明确限制内选择──用于搜索预算、重试次数、允许依赖或已知接口家族──
- **委托（Delegated）：**智能体 possède le droit de choix,并必须解释──用于本地结构、名称、可逆重构和实现细节──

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

## 通过示例规定行为(Specifier le comportement par des exemples)

Il est possible de trouver des solutions à la question de la sécurité et de la sécurité dans les pays en développement.

Les exemples ne peuvent pas remplacer la quantité de changements.

## 证明必须匹配主张(Démonstration doit être conforme à la réclamation)

- 单元测试证明局部函数契约──
- 网络测试证明序列化与传输行为──
- 浏览器操作流程证明界面路径──
- Révélation de la preuve de représentation des cas
- Les limites des droits sont respectées.

Ne prenez pas de preuves de basse échelle pour prouver la volonté de haute échelle.

## Il y a des projets qui ne sont pas connus.

La réglementation peut être dite  réaliser tout ce qui peut être choisi et qui peut être retourné dans le budget du temps .

 Lorsque les preuves changent, les règles doivent également être développées                                                                                                                                                                                                                                                       

## 动手实现(Cachez-le)

实验证契约的每一个方面,检查决策模式,并写入 `outputs/executable-specification.json`Il y a une autre.

```bash
python3 code/main.py
npx tsx code/main.ts
python3 -m unittest discover code/tests -v
```

La production et la rédaction des décisions vont de la localisation à la mise en charge.

## 练习(Les exercices)

1. Les six aspects de la transformation des travaux seront examinés.
2. Avec un immutable et deux exemples, remplacer trois articles de mise en œuvre de l'ordre.
3.  marquer chaque décision, et expliquer les bases de chaque choix ou de chaque choix.
4. Pour chaque non-changement, ajouter des preuves de preuve.
5. 移除一项没有证据或风险依据的约束──

## 延伸阅读(Profondir la lecture)

- [Nuseibeh 与 Easterbrook：需求工程路线图（Requirements Engineering: A Roadmap）](https://www.cs.toronto.edu/~sme/papers/2000/ICSE2000.pdf), débattre de la relation entre les objectifs, les spécifications, les vérifications, le consensus et l'évolution.
- [Zave 与 Jackson：需求工程的四个暗角（Four Dark Corners of Requirements Engineering）](https://doi.org/10.1145/237432.237434), discussion de la situation environnementale, des besoins et des spécifications.
- [Gotel 与 Finkelstein：需求可追溯性问题分析（An Analysis of the Requirements Traceability Problem）](https://doi.org/10.1109/ICRE.1994.292398), débattre de la nécessité de conserver sa nature et de son origine.

## 保留产物(Ce que vous gardez)

Garder à l' écoute`outputs/executable-specification.json`Il est devenu un accord commun entre les organismes intelligents et les examinateurs artificiels de programmation.
