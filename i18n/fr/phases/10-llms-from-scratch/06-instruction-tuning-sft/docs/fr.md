# Il est également possible de modifier le code de l'application.

> Le modèle de base ne prédit que le suivant, il ne suit pas les instructions, répond à la question ou refuse les requêtes nuisibles, il ne suit pas les instructions, il ne répond pas aux requêtes nuisibles, il ne suit pas les instructions, il ne répond pas aux requêtes nuisibles, il ne suit pas les instructions, il ne répond pas aux requêtes nuisibles, il ne suit pas les instructions, il ne répond pas aux requêtes nuisibles, il ne suit pas les instructions, il ne répond pas aux requêtes nuisibles, il ne suit pas les instructions, il ne répond pas aux requêtes nuisibles, il ne répond pas aux requêtes nuisibles, il ne répond pas aux requêtes nuisibles, il ne répond pas aux requêtes, il ne répond pas aux requêtes, il ne répond pas aux requêtes, il ne répond pas aux requêtes, il ne répond pas aux requêtes, il ne répond pas aux requêtes, il ne répond pas aux requêtes, il ne répond pas aux requêtes, il ne répond pas aux requêtes, il ne répond pas aux requêtes, il ne répond pas aux requêtes, il ne répond pas aux requêtes, il ne répond à des requêtes, il ne répond à des requêtes, il ne réponds, il ne réponds, il ne réponds, il ne répond pas de la demande, il ne répond pas de la demande, il ne répond pas de la demande, il ne répond pas de la demande, il ne répond pas de la demande.

**Type:** Build
**Languages:** Python (with numpy)
**Prerequisites:** 阶段 10，第 04 课（预训练迷你 GPT）
**Time:** ~90 分钟

## Objectifs d'apprentissage)

- 实现监督微调(SFT), faire du modèle de base de langue un assistant à l'instruction
- Utilisation de données de formation de formatage du système, utilisateur, rôle d'assistant, et évitement de perte de la parole non-assistant
- explication pourquoi il faut SFT: base modèle juste pour continuer à écrire le texte, pas répondre aux questions
- Comparer les réponses du modèle de base et du modèle de micro-régulation sur le ensemble de instructions laissées, évaluer la qualité de la SFT

## 问题(Le problème)

第 04 课训练的模型能根据序列预测 下一个词元──输入 "L'architecture du transformateur",它可能续写"a révolutionné le traitement du langage naturel. "──

现在输入 "Qu'est-ce que la capitale de la France?"──基础模型不会回答"Paris.",而是继续这个模式──它可能输出 "Qu'est-ce que la capitale de l'Allemagne? Quelle est la capitale de l'Espagne?",因为它从包含问题列表的文档中学习过;也可能输出 "est une question que beaucoup de gens se posent",因为这是合理的下一词元续写──模型没有*回答*的概念,只懂*续写*──

C'est la différence entre le modèle de base GPT-3 publié en juin 2020 et le ChatGPT publié en novembre 2022 avec des instructions de modification. La structure est la même, la formation préliminaire est la même; la différence est de 20 000 à 100 000 pour les instructions et réponses écrites à l'esprit, le modèle est conforme au modèle de dialogue.

Stanford Alpaca  prouver ne nécessite pas de milliards d'exemplaires.$600。得到的聊天机器人能遵循指令、回答问题、进行对话。虽不如 ChatGPT，但只花 $600 heures d'entraînement sont si rapprochées, étonnamment.

Le premier SFT 阶段 de Meta utilise seulement environ 27 000 exemples de haute qualité. Le plus important est le nombre de succès de qualité: 27 000 exemples de notes écrites par des annonceurs expérimentés, supérieurs à 100 000 exemples de bruit tirés de l'Internet.

## 概念(Le concept)

### SFT 实际做了什么 (ce que le SFT fait réellement)

监督微调延续预训练的相同训练循环:前向传播、计算损失、反向传播、更新权重,但改用不同类型的数据──不再训练原始文本,而是训练结构化对话:

```json
{
  "system": "You are a helpful assistant.",
  "user": "What is the capital of France?",
  "assistant": "The capital of France is Paris."
}
```

模型 déjà sait que Paris est la capitale de la France, c'est ce que Wikipedia, les manuels et les pages de formation préapprennent à apprendre.

On peut ainsi comprendre: pré-trainage à la connaissance du modèle, SFT enseigner à la façon dont le modèle réagit.

### Numéro de données

Les industries utilisent principalement trois formes:

**Alpaca 格式（Alpaca Format）**,Stanford, 2023:

```json
{
  "instruction": "Summarize the following article in 3 sentences.",
  "input": "The European Central Bank raised interest rates...",
  "output": "The ECB increased rates by 25 basis points..."
}
```

Ce format est simple et largement utilisé.`input`Stanford a publié 52 000 exemplaires de ce format, réalisés par GPT-3.5, coûtant 600 $, a ouvert la vague de commandes à faible intensité.

**ShareGPT 格式（ShareGPT Format）**,社区, 2023, année:

```json
{
  "conversations": [
    {"from": "system", "value": "You are a helpful assistant."},
    {"from": "human", "value": "What causes tides?"},
    {"from": "gpt", "value": "Tides are caused by the gravitational pull of the Moon..."},
    {"from": "human", "value": "How often do they occur?"},
    {"from": "gpt", "value": "Most coastal areas experience two high tides and two low tides per day..."}
  ]
}
```

支持多轮对话(Multi-turn conversation) ―― Selon la pratique, "de" 字段使用 "human" 和 "gpt",与实际模型无关──Vicuna 在 70,000 段 ShareGPT 对话上训练,这些对话来自用户分享的ChatGPT 记录──

**ChatML 格式（ChatML Format）**,OpenAI, à plusieurs types de modèles open source:

```
<|im_start|>system
You are a helpful assistant.<|im_end|>
<|im_start|>user
What is the capital of France?<|im_end|>
<|im_start|>assistant
The capital of France is Paris.<|im_end|>
```

Utilisation de mots spéciaux`<|im_start|>`- Je suis là.`<|im_end|>`Pour les autres, les mots sont utilisés dans le chat.

Les trois formes sont en train de faire la même chose: dire au modèle c'est l'ordre, c'est la réponse, apprendre ce modèle。

### Pourquoi ça marche ?

模型 a passé une formation préalable à maîtriser le langage, a regardé des milliards de questions, a répondu à des milliards de questions, a reçu des instructions, a obtenu des résultats, a reçu des exemples de conversations entre personnes.

SFT va concentrer ses capacités potentielles. Le modèle ne doit pas revenir de la question à la question à la question à la question à la question à la question à la question à la question à la question à la question à la question à la question à la question à la question à la question à la question à la question à la question à la question à la question à la question à la question à la question à la question à la question à la question à la question à la question à la question à la question à la question à la question à la question à la question à la question à la question à la question à la question à la question à la question à la question à la question à la question à la question à la question à la question à la suite de la rédaction du document, mais à la suite de quelques milliers d'exemples, le modèle devient un modèle à la recherche de l'aide à la réponse à la recherche de l'aide à la réponse à la réponse à la demande.

Donc 27 000 exemples suffisent. Vous n'enseignez pas l'anglais, vous n'enseignez pas non plus le savoir du monde, mais vous enseignez simplement un simple comportement:

### La perte masquée

C'est le plus important des détails techniques de la SFT, mais la plupart des cours vont passer.

预训练在每词元上计算损失,让模型预测序列中每个下一词元──SFT 只有在*回答*词元上计算损失──指令词元提供上下文,但模型预测它们不准确时不会受到罚──

Pourquoi ? Parce que tu ne veux pas du modèle apprendre à générer des instructions, mais du modèle apprendre à réagir. Si on calcule les pertes de la valeur des instructions, on peut dire que c'est la même chose que de faire une prédiction de modèle: "Qu'est-ce que la capitale de la France ?"

实际实现中创建损失掩码(Loss mask): répondre à 1 mot, instruire à 0

```
词元：    [SYS] You are helpful [USER] What is the capital? [ASST] Paris is the capital [EOS]
损失掩码：   0    0    0     0      0     0   0  0     0       1     1    1   1     1      1
```

- Je ne sais pas .`[ASST]`Le modèle voit le dialogue complet, car il a besoin d'une instruction pour générer une réponse correcte; mais le pouvoir d'actualisation ne dépend que de la réponse prévue.

### 训练超参数(Expérience des hyperparametres)

Les superparametres de la SFT sont très différents de ceux de la formation préalable.

| 参数 | 预训练（Llama 2 7B） | SFT（Llama 2 Chat） |
|-----------|---------------------------|---------------------|
| 学习率 | 3e-4，峰值 | 2e-5 |
| 训练轮数（Epochs） | 1，数据遍历一次 | 2 |
| 批大小 | 4M 词元 | 64 个样例 |
| 预热步数 | 2,000 | 0-100 |
| 权重衰减 | 0.1 | 0.0-0.1 |
| 数据规模 | 2T 词元 | 27,000 个样例 |

Le taux d'apprentissage de la SFT est inférieur à 15 fois, c'est important. Le taux d'apprentissage de la SFT est trop élevé pour détruire les connaissances de formation préalable, le modèle est trop faible pour être adapté à un petit groupe de données de formation.

两轮意味着每训练样例看两次――小数据集上超过3轮会导致记忆,模型开始逐字复现训练样例,而不是泛化――

### 灾难性遗忘 (oubli catastrophique)

微调可能破坏通用能力── entraîner sur les données en suivant les instructions trop longtemps, le modèle perdra la capacité d'écrire du code、 de faire des mathématiques、 de créer du texte── il sera très bon à entraîner les données dans un format spécifique, mais pas bien à d'autres choses──

Trois mesures de réparation:

1. **低学习率。**1e-5 à 5e-5,.. ..actualiser plus petit, ... ..parce que les entraînements préliminaires sont moins nombreux.

2. **短训练。**1 à 3 rounds.

3. **混入预训练数据。**Llama 2 Chat va réduire la quantité de données pré-entraînement originales, environ 2-5%, mêler à des données SFT, faire suivre les instructions de modèle de formation lorsque le nouveau comportement, également se souvenir de la capacité générale.

### 实际数字(Nombre réel)

Dans le seul NVIDIA A100 80GB, avec 10 000 instructions de haute qualité, il faut environ 1 heure pour calculer comme suit:

- 10 000 个样例 x moyenne 512 词元 = 5,12M 词元
- 2 roues = 总计 10.24M 词元
- A100 微调 7B 模型的吞吐量: par seconde environ 3000 词元
- 10,24M / 3000 = ~ 3,400 secondes = ~ 57 minutes, c'est environ 57 minutes

Pour notre 4 niveaux 128 维迷你 GPT, l'entraînement est presque instantanément terminé ⋅ l'accent est mis sur le mécanisme de compréhension, et non sur la taille ⋅

```mermaid
graph TD
    subgraph SFT["监督微调流水线"]
        direction TB
        D["指令数据集\n(10K-100K 个样例)"] --> F["格式化为\n（指令，回答）对"]
        F --> T["分词时使用\n聊天模板"]
        T --> M["创建损失掩码\n（回答为 1，指令为 0）"]
        M --> FW["前向传播\n（完整序列）"]
        FW --> L["计算掩码损失\n（仅回答词元）"]
        L --> BW["反向传播"]
        BW --> U["更新权重\n(lr=2e-5, 1-3 轮)"]
    end

    subgraph Base["基础模型\n（已预训练）"]
        B1["掌握语言"]
        B2["掌握事实"]
        B3["不具备对话模式"]
    end

    subgraph Chat["聊天模型\n（SFT 之后）"]
        C1["掌握语言"]
        C2["掌握事实"]
        C3["遵循指令"]
    end

    Base --> SFT --> Chat

    style D fill:#1a1a2e,stroke:#e94560,color:#fff
    style L fill:#1a1a2e,stroke:#e94560,color:#fff
    style B3 fill:#1a1a2e,stroke:#e94560,color:#fff
    style C3 fill:#1a1a2e,stroke:#51cf66,color:#fff
```

```figure
loss-masking
```

## 动手实现(Cachez-le)

### 步骤 1: instruction données

创建合成指令数据集──生产中,Scale AI、Anthropic等公司雇佣人工标注员编写这些内容──这里以程序方式构建,演示形式──

```python
import numpy as np

INSTRUCTION_DATA = [
    {
        "instruction": "What is the capital of France?",
        "response": "The capital of France is Paris."
    },
    {
        "instruction": "Explain gravity in one sentence.",
        "response": "Gravity is the force that attracts objects with mass toward each other."
    },
    {
        "instruction": "Write a haiku about the ocean.",
        "response": "Waves crash on the shore, salt and foam beneath the sun, endless blue expanse."
    },
    {
        "instruction": "What is 15 multiplied by 7?",
        "response": "15 multiplied by 7 is 105."
    },
    {
        "instruction": "Name three programming languages.",
        "response": "Three programming languages are Python, Rust, and TypeScript."
    },
    {
        "instruction": "Summarize photosynthesis.",
        "response": "Photosynthesis converts sunlight, water, and carbon dioxide into glucose and oxygen."
    },
    {
        "instruction": "What year did World War II end?",
        "response": "World War II ended in 1945."
    },
    {
        "instruction": "Define machine learning.",
        "response": "Machine learning is a field where algorithms learn patterns from data to make predictions."
    },
]
```

8 个例很少,Stanford Alpaca Utilise 52,000 个──但不论8个还是52,000个,机制一样:分词、掩码、仅计算答损失──

### 步骤 2: utiliser le mot de passe

Pour les instructions et les réponses à la transformation en caractères spéciaux, la séquence de mots est marquée par un caractère spécial.

```python
SPECIAL_TOKENS = {
    "INST_START": 253,
    "INST_END": 254,
    "RESP_START": 255,
}


def tokenize_instruction_pair(instruction, response, vocab_size=256):
    inst_tokens = list(instruction.encode("utf-8"))
    resp_tokens = list(response.encode("utf-8"))

    inst_tokens = [min(t, vocab_size - 4) for t in inst_tokens]
    resp_tokens = [min(t, vocab_size - 4) for t in resp_tokens]

    tokens = (
        [SPECIAL_TOKENS["INST_START"]]
        + inst_tokens
        + [SPECIAL_TOKENS["INST_END"]]
        + [SPECIAL_TOKENS["RESP_START"]]
        + resp_tokens
    )

    return tokens


def create_loss_mask(tokens):
    mask = np.zeros(len(tokens), dtype=np.float32)
    in_response = False

    for i, token in enumerate(tokens):
        if token == SPECIAL_TOKENS["RESP_START"]:
            in_response = True
            continue
        if in_response:
            mask[i] = 1.0

    return mask
```

Les défauts de l'ordre sont entièrement 0, les défauts de l'ordre sont entièrement 1.`RESP_START`Il est un "0, parce que c'est un "divisionnaire", il n'appartient pas au contenu de la réponse.

### 步骤 3: masquer码交叉损失(Étapes 3: Perte masquée de l'entropie croisée)

标准交叉乘以损失掩码, seulement répondre à la contribution gradiente

```python
def masked_cross_entropy_loss(logits, targets, loss_mask):
    batch, seq_len, vocab_size = logits.shape
    logits_flat = logits.reshape(-1, vocab_size)
    targets_flat = targets.reshape(-1)
    mask_flat = loss_mask.reshape(-1)

    max_logits = logits_flat.max(axis=-1, keepdims=True)
    log_softmax = logits_flat - max_logits - np.log(
        np.exp(logits_flat - max_logits).sum(axis=-1, keepdims=True)
    )

    per_token_loss = -log_softmax[np.arange(len(targets_flat)), targets_flat]

    masked_loss = per_token_loss * mask_flat
    num_response_tokens = mask_flat.sum()
    if num_response_tokens == 0:
        return 0.0
    loss = masked_loss.sum() / num_response_tokens

    return loss
```

- Je suis là .`num_response_tokens`- Je ne suis pas ...`seq_len`◊ Si, à l'exception de la longueur de la séquence, le long de l'ordre est rare­levé, le signal­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­

### 步骤 4: cycle de formation de la FFT

复用第4 课程的MiniGPT── entraînement cycle est presque identique à celui de la formation préliminaire, ne fait qu'augmenter la formalisation des instructions et la perte de masque──

```python
import sys
import os
sys.path.insert(0, os.path.join(os.path.dirname(__file__), "..", "..", "04-pre-training-mini-gpt", "code"))
from main import MiniGPT, LayerNorm, FeedForward, MultiHeadAttention, TransformerBlock, Embedding


def sft_train(model, dataset, num_epochs=2, lr=2e-5, seq_len=64):
    formatted_data = []
    for example in dataset:
        tokens = tokenize_instruction_pair(example["instruction"], example["response"])
        mask = create_loss_mask(tokens)
        formatted_data.append((tokens, mask))

    print(f"SFT Training: {len(formatted_data)} examples, {num_epochs} epochs, lr={lr}")
    print(f"Total tokens: {sum(len(t) for t, _ in formatted_data):,}")
    print()

    losses = []

    for epoch in range(num_epochs):
        epoch_loss = 0.0
        num_batches = 0

        indices = np.random.permutation(len(formatted_data))

        for idx in indices:
            tokens, mask = formatted_data[idx]

            if len(tokens) < 3:
                continue
            if len(tokens) > seq_len:
                tokens = tokens[:seq_len]
                mask = mask[:seq_len]

            input_ids = np.array(tokens[:-1]).reshape(1, -1)
            target_ids = np.array(tokens[1:]).reshape(1, -1)
            loss_mask = np.array(mask[1:]).reshape(1, -1)

            logits = model.forward(input_ids)
            loss = masked_cross_entropy_loss(logits, target_ids, loss_mask)

            batch_size, s_len, v_size = logits.shape
            probs = np.exp(logits - logits.max(axis=-1, keepdims=True))
            probs = probs / probs.sum(axis=-1, keepdims=True)
            dlogits = probs.copy()
            dlogits[np.arange(batch_size)[:, None], np.arange(s_len), target_ids] -= 1.0

            mask_expanded = loss_mask[:, :, np.newaxis]
            num_resp = loss_mask.sum()
            if num_resp > 0:
                dlogits = dlogits * mask_expanded / num_resp

            for block in model.blocks:
                block.ffn.W1 -= lr * np.random.randn(*block.ffn.W1.shape) * 0.01
                block.ffn.W2 -= lr * np.random.randn(*block.ffn.W2.shape) * 0.01
                block.ffn.b1 -= lr * np.random.randn(*block.ffn.b1.shape) * 0.01
                block.ffn.b2 -= lr * np.random.randn(*block.ffn.b2.shape) * 0.01

            epoch_loss += loss
            num_batches += 1
            losses.append(loss)

        avg_loss = epoch_loss / max(num_batches, 1)
        print(f"Epoch {epoch + 1}/{num_epochs} | Avg Loss: {avg_loss:.4f}")

    return model, losses
```

Le taux d'apprentissage est de 2e-5, par rapport à Llama 2 Chat, par rapport à 3e-4 小 15 倍.

### étape 5: Comparer le modèle de base avec le modèle de SFT

Le cœur de la SFT est le changement de comportement. Comparer les réponses du modèle à l'entrée de format d'instruction avec la rédaction du texte original, pour mesurer ce changement.

```python
def generate_response(model, prompt_tokens, max_new_tokens=50, temperature=0.8):
    tokens = list(prompt_tokens)
    seq_len = model.embedding.pos_embed.shape[0]

    for _ in range(max_new_tokens):
        context = np.array(tokens[-seq_len:]).reshape(1, -1)
        logits = model.forward(context)
        next_logits = logits[0, -1, :]

        next_logits = next_logits / max(temperature, 1e-8)
        probs = np.exp(next_logits - next_logits.max())
        probs = probs / probs.sum()
        probs = np.clip(probs, 1e-10, 1.0)
        probs = probs / probs.sum()

        next_token = np.random.choice(len(probs), p=probs)
        tokens.append(int(next_token))

    return tokens


def evaluate_instruction_following(model, instructions):
    print("Evaluating instruction following:")
    print("-" * 50)

    for instruction in instructions:
        tokens = (
            [SPECIAL_TOKENS["INST_START"]]
            + [min(t, 252) for t in list(instruction.encode("utf-8"))]
            + [SPECIAL_TOKENS["INST_END"]]
            + [SPECIAL_TOKENS["RESP_START"]]
        )

        output = generate_response(model, tokens, max_new_tokens=30, temperature=0.6)
        response_start = len(tokens)
        response_tokens = output[response_start:]
        response_bytes = bytes([t for t in response_tokens if t < 128])
        response_text = response_bytes.decode("utf-8", errors="replace")

        print(f"  Q: {instruction}")
        print(f"  A: {response_text[:80]}")
        print()
```

 Il n'y a que 8 exemples de micro-modèles, la réponse ne sera pas significative, ce qui est dans l'attente.

### 步骤 6: Mesurer l'oubli catastrophique

Comparer les capacités de prévision des données de SFT à la suite du modèle SFT à la suite. Si les données de SFT nuisent à la capacité générale, les pertes sur le texte original augmenteront.

```python
def measure_forgetting(model, test_text, seq_len=64):
    tokens = np.array(list(test_text.encode("utf-8")[:512]))

    total_loss = 0.0
    num_windows = 0

    for start in range(0, len(tokens) - seq_len - 1, seq_len):
        input_ids = tokens[start:start + seq_len].reshape(1, -1)
        target_ids = tokens[start + 1:start + seq_len + 1].reshape(1, -1)

        logits = model.forward(input_ids)

        batch, s_len, vocab_size = logits.shape
        logits_flat = logits.reshape(-1, vocab_size)
        targets_flat = target_ids.reshape(-1)

        max_logits = logits_flat.max(axis=-1, keepdims=True)
        log_softmax = logits_flat - max_logits - np.log(
            np.exp(logits_flat - max_logits).sum(axis=-1, keepdims=True)
        )

        loss = -log_softmax[np.arange(len(targets_flat)), targets_flat].mean()
        total_loss += loss
        num_windows += 1

    return total_loss / max(num_windows, 1)
```

En effet, les résultats de la formation sont très variés, et les résultats de la formation sont très variés.

## 实际应用(Utilisez-le)

### 完整 SFT 流水线演示(Demo du pipeline complet du SFT)

```python
if __name__ == "__main__":
    np.random.seed(42)

    test_text = """The transformer architecture processes sequences through self-attention.
Each layer applies multi-head attention followed by a feedforward network.
Residual connections and layer normalization stabilize deep networks.
The model learns to predict the next token given all previous tokens."""

    print("=" * 70)
    print("INSTRUCTION TUNING (SFT) DEMO")
    print("=" * 70)
    print()

    model = MiniGPT(
        vocab_size=256, embed_dim=128, num_heads=4,
        num_layers=4, max_seq_len=128, ff_dim=512
    )
    print(f"Model: {model.count_parameters():,} parameters")
    print(f"Config: 4 layers, 4 heads, 128 dims (mini GPT from Lesson 04)")
    print()

    print("PRE-SFT: Measuring base model loss on raw text")
    base_loss = measure_forgetting(model, test_text)
    print(f"  Base model loss: {base_loss:.4f}")
    print()

    print("=" * 70)
    print("SFT TRAINING")
    print("=" * 70)

    model, losses = sft_train(
        model, INSTRUCTION_DATA, num_epochs=3, lr=2e-5, seq_len=128
    )

    print()
    print("POST-SFT: Measuring fine-tuned model loss on raw text")
    sft_loss = measure_forgetting(model, test_text)
    print(f"  SFT model loss: {sft_loss:.4f}")
    print(f"  Change: {((sft_loss - base_loss) / base_loss * 100):+.1f}%")
    if abs(sft_loss - base_loss) / base_loss < 0.15:
        print("  Minimal forgetting (< 15% change)")
    else:
        print("  Significant forgetting detected")
    print()

    print("=" * 70)
    print("INSTRUCTION FOLLOWING EVALUATION")
    print("=" * 70)
    print()

    test_instructions = [
        "What is the capital of France?",
        "Name a programming language.",
        "Define gravity.",
    ]
    evaluate_instruction_following(model, test_instructions)

    print("=" * 70)
    print("DATA FORMAT EXAMPLES")
    print("=" * 70)
    print()

    for i, example in enumerate(INSTRUCTION_DATA[:3]):
        tokens = tokenize_instruction_pair(example["instruction"], example["response"])
        mask = create_loss_mask(tokens)
        resp_count = int(mask.sum())
        total_count = len(tokens)
        print(f"  Example {i + 1}: {total_count} tokens, {resp_count} response tokens ({resp_count/total_count:.0%} of sequence)")
        print(f"    Instruction: {example['instruction']}")
        print(f"    Response: {example['response']}")
        print()

    print("=" * 70)
    print("TRAINING LOSS CURVE")
    print("=" * 70)
    print()

    if losses:
        window = max(1, len(losses) // 5)
        for i in range(0, len(losses), window):
            chunk = losses[i:i + window]
            avg = sum(chunk) / len(chunk)
            print(f"  Steps {i:3d}-{i + len(chunk) - 1:3d}: avg loss = {avg:.4f}")
```

## 交付成果(Envoyez-le)

本课产 出 `outputs/prompt-sft-data-curator.md`, aide à concevoir et à organiser des données de données SFT.

## 练习(Les exercices)

1. 加入系统提示词支持──修改 `tokenize_instruction_pair`, recevoir système消息并放在指示之前──创建 5 个不同系统提示词的样例,例如"Tu es un poète"、"Tu es un professeur de mathématiques",验证模型训练时看不同系统提示词──

2. 实现数据混合(Data mixing) ―― rédaction de fonctions, réception de données SFT avec le texte original, génération de séries de formation, dont 5% pour le texte original non masqué, 95% pour le texte original masqué, instruction pour le traitement de 3 rounds, par rapport au SFT pur comparé à l'indicateur d'oubli―

3. 构建数据质量评分器──每个指令与答对计算: a) 回答词元长度, b) 指令与回答长度比, c) 词汇多样性,即不同词元数 / 词元总数──过回答少于10词元或多样性低于0.3 举例,展示过如何影响最终损失──

4. 实现多轮对话训练――扩展分词,处理 3轮对话,即用户助手-user-assistant-user-assistant――损失掩码应覆盖全部三个助手轮次――打印一个样例的词元与掩码对齐结果,验证正确性――

5. Pour les autres, le taux d'apprentissage est plus élevé que le taux d'apprentissage.

## 关键术语(Conditions clés)

| 术语 | 常见说法 | 实际含义 |
|------|----------------|----------------------|
| 监督微调（Supervised Fine-Tuning，SFT） | “在对话上微调” | 在指令与回答对上继续训练，只计算回答词元的损失 |
| 指令微调（Instruction tuning） | “教模型遵循指令” | 用明确的指令与回答对训练，使基础模型学习对话模式，而非新知识 |
| 损失掩码（Loss masking） | “忽略提示词” | 将指令词元损失设为零，梯度只来自回答词元预测 |
| 聊天标记语言（Chat Markup Language，ChatML） | “聊天标记语言” | 使用 `<\|im_start\|>` 和 `<\|im_end\|>` 分隔符标记对话角色的词元格式 |
| Alpaca 格式（Alpaca format） | “Stanford 的格式” | 包含 instruction/input/output 字段的 JSON 格式，用于成本 $600、由 GPT-3.5 生成的 52K 样例 |
| 灾难性遗忘（Catastrophic forgetting） | “模型变笨了” | 梯度更新用任务专用模式覆盖通用知识，使微调破坏预训练能力 |
| 权重绑定（Weight tying） | “共享嵌入” | 输入词元嵌入和输出预测头使用同一矩阵，节省参数并改善一致性 |
| 聊天模板（Chat template） | “如何格式化提示词” | 通过角色标记、分隔符等特定词元序列，为模型组织对话结构 |

## 延伸阅读(Profondir la lecture)

- [Ouyang 等，2022：《利用人类反馈训练语言模型遵循指令》（InstructGPT）](https://arxiv.org/abs/2203.02155)-- OpenAI  introduction d'un manuel de micro-modification et de renforcement des compétences en matière de réaction humaine (RLHF)
- [Taori 等，2023：《Stanford Alpaca：遵循指令的 LLaMA 模型》](https://github.com/tatsu-lab/stanford_alpaca)-- 600 $ $ $ $ $ $ $ $ $ $ $ $ $ $ $ $ $ $ $ $ $ $ $ $ $ $ $ $ $ $ $ $ $ $ $ $ $ $ $ $ $ $ $ $ $ $ $ $ $ $ $ $ $ $ $ $ $ $ $ $ $ $ $ $ $ $ $ $ $ $ $ $ $ $ $ $ $ $ $ $ $ $ $ $ $ $ $ $ $ $ $ $ $ $ $ $ $ $ $ $ $ $ $ $ $ $ $ $ $ $ $ $ $ $ $ $ $ $ $ $ $ $ $ $ $ $ $ $ $ $ $ $ $ $ $ $ $ $ $ $ $ $ $ $ $ $ $ $ $ $ $ $ $ $ $ $ $ $ $ $ $ $ $ $ $ $ $ $ $ $ $ $ $ $ $ $ $ $ $ $ $ $ $ $ $ $ $ $ $ $ $ $ $ $ $ $ $ $ $ $ $ $ $ $ $ $ $ $ $ $ $ $ $ $ $ $ $ $ $ $ $ $ $ $ $ $ $ $ $ $ $ $ $ $ $ $ $ $ $ $ $ $ $ $ $ $ $ $ $ $ $ $ $ $ $ $ $ $ $ $ $ $ $ $ $ $ $ $ $ $ $ $ $ $ $ $ $ $ $ $ $ $ $ $ $ $ $ $ $ $ $ $ $ $ $ $ $ $ $ $ $ $ $ $ $ $ $ $ $ $ $ $ $ $ $ $ $ $ $ $ $ $ $ $ $ $ $ $ $ $ $ $ $ $ $ $ $ $ $ $ $ $ $ $ $ $ $ $ $ $ $ $ $ $ $ $ $ $ $ $ $ $ $ $ $ $ $ $ $ $ $ $ $ $ $ $ $ $ $ $ $ $ $ $ $ $ $ $ $ $ $ $ $ $ $ $ $ $ $ $ $ $ $ $ $ $ $ $ $ $ $ $ $ $ $ $ $ $ $ $ $ $ $ $ $ $ $ $ $ $ $ $ $ $ $ $ $ $ $ $ $ $ $ $ $ $ $ $ $ $ $ $ $ $ $ $ $ $ $ $ $ $ $ $ $ $ $ $ $ $ $ $ $ $ $ $ $ $ $ $ $ $ $ $ $ $ $ $ $ $ $ $ $ $ $ $ $ $ $ $ $ $ $ $ $ $ $ $
- [Touvron 等，2023：《Llama 2：开放基础模型与微调聊天模型》](https://arxiv.org/abs/2307.09288)-- Meta utiliser 27K High Quality exemple de SFT + RLHF 流水线
- [Chiang 等，2023：《Vicuna：令 GPT-4 印象深刻的开源聊天机器人》](https://lmsys.org/blog/2023-03-30-vicuna/)-- dans 70K 段 ShareGPT pour l' entraînement sur la conversation
- [Zhou 等，2023：《LIMA：对齐中的少即是多》](https://arxiv.org/abs/2305.11206)-- provable 1000 精心整理的样例能美在更大的数据库上的SFT
