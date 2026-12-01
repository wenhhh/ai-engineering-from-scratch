# 结构化输出:JSON、模式验证与约束解码(المخرجات المهيكلة: JSON, Schema Validation, Restricted Decoding)

> LLM  عودة الخيوط، تطبيقات تحتاج JSON. هذا الفجوة أدت إلى انهيار النظام الإنتاجي، أكثر من أي نموذج تخيلات.

**Type:** Build
**Languages:** Python
**Prerequisites:** 阶段 10，第 01-05 课（从零构建大语言模型，LLMs from Scratch）
**Time:** ~90 分钟
**相关课程（Related）:**阶段 5 · 20(结构化输出与约束解码,Structured Outputs & Constrained Decoding)介绍解码器层面的理论(FSM/CFG 逻辑值处理器、概要、XGrammar)`response_format`、Anthropic 工具使用、Instructor) ‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬

## 學习目標 (تعليم أهداف)

- استخدام OpenAI و API الأنثروبية 参数 لتحقيق JSON 模式和模式约束输出
- 构建 Pydantic 验证层,拒绝格式错误的LLM 输出,并反错误后重试
- 解释约束解码(تشفير مقيد) كيفية في درجة الكلمات القوة لتوليد JSON فعالة ، ودون حاجة بعد المعالجة
- 设计稳健的抽取提示词, سيتم تحويل المستند غير المهيكلي بشكل موثوق إلى نوع من البيانات

## مشكلة (المشكلة)

أنت تطلب ماجستير في العلوم: من هذا المقال中提取产品名称、价格和供应状态‬

```
产品是 Sony WH-1000XM5 耳机，价格为 $348.00，目前有货。
```

هذا الإجابة صحيحة تماماً، لكن لا فائدة لها من التطبيق.`{"product": "Sony WH-1000XM5", "price": 348.00, "in_stock": true}`◊ تحتاج إلى كائن JSON مع نوع محدد والقيمة مقيدة، وليس جملة واحدة‬

الحل البسيط هو إضافة  باستخدام JSON ‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬

هذا ليس مشكلة في مجال المهنية، بل مشكلة في حل الكلمات، والتي تتمثل في إصدار الكلمات من اليسار إلى اليمين، في كل موقع من 100K + كلمات المرشحين.`{"price":`, Next a word元就必须是数字、引号(用于字符串)`null`.`true`.`false`أو负号، فإن المحتويات الأخرى ستنتج بلا فعالية JSON. بدون قيود، يمكن أن يختار النموذج كلمة إنجليزية ذات معنى معقول تماما، ولكن خطأ تماما في اللغة.

## مفهوم (المفهوم)

### 结构化输出层级(المتعدد المكونات المتعددة للإنتاج)

التحكم في الإصدار والإصدار المهيكلي له أربع مستويات، وتحسين الوقوف على الوصول إلى المعدات التدريبية.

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

**基于提示词（Prompt-based）**( باستخدام JSON فعالة 回答): لا يوجد آلية إلزامية. النموذج عادة ما يتبع، ولكن في بعض الأحيان لن يكون.

**JSON 模式（JSON mode）**:API保证输出为有效 JSON。OpenAI 的 `response_format: { type: "json_object" }`يمكن تمكين هذا النموذج.

**模式约束模式（Schema mode）**:API 接收 JSON Schema,并保证输出与之匹配──2026 年,所有主要供应商都原生支持:OpenAI 的 `response_format: { type: "json_schema", json_schema: {...} }`(يمكن أيضاً استخدامها)`tool_choice="required"`استخدام الأنثروپي`input_schema`                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                             `response_schema`+ `response_mime_type: "application/json"` النفذ مع المفاتيح المحددة وتلك التي تحددها

**约束解码（Constrained decoding）**في عملية التوليد، في كل مكان من الكلمات، فإن الحمضات تُحجب جميعها تؤدي إلى عدم وجود خيارات إصدارية للكلمات. إذا كان النموذج يتطلب رقمًا، بينما النموذج سوف يخرج حرفًا، فلنضع احتمالية الكلمة على صفر. النموذج يمكن أن يخلد فقط الكلمات المنتجة المفعلة.

### مخطط JSON:契约语言(خطة JSON: لغة العقد)

نظام JSON يستخدم لإخبار النموذج (أو الطبقة التحقق) أن المخرج يجب أن يكون له بنية.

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

هذا النموذج ينص على أن المخرج يجب أن يكون كائنًا ، يحتوي على الخطوط`product`、غير负数 `price`قيمة`in_stock`، و عدد من الخطوط المختارة`categories`أي تصدير غير متوافق سيتم رفضه

模式能处理复杂情况:嵌套对象、具有指定元素类型的数组、枚举(将字符串限制为特定值) 模式匹配(对字符串应用正则表达式) 和组合器(用于多态输出oneOf、任何Of、allOf) 

### النمط البيانتيكي

في بايثون، لا حاجة إلى كتابة JSON Schema. تحديد نموذج بيدانتي، فإنه سوف يكون لديك نموذج إنتاج.

```python
from pydantic import BaseModel

class Product(BaseModel):
    product: str
    price: float
    in_stock: bool
    categories: list[str] = []
```

هذا سوف ينتج نفس مخطط JSON أعلاه. المعلم 库(واحدة OpenAI SDK) مباشرة استقبال Pydantic 模型:传入模型类, الحصول على تجربة تجربة مثال.

### 函数调用与工具使用(دعوة الوظيفة / استخدام الأدوات)

هذا هو نوع آخر من المواجهة من نفس المسألة. أنت لا تتطلب أن النموذج يخلق JSON مباشرة، بل تعريف مع مع مع مع مع مع مع مع مع مع مع مع مع مع مع مع مع مع مع مع مع مع مع مع مع مع مع مع مع مع مع مع مع مع مع مع مع مع مع مع مع مع مع مع مع مع مع مع مع مع مع مع مع مع مع مع مع مع مع مع مع مع مع مع مع مع مع مع مع مع مع مع مع مع مع مع مع مع مع مع مع مع مع مع مع مع مع مع مع مع مع مع مع مع مع مع مع مع مع مع مع مع مع مع مع مع مع مع مع مع مع مع مع مع مع مع مع مع مع مع مع مع مع مع مع مع مع مع مع مع مع مع مع مع مع مع مع مع مع مع مع مع مع مع مع مع مع مع مع مع مع مع مع مع مع مع مع مع مع مع مع مع مع مع مع مع مع مع مع مع مع مع مع مع مع مع مع مع مع مع مع مع مع مع مع مع مع مع مع مع مع مع مع مع مع مع مع مع مع مع مع مع مع مع مع مع مع مع مع مع مع مع مع مع مع مع مع مع مع مع مع مع مع مع مع مع مع مع مع مع مع مع مع مع مع مع مع مع مع مع مع مع مع مع مع مع مع مع مع مع مع مع مع مع مع مع مع مع مع مع مع مع مع مع مع مع مع مع مع مع مع مع مع مع مع مع مع مع مع مع مع مع مع مع مع مع مع مع مع مع مع مع مع مع مع مع مع مع مع مع مع مع مع مع مع مع مع مع مع مع مع مع مع مع مع مع مع مع مع مع مع مع مع مع مع مع مع مع مع مع مع مع مع مع مع مع مع مع مع مع مع مع مع مع مع مع مع مع مع مع مع مع مع مع مع مع مع مع مع مع مع مع مع مع مع مع مع مع مع مع مع مع مع مع مع مع مع مع مع مع مع مع مع مع مع مع مع مع مع مع مع مع مع مع مع مع مع مع مع مع مع مع مع مع مع مع مع مع مع مع مع مع مع مع مع مع مع مع مع مع مع مع مع مع مع مع مع مع مع مع مع مع مع مع مع مع مع مع مع مع مع مع مع مع مع مع مع مع مع مع مع مع مع مع مع مع مع مع مع مع مع مع مع مع مع مع مع مع مع مع مع مع مع مع مع مع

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

عندما يحتاج النموذج إلى اختيار أي وظيفة يجب استخدامها ، وليس مجرد ملء العلامات ، ففي المقام الأول استخدام أداة استخدام. إذا كان هناك 10 أنماط استخراج مختلفة ، ويجب أن يكون النموذج على أساس إدخال اختيار مناسب واحد ، ويمكن استخدام الأداة في نفس الوقت لتوفير نمط اختيار ومصدرات هيكلية.

### 常见失败模式(أوضاع الفشل الشائعة)

حتى لو كان هناك نظام إضافي لتنفيذها، فإن الإصدارات المهيكلية قد تفشل بطريقة غير واضحة.

**幻觉值（Hallucinated values）**: النتائج المنسقة، ولكن تحتوي على بيانات مصممة.`{"price": 299.99}` نموذج التحقق لا يمكن اكتشاف هذه المشكلة: نوع صحيح، قيمة خاطئة

**枚举混淆（Enum confusion）**: 你将字段限制为 `["in_stock", "out_of_stock", "preorder"]`، النموذج لا يخرج`"available"`◊语义正确, ولكن لا يسمح داخل مجموع.

**嵌套对象深度（Nested object depth）**: deep depth嵌套模式(4+ 层) سوف تسبب المزيد من الأخطاء. كل مرة تزيد طبقة من嵌套، يمكن أن تخسر المزيد من النماذج مواقع تتبعها.

**数组长度（Array length）**النموذج يمكن أن ينتج أكثر من اللازم أو أقل من اللازم.`minItems`和 `maxItems`ولكن ليس كل المقدمين سيتم تنفيذها على مستوى الحل القسري.

**可选字段遗漏（Optional field omission）**: النموذج ينقص التقنية على الاختيار، ولكن في المجال المستخدم الحصص المهمة. حتى لو كانت هناك غياب في بعض الأحيان، يجب أن يكون في النموذج وضعه كمتطلب، النموذج القسري واضحاً.`null`.

```figure
mx-schema-funnel
```

## 动手实现(بنيها)

### 第 1 步: JSON Schema 验证器(خطوة 1: JSON Schema Validator)

من التكوين التحقق، فحص Python لمعرفة ما إذا كان العنصر يتناسب مع نظام JSON.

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

### 第 2 步:Pydantic 风格的模型转模式(خطوة 2: نموذج النمط البيانتيكي إلى النظام)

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

### 第 3 步:约束词元过器(خطوة 3: مرشح رموز مقيد)

模拟约束解码──给定部分 JSON 字符串和模式,确定当前位置哪些词元类别有效──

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

### 第4 步:抽取流水线(خطوة 4: خط أنابيب استخراج)

أن تكون جميع المكونات المجمعة لقطاع التسريب: تعريف الوضع، ومثابة LLM 生成结构化输出،验证输出،并处理重试──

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

### 第5 步:运行完整流水线(خطوة 5: تشغيل خط الأنابيب الكامل)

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

## 实际应用(استعمل ذلك)

### OpenAI 结构化输出(OpenAI المخرجات المهيكلة)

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

أسلوب إصدار هيكلي OpenAI في داخلية استخدام الحزمة لتفريغها. كل كلمة من النموذج المولد تضمن أن تكون متطابقة مع إصدار النموذج.

### استخدام الأدوات الأنثروبية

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

النظام النموذجي من خلال أدوات استخدام لتحقيق النتائج المُهيكلة.

### مدرب 库(مكتبة المدربين)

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

المعلم  حزمة أي LLM  العملاء، إضافة مع التحقق من التحقق من التحقق من التحقق من التحقق من التحقق من التحقق من التحقق من التحقق من التحقق من التحقق من التحقق من التحقق من التحقق من التحقق من التحقق من التحقق من التحقق من التحقق من التحقق من التحقق من التحقق من التحقق من التحقق من التحقق من التحقق من التحقق من التحقق من التحقق من التحقق من التحقق من التحقق من التحقق من التحقق من التحقق من التحقق من التحقق من التحقق من التحقق من التحقق من التحقق من التحقق من التحقق من التحقق من التحقق من التحقق من التحقق من التحقق من التحقق من التحقق من التحقق من التحقق من التحقق من التحقق من التحقق من التحقق من التحقق من التحقق من التحقق من التحقق من التحقق من التحقق من التحقق من التحقق من التحقق من التحقق من التحقق من التحقق من التحقق من التحقق من التحقق من التحقق من التحقق.

## 交付成果(شحن ذلك)

本课产出 `outputs/prompt-structured-extractor.md`: نموذج كلمة تذكير قابل للرد، وفقا للنموذج المحدد المحدد من أي نص استخراج بيانات هيكلية.

سوف تخرج`outputs/skill-structured-outputs.md`: بناء على متطلبات الموردين والمعقدة في النموذج اختيار إطار القرارات للاستراتيجيات المناسبة للمصادرة الهيكلية.

## 练习(تمارين)

1.  توسيع نموذج التحقق لدعم `oneOf`(البيانات يجب أن تتناسب مع واحدة من أكثر من أنماط)`Product`أو`Service`المُجرد

2. 构建模式差异 (Schema diff) 工具,比较两个模式,区分破坏性变更 (删除必填字段、更改类型) 与非破坏性变更 (添加可选字段、放宽约束) 

3. 实现 closer to the real situation ‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬

4. 构建抽取评估套件──创建50条产品描述,人工标签 JSON 输出──在全部50条上运行抽取流水线,测量精确匹配率、字段级准确率和类型合规性,找出最难正确抽取的字段──

5. لقطاع التقييم النمطية المضافة إلى  اعتمادة 🏼 🏼 على كل قطاع التقييم النمطية التقييم النمطية 🏻 على أساس احتمالية الكلمات، أو النشاط 3 مرات

## 关键术语(شروط مفتاح)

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

## 延伸阅读(تعالي القراءة)

- [OpenAI 结构化输出指南（Structured Outputs Guide）](https://platform.openai.com/docs/guides/structured-outputs): OpenAI API وسط على أساس JSON Schema
- [Willard 与 Louf，2023：《大语言模型的高效引导式生成》（Efficient Guided Generation for Large Language Models）](https://arxiv.org/abs/2307.09702): المخططات 论文,介绍 كيفية وضع نظام JSON 编译为有限状态机(Finite state machine) ، لتحقيق الكلمات
- [Instructor 文档（Documentation）](https://python.useinstructor.com/): من أي ماجستير في التدريس  الحصول على الناتج المنتج المهني، تقديم Pydantic 验证和重试
- [Anthropic 工具使用指南（Tool Use Guide）](https://docs.anthropic.com/en/docs/tool-use):كلود  كيفية استخدام أدوات JSON Schema input_schema لتحقيق الناتج المُهيكلي
- [JSON Schema 规范（Specification）](https://json-schema.org/): كل النظم الرئيسية المهيكلية للإنتاج والإصدار المستخدمة للنظم
- [Outlines 库（Library）](https://github.com/outlines-dev/outlines):将正则表达式和JSON Schema 编译为有限状态机的开源约束生成
- [Dong 等：《XGrammar：灵活高效的大语言模型结构化生成引擎》（XGrammar: Flexible and Efficient Structured Generation Engine for Large Language Models，MLSys 2025）](https://arxiv.org/abs/2411.15100): حالياً متقدمة من محرك اللغة، من خلال أسفل التشغيل الذاتي (Pushdown Automaton)
- [Beurer-Kellner 等：《提示即编程：大语言模型查询语言》（Prompting Is Programming: A Query Language for Large Language Models，LMQL）](https://arxiv.org/abs/2212.06094):LMQL 论文,将约束解码描述为带类型和值约束的查询语言──
- [Microsoft Guidance 框架文档（Framework docs）](https://github.com/guidance-ai/guidance): نموذج محركات التجميع، غير يعتمد على الموردة الخطوط المخططة و XGrammar  إضافة المخططات.
