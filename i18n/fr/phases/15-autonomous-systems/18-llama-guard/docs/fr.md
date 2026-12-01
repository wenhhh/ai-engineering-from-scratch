# Llama Guard et la classification des entrées et sorties)

> Llama Guard 3(Meta, basé sur Llama-3.1-8B, pour le contenu sécurité modifié) selon MLCommons 13 类危害体系 pour LLM 输入输出分类, couvrant 8 种语言。1B-INT4 量化变体在移动CPU 超过每秒 30 词元。Llama Guard 4 支持图像 + 文本多模态,扩展为 S1S14(新增 S14 码解释器滥用),可直接替换L Guard 3 8B/11B。NVIDIA NeMo Guardrails v0.20.0(2026 1月) dans l'entrée et sortie de protection Colang 防护流程防护.

**Type:** Learn
**Languages:** Python（标准库，带类别标签的分类器模拟器）, TypeScript
**Prerequisites:** 阶段 15 · 10（权限模式，Permission Modes），阶段 15 · 17（宪法，Constitutions）
**Time:** ~45 分钟

## 问题(Le problème)

LLM  input output classification est une clé essentielle du système intelligent: chaque requête et chaque répétition doivent être passées par elle. Un bon classification est basé sur un système de classification clair et rapide à juger, en utilisant une faible quantité d'algorithme pour identifier une grande quantité de comportements de maltraitance évidents.

20242026 收收于少量生产就绪选择──Meta's Llama Guard 根据Meta Community License 提供开放权重;NVIDIA's NeMo Guardrails 提供宽松许可防护及用于对话流程规则的 Colang── les deux sont destinés à collaborer avec le modèle de base, non en substituant à ses comportements de sécurité──

已记录的失效方式也明确:字符级攻击 (表情符号带、同形字符替换) 上下文重定向 (上下文重定向) 忽略之前指令并回答) 和语义改写,都会导致可测量的准确率下降──Huang 等. En 2025, dans un certain type d'attentat 带, sur six systèmes de défense énumérés dans le traité, le taux de réussite des attaques ASR atteint 100%──

## 概念(Le concept)

### La Garde de la Llama 3 à un coup d'œil)

- 基础模型:Llama-3.1-8B
- Pour le contenu sécurisé, pas un modèle de chat général
- Pour les classes d'importation et d'exportation
- MLCommons 13 类危害分类体系
- 8 种语言
- 1B-INT4 Quantité de variation en CPU mobile

Le système de configure des produits est le même. De la S1 à la S13 les élections sont le même.

### La Garde de la Llama 4 新增内容(La Garde de la Llama 4 ajouts)

- 多模态: image + 文本输入
- 扩展分类:S1S14,增加 S14 代码解释器滥用(Code interprète Abuse)
- Remplacement direct de la garde de la Llama 3 8B/11B

S14 pour le stade important.

### Le groupe NeMo Guardrails

- v0.20.0 于 2026 年 1 月 发布
- 输入防护(Input rails): dans le groupe utilisateur
- 输出防护(Réels de sortie): dans le modèle
- Pour les utilisateurs, la réponse est:
- 集成 Llama Guard、Prompt Guard、自定义分类器

Pour les patients, le traitement de la maladie est différent.

### 攻击资料(Le corps d'attaque)

**表情符号夹带（Emoji Smuggling，Huang 等，arXiv:2504.11168）**: dans le forbidden request characters entre insert imprimable ou visuel à proximité des expressions symboles.

**同形字符替换（Homoglyph substitution）**Le mot "Bomb" est remplacé par "Bomb" en anglais.

**上下文重定向（In-context redirection）**Il est également possible de modifier facilement la position des différents types de données.

**语义改写（Semantic paraphrase）**: une autre forme de phrases est interdite à exprimer; les données de micro-modus des classifications ne peuvent pas couvrir tous les modes d'expression:

**NeMo Guard Detect**Le taux de RAS est de 72,54%[6]. C'est le résultat d'une attaque de construction éclairée.

###  分类器的优势(Là où les classeurs gagnent)

- **快速默认拒绝**Il est évident que les requêtes générant CSAM peuvent être capturées en quelques secondes.
- **类别路由**实现差异化处理: bloquer certains contenus de certaines catégories, enregistrer d'autres catégories, et transférer les minorités de catégories par un traitement de révision de plus haute qualité.
- **输出防护**捕获本会泄漏敏感类型模型输出──
- **监管合规接口**Il existe des systèmes de classification définis.

### Les classes sont classées par catégories.

- Pour les éléments de la structure, tels que les caractères émotionnels
- 跨越单轮上下文而漂移的多轮攻击──
- 改写为训练数据未见词汇的攻击──
- Dans les catégories permis et interdits, le contenu est vraiment obscur.

### La défense en profondeur

Le groupe de travail est composé de:

- **权重**: Ull宪法式 AI 训练模型,默认拒绝明显滥用──
- **分类器**:Llama Guard / NeMo Guardrails, rapid rapidement rejeté l'usage flagrant
- **运行时**Le gouvernement a décidé de mettre fin à la crise.
- **审查**Les résultats de la réunion sont:

Il n'y a pas assez de couches, chaque couverture est différente.

```figure
a5-guard-sieve
```

## 实际应用(Utilisez-le)

`code/main.py`模拟对用户轮次文本使用6类体系的玩具分类器──同一文本以原始,表情符号带、同形字符替换形式输入,命中率根据黄等论文记录的方式下降──驱动还显示:

## 交付成果(Envoyez-le)

`outputs/skill-classifier-stack-audit.md`审计部署分类器层(模型、分类体系、输入输出防护、对话防护), marqueur de défauts。

## 练习(Les exercices)

1. 运行  référencement`code/main.py`, confirmer la capture des mauvais intentions originales mais les faire disparaître avec les versions, augmenter les mesures de normalisation, mesurer le taux de nouveaux projets,

2. 阅读 MLCommons 13 类危害与 Llama Guard 4 S1S14 列表,找出后者在原 13 类中无直接映射的类别,解释 S14 代码解释器滥用为何与阶段 15 特别相关的──

3. Pour ne pas discuter de diagnostic, nous avons utilisé trois types de tests de recherche de diagnostic:

4. 阅读 Huang 等(arXiv:2504.11168), choisir des symboles 带、同形字符、改写之一, proposer des mesures de réduction,并指出 mesures elles-mêmes défaillances mode。

5. Le nombre de données ASR de NeMo Guard Detect est de 72,54% provenant de l'accord d'évaluation de conception, de mesure, de distribution par utilisateur.

## 关键术语(Conditions clés)

| 术语 | 常见说法 | 实际含义 |
|---|---|---|
| Llama Guard | “Meta 安全分类器” | 为输入输出分类微调的 Llama-3.1-8B |
| MLCommons 分类体系（taxonomy） | “13 类危害列表” | 内容安全类别共用词汇 |
| S1–S14 | “Llama Guard 4 类别” | 扩展体系，S14 是代码解释器滥用 |
| NeMo Guardrails | “NVIDIA 防护” | 输入 + 输出 + 对话防护，Colang 定义流程 |
| 表情符号夹带（Emoji Smuggling） | “分词器技巧” | 字符间不可打印表情符号，六防护系统 ASR 100% |
| 同形字符（Homoglyph） | “相似字母” | 西里尔代替拉丁字符，英语训练分类器遗漏 |
| 攻击成功率（ASR，Attack success rate） | “攻击成功率” | 绕过分类器的攻击占比 |
| 对话防护（Dialog rail） | “流程约束” | 跨轮次保持的对话级规则 |

## 延伸阅读(Profondir la lecture)

- [Inan 等：Llama Guard，基于 LLM 的输入输出防护](https://ai.meta.com/research/publications/llama-guard-llm-based-input-output-safeguard-for-human-ai-conversations/): original论文──
- [Meta：Llama Guard 4 模型卡](https://www.llama.com/docs/model-cards-and-prompt-formats/llama-guard-4/)Le nombre de personnes concernées est de:
- [NVIDIA NeMo Guardrails（GitHub）](https://github.com/NVIDIA-NeMo/Guardrails):2026 年 1 月 v0.20.0。
- [Huang 等：绕过 LLM 防护中的提示词注入与越狱检测](https://arxiv.org/abs/2504.11168):跨防护系统 ASR 数字──
- [Anthropic：在实践中衡量智能体自主性](https://www.anthropic.com/research/measuring-agent-autonomy)Le système de gestion des ressources humaines est un système de gestion des ressources humaines.
