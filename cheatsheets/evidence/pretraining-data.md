# Evidence: cheatsheets/pretraining-data.md

缩写: L03 = phases/10-llms-from-scratch/03-data-pipelines, L31 = phases/19-capstone-projects/31-tokenized-dataset-sliding-window, L42 = phases/19-capstone-projects/42-large-corpus-downloader, L43 = phases/19-capstone-projects/43-hdf5-tokenized-corpus. d = docs/en.md, c = code/main.py, t = code/tests.

## 核心任务 (task-table, 8)
- 运行演示 python3 code/main.py: L31/c:9, L42/c:10, L43/c:14
- 运行测试 python3 -m unittest discover code/tests -v: L42/t/test_downloader.py:3, L43/t/test_hdf5_corpus.py:3
- deduplicate(filtered_docs, threshold=0.8): L03/c:353
- pack_sequences(token_ids, seq_length, pad_id=0): L03/c:167
- process_shard(plan, downloader, dedup, manifest): L42/c:459-464, 526
- pipeline.write_corpus(shards): L43/c:517
- validate_corpus(entries): L43/c:523
- store.get_slice(start, stop): L43/c:303

## 从语料到训练批次 (architecture, 8 nodes, 7 edges)
- Shard URLs 与 ShardPlanner: L42/d:29, 70
- StreamingDownloader 支持 Range 断点续传: L42/d:71
- ZstdDocIterator 每行一篇文档: L42/d:72
- 基于 MinHasher 与 LSHIndex 去重: L42/d:73-75
- manifest.json 记录分片 sha256: L42/d:60, 76
- HDF5ShardWriter 每分片一个 HDF5: L43/d:68, 99
- MmapTokenStore 支持 swmr 读取: L43/d:53, 70
- SlidingWindowDataloader 输出 input 与 target: L43/d:57, 71
- 连线 get_slice、shards.json 与 JSONL 分片: L43/d:70, 49, 101, 29

## 清洗与质量过滤 (annotated-code, 9 lines)
- clean_text 正则清洗规则: L03/c:8-14, L03/d:197-203
- quality_filter 函数签名与默认值: L03/c:17, L03/d:205
- 过滤残页、全大写垃圾与特殊符号噪声: L03/d:218

## 清洗流水线阶段 (flow, 6)
1. HTML 剥离仅留可见正文: L03/d:83
2. fastText lid.176.bin 语言识别 0.8 阈值: L03/d:85
3. 基于维基百科模型计算困惑度过滤: L03/d:87
4. MinHash 加 LSH 去重，阈值 0.8: L03/d:97, 125
5. 正则与 NER 移除 PII: L03/d:91
6. 每篇文档末尾追加 tokenizer.eos_id: L03/d:301

## 滑动窗口数据集 (annotated-code, 5 lines)
- SlidingWindowDataset(ids, context_length=16, stride=8): L31/c:252-253, 265
- stride 为 None 时等于 context_length: L31/c:168-169
- count_windows 计算 1 + usable // stride: L31/c:177-181
- 切片 window[:-1] 与 window[1:]: L31/c:194
- make_dataloader(ds, batch_size=4, base_seed=7, epoch=0): L31/c:254-255, 280
- generator.manual_seed(base_seed + epoch): L31/c:207

## 断点续传下载流程 (flow, 6)
1. 读取 .partial.json 与 .zst 路径: L42/c:278-279
2. _verify_partial 校验大小与 sha256_prefix_hex: L42/c:295-310
3. 校验不匹配时删除并从零重启: L42/c:332-336, L42/d:50
4. 发送 Range bytes={resume_from}- 并用 ab 模式打开: L42/c:340, 364
5. 校验状态码 206 与 Content-Range，否则完整 GET: L42/c:349-363
6. 先 os.replace 写检查点 _write_checkpoint 再 out.write(buf): L42/c:290-293, 378-379

## 去重与过滤默认参数 (defaults, 8)
- min_words 50 过滤残页: L03/c:17, 19
- max_ratio_caps 0.3 过滤全大写垃圾: L03/c:17, 22
- max_ratio_special 0.1 过滤符号噪声: L03/c:17, 25
- threshold 0.8 丢弃副本的 Jaccard 阈值: L03/c:61, 90
- num_hashes 128 签名长度: L03/c:61, 37
- bands 16（第 03 课）与 DEFAULT_BANDS = 32（第 42 课）: L03/c:61, 50, L42/c:40
- DEFAULT_SHINGLE_WIDTH 5 与演示 shingle_width=3: L42/c:41, 521
- CHUNK_BYTES 1 << 16: L42/c:38

## 存储默认配置 (defaults, 6)
- DEFAULT_CHUNK_SIZE 8192 与演示 chunk_size=512: L43/c:39, 515
- DEFAULT_WINDOW_SIZE 64 读取 window_size + 1: L43/c:40, L43/d:57
- BOUNDARY_TOKEN_ID 0: L43/c:41
- TOKEN_DTYPE np.uint16 字节偏移加 1: L43/c:42, 80, 87
- maxshape (None,): L43/c:133, L43/d:45
- libver "latest" 启用 SWMR: L43/c:129, L43/d:93

## 核心数值与公式 (concepts, 8)
- 窗口数量计算公式: L31/d:90
- 步长 T // 2 翻倍、步长 1 放大 T 倍: L31/d:53
- 碰撞率 1 - (1 - s^r)^b 与 k = b * r: L42/d:56
- 阈值 (1/b)^(1/r)，b=32 r=4 时约 0.42: L42/c:170-172
- 每词元约 3-4 个字符: L03/d:389
- 低于 90% 序列利用率浪费算力: L03/d:391
- Llama 团队剔除约 38% 网页数据: L03/d:127
- Chinchilla 等比例扩展法则: L03/d:173

## 故障排查 (troubleshooting, 8)
- 续传损坏源于偏移与文件不一致，先查 sha256 前缀: L42/d:21, 50
- 忽略 Range 且状态非 206 时回退完整 GET: L42/c:349-363
- 断电反转写入顺序，必须先写检查点: L42/d:92
- 读取器踏入零填充区需在 token_count 截断: L43/d:89
- "file is locked" 需设 libver="latest" 且结构定型后再开 swmr_mode: L43/d:93, L43/c:137
- 分块不对齐吞吐减半，应取 window_size 倍数: L43/d:87
- 无随机种子导致曲线分叉，每轮传 base_seed: L31/d:78-80
- bands 必须整除 num_hashes 否则报 ValueError: L42/c:176-177

## 常见问题 (qa, 6)
- 填充词元浪费算力: L03/d:133
- 块对角掩码隔离不同文档: L03/d:158
- 切片器丢弃不足一窗的末尾残段: L31/d:47
- 分词前先去重避免重复开销: L42/d:105
- 墓碑标记保留指向保留副本的链接: L42/d:96
- 每分片独立 HDF5 使崩溃最多损毁单分片: L43/d:23, 99

## 实用提示 (tips, 5)
- 读取 shards.json 而非遍历目录: L43/d:101
- 核对 manifest.lock 中的 manifest sha256: L42/d:98, 118
- 每次扩容后调用 dataset.flush(): L43/d:93
- 攒够块再扩容写入而非逐篇写入: L43/d:23
- 步长通常设为等于上下文长度: L31/d:53
