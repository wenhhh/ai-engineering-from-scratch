# API & Key (API e Chaves)

> Todas as API de AI trabalham da mesma forma: enviar solicitações, receber respostas, mudar de modo.

**Type:** Build
**Languages:** Python, TypeScript
**Prerequisites:** 阶段 0，第 01 课
**Time:** ~30 分钟

## Objectivos de aprendizagem)

- Utilizando ambiente`.env`文件安全地存储 API 密钥(API Key)
- 分別使用 Antropic Python SDK 和原始 HTTP 调用大语言模型(Large Language Model,LLM) API
- Comparar o SDK com o formato de solicitação, resposta e ajuda de HTTP
- Identificação e processamento de identificação  Autenticação  Rate Limit  Rate Limit  etc.

## 问题(O problema)

A partir da fase 11                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                         

## 概念(O conceito)

```mermaid
sequenceDiagram
    participant C as 你的代码（Your Code）
    participant S as API 服务器（API Server）
    C->>S: HTTP 请求（Request，携带 API 密钥）
    S->>C: HTTP 响应（Response，JSON）
```

Cada API 调用都包含:
1. 端点(Endpoint,URL)
2. API 密钥(para a verificação de identidade)
3. Peço-lhe o corpo de pedido, para que ele me diga o que você quer.
4. Responsável Corpo, devolver o seu conteúdo)

```figure
s0-secret-inject
```

## 动手实现(Construir)

### 第 1 步: segurança armazenamento API 密钥(Passo 1: Armazenar as chaves da API de forma segura)

Não é preciso escrever a API como chave para o código.

```bash
export ANTHROPIC_API_KEY="sk-ant-..."
export OPENAI_API_KEY="sk-..."
```

Também posso usar.`.env`文件(将其加入 `.gitignore`):

```text
ANTHROPIC_API_KEY=sk-ant-...
OPENAI_API_KEY=sk-...
```

### 第 2 步:第一次 API 调用,Python(Passo 2: Primeira chamada de API (Python))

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

`LLM_MODEL`Usado para escolher o modelo de ID antropico, o valor de referência é o Sonnet 别名――其他供应商(OpenAI、Google等) também adota o modelo de ID de código de código de código, mas cada um deles possui diferentes SDK、端点以及请求和响应结构 (Regulamento) ↓

### 第 3 步:第一次 API 调用,TypeScript(Step 3: Primeira chamada de API (TypeScript))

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

### 第 4 步:原始 HTTP,不使用SDK(Passo 4: HTTP bruto (sem SDK))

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

É o que o SDK faz no nível inferior.

## 实际应用(Use It)

Condições de utilização do presente curso:

| API | 何时需要 | 免费额度 |
|-----|-----------------|-----------|
| Anthropic (Claude) | 阶段 11–16（智能体、工具） | 注册赠送 $5 额度 |
| OpenAI | 阶段 11（对比） | 注册赠送 $5 额度 |
| Hugging Face | 阶段 4–10（模型、数据集） | 免费 |

Agora não é necessário que tudo seja configurado.

## 交付成果(Enviá-lo)

本课产出:
- `outputs/prompt-api-troubleshooter.md`: diagnóstico habitual API  erro

## 练习(Exercícios)

1. 获取 Anthropic API 密钥,完成第一次 API 调用
2. 尝试原始 HTTP 版本,并将响应格式与SDK 版本对比
3. Por isso, não é preciso usar o código de código de código de código de código.

### 提示(Pensas)

**练习 1。**Em Antropic  Control台 criar uma chave, conforme o método mostrado neste curso será preenchido `ANTHROPIC_API_KEY`, e depois ,`code/first_api_call.py`◊ Quando o livro é impresso sem qualquer erro, o seu uso é o resultado.

**练习 2。** `code/first_api_call.py`As duas funções médias imprimem apenas o conteúdo do texto e o número de palavras.`call_with_sdk()`- Não .`print(response)`, em `call_raw_http()`- Não .`print(result)`, então executar o script , ver o seu total.`content`- Não.`usage`和 `stop_reason`O SDK apenas os mapeia como propriedades de objetos.

**练习 3。**                                                                                                                                                                                                                                                              `ANTHROPIC_API_KEY`设为伪值,然后再运行脚本──在输出中找到 HTTP 状态码和错误类型; 鉴权失败会返回 401 状态码──

## 关键术语(Condimentos-chave)

| 术语 | 常见说法 | 实际含义 |
|------|----------------|----------------------|
| API 密钥（API Key） | “API 的密码” | 标识你的账户并授权请求的唯一字符串 |
| 速率限制（Rate Limit） | “他们在限流” | 每分钟或每小时允许的最大请求数，用于防止滥用并保证公平使用 |
| 词元（Token） | “一个单词”（在 API 语境中） | 一种计费单位：输入词元和输出词元分别统计、分别收费 |
| 流式传输（Streaming） | “实时响应” | 逐字接收响应，而不是等待完整响应生成后再接收 |
