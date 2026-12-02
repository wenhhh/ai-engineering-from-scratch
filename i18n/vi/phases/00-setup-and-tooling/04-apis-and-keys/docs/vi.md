# API với chìa khóa ((API & Key)

> Tất cả các API của AI đều làm việc giống nhau: gửi yêu cầu, nhận phản ứng.

**Type:** Build
**Languages:** Python, TypeScript
**Prerequisites:** 阶段 0，第 01 课
**Time:** ~30 分钟

## Học tập mục tiêu (Sự học tập mục tiêu)

- Sử dụng môi trường biến số`.env`文件安全地存储 API 密钥(API Key)
- 分别使用 Anthropic Python SDK 和原始 HTTP 调用大语言模型(Large Language Model,LLM) API
- So sánh SDK với HTTP nguyên thủy yêu cầu 响应格式, hỗ trợ调试
- 识别并处理身份验证(Trước xác thực) 速度限制 (速率限制) 率限制 (速率限制)等常见API 错误

## 问题(Vấn đề)

Từ giai đoạn 11  bắt đầu, bạn sẽ sử dụng LLM API ((Anthropic、OpenAI、Google)  Trong giai đoạn 1316 bạn sẽ xây dựng vòng lặp sử dụng các API này của các API thông minh (Agent)  Bạn cần phải hiểu về quy tắc làm việc của API 密钥, cách lưu trữ an toàn, cũng như làm thế nào để hoàn thành lần đầu tiên API 调用。

## 概念(The Concept)

```mermaid
sequenceDiagram
    participant C as 你的代码（Your Code）
    participant S as API 服务器（API Server）
    C->>S: HTTP 请求（Request，携带 API 密钥）
    S->>C: HTTP 响应（Response，JSON）
```

Mỗi API 调用 đều bao gồm:
1. 端点(Endpoint,URL)
2. API 密钥(để chứng minh danh tính)
3. Xin lỗi. Xin lỗi.
4. 响应体(Công đoàn phản ứng, quay lại với nội dung của bạn)

```figure
s0-secret-inject
```

## 动手实现(Construit It)

### 第 1 步: an toàn lưu trữ API 密钥(Bước 1: Cung cấp khóa API an toàn)

绝对不要把API 密钥写进代码――应使用环境变量――

```bash
export ANTHROPIC_API_KEY="sk-ant-..."
export OPENAI_API_KEY="sk-..."
```

Cũng có thể sử dụng `.env`文件(将其加入 `.gitignore`):

```text
ANTHROPIC_API_KEY=sk-ant-...
OPENAI_API_KEY=sk-...
```

### 第 2 步:第一次 API 调用,Python(Step 2: Cuộc gọi API đầu tiên (Python))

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

`LLM_MODEL`Sử dụng để chọn Anthropic 模型 ID,默认值是不带日期的 Sonnet 别名──其他供应商(OpenAI、Google等) cũng áp dụng mô hình của Keyword加模型 ID, nhưng mỗi người có SDK、端点以及请求和响应结构(Schema)。

### 第 3 步:第一次 API 调用,TypeScript(Step 3: Cuộc gọi đầu tiên của API (TypeScript))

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

### 第 4 步:原始 HTTP,不使用 SDK(Step 4: HTTP Raw (không SDK))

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

Đó là SDK trong việc hoàn thành tầng dưới.

## 实际应用( Sử dụng nó)

Tình trạng sử dụng của chương trình:

| API | 何时需要 | 免费额度 |
|-----|-----------------|-----------|
| Anthropic (Claude) | 阶段 11–16（智能体、工具） | 注册赠送 $5 额度 |
| OpenAI | 阶段 11（对比） | 注册赠送 $5 额度 |
| Hugging Face | 阶段 4–10（模型、数据集） | 免费 |

Bây giờ không cần phải được sắp xếp hoàn toàn.

## 交付成果(Ship It)

本课产 出:
- `outputs/prompt-api-troubleshooter.md`: 诊断常见 API 错误

## 练习(Các bài tập)

1. 获取 Anthropic API 密钥,完成第一次 API 调用
2. 尝试原始 HTTP 版本,并将响应格式与SDK 版本对比
3. Vì vậy, bạn có thể sử dụng lỗi API 密钥, đọc lỗi thông tin.

### 提示(Công cớ)

**练习 1。**Trong Anthropic 控制台 tạo ra một khóa, theo phương pháp của bài học này sẽ điền vào `ANTHROPIC_API_KEY`, rồi vận hành`code/first_api_call.py`◊ Khi bản văn được in ra mô hình trả lời và không có báo cáo sai lầm,调用即告成功。

**练习 2。** `code/first_api_call.py`Hai hàm trung gian đều chỉ in nội dung văn bản và số từ.`call_with_sdk()`                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                             `print(response)`, trong `call_raw_http()`                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                             `print(result)`, sau đó运行脚本查看完整响应──对比字段名:原始 JSON 同样包含 `content``usage`和 `stop_reason`字段,SDK chỉ là để hiển thị chúng thành thuộc tính đối tượng.

**练习 3。**Chỉ là ở cuối cùng hiện tại`ANTHROPIC_API_KEY`设为伪值, sau đó chạy lại script. Trong output tìm thấy HTTP 状态码和错误类型.

## 关键术语(Key Terms)

| 术语 | 常见说法 | 实际含义 |
|------|----------------|----------------------|
| API 密钥（API Key） | “API 的密码” | 标识你的账户并授权请求的唯一字符串 |
| 速率限制（Rate Limit） | “他们在限流” | 每分钟或每小时允许的最大请求数，用于防止滥用并保证公平使用 |
| 词元（Token） | “一个单词”（在 API 语境中） | 一种计费单位：输入词元和输出词元分别统计、分别收费 |
| 流式传输（Streaming） | “实时响应” | 逐字接收响应，而不是等待完整响应生成后再接收 |
