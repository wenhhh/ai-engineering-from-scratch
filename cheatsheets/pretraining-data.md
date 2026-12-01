---
id: pretraining-data
title: 预训练数据流水线
code: PP
subtitle: 清洗、去重、下载、分词、分片并滑窗构建预训练语料库，附课程 Python 实现。
hue: 28
sources: phases/10-llms-from-scratch/03-data-pipelines, phases/19-capstone-projects/31-tokenized-dataset-sliding-window, phases/19-capstone-projects/42-large-corpus-downloader, phases/19-capstone-projects/43-hdf5-tokenized-corpus
source_hash: 4e29cc278516394f
---

## 核心任务
type: task-table
from: phases/10-llms-from-scratch/03-data-pipelines/code/main.py, phases/19-capstone-projects/31-tokenized-dataset-sliding-window/code/main.py, phases/19-capstone-projects/42-large-corpus-downloader/code, phases/19-capstone-projects/43-hdf5-tokenized-corpus/code

| 任务 | 代码 |
|---|---|
| 运行课程演示 | `python3 code/main.py` |
| 运行单元测试 | `python3 -m unittest discover code/tests -v` |
| 去除近似重复文档 | `deduplicate(filtered_docs, threshold=0.8)` |
| 将词元 ID 打包为定长序列 | `pack_sequences(token_ids, seq_length, pad_id=0)` |
| 下载并处理单个分片 | `process_shard(plan, downloader, dedup, manifest)` |
| 写入 HDF5 分片文件 | `pipeline.write_corpus(shards)` |
| 校验分片哈希完整性 | `validate_corpus(entries)` |
| 读取指定范围词元切片 | `store.get_slice(start, stop)` |

## 从语料到训练批次
type: architecture
from: phases/19-capstone-projects/42-large-corpus-downloader/docs/en.md, phases/19-capstone-projects/43-hdf5-tokenized-corpus/docs/en.md

```arch
node | url | 1,1 | 分片 URL | ShardPlanner | client
node | dl | 2,1 | StreamingDownloader | Range 断点续传 | process
node | zst | 3,1 | ZstdDocIterator | 每行一篇文档 | process
node | dedup | 4,1 | 去重器 | MinHasher + LSHIndex | process
node | man | 4,2 | manifest.json | 分片 sha256 | store
node | h5 | 3,2 | HDF5ShardWriter | 每分片一个 .h5 | store
node | store | 2,2 | MmapTokenStore | swmr 读取 | store
node | win | 1,2 | SlidingWindowDataloader | input, target | gpu
edge | url | dl | GET
edge | dl | zst | 字节流
edge | zst | dedup | 文档
edge | dedup | man | 判定
edge | man | h5 | JSONL 分片
edge | h5 | store | shards.json
edge | store | win | get_slice
```

## 清洗与质量过滤
type: annotated-code
lang: python
from: phases/10-llms-from-scratch/03-data-pipelines/code/main.py, phases/10-llms-from-scratch/03-data-pipelines/docs/en.md

```python
def clean_text(text):
    text = re.sub(r"<[^>]+>", "", text)  # 剥离 HTML 标签
    text = re.sub(r"http\S+", "", text)  # 移除 URL 链接
    text = re.sub(r"[^\x20-\x7E\n]", "", text)  # 仅保留可打印 ASCII 字符
    text = re.sub(r"\n{3,}", "\n\n", text)  # 合并多余空行
    text = re.sub(r" {2,}", " ", text)  # 合并连续空格
    return text.strip()

def quality_filter(text, min_words=50, max_ratio_caps=0.3, max_ratio_special=0.1):
    ...  # 过滤过短残页、全大写垃圾文本与符号噪声
```

## 清洗流水线阶段
type: flow
from: phases/10-llms-from-scratch/03-data-pipelines/docs/en.md

1. **剥离 HTML**: 仅保留页面上的可见正文文本。
2. **语言识别**: 使用 fastText lid.176.bin，置信度低于 0.8 不视为纯净英文。
3. **质量过滤**: 相对维基百科语言模型困惑度过高通常属于垃圾文本。
4. **模糊去重**: MinHash 加 LSH，Jaccard 相似度高于 0.8 时保留一份副本。
5. **隐私脱敏**: 结构化 PII 用正则匹配，人名等实体用 NER 模型识别。
6. **分词与打包**: 在每篇文档末尾追加 `tokenizer.eos_id` 并拼接打包。

## 滑动窗口数据集
type: annotated-code
lang: python
from: phases/19-capstone-projects/31-tokenized-dataset-sliding-window/code/main.py

```python
ds = SlidingWindowDataset(ids, context_length=16, stride=8)  # stride 为 None 时等于 context_length
SlidingWindowDataset.count_windows(num_ids, context_length, stride)  # 公式 1 + usable // stride
x, y = ds[0]  # window[:-1], window[1:]
loader = make_dataloader(ds, batch_size=4, base_seed=7, epoch=0)
generator.manual_seed(base_seed + epoch)  # 同一种子保证相同采样顺序
```

## 断点续传下载流程
type: flow
from: phases/19-capstone-projects/42-large-corpus-downloader/code/main.py, phases/19-capstone-projects/42-large-corpus-downloader/docs/en.md

1. **StreamingDownloader**: 读取与 `<shard_id>.zst` 同目录的 `<shard_id>.partial.json`。
2. **_verify_partial**: 校验文件大小等于 `verified_bytes`，且 sha256 匹配 `sha256_prefix_hex`。
3. **校验失败**: 删除残留分片与检查点，从零字节重新下载。
4. **校验成功**: 发送 `Range: bytes={resume_from}-` 请求头，并以 `ab` 模式打开分片。
5. **响应检查**: 状态码必须为 206 且 `Content-Range` 匹配，否则回退完整 GET。
6. **逐块落盘**: 先通过 `os.replace` 执行 `_write_checkpoint`，再执行 `out.write(buf)`。

## 去重与过滤默认参数
type: defaults
from: phases/10-llms-from-scratch/03-data-pipelines/code/main.py, phases/19-capstone-projects/42-large-corpus-downloader/code/main.py

| 设置 | 默认值 | 说明 |
|---|---|---|
| `min_words` | 50 | 过短残页将被过滤 |
| `max_ratio_caps` | 0.3 | 全大写垃圾文本将被过滤 |
| `max_ratio_special` | 0.1 | 符号噪声文本将被过滤 |
| `threshold` | 0.8 | 判定并丢弃重复文档的 Jaccard 阈值 |
| `num_hashes` | 128 | MinHash 签名长度 |
| `bands` | 16 | 第 03 课默认值；第 42 课用 `DEFAULT_BANDS = 32` |
| `DEFAULT_SHINGLE_WIDTH` | 5 | 演示中使用 `shingle_width=3` |
| `CHUNK_BYTES` | `1 << 16` | 下载流式读取块大小 |

## 存储默认配置
type: defaults
from: phases/19-capstone-projects/43-hdf5-tokenized-corpus/code/main.py, phases/19-capstone-projects/43-hdf5-tokenized-corpus/docs/en.md

| 设置 | 默认值 | 说明 |
|---|---|---|
| `DEFAULT_CHUNK_SIZE` | 8192 | 演示中使用 `chunk_size=512` |
| `DEFAULT_WINDOW_SIZE` | 64 | 每次读取 `window_size + 1` 个词元 |
| `BOUNDARY_TOKEN_ID` | 0 | 文档之间的边界分隔符 |
| `TOKEN_DTYPE` | `np.uint16` | 字节 ID 整体偏移加 1 存储 |
| `maxshape` | `(None,)` | 支持动态扩容的 HDF5 数据集 |
| `libver` | `"latest"` | 启用 SWMR 并发读写的必需版本参数 |

## 核心数值与公式
type: concepts
from: phases/10-llms-from-scratch/03-data-pipelines/docs/en.md, phases/19-capstone-projects/31-tokenized-dataset-sliding-window/docs/en.md, phases/19-capstone-projects/42-large-corpus-downloader/docs/en.md, phases/19-capstone-projects/42-large-corpus-downloader/code/main.py

- **窗口总数**: 对 N 个词元、上下文 T 与步长 S，窗口数为 `max(0, 1 + (N - (T + 1)) // S)`。
- **步长影响**: `T // 2` 使数据集翻倍；步长 `1` 则按 `T` 倍膨胀。
- **LSH 碰撞率**: `1 - (1 - s^r)^b`，满足 `k = b * r`。
- **LSH 阈值**: 约等于 `(1/b)^(1/r)`；当 b=32、r=4 时阈值约为 s = 0.42。
- **分词压缩率**: 英文文本平均每词元约占 3-4 个字符。
- **序列利用率**: 低于 90% 说明打包策略正在浪费算力。
- **去重收益**: Llama 团队通过去重剔除了约 38% 的网页数据。
- **Chinchilla 缩放**: 模型参数量与训练词元数应大致等比例同步扩展。

## 故障排查
type: troubleshooting
from: phases/19-capstone-projects/42-large-corpus-downloader/docs/en.md, phases/19-capstone-projects/42-large-corpus-downloader/code/main.py, phases/19-capstone-projects/43-hdf5-tokenized-corpus/docs/en.md, phases/19-capstone-projects/31-tokenized-dataset-sliding-window/docs/en.md, phases/10-llms-from-scratch/03-data-pipelines/docs/en.md

| 现象 | 原因 | 修复方法 |
|---|---|---|
| 续传分片内容损坏 | 本地偏移量与远端文件不一致 | 先核验 sha256 前缀摘要 |
| 服务器忽略 `Range` 请求头 | 返回状态码不是 206 | 关闭连接并回退完整 GET |
| 断电恢复后末尾出现重复字节 | 先写文件再写检查点 | 务必先原子更新检查点再写入数据 |
| 模型学到总是预测零 | 读取器读入了零填充区域 | 在 `token_count` 处截断读取 |
| 报错 "file is locked" | 未设 `libver="latest"` 或过早开 SWMR | 先建好所有数据集再启用 `swmr_mode` |
| 读取吞吐量减半 | HDF5 分块与窗口大小不对齐 | 将分块大小设为 `window_size` 的整数倍 |
| 多次运行曲线莫名分叉 | 缺少洗牌随机种子 | 为每个 epoch 传入 `base_seed` |
| `LSHIndex` 抛出 `ValueError` | `bands` 不能整除 `num_hashes` | 选用能整除 128 的 `bands` 数 |

## 常见问题
type: qa
from: phases/10-llms-from-scratch/03-data-pipelines/docs/en.md, phases/19-capstone-projects/31-tokenized-dataset-sliding-window/docs/en.md, phases/19-capstone-projects/42-large-corpus-downloader/docs/en.md, phases/19-capstone-projects/43-hdf5-tokenized-corpus/docs/en.md

- **为什么用打包（pack）而不是填充（pad）？** 填充词元不提供有效梯度，白白浪费训练算力。
- **为什么需要块对角注意力掩码？** 防止文档 A 的词元注意到拼接在同一序列中的文档 B 词元。
- **切片器如何处理末尾不足一窗的残段？** 直接丢弃最后一个不足窗口的尾巴。
- **为什么要在分词前做去重？** 分词开销很大，不应为重复语料支付两遍算力。
- **为什么用墓碑标记记录重复项？** manifest 可借此保留重复文档到保留副本的映射关系。
- **为什么每个源分片对应一个 HDF5 文件？** 单分片崩溃最多只损失该分片本身，不会波及全局。

## 实用提示
type: tips
from: phases/19-capstone-projects/42-large-corpus-downloader/docs/en.md, phases/19-capstone-projects/43-hdf5-tokenized-corpus/docs/en.md, phases/19-capstone-projects/31-tokenized-dataset-sliding-window/docs/en.md

- 训练器应读取 `shards.json` 清单，而不是直接遍历目录列表。
- 采信分片记录前，先校验 `manifest.lock` 中的 manifest sha256。
- 在 SWMR 模式下每次扩容数据集后都要调用 `dataset.flush()`。
- 先在缓冲区攒够一个 chunk 大小再批量扩容写入，绝不逐篇写入。
- 大多数预训练任务将滑动步长（stride）设为等于上下文长度。
