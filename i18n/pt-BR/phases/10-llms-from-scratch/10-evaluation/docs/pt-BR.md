# 评估:基准测试、专项评估与 LM Harness(Evaluation: Benchmarks, Evals, LM Harness)

> 古德哈特定律 (古德哈特定律) (Lei de Goodhart): quando uma medida se torna um objetivo, ela não é mais uma boa medida. Todos os laboratórios de vanguarda estão em busca de um teste de base.

**Type:** Build
**Languages:** Python
**Prerequisites:** 阶段 10，第 01-05 课（从零构建大语言模型，LLMs from Scratch）
**Time:** ~90 分钟

## Objectivos de aprendizagem)

- 构建自定义评估框架(Evaluation Harness),对语言模型运行选择题和开放式基准测试
- 解释标准基准测试(MMLU、HumanEval) por que é que tendem a estar em constante evolução
- Utilize恰当的指标实现任务专用评估:精确匹配 (Exact Match) 、F1、双语评估替补 (Bilingual Evaluation Understudy,BLEU)及大语言模型裁判 (LLM-as-Judge) 评分
-  para o seu uso específico cenário design auto-definição de avaliação de suites, não apenas dependendo de classificação pública

## 问题(O problema)

MMLU foi lançado em 2020, contendo uma cobertura de 57 disciplinas de 15.908 temas. Em três anos, o modelo da vanguarda já fez com que se tornasse mais e mais. GPT-4 ganhou 86,4% de pontos, Claude 3 Opus ganhou 86,8% de pontos, Llama 3 405B ganhou 88,6% de pontos.

Ao mesmo tempo, estes modelos não conseguiram completar 10 anos de idade crianças não pensam sobre as tarefas que podem ser resolvidas. MMLU obteve 88,7% de Claude 3.5 Sonnet inicialmente não conseguia contar as letras em "frango": esta tarefa não precisa de conhecimento do mundo, nem precisa de raciocínio, apenas precisa de letras em todas as partes. HumanEval usa 164 métodos para gerar código de teste.

O diferencial entre o desempenho do teste de base e a confiabilidade real é o problema central da avaliação do modelo de linguagem. O teste de base diz-lhe o desempenho do modelo no teste, mas quase não pode dizer-lhe como ele se irá apresentar em sua tarefa específica, dados e padrões de falhas. Se você estiver construindo um cliente, o MMLU não está relacionado. Se você estiver construindo um assistente de programação, o HumanEval só pode cobrir a geração de funções, não pode explicar a capacidade do modelo de modificar, reconstruir ou interpretar código através de documentos.

Você precisa se auto-avaliação. Não porque os testes de base sejam inúteis, eles se adaptam ao modelo de seleção inicial; mas porque a avaliação final deve ser de acordo com as condições de sua implantação.

## 概念(O conceito)

### 评估全景(A paisagem de Eval)

 avaliação dividida em três categorias, cujo custo e qualidade de sinal são diferentes.

**基准测试（Benchmark）**É um conjunto de testes padronizados, como MMLU, HumanEval, SWE-bench, MATH, ARC e HellaSwag. Deixe o modelo funcionar com testes baseados em dados, que podem ser comparados. É um bom fato que todos usam o mesmo conjunto de testes, capaz de comparar modelos.

**自定义评估（Custom Eval）**É um conjunto de testes construídos para seus cenários específicos. É definido por você como entrada, saída e avaliação de funções. É necessário usar um resumo de documentos de lei para avaliar os seus dados. É necessário que um SQL gerador seja construído para avaliar o modelo de banco de dados. É muito caro, mas apenas esse tipo de avaliação pode prever o desempenho da produção.

**人工评估（Human Eval）**Utilize pay-fee tagger, baseado na utilidade, corretão, fluidez e segurança, etc. Standards judging model output. Para a avaliação automática falha tarefas abertas, é o ouro padrão. Chatbot Arena  já para mais de 100 modelos reuniram mais de 200 milhões de vezes preferências humanas votação.$0.10-$2.00) e velocidade (((várias horas a várias semanas)

```mermaid
graph TD
    subgraph Eval["评估全景（Evaluation Landscape）"]
        direction LR
        B["基准测试（Benchmarks）\n(MMLU, HumanEval)\n成本低、标准化\n可被针对性优化、会过时"]
        C["自定义评估（Custom Evals）\n你的任务、你的数据\n信号最强\n构建成本高"]
        H["人工评估（Human Evals）\n(Chatbot Arena)\n金标准\n慢且昂贵"]
    end

    B -->|"初步模型筛选"| C
    C -->|"有歧义的情况"| H

    style B fill:#1a1a2e,stroke:#ffa500,color:#fff
    style C fill:#1a1a2e,stroke:#51cf66,color:#fff
    style H fill:#1a1a2e,stroke:#e94560,color:#fff
```

### 基准测试为何失效 (Por que os índices de referência quebram)

Três mecanismos tornarão o número de testes de base não refletir a capacidade real.

**数据污染（Data Contamination）。**O material de treinamento vem da Internet, os tópicos de base também existem na Internet, portanto, o modelo foi encontrado durante o treinamento. Não é uma fraude no sentido tradicional, o laboratório não foi intencionalmente incluído em dados de base; mas a escala da rede faz com que seja quase impossível excluí-lo.

**应试训练（Teaching to the Test）。**Laboratório para melhorar o desempenho de base e otimizar a proporção de dados mistos de treinamento. Se 5% dos dados de treinamento são de tipo MMLU, o modelo é de tipo e distribuição de respostas.

**饱和（Saturation）。**Quando todos os modelos de vanguarda em um determinado ponto de referência atingem 85-90% , esse ponto de referência perde a capacidade de distinção. O restante 10-15% dos problemas pode ter diferenças, marcar erros, ou precisar de conhecimento no campo do frio.

### 困惑度:快速健康检查(Perplexidade: Um rápido exame de saúde)

困惑度, Perplexity,PPL) mede o modelo para uma série de palavras (Token) 惊程度――形式上, it's equivalent to the average negative to number similar然 (Negative Log-probability)

```math
\text{PPL} = \exp\left(-\frac{1}{N} \sum_i \log P(\text{token}_i \mid \text{context})\right)
```

困惑度为 10, significa que o modelo tem uma incerteza média em cada posição de cada palavra, equivalente a uma escolha média em cada uma das 10 opções.

A confusão é adequada a um modelo comparado no mesmo conjunto de testes, mas também tem pontos cegos. O modelo pode ter menos confusão porque é bom em prever o padrão comum, mas não é bom em lidar com padrões raros, mas importantes. A confusão também não pode explicar a instrução de seguir, processar ou verificar a precisão dos fatos.

### 大语言模型裁判 (Juzgado de Língua Portuguesa)

Usando um modelo forte para avaliar a saída de um modelo fraco, o método é muito simples: GPT-4o ou Claude Sonnet, em relação à sua corretura, utilidade e segurança, respondem em 1-5 minutos.

评分提示词比模型本身更重要──含糊的提示词(为这个回答评分) vai produzir maior volume de ruído──带评分量表(Rubric) 的结构化提示词(答案事实正确且引用来源于5分;正确但没有来源于4分;部分正确得到3分......) pode produzir concordância、可复现分数──

故障模式:裁判模型会表现出位置偏差 (Posição Bias, 冗长偏差) 冗长偏差 (Verbosidade Bias, 偏爱较长答) 及自我偏好 (Self-preferência, GPT-4 给自己的输出打分高于同质量的Claude 输出) ◊ Método de alívio:随机化顺序、按长度归结,并使用不同于被评估模型的裁判──

### 从成对比较得到 ELO 评分(ELO Ratinges de parwise comparations)

É o método do Chatbot Arena. Mostra dois modelos diferentes para responder a duas palavras de mesma dica, escolhidas por um juiz do modelo humano ou do grande idioma.

ELO: em comparação com o ranking é mais confiável do que o rating absoluto, é capaz de lidar com a situação normal, em comparação com o output de rating individual, apenas precisa de menos comparativo em relação ao que pode ser recebido. Até o início de 2026, o ranking da Chatbot Arena mostra que o GPT-4o, o primeiro GPT-Claude 3.5 Sonnet e Gemini 1.5 Pro não são mais do que 20 ELO porções.

```mermaid
graph LR
    subgraph ELO["ELO 评分流水线（ELO Rating Pipeline）"]
        direction TB
        P["提示词（Prompt）"] --> MA["模型 A 输出"]
        P --> MB["模型 B 输出"]
        MA --> J["裁判（Judge）\n（人类或大语言模型）"]
        MB --> J
        J --> W["A 胜 / B 胜 / 平局"]
        W --> E["ELO 更新\nK=32"]
    end

    style P fill:#1a1a2e,stroke:#0f3460,color:#fff
    style J fill:#1a1a2e,stroke:#e94560,color:#fff
    style E fill:#1a1a2e,stroke:#51cf66,color:#fff
```

### 评估框架(Rámas equivalentes)

**lm-evaluation-harness**(EleutherAI): Standard Open Source Assessment Framework, suportar 200+基准测试――一条命令即可让任意 Hugging Face 模型运行 MMLU、HellaSwag、ARC等测试――Open LLM Leaderboard Use it for assessment――

**RAGAS**O que é um dos principais aspectos da avaliação da qualidade de dados da informação?

**promptfoo**O método de avaliação de dados é o método de avaliação de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de

### 构建自定义评估 (Construir Evals personalizados)

Esta é a avaliação da produção realmente significativa.

1. **定义任务。**O modelo deve realmente fazer o que? deve ser preciso.

2. **创建测试用例。**O primeiro tipo de avaliação requer pelo menos 50 casos de utilização, a produção requer 200 ou mais.

3. **定义评分。**结构化输出采用精确匹配──文本相似度采用BLEU/ROUGE──开放式质量采用大语言模型裁判──抽取任务采用F1──为多个标标加权组合──

4. **自动化。**Cada avaliação é feita através de um comando executado, sem ação manual.

5. **持续跟踪。**孤立的评估分数没有意义,你需要趋势线――: 评价分数 评价 评价 评价 评价 评价 评价 评价 评价 评价 评价 评价 评价 评价 评价 评价 评价 评价 评价 评价 评价 评价 评价 评价 评价 评价 评价 评价 评价 评价 评价 评价 评价 评价 评价 评价 评价 评价 评价 评价 评价 评价 评价 评价 评价 评价 评价 评价 评价 评价 评价 评价 评价 评价 评价 评价 评价 评价 评价 评价 评价 评价 评价 评价 评价 评价 评价 评价 评价 评价 评价 评价 评价 评价 评价 评价 评价 评价 评价 评价 评价 评价 评价 评价 评价 评价 评价 评价 评价 评价 评价 评价 评价 评价 评价 评价 评价 评 评 评 评 评 评 评 评 评 评 评 评 评 评 评 评 评 评 评 评 评 评 评 评 评 评 评 评 评 评 评 评 评 评 评 评 评 评 评 评 评 评 评 评 评 评 评 评 评 评 评 评 评 评 评 评 评 评 评 评 评 评 评 评 评 评 评 评 评 评 评 评 评 评 评 评 评 评 评 评 评 评 评 评 评 评 评 评 评 评 评 评 评 评 评   评 评 评 评

| 评估类型 | 每次判断成本 | 与人类的一致率 | 最适用场景 |
|-----------|------------------|----------------------|----------|
| 精确匹配（Exact Match） | ~$0 | 100%（适用时） | 结构化输出、分类 |
| BLEU/ROUGE | ~$0 | ~60% | 翻译、摘要 |
| 大语言模型裁判（LLM-as-judge） | ~$0.01 | ~80% | 开放式生成 |
| 人工评估（Human Eval） | $0.10-$2.00 | 不适用（本身就是真值） | 有歧义、高风险任务 |

```figure
perplexity-loss
```

## 动手实现(Construir)

### 第 1 步: minima avaliação framework(Passo 1: Um quadro mínimo de igualdade)

定義核心抽象── um exemplo de avaliação que inclui entrada, saída e saída de dados pré-espectáveis.

```python
import json
from collections import Counter

class EvalCase:
    def __init__(self, input_text, expected, metadata=None):
        self.input_text = input_text
        self.expected = expected
        self.metadata = metadata or {}

class EvalSuite:
    def __init__(self, name, cases, scorers):
        self.name = name
        self.cases = cases
        self.scorers = scorers

    def run(self, model_fn):
        results = []
        for case in self.cases:
            prediction = model_fn(case.input_text)
            scores = {}
            for scorer_name, scorer_fn in self.scorers.items():
                scores[scorer_name] = scorer_fn(prediction, case.expected)
            results.append({
                "input": case.input_text,
                "expected": case.expected,
                "prediction": prediction,
                "scores": scores,
            })
        return results
```

### 第 2 步:评分函数(Passo 2: Pontuação de funções)

实现精确匹配、词元 F1(Token F1)和模拟大语言模型裁判评分器──

```python
def exact_match(prediction, expected):
    return 1.0 if prediction.strip().lower() == expected.strip().lower() else 0.0

def token_f1(prediction, expected):
    pred_tokens = set(prediction.lower().split())
    exp_tokens = set(expected.lower().split())
    if not pred_tokens or not exp_tokens:
        return 0.0
    common = pred_tokens & exp_tokens
    precision = len(common) / len(pred_tokens)
    recall = len(common) / len(exp_tokens)
    if precision + recall == 0:
        return 0.0
    return 2 * (precision * recall) / (precision + recall)

def llm_judge_simulated(prediction, expected):
    pred_words = set(prediction.lower().split())
    exp_words = set(expected.lower().split())
    if not exp_words:
        return 0.0
    overlap = len(pred_words & exp_words) / len(exp_words)
    length_penalty = min(1.0, len(prediction) / max(len(expected), 1))
    return round(overlap * 0.7 + length_penalty * 0.3, 3)
```

### 第 3 步:ELO 评分系统(Passo 3: Sistema de classificação do ELO)

实现带 ELO 更新成对比较──这是Chatbot Arena, sistema usado para classificar modelos──

```python
class ELOTracker:
    def __init__(self, k=32, initial_rating=1500):
        self.ratings = {}
        self.k = k
        self.initial_rating = initial_rating
        self.history = []

    def _ensure_player(self, name):
        if name not in self.ratings:
            self.ratings[name] = self.initial_rating

    def expected_score(self, rating_a, rating_b):
        return 1 / (1 + 10 ** ((rating_b - rating_a) / 400))

    def record_match(self, player_a, player_b, outcome):
        self._ensure_player(player_a)
        self._ensure_player(player_b)

        ea = self.expected_score(self.ratings[player_a], self.ratings[player_b])
        eb = 1 - ea

        if outcome == "a":
            sa, sb = 1.0, 0.0
        elif outcome == "b":
            sa, sb = 0.0, 1.0
        else:
            sa, sb = 0.5, 0.5

        self.ratings[player_a] += self.k * (sa - ea)
        self.ratings[player_b] += self.k * (sb - eb)

        self.history.append({
            "a": player_a, "b": player_b,
            "outcome": outcome,
            "rating_a": round(self.ratings[player_a], 1),
            "rating_b": round(self.ratings[player_b], 1),
        })

    def leaderboard(self):
        return sorted(self.ratings.items(), key=lambda x: -x[1])
```

### 第 4 步:计算困惑度(Passo 4: Calculação de perplexidade)

Utilize palavras de probabilidade calcular confusão. Quando usado na prática, estas probabilidades são derivadas do modelo de logística.

```python
import numpy as np

def perplexity(log_probs):
    if not log_probs:
        return float("inf")
    avg_neg_log_prob = -np.mean(log_probs)
    return float(np.exp(avg_neg_log_prob))

def token_log_probs_simulated(text, model_quality=0.8):
    np.random.seed(hash(text) % 2**31)
    tokens = text.split()
    log_probs = []
    for i, token in enumerate(tokens):
        base_prob = model_quality
        if len(token) > 8:
            base_prob *= 0.6
        if i == 0:
            base_prob *= 0.7
        prob = np.clip(base_prob + np.random.normal(0, 0.1), 0.01, 0.99)
        log_probs.append(float(np.log(prob)))
    return log_probs
```

### 第 5 步:汇总结果(Passo 5: Resultados agregados)

計算一次评估运行的汇总计:均值、中位数、给定值下通过率,以及按指标细分的结果──

```python
def summarize_results(results, threshold=0.8):
    all_scores = {}
    for r in results:
        for metric, score in r["scores"].items():
            all_scores.setdefault(metric, []).append(score)

    summary = {}
    for metric, scores in all_scores.items():
        arr = np.array(scores)
        summary[metric] = {
            "mean": round(float(np.mean(arr)), 3),
            "median": round(float(np.median(arr)), 3),
            "std": round(float(np.std(arr)), 3),
            "min": round(float(np.min(arr)), 3),
            "max": round(float(np.max(arr)), 3),
            "pass_rate": round(float(np.mean(arr >= threshold)), 3),
            "n": len(scores),
        }
    return summary

def print_summary(summary, suite_name="Eval"):
    print(f"\n{'=' * 60}")
    print(f"  {suite_name} Summary")
    print(f"{'=' * 60}")
    for metric, stats in summary.items():
        print(f"\n  {metric}:")
        print(f"    Mean:      {stats['mean']:.3f}")
        print(f"    Median:    {stats['median']:.3f}")
        print(f"    Std:       {stats['std']:.3f}")
        print(f"    Range:     [{stats['min']:.3f}, {stats['max']:.3f}]")
        print(f"    Pass rate: {stats['pass_rate']:.1%} (threshold >= 0.8)")
        print(f"    N:         {stats['n']}")
```

### 第 6 步:运行完整流水线(Passo 6: Execute o oleoduto completo)

连接所有组件: define tarefas, criar test use cases, simula dos modelos, executar avaliações, fazer comparação com o ELO, e imprimir uma lista de classificação.

```python
def demo_model_good(prompt):
    responses = {
        "What is the capital of France?": "Paris",
        "What is 2 + 2?": "4",
        "Who wrote Hamlet?": "William Shakespeare",
        "What language is PyTorch written in?": "Python and C++",
        "What is the boiling point of water?": "100 degrees Celsius",
    }
    return responses.get(prompt, "I don't know")

def demo_model_bad(prompt):
    responses = {
        "What is the capital of France?": "Paris is the capital city of France",
        "What is 2 + 2?": "The answer is four",
        "Who wrote Hamlet?": "Shakespeare",
        "What language is PyTorch written in?": "Python",
        "What is the boiling point of water?": "212 Fahrenheit",
    }
    return responses.get(prompt, "Unknown")

cases = [
    EvalCase("What is the capital of France?", "Paris"),
    EvalCase("What is 2 + 2?", "4"),
    EvalCase("Who wrote Hamlet?", "William Shakespeare"),
    EvalCase("What language is PyTorch written in?", "Python and C++"),
    EvalCase("What is the boiling point of water?", "100 degrees Celsius"),
]

suite = EvalSuite(
    name="General Knowledge",
    cases=cases,
    scorers={
        "exact_match": exact_match,
        "token_f1": token_f1,
        "llm_judge": llm_judge_simulated,
    },
)

results_good = suite.run(demo_model_good)
results_bad = suite.run(demo_model_bad)

print_summary(summarize_results(results_good), "Model A (concise)")
print_summary(summarize_results(results_bad), "Model B (verbose)")
```

好模型给出精确答案,差模型给出冗长改写――精确匹配会严重惩罚冗长模型,词元 F1 和大语言模型裁判则更宽容―― Isso explica a importância da seleção de indicadores: o mesmo modelo parece bom ou ruim, depende de como você avalia――

### 第 7 步: ELO 锦标赛(Passo 7: Torneio ELO)

Em várias rotas, os modelos foram comparados.

```python
elo = ELOTracker(k=32)

for case in cases:
    pred_a = demo_model_good(case.input_text)
    pred_b = demo_model_bad(case.input_text)

    score_a = token_f1(pred_a, case.expected)
    score_b = token_f1(pred_b, case.expected)

    if score_a > score_b:
        outcome = "a"
    elif score_b > score_a:
        outcome = "b"
    else:
        outcome = "tie"

    elo.record_match("model_a_concise", "model_b_verbose", outcome)

print("\nELO Leaderboard:")
for name, rating in elo.leaderboard():
    print(f"  {name}: {rating:.0f}")
```

### 第 8 步:困惑度比较(Passo 8: Perplexidade Comparação)

Confusão do modelo em relação a diferentes níveis de qualidade

```python
test_text = "The quick brown fox jumps over the lazy dog in the garden"

for quality, label in [(0.9, "Strong model"), (0.7, "Medium model"), (0.4, "Weak model")]:
    log_probs = token_log_probs_simulated(test_text, model_quality=quality)
    ppl = perplexity(log_probs)
    print(f"  {label} (quality={quality}): perplexity = {ppl:.2f}")
```

## 实际应用(Use It)

### - Valorização de uso (EleutherAI)

O método de avaliação de base é o método de avaliação de base.

```python
# pip install lm-eval
# Command line:
# lm_eval --model hf --model_args pretrained=meta-llama/Llama-3.1-8B --tasks mmlu --batch_size 8

# Python API:
# import lm_eval
# results = lm_eval.simple_evaluate(
#     model="hf",
#     model_args="pretrained=meta-llama/Llama-3.1-8B",
#     tasks=["mmlu", "hellaswag", "arc_easy"],
#     batch_size=8,
# )
# print(results["results"])
```

### promptfoo

Utilizando o uso de palavras de ordem para avaliar a configuração de projetos.

```yaml
# promptfoo.yaml
providers:
  - openai:gpt-4o-mini
  - anthropic:claude-3-haiku

prompts:
  - "Answer in one word: {{question}}"

tests:
  - vars:
      question: "What is the capital of France?"
    assert:
      - type: contains
        value: "Paris"
  - vars:
      question: "What is 2 + 2?"
    assert:
      - type: equals
        value: "4"
```

### Utilize RAGAS  avaliar RAG(RAGAS para avaliação RAG)

```python
# pip install ragas
# from ragas import evaluate
# from ragas.metrics import faithfulness, answer_relevancy, context_precision
#
# result = evaluate(
#     dataset,
#     metrics=[faithfulness, answer_relevancy, context_precision],
# )
# print(result)
```

RAGAS Messa aspectos da avaliação geral: se a resposta do modelo é baseada no texto acima do que foi pesquisado, e não apenas em sentido abstrato correto──

## 交付成果(Enviá-lo)

本课产 出 `outputs/prompt-eval-designer.md`, é um suporte de suporte repetível, que pode ser usado para qualquer tarefa de design de um conjunto de avaliação automática.

本课还产出 `outputs/skill-llm-evaluation.md`, é um quadro de decisão, que pode ser escolhido em função do tipo de tarefa, orçamento e exigências de atraso para escolher a estratégia de avaliação adequada.

## 练习(Exercícios)

1. 添加一致性(Consistência) 评分器,让模型对同一输入运行 5次,衡量输出一致的频率──确定性输入却得到不一致答案,可能暴露提示词脆弱或温度──温度──设置过高问题──

2. 扩展 ELO 跟踪器,支持多个裁判函数(精确匹配、F1、大语言模型裁判) e seu peso.

3. Para tarefas específicas, a construção de um pacote de avaliação: divide o correio em 5 categorias. Crie 100 casos de uso diversificados, contendo situações de fronteira.

4.  Realizar o teste de poluição: dado um conjunto de temas de avaliação e um material de treinamento, o teste tem uma proporção de temas de avaliação ou uma reformulação aproximada na data de treinamento.

5. Construir  Diferença de modelo  Instrumentos                                                                                                                                                                                                                                                        

## 关键术语(Condimentos-chave)

| 术语 | 常见说法 | 实际含义 |
|------|----------------|----------------------|
| 大规模多任务语言理解（Massive Multitask Language Understanding，MMLU） | “那个基准测试” | 覆盖 57 个学科的 15,908 道选择题，到 2025 年得分超过 88%，已趋于饱和 |
| HumanEval | “代码评估” | OpenAI 提供的 164 道 Python 函数补全题，仅测试孤立的函数生成 |
| SWE-bench | “真实编程评估” | 来自 12 个 Python 仓库的 2,294 个 GitHub 问题，衡量包含测试生成的端到端缺陷修复 |
| 困惑度（Perplexity） | “模型有多困惑” | $\exp(-\mathop{\mathrm{avg}}(\log P(\text{token}_i \text{ given context})))$，越低说明模型分配给实际词元的概率越高 |
| ELO 评分（ELO Rating） | “模型的国际象棋排名” | 根据成对胜负记录计算的相对能力评分，Chatbot Arena 用它为 100 多个模型排名 |
| 大语言模型裁判（LLM-as-judge） | “用 AI 给 AI 打分” | 强模型依据评分量表为弱模型的输出评分，与人类裁判的一致率约为 80%，成本约 $0.01/次 |
| 数据污染（Data Contamination） | “模型见过试题” | 训练数据包含基准题目，使分数虚高，却没有提高真实能力 |
| 评估套件（Eval Suite） | “一组测试” | 版本化的 (input, expected_output, scorer) 三元组集合，用来衡量具体能力 |
| 通过率（Pass Rate） | “做对了百分之多少” | 分数高于阈值的评估用例比例；由于衡量可靠性，比平均分更便于采取行动 |
| Chatbot Arena | “模型排名网站” | LMSYS 平台，拥有 200 多万人类偏好投票，通过 ELO 评分生成最受信任的大语言模型排行榜 |

## 延伸阅读(Ler mais)

- [Hendrycks 等，2021：《衡量大规模多任务语言理解》](https://arxiv.org/abs/2009.03300)MMLU 论文, apesar de test já foi aprovado, ainda é o maior citado modelo linguístico
- [Chen 等，2021：《评估在代码上训练的大语言模型》](https://arxiv.org/abs/2107.03374)O OpenAI's HumanEval 论文, estabeleceu um método de avaliação de gerar código
- [Zheng 等，2023：《评判大语言模型裁判》](https://arxiv.org/abs/2306.05685)Sistema de análise usando o modelo de grandes línguas para avaliar os métodos de um modelo de grandes línguas, contendo a descoberta de desvios de localização e de desvios de extensão
- [Arena（原 LMSYS Chatbot Arena）](https://arena.ai/leaderboard)--  possui mais de 2 milhões de votos em uma plataforma de comparação de modelos de grandes línguas, também a mais confiável de todos os modelos de realidade.
