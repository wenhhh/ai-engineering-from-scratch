# 假设生成器(Generador de hipóteses)

> O estudo da Universidade de São Paulo (UES) tem sido realizado em três ocasiões.

**Type:** Build
**Languages:** Python, TypeScript
**Prerequisites:** 阶段 19 路线 A 第 20–29 课
**Time:** ~90 分钟

## Objectivos de aprendizagem)
- De semente de sugestão, será o output transformado em tipo de registro de hipóteses.
- Cada vez que a temperatura aumenta, faz o seguinte rascunho mais distante do que o anterior.
- Usado modelo de inserção em pequenos conjuntos (MED)
- Utilizando a integração de novas funções, especificidades e funções de avaliação de qualidade e de verificação.
-  manter cada passo determinado, para que as mesmas sementes sempre produzam a mesma linha de ordem

## Por que fazer isso, então filtrar)

O planejador só pergunta a um modelo uma vez, obtém uma suposição. Em um exemplo de ensino, não há problema, o ciclo de estudo não é adequado. O ciclo precisa de uma linha de ordem profunda, quando a primeira suposição falha, o operador pode chegar diretamente ao próximo, sem precisar pagar novamente o custo de amostragem completo.

两思路结合产生队列──第一是温度递增 (temperatura aumentando): cada rodada de um projeto aumenta um ponto de temperatura, incentiva posteriormente um projeto explorar diferentes direções──第二是新性过 (novação filtrada): após a geração de cada projeto, medir a distância de inserção entre ele e todas as reservas anteriores, rejeitar a queda no conteúdo já existente──

Esta aula fornece um modelo de linguagem, para retornar ao pre-ordenamento de palavras.

## 假设结构(A forma da hipótese)

```text
Hypothesis
  id             : int           （单次运行内单调递增）
  text           : str           （主张）
  variables      : list[str]     （条件之间变化的因素）
  metric         : str           （运行器测量的指标）
  baseline_ref   : str | None    （比较引用的论文或运行）
  draft_pass     : int           （产生该草稿的采样轮次）
  temperature    : float         （起草时的采样设置）
  novelty_score  : float         （与此前保留项的距离，0..1）
  rank_score     : float         （排序使用的加权和）
```

`variables`和 `metric`Não é livre texto. Resolver os textos de um módulo de análise.

`baseline_ref`O método de avaliação do indicador é o seguinte:

```figure
cg-novelty-ramp
```

## Arquitetura

```mermaid
flowchart TD
    A[种子提示词] --> B[温度递增]
    B --> C[模拟语言模型草稿]
    C --> D[解析带标签回复]
    D --> E{新颖性过滤}
    E -- 重复 --> F[丢弃]
    E -- 新颖 --> G[追加到保留项]
    G --> H{达到轮次预算？}
    H -- 否 --> B
    H -- 是 --> I[排序保留项]
    I --> J[假设队列]
```

O ciclo é direto, o que significa que cada quadrado tem um contrato de duração.

## 温度递增 (Rampa de temperatura)

De`t_min`Começo, em`t_max`结束,步长为 `(t_max - t_min) / (n_passes - 1)` A temperatura de cada rodada é de`GeneratorConfig.schedule()` produzir `n_passes`个等间隔值──模拟模型根据 `(prompt, temp_bucket)`Em menor número de pré-enregistros, em menor número de unidades, em menor número de unidades, em menor número de unidades, em menor número de unidades, em menor número de unidades, em menor número de unidades, em menor número de unidades, em menor número de unidades, em menor número de unidades, em menor número de unidades, em menor número de unidades, em menor número de unidades, em menor número de unidades, em menor número de unidades, em menor número de unidades, em menor número de unidades, em menor número de unidades, em menor número de unidades, em menor número de unidades, em menor número de unidades, em menor número de unidades, em menor número de unidades, em menor número de unidades, em menos de unidades, em menos de unidades, em menos de unidades, em menos de unidades, em menos de unidades, em menos de unidades, em menos de unidades, em menos de unidades, em menos de unidades, em menos de unidades, em menos de unidades, em menos de unidades, em menos de unidades, em menos de unidades, em menos de unidades, em menos de unidades, em menos de unidades, em menos de unidades, em menos de unidades, em menos de unidades, em menos de unidades, em menos de unidades, em menos de unidades, em menos de unidades, em menos de unidades, em menos de unidades, em menos de unidades, em menos de unidades, em menos de unidades, em menos de unidades, em menos de unidades, em menos de unidades, em menos de unidades, em mais de unidades, em mais de unidades, em mais de unidades, em mais de unidades, em mais de unidades, em mais de unidades, em mais de unidades, em mais de unidades, em mais de unidades, em mais de unidades, em mais de unidades, em média, em média, em média, em média, em média, em média, em média, em média, em média, em unidades de unidades.`temperature=t`- Não.

默认调度为从 `0.2`Até`1.2`O preço de pagamento de um modelo de reposição de seis rotas não será mais que o preço de um modelo de reposição de seis rotas.`0.2`,模型复述种子;高于 `1.2`,回复往往偏题并解析失败──

## Novo Filtro de Novidade

Cada esboço resolvido, gerador embutidos em texto, com cada hipóteses aceitas comparar.`1 - dot(a, b)` O rascunho até a mínima distância de qualquer reserva anterior é superior a `novelty_threshold`时通过,默认值为 `0.25`- Não.

哈希嵌入不复杂,确定性、零依赖,足以捕捉明显情况:

## 排序分数(Ponto de classificação)

```text
rank_score = w_novelty * novelty_score
           + w_specificity * specificity_score
           + w_testability * testability_score
```

Três filhos.`novelty_score`É a menor distância de inserção do que foi reservado até agora.`specificity_score`É uma suposição de que o número de variações específicas é dividido pelo número de objetivos.`testability_score`Em simultâneo, indicação de um indicador e linha de base para um, apenas indicação para metade, ou então para zero.

默认权重为 `0.4`- Não.`0.3`- Não.`0.3`, existem configurações de geradores, o curso pode ser ajustado sem precisar copiar o código.

## 模拟语言模型 (modelo de língua falsa)

```python
class MockLLM:
    def sample(self, prompt: str, temperature: float, seed: int) -> str:
        ...
```

- Não .`(prompt, temperature, seed)`Três grupos, um modelo de análise é determinado.`(prompt_signature, temperature_bucket)`Por exemplo, a primeira fase do teste foi realizada em um período de três semanas, em que o teste foi realizado em um período de três semanas.

Seja o mesmo.`(prompt, temperature)`配合不同种子产生不同草稿──测试固定种子保证可复现,真实部署的种子可来自系统时钟或计计机──

## 输出队列(cabeça de saída)

输出为按 `rank_score`降序排序                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                         `Hypothesis`记录列表──第 52 课运行器弹出队首、执行实验,第 53 课评估器回写判定──假设被判为错误时,运行器弹出下一个──

队列有限──为空时,编排器可扩展种子提示词、再生成,也可停止并报告预算耗尽──

## 如何阅读代码(Como ler o código)

`code/main.py` definição `Hypothesis`- Não.`MockLLM`- Não.`HypothesisGenerator`E demonstrações de determinação.`run(seed_prompt)`方法, return排序队列; 轮次数从 `GeneratorConfig.n_passes`读取,不作为参数传入──嵌入是哈希词元袋,新性过和排序评分各一个函数──不依赖 `numpy`, embutidos em matemática pura e padrão, manter-se transplantable.

`code/tests/test_generator.py`覆盖正常流程、重复拒绝、解析失败、 temperatura aumento de fronteira e classificação。

## Em que lugar está esta fenda?

Seção 50  课生队列──第 51 课取队首,搜索文献以确认或反驳──第 52 课取同一队首执行真实实实验──第 53 课读取两者输出并作判断──四课组成无人参与的研究循环,但人可在任意边界介入──
