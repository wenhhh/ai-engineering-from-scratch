# API avec clé (API et clés)

> Toutes les API de l'IA fonctionnent de la même manière: envoyer une demande, recevoir une réponse, modifier le modèle.

**Type:** Build
**Languages:** Python, TypeScript
**Prerequisites:** 阶段 0，第 01 课
**Time:** ~30 分钟

## Objectifs d'apprentissage)

- Utilisation de l'environnement`.env`文件安全地存储 API 密钥(API clé)
- 分别使用Anthropic Python SDK 和原始 HTTP 调用大语言模型(Large Language Model,LLM) API
- Comparer le SDK avec le format de requête, réponse et aide à la configuration HTTP
- 识别并处理身份验证(Authentification) 速度限制(Rate Limit)等常见API 错误

## 问题(Le problème)

À partir de la phase 11, vous allez utiliser l'API de LLM ((Anthropic、OpenAI、Google) ◦ Dans la phase 1316, vous allez créer un cycle de modification de ces API (s) ◦Agent (s) ◦ Vous devez comprendre le fonctionnement de l'API 密钥、 le mode de stockage sécurisé, ainsi que la façon de terminer la première API 调用。

## 概念(Le concept)

```mermaid
sequenceDiagram
    participant C as 你的代码（Your Code）
    participant S as API 服务器（API Server）
    C->>S: HTTP 请求（Request，携带 API 密钥）
    S->>C: HTTP 响应（Response，JSON）
```

Chaque API 调用 contient:
1. 端点(Pôle de fin, URL)
2. API 密钥(pour l'identification)
3. Je vous en prie, faites-moi savoir ce que vous voulez.
4. 响应体(Corps de réponse, retourner à votre contenu)

```figure
s0-secret-inject
```

## 动手实现(Cachez-le)

### 第 1 步: sécurité stockage API 密钥(Étapes 1: Conserver les clés API en toute sécurité)

绝对不要把API 密钥写进代码――应使用环境变量――

```bash
export ANTHROPIC_API_KEY="sk-ant-..."
export OPENAI_API_KEY="sk-..."
```

Je peux aussi l'utiliser.`.env`文件(将其加入 `.gitignore`):

```text
ANTHROPIC_API_KEY=sk-ant-...
OPENAI_API_KEY=sk-...
```

### 第 2 步:第一次 API 调用,Python(Étapes 2: Première appel à l'API (Python))

```python
import os

import anthropic

client = anthropic.Anthropic()

MODEL = os.environ.get("LLM_MODEL", "claude-sonnet-5")

response = client.messages.create(
    model=MODEL,
    max_tokens=256,
    messages=[{"role": "user", "content": "What is a neural network in one sentence?"}]
)

print(response.content[0].text)
```

`LLM_MODEL`Pour choisir l'ID du modèle Anthropic, la valeur par défaut est un modèle de modèle de modèle de modèle, mais chacun possède différents SDK, des points de référence et une structure de requête et de réponse.

### 第 3 步:第一次 API 调用,TypeScript(Étapes 3: Première appel à l'API (TypeScript))

```typescript
import Anthropic from "@anthropic-ai/sdk";

const client = new Anthropic();

const MODEL = process.env.LLM_MODEL ?? "claude-sonnet-5";

const response = await client.messages.create({
  model: MODEL,
  max_tokens: 256,
  messages: [{ role: "user", content: "What is a neural network in one sentence?" }],
});

console.log(response.content[0].text);
```

### 第 4 步:原始 HTTP,不使用SDK(Étapes 4: HTTP brut (pas de SDK))

```python
import os
import urllib.request
import json

url = "https://api.anthropic.com/v1/messages"
headers = {
    "Content-Type": "application/json",
    "x-api-key": os.environ["ANTHROPIC_API_KEY"],
    "anthropic-version": "2023-06-01",
}
body = json.dumps({
    "model": os.environ.get("LLM_MODEL", "claude-sonnet-5"),
    "max_tokens": 256,
    "messages": [{"role": "user", "content": "What is a neural network in one sentence?"}],
}).encode()

req = urllib.request.Request(url, data=body, headers=headers, method="POST")
with urllib.request.urlopen(req) as resp:
    result = json.loads(resp.read())
    print(result["content"][0]["text"])
```

C'est le SDK qui a réalisé le travail à la base.

## 实际应用(Utilisez-le)

Conditions d'utilisation du cours:

| API | 何时需要 | 免费额度 |
|-----|-----------------|-----------|
| Anthropic (Claude) | 阶段 11–16（智能体、工具） | 注册赠送 $5 额度 |
| OpenAI | 阶段 11（对比） | 注册赠送 $5 额度 |
| Hugging Face | 阶段 4–10（模型、数据集） | 免费 |

Il n'y a pas besoin de tout configurer.

## 交付成果(Envoyez-le)

Le programme de formation
- `outputs/prompt-api-troubleshooter.md`: diagnostique habituelle API  err err err err

## 练习(Les exercices)

1. 获取 Anthropic API 密钥,完成第一次 API 调用
2. 尝试原始 HTTP 版本,并将响应格式与SDK 版本对比
3. 故意使用错误的API 密钥, lire la mauvaise nouvelle

### 提示(Des conseils)

**练习 1。**En Anthropic  Control台 Créer une clé, selon la méthode de présentation de ce cours sera rempli `ANTHROPIC_API_KEY`, puis il fonctionne .`code/first_api_call.py`◊ lorsque le script imprimé est récapitulatif et sans erreur, il est utilisé pour le succès.

**练习 2。** `code/first_api_call.py`Les deux fonctions intermédiaires n'ont imprimé que le contenu du texte et le nombre de mots.`call_with_sdk()`À la suite`print(response)`, dans le`call_raw_http()`À la suite`print(result)`, puis il est utilisé pour le script de la vidéo .`content`- Je suis là.`usage`et `stop_reason`Les SDK ne font que les refléter en attributs d'objets.

**练习 3。** seulement dans le terminal actuel `ANTHROPIC_API_KEY`设为伪值, puis encore une fois utiliser le script.

## 关键术语(Conditions clés)

| 术语 | 常见说法 | 实际含义 |
|------|----------------|----------------------|
| API 密钥（API Key） | “API 的密码” | 标识你的账户并授权请求的唯一字符串 |
| 速率限制（Rate Limit） | “他们在限流” | 每分钟或每小时允许的最大请求数，用于防止滥用并保证公平使用 |
| 词元（Token） | “一个单词”（在 API 语境中） | 一种计费单位：输入词元和输出词元分别统计、分别收费 |
| 流式传输（Streaming） | “实时响应” | 逐字接收响应，而不是等待完整响应生成后再接收 |
