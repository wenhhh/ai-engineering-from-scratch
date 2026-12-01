# API y clave

> Todos los métodos de trabajo de las API de la IA son los mismos: enviar peticiones, recibir respuestas, detalles, cambios, cambios de modelo.

**Type:** Build
**Languages:** Python, TypeScript
**Prerequisites:** 阶段 0，第 01 课
**Time:** ~30 分钟

## 学习目标 (Objetivos de aprendizaje)

- Uso ambiente `.env`文件安全地存储 API 密钥(API llave)
- 分別使用 Antropic Python SDK 和原始 HTTP 调用大语言模型(Large Language Model,LLM) API
- Comparar el SDK con el formato de solicitud, respuesta y ayuda de HTTP original
- 识别并处理身份验证(Authenticación) 速度限制 (速率限制) 率限制 (rate limit)等常见 API 错误

## 问题(El problema)

Desde la etapa 11  comenzando, usted va a utilizar el API de LLM Antropic、OpenAI、Google                                                                                                                                                                                                                                                  

## 概念(El concepto)

```mermaid
sequenceDiagram
    participant C as 你的代码（Your Code）
    participant S as API 服务器（API Server）
    C->>S: HTTP 请求（Request，携带 API 密钥）
    S->>C: HTTP 响应（Response，JSON）
```

Cada API 调用 incluye:
1. 端点(punto final,URL)
2. API 密钥(para la verificación de identidad)
3. Pide a la autoridad que lo haga.
4. 响应体(Respuesta cuerpo, regresar a su contenido)

```figure
s0-secret-inject
```

## 动手实现(Construirlo)

### 第 1 步: seguridad almacenamiento API 密钥(Pase 1: Almacenar las claves de la API de forma segura)

绝对不要把API 密钥写入代码――应使用环境变量――

```bash
export ANTHROPIC_API_KEY="sk-ant-..."
export OPENAI_API_KEY="sk-..."
```

También puedo usarlo.`.env`文件(将其加入 `.gitignore`):

```text
ANTHROPIC_API_KEY=sk-ant-...
OPENAI_API_KEY=sk-...
```

### 第 2 步: Primera API 调用,Python(Pase 2: Primera llamada de API (Python))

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

`LLM_MODEL`Usado para elegir el modelo de identificación antropópica, el valor de error es un modelo de identificación de modelo, pero cada uno tiene un SDK diferente, un punto de referencia y una estructura de solicitud y respuesta.

### Paso 3: Primera llamada de API (TypeScript))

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

### Paso 4: HTTP en bruto (sin SDK))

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

Esto es lo que el SDK está haciendo en el nivel inferior.

## 实际应用(Use It)

Condiciones de uso del curso:

| API | 何时需要 | 免费额度 |
|-----|-----------------|-----------|
| Anthropic (Claude) | 阶段 11–16（智能体、工具） | 注册赠送 $5 额度 |
| OpenAI | 阶段 11（对比） | 注册赠送 $5 额度 |
| Hugging Face | 阶段 4–10（模型、数据集） | 免费 |

Ahora no es necesario que todo esté configurado.

## 交付成果(Envío)

本课产 出:
- `outputs/prompt-api-troubleshooter.md`: diagnóstico habitual API  error

## 练习(Ejercicios)

1. 获取 Antropic API 密钥,完成第一次 API 调用
2. 尝试原始 HTTP 版本,并将响应格式与SDK 版本对比
3. Por lo tanto, el uso erróneo de API clave, leer la información errónea

### 提示(Intigo)

**练习 1。**En Anthropic  Control台 Crea una clave, según el método mostrado en este curso se completará `ANTHROPIC_API_KEY`, y luego se ejecuta .`code/first_api_call.py`Cuando el guión se imprime de forma repetida y sin ningún error, se utiliza para anunciar el éxito.

**练习 2。** `code/first_api_call.py`Las dos funciones medias sólo imprimen contenido de texto y el número de palabras.`call_with_sdk()`En la parte superior`print(response)`, en el`call_raw_http()`En la parte superior`print(result)`, luego se ejecuta el guión , y se puede ver el texto completo .`content`¿Qué es esto?`usage`Y `stop_reason`字段,SDK 只是 hacer que se reflejen en la propiedad de objetos.

**练习 3。**Sólo en el terminal actual`ANTHROPIC_API_KEY`设为伪值,然后再运行脚本── 在输出中找到 HTTP 状态码和错误类型; 鉴权失败会返回 401 状态码──

## 关键术语(Términos clave)

| 术语 | 常见说法 | 实际含义 |
|------|----------------|----------------------|
| API 密钥（API Key） | “API 的密码” | 标识你的账户并授权请求的唯一字符串 |
| 速率限制（Rate Limit） | “他们在限流” | 每分钟或每小时允许的最大请求数，用于防止滥用并保证公平使用 |
| 词元（Token） | “一个单词”（在 API 语境中） | 一种计费单位：输入词元和输出词元分别统计、分别收费 |
| 流式传输（Streaming） | “实时响应” | 逐字接收响应，而不是等待完整响应生成后再接收 |
