# Le projet de loi sur les droits de l'homme (LLM) est une initiative de la Commission européenne pour la promotion de la justice et de la justice.

> LLM a publié une revue de la partie la plus difficile de la déploiement logiciel: sans unité de test, mode d'échec de dispersion de signal. Le processus est: 1) mode ombre, reproduire la demande de production au modèle candidat, enregistrer et comparer les résultats, sans affecter l'utilisateur; il peut détecter des problèmes de distribution évidents, mais ne garantit pas la qualité. 2) Kincéros a publié un déploiement de logiciel, en fonction de 10% → 25% → 50% → 75% → 100% de flux de changement progressif, chaque étape étant interdite, le suivi du retard de déploiement, le coût de chaque demande, le coût de l'erreur et le taux de refus, la distribution de sortie et le taux d'utilisation. 3) Il faut une stabilité, une vérification de la valeur de la réserve des différences évidentes, mais pas une incertitude totale: GPU ne peut pas répondre à l'ancienne loi, le même effet de la mise en œuvre, la mise en œuvre de la même méthode, la mise en œuvre de la même méthode, le changement de la vitesse, même, même que les changements de décomposition, même taux de décomposition, même taux de rotation, même que les changements de rotation, de rotation, de rotation, de rotation, de rotation, de rotation, de rotation, de rotation, de rotation, de rotation, etc.

**Type:** Learn
**Languages:** Python（标准库，简化的金丝雀推进模拟器）
**Prerequisites:** 阶段 17 · 13（可观测性），阶段 17 · 21（A/B 测试）
**Time:** ~60 分钟

## Objectifs d'apprentissage)

- 区分影子模式 (→ L'utilisation de la vidéo)                                                                                                                                                                                                                                                        
- 列出五项 LLM                                                                                                                                                                                                                                                            
- Expliquer pourquoi l'incertitude de la LLM (jusqu'à 15%) a changé le sens de la publication.
- Œuvrer à la mise en œuvre de la stratégie de changement, plutôt que de la réimplanter en quelques secondes.

## 问题(Le problème)

Vous avez publié un nouveau modèle. Les avis de l'offre montrent une augmentation de 3% du taux de précision, donc il est directement activé dans la production.

Ces situations peuvent être évitées. Le modèle d'ombre peut augmenter de 40% avant que n'importe quel utilisateur voit le nouveau modèle; le modèle de météo peut être mis en place à 10%; le processus de mise en place du roulement ne prend que 30 secondes.

## 概念(Le concept)

### Mode de l'ombre

Le modèle candidat reçoit la même demande que le modèle de production; il ne reçoit que des données, ne renvoie pas à l'utilisateur, et n'affecte donc pas l'utilisateur.

-  différence de production et de production 
- Quantité de mots, utilisés pour calculer les différences de coûts.
- Je suis en retard.
- 拒答与错误──

Il peut détecter des coûts, des détériorations de longueur, des changements de réponse évidents et des erreurs de fonctionnement évidentes, mais ne peut pas détecter les différences de qualité que l'utilisateur peut percevoir.

### Le lancement de la campagne "Canary"

Dans le cadre de la mise en œuvre de la loi sur les droits de douane, les États membres doivent être tenus de respecter les règles de douane.

1. **延迟分位数（latency percentiles）**P50、P95、P99。 non-conformément aux règles:
2. **每请求成本（cost per request）**Le coût de la vente est de 20% ou plus.
3. **错误与拒答率（error / refusal rate）**5xx 加显然拒答──违规条件: atteindre le niveau de base 2 fois──
4. **输出长度分布（output length distribution）**La valeur moyenne et la P99♦ contre-conditions: distribution évoluée
5. **用户反馈率（user-feedback rate）**• les conditions de travail et de soumission: atteindre 1,5 fois le niveau de base

### Non-déterminisme est la nouvelle variance)

Les mêmes entrées produisent des sorties différentes.

- Le GPU 浮点运算不满足结合律, différentes batches de浮点归约顺序不同.
- 批大小变化, la même proposition word peut se trouver dans 128 请求或 16 请求的批次中.
- La température est supérieure à 0.

Les résultats de la mesure montrent que, sur le même ensemble d'évaluations, les taux de précision entre les différentes opérations varient jusqu'à 15%[6]. La stabilité des émissions signifie que l'indicateur est dans la gamme de variations prévue, et non totalement identique à la base de référence[6].

### 成本是变量(Le coût est une variable)

Le modèle est bon à 20%, mais chaque utilisation peut coûter 3 fois le coût de chaque demande est l'un des cinq.

### Le retour est l'arme.

- 策略开关(功能开关系统): % de modification de la configuration, quelques secondes à la fin.
- 模型固定(注册表摘要): le modèle fixe ne sera pas automatiquement mis à niveau.
- 回滚 = 恢复开关 + 将固定摘要设回上一版本──应花几秒,而不是几小时──

Si votre service doit être réimplanté pour revenir en arrière, vous devriez d'abord réparer ce point, et recommencer à le publier.

### 工具(outils)

**Argo Rollouts**- Je suis là .**Flagger**Le système de contrôle de livraison est un système de contrôle de livraison de données.

**Istio 加权路由（Istio weighted routing）**: dans le service réseau à niveau séparer le flux.

**KServe / Seldon Core**:内置金丝雀能力的模型服务──

**功能开关（feature flags）**Lancement:Darkly、Flagsmith、Unleash──切换策略,无需重新部署──

### Indice de fréquence de contrôle

Selon la taille du flux, chaque 515 min une fois de vérification est effectuée à 1% des 1000 requêtes par minute (c'est-à-dire 10 requêtes par minute pour entrer dans le flux) par exemple, chaque fenêtre de 515 minutes a 50150 points de données; suffisamment pour évaluer le retard, mais les utilisateurs contre le bruit sont plus grands.

### A/B 步骤可选(La étape A/B est facultative)

Si le nouveau modèle est nettement différent, par exemple comportement, courbe de coûts ou changement de langage, il faut effectuer des tests A/B à 50% de trafic après le passage de Kinshasa. Si c'est simplement une version améliorée du même comportement, il peut être directement progressé à 100% après le passage de Kinshasa.

### 应记住的数字(Les nombres que vous devriez vous souvenir)

- Pour les personnes âgées de moins de 15 ans, la réduction de la charge de travail est de 1%.
- Limites de non-certainty: les mêmes entrées varient de 15% au plus entre les différentes opérations.
- 五项金丝雀指标:延迟、成本、错误与拒答、输出长度、用户反──
- 成本门禁:比基准高20%以上即违规──
- Quelques secondes, pas quelques heures.

```figure
i4-canary-ramp
```

## 动手使用(Utilisez-le)

`code/main.py`• la publication de la déclaration de régularisation, la publication du rapport à quel stade la mise en place de la loi a été arrêtée, ainsi que la publication de la loi de régularisation;

## 交付成果(Envoyez-le)

本课产 出 `outputs/skill-rollout-runbook.md` Il est basé sur le modèle de candidature, le principe de base et la tolérance au risque, la conception des ombres →

## 练习(Les exercices)

1. 运行  référencement`code/main.py`En quel temps le prix de la réparation s'arrête-t-il ?
2. Le taux de précision des nouveaux modèles a augmenté de 3%, mais le coût par demande a augmenté de 18%.
3. Œuvre de conception à la fin en moins de 60 secondes, liste des infrastructures nécessaires 
4. Vos évaluations montrent une incertitude de ±7%... comment définir un taux d'incertitude pour éviter les erreurs ?
5. Le modèle de l'ombre a été introduit dans le cinéma avant de découvrir 40% de croissance de la production.

## 关键术语(Conditions clés)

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

## 延伸阅读(Profondir la lecture)

- [TianPan：在不破坏生产环境的前提下发布 AI 功能](https://tianpan.co/blog/2026-04-09-llm-gradual-rollout-shadow-canary-ab-testing)
- [MarkTechPost：安全部署机器学习模型](https://www.marktechpost.com/2026/03/21/safely-deploying-ml-models-to-production-four-controlled-strategies-a-b-canary-interleaved-shadow-testing/)
- [APXML：高级 LLM 部署模式](https://apxml.com/courses/mlops-for-large-models-llmops/chapter-4-llm-deployment-serving-optimization/advanced-llm-deployment-patterns)
- [Argo Rollouts 文档](https://argo-rollouts.readthedocs.io/)
- [Flagger 文档](https://docs.flagger.app/)
