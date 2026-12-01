# एपीआई के साथ कुंजी(एपीआई और कुंजी)

> सभी एआई एपीआई का कामकाज विधि एक ही हैः भेजें अनुरोध, प्राप्त करें प्रतिक्रियाएँ, विवरण बदलेंगे, मोड नहीं बदलेंगे।

**Type:** Build
**Languages:** Python, TypeScript
**Prerequisites:** 阶段 0，第 01 课
**Time:** ~30 分钟

## 学习目标 (शिक्षा उद्देश्य)

- उपयोग पर्यावरण परिवर्तन量 (पर्यावरण चर) और `.env`文件安全地存储 एपीआई 密钥(एपीआई कुंजी)
- 分别使用 एंथ्रोपिक पायथन एसडीके 和原始 HTTP 调用大语言模型(Large Language Model,LLM) एपीआई
- एसडीके की तुलना मूल HTTP के अनुरोध  प्रतिक्रिया प्रारूप, सहायक调试 से करें
- 识别并处理身份验证(प्रमाणन) 速率限制(दर सीमा)等常见API 错误

## 问题(प्रश्न)

चरण 11 से शुरू होकर, आप LLM API ((Anthropic、OpenAI、Google)  का उपयोग करेंगे। चरण 1316 में, आप इन एपीआई के स्मार्ट शरीरों को नियंत्रित करने का एक चक्र बनाएंगे।

## 概念(कन्सेप्ट)

```mermaid
sequenceDiagram
    participant C as 你的代码（Your Code）
    participant S as API 服务器（API Server）
    C->>S: HTTP 请求（Request，携带 API 密钥）
    S->>C: HTTP 响应（Response，JSON）
```

प्रत्येक एपीआई 调用都包含:
1. 端点(अंत बिंदु,URL)
2. पहचान सत्यापन के लिए एपीआई 密钥(
3. अनुरोध शरीर, स्पष्टीकरण आप क्या चाहते हैं)
4. 响应体(प्रतिक्रिया निकाय, वापस अपने सामग्री को वापस)

```figure
s0-secret-inject
```

## 动手实现(यह निर्माण)

### 第 1 步:安全存储 API 密钥(चरण 1: सुरक्षित रूप से API कुंजी स्टोर करें)

绝对不要把API 密钥写入代码――应使用环境变量――

```bash
export ANTHROPIC_API_KEY="sk-ant-..."
export OPENAI_API_KEY="sk-..."
```

भी इस्तेमाल किया जा सकता `.env`文件(将其加入 `.gitignore`):

```text
ANTHROPIC_API_KEY=sk-ant-...
OPENAI_API_KEY=sk-...
```

### 第 2 步:第一次 API 调用,Python(चरण 2: पहला API कॉल (पायथन))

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

`LLM_MODEL`मानव मॉडल आईडी चुनने के लिए, डिफ़ॉल्ट मान है Sonnet 别名――其他供应商(OpenAI、Google等) ने भी मॉडल आईडी के लिए एक प्रमुख मॉडल मॉडल का उपयोग किया है, लेकिन प्रत्येक के पास अलग-अलग एसडीके、端点以及 अनुरोध और प्रतिक्रिया संरचना है।

### 第 3 步:第一次 API 调用,TypeScript(Step 3: पहला API कॉल (TypeScript))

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

### 第 4 步:原始 HTTP,不使用SDK(चरण 4: कच्चे HTTP (कोई SDK))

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

यह एसडीके के तहत काम पूरा करने का तरीका है।

## 实际应用(इसे उपयोग करें)

इस कोर्स का उपयोग करने की स्थितिः

| API | 何时需要 | 免费额度 |
|-----|-----------------|-----------|
| Anthropic (Claude) | 阶段 11–16（智能体、工具） | 注册赠送 $5 额度 |
| OpenAI | 阶段 11（对比） | 注册赠送 $5 额度 |
| Hugging Face | 阶段 4–10（模型、数据集） | 免费 |

अब सभी को कॉन्फ़िगर करने की जरूरत नहीं है।

## 交付成果(जहाज यह)

本课产出:
- `outputs/prompt-api-troubleshooter.md`: диагностика常见 एपीआई 错误

## 练习(अनुশীলन)

1. 获取人类API 密钥,完成第一次API 调用
2. 尝试原始 HTTP 版本,并将响应 स्वरूप और SDK  संस्करण के मुकाबले
3. इसलिए गलत उपयोग करने के लिए एपीआई कुंजी, गलत सूचना पढ़ें

### 提示(सूझाव)

**练习 1。** Anthropic  नियंत्रण मंच एक कुंजी बनाएँ, इस वर्ग के प्रदर्शन के अनुसार विधि इसे भरें `ANTHROPIC_API_KEY`, फिर运行 `code/first_api_call.py` जब लेखनी छापी गई तो कोई रिपोर्ट नहीं आई,

**练习 2。** `code/first_api_call.py`मध्य में दो फ़ंक्शन केवल पाठ सामग्री और शब्द गणना को प्रिंट करते हैं।`call_with_sdk()`ऊपर ऊपर`print(response)`, में `call_raw_http()`ऊपर ऊपर`print(result)`, फिर रन रन स्क्रिप्ट查看完整响应──对比字段名:原始 JSON 同样包含 `content``usage`和 `stop_reason`字段,SDK 只是把它们映射成对象属性──

**练习 3。** केवल वर्तमान में समाप्ति में `ANTHROPIC_API_KEY`设为伪值,然后再运行脚本──输出中找到 HTTP 状态码和错误类型;鉴权失败会返回 401 状态码──

## 关键术语(की शर्तें)

| 术语 | 常见说法 | 实际含义 |
|------|----------------|----------------------|
| API 密钥（API Key） | “API 的密码” | 标识你的账户并授权请求的唯一字符串 |
| 速率限制（Rate Limit） | “他们在限流” | 每分钟或每小时允许的最大请求数，用于防止滥用并保证公平使用 |
| 词元（Token） | “一个单词”（在 API 语境中） | 一种计费单位：输入词元和输出词元分别统计、分别收费 |
| 流式传输（Streaming） | “实时响应” | 逐字接收响应，而不是等待完整响应生成后再接收 |
