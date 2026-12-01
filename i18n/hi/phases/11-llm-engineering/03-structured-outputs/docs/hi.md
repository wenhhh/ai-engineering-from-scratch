# 结构化输出:JSON、模式验证与约束解码(संरचित आउटपुटः JSON, स्कीम सत्यापन, प्रतिबंधित डिकोडिंग)

> LLM 返回字符串,应用需要JSON── यह अंतर किसी भी मॉडल से अधिक उत्पादन प्रणाली के पतन का कारण बनता है, कल्पना है। संरचनात्मक आउटपुट (structured output) प्राकृतिक भाषा और प्रकार के डेटा के बीच का पुल है।

**Type:** Build
**Languages:** Python
**Prerequisites:** 阶段 10，第 01-05 课（从零构建大语言模型，LLMs from Scratch）
**Time:** ~90 分钟
**相关课程（Related）:**阶段 5 · 20(结构化输出与约束解码,Structured Outputs & Constrained Decoding)介绍解码器层面的理论(FSM/CFG 逻辑值处理器、概要、XGrammar)`response_format`、Anthropic 工具使用、Instructor) ∼ यदि आप समझना चाहते हैं कि एपीआई के तहत क्या हुआ है, तो कृपया पहले चरण 5 · 20 को पढ़ें

## 学习目标 (शिक्षा उद्देश्य)

- उपयोग OpenAI और मानव एपीआई 参数 JSON  मोड और मोड 约束输出
- 构建 Pydantic 验证层,拒绝格式错误的 LLM 输出,并反错误后重试
- 解释约束解码(सीमित डिकोडिंग) कैसे में शब्द元 स्तर पर प्रभावी JSON उत्पन्न करना अनिवार्य है, जबकि बाद में प्रसंस्करण की आवश्यकता नहीं है
- 设计稳健的抽取提示词, गैर संरचित ग्रंथ को विश्वसनीय रूप से डेटा संरचना के प्रकार के रूप में परिवर्तित किया जाएगा

## 问题(प्रश्न)

您要求LLM:从这段文中提取产品名称、价格和供应状态──它回答:

```
产品是 Sony WH-1000XM5 耳机，价格为 $348.00，目前有货。
```

यह उत्तर पूरी तरह सही है, लेकिन अनुप्रयोग के लिए कोई उपयोग नहीं है।`{"product": "Sony WH-1000XM5", "price": 348.00, "in_stock": true}`आपको एक वाक्य के बजाय एक विशिष्ट कुंजी, प्रकार और मूल्य बंधन वाले JSON ऑब्जेक्ट की आवश्यकता है

 सरल अनुक्रम में सुझाव शब्द में JSON  के साथ जोड़ना ──90% का समय प्रभावी होता है; शेष 10% का समय, मॉडल JSON  को मार्कडाउन कोड के घेरे में पैक करेगा, जोड़ा  निम्नलिखित है JSON: जैसे खुला मैदान में, या बहुत जल्दी बंद होने के कारण संकेतक में भाषा विधि निष्क्रिय JSON── JSON 解析器崩,流水线中断── आप try/save 和重试循环 जोड़ते हैं, लेकिन फिर से प्रयास कभी-कभी अलग डेटा उत्पन्न करता है।

यह एक सुझाव शब्द इंजीनियरिंग समस्या नहीं है, बल्कि एक समाधान शब्द को हटाने के लिए एक समस्या है। मॉडल बाईं से दाईं ओर उत्पन्न शब्द है, जिसमें 100K+ उम्मीदवारों के शब्दों में से प्रत्येक स्थान पर सबसे संभावित अगले शब्द का चयन किया जाता है।`{"price":`, अगला एक शब्द है तो यह होना चाहिए संख्याएँ 引号`null``true``false`या नकारात्मक号, अन्य सामग्री सभी निष्क्रिय उत्पन्न होगी JSON。 बिना किसी सीमा के, मॉडल एक अंग्रेजी में एक शब्द चुन सकता है जिसका अर्थ पूरी तरह से तर्कसंगत、 भाषा में लेकिन पूरी तरह से गलत है

## 概念(कन्सेप्ट)

### 结构化输出层级(संरचित आउटपुट स्पेक्ट्रम)

 संरचनात्मक आउटपुट नियंत्रण में चार स्तर हैं, विश्वसनीयता में वृद्धि के स्तरों में वृद्धि।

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

**基于提示词（Prompt-based）**(有效 JSON 回答): कोई बाध्यकारी तंत्र नहीं है। मॉडल आमतौर पर अनुसरण किया जाता है, लेकिन कभी कभी नहीं किया जाता है।

**JSON 模式（JSON mode）**:API 保证输出为有效 JSON──OpenAI 的 `response_format: { type: "json_object" }`इस मोड को सक्षम करना संभव है।

**模式约束模式（Schema mode）**:API 接收 JSON Schema,并保证输出与其匹配──2026年, सभी प्रमुख प्रदाता都原生支持:OpenAI 的 `response_format: { type: "json_schema", json_schema: {...} }`(यहां तक कि अपनाया जा सकता है)`tool_choice="required"`)、 मानव प्रयोग `input_schema`                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                             `response_schema`+ `response_mime_type: "application/json"`输出具有你指定精确键、类型和约束──

**约束解码（Constrained decoding）**: उत्पन्न प्रक्रिया में, प्रत्येक शब्द स्थान पर, डिसीडर प्रतिरक्षा सभी निष्क्रिय आउटपुट शब्दों का कारण बनती है। यदि मॉडल संख्या की आवश्यकता है, और मॉडल अक्षरों का आउटपुट करने जा रहा है, तो उस शब्द की संभावना को शून्य पर सेट करें। मॉडल केवल प्रभावी आउटपुट शब्दों की ओर जाने योग्य उत्पन्न कर सकता है।

### JSON Schema:契约语言(JSON Schema: अनुबंध भाषा)

JSON Schema उपयोग करने के लिए मॉडल को बताने के लिए (या परीक्षण स्तर) आउटपुट में कोई संरचना होनी चाहिए।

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

इस मॉडल के अनुसार, आउटपुट एक वस्तु होना चाहिए, जिसमें वर्ण हैं।`product`、非负数 `price`≈ मूल्य`in_stock`, तथा चयन योग्य वर्णमाला `categories`️ किसी भी असंगत आउटपुट को अस्वीकार कर दिया जाएगा

模式能处理复杂情况:嵌套对象、具有指定元素类型的数组、枚举(将字符串限制为特定值) 模式匹配(对字符串应用正则表达式) और组合器(用于多态输出oneOf、任何Of、allOf) ⋅

### पिदान्टिक 模式(पीदान्टिक पैटर्न)

Python में, JSON Schema को बिना हाथ से लिखने की आवश्यकता नहीं है।

```python
from pydantic import BaseModel

class Product(BaseModel):
    product: str
    price: float
    in_stock: bool
    categories: list[str] = []
```

यह उपरोक्त के समान JSON Schema को उत्पन्न करेगा। इंस्ट्रक्टर 库(और OpenAI SDK) सीधे प्राप्त करता है Pydantic 模型:传入模型类, प्राप्त अनुभव验证的实例── यदि LLM 输出不匹配, इंस्ट्रक्टर会自动重试──

### 函数调用与工具使用(फंक्शन कॉल / टूल उपयोग)

यह एक ही प्रश्न का एक और प्रकार है। आप मॉडल को सीधे JSON उत्पन्न करने की आवश्यकता नहीं है, बल्कि इसे परिभाषित करते हैं।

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

जब मॉडल को चुनना चाहिए कि कौन सा फ़ंक्शन, केवल पैरामीटर भरने के बजाय, उपयोग करने के लिए उपकरण का उपयोग करना प्राथमिकता दी जाती है। यदि 10 अलग-अलग निकासी मोड हैं, तो मॉडल को एक के आधार पर इनपुट चुनना चाहिए, उपकरण उपयोग एक ही समय में मॉडल चयन और संरचनात्मक आउटपुट प्रदान कर सकता है।

### 常见失败模式(सामान्य विफलता मोड)

यहां तक कि जबरन निष्पादन मोड, संरचनात्मक आउटपुट भी अनदेखी तरीके से विफल हो सकता है।

**幻觉值（Hallucinated values）**: आउटपुट मैचिंग मोड, लेकिन बनाया गया डेटा शामिल है.`{"price": 299.99}`模式验证无法发现这种问题:类型正确,值错误

**枚举混淆（Enum confusion）**:你将字段限制为 `["in_stock", "out_of_stock", "preorder"]`, मॉडल आउटपुट है`"available"`语义正确, लेकिन सं集合内不允许──良好的约束解码可防止这种情况,基于提示词的方法则不能──

**嵌套对象深度（Nested object depth）**: गहराई में嵌套模式(4+ 层) अधिक त्रुटियां उत्पन्न होंगी। प्रत्येक अतिरिक्त एक परत में嵌套, अधिक से अधिक मॉडल संरचना का पता लगाने की स्थिति खो सकते हैं।

**数组长度（Array length）**मॉडल बहुत अधिक या बहुत कम संख्यात्मक तत्वों का उत्पादन कर सकता है।`minItems`和 `maxItems`लेकिन सभी प्रदाता कोड को निष्पादित नहीं करेंगे।

**可选字段遗漏（Optional field omission）**मॉडल को तकनीकी रूप से चुना जा सकता है, लेकिन उपयोग के लिए महत्वपूर्ण है।`null`

```figure
mx-schema-funnel
```

## 动手实现(यह निर्माण)

### 第 1 步:JSON Schema 验证器(चरण 1: JSON Schema Validator)

शून्य निर्माण परीक्षक से, Python को जांचें कि क्या वस्तु JSON Schema से मेल खाती है।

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

### 第 2 步:पायदानटिक 风格的模型转模式(चरण 2: पायदानटिक-शैली मॉडल से योजना तक)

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

### 第 3 步:约束词元过器(चरण 3: प्रतिबंधित टोकन फ़िल्टर)

模拟约束解码──给定部分 JSON 字符串和模式, निर्धारित करें कि वर्तमान स्थिति में कौन से शब्द वर्ग प्रभावी हैं──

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

### 第 4 步:抽取流水线(चरण 4: निष्कर्षण पाइपलाइन)

सभी घटक को निकालने के लिए संयोजन करेंः परिभाषित मोड,模拟 LLM 生成结构化输出,验证输出,并处理重试――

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

### 第5 步:运行完整流水线(चरण 5: पूर्ण पाइपलाइन चलाएं)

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

## 实际应用(इसे उपयोग करें)

### OpenAI  संरचनात्मक输出(OpenAI संरचित आउटपुट)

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

OpenAI का संरचनात्मक आउटपुट मोड आंतरिक रूप से उपयोग के लिए बाध्यकारी समाधान है। मॉडल उत्पन्न प्रत्येक शब्द का पदान्तिक 模式 के आउटपुट के अनुरूप होने का आश्वासन है।

### मानव 工具使用(मानव उपकरण उपयोग)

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

मानव 通过工具使用实现结构化输出――模型发出工具调用,其结构化参数匹配 input_schema――结果相同,只是API 接口不同――

### प्रशिक्षक 库(प्रशिक्षक पुस्तकालय)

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

प्रशिक्षक  पैकेज करना  ग्राहक  LLM, जोड़ना  सत्यापन का स्वचालित पुनः परीक्षण. यदि पहली बार परीक्षण नहीं हुआ तो यह त्रुटि होगी, जैसा कि ऊपर नीचे भेजा गया मॉडल, आवश्यकता है, जो किसी भी प्रदाता के लिए लागू होता है, केवल OpenAI नहीं है।

## 交付成果(जहाज यह)

本课产 出 `outputs/prompt-structured-extractor.md`: एक दोहराया जा सकता सुझाव शब्द ढाँचा, किसी भी पाठ से संरचनात्मक डेटा को निकालने के लिए परिभाषित एक निर्धारित मॉडल के आधार पर।

और पैदा होगा `outputs/skill-structured-outputs.md`: प्रदाता की विश्वसनीयता आवश्यकताओं और मॉडल जटिलता के आधार पर उपयुक्त संरचनात्मक आउटपुट रणनीति का चयन करें।

## 练习(अनुশীলन)

1.  विस्तार मोड प्रमाणन यंत्र `oneOf`(डेटा को कई मॉडलों में से एक से मेल खाना चाहिए)  यह कई मोड आउटपुट को संसाधित करने के लिए उपयोग किया जाता है, जैसे कि एक खण्ड अलग संरचना के लिए `Product`या `Service`वस्तुओं को

2. 构建模式差异 (Schema diff) 工具, तुलना दो मोड,区分破坏性变更 (डिलीट करना आवश्यक字段、改型) और गैर-破坏性变更 (Add choices) 字段、放宽约束)  यह उत्पादन वातावरण में抽取模式 संस्करण प्रबंधन के लिए आवश्यक है

3. 实现更接近真实情况的约束解码模拟器──给定 JSON Schema 和含有100 个词元(字母、数字、标点、关键词) के शब्द表, चरणबद्ध रूप से उत्पन्न, और प्रत्येक स्थान पर प्रतिरोधात्मक रूप से निष्क्रिय शब्दों── माप प्रत्येक चरण में शब्द表 में प्रभावी शब्दों का अनुपात──

4. 构建抽取评估套件──创建50条产品描述,人工标签 JSON 输出──全50条上运行抽取流线,测量精确匹配率、字段级准确率和类型合规性,找出最难正确抽取的字段──

5.                                                                                                                                                                                                                                                               

## 关键术语(की शर्तें)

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

## 延伸阅读( आगे पढ़ना)

- [OpenAI 结构化输出指南（Structured Outputs Guide）](https://platform.openai.com/docs/guides/structured-outputs)OpenAI API में JSON योजना के आधार पर
- [Willard 与 Louf，2023：《大语言模型的高效引导式生成》（Efficient Guided Generation for Large Language Models）](https://arxiv.org/abs/2307.09702):आउटलाइन 论文,介绍 कैसे JSON Schema को 编译为有限状态机(Finite state machine), को लागू करने के लिए
- [Instructor 文档（Documentation）](https://python.useinstructor.com/): किसी भी LLM से प्राप्त संरचनात्मक आउटपुट का नियमित उपयोग, प्रदान करें Pydantic 验证和重试
- [Anthropic 工具使用指南（Tool Use Guide）](https://docs.anthropic.com/en/docs/tool-use):Claude  कैसे JSON Schema input_schema के माध्यम से उपयोग करने के लिए उपकरण के साथ संरचनात्मक आउटपुट
- [JSON Schema 规范（Specification）](https://json-schema.org/): सभी प्रमुख संरचनात्मक आउटपुट सिस्टम के उपयोग के लिए मॉडल भाषा के पूर्ण विनियमन
- [Outlines 库（Library）](https://github.com/outlines-dev/outlines):将正则表达式和JSON Schema 编译为有限状态机的开源束生成
- [Dong 等：《XGrammar：灵活高效的大语言模型结构化生成引擎》（XGrammar: Flexible and Efficient Structured Generation Engine for Large Language Models，MLSys 2025）](https://arxiv.org/abs/2411.15100): वर्तमान उन्नत भाषा法 इंजन, के माध्यम से नीचे推自动机(पुशडाउन ऑटोमैटन)编译,以约100 ns / 词元的速度屏蔽词元──
- [Beurer-Kellner 等：《提示即编程：大语言模型查询语言》（Prompting Is Programming: A Query Language for Large Language Models，LMQL）](https://arxiv.org/abs/2212.06094):LMQL 论文,将约束解码描述为带类型和值约束的查询语言──
- [Microsoft Guidance 框架文档（Framework docs）](https://github.com/guidance-ai/guidance): मॉड्यूल ड्राइविंग के बंधन उत्पन्न, है निर्भर नहीं प्रदाता के रूपरेखा और XGrammar  पूरक योजना
