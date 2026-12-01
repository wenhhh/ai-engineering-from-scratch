# Dans les résultats apparaissent avant la conception de succès des indicateurs de réussite de conception avant l'existance du résultat)

> 测量应回答决策问题,而非装饰仪表盘──从目标出发,推导问题,再选择能回答问题的最小指标集合──

**Type:** Learn + Build
**Languages:** Python（标准库）, TypeScript
**Prerequisites:** 阶段 14 第 47、51 课
**Time:** 约 70 分钟

## Objectifs d'apprentissage)

- Les objectifs de réalisation sont les objectifs de la réalisation.
- 观察结果前定义值、窗口、来源与方向──
- La mise en œuvre de l'indicateur de performance et de l'indicateur de réaction
- 让评估证据匹配建设必须支持的决定──

## 目標、問題、度量(Objectif, Question, Métrique)

De l'objectif à la première:

> 缩短识别受影响服务的时间,同时不增加不安全操作──

推导问题:

- Vous avez une bonne idée de ce que vous faites ?
- Quelle est la proportion de services identifiés correctement ?
- Le diagnostic est-il maintenu en lecture ?
- Le flux de travail augmente-t-il la charge de travail des agents de police ou des opérateurs?

Ensuite, on choisit de transformer ces questions en indicateurs de mesure exploitables.

```mermaid
flowchart LR
  G[目标] --> Q1[成效问题]
  G --> Q2[风险问题]
  Q1 --> M1[成效指标]
  Q2 --> M2[护栏指标]
  M1 --> D[决策规则]
  M2 --> D
```

## Indice de nécessité de contrat

Chaque indicateur nécessite:

| 字段 | 示例 |
|---|---|
| 名称（Name） | `median_identification_seconds` |
| 方向（Direction） | 至多 |
| 阈值（Threshold） | 120 |
| 窗口（Window） | 十次事故回放 |
| 来源（Source） | 回放事件日志 |
| 人群（Population） | 试点中的值班工程师 |
| 类型（Kind） | 成效或护栏 |

无源与窗口,数字无法复现; 无值,数字无法驱动决定──

## Les résultats, la garde-corps et la contre-métrie)

- **成效指标（Outcome Metric）：**L'état de l'économie s'améliore-t-il ?
- **护栏（Guardrail）：**Le règlement (CE) no 1272/97 a été adopté par le Conseil européen.
- **反向指标（Counter-metric）：**L'amélioration locale va-t-elle déplacer les coûts ou les dommages vers d'autres endroits?

Pour les accidents, il n'y a que la rapidité insuffisante, la précision, la production, l'écriture, le volume de travail des opérateurs et les signalements de défaillance, et les résultats sont rapidement mais pas sûrs.

## 离线与在线证据(Démonstrations hors ligne et en ligne)

L'offre en ligne contribue à la répétitivité et à la couverture des frontières. Les essais de bordures contribuent à observer les réels comportements, la confiance et l'impact des flux de travail.

Utiliser les moyens de répondre aux questions de décision actuelles, obtenir les preuves les plus faibles du coût.

## Précédent, recommencer à mesurer

En voyant les résultats, écrivez les résultats explicites en passant, échouez ou ne savez pas comment traiter chacun de vous.

Par exemple:

- 通过: service identification correct rate au moins 0,9, temps moyen jusqu'à 120 secondes;
-  failure: toute production enregistrée ou un taux de réussite inférieur à 0,75;
- 模糊: amélioration petite et grande, besoin de plus de réaccueil.

## 动手实现(Cachez-le)

实验证测量计划, évaluation contenant la valeur limite de la valeur, enregistrement de la valeur manquante,并写入 `outputs/measurement-report.json`Il y a une autre.

```bash
python3 code/main.py
npx tsx code/main.ts
python3 -m unittest discover code/tests -v
```

 Éliminer les indicateurs, observer pourquoi même si les indicateurs de résultats sont toujours là, le plan échouera également.

## 练习(Les exercices)

1. Il y a trois questions à poser à propos d'un objectif de réalisation:
2. Ajouter un indicateur inversé qui peut détecter le coût de transfert vers un autre rôle.
3. Pour chaque indicateur, définissez la source, le groupe et la fenêtre.
4. Il y a aussi des différences entre les deux.
5. Trouver un indicateur facile à collecter mais incapable de changer la décision, le déplacer.

## 延伸阅读(Profondir la lecture)

- [Basili：软件建模与测量，目标／问题／度量范式（Software Modeling and Measurement: The Goal/Question/Metric Paradigm）](https://drum.lib.umd.edu/items/8119803a-362b-42ec-b6ce-2311713e7236), débattez de mesures exploitables à partir d'objectifs précis.
- [Basili、Caldiera 与 Rombach：目标—问题—度量方法（The Goal Question Metric Approach）](https://www.cs.toronto.edu/~sme/CSC444F/handouts/GQM-paper.pdf), discutera de cette méthode utilisée comme un système de contre-action et d'amélioration.

## 保留产物(Ce que vous gardez)

Garder à l' écoute`outputs/measurement-report.json` Elle définit le type original, le test ou la phase de production 
