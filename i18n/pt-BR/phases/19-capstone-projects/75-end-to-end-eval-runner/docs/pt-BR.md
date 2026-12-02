# 端到端评估运行器(End-to-End Eval Runner)

> 五课铺设组件,一课将它们连接──运行器读取第70课任务规则,通过适配器调用模型,使用第71、72课评分,附上第73课校准报告,输出第74课排列榜──演示自行结束──

**Type:** Build
**Languages:** Python
**Prerequisites:** 阶段 19 路线 B 基础，第 70 至 74 课
**Time:** ~90 分钟

## Objectivos de aprendizagem)

-  definição `ModelAdapter`接口, make arbitrary模型 (模拟、本地、API) 都能通过少量方法满足要求──
- Em fixas JSONL 文件上评估, através de trabalho池并行执行任务──
- Uma série de processos de gestão de um conjunto de indicadores de nível (exact_match、F1、BLEU-4、ROUGE-L、code_exec) e nível de classificação。
- 输出逐模型 `EvalRun`- Não, não. - Não, não.
- Simultaneamente, a saída de JSON  relatório e Markdown ex; normal de execução automática em zero saída, verificação ou saída não-zero quando o funcionamento falha.

```figure
eval-grid
```

## O gasoduto)

```mermaid
flowchart TD
    A[第 70 课 tasks.jsonl] --> B[验证]
    B --> C[渲染提示词]
    C --> D[模型适配器生成]
    D --> E[post_process]
    E --> F{metric_name}
    F -->|exact_match/f1/bleu_4/rouge_l/accuracy| G[第 71 课 score]
    F -->|code_exec| H[第 72 课 run_candidate]
    G --> R[EvalRun 记录]
    H --> R
    D --> S[置信度与逐词元 nll]
    S --> T[第 73 课 CalibrationReport]
    R --> U[第 74 课 aggregate]
    T --> V[逐模型校准块]
    U --> W[排行榜 JSON + Markdown]
    V --> W
```

O operador é um ponto de integração. Seis e setenta a 74 os cursos são responsáveis por um módulo, por um conjunto de operadores.

## 适配器接口(A interface do adaptador)

适配器连接运行器与任意模型,接口刻意保持小──

```python
class ModelAdapter:
    model_id: str

    def generate(self, prompt: str, task: TaskSpec) -> Generation: ...
```

`Generation`É um grupo de dados, contendo:

- `text`Modelo de forma livre:
- `confidence`- Não .`[0, 1]`Inflvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvv
- `token_nll`: escolha de gerar palavras negativas para números similares e
- `token_count`:可选的生成词元数──

运行器提供三种模拟适配器:`RuleBasedAdapter`(determinação ∼ quase perfeito)`NoisyAdapter`(excesso de confiança, frequente erro)`BiasedAdapter`(擅长一类、另一类极差) 演示在第70 课固定集上运行三者──

## 并行执行(execução paralela)

运行器使用 `concurrent.futures.ThreadPoolExecutor`Para cada modelo, o número de linhas de trabalho é menor do que o número de tarefas.

Para garantir a segurança do teste, exposição do operador.`run_eval(adapters, tasks, parallel=False)`,让测试固定执行顺序──

## 单轮评分循环 (o ciclo de pontuação de passagem única)

Para cada tarefa:

1. 染提示词(少样本前加正文) 』
2. 调用适配器并计时――
3. 按任务规则后处理生成结果──
4. - E o que é que é?
5. Construção que contenha números e indicadores de dados `EvalRun`- Não.
6. - Não .`(confidence, correct)`Para a adesão ao ensino fundamental

对于完全匹配类指标 (para um grupo de indicadores de conformidade)`exact_match`- Não.`accuracy`- Não.`code_exec`),`correct`信号为 `score >= 1.0`;分级指标为 `score >= 0.5`                                                                                                                                                                                                                                                              `_correct_from_score`,运行器不暴露公开覆盖选项──

## 聚合(agregação)

Cada tarefa tem resultados, depois de um operador de instrução de 74`aggregate`- Não.`pairwise_diffs`, e do n.o 73 .`CalibrationReport.from_predictions`△ Output é um único JSON 信封:

```json
{
  "leaderboard": [...],
  "pairwise": [...],
  "calibration": {
    "model_id_a": {"ece": 0.04, "brier": 0.10, "populated_bins": 8, ...},
    ...
  },
  "summary": {
    "tasks": 10,
    "models": 3,
    "wall_seconds": 1.2
  }
}
```

运行器 também irá marcar o resultado de um produto para o seu standard output, facilitando o acesso do usuário ao seu PR 评审.

## Autorealizado de demonstração

Demonstração em 70 课十固定任务运行三模拟适配器――实际使用时间应少于十秒――正常运行的退出码为零――

Condições de funcionamento são:

- Cada tarefa passa pela Sexta-Xia.
- Cada tarefa é avaliada pelo n.o 71.
- O relatório de formação foi aprovado no n.o 73 do curso.
- 排名 排名 排名 排名 排名 排名 排名 排名 排名 排名 排名 排名 排名 排名 排名 排名 排名 排名 排名 排名 排名 排名 排名 排名 排名 排名 排名 排名 排名 排名 排名 排名 排名 排名 排名 排名 排名 排名 排名 排名 排名 排名 排名 排名 排名 排名 排名 排名 排名 排名 排名 排名 排名 排名 排名 排名 排名 排名 排名 排名 排名 排名 排名 排名 排名 排名 排名 排名 排名 排名 排名 排名 排名 排名 排名 排名 排名 排名 排名 排名 排名 排名 排名 排名 排名 排名 排名 排名 排名 排名 排名 排名 排名 排名 排名 排名 排名 排名 排名 排名 排名 排名 排名 排名 排名 排名 排名 排名 排 排 排 排 排 排 排 排 排 排 排 排 排 排 排 排 排 排 排 排 排 排 排 排 排 排 排 排 排 排 排 排 排 排 排 排 排 排 排 排 排 排 排 排 排 排 排 排 排 排 排 排 排 排 排 排 排 排 排 排 排 排 排 排 排 排 排 排 排 排 排 排 排 排 排 排 排 排 排 排 排 排 排 排 排 排 排 排 排 排 排 排 排

任一条件失败,运行器以非零退出,并返回结构化错误在 JSON 信封中──

## 本课不做什么(O que esta lição não faz)

Não utiliza modelos reais, não realiza API 密钥流程或限流处理, não realiza流式或部分生成(adaptor cada vez retorna um resultado de produção completo), nem faz re-teste ou cache── estes pertencem à camada de adaptador; operador não depende de indicadores e servidores específicos──

## 如何阅读代码(Como ler o código)

`main.py` responsabilizar-se por integrar, através de pequenas`_load_sibling`辅助函数导入另外五课模块──数据类 `Generation`- Não.`EvalReport`- Não.`ModelAdapter`Na definição local, o modelo de adaptação está localizado na base do documento.

De cima para baixo`main.py`✿略看导入,再看 `run_eval`- Não.`_score_one`和适配器──末尾演示是入口──

`code/tests/test_runner.py`固定适配器接口、单轮循环、并行与串行等价性、校准缓冲区和JSON 信封结构──

## 进一步探索(Vamos mais longe)

Este operador é a base.`(task_id, model_id, model_version)`Para os principais resultados, o caixe, o acompanhamento de cada operação de dólares e de dólares, o registro de custos de consumo, o limite de fluxo de tempo de retorno de camadas de teste, a estratégia de tomada de tarefas passando-a-k, bem como o formato de saída e de saída de longos conjuntos.

模拟组件可用后,再为真实服务商添加适配器──选择有免费额度的服务商,写三十行连接代码,观察排列开始工作──然后连接第二家,让框架完成其余工作──
