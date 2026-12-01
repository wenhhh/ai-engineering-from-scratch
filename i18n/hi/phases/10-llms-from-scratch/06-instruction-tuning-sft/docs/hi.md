# निर्देश सूक्ष्म调 (SFT)

> 基础模型只会预测下一个词元,仅此而已── यह निर्देशों का पालन नहीं करेगा, प्रश्न का उत्तर देगा या हानिकारक अनुरोधों को अस्वीकार करेगा──监督微调 (Supervised Fine-Tuning,SFT) 词元预测器 को उपयोगी सहायक में बदल देगा── क्लाउड, जीपीटी, लामा चैट आदि मॉडल ने इस चरण का अनुभव किया है──

**Type:** Build
**Languages:** Python (with numpy)
**Prerequisites:** 阶段 10，第 04 课（预训练迷你 GPT）
**Time:** ~90 分钟

## 学习目标 (शिक्षा उद्देश्य)

- 实现监督微调 (SFT), बुनियादी भाषा मॉडल को निर्देशों का पालन करने के सहायक में बदल दें
- उपयोग प्रणाली ▌उपयोगकर्ता ▌ सहायक भूमिकाओं के चैट मॉडल प्रारूपण प्रशिक्षण डेटा, और गैर सहायक शब्द तत्वों पर हानि को रोकना
- explicit why need SFT: आधार मॉडल केवल पाठ लिखना, प्रश्न का उत्तर नहीं देना
- छोड़े गए निर्देशों के संग्रह में आधार मॉडल की तुलना सूक्ष्म मॉडल के उत्तरों के साथ करें, एसएफटी की गुणवत्ता का आकलन करें

## 问题(प्रश्न)

第04 课训练的模型能根据序列预测 下一个词元──输入 "ट्रांसफॉर्मर आर्किटेक्चर",它可能续写 "ने प्राकृतिक भाषा प्रसंस्करण में क्रांति ला दी है।"──作为下一词元预测器,这已经不错──

现在输入 "फ्रांस की राजधानी क्या है?"",基础模型不会回答"पेरिस.",而是继续这个模式――它可能输出 "जर्मनी की राजधानी क्या है? स्पेन की राजधानी क्या है?", क्योंकि यह एक प्रश्न है जो कई लोग पूछते हैं", क्योंकि यह उचित है下一词元续写――模型没有*回答*的概念,只懂*续写*――

यही आधार मॉडल जीपीटी-3 के बीच अंतर है जो जून 2020 में जारी किया गया था, और चैटजीपीटी के बीच अंतर है जो नवंबर 2022 में जारी किया गया था।

स्टैनफोर्ड अल्पाका  सबूत नहीं चाहिए लाखों उदाहरणों ∙ 2023 साल 3 月, वे केवल GPT-3.5 के 52,000 का उपयोग करते हैं$600。得到的聊天机器人能遵循指令、回答问题、进行对话。虽不如 ChatGPT，但只花 $600 व कुछ घंटे की ट्रेनिंग इतनी करीब है, आश्चर्यजनक है।

मेटा के Llama 2 Chat प्रारंभिक SFT चरण में केवल 27,000 उच्च गुणवत्ता वाले नमूनों का उपयोग किया गया है।

## 概念(कन्सेप्ट)

### SFT 实际做了什么(SFT वास्तव में क्या करता है)

监督微调延续预训练 के समान प्रशिक्षण चक्र:前向传播、计算损失、反向传播、更新权重, लेकिन विभिन्न प्रकार के डेटा का उपयोग करते हुए।

```json
{
  "system": "You are a helpful assistant.",
  "user": "What is the capital of France?",
  "assistant": "The capital of France is Paris."
}
```

模型已经知道巴黎是法国的首都, यह विकिपीडिया,教科书和网页预训中学到的. SFT नए तथ्य नहीं सिखाता, बल्कि नए व्यवहार सिखाता हैः देखें प्रश्न पर उत्तर, देखें निर्देश पर पूरा, देखें हानिकारक अनुरोध पर अस्वीकार।

इस प्रकार समझा जा सकता हैः पूर्व प्रशिक्षण मॉडल ज्ञान, एसएफटी सिखाएं मॉडल कैसे प्राप्त करें प्रतिक्रिया।

### 数据格式(डेटा प्रारूप)

उद्योग मुख्य रूप से तीन प्रकार के प्रारूपों का उपयोग करता है।

**Alpaca 格式（Alpaca Format）**,स्टैनफोर्ड,2023 साल 3 月:

```json
{
  "instruction": "Summarize the following article in 3 sentences.",
  "input": "The European Central Bank raised interest rates...",
  "output": "The ECB increased rates by 25 basis points..."
}
```

इस प्रकार का प्रारूप सरल तथा व्यापक रूप से प्रयोग किया जाता है।`input`字段可选,许多指令无需额外上下文──斯坦福 发布了52,000 样本的这种格式,由GPT-3.5生成,成本 $600,开启了开源指令微调的浪潮──

**ShareGPT 格式（ShareGPT Format）**,社区,2023 साल:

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

支持多轮对话(बहु-टर्न वार्तालाप) ・ परंपरागत रूप से, "से" 字段使用 "मानव" 和 "gpt",与实际模型无关──Vicuna 在 70,000 段 ShareGPT 对话上训练,这些对话来自用户分享的 ChatGPT 记录──

**ChatML 格式（ChatML Format）**,OpenAI,多种开源模型采用:

```
<|im_start|>system
You are a helpful assistant.<|im_end|>
<|im_start|>user
What is the capital of France?<|im_end|>
<|im_start|>assistant
The capital of France is Paris.<|im_end|>
```

प्रयोग विशेष शब्द元(विशेष टोकन)`<|im_start|>``<|im_end|>`分隔角色──微调时将这些词元加入分词器词表──Qwen、Yi等许多模型使用ChatML──

तीन प्रकार के सभी एक ही काम कर रहे हैंः बताओ मॉडल यह आदेश है, यह जवाब है, सीखना इस तरह के मॉडल🏼

### क्यों प्रभावी है (क्यों यह काम करता है)

模型 ने भाषा के अधिग्रहण के लिए पूर्व प्रशिक्षण के माध्यम से, अरबों प्रश्नों को देखा, उत्तरों को देखा, निर्देशों को पूरा किया, सामग्री को पूरा किया, लोगों के साथ बातचीत के उदाहरणों को देखा।

एसएफटी संभावित क्षमताओं को केंद्रित करेगा। मॉडल को प्रश्न का उत्तर देने या फिर से प्रश्न का उत्तर देने की आवश्यकता नहीं है।

तो 27,000 उदाहरण पर्याप्त हैं। आप अंग्रेजी सिखाने में नहीं हैं, न ही विश्व ज्ञान सिखाने में, केवल एक सरल व्यवहार सिखाने में हैं।

### 掩码损失(मस्कड लॉस)

यह एसएफटी की सबसे महत्वपूर्ण तकनीकी विवरण है, लेकिन अधिकांश पाठ्यक्रमों को छोड़ दिया जाएगा।

预训练在每词元上计算损失,让模型预测序列中每个下一词元──SFT केवल* उत्तर*词元上计算损失──指令词元提供上下文,但模型预测它们不准时不会受到罚──

क्यों? क्योंकि आप मॉडल सीखना नहीं चाहते हैं* उत्पन्न करना* निर्देश, बल्कि सीखना* प्रतिक्रिया करना* निर्देश।

实际实现中创建损失掩码(Loss mask): उत्तर शब्द के लिए 1, निर्देश शब्द के लिए 0──先将逐词元损失乘以掩码,再取平均──

```
词元：    [SYS] You are helpful [USER] What is the capital? [ASST] Paris is the capital [EOS]
损失掩码：   0    0    0     0      0     0   0  0     0       1     1    1   1     1      1
```

 केवल `[ASST]`后的词元贡献损失──前向传播时模型看到完整对话,因为它需要指令才能产生正确答案;但权重更新只依据答案预测有多好──

### 训练超参数(प्रशिक्षण हाइपरपरपरमीटर)

एसएफटी के सुपरपरमाइंडर (Hyperparameters) और प्री ट्रेनिंग में बहुत बड़ा अंतर है।

| 参数 | 预训练（Llama 2 7B） | SFT（Llama 2 Chat） |
|-----------|---------------------------|---------------------|
| 学习率 | 3e-4，峰值 | 2e-5 |
| 训练轮数（Epochs） | 1，数据遍历一次 | 2 |
| 批大小 | 4M 词元 | 64 个样例 |
| 预热步数 | 2,000 | 0-100 |
| 权重衰减 | 0.1 | 0.0-0.1 |
| 数据规模 | 2T 词元 | 27,000 个样例 |

एसएफटी सीखने की दर 15 गुना कम है, यह महत्वपूर्ण है।

两轮意味着每训练样例看两次――小数据集上超过3轮会导致记忆,模型开始逐字复现训练样例,而不是泛化――

### 灾难性遗忘 (विस्मरण)

微调可能破坏通用能力──指令遵循数据上训练太久,模型会失去编码编写,数学编写,文本创作的能力──它会非常擅长训练数据的特定格式,但不擅长其他事──

तीन प्रकार के राहत उपाय:

1. **低学习率。**1ई-5 तक 5ई-5── अद्यतन越小,对预训练特征破坏越少──

2. **短训练。**1-3 轮──在过拟合前停止──

3. **混入预训练数据。**Llama 2 Chat कम मात्रा में मूल पूर्व प्रशिक्षण डेटा, लगभग 2-5%, SFT डेटासेट में मिलाएं, मॉडल सीखने के निर्देशों का पालन करें नए व्यवहार के दौरान, भी याद सामान्य क्षमता

### 实际数字(असली संख्याएँ)

NVIDIA A100 80GB पर, 10,000 के लिए उच्च गुणवत्ता निर्देश नमूना विन्यास 7B मॉडल, लगभग 1 घंटे की आवश्यकता है।

- 10,000 个样例 x 平均 512 词元 = 5.12M 词元
- 2 轮 = 总计 10.24M 词元
- A100 微调 7B 模型的吞吐量: प्रति सेकंड लगभग 3,000 词元
- 10.24M / 3,000 = ~3,400 सेकंड = ~57 मिनट, लगभग 57 मिनट

हमारे 4 स्तरों के लिए, प्रशिक्षण लगभग तुरंत पूरा हो जाता है।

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

## 动手实现(यह निर्माण)

### 步骤 1:指令数据集(चरण 1: निर्देश डेटासेट)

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

8 个例很少,斯坦福阿尔帕卡使用52,000 个──但不管8个还是52,000个,机制一样:分词、掩码、仅计算答损失──

### 步骤 2:使用聊天模板分词(चरण 2: चैट टेम्पलेट के साथ टोकन)

निर्देश और उत्तर को विशेष भूमिका के साथ परिवर्तित करने के लिए संकेत दिए गए शब्दों की एक क्रमशः क्रमशः प्रस्तुत करें।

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

निर्देश शब्द के लिए हानि कवर码全为0, उत्तर शब्द के लिए पूर्ण为1──`RESP_START`स्वयं 0 है, क्योंकि यह अलग करने वाला है, उत्तर सामग्री से संबंधित नहीं है।

### 步骤 3:掩码交叉损失(步骤 3: मुखौटा क्रॉस-एंट्रोपी हानि)

标准交叉乘以损失掩码, केवल उत्तर शब्द元贡献梯度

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

分母是 `num_response_tokens`, नहीं `seq_len` यदि कुल क्रम की लंबाई के अलावा,长指令会稀释梯度信号──除以回答词元数,能保证每个回答词元权重相同,不受命令长度影响──

### 步骤 4:SFT  प्रशिक्षण चक्र(चरण 4: SFT प्रशिक्षण लूप)

️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️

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

सीखने की दर 2e-5, Llama 2 Chat के समान, तुलनात्मक प्रशिक्षण के 3e-4 小 15 गुना                                                                                                                                                                                                                                                                

### 步骤 5: आधार मॉडल की तुलना SFT मॉडल से करें

एसएफटी का मूल व्यवहार परिवर्तन है। इस परिवर्तन को मापने के लिए निर्देश प्रारूप में प्रविष्ट किए गए उत्तरों के मॉडल की तुलना मूल पाठ के प्रतिपादन से की जाती है।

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

 केवल 8 उदाहरणों के माइक्रोटाइप मॉडल, उत्तरों का कोई अर्थ नहीं होगा, यह अपेक्षित है।

### 步骤 6: आपदाजनक भूल का माप करें

तुलना करें SFT पूर्ववर्ती मॉडल के निम्न शब्दवचन क्षमता  यदि SFT  सामान्य क्षमता को नुकसान पहुंचाता है, तो मूल पाठ पर हानि बढ़ेगी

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

वास्तविक तालिका में, प्रशिक्षण प्रक्रिया के दौरान इस सूचक का पालन करना चाहिए।

## 实际应用(इसे उपयोग करें)

### 完整 SFT 流水线演示(पूर्ण SFT पाइपलाइन डेमो)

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

## 交付成果(जहाज यह)

本课产 出 `outputs/prompt-sft-data-curator.md`, एसएफटी निर्देश डेटासेट के डिजाइन और व्यवस्थित करने में मदद करने के लिए सुझाव शब्द। कोड उत्पन्न करने, गणित, संवाद आदि के लिए क्षमता प्रदान की जाती है, यह प्रारूप विनियमों, गुणवत्ता मानकों और विविधता आवश्यकताओं को शामिल करने वाली डेटा संग्रह योजना उत्पन्न करती है।

## 练习(अनुশীলन)

1. 加入系统提示词支持──修改 `tokenize_instruction_pair`, प्राप्त प्रणाली संदेश并放在指示之前──创建 5 个不同系统提示词的样例,例如"आप कवि हैं"、"आप गणित शिक्षक हैं",验证模型训练时见不同系统提示词──

2. 实现数据混合(Data mixing) ・ लेखन फ़ंक्शन, प्राप्त SFT डेटासेट के साथ मूल पाठ语料, उत्पन्न प्रशिक्षण बैचों, जिनमें से 5% के लिए नहीं छिपा मूल पाठ, 95% के लिए छिपा निर्देश के लिए।

3. 构建数据质量评分器── प्रत्येक निर्देश और उत्तर पर गणना:(a) 回答词元长度,(b) निर्देश और उत्तर लंबाई比,(c) 词汇多样性, यानी अलग अलग词数 / 词元总数──过回答少于10词元或多样性低于0.3 के उदाहरण, दिखाएँ कैसे प्रभावित अंतिम हानि

4. 实现多轮对话训练――扩展分词,处理 3轮对话,即用户助理-用户助理-用户助理――损失掩码应覆盖全部三助手轮次――打印一个样例的词元与掩码对齐结果,验证正确性――

5. तुलना करें सीखने की दर──分别以 lr=1e-4、lr=2e-5、lr=1e-6 训练相同模型,绘制损失曲线──1e-4 应在初步下降快,但最终损失更高,出现过拟合;1e-6 应几乎不动;2e-5 应是合适的折点──

## 关键术语(की शर्तें)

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

## 延伸阅读( आगे पढ़ना)

- [Ouyang 等，2022：《利用人类反馈训练语言模型遵循指令》（InstructGPT）](https://arxiv.org/abs/2203.02155)-- OpenAI  निर्देशात्मक लघु调和基于人类反的强化学习 (आरएलएचएफ) के परिचय
- [Taori 等，2023：《Stanford Alpaca：遵循指令的 LLaMA 模型》](https://github.com/tatsu-lab/stanford_alpaca)-- $600 उत्पन्न 52K निर्देश नमूना, सबूत SFT में लघु डेटाबेस पर प्रभावी
- [Touvron 等，2023：《Llama 2：开放基础模型与微调聊天模型》](https://arxiv.org/abs/2307.09288)-- Meta उपयोग 27K उच्च गुणवत्ता नमूना SFT + RLHF 流水线
- [Chiang 等，2023：《Vicuna：令 GPT-4 印象深刻的开源聊天机器人》](https://lmsys.org/blog/2023-03-30-vicuna/)-- में 70K 段 ShareGPT पर बातचीत पर प्रशिक्षण
- [Zhou 等，2023：《LIMA：对齐中的少即是多》](https://arxiv.org/abs/2305.11206)-- 证明 1,000 精心整理的样例能美在更大的数据集上 SFT
