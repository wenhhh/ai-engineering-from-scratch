# 智能体初始化脚本(Scripts d'initialisation pour les agents)

> Chaque session de démarrage à froid doit payer le coût de préparation: le corps intelligent lit le même document, réessaie la même exploration, redécouvre le même chemin.

**Type:** Build
**Languages:** Python（标准库）, TypeScript
**Prerequisites:** 第 14 阶段 · 32（最小工作台），第 14 阶段 · 34（仓库记忆）
**Time:** 约 45 分钟

## Objectifs d'apprentissage)

- 识别智能体 每会话都不应重复做的工作──
-  la construction de la définition de l'initialisation des scripts, la recherche et la mise en œuvre de la recherche, la dépendance et la santé des entrepôts.
- 持久化探测结果,让智能体读取,而非重跑检查──
- Lorsque le premier échec, le plus rapide, le plus clair échec, et fournit une seule position.

## 问题(Le problème)

打开会话,智能体猜 Python 版本、猜测命令、列五次仓库根目录寻找入口、尝试导入未安装包、问用户配置文件在哪里──等到真正修改,已花了十万字元做本应由单脚本完成的准备工作──

 solution est un script de démarrage: faire tout autre chose avant de fonctionner dans un intelligent corps, écrire en cours de lecture `init_report.json`Il y a une autre.

## 概念(Le concept)

```mermaid
flowchart TD
  Start[会话开始] --> Init[init_agent.py]
  Init --> Probes[探测运行时与依赖与路径与环境与测试]
  Probes --> Report[init_report.json]
  Report --> Decision{健康?}
  Decision -- 是 --> Agent[智能体循环]
  Decision -- 否 --> Halt[明确报错并中止并告知人工]
```

### Quel est le scénario init ?

| 探测项 | 为什么重要 |
|-------|----------------|
| 运行时版本 | 错误 Python 或 Node 版本会产生静默版本缺陷 |
| 依赖可用性 | 稍后才发现缺包，成本是现在捕获的十倍 |
| 测试命令 | 智能体必须知道如何验证；命令缺失说明工作台损坏 |
| 仓库路径 | 硬编码路径会漂移，应一次解析并固定 |
| 环境变量 | 缺少 `OPENAI_API_KEY` 是明确失效点，不是运行时谜团 |
| 状态与任务板新鲜度 | 崩溃会话留下的陈旧状态易造成误操作 |
| 最后已知正常提交 | 会话结束时交接差异的锚点 |

### 明确、快速、集中地失败(Fail à haute voix, échoue rapidement, échoue en un seul endroit)

探测失败就停止并向人报告, refuser de prendre des mesures 智能体会想办法──

### 等性(Idempotent)

连续运行两次,第二次除更新时间,应不发生变──等性让脚本能连接CI、子或任务前斜命令──

### Règles initiale et démarrage (initiation versus règles de démarrage)

Les règles sont réglementées par le code de conduite et les règles sont réglementées par le code de conduite.

```figure
wb-init-probes
```

## 动手实现(Cachez-le)

`code/main.py` réaliser `init_agent.py`- Le numéro de la liste:

- 五项探测:Python 版本、通过 `importlib.util.find_spec`检查列出的依赖、测试命令能否解析、必需环境变量、状态文件新鲜度──
- Chaque retour`(name, status, detail)`Il y a une autre.
- 写入包含全部探测结果的 `init_report.json`; lorsque toute recherche de niveau d'obstacle échoue, le code de sortie est non-zéro.

运行:

```
python3 code/main.py
npx tsx code/main.ts
```

脚本打印探测表,写入 `init_report.json`; le chemin normal est de 0 à 0 à la recherche de l'échec, sinon la liste de la recherche n'est pas de 0 à la recherche de la recherche de la défaillance.

## "Proposition de production dans la nature"

Les trois pratiques suivantes permettent de mettre en pratique le script initial, en évitant de devenir un rituel ordinaire:

**锚定最后已知正常提交。**La présentation actuelle et la rédaction de la dernière réussite`LKG`文件对照──如果差异超过预算,默认50文件,拒绝启动并要求人工认可新基线──这是Cloudflare AI Code Review的方法来审查智能体有限范围:每一次审查会话定同一最后已知正常点,不让跨会话漂移累积──

**带生存时间（TTL）的锁文件。**首次探测全部成功后写入 `prereqs.lock`◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊  ◊ ◊ ◊   ◊ ◊  ◊ ◊      ◊      ◊                                                                                                                                  

**热路径无网络、无 LLM、无意外。**La recherche initiale est une base de travail de détermination. La recherche de recherche, non pas de recherche, mais de travail.

## 实际应用(Utilisez-le)

Produit:

- **Claude Code 钩子。** `pre-task`子调用初始化脚本,失败就拒绝启动智能体──
- **GitHub Actions。** `setup-agent`L'écriture de l'écriture est basée sur le langage.
- **Docker 入口点。**智能体容器先运行初始化,再执行 智能体运行时;失败时展示日志。

Le script initial n'utilise pas de cadre spécifique, il peut donc être porté.

## 交付成果(Envoyez-le)

`outputs/skill-init-script.md`调研项目,将准备工作归类为探测,输出项目特定 `init_agent.py`Avec le flux de travail de l'informatique, dans tous les processus de fonctionnement de l'intelligence.

## 练习(Les exercices)

1. ∆addestest, par rapport à la présentation et à la dernière présentation normales connues, plus de 50 modifications de fichiers ont été refusées.
2. 让脚本写 `prereqs.lock`Il a refusé de démarrer pendant plus de sept jours.
3. 添加 `--fix`标志, auto installation manque de développement dépend, mais non approuvé ne modifie pas le fonctionnement dépend.
4. La recherche de la fonction de code dur est transférée à la YAML.
5. Pour chaque recherche, le temps de budget est augmenté, plus de trois secondes est le temps de travail.

## 关键术语(Conditions clés)

| 术语 | 常见说法 | 实际含义 |
|------|----------------|------------------------|
| 探测（Probe） | “检查” | 返回 `(name, status, detail)` 的确定性函数 |
| 初始化报告（Init report） | “准备输出” | 写在状态旁、包含探测结果的 JSON |
| 幂等（Idempotent） | “可安全重跑” | 连续两次报告除时间戳外完全相同 |
| 明确失败（Fail loud） | “不要吞错” | 停止并向人报告，不静默回退 |
| 准备成本（Setup tax） | “引导成本” | 智能体每个会话重新发现显而易见内容消耗的词元 |

## 延伸阅读(Profondir la lecture)

- [Anthropic《长时间运行智能体的有效执行框架》（Effective harnesses for long-running agents）](https://www.anthropic.com/engineering/effective-harnesses-for-long-running-agents)
- [GitHub Actions：用于准备工作的复合动作（Composite actions for setup）](https://docs.github.com/en/actions/sharing-automations/creating-actions/creating-a-composite-action)
- [microservices.io，GenAI 开发平台：护栏（Guardrails）](https://microservices.io/post/architecture/2026/03/09/genai-development-platform-part-1-development-guardrails.html): soumission préliminaire et inspection des données intérieures
- [Augment Code《如何构建 AGENTS.md》（How to Build Your AGENTS.md，2026）](https://www.augmentcode.com/guides/how-to-build-agents-md): initiale pré pré-
- [Codex Blog《Codex CLI 上下文压缩》（Codex CLI Context Compaction）](https://codex.danielvaughan.com/2026/03/31/codex-cli-context-compaction-architecture/): La réunion commence comme une initialisation de la compréhension de la compréhension
- 第 14 阶段 · 33: Règles d'utilisation du livre
- 第 14 阶段 · 34: Document d' état de démarrage du livre
- Section 14 阶段 · 38: Initialiser le script de la fourniture de certificat de vérification
- Section 14 阶段 · 40: Les derniers points normaux connus dans le rapport de consommation initiale
