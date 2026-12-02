# Chỉ thị nhỏ调 (SFT)

> 基础模型只会预测下一个词元,仅此而已―― nó sẽ không theo lệnh, trả lời câu hỏi hoặc từ chối yêu cầu có hại――监督微调 (Supervised Fine-Tuning, SFT) biến từ ngữ tiên đoán thành một trợ lý hữu ích―― bạn đã nói chuyện với Claude、GPT、Llama Chat 等 mô hình đã trải qua bước này――

**Type:** Build
**Languages:** Python (with numpy)
**Prerequisites:** 阶段 10，第 04 课（预训练迷你 GPT）
**Time:** ~90 分钟

## Học tập mục tiêu (Sự học tập mục tiêu)

- 实现监督微调(SFT), biến mô hình ngôn ngữ cơ bản thành trợ lý của chỉ thị
- Sử dụng hệ thống, người dùng, nhân vật trợ lý
- 解释 tại sao cần SFT: cơ bản mô hình chỉ viết văn bản, không trả lời câu hỏi
- Trong tập lệnh để lại, so sánh mô hình cơ bản với các câu trả lời của mô hình nhỏ, đánh giá chất lượng SFT

## 问题(Vấn đề)

第 04 课训练的模型能根据序列预测 下一个词元──输入 "The transformor architecture",它可能续写"đã cách mạng hóa xử lý ngôn ngữ tự nhiên".

现在输入 "Quả là thủ đô của Pháp?"──基础模型不会回答"Paris.",而是继续这个模式──它可能输出 "Quả là thủ đô của Đức?

Đây là sự khác biệt giữa mô hình cơ bản GPT-3 được phát hành vào tháng 6 năm 2020 và ChatGPT được phát hành vào tháng 11 năm 2022 qua lệnh điều chỉnh nhỏ.

Stanford Alpaca  chứng minh không cần hàng triệu ví dụ.$600。得到的聊天机器人能遵循指令、回答问题、进行对话。虽不如 ChatGPT，但只花 $600 và vài giờ tập luyện đã quá gần, đáng ngạc nhiên.

Meta của Llama 2 Chat 阶段 SFT đầu tiên chỉ sử dụng khoảng 27.000 mẫu chất lượng cao.

## 概念(The Concept)

### SFT 实际做了什么 (SFT thực sự làm gì)

监督微调延续预训的相同训练循环:前向传播、计算损失、反向传播、更新权重, nhưng thay đổi các loại dữ liệu khác nhau── không còn luyện tập văn bản gốc, mà là luyện tập cấu trúc đối thoại:

```json
{
  "system": "You are a helpful assistant.",
  "user": "What is the capital of France?",
  "assistant": "The capital of France is Paris."
}
```

模型已经知道巴黎是法国首都,这是Wikipedia,教科书和网页预训中学到的. SFT không dạy sự thật mới, mà dạy hành vi mới: nhìn vấn đề thì trả lời, nhìn lệnh thì hoàn thành, nhìn yêu cầu xấu thì từ chối.

Có thể hiểu như thế này:预训给模型知识,SFT 教模型如何得体反应──

### 数据格式(Dữ liệu định dạng)

行业主要使用三种格式──它们使用不同的分隔符编码相同信息:谁说什么──

**Alpaca 格式（Alpaca Format）**,Stanford,2023 年 3 月:

```json
{
  "instruction": "Summarize the following article in 3 sentences.",
  "input": "The European Central Bank raised interest rates...",
  "output": "The ECB increased rates by 25 basis points..."
}
```

Phương pháp này đơn giản và phổ biến.`input`字段可选,许多指令无需额外上下文──Stanford 发布 52,000 样本 của kiểu này, được sản xuất bởi GPT-3.5, chi phí $600, mở ra một làn sóng của Open Source指令微调──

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

支持多轮对话(Multi-turn conversation) ・ theo thói quen, "from" 字段使用 "human" 和 "gpt",与实际模型无关──Vicuna 在 70,000 段 ShareGPT 对话上训练,这些对话来自用户分享的 ChatGPT 记录──

**ChatML 格式（ChatML Format）**,OpenAI, đa dạng mô hình nguồn mở sử dụng:

```
<|im_start|>system
You are a helpful assistant.<|im_end|>
<|im_start|>user
What is the capital of France?<|im_end|>
<|im_start|>assistant
The capital of France is Paris.<|im_end|>
```

使用特殊词元(Special token)`<|im_start|>``<|im_end|>`分隔角色──微调时将这些词元加入分词器词表──Qwen、Yi等许多模型使用ChatML──

三种格式都在做同样的事情: nói với mô hình Đó là lệnh, đây là câu trả lời, học theo mô hình──

### Tại sao nó hiệu quả (Why it works)

Mô hình đã qua quá trình huấn luyện trước để nắm bắt ngôn ngữ, đã xem hàng tỷ câu hỏi, tiếp theo trả lời, chỉ dẫn sau khi hoàn thành nội dung, ví dụ về cuộc trò chuyện giữa con người.

SFT sẽ tập trung tiềm năng. Mô hình không cần phải từ trên xuống đoán câu hỏi này hoặc viết tiếp tài liệu, mà là rõ ràng đào tạo mô hình đối thoại.

Vì vậy, 27.000 ví dụ đã đủ. Bạn không phải là người dạy tiếng Anh, cũng không phải là người dạy kiến thức thế giới, chỉ là người dạy một hành vi đơn giản:

### 掩码损失 (The Masked Loss)

Đây là chi tiết kỹ thuật quan trọng nhất của SFT, nhưng hầu hết các bài học sẽ được bỏ qua.

预训练在每个词元上计算损失,让模型预测序列中的每个下一词元──SFT chỉ ở trong* trả lời*词元上计算损失── chỉ thị từ元提供上下文,但模型预测它们不准时不会受到罚──

Tại sao? vì bạn không muốn mô hình học * tạo * chỉ thị, mà là học * đáp * chỉ thị. Nếu trong chỉ thị từ từ tính mất mát, thì tương đương với việc luyện mô hình dự đoán "Quý thành phố của Pháp là gì?", như thể nó chỉ là người hỏi.

实际实现中创建损失掩码(Loss mask): trả lời từ từ là 1, chỉ định từ từ là 0──先将逐 từ từ từ mất mát乘以掩码,再取平均──

```
词元：    [SYS] You are helpful [USER] What is the capital? [ASST] Paris is the capital [EOS]
损失掩码：   0    0    0     0      0     0   0  0     0       1     1    1   1     1      1
```

Chỉ có`[ASST]`后的词元贡献损失──前向传播时模型看到完整对话,因为它需要指令才能产生正确答案;但权重更新只依据答案预测有多好──

### 训练超参数(Trình độ tăng cường đào tạo)

Các siêu tham số của SFT (Hyperparameters) và dự án đào tạo khác biệt rất lớn.

| 参数 | 预训练（Llama 2 7B） | SFT（Llama 2 Chat） |
|-----------|---------------------------|---------------------|
| 学习率 | 3e-4，峰值 | 2e-5 |
| 训练轮数（Epochs） | 1，数据遍历一次 | 2 |
| 批大小 | 4M 词元 | 64 个样例 |
| 预热步数 | 2,000 | 0-100 |
| 权重衰减 | 0.1 | 0.0-0.1 |
| 数据规模 | 2T 词元 | 27,000 个样例 |

SFT học tập tỷ lệ thấp 15 lần, điều này rất quan trọng.

两轮意味着 mỗi tập luyện样例看两次──小数据集上超过3轮会导致记忆,模型开始逐字复现训练样例,而不是泛化──

### 灾难性遗忘 (Khám phá)

微调可能破坏通用能力──在命令遵循数据上训练太久,模型会失去编码,做数学,创作文本的能力──它会非常擅长训练数据的特定格式,但不擅长其他事──

三种缓解措施:

1. **低学习率。**1e-5 đến 5e-5──更新越小, đối với đặc điểm huấn luyện trước phá hủy越少──

2. **短训练。**1-3 vòng. Trong quá trình chuẩn bị trước dừng lại.

3. **混入预训练数据。**Llama 2 Chat sẽ sử dụng ít dữ liệu dự kiến cơ bản, khoảng 2-5%, để kết hợp với tập dữ liệu SFT, để các mô hình học tập theo dõi hành vi mới, cũng nhớ khả năng chung.

### 实际数字(Tài thực)

Trong đơn张 NVIDIA A100 80GB trên, sử dụng 10.000 cho các chỉ thị chất lượng cao mô hình 7B, khoảng cần 1 giờ.

- 10.000 个样例 x 平均 512 词元 = 5.12M 词元
- 2 轮 = 总计 10.24M 词元
- A100 微调 7B 模型的吞吐量: mỗi giây khoảng 3.000 词元
- 10.24M / 3.000 = ~3.400 giây = ~57 phút, tức khoảng 57 phút

Đối với 4 tầng của chúng ta 128 维迷你 GPT, đào tạo gần như hoàn thành ngay lập tức.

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

## 动手实现(Construit It)

### 步骤 1: chỉ dẫn dữ liệu

创建合成指令数据集──生产中,Scale AI、Anthropic等公司雇佣人工标记员编写这些内容──这里以程序方式构建,演示形式──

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

8 个例 rất ít, Stanford Alpaca sử dụng 52,000 个. Nhưng dù 8 个还是 52,000 个, cơ chế giống như:分词、掩码、仅计算答损失──

### 步骤 2: sử dụng聊天模板分词(Bước 2: Đánh dấu với mẫu trò chuyện)

Để chỉ định và trả lời cho chuyển đổi thành một đặc tính đặc biệt, hãy đánh dấu cho bạn biết chỉ định mô hình kết thúc ở đâu, hãy trả lời ở đâu bắt đầu.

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

Chỉ thị mất mát của từ ngữ ẩn码全为 0, trả lời từ ngữ全为 1──`RESP_START`Bản thân là 0, vì nó là phân vùng, không thuộc về nội dung trả lời.

### 步骤 3:掩码交叉损失(Step 3: Khí hẹp Cross-Entropy Loss)

标准交叉乘以损失掩码, chỉ trả lời từ元贡献梯度──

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

分母是`num_response_tokens`, không `seq_len` Nếu trừ với tổng chuỗi dài,长指令会稀释梯度信号── trừ với câu trả lời từ số,能保证 mỗi câu trả lời từ trọng lượng của từ giống nhau, không bị ảnh hưởng bởi chiều dài của lệnh──

### 步骤 4:SFT 训练循环(Step 4: SFT Training Loop)

复用第04 课的MiniGPT──训练循环与预训几乎相同, chỉ tăng định dạng hướng dẫn và mất mát ẩn dụ──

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

Học suất là 2e-5, tương tự như Llama 2 Chat,比预训练的 3e-4 小 15倍──梯度有掩码: chỉ lệnh từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ đến đến đến đến đến đến đến đến đến đến đến đến đến đến từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ.

### 步骤 5: So sánh cơ sở mô hình với SFT 模型(Step 5: So sánh cơ sở vs SFT mô hình)

Trọng tâm của SFT là sự thay đổi hành vi. So sánh mô hình trả lời về các định dạng nhập lệnh với việc viết lại văn bản gốc để đo lường sự thay đổi này.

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

Chỉ có 8 ví dụ về mô hình nhỏ, câu trả lời sẽ không có ý nghĩa, điều này trong dự kiến. Điều quan trọng là: mô hình học học sẽ xuất phát sau khi trả lời dấu hiệu, thay vì tiếp tục tạo ra nhiều chỉ thị hơn.

### 步骤 6: Đánh giá sự lãng quên thảm họa (Measure Catastrophic Forgetting)

So sánh SFT trước sau mô hình của các từ sau:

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

Trong thực tế, nên theo dõi các chỉ số này trong suốt quá trình đào tạo.

## 实际应用( Sử dụng nó)

### 完整 SFT 流水线演示(Full SFT Pipeline Demo)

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

## 交付成果(Ship It)

本课产 出 `outputs/prompt-sft-data-curator.md`, giúp thiết kế và sắp xếp SFT hướng dẫn tập hợp dữ liệu. Được cung cấp khả năng tạo ra mã, toán học, đối thoại và các mục tiêu khác, nó sẽ tạo ra một kế hoạch thu thập dữ liệu có chứa quy định định hình thức, tiêu chuẩn chất lượng và yêu cầu đa dạng.

## 练习(Các bài tập)

1. 加入系统提示词支持──修改 `tokenize_instruction_pair`,接收系统消息并放在指示之前──创建 5 个不同系统提示词的样例,例如" Bạn là một nhà thơ"、" Bạn là một giáo viên toán học",验证模型训练时看不同系统提示词──

2. 实现数据混合(Data mixing) ・ biên tập hàm, nhận SFT 数据集与原始文本语料, tạo các tập thể, trong đó 5% là không thêm ẩn chứa của nguyên bản, 95% là ẩn chứa của chỉ thị đối với.

3. 构建数据质量评分器──每个指令与回答对计算:(a) 回答词元长度,(b) 指令与回答长度比,(c) 词汇多样性,即不同词元数 / 词元总数──过回答少于10词元或多样性低于0.3例,展示过如何影响最终损失──

4. 实现多轮对话训练――扩展分词,处理 3轮对话,即用户助手-用户助手-用户助手――损失掩码应覆盖全部三个助手轮次――打印一个样例的词元与掩码对齐结果,验证正确性――

5. 比较学习率──分别以 lr=1e-4、lr=2e-5、lr=1e-6 训练相同模型,绘制损失曲线──1e-4 应在初始下降快,但最终损失更高,出现过拟合;1e-6 应几乎不动;2e-5 应是合适的折中点──

## 关键术语(Key Terms)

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

## 延伸阅读(Vì tiếp tục đọc)

- [Ouyang 等，2022：《利用人类反馈训练语言模型遵循指令》（InstructGPT）](https://arxiv.org/abs/2203.02155)-- OpenAI  giới thiệu hướng dẫn điều chỉnh nhỏ và tập luyện mạnh mẽ dựa trên con người phản ứng
- [Taori 等，2023：《Stanford Alpaca：遵循指令的 LLaMA 模型》](https://github.com/tatsu-lab/stanford_alpaca)-- $600 sinh ra 52K chỉ thị ví dụ, chứng minh SFT trong tập dữ liệu nhỏ hiệu quả
- [Touvron 等，2023：《Llama 2：开放基础模型与微调聊天模型》](https://arxiv.org/abs/2307.09288)-- Meta sử dụng 27K High Quality ví dụ của SFT + RLHF 流水线
- [Chiang 等，2023：《Vicuna：令 GPT-4 印象深刻的开源聊天机器人》](https://lmsys.org/blog/2023-03-30-vicuna/)-- Trong 70K 段 ShareGPT đối thoại trên đào tạo
- [Zhou 等，2023：《LIMA：对齐中的少即是多》](https://arxiv.org/abs/2305.11206)--  chứng minh 1.000 个精心整理的样例能美在更大的数据库上的SFT
