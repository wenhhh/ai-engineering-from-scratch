# 评审循环(Critical Loop)

> A primeira vez em que respondemos que os avaliadores que parecem não estar errados têm problemas; sempre respondemos que os avaliadores que precisam de melhoria também têm problemas.

**Type:** Build
**Languages:** Python, TypeScript
**Prerequisites:** 阶段 19 第 50–53 课
**Time:** ~90 分钟

## Objectivos de aprendizagem)

- A partir de cinco dimensões fixas para o esboço do trabalho: clareza, novidade, evidência, metodologia e trabalhos relacionados.
- A revisão de cada rodada será aplicada como uma revisão estrutural de diferença, em vez de uma revisão livre.
-  através da comparação de cada rodada de pesquisa e de receita;  durante o período de entrada na plataforma  para atingir o objetivo ou o orçamento, parar quando o gasto é esgotado
- Usando o máximo número de rotas de orçamento, evitar que o revisor não receba para sempre.
- 输出逐轮追踪记录(Trace),让仪表盘或下一阶段可以绘制评分轨迹──

```figure
ch-critic-converge
```

## Por que usar cinco dimensões fixas?

O freitform reviewer é um modelo de retorno de uma frase sugerida.

五维度为执行框架提供一契约(contrato)

```mermaid
flowchart LR
    Draft[论文草稿] --> Critic[评审器]
    Critic --> Scores[评分]
    Scores --> Clar[清晰度 0-10]
    Scores --> Nov[新颖性 0-10]
    Scores --> Ev[证据 0-10]
    Scores --> Meth[方法论 0-10]
    Scores --> Rel[相关工作 0-10]
    Scores --> Revs[修订建议]
```

O número é um veículo. O quadro executivo observou cada dimensão. Uma revisão melhorou a clareza, mas reduziu significativamente a classificação da evidência.

## 评审数据结构(A forma da crítica)

```mermaid
flowchart TB
    Critique[Critique 评审] --> Scores[scores 评分字典]
    Critique --> Sugg[suggestions 建议列表]
    Sugg --> S1[Suggestion: dimension, target, edit]
    Critique --> Round[round 轮次整数]
    Critique --> Reason[overall reason 总体理由字符串]
```

Cada recomendação traz consigo uma dimensão a melhorar, um capítulo de objetivos, bem como um modificador que pode ser executado.`edit`O instrução. O modificador é também um objeto ajustavel. Este curso fornece um modificador de determinação, explicando o instrução de edição para a operação do conteúdo adicional do capítulo.

## 按优先级排列的收规则 (em ordem de regras de convergência)

Quando qualquer uma das três condições seguintes é atingida, o ciclo de avaliação termina:

```mermaid
flowchart TB
    Start[第 n 轮完成] --> A{五个维度均达到目标？}
    A -- 是 --> Stop1[收敛: target]
    A -- 否 --> B{检测到平台期？}
    B -- 是 --> Stop2[收敛: plateau]
    B -- 否 --> C{轮数达到上限？}
    C -- 是 --> Stop3[停止: budget]
    C -- 否 --> Next[运行第 n 加 1 轮]
```

 atingir o objectivo é a situação mais rigorosa: cada uma das cinco dimensões (claridade, clareza, novidade, evidência, metodologia metodológica, trabalho relacionado) deve ser satisfeita.`>= target_score`(默认 `8.0`), o ciclo não retorna a ser bem sucedido. O valor médio é muito elevado, mas uma dimensão é fraca, não é suficiente.`plateau_epsilon`(默认 `0.1`), ciclo de`plateau`退出──预算是轮数的硬上限(默认 `5`), atingindo o `budget`- Não.

                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                             `target`- Não .`plateau`- Não.

## Por que a detecção de planalto se passa em duas rodadas)

Uma rodada sem progresso pode ser ruído. Mesmo que o rascunho fique, o revisor real também dará uma avaliação ligeiramente diferente, pois a avaliação de determinação ainda depende das recomendações aplicadas e da ordem de aplicação.

## 本课中的确定性评审器 (a crítica determinista nesta lição)

O revisor fornecido é um objeto ajustável, de acordo com três tipos de sinais para o esboço.`originality_tag`字段(新性) ――修订器 sabe como melhorar cada avaliação──

```text
clarity      随章节正文平均长度的增加而提高
novelty      在 originality_tag 设为 "high" 时提高
evidence     在章节的 figure_refs 非空时提高
methodology  在存在标题为 "Method" 且有正文的章节时提高
related-work 在存在标题为 "Related Work" 且有正文的章节时提高
```

O revisor explicará cada proposta como uma operação adicional de direção. Depois da primeira rodada, o quadro de execução pode observar um aumento no número de pontos.

## 完整循环契约 (O contrato de ciclo completo)

```mermaid
sequenceDiagram
    autonumber
    participant H as 执行框架
    participant C as 评审器
    participant R as 修订器
    H->>C: critique(draft, round=1)
    C-->>H: Critique{scores, suggestions}
    H->>R: revise(draft, suggestions)
    R-->>H: 修订后的草稿
    H->>H: 收敛检查
    alt 已收敛
        H-->>H: 停止并记录原因
    else 继续
        H->>C: critique(draft, round=2)
    end
```

执行 framework management cycle counter­counting ‧ tracking record and receipt checks; auditor responsible for rating; revisor responsible for difference──三者都不触碰其他组件的状态──

## 追踪输出(A saída de rastreamento)

Cada rodada de saída de um evento de rastreamento, contendo o número de rodadas, o valor de avaliação, a quantidade de recomendações e a receita de determinação.

## Prevenir la falta de eficacia de um comité de avaliação (prevenir la falta de eficacia de um comité de avaliação)

Se a recomendação do avaliador não aumentar a classificação, o ciclo continuará a funcionar até ao limite máximo de gerações.`budget` Os usuários vão reconhecer-se como questões de revisor, e não como questões de esboço.

## 如何阅读代码(Como ler o código)

`code/main.py`Definindo`Critique`- Não.`Suggestion`- Não.`Critic`- Não.`Reviser`- Não.`CriticLoop`, bem como os revisores de determinação de devolução e os revisores de conjuntos `make_deterministic_critic_pair`工厂──代码 contém um mínimo `Paper`结构,使本课可独立使用──

`code/tests/test_critic_loop.py`覆盖: primeira rodada após a única modificação do projecto de reforma, através da modificação do projecto de reforma, para atingir o objectivo de recepção, continuação de duas rodadas de revisão da plataforma, sem recomendações para melhorar o orçamento, o gasto de revisores, as recomendações de aplicação, bem como a estrutura de registros de rastreamento.

## 进一步探索(Vamos mais longe)

O real desenvolvimento vai precisar de duas expansões. Primeiro, dimensão do peso: o artigo da conferência de pesquisa dá mais peso ao novo método, o artigo da revista é o contrário.`Critique`结构组合──

O núcleo deste programa é o valor de avaliação. Uma vez que a avaliação é estruturada, outras melhorias, sejam elas regras recebidas ou dois instrumentos, podem ser inseridas em um ciclo inalterável.
