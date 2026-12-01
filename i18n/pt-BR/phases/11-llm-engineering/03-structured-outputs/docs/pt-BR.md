# 结构化输出:JSON、模式验证与约束解码(Output estruturado: JSON, Validação de esquema, decodificação restrita)

> LLM  retornar a ficha, aplicação precisa JSON. Essa diferença levou ao colapso do sistema de produção, mais do que qualquer modelo.

**Type:** Build
**Languages:** Python
**Prerequisites:** 阶段 10，第 01-05 课（从零构建大语言模型，LLMs from Scratch）
**Time:** ~90 分钟
**相关课程（Related）:**阶段 5 · 20(struktur化输出与约束解码,Structured Outputs & Constrained Decoding)介绍解码器层面的理论(FSM/CFG 逻辑值处理器、概要、XGrammar)`response_format`、Antropic 工具使用、Instructor) ── Se quiser entender o que aconteceu sob a API, por favor, leia primeiro a fase 5 · 20──

## Objectivos de aprendizagem)

- Utilize OpenAI e API Antropic parâmetros para implementar JSON  mode e mode 约束输出
- Construir Pydantic 验证层, rejeitar format error of LLM 输出,并反错误后重试
- 解释约束解码(Codificação restringida) como em nível de palavras forçar a geração de JSON válido, sem necessidade de processamento posterior
- 设计稳健的抽取提示词, será um texto não estruturado confiável para ser transformado em tipos de estrutura de dados

## 问题(O problema)

Você requer LLM: de este artigo 中提取产品名称、价格和供应状态──它回答:

```
产品是 Sony WH-1000XM5 耳机，价格为 $348.00，目前有货。
```

A resposta é totalmente correta, mas não é útil para a aplicação.`{"product": "Sony WH-1000XM5", "price": 348.00, "in_stock": true}`◊ Você precisa de um objeto JSON com um tipo e valor específicos de chave, mas não de uma frase.

O esquema simples é adicionado em palavras de sugestão com JSON 回答──90% 时有效; no restante 10% 时有效, o modelo coloca o JSON 包在Markdown 代码周 中, adicionando 以下是 JSON:这样的开场白,或因过早闭括号而产生语法无效的 JSON──── JSON 解析器崩,流水线中断──你添加尝试/除和重试循环,但重试有时会产生不同数据──是,除了解析问题之外,还有更多的一致性问题──

Não é um problema de engenharia de palavras, mas sim um problema de decodificação. O modelo gera palavras de esquerda para direita, em cada posição, a partir de 100K + de palavras de candidatos para escolher o próximo possível.`{"price":`, 下一个词元就必须是数字、引号( para usar字符串)`null`- Não.`true`- Não.`false`Ou negativo, todo o resto do conteúdo será inefficiente JSON. Sem restrições, o modelo pode escolher um significado em inglês completamente razoável, mas completamente errado em linguagem.

## 概念(O conceito)

### 结构化输出层级(O Espectro Estruturado de Saídas)

O controlo estruturado de saída tem quatro níveis, a confiabilidade aumenta gradualmente.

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

**基于提示词（Prompt-based）**(用有效 JSON 回答): não há mecanismo forçado. O modelo é normalmente seguido, mas às vezes não será.

**JSON 模式（JSON mode）**API: Garantia de saída para JSON.OpenAI `response_format: { type: "json_object" }`Pode ser ativado este modo.

**模式约束模式（Schema mode）**O API recebe JSON Schema,并保证输出与之匹配──2026 年, todos os principais fornecedores estão nativos apoiados:OpenAI `response_format: { type: "json_schema", json_schema: {...} }`(Também pode ser adotada `tool_choice="required"`)、Antropic Utilizations `input_schema`                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                             `response_schema`+ `response_mime_type: "application/json"`◊ Output possui o tipo e o tipo de chave definido.

**约束解码（Constrained decoding）**No processo de geração, em cada posição de um termo, o descifrador impede que todos os dados sejam emitidos sem efeito. Se o modelo requer números, e o modelo está prestes a emitir letras, a probabilidade do termo é definida como zero. O modelo só pode gerar um termo que vai para o resultado.

### JSON Schema:契约语言(JSON Schema: A linguagem do contrato)

JSON Schema Usado para dizer modelo (ou verificação) saída deve ter alguma estrutura. Todos os principais sistemas estruturados de saída usam isso.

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

Este modelo especifica que o output deve ser um objeto, contendo letras.`product`Não negativos`price`Valores`in_stock`, bem como um número seletivo de caracteres `categories`Qualquer saída que não coincida será rejeitada.

模式能处理复杂情况:嵌套对象、具有指定元素类型的数组、枚举(将字符串限制为特定值) 模式匹配(对字符串应用正则表达式) 和组合器(用于多态输出oneOf、任何Of、allOf) ⋅

### Pydantic 模式(O padrão pidantico)

Em Python, não é necessário escrever JSON Schema. Define um modelo Pydantic, ele vai gerar um modelo para você.

```python
from pydantic import BaseModel

class Product(BaseModel):
    product: str
    price: float
    in_stock: bool
    categories: list[str] = []
```

Este gerará o mesmo esquema JSON que acima. Instructor 库( bem como OpenAI SDK) recebe diretamente Pydantic 模型:传入模型类, obtém exemplos de experiência verificada.

### 函数调用与工具使用 (Função chamada / Utilização de ferramentas)

É outro tipo de interface para o mesmo problema. Você não requer que o modelo gere diretamente JSON, mas define com o tipo de ferramenta.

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

Quando o modelo precisa escolher qual função é utilizada, não apenas para preencher os parâmetros, é necessário utilizar o instrumento de manipulação em primeiro lugar. Se existirem 10 diferentes modos de extração, o modelo deve ser utilizado de acordo com um método de seleção de entrada adequado, o instrumento de manipulação pode fornecer simultaneamente um modelo de seleção e um resultado estruturado.

### 常见失败模式(Comuns modos de falha)

Mesmo que o modo de execução forçoso, a saída estruturada ainda pode falhar de forma pouco perceptiva.

**幻觉值（Hallucinated values）**O texto diz: 348 dólares, mas não é gerado.`{"price": 299.99}` Modelo de avaliação não pode encontrar esse problema: tipo correcto, valor errado.

**枚举混淆（Enum confusion）**Você vai ficar limitado por isso.`["in_stock", "out_of_stock", "preorder"]`O modelo é o de saída.`"available"`◊语义正确, mas não permitido dentro do conjunto.

**嵌套对象深度（Nested object depth）**A cada aumento de uma camada de emplacamento, há mais um modelo que pode perder a localização de seguimento da estrutura.

**数组长度（Array length）**Modelo pode gerar muito ou muito pouco de elementos de um conjunto.`minItems`和 `maxItems`Mas nem todos os fornecedores executam obrigatoriamente a resolução do código.

**可选字段遗漏（Optional field omission）**O modelo é um padrão de utilização que é muito importante para a utilização de cenários. Mesmo que os dados tenham sido mantidos, também deve ser definido como um modelo obrigatório.`null`- Não.

```figure
mx-schema-funnel
```

## 动手实现(Construir)

### 第 1 步: JSON Schema 验证器(Passo 1: Validador de esquema JSON)

A partir do zero construção verificador, verificar Python para saber se os objetos correspondem ao JSON Schema.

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

### 第 2 步:Pydantic 风格的模型转模式(Étapes 2: Modelo de estilo pidantico para esquema)

构建最小的类到模式转换器── define Python 类,并自动生成其 JSON Schema──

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

### 第 3 步:约束词元过器(Passo 3: Filtro de tokens restringido)

模拟约束解码──给定部分 JSON 字符串和模式, determinar quais palavras do seu actual local são válidas──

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

### 第 4 步:抽取流水线(Passo 4: Pipeline de extracção)

Para a análise de dados, a análise de dados deve ser feita em uma análise de dados.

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

### 第 5 步:运行完整流水线(Passo 5: Execute o oleoduto completo)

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

### OpenAI 结构化输出(OpenAI Outputs estruturados)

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

O modelo de saída estruturada do OpenAI está em uso interno de um bloco de código. Cada palavra gerada pelo modelo garante a produção de um correspondente Pydantic.

### Antropic 工具使用(Uso de Ferramentas Antropicas)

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

Antropic 通過工具使用实现结构化输出──模型发出工具调用,其结构化参数匹配 input_schema──结果相同,只是API 接口不同──

### Instructor 库(Instructor Library)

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

Instructor  embalagem qualquer LLM  cliente, adicionar testes automáticos de testes.

## 交付成果(Enviá-lo)

本课产 出 `outputs/prompt-structured-extractor.md`Um modelo de palavra de dica, de acordo com um padrão definido, extrai dados estruturados de qualquer texto.

Também vai surgir.`outputs/skill-structured-outputs.md`O quadro de decisão da estratégia de saída estruturada adequada é escolhido de acordo com as exigências de confiabilidade e complexidade do fornecedor.

## 练习(Exercícios)

1.                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                              `oneOf`(data deve ser adequada a um dos vários modos)  É usado para processar vários modos de saída, por exemplo, um`Product`Ou `Service`Objeto:

2. 构建模式差异 (Schema diff) 工具, comparar dois modelos, distinguir mudanças destrutivas (Delete) 删除必填字段、改改类型) com mudanças não destrutivas (Add choices 字段、放宽约束) ;;

3. 实现更接近真实情况的约束解码模拟器──给定 JSON Schema 和含 100 个词元(字母、数字、标点、关键词) do vocabulário, gerado gradualmente, e em cada posição屏蔽无效词元── medir a proporção de palavras válidas em cada passo do vocabulário──

4. Construir conjuntos de avaliação de extração. Criação de 50 artigos Descrição de produtos, marcas artificiais JSON 输出.

5. Para extrair fluxo de água adicionar o índice de confiança (confiança) ── para cada extrair um índice de confiança (confiança) ── para cada um dos índices de confiança (confiança) ── para cada um dos índices de confiança (confiança) ── para cada um dos índices de confiança (confiança) ── para cada um dos índices de confiança (confiança) ── para cada um dos índices de confiança (confiança) ── para cada um dos índices de confiança (confiança) ── para cada um dos índices de confiança (confiança) ── para cada um dos índices de confiança (confiança) ── para cada um dos índices de confiança (confiança) ── para cada um dos índices de confiança (confiança) ── para cada um dos índices de confiança (confiança) ── para cada um dos índices de confiança (confiança) ── para cada um índice de confiança (confiança) ── para cada um índice de confiança (confiança) ── para cada um índice de confiança (confiança) ── para cada um índice de confiança (confiança)   

## 关键术语(Condimentos-chave)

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

## 延伸阅读(Ler mais)

- [OpenAI 结构化输出指南（Structured Outputs Guide）](https://platform.openai.com/docs/guides/structured-outputs)OpenAI API baseado em JSON Schema
- [Willard 与 Louf，2023：《大语言模型的高效引导式生成》（Efficient Guided Generation for Large Language Models）](https://arxiv.org/abs/2307.09702)Outlines 论文,介绍 como fazer JSON Schema 编译为有限状态机(Finite state machine), para realizar o seu
- [Instructor 文档（Documentation）](https://python.useinstructor.com/)A partir de qualquer LLM  obter estruturas de saída de base de uso habitual, fornecer Pydantic 验证和重试
- [Anthropic 工具使用指南（Tool Use Guide）](https://docs.anthropic.com/en/docs/tool-use):Claude  como usar o instrumento de JSON Schema input_schema para implementar a estruturação de saída
- [JSON Schema 规范（Specification）](https://json-schema.org/): todas as principais estruturas de saída de sistemas de adoção de modalidade linguagem de especificações completas
- [Outlines 库（Library）](https://github.com/outlines-dev/outlines):将正则表达式和JSON Schema 编译为有限状态机的开源约束生成
- [Dong 等：《XGrammar：灵活高效的大语言模型结构化生成引擎》（XGrammar: Flexible and Efficient Structured Generation Engine for Large Language Models，MLSys 2025）](https://arxiv.org/abs/2411.15100)O sistema de comunicação é um sistema de comunicação que permite a comunicação de dados.
- [Beurer-Kellner 等：《提示即编程：大语言模型查询语言》（Prompting Is Programming: A Query Language for Large Language Models，LMQL）](https://arxiv.org/abs/2212.06094)O LMQL 论文,将约束解码 descrição como um tipo de consulta de tipo e valor do
- [Microsoft Guidance 框架文档（Framework docs）](https://github.com/guidance-ai/guidance)O modelo de gerenciamento de restrições é independente do fornecedor de Outlines y XGrammar.
