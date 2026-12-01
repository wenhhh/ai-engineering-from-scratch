# 结构化输出: JSON、模式验证与约束解码(Résultats structurés: JSON, Validation de schéma, Décodage restreint)

> LLM 返回字符串,应用需要 JSON。 cette différence a entraîné l'effondrement du système de production, plus que tout modèle illusion ︎ ︎ ︎ ︎ ︎ ︎ ︎ ︎ ︎ ︎ ︎ ︎ ︎ ︎ ︎ ︎ ︎ ︎ ︎ ︎ ︎ ︎ ︎ ︎ ︎ ︎ ︎ ︎ ︎ ︎ ︎ ︎ ︎ ︎ ︎ ︎ ︎ ︎ ︎ ︎ ︎ ︎ ︎ ︎ ︎ ︎ ︎ ︎ ︎ ︎ ︎ ︎ ︎ ︎ ︎ ︎ ︎ ︎ ︎ ︎ ︎ ︎ ︎ ︎ ︎ ︎ ︎ ︎ ︎ ︎ ︎ ︎ ︎ ︎ ︎ ︎ ︎ ︎ ︎ ︎ ︎ ︎ ︎ ︎ ︎ ︎ ︎ ︎ ︎ ︎ ︎ ︎ ︎ ︎ ︎ ︎ ︎ ︎ ︎ ︎ ︎ ︎ ︎ ︎ ︎ ︎ ︎ ︎ ︎ ︎ ︎ ︎ ︎ ︎ ︎ ︎ ︎ ︎ ︎ ︎ ︎ ︎ ︎ ︎ ︎ ︎ ︎ ︎ ︎ ︎ ︎ ︎ ︎ ︎ ︎ ︎ ︎ ︎ ︎ ︎ ︎ ︎ ︎ ︎ ︎ ︎ ︎ ︎ ︎ ︎ ︎ ︎ ︎ ︎ ︎ ︎ ︎ 

**Type:** Build
**Languages:** Python
**Prerequisites:** 阶段 10，第 01-05 课（从零构建大语言模型，LLMs from Scratch）
**Time:** ~90 分钟
**相关课程（Related）:**阶段 5 · 20( structuration输出与约束解码,Structured Outputs & Constrained Decoding)介绍解码器层面的理论(FSM/CFG 逻辑值处理器、概要、XGrammar)`response_format`、Anthropic 工具使用、Instructor) ── Si vous voulez comprendre ce qui se passe sous API , veuillez d'abord lire étape 5 · 20。

## Objectifs d'apprentissage)

- Utilisation d'OpenAI et d'API anthropic  paramètres pour réaliser JSON  mode et mode
- construire Pydantic 验证层, refuser de format error de LLM 输出,并反错误后重试
- Comment générer à la fois JSON et JSON à la fois ?
- 设计稳健的抽取提示词, sera un texte non structuré traduit de manière fiable en une structure de données de type porté

## 问题(Le problème)

Vous avez besoin de la licence de droit: de ce passage du texte中提取产品名称、价格和供应状态──它回答:

```
产品是 Sony WH-1000XM5 耳机，价格为 $348.00，目前有货。
```

La réponse est tout à fait vraie, mais elle n'est pas utile pour l'application.`{"product": "Sony WH-1000XM5", "price": 348.00, "in_stock": true}`◊ vous avez besoin d'un objet JSON avec un type et une valeur spécifiques de clés, de liens, plutôt que d'une phrase.

Le schéma simple est d'ajouter JSON dans les instructions avec JSON 回答──90% de validité; le reste 10% du temps, le modèle met JSON 包在Markdown 代码周, ajouter以下是 JSON:这样的开场白,或由于过早关括号而产生语法无效的 JSON────JSON 解析器崩,流水线中断──你添加试/except 和重试循环,但重试有时会产生不同数据──是,除了解析问题之外,还出现了一致性问题──

Ceci n'est pas un problème de génération de mots, mais un problème de décoding. Le modèle génère des mots de gauche à droite, dans chaque position, des mots de 100K + de candidats.`{"price":`, , un mot doit être un chiffre, un mot doit être utilisé pour une lettre.`null`- Je suis là.`true`- Je suis là.`false`Ou nég°, tout autre contenu se produira sans effet JSON. Sans restriction, le modèle peut choisir un terme en anglais qui a un sens parfaitement raisonnable, mais qui est complètement erroné.

## 概念(Le concept)

### 结构化输出层级(Le spectre de sortie structurée)

Le contrôle structurel des sorties a quatre niveaux, la fiabilité s'améliore progressivement.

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

**基于提示词（Prompt-based）**( Utiliser JSON 答): aucun mécanisme obligatoire. Le modèle est généralement suivi, mais parfois ne sera pas.

**JSON 模式（JSON mode）**:API garantie de sortie pour une JSON en vigueur.`response_format: { type: "json_object" }`Il est possible de mettre en place ce mode.

**模式约束模式（Schema mode）**:API Recevoir Schema JSON,并保证输出与之匹配──2026 年, tous les principaux fournisseurs sont originaux:OpenAI `response_format: { type: "json_schema", json_schema: {...} }`(également disponible)`tool_choice="required"`)、Anthropic usage `input_schema`                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                             `response_schema`+ `response_mime_type: "application/json"`◊ sortie avec un type et un ensemble précis que vous avez défini.

**约束解码（Constrained decoding）**Dans le processus de production, dans chaque position de mot, le scheduler protège tous les mots qui sont en production. Si le modèle exige un nombre, alors le modèle sort une lettre, la probabilité de ce mot est de zéro. Le modèle ne peut générer que des mots qui sortent efficacement.

### JSON Schema:契约语言(JSON Schema: La langue du contrat)

JSON Schema utilisé pour dire au modèle (ou à l'essai) la sortie doit avoir une structure. Tous les principaux systèmes structurés de sortie l'utilisent.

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

Le mode de production est un objet, contenant des caractères.`product`、 non négatif `price`La valeur`in_stock`, ainsi que le nombre de caractères choisis `categories`Toutes les sorties qui ne correspondent pas seront rejetées.

模式能处理复杂情况:嵌套对象、具有指定元素类型的数组、枚举(将字符串限制为特定值) 模式匹配(对字符串应用正则表达式) 和组合器(用于多态输出oneOf、任何Of、allOf)

### Le modèle Pydantique

Dans Python, vous n'avez pas besoin d'écrire JSON Schema. Définir un modèle Pydantic, il vous sera généré.

```python
from pydantic import BaseModel

class Product(BaseModel):
    product: str
    price: float
    in_stock: bool
    categories: list[str] = []
```

Ceci générera le même schéma JSON que ci-dessus.

### 函数调用与工具使用(Appel à la fonction / Utilisation de l'outil)

C'est une autre interface du même problème. Vous n'avez pas besoin de modèles pour générer directement JSON, mais pour définir avec des outils de type de paramètres.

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

Lorsque le modèle doit choisir quelle fonction utiliser, plutôt que de simplement remplir les paramètres, il faut prioriser l'utilisation des outils.

### 常见失败模式(Les modes communs d'échec)

Même si le mode d'exécution est obligatoire, la sortie structurée peut encore échouer de manière peu perceptible.

**幻觉值（Hallucinated values）**Le modèle est généré par le modèle de production.`{"price": 299.99}` Mode de test ne peut pas trouver ce problème: type correct, valeur erronée.

**枚举混淆（Enum confusion）**Vous allez être limité`["in_stock", "out_of_stock", "preorder"]`Le modèle est en sortie.`"available"`◊语义正确, mais ne sont pas autorisés dans le collection.

**嵌套对象深度（Nested object depth）**Le modèle de mise en place de la structure peut être perdu à chaque fois que la mise en place de la structure est augmentée.

**数组长度（Array length）**Le modèle peut générer trop ou trop peu d'éléments numériques.`minItems`et `maxItems`Mais tous les fournisseurs ne sont pas obligés de le faire au niveau de la déciffrement.

**可选字段遗漏（Optional field omission）**Le modèle a été omis de manière technique, mais il s'agit d'un élément important pour l'utilisation des scénarios.`null`Il y a une autre.

```figure
mx-schema-funnel
```

## 动手实现(Cachez-le)

### 第 1 步: JSON Schema 验证器(Étapes 1: Validateur de schéma JSON)

De la conception de testateur, vérifier Python pour voir si les objets correspondent à JSON Schema.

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

### 第 2 步:Pydantic 风格的模型转模式(Étape 2: Modèle de style pydantique à schéma)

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

### 第 3 步:约束词元过器(Étapes 3: Filtre de jeton restreint)

模拟约束解码──给定部分 JSON 字符串和模式, déterminer quelles sont les classes de mots en vigueur actuellement.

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

### 第 4 步:抽取流水线(Étape 4: Pipeline d'extraction)

Pour les projets de formation, il est nécessaire de mettre en place des programmes de formation et de formation de formation en formation professionnelle.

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

### 第 5 步:运行完整流水线(Étapes 5: Exécuter le pipeline complet)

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

## 实际应用(Utilisez-le)

### OpenAI  structurée输出(OpenAI Structured Outputs)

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

Le mode de sortie structurée d'OpenAI est utilisé à l'intérieur de la résolution du code. Chaque mot généré par le modèle est garanti pour produire une sortie correspondante du mode Pydantic.

### Utilisation de l'outilantantanthropique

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

L'analyse de l'analyse de l'analyse de l'analyse de l'analyse de l'analyse de l'analyse de l'analyse de l'analyse de l'analyse de l'analyse de l'analyse de l'analyse de l'analyse de l'analyse de l'analyse de l'analyse de l'analyse de l'analyse de l'analyse de l'analyse de l'analyse de l'analyse de l'analyse de l'analyse de l'analyse de l'analyse de l'analyse de l'analyse de l'analyse de l'analyse de l'analyse de l'analyse de l'analyse de l'analyse de l'analyse de l'analyse de l'analyse de l'analyse de l'analyse de l'analyse de l'analyse de l'analyse de l'analyse de l'analyse de l'analyse de l'analyse de l'analyse de l'analyse de l'analyse de l'analyse de l'analyse de l'analyse de l'analyse de l'analyse de l'analyse de l'analyse de l'analyse de l'analyse de l'analyse de l'analyse de l'analyse de l'analyse de l'analyse de l'analyse de l'analyse de l'analyse de l'analyse de l'analyse de l'analyse de l'analyse de l'analyse de l'analyse de l'analyse de l'analyse de l'analyse de l'analyse de l'analyse de l'analyse de l'analyse de l'analyse de l'analyse de l'analyse de l'analyse de l'analyse de l'analyse de l'analyse de l'analyse de l'analyse de l'analyse de l'analyse de l'analyse de l'analyse de l'analyse de l'analyse de l'analyse de l'analyse de l'analyse de l'analyse de l'analyse de l'analyse de l'analyse de l'analyse de l'analyse de l'analyse de l'analyse de l'analyse de l'analyse de l'analyse de l'analyse de l'analyse de l'analyse de l'analyse de l'analyse de l'analyse de l'analyse de l'analyse de l'analyse de l'analyse de la base.

### L'instructeur 库(Library de l'instructeur)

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

L'instructeur  emballer arbitrary LLM  clientèle, ajouter avec la vérification de l'auto-retour.

## 交付成果(Envoyez-le)

本课产 出 `outputs/prompt-structured-extractor.md`: un modèle de mot de suggestion réutilisable, selon un modèle défini, extrait des données structurées de tout texte.

Il y aura aussi des produits.`outputs/skill-structured-outputs.md`: en fonction des exigences de fiabilité et de la complexité du modèle, choisir le cadre de décision approprié de la stratégie de production structurée.

## 练习(Les exercices)

1.  élargissement des modes de vérification`oneOf`(les données doivent correspondre à une des plusieurs modes)  Il est utilisé pour traiter les sorties multimodales, par exemple un segment peut être structuré différemment `Product`Ou `Service`Les objets

2. 构建模式差异 (Schema diff) 工具, comparer deux modes, distinguer les modifications destructives (Réduction des modifications nécessaires) 删除必填字段、改型) avec les modifications non destructives (Additional choices 放宽约束) ⋅ Ceci est indispensable à la gestion de la version du mode de production dans l'environnement de production.

3. 实现 de plus près de la réalité 约束解码模拟器──给定 JSON Schema 和含 100 个词元(字母、数字、标点、关键词) du vocabulaire, généré progressivement, et à chaque position éclipsé ineffective词元── mesurer la proportion de mots valides dans chaque étape du vocabulaire──

4. Construire un ensemble d'évaluation de la sortie  Créer 50 articles Déclaration de produit, marquage artificiel JSON 输出── dans les 50 articles sur lesquels la sortie de flux d'eau est effectuée, mesurer le taux de correspondance exact ✓ Classe de précision et type de conformité, trouver les plus difficiles à extraire correctement ✓

5. Pour chaque segment de la production de données, la production de données est basée sur la probabilité de la production ou la conformité des données.

## 关键术语(Conditions clés)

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

## 延伸阅读(Profondir la lecture)

- [OpenAI 结构化输出指南（Structured Outputs Guide）](https://platform.openai.com/docs/guides/structured-outputs):OpenAI API en fonction du schéma JSON
- [Willard 与 Louf，2023：《大语言模型的高效引导式生成》（Efficient Guided Generation for Large Language Models）](https://arxiv.org/abs/2307.09702): Outlines 论文,介绍 comment mettre en œuvre le schéma JSON 编译为有限状态机(Finite state machine), afin de réaliser le
- [Instructor 文档（Documentation）](https://python.useinstructor.com/): à partir de la base de données de l'obtention de l'émission de formation structurée, fournir des certifications et des tests de Pydantic
- [Anthropic 工具使用指南（Tool Use Guide）](https://docs.anthropic.com/en/docs/tool-use):Claude  comment passer avec JSON Schema input_schema
- [JSON Schema 规范（Specification）](https://json-schema.org/): la norme complète de tous les systèmes structurés de production utilisés dans le langage de mode
- [Outlines 库（Library）](https://github.com/outlines-dev/outlines):将正则表达式和JSON Schema 编译为有限状态机的开源约束生成
- [Dong 等：《XGrammar：灵活高效的大语言模型结构化生成引擎》（XGrammar: Flexible and Efficient Structured Generation Engine for Large Language Models，MLSys 2025）](https://arxiv.org/abs/2411.15100)Le mot de passe est le mot de passe de l'écriture de la langue.
- [Beurer-Kellner 等：《提示即编程：大语言模型查询语言》（Prompting Is Programming: A Query Language for Large Language Models，LMQL）](https://arxiv.org/abs/2212.06094):LMQL 论文,将约束解码 description comme étant le langage de requête de type et valeur de la collecte.
- [Microsoft Guidance 框架文档（Framework docs）](https://github.com/guidance-ai/guidance)Le modèle de génération de restrictions est indépendante des lignes directrices et des formules XGrammar.
