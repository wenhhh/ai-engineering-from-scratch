# 词嵌入:从零实现 Word2Vec(Word Embeddings  Word2Vec do Scratch)

> Conhecer uma palavra, ver com quem é associada. Usando essa ideia, a formação de uma rede de níveis baixos, a geometria surge.

**Type:** Build
**Languages:** Python
**Prerequisites:** 阶段 5 · 02（词袋与 TF-IDF，BoW + TF-IDF），阶段 3 · 03（从零实现反向传播，Backpropagation from Scratch）
**Time:** ~75 分钟

## 问题(O problema)

TF-IDF                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                          `dog`和 `puppy`É uma palavra diferente, mas não sei o que significa.`dog`A classificação do treinamento não pode ser generalizada para sobre`puppy`O que é que é o problema? O que é que é o problema?

Você precisa de um símbolo, para fazer`dog`Com`puppy`Em espaço, aproximar-se-á, fazer`king - man + woman`- Está bem .`queen`附近, fazer `dog`O modelo de treinamento superior não pode gastar mais em relação ao custo.`puppy`迁移部分信号──

Word2Vec nos deu um espaço como: duas redes neuronais, um treino de tamanho de milhões de palavras, publicado em 2013.

## 概念(O conceito)

**分布假说（Distributional hypothesis）**(Primeiro, 1957):  Conhecer uma palavra, para vê-la com quem está associada.

O Word2Vec tem duas formas, todos usam essa ideia.

- **跳字模型（Skip-gram）。**给定中心词,预测周围的词──窗口大小为2 时,`cat -> (the, sat, on)`- Não.
- **连续词袋（Continuous bag of words，CBOW）。**给定周围的词,预测中心词──`(the, sat, on) -> cat`- Não.

跳字模型训练较慢,但处理稀有词更好,因此成为默认选择──

网络只有一个隐藏层(Hidden layer),没有非线性──输入是词表上的独热向量(One-hot vector),输出是词表上的软max──训练后丢弃输出层,隐藏层权重就是嵌入(Embedding)──

```
one-hot(center) ── W ──▶ 隐藏层 hidden (d-dim) ── W' ──▶ softmax(vocab)
                          ^
                          这里就是嵌入（embedding）
```

                                                                                                                                                                                                                                                              **负采样（Negative sampling）**Para traduzir em tarefas de segunda classe, prevê se o termo acima aparece no centro da palavra.

```figure
word-vector-arithmetic
```

## 动手实现(Construir)

### 步骤 1: de语料库生成训练词对(Training pairs de um corpo)

```python
def skipgram_pairs(docs, window=2):
    pairs = []
    for doc in docs:
        for i, center in enumerate(doc):
            for j in range(max(0, i - window), min(len(doc), i + window + 1)):
                if i == j:
                    continue
                pairs.append((center, doc[j]))
    return pairs
```

```python
>>> skipgram_pairs([["the", "cat", "sat", "on", "mat"]], window=2)
[('the', 'cat'), ('the', 'sat'),
 ('cat', 'the'), ('cat', 'sat'), ('cat', 'on'),
 ('sat', 'the'), ('sat', 'cat'), ('sat', 'on'), ('sat', 'mat'),
 ...]
```

窗口内每个(中心词,上下文词)词对都是一个正正训练样本──

### 步骤 2:嵌入表(Tables de inserção)

Utilize duas matrizes:`W`é o centro de palavras embutidas, é o último reservado;`W'`É o que eu faço.`W`取平均──

```python
import numpy as np


def init_embeddings(vocab_size, dim, seed=0):
    rng = np.random.default_rng(seed)
    W = rng.normal(0, 0.1, size=(vocab_size, dim))
    W_prime = rng.normal(0, 0.1, size=(vocab_size, dim))
    return W, W_prime
```

Usar um pequeno valor inicial. 10k 词表, 100 维是实际可用规模; ensino, 50 词 × 16 维就足观察几何结构.

### 步骤 3:负采样目标 (objectivo negativo de amostragem)

Para cada um dos casos`(center, context)`, de " palavra " à " palavra "`k`个词作为负例──训练模型,使点积 `W[center] · W'[context]`Em casos positivos mais altos, em casos negativos mais baixos.

```python
def sigmoid(x):
    return 1.0 / (1.0 + np.exp(-np.clip(x, -20, 20)))


def train_pair(W, W_prime, center_idx, context_idx, negative_indices, lr):
    v_c = W[center_idx]
    u_pos = W_prime[context_idx]
    u_negs = W_prime[negative_indices]

    pos_score = sigmoid(v_c @ u_pos)
    neg_scores = sigmoid(u_negs @ v_c)

    grad_center = (pos_score - 1) * u_pos
    for i, u in enumerate(u_negs):
        grad_center += neg_scores[i] * u

    W[context_idx] = W[context_idx]
    W_prime[context_idx] -= lr * (pos_score - 1) * v_c
    for i, neg_idx in enumerate(negative_indices):
        W_prime[neg_idx] -= lr * neg_scores[i] * v_c
    W[center_idx] -= lr * grad_center
```

关键公式是:正例词对的逻辑损失; 后数 后数 后数 后数 后数 后数 后数 后数 后数 后数 后数 后数 后数 后数 后数 后数 后数 后数 后数 后数 后数 后数 后数 后数 后数 后数 后数 后数 后数 后数 后数 后数 后数 后数 后数 后数 后数 后数 后数 后数 后数 后数 后数 后数 后数 后数 后数 后数 后数 后数 后数 后数 后数 后数 后数 后数 后数 后数 后数 后数 后数 后数 后数 后数 后数  后数                                                                                                                  

### 步骤 4: train on a toy corpus (trenagem em um corpo de brinquedo)

```python
def train(docs, dim=16, window=2, k_neg=5, epochs=100, lr=0.05, seed=0):
    vocab = build_vocab(docs)
    vocab_size = len(vocab)
    rng = np.random.default_rng(seed)
    W, W_prime = init_embeddings(vocab_size, dim, seed=seed)
    pairs = skipgram_pairs(docs, window=window)

    for epoch in range(epochs):
        rng.shuffle(pairs)
        for center, context in pairs:
            c_idx = vocab[center]
            ctx_idx = vocab[context]
            negs = rng.integers(0, vocab_size, size=k_neg)
            negs = [n for n in negs if n != ctx_idx and n != c_idx]
            train_pair(W, W_prime, c_idx, ctx_idx, negs, lr)
    return vocab, W
```

Em grandes bibliotecas de linguagem, após treinar o suficiente, as palavras compartilhadas abaixo terão um similar centro de palavras embutidas. No linguagem de brinquedos, esse efeito não é evidente; em bilhões de palavras, é muito evidente.

### 步骤 5: Klassebi技巧 (O truque de analogia)

```python
def nearest(vocab, W, target_vec, topk=5, exclude=None):
    exclude = exclude or set()
    inv_vocab = {i: w for w, i in vocab.items()}
    norms = np.linalg.norm(W, axis=1, keepdims=True) + 1e-9
    W_norm = W / norms
    target = target_vec / (np.linalg.norm(target_vec) + 1e-9)
    sims = W_norm @ target
    order = np.argsort(-sims)
    out = []
    for i in order:
        if i in exclude:
            continue
        out.append((inv_vocab[i], float(sims[i])))
        if len(out) == topk:
            break
    return out


def analogy(vocab, W, a, b, c, topk=5):
    v = W[vocab[b]] - W[vocab[a]] + W[vocab[c]]
    return nearest(vocab, W, v, topk=topk, exclude={vocab[a], vocab[b], vocab[c]})
```

Em pré-treinamento de 300d Google Notícias

```python
>>> analogy(vocab, W, "man", "king", "woman")
[('queen', 0.71), ('monarch', 0.62), ('princess', 0.59), ...]
```

`king - man + woman = queen`Não é porque o modelo sabe o que é a casa, mas porque a velocidade é muito alta.`(king - man)`Capturou as propriedades de uma casa de rei, adicionando.`woman`Na região próxima da casa de casamento.

## 实际应用(Use It)

Desde zero redação Word2Vec é para ensinar; produzir PNL utiliza`gensim`- Não.

```python
from gensim.models import Word2Vec

sentences = [
    ["the", "cat", "sat", "on", "the", "mat"],
    ["the", "dog", "ran", "across", "the", "room"],
]

model = Word2Vec(
    sentences,
    vector_size=100,
    window=5,
    min_count=1,
    sg=1,
    negative=5,
    workers=4,
    epochs=30,
)

print(model.wv["cat"])
print(model.wv.most_similar("cat", topn=3))
```

 Na prática, você quase não se treina Word2Vec, mas descarregue o seu próprio treinamento.

- **GloVe**Stanford  proposta de comun现矩阵分解(Co-ocorrência-matrix factorization) método, fornecer 50d、100d、200d、300d 检查点,通用覆盖较好──第 04 课专门介绍 GloVe──
- **fastText**O Facebook para a expansão de Word2Vec, para caracteres n 元组(Caractere n-gram) gerar embutidos, através de um conjunto de palavras processadas
- **Google News 上的预训练 Word2Vec**3:00d,3M 词表, publicado em 2013 年, até hoje ainda há alguém baixando todos os dias.

### 2026 anos Word2Vec  ainda vence sair de cena ((quando Word2Vec ainda vence em 2026)

- O estudo de um estudo de um estudo de um estudo de um estudo de um estudo de um estudo de um estudo de um estudo de um estudo de um estudo de um estudo de um estudo de um estudo de um estudo de um estudo de um estudo de um estudo de um estudo de um estudo de um estudo de um estudo de um estudo de um estudo de um estudo de um estudo de um estudo de um estudo de um estudo de um estudo de um estudo de um estudo de um estudo de um estudo de um estudo de um estudo de um estudo de um estudo de um estudo de um estudo de um estudo de um estudo de um estudo de um estudo de um estudo de um estudo de um estudo de um estudo de um estudo de um estudo de um estudo de um estudo de um estudo de um estudo de um estudo de um estudo de um estudo de um estudo de um estudo de um estudo de um estudo de um estudo de um estudo de um estudo de um estudo de um estudo de um estudo de um estudo de um estudo de um estudo de um estudo de um estudo de um estudo de um estudo de um estudo de um estudo de um estudo de um estudo de um estudo de um estudo de um estudo de um estudo de um estudo de um estudo de um estudo de um estudo de um estudo de um estudo de um estudo de um estudo de um estudo de um estudo de um estudo de um estudo de um estudo de um estudo de um estudo de um estudo de um estudo de um estudo de um estudo de um estudo de um estudo de um estudo de um estudo de um estudo de um estudo de um estudo de um estudo de um estudo de um estudo de um estudo de um estudo de um estudo de um estudo de um estudo de um estudo de um estudo de um estudo de um estudo de um estudo de um estudo de um estudo de um estudo de um estudo de um estudo de um estudo de um estudo de um estudo de um estudo de um estudo de um estudo de um estudo de um estudo de um estudo de um estudo de um estudo de um estudo de um estudo de um estudo de um estudo de um estudo de um estudo de um estudo de um estudo de um estudo de um estudo de um estudo de um estudo de um estudo de um estudo de um estudo de um estudo de um estudo de um estudo de um estudo de um estudo de um estudo sobre o assunto sobre o assunto sobre o assunto sobre o assunto sobre o assunto.
- 类比式特征工程 (Engenharia de características em estilo analógico)`gender_vector = mean(man - woman pairs)`                                                                                                                                                                                                                                                              
- 可解释性(Interpretability) ――100d 足足足小, pode ser usado para análise de componentes principais (PCA) ou t-SNE 绘图,
- Qualquer coisa que seja necessário em qualquer dispositivo sem GPU para funcionar em um cenário de pensamento.

### O Word2Vec é um sistema de controle de dados que é usado para controlar a sua função.

Uma palavra muito boa (polissemia) é um obstáculo.`bank`Só um único volume,`river bank`和 `financial bank`Com o seu uso.`table`O arquivo eletrônico e o arquivo também compartilham um eixo.

上下文嵌入(Contextual Embedding), incluindo ELMo、BERT bem como vários transformadores posteriores, resolveu este problema através de cada surgimento de diferentes direções de geração de palavras em torno de eles.

另一个失效点是词表外 (out-of-vocabulary,OOV) 问题──如果训练数据没有 `Zoomer-approved`,Word2Vec 就从未见过它,也没有回归办法──快速文字 用子词组合解决这个问题 (第4 课) ‖

## 交付成果(Enviá-lo)

保存为 `outputs/skill-embedding-probe.md`- Não .

```markdown
---
name: embedding-probe
description: 检查 word2vec 模型，执行类比（Analogy）、查找邻居并诊断质量。
version: 1.0.0
phase: 5
lesson: 03
tags: [nlp, embeddings, debugging]
---

你探查训练好的词嵌入，验证它们能否正常工作。给定 `gensim.models.KeyedVectors` 对象和词表，执行：

1. 三项经典类比测试：`king : man :: queen : woman`、`paris : france :: tokyo : japan`、`walking : walked :: swimming : ?`。报告排名第 1 的结果及其余弦值。
2. 对用户提供的领域专用词执行五项最近邻（Nearest-neighbor）测试，打印前 5 个邻居及其余弦值。
3. 一项对称性检查：在浮点精度范围内满足 `similarity(a, b) == similarity(b, a)`。
4. 一项退化检查：若任意嵌入的范数（Norm）低于 0.01 或高于 100，说明模型有训练缺陷，应标记出来。

拒绝仅凭类比准确率就判定模型良好。类比基准可以被针对性优化，且不能迁移到下游任务。建议结合内在评估（Intrinsic evaluation）与下游评估（Downstream evaluation）。
```

## 练习(Exercícios)

1. **简单。**Em micro tipo de linguagem ([[20 sentenças sobre gatos e cães]])`nearest(vocab, W, W[vocab["cat"]])`返回的前 3 名中包含 `dog`• aumentar o número de rotas de treinamento ou o número de rotas de treinamento;
2. **中等。**添加高频词下采样(Sub-sampling): frequência alta em `10^-5`A probabilidade de um termo ser abandonado em relação ao outro é medida em relação à similaridade de um raro termo.
3. **困难。**Em 20 grupos de notícias 语料库上训练模型, calcular dois axis de diferença:`he - she`和 `doctor - nurse`

## 关键术语(Condimentos-chave)

| 术语 | 常见说法 | 实际含义 |
|------|-----------------|-----------------------|
| 词嵌入（Word embedding） | 用向量表示词 | 从上下文学习的稠密低维表示，通常为 100-300 维。 |
| 跳字模型（Skip-gram） | Word2Vec 技巧 | 根据中心词预测上下文词，比 CBOW 慢，但更适合稀有词。 |
| 负采样（Negative sampling） | 训练捷径 | 用针对 `k` 个随机词的二分类替代整个词表上的 softmax。 |
| 静态嵌入（Static embedding） | 每个词一个向量 | 无论上下文如何都使用同一个向量，无法处理一词多义。 |
| 上下文嵌入（Contextual embedding） | 对上下文敏感的向量 | 根据周围的词，为每次出现生成不同向量；Transformer 生成的就是这种表示。 |
| 词表外（OOV） | 不在词表中 | 训练中未见过的词，Word2Vec 无法为其生成向量。 |

## 延伸阅读(Ler mais)

- [Mikolov 等（2013）：词与短语的分布式表示及其组合性（Distributed Representations of Words and Phrases and their Compositionality）](https://arxiv.org/abs/1310.4546)O artigo foi publicado em 17 de janeiro de 2015.
- [Rong, X.（2014）：word2vec 参数学习详解（word2vec Parameter Learning Explained）](https://arxiv.org/abs/1411.2738)Se o conteúdo matemático do artigo original é difícil de ler, aqui fornece a orientação mais clara.
- [gensim Word2Vec 教程](https://radimrehurek.com/gensim/models/word2vec.html)A formação de produção é eficaz.
