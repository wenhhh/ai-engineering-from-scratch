# Từ零构建 BPE 分词器(BPE Tokenizer Từ đầu)

> 字节输入,标识输出,再由标识还原同样字节──构建现代文本模型仍然依赖的起点:分词器(Tokenizer)──

**Type:** Build
**Languages:** Python, TypeScript
**Prerequisites:** 第 04 阶段课程、第 07 阶段 Transformer 课程
**Time:** 约 90 分钟

## Học tập mục tiêu (Sự học tập mục tiêu)
- Từ nguyên bản văn bản 语料库                                                                                                                                                                                                                                                           
- 实现确定性合并表(Merge Table), được sử dụng để tạo từ mới
- Để có được bất kỳ UTF-8 输入转换为标识并恢复, đảm bảo thông tin không bị hư hại.
- 预留并保护特殊词元(Tài báo đặc biệt,`<|endoftext|>``<|pad|>`), để chúng được giữ nguyên trong quá trình tập luyện và giải quyết.
- Nghĩ vì sao chữ cái cấp chữ cái (Byte-Level Alphabet)适合作为通用分词器的基础.

```figure
cap-bpe-merge
```

## 基本框架 (Phần khung)

语言模型从不直接看文本,只看整数――分词器负责字符串与整数列表之间的双向映射――这个层若出错,训练运行中的每条损失曲线的衡量都是错误对象――

Trong mô hình văn bản thông thường, các chữ cái có vị trí chủ yếu trong các mô hình văn bản. Cách sử dụng chữ cái là rất đơn giản: bắt đầu từ bảng chữ cái đã biết, tìm thấy các ký hiệu hàng xóm xuất hiện nhiều nhất trong các mô hình văn bản, sẽ được hợp nhất thành ký hiệu mới, lặp đi lặp lại thực hiện cho đến khi bảng chữ cái đạt mục tiêu lớn.

Chúng tôi xây dựng chữ cái cấp phiên bản. 字母表 là 256 个原始字节, chứ không phải Unicode 码点.

## 流水线(Đường ống)

```mermaid
flowchart LR
    A[原始语料文本] --> B[逐词拆分为字节]
    B --> C[统计相邻符号对频率]
    C --> D{符号对表为空？}
    D -- 否 --> E[合并最频繁的符号对]
    E --> F[将合并追加到合并表]
    F --> G[词表增加一个标识]
    G --> C
    D -- 是 --> H[最终词表与合并表]
    H --> I[编码新文本]
    H --> J[将标识解码回字节]
```

 tập kết và kết luận kết hợp, kết hợp đó là hiệp ước. Nếu trong kết luận thay đổi kết hợp, giải mã sẽ là một dòng chữ khác nhau.

## 字节字母表(Bài chữ)

Trước khi kết hợp nào xảy ra, mỗi nhập string đều có thể được biểu tượng từ biểu tượng. Sau đó, chúng tôi sẽ loại bỏ một đoạn nhỏ từ đặc biệt hoàn toàn bên ngoài dòng chảy sau của các từ dự định. Do đó, vòng tập luyện sẽ không bao giờ đưa các biểu tượng này như mục tiêu kết hợp.

预分词器(Pretokenizer) trong tập luyện tiền biên空白与标点边界分语料──没有这个步骤,BPE 合并会跨越单词边界,词表中就会充满常见完整短语──有分分,合并限制在单词内部,结果更能泛化──

## 训练循环 (trình lặp đào tạo)

Mỗi bước tập luyện làm ba điều: trải qua mỗi từ trong ngôn ngữ, thống kê số lần xuất hiện của mỗi đối tượng đối phương trong chuỗi ký hiệu hiện tại, và theo quyền tăng gấp của từ đó; chọn số lượng ký hiệu cao nhất đối tượng; sẽ chuyển đổi mỗi lần xuất hiện của ký hiệu đối tượng này thành một ký hiệu mới, nhận dạng của nó từ bảng xếp hạng vị trí trống tiếp theo. Sau đó ghi lại sự hợp nhất này.

```mermaid
sequenceDiagram
    participant Corpus as 语料 Corpus
    participant PairCount as 符号对计数 PairCount
    participant MergeTable as 合并表 MergeTable
    participant Vocab as 词表 Vocab
    Corpus->>PairCount: 统计相邻符号对
    PairCount->>MergeTable: 选择最高频符号对 (a,b)
    MergeTable->>Vocab: 分配新标识 new id = a+b
    MergeTable->>Corpus: 将每个 (a,b) 改写为新标识
    Corpus->>PairCount: 为下一步重新计数
```

Mỗi bước chi phí với các biểu tượng của chuỗi chuỗi biểu tượng là một mối quan hệ lớn. Đối với một triệu từ và 10.000 danh mục mục mục tiêu, vòng lặp có thể hoàn thành trong vài giây, vì khi kết hợp được tiến hành, chuỗi chuỗi ký hiệu tiếp tục rút ngắn.

## 编码新文本(Công mã văn bản mới)

推理不调合并计器,而是按学习顺序应用合并表. Đối với các từ mới, trình lập trình đầu tiên phân chia thành字节, quét chuỗi hiện tại để tìm giá trị thứ tự.

按排序值应用合并,使编码 có tính xác định,并与相同输入的训练行为一致──最早学到的合并位于表首,最先应用──若两个合并都可用于同一位置,排序值较低优先──

## 特殊词元(Special token)

特殊字元的标识永远不会由普通字节流产生,需要手工预留.

- `<|endoftext|>`Trong quá trình tập luyện (Pre-training) 中分文档,告诉模型:新文档从这里开始, đừng để trước một文档的上下文入──
- `<|pad|>`填充短序列,使批次成为矩形张量(Tensor) 』训练时损失掩码(Loss Mask) sẽ屏蔽它──

编码器 chấp nhận một phép nhập đặc biệt từ từ của các dấu hiệu.`<|endoftext|>`和 `<|pad|>`按组成它们的字节分词; mở, các字符串 này được映射到预留标识, không tham gia bất kỳ hợp并 nào.

## 往返保证(Giảm bảo chuyến đi vòng quanh)

Trước tiên lập trình mã lại giải mã, phải xác định lại nguyên bản nhập字节── giải mã器 theo thứ tự拼写 từng chữ ký được mở ra sau đó. Mỗi chữ ký được tạo ra từ từ đầu tiên, hoặc từ hai chữ ký được biết trước đó, do đó, chuyển tiếp được mở ra từ đầu tiên.

本课试件对未见句子、含有 Unicode biểu hiện符号的句子,以及含字面 `<|endoftext|>`词元的句子检查这一性质──

## 本课不实现的内容(Điều bài học này không làm)

本课不构建大型生产分词器采用正则表达式驱动预分词器──这里仅沿空白与标点做简单拆分,已足以产生合理合并在小型训练语料上,并保持与后续课程相同的契约──下课将分词器视为黑盒,在其上构建滑动窗口(Sliding Window) 数据集──

本课不并行化符号对计器. Đối với vài ngàn từ ngữ, Python 循环不到一秒即可完成.

## 代码阅读指南(Làm thế nào để đọc mã)

`main.py`定义四个对象:`BPETokenizer`保存词表、合并表和特殊词元表;`train`là vòng tròn tập luyện;`encode`là đường dẫn;`decode`负责字节拼接──文件末尾的演示用内置语料训练小型分词器,编码一个留出句子,将标识解码还原,并打印两者──`code/tests/test_bpe.py`Trung Test cố định xác định quay lại chất lượng, đặc biệt từ dự định và kết hợp

运行演示, sau đó đưa mục tiêu từ từ 变大小 từ 300 改 thành 600, để xem cách rút ngắn dài của các câu.
