# 滑动窗口分词数据集(Tokenized Dataset với Sliding Window)

> 预训练(Prenaying) quá trình将词元 ID 映射为梯度──本课构建向训练过程输送这些ID 的数据管线──

**Type:** Build
**Languages:** Python
**Prerequisites:** 阶段 04 的课程、阶段 07 的 Transformer 课程、本阶段第 30 课
**Time:** ~90 分钟

## Học tập mục tiêu (Sự học tập mục tiêu)
- Chỉ调用一次分词器(Tokenizer),将原始语料库转为词元 ID 流──
- 按可配置的重叠步幅(Stride),将 ID 流切分为定长窗口──
- 构建 PyTorch Dataset, quay lại sử dụng để dự đoán các mã thông báo tiếp theo)
- Sử dụng DataLoader  gói tập hợp dữ liệu, cho mỗi tập luyện lần lượt 
- 分析步幅、冗余与有效数据集大小之间的权衡──

```figure
cap-sliding-window
```

## 总体框架(Tình khung)

预训练每次读取一批词元 ID 并更新模型──每批数据的形状由训练契约(Tổ sung hợp đồng) cố định── đối với因果语言模型(Causal language model),批次包含形状为`(B, T)`                                                                                                                                                                                                                                                              `(B, T)`Mục tiêu ID, mục tiêu là nhập vào kết quả của người di chuyển bên trái. Data pipeline) nhiệm vụ của nó là từ có thể chứa một số GB trong bộ nhớ ngôn ngữ của văn bản nguyên thủy, để tạo ra dữ liệu phù hợp với hiệp ước, và đảm bảo quá trình có tính xác định và có thể thực hiện.

本课构建这条管线. 上一课的分词器将文本转换为长一维ID 列表.滑动窗口.滑动窗口.滑动窗口.

## 形状契约(Công ước hình dạng)

因果语言模型(Causal LM)接收形状为 `(B, T)``B`là lượng lớn ((thì kích thước lô),`T`是上下文长度 () 位置`t`Mục tiêu là vị trí`t+1`Đánh vào. Điều này có nghĩa là mỗi bài tập mô hình bao gồm.`T+1`个原始 ID──窗口步幅控制相邻样本的重叠程度──

```mermaid
flowchart LR
    A[原始语料文本] --> B[tokenizer.encode]
    B --> C[一维 ID 列表]
    C --> D[滑动窗口切分器]
    D --> E[(id_window_0)]
    D --> F[(id_window_1)]
    D --> G[(id_window_n)]
    E --> H[PyTorch Dataset]
    F --> H
    G --> H
    H --> I[使用种子打乱顺序的 DataLoader]
    I --> J[每批 B x T+1 个 ID]
    J --> K[拆分为输入与目标]
```

切分器 sẽ không vượt qua biên giới của thư viện. Nếu ID của cửa sổ cuối cùng không đủ để điền.`T+1`个位置,就抛弃这个窗口――使用 `<|pad|>`填充尾部 cũng là một cách hiệu quả, nhưng sẽ làm cho mất mát ẩn码 (Loss mask) phức tạp hơn.

## Tại sao sử dụng滑动窗口( Tại sao một cửa sổ trượt)

预训语料库 là một dòng ID dài . Nếu mô hình chỉ nhìn thấy cửa sổ không chồng lên, mỗi mô hình đào tạo sẽ được trình bày.`T`边界都固定不变──调整步幅会移动这些边界,让模型接触更多样子下一词元预测任务──

步幅为 `T`时生成不重叠窗口──步幅为 `T // 2`Tỷ lệ chồng lên là 50%, có hiệu quả dữ liệu tập hợp lớn hơn gấp đôi.`1`时重叠最多, dữ liệu tập lớn lớn tăng lên nguyên thủy `T`倍──代价是每轮计算量增加,收益是边界更多样──多数预训使用与上下文长度相等的步幅,因为语料库本身已经远超模型一轮处理的规模,此时增加边界多样性的理由不十分──

## Dataset 类(Thông thức của Dataset)

PyTorch Dataset phải thực hiện hai phương pháp.`__len__`Số lượng mẫu trở lại,`__getitem__`以一对张量形式返回一个样本――在这里的 Dataset 保存编码后的 ID 流和步幅――按索引访问时才计算窗口起点,因此无论步幅产生多少样本,内存中都只需保存一个 ID 流――

```mermaid
sequenceDiagram
    participant Trainer
    participant DataLoader
    participant Dataset
    participant Tokenizer
    Trainer->>DataLoader: iter(dataloader)
    DataLoader->>Dataset: __len__
    DataLoader->>Dataset: __getitem__(i)
    Dataset->>Dataset: window = ids[start:start+T+1]
    Dataset->>DataLoader: (input_ids, target_ids)
    DataLoader->>Trainer: 批次包含 (B,T) 输入、(B,T) 目标
    Note over Tokenizer,Dataset: tokenizer.encode 仅在构建时运行一次
```

移动一位的操作在 `__getitem__`内完成──Dataset 返回 `(input, target)`, trong số đó `input = window[:-1]`- Tôi không biết.`target = window[1:]`◊ 2 đều là PyTorch 长整型张量 (长整型张量) ◊ Long tensor (长 tensor) ◊ training loop sẽ coi chúng là dữ liệu thực (tại thực) ◊

## 确定性打乱 (đối lộ định nghĩa)

设置 `shuffle=True`của DataLoader sử dụng PyTorch 随机数生成器──显然传入一个按轮次设置种子的`torch.Generator`, mỗi lần chạy lại đều có thể đạt được kết quả hỗn loạn tương tự. Khi bạn so sánh chỉ có một siêu số (Hyperparameter) khác nhau trong hai lần tập luyện, điều này rất quan trọng. Nếu không đặt hạt, hai lần chạy đọc dữ liệu theo thứ tự khác nhau, đường cong mất sẽ xảy ra sự khác biệt do nguyên nhân không liên quan đến sự thay đổi.

Chương trình học này rất đơn giản:`epoch_seed = base_seed + epoch_index` Cây cơ bản được truyền vào khi xây dựng, máy đào tạo được tăng thêm lần đầu tiên vào mỗi vòng.

## 批次采样器 (khám mẫu)

PyTorch 默认采样器以均随机、无放回方式选择索引, đây chính là hành vi cần thiết để đào tạo trước.`__getitem__`共  `B`Thứ hai,并堆叠结果以组成批次. Vì việc xây dựng đã đảm bảo mẫu, vì vậy không cần phải điền vào logic.

Để đơn giản hóa, khóa học này được giữ lại.`num_workers=0` sản xuất đào tạo, quá trình làm việc`__getitem__`Trong các dòng ống này, việc làm như vậy không có tác dụng, bởi vì thực tế chỉ cần làm một đoạn cắt về lượng dữ liệu trong bộ nhớ, mặc dù cùng một API Dataset có thể hỗ trợ trực tiếp quá trình làm việc.

## 计算样本数量(Các ví dụ đếm)

对于长度为 `N`                                                                                                                                                                                                                                                              `T`和步幅 `S`,样本数为 `max(0, 1 + (N - (T + 1)) // S)` Bằng cách cung cấp phương pháp tĩnh của bộ dữ liệu, làm cho bộ huấn luyện viên không cần phải trải qua để tính toán số bước tổng của mỗi vòng.

## 本课不涉及的内容(Điều bài học này không làm)

Bài học này không có dữ liệu được đọc từ đĩa điện thoại. Ứng dụng này có thể được mã hóa hoàn toàn trong bộ nhớ, được lưu trữ bằng một lượng đơn. Đối với bộ nhớ có chứa vài triệu ID, nó không phải là 100 MB, phù hợp với việc sử dụng bài học này.

Bài học này không xử lý nhiều cấu trúc tài liệu, mà xem xét các bộ tài liệu như một dòng ID liên tục. Nếu các bộ tài liệu được tạo thành từ nhiều bộ tài liệu, xây dựng khi nhập vào.`<|endoftext|>`ID 来编码文档之间的边界――模型会学习边界附近预测方式――

## 如何阅读代码(Làm thế nào để đọc mã)

`main.py`定义 2 loại và một hàm phụ trợ`SlidingWindowDataset`是 PyTorch Dataset;`make_dataloader` quay lại DataLoader của bộ máy tạo phân tử đã được cấu hình và có sẵn;`_encode_corpus_to_ids`执行一次性分词器调用──文件底部的演示 在进程中构建小型分词器,编码内置语料库,构建数据集和数据载机,打印一批次,并断定形状契约成立──`code/tests/test_dataset.py`Các bài kiểm tra trung tâm đã xác định các công thức tính toán cửa sổ, tính chất, sự xác định của một người, hành vi rối loạn và quan hệ cân bằng của bước chiều dài.

运行演示, sau đó sẽ lên chiều dài từ 16 改 thành 32, xem số lượng mẫu mỗi vòng giảm như thế nào.
