# 函数调用与工具使用(Función llamada y uso de herramientas)

> Los modelos de grandes lenguas no pueden realizar ninguna operación real. Ellos generan texto, eso es todo su capacidad. Ellos no pueden buscar el clima, consultar bases de datos, enviar mensajes, ejecutar códigos o leer documentos. Todos los AI que has visto son un sistema nervioso que se conecta entre ambos.

**Type:** Build
**Languages:** Python
**Prerequisites:** 阶段 11 第 03 课（结构化输出）
**Time:** 约 75 分钟
**相关内容（Related）：**阶段 11 · 14(模型上下文协议): Cuando las herramientas necesitan ser compartidas entre los huéspedes, desde la función interna 调用升级 hasta MCP 服务器。本课讲内联场景,MCP 讲协议场景。

## 学习目标 (Objetivos de aprendizaje)

- 实现 función调用循环: define tool模式、解析模型的工具调用 JSON、 ejecutar función并返回结果──
- 设计描述清晰、参数类型明确的工具模式,让模型可靠调用──
- Construir múltiples ciclos de inteligencia,串联多函调用于回答复杂查询──
- 处理函数调用边界情况:并行工具调用、错误传播及防止无限工具循环──

## 问题(El problema)

Ustedes han construido un chatbot. ¿Cómo está el tiempo en Tokio?

模型回答:我无法访问实时天气数据, pero según la estación,东京可能在15°C左右......

Es una fantasía de un modelo que no sabe el tiempo, ni lo sabrá nunca por sí mismo. El tiempo cambia cada hora, pero los datos de entrenamiento del modelo son de hace unos meses.

La respuesta correcta es que necesita utilizar OpenWeatherMap API, obtener la actual temperatura y volver a los números reales. El modelo no puede usar la API, tu código puede.

Éste es el modo de hacer una función de la función.

 no hay función调用, el modelo de lenguaje es un libro completo; si lo tiene, el modelo puede convertirse en un cuerpo inteligente

## 概念(El concepto)

### 函数调用循环(La función llamada bucle)

Cada vez que se utiliza el instrumento, se sigue el mismo ciclo de 5 pasos.

```mermaid
sequenceDiagram
    participant U as 用户
    participant A as 应用
    participant M as 模型
    participant T as 工具

    U->>A: “东京天气如何？”
    A->>M: 消息 + 工具定义
    M->>A: tool_call: get_weather(city="Tokyo")
    A->>T: 执行 get_weather("Tokyo")
    T->>A: {"temp": 18, "condition": "cloudy"}
    A->>M: tool_result + 对话
    M->>A: “东京 18°C，多云。”
    A->>U: 最终回复
```

Se trata de un proyecto de la Comisión Europea que se ha desarrollado para la creación de un sistema de gestión de datos y de datos de datos de la Unión Europea.

El modelo nunca realiza la operación real, sólo decide lo que se utiliza, con qué parámetros.

### 工具定义:JSON Schema 契约(Definiciones de herramienta: El contrato de esquema JSON)

Cada herramienta a través de JSON Schema  define, le dice a la función modelo qué hacer 、 acepta qué parámetros y qué tipo de parámetros deben ser 

```json
{
  "type": "function",
  "function": {
    "name": "get_weather",
    "description": "Get current weather for a city. Returns temperature in Celsius and conditions.",
    "parameters": {
      "type": "object",
      "properties": {
        "city": {
          "type": "string",
          "description": "City name, e.g. 'Tokyo' or 'San Francisco'"
        },
        "units": {
          "type": "string",
          "enum": ["celsius", "fahrenheit"],
          "description": "Temperature units"
        }
      },
      "required": ["city"]
    }
  }
}
```

`description`字段至关重要──模型阅读它来判断什么时候以及如何使用工具──获取天气这样的模糊描述,工具选择效果不如获取城市当前天气,回归摄氏度温度和天气状况──描述本身就是用于工具选择的提示词──

### 提供商比较(Comparación de proveedores)

Los principales proveedores apoyan la función de uso, pero las API interfaces son diferentes.

| 提供商 | API 参数 | 工具调用格式 | 并行调用 | 强制调用 |
|----------|--------------|-----------------|---------------|----------------|
| OpenAI（GPT-5、o4） | `tools` | `tool_calls[].function` | 是（每轮多个） | `tool_choice="required"` |
| Anthropic（Claude 4.6/4.7） | `tools` | `content[].type="tool_use"` | 是（多个内容块） | `tool_choice={"type":"any"}` |
| Google（Gemini 3） | `function_declarations` | `functionCall` | 是 | `function_calling_config` |
| 开放权重（Llama 4、Qwen3、DeepSeek-V3） | Llama 4 原生 `tools`；其他使用 Hermes 或 ChatML | 混合 | 取决于模型 | 基于提示词，或使用支持的 `tool_choice` |

Para 2026, tres proveedores de fuente cerrada han tendido a ofrecer un formato de esquema JSON casi idéntico.`tools`字段──開放权重微调模型仍存在差异,第三方微调最常用 Hermes 格式(NousResearch)──跨宿主共享工具时,优先选择 MCP(阶段 11 · 14)

### 工具选择:自动、必选与指定(Elegir herramientas: automático, requerido, específico)

Puedes controlar el modelo cuándo usar las herramientas.

**自动（Auto）**(默认): el modelo decide de sí mismo cómo utilizar el instrumento o directamente volver a repetir.

**必选（Required）**El modelo debe utilizar al menos una herramienta.

**指定函数（Specific function）**: el modelo de fuerza de la función específica.`tool_choice={"type":"function", "function": {"name": "get_weather"}}`Garantizar que cualquier consulta que se realice con el tiempo, se utiliza el instrumento de la lógica de la búsqueda.

### 并行函数调用(Llamando a la función paralela)

GPT-4o 和 Claude 能在一轮中调调多函数──用户问:东京和纽约天气如何?模型会同时输出两个调用工具:

```json
[
  {"name": "get_weather", "arguments": {"city": "Tokyo"}},
  {"name": "get_weather", "arguments": {"city": "New York"}}
]
```

代码执行两调用 (最好并发执行), retornar dos resultados, modelo再综合一条回复―― esto va a hacer que el número de veces de regreso sea de 2 veces a 1 veces―― para cada consulta se necesita recurrir 5-10 veces a los dispositivos inteligentes, y la recurrencia puede disminuir un 60-80% 延迟――

### 结构化输出与函数调用(Fuentes estructuradas frente a llamadas de funciones)

Sección 03 课介绍了结构化输出―― funciones de la configuración de la adopción del mismo mecanismo de JSON Schema, pero con diferentes objetivos―

**结构化输出（Structured outputs）**El modelo obligatorio según una estructura específica genera datos, la salida es el producto final.`{name, price, in_stock}`¿Qué es eso?

**函数调用（Function calling）**El modelo declara ejecutar un proyecto de operación, la salida es sólo un paso intermedio.`get_weather(city="Tokyo")`, el modelo es la operación de la solicitud, y no la generación de la respuesta final.

需要数据提取时使用结构化输出;需要模型与外部系统交互时使用函数调用. 需要数据提取时使用结构化输出;需要模型与外部系统交互时使用函数调用.

### Seguridad: las reglas no negociables)

 Función调用 es capaz de otorgar la capacidad más peligrosa del modelo de gran lenguaje. 模型决定执行什么:工具集中如果有数据库查询,模型就会构建查询;如果有 shell 命令,模型就会编写命令.

**规则 1：绝不把模型生成的 SQL 直接传给数据库。**模型能够而且会生成 DROP TABLE、UNION 注入或返回所有的查询──始终参数化、始终校验、始终使用操作允许列表──

**规则 2：为函数设置允许列表。**模型只能调用你显式定义的函数──绝不构建通用按名称执行任意函数工具──若有50内部函数,只能暴露用户需要的5个函数──

**规则 3：校验参数。**模型可能传入城市名 `"; DROP TABLE users; --"` ejecutar, según el tipo previsto, el alcance y el formato de cada parámetro.

**规则 4：清理工具结果。**工具若返回敏感数据(API 密钥、个人身份信息 PII、内部错误),应在回传模型前过──模型会在回复中逐字包含工具结果──

**规则 5：限制工具调用频率。**循环中的模型可能调用工具数百次──设置上限(每段对话 10-20 次比合理),打断无限循环──

### 错误处理(Hando de errores)

工具会失败, API 会超时,数据库会机,文件可能不存在―― los modelos necesitan saber cuándo falla el instrumento y por qué fracasa―

Efectos de retorno anormal y no resultado de herramientas estructuradas:

```json
{
  "error": true,
  "message": "City 'Toky' not found. Did you mean 'Tokyo'?",
  "code": "CITY_NOT_FOUND"
}
```

模型阅读错误后调整参数并重试――模型擅长依据结构化错误信息自我纠正,但不擅长从空响应或出点问题这种类型统统错中恢复――

### MCP:模型上下文协议 (Modelio de protocolo de contexto)

MCP es un estándar abierto de uso humano de herramientas de interacción. Proporciona un protocolo general, en lugar de permitir que cada aplicación se auto-definiera.

Un servidor MCP puede ser utilizado para cualquier dispositivo de exposición de clientes. Un servidor MCP puede ser utilizado para cualquier dispositivo de exposición de clientes.

MCP 之于函数调用,就像 HTTP 之于网络──它标准化传输层,让工具可移植──

```figure
mx-tool-call-loop
```

## 动手构建(Construirlo)

### 第 1 步: definir el registro de herramientas)

构建保存工具定义及实现的注册表── cada herramienta contiene JSON Schema 定义(模型看的内容) y Python 函数(代码执行的内容)──

```python
import ast
import json
import math
import time
import hashlib


TOOL_REGISTRY = {}


def register_tool(name, description, parameters, function):
    TOOL_REGISTRY[name] = {
        "definition": {
            "type": "function",
            "function": {
                "name": name,
                "description": description,
                "parameters": parameters,
            },
        },
        "function": function,
    }
```

### 第 2 步: implementar 5 个工具 (Implementar 5 herramientas)

Construir calculador, consulta de clima, búsqueda de páginas web, modelo, lector de documentos y operador de códigos.

```python
def calculator(expression, precision=2):
    allowed = set("0123456789+-*/.() ")
    if not all(c in allowed for c in expression):
        return {"error": True, "message": f"Invalid characters in expression: {expression}"}
    try:
        result = eval(expression, {"__builtins__": {}}, {"math": math})
        return {"result": round(float(result), precision), "expression": expression}
    except Exception as e:
        return {"error": True, "message": str(e)}


WEATHER_DB = {
    "tokyo": {"temp_c": 18, "condition": "cloudy", "humidity": 72, "wind_kph": 14},
    "new york": {"temp_c": 22, "condition": "sunny", "humidity": 45, "wind_kph": 8},
    "london": {"temp_c": 12, "condition": "rainy", "humidity": 88, "wind_kph": 22},
    "san francisco": {"temp_c": 16, "condition": "foggy", "humidity": 80, "wind_kph": 18},
    "sydney": {"temp_c": 25, "condition": "sunny", "humidity": 55, "wind_kph": 10},
}


def get_weather(city, units="celsius"):
    key = city.lower().strip()
    if key not in WEATHER_DB:
        suggestions = [c for c in WEATHER_DB if c.startswith(key[:3])]
        return {
            "error": True,
            "message": f"City '{city}' not found.",
            "suggestions": suggestions,
            "code": "CITY_NOT_FOUND",
        }
    data = WEATHER_DB[key].copy()
    if units == "fahrenheit":
        data["temp_f"] = round(data["temp_c"] * 9 / 5 + 32, 1)
        del data["temp_c"]
    data["city"] = city
    return data


SEARCH_DB = {
    "python function calling": [
        {"title": "OpenAI Function Calling Guide", "url": "https://platform.openai.com/docs/guides/function-calling", "snippet": "Learn how to connect LLMs to external tools."},
        {"title": "Anthropic Tool Use", "url": "https://docs.anthropic.com/en/docs/tool-use", "snippet": "Claude can interact with external tools and APIs."},
    ],
    "MCP protocol": [
        {"title": "Model Context Protocol", "url": "https://modelcontextprotocol.io", "snippet": "An open standard for connecting AI models to data sources."},
    ],
    "weather API": [
        {"title": "OpenWeatherMap API", "url": "https://openweathermap.org/api", "snippet": "Free weather API with current, forecast, and historical data."},
    ],
}


def web_search(query, max_results=3):
    key = query.lower().strip()
    for db_key, results in SEARCH_DB.items():
        if db_key in key or key in db_key:
            return {"query": query, "results": results[:max_results], "total": len(results)}
    return {"query": query, "results": [], "total": 0}


FILE_SYSTEM = {
    "data/config.json": '{"model": "gpt-4o", "temperature": 0.7, "max_tokens": 4096}',
    "data/users.csv": "name,email,role\nAlice,alice@example.com,admin\nBob,bob@example.com,user",
    "README.md": "# My Project\nA tool-use agent built from scratch.",
}


def read_file(path):
    if ".." in path or path.startswith("/"):
        return {"error": True, "message": "Path traversal not allowed.", "code": "FORBIDDEN"}
    if path not in FILE_SYSTEM:
        available = list(FILE_SYSTEM.keys())
        return {"error": True, "message": f"File '{path}' not found.", "available_files": available, "code": "NOT_FOUND"}
    content = FILE_SYSTEM[path]
    return {"path": path, "content": content, "size_bytes": len(content), "lines": content.count("\n") + 1}


def run_code(code, language="python"):
    if language != "python":
        return {"error": True, "message": f"Language '{language}' not supported. Only 'python' is available."}
    try:
        tree = ast.parse(code)
    except SyntaxError as e:
        return {"error": True, "message": f"SyntaxError: {e}", "code": "SYNTAX_ERROR"}
    unsafe_names = {"exec", "eval", "compile", "__import__", "open", "globals", "locals", "vars", "getattr", "setattr", "delattr"}
    for node in ast.walk(tree):
        if isinstance(node, (ast.Import, ast.ImportFrom)):
            return {"error": True, "message": "Forbidden operation: import is not allowed", "code": "SECURITY_VIOLATION"}
        if isinstance(node, ast.Attribute) and node.attr.startswith("__") and node.attr.endswith("__"):
            return {"error": True, "message": "Forbidden operation: dunder attribute access is not allowed", "code": "SECURITY_VIOLATION"}
        if isinstance(node, ast.Name) and node.id in unsafe_names:
            return {"error": True, "message": f"Forbidden operation: {node.id} is not allowed", "code": "SECURITY_VIOLATION"}
    try:
        local_vars = {}
        exec(code, {"__builtins__": {"print": print, "range": range, "len": len, "str": str, "int": int, "float": float, "list": list, "dict": dict, "sum": sum, "min": min, "max": max, "abs": abs, "round": round, "sorted": sorted, "enumerate": enumerate, "zip": zip, "map": map, "filter": filter, "math": math}}, local_vars)
        result = local_vars.get("result", None)
        return {"success": True, "result": result, "variables": {k: str(v) for k, v in local_vars.items() if not k.startswith("_")}}
    except Exception as e:
        return {"error": True, "message": f"{type(e).__name__}: {e}"}
```

Los métodos de codificación de la lista se utilizan para la lectura de textos, por lo que se pierden todas las operaciones que no aparecen en forma escrita específica.`import`语句、双下划线属性访问(por ejemplo, por `__class__`Y `__globals__`链重新触及真实解释器), así como un nombre interno inseguro. Aun así, esto sigue siendo una capa de enseñanza con fil器, no puede ser un verdadero límite de separación. En cualquier proceso, los usuarios que lo rodean pueden encontrar objetos accesibles. El sistema de producción debe funcionar en un proceso independiente o en un contenedor con un código de confianza, como un procesador de despecho, gVisor, Firecracker o un operador de código de administración. Así, incluso en caso de fuga, el atacante primero entrará en un entorno de ejecución desechable, no en su servicio.

### 第 3 步: registrar todas las herramientas)

```python
def register_all_tools():
    register_tool(
        "calculator", "Evaluate a mathematical expression. Supports +, -, *, /, parentheses, and decimals. Returns the numeric result.",
        {"type": "object", "properties": {"expression": {"type": "string", "description": "Math expression, e.g. '(10 + 5) * 3'"}, "precision": {"type": "integer", "description": "Decimal places in result", "default": 2}}, "required": ["expression"]},
        calculator,
    )
    register_tool(
        "get_weather", "Get current weather for a city. Returns temperature, condition, humidity, and wind speed.",
        {"type": "object", "properties": {"city": {"type": "string", "description": "City name, e.g. 'Tokyo' or 'San Francisco'"}, "units": {"type": "string", "enum": ["celsius", "fahrenheit"], "description": "Temperature units, defaults to celsius"}}, "required": ["city"]},
        get_weather,
    )
    register_tool(
        "web_search", "Search the web for information. Returns a list of results with title, URL, and snippet.",
        {"type": "object", "properties": {"query": {"type": "string", "description": "Search query"}, "max_results": {"type": "integer", "description": "Maximum results to return", "default": 3}}, "required": ["query"]},
        web_search,
    )
    register_tool(
        "read_file", "Read the contents of a file. Returns the file content, size, and line count.",
        {"type": "object", "properties": {"path": {"type": "string", "description": "Relative file path, e.g. 'data/config.json'"}}, "required": ["path"]},
        read_file,
    )
    register_tool(
        "run_code", "Run a small Python snippet behind a static-analysis guard and a restricted interpreter. This is a teaching filter, not real isolation. Set a 'result' variable to return output.",
        {"type": "object", "properties": {"code": {"type": "string", "description": "Python code to execute"}, "language": {"type": "string", "enum": ["python"], "description": "Programming language"}}, "required": ["code"]},
        run_code,
    )
```

### 第 4 步:构建函数调用循环(Construir el bucle de llamadas de la función)

Es el motor central. El modelo de diseño decide qué herramienta utilizar, qué herramienta ejecutar, y el resultado.

```python
def simulate_model_decision(user_message, tools, conversation_history):
    msg = user_message.lower()

    if any(word in msg for word in ["weather", "temperature", "forecast"]):
        cities = []
        for city in WEATHER_DB:
            if city in msg:
                cities.append(city)
        if not cities:
            for word in msg.split():
                if word.capitalize() in [c.title() for c in WEATHER_DB]:
                    cities.append(word)
        if not cities:
            cities = ["tokyo"]
        calls = []
        for city in cities:
            calls.append({"name": "get_weather", "arguments": {"city": city.title()}})
        return calls

    if any(word in msg for word in ["calculate", "compute", "math", "what is", "how much"]):
        for token in msg.split():
            if any(c in token for c in "+-*/"):
                return [{"name": "calculator", "arguments": {"expression": token}}]
        if "+" in msg or "-" in msg or "*" in msg or "/" in msg:
            expr = "".join(c for c in msg if c in "0123456789+-*/.() ")
            if expr.strip():
                return [{"name": "calculator", "arguments": {"expression": expr.strip()}}]
        return [{"name": "calculator", "arguments": {"expression": "0"}}]

    if any(word in msg for word in ["search", "find", "look up", "google"]):
        query = msg.replace("search for", "").replace("look up", "").replace("find", "").strip()
        return [{"name": "web_search", "arguments": {"query": query}}]

    if any(word in msg for word in ["read", "file", "open", "cat", "show"]):
        for path in FILE_SYSTEM:
            if path.split("/")[-1].split(".")[0] in msg:
                return [{"name": "read_file", "arguments": {"path": path}}]
        return [{"name": "read_file", "arguments": {"path": "README.md"}}]

    if any(word in msg for word in ["run", "execute", "code", "python"]):
        return [{"name": "run_code", "arguments": {"code": "result = 'Hello from the sandbox!'", "language": "python"}}]

    return []


def execute_tool_call(tool_call):
    name = tool_call["name"]
    args = tool_call["arguments"]

    if name not in TOOL_REGISTRY:
        return {"error": True, "message": f"Unknown tool: {name}", "code": "UNKNOWN_TOOL"}

    tool = TOOL_REGISTRY[name]
    func = tool["function"]
    start = time.time()

    try:
        result = func(**args)
    except TypeError as e:
        result = {"error": True, "message": f"Invalid arguments: {e}"}

    elapsed_ms = round((time.time() - start) * 1000, 2)
    return {"tool": name, "result": result, "execution_time_ms": elapsed_ms}


def run_function_calling_loop(user_message, max_iterations=5):
    conversation = [{"role": "user", "content": user_message}]
    tool_definitions = [t["definition"] for t in TOOL_REGISTRY.values()]
    all_tool_results = []

    for iteration in range(max_iterations):
        tool_calls = simulate_model_decision(user_message, tool_definitions, conversation)

        if not tool_calls:
            break

        results = []
        for call in tool_calls:
            result = execute_tool_call(call)
            results.append(result)

        conversation.append({"role": "assistant", "content": None, "tool_calls": tool_calls})

        for result in results:
            conversation.append({"role": "tool", "content": json.dumps(result["result"]), "tool_name": result["tool"]})

        all_tool_results.extend(results)
        break

    return {"conversation": conversation, "tool_results": all_tool_results, "iterations": iteration + 1 if tool_calls else 0}
```

### 第 5 步:参数校验(Validación del documento)

Construir un equipo de pruebas, en ejecución previa de acuerdo con el esquema JSON 检查工具调用参数。

```python
def validate_tool_arguments(tool_name, arguments):
    if tool_name not in TOOL_REGISTRY:
        return [f"Unknown tool: {tool_name}"]

    schema = TOOL_REGISTRY[tool_name]["definition"]["function"]["parameters"]
    errors = []

    if not isinstance(arguments, dict):
        return [f"Arguments must be an object, got {type(arguments).__name__}"]

    for required_field in schema.get("required", []):
        if required_field not in arguments:
            errors.append(f"Missing required argument: {required_field}")

    properties = schema.get("properties", {})
    for arg_name, arg_value in arguments.items():
        if arg_name not in properties:
            errors.append(f"Unknown argument: {arg_name}")
            continue

        prop_schema = properties[arg_name]
        expected_type = prop_schema.get("type")

        type_checks = {"string": str, "integer": int, "number": (int, float), "boolean": bool, "array": list, "object": dict}
        if expected_type in type_checks:
            if not isinstance(arg_value, type_checks[expected_type]):
                errors.append(f"Argument '{arg_name}': expected {expected_type}, got {type(arg_value).__name__}")

        if "enum" in prop_schema and arg_value not in prop_schema["enum"]:
            errors.append(f"Argument '{arg_name}': '{arg_value}' not in {prop_schema['enum']}")

    return errors
```

### Seis pasos: ejecutar la demostración

```python
def run_demo():
    register_all_tools()

    print("=" * 60)
    print("  Function Calling & Tool Use Demo")
    print("=" * 60)

    print("\n--- Registered Tools ---")
    for name, tool in TOOL_REGISTRY.items():
        desc = tool["definition"]["function"]["description"][:60]
        params = list(tool["definition"]["function"]["parameters"].get("properties", {}).keys())
        print(f"  {name}: {desc}...")
        print(f"    params: {params}")

    print(f"\n--- Argument Validation ---")
    validation_tests = [
        ("get_weather", {"city": "Tokyo"}, "Valid call"),
        ("get_weather", {}, "Missing required arg"),
        ("get_weather", {"city": "Tokyo", "units": "kelvin"}, "Invalid enum value"),
        ("calculator", {"expression": 123}, "Wrong type (int for string)"),
        ("unknown_tool", {"x": 1}, "Unknown tool"),
    ]
    for tool_name, args, label in validation_tests:
        errors = validate_tool_arguments(tool_name, args)
        status = "VALID" if not errors else f"ERRORS: {errors}"
        print(f"  {label}: {status}")

    print(f"\n--- Tool Execution ---")
    direct_tests = [
        {"name": "calculator", "arguments": {"expression": "(10 + 5) * 3 / 2"}},
        {"name": "get_weather", "arguments": {"city": "Tokyo"}},
        {"name": "get_weather", "arguments": {"city": "Mars"}},
        {"name": "web_search", "arguments": {"query": "python function calling"}},
        {"name": "read_file", "arguments": {"path": "data/config.json"}},
        {"name": "read_file", "arguments": {"path": "../etc/passwd"}},
        {"name": "run_code", "arguments": {"code": "result = sum(range(1, 101))"}},
        {"name": "run_code", "arguments": {"code": "import os; os.system('rm -rf /')"}},
    ]
    for call in direct_tests:
        result = execute_tool_call(call)
        print(f"\n  {call['name']}({json.dumps(call['arguments'])})")
        print(f"    -> {json.dumps(result['result'], indent=None)[:100]}")
        print(f"    time: {result['execution_time_ms']}ms")

    print(f"\n--- Full Function Calling Loop ---")
    test_queries = [
        "What's the weather in Tokyo?",
        "Calculate (100 + 250) * 0.15",
        "Search for MCP protocol",
        "Read the config file",
        "Run some Python code",
        "Tell me a joke",
    ]
    for query in test_queries:
        print(f"\n  User: {query}")
        result = run_function_calling_loop(query)
        if result["tool_results"]:
            for tr in result["tool_results"]:
                print(f"    Tool: {tr['tool']} ({tr['execution_time_ms']}ms)")
                print(f"    Result: {json.dumps(tr['result'], indent=None)[:90]}")
        else:
            print(f"    [No tool called -- direct response]")
        print(f"    Iterations: {result['iterations']}")

    print(f"\n--- Parallel Tool Calls ---")
    multi_city_query = "What's the weather in tokyo and london?"
    print(f"  User: {multi_city_query}")
    result = run_function_calling_loop(multi_city_query)
    print(f"  Tool calls made: {len(result['tool_results'])}")
    for tr in result["tool_results"]:
        city = tr["result"].get("city", "unknown")
        temp = tr["result"].get("temp_c", "N/A")
        print(f"    {city}: {temp}C, {tr['result'].get('condition', 'N/A')}")

    print(f"\n--- Security Checks ---")
    security_tests = [
        ("read_file", {"path": "../../etc/passwd"}),
        ("run_code", {"code": "import subprocess; subprocess.run(['ls'])"}),
        ("calculator", {"expression": "__import__('os').system('ls')"}),
    ]
    for tool_name, args in security_tests:
        result = execute_tool_call({"name": tool_name, "arguments": args})
        blocked = result["result"].get("error", False)
        print(f"  {tool_name}({list(args.values())[0][:40]}): {'BLOCKED' if blocked else 'ALLOWED'}")
```

## 实际使用(Use It)

### OpenAI 函数调用(Llamada de la función OpenAI)

```python
# from openai import OpenAI
#
# client = OpenAI()
#
# tools = [{
#     "type": "function",
#     "function": {
#         "name": "get_weather",
#         "description": "Get current weather for a city",
#         "parameters": {
#             "type": "object",
#             "properties": {
#                 "city": {"type": "string"},
#                 "units": {"type": "string", "enum": ["celsius", "fahrenheit"]}
#             },
#             "required": ["city"]
#         }
#     }
# }]
#
# response = client.chat.completions.create(
#     model="gpt-4o",
#     messages=[{"role": "user", "content": "Weather in Tokyo?"}],
#     tools=tools,
#     tool_choice="auto",
# )
#
# tool_call = response.choices[0].message.tool_calls[0]
# args = json.loads(tool_call.function.arguments)
# result = get_weather(**args)
#
# final = client.chat.completions.create(
#     model="gpt-4o",
#     messages=[
#         {"role": "user", "content": "Weather in Tokyo?"},
#         response.choices[0].message,
#         {"role": "tool", "tool_call_id": tool_call.id, "content": json.dumps(result)},
#     ],
# )
# print(final.choices[0].message.content)
```

Abriendo la puerta`response.choices[0].message.tool_calls`返回工具调用── cada vez que se hace una调用`id`, devuelve el resultado cuando debe llevarlo. El modelo utiliza este ID para que el resultado se ajuste al ajuste.

### Antropic 工具使用(Uso de herramientas antropicas)

```python
# import anthropic
#
# client = anthropic.Anthropic()
#
# response = client.messages.create(
#     model="claude-sonnet-5",
#     max_tokens=1024,
#     tools=[{
#         "name": "get_weather",
#         "description": "Get current weather for a city",
#         "input_schema": {
#             "type": "object",
#             "properties": {
#                 "city": {"type": "string"},
#                 "units": {"type": "string", "enum": ["celsius", "fahrenheit"]}
#             },
#             "required": ["city"]
#         }
#     }],
#     messages=[{"role": "user", "content": "Weather in Tokyo?"}],
# )
#
# tool_block = next(b for b in response.content if b.type == "tool_use")
# result = get_weather(**tool_block.input)
#
# final = client.messages.create(
#     model="claude-sonnet-5",
#     max_tokens=1024,
#     tools=[...],
#     messages=[
#         {"role": "user", "content": "Weather in Tokyo?"},
#         {"role": "assistant", "content": response.content},
#         {"role": "user", "content": [{"type": "tool_result", "tool_use_id": tool_block.id, "content": json.dumps(result)}]},
#     ],
# )
```

Antropic 将工具调用作为 `type: "tool_use"`Los resultados de los resultados de los resultados de los resultados de los resultados de los resultados de los resultados de los resultados de los resultados de los resultados de los resultados de los resultados de los resultados de los resultados de los resultados de los resultados de los resultados de los resultados de los resultados de los resultados de los resultados de los resultados de los resultados de los resultados de los resultados de los resultados de los resultados de los resultados de los resultados de los resultados de los resultados de los resultados de los resultados de los resultados de los resultados de los resultados de los resultados de los resultados de los resultados de los resultados de los resultados de los resultados de los resultados de los resultados de los resultados de los resultados de los resultados de los resultados de los resultados de los resultados de los resultados de los resultados de los resultados de los resultados de los resultados de los resultados de los resultados de los resultados de los resultados de los resultados de los resultados de los resultados de los resultados de los resultados de los resultados de los resultados de los resultados de los resultados de los resultados de los resultados de los resultados de los resultados de los resultados de los resultados de los resultados de los resultados de los resultados de los usuarios de los resultados de los resultados de los resultados de los resultados de los resultados de los resultados de los resultados de los resultados de los resultados de los resultados de los resultados de los resultados de los resultados de los resultados de los usuarios de los resultados de los resultados de los resultados de los resultados de los resultados de los resultados de los resultados de los resultados de los resultados de los resultados de los resultados de los resultados de los usuarios de los resultados de los resultados de los resultados de los resultados de los resultados de los resultados de los resultados de los resultados de los resultados de los resultados de los resultados de los usuarios de los resultados de los resultados de los resultados de los resultados de los resultados de los resultados de los resultados de los resultados de los resultados de los usuarios de los resultados de los resultados de los resultados de los resultados de los resultados de los resultados de los resultados de los resultados de los resultados de los resultados de los resultados de los resultados de los resultados de los resultados de los resultados de los resultados de la la la la la la la la la actualización de la actualización de la actualización de la actualización de la actualización de la actualización de la actualización de la actualización de la actualización de la actualización de la actualización de la actualización de la actualización de la actualización de la actualización de la actualización de la actualización de la actuali`type: "tool_result"`❖ Nota clave: Antropico `input_schema`定义工具参数,OpenAI Used `parameters`¿Qué es eso?

### MCP 集成(Integración de MCP)

```python
# MCP servers expose tools over a standardized protocol.
# Any MCP-compatible client can discover and call these tools.
#
# Example: connecting to a Postgres MCP server
#
# from mcp import ClientSession, StdioServerParameters
# from mcp.client.stdio import stdio_client
#
# server_params = StdioServerParameters(
#     command="npx",
#     args=["-y", "@modelcontextprotocol/server-postgres", "postgresql://localhost/mydb"],
# )
#
# async with stdio_client(server_params) as (read, write):
#     async with ClientSession(read, write) as session:
#         await session.initialize()
#         tools = await session.list_tools()
#         result = await session.call_tool("query", {"sql": "SELECT count(*) FROM users"})
```

MCP implementará herramientas y utilizar herramientas   Postgres  servidor entender SQL, GitHub  servidor entender API。 el cuerpo inteligente sólo necesita encontrar y modificar herramientas, no necesita para cada tipo de código de redacción integrado del proveedor.

## 交付产物(Envío)

本课产 出  `outputs/prompt-tool-designer.md`, una herramienta de diseño define un formulario de sugerencias de uso repetible.

También se producirá`outputs/skill-function-calling-patterns.md`, para la producción de funciones ambientales, para la utilización de un marco de decisión para la realización, que abarca el diseño de herramientas, el tratamiento de errores, la seguridad y el modelo específico del proveedor.

## 练习(Ejercicios)

1. **添加第 6 个工具：数据库查询。**Utilize内存表实现模拟 SQL 工具──工具接受表名及过条件,而不是 SQL 原始──校验表是否在允许列表中,并将过操作符限制为`=`¿Qué es esto?`>`¿Qué es esto?`<`¿Qué es esto?`>=`¿Qué es esto?`<=`◊ en JSON 返回匹配行──

2. **实现带错误反馈的重试。**工具调用失败 (如找不到城市) Cuando se encuentre en la ciudad, se debe dar información errónea a la función de decisión del modelo, para que se corrija el número de veces que se vuelven a utilizar, se debe realizar el seguimiento de cada una de las veces que se vuelven a utilizar.

3. **构建多步骤智能体。** Algunas consultas necesitan un instrumento de conexión调用:读取配置文件,告诉我配置了什么模型,再搜索该模型的价格──实现一个循环,直到 el modelo juzgar no necesita más herramientas, cada paso de decisión se transmite a los resultados acumulados──最多代 10次, prevenir un ciclo ilimitado──

4. **测量工具选择准确率。**Crear 30 带预期工具名的测试查询, todas las funciones de ejecución de la decisión, la proporción de la medición seleccionar los instrumentos correctamente―fármate las preguntas de los instrumentos más fáciles de mezclar―

5. **实现工具调用缓存。**En 60 segundos, cuando se utiliza el mismo instrumento con el mismo parámetro, regresa el resultado de la caché, no se vuelve a ejecutar.`(tool_name, frozenset(args.items()))`Por ejemplo, el número de personas que han recibido una solicitud de información en el sitio web de la empresa es de aproximadamente 20 personas.

## 关键术语(Términos clave)

| 术语 | 常见说法 | 实际含义 |
|------|----------------|----------------------|
| 函数调用（Function calling） | “工具使用” | 模型输出结构化 JSON，描述以特定参数调用的函数；执行者是代码，而非模型 |
| 工具定义（Tool definition） | “函数模式” | 描述工具名称、用途、参数及类型的 JSON Schema 对象；模型据此决定何时以及如何使用工具 |
| 工具选择（Tool choice） | “调用模式” | 控制模型必须调用工具（required）、可以调用工具（auto）或必须调用指定工具（named） |
| 并行调用（Parallel calling） | “多工具” | 模型单轮输出多个工具调用，减少往返；GPT-4o 和 Claude 均支持 |
| 工具结果（Tool result） | “函数输出” | 执行工具得到的返回值，以消息回传模型，使其使用真实数据回答 |
| 参数校验（Argument validation） | “输入检查” | 执行工具前，验证模型生成的参数符合预期类型、范围和约束 |
| 模型上下文协议（MCP） | “工具协议” | Anthropic 的开放标准，通过服务器暴露工具，供任何兼容客户端发现并调用 |
| 智能体循环（Agent loop） | “ReAct 循环” | 模型决定工具、代码执行工具、结果反馈的迭代循环，直到模型拥有足够信息作答 |
| 工具投毒（Tool poisoning） | “经工具进行提示词注入” | 工具结果包含操纵模型行为指令的攻击；应清理所有工具输出 |
| 速率限制（Rate limiting） | “调用预算” | 设置每段对话工具调用上限，防止无限循环和 API 成本失控 |

## 延伸阅读(Lea más)

- [OpenAI 函数调用指南](https://platform.openai.com/docs/guides/function-calling)GPT-4o  Referencia de autoridad para el uso de herramientas, incluida la utilización y la utilización de la información, la utilización obligatoria y los parámetros estructurales
- [Anthropic 工具使用指南](https://docs.anthropic.com/en/docs/tool-use)El uso de herramientas de Claude para implementar, abarca la configuración de los instrumentos de respuesta y de la elección de los instrumentos.
- [模型上下文协议规范](https://modelcontextprotocol.io)Las aplicaciones de la IA se aplican a las normas de apertura de las operaciones de la IA, mediante la adopción de la arquitectura de servidores/clientes.
- [Schick 等，2023，《Toolformer：语言模型可以自学使用工具（Toolformer: Language Models Can Teach Themselves to Use Tools）》](https://arxiv.org/abs/2302.04761)El modelo de formación de lenguaje determina cuándo y cómo utilizar las herramientas externas.
- [Patil 等，2023，《Gorilla：连接海量 API 的大语言模型（Gorilla: Large Language Model Connected with Massive APIs）》](https://arxiv.org/abs/2305.15334)En las API de 1.645 se utiliza la palabra "micro调大语言模型" y se reduce la sensación de que la palabra "micro调大语言模型" se utiliza en una pequeña cantidad de API.
- [Berkeley 函数调用排行榜](https://gorilla.cs.berkeley.edu/leaderboard.html):实时比较 GPT-4o、Claude、Gemini 及开放模型函数调用准确率的基准──
- [Yao 等，《ReAct：协同语言模型中的推理与行动（ReAct: Synergizing Reasoning and Acting in Language Models）》（ICLR 2023）](https://arxiv.org/abs/2210.03629)El ciclo de pensamiento, acción y observación, que rodea cada instrumento, se utiliza en el ciclo de inteligencia exterior; la etapa 14 se continuará en el ciclo de clases.
- [Anthropic：构建有效智能体（Building effective agents，2024 年 12 月）](https://www.anthropic.com/research/building-effective-agents)Por un solo instrumento se usan cinco tipos de combinación de los idiomas originales:
