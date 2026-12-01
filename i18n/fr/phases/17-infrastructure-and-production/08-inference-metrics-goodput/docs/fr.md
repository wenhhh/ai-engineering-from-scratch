# 推理指标(Inference Metrics):TTFT、TPOT、ITL、有效吞吐量与P99

> Le TTFT est un ensemble de données de référence de TTFT en moyenne 162 ms par seconde, mais le produit ne se préoccupe que de la capacité de production effective. Il est important de noter que le TTFT est un ensemble de données de référence de TPOT en moyenne 162 ms par seconde, mais le produit ne se préoccupe que de la capacité de production effective.

**Type:** Learn
**Languages:** Python, TypeScript (标准库，简化百分位计算器与有效吞吐量报告器)
**Prerequisites:** 阶段 17 · 04（服务引擎内部机制，Serving Engine Internals）
**Time:** ~60 分钟

## Objectifs d'apprentissage)

- 精确定义 TTFT、TPOT、ITL、E2E、吞吐量和有效吞吐量, indiquant la composition de leurs propres mesures。
- 解释为何平均值不适合 LLM 服务,以及如何解读 P50/P90/P99──
- 构建多约束 SLO, par exemple TTFT<500 ms 且TPOT<15 ms 且E2E<2 s,并计算有效吞吐量──
- Pour expliquer les raisons de la disparité entre les deux types d'outils de base dans le même processus de TPOT, expliquer la raison:

## 问题背景 (le problème)

 Notre capacité de production est de 15 000 mots par seconde.  Alors comment ? Si 40% de la demande est retardée de plus de 2 secondes, l'utilisateur a déjà abandonné la conversation.

推理有多个延迟维度,各自故障模式不同──预填受计算限制,随提示词长度变化;解码受内存带宽限制,随批次大小变化;排队延迟是运维问题;网络是物理距离问题──你需要分别测量这些指标、计算百分位,还需要一个回答用户是否得到预期结果的综合指标,即有效吞吐量──

## 核心概念 (Le concept)

### 首词元延迟(TTFT  temps pour le premier jeton)

`TTFT = queue_time + network_request + prefill_time`

长提示词时预填充占主导──H100 上 Llama-3.3-70B FP8 的 32k提示词,仅预填需要约800 ms──排队时间反映负载下调行为,网络请求时间是包含 TLS 的传输时间──TTFT 是用户看到任何流式内容前的等待时间──

### 逐输出词元耗时与词元间延迟 (TPOT / ITL  latence entre les jetons)

Une quantité a plusieurs noms:`TPOT`(Chaque sortie de mot est consommée)`ITL`Je suis en train de vous dire:`decode latency per token`Ils sont tous les deux en même temps.

`TPOT = (decode_forward_time + scheduler_overhead) / tokens_produced`

Comme le Llama-3.3-70B H100  activé par bloc préchargé, le TPOT moyen est d'environ 7 ms。不分块时, si la séquence adjacente est longue, le TPOT pourrait atteindre 50 ms。应观察 P99, plutôt que la valeur moyenne。

### 端到端延迟(E2E latence)

`E2E = TTFT + TPOT * output_tokens + network_response`

长输出(>500 词元) du E2E par TPOT 主导;长提示词配短输出则由 TTFT 主导──应按输出长度分组报告 E2E──

### 吞吐量 (par le débit)

`throughput = total_output_tokens / elapsed_time`

Il s'agit d'un indicateur de l'efficacité du groupe, non d'un seul état de santé.

### Il y a une différence entre les deux.

`goodput = fraction of requests meeting (TTFT <= a) AND (TPOT <= b) AND (E2E <= c)`

SLO 包含多项约束──只有全部满足,请求才算合格;有效吞吐量是合格比例──也有论文和仪表盘将其报告为速度:每秒满足全部SLO 的请求数;用合格比例乘以请求速度即可换计算──高吞吐量配额60% 有效吞吐量是失败,低吞吐量配额99% 有效吞吐量才是目标──

En 2026 année, MLPerf Inference v6.0  Résultats de soumission et AI

### Pourquoi la moyenne est la mauvaise statistique)

LLM 延迟分布右偏──一个解码批次中若有长预填充的相邻序列,可能500个词元 TPOT 约7 ms,20个个约60 ms──平均 TPOT est de 9 ms,P99 TPOT est de 65 ms──user rencontre fréquemment P99, c'est la raison pour laquelle ils quittent──

始终报告 P50、P90、P99 三元组──优化用户体验时,应关注 P99──

### 参考数值:2026年 TRT-LLM 上的 Llama-3.1-8B-Instruction(Nommes de référence  Llama-3.1-8B-Instruction sur TRT-LLM, 2026)

- 平均 TTFT: 162 ms。
- Le temps de travail moyen: 7,33 ms¬
- 平均 E2E:1,093 ms⋅
- P99 TPOT: avec des modifications de configuration de bloc de remplissage préalable, pour 10 à 25 ms.

Ces sont des points de référence de NVIDIA, avec la taille du modèle.

### 测量陷(Le piège de mesure)

Les deux outils de base les plus courants de l'année 2026 diffèrent des TPOT qui fonctionnent en même temps:

- **NVIDIA GenAI-Perf**:ITL 计算排除 TTFT, du 2e 个词元开始──
- **LLMPerf**: contenant TTFT, du 1er 个词元开始──

 Supposons qu'une demande TTFT soit de 500 ms, 100 个输出词元的解码总耗时为 700 ms,GenAI-Perf 报告 `ITL = 700/99 = 7.07 ms`,LLMPerf  rapport `ITL = 1200/100 = 12.00 ms`◊ outils de sélection pour modifier la valeur.

必須説明工具,必須公開定義──

### 构建 SLO(Construire un SLO)

Le modèle de consommation de 70B par le consommateur de 2026 peut être utilisé comme suit:

- TTFT P99 <= 800 ms¬
- TPOT P99 <= 25 ms。
- Pour <300 词元的输出,E2E P99 <= 3 s⋅
- L'objectif de production est de 99%

企业 SLO habituellement resserré TTFT à 200-400 ms, libérer E2E──重点是写清要求,测量三项指标,再使用有效吞吐量作为综合值跟踪──

### 如何测量(Comment mesurer)

- Utiliser un flux réel ou un flux synthétique réel, par exemple LLMPerf  config`--mean-input-tokens 800 --stddev-input-tokens 300 --mean-output-tokens 150`Il y a une autre.
- Le marché de l'emploi est en double de son développement.
- 运行 30-50 轮,对合并样本计算百分位──
- 发布时附工具名、版本、模型、硬件、并发和提示词分布──

```figure
throughput-latency
```

## 实际应用(Utilisez-le)

`code/main.py`Il est également possible de simplifier le calcul de la capacité de débit efficace: générer une distribution synthétique tardive, appliquer un SLO, calculer la capacité de débit efficace; également démontrer la même trajectoire de GenAI-Perf et de LLMPerf sur la différence de TPOT.

[Inside an LLM Serving GPU](https://aiengineeringfromscratch.com/inside-an-llm-serving-gpu?users=1)L'exemple de l'interaction montre que le NVIDIA L4 a une source de temps de production par étape.

## 交付成果(Envoyez-le)

本课产 出 `outputs/skill-slo-goodput-gate.md` En fonction de la charge de travail et du SLO, élaborer un programme de base de CI/CD qui peut être utilisé pour déployer des déploiements de déploiements de déploiements de déploiements de déploiements de déploiements de déploiements de déploiements de déploiements de déploiements de déploiements de déploiements de déploiements de déploiements de déploiements de déploiements de déploiements de déploiements de déploiements de déploiements de déploiements de déploiements de déploiements de déploiements de déploiements de déploiements de déploiements de déploiements de déploiements de déploiements de déploiements de déploiements de déploiements de déploiements de déploiements de déploiements de déploiements de déploiements de déploiements de déploiements de déploiements de déploiements de déploiements de déploiements de déploiements de déploiements de déploiements de déploiements de déploiements de déploiements de déploiements de déploiements de déploiements de déploiements de déploiements de déploiements de déploiements de déploiements de déploiements de déploiements de déploiements de déploiements de déploiements de déploiements de déploiements de déploiements de déploiements de déploiements de déploiements de déploiements de déploiements de déploiements de déploiements de déploiements de déploiements de déploiements de déploiements de déploiements de déploiements de déploiements de déploiements de déploiements de déploiements de déploiements de déploiements de déploiements de déploiements de déploiements de déploiements de déploiements de déploiements de déploiements de déploiements de déploiements de déploiements de dé

## 练习(Les exercices)

1. 运行  référencement`code/main.py`Le P99 TPOT va passer de 30 ms à 15 ms, comment le débit efficace change-t-il ?
2. 服务商声称Llama 3.3 70B H100 上 15,000 tok/s──相信之前应问哪三个问题?
3. Pourquoi les blocs de pré-rencheminement protègent-ils le P99 TPOT et non le TPOT moyen?
4. Pour le construire, le premier mot est entendu, et non vu.
5. 阅读 LLMPerf README 和 GenAI-Perf 文档, trouver deux outils et trois définitions différentes des indicateurs.

## 关键术语(Conditions clés)

| 术语 | 常见说法 | 实际含义 |
|------|----------------|------------------------|
| 首词元延迟（TTFT） | “第一个词元多久到” | 排队 + 网络 + 预填充，长提示词下由预填充主导 |
| 逐输出词元耗时（TPOT） | “每个输出词元耗时” | 首词元后，受内存带宽限制的逐词元解码成本 |
| 词元间延迟（ITL） | “词元间隔” | 多数工具中等同 TPOT，但并非全部，见 GenAI-Perf |
| 端到端延迟（E2E） | “从开始到结束” | TTFT + TPOT * output_len，再加响应侧网络耗时 |
| 吞吐量（Throughput） | “tok/s” | 集群效率，没有延迟百分位就没有意义 |
| 有效吞吐量（Goodput） | “SLO 达标率” | 同时满足每项 SLO 约束的请求比例 |
| 第 99 百分位（P99） | “尾部” | 每 100 次中 1 次的最差延迟水平，反映用户体验 |
| 多约束 SLO（SLO multi-constraint） | “联合约束” | 三个延迟界限取 AND，任一违反即失败 |
| GenAI-Perf 与 LLMPerf | “工具陷阱” | 两工具对 ITL 是否包含 TTFT 意见不同 |

## 延伸阅读(Profondir la lecture)

- [NVIDIA NIM：LLM 基准指标](https://docs.nvidia.com/nim/benchmarking/llm/latest/metrics.html):TTFT、ITL、TPOT est définie par les normes.
- [Anyscale：LLM 服务基准指标](https://docs.anyscale.com/llm/serving/benchmarking/metrics): remplacement définition et mesure des programmes
- [BentoML：LLM 推理指标](https://bentoml.com/llm/inference-optimization/llm-inference-metrics):: réellement mise en œuvre dans la mesure de l'application.
- [LLMPerf 基准工具](https://github.com/ray-project/llmperf)Basé sur la base de Ray.
- [GenAI-Perf 基准工具](https://github.com/triton-inference-server/perf_analyzer/blob/main/genai-perf/README.md)Le programme de formation de la société est en cours de développement.
- [MLPerf 推理基准](https://mlcommons.org/benchmarks/inference-datacenter/)Le secteur de l'énergie:
