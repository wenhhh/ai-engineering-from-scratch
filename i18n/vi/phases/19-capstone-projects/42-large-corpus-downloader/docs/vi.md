#                                                                                                                                                                                                                                                               

> 语言模型训练远在第一次前向传播前已经开始了. 语料必须落盘,解压,重并可寻址,而且断点恢复方案必须在网络下载到4%就断前准备好. 本课构建流式下载器,拉取压缩分片,使用Zstandard 边下载边解压,通过MinHash和局部哈希识别近重复,并写后续管线可以信任的分片清单.

**Type:** Build
**Languages:** Python
**Prerequisites:** 阶段 19 第 30–37 课
**Time:** ~90 分钟

## Học tập mục tiêu (Sự học tập mục tiêu)

- 用 `urllib`流式读取远程分片,并用 `zstandard`解压,无需在内存缓冲整个文件──
- 针对经验证字节偏移发发 HTTP `Range`Xin hãy phục hồi phần tải xuống
- Đối với mỗi tài liệu xây dựng MinHash 签名, sử dụng 局部敏感哈希(Local-sensitive hashing,LSH) 分桶,让近重发生碰撞──
- 输出包含内容哈希、字节大小、文档数量和去重判定分片清单(Shard manifest)

## 问题(Vấn đề)

Lần đầu tiên trong 200 GB 语料 trên bài tập, tải xuống mạng lên đến 41% gián đoạn, scripting `urllib`异常退出──第二次在78% 中断──等到99%,你已重写循环三次──从一开始就必须设计两种故障处理:部分下载恢复和重复文件移除──两者都有成熟方案,但经常被忽视,因为管线起初只是一行逐渐膨胀.`requests.get`调用。

恢复是HTTP 问题──服务器 phải tuân thủ `Range`, khách hàng phải dựa trên ghi chép đĩa để theo dõi sự chuyển hướng đã được xác minh, và để chuyển hướng này vẫn tồn tại sau khi quá trình chết.

去重(Deplication) là vấn đề ký tên. 精确哈希去重漏掉近重复: cùng Wikipedia 文章带三种不同的模板页脚, cùng mã文件带不同许可头, cùng blog文章的每个链接都带跟踪参数.

## 概念(The Concept)

```mermaid
flowchart TD
  Source[远程分片 URL] --> Plan[规划清单条目]
  Plan --> Download[带 Range 的流式 GET]
  Download --> Verify[计算部分字节的哈希]
  Verify -->|不匹配| Resume[发起 Range 请求]
  Verify -->|匹配| Decompress[流经 zstd 解压]
  Decompress --> Iterate[迭代 JSONL 文档]
  Iterate --> Sig[MinHash 签名]
  Sig --> Bucket[LSH 桶查找]
  Bucket -->|新文档| Keep[追加到分片]
  Bucket -->|近重复| Drop[丢弃并记录判定]
  Keep --> Manifest[更新清单条目]
  Drop --> Manifest
  Manifest --> Done[输出分片清单]
```

### 使用 urllib 流式传输(Streaming với `urllib`(văn)

标准库 `urllib.request.urlopen`返回类文件对象──将它包在 `zstandard.ZstdDecompressor().stream_reader`Trong khi đó, các chữ được chuyển từ mạng qua máy giải quyết sang văn bản, các chữ viết và phân giải không cần phải được vật lý hóa toàn thể đến nội dung.

### 使用 Range 恢复(Tại lại với `Range`(văn)

Downloader cho mỗi phần viết hai file: phần bản thân và `.partial.json`检查点──检查点记录 `verified_bytes``expected_size``sha256_prefix`(对前 `verified_bytes`个字节计算)及来源 URL──启动时读取检查点,对磁盘字节重新计算 `sha256_prefix`, chỉ có tính toán phù hợp mới được phục hồi. Nếu tính toán sai, hãy bỏ phần tài liệu và tải lại từ phần 0.

### MinHash 加 LSH(MinHash cộng LSH)

MinHash sử dụng không gian cố định ước tính hai tập hợp của Jaccard 相似度 (Jaccard tương tự) ⋅ đối với tài liệu, tập hợp là một phần của văn bản (Shingle,即重叠 n 元组) ⋅签名由`k`个最小哈希值组成, mỗi hàm哈希 độc lập một──两个文档的Jaccard相似度为 `s`Khi, ký kết bất kỳ một phần lượng tương tự có thể là`s`

LSH tái `k`个分量分成 `b`个带(Band), mỗi带 `r`行, trong số đó `k = b * r`◊ Hai tài liệu ít nhất là có khả năng gặp nhau trong một vòng`1 - (1 - s^r)^b`, qua `(b, r)`调节 của `s`值附近形成值──典型语料去重值为 `s = 0.8`,LSH nghiên cứu văn bản sử dụng `k = 128``b = 32``r = 4`đạt được giá trị này.

### 作为契约的分片清单(Bài báo ngắn như một hợp đồng)

Downloader's only lasting output is a list. Nó từng phần lưu URL, số chữ viết, số tài liệu, số tài liệu, và số tài liệu duy nhất của các file cuối cùng. Nếu phần nào bị thiếu hoặc không có danh sách, hãy để phần nào của các file này không khởi động.

```figure
cap-corpus-downloader
```

## 动手实现(Construit It)

`code/main.py`实现:

- `ShardPlanner`:读取分片 URL 列表,生成规划中的清单条目──
- `StreamingDownloader`: 打开可选带 `Range`của `urllib`流, viết vào tài liệu tạm thời, mỗi dữ liệu update `.partial.json`检查点,恢复时验证 sha256 前。
- `ZstdDocIterator`:用 `zstandard.ZstdDecompressor`包装类文件流, mỗi行产出一个文档──
- `MinHasher`: sử dụng một nhóm hash,为字符串生成 `k`分量签名.
- `LSHIndex`:按带给签名分桶并报告碰撞──
- `Dedup`组合哈希器与索引,将文档标签为 `keep`Hoặc`near_duplicate`,并附匹配分片 ID──
- `ManifestWriter`:收集逐分片统计,写入 `manifest.json`

文件底部演示在磁盘构建小型合成语料, dùng `zstandard`                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                             `file://`URL tải xuống, đi lại và in lại

运行:

```bash
python3 code/main.py
```

脚本以零退出并印清单汇总――

## 生产模式(Tình mẫu sản xuất)

4 mô hình sẽ mở rộng cho thực tế

**先检查点，后写入（Checkpoint before write）。**Để phân đoạn thêm 字节前, phải đối với `.partial.json`执行 `fsync`△否则断电会使顺序颠倒:分片字节已落盘,检查点没有记录,下一次恢复认为已验证字节更少,重复追加后使文件损坏──先检查点,再写入,这与预写日志(Lập trước nhật ký) tuân theo cùng một纪律──

**分片 LSH 索引（Sharded LSH index）。**Với quy mô 200 GB, bao gồm toàn bộ các tài liệu ngôn ngữ, chỉ số LSH không được lưu trữ trong bộ nhớ. Theo phần đầu tiên, chỉ số LSH sẽ được lưu trữ trên đĩa, chỉ cần truy vấn các ký hiệu mới sẽ được đặt vào bộ nhớ.

**使用墓碑，而非删除（Tombstone, not delete）。**丢弃的重复项 在清单中记录为 `near_duplicate`,并附与其碰撞的文档所在分片 ID;;删除会丢失重复项与保留项的关联;;墓碑;;墓碑) giữ lại kiểm toán线索,让下游流程能够重新考虑值;;

**清单中逐分片 sha256，再加清单 sha256（Per-shard sha256 in the manifest, plus a manifest sha256）。**清单本身也必须有内容哈希──下游信任分片条 目前先验证清单哈希──否则清单将成为沉默攻击面: kẻ tấn công sửa đổi một tài liệu就能破坏整个管线──

## 实际应用( Sử dụng nó)

生产模式:

- **每次 CI 运行都可恢复（Resume on every CI run）。**Các máy vận chuyển CI là tạm thời, người tải phải giả định mỗi đĩa hoàn toàn mới, và từ kho hoặc từ xa phục hồi.`--cache-dir`Đó là một dấu hiệu.
- **先去重，再分词（Dedup before tokenization）。**分词昂贵, xử lý cùng một tài liệu hai lần sẽ tăng gấp đôi chi phí, nhưng không mất lợi nhuận.
- **清单作为合并门禁（Manifest as merge gate）。**训练 từ cố định提交读取清单 sha256。新数据集版本需要新的清单提交──代码与数据的联系依赖于 git,而不是口头约定──

## 交付成果(Ship It)

Trong thực tế`outputs/skill-corpus-downloader.md`应说明: những URL nào để sử dụng trình tải về 检查点目录如何布局 去重用片段宽度和 `(k, b, r)`三元组,以及清单在版本控制中的位置──本课交付引擎──

## 练习(Các bài tập)

1. 添加 `--shingle-width`标志,测量宽度 3、5、9 下去重判定变化,为默认值选择提供理由──
2. 通过嗅探魔数字节,在 zstd 之外添加 gzip 支持──下载器不应要求调用者指定编解码器(Codec)──
3. 添加 `--resume-only`模式, không kiểm tra điểm就拒绝新下载.
4. LSH 索引 chuyển đến kệ hoặc các tệp, so sánh với dung lượng của phiên bản trong bộ nhớ.
5. 启动时添加清单 sha256 检查――若磁盘清单与 `manifest.lock`中哈希不符, 下载器应默认拒绝运行(File closed)

## 关键术语(Key Terms)

| 术语 | 常见说法 | 实际含义 |
|------|-----------------|------------------------|
| 分片（Shard） | “一个文件” | 自包含语料切片，有自己的 sha256，是恢复与去重的单位 |
| MinHash 签名（MinHash signature） | “指纹（Fingerprint）” | 集合的 `k` 分量摘要，每分量为一个独立哈希在集合上的最小值 |
| LSH 带（LSH band） | “桶（Bucket）” | 一组 `r` 个签名分量，作为碰撞检测的单个桶键 |
| 已验证字节（Verified bytes） | “恢复偏移（Resume offset）” | 磁盘上 sha256 前缀与检查点匹配的字节，是唯一安全恢复偏移 |
| 清单（Manifest） | “索引（The index）” | 下载器产出内容的单一持久记录，包含内容哈希 |

## 延伸阅读(Vì tiếp tục đọc)

- [RFC 7233](https://datatracker.ietf.org/doc/html/rfc7233):HTTP Range Xin vui lòng,即恢复协议
- [Zstandard 格式规范（Zstandard format specification）](https://datatracker.ietf.org/doc/html/rfc8478): make流式解压安全的格式
- [最小哈希（MinHash）](https://en.wikipedia.org/wiki/MinHash): 本课使用的签名族
- [局部敏感哈希（Locality-sensitive hashing）](https://en.wikipedia.org/wiki/Locality-sensitive_hashing): Đánh giá đằng sau
- 阶段 19 第 43 课: downloader 供给的 HDF5 分词语料
- 阶段 19 第 44 课: Trong ngữ pháp tập luyện các bộ phận
- 阶段 19 第 45 课: sử dụng vòng tròn tự động hỗn hợp精度 (AMP) của调度
