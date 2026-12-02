# 结构化输出:JSON、模式验证与约束解码(Structured Outputs: JSON, Schema Validation, Constrained Decoding)

> LLM  trả lại dây, ứng dụng cần JSON。 khoảng cách này dẫn đến hệ thống sản xuất sụp đổ, hơn bất kỳ mô hình nào ảo giác都多── cấu trúc xuất khẩu(Structured output) là cây cầu giữa ngôn ngữ tự nhiên và với loại dữ liệu── xử lý đúng, LLM sẽ trở thành API đáng tin cậy; xử lý sai lầm, bạn đã có được vào sáng sớm 3 điểm sử dụng chính thức biểu hiện để phân tích tự do văn bản──

**Type:** Build
**Languages:** Python
**Prerequisites:** 阶段 10，第 01-05 课（从零构建大语言模型，LLMs from Scratch）
**Time:** ~90 分钟
**相关课程（Related）:**阶段 5 · 20(结构化输出与约束解码,Structured Outputs & Constrained Decoding)介绍解码器层面的理论(FSM/CFG 逻辑值处理器、概要、XGrammar) ――本课聚焦生产 SDK 接口(OpenAI `response_format`、Anthropic 工具使用、Instructor) ∼ Nếu bạn muốn hiểu những gì đã xảy ra dưới API, xin hãy đọc trước giai đoạn 5 · 20。

## Học tập mục tiêu (Sự học tập mục tiêu)

- Sử dụng OpenAI và Anthropic API 参数 thực hiện JSON 模式与模式约束输出
- 构建 Pydantic 验证层, từ chối định dạng sai lầm của LLM 输出,并反错误后重试
- 解释约束解码(Cài mã bị hạn chế) làm thế nào ở trình độ từ lệnh bắt buộc tạo JSON hiệu quả, mà không cần xử lý sau
- 设计稳健的抽取提示词, sẽ được chuyển đổi văn bản không cấu trúc thành cấu trúc dữ liệu kiểu mang

## 问题(Vấn đề)

Bạn yêu cầu LLM: từ đoạn văn này中提取产品名称、价格和供应状态──它 trả lời:

```
产品是 Sony WH-1000XM5 耳机，价格为 $348.00，目前有货。
```

Câu trả lời hoàn toàn đúng, nhưng không có ích cho ứng dụng.`{"product": "Sony WH-1000XM5", "price": 348.00, "in_stock": true}`Bạn cần một đối tượng JSON có khóa cụ thể, kiểu và giá trị ràng buộc, chứ không phải là một câu.

 đơn giản là trong các từ gợi ý thêm  với JSON  trả lời──90% 有效; còn lại 10% 时, mô hình sẽ đưa JSON 包在Markdown 代码周, thêm  sau đây là JSON: như vậy mở trắng, hoặc do quá sớm đóng括号 tạo ra ngôn ngữ pháp không hiệu quả JSON── JSON 解析器崩,流水线断裂── bạn thêm thử / trừ 和重试循环, nhưng tái thử đôi khi sẽ tạo ra dữ liệu khác nhau──是, bên ngoài các vấn đề phân giải cũng có nhiều vấn đề phù hợp──

Đây không phải là vấn đề kỹ thuật từ gợi ý, mà là giải mã (decoding) vấn đề. mô hình từ trái đến phải tạo từ từ, trong mỗi vị trí có chứa 100K + 个候选人的词表中选择最可能的下一个词元.`{"price":`, 下一个词元就必须是数字、引号(用于字符串)`null``true``false`hoặc负号, tất cả nội dung khác sẽ tạo ra không hiệu quả JSON. Không bị ràng buộc, mô hình có thể chọn trong một từ ngữ có ý nghĩa hoàn toàn hợp lý, nhưng trên ngữ pháp hoàn toàn sai lầm.

## 概念(The Concept)

### 结构化输出层级(The Structured Output Spectrum)

 Kiểm soát sản xuất cấu trúc có bốn cấp độ, độ tin cậy được nâng cao từng cấp.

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

**基于提示词（Prompt-based）**(用有效 JSON 回答): không có cơ chế bắt buộc. Mô hình thường được tuân theo, nhưng đôi khi sẽ không có.

**JSON 模式（JSON mode）**:API 保证输出为有效 JSON。OpenAI 的 `response_format: { type: "json_object" }`Có thể kích hoạt mô hình này.                                                                                                                                                                                                                                                           

**模式约束模式（Schema mode）**:API 接收 JSON Schema,并保证输出与匹配──2026 年, tất cả các nhà cung cấp chính đều được hỗ trợ bởi:OpenAI `response_format: { type: "json_schema", json_schema: {...} }`(có thể được sử dụng `tool_choice="required"`、Anthropic sử dụng `input_schema`                                                                                                                                                                                                                                                              `response_schema`+ `response_mime_type: "application/json"`◊输出 có các khóa chính xác bạn xác định, loại và vòng.

**约束解码（Constrained decoding）**Trong quá trình tạo, tại mỗi vị trí của từ, giải mã ngăn chặn tất cả sẽ dẫn đến các từ không hiệu quả. Nếu mô hình yêu cầu số, và mô hình sẽ đưa ra chữ cái, hãy đặt tỷ lệ so sánh từ đó thành 0.

### JSON Schema:契约语言(JSON Schema: Ngôn ngữ hợp đồng)

JSON Schema dùng để nói với mô hình (hoặc kiểm chứng) đầu ra phải có cấu trúc nào đó.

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

                                                                                                                                                                                                                                                              `product`、非负数 `price`≈Bộ giá trị ≈`in_stock`, và các chữ cái có thể chọn`categories`Bất kỳ sản phẩm nào không phù hợp đều bị từ chối.

模式能处理复杂情况:嵌套对象、具有指定元素类型的数组、枚举(将字符串限制为特定值) 模式匹配(对字符串应用正则表达式) 和组合器(用于多态输出oneOf、任何Of、allOf) ⋅

### Pydantic 模式(The Pydantic Pattern)

Trong Python, không cần phải viết JSON Schema.

```python
from pydantic import BaseModel

class Product(BaseModel):
    product: str
    price: float
    in_stock: bool
    categories: list[str] = []
```

Đây sẽ tạo ra cùng một JSON Schema trên. Ưu điểm của hướng dẫn viên (tương tự như OpenAI SDK) trực tiếp nhận được Pydantic 模型:传入模型类, được chứng minh qua các ví dụ.

### 函数调用与工具使用(Tác dụng gọi chức năng / Sử dụng công cụ)

Đây là một loại giao tiếp khác của cùng một vấn đề. Bạn không yêu cầu mô hình trực tiếp tạo ra JSON, mà xác định có các loại phân tử kiểu dạng dạng dạng dạng dạng dạng dạng dạng dạng dạng dạng dạng dạng dạng dạng dạng dạng dạng dạng dạng dạng dạng dạng dạng dạng dạng dạng dạng dạng dạng dạng dạng dạng dạng dạng dạng dạng dạng dạng dạng dạng dạng dạng dạng dạng dạng dạng dạng dạng dạng dạng dạng dạng dạng dạng dạng dạng dạng dạng dạng dạng dạng dạng dạng dạng dạng dạng dạng dạng dạng dạng dạng dạng dạng dạng dạng dạng dạng dạng dạng dạng dạng dạng dạng dạng dạng dạng dạng dạng dạng dạng dạng dạng dạng dạng dạng dạng dạng dạng dạng dạng dạng dạng dạng dạng dạng dạng dạng dạng dạng dạng dạng dạng dạng dạng dạng dạng dạng dạng dạng dạng dạng dạng dạng dạng dạng dạng dạng dạng dạng dạng dạng dạng dạng dạng dạng dạng dạng dạng dạng dạng dạng dạng dạng dạng dạng dạng dạng dạng dạng dạng dạng dạng dạng dạng dạng dạng dạng dạng dạng dạng dạng dạng dạng dạng dạng dạng dạng dạng dạng dạng dạng dạng dạng dạng dạng dạng dạng dạng dạng dạng dạng dạng dạng dạng dạng dạng dạng dạng dạng dạng dạng dạng dạng dạng dạng dạng dạng dạng dạng dạng dạng dạng dạng dạng dạng dạng dạng dạng dạng dạng dạng dạng dạng dạng dạng dạng dạng dạng dạng dạng dạng dạng dạng dạng dạng dạng dạng dạng dạng dạng dạng dạng dạng dạng dạng dạng dạng dạng dạng dạng dạng dạng dạng dạng dạng dạng dạng dạng dạng dạng dạng dạng dạng dạng dạng dạng dạng dạng dạng dạng dạng dạng dạng dạng dạng dạng dạng dạng dạng dạng dạng dạng dạng dạng dạng dạng dạng dạng dạng dạng dạng dạng dạng dạng dạng dạng dạng dạng dạng dạng dạng dạng dạng dạng dạng dạng dạng dạng dạng dạng dạng dạng dạng dạng dạng dạng dạng dạng dạng dạng dạng dạng dạng dạng dạng dạng dạng dạng dạng dạng dạng dạng dạng dạng dạng dạng dạng dạng dạng dạng dạng dạng dạng dạng dạng dạng dạng dạng dạng dạng dạng dạng dạng dạng dạng dạng dạng dạng dạng dạng dạng dạng dạng dạng dạng dạng dạng dạng dạng dạng dạng dạng dạng dạng dạng dạng dạng dạng dạng dạng dạng dạng dạng dạng dạng dạng dạng dạng dạng dạng dạng dạng dạng dạng dạng dạng dạng dạng dạng dạng dạng dạng dạng dạng dạng dạng dạng dạng dạng dạng dạng dạng dạng dạng dạng dạng dạng dạng dạng dạng dạng dạng dạng dạng dạng dạng dạng dạng dạng dạng dạng dạng dạng dạng dạng dạng dạng dạng dạng dạng dạng dạng dạng dạng dạng dạng dạng dạng dạng dạng dạng dạng dạng dạng dạng dạng dạng dạng dạng dạng dạng dạng dạng dạng dạng dạng dạng dạng dạng dạng dạng dạng dạng dạng dạng dạng dạng dạng dạng dạng dạng dạng dạng dạng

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

Khi mô hình cần chọn lựa được hàm nào, không chỉ điền vào các tham số, hãy ưu tiên sử dụng công cụ để chọn. Nếu có 10 mô hình rút ra khác nhau, và mô hình phải dựa trên một trong số đó, công cụ có thể cung cấp cùng một thời gian chọn mô hình và cấu trúc ra ra.

### 常见失败模式(Thông thức thất bại phổ biến)

Ngay cả khi có một chế độ thực thi bắt buộc, các sản xuất cấu trúc vẫn có thể thất bại theo cách không dễ dàng nhận thấy.

**幻觉值（Hallucinated values）**: Output matching mode, nhưng chứa dữ liệu được tạo.`{"price": 299.99}` mô hình kiểm tra không thể phát hiện được vấn đề này: loại đúng, giá trị sai

**枚举混淆（Enum confusion）**: 你将字段限制为 `["in_stock", "out_of_stock", "preorder"]`, mô hình xuất khẩu`"available"`语义正确, nhưng không được phép trong tập hợp.

**嵌套对象深度（Nested object depth）**: Depth嵌套模式(4+ 层) sẽ tạo ra nhiều lỗi hơn.

**数组长度（Array length）**Mô hình có thể tạo ra quá nhiều hoặc quá ít các yếu tố số.`minItems`和 `maxItems`Nhưng không phải tất cả các nhà cung cấp đều sẽ thực hiện bắt buộc ở cấp độ giải mã.

**可选字段遗漏（Optional field omission）**Mô hình bỏ qua các lựa chọn kỹ thuật, nhưng là một phần quan trọng đối với sử dụng trường hợp ngữ nghĩa.`null`

```figure
mx-schema-funnel
```

## 动手实现(Construit It)

### 第 1 步: JSON Schema 验证器(Step 1: JSON Schema Validator)

Từ thiết bị kiểm tra cấu trúc, kiểm tra Python đối tượng có phù hợp với JSON Schema không. Nó hoạt động trên đầu ra, để kiểm tra quy định.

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

### 第 2 步:Pydantic 风格的模型转模式(Step 2: Pydantic-Style Model to Schema)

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

### 第 3 步:约束词元过器(Bước 3: Cài lọc mã thông báo bị hạn chế)

模拟约束解码──给定部分 JSON字符串和模式, xác định vị trí hiện tại của các từ nào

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

### 第 4 步:抽取流水线(Bước 4: Đường ống khai thác)

Để kết hợp tất cả các bộ phận để rút dòng nước: định nghĩa mô hình,模拟 LLM 生成结构化输出,验证输出,并处理重试――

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

### 第 5 步:运行完整流水线(Bước 5: Đi đường ống dẫn đầy đủ)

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

## 实际应用( Sử dụng nó)

### OpenAI 结构化输出(OpenAI Structured Outputs)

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

Mô hình đầu ra cấu trúc của OpenAI được sử dụng bên trong sử dụng các mã hóa. Mỗi từ được tạo ra trong mô hình đều đảm bảo có được các mã hóa Pydantic. Không cần thử nghiệm lại, cũng không cần chứng minh, các mã hóa đã được đặt trong quá trình giải mã.

### Antropic 工具使用(Anthropic Tool Use)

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

Antropic  thông qua công cụ sử dụng để thực hiện cấu trúc xuất khẩu.

### Thuê giáo 库(Tổ viện Thuê giáo)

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

Instructor  gói bất kỳ LLM  khách hàng, thêm với chứng chỉ tự động tái thử. Nếu lần đầu tiên không được chứng minh, nó sẽ sai như trên mô hình gửi lại, yêu cầu sửa xuất.

## 交付成果(Ship It)

本课产 出 `outputs/prompt-structured-extractor.md`Một mô hình từ có thể sử dụng được, dựa trên mô hình được định nghĩa từ bất kỳ văn bản nào, lấy dữ liệu cấu trúc.

Còn sẽ xuất hiện`outputs/skill-structured-outputs.md`Theo các yêu cầu độ tin cậy và độ phức tạp của mô hình, lựa chọn phù hợp khung quyết định về chiến lược sản xuất cấu trúc.

## 练习(Các bài tập)

1.  mở rộng mô hình chứng minh để hỗ trợ `oneOf`(Data phải phù hợp với một trong nhiều mô hình)  Nó được sử dụng để xử lý nhiều mô hình xuất, ví dụ: một đoạn có thể được cấu trúc khác nhau `Product`Hoặc`Service`Đối tượng:

2. 构建模式差异 (Schema diff) 工具, comparison of two modes,区分破坏性变更 (Bài phân biệt các mô hình khác nhau, phân biệt các mô hình khác nhau, phân biệt các mô hình khác nhau, phân biệt các mô hình khác nhau, phân biệt các mô hình khác nhau, phân biệt các mô hình khác nhau, phân biệt các mô hình khác nhau, phân biệt các mô hình khác nhau, phân biệt các mô hình khác nhau, phân biệt các mô hình khác nhau, phân biệt các mô hình khác nhau, phân biệt các mô hình khác nhau, phân biệt các mô hình khác nhau, phân biệt các mô hình khác nhau, phân biệt các mô hình khác nhau, phân biệt các mô hình khác nhau, phân biệt các mô hình khác nhau, phân biệt các mô hình khác nhau, phân biệt các mô hình khác nhau, phân biệt các mô hình khác nhau, phân biệt các mô hình khác nhau, phân biệt các mô hình khác nhau, phân biệt các mô hình khác nhau, phân biệt các mô hình khác nhau, phân biệt các mô hình khác nhau, phân biệt các mô hình khác nhau, và các mô hình thức khác nhau, và các mô hình thức khác nhau.

3. 实现接近真实情况的约束解码模拟器──给定 JSON Schema 和含 100 个词元(字母、数字、标点、关键词) của biểu thức, từng bước được tạo ra, và ở mỗi vị trí được屏蔽 không hiệu quả từ ngữ── đo tỷ lệ từ ngữ có hiệu lực trong mỗi bước biểu thức──

4. 构建抽取评估套件──创建50条产品描述,人工标签 JSON 输出──在全部50条上运行抽取流线,测量精确匹配率、字段级准确率和类型合规性,找出最难正确抽取的字段──

5. Để rút dòng nước thêm  độ tin cậy 分数 (Confidence scores) ── đối với mỗi 抽取字段 ước tính mô hình của 置信度 (Trustedness) ── dựa trên tỷ lệ tỷ lệ, hoặc vận hành 3 lần rút và đo kết hợp (Trustedness) ── sẽ được đánh dấu thấp 置信度字段 để cần nhân tạo tái tạo──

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

## 延伸阅读(Vì tiếp tục đọc)

- [OpenAI 结构化输出指南（Structured Outputs Guide）](https://platform.openai.com/docs/guides/structured-outputs)OpenAI API dựa trên JSON Schema
- [Willard 与 Louf，2023：《大语言模型的高效引导式生成》（Efficient Guided Generation for Large Language Models）](https://arxiv.org/abs/2307.09702):Outlines 论文,介绍 làm thế nào để tạo JSON Schema 编译为有限状态机(Finite state machine), để thực hiện từ元级约束
- [Instructor 文档（Documentation）](https://python.useinstructor.com/)Từ bất kỳ LLM  thu được cấu trúc xuất phát từ thư viện thường sử dụng, cung cấp Pydantic 验证和重试
- [Anthropic 工具使用指南（Tool Use Guide）](https://docs.anthropic.com/en/docs/tool-use):Claude  làm thế nào để sử dụng các công cụ của JSON Schema input_schema để thực hiện cấu trúc xuất
- [JSON Schema 规范（Specification）](https://json-schema.org/): quy định đầy đủ của tất cả các hệ thống đầu ra cấu trúc chính được sử dụng
- [Outlines 库（Library）](https://github.com/outlines-dev/outlines):将正则表达式和JSON Schema 编译为有限状态机的开源约束生成
- [Dong 等：《XGrammar：灵活高效的大语言模型结构化生成引擎》（XGrammar: Flexible and Efficient Structured Generation Engine for Large Language Models，MLSys 2025）](https://arxiv.org/abs/2411.15100): 当前先进的语法引擎,通过下推自动机(Pushdown automaton)编译,以约100 ns / 词元的速度屏蔽词元──
- [Beurer-Kellner 等：《提示即编程：大语言模型查询语言》（Prompting Is Programming: A Query Language for Large Language Models，LMQL）](https://arxiv.org/abs/2212.06094):LMQL 论文,将约束解码描述为带类型和值约束的查询语言──
- [Microsoft Guidance 框架文档（Framework docs）](https://github.com/guidance-ai/guidance): Module:Driving of constraints generated, is not dependent on the provider's Outlines 和 XGrammar  bổ sung các chương trình.
