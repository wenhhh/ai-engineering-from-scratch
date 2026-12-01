# Autotouverture de service: faire correspondre le moteur à la taille et au matériel

> Le type de moteur dépend du matériel, de la taille et de l'environnement, et non du classement.**llama.cpp**Le plus rapide, le plus large, le plus complet, le plus complet, le plus complet, le plus complet, le plus complet, le plus complet, le plus complet, le plus complet, le plus complet, le plus complet, le plus complet, le plus complet, le plus complet, le plus complet, le plus complet, le plus complet, le plus complet, le plus complet, le plus complet, le plus complet, le plus complet, le plus complet, le plus complet, le plus complet, le plus complet, le plus complet, le plus complet, le plus complet, le plus complet, le plus complet, le plus complet, le plus complet, le plus complet, le plus complet, le plus complet, le plus complet, le plus complet, le plus complet, le plus complet, le plus complet.**Ollama**适合开发笔记本,一条命令即可安装;由于 Go + CGo + HTTP 序列化, par rapport à llama.cpp 慢约1530%, dans une production similaire de charge de la différence de 3 fois de la débit.**TGI 于 2025 年 12 月 11 日进入维护模式**, après seulement réparer les défauts; le débit initial est en moyenne de 10% plus lent que le VLLM, mais l'observabilité et l'intégration de l'environnement HF ont été les premières dans l'histoire.**vLLM**Il est également utilisé pour la production de pyTorch 2.10 RTX Blackwell SM120 和 H200.**SGLang**专长是多轮智能体与大量前复用,生产使用超过400,000块 GPU,用户包括xAI、LinkedIn、Cursor、Oracle、GCP、Azure、AWS。硬件约束:CPU 优先 → llama.cpp;AMD 或非 NVIDIA → vLLM est supporté le plus complet de chemin, TRT-LLM 限 NVIDIA。2026年流水线模式为开发用Ollama,预发布用 llama.cpp,生产用vLLM或SGLang。引擎接受不同权重格式:llama.cpp

**Type:** Learn
**Languages:** Python, TypeScript（标准库，引擎决策树遍历器）
**Prerequisites:** 阶段 17 中所有涉及引擎的课程（04、06、07、09、18）
**Time:** ~45 分钟

## Objectifs d'apprentissage)

- 根据硬件(CPU、AMD、NVIDIA Hopper、Blackwell) 、规模(1、100、10,000 utilisateurs) et工作负载(通用聊天、智能体、长上下文)
- 指出, le modèle de maintenance du TGI en 2026 est en cours de développement, débutant en 2025,并解释为什么新项目应倾向于vLLM或SGLang──
- 描述发展、预发布、生产流水线, incluant les étapes entre GGUF et les capteurs de sécurité 格式转换位置。
- 解释为什么CPU 优先指向 llama.cpp,而AMD 排除TRT-LLM──

## 问题(Le problème)

Un ingénieur a recommandé Ollama, un autre a recommandé VLLM, un troisième a demandé: "TGI n'est pas disponible dans une boîte ouverte ?"

2026 应按决策树选择:先硬件,再规模,最后工作负载── Un événement concret de l'année 2025, à savoir TGI 于 12 月 11 日进入维护模式, a modifié le mode de mise en œuvre de nouveaux projets──

## 概念(Le concept)

### Les cinq moteurs)

| 引擎 | 最适合 | 说明 |
|--------|----------|-------|
| **llama.cpp** | CPU、边缘、最少依赖、最广模型支持 | CPU 上最快，完全控制 |
| **Ollama** | 开发笔记本、单用户、一条命令安装 | 比 llama.cpp 慢 15–30%，生产吞吐量相差 3 倍 |
| **TGI** | HF 生态、受监管行业 | **2025 年 12 月 11 日进入维护模式** |
| **vLLM** | 通用生产、100 以上用户 | 广泛适用的生产默认项；v0.15.1 于 2026 年 2 月发布 |
| **SGLang** | 多轮智能体、大量前缀复用 | 生产使用超过 400,000 块 GPU |

### Précédent selon les décisions de matériel

**CPU 优先**→ llama.cpp──Ollama peut aussi être utilisé, mais plus lent── les autres moteurs du CPU ne sont pas compétitifs──

**AMD GPU**→ vLLM est le support le plus complet des routes, supporte AMD ROCm。SGLang est également disponible。TRT-LLM 限定 NVIDIA, donc exclu。

**NVIDIA Hopper（H100 / H200）**→ vLLM、SGLang ou TRT-LLM──三者都处于第一梯队──

**NVIDIA Blackwell（B200 / GB200）**→ TRT-LLM 吞吐量领先 (en anglais seulement)

**Apple Silicon（M 系列）**→ Llama.cpp(Metal)

### Réinitialisation des décisions à grande échelle

**1 名用户或本地开发**→ Ollama。一条命令,几秒内生成首词元。

**10–100 名用户或小团队**→ 单 GPU vLLM。

**100–10k 名用户或生产环境**→ vLLM production-stack ((阶段 17 · 18) ou SGLang。

**10k 以上用户或企业环境**→ vLLM production-stack + 分离式服务(阶段 17 · 17) + LMCache(阶段 17 · 18)。

### Finalement selon la décision de travail

**通用聊天或问答**→ vLLM 作为广泛适用的默认项胜出──

**多轮智能体，包括工具、规划、记忆**→ SGLang's RadixAttention ((阶段 17 · 06)

**大量前缀复用的 RAG**→ SGLang。

**代码生成**→ VLLM 足足好,SGLang 在缓存方面略优──

**长上下文（128K+）**→ vLLM 加分块预填充, ou SGLang 加分层 KV──

### TGI 维护模式陷(Le piège de maintenance du TGI)

Hugging Face TGI est entré en mode maintenance en 2025 après seulement avoir réparé les défauts.

Les nouveaux projets de 2026 ne devraient pas être acceptés par la TGI. Les déploiements existants de TGI peuvent continuer à fonctionner, mais la transition finale devrait être effectuée.

### 流水线模式(Le schéma du pipeline)

开发(Ollama)→ 预发布(llama.cpp)→ 生产(vLLM)。 Tous les moteurs acceptent différents droits de charge Format:llama.cpp Famille utilisant des GGUF, GPU  moteurs utilisant des capteurs de sécurité HF, donc les étapes entre elles peuvent nécessiter un changement de format.

### Attention à Ollama (en anglais seulement)

Ollama  très adapté au développement, mais pas adapté au partage de production:Go HTTP 序列化增加开销,并发管理比 vLLM 简单,OpenTelemetry 支持也落后──应在它擅长的单用户、一条命令场景使用它,共享服务则切换到 vLLM──

### Autotestation et gestion est une décision séparée)

阶段 17 · 01(托管超大规模云) 和 · 02(推理平台)介绍托管。本课假设你已经决定自托管──理由包括数据留留、自定义微调、规模化后的总拥有成本,以及托管服务没有需要领域模型──

### 应记住的数字(Les nombres que vous devriez vous souvenir)

- TGI 维护模式:2025 年 12 月 11 日。
- VLLM v0.15.1:2026 年 2 月,PyTorch 2.10, support Blackwell SM120。
- SGLang Scale de production: plus de 400 000 blocs de GPU
- Différence de débit entre les lames et les lames.cpp: lent 1530%, production load down相相差 3 倍──

```figure
data-parallel
```

## 动手使用(Utilisez-le)

`code/main.py`Il s'agit d'un système de gestion des données et de la gestion des données.

## 交付成果(Envoyez-le)

本课产 出 `outputs/skill-engine-picker.md`Il est basé sur le moteur de sélection,并编写迁移计划──

## 练习(Les exercices)

1. Avec votre matériel, votre taille, votre charge de travail`code/main.py`- Le produit est conforme à la règle ?
2. Il y a 12 blocs H100 et 8 blocs AMD MI300X, quel moteur choisir ? Pourquoi ne pas choisir TRT-LLM ?
3. L'équipe est familière avec le TGI et envisage de l'utiliser en 2026 pour les raisons de la migration.
4. Quels changements ont été observés dans la production, la quantification, la configuration et la perception de l'Olama ?
5. Le P99 du produit RAG a une longueur de 8K, un taux de réutilisation élevé.

## 关键术语(Conditions clés)

| 术语 | 常见说法 | 实际含义 |
|------|----------------|------------------------|
| llama.cpp | “CPU 上的那个” | 模型支持最广，CPU 上最快 |
| Ollama | “笔记本上的那个” | 一条命令安装，开发级吞吐量 |
| TGI | “HF 的服务引擎” | 自 2025 年 12 月起进入维护模式 |
| vLLM | “默认项” | 2026 年广泛适用的生产基准 |
| SGLang | “智能体专用的那个” | 大量前缀复用、RadixAttention |
| TRT-LLM | “限定 NVIDIA” | Blackwell 吞吐量领先，仅支持 NVIDIA |
| GGUF | “llama.cpp 格式” | 打包的 K-quant 变体 |
| Production-stack | “vLLM K8s” | 阶段 17 · 18 的参考部署 |
| 流水线模式（Pipeline pattern） | “开发→预发布→生产” | Ollama → llama.cpp → vLLM，各引擎权重格式不同 |

## 延伸阅读(Profondir la lecture)

- [AI Made Tools：2026 年 vLLM、Ollama、llama.cpp、TGI 对比](https://www.aimadetools.com/blog/vllm-vs-ollama-vs-llamacpp-vs-tgi/)
- [Morph：2026 年 llama.cpp 与 Ollama 对比](https://www.morphllm.com/comparisons/llama-cpp-vs-ollama)
- [n1n.ai：LLM 推理引擎全面对比](https://explore.n1n.ai/blog/llm-inference-engine-comparison-vllm-tgi-tensorrt-sglang-2026-03-13)
- [PremAI：2026 年十大 vLLM 替代方案](https://blog.premai.io/10-best-vllm-alternatives-for-llm-inference-in-production-2026/)
- [TGI 维护公告](https://github.com/huggingface/text-generation-inference): édition de la déclaration
- [vLLM v0.15.1 发布说明](https://github.com/vllm-project/vllm/releases)
