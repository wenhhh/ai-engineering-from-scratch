# 结构化输出: JSON、模式验证与约束解码(Fuentes estructuradas: JSON, Validación de esquema, decodificación restringida)

> LLM  regresar a la cadena, aplicación necesita JSON. Esta diferencia ha provocado el colapso del sistema de producción, más que cualquier modelo de hallazgo.

**Type:** Build
**Languages:** Python
**Prerequisites:** 阶段 10，第 01-05 课（从零构建大语言模型，LLMs from Scratch）
**Time:** ~90 分钟
**相关课程（Related）:**阶段 5 · 20( estructurada输出与约束解码,Structured Outputs & Constrained Decoding)介绍解码器层面的理论(FSM/CFG 逻辑值处理器、概要、XGrammar)`response_format`、Antropic 工具使用、Instructor) ── Si quieres entender lo que ocurre bajo la API, por favor, primero lea el paso 5 · 20──

## 学习目标 (Objetivos de aprendizaje)

- Utiliza OpenAI y API Antropico parámetros para implementar JSON 模式和模式约束输出
- 构建 Pydantic 验证层, rechazar formato error de LLM 输出,并反错误后重试
- 解释约束解码(Codificación restringida) Cómo en la palabra de nivel obligado generar JSON válido, y no necesita después de procesamiento
- 设计稳健的抽取提示词, se convertirá de forma fiable en texto no estructurado en estructuras de datos de tipo con

## 问题(El problema)

Usted exige LLM: de este artículo 中提取产品名称、价格和供应状态.

```
产品是 Sony WH-1000XM5 耳机，价格为 $348.00，目前有货。
```

Esta respuesta es totalmente correcta, pero no es útil para la aplicación.`{"product": "Sony WH-1000XM5", "price": 348.00, "in_stock": true}`◊ necesitas un objeto JSON con un tipo y un valor específicos de clave, en lugar de una frase.

El esquema simple es añadir JSON en el mensaje de la palabra con respuesta JSON ──90% de tiempo válido; en el 10% restante, el modelo va a poner JSON en el marco de la marca de código, añadir                                                                                                                                                                                                                                     

Esto no es un problema de ingeniería de palabras, sino un problema de decodificación. El modelo genera palabras de izquierda a derecha, en cada posición, de 100K + 个候选词表中选择最可能的下一个词元. En cualquier posición determinada, la mayoría de los candidatos generarán JSON ineficaz.`{"price":`, , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , ,`null`¿Qué es esto?`true`¿Qué es esto?`false`O negativo, todo el resto de contenido se producirá sin efecto JSON. Sin restricción, el modelo puede seleccionar un significado en inglés completamente razonable, pero en el lenguaje completamente erróneo.

## 概念(El concepto)

### 结构化输出层级(El espectro estructurado de salida)

 Control estructurado de la producción tiene cuatro niveles, la fiabilidad mejora gradualmente.

```mermaid
graph LR
    subgraph Spectrum["结构化输出层级（Structured Output Spectrum）"]
        direction LR
        A["基于提示词（Prompt-based）\n‘返回 JSON’\n约 90% 有效"] --> B["JSON 模式（JSON Mode）\n保证 JSON 有效\n不保证符合模式"]
        B --> C["模式约束模式（Schema Mode）\nJSON + 匹配模式\n保证符合要求"]
        C --> D["约束解码（Constrained Decoding）\n词元级强制约束\n100% 合规"]
    end

    style A fill:#1a1a2e,stroke:#ff6b6b,color:#fff
    style B fill:#1a1a2e,stroke:#ffa500,color:#fff
    style C fill:#1a1a2e,stroke:#51cf66,color:#fff
    style D fill:#1a1a2e,stroke:#0f3460,color:#fff
```

**基于提示词（Prompt-based）**(Utilando válido JSON 回答): no hay mecanismo obligatorio. El modelo se sigue normalmente, pero a veces no.

**JSON 模式（JSON mode）**:API保证输出为有效 JSON。OpenAI de `response_format: { type: "json_object" }`Puede activarse este modo.

**模式约束模式（Schema mode）**API 接收 JSON Schema,并保证输出与匹配──2026 年, todos los principales proveedores están en línea `response_format: { type: "json_schema", json_schema: {...} }`(también se puede adoptar `tool_choice="required"`)、Antropic Uso `input_schema`                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                             `response_schema`¿ Qué es eso ?`response_mime_type: "application/json"`◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊  ◊  ◊      ◊                                                                                                                                                                                                                                         

**约束解码（Constrained decoding）**En el proceso de generación, en cada posición de un palabra, el descifrador bloquea todas las palabras que salen sin efecto. Si el modelo requiere números, y el modelo está a punto de salir con letras, entonces la probabilidad de esa palabra se establece en cero. El modelo sólo puede generar palabras que salen de forma efectiva.

### JSON Schema:契约语言(JSON Schema: El lenguaje del contrato)

JSON Schema Usado para decir el modelo (o la prueba de nivel) de salida debe tener una estructura. Todos los sistemas de salida estructurados principales lo utilizan.

```json
{
  "type": "object",
  "properties": {
    "product": { "type": "string" },
    "price": { "type": "number", "minimum": 0 },
    "in_stock": { "type": "boolean" },
    "categories": {
      "type": "array",
      "items": { "type": "string" }
    }
  },
  "required": ["product", "price", "in_stock"]
}
```

El modo de reglamentación: la salida debe ser un objeto, contiene un símbolo.`product`、非负数 `price`≈Bol valor `in_stock`, así como un número de caracteres seleccionables `categories`Cualquier salida que no coincida será rechazada.

模式能处理复杂情况:嵌套对象、具有指定元素类型的数组、枚举(将字符串限制为特定值) 模式匹配(对字符串应用正则表达式) y组合器(用于多态输出oneOf、任何Of、allOf) ⋅

### Pidantic 模式(El patrón pidantico)

En Python, no se necesita escribir JSON Schema. Definir un modelo Pydantic, que se producirá para usted.

```python
from pydantic import BaseModel

class Product(BaseModel):
    product: str
    price: float
    in_stock: bool
    categories: list[str] = []
```

Esto generará el mismo esquema JSON que arriba. Instructor 库(y OpenAI SDK) recibirá directamente Pydantic 模型:传入模型类, obtendrá ejemplos de experiencia experimentada.

### 函数调用与工具使用 (Función llamada / Uso de herramientas)

Es otra forma de interfaz de la misma cuestión. Usted no requiere que el modelo genere directamente JSON, sino que define con un tipo de herramienta de parámetros  (función)  (Modelo de salida )  (FUNCIÓN)  (FUNCIÓN)  (FUNCIÓN) )  (FUNCIÓN)  (FUNCIÓN) )  (FUNCIÓN)  (FUNCIÓN)  (FUNCIÓN)  (FUNCIÓN)  (FUNCIÓN)  (FUNCIÓN)  (FUNCIÓN)  (FUNCIÓN)  (FUNCIÓN)  (FUNCIÓN)  (FUNCIÓN)  (FUNCIÓN)  (FUNCIÓN)  (FUNCIÓN)  (FUNCIÓN)  (FUNCIÓN)  (FUNCIÓN)  (FUNCIÓN)  (FUNCIÓN) )  (FUNCIÓN)  (FUNCIÓN) )  (FUNCIÓN)  (FUNCIÓN)  (FUNCIÓN) )  (FUNCIÓN)  (FUNCIÓN) )  (FUNCIÓN)  (FUNCIÓN) )  (FUNCIÓN)

```mermaid
graph TD
    subgraph ToolUse["工具使用流程（Tool Use Flow）"]
        U["用户：从评论文本中\n提取产品信息"] --> M["模型处理输入"]
        M --> TC["工具调用：\nextract_product(\n  product='Sony WH-1000XM5',\n  price=348.00,\n  in_stock=true\n)"]
        TC --> V["对照函数模式\n进行验证"]
        V --> R["结构化结果：\n{product, price, in_stock}"]
    end

    style U fill:#1a1a2e,stroke:#0f3460,color:#fff
    style TC fill:#1a1a2e,stroke:#e94560,color:#fff
    style V fill:#1a1a2e,stroke:#ffa500,color:#fff
    style R fill:#1a1a2e,stroke:#51cf66,color:#fff
```

Cuando el modelo necesita elegir cuál función utilizar, no sólo llenar los parámetros, priorizar el uso de herramientas. Si hay 10 diferentes modelos de extracción, y el modelo debe basarse en una de las opciones de entrada, la herramienta puede proporcionar al mismo tiempo la opción de modelo y la salida estructurada.

### 常见失败模式(Modos comunes de fracaso)

Incluso el modo de ejecución obligatoria, la producción estructurada puede fracasar de manera poco perceptible.

**幻觉值（Hallucinated values）**El texto dice: $348, el modelo se genera.`{"price": 299.99}` Modelo de prueba no puede encontrar este problema: tipo correcto, valor erróneo.

**枚举混淆（Enum confusion）**: 你将字段限制为 `["in_stock", "out_of_stock", "preorder"]`, el modelo está en el extranjero .`"available"`◊语义正确, pero no permitido dentro del conjunto.

**嵌套对象深度（Nested object depth）**Cada vez que se incrementa una capa de la configuración, se puede perder más de un modelo en la estructura de la localización.

**数组长度（Array length）**El modelo puede generar demasiados o demasiados elementos de un número.`minItems`Y `maxItems`Pero no todos los proveedores se ejecutarán en la resolución de la contratación obligatoria.

**可选字段遗漏（Optional field omission）**El modelo se ha omitido técnicamente, pero es importante para el uso de escenarios. Incluso si los datos están ausentes, también debe ser establecido en el modelo como obligatorio, el modelo obligatorio se genera claramente.`null`¿Qué es eso?

```figure
mx-schema-funnel
```

## 动手实现(Construirlo)

### 第 1 步: JSON Schema 验证器(Pase 1: Validador de esquema JSON)

Desde el testador de construcción, comprobar si Python se ajusta al esquema JSON.

```python
import json

def validate_schema(data, schema):
    errors = []
    _validate(data, schema, "", errors)
    return errors

def _validate(data, schema, path, errors):
    schema_type = schema.get("type")

    if schema_type == "object":
        if not isinstance(data, dict):
            errors.append(f"{path}: expected object, got {type(data).__name__}")
            return
        for key in schema.get("required", []):
            if key not in data:
                errors.append(f"{path}.{key}: required field missing")
        properties = schema.get("properties", {})
        for key, value in data.items():
            if key in properties:
                _validate(value, properties[key], f"{path}.{key}", errors)

    elif schema_type == "array":
        if not isinstance(data, list):
            errors.append(f"{path}: expected array, got {type(data).__name__}")
            return
        min_items = schema.get("minItems", 0)
        max_items = schema.get("maxItems", float("inf"))
        if len(data) < min_items:
            errors.append(f"{path}: array has {len(data)} items, minimum is {min_items}")
        if len(data) > max_items:
            errors.append(f"{path}: array has {len(data)} items, maximum is {max_items}")
        items_schema = schema.get("items", {})
        for i, item in enumerate(data):
            _validate(item, items_schema, f"{path}[{i}]", errors)

    elif schema_type == "string":
        if not isinstance(data, str):
            errors.append(f"{path}: expected string, got {type(data).__name__}")
            return
        enum_values = schema.get("enum")
        if enum_values and data not in enum_values:
            errors.append(f"{path}: '{data}' not in allowed values {enum_values}")

    elif schema_type == "number":
        if not isinstance(data, (int, float)):
            errors.append(f"{path}: expected number, got {type(data).__name__}")
            return
        minimum = schema.get("minimum")
        maximum = schema.get("maximum")
        if minimum is not None and data < minimum:
            errors.append(f"{path}: {data} is less than minimum {minimum}")
        if maximum is not None and data > maximum:
            errors.append(f"{path}: {data} is greater than maximum {maximum}")

    elif schema_type == "boolean":
        if not isinstance(data, bool):
            errors.append(f"{path}: expected boolean, got {type(data).__name__}")

    elif schema_type == "integer":
        if not isinstance(data, int) or isinstance(data, bool):
            errors.append(f"{path}: expected integer, got {type(data).__name__}")
```

### 第 2 步:Pydantic 风格的模型转模式(Pase 2: Modelo de estilo pidantico a esquema)

构建最小的类到模式转换器──定义Python 类,并自动生成其JSON Schema──

```python
class SchemaField:
    def __init__(self, field_type, required=True, default=None, enum=None, minimum=None, maximum=None):
        self.field_type = field_type
        self.required = required
        self.default = default
        self.enum = enum
        self.minimum = minimum
        self.maximum = maximum

def python_type_to_schema(field):
    type_map = {
        str: "string",
        int: "integer",
        float: "number",
        bool: "boolean",
    }

    schema = {}

    if field.field_type in type_map:
        schema["type"] = type_map[field.field_type]
    elif field.field_type == list:
        schema["type"] = "array"
        schema["items"] = {"type": "string"}
    elif isinstance(field.field_type, dict):
        schema = field.field_type

    if field.enum:
        schema["enum"] = field.enum
    if field.minimum is not None:
        schema["minimum"] = field.minimum
    if field.maximum is not None:
        schema["maximum"] = field.maximum

    return schema

def model_to_schema(name, fields):
    properties = {}
    required = []

    for field_name, field in fields.items():
        properties[field_name] = python_type_to_schema(field)
        if field.required:
            required.append(field_name)

    return {
        "type": "object",
        "properties": properties,
        "required": required,
    }
```

### Paso 3: Filtro de fichas restringidas)

模拟约束解码──给定部分 JSON 字符串和模式, determinar qué palabras en su posición actual son válidas──

```python
def next_valid_tokens(partial_json, schema):
    stripped = partial_json.strip()

    if not stripped:
        return ["{"]

    try:
        json.loads(stripped)
        return ["<EOS>"]
    except json.JSONDecodeError:
        pass

    last_char = stripped[-1] if stripped else ""

    if last_char == "{":
        return ['"', "}"]
    elif last_char == '"':
        if stripped.endswith('":'):
            return ['"', "0-9", "true", "false", "null", "[", "{"]
        return ["a-z", '"']
    elif last_char == ":":
        return [" ", '"', "0-9", "true", "false", "null", "[", "{"]
    elif last_char == ",":
        return [" ", '"', "{", "["]
    elif last_char in "0123456789":
        return ["0-9", ".", ",", "}", "]"]
    elif last_char == "}":
        return [",", "}", "]", "<EOS>"]
    elif last_char == "]":
        return [",", "}", "<EOS>"]
    elif last_char == "[":
        return ['"', "0-9", "true", "false", "null", "{", "[", "]"]
    else:
        return ["any"]

def demonstrate_constrained_decoding():
    partial_states = [
        '',
        '{',
        '{"product"',
        '{"product":',
        '{"product": "Sony"',
        '{"product": "Sony",',
        '{"product": "Sony", "price":',
        '{"product": "Sony", "price": 348',
        '{"product": "Sony", "price": 348}',
    ]

    print(f"{'Partial JSON':<45} {'Valid Next Tokens'}")
    print("-" * 80)
    for state in partial_states:
        valid = next_valid_tokens(state, {})
        display = state if state else "(empty)"
        print(f"{display:<45} {valid}")
```

### Sección 4: Extracción de agua

Se han convertido en un conjunto de componentes para extraer flujo de agua: definir mode,模拟 LLM 生成结构化输出,验证输出,并处理重试――.

```python
def simulate_llm_extraction(text, schema, attempt=0):
    if "headphones" in text.lower() or "sony" in text.lower():
        if attempt == 0:
            return '{"product": "Sony WH-1000XM5", "price": 348.00, "in_stock": true, "categories": ["audio", "headphones"]}'
        return '{"product": "Sony WH-1000XM5", "price": 348.00, "in_stock": true}'

    if "laptop" in text.lower():
        return '{"product": "MacBook Pro 16", "price": 2499.00, "in_stock": false, "categories": ["computers"]}'

    return '{"product": "Unknown", "price": 0, "in_stock": false}'

def extract_with_retry(text, schema, max_retries=3):
    for attempt in range(max_retries):
        raw = simulate_llm_extraction(text, schema, attempt)

        try:
            data = json.loads(raw)
        except json.JSONDecodeError as e:
            print(f"  Attempt {attempt + 1}: JSON parse error -- {e}")
            continue

        errors = validate_schema(data, schema)
        if not errors:
            return data

        print(f"  Attempt {attempt + 1}: Schema validation errors -- {errors}")

    return None

product_schema = {
    "type": "object",
    "properties": {
        "product": {"type": "string"},
        "price": {"type": "number", "minimum": 0},
        "in_stock": {"type": "boolean"},
        "categories": {"type": "array", "items": {"type": "string"}},
    },
    "required": ["product", "price", "in_stock"],
}
```

### Paso 5: ejecutar el oleoducto completo)

```python
def run_demo():
    print("=" * 60)
    print("  Structured Output Pipeline Demo")
    print("=" * 60)

    print("\n--- Schema Definition ---")
    product_fields = {
        "product": SchemaField(str),
        "price": SchemaField(float, minimum=0),
        "in_stock": SchemaField(bool),
        "categories": SchemaField(list, required=False),
    }
    generated_schema = model_to_schema("Product", product_fields)
    print(json.dumps(generated_schema, indent=2))

    print("\n--- Schema Validation ---")
    test_cases = [
        ({"product": "Test", "price": 10.0, "in_stock": True}, "Valid object"),
        ({"product": "Test", "price": -5.0, "in_stock": True}, "Negative price"),
        ({"product": "Test", "in_stock": True}, "Missing price"),
        ({"product": "Test", "price": "ten", "in_stock": True}, "String as price"),
        ("not an object", "String instead of object"),
    ]

    for data, label in test_cases:
        errors = validate_schema(data, product_schema)
        status = "PASS" if not errors else f"FAIL: {errors}"
        print(f"  {label}: {status}")

    print("\n--- Constrained Decoding Simulation ---")
    demonstrate_constrained_decoding()

    print("\n--- Extraction Pipeline ---")
    texts = [
        "The Sony WH-1000XM5 headphones are priced at $348 and currently available.",
        "The new MacBook Pro 16-inch laptop costs $2499 but is sold out.",
        "This is a random sentence with no product info.",
    ]

    for text in texts:
        print(f"\n  Input: {text[:60]}...")
        result = extract_with_retry(text, product_schema)
        if result:
            print(f"  Output: {json.dumps(result)}")
        else:
            print(f"  Output: FAILED after retries")
```

## 实际应用(Use It)

### OpenAI  estructurado输出(OpenAI Salidas estructuradas)

```python
# from openai import OpenAI
# from pydantic import BaseModel
#
# client = OpenAI()
#
# class Product(BaseModel):
#     product: str
#     price: float
#     in_stock: bool
#
# response = client.beta.chat.completions.parse(
#     model="gpt-5-mini",
#     messages=[
#         {"role": "system", "content": "Extract product information."},
#         {"role": "user", "content": "Sony WH-1000XM5, $348, in stock"},
#     ],
#     response_format=Product,
# )
#
# product = response.choices[0].message.parsed
# print(product.product, product.price, product.in_stock)
```

El modelo de salida estructurado de OpenAI está en el uso interno de un código de restricción. Cada palabra generada por el modelo garantiza la producción de un código de salida Pydantic.

### Antropic 工具使用(Uso de herramientas antropicas)

```python
# import anthropic
#
# client = anthropic.Anthropic()
#
# response = client.messages.create(
#     model="claude-opus-4-7",
#     max_tokens=1024,
#     tools=[{
#         "name": "extract_product",
#         "description": "Extract product information from text",
#         "input_schema": {
#             "type": "object",
#             "properties": {
#                 "product": {"type": "string"},
#                 "price": {"type": "number"},
#                 "in_stock": {"type": "boolean"},
#             },
#             "required": ["product", "price", "in_stock"],
#         },
#     }],
#     messages=[{"role": "user", "content": "Extract: Sony WH-1000XM5, $348, in stock"}],
# )
```

Antropic 通过工具使用实现结构化输出――模型发出工具调用,其结构化参数匹配 input_schema――结果相同,只是API 接口不同――

### Instructor 库(Biblioteca de instructores)

```python
# pip install instructor
# import instructor
# from openai import OpenAI
# from pydantic import BaseModel
#
# client = instructor.from_openai(OpenAI())
#
# class Product(BaseModel):
#     product: str
#     price: float
#     in_stock: bool
#
# product = client.chat.completions.create(
#     model="gpt-5-mini",
#     response_model=Product,
#     messages=[{"role": "user", "content": "Sony WH-1000XM5, $348, in stock"}],
# )
```

Instructor  empaquetado arbitrario LLM  cliente, añadir con prueba automática de nuevo intento. Si el primer intento no se aprueba, se equivocará como modelo de envío, requerir la modificación de la salida. Esto se aplica a cualquier proveedor, no sólo OpenAI.

## 交付成果(Envío)

本课产 出  `outputs/prompt-structured-extractor.md`Un modelo de palabras de sugerencias de uso repetible, según un modelo determinado definido, extrae datos estructurados de cualquier texto.

También se producirá`outputs/skill-structured-outputs.md`En base a los requisitos de fiabilidad y la complejidad del modelo, se puede elegir un marco de decisión adecuado para la estrategia de producción estructurada.

## 练习(Ejercicios)

1.  amplificación de los modelos de verificación `oneOf`(datos deben coincidir con uno de varios modos)  Se utiliza para procesar múltiples modos de salida, por ejemplo, un`Product`O `Service`Objeto:

2. 构建模式差异 (Schema diff) 工具, comparar dos modelos, distinguir cambios destructivos (Delección de los cambios necesarios) 删除必填字段、更改类型) con cambios no destructivos (Add choices 字段、放宽约束) ;; esto es indispensable para la gestión de la versión de los modelos extraídos en el entorno de producción.

3. 实现 más cerca de la realidad de la situación de la situación de la situación de la realidad de la realidad de la realidad de la realidad de la realidad de la realidad de la realidad de la realidad de la realidad de la realidad de la realidad de la realidad de la realidad de la realidad de la realidad de la realidad de la realidad de la realidad de la realidad de la realidad de la realidad de la realidad de la realidad de la realidad de la realidad de la realidad de la realidad de la realidad de la realidad de la realidad de la realidad de la realidad de la realidad de la realidad de la realidad de la realidad de la realidad de la realidad de la realidad de la realidad de la realidad de la realidad de la realidad de la realidad de la realidad de la realidad de la realidad de la realidad de la realidad de la realidad de la realidad de la realidad de la realidad de la realidad de la realidad de la realidad de la realidad de la realidad de la realidad de la realidad de la realidad de la realidad de la realidad de la realidad de la realidad de la realidad de la realidad de la realidad de la realidad de la realidad de la realidad de la realidad de la realidad de la realidad de la realidad de la realidad de la realidad de la realidad de la realidad de la realidad de la realidad de la realidad de la realidad de la realidad de la realidad de la realidad de la realidad de la realidad de la realidad de la realidad de la realidad de la realidad de la realidad de la realidad de la realidad de la realidad de la realidad de la realidad de la realidad de la realidad de la sociedad de la sociedad de la sociedad de la sociedad de la sociedad de la sociedad de la sociedad de la sociedad de la sociedad de la sociedad de la sociedad de la sociedad de la sociedad de la sociedad de la sociedad de la sociedad de la sociedad de la sociedad de la sociedad de la sociedad de la sociedad de la sociedad de la sociedad de la sociedad de la sociedad de la sociedad de la sociedad de la sociedad de la sociedad de la sociedad de la sociedad de la sociedad de la sociedad de la sociedad de la sociedad de la sociedad de la sociedad de la sociedad de la sociedad de la sociedad de la sociedad de la sociedad de la sociedad de la sociedad de la sociedad de la sociedad de la sociedad de la sociedad de la sociedad de la sociedad de la sociedad de la sociedad de la sociedad de la sociedad de la sociedad de la sociedad de la sociedad de la sociedad de la sociedad de la sociedad de la sociedad de la sociedad de la sociedad de la sociedad de la

4. Construir un conjunto de evaluación de extracción. Cree 50 artículos de descripción de productos, etiqueta artificial JSON 输出.

5. Para extraer flujo de agua añadir la confianza en cada uno de los segmentos de la evaluación de la confianza en cada uno de ellos se basa en la probabilidad de la cantidad de datos o en la probabilidad de la medida de la coherencia de los datos.

## 关键术语(Términos clave)

| 术语 | 常见说法 | 实际含义 |
|------|----------------|----------------------|
| JSON 模式（JSON mode） | “返回 JSON” | 保证 JSON 输出语法有效、但不强制任何特定模式的 API 标志 |
| 结构化输出（Structured output） | “带类型的 JSON” | 匹配特定 JSON Schema、具有正确键、类型和约束的输出 |
| 约束解码（Constrained decoding） | “引导式生成” | 在每个词元位置屏蔽会产生无效输出的词元，保证 100% 符合模式 |
| JSON Schema | “JSON 模板” | 描述 JSON 数据结构、类型和约束的声明式语言（用于 OpenAPI、JSON Forms 等） |
| Pydantic | “Python 数据类增强版” | 定义带类型验证的数据模型的 Python 库，FastAPI 和 Instructor 用它生成 JSON Schema |
| 函数调用（Function calling） | “工具使用” | LLM 输出结构化函数调用（名称 + 带类型参数）而非自由文本，OpenAI 和 Anthropic 都支持 |
| Instructor | “面向 LLM 的 Pydantic” | 包装 LLM 客户端、返回经验证的 Pydantic 实例的 Python 库，验证失败时自动重试 |
| 词元屏蔽（Token masking） | “过滤词表” | 生成时将特定词元概率设为零，使模型无法生成它们 |
| 模式合规性（Schema compliance） | “结构匹配” | 输出具有全部必填字段、正确类型、满足约束的值，且没有不允许的额外字段 |
| 重试循环（Retry loop） | “重试直到成功” | 将验证错误发回模型并要求其修复输出；Instructor 自动执行，最多重试至可配置的上限 |

## 延伸阅读(Lea más)

- [OpenAI 结构化输出指南（Structured Outputs Guide）](https://platform.openai.com/docs/guides/structured-outputs)OpenAI API en la base de JSON Schema
- [Willard 与 Louf，2023：《大语言模型的高效引导式生成》（Efficient Guided Generation for Large Language Models）](https://arxiv.org/abs/2307.09702):Direcciones del trabajo, introducción de cómo ejecutar el esquema JSON 编译为有限状态机(Finite state machine), para implementar el
- [Instructor 文档（Documentation）](https://python.useinstructor.com/)En el caso de los estudios de formación en la universidad, el grado de formación en la universidad es el nivel de la universidad.
- [Anthropic 工具使用指南（Tool Use Guide）](https://docs.anthropic.com/en/docs/tool-use)Claude  cómo usar el instrumento de JSON Schema input_schema para lograr la salida estructurada
- [JSON Schema 规范（Specification）](https://json-schema.org/): las normas completas de todos los sistemas de producción estructurados principales adoptados
- [Outlines 库（Library）](https://github.com/outlines-dev/outlines):将正则表达式和 JSON Schema 编译为有限状态机的开源约束生成
- [Dong 等：《XGrammar：灵活高效的大语言模型结构化生成引擎》（XGrammar: Flexible and Efficient Structured Generation Engine for Large Language Models，MLSys 2025）](https://arxiv.org/abs/2411.15100)El motor de la lengua avanzada, a través de la máquina automática de empuje hacia abajo, se compone a una velocidad de aproximadamente 100 ns / 词元的屏蔽词元──
- [Beurer-Kellner 等：《提示即编程：大语言模型查询语言》（Prompting Is Programming: A Query Language for Large Language Models，LMQL）](https://arxiv.org/abs/2212.06094):LMQL 论文,将约束解码 describir como un lenguaje de consulta de tipo y valor de un grupo.
- [Microsoft Guidance 框架文档（Framework docs）](https://github.com/guidance-ai/guidance)Modelos de la base de datos: Modelos de la base de datos: Modelos de la base de datos: Modelos de la base de datos: Modelos de la base de datos: Modelos de la base de datos: Modelos de datos: Modelos de datos: Modelos de datos: Modelos de datos: Modelos de datos: Modelos de datos: Modelos de datos: Modelos de datos: Modelos de datos: Modelos de datos: Modelos de datos: Modelos de datos: Modelos de datos: Modelos de datos: Modelos de datos: Modelos de datos: Modelos de datos: Modelos de datos: Modelos de datos: Modelos de datos: Modelos de datos: Modelos de datos: Modelos de datos: Modelos de datos: Modelos de datos: Modelos de datos: Modelos de datos: Modelos: Modelos de datos: Modelos: Modelos: Modelos: Modelos: Modelos: Modelos: Modelos: Modelos: Modelos: Modelos: Modelos: Modelos: Modelos: Modelos: Modelos: Modelos: Modelos: Modelos: Modelos: Modelos: Modelos: Modelos: Modelos: Modelos: Modelos: Modelos: Modelos: Modelos: Modelos: Modelos: Modelos: Modelos: Modelos: Modelos: Modelos: Modelos: Modelos: Modelos: Modelos: Modelos: Modelos: Modelos: Modelos: Modelos: Modelos: Models: Models: Models: Models: Models: Models: Models: Models: Models: Models: Models: Models: Models: Models: Models: Models: Models: Models: Models: Models: Models: Models: Models: Models: Models: Models: Models: Models: Models: Models: Models: Models: Models: Models: Models: Models: Models: Models: Models: Models: Models: Models: Models: Models: Models: Models: Models: Models: Models: Models: Models: Models: Models: Models: Models: Models: Models: Models: Models: Models: Models: Mod
