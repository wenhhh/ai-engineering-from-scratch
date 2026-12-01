# 关键和关键

> 所有AI API的工作方式都一样:发送请求,接收响应.

**Type:** Build
**Languages:** Python, TypeScript
**Prerequisites:** 阶段 0，第 01 课
**Time:** ~30 分钟

## 学习目标 (学习目标)

- 使用环境变量`.env`文件安全地存储API 密钥(API 钥匙)
- 分别使用人类字符串 SDK 和原始 HTTP 调用大语言模型(大语言模型,LLM) API
- 与原始 HTTP 的请求,响应格式,辅助调试相比
- 识别并处理身份验证(身份验证) 速度限制(速度限制)等常见API 错误

## 问题问题问题

从第11阶段开始,你将使用LLMAPI (Anthropic、OpenAI、Google)  在第1316阶段,你将构建循环调用这些API的智能体 (智能体) 代理 (智能体) 你需要了解API密钥的工作原理,安全存储方式以及如何完成第一次API调用――

## 概念:概念

```mermaid
sequenceDiagram
    participant C as 你的代码（Your Code）
    participant S as API 服务器（API Server）
    C->>S: HTTP 请求（Request，携带 API 密钥）
    S->>C: HTTP 响应（Response，JSON）
```

每次调用都包含:
1. 端点(终点,URL)
2. 密钥 (API) 用于身份验证
3. 请求体(请求机构,说明你想要什么)
4. 响应体(响应机构,回归给你的内容)

```figure
s0-secret-inject
```

## 动手实现(建立它)

### 第1步:安全存储API密钥(第一步:安全存储API密钥)

绝对不要把API密钥写入代码.应使用环境变量.

```bash
export ANTHROPIC_API_KEY="sk-ant-..."
export OPENAI_API_KEY="sk-..."
```

也可以使用`.env`文件(将其加入 `.gitignore`):

```text
ANTHROPIC_API_KEY=sk-ant-...
OPENAI_API_KEY=sk-...
```

### 第2步:第一次API调用,Python(步骤2:第一个API调用 (Python))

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

`LLM_MODEL`用于选择人类模型ID,默认值是不带日期的 Sonnet 别名――其他供应商 (OpenAI、Google等) 也采用密钥加模型ID的模式,但每个都拥有不同的SDK、端点以及请求和响应结构 (Schema) ――

### 第3步:第一次API调用,TypeScript(步骤3:第一个API调用 (TypeScript))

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

### 第4步:原始 HTTP,不使用 SDK(步骤4:原始 HTTP (没有 SDK))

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

这就是 SDK 在底层完成的工作.

## 实际应用 (使用它)

本课程的使用情况:

| API | 何时需要 | 免费额度 |
|-----|-----------------|-----------|
| Anthropic (Claude) | 阶段 11–16（智能体、工具） | 注册赠送 $5 额度 |
| OpenAI | 阶段 11（对比） | 注册赠送 $5 额度 |
| Hugging Face | 阶段 4–10（模型、数据集） | 免费 |

现在不必全部配置好.课程需要时重新配置即可.

## 交付成果(发送它)

本课产出:
- `outputs/prompt-api-troubleshooter.md`诊断常见API 错误

## 练习(练习)

1. 获取人类API 密钥,完成第一次API调用
2. 尝试原始 HTTP 版本,并将响应格式与 SDK 版本对比
3. 故意使用错误的API密钥,阅读错误消息

### 提示(提示)

**练习 1。**在人类控制台创建一个密钥,根据本课程演示的方法将填写`ANTHROPIC_API_KEY`然后运行`code/first_api_call.py`◎当脚本印出模型回复且没有报错时,调用即告成功──

**练习 2。** `code/first_api_call.py`中间两个函数都只打印文本内容和词元计数.`call_with_sdk()`加入`print(response)`在`call_raw_http()`加入`print(result)`运行脚本查看完整响应.`content`,我知道.`usage`和 `stop_reason`字段,SDK 只是把它们映射成对象属性.

**练习 3。**只有当前终端里把`ANTHROPIC_API_KEY`设为伪造值,然后再次运行脚本──在输出中找到HTTP状态码和错误类型;鉴权失败将返回401状态码──

## 关键术语(关键条款)

| 术语 | 常见说法 | 实际含义 |
|------|----------------|----------------------|
| API 密钥（API Key） | “API 的密码” | 标识你的账户并授权请求的唯一字符串 |
| 速率限制（Rate Limit） | “他们在限流” | 每分钟或每小时允许的最大请求数，用于防止滥用并保证公平使用 |
| 词元（Token） | “一个单词”（在 API 语境中） | 一种计费单位：输入词元和输出词元分别统计、分别收费 |
| 流式传输（Streaming） | “实时响应” | 逐字接收响应，而不是等待完整响应生成后再接收 |
