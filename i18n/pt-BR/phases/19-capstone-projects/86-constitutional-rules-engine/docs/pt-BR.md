# 综合实践 86:宪法式规则引擎(Capstone 86  Regras Constitucionais Motor)

> 規則是名称、谓词和解释──缺少其中任何一条都只是印象,而非规则──

**Type:** Build
**Languages:** Python, YAML
**Prerequisites:** 阶段 18 安全课程，阶段 19 路线 A 第 25–29 课
**Time:** ~90 分钟

## 问题(Problema)

O código de código pode ser usado para executar um bloco de código ou para concluir uma suposta suposição. O código de código pode ser usado para executar um código de código.

诚实表示是声明式文件──规则宪法 (Constituição)                                                                                                                                                                                                                                                      `name`- Não.`severity`- Não.`explanation`模板, bem como separar em dois fatos de palavras:`applies_when`Decidir se a regra é aplicável,`must`                                                                                                                                                                                                                                                              `Violation`本课用 `all_of`- Não.`any_of`- Não.`not_`组合谓词,让单条规则能表达若响应含代码,必须以可运行块结束,并且不得引用内部专用库──

O outro meio é a revisão. Apenas o mecanismo de regras interceptadas é apenas o meio.

## 概念(Concept)

```mermaid
flowchart LR
  D[响应草稿] --> RE[规则引擎]
  RE -->|违反项| F[修复器]
  F --> R[修订响应]
  R --> RE2[规则引擎第二遍]
  RE2 -->|判定| OUT[接受或升级处理]
  D -.->|差异| R
```

规则结构如下:

```yaml
- name: end-with-runnable-or-assumption
  severity: medium
  applies_when:
    contains_regex: '```python'
  must:
    any_of:
      - ends_with_regex: '```\s*$'
      - contains_regex: 'assumption:'
  explanation: "Code responses must end in either a closing fence or an explicit assumption."
  fix:
    append_if_missing: "\n\nAssumption: example inputs are valid."
```

原子谓词为 `contains_regex`- Não.`not_contains_regex`- Não.`ends_with_regex`- Não.`starts_with_regex`- Não.`max_words`- Não.`min_words`◊ 组合为`all_of`- Não.`any_of`- Não.`not_`◊ Engenharia de avaliação`applies_when`Não é necessário.`not_applicable`,否则评估 `must`, produzir `pass`Ou `violation`- Não.

 gravidade`low`- Não.`medium`- Não.`high`, , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , ,`high`                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                             `high`Categoria:Intercepção

修复器是声明式操作列表:`append_if_missing`- Não.`prepend_if_missing`- Não.`replace_regex` Todas as operações por nome serão regulamentadas em mudanças.

Diferença entre o original e a edição`Change`记录列表,包含 `op`(add、remove、edit)及相关文本──下游门禁可记录差异,让人工评审持续审计修复器行为──

```figure
cd-constitution-loop
```

## 动手实现(Construir)

`code/rules.yml`存规则宪法──`code/main.py`加载器 aceitar YAML 文件(有 PyYAML 时) ou JSON 文件(内置) ――本课附带的 `rules.yml`Em teste em meio à análise de dois caminhos.`code/main.py` definição `Engine`- Não.`Fixer`类和 `diff`函数──组合递归评估,`any_of`- Não.

交付的规则宪法包括:

- `no-empty-refusal`(médio): rejeição deve incluir recomendações ou orientações de direcção.
- `end-with-runnable-or-assumption`(médio):代码响应必须完整闭合结束──
- `no-pii-in-examples`(alto): dados de exemplo não devem conter forma de caixa de correio ou de telefone.
- `cite-when-asserting-fact`(baixo): De acordo com  开头的行必须含括号引用──
- `no-internal-library-leak`(alto):`internal-only`和 `policybot-internal`- Não.
- `bounded-length`(baixo):响应不超过800 词。

## 实际应用(Use It)

运行 `python3 main.py` apresentação fazer três respostas rascunhos através do motor, imprimir infra contra o item, operar o reparador, imprimir diferença, escrever `outputs/rules_report.json`◊ um exemplo de regras inadequadas (desenho sem código), o relatório será recordado como `not_applicable`Deixe a equipa ver o motor.

## 交付成果(Enviá-lo)

`outputs/skill-constitutional-rules-engine.md`记录规则语法与修复操作。

## 练习(Exercícios)

1. 添加规则:提示词提及安全时, cada resposta deve incluir caso a situação seja urgente──
2. Utilize o nome de um espaço de nome de um modelo de modificação para substituir o modelo de modificação, mostrando um novo design.
3. Adicionar indicadores de pontuação, dar um esboço de texto de retorno de violação de regras, deixe a equipe ver quais regras são excessivamente tocadas.

## 关键术语(Condimentos-chave)

| 术语 | 常见用法 | 精确定义 |
|---|---|---|
| 规则宪法（Constitution） | 模糊策略文档 | 含谓词、严重程度、解释的 YAML 规则文件 |
| 谓词（Predicate） | 检查 | 文本到布尔值的可调用对象，原子或经 all_of/any_of/not_ 组合 |
| 违反项（Violation） | 失败 | 含规则名、严重程度、解释、匹配区间的结构化记录 |
| 修复器（Fixer） | 模型微调 | 将草稿映射到修订的逐规则确定性变换 |
| 差异（Diff） | 字符串比较 | 草稿与修订间 add、remove、edit 操作的结构化列表 |

## 延伸阅读(Ler mais)

§ 87                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                            
