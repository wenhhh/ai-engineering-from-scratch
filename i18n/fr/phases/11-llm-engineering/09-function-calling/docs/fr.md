# 函数调用与工具使用(Fonction Appelez et utilisez les outils)

> Les modèles de langage ne peuvent pas effectuer aucune opération réelle. Ils génèrent du texte, c'est tout leur pouvoir. Ils ne peuvent pas consulter le temps, consulter la base de données, envoyer des courriels, utiliser des codes ou lire des fichiers.

**Type:** Build
**Languages:** Python
**Prerequisites:** 阶段 11 第 03 课（结构化输出）
**Time:** 约 75 分钟
**相关内容（Related）：**阶段 11 · 14(模型上下文协议): lorsque les outils doivent être partagés entre les hôtes, de la fonction interne à la fonction interne à la fonction interne à la fonction interne à la MCP.

## Objectifs d'apprentissage)

- 实现函数调用循环: définir un outil mode、解析模型的工具调用 JSON、执行函数并返回结果──
- 设计描述清晰、参数类型明确的工具模式,让模型可靠调用──
- Construire plusieurs cycles intelligents, en lien avec plusieurs fonctions modifiées pour répondre à des requêtes complexes.
- 处理函数调用边界情况:并行工具调用、错误传播及防止无限工具循环──

## 问题(Le problème)

Vous avez construit un chat machine.

模型回答:我无法访问实时天气数据, mais selon la saison,东京 pourrait être à environ 15 °C......

C'est le phénomène de l'extérieur. Le modèle ne sait pas le temps, et ne le saura jamais par lui-même.

Une réponse exacte nécessite la modification de l'API OpenWeatherMap, pour obtenir la température actuelle et retourner à la vraie numéros.

Ceci est une fonction de modification (appel de fonction) ⋅ modèle de sortie structurée JSON, description de modification de quelle fonction ⋅ utilisation de quels paramètres ⋅ application de fonction d'exécution, ⋅ résultat de mise en dialogue, ⋅ modèle d'utilisation de résultat de génération de réponse finale ⋅

 sans fonction de modification, le modèle de langage est un livre de science; avec lui, le modèle peut devenir un intelligent.

## 概念(Le concept)

### 函数调用循环(La fonction appelant la boucle)

Chaque utilisation de l'outil interagit en suivant le même cycle de 5 étapes.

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

La première étape est la suivante: la première étape est la suivante: la première étape est la suivante: la deuxième étape est la suivante: la deuxième étape est la suivante: la troisième étape est la suivante: la troisième étape est la suivante: la troisième étape est la suivante: la troisième étape est la suivante: la troisième étape est la suivante: la troisième étape est la suivante: la troisième étape est la suivante: la troisième étape est la suivante: la troisième étape est la suivante: la troisième étape est la suivante: la troisième étape est la suivante: la troisième étape est la suivante: la troisième étape est la suivante: la troisième étape est la suivante: la troisième étape est la suivante: la troisième étape est la suivante: la troisième étape est la suivante: la troisième étape est la suivante: la troisième étape est la suivante: la suivante: la suivante: la suivante: la suivante: la suivante: la suivante: la suivante: la suivante: la suivante: la suivante: la suivante: la suivante: la suivante: la suivante: la suivante: la suivante: la suivante: la suivante:

Le modèle ne fait pas l'opération réelle, il décide seulement de quoi utiliser.

### 工具定义: JSON Schema 契约(Definitions d'outils: Le contrat de schéma JSON)

Chaque outil est défini par un schéma JSON, indiquant à la fonction modèle ce qu'elle doit faire, accepter quels paramètres et quel type de paramètres doivent être.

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

`description`字段至关重要──模型阅读它来判断何时以及如何使用工具──获取天气这样的模糊描述,工具选择效果不如获取城市当前天气,回归摄氏度温度和天气状况──描述本身就是用于工具选择的提示词──

### 提供商比较(Compariation des fournisseurs)

Les principaux fournisseurs de support utilisent des fonctions, mais les interfaces API sont différentes.

| 提供商 | API 参数 | 工具调用格式 | 并行调用 | 强制调用 |
|----------|--------------|-----------------|---------------|----------------|
| OpenAI（GPT-5、o4） | `tools` | `tool_calls[].function` | 是（每轮多个） | `tool_choice="required"` |
| Anthropic（Claude 4.6/4.7） | `tools` | `content[].type="tool_use"` | 是（多个内容块） | `tool_choice={"type":"any"}` |
| Google（Gemini 3） | `function_declarations` | `functionCall` | 是 | `function_calling_config` |
| 开放权重（Llama 4、Qwen3、DeepSeek-V3） | Llama 4 原生 `tools`；其他使用 Hermes 或 ChatML | 混合 | 取决于模型 | 基于提示词，或使用支持的 `tool_choice` |

En 2026, trois fournisseurs de sources fermées ont tendance à offrir des modèles de schéma JSON presque identiques.`tools`字段──開放权重微调模型仍存在差异,第三方微调最常用 Hermes 格式(NousResearch)──跨宿主共享工具时,优先选择 MCP(阶段 11 · 14)

### 工具选择:自动、必选与指定(Le choix de l'outil: automatique, requis, spécifique)

Vous pouvez contrôler le modèle quand utiliser l'outil.

**自动（Auto）**(默认): le modèle décide lui-même de l'utiliser ou de l'utiliser directement.

**必选（Required）**Le modèle doit au moins utiliser un outil.

**指定函数（Specific function）**: modèle de force pour utiliser une fonction spécifique`tool_choice={"type":"function", "function": {"name": "get_weather"}}`Garantie que, quel que soit le contenu de la requête, vous utilisez les outils météorologiques.

### 并行函数调用(appel de fonction parallèle)

GPT-4o 和 Claude 能在一轮中调调多函数──用户问:东京和纽约天气如何?模型会同时输出两个调用工具:

```json
[
  {"name": "get_weather", "arguments": {"city": "Tokyo"}},
  {"name": "get_weather", "arguments": {"city": "New York"}}
]
```

代码执行两调用 (最好并发执行), retourner deux résultats,模型再综合一条回复―― ceci va faire passer le nombre de fois de retour de 2 fois à 1 fois―― pour chaque requête il faut utiliser 5 à 10 fois des outils intelligents,并行调用可降低60 à 80% 延迟――

### 结构化输出与函数调用(Exit structuré par rapport à appel de fonction)

Le troisième cours introduit la structure des sorties.

**结构化输出（Structured outputs）**Le modèle est un modèle obligatoire selon une structure spécifique générant des données, le produit étant le produit final.`{name, price, in_stock}`Il y a une autre.

**函数调用（Function calling）**Le modèle déclare exécuter un projet d'opération, le produit est simplement un moyen de l'étape.`get_weather(city="Tokyo")`, le modèle est l'opération de demande, et non la production de la réponse finale.

需要数据提取时使用结构化输出;需要模型与外部系统交互时使用函数调用.

### Sécurité: les règles non négociables)

函数调用是能赋予大语言模型的最危险能力──模型决定执行什么:工具集中如果有数据库查询,模型就会构建查询;如果有 shell 命令,模型就会编写命令──

**规则 1：绝不把模型生成的 SQL 直接传给数据库。**模型能够而且会生成 DROP TABLE、UNION 注入或返回所有的查询──始终参数化、始终校验、始终使用操作允许列表──

**规则 2：为函数设置允许列表。**模型只能调用你显式定义的函数──绝不构建通用按名称执行任意函数工具──若有50 内部函数,只暴露用户需要的5 个──

**规则 3：校验参数。**模型可能传入城市名 `"; DROP TABLE users; --"` Exécution, selon le type prévu, la portée et le format de chaque paramètre.

**规则 4：清理工具结果。**工具若返回敏感数据(API 密钥、个人身份信息 PII、内部错误),应在回传模型前过──模型会在回复中逐字包含工具结果──

**规则 5：限制工具调用频率。**Le modèle dans le cycle peut être utilisé à des centaines de fois.

### 错误处理(Maniflement des erreurs)

工具会失败, API会超时,数据库会机,文件可能不存在――模型需要知道工具何时失败以及为什么失败――

Éléments structurés et non-erreurs de retour:

```json
{
  "error": true,
  "message": "City 'Toky' not found. Did you mean 'Tokyo'?",
  "code": "CITY_NOT_FOUND"
}
```

模型阅读错误后调整参数并重试――模型擅长依据结构化错误信息自我纠正,但不擅长从空响应或出点问题

### MCP:模型上下文协议 (Mode de protocole de contexte)

MCP est un standard ouvert d'utilisation des outils interopérés. Il fournit un protocole général, plutôt que de permettre à chaque application de définir elle-même les outils: MCP  serveur fournit des outils, MCP  clientèle (comme Claude Code、Cursor ou votre application) utilise des outils.

Un serveur MCP peut être utilisé pour accéder à n'importe quel entrepôt de données.

MCP est utilisé pour les fonctions, comme HTTP est utilisé pour le réseau.

```figure
mx-tool-call-loop
```

## 动手构建(Cachez-le)

### 第 1 步: définir les outils (Definir le registre des outils)

构建保存工具定义及实现的注册表──每个工具包含 JSON Schema 定义(模型看的内容) 和 Python 函数(代码执行的内容)──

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

### 第 2 步: mettre en œuvre 5 个工具 (appliquer 5 outils)

Construire un calculateur, une enquête météo, une recherche de pages, un analyste, un lecteur de fichiers et un opérateur de code.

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

Il est donc possible de supprimer les codes en les lisant dans le texte, et de les supprimer à l'aide de la structure de la structure.`import`语句、双下划线 attribut visite `__class__`et `__globals__`链重新触及真实解释器), ainsi que le nom de l'incarnation non sécurisé. Même si, il ne s'agit que d'un seul outil de formation, il ne peut pas être utilisé comme un véritable isolement. Dans tout processus, les utilisateurs peuvent toujours trouver des objets accessibles. Le système de production doit fonctionner dans un processus ou un contenant indépendant avec des codes incroyables, tels que des codes de décharge, des codes de décharge, des codes de mise à feu ou des codes de gestion. Ainsi, même si une évasion survient, l'attaquant entre d'abord dans un environnement d'exécution abandonné, et non dans votre service.

### 第 3 步:注册所有工具(Registrez tous les outils)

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

### 第 4 步: Construire une fonction pour utiliser le cycle de création de la fonction appelant la boucle)

C'est le moteur central. Il décide de quel outil utiliser, d'exécuter ou de reproduire le résultat.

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

### 第 5 步:参数校验(Validation du document)

Construire un éprouveur, en fonction du schéma JSON 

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

### 第 6 步:运行演示(Run la démo)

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

### OpenAI 函数调用(Appel à la fonction OpenAI)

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

Ouvrir à travers`response.choices[0].message.tool_calls`返回工具调用── chaque fois que vous faites une réaction, il y en a une `id`, retourner le résultat doit être apporté. Le modèle utilisant ce ID va donner le résultat avec le couplage du couplage.

### Utilisation de l'outilantantanthropique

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

L'anthropique va être utilisé comme un outil`type: "tool_use"`Les résultats de l'outil sont insérés dans les messages utilisateur, type:`type: "tool_result"` Attention à la différence entre les utilisateurs`input_schema`定义工具参数,OpenAI utilisé `parameters`Il y a une autre.

### MCP 集成(Integration du MCP)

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

MCP va mettre en œuvre des outils et utiliser des outils    Postgres  serveur comprendre SQL, GitHub  serveur comprendre API。 les smart body doivent seulement trouver et modifier des outils, pas besoin pour chaque fournisseur de code spécial de rédaction intégré。

## 交付产物(Envoyez-le)

本课产 出 `outputs/prompt-tool-designer.md`, un outil de conception définit une description de ce qu'il doit faire, il génère une description, un type et une définition complète du schéma JSON.

Il y aura aussi des produits.`outputs/skill-function-calling-patterns.md`, pour la production de fonctions environnementales, le cadre de décision de réalisation, couvrant la conception d'outils, le traitement de fausses informations, la sécurité et les modes spécifiques du fournisseur.

## 练习(Les exercices)

1. **添加第 6 个工具：数据库查询。**Utilisation de l'étiquette de l'établissement de données SQL 工具──工具接受表名及过条件,而非原始 SQL──校验表是否在允许列表中,并将过操作符限制为`=`- Je suis là.`>`- Je suis là.`<`- Je suis là.`>=`- Je suis là.`<=`◊ en JSON 返回匹配行──

2. **实现带错误反馈的重试。**工具调用失败 (如找不到城市) lorsque, mettre l'erreur de l'information dans la fonction de décision du modèle, la faire corriger les paramètres.

3. **构建多步骤智能体。** Certains requêtes nécessitent un outil de communication  Lire le fichier de configuration, me dire quel modèle a été configuré, re- rechercher le prix du modèle  réaliser un cycle, jusqu'à ce que le modèle ne soit plus jugé par des outils, chaque décision étant transmise dans les résultats cumulés

4. **测量工具选择准确率。** Créer 30 带预期工具名的测试查询,全部运行决策函数,测量选择正确工具的比例―― trouver les plus faciles à mélanger 工具的查询――

5. **实现工具调用缓存。**En 60 secondes, le même paramètre est utilisé pour le même outil, retournez le résultat de la mise en cache, non réécrit.`(tool_name, frozenset(args.items()))`Pour le plus grand des mots, la mesure contient 20 fois la demande de la résolution de la conversation.

## 关键术语(Conditions clés)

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

## 延伸阅读(Profondir la lecture)

- [OpenAI 函数调用指南](https://platform.openai.com/docs/guides/function-calling):GPT-4o  référence au pouvoir d'utilisation des outils, y compris les paramètres de mise en œuvre, de mise en œuvre et de structuration
- [Anthropic 工具使用指南](https://docs.anthropic.com/en/docs/tool-use)L'utilisation des outils de Claude pour réaliser, couvrant les inputs, les schéma, les réponses et les options de l'outil.
- [模型上下文协议规范](https://modelcontextprotocol.io): à travers l'IA  application tools interoperation des normes ouvertes, l'adoption de serveur / clientèle architecture
- [Schick 等，2023，《Toolformer：语言模型可以自学使用工具（Toolformer: Language Models Can Teach Themselves to Use Tools）》](https://arxiv.org/abs/2302.04761)Le modèle de formation des langues décide quand et comment utiliser des outils externes.
- [Patil 等，2023，《Gorilla：连接海量 API 的大语言模型（Gorilla: Large Language Model Connected with Massive APIs）》](https://arxiv.org/abs/2305.15334)Le modèle de langage est utilisé dans 1 645 API.
- [Berkeley 函数调用排行榜](https://gorilla.cs.berkeley.edu/leaderboard.html):实时比较 GPT-4o、Claude、Gemini 及开放模型函数调用准确率的基准──
- [Yao 等，《ReAct：协同语言模型中的推理与行动（ReAct: Synergizing Reasoning and Acting in Language Models）》（ICLR 2023）](https://arxiv.org/abs/2210.03629)Le cycle de pensée, de l'action, de l'observation, entouré de chaque cycle de l'extérieur de l'outil utilisé;
- [Anthropic：构建有效智能体（Building effective agents，2024 年 12 月）](https://www.anthropic.com/research/building-effective-agents)Il s'agit de cinq modèles de composition utilisés par un seul outil:
