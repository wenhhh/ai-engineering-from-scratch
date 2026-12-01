# Evidence: cheatsheets/tokenization.md

缩写: N19 = phases/05-nlp-foundations-to-advanced/19-subword-tokenization, T1 = phases/10-llms-from-scratch/01-tokenizers, T2 = phases/10-llms-from-scratch/02-building-a-tokenizer, C30 = phases/19-capstone-projects/30-bpe-tokenizer-from-scratch, C31 = phases/19-capstone-projects/31-tokenized-dataset-sliding-window.

## 核心任务 (task-table, 8)
- train(tokenizer, <corpus>, target_vocab_size=320): C30/code/main.py:303,305
- encode(tokenizer, text, allow_special=True): C30/code/main.py:182-186,333
- decode(tokenizer, ids): C30/code/main.py:220,315
- unicodedata.normalize("NFKC", text): T2/docs/en.md:291
- tiktoken.get_encoding("cl100k_base") 与 enc.encode(text): T1/docs/en.md:389,392
- tokenizer.train(["corpus.txt"], trainer): T1/docs/en.md:411-412
- spm.SentencePieceTrainer.train(input="corpus.txt", vocab_size=8000)（略去其余参数）: N19/docs/en.md:89-92
- AutoTokenizer.from_pretrained("meta-llama/Llama-3.1-8B"): T1/docs/en.md:426

## 分词与数据流水线 (architecture, 8 nodes, 7 edges)
- 原始文本输入: T2/docs/en.md:37
- NFKC 归一化: T2/docs/en.md:37, 55
- 预分词拆分为独立块: T2/docs/en.md:38, 56
- BPE 合并与合并规则表: T2/docs/en.md:39, 57
- 特殊词元固定 ID: T2/docs/en.md:40, 58
- 词元 ID 扁平列表: T2/docs/en.md:41; C31/docs/en.md:34
- PyTorch 数据集（T+1 窗口切片）: C31/docs/en.md:39, 68
- DataLoader 随机打乱，形状 B x T: C31/docs/en.md:42-43, 78

## 训练 BPE 合并表 (annotated-code, 14 lines)
- initialize、_build_initial_units 与 while 循环: C30/code/main.py:116-118
- _count_pairs 按词频加权统计: C30/code/main.py:80-85,119
- max_count、candidates、best（平局字典序打破）: C30/code/main.py:112-114,122-124
- pairs[best] < 2 时终止循环: C30/code/main.py:125-126
- _add_token、merges[best]、_apply_merge_to_corpus: C30/code/main.py:127-131
- 先 256 字节后特殊词元（因篇幅略去 120-121 行空对判断）: C30/code/main.py:56-63

## 编码新文本流程 (flow, 7)
1. allow_special 将字面特殊串映射为保留 ID: C30/docs/en.md:85, code/main.py:192-210
2. _pretokenize 切分空白与非空白段: C30/code/main.py:66-73
3. 片段转为 UTF-8 字节 ID 序列: C30/code/main.py:76-77,156
4. 查找排名最靠前的合并对: C30/docs/en.md:74, code/main.py:160-174
5. 替换为合并后的新 ID: C30/code/main.py:177-178
6. 无可用合并时停止: C30/docs/en.md:74, code/main.py:175-176
7. 按序拼接全部片段 ID: C30/code/main.py:213-217

## 滑动窗口数据集 (annotated-code, 9 lines)
- usable 与 1 + usable // stride 返回逻辑: C31/code/main.py:178-181
- start、end、window 与输入/目标返回: C31/code/main.py:191-194
- torch.Generator 与 manual_seed(base_seed + epoch): C31/code/main.py:206-207
- inputs, targets = next(iter(loader))（形状 (B, T)）: C31/code/main.py:281,286-287

## 算法与公式 (concepts, 8)
- BPE 定义: T1/docs/en.md:57
- 字节级 256 基础表消除未知词元: T1/docs/en.md:126
- WordPiece 合并准则与 ## 前缀: T1/docs/en.md:139-140,145
- Unigram 裁剪逻辑: N19/docs/en.md:26
- SentencePiece 原生 Unicode 与 ▁ 空格: N19/docs/en.md:30
- tiktoken 不支持训练: N19/docs/en.md:30
- 复杂度 O(n · |merges|): N19/docs/en.md:82
- 滑动窗口数量公式: C31/docs/en.md:90

## 默认值与词表规模 (defaults, 8)
- 256 字节，0x00 至 0xFF: C30/docs/en.md:27,49
- GPT-2 共 50,257 = 256 + 50,000 + 1: N19/docs/en.md:24
- WordPiece 30,522: T1/docs/en.md:152
- Llama 3 128,256: T1/docs/en.md:162,196
- o200k_base 200,019: T1/docs/en.md:132
- character_coverage 0.9995，日语 0.995: N19/docs/en.md:94
- stride 默认等于 context_length: C31/code/main.py:168-169
- num_workers 默认 0: C31/code/main.py:214, docs/en.md:86

## 故障排查 (8)
- 词表漂移，CI 校验哈希: N19/docs/en.md:118
- 空格歧义设 add_special_tokens 与 add_prefix_space: N19/docs/en.md:119
- 对话模板不匹配: T2/docs/en.md:139
- 多语言欠训膨胀 5–10x: N19/docs/en.md:120, T1/docs/en.md:203
- \p{L} 需要 regex 模块: T2/docs/en.md:207
- 开关关闭时特殊词元拆为字节: C30/docs/en.md:85
- 未知 ID 触发 KeyError: C30/code/main.py:227-228
- 丢弃末尾不足长度的窗口: C31/docs/en.md:47

## 术语表 (glossary, 8)
- BPE 词条: T1/docs/en.md:463
- NFKC 词条: T2/docs/en.md:55,434
- 合并表词条: T1/docs/en.md:469
- 预分词词条: T2/docs/en.md:433, C30/docs/en.md:51
- 膨胀率 1.0 最优: T1/docs/en.md:467
- 压缩比词条: T1/docs/en.md:471
- 对话模板词条: T2/docs/en.md:435
- 特殊词元词条: T2/docs/en.md:436

## 常见问答 (qa, 5)
- 字节基础字母表原因: C30/docs/en.md:27,49
- 预分词原因: C30/docs/en.md:51
- 按排名顺序合并原因: C30/docs/en.md:76
- 词表大小权衡: T1/docs/en.md:184-186, T2/docs/en.md:416
- 洗牌随机种子原因: C31/docs/en.md:78

## 实践提示 (6)
- 往返编解码测试: C30/docs/en.md:91
- 在留出文本测算压缩比: T1/docs/en.md:320
- 构建期一次编码全语料: C31/docs/en.md:71
- 文档间插入 <|endoftext|>: C31/docs/en.md:96
- 步幅等于上下文长度: C31/docs/en.md:53
- 按参数规模选词表经验值: N19/docs/en.md:135
