# API مع المفاتيح

> جميع أجهزة إصدارات الإصدارات الذكية تعمل بنفس الطريقة: إرسال طلبات، استلامات.

**Type:** Build
**Languages:** Python, TypeScript
**Prerequisites:** 阶段 0，第 01 课
**Time:** ~30 分钟

## 學习目標 (تعليم أهداف)

- استخدام البيئة المتغيرة`.env`文件安全地存储 API 密钥(API Key)
- 分别使用Anthropic Python SDK 和原始 HTTP 调用大语言模型(Large Language Model,LLM) API
- مقارنة SDK مع الطلبات الأصلية HTTP ‬الرد على النمط، مساعدات التدريب
- 识别并处理身份验证(تصديق) 速度限制(حد السعر)等常见API 错误

## مشكلة (المشكلة)

من المرحلة 11  ابتداء، سوف تقوم بتدوين API LLM ((أنثروبيك 、OpenAI、Google)  في المرحلة 1316، سوف تقوم ببناء دورة لتدوين هذه الـ API ‬الوكيل ‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬

## مفهوم (المفهوم)

```mermaid
sequenceDiagram
    participant C as 你的代码（Your Code）
    participant S as API 服务器（API Server）
    C->>S: HTTP 请求（Request，携带 API 密钥）
    S->>C: HTTP 响应（Response，JSON）
```

كل إيه بي إيه 调用都包含:
1. 端点(نقطة نهاية,URL)
2. API 密钥(للاستخدام في التحقق من الهوية)
3. رجاءً، دعوني أوضح لكم ما تريدونه
4. 响应体(جسم الاستجابة، عودة إلى المحتوى الخاص بك)

```figure
s0-secret-inject
```

## 动手实现(بنيها)

### 第 1 步:安全存储API 密钥(خطوة 1: تخزين مفاتيح API بأمان)

لا يجب عليك كتابة API كليداً في الكود.

```bash
export ANTHROPIC_API_KEY="sk-ant-..."
export OPENAI_API_KEY="sk-..."
```

يمكن استخدامها أيضا`.env`文件(将其加入 `.gitignore`):

```text
ANTHROPIC_API_KEY=sk-ant-...
OPENAI_API_KEY=sk-...
```

### 第 2 步:第一次 API 调用,Python(خطوة 2: دعوة API الأولى (Python))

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

`LLM_MODEL`استخدم لتحديد رمز النموذج الإنساني ، والقيمة المفروضة هي غير متضمنة في تاريخ Sonnet 别名──其他 مقدمي الخدمات (OpenAI、Google وغيرها) أيضاً يستخدمون نموذج رمزية إضافة إلى رمز النموذج ، ولكن كل منهما لديه SDK٬ نقطة نهاية مختلفة وكذلك هيكل الطلب والرد ((Schema))

### 第 3 步:第一次 API 调用,TypeScript(خطوة 3: الدعوة الأولى للAPI (TypeScript))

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

### 第4 步:原始 HTTP,不使用SDK(خطوة 4: HTTP خام (لا SDK))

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

هذا هو SDK في العمل المكتمل في المستوى السفلي. فهم HTTP الأصلي.

## 实际应用(استعمل ذلك)

حالة استخدام هذا البرنامج:

| API | 何时需要 | 免费额度 |
|-----|-----------------|-----------|
| Anthropic (Claude) | 阶段 11–16（智能体、工具） | 注册赠送 $5 额度 |
| OpenAI | 阶段 11（对比） | 注册赠送 $5 额度 |
| Hugging Face | 阶段 4–10（模型、数据集） | 免费 |

الآن ليس هناك حاجة لتصميم كل شيء

## 交付成果(شحن ذلك)

本课产出:
- `outputs/prompt-api-troubleshooter.md`: Diagnosis常见 API  خطأ

## 练习(تمارين)

1. 获取 انتروبيك API 密钥,完成第一次 API 调用
2. 尝试原始 HTTP 版本,并将响应格式与SDK 版本对比
3. بسبب استخدام خطأ API 密钥, قراءة خطأ

### 提示(معلومات)

**练习 1。**في الأنثروبات  التحكم  إعداد مفتاح، وفقًا لسلسلة التعليمات`ANTHROPIC_API_KEY`ثمّ نَفْعَلُ`code/first_api_call.py`◊ عندما الكتاب الطباعة خارج النموذج مرة أخرى ودون إخطار في الوقت،

**练习 2。** `code/first_api_call.py`وظيفتين في الوسط تم طباعة محتويات النص والحساب الكلمات فقط.`call_with_sdk()`-إضافة`print(response)`, في`call_raw_http()`-إضافة`print(result)`, ثم تنقل الكتب إلى الكتب المختلفة`content`.`usage`和 `stop_reason`الحمضات المتحركة فقط تظهر في الصورة

**练习 3。**فقط في الحالي`ANTHROPIC_API_KEY`设为伪造值,然后再运行脚本──在输出中找到HTTP 状态码和错误类型; 鉴权失败会返回 401 状态码──

## 关键术语(شروط مفتاح)

| 术语 | 常见说法 | 实际含义 |
|------|----------------|----------------------|
| API 密钥（API Key） | “API 的密码” | 标识你的账户并授权请求的唯一字符串 |
| 速率限制（Rate Limit） | “他们在限流” | 每分钟或每小时允许的最大请求数，用于防止滥用并保证公平使用 |
| 词元（Token） | “一个单词”（在 API 语境中） | 一种计费单位：输入词元和输出词元分别统计、分别收费 |
| 流式传输（Streaming） | “实时响应” | 逐字接收响应，而不是等待完整响应生成后再接收 |
