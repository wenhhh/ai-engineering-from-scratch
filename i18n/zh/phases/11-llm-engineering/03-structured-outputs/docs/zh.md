# 结构化输出:JSON、模式验证与约束解码(结构化输出:JSON,方案验证,限制解码)

> 结构化输出 (structured output) 是自然语言与带类型数据之间的桥梁. 处理正确,LLM就能成为可靠的API;处理错误,你就在凌晨3点时使用正则表达式解析自由文本.

**Type:** Build
**Languages:** Python
**Prerequisites:** 阶段 10，第 01-05 课（从零构建大语言模型，LLMs from Scratch）
**Time:** ~90 分钟
**相关课程（Related）:**阶段 5 · 20(结构化输出与约束解码,结构化输出 & 限制式解码)介绍解码器层面的理论(FSM/CFG 逻辑值处理器、概要、XGrammar) 』本课聚焦生产SDK 接口(OpenAI `response_format`‧人类工具使用‧指导者) ‧ 如果想了解API下发生了什么,请先阅读阶段5 · 20。

## 学习目标 (学习目标)

- 使用OpenAI和人类API 参数实现JSON 模式与模式约束输出
- 构建Pydantic 验证层,拒绝格式错误的LLM 输出,并反错误后重试
- 解释约束解码(限制解码) 在词元层面强制生成有效的JSON,而无需后处理
- 设计稳健的抽取提示词,将非结构化文本可靠地转化为带类型的数据结构

## 问题问题问题

你要求LLM:从这段文中提取产品名称、价格和供应状态.

```
产品是 Sony WH-1000XM5 耳机，价格为 $348.00，目前有货。
```

没有任何应用.`{"product": "Sony WH-1000XM5", "price": 348.00, "in_stock": true}`△你需要一个具有特定键,类型和值的JSON对象,而不是一个句子.

简单方案在提示词中添加使用JSON 回答──90%的时候有效;剩余的10%的时候,模型将JSON 包装在Markdown 代码周围,添加以下是JSON:这样的开场白,或由于过早关括号而产生语法无效的JSON──JSON 解析器崩,流水线中断──你添加尝试/除 和重试循环,但重试有时会产生不同数据──是,除了解析问题之外,还出现了一致性问题──

这不是提示词工程问题,而是解码(解码) 问题――模型从左到右生成词元,在每个位置中从包含100K+个候选人的词表中选择最可能的下一个词元――在任意给定位置,大多数候选人都会产生无效的JSON――如果模型刚输出`{"price":`字符串使用的字符串必须是数字`null`,我知道.`true`,我知道.`false`或负号,其他内容都会产生无效的JSON――没有约束,模型可能选中一个英语含义完全合理的语法上却完全错误的单词――

## 概念:概念

### 结构化输出层级 (结构化输出频谱)

结构化输出控制有四个层次,可靠性逐步提高.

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

**基于提示词（Prompt-based）**模型通常遵循,但有时不会. 约90%的可靠性.

**JSON 模式（JSON mode）**现在,我们已经开始了.`response_format: { type: "json_object" }`可启用此模式──输出能无错误地解析,但不一定匹配预期模式──方案,仍可能出现额外键、错误类型或缺失字段──

**模式约束模式（Schema mode）**通过JSON计划,并保证输出与匹配.`response_format: { type: "json_schema", json_schema: {...} }`(也可采用)`tool_choice="required"`‧人类使用`input_schema`工具调用,以及双子座的`response_schema`其他`response_mime_type: "application/json"`△输出具有你指定的精确键,类型和约束.

**约束解码（Constrained decoding）**:在生成过程中,在每个词元位置,解码器屏蔽所有导致无效输出词元. 如果模式要求数字,而模型即将输出字母,就设定该词元概率为零.

### 标签: 标签: 标签: 标签: 标签: 标签: 标签: 标签: 标签: 标签: 标签: 标签: 标签: 标签: 标签: 标签: 标签: 标签: 标签: 标签: 标签: 标签: 标签: 标签: 标签: 标签: 标签: 标签: 标签: 标签: 标签: 标签: 标签: 标签: 标签: 标签: 标签

输出必须具有什么结构. 所有主要结构化输出系统都使用它.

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

输出必须是一个对象,包含字符串`product`无负数`price`值`in_stock`以及可选的字符串数组`categories`任何不匹配的输出都会被拒绝.

模式能处理复杂情况:嵌套对象、具有指定元素类型的数组、枚举(将字符串限制为特定值) 模式匹配(对字符串应用正则表达式) 和组合器(用于多态输出的OneOf、任何Of、allOf) ⋅

### 皮达因特模式 (Pydantic Pattern)

在Python中,无需手写JSON Schema──定义一个Pydantic模型,它就会为你生成模式──

```python
from pydantic import BaseModel

class Product(BaseModel):
    product: str
    price: float
    in_stock: bool
    categories: list[str] = []
```

这将生成与上述相同的JSON方案. 导师库 (以及OpenAI SDK) 直接接收Pydantic模型:传入模型类,得到经过验证的实例.

### 函数调用与工具使用 (函数调用/工具使用)

这是同一个问题的另一种接口. 你不要求模型直接生成JSON,而是定义具有带类型参数的工具 (函数) ⋅模型输出带结构化参数的函数调用.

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

当模型需要选择调用哪个函数,而不是仅仅填写参数时,优先使用工具调用.如果有10种不同的抽取模式,并且模型必须根据输入选择合适的一个,工具调用可同时提供模式选择和结构化输出.

### 常见失败模式 (常见失败模式)

即使强制执行模式,结构化输出仍然可能以不易察觉的方式失败.

**幻觉值（Hallucinated values）**输出匹配模式,但包含编制的数据.文本写着348美元,模型生成.`{"price": 299.99}`◎模式验证无法发现此类问题:类型正确,值错误――

**枚举混淆（Enum confusion）**您将字段限制为`["in_stock", "out_of_stock", "preorder"]`模型却输出了`"available"`语义正确,但不允许集合内――良好的约束解码可防止这种情况,基于提示词的方法则不能――

**嵌套对象深度（Nested object depth）**根据"深度嵌套模式"的数据,每增加一个嵌套模式,多个模型可能会丢失结构跟踪位置.

**数组长度（Array length）**模型可能产生过多或过少的数组元素.`minItems`和 `maxItems`但并非所有供应商都会在解码层面强制执行.

**可选字段遗漏（Optional field omission）**模型省略了技术上可选的,但对使用场景义重要的段落.即使有时数据缺失,也应在模式中设置为必填,强制模型明确生成.`null`,我知道.

```figure
mx-schema-funnel
```

## 动手实现(建立它)

### 第1步:JSON方案验证器(第一步:JSON方案验证器)

从零构建验证器,检查Python对象是否匹配JSON Schema──它运行在输出端,用于验证合规性──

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

### 第2步:Pydantic 风格的模型转模式(步骤2:Pydantic-Style Model to Schema)

构建最小的类到模式转换器──定义Python类,并自动生成其JSON Schema──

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

### 第3步:约束词元过器(步骤3:限制的代币过器)

模拟约束解码──给定部分 JSON字符串和模式,确定当前位置哪些词类别有效──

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

### 第4步:抽取流水线 (第4步:提取管道)

将全部组件组合为抽取流水线:定义模式,模拟 LLM 生成结构化输出,验证输出,并处理重试――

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

### 第五步:运行完整流水线(第五步:运行全管道)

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

## 实际应用 (使用它)

### 开放AI 结构化输出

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

开放AI的结构化输出模式在内部使用约束解码――模型生成的每个词元都保证产生匹配的Pydantic 模式的输出――无需重试,也无需验证,约束已内置于解码过程――

### 动态工具使用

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

通过工具实现结构化输出.模型发出工具调用,其结构化参数匹配输入_方案.结果相同,只是API接口不同.

### 导师库(导师图书馆)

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

导师 包装任意的LLM 客户端,添加带验证的自动重试. 如果第一次尝试未经验证,它会错误作为上下文发送模型,要求修复输出.

## 交付成果(发送它)

本课产出发 `outputs/prompt-structured-extractor.md`根据给定模式定义,从任意文本中抽取结构化数据――输入 JSON 方案和非结构化文本,它将返回经验的 JSON――

产出`outputs/skill-structured-outputs.md`根据供应商的可靠性要求和模式复杂性,选择合适的结构化输出策略的决策框架.

## 练习(练习)

1. 扩展模式验证器以支持`oneOf`数据必须恰好匹配多种模式中的一个.`Product`或`Service`象征

2. 构建模式差异 (Schema diff) 工具,比较两个模式,区分破坏性变更 (删除必填字段、更改类型) 与非破坏性变更 (添加可选字段、放宽约束) ;;这对生产环境中抽取模式版本管理是必不可少的;;

3. 实现更接近真实情况的约束解码模拟器――给定JSON Schema 和含有100个词元的词表,逐步生成,并在每个位置屏蔽无效词元――测量每个步骤的词表中有效词元的比例――

4. 构建抽取评估套件──创建50条产品描述,人工标签JSON输出──在全部50条上运行抽取流水线,测量精确匹配率、字段级准确率和类型合规性,找出最难正确抽取的字段──

5. 为抽取流水线添加置信度分数 () 信心分数 () ⋅对每个抽取字段估计模型的置信度 () 基于词元概率,或运行3次抽取并测量一致性 () ⋅将低置信度字段标记为需要人工复核――

## 关键术语(关键条款)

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

## 延伸阅读(进一步阅读)

- [OpenAI 结构化输出指南（Structured Outputs Guide）](https://platform.openai.com/docs/guides/structured-outputs)基于JSON方案的OpenAIAPI中
- [Willard 与 Louf，2023：《大语言模型的高效引导式生成》（Efficient Guided Generation for Large Language Models）](https://arxiv.org/abs/2307.09702)简介:概述 论文,介绍如何将JSON Schema编译为有限状态机 (Finite state machine),以实现词元级约束
- [Instructor 文档（Documentation）](https://python.useinstructor.com/)通过任何 LLM 获取结构化输出常用库,提供Pydantic 验证和重试
- [Anthropic 工具使用指南（Tool Use Guide）](https://docs.anthropic.com/en/docs/tool-use)如何通过 JSON Schema input_schema 的工具实现结构化输出
- [JSON Schema 规范（Specification）](https://json-schema.org/)采用所有主要结构化输出系统的模式语言的完整规范
- [Outlines 库（Library）](https://github.com/outlines-dev/outlines)将正则表达式和JSON方案编译为有限状态机的开源约束生成
- [Dong 等：《XGrammar：灵活高效的大语言模型结构化生成引擎》（XGrammar: Flexible and Efficient Structured Generation Engine for Large Language Models，MLSys 2025）](https://arxiv.org/abs/2411.15100)通过下推自动机 (Pushdown Automaton) 编译,以约100ns/词元的速度屏蔽词元──
- [Beurer-Kellner 等：《提示即编程：大语言模型查询语言》（Prompting Is Programming: A Query Language for Large Language Models，LMQL）](https://arxiv.org/abs/2212.06094)文档:LMQL 论文,将约束解码描述为带类型和值约束的查询语言.
- [Microsoft Guidance 框架文档（Framework docs）](https://github.com/guidance-ai/guidance)模板驱动的约束生成,是不依赖供应商的概述和XGrammar 补充方案.
