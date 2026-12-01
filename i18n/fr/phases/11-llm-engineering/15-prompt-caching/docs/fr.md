# 提示词缓存与上下文缓存(Cachage rapide et de contexte)

> Votre système de commande a 4000 mots (token), de la recherche augmentée génère (RAG) sur le bas de page, de 20 000 mots (environ 20 000 mots). Chaque fois que vous faites une demande, vous envoyez ces deux parties, vous payez également pour elles.

**Type:** Build
**Languages:** Python, TypeScript
**Prerequisites:** 阶段 11 · 01（提示词工程，Prompt Engineering）、阶段 11 · 05（上下文工程，Context Engineering）、阶段 11 · 11（缓存与成本，Caching and Cost）
**Time:** 约 60 分钟

## 问题(Le problème)

Un programmeur intelligent (Coding Agent) envoie à Claude le même partage de 15 000 mots de système de conseils.

缩短提示词会损害质量;不发送也不行,因为模型每轮都需要它―― la seule façon, c'est de ne plus payer le prix total des fournisseurs déjà vus.

Cette méthode est de suggérer le caching rapide. Antropic a lancé cette fonction en août 2024, et a lancé le temps de survie en 2025. OpenAI l'a automatisé plus tard en 2024 et Google a lancé le caching graphique avec Gemini 1.5.

## 概念(Le concept)

![提示词缓存：写入一次，低成本读取](../assets/prompt-caching.svg)

**工作机制。**Lorsque la demande est précédemment correspondue à une demande récente, le fournisseur utilise la clé de cache de la première opération (KV-cache) au lieu de recoder les mots.

**2026 年三家供应商的方案。**

| 供应商 | API 形式 | 命中折扣 | 写入溢价 | 默认 TTL | 最小可缓存量 |
|---------|-----------|--------------|---------------|-------------|---------------|
| Anthropic | 在内容块上显式添加 `cache_control` 标记 | 输入费用减免 90% | 加收 25% | 5 分钟，可延长至 1 小时 | Sonnet/Opus 为 1,024 词元，Haiku 为 2,048 词元 |
| OpenAI | 自动检测前缀 | 输入费用减免 50% | 无 | 最长 1 小时，尽力保留 | 1,024 词元 |
| Google（Gemini） | 显式 `CachedContent` API | 存储计费；读取约为正常费用的 25% | 按词元·小时收取存储费 | 用户设置，默认 1 小时 | Flash 为 4,096 词元，Pro 为 32,768 词元 |

**不变规则。**Si la requête est différente entre les deux mots, à partir du premier mot, le contenu suivant est totalement inédit. La partie stable est placée au sommet, la partie changeable est placée au bas.

### 适合缓存的布局(La mise en page conviviale pour le cache)

```
[系统提示词]             <-- 缓存这部分
[工具定义]               <-- 缓存这部分
[少样本示例（Few-shot）]  <-- 缓存这部分
[检索得到的文档]         <-- 会复用就缓存，否则不缓存
[对话历史]               <-- 缓存到上一轮
[当前用户消息]           <-- 从不缓存，每次都不同
```

Si ce système est enfreint, par exemple en plaçant les messages des utilisateurs dans les instructions du système, ou en interférant entre quelques exemples, le cache ne sera jamais mis en place.

### 亏平衡计算 (Le calcul du déficit)

En effet, le contenu de la cache doit être lu deux fois pour une économie nette de coûts. La loi de l'expérience est que tout contenu prévu dans la cache peut être conservé en cache, quel que soit le type de TTL qui peut être utilisé pour dépasser un point de perte.

```figure
prompt-cache-hit
```

## 动手构建(Cachez-le)

### 第 1 步: utiliser显式标记实现 Anthropic 提示词缓存(Anthropic prompt caching avec des marqueurs explicites)

```python
import anthropic

client = anthropic.Anthropic()

SYSTEM = [
    {
        "type": "text",
        "text": "You are a senior Python reviewer. Follow the rubric exactly.\n\n" + RUBRIC_15K_TOKENS,
        "cache_control": {"type": "ephemeral"},
    }
]

def review(code: str):
    return client.messages.create(
        model="claude-opus-4-7",
        max_tokens=1024,
        system=SYSTEM,
        messages=[{"role": "user", "content": code}],
    )
```

`cache_control`标记告诉人类将该块保存 5 分钟──在此窗内复用会命中;在窗后复用时,缓存已过期,需要再次写入──

**响应中的用量字段：**

```python
response = review(code_a)
response.usage
# InputTokensUsage(
#     input_tokens=120,
#     cache_creation_input_tokens=15023,   # paid at 1.25x
#     cache_read_input_tokens=0,
#     output_tokens=340,
# )

response_b = review(code_b)
response_b.usage
# cache_creation_input_tokens=0
# cache_read_input_tokens=15023           # paid at 0.1x
```

Dans le cadre de la recherche, il est nécessaire de vérifier ces deux éléments.`cache_read_input_tokens`始终为零,说明缓存键正在漂移──

### 第 2 步:延长至一小时的TTL(une heure de TTL prolongée)

Pour les opérations de traitement en série en cours de long terme, la mise en place de la mise en cache de 5 minutes pendant la période de traitement.`ttl`- Le numéro de la liste:

```python
{"type": "text", "text": RUBRIC, "cache_control": {"type": "ephemeral", "ttl": "1h"}}
```

Le prix d'écriture de 1 heure TTL est 2 fois plus élevé que le prix d'écriture d'origine, soit 50% au lieu de 25%; mais pour les lots de recyclage de plus de 5 fois, il est rapidement possible de recycler le produit.

### 第 3 步:OpenAI automatique de mise en cache

OpenAI 无需配置── Toutes les entreprises qui dépassent les 1024 mots et qui correspondent aux demandes à court terme bénéficient automatiquement d'une réduction de 50%──

```python
from openai import OpenAI
client = OpenAI()

resp = client.chat.completions.create(
    model="gpt-5",
    messages=[
        {"role": "system", "content": SYSTEM_PROMPT},   # long and stable
        {"role": "user", "content": user_msg},
    ],
)
resp.usage.prompt_tokens_details.cached_tokens  # the discounted portion
```

Il y a deux choses qui détruiront la cache d'OpenAI, mais ne détruiront pas la cache d'Anthropic:`user`字段(((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((

### 第 4 步: Gémeaux 显式上下文缓存(Gemini cache explicite du contexte)

Gemini va conserver comme un objet de première classe à créer et à nommer:

```python
from google import genai
from google.genai import types

client = genai.Client()

cache = client.caches.create(
    model="gemini-3.8-flash",
    config=types.CreateCachedContentConfig(
        display_name="rubric-v3",
        system_instruction=RUBRIC,
        contents=[FEW_SHOT_EXAMPLES],
        ttl="3600s",
    ),
)

resp = client.models.generate_content(
    model="gemini-3.8-flash",
    contents=["Review this code:\n" + code],
    config=types.GenerateContentConfig(cached_content=cache.name),
)
```

Pendant la durée du cache, les Gémeaux reçoivent des frais de stockage en fonction des heures de leur temps, et ils reçoivent environ 25% des frais de livraison normaux.

### 第 5 étape:测量生产环境命中率 (mesure du taux de production)

参见 `code/main.py`Le système de calcul de trois fournisseurs suit les enregistrements, les lectures et les demandes de résultat, et calcule le nombre de demandes de résultat par 1K de requêtes.

## Les problèmes de production qui surviendront en 2026

- **顶部出现动态时间戳。**Il va`"Current time: 2026-04-22 15:30:02"`置于系统提示词顶部, entraînera chaque requête都未命中.
- **工具重排。**按稳定顺序序列化工具; 两次部署之间字典顺序的变化,会破坏所有命中──
- **自由文本近似重复。**你乐于助人──与你是一个乐于助人的助手──只要一个字节不同,就会完全未命中──
- **块太小。**L'anthropique  exige au moins 1 024 词元, Haiku 为 2 048──小块不会缓存,也不会明确报错──
- **成本仪表盘缺少区分。**Les flux de ces deux catégories sont divisés en deux catégories: les flux de ces deux catégories sont divisés en deux catégories: les flux de ces deux catégories sont divisés en deux catégories: les flux de ces deux catégories sont divisés en deux catégories: les flux de ces deux catégories sont divisés en deux catégories: les flux de ces deux catégories sont divisés en deux catégories: les flux de ces deux catégories sont divisés en deux catégories: les flux de ces deux catégories sont divisés en deux catégories.

## Utilisez-le

Technique de stockage de l'année 2026:

| 场景 | 选择 |
|-----------|------|
| 智能体有稳定的 10k+ 词元系统提示词，且对话轮次多 | Anthropic `cache_control`，使用 5 分钟 TTL |
| 批处理作业复用同一前缀超过 30 分钟 | Anthropic，设置 `ttl: "1h"` |
| 基于 GPT-5 的无服务器（Serverless）端点，没有定制基础设施 | OpenAI 自动缓存，只需使前缀稳定且足够长 |
| 多天复用巨大的代码或文档语料库 | Gemini 显式 `CachedContent` |
| 跨供应商回退（Fallback） | 各供应商保持相同的可缓存前缀布局，使任意命中都能生效 |

Dans le cas d'un cas, le contenu de l'application est en cache.

## 交付成果(Envoyez-le)

保存为 `outputs/skill-prompt-caching-planner.md`- Le numéro de la liste:

```markdown
---
name: prompt-caching-planner
description: 设计适合缓存的提示词布局，并选择合适的供应商缓存模式。
version: 1.0.0
phase: 11
lesson: 15
tags: [llm-engineering, caching, cost]
---

给定提示词（系统 + 工具 + 少样本示例 + 检索 + 历史 + 用户）和使用特征（每小时请求数、所需 TTL、供应商），输出：

1. 布局（Layout）。重新排序各部分，并标出单一缓存断点；说明哪些部分稳定，哪些容易变化。
2. 供应商模式（Provider mode）。选择 Anthropic cache_control、OpenAI 自动缓存或 Gemini CachedContent。根据 TTL 和复用模式说明理由。
3. 盈亏平衡（Break-even）。计算 TTL 内每次写入预期对应的读取次数，以及相较于无缓存的净成本。
4. 验证方案（Verification plan）。在 CI 中断言第二个相同请求的 cache_read_input_tokens > 0；仪表盘区分已缓存与未缓存词元。
5. 故障模式（Failure modes）。列出此配置下最可能导致未命中的三个原因：动态时间戳、工具重排、近似重复文本，并说明如何逐一预防。

拒绝交付将动态字段放在断点上方的缓存方案。如果复用次数不足以抵消 2 倍写入溢价，就拒绝启用 1 小时 TTL。
```

## 练习(Les exercices)

1. **简单。**Utilisez 5000 mots pour faire 10 conversations avec Claude.`cache_control`运行, relancer 运行――分别报告输入词元账单――
2. **中等。**编写测试工具(Test Harness): donné donné des suggestions词模板和请求日志, calculer le taux de réussite et les économies d'euros de chaque programme fournisseur, y compris Anthropic 5 分钟、Anthropic 1 小时、OpenAI Automatic and Gemini 显式缓存──
3. **困难。**构建布局优化器: donner des conseils et des indications`stable=True/False`Le nombre de cas de l'élément de la liste, à la prémisse de l'information non perdue, sera réécrit à nouveau, et le seul cas de l'élément de la liste sera mis à la position de l'élément de la liste de l'élément de la liste de l'élément de la liste.

## 关键术语(Conditions clés)

| 术语 | 常见说法 | 实际含义 |
|------|-----------------|-----------------------|
| 提示词缓存（Prompt caching） | “让长提示词变便宜” | 对匹配前缀复用供应商侧的 KV-cache；重复输入词元享受 50–90% 费用减免。 |
| `cache_control` | “Anthropic 的标记” | 声明“到这里为止都可缓存”的内容块属性；`{"type": "ephemeral"}`。 |
| 缓存写入（Cache write） | “支付溢价” | 首次填充缓存的请求；Anthropic 按约 1.25 倍输入费率计费，OpenAI 不收额外费用。 |
| 缓存读取（Cache read） | “折扣” | 后续匹配前缀的请求；Anthropic 按 10%、OpenAI 按 50%、Gemini 按约 25% 计费。 |
| 生存时间（TTL） | “能保留多久” | 缓存保持可用的秒数；Anthropic 默认 5 分钟，可延长至 1 小时；OpenAI 尽力保留最多 1 小时；Gemini 由用户设置。 |
| 延长 TTL（Extended TTL） | “Anthropic 的 1 小时缓存” | `{"type": "ephemeral", "ttl": "1h"}`；写入溢价翻倍，但批量复用时值得。 |
| 前缀匹配（Prefix match） | “缓存为什么没命中” | 只有从开头到断点的每个词元在字节层面完全相同，才会命中。 |
| 上下文缓存（Context caching，Gemini） | “显式的那个” | Google 的命名缓存对象，按存储计费；最适合多天复用大型语料库。 |

## 延伸阅读(Profondir la lecture)

- [Anthropic：提示词缓存（Prompt caching）](https://docs.anthropic.com/en/docs/build-with-claude/prompt-caching)- Le numéro de la liste:`cache_control`、1 小时 TTL 和 亏平衡表──
- [OpenAI：提示词缓存（Prompt caching）](https://platform.openai.com/docs/guides/prompt-caching): Automatisation de l'équipement
- [Google：上下文缓存（Context caching）](https://ai.google.dev/gemini-api/docs/caching)- Le numéro de la liste:`CachedContent`API et prix de stockage
- [Anthropic 工程：面向长上下文工作负载的提示词缓存（Prompt caching for long-context workloads）](https://www.anthropic.com/news/prompt-caching): contenant la publication initiale de la datation retardée
- 阶段 11 · 05(上下文工程,Context Engineering): dans le cadre de la rédaction de la présente loi,
- 阶段 11 · 11(缓存与成本,Caching and Cost):将提示词缓存与用户消息层的语义缓存搭配使用──
- [Pope 等，《高效扩展 Transformer 推理》（Efficiently Scaling Transformer Inference，2022）](https://arxiv.org/abs/2211.05102):提示词缓存向用户暴露的KV-cache内存模型; expliquer pourquoi reliendre缓存前比重新计算便宜约10倍──
- [Agrawal 等，《SARATHI：通过分块预填充搭载解码实现高效 LLM 推理》（SARATHI: Efficient LLM Inference by Piggybacking Decodes with Chunked Prefills，2023）](https://arxiv.org/abs/2308.16369): pré remplissage (pré-remplissage) est une étape de saut de la phase de pré-remplissage; le texte explique pourquoi la phase de pré-remplissage (pré-remplissage) réduit considérablement le temps de la phase de saut de la phase de pré-remplissage (pré-remplissage) mais n'affecte pas le temps de chaque phase de saut de la phase de saut de la phase de pré-remplissage (pré-remplissage).
- [Leviathan 等，《通过推测解码加速 Transformer 推理》（Fast Inference from Transformers via Speculative Decoding，2023）](https://arxiv.org/abs/2211.17192):提示词缓存与推测解码(Décodage spéculatif)、Flash Attention、MQA/GQA 都是降低推理成本的手段;阅读本文以了解其他三者──
