# 长上下文评估(Evaluation de longo contexto):NIAH、RULER、LongBench、MRCR

> O Gemini 3 Pro 标称 10M 词元上下文, mas em 1M 词元下,8 针 MRCR 得分降至 26.3%──标称不等于可用──长上下文评估告诉你部署模型的实际容量──

**Type:** Learn
**Languages:** Python, TypeScript
**Prerequisites:** 阶段 5 · 13（问答 Question Answering）、阶段 5 · 23（分块策略 Chunking Strategies）
**Time:** 约 60 分钟

## 问题(O problema)

Você tem um contrato de 200 páginas, o modelo afirma apoiar 1M 词元上下文── Você pega no contrato e pergunta终止条款是什么, o modelo respondeu, mas baseia-se na capa, porque o termo 条款 está localizado em 120k 词元深处, além da posição de que o modelo realmente se preocupa──

É o que significa que a diferença de capacidade de 2026 é de 1M ou 10M, na realidade apenas 6070% disponível, e a disponibilidade depende da tarefa.

- **检索（大海捞针，单针）：**O modelo de frente está quase perfeito antes de se chegar à máxima extensão.
- **多跳 / 聚合：**O número de modelos supera os 128 mil.
- **分散事实上的推理：**Última missão fracassada.

长上下文评估测量这些维度──本课说明各基准──它们实际测量什么,以及如何为您的领域构建自定义针测──

## 概念(O conceito)

![NIAH 基线、RULER 多任务与 LongBench 综合评估](../assets/long-context-eval.svg)

**大海捞针（Needle-in-a-Haystack，NIAH，2023）。**Para classificar um fato, por exemplo, o termo mágico é, colocar a profundidade controlada no texto, deixe o modelo pesquisar, atravessar a combinação de profundidade e comprimento.

**RULER（Nvidia，2024）。**O NIAH 满分却在多跳失败模型中. Em 2024, 17 afirmações sustentam 32k ou mais do modelo acima, apenas metade dos modelos acima mantém a qualidade.

**LongBench v2（2024）。**503 道多项选择题, 上下文为 8k2M个词,六类任务:单文档问答、多文档问答、长上下文学习、长对话、代码仓库、长结构化数据── é a avaliação da base de produção do comportamento real no longo da literatura.

**MRCR（多轮共指消解，Multi-Round Coreference Resolution）。**O grande número de rotas de comunhão, com 8 agulhas, 24 agulhas e 100 agulhas variáveis, revela que o modelo de atenção para a degeneração pode lidar com muitos fatos simultaneamente.

**NoLiMa。**非词汇针(Non-Lexical Needle) ―― objetivos facts与查询没有字面重叠,检索需要一步语义推理,比NIAH 更难──

**HELMET。**拼接多篇文档, planteando qualquer um dos problemas,测试选择性注意力──

**BABILong。**Não é apenas uma pesquisa.

### 实际应报告什么(O que realmente relatar)

- **标称上下文窗口（Advertised Context Window）。**Número de ordem de cálculo:
- **有效检索长度（Effective Retrieval Length）。**NIAH em um determinado valor, por exemplo, 90%,
- **有效推理长度（Effective Reasoning Length）。**A duração da tarefa de pulsação ou aglomeração ainda é igual ao valor.
- **退化曲线（Degradation Curve）。**按任务类型绘制准确率随下文长度变化的曲线──

O modelo deve ser dado a dois números: comprimento válido e comprimento válido.

```figure
gx-niah-decay
```

## 动手实现(Construir)

### 步骤 1: For sector customization NIAH

参见 `code/main.py`, estrutura básica é a seguinte:

```python
def build_haystack(filler_text, needle, depth_ratio, total_tokens):
    if not (0.0 <= depth_ratio <= 1.0):
        raise ValueError(f"depth_ratio must be in [0, 1], got {depth_ratio}")
    if total_tokens <= 0:
        raise ValueError(f"total_tokens must be positive, got {total_tokens}")

    filler_tokens = tokenize(filler_text)
    needle_tokens = tokenize(needle)
    if not filler_tokens:
        raise ValueError("filler_text produced no tokens")

    # Repeat filler until long enough to fill the haystack body.
    body_len = max(total_tokens - len(needle_tokens), 0)
    while len(filler_tokens) < body_len:
        filler_tokens = filler_tokens + filler_tokens
    filler_tokens = filler_tokens[:body_len]

    insert_at = min(int(body_len * depth_ratio), body_len)
    haystack = filler_tokens[:insert_at] + needle_tokens + filler_tokens[insert_at:]
    return " ".join(haystack)


def score_niah(model, haystack, question, expected):
    answer = model.complete(f"Context: {haystack}\nQ: {question}\nA:", max_tokens=50)
    return 1 if expected.lower() in answer.lower() else 0
```

                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                             `depth_ratio`∈ {0, 0,25, 0,5, 0,75, 1,0} × `total_tokens`∈ {1k, 4k, 16k, 64k}, desenhar calor força, é o objetivo do modelo NIAH  avaliação卡──

### 步骤 2:多针变体(Multi-Aiguia)

```python
def build_multi_needle(filler, needles, total_tokens):
    depths = [0.1, 0.4, 0.7]
    chunks = [filler[:int(total_tokens * 0.1)]]
    for depth, needle in zip(depths, needles):
        chunks.append(needle)
        next_chunk = filler[int(total_tokens * depth): int(total_tokens * (depth + 0.3))]
        chunks.append(next_chunk)
    return " ".join(chunks)
```

三魔法词是什么这样的问题要求找全三──单针成功并不能预测多针成功──

### 步骤 3:多跳变量追踪(RULER 风格)

```python
haystack = """X1 = 42. ... (filler) ... X2 = X1 + 10. ... (filler) ... X3 = X2 * 2."""
question = "What is X3?"
```

答案需要串联三个赋值步骤──前沿模型在128k时,这里准确率常下降到5070%──

### Passo 4: em sua tecnologia                                                                                                                                                                                                                                                            

```python
from datasets import load_dataset
longbench = load_dataset("THUDM/LongBench-v2")

def eval_model_on_longbench(model, subset="single-doc-qa"):
    tasks = [x for x in longbench["test"] if x["task"] == subset]
    correct = 0
    for x in tasks:
        answer = model.complete(x["context"] + "\n\nQ: " + x["question"], max_tokens=20)
        if normalize(answer) == normalize(x["answer"]):
            correct += 1
    return correct / len(tasks)
```

报告逐类准确率──汇总分数会掩盖很大的任务级差异──

## - Não.

- **仅 NIAH 评估。**Em 1M 词元通过NIAH,无法说明多跳能力──始终运行 RULER 或自定义多跳测──
- **深度采样不充分。**许多实现只测试 depth=0.5──应测试 depth=0、0.25、0.5、0.75、1.0,因为中间迷失(Lost in the Middle)确实存在──
- **与填充文本的词汇重叠。**目標事實與填寫文本共享關鍵詞時,检索变得简单──使用 NoLiMa 风格的无重叠目标事實──
- **忽略延迟。**1M 词元提示的预填充(Pre-fill) necessita de 30120 秒──除准确率,还要测量首词元延迟(Time-to-First-Token)──
- **供应商自报分数。**OpenAI, Google, Antropic, publicam seus próprios números.

## 实际应用(Use It)

Tecnologia de 2026:

| 场景 | 基准 |
|-----------|-----------|
| 快速合理性检查 | 自定义 NIAH，3 个深度 × 3 个长度 |
| 生产模型选择 | 目标长度上的 RULER（13 项任务） |
| 真实问答质量 | LongBench v2 单文档问答子集 |
| 多跳推理 | BABILong 或自定义变量追踪 |
| 对话 | 目标长度上的 MRCR 8 针 |
| 模型升级回归 | 固定内部 NIAH + RULER 测试工具，每个新模型都运行 |

Experiência de produção: antes de completar a NIAH na duração prevista, não tenha confiança na janela seguinte:

## 交付成果(Enviá-lo)

保存为 `outputs/skill-long-context-eval.md`- Não .

```markdown
---
name: long-context-eval
description: 为给定模型和用例设计长上下文评估组合。
version: 1.0.0
phase: 5
lesson: 28
tags: [nlp, long-context, evaluation]
---

给定目标模型、目标上下文长度和用例，输出：

1. 测试（Tests）。NIAH 深度 × 长度网格、RULER 多跳、自定义领域任务。
2. 采样（Sampling）。每个长度都测试深度 0、0.25、0.5、0.75、1.0。
3. 指标（Metrics）。检索通过率、推理通过率、首词元延迟、每次查询成本。
4. 截止点（Cutoff）。有效检索长度（90% 通过）和有效推理长度（70% 通过），两者都报告。
5. 回归（Regression）。固定测试工具，每次模型升级重跑，展示差值。

拒绝仅凭模型卡信任上下文窗口。对任何多跳工作负载拒绝仅做 NIAH 评估。拒绝把供应商自报的长上下文分数当作独立证据。
```

## 练习(Exercícios)

1. **简单。**构建 3 个深度(0.25、0.5、0.75) × 3 个长度(1k、4k、16k) de NIAH, em qualquer modelo de execução, será através da taxa de desenho para 3×3 热力图;;
2. **中等。**加入 3 针变体, medir cada longitudina abaixo para encontrar a performance de todas as 3 针, comparar com a taxa de passagem de uma única agulha de igual longitudina.
3. **困难。**Construir contém 3 跳、X1 → X2 → X3 de tarefa de rastreamento de variação, embutida em 64k 填充文本── em três modelos da frente, relatar a duração de cada modelo.

## 关键术语(Condimentos-chave)

| 术语 | 常见说法 | 实际含义 |
|------|-----------------|-----------------------|
| NIAH | 大海捞针（Needle in a Haystack） | 在填充文本植入事实，让模型检索它。 |
| RULER | 强化版 NIAH | 检索、多跳、聚合、问答四类共 13 种任务。 |
| 有效上下文（Effective Context） | 实际容量 | 准确率仍高于阈值时的长度。 |
| 中间迷失（Lost in the Middle） | 深度偏差 | 模型对长输入中部内容关注不足。 |
| 多针（Multi-Needle） | 同时处理多个事实 | 植入多个目标，测试注意力分配，而不只是检索。 |
| MRCR | 多轮共指消解 | 8、24 或 100 针共指，揭示注意力饱和。 |
| NoLiMa | 非词汇针（Non-Lexical Needle） | 目标与查询没有字面词元重叠，需要推理。 |

## 延伸阅读(Ler mais)

- [Kamradt（2023）：大海捞针分析（Needle in a Haystack Analysis）](https://github.com/gkamradt/LLMTest_NeedleInAHaystack):原始 NIAH 仓库。
- [Hsieh 等（2024）：RULER：长上下文语言模型的真实上下文有多大？（What's the Real Context Size of Your Long-Context LMs?）](https://arxiv.org/abs/2404.06654)O que é que é o que é?
- [Bai 等（2024）：LongBench v2](https://arxiv.org/abs/2412.15204)A avaliação foi feita em um comunicado de imprensa.
- [Modarressi 等（2024）：NoLiMa：非词汇针（Non-Lexical Needles）](https://arxiv.org/abs/2404.06666)É mais difícil de conseguir.
- [Kuratov 等（2024）：BABILong](https://arxiv.org/abs/2406.10149)A minha opinião é que o que é que eu quero dizer.
- [Liu 等（2024）：中间迷失：语言模型如何使用长上下文（Lost in the Middle: How Language Models Use Long Contexts）](https://arxiv.org/abs/2307.03172)A diferença de profundidade
