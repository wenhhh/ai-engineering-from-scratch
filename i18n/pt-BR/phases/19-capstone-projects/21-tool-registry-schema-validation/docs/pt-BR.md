# 带模式校验的工具注册表(Registro de Ferramentas com Validação de Esquema)

> 智能体无法校验的工具,就不应调用―― Primeiro construir registro e modelo de teste, reconstruir ferramentas――

**Type:** Build
**Languages:** Python, TypeScript
**Prerequisites:** 第 13 阶段第 01–07 课、第 14 阶段第 01 课
**Time:** 约 90 分钟

## Objectivos de aprendizagem)
- 维护工具名称 → 模式 → 处理函数的类型化注册表(Typed Registry),让分派器查询一次后即可信赖──
- 实现 JSON Schema 2020-12 的一个子集,覆盖九成工具调用实际使用的关键字──
- 返回精确的 JSON 指针(JSON Pointer) err err err err err err err err err err err err err err err err err err err err err err err err err err err err err err err err err err err err err err err err err err err err err err err err err err err err err err err err err err err err err err err err err err err err err err err err err err err err err err err err err err err err err err err err err err err err err err err err err err err err err err err err err err err err err err err err err err err err err err err err err err err err err err err err err err err err err err err err err err err err err err err err err err err err err err err err err err err err err err err err err err err err err err err err err err err err err err err err err err err err err err err err err err err err err err err err err err err err err err err err err err err err err err err err err err err err err err err err err err err err err err err err err err err err err err err err err err err err err err err err err err err err err err err err err err err err err err err err err err err err err err err err err err err err err err err err err err err err err err err err err err err err err err err err err err err err err err err err err err err err err err err err err err err err err err err err err err err err err err err err err err err err err err err err err err err err err err err err err err err err err err err err err err err err err err err err err err err err err err err err err err err err err err err err err err err err err err err err err err err err err err err err err err err err err err err err err err err err err err err err err err err err err err err err err err err err err err err err err err err err err err err err err err err err err err err err err err err err err err err err err err err err err err err err err err err err err err err err err err err err err err err err err err err err err err err err err err err err err err err err err err err err err err err err err err err err err err
- Não é evidente que a cobertura é negativa ao reinscrição, pois a cobertura silenciosa causa uma mudança no catálogo de ferramentas de produção.
- 保持校验器为纯函数(Pure Function): sem entrada, saída, tempo dependente ou estado de todo o local, fácil de re-carregar em um regração de dias.

```figure
cf-registry-validate
```

## Por que primeiro construir um registro?

O número de ferramentas registradas em 2026 já ultrapassou a capacidade de capacidade de um modelo individual. Uma estrutura de operação de uma determinada escala será registrada em 200 ferramentas, cada rodada expostas entre 10 e 40 vezes.

Nós devemos evitar: entregar sem padrão de esquema, ou entregar sem padrão de teste.

## 工具记录的结构(Como é um registro de ferramentas)

```text
ToolRecord
  name        : str          （唯一；小写字母、数字、下划线组成的片段以点分隔，例如 snake_case.segment.case）
  description : str          （单行，展示给模型）
  schema      : dict         （JSON Schema 2020-12 子集）
  handler     : Callable     （异步或同步，返回 Any）
  idempotent  : bool         （分派器据此决定是否重试）
  timeout_ms  : int          （覆盖分派器针对单个工具的默认超时）
```

O modelo é o único contato do verificador, a função de processamento é opaca. Nós pretendemos separá-los: o modelo é dados, a função de processamento é código.

## JSON Schema 2020-12 子集(O subconjunto JSON Schema 2020-12)

完整的 2020-12 规范篇幅很长──────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────

```text
type           string / number / integer / boolean / object / array / null
properties     属性名 -> 模式的映射
required       属性名称列表
enum           允许的原始类型值列表
minLength      整数，适用于字符串
maxLength      整数，适用于字符串
pattern        兼容 ECMA-262 的正则表达式，适用于字符串
items          应用于每个数组元素的模式
```

Estes são suficientes para cobrir a interface de aplicativos (API) de necessidade real. Não estamos incluídos em nenhum dos termos (oneOf,all,all,of,of,of,of,of,of,of,of,of,of,of,of,of,of,of,of,of,of,of,of,of,of,of,of,of,of,of,of,of,of,of,of,of,of,of,of,of,of,of,of,of,of,of,of,of,of,of,of,of,of,of,of,of,of,of,of,of,of,of,of,of,of,of,of,of,of,of,of,of,of,of,of,of,of,of,of,of,of,of,of,of,of,of,of,of,of,of,of,of,of,of,of,of,of,of,of,of,of,of,of,of,of,of,of,of,of,of,of,of,of,of,of,of,of,of,of,of,of,of,of,of,of,of,of,of,of,of,of,of,of,of,of,of,of,of,of,of,of,of,of,of,of,of,of,of,of,of,of,of,of,of,of,of,of,of,of,of,of,of,of,of,of,of,of,of,of,of,of,of,of,of,of,of,of,of,of,of,of,of,of,of,of,of,of,of,of,of,of,of,of,of,of,of,of,of,of,of,of,of,of,of,of,of,of,of,of,of,of,of,of,of,of,of,of,of,of,of,of,of,of,of,of,of,of,of,of,of,of,of,of,of,of,of,of,of,of,of,of,

## JSON 指针错误路径(Json caminho de erro de ponteiro)

Quando o teste falha, o testeiro retorna à lista de erros. Cada erro é composto por um caminho de indicação JSON orientado para a entrada.

```text
{"a": {"b": [1, 2, "x"]}}
                    ^
                    /a/b/2
```

模型理解错路径 模型理解错路径 模型理解错路的方法 模型理解错路的方法 模型理解错路的方法 模型理解错路的方法 模型理解错路的方法 模型理解错路的方法 模型理解错路的方法 模型理解错路的方法 模型理解错路的方法 模型理解错路的方法 模型理解错路的方法 模型理解错路的方法 模型理解错路的方法 模型理解错路的方法 模型理解错路的方法 模型理解错路的方法 模型理解错路的方法 模型理解错路的方法 模型要求`args.user.email`, enquanto o modelo transmite o número inteiro, o erro deve incluir`/user/email`和 `expected_type: string`◊ Modelo pode ser modificado na próxima vez, sem necessidade de uma rotina adicional de intercâmbio de linguagem natural.

## Registrar e revogar)

`register(name, schema, handler, **opts)`默认拒绝重复注册;调用者必须传进 `override=True`才能替换── é o básico de运维规范── é o tipo de erro que pode ser observado depois de uma semana.

Registro de inscrição:`get(name)`返回记录,否则抛出异常;`validate(name, args)` Retorno `Ok`Ou err errores de listagem;`names()`按注册顺序返回工具名称──

## 校验器的职责与边界(O que o validador é e não é)

É um tipo de forma recorrente, é uma função pura, não utiliza funções de processamento, não faz tipo de transformação forçada.`"42"`Não pode passar pelo modo de valor numérico, nem vai ficar quieto.

Não é uma fronteira de segurança. Mesmo que a escola seja aprovada, a função de processamento de mal-intenção ainda pode ser violada.

## 结构(Forma)

```mermaid
flowchart TD
    code[你的代码]
    reg[工具注册表 ToolRegistry<br/>name<br/>schema<br/>handler<br/>timeout]
    out[Ok 或错误列表]
    code -->|注册 name、schema、handler| reg
    reg -->|校验 args| out
```

## 代码阅读指南(Como ler o código)

`code/main.py` definição `ToolRegistry`- Não.`ToolRecord`- Não.`ValidationError`和八个校验函数──校验器按 `schema["type"]`分派(带 `enum`O modelo também pode ser usado como um tipo de exame de dados.`ValidationError`列表──顶层遍历器汇总错误, e foi retornando profundamente

`code/tests/test_registry.py`覆盖注册、覆盖、校验成功、携带路径的校验失败, bem como cada palavra-chave no seu grupo.

## 进一步探索(Vamos mais longe)

 completando esta aula, você pode precisar de duas extensões: para o bloco de resolução definido local `$ref`, e através de`additionalProperties: false`严格约束结构──两者都不大,工具目录超过五十工具后也常会加入──为了让文件能一次读完,本课暂不实现──

下一课(第 22 课) Construir JSON-RPC 标准输入输出(Standard Input/Output,studio)传输层,将注册表暴露给模型客户端──再下一课(第 23 课)
