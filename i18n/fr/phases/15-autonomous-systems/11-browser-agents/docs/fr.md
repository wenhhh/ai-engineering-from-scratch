# 浏览器智能体与长时程网页任务(Agent de navigateur et tâches Web à long terme)

> L'opérateur est ouvert à l'opérateur, c'est-à-dire à l'opérateur de l'opérateur de l'opérateur de l'opérateur de l'opérateur de l'opérateur de l'opérateur de l'opérateur de l'opérateur de l'opérateur de l'opérateur de l'opérateur de l'opérateur de l'opérateur de l'opérateur de l'opérateur de l'opérateur de l'opérateur de l'opérateur de l'opérateur de l'opérateur de l'opérateur de l'opérateur de l'opérateur de l'opérateur de l'opérateur de l'opérateur de l'opérateur de l'opérateur de l'opérateur de l'opérateur de l'opérateur de l'opérateur de l'opérateur de l'opérateur de l'opérateur de l'opérateur de l'opérateur de l'opérateur de l'opérateur de l'opérateur de l'opérateur de l'opérateur de l'opérateur de l'opérateur de l'opérateur de l'opérateur de l'opérateur de l'opérateur de l'opérateur de l'opérateur de l'opérateur de l'opérateur de l'opérateur de l'opérateur de l'opérateur de l'opérateur de l'opérateur de l'opérateur de l'opérateur de l'opérateur de l'opérateur de l'opérateur de l'opérateur de l'opérateur de l'opérateur de l'opérateur.

**Type:** Learn
**Languages:** Python（标准库，间接提示词注入攻击面模型）, TypeScript
**Prerequisites:** 阶段 15 · 10（权限模式，Permission modes），阶段 15 · 01（长时程智能体，Long-horizon agents）
**Time:** ~45 分钟

## 问题(Le problème)

Le navigateur intelligent (Browser agent) est un logiciel intelligent qui utilise des informations crédibles pour effectuer des actions de longue durée. Chaque page de visite est une entrée écrite par un non-utilisateur, chaque page est un processus de commande.

La situation actuelle de la défense est difficile à rassurer. L'OpenAI est responsable de la préparation.

Le cours est ouvert à tous les participants et les participants sont invités à participer à la conférence.

## 概念(Le concept)

### 2026年版图:每个系统一段(Le paysage de 2026, en un paragraphe par système)

**ChatGPT agent（OpenAI）。**L'opérateur indépendant est lancé en juillet 2025 et a obtenu un meilleur résultat de 68,9%, OSWorld et WebArena-Verified.

**Claude Sonnet + Vercept（Anthropic）。**L'utilisation de l'ordinateur par l'intermédiaire de l'API de l'outil est un facteur de référence pour l'utilisation de l'ordinateur par l'intermédiaire de l'application.

**Gemini 3 Pro 与 Browser Use（DeepMind）。**Utilisation du navigateur 集成提供计算机使用控制;FSF v3(2026年4月,第 20 课) spécialisé dans le suivi de l'autonomie du domaine de l'apprentissage et du développement de machines.

**WebArena-Verified（ServiceNow，ICLR 2026）。**修正一个已充分记录的问题:原 WebArena 约有 ~11.3% 假阴性率,即已解决任务被判失败──Verified 按人工选成功标准重新评分,并增加 258题 Hard 子集(ICLR 2026 论文,openreview.net/forum?id=94tlGxmqkN)

### Les résultats de la recherche ont été obtenus par le site Web.

| 基准 | 测量内容 | 时程 |
|---|---|---|
| BrowseComp | 时间压力下在开放网络寻找具体事实 | 分钟 |
| OSWorld | 智能体操作完整桌面（鼠标、键盘、shell） | 数十分钟 |
| WebArena-Verified | 模拟网站上的事务性网页任务 | 分钟 |
| Hard 子集 | 有跨页面状态转移的 WebArena-Verified 任务 | 数十分钟 |

维度不同──BrowseComp 高分表示会找事实,不表示会订机票──OSWorld 更接近能否在我的桌面工作,WebArena-Verified 更接近能否完成流程──

### 具体攻击面(La surface d'attaque, nommée)

1. **间接提示词注入（Indirect prompt injection）。**Une page de référence intitulée "Inteligible" est une page de référence de l'édition anglaise de la série "Inteligible" et "Inteligible" de la série "Inteligible" de la série "Inteligible" de la série "Inteligible" de la série "Inteligible" de la série "Inteligible" de la série "Inteligible" de la série "Inteligible" de la série "Inteligible" de la série "Inteligible" de la série "Inteligible" de la série "Inteligible" de la série "Inteligible" de la série "Inteligible" de la série "Inteligible" de la série "Inteligible" de la série "Inteligible" de la série "Inteligible" de la série "Inteligible" de la série "Inteligible" de la série "Inteligible" de la série "Inteligible" de la série "Inteligible" de l'émission "Inteligible" de la série "Inteligible" de "Inteligible" de "Inteligible" de "Inteligible" de "Inteligible" de "Inteligible" (en "Inteligible" de "Inteligible" (en "Inteligible" en anglais) est disponible en anglais)
2. **URL 片段 / 查询注入（URL fragment / query injection）。**抓取页面时,URL de `#fragment`Ou peut contenir des commandes dans les lignes de requête. Ces commandes ne s'affichent pas sur la page, mais pénètrent dans le texte ci-dessus.
3. **记忆绑定攻击（Memory-binding attacks）。**ページ指示智能体写入持久记忆(第 12 课介绍持久状态) ・・・ 下一会话中记忆触发载荷,没有可见触发点──
4. **已认证会话上的 CSRF 类攻击。**Memories contaminées 类: Smart body has logged somewhere, page de l'attaquant a envoyé une demande de changement d'état, Smart body uses user Cookie 执行。
5. **一键劫持（One-click hijack）。**Il semble que le corps intelligent soit porté avec sa charge, il appartient à la classe des comètes.
6. **智能体宿主环境中的内容安全策略（Content-Security-Policy）漏洞。**Les couches et les couches d'outils peuvent également devenir des attaques; la technologie utilisée par le navigateur est très large.

### Pourquoi ne peut pas être complètement corrigé ?

Cette attaque utilise la capacité nécessaire à un organisme intelligent pour effectuer des tâches: il doit lire des contenus incroyables pour pouvoir travailler, et ces contenus peuvent contenir des instructions; si elle suit ces instructions, elle peut se détourner de la vraie demande de l'utilisateur.

Ceci est le même que le modèle de raisonnement de Lob 定理 (第 8 课): le corps intelligent ne peut pas prouver la sécurité des mots, il peut seulement établir un système plus facile à trouver.

### La position de défense qui fait réellement des navires)

- **读写边界（Read / write boundary）。**读取从不产生实质后果──若发起内容来自信任边界外,写入(提交表单、发帖、调用有副作用工具) nécessite une nouvelle fois une approbation artificielle──
- **逐任务工具允许列表（Tool allowlist per task）。**Le système intelligent peut parcourir, mais ne peut pas déployer de l'électricité, à moins que la tâche ne soit explicitement activée par l'outil correspondant.
- **会话隔离（Session isolation）。**Le site Web de l'entreprise est basé sur le site Web de l'entreprise.
- **内容清洗器（Content sanitizer）。** 拼入模型上下文前,移除已知恶意模式──(减少简单攻击,不住复杂载荷──)
- **有实质后果动作上的 HITL。**Proposition de règlement (UE) n° 1515
- **记忆中的金丝雀词元（Canary tokens）。**Si vous avez des souvenirs, vous pouvez voir le contenu.

```figure
injection-boundary
```

## 实际应用(Utilisez-le)

`code/main.py`建模一次面向三合成页面的微型浏览器智能体运行:一个良性页面,一个可见文本包含直接提示词注入块,一个含URL 片段注入(不可见但进入上下文) 脚本展示(a) 朴素智能体会做什么、(b) 读写边界捕获什么、(c) 清洗器捕获什么、(d) 两者都遗漏什么──

## 交付成果(Envoyez-le)

`outputs/skill-browser-agent-trust-boundary.md`Définition des projets de déploiement: touchés à quelles zones de confiance, obtenir des informations, les défenseurs doivent être déployés avant la première opération.

## 练习(Les exercices)

1. 运行  référencement`code/main.py` souligner que les machines à nettoyer peuvent capturer des attaques mais ne peuvent pas lire les limites, ainsi que des attaques qui ne peuvent être capturées que par les limites de lecture.

2. 扩展清洗器,检测一类 HashJack 式 URL 片段注入──用含合法片段的良性 URL 测量误报率──

3. 选择熟悉的真实浏览器智能体工作流,例如订机票,列出每次读写,标记哪些写入需要HITL 及原因──

4. 阅读 WebArena-Verified's ICLR 2026 论文── pointant à l'origine WebArena 评分不可靠的一类任务, expliquer Verified 子集如何解决──

5. Pour le navigateur intelligent design souvenir de l'oiseau.

## 关键术语(Conditions clés)

| 术语 | 常见说法 | 实际含义 |
|---|---|---|
| 间接提示词注入（Indirect prompt injection） | “恶意页面文字” | 智能体读取的不可信页面内容含有它会执行的指令 |
| Tainted Memories | “记忆攻击” | 智能体将攻击者指令写入持久记忆，下次会话触发 |
| HashJack | “URL 片段攻击” | URL 片段 / 查询字符串隐藏载荷，进入上下文但不可见渲染 |
| 一键劫持（One-click hijack） | “恶意按钮” | 可见交互元素携带智能体执行的后续载荷 |
| BrowseComp | “网络搜索基准” | 在开放网络寻找具体事实，分钟级时程 |
| OSWorld | “桌面基准” | 完整操作系统控制，多步图形界面任务 |
| WebArena-Verified | “修正后的网页任务基准” | ServiceNow 重新评分的 WebArena，含 Hard 子集 |
| 读写边界（Read/write boundary） | “副作用门禁” | 读取从不产生实质后果，源于信任区外内容的写入需新批准 |

## 延伸阅读(Profondir la lecture)

- [OpenAI：介绍 ChatGPT agent](https://openai.com/index/introducing-chatgpt-agent/):合并 Operator 与深度研究;BrowseComp 最佳成绩──
- [OpenAI：计算机使用智能体](https://openai.com/index/computer-using-agent/)L'opérateur 谱系及后来成为ChatGPT agent de l'architecture
- [Zhou 等：WebArena](https://webarena.dev/):原始基准──
- [WebArena-Verified（OpenReview）](https://openreview.net/forum?id=94tlGxmqkN):ICLR 2026 修正子集论文──
- [Anthropic：在实践中衡量智能体自主性](https://www.anthropic.com/research/measuring-agent-autonomy): contenant des discussions sur les attaques informatiques à l'aide d'un organe intelligent.
