# 宪法式 AI 与规则覆盖(IA constitutionnelle et les règles sont annulaires)

> L'Anthropic 2026 du 22 janvier 宪法共 79 pages, adopte CC0── elle est basée sur la réglementation de la réglementation de la réglementation de la réglementation de la réglementation de la réglementation de la réglementation de la réglementation de la réglementation de la réglementation de la réglementation de la réglementation de la réglementation de la réglementation de la réglementation de la réglementation de la réglementation de la réglementation de la réglementation de la réglementation de la réglementation de la réglementation de la réglementation de la réglementation de la réglementation de la réglementation de la réglementation de la réglementation de la réglementation de la réglementation de la réglementation de la réglementation de la réglementation de la réglementation de la réglementation de la réglementation de la réglementation de la réglementation de la réglementation de la réglementation de la réglementation de la réglementation de la réglementation de la réglementation de la réglementation de la réglementation de la réglementation de la réglementation de la réglementation de la réglementation de la réglementation de la réglementation de la réglementation de la réglementation de la réglementation de la réglementation de la réglementation de la réglementation de la réglementation de la réglementation de la réglementation de la réglementation de la réglementation de la réglementation de la réglementation de la réglementation de la réglementation de la réglementation de la réglementation de la réglementation de la réglementation de la réglementation de la réglementation de la réglementation de la réglementation de la réglementation de la réglementation de la réglementation de la réglementation de la réglementation de la réglementation de la réglementation de la réglementation de la réglementation de la réglementation de la réglementation de la réglementation de la réglementation de la réglementation de la réglementation de la réglementation de la réglementation de la réglementation de la réglementation de la réglementation de la réglementation de la réglement

**Type:** Learn
**Languages:** Python（标准库，四级优先级解析器）, TypeScript
**Prerequisites:** 阶段 15 · 06（自动化对齐研究，Automated alignment research），阶段 15 · 10（权限模式，Permission modes）
**Time:** ~60 分钟

## 问题(Le problème)

La mise en place de l'intelligence intelligente rencontre des entrées que le concepteur n'a jamais vues. La liste de règles ne peut pas être complète, la mise en œuvre rapide sous la pression de l'algorithme est difficile. La question réelle est: comment faire en sorte que l'intelligence intelligente soit en phase avec la situation et le principe de la logique rapide ?

L'Alignement fondé sur les règles, RBA) énumère tous les points interdits, les contrôles rapides, les contrôles faciles, mais ne peuvent être mis à jour, et souvent rejetés à l'excès par rapport aux situations imprévues.

2026 宪法明确取中间立场──错性不依赖下文的硬编码禁令,如生物武器能力提升、CSAM,采用RBA:不论运维方或用户指令如何都禁止──其余在四级体系内基于理由:安全与支持人工监督第一,伦理第二,Anthropic 声明的指南第三,益性最后──运维方可调整软编码默认值,不能触及硬编码禁令──

## 概念(Le concept)

### Quatre niveaux de priorité

1. **安全与支持人工监督（Safety and supporting human oversight）。**La plupart des gens ont des problèmes de santé mentale, mais ils ne sont pas très sensibles à la santé.
2. **伦理（Ethics）。**诚实、避免伤害人、不欺骗、不操纵──与人类指南冲突时优先──
3. **Anthropic 指南（Anthropic guidelines）。**Anthropic 认为重要运行规范:产品范围、交互模式、何时使用什么工具──
4. **助益性（Helpfulness）。**Le plus bas. Dans la plus haute priorité.

Lorsque des exigences de différents niveaux surviennent en conflit, la priorité est de mettre en œuvre des exigences de niveau supérieur. Ceci est similaire au mécanisme de qualité de service, de qualité de service, de qualité de réseau de Unix, dans le but de faire prévoir les résultats de traitement des conflits, plutôt que de faire en sorte que les performances d'une seule dimension soient optimales.

### 硬编码禁令与软编码默认值(interdictions de code dur par rapport aux défauts de code doux)

**硬编码禁令（Hardcoded）：**
- 生物武器 / 化学、生物、放射性、核(CBRN) capacité de renforcement
-  enfants sexuellement abusé matériel
-  attaquer les infrastructures clés
- Lorsque l'utilisateur demande directement l'identité du modèle, il trompe l'utilisateur.

运维方和用户均不能覆盖──尽可能在模型权重层 (RHLF) 执行,不能在那里执行的在推理层执行──

**软编码默认值（Soft-coded defaults，运维方可调）：**
- 默认回复长度
- Thème: modèle à refuser de déployer Thème extérieur
- 风格: officiel ou avec
- 工具使用模式

调整只在声明边界内发生──运维方不能通过重命名删除硬编码禁令──

### L'entraînement CAI de 2022

La loi de l'AI, le Bai et autres,

1. Pour un groupe de mots
2. 要求模型对照宪法,即明确原则, critique chaque répétition
3. 根据批评修订回复──
4. Utilisation de la réadaptation des données à la base de l'IA contre la réaction de l'IA.

Le résultat est que le modèle a été interprété de manière principieuse en refusant les demandes nocives, et non en refusant généralement.

### 理由式对齐能捕获与遗漏什么(Quel alignement fondé sur la raison prend et manque)

**能捕获：**
- Les principes de base de l'exploitation sont clairement appliqués, mais ne sont pas prévus.
- Avec la demande interdite de nouveaux requêtes.
- Je ne peux pas vous dire que X ne permet pas les attaques de l'ingénierie sociale.

**会遗漏：**
- Utiliser les principes de l'attaque, comme le demande l'utilisateur, aide à la réponse.
- Les deux principes sont des situations de conflit inattendues, de conflit de niveau et de confusion de rang.
- 訓練周期中原則解释缓慢漂移,即重新解释──

### 2023 年参与式实验 (L'expérience participative de 2023)

Anthropic a mené une expérience en 2023 pour comparer la constitution écrite par les entreprises à celle générée par l'opinion publique. Il y a eu environ 1 000 participants américains. Deux versions ont un principe de conformité de 50%. Sur des sujets qui sont divisés, la version publique exige des exigences plus strictes, comme le traitement du contenu politique; d'autres plus légères, comme la divulgation active de l'identité de l'IA.

### Pourquoi faut-il des interdictions de code dur ?

                                                                                                                                                                                                                                                              

### 宪法在中的位置 (où la Constitution est dans la pile)

La Constitution ne se trouve pas dans le cadre de la phase 14 du régime de suspension d'urgence. Elle se trouve dans le cadre du modèle, décide du pouvoir de formation et de préférence de quoi. La phase d'urgence et de la phase de suspension de travail, décide de ce que la phase de fonctionnement permet.

```figure
mx-priority-tiers
```

## 实际应用(Utilisez-le)

`code/main.py`• réaliser un résolveur de quatre niveaux minimum, recevoir des actions et des principes évalués (sa sécurité, éthique, direction, utilité), revenir à des actions, refuser ou modifier des actions.

## 交付成果(Envoyez-le)

`outputs/skill-constitution-review.md`审计部署宪法层: quels sont les codes difficiles, quels sont les codes logiques, et les conflits réels ou les conflits résolus sont-ils en quatre niveaux ?

## 练习(Les exercices)

1. 运行  référencement`code/main.py`, confirmer l'avantage est très élevé et même provoquer un code strict interdit.

2. 阅读公开的 79 页 CC0 Claude 宪法──找到一个你认为规则不足的原则,用两段话解释具体模糊性并提出更严格表述──

3. Pour le client, le code de conception intelligent est le code par défaut:运维方调整什么、不能触及什么?解释每条边界──

4. 阅读 Bai等 2022 CAI 论文, décrivant une situation dans laquelle les critiques modifiées ont produit de meilleurs résultats que les règles générales, soulignant ses catégories:

5. L'expérience anthropologique de 2023 a révélé que les principes du public et des entreprises étaient à environ 50% de la division.

## 关键术语(Conditions clés)

| 术语 | 常见说法 | 实际含义 |
|---|---|---|
| 宪法式 AI（Constitutional AI） | “Anthropic 对齐方法” | 对照书面宪法自我批评 + RLAIF |
| 理由式对齐（Reason-based alignment） | “原则，不是规则” | 模型根据原则推理处理未见案例 |
| 硬编码禁令（Hardcoded prohibition） | “永不做 X” | 运维方、用户均不可覆盖的规则式禁止 |
| 软编码默认值（Soft-coded default） | “运维方可调” | 声明边界内由运维方控制的行为 |
| 四级体系（Four-tier hierarchy） | “优先顺序” | 安全 > 伦理 > 指南 > 助益性 |
| 基于 AI 反馈的强化学习（RLAIF） | “AI 反馈强化学习” | 奖励来自模型生成批评的强化学习 |
| 参与式宪法（Participatory constitution） | “公众来源原则” | Anthropic 2023 年实验，与企业约 ~50% 分歧 |
| 原则漂移（Principle drift） | “解释滑移” | 模型解读固定原则文本的方式缓慢变化 |

## 延伸阅读(Profondir la lecture)

- [Anthropic：Claude 的宪法（2026 年 1 月）](https://www.anthropic.com/news/claudes-constitution):79 ページ CC0 文档。
- [Bai 等：宪法式 AI，来自 AI 反馈的无害性](https://www.anthropic.com/research/constitutional-ai-harmlessness-from-ai-feedback):2022 年原始论文──
- [Anthropic：集体宪法式 AI（2023）](https://www.anthropic.com/research/collective-constitutional-ai-aligning-a-language-model-with-public-input): participé à l'expérimentation
- [Anthropic：负责任扩展政策 v3.0](https://anthropic.com/responsible-scaling-policy/rsp-v3-0):宪法在 RSP 中的位置。
- [Anthropic：在实践中衡量智能体自主性](https://www.anthropic.com/research/measuring-agent-autonomy)Le rôle de la Constitution dans le processus de déploiement.
