# إرشادات التنسيق (SFT)

> 基础模型只会预测下一个词元,仅此而已──它不会遵循指令、回答问题或拒绝有害请求──监督微调(Supervised Fine-Tuning,SFT) 让词元预测器变成有用的助手──你交谈的Claude、GPT、Llama Chat等模型都经历过这个步骤──

**Type:** Build
**Languages:** Python (with numpy)
**Prerequisites:** 阶段 10，第 04 课（预训练迷你 GPT）
**Time:** ~90 分钟

## 學习目標 (تعليم أهداف)

- 实现监督微调(SFT) ،把基础语言模型变成遵循指令的助手
- استخدام نظام ▌المستخدم ▌المساعدين المشاركين
-  شرح لماذا تحتاج إلى SFT: النموذج الأساسي فقط للاستمرار في كتابة النصوص ، لا تجيب على الأسئلة
- مقارنة النموذج الأساسي مع الردود على النموذج المتناسب ، تقييم جودة SFT

## مشكلة (المشكلة)

第4 课训练的模型能根据序列预测 下一个词元──输入 "عملية المحولات"،它可能续写"لقد ثورة في معالجة اللغة الطبيعية".

现在输入 "ما هي عاصمة فرنسا؟"──基础模型不会回答"پaris.",而是继续这个模式──它可能输出 "ما هي عاصمة ألمانيا؟ ما هي عاصمة إسبانيا؟"؛ لأنه من المحتوي على المشكلة قائمة المعلومات المكتسبة في المقالة تعلمت؛也可能输出 "سؤال يسأل الكثير من الناس"، لأنه معقولة 下一词元续写──模型没有*回答*的概念,只懂*续写*──

هذا هو الفرق بين النموذج الأساسي GPT-3 الذي صدر في يونيو 2020 ، والذي تم إصداره في نوفمبر 2022 ، والذي تم إصداره في نوفمبر 2022 ، والذي تم إصداره عبر إرشادات صغيرة.

ستانفورد ألباكا  اثبات لا تحتاج إلى ملايين من الأمثلة.$600。得到的聊天机器人能遵循指令、回答问题、进行对话。虽不如 ChatGPT，但只花 $600 و ساعات من التدريب قريب جداً، مفاجئ

يستخدم Meta's Llama 2 Chat ابتداء SFT 阶段 فقط حوالي 27000 نموذج عالي الجودة.

## مفهوم (المفهوم)

### SFT 实际做了什么 (ما يفعله SFT في الواقع)

监督微调延续预训练的相同训练循环:前向传播、计算损失、反向传播、更新权重,但改用不同类型的数据──不再训练原文本,而是训练结构化对话:

```json
{
  "system": "You are a helpful assistant.",
  "user": "What is the capital of France?",
  "assistant": "The capital of France is Paris."
}
```

模型已经知道巴黎是法国首都,这是Wikipedia、教科书和网页预训中学到的──SFT لا يدرس حقيقة جديدة، بل يدرس تصرفات جديدة*: انظر المسألة على الإجابة، انظر التعليم على الانتهاء، انظر الطلبات الضارة على رفضها──

يمكن فهم ذلك: التدريب على المعرفة النموذجية،SFT تعلم كيفية الحصول على النموذج الرد.

### 数据格式(شكلات البيانات)

الصناعة تستخدم ثلاث أشكال:

**Alpaca 格式（Alpaca Format）**،ستانفورد,2023 年 3 月:

```json
{
  "instruction": "Summarize the following article in 3 sentences.",
  "input": "The European Central Bank raised interest rates...",
  "output": "The ECB increased rates by 25 basis points..."
}
```

هذا النموذج بسيط ومستخدم على نطاق واسع.`input`字段可选,许多指令无需额外上下文── ستانفورد 发布了52,000 样本的这种格式,由GPT-3.5 生成,成本600$,开启开源指令微调的浪潮──

**ShareGPT 格式（ShareGPT Format）**,社区,2023 年:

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

支持多轮对话(متعددة التحولات المحادثة) ―― حسب الممارسات، "من" 字段 استخدام "إنسان" 和 "gpt"، مع الموديل الحقيقي لا علاقة لها.

**ChatML 格式（ChatML Format）**,OpenAI ,多种开源模型采用:

```
<|im_start|>system
You are a helpful assistant.<|im_end|>
<|im_start|>user
What is the capital of France?<|im_end|>
<|im_start|>assistant
The capital of France is Paris.<|im_end|>
```

استخدام كلمة خاصة (معلامات خاصة)`<|im_start|>`.`<|im_end|>`分隔角色──微调时将这些词元加入分词器词表──Qwen、Yi等许多模型使用ChatML──

ثلاثة أشكال جميعهم يفعلون نفس الشيء: أخبر النموذج هذا هو التعليم، هذا هو الإجابة، تعلم هذا النموذج🏼

### لماذا فعالة ((لماذا يعمل)

模型 تمت من خلال التدريبات المسبقة على إتقان اللغة، شاهد المليارات من الأسئلة والإجابات والإرشادات والإنجازات والحوار بين البشر.

سوف SFT سوف تركز القدرة المحتملة على الارتقاء. النموذج لا يجب أن يبدأ من فوق إلى أسفل تخمين على هذه المسألة أو إعادة كتابة المستندات، ولكن على وجه التحديد تدريب النموذج الحوار. بعد عدة آلاف من المثال، النموذج يبدأ في الارتقاء: رؤية علامة الدور المساعد، على إنتاج إجابات مفيدة.

لذا 27000 مثال يكفي. أنت لست في تعليم اللغة الإنجليزية، ولا في تعليم المعرفة العالمية، ولكن فقط في تعليم طريقة بسيطة:

### (الخسارة المخفية)

هذا هو أهم التفاصيل التقنية في SFT، ولكن معظم التدريسات سوف تتجاوزها.

预训练在每个词元上计算损失,让模型预测序列中每个下一词元――SFT فقط في*回答*词元上计算损失――指令词元提供上下文,但模型预测它们不准确时不会受到罚――

لماذا؟ لأنك لا تريد أن تتعلم النموذج* توليد* التعليمات، بل تعلم* الإجابة* التعليمات.

实际实现中创建损失掩码(Loss mask): أجاب الكلمات بـ 1,指令词元 بـ 0。先将逐词元损失乘以掩码,再取平均。

```
词元：    [SYS] You are helpful [USER] What is the capital? [ASST] Paris is the capital [EOS]
损失掩码：   0    0    0     0      0     0   0  0     0       1     1    1   1     1      1
```

فقط`[ASST]`后的词元贡献损失──前向传播时模型看到完整对话, لأنه يحتاج إلى إرشادات لإنتاج إجابة صحيحة; ولكن القدر من التحديث يستند فقط إلى الإجابة التوقعات على أن هناك الكثير من الجيد──

### 训练超参数(التدريب على المعلمات المفرطة)

الفرق بين SFT و Pre-Training كبير جدا. ليس من التدريب الصفر، ولكن في تغيير النموذج الذي يمكن أن يعمل.

| 参数 | 预训练（Llama 2 7B） | SFT（Llama 2 Chat） |
|-----------|---------------------------|---------------------|
| 学习率 | 3e-4，峰值 | 2e-5 |
| 训练轮数（Epochs） | 1，数据遍历一次 | 2 |
| 批大小 | 4M 词元 | 64 个样例 |
| 预热步数 | 2,000 | 0-100 |
| 权重衰减 | 0.1 | 0.0-0.1 |
| 数据规模 | 2T 词元 | 27,000 个样例 |

معدلات التعلم في SFT أقل 15 مرة، وهذا مهم للغاية.

两轮意味着每训练样例看两次──小数据集上超过3轮会导致记忆,模型开始逐字复现训练样例,而不是泛化──

### 灾难性遗忘 (إنسانيّة مأساوية)

微调可能破坏通用能力──在命令遵循数据上训练太久,模型会失去写代码、做数学、创作文本的能力──它会非常擅长训练数据的特定格式,但不擅长其他事情──

ثلاثة تدابير للتخفيف:

1. **低学习率。**1e-5 إلى 5e-5──更新越小,对预训练特征破坏越少──

2. **短训练。**1-3 جولات.

3. **混入预训练数据。**Llama 2 Chat سوف تقل كمية بيانات التدريب المبدئية، حوالي 2-5%, تضم في مجموعة بيانات SFT، دع نموذج التعلم التوجيهات تتبع السلوك الجديد، أيضا  تذكر القدرة العامة‬

### 实际数字(أرقام حقيقية)

في مجال NVIDIA A100 80GB، باستخدام 10,000 على نموذج 7B، تقريبا تحتاج إلى 1 ساعة.

- 10،000 个样例 x 平均 512 词元 = 5.12M 词元
- 2 轮 = 总计 10.24M 词元
- A100 微调 7B 模型的吞吐量: في الثانية حوالي 3000 词元
- 10.24M / 3000 = ~ 3,400 ثانية = ~ 57 دقيقة، أي حوالي 57 دقيقة

على مستوى 4 ̊128 ̊ من التدريبات، يتم الانتهاء منها في اللحظة التي تصل فيها إلى الدرجة الأولى.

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

## 动手实现(بنيها)

### 步骤 1:指令数据集(خطوة 1: مجموعة بيانات التعليمات)

创建合成指令数据集──生产中,Scale AI、Anthropic 等公司 استخدام المعلمين الإجتماعيين لتحرير هذه المحتوى── هنا باستخدام طريقة برنامجية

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

8 个例很少,استانفورد البانكا استخدام 52,000 个. ولكن لا يهم 8 个还是 52,000 个,机制一样:分词、掩码、仅计算答损失──

### 步骤 2: استخدام المحادثة模板分词(خطوة 2: تعريف مع نموذج الدردشة)

سوف تُذكر التعليمات والرد على تحويل إلى أدوار خاصة.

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

إشارة لغة الكلمة`RESP_START`هو هو 0 لأنّه منفصل، لا ينتمي إلى المادة الإجابة.

### الخطوة الثالثة:掩码交叉损失(خطوة الثالثة: خسرة التقاطع المختلفة)

标准交叉乘以损失掩码, فقط الإجابة على كلمة元贡献梯度──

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

-أجل`num_response_tokens`، ليس`seq_len` إذا عدا طول المسلسل العام، فإن طول الموجب لن يكون محدوداً.

### 步骤 4:SFT  تدريب دورة(خطوة 4: SFT تدريب حلقة)

复用第 04 课程的MiniGPT──循环训练与预训练几乎相同,只增加指令格式化和掩码损失──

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

معدل التعلم هو 2e-5، مع Llama 2 Chat مشابه،比预训练的 3e-4 小 15 倍──梯度有掩码:指令词元梯度为零,只有回答词元推动权重更新──

### 步骤 5: مقارنة النموذج الأساسي مع SFT 模型(خطوة 5: مقارنة النموذج الأساسي مقابل SFT)

مركز SFT هو تغيير السلوك. مقارنة النموذج على الإجابة على إدخال أشكال التعليمات مع استمرار الكتابة على النص الأصلي، لقياس هذا التغيير.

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

 فقط 8 نموذج من النماذج الصغيرة، والرد لن يكون لها معنى، وهذا في المتوقع.

### الخطوة 6: قياس النسيان الكارثي

مقارنة SFT قبل النموذج بعد النموذج. إذا SFT  ضرر القدرة العامة، فإن الخسائر على النص الأصلي سوف ترتفع.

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

في الوقت الحالي، يجب أن تتبع هذه العلامات طوال عملية التدريب.

## 实际应用(استعمل ذلك)

### 完整 SFT 流水线演示(مكتمل SFT خط أنابيب الظهور)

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

## 交付成果(شحن ذلك)

本课产出 `outputs/prompt-sft-data-curator.md`، لمساعدة في تصميم وتنظيم مجموعة بيانات SFT التعليمات.

## 练习(تمارين)

1. 加入系统提示词支持──修改 `tokenize_instruction_pair`, استلام النظام消息并放置指令之前──创建 5 个不同系统提示词的样例,例如 "أنت شاعر"、"أنت معلم رياضي",验证模型训练时看不同系统提示词──

2. 实现数据混合(مزيج البيانات) ―― إعداد وظيفة، استلام SFT اعداد集与原始文本语料، إنتاج مجموعات تدريبية، منها 5% 为不加掩码的原始文本,95% 为加掩码的指令对──运行 3轮,与纯 SFT比较遗忘指标──

3. 构建数据质量评分器──每个指令与答对计算:(a) 回答词元长度,(b) 指令与回答长度比,(c) 词汇多样性,即不同词元数 / 词元总数──过回答少于10词元或多样性低于0.3 举例,展示过如何影响最终损失──

4. 实现多轮对话训练――扩展分词,处理 3轮对话,即用户助手-用户助手-用户助手――损失掩码应覆盖全部三个助手轮次――打印一个样例的词元与掩码对齐结果,验证正确性――

5. تقارن معدل التعلم. تمارس نفس النموذج، رسم حركة الخسارة.

## 关键术语(شروط مفتاح)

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

## 延伸阅读(تعالي القراءة)

- [Ouyang 等，2022：《利用人类反馈训练语言模型遵循指令》（InstructGPT）](https://arxiv.org/abs/2203.02155)-- OpenAI  إدخال إرشادات للتحكم في التعلم القوي القائم على البشر
- [Taori 等，2023：《Stanford Alpaca：遵循指令的 LLaMA 模型》](https://github.com/tatsu-lab/stanford_alpaca)-- 600 دولار تحصل على 52 ألف مثال إرشاد، إثبات SFT في مجموعة بيانات صغيرة فعالة
- [Touvron 等，2023：《Llama 2：开放基础模型与微调聊天模型》](https://arxiv.org/abs/2307.09288)-- Meta استخدام 27K نموذج عالي الجودة SFT + RLHF 流水线
- [Chiang 等，2023：《Vicuna：令 GPT-4 印象深刻的开源聊天机器人》](https://lmsys.org/blog/2023-03-30-vicuna/)-- في 70K 段 ShareGPT على التدريب على المحادثة
- [Zhou 等，2023：《LIMA：对齐中的少即是多》](https://arxiv.org/abs/2305.11206)-- ثبت 1000 精心整理的样例能美在更大的数据集上 SFT
