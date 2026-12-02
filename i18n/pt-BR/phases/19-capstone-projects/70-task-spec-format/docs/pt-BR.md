# 任务规格格格式(Formático de especificação de tarefas)

> 评估框架的质量取决于任务遵守的契约――编写任何评分函数前,先固定 JSONL 结构和指标词汇表――

**Type:** Build
**Languages:** Python, TypeScript
**Prerequisites:** 阶段 19 路线 B 基础
**Time:** ~90 分钟

## Objectivos de aprendizagem)

-  definição unificada de JSONL  tarefa registros de modo, abrangendo algoritmos, seleções, execução de código, categorias e libertas.
- 固定封闭的标标题词汇表,让后续课程 ((7173)) pode ser feita em um único parágrafo.
- A redução de padrões de exemplo e regra de processamento posterior é definida como parte da tarefa, e não como parte do operador, fazendo com que o mesmo tipo de palavras em diferentes modelos se correspondam ao mesmo objetivo.
- 实现严格验证器,在格式错误记录进入运行器前将其拒绝──
- 交付覆盖规格 各分支的10 任务固定集,使验证器有真实内容可验证──

```figure
ci-task-spec-gate
```

## Porquê um especificação congelada)

A velocidade do estudo de código de cálculo do livro de estudos é muito rápida para testar.

结构借鉴 BIG-bench、HELM 和 lm-eval 风格框架的理念,但字段名由本课程定义──每个字段只有一个负责人──运行器读取任务,指标读取目标,后处理步骤归归化生成结果──流水线中途不能修改任何字段──

## 记录结构(A forma do registro)

任务是单行 JSON对象──框架读取 `tasks.jsonl`, independência verificada por cada linha.

```json
{
  "task_id": "arith_001",
  "category": "arithmetic",
  "prompt": "Compute the result. Question: 17 + 24\nAnswer:",
  "targets": ["41"],
  "metric_name": "exact_match",
  "few_shot_examples": [
    {"prompt": "Question: 2 + 2\nAnswer:", "completion": "4"}
  ],
  "post_process": "strip_whitespace",
  "metadata": {"difficulty": "easy"}
}
```

obrigatório`task_id`- Não.`category`- Não.`prompt`- Não.`targets`- Não.`metric_name`- Não.`post_process`- Não.`few_shot_examples`和 `metadata`A seleção de dados é uma das principais causas de falha da prova.

## 字段规则(Regras de campo)

`task_id`Não contém letras em branco. O verificador garante que é o único no arquivo.

`category`Só posso fazer isso.`arithmetic`- Não.`mcq`- Não.`code_exec`- Não.`classification`- Não.`summary`之一──类约束法定指标与后处理组合──`code_exec`任务必须用 `metric_name = code_exec`- Não .`mcq`任务必须用 `metric_name = exact_match`Comparar com o objetivo de letra única.

`prompt`Não há nenhum tipo de código em inglês. Não há nenhum código em inglês.

`targets`Não é um código.`exact_match`, , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , ,`f1`和 `rouge_l`, a adoção do maior objectivo.`mcq`, lista de elementos

`metric_name`Só posso fazer isso.`exact_match`- Não.`f1`- Não.`bleu_4`- Não.`rouge_l`- Não.`accuracy`- Não.`code_exec`之一──词汇表封闭, aumentar os índices requer novos cursos e novos artigos aqui.

`few_shot_examples`Sim `{prompt, completion}`Para a lista de testes, o testador irá limitar-se a um máximo de oito elementos, fazendo com que a longitude do texto tenha limites.

`post_process`Só posso fazer isso.`none`- Não.`strip_whitespace`- Não.`lower`- Não.`extract_letter`- Não.`extract_code_block`- Não.`extract_first_line`之一──每条规则只有一种确定性行为──验证器禁止组合规则──

## 验证器行为(comportamento do validador)

```mermaid
flowchart TD
    A[读取 tasks.jsonl] --> B[将行解析为 JSON]
    B -->|错误| Z[记录错误并继续]
    B --> C[检查必需字段]
    C -->|缺失| Z
    C --> D[检查字段类型]
    D -->|类型错误| Z
    D --> E[检查类别与指标组合]
    E -->|不合法| Z
    E --> F[检查 task_id 唯一性]
    F -->|重复| Z
    F --> G[加入已验证集合]
    Z --> H{还有行？}
    G --> H
    H -->|是| B
    H -->|否| I[返回已验证记录与错误]
```

O verificador retorna duas listas: registros verificados, bem como registros errados que contêm questões de ordem, violações de regras e saídas de erro.`--allow-bad-tasks`- Não.

## 少样本染 (Rendering de poucas tiros)

运行器将少样本示例拼接到提示词前,以空行分隔──各模型执行相同代码路径,因此差异只来自模型本身──作者只写一个示例,而不是为每个服务商写一个──

```python
def render(task):
    parts = []
    for ex in task.get("few_shot_examples", []):
        parts.append(ex["prompt"] + " " + ex["completion"])
    parts.append(task["prompt"])
    return "\n\n".join(parts)
```

## 后处理规则 (Regras de pós-processo)

后处理在生成后、指标之前运行, determinar e não estar.

- `none`O que é que eu faço?
- `strip_whitespace`Para lá, para lá.
- `lower`Vai ser um pequeno texto.
- `extract_letter`Voltar para o primeiro encontro .`[A-E]`Of caracteres, para escolha de temas:
- `extract_code_block`返回第一个三反引号周块的正文, para executar o código.
- `extract_first_line`返回首个非空行, para resumo

需要列表外规则的任务,应放到新课中──

## 本课不做什么(O que esta lição não faz)

Não avalia, não utiliza modelos, não executa código.

10 任务固定集包含算术、选择题、代码执行、分类、摘要各两项──验证器对全部10项通过──另一固定文件(`tasks_bad.jsonl`(C) de diferentes regras, o verificador retorna o número de erros correspondentes.

## 如何阅读代码(Como ler o código)

`main.py` definição `TaskSpec`- Não.`validate_task`- Não.`validate_file`O sistema de transferência de dados é um sistema de transferência de dados.`load_fixtures`染及后处理辅助函数和验证逻辑 são colocados juntos, de modo que o operador do 75o curso só precisa importar um módulo

De cima para baixo`main.py`, re-read `code/tests/test_spec.py` test fixadas as regras de verificação e comportamento de tratamento posterior.`main.py`底部演示验证附带固定数据并印摘要──

## 进一步探索(Vamos mais longe)

O padrão de avaliação é de: não há indicadores de correspondência, regras de processamento posterior e pelo menos uma tarefa fixa, é de: rejeitar a classe, será de:
