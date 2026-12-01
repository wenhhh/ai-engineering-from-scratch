---
id: tokenization
title: 分词与 BPE 编码
code: TB
subtitle: 训练、编码与解码字节级 BPE 分词器，并将词元 ID 流切分为固定长度的训练滑动窗口。
hue: 45
sources: phases/05-nlp-foundations-to-advanced/19-subword-tokenization, phases/10-llms-from-scratch/01-tokenizers, phases/10-llms-from-scratch/02-building-a-tokenizer, phases/19-capstone-projects/30-bpe-tokenizer-from-scratch, phases/19-capstone-projects/31-tokenized-dataset-sliding-window
source_hash: 8c8666fb0835bd0e
---

## 核心任务
type: task-table
from: phases/19-capstone-projects/30-bpe-tokenizer-from-scratch/code/main.py, phases/10-llms-from-scratch/01-tokenizers/docs/en.md, phases/10-llms-from-scratch/02-building-a-tokenizer/docs/en.md, phases/05-nlp-foundations-to-advanced/19-subword-tokenization/docs/en.md

| 任务 | 代码 |
|---|---|
| 训练字节级 BPE 分词器 | `train(tokenizer, <corpus>, target_vocab_size=320)` |
| 保留特殊词元的文本编码 | `encode(tokenizer, text, allow_special=True)` |
| 将词元 ID 解码回文本 | `decode(tokenizer, ids)` |
| 预先执行 Unicode 归一化 | `unicodedata.normalize("NFKC", text)` |
| 使用 tiktoken 进行编码 | `enc = tiktoken.get_encoding("cl100k_base")` 后 `enc.encode(text)` |
| 使用 HF tokenizers 训练 | `tokenizer.train(["corpus.txt"], trainer)` |
| 训练 SentencePiece 分词器 | `spm.SentencePieceTrainer.train(input="corpus.txt", vocab_size=8000)` |
| 加载预训练模型分词器 | `AutoTokenizer.from_pretrained("meta-llama/Llama-3.1-8B")` |

## 分词与数据流水线
type: architecture
from: phases/10-llms-from-scratch/02-building-a-tokenizer/docs/en.md, phases/19-capstone-projects/31-tokenized-dataset-sliding-window/docs/en.md

```arch
node | raw | 1,1 | 原始文本 |
node | norm | 2,1 | 归一化 | NFKC
node | pre | 3,1 | 预分词 | 切分独立块
node | bpe | 4,1 | BPE 合并 | 合并规则表
node | spec | 4,2 | 特殊词元 | 固定保留 ID
node | ids | 3,2 | 词元 ID 流 | 扁平 ID 列表
node | ds | 2,2 | PyTorch 数据集 | T+1 窗口切片
node | dl | 1,2 | DataLoader | 随机打乱, B x T
edge | raw | norm |
edge | norm | pre |
edge | pre | bpe |
edge | bpe | spec |
edge | spec | ids |
edge | ids | ds | 切片
edge | ds | dl | 组批
```

## 训练 BPE 合并表
type: annotated-code
lang: python
from: phases/19-capstone-projects/30-bpe-tokenizer-from-scratch/code/main.py

```python
tokenizer.initialize(specials)                 # 先加入 256 字节，再加入特殊词元
units = _build_initial_units(corpus)           # 字节元组到词频的映射
while tokenizer.vocab_size < target_vocab_size:
    pairs = _count_pairs(units)                # 按单词出现次数加权统计相邻对
    max_count = max(pairs.values())
    candidates = sorted(p for p, c in pairs.items() if c == max_count)
    best = candidates[0]                       # 频次相同时按字典序打破平局
    if pairs[best] < 2:
        break                                  # 已无重复出现的相邻字节对
    new_id = tokenizer._add_token(
        tokenizer.vocab[best[0]] + tokenizer.vocab[best[1]]
    )                                          # 分配下一个空闲词元 ID
    tokenizer.merges[best] = new_id            # 写入顺序即合并优先级排名
    units = _apply_merge_to_corpus(units, best, new_id)
```

## 编码新文本流程
type: flow
from: phases/19-capstone-projects/30-bpe-tokenizer-from-scratch/docs/en.md, phases/19-capstone-projects/30-bpe-tokenizer-from-scratch/code/main.py

1. **Specials**: 开启 `allow_special=True` 时，字面特殊串直接映射为保留 ID。
2. **Pre-tokenize**: `_pretokenize` 将文本拆分为空白片段与单词片段。
3. **Bytes**: 每个片段先转为对应的 UTF-8 字节 ID 序列。
4. **Rank**: 在当前片段中找出合并表里排名（Rank）最靠前的相邻对。
5. **Merge**: 将该相邻对替换为合并后的新词元 ID。
6. **Repeat**: 循环合并，直到合并表中再无规则可适用。
7. **Join**: 按原始先后顺序拼接所有片段的 ID 列表。

## 滑动窗口数据集
type: annotated-code
lang: python
from: phases/19-capstone-projects/31-tokenized-dataset-sliding-window/code/main.py

```python
usable = num_ids - (context_length + 1)        # 计算可用总窗口数（count_windows）
return 1 + usable // stride                    # usable < 0 时直接返回 0
start = index * self.stride                    # 定位当前切片起点（__getitem__）
end = start + self.context_length + 1          # 每次取出 T+1 个词元 ID
window = self.ids[start:end]
return window[:-1].clone(), window[1:].clone()  # 分别为模型输入与右移目标
generator = torch.Generator()
generator.manual_seed(base_seed + epoch)       # 固定种子确保重跑洗牌顺序一致
inputs, targets = next(iter(loader))           # 形状均为 (B, T)
```

## 算法与公式
type: concepts
from: phases/10-llms-from-scratch/01-tokenizers/docs/en.md, phases/05-nlp-foundations-to-advanced/19-subword-tokenization/docs/en.md, phases/19-capstone-projects/31-tokenized-dataset-sliding-window/docs/en.md

- **BPE**: 反复合并语料中最高频的相邻词元对，直至达到目标词表大小。
- **字节级 BPE**: 基础词表严格为 256 个字节，永远不会出现未知词元（UNK）。
- **WordPiece**: 按 `count(AB) / (count(A) * count(B))` 选择合并，续接子词带 `##` 前缀。
- **Unigram**: 从超大词表起步，逐步删去对语料对数似然损失最小的词元。
- **SentencePiece**: 直接在原始 Unicode 流上训练 BPE 或 Unigram，空格记为 `▁`。
- **tiktoken**: 面向已构建词表的高速编码器，不提供从零训练功能。
- **朴素编码复杂度**: 单个词的编码时间复杂度为 $O(n \cdot \lvert \text{merges} \rvert)$。
- **窗口数量公式**: 对 N 个 ID、上下文 T、步幅 S，窗口数为 `max(0, 1 + (N - (T + 1)) // S)`。

## 默认值与词表规模
type: defaults
from: phases/19-capstone-projects/30-bpe-tokenizer-from-scratch/docs/en.md, phases/05-nlp-foundations-to-advanced/19-subword-tokenization/docs/en.md, phases/10-llms-from-scratch/01-tokenizers/docs/en.md, phases/19-capstone-projects/31-tokenized-dataset-sliding-window/code/main.py

| 设置项 | 默认值 | 说明 |
|---|---|---|
| 字节基础字母表 | 256 | 对应 0x00 至 0xFF 全部字节 |
| GPT-2 词表大小 | 50,257 | 256 字节 + 50,000 合并 + 1 个特殊词元 |
| BERT WordPiece 词表 | 30,522 | 使用 `##` 作为词内续接前缀 |
| Llama 3 词表大小 | 128,256 | 字节级 BPE 词表 |
| GPT-4o 词表大小 | 200,019 | `o200k_base` 编码 |
| SentencePiece `character_coverage` | 0.9995 | 日语语料通常调至 0.995 |
| `SlidingWindowDataset` `stride` | context_length | `stride` 为 `None` 时默认不重叠 |
| `make_dataloader` `num_workers` | 0 | 直接切片内存张量无需多进程 |

## 故障排查
type: troubleshooting
from: phases/05-nlp-foundations-to-advanced/19-subword-tokenization/docs/en.md, phases/10-llms-from-scratch/02-building-a-tokenizer/docs/en.md, phases/19-capstone-projects/30-bpe-tokenizer-from-scratch/docs/en.md, phases/19-capstone-projects/30-bpe-tokenizer-from-scratch/code/main.py, phases/19-capstone-projects/31-tokenized-dataset-sliding-window/docs/en.md

| 现象 | 原因 | 修复方法 |
|---|---|---|
| 模型上线后输出全是乱码 | 用词表 A 训练却用词表 B 部署 | 在 CI 中校验分词器文件哈希 |
| `"hello"` 与 `" hello"` ID 不同 | 前导空格归属存在歧义 | 显式设置 `add_special_tokens` 与 `add_prefix_space` |
| 对话模型回复乱序或胡言乱语 | 推理对话模板与训练时不一致 | 严格逐字节对齐训练所用模板 |
| 非拉丁语种消耗 5–10 倍词元 | 词表过度偏向英文语料 | 扩充词表并在多语料上重新训练 |
| 正则 `\p{L}` 模式报错失败 | 标准库 `re` 不支持 Unicode 属性转义 | 改用第三方 `regex` 库 |
| 特殊词元被拆成普通字节 | `allow_special` 开关未开启 | 编码时传入 `allow_special=True` |
| 解码报 `KeyError` 未知 ID | 传入了不属于该词表的 ID | 仅解码由同一分词器产出的 ID |
| 最后一个训练窗口丢失 | 末尾剩余不足 `T+1` 个 ID | 属预期行为，切片器会丢弃不足长度的尾部 |

## 术语表
type: glossary
from: phases/10-llms-from-scratch/01-tokenizers/docs/en.md, phases/10-llms-from-scratch/02-building-a-tokenizer/docs/en.md, phases/05-nlp-foundations-to-advanced/19-subword-tokenization/docs/en.md

- **BPE**: 字节对编码（Byte Pair Encoding），迭代合并最高频相邻对。
- **NFKC**: Unicode 兼容性归一化，将如 `"fi"` 连字拆回普通字符 `"fi"`。
- **合并表（Merge table）**: 有序的合并对列表，它本身就定义了整个分词器。
- **预分词（Pre-tokenization）**: 在 BPE 之前先切分文本，防止跨词边界合并短语。
- **膨胀率（Fertility）**: 平均每个单词切出的词元数，1.0 为理想值。
- **压缩比（Compression ratio）**: 生成词元数除以输入字节数，越低压缩越高效。
- **对话模板（Chat template）**: 将多轮消息列表格式化为模型专用扁平词元序列的规范。
- **特殊词元（Special tokens）**: 绕过 BPE 拆分的保留 ID，如 `[BOS]`、`[EOS]`、`[PAD]`。

## 常见问答
type: qa
from: phases/19-capstone-projects/30-bpe-tokenizer-from-scratch/docs/en.md, phases/10-llms-from-scratch/01-tokenizers/docs/en.md, phases/19-capstone-projects/31-tokenized-dataset-sliding-window/docs/en.md

- **为什么使用字节级基础字母表？** 任何 UTF-8 输入在合并前都能完整落入词表，彻底消除未知词元。
- **为什么要先做预分词？** 不预分词会让合并跨过词边界，把常见词组塞满宝贵的词表空间。
- **为什么必须按合并表排名顺序编码？** 这样才能保证编码过程确定且与训练结果严格一致。
- **词表选大还是选小？** 大词表序列更短、推理更快，但嵌入层矩阵参数量会显著增大。
- **为什么要为数据洗牌固定随机种子？** 这样调某一个超参对比两次实验时，看到的数据顺序完全一致。

## 实践提示
type: tips
from: phases/19-capstone-projects/30-bpe-tokenizer-from-scratch/docs/en.md, phases/10-llms-from-scratch/01-tokenizers/docs/en.md, phases/19-capstone-projects/31-tokenized-dataset-sliding-window/docs/en.md, phases/05-nlp-foundations-to-advanced/19-subword-tokenization/docs/en.md

- 务必用未见文本、Emoji 表情以及字面 `<|endoftext|>` 测试编解码往返一致。
- 在留出测试集上测量压缩比，切勿只在训练语料上测算。
- 数据构建期一次性完成全语料编码，训练时只对 ID 流做切片。
- 不同文档之间务必插入 `<|endoftext|>` 结束符 ID 隔离。
- 大规模预训练语料可将滑动步幅 `stride` 设为等于上下文长度。
- 按模型规模选词表：1B 以下约 3.2 万，1–10B 常用 5–10 万。
