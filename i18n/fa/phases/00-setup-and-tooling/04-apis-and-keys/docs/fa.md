# API و کلید ها

> تمام روش های کار API: ارسال درخواست، دریافت پاسخ.

**Type:** Build
**Languages:** Python, TypeScript
**Prerequisites:** 阶段 0，第 01 课
**Time:** ~30 分钟

## 学习目标 (هدف های یادگیری)

- استفاده از محیط تغییر حجم`.env`文件安全地存储 API 密钥(API کلید)
- 分别使用Anthropic Python SDK 和原始 HTTP 调用大语言模型(Large Language Model,LLM)API
- مقایسه SDK با درخواست های HTTP اولیه
- 识别并处理身份验证(تصدیق) 速率限制(Rate Limit)等常见API 错误

## 问题(مشکل)

از مرحله 11 شروع می کنید، شما می خواهید از API LLM استفاده کنید ((Anthropic、OpenAI、Google)  در مرحله 1316، شما یک چرخه ایجاد می کنید با استفاده از این API های هوشمند (Agent)  شما نیاز به درک نحوه کار API کلیدها٬ نحوه ذخیره سازی ایمن و چگونگی انجام اولین API 

## مفهوم

```mermaid
sequenceDiagram
    participant C as 你的代码（Your Code）
    participant S as API 服务器（API Server）
    C->>S: HTTP 请求（Request，携带 API 密钥）
    S->>C: HTTP 响应（Response，JSON）
```

هر API 调用 شامل:
1. 端点(نقطه آخر،URL)
2. API 密钥(برای تأیید هویت)
3. خواهش میکنم. خواهش میکنم. خواهش میکنم.
4. 响应体(جواب بدن، به محتوای شما برگردد)

```figure
s0-secret-inject
```

## 动手实现(بنیادش کنید)

### 第 1 步: امنیت ذخیره سازی API 密钥( مرحله 1: کلید های API را به طور ایمن ذخیره کنید)

绝对不要把API 密钥写入代码――应使用环境变量――

```bash
export ANTHROPIC_API_KEY="sk-ant-..."
export OPENAI_API_KEY="sk-..."
```

هم میتونم استفاده کنم`.env`文件(将其加入 `.gitignore`):

```text
ANTHROPIC_API_KEY=sk-ant-...
OPENAI_API_KEY=sk-...
```

### 第2 步:第一次 API 调用,Python( مرحله 2: اولین تماس API (Python))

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

`LLM_MODEL`برای انتخاب Antropic 模型 ID،默认值是不带日期的 Sonnet 别名──其他供应商(OpenAI、Google 等) همچنین از الگوی کلیدی اضافه کردن مدل ID استفاده می کنند، اما هر کدام دارای SDK٬端点 و درخواست و ساختار پاسخ (Schema) ⋅ هستند.

### 第3 步:第一次 API 调用,TypeScript( مرحله 3: اولین تماس API (TypeScript))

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

### 第4 步:原始 HTTP,不使用SDK( مرحله 4: HTTP خام (بدون SDK))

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

این است که SDK در سطح پایین کار را انجام می دهد. درک HTTP اولیه به کمک به آزمایش کمک می کند.

## 实际应用(استفاده کنید)

وضعیت استفاده از این دوره:

| API | 何时需要 | 免费额度 |
|-----|-----------------|-----------|
| Anthropic (Claude) | 阶段 11–16（智能体、工具） | 注册赠送 $5 额度 |
| OpenAI | 阶段 11（对比） | 注册赠送 $5 额度 |
| Hugging Face | 阶段 4–10（模型、数据集） | 免费 |

حالا لازم نیست همه ی برنامه ها را مرتب کنیم.

## 交付成果(باده اش)

本课产 出:
- `outputs/prompt-api-troubleshooter.md`: تشخیص常见 API 错误

## تمرینات

1. 获取 Anthropic API 密钥,完成第一次 API 调用
2. 尝试原始 HTTP 版本,并将响应格式与SDK 版本对比
3. چرا که از کلید API اشتباه استفاده می کنید،

### 提示(مسلحات)

**练习 1。**در آنترپيك  کنترل پلتادايم يك کلید را ايجاد كنيد، روش هاي بيان شده در اين درس را پر مي كنيد`ANTHROPIC_API_KEY`، بعدش کار ميکنه`code/first_api_call.py`◊ وقتی که کتاب چاپ شده و هیچ گزارش و خطا ای در آن نیست،

**练习 2。** `code/first_api_call.py`دو تابع در میان فقط محتوای متن و شمار کلمات را چاپ می کنند.`call_with_sdk()`بالا`print(response)`، در`call_raw_http()`بالا`print(result)`, سپس اجرا کنید , سپس کامل پاسخ را ببینید .`content``usage`و`stop_reason`字段,SDK  فقط آنها را به عنوان ویژگی های شیری نقشه برداری می کند

**练习 3。**فقط در حال حاضر در پایان`ANTHROPIC_API_KEY`设为伪值,然后再运行脚本──在输出中找到 HTTP 状态码和错误类型; 鉴权失败会返回 401 状态码──

## 关键术语(شهرهای کلیدی)

| 术语 | 常见说法 | 实际含义 |
|------|----------------|----------------------|
| API 密钥（API Key） | “API 的密码” | 标识你的账户并授权请求的唯一字符串 |
| 速率限制（Rate Limit） | “他们在限流” | 每分钟或每小时允许的最大请求数，用于防止滥用并保证公平使用 |
| 词元（Token） | “一个单词”（在 API 语境中） | 一种计费单位：输入词元和输出词元分别统计、分别收费 |
| 流式传输（Streaming） | “实时响应” | 逐字接收响应，而不是等待完整响应生成后再接收 |
