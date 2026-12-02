# 排行榜聚合(Leaderboard Aggregation)

>                                                                                                                                                                                                                                                               

**Type:** Build
**Languages:** Python
**Prerequisites:** 阶段 19 路线 B 基础，第 70、71、73 课
**Time:** ~90 分钟

## Objectivos de aprendizagem)

- A partir de então, o número de unidades de cada modelo será de um total de três unidades.
- 归结异构分数, evitar a taxa de passagem e o valor de números BLEU sobre-afetam a concentração.
- Em termos de média e taxa de vitória, o modelo de classificação, explica-se em resumo.
- Para cada modelo, a média e a conclusão são diferentes.
- A lista de classificação será exportada para o relatório JSON e o marcador de dados, para o operador de dados da classe 75

```figure
ci-leaderboard-ci
```

## 输入结构(A forma da entrada)

聚合器消费 `EvalRun`记录列表:

```python
@dataclass
class EvalRun:
    model_id: str
    task_id: str
    metric_name: str
    score: float          # in [0, 1]
    category: str
```

第 75 课运行器为每一个`(model, task)`Para o output, um registro.`[0, 1]`- Não.

## 输出(A saída)

输出三张表:

```mermaid
flowchart LR
    A[EvalRun 列表] --> B[逐任务透视表 模型 x 任务]
    B --> C[逐模型均值]
    B --> D[逐模型胜率]
    C --> E[均值的自助法置信区间]
    D --> F[成对差异置信区间]
    E --> G[排行榜记录行]
    F --> G
    G --> H[JSON + Markdown 表]
```

排行榜行包含 `model_id`- Não.`mean_score`- Não.`mean_ci_lo`- Não.`mean_ci_hi`- Não.`win_rate`- Não.`tasks_completed`, bem como opções de valores médios por categoria`categories`- Não, não.

## 归一化(Normalisation)

Uma tarefa por ordem.`[0, 1]`评分、另一个按 `[0, 100]`评分时,后者会主导平均值──聚合器验证每输入分数位于 `[0, 1]`O artigo 71.o do Tratado de Maastricht, que estabelece a norma de igualdade de oportunidades entre os Estados-Membros, é um dos principais princípios da igualdade de oportunidades entre os Estados-Membros.

## 均值与胜率 (Variação média e taxa de ganhos)

两种排名方案服务不同目标──

A média porção é um modelo de valor médio de cada tarefa, é o principal valor do relatório de classificação, sensível ao desagregação e à desequilíbrio das tarefas.

胜率(win-rate) O modelo estatístico vence todas as outras tarefas na mesma tarefa. A frequência de cada tarefa é menor.

```python
def win_rate(model_id, runs_by_task, all_models):
    wins, total = 0, 0
    for task_id, runs in runs_by_task.items():
        scores = {r.model_id: r.score for r in runs if r.model_id in all_models}
        if model_id not in scores:
            continue
        total += 1
        best = max(scores.values())
        if scores[model_id] >= best:
            wins += 1
    return wins / total if total else 0.0
```

框架同时报告两者──第 75 课运行器默认按平均值排名,Markdown 中也直接提供胜率列,供偏好该指标的用户使用──

## Autonomia de um grupo de empresas

                                                                                                                                                                                                                                                              `B`O nível de desempenho é de`alpha`De uma área de 100 km.

```mermaid
flowchart TD
    A[模型 M 的逐任务分数] --> B[循环 B 次]
    B --> C[有放回采样 N 个任务]
    C --> D[样本分数均值]
    D --> E[记录自助法均值]
    E --> B
    E --> F[排序 B 个均值]
    F --> G[取 alpha/2 与 1 - alpha/2 分位点]
    G --> H[置信区间下界、上界]
```

成对比时,对任务差异 `score_A - score_B`Para fazer autoajuda, 取百分位区间并报告──user查看区间是否排除零;若排除,则差异在 Alpha 水平显著,否则排名将两模型视为并列──

Função de auxiliar de nível inferior`bootstrap_mean_ci`- Não.`bootstrap_pairwise_diff`)默认 `B=1000`; public aggregator`aggregate`- Não.`pairwise_diffs`)默认 `b=500`, fazer a demonstração e o teste manter rápido.

## 类别(Categorias)

Seja qual for o seu padrão`EvalRun.category`, agregador também relatar o valor médio por categoria, ou seja, na lista de`math`- Não.`reasoning`- Não.`code`- Não.`safety`列── faz com que o operador descubra que o modelo, embora seja bem, é muito mais fraco, e que o valor médio total oculta essas informações.

## Markdown 染(Rendering de marcação)

排行榜 染为 Markdown 表:

```text
| 排名 | 模型 | 均值 | 95% 置信区间 | 胜率 | 任务 |
|------|-------|------|--------|----------|-------|
| 1    | gpt   | 0.78 | 0.74-0.82 | 0.62 | 50 |
| 2    | claude| 0.75 | 0.71-0.79 | 0.34 | 50 |
| 3    | random| 0.10 | 0.07-0.13 | 0.04 | 50 |
```

表按平均分排序,置信区间显示两位小数,长模型 ID 截断为二十字符──

## 本课不做什么(O que esta lição não faz)

Não é possível que o sistema de produção seja um sistema de gestão de dados, de gestão de dados, de gestão de dados, de gestão de dados, de gestão de dados, de gestão de dados, de gestão de dados, de gestão de dados, de gestão de dados, de gestão de dados, de gestão de dados, de gestão de dados, de gestão de dados, de gestão de dados, de gestão de dados, de gestão de dados, de gestão de dados, de gestão de dados, de gestão de dados, de gestão de dados, de gestão de dados, de gestão de dados, de gestão de dados, de gestão de dados, de gestão de dados, de gestão de dados, de gestão de dados, de gestão de dados, de gestão de dados, de gestão de dados, de gestão de dados, de gestão de dados, de gestão de dados, de gestão de dados, de gestão de dados, de gestão de dados, de gestão de dados, de gestão de dados, de gestão de dados, de gestão de dados, de gestão de dados, de gestão de dados, de gestão de dados, de gestão de dados, de gestão de dados, de gestão de dados, de gestão de dados, de gestão de dados, de gestão de dados, de gestão de dados, de gestão de dados, de gestão de dados, de gestão de dados, de gestão de dados, de gestão de dados, de gestão de dados, de gestão de dados, de gestão de dados, de gestão de dados, de gestão de dados, de gestão de dados, de gestão de dados, de gestão de dados, de gestão de dados, de gestão de dados, de gestão de dados, de gestão de dados, de gestão de dados, de gestão de dados, de gestão de dados, de gestão de dados, de gestão de dados, de gestão de dados, de dados, de gestão de dados, de gestão de dados, de dados, de gestão de gestão de dados, de dados, de dados, de dados, de gestão de gestão de dados, de dados, de gestão de dados, de gestão de dados, de dados, de dados, de dados, de gestão de dados, de dados, de dados, de dados, de dados, de dados, de dados, de dados, de dados, de dados, de dados, de dados, de dados, de dados, de dados, de dados, de dados, de dados, de dados, de dados, de dados, de dados, de dados, de dados`weight`字段保留扩展点, mas聚器忽略它──需要时在后续课程加入加权──

## 如何阅读代码(Como ler o código)

`main.py` definição `EvalRun`- Não.`LeaderboardRow`- Não.`aggregate`- Não.`bootstrap_mean_ci`- Não.`bootstrap_pairwise_diff`和 `render_markdown` apresentação de construção de três modelos, conjunto de composições de 12 tarefas, aglutinação de uma lista de impressões e de uma lista de diferenças.`code/tests/test_leaderboard.py`固定自助法、Markdown 染、胜率 边界和空输入行为──

De cima para baixo`main.py` Primeiro é a estrutura de dados (EvalRun, LeaderboardRow), depois é o agregador, o método de auto-ajuda, e finalmente é o processo de rodagem.

## 进一步探索(Vamos mais longe)

≠ ≠ ≠ ≠ ≠ ≠ ≠ ≠ ≠ ≠ ≠ ≠ ≠ ≠ ≠ ≠ ≠ ≠ ≠ ≠ ≠ ≠ ≠ ≠ ≠ ≠ ≠ ≠ ≠ ≠ ≠ ≠ ≠ ≠ ≠ ≠ ≠ ≠ ≠ ≠ ≠ ≠ ≠ ≠ ≠ ≠ ≠ ≠ ≠ ≠ ≠ ≠ ≠ ≠ ≠ ≠ ≠ ≠ ≠ ≠ ≠ ≠ ≠ ≠ ≠ ≠ ≠ ≠ ≠ ≠ ≠ ≠ ≠ ≠ ∞ ≠ ∞ ≠ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞`bootstrap_pairwise_diff`O problema é que o problema é que o problema é que o problema é que o problema é que o problema é que o problema é que o problema é que o problema é que o problema é que o problema é que o problema é que o problema é que o problema é que o problema é que o problema é que o problema é que o problema é que o problema é que o problema é que o problema é que o problema é que o problema é que o problema é que o problema é que o problema é que o problema é que o problema é que o problema é que o problema é que o problema é que o problema é que o problema é que o problema é que o problema é que o problema é que o problema é que o problema é que o problema é que o problema é que o problema é que o problema é que o problema é que o problema é que o problema é que o problema é que o problema é que o problema é que o problema é que o problema é que o problema é que o problema é que o problema é que o problema é que o problema é que o problema é que o problema é que o problema é que o problema é que o problema é que o problema é que o problema é que o problema é que o problema é que o problema é que o problema é que o problema é que o problema é que o problema é que o problema é que é que o problema é que o problema é que é que o problema é que é que é que o problema é que é que é que é que é que é que é que é que é que é que é que é que é que é que é que é que é que é que é que é que é que é que é que é que é que é que é que é que é que é que é que é que é que é que é que é que é que é que é que é que é que é que é que é que é que é que é que é que é que é que é que é que é que é que é que é que é que é que é que é que é que é que é que é que é que é que é que é que é que é que é que é que é que é que é que é que é que é que é que é que é que é que é que é que é que é que é que é que é que é que é que é que é que é que é que é que é que é que é que é que é que é que é que é que
