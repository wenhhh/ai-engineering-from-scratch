# 发现人们实际执行的工作流(Descouvrir le flux de travail que les gens effectuent réellement)

> Les besoins ne sont pas collectés au cours des réunions. Ils sont dispersés dans les mouvements, les changements de méthodes, les enregistrements et les différends.

**Type:** Learn + Build
**Languages:** Python（标准库）, TypeScript
**Prerequisites:** 阶段 14 第 47 课
**Time:** 约 70 分钟

## Objectifs d'apprentissage)

- La mise en œuvre des travaux en cours sera organisée en fonction des éléments de preuve.
- La différence entre observation directe et comportement de transmission ou de conclusion.
- La position de l'obstacle, la relation, le pouvoir et l'état caché.
- 保持不确定主张可见, ne les transforme pas directement en besoins.

## 从当前系统开始( Commencez par le système courant)

Ne demandez pas d'abord ce que les gens veulent.

Chaque étape est enregistrée:

| 字段 | 示例 |
|---|---|
| 行动者（Actor） | 值班工程师 |
| 触发（Trigger） | 生产告警到达 |
| 动作（Action） | 打开告警，然后搜索仪表盘 |
| 输入（Input） | 告警载荷与部署记录 |
| 输出（Output） | 候选服务与负责人 |
| 阻力（Friction） | 在三个工具间切换上下文 |
| 权限（Authority） | 事故指挥者批准写入 |
| 证据（Evidence） | 屏幕录制、事故日志、操作手册 |

工作流不止屏幕所见──il comprend l'attente, la copie, le collage, la révision, l'approuvation, la récupération des erreurs, ainsi que les étapes qui ont été oubliées.

## 证据有强弱 (la preuve est forte)

Utilisation simple des preuves:

1. **直接行为（Direct Behavior）：**观察、追踪、录制或系统事件──
2. **产物（Artifact）：**工单、操作手册、日志、表单或完成的输出──
3. **转述行为（Reported Behavior）：**Quelqu'un décrit comment je fais.
4. **推断（Inference）：**Le groupe a supposé ce qui s'est passé.

Il n'y a que les deux types de comportements qui prouvent directement le comportement actuel.

```mermaid
flowchart TD
  T[触发] --> A1[行动者动作]
  A1 --> H[交接]
  H --> A2[下一位行动者动作]
  A2 --> O[成效]
  E1[直接证据] -.支持.-> A1
  E2[产物] -.支持.-> H
  E3[转述行为] -.支持.-> A2
```

## 寻找四类信息(Chercher pour quatre choses)

- **阻力（Friction）：**Réinitialisation ou rétablissement.
- **隐藏状态（Hidden State）：**Garder des souvenirs, des conversations ou des faits dans les notes personnelles.
- **权限（Authority）：**être autorisés à effectuer des changements majeurs dans le système.
- **异常（Exceptions）：**Le flux de travail normal n'est plus normal.

Les fonctions de l'IA sont souvent en conflit avec les anomalies, car la conception ne prend en compte que les voies normales.

## Ne pas utiliser la moyenne pour les désaccords)

两名用户可能因合理原因执行不同工作流.

- Les différents rôles;
- Classe de risque différente;
- 旧流程与现行流程;
-  différences de compétences professionnelles;
- La politique de la république est différente.

Le flux de travail moyen peut ne pas correspondre à quiconque.

## 动手实现(Cachez-le)

 expérience dans chaque processus de travail étape de stockage des preuves, séquence de vérification et confiance, calculer la proportion de preuves directes,并写入 `outputs/workflow-evidence.json`Il y a une autre.

```bash
python3 code/main.py
npx tsx code/main.ts
python3 -m unittest discover code/tests -v
```

添加部署记录缺失的异常路径──保持主序不变,记录分支从何处开始──

## 练习(Les exercices)

1. Il n'y a pas de personne à interviewer, seulement selon le journal.
2. 访谈用户,并标记 没有直接证据的每一项主张──
3. Ajouter une limite de pouvoir et une étape de récupération ratée.
4. Pour deux flux de travail, ils ne se combinent pas.
5.  trouver une fonction proposée: elle a supprimé les étapes visibles, mais n'a pas changé le travail caché

## 延伸阅读(Profondir la lecture)

- [Nuseibeh 与 Easterbrook：需求工程路线图（Requirements Engineering: A Roadmap）](https://www.cs.toronto.edu/~sme/papers/2000/ICSE2000.pdf)La recherche et l'expérience de la formation et de l'apprentissage sont particulièrement préoccupées par la recherche et l'explication, et non par la simple collecte.
- [Gotel 与 Finkelstein：需求可追溯性问题分析（An Analysis of the Requirements Traceability Problem）](https://doi.org/10.1109/ICRE.1994.292398), pour discuter des difficultés de maintenir la demande et de la relation entre la source et la demande.

## 保留产物(Ce que vous gardez)

Garder à l' écoute`outputs/workflow-evidence.json` La résistance et l'incertitude observées seront transformées en cartes hypothétiques.
