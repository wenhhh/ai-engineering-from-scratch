# │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │

> Le produit avant-goût de 2026 est capable de lire des clichés, cliquer sur des boutons, parcourir des interfaces de pages Web, remplir des formulaires et de terminer le flux de travail. SeeClick et CogAgent confirment cette capacité de mise en place de l'interface utilisateur graphique.

**Type:** Capstone
**Languages:** Python（标准库，动作模式 + 智能体循环骨架）, TypeScript
**Prerequisites:** 阶段 12 · 05（LLaVA），阶段 12 · 09（Qwen-VL JSON），阶段 14（智能体工程）
**Time:** ~240 分钟

## Objectifs d'apprentissage)

- 设计多模态智能体循环:感知 → 推理 → 行动 → 观察 → 重复。
- Construire un VLM à l'aide de JSON  GUI 定位模式 
- Comparer seulement le schéma intelligent, le schéma intelligent et le schéma intelligent mixte.
- Créer une évaluation de base de l'esprit intelligent à plusieurs modèles sur les petits sous-groupes de VisualWebArena.

## 问题(Le problème)

Un site de travail: 帮我找 4 月 15 日前往东京的航班,靠过道座位,价格低于800美元,并预订──

Il faut:

1. 获取浏览器截图──
2. 将截图 + URL + 目标解析成计划──
3. 输出结构化动作:点击(x,y 处) 输入Tokyo(元素 E 处) 向下滚动、选择(单选按) 
4. Dans le navigateur, effectuer l'action.
5. 观察新状态 (à l'intérieur de la page)
6. Je vais continuer jusqu'à ce que la tâche soit terminée.

Chaque étape est une fois plusieurs modes VLM 调用──VLM 输出 必须是可解析 JSON──错误会跨步骤累积, donc la récupération est importante──

## 概念(Le concept)

### GUI 定位: basic能力(GUI de mise à terre  le primitif)

GUI 定位是:给定截图和自然语言指令,输出要点击的 (x, y) 坐标(或其他动作)

SeeClick(arXiv:2401.10935) est le premier grand ouverture de résultats: en synthèse avec des données de l'interface graphique réelle sur la VLM, avec des mots en texte pur.

CogAgent(arXiv:2312.08914) pour les interfaces denses ajouter 1120x1120 code de haute résolution.

Ferret-UI(arXiv:2404.05719) est une plateforme de données spécialisée dans les applications mobiles, avec iOS 无障碍数据集成──

输出格式 est généralement JSON:

```json
{"action": "click", "x": 384, "y": 220, "element_desc": "Search button"}
```

`element_desc`Aide à la réinstallation: si deux tranches de l'espace de séquence se déplacent, le système peut être répositionné.

### 动作模式(régimes d'action)

Le modèle de mouvement typique est de 6 à 10 types de mouvement:

- `click`:(x, y)
- `type`:(text, x?, y?)
- `scroll`:(direction, montant)
- `drag`:(x0, y0, x1, y1)
- `select`:(option_index)
- `hover`:(x, y)
- `navigate`Il y a une autre question:
- `wait`Les résultats de l'enquête
- `done`:(succès, explication)

智能体每步输出一个动作──浏览器封装层执行并返回新状态──

### 仅截图与无障碍树(Solo capture d'écran contre arbre d'accessibilité)

两种输入模式:

- 截图: image complète, aucune information structurelle.
- 无障碍树(Accessibility tree): structurée DOM / iOS 无障碍信息──定位可靠多多; adapté à l'environnement des arbres.
- 混合: 两者兼用,树为原子动作提供可靠定位,截图提供语义上下文──

Il est également possible de créer des modèles intelligents en utilisant le mode mixte.

### 长时域记忆 (Rémoire à long terme)

20 步工作流产生 20 张截图──VLM 上下文快快填满──三种压缩策略:

- 摘要链(Summary-chain): chaque 5 étapes résumé de ce qui s'est passé, abandonné l'ancien截图──
- 跳: conserver la première, la dernière, ainsi que les trois tranches de chaque tranche.
- 工具记录日志:执行动作, conserver le contenu déjà exécuté; arrêter de regarder l'ancien截图──

L'API d'exploitation informatique de Claude est plus simple et plus fiable.

### 视觉工具使用(Utilisation d'outils visuels)

Le tableauAgent ((arXiv:2510.04514) introduit dans le tableau l'utilisation des outils visuels: taille, élargissement, OCR, réutilisation de l'extérieur de la recherche.

Le modèle peut être promu: marque collecte (sét de marque) de l'indication, du marquage régional et des outils de contrôle externe correspondent à la même méthode de l'utilisation, de la production et de la réception.

### Les critères de référence de 2026

- ScreenSpot-Pro: sur une page de l'écran, une interface graphique est mise en place.
- VisualWebArena──端到端网页任务(购物、论坛、分类信息)──开放模型最佳水平约20%,Gemini 3 Pro约27%.
- AgentVista(arXiv:2602.23166)。 le plus difficile de l'année 2026 ∼ 12 domaines de travail réels ∼ 27-40%; le modèle ouvert 10-20%。
- WebArena / WebShop── un modèle de pré-avant-garde qui est devenu plus ancien.

### Pourquoi est-ce toujours difficile ?

智能体性能瓶:

1. 精细尺度视觉定位──在移动分辨率下, 点击小 X经常失败──
2. Après 10 mouvements, le corps intelligent s'est détourné de l'objectif.
3. 错误恢复──点击失败(按错误) Les tests et le rétablissement sont très rares dans les données de formation──
4. 跨页上下文──在标签页或长表单之间跳转会失败状态──

Les résultats de l'étude ont été obtenus en 1er janvier.

### 综合项目实践(La construction en pierre angulaire)

综合项目任务: construire un ordinateur opérant un organisme intelligent, capable de:

1. 阅读模拟预订网站页面的HTML与截图──
2. 规划多步序列:搜索 → 选择 → 填表 → 提交──
3. 输出 conforme au modèle de l'action JSON 动作──
4. Dans un ensemble de 10 tâches déterminées, évaluer.

Ce cours offre un code de structure facile à étendre à un véritable navigateur.

```figure
mm-agent-loop
```

## 动手使用(Utilisez-le)

`code/main.py`Il s'agit d'un projet de structure globale:

- 动作模式 JSON 定义(10 种动作:上述九种外加 `screenshot_region`, une sorte de coupe + 缩放工具)
- 以字典表示的模拟浏览器状态──
- 智能体循环骨架: état de réception, sortie de mouvement, exécution, cycle.
- 10 任务微型基准 (synthesis page), taux de réussite de la taille à la taille.
- 动作失败时的错误恢复子──

## 交付成果(Envoyez-le)

本课产 出 `outputs/skill-multimodal-agent-designer.md` donner des produits d'exploitation informatique (s) dans le domaine, le mouvement, l'évaluation, la conception de circuits intelligents complets, la stratégie de mémoire, le mode de positionnement et le nombre de bases prévisibles.

## 练习(Les exercices)

1. Le code est intégré à la 9e activité centrale.`screenshot_region`工具(裁剪 + 缩放) ◊ Quelles sont les tâches qui en bénéficient ?

2. 阅读 AgentVista(arXiv:2602.23166)。 décrit les tâches les plus difficiles, ainsi que pourquoi le modèle avant-coureur est toujours échoué。

3. 长时域记忆压缩: design abstract chain, keep active 截图 ≤4 张, nombre de journaux il n'y a pas de limite

4. 构建错误恢复子:动作失败(找不到按) Après, le smartphone fait quoi ?

5. Sur 10 missions en ligne, comparez le tableau Claude 4.7 avec le tableau mixte + 无障碍树 Qwen2.5-VL.

## 关键术语(Conditions clés)

| 术语 | 常见说法 | 实际含义 |
|------|-----------------|------------------------|
| GUI 定位（GUI grounding） | “点击坐标” | 模型为截图中指令的目标输出 (x,y) |
| 动作模式（Action schema） | “工具定义” | 合法动作（点击、输入、滚动、拖动）的 JSON 描述 |
| 无障碍树（Accessibility tree） | “结构化 DOM” | 由浏览器/iOS API 提供的机器可读界面层次结构 |
| 混合智能体（Hybrid agent） | “截图 + 树” | 同时使用图像和结构信息；比单用任一种更可靠 |
| 视觉工具使用（Visual tool use） | “缩放/裁剪/检测” | 智能体在计划执行中调用外部视觉工具（OCR、检测） |
| 摘要链（Summary-chain） | “记忆压缩” | 定期用文本摘要替换较长截图历史 |
| VisualWebArena | “端到端网页基准” | 2024 年端到端网页任务基准 |
| AgentVista | “2026 年困难基准” | 12 领域真实工作流；即使 Gemini 3 Pro 也只有约 30% |

## 延伸阅读(Profondir la lecture)

- [Cheng 等人：SeeClick（arXiv:2401.10935）](https://arxiv.org/abs/2401.10935)
- [Hong 等人：CogAgent（arXiv:2312.08914）](https://arxiv.org/abs/2312.08914)
- [You 等人：Ferret-UI（arXiv:2404.05719）](https://arxiv.org/abs/2404.05719)
- [ChartAgent（arXiv:2510.04514）](https://arxiv.org/abs/2510.04514)
- [Koh 等人：VisualWebArena（arXiv:2401.13649）](https://arxiv.org/abs/2401.13649)
- [AgentVista（arXiv:2602.23166）](https://arxiv.org/abs/2602.23166)
