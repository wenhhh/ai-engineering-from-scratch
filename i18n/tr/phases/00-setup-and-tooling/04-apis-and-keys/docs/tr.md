# API & Key (API & Key)

> Tüm AI API'lerinin çalışma biçimi aynı: İletişim, İstelik, İstelik, İstelik, İstelik, İstelik, İstelik, İstelik, İstelik, İstelik, İstelik, İstelik, İstelik, İstelik, İstelik, İstelik, İstelik, İstelik, İstelik, İstelik, İstelik, İstelik, İstelik, İstelik, İstelik, İstelik, İstelik, İstelik, İstelik, İstelik, İstelik, İstelik, İstelik, İstelik, İstelik, İstelik, İstelik, İstelik, İstelik, İstelik, İstelik, İstelik, İstelik, İstelik, İstelik, İstelik.

**Type:** Build
**Languages:** Python, TypeScript
**Prerequisites:** 阶段 0，第 01 课
**Time:** ~30 分钟

## 学习目标(Eğitim hedefleri)

- Use环境变量 (Mühendet Değişken)`.env`文件安全地存储 API 密钥(API Anahtar)
- 分别使用 Antropic Python SDK 和原始 HTTP 调用大语言模型(Large Language Model,LLM) API
- SDK'yi orijinal HTTP'nin istekleri  Response biçimi ile karşılaştırın, yardımcı düzenleme
- 识别并处理身份验证(Autentification) 速度限制(Rate Limit)等常见API 错误

## 问题(Problem)

Sınıf 1316'da, bu API'lerin akıllı organlarını kullanarak bir döngü oluşturursunuz.

## 概念(Konsep)

```mermaid
sequenceDiagram
    participant C as 你的代码（Your Code）
    participant S as API 服务器（API Server）
    C->>S: HTTP 请求（Request，携带 API 密钥）
    S->>C: HTTP 响应（Response，JSON）
```

Her API 调用都包含:
1. 端点(Son nokta,URL)
2. API 密钥(kişifliği doğrulama için)
3. Lütfen, lütfen, lütfen, lütfen.
4. 响应体(Response Body, geriye geri dönüp içeriğinize)

```figure
s0-secret-inject
```

## 动手实现(Build It)

### 第 1 步:安全存储 API 密钥(Adım 1: API anahtarlarını güvenli bir şekilde saklayın)

绝对不要把API 密钥写入代码――应使用环境变量――

```bash
export ANTHROPIC_API_KEY="sk-ant-..."
export OPENAI_API_KEY="sk-..."
```

Ayrıca kullanabilirim.`.env`文件(将其加入 `.gitignore`):

```text
ANTHROPIC_API_KEY=sk-ant-...
OPENAI_API_KEY=sk-...
```

### 第 2 步:第一次 API 调用,Python(Adım 2: İlk API çağrısı (Python))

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

`LLM_MODEL`Antropik Model ID'yi seçmek için, default değeri Sonet 别名――其他供应商 (OpenAI、Google等) da anahtarı ve model ID'si biçimini kullanıyor, ancak her biri farklı SDK、端点以及请求和响应结构 (Schema) 〜

### 第 3 步:第一次 API 调用,TypeScript(Adım 3: İlk API çağrısı (TypeScript))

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

### 第 4 步:原始 HTTP,不使用SDK(Adım 4: Raw HTTP (no SDK))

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

Bu SDK'nin alt katındaki iş.

## 实际应用(Use It)

Bu ders kullanımı durumu:

| API | 何时需要 | 免费额度 |
|-----|-----------------|-----------|
| Anthropic (Claude) | 阶段 11–16（智能体、工具） | 注册赠送 $5 额度 |
| OpenAI | 阶段 11（对比） | 注册赠送 $5 额度 |
| Hugging Face | 阶段 4–10（模型、数据集） | 免费 |

Şimdi tüm yapılandırma gerekmiyor.

## 交付成果(Gemiş Yap)

本课产 出:
- `outputs/prompt-api-troubleshooter.md`: Diagnosis常见 API 错误

## 练习(Eğitimler)

1. 获取 Anthropic API 密钥,完成第一次 API 调用
2. 尝试原始 HTTP 版本,并将响应格式与SDK 版本对比
3. Yapılan hataları anlamak için yanlış bir API anahtarı kullanmak

### 提示(İşaretler)

**练习 1。**Bu ders gösterdiği yöntemle bir anahtar oluşturun.`ANTHROPIC_API_KEY`Sonra da yürüyüşe çıkardık .`code/first_api_call.py`◊ Eğer bir yazı yazılırsa, bir model yazdırırırsa, bir rapor yok, bir başarı ilan eder.

**练习 2。** `code/first_api_call.py`Ortadaki iki işlevi sadece metin içeriği ve kelime sayısını yazdırırmaktadır.`call_with_sdk()`İçeri ekle`print(response)`, `call_raw_http()`İçeri ekle`print(result)`, sonra çalıştırmak için tamamı cevapları kontrol et.`content`- Evet.`usage`和 `stop_reason`SDK'de sadece onları nesne özelliklerine yerleştirmek için kullanılır.

**练习 3。**Sadece şu anda biten bir şey.`ANTHROPIC_API_KEY`设为伪值,然后再运行脚本──输出中找到 HTTP 状态码和错误类型;鉴权失败会返回 401 状态码──

## 关键术语(Key Terms)

| 术语 | 常见说法 | 实际含义 |
|------|----------------|----------------------|
| API 密钥（API Key） | “API 的密码” | 标识你的账户并授权请求的唯一字符串 |
| 速率限制（Rate Limit） | “他们在限流” | 每分钟或每小时允许的最大请求数，用于防止滥用并保证公平使用 |
| 词元（Token） | “一个单词”（在 API 语境中） | 一种计费单位：输入词元和输出词元分别统计、分别收费 |
| 流式传输（Streaming） | “实时响应” | 逐字接收响应，而不是等待完整响应生成后再接收 |
