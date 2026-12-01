# Les résultats de la formation sont les suivants:

> Les tests A/B traditionnels ne sont pas conçus pour des études supérieures à l'incertitude. La différence clé réside dans la réponse: évaluation des résultats. Les résultats sont:**Statsig**En 2025, le 9 septembre, OpenAI a acquis, à hauteur de 1,1 milliard de dollars, des fonctions de contrôle et d'intégration.**GrowthBook**Le choix dépend des préférences de l'équipe à l'égard du stockage de données SQL, ainsi que de la décision de l'organisation ou non.

**Type:** Learn
**Languages:** Python, TypeScript（标准库，简化的序贯检验模拟器）
**Prerequisites:** 阶段 17 · 13（可观测性），阶段 17 · 20（渐进式部署）
**Time:** ~60 分钟

## Objectifs d'apprentissage)

- 区分评测(模型能完成任务吗) avec A/B 测试(用户在意吗)
- 列出三个可测试维度:提示词、模型、参数,并为各维度选择指标──
- Expliquer le CUPED、序贯检验和Benin-Hochberg 多重比较校正──
- Selon le mode d'utilisation de la base de données SQL et l'attitude envers les entreprises d'acquisition, choisir entre Statsig et GrowthBook.

## 问题(Le problème)

Vous avez modifié manuellement le système de suggestions, vous vous sentez mieux, c'est publié. Les changements de taux de conversion ne sont que du bruit, vous blâmez les indicateurs. Ou bien, vous publiez un nouveau modèle, le taux de conversion n'a pas changé: est-ce que le modèle est en marche arrière, ou le changement est trop petit pour ne pas être vérifié ?

评测回答模型能否完成任务在标注集上,但不能回答用户是否更喜欢输出――只有受控在线实验才能回答后者,而且实验必须具有足够的统计功效、控制不确定性,并校正多重比较――

## 概念(Le concept)

### 评测与 A/B 测试(Evalues par rapport aux tests A/B)

**评测（evals）**:离线、标注集、评判者(评分标准、LLM 评判或人工) ⋅ Réponse: Sur cette distribution fixe, le sort est-il correct、有助、安全?

**A/B 测试（A/B test）**:在线、真实用户、随机分配──回答:新变体  Has the user level indicator changed significantly?

两者缺一不可──评测在暴露给用户前发现退化,A/B 在后确认产品影响──

### 测试什么(Qu'est-ce que vous devez tester)

1. **提示词工程（prompt engineering）**:措辞、系统提示词结构、示例──标标为任务成功率、用户留存、每请求成本──
2. **模型选择（model selection）**Le GPT-4 、GPT-3.5-Turbo et Llama-OSS 、 indicateur pour le taux de précision des tâches 、 coût par demande et retard P99, est un problème à plusieurs objectifs ‖
3. **生成参数（generation parameters）**:temperature,top-p,max_tokens, indice dépend de la tâche, par exemple la diversité et la détermination de sortie.

### CUPED: réduction de la variance

CUPED est également appelé expérience contrôlée utilisant des données pré-expérimentées.

☐ la mise en œuvre de la politique de développement et de la croissance

### 序贯检验(Teste de séquence)

经典 A/B 假设样本量固定──序序检查允许查看后决定, contrôler le faux positivité rate, en cas de répétition du résultat──始终有效的序序序序序序序序序序, tels que mSPRT 和 Howard's置信序列, peuvent être arrêtés en temps prématuré 

### 多重比较校正(corrections de comparaison multiples)

Dans le cas d'un test de type A/B, il est possible de réaliser un faux positif à cause de l'accident.

### SRM:样本比例失配(SRM  ratio échantillon de l'échantillon)

Le groupe de travail a été réparti en fonction des différents variables. Si le plan 50/50, la réalité est 47/53, il est clair qu'il y a un problème quelque part.

### Statsig et le livre de croissance

**Statsig**- Le numéro de la liste:
- En septembre 2025, OpenAI a acquis et géré le SaaS à hauteur de 1,1 milliard de dollars.
- 提供序贯检测、CUPED 和保留用户群──
- L'intégration fournit des fonctionnalités ouvertes, expérimentales et observables.
- Il est le plus adapté à la demande d'utiliser des produits intégrés, et ne se soucie pas de l'équipe de propriété OpenAI.

**GrowthBook**- Le numéro de la liste:
- 开源(MIT), données stockage原生,可直接读取 Snowflake/BigQuery/Redshift。
- Les échanges sont les plus fréquents.
- 支持 CUPED、SRM、Bonferroni 和 BH 校正。
- 可自托管或使用托管云。
- Il est le plus adapté à la base de données SQL en tant que centre de données, contrôlé par des équipes de données et souhaitant utiliser des logiciels open source.

### Non-certainty rend le pouvoir plus compliqué

La quantité d'échantillons utilisée est inférieure à la quantité d'échantillons nominale.

### 实际案例结果(Les résultats réels des cas)

- 聊天机器人奖励模型变体: durée de dialogue augmentée de 70%, réserve augmentée de 30%──
- Article suivant 邮件主题行:改进奖励函数后,CTR 提高1%──
- Khan Academy Khanmigo: 代权衡延迟与数学准确率

### 反模式:凭感觉发布(L'anti-pattern: expédition sur vibrations)

Chaque ingénieur en bourse peut se présenter parce qu'il se sent mieux et ne passe pas par A/B sur les fonctionnalités de publication. La plupart de ces fonctionnalités permettent à l'indicateur de produit de se rétracter, mais l'équipe ne le découvre pas depuis plusieurs mois.

### 应记住的数字(Les nombres que vous devriez vous souvenir)

- Statsig 被 OpenAI 收购: $1.1B,2025 年 9 月。
- Le livre de croissance:MIT 开源,贝叶斯、频率学派和序贯引擎──
- CUPED 方差降幅: 30% à 70%
- LLM non déterminée → 样本量增加3050% 余量──

```figure
mx-sequential-test
```

## 动手使用(Utilisez-le)

`code/main.py`Utiliser la limite fixe et la limite de séquence A/B 测试, démontrer comment la méthode de séquence permet de prévenir le décalage.

## 交付成果(Envoyez-le)

本课产 出 `outputs/skill-ab-plan.md` Elle est basée sur les changements de fonctionnement, les charges de travail et les bases de données, la sélection de plateforme, l'accès et la quantité d'échantillons.

## 练习(Les exercices)

1. 运行  référencement`code/main.py` Le taux de conversion de base est de 3%; l'augmentation prévue est de 5%, combien d'échantillons sont nécessaires pour atteindre 80% de l'efficacité statistique ?
2. Pour les clients de la région de la surveillance médicale, le Statsig ou le GrowthBook
3. Design A/B 测试, selon le coût de chaque unité de production résolue comparer GPT-4 et GPT-3.5  Quels sont les principaux indicateurs                                                                                                                                                                                                                                          
4. Le taux de conversion a diminué de 1,2%.
5. 应用 CUPED, utilisant un can expliquer 60% 实验后方差的实验前协变量(平方相关系数为0.6);;计算有效样本量提升──

## 关键术语(Conditions clés)

| 术语 | 常见说法 | 实际含义 |
|------|----------------|------------------------|
| 评测（Eval） | “离线测试” | 在标注集上评估模型能力 |
| A/B 测试（A/B test） | “实验” | 面向真实用户的在线随机比较 |
| CUPED | “降低方差” | 通过实验前数据回归降低方差 |
| 序贯检验（Sequential test） | “可以中途查看的检验” | 允许提前停止且始终有效的程序 |
| 多重比较（Multiple comparison） | “检验族错误” | 同时运行多个检验会增加假阳性 |
| Bonferroni | “严格校正” | 将 α 除以检验数量 |
| Benjamini-Hochberg | “BH FDR” | 控制错误发现率，较不保守 |
| SRM | “分流不对” | 样本比例失配，可能是分组错误 |
| Statsig | “OpenAI 旗下” | 商业一体化平台，2025 年被收购 |
| GrowthBook | “开源的那个” | MIT 许可的数据仓库原生平台 |
| mSPRT | “序贯概率比检验” | 经典序贯程序 |

## 延伸阅读(Profondir la lecture)

- [GrowthBook：如何对 AI 进行 A/B 测试](https://blog.growthbook.io/how-to-a-b-test-ai-a-practical-guide/)
- [Statsig：超越提示词，以数据驱动 LLM 优化](https://www.statsig.com/blog/llm-optimization-online-experimentation)
- [Statsig 与 GrowthBook 对比](https://www.statsig.com/perspectives/ab-testing-feature-flags-comparison-tools)
- [Deng 等：CUPED](https://www.exp-platform.com/Documents/2013-02-CUPED-ImprovingSensitivityOfControlledExperiments.pdf)
- [Howard：置信序列](https://arxiv.org/abs/1810.08240)
