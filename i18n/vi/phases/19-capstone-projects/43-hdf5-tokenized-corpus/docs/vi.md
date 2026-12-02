# HDF5 分词语料库(HDF5 Tokenized Corpus)

> Các bài học này được thực hiện bằng cách thực hiện các phân từ và viết vào các tập dữ liệu HDF5 có thể mở rộng được, chia các file để viết, tập dữ liệu và tập dữ liệu, cũng như các bộ tải dữ liệu cửa sổ trượt theo đúng quy tắc để tạo ra các chuỗi định vị dài.

**Type:** Build
**Languages:** Python
**Prerequisites:** 阶段 19 第 30–37 课
**Time:** ~90 分钟

## Học tập mục tiêu (Sự học tập mục tiêu)

- Sử dụng xác định tính phân đoạn, sẽ văn bản dòng chữ viết vào có thể mở rộng dung lượng HDF5 整数数据集.
- sẽ viết vào phân chia vào nhiều tệp HDF5, làm cho thất bại ảnh hưởng có giới hạn và có thể được thực hiện.
- Thông qua các trang lưu trữ hỗ trợ HDF5 phân đoạn cấu trúc đọc lại từ, để các bộ tải dữ liệu chỉ sao chép trong tập thể trong tập thể.
- 实现滑动窗口(Sliding window) Data loaders,以明确的打包(Packing) quy tắc输出定长训序列──

## 问题(Vấn đề)

现代语言模型训练由几十工作进程以每秒数万样本的速度读取词元。磁盘 JSONL 一遇到冷缓存缺页就不住: JSON 解析慢,文档边界不可寻址,定位到样本 4,217,884需要扫描文件──即使压缩良好的Parquet也不适合,因为训练器不列,而需要支持$O(1)$随机访问的平词元流──

HDF5  thích hợp, vì nó cung cấp phân khối, có thể mở rộng, đơn thuần toàn bộ tập dữ liệu, đọc thời gian các khối dữ liệu đối với trang cache (đơn vị Ứng dụng Ứng dụng Ứng dụng Ứng dụng Ứng dụng Ứng dụng Ứng dụng Ứng dụng Ứng dụng Ứng dụng Ứng dụng Ứng dụng Ứng dụng Ứng dụng Ứng dụng Ứng dụng Ứng dụng Ứng dụng Ứng dụng Ứng dụng Ứng dụng Ứng dụng Ứng dụng Ứng dụng Ứng dụng Ứng dụng Ứng dụng Ứng dụng Ứng dụng Ứng dụng Ứng dụng Ứng dụng Ứng dụng Ứng dụng Ứng dụng Ứng dụng Ứng dụng Ứng dụng Ứng dụng Ứng dụng Ứng dụng Ứng dụng Ứng dụng Ứng dụng Ứng dụng Ứng dụng Ứng dụng Ứng dụng Ứng dụng Ứng dụng Ứng dụng Ứng dụng Ứng dụng Ứng dụng Ứng dụng Ứng dụng Ứng dụng Ứng dụng Ứng dụng Ứng dụng Ứng dụng Ứng dụng Ứng dụng Ứng dụng Ứng dụng Ứng dụng Ứng dụng Ứng dụng Ứng dụng Ứng dụng Ứng dụng Ứng dụng Ứng dụng Ứng dụng Ứng dụng Ứng dụng Ứng dụng Ứng dụng Ứng dụng Ứng dụng Ứng dụng Ứng dụng Ứng dụng Ứng dụng Ứng dụng Ứng dụng Ứng dụng Ứng dụng Ứng dụng Ứng dụng Ứng dụng `tokens[3_200_000 : 3_208_192]`切片,HDF5 sẽ cần siêu切片 (Hyperslab) từ kho lưu trữ trang sao chép đến số lượng số lượng được phân phối mới. Mỗi quá trình làm việc chỉ cần một đoạn tập tin mở và một khối lượng lớn của kho lưu trữ trang, so với chi phí giải mã JSONL là rất nhỏ.

构建难点在于让写入端可靠――可扩容数据集易于误用: từng tập tin viết sẽ làm cho HDF5 碎片化 thành không thể sử dụng; một lần mở rộng viết toàn bộ tập tin, quá trình chết lại sẽ mất toàn bộ phân đoạn――正确纪律是先缓冲再扩展,缓冲大小与块大小匹配,并以分片写入将工作分散到多文件,使一次崩最多丢失一分片――

## 概念(The Concept)

```mermaid
flowchart TD
  JSONL[JSONL 文档] --> Tokenize[增量分词]
  Tokenize --> Buffer[追加到内存缓冲区]
  Buffer --> Flush{缓冲 >= 块大小？}
  Flush -- 否 --> Tokenize
  Flush -- 是 --> Resize[扩容 HDF5 数据集]
  Resize --> Write[将缓冲写入新范围]
  Write --> Buffer
  Buffer --> Close[最终刷新 + 关闭]
  Close --> ShardDone[分片文件完成]
  ShardDone --> MMapRead[分块读取]
  MMapRead --> Window[滑动窗口数据加载器]
  Window --> Train[训练批次]
```

### 正确使用可扩容 HDF5(Hình ảnh HDF5 có thể đo được được được thực hiện đúng)

词元数据集以 `maxshape=(None,)`和 cố định `chunks=(chunk_size,)`创建──写入时,将词元缓冲到长度为 `chunk_size`Số lượng dữ liệu được tăng lên.`chunk_size`, sẽ được ghi vào phạm vi mới hơn. Khi kết thúc, hãy ghi lại phần còn lại trong phạm vi không hoàn chỉnh cuối cùng.`token_count`截断最后部分──

### 分片写入(Tài viết chia sẻ)

单个 HDF5 文件是单点故障──管线并行写分片:阶段 19 第42 课的每个输入分片对应一个 HDF5 输出分片──`shards.json`索引 từng đoạn ghi chép tài liệu đường bộ, từ số, tài liệu số và từ số`shards.json`,计算全局偏移并验证语料──

### 分块读取(đọc mảnh)

                                                                                                                                                                                                                                                              `swmr=True`模式 mở phân phối cho bản thân HDF5 文件, yêu cầu `tokens[start:stop]`HF5 không làm bản đồ lưu trữ trên các tệp, mà thông qua HDF5 phân khối lưu trữ và hệ điều hành trang lưu trữ đọc toàn bộ dữ liệu, tái tạo từ quá trình sao chép cần thiết siêu mảnh.

### 滑动窗口数据加载器(Slider-window data loader)

Chỉ có bộ tải dữ liệu mới biết được độ dài của chuỗi huấn luyện.`window_size + 1`个词元, quay lại `(input, target) = (tokens[:-1], tokens[1:])`Không bắt buộc theo tài liệu giới hạn chia: cửa sổ có thể vượt qua hai tài liệu, giữa插入显式 `boundary_token_id`,让模型学会使用分隔符──这是标准打包规则,也是初学者常忘规则,最终会得到8% 训练边界词语、92% 语料自然文本──

```figure
cc-hdf5-corpus
```

## 动手实现(Construit It)

`code/main.py`实现:

- `Tokenizer`:足够演示使用的字节级确定性分词器,接口为 `encode(text) -> list[int]`和 `vocab_size`
- `HDF5ShardWriter`: mở mở mở mở mở mở mở mở mở mở mở mở mở mở mở mở mở mở mở mở mở mở mở mở mở mở mở mở mở mở mở mở mở mở mở mở mở mở mở mở mở mở mở mở mở mở mở mở mở mở mở mở mở mở mở mở mở mở mở mở mở mở mở mở mở mở mở mở mở mở mở mở mở mở mở mở mở mở mở mở mở mở mở mở mở mở mở mở mở mở mở mở mở mở mở mở mở mở mở mở mở mở mở mở mở mở mở mở mở mở mở mở mở mở mở mở mở mở mở mở mở mở mở mở mở mở mở mở mở mở mở mở mở mở mở mở mở mở mở mở mở mở mở mở mở mở mở mở mở mở mở mở mở mở mở mở mở mở mở mở mở mở mở mở mở mở mở mở mở mở mở mở mở mở mở mở mở mở mở mở mở mở mở mở mở mở mở mở mở mở mở mở mở mở mở mở mở mở mở mở mở mở mở mở mở mở mở mở mở mở mở mở mở mở mở mở mở mở mở mở mở mở mở mở mở mở mở mở mở mở mở mở mở mở mở mở mở mở mở mở mở mở mở mở mở mở mở mở mở mở mở mở mở mở mở mở mở mở mở mở mở mở mở mở mở mở mở mở mở mở mở mở mở mở mở mở mở mở mở mở mở mở mở mở mở mở mở mở mở mở mở mở mở mở mở mở mở mở mở mở mở mở mở mở mở mở mở mở mở mở mở mở mở mở mở mở mở mở mở mở mở mở mở mở mở mở mở mở mở mở mở mở mở mở mở mở mở mở mở mở mở mở mở mở mở mở mở mở mở mở mở mở mở mở mở mở mở mở mở mở mở mở mở mở mở mở mở mở mở mở mở mở mở mở mở mở mở mở mở mở mở mở mở mở mở mở mở mở mở mở mở mở mở mở mở mở mở mở mở mở mở mở mở mở mở mở mở mở mở mở mở mở mở mở mở mở mở mở mở mở mở mở mở mở mở mở mở mở mở mở mở mở mở mở mở mở mở mở mở mở mở mở mở mở mở mở mở mở mở mở mở mở mở mở mở mở mở mở mở mở mở mở mở mở mở mở mở mở mở mở mở mở mở mở mở mở mở mở mở mở mở mở mở mở mở mở mở mở mở mở mở mở mở mở mở mở mở mở mở mở mở mở mở mở mở mở mở mở mở`token_count`和 `sha256`记录为 HDF5 属性──
- `ShardedTokenizationPipeline`:代输入文档,路由到写入器,输出 `shards.json`索引──
- `MmapTokenStore`: 打开分片文件以进行分块读取(该类名仅仅为沿用习惯;h5py 实际读取分块而不是对文件做mmap),计算全局偏移,提供统一`get_slice(start, stop)`API.
- `SlidingWindowDataloader`Từ toàn局流随机选窗口,产出 `(input_ids, target_ids)`Số số:

文件底部演示构建微型内存语料,分词写入两个分片,打开用于分块读取,运行数据加载器 10批次,打印批次形和校验和(Checksum)

运行:

```bash
python3 code/main.py
```

脚本以零退出并印批次校验和──

## 生产模式(Tình mẫu sản xuất)

4 mô hình sẽ mở rộng cho thực tế đào tạo.

**块大小匹配典型读取（Chunk size equals the typical read）。**训练器每样本读取 `window_size + 1`个词元──将 HDF5 块设为 `window_size`Số lượng nhiều, để đọc và lưu trữ trang đối với nhau.

**词元数存在属性中，而非数据集中（Token count in attributes, not in the dataset）。**块大小无法整除文档边界,数据集尾部切片可能只填一部分――将真实`token_count`存为数据集的 HDF5 属性,让读取器按此值截断.

**分片 sha256 与并行验证（Sharded sha256 with parallel verification）。**Mỗi phần có phần tự do của nó. Các phần có thể được kiểm tra trước khi tập luyện.

**两端都使用 `swmr=True`，写入器设置 `libver="latest"`。**单写多读(Single-Writer-Multiple-Reader) mô hình yêu cầu viết vào máy`libver="latest"`打开,提前创建全部数据集,重新设置 `file.swmr_mode = True` Sau đó mỗi lần mở rộng sau đó phải được điều chỉnh `dataset.flush()`, để `swmr=True`打开的读取工作进程见一致数据――遗漏 `libver="latest"`Hoặc khi thay đổi cấu trúc, việc kích hoạt SWMR, là nguyên nhân thường gặp của lỗi.

## 实际应用( Sử dụng nó)

生产模式:

- **每源分片一个 HDF5（One HDF5 per source shard）。**下载器(第 42 课) mỗi URL 输出一个分片;分词(本课) mỗi nguồn分片输出一个 HDF5──1:1 映射使断点恢复和部分失败恢复简单──
- **边界词元 ID（Boundary token id）。**边界词元 thuộc phân词器词汇表, là các từ nhập duy nhất của data loaders. Nếu mô hình nên bỏ qua nó, training loss sẽ che giấu nó; nếu không mô hình học sẽ sử dụng nó như một chuỗi phân chia.
- **以 `shards.json` 为事实来源（Source of truth）。**添加分片 nghĩa là viết HDF5 計算 sha256 追加条目── 訓練器启动时读取一次该文件,绝不依赖目录列表──

## 交付成果(Ship It)

Trong thực tế`outputs/skill-hdf5-tokenized-corpus.md`应说明: 哪个分词器供应管线,什么块大小匹配训练器窗户,`shards.json`Trong phiên bản kiểm soát vị trí, cũng như làm thế nào để phân chia các tập tin.

## 练习(Các bài tập)

1. 给 HDF5 写入器添加 `--compression gzip`标志, đo lường trình bày 语料的吞吐量代价,为默认值选择提供理由──
2.  Đưa vào cửa sổ slide data loader thêm xác định hạt, xác nhận hai lần vận hành của giống giống nhau tạo ra hoàn toàn giống nhau lô.
3. 添加 `--validate`模式,读取每个分片,重新计算词元 sha256,与 `shards.json`比较──CI 应在训练前运行它──
4. So sánh khối lượng lớn của cửa sổ một lần, một nửa, hai lần dung lượng tải dữ liệu, báo cáo ảnh hưởng lưu trữ trang.
5. 添加 `--max-document-tokens`标志,写入时截断超长文档,说明 đối với trọng lượng quyết định截断 trong thời gian đọc.

## 关键术语(Key Terms)

| 术语 | 常见说法 | 实际含义 |
|------|-----------------|------------------------|
| 可扩容数据集（Resizable dataset） | “仅追加（Append-only）” | 具有 `maxshape=(None,)` 的 HDF5 数据集，通过 `resize` 调用按块大小增长 |
| 分块布局（Chunked layout） | “HDF5 如何存储” | 固定大小的磁盘块，HDF5 将其作为整体读取并缓存，使数据加载器能够低成本连续读取 |
| `swmr` 模式（Mode） | “边写边读（Read-while-write）” | 单写多读模式，使数据加载工作进程安全共享文件 |
| 分片索引（Shard index） | “shards.json” | 所有词元分片的持久索引，包含偏移与内容哈希 |
| 滑动窗口（Sliding window） | “训练样本（Training sample）” | 全局词元流的定长切片，训练器将其与移位一位的目标配对 |

## 延伸阅读(Vì tiếp tục đọc)

- [HDF5 分块文档（HDF5 chunking documentation）](https://support.hdfgroup.org/documentation/hdf5/latest/hdf5_chunking.html): Các phân đoạn được sử dụng trong bài học này
- [h5py 用户指南（h5py user guide）](https://docs.h5py.org/en/stable/):HDF5 của Python 绑定
- [h5py 分块存储（h5py chunked storage）](https://docs.h5py.org/en/stable/high/dataset.html#chunked-storage):h5py 如何读取分块数据集并设置分块缓存大小
- 阶段 19 第 42 课: cung cấp 本课分词输入的下载器
- 阶段 19 第 44 课: sử dụng các bộ phận chuyển động của bộ tải dữ liệu này
- 阶段 19 第 45 课: gói tập luyện bước của vòng AMP
