# 结构化输出:JSON、模式验证与约束解码(Strukturlanmış Çıktı: JSON, Şema Doğrulama, Sınırlı Şifreleme)

> LLM 返回字符串,应用需要 JSON。 bu fark herhangi bir modelden daha fazla üretim sisteminin çökmesine neden oldu٬ yapısal çıkışlar ️ yapısal çıkışlar ️) doğal dil ile türlü veri arasındaki köprüdür٬ ️处理正确,LLM ️ güvenilir bir API ️ olabilir; ️处理错误, you get to use ️正则表达式解析自由文️

**Type:** Build
**Languages:** Python
**Prerequisites:** 阶段 10，第 01-05 课（从零构建大语言模型，LLMs from Scratch）
**Time:** ~90 分钟
**相关课程（Related）:**阶段 5 · 20(struktur化输出与约束解码,Structured Outputs & Constrained Decoding)介绍解码器层面的理论(FSM/CFG 逻辑值处理器、概要、XGrammar)`response_format`、Antropik 工具使用、Instructor) ∼ Eğer API  altında ne olduğunu anlamak istiyorsan, lütfen önce aşama 5 · 20 ∼ okuyun.

## 学习目标(Eğitim hedefleri)

- OpenAI ve Anthropic API parametrleri kullanarak JSON 模式与模式约束输出
- 构建 Pydantic 验证层,拒绝格式错误的 LLM 输出,并反错误后重试
- 解释约束解码(Kısıtlı çözme) nasıl bir anlamda geçerli JSON oluşturmak için zorunlu bir işlem yapılır
- 设计稳健的抽取提示词, yapılandırılmamış metin güvenilir bir şekilde bir tür veri yapısına dönüştürülecek

## 问题(Problem)

Siz LLM:                                                                                                                                                                                                                                                             

```
产品是 Sony WH-1000XM5 耳机，价格为 $348.00，目前有货。
```

Bu cevap tamamen doğru ama uygulama için hiçbir işe yaramaz.`{"product": "Sony WH-1000XM5", "price": 348.00, "in_stock": true}` You need a specific key, type and value binding JSON object, instead of a sentence

                                                                                                                                                                                                                                                              

Bu, bir önerme kelimesi mühendisliği sorunu değil, çözme (decoding) sorusu. Model soldan sağa generasyon kelimesi oluşturur. Her bir konumda 100K+ 个候选人词表中选择最可能的下一个词元.`{"price":`,下一个词元就必须是数字、引号(字符串 için kullanılır)`null`- Evet.`true`- Evet.`false`Ya da negatif, diğer içerikler de JSON'un etkisiz hale gelmektedir.

## 概念(Konsep)

### 结构化输出层级 (Strukturlanmış Çıktı Spektrumu)

 yapılandırılmış üretim kontrolü dört aşama sahiptir, güvenilirliği aşama aşama yükseltilmektedir.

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

**基于提示词（Prompt-based）**(用有效 JSON 回答): hiçbir zorlayıcı mekanizma yoktur. Model genellikle takip edilir, ancak bazen gerçekleşmez.

**JSON 模式（JSON mode）**API Güvenli Çıktı Geçerli JSON。OpenAI `response_format: { type: "json_object" }`Bu modü­dü etkinleştirmek mümkün­dir.

**模式约束模式（Schema mode）**API  JSON Şema,并保证输出与其匹配──2026年, tüm ana tedarikçiler tüm canlı destek:OpenAI `response_format: { type: "json_schema", json_schema: {...} }`(Yalnızca kullanılabilir)`tool_choice="required"`)、Antropik kullanım `input_schema`                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                             `response_schema`+ `response_mime_type: "application/json"`◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊     ◊  ◊                                                                                                                                                                                                                                 

**约束解码（Constrained decoding）**: Oluşturma sürecinde, her kelime konumunda, çözücü tüm korumalar, verimsiz çıkış sözcüklerine yol açar. Eğer model sayı gerektiriyorsa, model ise harf çıkışını yapacaksa, bu kelime olasılığını sıfır olarak belirleyelim.

### JSON Schema:契约语言(JSON Schema: Sözleşme Dili)

JSON Şema, modelin (ya da test katmanının) çıkışının bir yapı olması gerektiğini gösterir.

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

Bu model: output must be an object, containing 字符串`product`、非负数 `price`- Değerli`in_stock`, ve seçilebilir karakter sayısı `categories`                                                                                                                                                                                                                                                              

模式能处理复杂情况:嵌套对象、具有指定元素类型的数组、枚举(将字符串限制为特定值) 模式匹配(对字符串应用正则表达式) 和组合器(用于多态输出oneOf、任何Of、allOf)

### Pydantik 模式(Pydantik Şekil)

Python'da, JSON Schema'yı elden yazmak gerekmez.

```python
from pydantic import BaseModel

class Product(BaseModel):
    product: str
    price: float
    in_stock: bool
    categories: list[str] = []
```

Bu, yukarıdaki JSON Şemaları oluşturur. Instructor 库, OpenAI SDK) doğrudan Pydantic 模型:传入模型类 (Pydantic 模型:传入模型类) ile birlikte kullanılır.

### 函数调用与工具使用(Fonksiyon Çağrı / Araç Kullanımı)

Bu aynı sorunun başka bir arayüzüdür. JSON'u doğrudan üretmek için model gerekmiyor, ancak  araçları  ile birlikte yapılandırılmış parametrelerin  araçları  ile birlikte yapılandırılmış parametrelerin  araçları  ile birlikte yapılandırılmış parametrelerin  araçları  ile birlikte yapılandırılmış parametrelerin  araçları  ile birlikte yapılandırılmış parametrelerin  araçları  ile birlikte yapılandırılmış  araçları  ile birlikte yapılandırılmış  ile birlikte yapılandırılmış  araçları  ile birlikte yapılandırılmış  ile birlikte yapılandırılmış  araçlar  ile birlikte yapılandırılmış  ile birlikte yapılandırılmış  araçlar   ile birlikte yapılandırılmış  ile birlikte yapılandırılmış  ile birlikte yapılandırılmış  ile birlikte yapılandırılmış  ile birlikte yapılandırılmış                                                                                                                                                              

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

Model, sadece parametre doldurmak yerine hangi işlevi kullanmayı seçmesi gerektiğinde, öncelikle araç kullanımı kullanılır. Eğer 10 farklı çekim modeli varsa, model de uygun bir giriş seçeneğine göre kullanılabilir.

### 常见失败模式(Başka Başarısız Modlar)

Hatta zorunlu bir şekilde yürütülmüş olsa da yapısal çıkışlar kolayca fark edilmeyen bir şekilde başarısız olabilir.

**幻觉值（Hallucinated values）**Model üretildi.`{"price": 299.99}` Mode验证 bu sorunu tespit edemiyor:

**枚举混淆（Enum confusion）**: 你将字段限制为 `["in_stock", "out_of_stock", "preorder"]`, model çıkış .`"available"`◊语义正确,但不允许集合内──良好的约束解码可防止这种情况,基于提示词的方法则不能──

**嵌套对象深度（Nested object depth）**Bu nedenle, daha fazla bir yapı takip yeri kaybedebilir.

**数组长度（Array length）**Modelle: Modelle: Modelle: Modelle: Modelle: Modelle: Modelle: Modelle: Modelle: Modelle: Modelle: Modelle: Modelle: Modelle: Modelle: Modelle: Modelle: Modelle: Modelle: Modelle: Modelle: Modelle: Modelle: Modelle: Modelle: Modelle: Modelle: Modelle: Modelle: Modelle: Modelle: Modelle: Modelle: Modelle: Modelle: Modelle: Modelle: Modelle: Modelle: Modelle: Modelle: Modelle: Modelle: Modelle: Modelle: Modelle: Modelle: Modelle: Modelle: Modelle: Modelle: Modelle: Modelle: Modelle: Modelle: Modelle: Modelle: Modelle: Modelle: Modelle: Modelle: Modelle: Modelle: Modelle: Modelle: Modelle: Modelle: Modelle: Modelle: Modelle: Modelle: Modelle: Modelle: Modelle: Modelle: Modelle: Modelle: Modelle: Module: Module: Module: Module: Module: Module: Module: Module: Module: Module: Module: Module: Module: Module: Module: Module: Module: Module: Module: Module: Module: Module: Module: Module: Module: Module: Module: Module: Module: Module: Module: Module: Module: Module: Module: Module: Module: Module: Module: Module: Module: Module: Module: Module: Module: Module: Module: Module: Module: Module: Module: Module: Module: Module: Module: Module: Module: Module: Module: Module: Module: Module: Module: Module: Module: Module: Module: Module: Module: Module: Module: Module: Mod: Module: Module: Module: Mod: Mod: Mod: Mod: Mod: Mod: Mod: Mod: Mod: Mod: Mod: Mod: Mod: Mod: Mod: Mod: Mod: Mod: Mod: Mod: Mod: Mod: Mod: Mod: Mod`minItems`和 `maxItems`Ancak tüm tedarikçilerin kod çözümü zorunlu değildir.

**可选字段遗漏（Optional field omission）**Modelle: Modelle: Modelle: Modelle: Modelle: Modelle: Modelle: Modelle: Modelle: Modelle: Modelle: Modelle: Modelle: Modelle: Modelle: Modelle: Modelle: Modelle: Modelle: Modelle: Modelle: Modelle: Modelle: Modelle: Modelle: Modelle: Modelle: Modelle: Modelle: Modelle: Modelle: Modelle: Modelle: Modelle: Modelle: Modelle: Modelle: Modelle: Modelle: Modelle: Modelle: Modelle: Modelle: Modelle: Modelle: Modelle: Modelle: Modelle: Modelle: Modelle: Modelle: Modelle: Modelle: Modelle: Modelle: Modelle: Modelle: Modelle: Modelle: Modelle: Modelle: Modelle: Modelle: Modelle: Modelle: Modelle: Modelle: Modelle: Modelle: Modelle: Modelle: Modelle: Modelle: Modelle: Modelle: Modelle: Modelle: Modelle: Modelle: Modelle: Modelle: Modelle: Modelle: Modelle: Modelle: Modelle: Modelle: Modelle: Modelle: Modelle: Modelle: Modelle: Modelle: modelle: modelle: modelle: modelle: modelle: modelle: modelle: modelle: modelle: modelle: modelle: modelle: modelle: modelle: modelle: modelle: modelle: modelle: modelle: modelle: modelle: modelle: modelle: modelle: modelle: modelle: modelle: modelle: modelle: modelle: modelle: modelle: modelle: modelle: modelle: modelle: modelle: modelle: modelle: modelle: modelle: modelle: modelle: modelle: modelle: modelle: modelle: modelle: modelle: modelle: modelle: modelle: modelle: modelle: modelle: modelle: modelle: modelle: modelle: modelle: modelle: modelle: modelle: modelle: modelle: modelle: modelle: modelle: modelle: modelle: modelle: modelle: modelle: modelle: modelle: modelle: modelle:`null`- Evet.

```figure
mx-schema-funnel
```

## 动手实现(Build It)

### 第 1 步:JSON Schema 验证器(Adım 1: JSON Schema Validator)

Zö yapılandırma tescileri, Python'un nesnelerin JSON Şema'ya uygun olup olmadığını kontrol etmektedir.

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

### 第 2 步:Pydantik 风格的模型转模式(Adım 2: Pydantik-Stil Model to Schema)

构建最小的类到模式转换器──定义 Python 类,并自动生成其 JSON Schema──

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

### 第 3 步:约束词元过器(Adım 3: kısıtlı token filtre)

模拟约束解码──给定部分 JSON 字符串和模式, determinate current position which words are valid──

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

### 第 4 步:抽取流水线(Adım 4: Çöp boru hattı)

Tüm bileşenleri çekim için bir araya getirmek: tanımlı model, şöyledir LLM 生成構造化輸出,验证輸出,并处理重试──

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

### 第 5 步:运行完整流水线(Adım 5: Tam boru hattını çalıştır)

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

### OpenAI 结构化输出(OpenAI Yapılandırılmış çıkışlar)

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

OpenAI'nin yapısal çıkış modeli içeride kısıtlama çözümü kullanmaktadır. Model üretilen her kelime Pydantic  modülünün çıkışına uygun olmasını garanti eder.

### Antropik 工具使用(Antropik Araç Kullanımı)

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

Antropik 通過工具使用实现结构化输出──模型发出工具调用,其结构化参数匹配 input_schema──结果相同,只是API 接口不同──

### Eğitmen Kütüphanesi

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

Öğretmen  paketleme herhangi bir LLM  müşteri, ekle sertifika otomatik tekrar deney. Eğer ilk deneme geçerli değilse, bu hata olarak üst aşağı gönderilen model olarak geçer.

## 交付成果(Gemiş Yap)

本课产 出 `outputs/prompt-structured-extractor.md`: Bir tekrarlanabilir ipucu sözcük modeli, verilen biçime göre tanımlanmış herhangi bir metinden yapılandırılmış verileri çıkarmak, JSON Şema ve yapılandırılmamış metinleri girmek, deneyimli JSON'u geri gönderir.

Ürünler de çıkacak.`outputs/skill-structured-outputs.md`: Sağlayıcılara göre  güvenilirlik gereksinimleri ve model karmaşıklığına göre uygun yapılandırılmış çıkış stratejileri seçmek için karar çerçevesini seçmek

## 练习(Eğitimler)

1.                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                              `oneOf`(Data's must accurately match one of many modes) ◊ Çoklu bir modoldaki çıkışları işlemek için kullanılır, örneğin bir bölüm farklı bir yapı için kullanılabilir.`Product`Ya da`Service`- Önemli bir şey.

2. 构建模式差异 (Schema diff) 工具, comparison of two modes,区分破坏性变更 (BİK) 删除必填字段、改型) vs. non-破坏性变更 (Yükleyici seçeneği belirleyici bir bölüm、放宽约束) ;;

3. 实现更接近真实情况的约束解码模拟器──给定 JSON Schema 和含 100 个词元(字母、数字、标点、关键词) sözcük listesi, adım adım üretilir, ve her konumdaki efektisiz sözcüklerin屏蔽 edilmesi── ölçüm her adım sözcük listesinde geçerli sözcüklerin oranı──

4. 构建抽取评估套件──创建50条产品描述,人工标签 JSON 输出──在全部50条上运行抽取流线,测量精确匹配率、字段级准确率和类合规性,找出最难正确抽取的字段──

5. Bu nedenle, bu değerlerin değerlendirilmesi için, bu değerlerin değerlendirilmesi için, bu değerlerin değerlendirilmesi için, bu değerlerin değerlendirilmesi için, bu değerlerin değerlendirilmesi için, bu değerlerin değerlendirilmesi için, bu değerlerin değerlendirilmesi için, bu değerlerin değerlendirilmesi için, bu değerlerin değerlendirilmesi için, bu değerlerin değerlendirilmesi için, bu değerlerin değerlendirilmesi için, bu değerlerin değerlendirilmesi için, bu değerlerin değerlendirilmesi için, bu değerlerin değerlendirilmesi için, bu değerlerin değerlendirilmesi için, bu değerlerin değerlendirilmesi için, bu değerlerin değerlendirilmesi için, bu değerlerin değerlendirilmesi için, bu değerlerin değerlendirilmesi için, bu değerlerin değerlendirilmesi için, bu değerlerin değerlendirilmesi için, bu değerlerin değerlendirilmesi için, bu değerlerin değerlendirilmesi için, bu değerlerin değerlendirilmesi için, bu değerlerin değerlendirilmesi için, bu değerlerin değerlendirilmesi için, bu değerlerin değerlendirilmesi için, bu değerlerin değerlendirilmesi için, bu değerlendirme için, bu değerlendirme için, değerlendirme için, değerlendirme için, değerlendirme için, değerlendirme, değerlendirme, değerlendirme, değerlendirme, değerlendirme, değerlendirme, değerlendirme, değerlendirme, değerlendirme, değerlendirme, değerlendirme, değerlendirme, değerlendirme, değerlendirme, değerlendirme, değerlendirme, değerlendirme, değerlendirme, değerlendirme, değerlendirme, değerlendirme, değerlendirme, değerlendirme, değerlendirme, değerlendirme, değerlendirme, değerlendirme, değerlendirme, değerlendirme, değerlendirme, değerlendirme, değerlendirme, değerlendirme, değerlendirme, değerlendirme, değerlendirme, değerlendirme, değerlendirme, değerlendirme, değerlendirme, değerlendirme, değerlendirme, değerlendirme, değerlendirme, değerlendirme, değerlendirme, değerlendirme, değerlendirme, değerlendirme, değerlendirme, değerlendirme, değerlendirme, değerlendirme, değerlendirme, değerlendirme, değerlendirme, değerlendirme,

## 关键术语(Key Terms)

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

## 延伸阅读(Daha Fazla Okumak)

- [OpenAI 结构化输出指南（Structured Outputs Guide）](https://platform.openai.com/docs/guides/structured-outputs)OpenAI API: JSON Şema'ya dayalı resmi dosya
- [Willard 与 Louf，2023：《大语言模型的高效引导式生成》（Efficient Guided Generation for Large Language Models）](https://arxiv.org/abs/2307.09702):Düzlemler 论文,介绍 nasıl JSON Schema 编译为有限状态机(Finite state machine), 词元级约束
- [Instructor 文档（Documentation）](https://python.useinstructor.com/)Bu nedenle, bu programın temelinde, bu programın temelinde, bu programın temelinde, bu programın temelinde, bu programın temelinde, bu programın temelinde, bu programın temelinde, bu programın temelinde, bu programın temelinde, bu programın temelinde, bu programın temelinde, bu programın temelinde, bu programın temelinde, bu programın temelinde, bu programın temelinde, bu programın temelinde, bu programın temelinde, bu programın temelinde, bu programın temelinde, bu programın temelinde, bu programın temelinde, bu programın temelinde, bu programın temelinde, bu programın temelinde, bu programın temelinde, bu programın temelinde, bu programın temelinde, bu programın temelinde, bu programın temelinde, bu programın temelinde, bu programın temelinde, bu programın temelinde, bu programın temelinde, bu programın temel olarak, bu programın temel olarak, bu programın temel olarak, bu programın temel olarak, bu programın temel olarak, bu programın temel olarak, bu programın temel olarak, bu programın temel olarak, bu programın temel olarak,
- [Anthropic 工具使用指南（Tool Use Guide）](https://docs.anthropic.com/en/docs/tool-use)Claude  nasıl JSON Schema input_schema                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                  
- [JSON Schema 规范（Specification）](https://json-schema.org/): tüm ana yapısal çıkış sistemlerinin kullanıldığı modelleme dilinin tam kuralları
- [Outlines 库（Library）](https://github.com/outlines-dev/outlines):将正则表达式和JSON Schema 编译为有限状态机的开源约束生成
- [Dong 等：《XGrammar：灵活高效的大语言模型结构化生成引擎》（XGrammar: Flexible and Efficient Structured Generation Engine for Large Language Models，MLSys 2025）](https://arxiv.org/abs/2411.15100)Bu nedenle, bu yöntemin kullanımı için kullanılan bir araç, bir araç veya bir araç kullanmak için kullanılır.
- [Beurer-Kellner 等：《提示即编程：大语言模型查询语言》（Prompting Is Programming: A Query Language for Large Language Models，LMQL）](https://arxiv.org/abs/2212.06094)LMQL 论文,将约束解码描述为带类型和值约束的查询语言.
- [Microsoft Guidance 框架文档（Framework docs）](https://github.com/guidance-ai/guidance)Module: Module:Driving of constraints generated, is not dependent on the provider's Outlines and XGrammar  complement scheme.
