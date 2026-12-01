# 生产环境模型监控:数据漂移与概念漂移(Monitoring Models en production  Drift de données et Drift de concepts)

> Lorsque le modèle déployé ne fonctionne pas, il ne sort généralement aucun message d'erreur. Lorsque le monde réel s'éloigne progressivement des données de formation, il revient toujours à la normale, à condition d'être parfaitement surveillé pour exposer cette faille.

**Type:** Build
**Languages:** Python, TypeScript
**Prerequisites:** 阶段 2，第 09 课（模型评估）、第 16 课（异常检测）与第 19 课（机器学习系统设计）
**Time:** ~110 分钟

## Objectifs d'apprentissage)

- Sur quatre niveaux, sélectionnez les signaux de surveillance: système santé, entrée en fonctionnement, prévision du modèle et résultats de l'entreprise
- 根据联合分布中发生变化的因子,区分协变量漂移 (département de différence)
- De la réalisation de l'indicateur de stabilité des groupes à zéro (PSI) 双样本 Kolmogorov-Smirnov 统计量以及卡方检查
- Comparé à la fenêtre de référence fixe et à la fenêtre actuelle de glissement, expliquez la taille de la fenêtre comment peser le bruit et le retard de réponse
-  concevoir un ensemble combiné de mesures d'effet ∞ plusieurs contrôles de correction et de régularisation des règles de contact stratégies de prévention, suppression des erreurs de communication
- 判断哪类漂移需要重新训练 哪类需要先收集新标签 哪类无需立即操作

## 问题(Le problème)

Un modèle de paiement contrôlé par le vent avec un taux d'exactitude de 95% est en ligne. Deux mois plus tard, une campagne de marketing a conduit à un prix plus élevé pour les clients App nouveaux utilisateurs; quatre mois plus tard, les fraudes moléculaires ont changé le mode d'emploi, les transactions de sécurité originales ont commencé à devenir souvent refuser ((Chargeback) ◊

Pendant ce temps, le modèle de service a répondu à chaque requête HTTP 200, la requête a été retardée, il n'y a pas eu d'erreur dans le journal. Le premier signal que l'équipe a trouvé du problème, c'est qu'un rapport de refus de paiement de la demande a été publié quelques semaines plus tard.

 la surveillance des logiciels ne réagit qu'à la vérification du service; la vérification de la surveillance du modèle répond à la question de savoir si la saisie des données est toujours exacte  si les données sont encore telles que celles de l'entraînement  Le cours va commencer par la construction et terminer la deuxième tâche  la mise en œuvre de l'indicateur statistique  la mise en place de la fenêtre et de la stratégie d'avertissement  Vous allez utiliser ces moniteurs dans un article qui a été injecté dans le flux de données synthétiques de deux modifications artificielles, et vous observerez personnellement quel type de moniteur réagit à quelles modifications 

## 概念(Le concept)

###  surveiller quoi

La surveillance doit couvrir quatre niveaux. Les trois premiers niveaux peuvent fournir des prévisions précoces; seul le quatrième niveau mesure directement si le modèle est encore exact, mais il arrive souvent plus tard.

| 层次 | 监控信号 | 何时可用 | 它回答的问题 |
|---|---|---|---|
| 系统健康（System health） | p50 与 p99 延迟、错误率、吞吐量、内存 | 实时 | 服务正常应答吗？ |
| 输入（Inputs） | 各特征分布、缺失值率、数据模式（Schema）、新出现类别 | 实时 | 线上数据还像训练数据吗？ |
| 预测（Predictions） | 分数分布、正类预测率、默认兜底输出占比 | 实时 | 模型的输出行为和之前一致吗？ |
| 结果（Outcomes） | 准确率、精确率、校准度、业务指标 | 标签延迟到达之后 | 模型预测得还准吗？ |

Le contrôle de l'entrée est au cœur de ce cours, car il peut fonctionner avant l'arrivée de la vraie étiquette. Mais il a aussi une limite: certaines modifications ne modifient pas la distribution des caractéristiques de l'entrée.

### 3 types de dérive)

输入 `x`Avec les étiquettes `y`La distribution commune peut être écrite sous deux formes de division des prix:

```math
P(x, y) = P(x) \cdot P(y \mid x) = P(y) \cdot P(x \mid y)
```

Chaque facteur de changement est différent:

| 漂移类型 | 发生变化的部分 | 保持不变的部分 | 支付风控示例 | 哪个监控能看到 |
|---|---|---|---|---|
| 协变量漂移（Covariate drift） | `P(x)` | `P(y \| x)` | 更多客单价更高的 App 用户涌入 | 输入监控 |
| 先验漂移（Prior drift） | `P(y)` | `P(x \| y)` | 攻击期间欺诈率翻倍，但欺诈订单长相没变 | 预测与结果监控 |
| 概念漂移（Concept drift） | `P(y \| x)` | 可保持不变 | 同样金额的订单如今对应不同的欺诈风险 | 仅结果监控可见 |

Gama et les autres .`P(y | x)`La modification est appelée  vrai concept漂移, alors que  seulement changer `P(x)`Il ne change pas.`P(y | x)`Leur complète description est également divisée en forme de temps en type de détérioration, de changement de phase, de changement de phase et de changement de cycle.

Le changement de couleur ne nuit pas à la performance du modèle.`P(y | x)`En ce qui concerne les nouveaux produits, il est toujours possible de juger correctement; mais si le flux pénètre dans des zones où les données sont rares ou situées à proximité des frontières de la décision, le taux de précision peut encore baisser.

### 延迟标签

Les résultats réels sont souvent obtenus après une longue période de prévision, le délai spécifique dépend du scénario de l'entreprise:

| 业务问题 | 标签何时到达 |
|---|---|
| 广告点击 | 数秒内 |
| 未来 30 天流失 | 30 天后 |
| 银行卡欺诈 | 收到拒付通知时，通常在数周之后 |
| 贷款违约 | 数月甚至数年 |

Dans cette période vide avant l'arrivée du label, vous n'avez que des entrées et des prévisions, aucun résultat réel. Veuillez d'abord surveiller les entrées et les prévisions, etc. Le flux de l'étiquette se renouvelle, et ne se limite pas à calculer les résultats de l'indicateur sur l'échantillon de l'étiquette obtenu.

### 参考窗口与当前窗口

Chaque déménagement est effectué à deux échantillons:

- **参考窗口（Reference window）。**Il s'agit généralement de données de formation, ou de données de production stable de l'essai nucléaire artificiel.
- **当前窗口（Current window）。**Récemment, par exemple.`N`条 événement ou récent `T`Les données de la journée.

La vitre de glissement est une mesure de la longueur de la fenêtre. La vitre de glissement est une mesure de la longueur de la fenêtre.

La périodique (la saisonnalité) frappe la fenêtre de la série. La circulation de plusieurs produits est différente de la circulation de la série.

### 群体稳定性指标 (indice de stabilité de la population,PSI)

PSI  Source de confiance dans le domaine de l'évaluation. D'abord, le échantillon de référence est divisé en plusieurs boîtes.

```math
\text{PSI} = \sum_{\text{bins}} (\text{current\_share} - \text{reference\_share}) \cdot \ln\left(\frac{\text{current\_share}}{\text{reference\_share}}\right)
```

Si une fraction de boîte est de 0, le nombre de points est tendance à être infiniment grand, il faut donc couper chaque fraction à une très petite valeur correcte (par exemple 0,0001).

Dans la pratique de l'ingénierie, l'analyse de l'expérience fixe est généralement basée sur des échantillons de données: inférieurs à 0,1 ′′ pour une situation stable, 0,1 à 0,25 ′′ pour une évolution moyenne, supérieures à 0,25 ′′ pour une évolution significative. Mais s'il vous plaît, considérez ces échantillons comme des échantillons d'expérience, plutôt que de tester avec des hypothèses strictes.

### Kolmogorov-Smirnov 统计量

双样本 KS 统计量 `D`est la plus grande distance verticale entre deux expériences accumulées

```math
D = \max_x \left\lvert F_{\text{reference}}(x) - F_{\text{current}}(x) \right\rvert
```

Deux échantillons identiques.`D`Pour 0, complètement non surchargé`D`Pour 1, et il n'a pas besoin de pré-partie.`n * m / (n + m)`Il a été récompensé par Kolmogorov.

Lorsque le volume d'échantillons est très important, même si les déviations sont de petite taille à aucune signification commerciale, la valeur de la valeur de la pièce tombera à peu près 0, si chaque fenêtre a un million d'événements, seulement 0,02 déviations de la norme seront jugées statistiquement significatives.`D`En effet, la taille de l'effet est de 2,0 à 1,0 fois plus élevée que la valeur de la valeur de l'effet.

###  pour les tests de carence des caractéristiques de catégorie

Pour les caractéristiques de cette catégorie de méthodes de paiement, construire une ou deux lignes de fenêtre de référence (voir la section "Vendres de référence"), chaque catégorie occupant une colonne de tableau de bord.

```math
\begin{aligned}
\text{expected}[r][c] &= \text{row\_total}[r] \cdot \text{column\_total}[c] / \text{grand\_total} \\
\text{chi2} &= \sum_{\text{cells}} (\text{observed} - \text{expected})^2 / \text{expected}
\end{aligned}
```

Pour le`k`个类别,该检验有 `k - 1`个自由度── si un type apparaît uniquement dans la fenêtre actuelle, il contribue à une grande capacité de calcul, permettant ainsi à l'examen de saisir l'apparition de nouveaux types── Cramer's V est la quantité d'effet de la réponse: sur la liste de connexion de deux lignes seulement, il est égal à `chi2 / grand_total`De la racine carrée.

### 告警值与误报控制

Quand tout change pas, chaque vérification statistique existe toujours.`alpha`Le système de surveillance a tendance à exécuter plusieurs dizaines d'examens simultanément: si par heure`alpha = 0.05`检查50 个特征,即便系统风平浪静,每天也会产生约60次错报不用长时间,值班人员就会彻底无视告警

Les quatre règles suivantes peuvent rendre la police vraiment précieuse:

1. **做多重检验校正。**Bonferroni 校正把总显著性水平 `alpha`均分给每项检查.`alpha`Pour 0,01, donc un seul test a une valeur de 0,005
2. **要求满足效应量门槛。** seulement en PSI`D`Ou le V de Cramér, comme le plus de valeur,
3. **要求持续性。**连续 `k`个窗口都出现漂移才发告警 演示采用 `k = 2`)。
4. **把预警和告警分开。**Les autorités de l'État ont mis en garde contre les manifestations de violence et de violence.

L'interface du programme de démonstration montre l'effet de la deuxième règle: une des fenêtres normales de la carte a une valeur inférieure à 0,0009 ((inférieure à un seul élément `alpha`), mais son V de Cramér n'est pas plus de 0,1, c'est que la stratégie ne fait que consigner une préavis, pas de mise en garde.

### Rééducation et condition

Les déclencheurs de formation de lourd dans l'ingénierie sont de trois types:

- **定时触发（Schedule）。**Rééducation hebdomadaire ou mensuelle une fois par semaine. Réalisation simple, mais qui se déroule en continu, en continuant à fonctionner en continu.
- **漂移触发（Drift）。**Lorsque les flux d'entrée sur les caractéristiques clés durent dépasser la valeur, le temps de retrait est de plus en plus long.
- **性能触发（Performance）。**Lorsque le résultat de l'indice de baisse de la base de référence est de la tolérance à la réduction, il est nécessaire de se remettre en forme.

Ce qui est à prendre en compte, c'est le type de déplacement qui se produit:

| 漂移类型 | 有效应对方式 |
|---|---|
| 协变量漂移，准确率稳定 | 通常无需动作，继续盯紧结果指标即可 |
| 协变量漂移到样本稀疏区域 | 用包含这些新区域的近期数据重新训练 |
| 先验漂移 | 重新校准模型输出概率，或调整决策阈值 |
| 概念漂移 | 必须先收集新标签。拿旧标签重训只会把过时概念再学一遍 |

Après la fin de la nouvelle formation, veuillez vérifier le nouveau modèle sur les données labellisées récentes, en émettant progressivement les ombres de la conception du système avec les étapes de la phase de la pépinière, puis réinitialiser la fenêtre de référence pour les nouvelles données de formation.

```figure
mlprod-drift-psi
```

## 动手实现(Cachez-le)

`code/main.py`Le code de base est Python 标准库.

### 1ère étape: la partition de la boîte et la PSI

Le nombre de points de référence de l'échantillon est de 10%, en utilisant `bisect_right`Trouvez chaque valeur de la boîte.

```python
def quantile_edges(reference: list[float], bins: int = 10) -> list[float]:
    ordered = sorted(reference)
    n = len(ordered)
    edges = [ordered[min(n - 1, (n * i) // bins)] for i in range(1, bins)]
    return sorted(set(edges))


def psi_from_fractions(expected: list[float], actual: list[float], eps: float = 1e-4) -> float:
    total = 0.0
    for e, a in zip(expected, actual):
        e, a = max(e, eps), max(a, eps)
        total += (a - e) * math.log(a / e)
    return total
```

### Section 2 步:KS 统计量与p 值

Simultané scan de deux échantillons déjà classés: chaque fois qu'il rencontre une valeur différente, il passe d'abord par-dessus tous les repli de ces deux échantillons, puis il compare les différences entre les deux fonctions de distribution cumulée.

```python
def ks_statistic(sample_a: list[float], sample_b: list[float]) -> float:
    a, b = sorted(sample_a), sorted(sample_b)
    n, m = len(a), len(b)
    i = j = 0
    d = 0.0
    while i < n and j < m:
        x = min(a[i], b[j])
        while i < n and a[i] <= x:
            i += 1
        while j < m and b[j] <= x:
            j += 1
        d = max(d, abs(i / n - j / m))
    return d
```

P                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                             `2 * sum((-1)^(k-1) * exp(-2 k^2 lambda^2))`, parmi lesquels `lambda = sqrt(n * m / (n + m)) * D`Il y a une autre.

### Section 3 - Carence

`chi2_sf`通过正则化上不完全马函数计算卡方生存函数:小变量用数级展开,大变量用连分式展开──`chi_square_test`构建两行列联表、计算卡方统计量,并返回 p 值与Cramér's V──

```python
def chi_square_test(reference_counts: dict[str, int], current_counts: dict[str, int]) -> ChiSquareResult:
    categories = [c for c in sorted(set(reference_counts) | set(current_counts))
                  if reference_counts.get(c, 0) + current_counts.get(c, 0) > 0]
    rows = [[reference_counts.get(c, 0) for c in categories], [current_counts.get(c, 0) for c in categories]]
    row_totals = [sum(r) for r in rows]
    grand = sum(row_totals)
    if len(categories) < 2 or 0 in row_totals:
        return ChiSquareResult(0.0, 0, 1.0, 0.0)
    statistic = 0.0
    for col, _ in enumerate(categories):
        col_total = rows[0][col] + rows[1][col]
        for r in range(2):
            expected = row_totals[r] * col_total / grand
            statistic += (rows[r][col] - expected) ** 2 / expected
    dof = len(categories) - 1
    return ChiSquareResult(statistic, dof, chi2_sf(statistic, dof), math.sqrt(statistic / grand))
```

### Section 4 步: les fenêtres à mouvement et les contrôles de déménagement

`SlidingWindow`- Je veux le faire .`deque`维护 récemment `size`条事件;`DriftMonitor` préalablement calculer en référence à la classification et aux limites,`check`Métode pour chaque caractéristique numérique retourner PSI `D`Avec KS p                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                          

### Section 5 - stratégie de police

警策略: déterminer chaque ensemble d'indicateurs en classe d'état et déterminer le nombre de fenêtres dans chaque signal statistique continuellement en état de déplacement:

```python
def level(self, metrics: dict[str, float]) -> str:
    if "psi" in metrics:
        if metrics["psi"] >= self.psi_drift or (metrics["ks"] >= self.ks_drift and metrics["ks_p"] < self.alpha):
            return "drift"
        return "warn" if metrics["psi"] >= self.psi_warn else "ok"
    if metrics["p"] < self.alpha and metrics["v"] >= self.min_cramers_v:
        return "drift"
    return "warn" if metrics["p"] < self.alpha else "ok"
```

`update`Dans la fenêtre de connexion, le nombre de points de retour est atteint.`ALERT`, et de retourner sur la fenêtre normale pour la première fois après l' alarme .`resolved`Il y a une autre.

### Section 6 - Inject dans le flux de données

Le flux de données synthétique contient 9000 articles de paiement, chaque article avec des enregistrements.`amount`- Je suis là.`channel`Et la fraude.`label`,共分为四段:

| 事件区间 | 金额（Amount） | 渠道占比（app, store, web） | 标签分界线 | 变化类型 |
|---|---|---|---|---|
| 0 到 2999 | 均值 100，标准差 20 | 35%、15%、50% | 120 | 参考基准期 |
| 3000 到 4999 | 均值 118，标准差 24 | 60%、10%、30% | 120 | 协变量漂移 |
| 5000 到 6499 | 均值 100，标准差 20 | 35%、15%、50% | 120 | 恢复正常 |
| 6500 到 8999 | 均值 100，标准差 20 | 35%、15%、50% | 105 | 概念漂移 |

模型是拟合在前2000 条事件上 `amount`值规则── la capacité de la fenêtre est de 500 条事件、步长 de 250 条, le label retard 500 条事件才到达──

```bash
python3 code/main.py
npx tsx code/main.ts
```

```console
  end    PSI   KS D   chi2 p    acc  levels (amount/channel/accuracy)  events
 3000  0.010  0.041  3.0e-01  0.932  ok/ok/ok
 3250  0.152  0.163  7.6e-06  0.924  drift/warn/ok
 3500  0.463  0.298  2.8e-26  0.936  drift/drift/ok                     ALERT amount
 3750  0.609  0.343  3.5e-35  0.942  drift/drift/ok                     ALERT channel
 ...
 5500  0.026  0.044  2.6e-01  0.898  ok/ok/ok                           resolved amount, resolved channel
 ...
 7250  0.040  0.048  7.1e-01  0.848  ok/ok/drift
 7500  0.022  0.039  6.1e-01  0.778  ok/ok/drift                        ALERT accuracy
```

Pour lire cette sortie:

- **协变量漂移。**漂移从第3000条开始,`amount`Les signalements sont en cours de réception à 3500 heures; les règles de marquage étant inchangées, le taux de précision reste stable entre 0,89 et 0,95.
- **恢复正常。**La distribution de l'entrée est rétablie en 5500.
- **概念漂移。**Article 6500 条 条 条 条 条 条 条 条 条 条 条 条 条 条 条 条 条 条 条 条 条 条 条 条 条 条 条 条 条 条 条 条 条 条 条 条 条 条 条 条 条 条 条 条 条 条 条 条 条 条 条 条 条 条 条 条 条 条 条 条 条 条 条 条 条 条 条 条 条 条 条 条 条 条 条 条 条 条 条 条 条 条 条 条 条 条 条 条 条 条 条 条 条 条 条 条 条 条 条 条 条 条 条 条 条 条 条 条 条  条 条 条 条 条 条 条 条 条 条 条 条 条 条 条 条 条 条        条 条 条 条 条 条                                                                                                                                                                                                                                         

## 实际应用(Utilisez-le)

**scipy。** `scipy.stats`☐ les deux tests ci-dessus ont été réalisés, et le chiffre d'affaires est conforme à notre code de rédaction manuelle.

```python
from scipy import stats

result = stats.ks_2samp(reference_amounts, current_amounts)
print(result.statistic, result.pvalue)

table = [[1000, 700, 300], [140, 290, 70]]
chi2 = stats.chi2_contingency(table)
print(chi2.statistic, chi2.pvalue, chi2.dof)
```

Nous sommes en train de faire des essais.`ks_statistic`et `chi_square_test`Avec l'échantillon 1.18.1 effectué un examen par étape: KS 统计量、卡方统计量和卡方 p 值均在浮点精度内完全相符; sur 200 ensembles de échantillons, la différence de KS p 值 avec l'échantillon est de 18% au plus, la différence la plus grande apparaît dans une région de p 值 extrêmement petite.

Cette différence provient d'une méthode de calcul différente: notre code utilise un décompte de Kolmogorov; et lorsque deux échantillons ne dépassent pas les 10 000 éléments,`ks_2samp`En partageant par défaut une méthode de calcul précis, son mode de détail progressif utilise également la distribution de l'échantillon limitée de l'ensemble des échantillons.`chi2_contingency`L'utilisation de la méthode de calcul est différente.

**开源监控库。**Les outils de nombreuses sources ouvertes permettent de regrouper ces statistiques en rapport avec les plans de travail:

- **Evidently**按列自动挑选漂移检测方法: lorsque le groupe de référence ne dépasse pas 1000 行, le nombre de valeurs de la liste utilise KS 检测、类别列 utilise cardiac test; plus grande série de données est par défaut utilisé Wasserstein 散度 de Jensen-Shannon de la distance et 值 0.1, tout en soutenant le choix PSI。
- **NannyML**能在标签到前预估模型表现──它的 performance estimation basée sur la confiance (CBPE) dépend de la probabilité de prédiction de la bonne élaboration;NannyML 文档 文档明确指出 CBPE 适用于协变量偏移,但无法应对概念漂移
- **TensorFlow Data Validation**Utilisé pour comparer les données de la phase continue: caractéristiques de catégorie utilisant la distance L- infinie, caractéristiques numériques utilisant la dispersion Jensen-Shannon approximative; il soutient également la comparaison entre les données de formation et les données de service en ligne, c'est le thème de la dernière classe.

La mise en œuvre de ce cours à partir de zéro révèle ce que ces outils sont vraiment, et les outils mûrs compléteront sur cette base le stockage, la régulation du temps, la visualisation des panneaux et plus de méthodes d'examen.

对于大语言模型应用, l'infrastructure étape de[LLM 可观测性课](../../../17-infrastructure-and-production/13-llm-observability/docs/en.md) Expliquer les outils de suivi et d'évaluation des chaînes, mais cette classe sur la surveillance de la distribution des importations et des exportations est également applicable.

## - Je suis un homme.

本课交付物为 `outputs/skill-drift-monitoring.md` Cette compétence peut être utilisée pour le nouveau système de surveillance de la planification du modèle, ou peut être utilisée dans le processus de déploiement de la police de déploiement par étape:

## 练习(Les exercices)

1. Les fenêtres seront majoritairement modifiées en 200 et 2000 articles, en enregistrant le nombre d'erreurs préalables précédant la section 3000 ainsi que les déclarations de retards de déclenchement de la police.
2.  mise en place `n_tests=1`- Je suis là.`patience=1`Avec `min_cramers_v=0`Selon les statistiques, entre 5000 et 6500 heures, il y a eu plusieurs signalements de police dans cette zone normale.
3. Une nouvelle moyenne de 0,01 pour chaque augmentation de 100 événements, observez PSI et KS 哪个信号更早报警──
4. Dans la même boîte à 10 chiffres, réaliser la distance Jensen-Shannon et comparer à PSI dans chaque fenêtre.
5. Un nouveau moniteur de prévision du taux de positivité du modèle est mis en place, expliquant pourquoi il est resté silencieux pendant le déménagement du concept.

## 核心术语(Conditions clés)

| 术语 | 通俗说法 | 准确含义 |
|------|----------------|----------------------|
| 数据漂移（Data drift） | “数据变了” | 相比参考窗口，输入、预测或标签的分布发生了变化 |
| 协变量漂移（Covariate drift） | “来了不同类型的新用户” | `P(x)` 发生变化而 `P(y \| x)` 保持不变 |
| 先验漂移（Prior drift） | “正样本比例比以前高了” | `P(y)` 发生变化而 `P(x \| y)` 保持不变，也称标签偏移（Label shift） |
| 概念漂移（Concept drift） | “游戏规则变了” | `P(y \| x)` 发生变化，导致相同的输入如今对应不同的正确答案 |
| 参考窗口（Reference window） | “基准数据” | 固定的对比样本（通常是训练数据），每个当前窗口都与之比较 |
| PSI | “稳定性分数” | 对称的分布差异指标：各分箱中（当前占比减参考占比）乘以两者比值的自然对数之和 |
| KS 统计量 | “KS 检验” | 两条经验累积分布函数之间的最大垂直距离 |
| Cramér's V | “类别特征效应量” | 缩放到 0 至 1 区间的卡方统计量 |
| 标签延迟（Label delay） | “真实结果晚点才到” | 做出预测与真实业务结果回流之间的时间间隔 |
| 告警疲劳（Alert fatigue） | “告警刷屏麻木了” | 因绝大多数告警都是误报，导致值班人员开始忽略告警 |

## 延伸阅读(Profondir la lecture)

- [Gama 等，A Survey on Concept Drift Adaptation (ACM Computing Surveys, 2014)](https://research.tue.nl/en/publications/a-survey-on-concept-drift-adaptation)Réalisation de la situation: réelle et fausse
- [Rabanser、Günnemann 与 Lipton，Failing Loudly: An Empirical Study of Methods for Detecting Dataset Shift (NeurIPS 2019)](https://arxiv.org/abs/1810.11953): données collecte de décalage de l'analyse de deux échantillons de l'analyse de l'analyse de l'analyse
- [Lu 等，Learning under Concept Drift: A Review (2020)](https://arxiv.org/abs/2004.05785)Concept漂移的检测、理解与自适应方法综述: Concept漂移的检测、理解与自适应方法综述
- [Yurdakul，Statistical Properties of Population Stability Index (Western Michigan University, 2018)](https://scholarworks.wmich.edu/dissertations/3208/):PSI  La nature statistique des variations de la quantité d'échantillon et de la quantité de boîte
- [scipy.stats.ks_2samp 文档](https://docs.scipy.org/doc/scipy/reference/generated/scipy.stats.ks_2samp.html): deux exemples de méthode de calcul de la valeur de KS
- [Evidently：数据漂移检测原理](https://docs.evidentlyai.com/metrics/explainer_drift)Règles de méthode de contrôle par choix automatique par type de liste et taille de données
- [NannyML：性能预估](https://nannyml.readthedocs.io/en/stable/how_it_works/performance_estimation.html): CBPE 算法原理 et ses pré­sitions d'application
