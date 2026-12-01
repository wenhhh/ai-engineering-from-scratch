# 评估:基准测试、专项评估与 LM Harness(Evaluación: puntos de referencia, Evals, LM Harness)

> 古德哈特定律 (古德哈特定律) La ley de Goodhart: cuando una medida se convierte en un objetivo, ya no es una buena medida. Cada laboratorio de primera línea está dirigido a la optimización de los análisis de base.

**Type:** Build
**Languages:** Python
**Prerequisites:** 阶段 10，第 01-05 课（从零构建大语言模型，LLMs from Scratch）
**Time:** ~90 分钟

## 学习目标 (Objetivos de aprendizaje)

- 构建自定义评估框架(Evaluation Harness),对语言模型运行选择题和开放式基准测试
- 解释标准基准测试(MMLU、HumanEval) ¿Por qué se tiende a和, imposible de distinguir el modelo de la primera línea
- Utiliza恰当的指标实现任务专用评估:精确匹配 (Exact Match) 、F1、双语评估替补 (Bilingual Evaluation Understudy,BLEU)及大语言模型裁判 (LLM-as-Judge) 评分
-  para su uso específico de escenarios diseño auto-definición de evaluación de los conjuntos, no sólo depende de la clasificación pública

## 问题(El problema)

MMLU fue lanzado en 2020, conteniendo una cobertura de 57 disciplinas de 15.908 temas. En tres años, el modelo de vanguardia deja que se tiende a hacer ruido.

Al mismo tiempo, estos modelos no pueden completar 10 años de edad niños no piensan falsamente en la tarea que puede resolver. MMLU obtiene un 88,7% de Claude 3.5 Sonnet inicialmente no puede contar las letras en "fresa": esta tarea ya no necesita conocimiento del mundo, ni necesita razonamiento, sólo necesita caracteres por caracteres.

基准测试表现与现实可靠性之间的差距, es el problema central de la evaluación de los modelos de lenguaje grande. 基准测试 te dice cómo se desempeña el modelo en el test, pero casi no te puede decir cómo se desempeña en tu tarea específica, datos y fallos. Si estás construyendo un cliente, MMLU no está relacionado.

Usted necesita autoevaluación. No es porque los test de base no sean útiles, sino porque el análisis final debe estar en línea con las condiciones de su implementación.

## 概念(El concepto)

### 评估全景(El paisaje de la Eval)

 evaluación se divide en tres clases, cuyos costes y calidad de señal son diferentes.

**基准测试（Benchmark）**Es un conjunto de pruebas estandarizadas, por ejemplo MMLU, HumanEval, SWE-bench, MATH, ARC y HellaSwag. Deja que el modelo funcione con el mismo conjunto de pruebas, puede obtener un porcentaje. El beneficio es que todos utilizan el mismo conjunto de pruebas, capaces de comparar modelos. El punto de desventaja es que los modelos y los datos de entrenamiento se ven contaminados por estos análisis de bases.

**自定义评估（Custom Eval）**Es un conjunto de pruebas que se construyen para tu escenario específico. Por lo que se define la entrada, la salida y la evaluación de funciones.

**人工评估（Human Eval）**Utilizaciones de marcadores de pago, basándose en la utilidad, la exactitud, la fluidez y la seguridad, etc. Estándares de evaluación de modelos de salida. Para las tareas abiertas que no funcionan con la evaluación automática, es el estándar de oro. Chatbot Arena ha reunido más de 200 millones de votos de preferencias humanas en más de 100 modelos.$0.10-$2.00) y velocidad (((cuantas horas hasta varios días)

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

### 基准测试为何失效 (por qué se rompen los puntos de referencia)

Tres mecanismos permiten que el número de pruebas de base no refleje la capacidad real.

**数据污染（Data Contamination）。**El lenguaje de entrenamiento proviene de Internet grabado, los temas de base también existen en Internet, por lo que el modelo en el entrenamiento ha visto la respuesta. Esto no es un engaño en el sentido tradicional, el laboratorio no ha incluido intencionalmente datos de base; pero el tamaño de la red de cogerlo hace que sea casi imposible de eliminar.

**应试训练（Teaching to the Test）。**实验室为提高基准表现而优化训练数据混合比例――Si el 5% de los datos de entrenamiento es el tipo de MMLU, el modelo se basa en el tipo de tema y la distribución de la respuesta. MMLU es el tipo de tema y la distribución de la respuesta.

**饱和（Saturation）。**Cuando todos los modelos de vanguardia alcanzan el 85-90% en un determinado gránfilo, este gránfilo pierde la capacidad de distinción. El resto del 10-15% de los temas puede tener diferencias, marcar errores o necesitar conocimientos en el campo de los fríos.

### 困惑度:快速健康检查(Perplejidad: Una revisión rápida de salud)

困惑度, Perplexity,PPL) mide el modelo de una serie de palabras (token) en forma, se equivale al índice de la probabilidad de log negativo de un número similar a uno (negativo)

```math
\text{PPL} = \exp\left(-\frac{1}{N} \sum_i \log P(\text{token}_i \mid \text{context})\right)
```

困惑度为 10, significa que el modelo tiene una incertidumbre media en la posición de cada palabra, equivalente a una elección media entre 10 opciones.

La confusión es adecuada para el modelo comparado en el mismo ensayo de pruebas, pero también tiene puntos ciegos. El modelo puede tener una confusión menor porque es bueno para predecir los patrones comunes, pero no es bueno para tratar los patrones raros pero importantes. La confusión tampoco puede explicar la instrucción de seguir, el proceso de la racionalización o la exactitud de los hechos.

### Grandes lenguajes (LLM-como juez)

Usar un modelo fuerte para evaluar la producción de un modelo débil. La manera de pensar es muy simple: hacer que GPT-4o o Claude Sonnet responda en 1-5 minutos en cuanto a la exactitud, utilidad y seguridad.

评分提示词比模型本身更重要──含糊的提示词(为这个回答评分) generará un gran porcentaje de ruido──带评分量表(Rubric) 评分提示词的结构化提示词(答案事实正确且引用来源于5分;正确但没有来源于4分;部分正确得到3分......) puede producir coherente、可复现的分数──

El modelo de juez se manifiesta por el modo de preferencia de posición (Posicion Bias, en el comparante) 冗长偏差 (Verbosidad Bias, preferencia por la larga respuesta) y el modo de preferencia de sí mismo (Self-preference, GPT-4 给自己的输出打分高于同质的Claude 输出) ◊缓解方法:随机化顺序,按长度归结,并使用不同于被评估模型的裁判――

### 从成对比较得到 ELO 评分(ELO Clasificaciones de las comparaciones de parejas)

Este es el método de Chatbot Arena. Se muestra dos respuestas de diferentes modelos a la misma pregunta, seleccionadas por un juez de modelos humanos o de grandes idiomas.

ELO tiene ventajas: en comparación con el ranking es más fiable que el rating absoluto, puede tratar naturalmente la situación de la tasa de producción, en comparación con el rating individual independiente, sólo se necesita menos comparación en cuanto a la capacidad de recepción. Hasta principios de 2026 años, Chatbot Arena  ranking muestra, el GPT-4o de la lista, Clode 3.5 Sonnet y Gemini 1.5 Pro entre sí, la diferencia no es superior a 20  ELO 分──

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

### 评估框架(Rámares equivalentes)

**lm-evaluation-harness**(EleutherAI): marco de evaluación de estándar, soporte 200 más基准测试――一条命令即可让任意 Hugging Face 模型运行MMLU、HellaSwag、ARC等测试――Open LLM Leaderboard Use it for evaluation――

**RAGAS**La respuesta es relevante, la respuesta es correcta y la respuesta es correcta.

**promptfoo**En YAML se define el caso de prueba, para varios modelos que se ejecutan, se consiguen o fracasan informes.

### 构建自定义评估 (Construcción de Evalos personalizados)

Este es el proceso de evaluación de la producción realmente significativa:

1. **定义任务。**                                                                                                                                                                                                                                                              

2. **创建测试用例。**El tipo de evaluación original requiere al menos 50 casos de uso, la producción requiere de 200 o más. Cada caso de uso es uno (entrada, espera_salida) para entrar en la frontera.

3. **定义评分。**结构化输出采用精确匹配──文本相似度采用BLEU/ROUGE──开放式质量采用大语言模型裁判──抽取任务采用F1──为多个标标加权组合──

4. **自动化。**Cada evaluación se realiza mediante una orden de ejecución, sin pasos manuales.

5. **持续跟踪。**孤立的评估分数没有意义,你需要趋势线――¿Se ha mejorado el porcentaje de comentarios de las últimas modificaciones?¿Se ha desvanecido el modelo de cambio?

| 评估类型 | 每次判断成本 | 与人类的一致率 | 最适用场景 |
|-----------|------------------|----------------------|----------|
| 精确匹配（Exact Match） | ~$0 | 100%（适用时） | 结构化输出、分类 |
| BLEU/ROUGE | ~$0 | ~60% | 翻译、摘要 |
| 大语言模型裁判（LLM-as-judge） | ~$0.01 | ~80% | 开放式生成 |
| 人工评估（Human Eval） | $0.10-$2.00 | 不适用（本身就是真值） | 有歧义、高风险任务 |

```figure
perplexity-loss
```

## 动手实现(Construirlo)

### 第 1 步: marco mínimo de evaluación (Etapia 1: un marco mínimo de evaluación)

定义核心抽象──un ejemplo de evaluación que contiene entradas, expectativas y opciones de datos.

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

### 第 2 步:评分函数(Pase 2: Puntualización de funciones)

实现精确匹配、词元 F1(Token F1) y模拟大语言模型裁判评分器──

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

### 第 3 步:ELO 评分系统(Etapado 3: Sistema de clasificación de ELO)

实现带 ELO 更新成对比较──这是 Chatbot Arena el sistema utilizado para dar el ranking de modelos──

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

### 第 4 步: calcular困惑度(Pase 4: Calculo de la perplejidad)

Utiliza palabras de probabilidad calcular la confusión. En el uso real, estas probabilidades provienen de los valores lógicos del modelo.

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

### 第 5 步:汇总结果(Pase 5: Resultados agregados)

计算一次评估运行的汇总计:均值,中位数,给定值下通过率,以及按指标细分的结果──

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

### Paso 6: ejecutar el oleoducto completo)

连接所有组件: define tareas, crear casos de prueba, simula dos modelos, ejecutar evaluaciones, hacer comparaciones con el ELO, y imprimir una lista de resultados.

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

好模型给出精确答案,差模型给出冗长改写――精确匹配会严重惩罚冗长模型,词元 F1 和大语言模型裁判则更宽容―― esto explica la importancia de la selección de indicadores: el mismo modelo parece excelente o malo, depende de cómo te evalúes――

### 第 7 步: ELO 锦标赛(Etap 7: Torneo ELO)

En varias rondas se realizó una comparación entre modelos.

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

### Paso 8: Perplejidad Comparación)

Confusión entre los modelos de diferentes niveles de calidad

```python
test_text = "The quick brown fox jumps over the lazy dog in the garden"

for quality, label in [(0.9, "Strong model"), (0.7, "Medium model"), (0.4, "Weak model")]:
    log_probs = token_log_probs_simulated(test_text, model_quality=quality)
    ppl = perplexity(log_probs)
    print(f"  {label} (quality={quality}): perplexity = {ppl:.2f}")
```

## 实际应用(Use It)

### El uso de la tecnología de evaluación (EleutherAI)

En cualquier modelo se ejecuta el método de prueba de base.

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

### de inmediato

Utilizando el uso de la palabra "pregunta" para evaluar la configuración de los proyectos.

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

### 使用 RAGAS 评估 RAG(RAGAS para la evaluación de RAG)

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

RAGAS Mejura aspectos de la evaluación general de la falta: ¿se basa la respuesta del modelo en lo que se ha buscado, y no sólo en sentido abstracto correcto──

## 交付成果(Envío)

本课产 出  `outputs/prompt-eval-designer.md`, es un consejo de uso repetible, que puede ser diseñado para cualquier tarea de autoevaluación de su conjunto. Después de proporcionar una descripción de tarea, generará casos de prueba, funciones de evaluación y recomendaciones de valor de éxito o fracaso.

本课还产出                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                         `outputs/skill-llm-evaluation.md`, es un marco de decisión, que puede elegir estrategias de evaluación adecuadas según el tipo de tarea, el presupuesto y los requisitos de retraso.

## 练习(Ejercicios)

1. 添加一致性(Consistencia) 评分器,让模型对同一输入运行 5 times,衡量输出一致的频率──确定性输入却得到不一致答案,可能暴露提示词脆弱或温度──温度)

2. 扩展 ELO 跟踪器,支持多个裁判函数(精确匹配、F1、大语言模型裁判) y su peso.

3. Para tareas específicas, se debe crear un conjunto de evaluaciones: se divide el correo en 5 clases. Se crean 100 ejemplos de uso diversificados, que incluyen situaciones de frontera.

4.  Implementar los análisis de contaminación: se da un conjunto de temas de evaluación y un lenguaje de entrenamiento, se muestra que el análisis tiene una proporción de temas de evaluación o se ha escrito de forma aproximada en los datos de entrenamiento.

5. Construir  Diferencias de modelo  herramientas                                                                                                                                                                                                                                                        

## 关键术语(Términos clave)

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

## 延伸阅读(Lea más)

- [Hendrycks 等，2021：《衡量大规模多任务语言理解》](https://arxiv.org/abs/2009.03300)MMLU 论文, a pesar de que el test ya ha sido realizado, sigue siendo el más citado modelo de lenguaje
- [Chen 等，2021：《评估在代码上训练的大语言模型》](https://arxiv.org/abs/2107.03374)OpenAI's HumanEval 论文, estableció un método de evaluación de generación de código
- [Zheng 等，2023：《评判大语言模型裁判》](https://arxiv.org/abs/2306.05685): Sistema de análisis con modelos de grandes idiomas para evaluar los métodos de modelos de grandes idiomas, que contienen la ubicación de los desviaciones y la longitud de los desviaciones
- [Arena（原 LMSYS Chatbot Arena）](https://arena.ai/leaderboard)--  posee más de 2 millones de votos en la plataforma de comparación de modelos de lenguaje, es también la más confiable en la clasificación de modelos de lenguaje en escena real.
