# 序列到序列模型(Mô hình theo trình tự)

> Hai RNN 尝试充当翻译器──它们遇到的瓶, chính là nguyên nhân cho sự xuất hiện của cơ chế chú ý──

**Type:** Build
**Languages:** Python, TypeScript
**Prerequisites:** 阶段 5 · 08（用于文本的 CNN 与 RNN，CNNs + RNNs for Text），阶段 3 · 11（PyTorch 入门，PyTorch Intro）
**Time:** ~75 分钟

## 问题(Vấn đề)

分类把变长序列映射为单标,翻译则把变长序列映射为另一个变长序列──输入和输出使用不同词表,可能属于不同语言,长度也不保证相同──

序列到序列(Sequence-to-sequence,seq2seq)架构(Sutskever、Vinyals、Le,2014) sử dụng một giải pháp đơn giản: hai RNN, một读取源句并生成定长上下文向量, một读取该向量,逐词元生成目标句──就是第08 课写的代码,只是组合方式不同──

Có hai lý do đáng nghiên cứu nó. Thứ nhất, trên dưới đây là một ví dụ về sự thất bại có giá trị giáo dục cao nhất trong NLP, có thể giải thích chú ý và biến đổi tại sao lại giỏi những điều đó. Thứ hai, các chương trình đào tạo trong chương trình huấn luyện là những gì mà giáo viên buộc phải làm.

## 概念(The Concept)

**编码器（Encoder）。**读取源句的RNN, cuối cùng ẩn tình là**上下文向量（Context vector）**, tức là toàn bộ thông tin nhập được định nghĩa. Về lý thuyết, ngoài hình thức ban đầu của văn bản gốc, thông tin nên không bị mất.

**解码器（Decoder）。**Sử dụng trên dưới văn bản các khối lượng khởi tạo RNN khác. Mỗi bước vào từ trước được tạo ra để nhập, xuất ra trên bảng mục tiêu từ phân bố, sử dụng mẫu hoặc argmax  chọn một từ sau, tái phản để nhập.`<EOS>`Hoặc đạt được độ dài tối đa.

**训练（Training）：**Mỗi giải mã bước tính toán交叉损失 (cross-entropy loss), dọc theo chuỗi tìm kiếm và, sau đó làm tiêu chuẩn thời gian đối với hai mạng làm ngược chiều truyền tải (backpropagation through time)

**教师强制（Teacher forcing）。**训练时,解码器在步骤 `t`Đăng nhập là vị trí`t-1`Từ ngữ của thực tế, chứ không phải của bản thân mình. Điều này giúp tập luyện ổn định; nếu không, các sai lầm sớm được truyền bá, mô hình không thể học được.**暴露偏差（Exposure bias）**

**瓶颈（The bottleneck）。**编码器 từ nguồn văn học đến tất cả mọi thứ, tất cả phải được áp vào một trên 下文向量。长句丢失细节,稀有词变模糊,词序调整(chat noir 与黑猫) chỉ có thể dựa trên trí nhớ, chứ không phải tính toán。

注意力(第 10 课) Hãy để giải mã器查看编码器的*每个*隐藏状态, chứ không chỉ là cuối cùng, từ đó giải quyết vấn đề này.

```figure
lstm-gates
```

## 动手实现(Construit It)

### 步骤 1:编码器(Một bộ mã hóa)

```python
import torch
import torch.nn as nn


class Encoder(nn.Module):
    def __init__(self, src_vocab_size, embed_dim, hidden_dim):
        super().__init__()
        self.embed = nn.Embedding(src_vocab_size, embed_dim, padding_idx=0)
        self.gru = nn.GRU(embed_dim, hidden_dim, batch_first=True)

    def forward(self, src):
        e = self.embed(src)
        outputs, hidden = self.gru(e)
        return outputs, hidden
```

`outputs`hình dạng`[batch, seq_len, hidden_dim]`, mỗi nhập vị trí một trạng thái ẩn.`hidden`hình dạng`[1, batch, hidden_dim]`, đối với bước cuối cùng.  Section 8 课说分类时对输出做池化,这里则保留最后隐藏状态作为上下文向量,忽略逐步输出.

### 步骤 2:解码器(Một trình giải mã)

```python
class Decoder(nn.Module):
    def __init__(self, tgt_vocab_size, embed_dim, hidden_dim):
        super().__init__()
        self.embed = nn.Embedding(tgt_vocab_size, embed_dim, padding_idx=0)
        self.gru = nn.GRU(embed_dim, hidden_dim, batch_first=True)
        self.fc = nn.Linear(hidden_dim, tgt_vocab_size)

    def forward(self, token, hidden):
        e = self.embed(token)
        out, hidden = self.gru(e, hidden)
        logits = self.fc(out)
        return logits, hidden
```

解码器每次调用推进一步──输入 là một tập hợp từ ngữ và hiện tại ẩn trạng,输出 là logs biểu表 từ ngữ của next một từ ngữ và更新后的 ẩn trạng──

### 步骤 3:带教师强制的训练循环(Bộ tập luyện với giáo viên buộc)

```python
def train_batch(encoder, decoder, src, tgt, bos_id, optimizer, teacher_forcing_ratio=0.9):
    optimizer.zero_grad()
    _, hidden = encoder(src)
    batch_size, tgt_len = tgt.shape
    input_token = torch.full((batch_size, 1), bos_id, dtype=torch.long)
    loss = 0.0
    loss_fn = nn.CrossEntropyLoss(ignore_index=0)

    for t in range(tgt_len):
        logits, hidden = decoder(input_token, hidden)
        step_loss = loss_fn(logits.squeeze(1), tgt[:, t])
        loss += step_loss
        use_teacher = torch.rand(1).item() < teacher_forcing_ratio
        if use_teacher:
            input_token = tgt[:, t].unsqueeze(1)
        else:
            input_token = logits.argmax(dim=-1)

    loss.backward()
    optimizer.step()
    return loss.item() / tgt_len
```

2 yếu tố có giá trị được giải thích:`ignore_index=0`跳过填充词元的损失;`teacher_forcing_ratio`là tỷ lệ dự đoán thực tế thay vì mô hình. Từ 1.0, bắt đầu bắt đầu bắt đầu bắt đầu bắt đầu bắt đầu, trong đào tạo dần giảm xuống khoảng 0.5, để giảm sự phân biệt phơi sáng.

### Bước 4: tham lam, tham lam)

```python
@torch.no_grad()
def greedy_decode(encoder, decoder, src, bos_id, eos_id, max_len=50):
    _, hidden = encoder(src)
    batch_size = src.shape[0]
    input_token = torch.full((batch_size, 1), bos_id, dtype=torch.long)
    output_ids = []
    for _ in range(max_len):
        logits, hidden = decoder(input_token, hidden)
        next_token = logits.argmax(dim=-1)
        output_ids.append(next_token)
        input_token = next_token
        if (next_token == eos_id).all():
            break
    return torch.cat(output_ids, dim=1)
```

贪心解码(Greedy decoding) Mỗi bước chọn概率最高的词元, nhưng có thể偏离方向: một khi được chọn thì không thể nhận được.**束搜索（Beam search）**保留前 `k`个部分序列, cho đến cuối cùng lại chọn điểm cao nhất của toàn bộ序列──常用束宽为 3-5──

### 步骤 5:演示瓶(The bottleneck, được chứng minh)

Trong nhiệm vụ chơi game`[a, b, c, d, e]`, mục tiêu cũng vậy `[a, b, c, d, e]` dần tăng độ dài của chuỗi, tỷ lệ quan sát

```
seq_len=5   复制准确率: 98%
seq_len=10  复制准确率: 91%
seq_len=20  复制准确率: 62%
seq_len=40  复制准确率: 23%
```

Một GRU  trạng thái ẩn không thể nhớ được 40 từ nhập. Thông tin tồn tại trong mỗi bước của bộ lập trình, nhưng bộ giải mã chỉ nhìn thấy trạng thái cuối cùng.

## 实际应用( Sử dụng nó)

PyTorch 提供基于 `nn.Transformer`和 `nn.LSTM`模板──Hugging Face 的 模板`transformers`库 cung cấp các mô hình mã hóa hoàn chỉnh được đào tạo trên hàng tỷ từ, chẳng hạn như BART、T5、mBART、NLLB。

```python
from transformers import AutoTokenizer, AutoModelForSeq2SeqLM

tok = AutoTokenizer.from_pretrained("facebook/bart-base")
model = AutoModelForSeq2SeqLM.from_pretrained("facebook/bart-base")

src = tok("Translate this to French: Hello, how are you?", return_tensors="pt")
out = model.generate(**src, max_new_tokens=50, num_beams=4)
print(tok.decode(out[0], skip_special_tokens=True))
```

现代编码器解码器用变压器 取代 RNN──高层结构, tức编码器、解码器、逐词元生成, giống như bài luận 2014 seq2seq; khác nhau với các mô-đun trong cơ chế──

### 何时仍使用基于RNN的 seq2seq(Khi nào vẫn cần tiếp cận seq2seq dựa trên RNN)

Các dự án mới hầu như không chọn nó, ngoại lệ cụ thể bao gồm:

- Trong có giới trong lưu trữ từng từ tiêu dùng nhập khẩu.
- Transformer trong bộ nhớ không thể chịu được chi phí thiết bị
- Học... hiểu 编码器 解码器瓶, là hiểu 变形 为何胜出最快路

### 暴露偏差及其缓解办法 (khả năng giảm thiểu sự thiên vị về tiếp xúc)

- **计划采样（Scheduled sampling）。**trước từ trong quá trình tập luyện, giảm tỷ lệ giáo viên bắt buộc, để mô hình học học tập phục hồi khỏi những sai lầm của mình.
- **最小风险训练（Minimum risk training）。**基于句级 BLEU 分数而非词元级交叉训练, gần hơn với mục tiêu thực tế.
- **强化学习微调（Reinforcement learning fine-tuning）。**用标标奖序列生成器,现代 LLM 的人类反强化学习(RLHF) sẽ sử dụng nó。

三种方法也都适用于基于变压器的生成.

## 交付成果(Ship It)

保存为 `outputs/prompt-seq2seq-design.md`- Có thể là:

```markdown
---
name: seq2seq-design
description: 为给定任务设计序列到序列（Sequence-to-sequence）流水线。
phase: 5
lesson: 09
---

根据任务（翻译、摘要、释义改写、问题改写），输出：

1. 架构：默认使用预训练 Transformer 编码器–解码器（BART、T5、mBART、NLLB），仅在特定约束下选 RNN seq2seq。
2. 起始检查点：给出名称（`facebook/bart-base`、`google/flan-t5-base`、`facebook/nllb-200-distilled-600M`），与任务和语言覆盖匹配。
3. 解码策略：确定性输出用贪心，质量优先用束搜索（束宽 4-5），多样性优先用带温度的采样，用一句话解释。
4. 交付前应验证的一种失效情况：暴露偏差表现为较长输出的生成漂移，抽取 20 个长度位于第 90 百分位的输出，人工检查。

平行样本不足一百万时，拒绝推荐从零训练 seq2seq。对使用贪心解码生成用户可见内容的流水线，指出其脆弱性，因为贪心会重复、陷入循环。
```

## 练习(Các bài tập)

1. **简单。**实现玩具复制任务,在目标等于源输出对上训练 GRU seq2seq,测量长度 5、10、20 时的准确率,复现瓶──
2. **中等。**添加束宽为 3 的束搜索解码── 在小型平行语料上测量 BLEU,与贪心比较──记录束搜索在哪些位置胜出,通常是最后几个词,以及哪里没有差异──
3. **困难。**Trong 10k cho các bản dịch chuyển dữ liệu`facebook/bart-base`❖ đối với các đầu vào, so sánh mô hình nhỏ调 với mô hình cơ bản, báo cáo BLEU, và chọn 10 ví dụ định tính.

## 关键术语(Key Terms)

| 术语 | 常见说法 | 实际含义 |
|------|-----------------|-----------------------|
| 编码器（Encoder） | 输入 RNN | 读取源，生成逐步隐藏状态及最终上下文向量。 |
| 解码器（Decoder） | 输出 RNN | 从上下文向量初始化，逐个生成目标词元。 |
| 上下文向量（Context vector） | 摘要 | 编码器最终隐藏状态，大小固定，正是注意力解决的瓶颈。 |
| 教师强制（Teacher forcing） | 使用真实词元 | 训练时输入真实的前一词元，使学习稳定。 |
| 暴露偏差（Exposure bias） | 训练与测试差距 | 用真实词元训练的模型从未练习如何从自身错误中恢复。 |
| 束搜索（Beam search） | 更好的解码 | 每步保留前 k 个部分序列，而非贪心地直接选定。 |

## 延伸阅读(Vì tiếp tục đọc)

- [Sutskever、Vinyals、Le（2014）：使用神经网络进行序列到序列学习（Sequence to Sequence Learning with Neural Networks）](https://arxiv.org/abs/1409.3215):seq2seq 原始论文,共四页──
- [Cho 等（2014）：使用 RNN 编码器–解码器学习短语表示以进行统计机器翻译（Learning Phrase Representations using RNN Encoder-Decoder for Statistical Machine Translation）](https://arxiv.org/abs/1406.1078): giới thiệu GRU với mã hóa 解码器框架
- [Bahdanau、Cho、Bengio（2014）：联合学习对齐与翻译的神经机器翻译（Neural Machine Translation by Jointly Learning to Align and Translate）](https://arxiv.org/abs/1409.0473): chú ý bài viết, 本课后马上阅读。
- [PyTorch 从零实现 NLP 教程（NLP from Scratch）](https://pytorch.org/tutorials/intermediate/seq2seq_translation_tutorial.html): có thể xây dựng theo dõi thêm chú ý
