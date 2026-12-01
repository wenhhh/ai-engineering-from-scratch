# 评估:基准测试、专项评估与 LM Harness(Évaluation: points de référence, Evals, Harness LM)

> La loi de Goodhart: lorsqu'une mesure devient un objectif, elle ne devient plus une bonne mesure. Chaque laboratoire de première ligne est orienté vers l'optimisation des tests de base.

**Type:** Build
**Languages:** Python
**Prerequisites:** 阶段 10，第 01-05 课（从零构建大语言模型，LLMs from Scratch）
**Time:** ~90 分钟

## Objectifs d'apprentissage)

- 构建自定义评估框架 (en anglais seulement), à utiliser pour évaluer les résultats de l'évaluation, à utiliser pour évaluer les résultats de l'évaluation, à utiliser pour évaluer les résultats de l'évaluation, à utiliser pour évaluer les résultats de l'évaluation, à utiliser pour évaluer les résultats de l'évaluation, à utiliser pour évaluer les résultats de l'évaluation et à utiliser les résultats de l'évaluation.
- 解释标准基准测试(MMLU、HumanEval) Pourquoi tend tend à和, impossible à distinguer
- Utilisation appropriée des indicateurs pour réaliser des tâches spécialisées: précisément correspondance (exact match) 、F1、双语评估替补 (exact match) 、Bilingual Evaluation Understudy,BLEU)及大语言模型裁判 (LLM-as-Judge) 评分
-  Pour votre usage spécifique, le design de scène auto-évaluation de l'ensemble, et non seulement dépend de la liste publique

## 问题(Le problème)

MMLU a été publié en 2020, contenant une couverture de 15 908 sujets de 57 disciplines. En trois ans, le modèle avant-coureur a fait évoluer la tendance à la fréquentation et à la fréquentation.

En même temps, ces modèles ne peuvent pas réaliser des tâches à résoudre. MMLU obtient 88,7% de Claude 3.5 Sonnet, qui ne peut d'abord pas compter les lettres de "framboise": cette tâche ne nécessite ni connaissance du monde, ni raisonnement, mais seulement des caractères parcourus. HumanEval utilise 164 méthodes de génération de code de test.

La différence entre la performance du test de base et la fiabilité réelle est le problème central de l'évaluation du modèle de langue large. Le test de base vous indique la performance du modèle sur ce test, mais ne peut presque pas vous dire comment il se produira dans votre tâche spécifique, les données et les défauts. Si vous construisez un ordinateur client, MMLU n'est pas lié à cela. Si vous construisez un assistant de programmation, HumanEval ne peut que couvrir la génération de fonctions, vous ne pouvez pas expliquer la capacité du modèle à modifier, reconstruire ou interpréter le code à travers les fichiers.

Vous devez vous définir pour évaluer vos résultats. Ce n'est pas parce que les tests de base sont inutiles, qu'ils correspondent au modèle de sélection initiale; mais parce que l'évaluation finale doit correspondre à vos conditions de déploiement.

## 概念(Le concept)

### 评估全景(Le paysage de l'Eval)

L'évaluation est divisée en trois catégories, dont le coût et la qualité du signal sont différents.

**基准测试（Benchmark）**Il est préférable de faire fonctionner le même ensemble de tests, de pouvoir comparer les modèles. Les défauts sont les données de modèle et de formation concernant la contamination de ces tests de base.

**自定义评估（Custom Eval）**Les tests sont conçus pour évaluer les données de votre base de données. Ils sont très coûteux, mais seulement ce type d'évaluation peut prévoir la performance de la production.

**人工评估（Human Eval）**Utilisation de pay-file marqueur, basé sur l'utilité, la justesse, la fluidité et la sécurité etc. Évaluation des normes de jugement de sorte que la sortie de la norme pour les missions ouvertes qui ne fonctionnent pas avec les évaluations automatiques, il est l'or. Chatbot Arena a déjà collecté plus de 200 millions de préférences humaines pour les 100 modèles.$0.10-$2,00) et la vitesse (((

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

### 基准测试为何失效 (pourquoi les critères de référence sont cassés)

Trois mécanismes permettent au nombre de tests de base de ne plus refléter la capacité réelle.

**数据污染（Data Contamination）。**Le matériel de formation provient de l'Internet, les sujets de base existent également sur Internet, de sorte que le modèle a été trouvé lors de l'entraînement.

**应试训练（Teaching to the Test）。**Si 5% des données de formation sont des sujets de sélection de style MMLU, le modèle se base sur le modèle de sélection de sujets et réponses.

**饱和（Saturation）。**Lorsque tous les modèles avant-gardistes atteignent 85 à 90% sur un certain niveau, ce niveau perd la capacité de distinction. Les 10 à 15% restants des sujets peuvent avoir des différences, des erreurs de marque ou nécessiter des connaissances dans le domaine du froid.

### 困惑度: rapide santé检查(perplexité: un contrôle de santé rapide)

困惑度, 困惑度, 困惑度, 困惑度, 困惑度, 困惑度, 困惑度, 困惑度, 困惑度, 困惑度, 困惑度, 困惑度, 困惑度, 困惑度, 困惑度, 困惑度, 困惑度, 困惑度, 困惑度, 困惑度, 困惑度, 困惑度, 困惑度, 困惑度, 困惑度, 困惑度, 困惑度, 困惑度, 困惑, 困惑, 困惑, 困惑, 困惑, 困惑, 困惑, 困惑, 困惑, 困惑, 困惑, 困惑, 困难, 困难, 困难, 困难, 困难, 困难, 困难, 困难, 困难, 困难, 困难, 困难, 困难, 困难, 困难, 困难, 困难, 困难, 困难, 困难, 困难, 困难, 困难, 困难, 困难, 困难, 困难, 困难, 困难, 困难, 困难, 困难, 困难, 困难, 困难, 困难, 困难, 困难, 困难, 困难, 困难, 困难, 困难, 困难, 困难, 困难, 困难, 困难, 困难, 困难, 困难, 困难, 困难, 困难, 困难, 困难, 困难, 困难, 困难, 困难, 困难, 困难, 困难, 困难, 困难, 困难, 困难, 困难, 困难, 困难, 困难, 困难, 困难, 困难, 困难, 困难, 困难, 困难, 困难, 困难, 困

```math
\text{PPL} = \exp\left(-\frac{1}{N} \sum_i \log P(\text{token}_i \mid \text{context})\right)
```

困惑度为 10, signifie que le modèle est en moyenne incertain sur la position de chaque mot, équivalent à la moyenne de choix de 10 个选项──越低越好── GPT-2 在 WikiText-103 上的困惑度为约30,GPT-3 约20,Llama 3 8B 约为7──

La confusion est adaptée à un modèle comparé sur le même ensemble de tests, mais elle a aussi des points aveugles. Le modèle peut avoir moins de confusion parce qu'il est bon à prédire le modèle courant, mais il ne sait pas traiter le modèle rare mais important. La confusion ne peut pas non plus expliquer l'ordre de suivre, le processus de raisonnement ou la précision des faits.

### Grand langage modèle arbitre

Le processus de révision est très simple: GPT-4o ou Claude Sonnet répondent à 1 à 5 minutes de précision, d'utilité et de sécurité.

评分提示词比模型本身更重要──含糊的提示词(为此回答评分) va produire un plus grand fractionnement──带评分量表(Rubric) 评分提示词的结构化提示词(答案事实正确且引用来源于5分;正确但没有来源于4分;部分正确得到3分......)

Préférence de position: le modèle du juge se manifeste par des préférences de position. Il est également possible de modifier le modèle de position.

### 从成对比较得到 ELO 评分(ELO Rating de la comparaison par paires)

C'est la méthode de Chatbot Arena. Il montre deux réponses de différents modèles à la même proposition, choisies par un arbitre de modèles humains ou de grandes langues.

ELO: par rapport au classement, le classement est plus fiable que le classement absolu, le traitement naturel est plus simple, il suffit de moins de comparaison que le sort de la note indépendante.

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

### 评估框架(Cadrés égaux)

**lm-evaluation-harness**(EleutherAI): cadre d'évaluation standard open source, support 200+基准测试──一条命令即可让任意 Hugging Face 模型运行 MMLU、HellaSwag、ARC等测试──Open LLM Leaderboard Utilisez-le pour effectuer une évaluation──

**RAGAS**La réponse est correcte (à savoir: "relevant") et la réponse est correcte (à savoir: "rélevant").

**promptfoo**: configuration driven de la formule de test d'évaluation de l'ingénierie. Définie dans le YAML les cas d'utilisation de test, pour plusieurs modèles de fonctionnement, obtenir un rapport de réussite ou de défaillance.

### 构建自定义评估(Construire des évaux personnalisés)

Il s'agit d'une évaluation significative de la production.

1. **定义任务。**Il faut préciser ce qu'il faut faire. Il faut répondre à la question.

2. **创建测试用例。**Pour évaluer le type d'évaluation, il faut au moins 50 utilisations, la production en demande plus de 200.

3. **定义评分。**结构化输出采用精确匹配──文本相似度采用 BLEU/ROUGE──开放式质量采用大语言模型裁判──抽取任务采用 F1──为多个标标加权组合──

4. **自动化。**Chaque évaluation est effectuée par un ordre, sans étapes manuelles.

5. **持续跟踪。**孤立的评估分数没有意义,你需要趋势线――: le nombre de références de la modification précédente a-t-il augmenté?

| 评估类型 | 每次判断成本 | 与人类的一致率 | 最适用场景 |
|-----------|------------------|----------------------|----------|
| 精确匹配（Exact Match） | ~$0 | 100%（适用时） | 结构化输出、分类 |
| BLEU/ROUGE | ~$0 | ~60% | 翻译、摘要 |
| 大语言模型裁判（LLM-as-judge） | ~$0.01 | ~80% | 开放式生成 |
| 人工评估（Human Eval） | $0.10-$2.00 | 不适用（本身就是真值） | 有歧义、高风险任务 |

```figure
perplexity-loss
```

## 动手实现(Cachez-le)

### 第 1 步: minimale évaluation framework (étape 1: Un cadre minimal d'égalité)

定义核心抽象── un exemple d'évaluation contient des entrées, des sorties prévisées et des données de base à choisir── évaluateur recevoir des prévisions et des réponses de référence, retourner le nombre de fractions entre 0 et 1.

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

### 第 2 步:评分函数(Étapes 2: Scoring Functions)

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

### 第 3 步:ELO 评分系统(Étapes 3: Système de notation ELO)

实现带 ELO 更新成对比较── c'est exactement le système utilisé pour classer les modèles──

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

### 第 4 步:计算困惑度(Étapes 4: Calcul de la perplexité)

Utilisation de la probabilité de calcul de la confusion.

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

### 第 5 步:汇总结果(Étapes 5: Résultats agrégés)

计算一次评估运行的汇总计:均值,中位数, 给定值下通过率,以及按指标细分的结果──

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

### 第 6 步:运行完整流水线(Étapes 6: Exécuter le pipeline complet)

连接所有组件: définir les tâches, créer des exemples de tests, concevoir deux modèles, évaluer les opérations, comparer les résultats de l'analyse ELO, et imprimer la liste de classement.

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

好模型给出精确答案,差模型给出冗长改写――精确匹配会严重惩罚冗长模型,词元 F1 和大语言模型裁判则更宽容―― ceci explique l'importance de la sélection des indicateurs: le même modèle semble excellent ou mauvais, cela dépend de la façon dont vous le jugez――

### 第 7 步: ELO 锦标赛(Étape 7: Tournoi ELO)

Dans plusieurs cycles, des comparaisons ont été effectuées sur les modèles.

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

### 第8 步:困惑度比较(Étapes 8: Parfait de comparaison)

La confusion du modèle par rapport à un niveau de qualité différent

```python
test_text = "The quick brown fox jumps over the lazy dog in the garden"

for quality, label in [(0.9, "Strong model"), (0.7, "Medium model"), (0.4, "Weak model")]:
    log_probs = token_log_probs_simulated(test_text, model_quality=quality)
    ppl = perplexity(log_probs)
    print(f"  {label} (quality={quality}): perplexity = {ppl:.2f}")
```

## 实际应用(Utilisez-le)

### L'équipement d'évaluation (EleutherAI)

Dans les modèles de base, il existe des outils standard.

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

Il est utilisé pour évaluer les configurations des concepts de conception.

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

### Utilisation de RAGAS  évaluer RAG(RAGAS pour l'évaluation des RAG)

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

RAGAS Méter les aspects de l'évaluation générale des défauts: la réponse du modèle est-elle basée sur le texte ci-dessus, et non seulement en termes abstraits  vrai──

## 交付成果(Envoyez-le)

本课产 出 `outputs/prompt-eval-designer.md`, est un mot de référence réutilisable, qui peut être utilisé pour le design de tout ou partie des tâches. Après avoir fourni une description de tâche, il génère des exemples de test, des fonctions de notation et des suggestions de valeur passées ou ratées.

本课还产出 `outputs/skill-llm-evaluation.md`, il s'agit d'un cadre de décision, qui peut choisir la stratégie d'évaluation appropriée en fonction du type de tâche, du budget et des exigences de retard.

## 练习(Les exercices)

1. 添加一致性(Consistance) 评分器,让模型对同一输入运行 5次,衡量输出一致的频率──确定性输入却得到不一致答案,可能暴露提示词脆弱或温度──温度)

2. 扩展 ELO 跟踪器,支持多个裁判函数(精确匹配、F1、大语言模型裁判) et son poids── par rapport à une augmentation significative du poids de la mise en correspondance avec une augmentation significative des changements de la liste de la F1 权重时排行──

3. Pour des tâches spécifiques, construire un ensemble d'évaluation: mettre en place 100 exemples d'utilisation diversifiés, contenant des situations de bordures.

4.  réaliser des tests de contamination: donner un ensemble de questions d'évaluation et un langage de formation, évaluer le pourcentage de questions d'évaluation ou de réécriture approximative des tests dans les données de formation.

5. Construire  Modèle Différence  Instrument  Donner les résultats de l'évaluation de deux versions de modèle, identifier quels cas d'utilisation spécifiques ont amélioré  Quels ont dégradé  Quels n'ont pas changé  C'est un code différencier par rapport aux facteurs de l'évaluation, est de comprendre une fois un changement utile ou nocif  Instrument nécessaire 

## 关键术语(Conditions clés)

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

## 延伸阅读(Profondir la lecture)

- [Hendrycks 等，2021：《衡量大规模多任务语言理解》](https://arxiv.org/abs/2009.03300)Le thème de l'AMLU est:
- [Chen 等，2021：《评估在代码上训练的大语言模型》](https://arxiv.org/abs/2107.03374):OpenAI's HumanEval 论文, a établi un moyen d'évaluation de la génération de codes
- [Zheng 等，2023：《评判大语言模型裁判》](https://arxiv.org/abs/2306.05685): système d'analyse utilisant un modèle de langage majeur pour évaluer les méthodes du modèle de langage majeur, contenant des déclinaisons de position et des déclinaisons de longueur
- [Arena（原 LMSYS Chatbot Arena）](https://arena.ai/leaderboard)-- possède plus de 2 millions de voix sur la plateforme de comparaison de modèles de masse, et est également la plus fiable de la liste des modèles de vrais scénarios.
