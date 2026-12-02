# 工具使用与函数调用 (Uso de ferramentas e função chamada)

> Toolformer(Schick 等人,2023) iniciou a sua própria vigilância 工具标注(Auto-supervisado anotação de ferramenta)。Berkeley Function Calling Leaderboard V4(Patil 等人,2025) estabeleceu o padrão de 2026: 40% 智能体式(Agentic)、30% 多轮(Multi-turn)、10% 真实请求(Live)、10% 合成请求(Non-live)、10% 幻觉(Hallucinação)。单轮调用已解决,但记忆、动决策和长程工具尚未链解决──

**Type:** Build
**Languages:** Python (stdlib)
**Prerequisites:** 阶段 14 · 01（智能体循环，Agent Loop）、阶段 13 · 01（深入函数调用，Function Calling Deep Dive）
**Time:** ~60 分钟

## Objectivos de aprendizagem)

- 解释 Toolformer 的自监督训练信号: só após a execução do instrumento reduzir a seguinte palavra元损失, é que o instrumento é mantido em seu rótulo.
- Explicar as cinco categorias de avaliação do BFCL V4, bem como as suas medidas.
- Utilize padrão de implementação de ferramentas, registro, apoio estrutura definição, esquema, verificação, parametros, transformação e execução.
- 诊断 2026年三个未解决问题:长时程工具链、动态决策和记忆──

## 问题(O problema)

O modelo pode prever a função correta de um usuário? o modelo pode usar ferramentas conectadas em 40 passos, usar memórias, lidar com um ambiente de observação, recuperar de falhas de ferramentas e não criar ferramentas que não existem?

Toolformer  estabeleceu a linha de base: o modelo pode ser usado através do auto-supervisão. BFCL V4 define o objetivo de avaliação de 2026 ⋅ a diferença entre os dois, é o espaço de produção de inteligentes.

## 概念(O conceito)

### O novo programa é o de "Show Me" (em inglês).

O pensamento é: deixar o modelo em seu próprio prep training linguagem sobre a etiquetação de linguagem candidata API 调用── executar cada linguagem candidata, somente quando a perda de palavras após o resultado da ferramenta se reduz, é que manter o tag.

 Ferramentas abrangentes incluem calculador, sistema de perguntas e respostas, motor de busca, traductor e calendário.

O resultado em termos de escala é: o uso de ferramentas aumenta e surge à medida que a escala aumenta. Os modelos menores serão afetados negativamente pela marcação de ferramentas, enquanto os modelos maiores serão beneficiados. Isso explica por que o modelo da linha de frente de 2026 inclui uma capacidade de uso de ferramentas poderosa, enquanto a maioria dos modelos 7B precisa de ferramentas visíveis para usar o talento de modulação confiável.

### Berkeley Função chamada Leaderboard V4(Patil 等人, ICML 2025)

A BFCL é um padrão de avaliação de fatos de 2026:

- **智能体式（Agentic，40%）**O sistema de informação é um sistema de informação que permite a informação e a informação.
- **多轮（Multi-Turn，30%）**:包含工具链的交互式对话──
- **真实请求（Live，10%）**: user submits of real提示词, distribuição mais difícil.
- **合成请求（Non-Live，10%）**: sinteteto test usage casos
- **幻觉（Hallucination，10%）**O que é que é que é o que é que é?

V3 introduziu avaliação baseada em estado: após uma série de ferramentas de avaliação, a verificação do estado real da API, por exemplo, foi criado um arquivo, em vez de um arquivo de análise de ferramentas de avaliação.

A principal descoberta para 2026 é: a função de rodagem única está quase resolvida.

### 工具结构定义 (esquema de ferramentas)

Cada fornecedor tem sua própria estrutura definida (Schema) ∙ Details diferentes, mas a estrutura geral é a mesma:

```
name: string
description: string（它做什么，何时使用）
input_schema: JSON Schema (properties, required, types, enums)
```

Antropico  пряма употреба `input_schema`,OpenAI Utilizá-lo `function.parameters`◊ ambos aceitam JSON  estrutura definição ◊ JSON Schema) ◊ descrição ◊ essencial: modelo através de leitura descrição escolher ferramentas certas ◊ descrição de ferramentas ruins é a principal causa de erro de ferramentas falhas ◊

### 参数验证(validação do documento)

Não acredite em qualquer instrumento.

1. **类型强制转换（Type coercion）。**结构定义要求整数时,模型可能返回字符串5──无歧义时转换,有歧义时拒绝──
2. **枚举验证（Enum validation）。**Se estrutura definir requisitos `status in {"open", "closed"}`, e modelo de saída`"in_progress"`, deve retornar a explicação do erro e rejeitar.
3. **必填字段（Required fields）。**缺少必填字段 -> 立即向模型反错误观察结果, não um colapso.
4. **格式验证（Format validation）。**O número de dados que são enviados para o site de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de

Cada teste falha deve retornar aos resultados de observação estruturada, para que o modelo possa re-tentar com a estrutura correta.

### 并行工具调用(Call paralelas de ferramentas)

现代提供商支持在一个助手轮次内并行调用工具── ciclo é o seguinte:

1. 模型输出 3 个工具调用, cada um com diferentes `tool_use_id`- Não.
2. 运行时执行它们,若相互独立则并行执行──
3. Cada resultado como `tool_result`块返回,并通过 `tool_use_id`- Não.

工程规则: deve ser considerado como um elemento fundamental.

### - Não, não.

工具执行就是沙箱边界──详见第13 阶段 · 26 课──简而言之, cada instrumento deve declarar o seu alcance de leitura, acesso à rede, tempo e limite de memória.`run_shell(cmd)`É um sinal de perigo;`git_status()`Mais seguro.

```figure
tool-routing
```

## 动手实现(Construir)

`code/main.py` Realização do Registro de Ferramentas com forma de sistema de produção:

- 仅使用标准库、支持 JSON 结构定义(JSON Schema)子集的验证器──
- Registrar ferramentas quando contêm descrição 输入结构定义 Schema) 超时和执行器──
- 参数强制转换与枚举验证──
- 带关联标识的并行工具分派──
- 将错误观察结果表示为结构化字符串──

运行:

```
python3 code/main.py
```

轨迹 mostrando um pequeno intelectual em uma mesma rodada de manipulação de três ferramentas, uma das quais utiliza intencionalmente um formato erróneo, por isso foi rejeitado, e recebeu um modelo que pode ser descrito de acordo com essa ação errôneo.

## 实际应用(Use It)

Antropic、OpenAI、Gemini、Bedrock Cada um tem sua própria estrutura de ferramentas definida (Schema) ∼Needs to support multiple providers, using transformation layer, such as OpenAI Agents SDK、Vercel AI SDK、LangChain 工具适配器。BFCL é referência基准测试; se ferramentas são usadas como o produto núcleo, entrega deve ser testada como um corpo inteligente。

## 交付成果(Enviá-lo)

`outputs/skill-tool-registry.md`Para um determinado domínio de tarefa gerar o catálogo de ferramentas, estrutura definição, esquema e registro, contendo descrição de qualidade de verificação: a descrição de cada ferramenta diz que o modelo quando o usa?

## 练习(Exercícios)

1. 添加无操作(No-op) ferramenta, fazer o modelo capaz de manifestamente recusar o uso de outros instrumentos── em análises de BFCL em testes de visão.
2. 实现字符串形式整数和浮点数的参数强制转换――de onde começar, a transformação forçada oculta o verdadeiro erro?
3. 添加每工具超时和断器(Circuit breaker): continuamente 3 vezes após o fracasso, 60 segundos em recusar o uso da ferramenta.
4. 阅读BFCL V4 说明──select a category, e.g. 多轮,将将10 个示例提示词交给智能体运行,报告通过率──
5. O Pydantic/Zod encontrou quais versões de brinquedos estavam perdidas?

## 关键术语(Condimentos-chave)

| 术语（Term） | 常见说法 | 实际含义 |
|------|----------------|------------------------|
| 函数调用（Function calling） | “工具使用” | 以结构化输出发起工具调用，并验证其是否符合结构定义（Schema） |
| Toolformer | “自监督工具标注” | Schick 于 2023 年提出，保留结果能够降低下一词元损失的工具调用 |
| BFCL | “Berkeley Function Calling Leaderboard” | 2026 年基准：40% 智能体式、30% 多轮、10% 真实请求、10% 合成请求、10% 幻觉 |
| 工具结构定义（Tool schema） | “面向模型的函数签名” | name、description 和参数的 JSON 结构定义（JSON Schema） |
| tool_use_id | “关联标识（Correlation ID）” | 将工具调用与其结果绑定，对并行分派必不可少 |
| 幻觉检测（Hallucination detection） | “知道何时不调用” | V4 类别：没有适用工具时拒绝调用 |
| 参数强制转换（Argument coercion） | “字符串转整数修复” | 针对可预见的不符合结构定义（Schema）的输入进行有限修复，有歧义则拒绝 |
| 沙箱隔离（Sandboxing） | “工具执行边界” | 每工具的读写范围、网络、超时和内存上限 |

## 延伸阅读(Ler mais)

- [Schick 等人，Toolformer（arXiv:2302.04761）](https://arxiv.org/abs/2302.04761)O que é que é o "auto-registro"?
- [Berkeley 函数调用排行榜（Berkeley Function Calling Leaderboard，V4）](https://gorilla.cs.berkeley.edu/leaderboard.html):2026  avaliação基准──
- [Anthropic，工具使用文档（Tool use documentation）](https://platform.claude.com/docs/en/agent-sdk/overview)O processo de desenvolvimento de um ambiente de produção é um processo de desenvolvimento de um ambiente de produção.
- [OpenAI Agents SDK 文档（Docs）](https://openai.github.io/openai-agents-python/)Função: tipo de ferramenta e mecanismo de protecção
