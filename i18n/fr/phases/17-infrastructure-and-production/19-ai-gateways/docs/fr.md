# Les deux types de données sont les suivants:

> Le réseau est situé entre l'application et le fournisseur de modèles, les fonctions centrales incluant le service de route du fournisseur, le retour, le réessai, le débit, la clé de référence, la visibilité et la protection.**LiteLLM**Il est utilisé par le MIT, avec un logiciel open source, qui supporte plus de 100 fournisseurs, et qui est compatible avec OpenAI, mais qui peut être défectueux à environ 2000 RPS, avec une capacité de stockage de 8 GB au niveau public, et un défaut de niveau associé; il est le mieux adapté à Python, moins de 500 RPS, pour le développement et le développement de scénarios originaux.**Portkey**定位为控制平面, fournir la protection, PII 脱敏,越狱检查和审计轨迹; 2026 年 3 月 selon Apache 2.0 开源,延迟开销为 2040ms,生产档位为每月 $49。**Kong AI Gateway** 基于 Kong Gateway，Kong 自身在相同 12 个 CPU 上的基准表明，它比 Portkey 快 228%，比 LiteLLM 快 859%；价格为每模型每月 $100,Plus 档位最多支持 5 模型; déjà utilisé**Bifrost**(Maxim AI) Support configurable Retry de l'auto-retour,OpenAI  Retroiter 429 时可以回归人类──**Cloudflare / Vercel AI Gateway**Les données sont nécessaires pour déterminer si la gestion est nécessaire ou non; la clé de port et le congé sont situés au milieu de la zone, tout en fournissant des solutions de gestion ouvertes et optionnelles.

**Type:** Learn
**Languages:** Python（标准库，简化的网关路由模拟器）
**Prerequisites:** 阶段 17 · 01（托管 LLM 平台），阶段 17 · 16（模型路由）
**Time:** ~60 分钟

## Objectifs d'apprentissage)

- 列出七个网关核心功能:路由、回退、重试、限流、密钥、可观测性和防护──
- Le projet de loi de 2026 sur les technologies de l'information et de l'information (LITLLM), Portkey, Kong AI, Bifrost, et les phénomènes de taille et d'utilisation de ces technologies, devrait être adopté.
- 引用 Kong 基准:相比Portkey 快 228%,相比LiteLLM 快 859%,并解释为什么这对500 RPS 超级场景很重要──
- Selon les exigences de données et le budget de transport, on peut choisir entre l'autogestion et la gestion.

## 问题(Le problème)

Vous souhaitez réaliser un décalage de transfert, par exemple OpenAI  返回 429 时尝试 Anthropic, tout en utilisant un seul stockage de données 统一可观测性和按租户限流──

Au niveau de l'application, ces capacités seront réactivées, permettant à chaque service de se connecter à chaque fournisseur.

## 概念(Le concept)

### 七项核心功能 (sept caractéristiques principales)

1. **提供商路由（provider routing）**: va OpenAI、Anthropic、Gemini、autotubes modèles etc. sont placés dans la même API 后面──
2. **回退（fallback）**Quand on est en train de faire une erreur, on change d'objectif.
3. **重试（retries）**: indice de retrait,并限制尝试次数──
4. **限流（rate limits）**: selon le locateur, les clés et le modèle limiter le trafic.
5. **密钥引用（secret references）**Le certificat d'assurance est obtenu à la suite de la mise en œuvre.
6. **可观测性（observability）**:OTel + GenAI 属性(阶段 17 · 13) + 成本归因──
7. **防护（guardrails）**:PII 脱敏、越狱检测、允许主题过──

### LITLLM:MIT 开源, utiliser Python(LiteLLM  MIT OSS, Python)

- support à plus de 100 fournisseurs, compatibilité avec OpenAI, fourniture de configuration de routeurs, de retour et de base de la visibilité.
- Dans le Kong 基准中, environ 2000 RPS 时出现故障;内存占用8 GB, classées故障出现在持续负载下──
- Le plus adapté à Python application ∞ des scénarios ∞ développement ou pré-édition de réseau, ainsi que des routes expérimentales ∞
- 费用: Open Source Edition $0;

### Portkey: contrôler le plan de positionnement

- Depuis 2026 , il est disponible en Apache 2.0 et fournit des services de protection, de contrôle et d'audit.
- Chaque demande de retard de vente est de 20 à 40 ms.
- Le prix de la production de la SLA est de 49 $ par mois.
- Il est le plus adapté à la nécessité de l'intégration de la protection et de la surveillance sexuelle.

### La porte d'entrée de l'IA Kong: face à la taille de la société

- Basé sur Kong Gateway, les dernières sont des API mature 网关产品, adoption lua + OpenResty。
- Le niveau de base de la CPU est de 228% plus élevé que celui de Portkey, de 859% plus élevé que celui de LiteLLM.
- Le prix est fixé à 100 $ par mois pour chaque modèle, plus 5 modèles maximum.
- Le plus adapté pour les équipes qui ont déjà utilisé Kong, plus de 1000 RPS et qui sont prêtes à payer pour acheter une licence.

### Bifrost (maximum AI)

- 支持自动重试和可配置退避──
- OpenAI 返回 429 时回归到人类, 是典型配置方案.
- 较新商业产品──

### 托管边缘网关(Cloudflare AI Gateway / Vercel AI Gateway)

- 托管, sans transport nécessaire, fournir des essais de base et des observations.
- Il est le plus adapté à Cloudflare/Vercel et à fournir des applications JavaScript.
- La capacité de protection et de limitation de la circulation sont limitées par rapport à Kong/Portkey.

### Autolocation et gestion

Les produits de consommation sont généralement des solutions de gestion de données, comme Cloudflare AI Gateway, ou la version de gestion de Portkey de classe moyenne.

### 延迟预算 (budget de retard)

- L'équipe de recherche a été créée pour la première fois en 2015.
- Portkey: 20 à 40 ms.
- Kong: 3 à 8 minutes.
- Cloudflare/Vercel: 13ms, bénéficiant de la déploiement à la frontière

网关延迟直接叠加到首词元延迟(TTFT)。若 SLA 要求 TTFT P99 <100ms,选择 Kong 或 Cloudflare;若 P99 <500ms,则任一种都可以──

### 限流语义很重要(Matériaux de sémantique à la limite de taux)

简单令牌桶(token-bucket) Appliqué à la taille moyenne. 多租户需要滑动窗口. 转发额度和按租户分档.

### 网关、可观测性与路由可以组合(Gateway + observabilité + routage composé)

阶段 17 · 13(可观测性)、16(模型路由) и 19(网关) appartiennent à la même couche de l'environnement de production.

### 应记住的数字(Les nombres que vous devriez vous souvenir)

- LiteLLM: environ 2000 RPS l'apparition de faille, le stockage prend 8 GB 
- Portkey: 2040ms; depuis 2026 année 3 月起使用Apache 2.0。
- Kong: Pour Portkey 快 228%, pour LiteLLM 快 859%
- Kong 定价: 100 $ par mois par modèle, Plus 5 档位
- Cloudflare/Vercel: 13ms

```figure
mx-gateway-fallback
```

## 动手使用(Utilisez-le)

`code/main.py`En cas d'erreur, le rapport de retard, taux de réépreuve et taux de retour de la vie de fournisseur est analysé.

## 交付成果(Envoyez-le)

本课产 出 `outputs/skill-gateway-picker.md` Elle dépend de la taille, des conditions de fonctionnement, des exigences de conformité et du budget de retard.

## 练习(Les exercices)

1. 运行  référencement`code/main.py`, configure OpenAI→Anthropic→自托管的回退链── fournisseur taux d'erreur de 5% , quelle est la prévision de la chance de taux ?
2. Votre SLA  exige TTFT P99 <320ms, tandis que le modèle lui-même est en P99 en dessous de la réalité retardée a atteint 300ms.
3. 医疗客户要求自托管、PII 脱敏和审计──选择Portkey 开源版或 Kong──
4. Comparer LiteLLM à Kong: quel est le taux de transition de l'équipe à atteindre ?
5. Pour les différents clients, les stratégies de conception de SaaS sont-elles limitées, y compris les fichiers gratuits, les fichiers d'essai et les fichiers payants ?

## 关键术语(Conditions clés)

| 术语 | 常见说法 | 实际含义 |
|------|----------------|------------------------|
| 网关（Gateway） | “API 代理” | 位于应用和提供商之间的进程 |
| LiteLLM | “MIT 许可的那个” | Python 开源产品，支持 100 多家提供商，2K RPS 时出现故障 |
| Portkey | “防护网关” | 控制平面与可观测性，Apache 2.0 |
| Kong AI Gateway | “适合大规模的那个” | 基于 Kong Gateway，在基准中领先 |
| Bifrost | “Maxim 的网关” | 重试及 Anthropic 回退方案 |
| Cloudflare AI Gateway | “边缘托管” | 部署在边缘的托管网关，无需运维 |
| PII 脱敏（PII redaction） | “数据清洗” | 发给模型前，用正则表达式与命名实体识别（NER）遮蔽信息 |
| 越狱检测（Jailbreak detection） | “提示词注入防护” | 对用户输入运行分类器 |
| 审计轨迹（Audit trail） | “合规日志” | 每次 LLM 调用的不可变记录 |
| 令牌桶（Token-bucket） | “简单限流” | 通过补充令牌控制速率 |
| 滑动窗口（Sliding-window） | “精确限流” | 基于时间窗口的限流器，公平性更好 |

## 延伸阅读(Profondir la lecture)

- [Kong AI Gateway 基准测试](https://konghq.com/blog/engineering/ai-gateway-benchmark-kong-ai-gateway-portkey-litellm)
- [TrueFoundry：2026 年 AI 网关对比](https://www.truefoundry.com/blog/a-definitive-guide-to-ai-gateways-in-2026-competitive-landscape-comparison)
- [Techsy：2026 年主流 LLM 网关工具](https://techsy.io/en/blog/best-llm-gateway-tools)
- [LiteLLM 的 GitHub 仓库](https://github.com/BerriAI/litellm)
- [Portkey 的 GitHub 仓库](https://github.com/Portkey-AI/gateway)
- [Kong AI Gateway 文档](https://docs.konghq.com/gateway/latest/ai-gateway/)
