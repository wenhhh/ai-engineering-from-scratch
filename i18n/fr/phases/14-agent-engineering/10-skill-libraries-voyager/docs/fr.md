# 技能库与终身学习(Bibliothèques de compétences et apprentissage tout au long de la vie, Voyageur)

> Voyager (Wang et autres, TMLR 2024) va pouvoir exécuter un code de compétences (Skill) ⋅ compétences nommées ⋅ recherches ⋅ assemblage, et amélioration par l'environnement ⋅ promotion ⋅ élaboration ⋅ élaboration ⋅ élaboration ⋅ élaboration ⋅ élaboration ⋅ élaboration ⋅ élaboration ⋅ élaboration ⋅ élaboration ⋅ élaboration ⋅ élaboration ⋅ élaboration ⋅ élaboration ⋅ élaboration ⋅ élaboration ⋅ élaboration ⋅ élaboration ⋅ élaboration ⋅ élaboration ⋅ élaboration ⋅ élaboration ⋅ élaboration ⋅ élaboration ⋅ élaboration ⋅ élaboration ⋅ élaboration ⋅ élaboration ⋅ élaboration ⋅ élaboration ⋅ élaboration ⋅ élaboration ⋅ élaboration ⋅ élaboration ⋅ élaboration ⋅ élaboration ⋅ élaboration ⋅ élaboration ⋅ élabor ⋅ élabor ⋅ élabor ⋅ élabor ⋅ élabor ⋅ élabor ⋅ élabor ⋅ élabor ⋅ élabor ⋅ élabor ⋅ élabor ⋅ élabor ⋅ élabor ⋅ élabor ⋅ élabor ⋅ élabor ⋅ élabor ⋅ élabor ⋅ élabor ⋅ élabor ⋅ élabor ⋅ élabor ⋅ élabor ⋅ élabor ⋅ élabor  ⋅ élabor                                                                                                                                                                          

**Type:** Build
**Languages:** Python (stdlib), TypeScript
**Prerequisites:** 阶段 14 · 07（MemGPT）、阶段 14 · 08（Letta 记忆块，Letta Blocks）
**Time:** ~75 分钟

## Objectifs d'apprentissage)

- Il s'agit d'une série de programmes de formation de base qui permettent de réaliser des projets de formation en ligne.
- Expliquez pourquoi Voyager va utiliser l'espace d'action pour créer un code, et non un ordre original.
- Utiliser des normes pour réaliser le soutien à l'enregistrement, à la recherche, à la mise en œuvre et à l'échec pour améliorer les compétences.
- Le projet de projet de projet de projet de projet de projet de projet de projet de projet de projet de projet de projet de projet de projet de projet de projet de projet de projet de projet de projet de projet de projet de projet de projet de projet de projet de projet de projet de projet de projet de projet de projet de projet de projet de projet de projet de projet de projet de projet de projet de projet de projet de projet de projet de projet de projet de projet de projet de projet de projet de projet de projet de projet de projet de projet de projet de projet de projet de projet de projet de projet de projet de projet de projet de projet de projet de projet de projet de projet de projet de projet de projet de projet de projet de projet de projet de projet de projet de projet de projet de projet de projet de projet de projet de projet de projet de projet de projet de projet de projet de projet de projet de projet de projet de projet de projet de projet de projet de projet de projet de projet de projet de projet de projet de projet de projet de projet de projet de projet de projet de projet de projet de projet de projet de projet de projet de projet de projet de projet de projet de projet de projet de projet de projet de projet de projet de projet de projet de projet de projet de projet de projet de projet de projet de projet de projet de projet de projet de projet de projet de projet de projet de projet de projet de projet de projet de projet de projet de projet de projet de projet de projet de projet de projet de projet de projet de projet de projet de projet de projet de projet de projet de projet de projet de projet de projet de projet de projet de projet de projet de projet de projet de projet de projet de projet de projet de projet de projet de projet de projet de projet de projet de projet de projet de projet de projet de projet de projet de projet de projet de projet de projet de projet de projet de projet de projet de projet de projet de projet de projet de projet de projet de projet de projet de projet de projet de projet de projet de projet de projet de projet de projet de projet de projet de projet de projet de projet de projet de projet de projet de projet de projet de projet de projet de projet de projet de projet de projet de projet de projet de projet de projet de projet de projet de projet de projet de projet de projet de projet de projet de projet de projet de projet de projet de projet de projet de projet de projet de projet de projet de projet de projet de projet de projet de projet

## 问题(Le problème)

Chaque fois que je parle de la capacité de reconstruire tout le corps intelligent, je fais trois erreurs:

1. **浪费词元（Waste tokens）。**Chaque tâche est réinitialisée pour la même raison.
2. **丢失进展（Lose progress）。**L'écriture de la réforme ne peut pas être transférée à l'écriture de la réforme.
3. **无法完成长时程组合（Fail on long-horizon composition）。**Les tâches complexes nécessitent des niveaux de capacité, les simples suggestions sont incapables d'exprimer.

Voyager a répondu: "Voir chaque élément réutilisable comme un code de nom, en archivage, en comparaison avec d'autres compétences, et en fonction de l'exécution de l'amélioration".

## 概念(Le concept)

### 3 composants

Voyager ((arXiv:2305.16291) autour des éléments suivants:

1. **自动课程（Automatic curriculum）。**Bien-aimé, étudie le sujet et le sujet.
2. **技能库（Skill library）。**Chaque compétence est un code exécutable. Lorsque la tâche réussit, on ajoute de nouvelles compétences, en fonction des similitudes entre la requête et la description.
3. **迭代提示机制（Iterative prompting mechanism）。**失败时, intelligén体接收执行错误、环境反和自我验证输出,再改进技能──

Minecraft 评估(Wang 等人,2024) montre, par rapport à la ligne, le nombre d'objets uniques est de 3,3 fois, obtenir des outils en pierre à 8,5 fois, des outils en fer à 6,4 fois, des distances de 2,3 fois.

### 行动空间 = 代码(espace d'action = code)

La plupart des appareils intelligents sortent des commandes originales, Voyageur 输出 JavaScript 函数──

```
async function craftIronPickaxe(bot) {
  await mineIron(bot, 3);
  await mineStick(bot, 2);
  await placeCraftingTable(bot);
  await craft(bot, 'iron_pickaxe');
}
```

Il est composé de compétences, selon la description et les références de stockage, le processus est recherché, et non le mot de passe.

C'est le cas de Claude Agent SDK en 2026.

### 技能检索(Récupération de compétences)

Face à la nouvelle tâche de faire un diamant, intelligent:

1. Pour la description des tâches générer des emplacements.
2. 查询技能库中最相似的顶级技能──
3. 检索  référencement`craftIronPickaxe`- Je suis là.`mineDiamond`- Je suis là.`placeCraftingTable`Ça va.
4. Utiliser les compétences de base à la recherche et de nouvelles compétences à la logique.

C'est le modèle de mise en œuvre des compétences du MCP et du SDK: dans le domaine des connaissances et du code, et se limite aux tâches actuelles.

### 代改进 (réfinition itérative)

Le cycle de Voyager:

1. 智能体编写技能──
2. 技能在环境中运行──
3. 返回三种信号之一:`success`- Je suis là.`error`(avec des traces)`self-verification failure`Il y a une autre.
4. 智能体以信号为上下文重写技能──
5. 循环 jusqu'à succès ou à atteindre le nombre maximal de rounds.

C'est le processus d'auto-réfiguration (II) qui est appliqué à la génération de code et à la vérification en fonction de l'environnement.

### 课程与探索(Période de formation et exploration)

Les modules de cours du Voyager sont basés sur les capacités de l'intelligence et les travaux non achevés, proposant des tâches telles que l'état et la liste des compétences des appareils de recherche en bordure du lac, choisissant des tâches légèrement supérieures à celles de la capacité actuelle, ce qui est la difficulté d'explorer.

Pour les équipes de production intelligentes, ce sont les opérations qui doivent être mises en œuvre: une base de compétences actuelle et un domaine, quelles compétences n'ont pas encore été couvertes.

### C'est un modèle qui va mal.

- **技能库腐化（Skill library rot）。**La même compétence avec une description légèrement différente ajouter 10 fois.
- **组合技能偏移（Composed-skill drift）。**Les compétences des enfants dépendant de leurs compétences sont améliorées.
- **检索质量（Retrieval quality）。**La base de compétences dépasse plusieurs centaines d'articles, la recherche de volumes de référence est décrite.`category=tooling`Les compétences

```figure
voyager-skills
```

## 动手实现(Cachez-le)

`code/main.py`实现标准库技能库:

- `Skill`:nom, description, code, version, étiquettes, dépendances
- `SkillLibrary`: inscri­tion, recherche, rédaction, rédaction, rédaction, rédaction, rédaction, rédaction, rédaction, rédaction, rédaction, rédaction, rédaction, rédaction, rédaction, rédaction, rédaction, rédaction, rédaction, rédaction, rédaction, rédaction, rédaction, rédaction, rédaction, rédaction, rédaction, rédaction, rédaction, rédaction, rédaction, rédaction, rédaction, rédaction, rédaction, rédaction, rédaction, rédaction, rédaction, rédaction, rédaction, rédaction, rédaction, rédaction, rédaction, rédaction, rédaction, rédaction, rédaction, rédaction, rédaction, rédaction, rédaction, et rédaction
- 脚本化智能体注册三个基础技能、组合出第四、遇到失败并改进──

运行:

```
python3 code/main.py
npx tsx code/main.ts
```

轨迹展示技能库写入、检索、组合、一次执行失败, ainsi que v2 改进,端到端呈现波耶ジャー 循环──

## 实际应用(Utilisez-le)

- **Claude Agent SDK 技能（Skills）**(Anthropic):2026 Référence réalisation, chaque compétence est décrite, codes et instructions, en charge à la charge dans le discours de l'esprit.
- **skillkit**(npm: skillkit): face à 32+ 个 AI 编码智能体的跨智能体技能管理──
- **自定义技能库（Custom skill libraries）**Pour des domaines spécifiques, tels que les compétences SQL dans les données intelligentes, les compétences en terraform dans les infrastructures intelligentes, les compétences en voyage, les modes de transport sont également adaptés à la réalisation à petite échelle.
- **OpenAI Agents SDK `tools`**Le plus simple est que chaque outil est un savoir-faire léger.

## 交付成果(Envoyez-le)

`outputs/skill-skill-library.md`Pour des objectifs de fonctionnement, générer une base de compétences Voyager, obtenir l'enregistrement, la recherche, la gestion et l'amélioration de la version.

## 练习(Les exercices)

1. Pour`compose()`A dépend de B, et B dépend aussi de A. Comment se passera-t-il ?
2. 实现每技能版本固定──父技能组合子技能 `crafting@1`时,改进为 `crafting@2`Il faut améliorer ses compétences.
3. Utiliser des transformateurs de phrases 嵌入或标准库 BM25 实现替换词元重叠检索──在含50技能的玩具库上测量 retrieval@5──
4. 添加课程智能体:给定当前技能库和领域描述, proposer 5 项缺失技能──每周调用一次──
5. 阅读Anthropic's Claude Agent SDK 技能文档――调整示例技能库,使其符合SDK's技能结构定义(Schema) ――Quels sont les changements observables de compétences?

## 关键术语(Conditions clés)

| 术语（Term） | 常见说法 | 实际含义 |
|------|----------------|------------------------|
| 技能（Skill） | “可复用能力” | 命名代码片段 + 描述，可按相似度检索 |
| 技能库（Skill library） | “智能体的操作经验记忆” | 技能的持久存储，可搜索、可组合 |
| 课程（Curriculum） | “任务提议器” | 由当前能力差距驱动、自底向上的目标生成器 |
| 组合（Composition） | “技能 DAG” | 技能调用技能，执行时按拓扑排序 |
| 迭代改进（Iterative refinement） | “自我纠错循环” | 环境反馈、错误、自我验证被纳入下一版本 |
| 代码即行动空间（Action-space-as-code） | “程序化行动” | 输出函数而不是原始命令，以支持跨时间延展的行为 |
| 写入去重（Dedup on write） | “技能合并” | 将近似重复描述合并为一个规范技能 |

## 延伸阅读(Profondir la lecture)

- [Wang 等人，Voyager（arXiv:2305.16291）](https://arxiv.org/abs/2305.16291): original compétences bibliothèque
- [Claude Agent SDK 概览（Overview）](https://platform.claude.com/docs/en/agent-sdk/overview): compétences dans la production de 2026
- [Anthropic，用 Claude Agent SDK 构建智能体（Building agents with the Claude Agent SDK）](https://www.anthropic.com/engineering/building-agents-with-the-claude-agent-sdk): compétences et fils intelligents
- [Madaan 等人，Self-Refine（arXiv:2303.17651）](https://arxiv.org/abs/2303.17651)Le cycle de transformation du voyageur
