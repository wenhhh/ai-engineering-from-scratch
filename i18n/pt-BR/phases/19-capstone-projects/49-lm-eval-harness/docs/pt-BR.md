# 语言模型评估运行框架(Language Model Evaluation Harness)

> Se as tarefas não podem ser definidas, o modelo também pode ser executado por acaso.

**Type:** Build
**Languages:** Python, TypeScript
**Prerequisites:** 阶段 19 第 42 至 45 课
**Time:** ~90 分钟

## Objectivos de aprendizagem)

- Us JSONL 文件定义任务, cada um deles contém `prompt`- Não.`targets`- Não.`metric`及可选 `extras`- Não.
- 实现五项指标:完全匹配 (exact match) 红色-l F1 可执行检查、选择题和子串包含──
- Construir em conjunto de tarefas                                                                                                                                                                                                                                                           
- 输出带带逐任务分数、延迟及可复现总体平均值的排列 JSON。

## 问题(O problema)

Todos os dias há novos modelos de linguagem publicados, a propaganda afirma que ele está a fazer muito bem. A verdadeira questão é: em que aspectos é que o seu produto é bom?

仓库没有评估框架,你只能用感觉比较模型;有它,就能在固定任务集和固定指标上比较分数,并对JSON 输出进行差异检查――框架是昨天与今天运行之间的契约,缺少它就将把回归问题交付出去――

陷是框架过度适应单个模型――解决方法是将所有与特定模型相关的选择都在框架外: framework小到十五分钟可读完,任务小到可随库交付,标签从零编写到同事审计,只有适配器包含模型专用代码――换适配器,排行变化;换任务,排行变化;其他内容不应变――

## 概念(O conceito)

```mermaid
flowchart TD
  tasks[任务 JSONL：prompt, targets, metric, extras] --> loader[load_all_tasks]
  loader --> runner[run_leaderboard]
  runner --> adapter[ModelAdapter.generate 批次]
  adapter --> metrics[METRIC_FNS 按名称分派]
  metrics --> scores[逐样本分数]
  scores --> board[排行榜：逐任务 + 总体]
  board --> out[leaderboard.json]
```

### 任务规范(Especificação de tarefa)

Cada um deles ocupa uma linha JSONL:

```json
{"id": "arith-00", "prompt": "compute: 2 + 2", "targets": ["4"], "metric": "exact_match"}
```

需要评分辅助数据的标志,使用 `extras`携带附加载:

```json
{
  "id": "code-00",
  "prompt": "python: write a function f that doubles its input",
  "targets": ["ok"],
  "metric": "code_exec",
  "extras": {"io_pairs": [[1, 2], [3, 6]]}
}
```

- O que é que é ?`outputs/tasks/`Baixo`.jsonl`文件,文件名就是任务名.

### 五个具任务 (As cinco tarefas fixas)

| 任务 | 指标 | 测试内容 |
|------|--------|---------------|
| arithmetic（算术） | exact_match（完全匹配） | 确定性答案的词元级正确性 |
| summary（摘要） | rouge_l | 与单行参考摘要比较的最长公共子序列 F1 |
| code-exec（代码执行） | code_exec | 可执行测试：预测函数必须满足输入输出对列表 |
| multiple-choice（选择题） | multiple_choice | 预测首字母必须匹配允许字母 |
| generation（生成） | substring_contains（子串包含） | 自由文本必须包含至少一个目标子串 |

### O contrato métrico)

Cada indicador é um .`(prediction, targets, extras) -> float in [0.0, 1.0]`Função: O número de funções é muito pequeno.

- `exact_match`Transformado em:                                                                                                                                                                                                                                                             
- `substring_contains`Assim, então, testar os seus próprios métodos.
- `multiple_choice`O que é que eu quero dizer?
- `rouge_l`A duração, exceto a duração de previsão e de referência, calculada a taxa de precisão e a taxa de convocação F1。
- `code_exec`: em restrição namespace execução pré-pre测, para todos os`f(x)`, Estatística de correspondência.

code_exec 在删减内置名称的命名空间运行预测──本课试断言 `import os`失败,因为命名空间没有 `os`;代码预测无法访问文件系统──

### 模型适配器 (O adaptador do modelo)

```python
class ModelAdapter(Protocol):
    def generate(self, prompts: Sequence[str]) -> List[str]: ...
    @property
    def name(self) -> str: ...
```

适配器是替换边界──本课提供 `ToyAdapter`, determinação de padrão de correspondência, para cada um dos cinco  具任务的提示词返回正确答案──真实适配器调用模型并返回输出,框架无需区分──

### O corredor

`run_task`Cada vez que`batch_size`个提示词组批,分派到指标函数──`run_leaderboard`遍历所有任务并求平均──`write_leaderboard`输出带模式字符串(Schema string) de JSON,让未来形式变化不至于静默破坏看板──

```mermaid
flowchart LR
  examples[N 个样本] --> batches[大小为 B 的批次]
  batches --> adapter[adapter.generate]
  adapter --> per[逐样本分数 0..1]
  per --> avg[任务分数]
  avg --> over[overall = 任务分数均值]
```

```figure
eval-harness-matrix
```

## 动手实现(Construir)

`code/main.py`É possível fazer entrega.

### 第 1 步:初始化具任务 (fase 1: tarefas de fixação de sementes)

`seed_fixture_tasks(target_dir)`Escrevi-os cinco .`.jsonl`- Não.`main.py`首次运行且目录为空时初始化它们──

### 第 2 步:加载任务(Passo 2: tarefas de carga)

`load_all_tasks(task_dir)`读取每个 `.jsonl`, voltar ao nome da missão`Example`O que é que é isso?`#`开头的注释行和空行, facilitando o contribuidor a dar mais comentários aos documentos.

### 第 3 步:实现指标(Passo 3: implementar métricas)

Cada indicador é uma pequena função de um teste único. Este conjunto de testes tem 13 exemplos de uso, abrangendo a regulamentação, a sobreposição de partes, a execução de códigos e a rejeição de códigos inseguros.

### 第 4 步:编写运行器(Passo 4: escrever o corredor)

`run_task`代批次,生成含分数、正确数、总数和延迟的 代批次,生成含分数、正确数、总数和延迟的 代批次,生成含分数、正确数、总数和延迟的 代批次,生成含分数、正确数、总数和延迟的 代批次,生成含分数、正确数、总数和延迟的 代批次,生成含分数、正确数和延迟的 代数,生成含分数,生成分数,生成分数,生成分数, 代数数, 代数数, 代数, 代数, 代数, 代数, 代数, 代数, 代数, 代数, 代数, 代数, 代, 代数, 代数, 代, 代数, 代数, 代, 代数, 代, 代数, 代, 代, 代数, 代, 代, 代, 代, 代, 代, 代, 代, 代, 代, 代, 代, 代, 代, 代, 代, 代, 代, 代, 代, 代 代 代 代 代 代 代 代 代 代 代 代 代 代                                                                                                                                                                                  `TaskResult`- Não.`run_leaderboard`                                                                                                                                                                                                                                                              `Leaderboard`- Não.

### 第 5 步:输出 JSON(Step 5: emitir JSON)

`write_leaderboard`序列化排行榜──`--include-per-example`导出样本记录,分数变化时可与上次运行比较预测──

运行:

```bash
python3 code/main.py
npx tsx code/main.ts
```

脚本首次运行初始化具,用玩具适配器评分(它答对全部具),写入 `outputs/leaderboard.json` Jogos de adaptação:`test_main.py`Quando o adaptador não respondeu, o mesmo quadro obteve 0,0.

## 实际应用(Use It)

接入真实模型只需写适配器,形式如下:

```python
class HttpAdapter:
    name = "vendor.v1"

    def __init__(self, endpoint, api_key):
        self.endpoint = endpoint
        self.api_key = api_key

    def generate(self, prompts):
        out = []
        for prompt in prompts:
            response = http_post(self.endpoint, prompt, self.api_key)
            out.append(response["text"])
        return out
```

Em`main()`O que é que é isso ?`ToyAdapter`- Não .`HttpAdapter` estrutura, tarefas, indicadores e classificação não mudam.

Em termos de estrutura de entrega de projetos reais, deve-se forçar três modelos:

- **固定任务文件（Pin the task files）。**leaderboard.json ︎ ︎ ︎ ︎ ︎ ︎ ︎ ︎ ︎ ︎ ︎ ︎ ︎ ︎ ︎ ︎ ︎ ︎ ︎ ︎ ︎ ︎ ︎ ︎ ︎ ︎ ︎ ︎ ︎ ︎ ︎ ︎ ︎ ︎ ︎ ︎ ︎ ︎ ︎ ︎ ︎ ︎ ︎ ︎ ︎ ︎ ︎ ︎ ︎ ︎ ︎ ︎ ︎ ︎ ︎ ︎ ︎ ︎ ︎ ︎ ︎ ︎ ︎ ︎ ︎ ︎ ︎ ︎ ︎ ︎ ︎ ︎ ︎ ︎ ︎ ︎ ︎ ︎ ︎ ︎ ︎ ︎ ︎ ︎ ︎ ︎ ︎ ︎ ︎ ︎ ︎ ︎ ︎ ︎ ︎ ︎ ︎ ︎ ︎ ︎ ︎ ︎ ︎ ︎ ︎ ︎ ︎ ︎ ︎ ︎ ︎ ︎ ︎ ︎ ︎ ︎ ︎ ︎ ︎ ︎ ︎ ︎ 
- **比较预测，而非仅分数（Diff predictions, not just scores）。** `--include-per-example`Deixa-te ver o número de baixas naquele dia.
- **限制批量大小（Cap the batch size）。**O que é um sistema de distribuição de energia?

## 交付成果(Enviá-lo)

`outputs/skill-lm-eval-harness.md`提供方案:JSONL 任务规范、五个指标、可替换适配器、批量运行器、带模式字符串的排行榜 JSON。`outputs/tasks/`O documento de tarefa é um objeto, que pode ser copiado para um projeto real como ponto de partida.

## 练习(Exercícios)

1. Adicionar a sexta tarefa, usando indicadores de auto-definição de zero escrita, semelhantes a sobreposição de BLEU, semelhantes a avaliações de referência de BLEURT, ou qualquer indicador de acordo com o que for definido)
2. 扩展 `code_exec`, capturar normas de saída, aceitar lista de normas de saída de prévio como objectivo.
3. 添加排行榜差异命令:给定两个 `leaderboard.json`, imprimir quais são as alterações de tarefas, quantas são as alterações.
4. 限制每样本延迟──为适配器调用包超时,在排行榜显示独立 `timeouts`- Não.
5. Usando o Sha256 de lista de tarefas fixas, deixe o futuro leitor confirmar que a avaliação é a mesma série de tarefas.

## 关键术语(Condimentos-chave)

| 术语 | 常见说法 | 实际含义 |
|------|-----------------|------------------------|
| 任务规范（Task spec） | “评估格式” | 每样本含 prompt、targets、metric、可选 extras 的 JSONL 文件 |
| 指标（Metric） | “如何评分” | 从 (prediction, targets, extras) 到 [0, 1] 浮点数的函数 |
| 适配器（Adapter） | “模型客户端” | 有 generate(prompts) -> list[str] 方法的对象，是唯一模型专用代码 |
| 排行榜（Leaderboard） | “记分板” | 包含逐任务分数、总数、延迟和总体均值的 JSON |
| 代码执行指标（Code exec metric） | “运行再检查” | 在受限命名空间执行预测，与输入输出对比较 |

## 延伸阅读(Ler mais)

- Original Edition Im-evaluation-harness: produção referência, tamanho maior mas forma igual
- A luz do abraço da face: outra realização do mesmo acordo.
- 阶段 19 第 46 课:本框架所评训练使用的梯度累积模式──
- 阶段 19 第 47 课:评估所需检查点格式,应在排行榜固定检查点哈希──
- 阶段 19 第 48 课:产生被测模型的分布式训练──
