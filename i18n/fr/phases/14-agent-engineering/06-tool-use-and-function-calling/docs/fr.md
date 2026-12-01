# 工具使用与函数调用(Utilisation des outils et appel à la fonction)

> Les outils sont utilisés pour la gestion des problèmes de santé et de santé. Les outils sont utilisés pour la gestion des problèmes de santé et de santé.

**Type:** Build
**Languages:** Python (stdlib)
**Prerequisites:** 阶段 14 · 01（智能体循环，Agent Loop）、阶段 13 · 01（深入函数调用，Function Calling Deep Dive）
**Time:** ~60 分钟

## Objectifs d'apprentissage)

- 解释 Toolformer's self-supervision training signal: seulement après l'exécution de l'outil réduit la perte de la valeur des mots suivants, et seulement conserve l'étiquette de l'outil.
- Découvrez les cinq catégories d'évaluation de la BFCL V4, ainsi que leurs mesures.
- Utilisation des normes de mise en œuvre de l'outil de mise en œuvre, soutien structure définition, schéma d'évaluation, paramètres de transformation obligatoire et de mise en œuvre en boîte à outils.
- 诊断 2026 岁三个未解决问题:长时程工具链、动态决策和记忆──

## 问题(Le problème)

L'utilisation de l'outil moderne est la suivante: le modèle peut-il prédire correctement la fonction de la réaction ? l'utilisation moderne est la suivante: le modèle peut-il réagir à une réaction de la réaction de la réaction de la réaction ?

Le modèle peut être utilisé à travers l'auto-surveillance. Le BFCL V4 définit l'objectif d'évaluation de 2026: la différence entre les deux est l'espace de production de l'organisme intelligent.

## 概念(Le concept)

### Le groupe a été créé en 2003 par le groupe "Sick et autres", NeurIPS 2023.

C'est ainsi que le modèle peut être utilisé dans son propre langage de formation préliminaire.

Les outils couverts comprennent les calculateurs, les systèmes de réponse, les moteurs de recherche, les traducteurs et les journaux.

Les résultats de la dimension sont: l'utilisation des outils augmente à mesure que la dimension augmente. Les petits modèles sont affectés par les marques d'outils, tandis que les grands modèles en profitent.

### Le programme de recherche de la Commission sur les activités de l'Union européenne (CIPR) est en cours de réalisation.

La BFCL est la norme d'évaluation de la réalité de 2026[6].

- **智能体式（Agentic，40%）**Le système de gestion des données est un système de gestion des données.
- **多轮（Multi-Turn，30%）**: contenant des outils de communication et de dialogue.
- **真实请求（Live，10%）**: utilisateur soumettre de vrais conseils, distribution plus difficile
- **合成请求（Non-Live，10%）**: synthé test usage exemple
- **幻觉（Hallucination，10%）**:检测何时不应调用工具──: Je ne suis pas un homme.

V3 introduit une évaluation basée sur l'état: après une série d'outils de référencement, le contrôle de l'état réel de l'API, par exemple, a-t-il créé des fichiers, plutôt que de l'extraction de la langue utilisée pour référencement d'outils de correspondance.

La première étape de la période 2026 est la suivante: la réflexion de la fonction unique est proche de la résolution.

### 工具结构定义(Schéma d'outil)

Chaque fournisseur a sa propre structure définie, mais la structure globale est la même:

```
name: string
description: string（它做什么，何时使用）
input_schema: JSON Schema (properties, required, types, enums)
```

Anthropologie 直接使用 `input_schema`, ouvrir à utiliser `function.parameters`◊ Les deux acceptent JSON 结构定义(JSON Schema) ◊ description ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒  ⇒ ⇒ ⇒    ⇒ ⇒ ⇒ ⇒ ⇒                                                                                                                     

### 参数验证(validation du document)

Ne vous fiez à aucun outil.

1. **类型强制转换（Type coercion）。**结构 définition requérent un nombre complet, le modèle peut revenir en caractères 5──无歧义时转换,有歧义时拒绝──
2. **枚举验证（Enum validation）。**Si la structure définit les exigences `status in {"open", "closed"}`, et le modèle de sortie`"in_progress"`, devrait retourner expliquer pourquoi l'erreur et le refus.
3. **必填字段（Required fields）。**缺少必填字段 -> 立即向模型反错误观察结果, plutôt que de s'effondrer
4. **格式验证（Format validation）。**Il est important de noter que les données de référence sont utilisées pour les données de référence.

Chaque test échoué doit retourner aux résultats de l'observation structurée, afin que le modèle puisse être réessayer avec la structure correcte.

### Il est également utilisé pour les appels parallèles.

Les fournisseurs modernes de soutien dans un assistant de tournée et de l'utilisation de l'outil.

1. 模型输出 3 个工具调用, chacun avec des différences `tool_use_id`Il y a une autre.
2. 运行时执行它们,若相互独立则并行执行──
3. Chaque résultat en tant que`tool_result`Retour en arrière,并通过 `tool_use_id`Je suis en train de vous parler.

工程规则: doit être considéré comme un élément clé.

### - Je suis en train de faire une boîte à sable.

工具执行就是沙箱边界──详见第13阶段 · 26 课──简而言之, chaque outil doit être déclaré à la lecture, à la lecture, à la lecture, à la lecture, à la lecture, à la lecture, à la lecture, à la lecture, à la lecture, à la lecture, à la lecture, à la lecture, à la lecture, à la lecture, à la lecture, à la lecture, à la lecture, à la lecture, à la lecture, à la lecture, à la lecture, à la lecture, à la lecture, à la lecture, à la lecture, à la lecture, à la lecture, à la lecture, à la lecture, à la lecture, à la lecture, à la lecture, à la lecture, à la lecture, à la lecture, à la lecture, à la lecture, à la lecture, à la lecture, à la lecture, à la lecture, à la lecture, à la lecture, à la lecture, à la lecture, à la lecture, à la lecture, à la lecture, à la lecture, à la lecture, à la lecture, à la lecture, à la lecture, à la lecture, à la lecture, à la lecture, à la lecture, à la lecture, à la lecture, à la lecture, à la lecture, à la lecture, à la lecture, à la lecture, à la lecture, à la lecture, à la lecture, à la lecture, à la lecture, à la lecture, à la lecture, à la lecture, à la lecture, à la lecture, à la lecture, à la lecture, à la lecture, à la lecture, à la lecture, à la lecture, à la lecture, à la lecture, à la lecture, à la lecture, à la lecture, à la lecture, à la lecture, à la lecture, à la lecture, à la lecture, à la lecture, à la lecture, à la lecture, à la lecture, à la lecture, à la lecture, à la lecture, et à la lecture, à la lecture, à la lecture, et à la lecture, à la lecture,`run_shell(cmd)`Il s'agit d'un signal de danger.`git_status()`Plus sûr.

```figure
tool-routing
```

## 动手实现(Cachez-le)

`code/main.py`), réalisé un registre des outils ayant un système de production:

- 仅使用标准库、支持 JSON 结构定义(JSON Schema)子集的验证器。
- L'écriture de l'outil est une description.
- 参数强制转换与枚举验证──
- 带关联标识的并行工具分派──
- 将错误观察结果表示为结构化字符串──

运行:

```
python3 code/main.py
```

轨迹 montrer qu'un petit intelligent est en train de faire trois exercices dans la même rotation, dont l'un utilise intentionnellement un format erroné, et est donc rejeté, et reçoit un modèle qui peut être décrié erroné selon cette action.

## 实际应用(Utilisez-le)

Les outils utilisés sont les éléments de base de test. Si les outils sont utilisés comme le cœur du produit, la livraison doit être effectuée pour tester les capacités intelligentes.

## 交付成果(Envoyez-le)

`outputs/skill-tool-registry.md`Pour un domaine de tâches déterminées, générer le catalogue des outils, la définition de la structure, le schéma et le registre, contenant une description de la qualité de l'examen: la description de chaque outil indique-t-elle à quel moment le modèle l'utilise ?

## 练习(Les exercices)

1. 添加无操作(No-op) outils, faire en sorte que le modèle puisse refuser manifestement d'utiliser d'autres outils.
2. 实现字符串形式整数和浮点数的参数强制转换―― D'où vient le fait que le transfert compulsif couvre une erreur réelle ?
3. 添加每工具超时和断器(Circuit breaker): continuellement 3 fois après une défaite, 60 secondes dans le refus d'utiliser cet outil― comment cela changera-t-il la façon de récupérer le modèle ?
4. 阅读 BFCL V4 说明──选择一个类别,例如多轮,将10个示例提示词交给智能体运行,报告通过率──
5. Pour ce qui est de la mise en place de la base de données, le système de vérification des normes doit être mis en place pour les utilisateurs.

## 关键术语(Conditions clés)

| 术语（Term） | 常见说法 | 实际含义 |
|------|----------------|------------------------|
| 函数调用（Function calling） | “工具使用” | 以结构化输出发起工具调用，并验证其是否符合结构定义（Schema） |
| Toolformer | “自监督工具标注” | Schick 于 2023 年提出，保留结果能够降低下一词元损失的工具调用 |
| BFCL | “Berkeley Function Calling Leaderboard” | 2026 年基准：40% 智能体式、30% 多轮、10% 真实请求、10% 合成请求、10% 幻觉 |
| 工具结构定义（Tool schema） | “面向模型的函数签名” | name、description 和参数的 JSON 结构定义（JSON Schema） |
| tool_use_id | “关联标识（Correlation ID）” | 将工具调用与其结果绑定，对并行分派必不可少 |
| 幻觉检测（Hallucination detection） | “知道何时不调用” | V4 类别：没有适用工具时拒绝调用 |
| 参数强制转换（Argument coercion） | “字符串转整数修复” | 针对可预见的不符合结构定义（Schema）的输入进行有限修复，有歧义则拒绝 |
| 沙箱隔离（Sandboxing） | “工具执行边界” | 每工具的读写范围、网络、超时和内存上限 |

## 延伸阅读(Profondir la lecture)

- [Schick 等人，Toolformer（arXiv:2302.04761）](https://arxiv.org/abs/2302.04761):自监督工具标注。
- [Berkeley 函数调用排行榜（Berkeley Function Calling Leaderboard，V4）](https://gorilla.cs.berkeley.edu/leaderboard.html):2026 année évaluation
- [Anthropic，工具使用文档（Tool use documentation）](https://platform.claude.com/docs/en/agent-sdk/overview)Le programme de développement de l'environnement de production est le plus important dans la vie de l'entreprise.
- [OpenAI Agents SDK 文档（Docs）](https://openai.github.io/openai-agents-python/): type de outil et mécanisme de protection
