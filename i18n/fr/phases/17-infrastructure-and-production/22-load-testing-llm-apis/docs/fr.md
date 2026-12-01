# LLM API 负载测试:为什么 k6 和 Locust 会误导你(Load Testing LLM API  Pourquoi k6 et Locust mentent)

> Les outils de test de charge traditionnels ne sont pas pour le flux de réponse, de changement de sortie de longueur, d'indicateur de niveau de parole ou de GPU  et de conception. La plupart des équipes rencontrent deux pièges.`--mean-input-tokens`+ `--stddev-input-tokens` résoudre ce problème.  2026   ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒                                                                                                                                                                         **k6 v2026.1.0**+ **k6 Operator 1.0 GA（2025 年 9 月）**支持流式响应,通过 TestRun/PrivateLoadZone CRD 实现 Kubernetes 原生分布式测试,最适合CI/CD 门禁;Vegeta 是 Go 实现恒定速率和测试工具;Locust 2.43.3 只有搭配LLM-Locust 扩展才适合流式测试――负载模式包括稳态、爬升、尖峰(测试自动扩缩) 和浸泡检测(内存泄漏)

**Type:** Build
**Languages:** Python, TypeScript（标准库，简化的真实提示词生成器与延迟采集器）
**Prerequisites:** 阶段 17 · 08（推理指标），阶段 17 · 03（GPU 自动扩缩）
**Time:** ~75 分钟

## Objectifs d'apprentissage)

- 解释两种让通用负载工具误报 LLM API 性能的反模式:GIL 陷和提示词单一化陷──
- 按目标选择工具:LLMPerf utilisé pour le bas de gamme, k6 加流式扩展用于 CI 门禁,guidellm utilisé pour le large échelle synthèse test,GenAI-Perf utilisé pour NVIDIA 参考测试。
- Œuvres de conception de quatre modes de charge: état stable, élévation, sommet, bourgeon, et indiquant les modes de défaillance qu'ils peuvent détecter.
- Utiliser la valeur moyenne du nombre de mots et la différence standard, plutôt que la longueur fixe, construire une vraie proposition de la distribution de mots.

## 问题(Le problème)

Vous avez utilisé 500 utilisateurs et les utilisateurs sont en train de passer à l'échelle de l'entreprise.

Deux choses se sont produites. D'abord, K6 a envoyé 500 mots de même ordre, la requête de fusion et le cache précédent vous ont fait penser à traiter 500 mots de même ordre, en fait, il n'a traité qu'un seul.

Le test de charge de l'LLM est une pratique indépendante de l'ingénierie.

## 概念(Le concept)

### Le piège du GIL, Locust)

Locust utilise Python, dans le client GIL 下分词──高并发时,分词器排在请求生成后──报告的词元间延迟包含客户端分词积压──你以为服务端慢,实际上慢的是测试框架──

修复方式: utiliser LLM-Locust 扩展将分词移至独立进程, ou utiliser编译型语言测试框架, par exemple k6, ou utiliser LLMPerf de tokenizers.rs

### 提示词单一化陷(Le piège de l'uniformité rapide)

Tous les outils de test de charge connus permettent de configurer un seul mot de passe. Dans un cycle de 10 000 tests, chaque fois que l'on envoie le même mot de passe, le serveur voit le même mot de passe, le taux de résistance est proche de 100%, la capacité de débit est très bonne.

修复方式: from提示词分布抽样──LLMPerf 使用 `--mean-input-tokens 500 --stddev-input-tokens 150`, que la longueur et le contenu soient variés.

### 4 modes de charge

1. **稳态（steady-state）**RPS: 30 à 60 minutes, détection de dégradation des performances de base
2. **爬升（ramp）**Le RPS augmentera de 0 à l'objectif en 15 minutes, en découvrant des points de conversion de la capacité et des préchauffements anormaux.
3. **尖峰（spike）**Le RPS est soudainement augmenté à 310 fois, durant 2 minutes après la récupération, en découvrant une augmentation automatique du retard, des coordonnées et des effets de démarrage à froid.
4. **浸泡（soak）**48 heures, découvert des fuites de stockage, des débris de connexion et des débris de système de surveillance.

### 2026 年工具选型(2026 cartographie des outils)

**LLMPerf**(Anyscale): utilise Python, mais分词由 Rust 支──支持提示词均值与标准差、流式响应, est la meilleure option préférée de performance test──

**NVIDIA GenAI-Perf**:NVIDIA  référence tool, utilise Triton 客户端, 标标覆盖全面;; note son ITL ne comprend pas TTFT, tandis que LLMPerf de la inclusion;; deux outils seront pour le même serveur rapport différents TPOT;;

**LLM-Locust**(TrueFoundry): Modifier GIL 陷的虫 扩展, fournir des connaissances de DSL et des indicateurs de la sécheresse

**guidellm**: pour une large série de tests de synthèse de base

**k6 v2026.1.0**+ **k6 Operator 1.0 GA（2025 年 9 月）**- Le numéro de la liste:
- K6 本身使用 Go,编译执行,没有GIL,并增加流式感知标标――
- K6 Opérateur Utilisation de TestRun / PrivateLoadZone CRD, fournir Kubernetes
- Il est également possible de faire une analyse de la situation.

**Vegeta**: utiliser Go,比 k6 更简单, exécuter恒定速率 HTTP 和测试──不感知 LLM 语义,但适合网关和限流测试──

**原版 Locust 2.43.3**Pour les LLM, il existe des pièges de GIL, mais il ne peut être utilisé que dans les LLM-Locust.

### Portes de SLA dans le CI)

Dans le cadre de la PR:

- Chaque groupe selon le RPS de base 运行 3050 次代。
- 门禁:P50/P95 TTFT、5xx <5%、TPOT 低于值──
- 违规时让构建失败──

### Une répartition rapide réaliste

Si un échantillon de flux est réel, il doit être distribué en fonction de sa structure; sinon, il doit être utilisé en distribution publique, par exemple en utilisant le code ShareGPT 提示词、代码用 HumanEval──, la valeur moyenne et la différence standard seront transmises à LLMPerf──, il faut éviter de faire le cycle d'envoi de simples提示词──.

### 应记住的数字(Les nombres que vous devriez vous souvenir)

- k6 Opérateur 1.0 GA:2025 年 9 月。
- K6 v2026.1.0: support flow式感知指标──
- 典型 LLMPerf 运行:并发 X 下执行 1001000 个请求──
- 典型CI 门禁: chaque PR 运行 3050 次代。
- Les quatre modes: stabilité, montée, sommet, bourrasque.

```figure
load-pattern-waves
```

## 动手使用(Utilisez-le)

`code/main.py`模拟使用真实提示词分布的负载测试,测量有效 TPOT,并展示单一提示词陷──

## 交付成果(Envoyez-le)

本课产 出 `outputs/skill-load-test-plan.md` Il est basé sur les modes de charge de travail et de choix de l'outil SLA,

## 练习(Les exercices)

1. 运行  référencement`code/main.py`◊ Comparer une distribution simple à une distribution réelle, quelle est la différence ?
2. 编写用于 CI 门禁的 k6 脚本:100 并发下 TTFT P95 <800ms,运行 5 分钟──
3. Les tests de dépistage montrent une augmentation de 50 Mo par heure de la mémoire.
4. De 10 RPS à 100 RPS, si le Carpenter + vLLM est déjà déployé dans la production de la pile, étape 17 · 03 + 18), combien est le temps de récupération prévu ?
5. Dans le même service, GenAI-Perf  rapport TPOT=6ms, LLMPerf  rapport TPOT=11ms── expliquer pourquoi──

## 关键术语(Conditions clés)

| 术语 | 常见说法 | 实际含义 |
|------|----------------|------------------------|
| LLMPerf | “LLM 测试框架” | Anyscale 基准工具，支持流式响应 |
| GenAI-Perf | “NVIDIA 工具” | NVIDIA 参考测试框架 |
| LLM-Locust | “LLM 版 Locust” | 修复 GIL 陷阱的 Locust 扩展 |
| guidellm | “合成基准” | 大规模合成测试工具 |
| k6 Operator | “K8s k6” | 基于 CRD 的分布式 k6 |
| GIL 陷阱（GIL trap） | “Python 客户端开销” | 分词积压抬高报告延迟 |
| 提示词单一化陷阱（Prompt-uniformity trap） | “单提示词假象” | 相同提示词循环命中缓存，抬高吞吐量 |
| 稳态（Steady-state） | “恒定负载” | 保持固定 RPS，运行 N 分钟 |
| 爬升（Ramp） | “线性增加” | 在指定时间内从 0 增加到目标 |
| 尖峰（Spike） | “突发测试” | 突然增加数倍，然后恢复 |
| 浸泡（Soak） | “长时间测试” | 运行数小时以检测泄漏 |

## 延伸阅读(Profondir la lecture)

- [TianPan：LLM 应用负载测试](https://tianpan.co/blog/2026-03-19-load-testing-llm-applications)
- [PremAI：2026 年 LLM 负载测试](https://blog.premai.io/load-testing-llms-tools-metrics-realistic-traffic-simulation-2026/)
- [NVIDIA NIM：LLM 推理基准测试简介](https://docs.nvidia.com/nim/large-language-models/1.0.0/benchmarking.html)
- [TrueFoundry：LLM-Locust](https://www.truefoundry.com/blog/llm-locust-a-tool-for-benchmarking-llm-performance)
- [LLMPerf 仓库](https://github.com/ray-project/llmperf)
- [k6 Operator 仓库](https://github.com/grafana/k6-operator)
