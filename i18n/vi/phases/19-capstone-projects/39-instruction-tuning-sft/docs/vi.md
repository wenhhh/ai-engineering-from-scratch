# 综合实践第 39 课: thông qua监督微调进行指令调优(Capstone Lesson 39: Định hướng Định hướng bằng Định hướng Định hướng)

> 预训基础模型能续写序列,却不会遵循指令──监督微调(监督微调,SFT) là thay đổi tối thiểu để giải quyết vấn đề này:向模型提供成对的指令与期望回复,训练主体预测回复词元──关键是只让损失计算回复,不计算指令──本课构建 Alpaca风格 SFT循环,使用自定义批次整理函数,以`ignore_index=-100`掩蔽指令词元, trong 200 chỉ thị-回复对上训练, và để lại phân chia trên sử dụng đánh giá phù hợp hoàn toàn.

**Type:** Build
**Languages:** Python (torch, numpy)
**Prerequisites:** 阶段 19 第 30–37 课（NLP LLM 路线：分词器、嵌入表、注意力块、Transformer 主体、预训练循环、检查点保存、生成、困惑度）
**Time:** ~90 分钟

## Học tập mục tiêu (Sự học tập mục tiêu)

- Sử dụng các từ giới hạn rõ ràng sẽ được chuyển thành định dạng dữ liệu chỉ dẫn-đưa lại thành một chuỗi nguyên nhân đơn lẻ.
- 构建批次整理函数 (nói: 构建批次整理函数) (nói: 构建批次整理函数) (nói: 构建批次整理函数) (nói: 构建批次整理函数) (nói: 拼接函数) (nói: 拼接函数) (nói: 拼接函数) (nói: 拼接函数) (nói: 拼接函数) (nói: 拼接函数) (nói: 拼接函数) (nói: 拼接函数) (nói: 拼接函数) (nói: 拼接函数) (nói: 拼接函数) (nói: 拼接函数) (nói: 拼接函数) (nói: 拼接函数)
- 按 SFT 目标训练微型变压器 主体,观察评估指标变化──
- 实现遵守回复起始边界的贪心生成 (tự nhiên sinh ra tham lam)
- Đối với việc tạo thêm toàn bộ tính toán để lại trên tập hợp hoàn toàn phù hợp (đúng phù hợp)

## 问题(Vấn đề)

Để dự đoán, mô hình cơ bản của bài tập không biết là gì.`"What is the capital of France?"`, nó sẽ tiếp tục vấn đề này, hoặc một câu khác. mô hình nắm bắt ngôn ngữ, nhưng không có thỏa thuận định dạng.

SFT 契约 là một kiểu chữ. Mỗi mô hình tập luyện đều được biến thành bao gồm ba vùng:

```text
<INST> 法国的首都是什么？ <RESP> 法国的首都是巴黎。
```

边界词元是训练时预留的特殊词元──模型学会 `<RESP>`Tất cả nội dung sau đó là phản hồi, và phản hồi là phần được đánh giá.

Nhưng có một vấn đề: Nếu đưa toàn bộ chuỗi vào giao thông thông thường, mô hình cũng sẽ được đào tạo để dự đoán lệnh từ:

## 概念(The Concept)

```mermaid
flowchart LR
  Pair[指令 + 回复] --> Tmpl[应用模板<br/>INST + RESP 词元]
  Tmpl --> Tokens[词元 ID]
  Tokens --> Mask[损失掩码<br/>指令位置设为 -100]
  Mask --> Model[Transformer 主体 + 语言模型头]
  Model --> CE[交叉熵<br/>ignore_index=-100]
  CE --> Step[反向传播 + 优化器更新]
```

`ignore_index` `torch.nn.functional.cross_entropy``ignore_index`Địa điểm mục tiêu đều đóng góp không mất mát và không thang độ.`-100`❖ Phương thức sắp xếp hàng cho mỗi mẫu xây dựng hai khối lượng:`input_ids`(完整序列) và `labels`(`input_ids`                                                                                                                                                                                                                                                              `-100`(■)

Trước hướng truyền tải khi mô hình nhìn thấy chuỗi hoàn chỉnh, chú ý có thể chú ý đến lệnh.

## 数据(Dữ liệu)

`main.py`确定性生成 200 chỉ thị-回复对, bao gồm 6 loại nhiệm vụ:

- 单次事实问答 (một quốc gia)
- 算术
- 列表提取
- Một câu 摘要
- 代码(打印、排序)
- 定义

Mỗi loại nhiệm vụ có mô hình hóa hướng dẫn và xác định tính trả lời, nó là cố ý đơn giản hóa.

划分为160 条训练、40 条测试──测试集覆盖全部六类任务,因此可报告每类完全匹配──

## 分词与填充(Tokenisation và Padding)

分词器(Tokenizer) dựa trên字节,预留三个特殊词元:

- `INST_ID = 256`:标记指令区域起点──
- `RESP_ID = 257`:标记命令与回复的边界──
- `PAD_ID = 258`: dùng để thay đổi số lượng lần điền

序列形式为 `[INST] inst_bytes [RESP] resp_bytes [PAD]*`❖ Phần mềm sắp xếp:

1. Đối với mỗi mẫu phân từ.
2. Mỗi mẫu trong số các tập thể sẽ được lấp đầy đến độ dài chuỗi dài nhất trong tập thể.
3.  xây dựng `labels`,即移位一位的 `input_ids`(因果语言模型目标),并进行以下处理:
   - 将 chỉ thị vùng thay thế cho `-100`
   - sẽ điền vùng thay thế`-100`
   - sẽ`RESP_ID`边界位置本身替换为 `-100`(không huấn luyện模型预测边界词元,而是预测其后内容)

```mermaid
flowchart TD
  Batch[(样本)] --> Tok[编码 + 插入特殊词元]
  Tok --> Pad[填充到最长]
  Pad --> Shift[标签移位一位]
  Shift --> Mask[将指令／填充／边界<br/>设为 -100]
  Mask --> Out[(input_ids, labels)]
```

移位是标准因果技巧:`input_ids` ở vị trí`i`预测 vị trí `i+1`, vì vậy `labels[i] = input_ids[i+1]`(输入丢弃最后位置,目标丢弃首位置)

## 训练(Trình luyện)

```mermaid
flowchart LR
  DL[训练加载器<br/>200 对] --> Fwd[前向传播]
  Fwd --> Logits[B x T x V]
  Logits --> Loss[带 -100 掩码的交叉熵]
  Loss --> Bwd[反向传播]
  Bwd --> Opt[Adam 优化器]
  Opt --> Body[(更新后的主体)]
```

循环是标准 PyTorch SFT 循环:Adam、学习率约3e-4至1e-3,在本具上训练十到二十轮,不使用调度器──模型足够小(隐藏维度 96、2个块、最大长度 64), có thể được đào tạo trong CPU 上两分钟内收收──

Mỗi vòng 5 được thực hiện trên bài tập để lại một lần đánh giá nhỏ và in hoàn toàn phù hợp.

## 生成 (Năm)

评估时模型收到命令前 `[INST] inst_bytes [RESP]`,生成词元直至满足以下任一条件:

- 序列 đạt được `max_len`, hoặc
- 模型触发特殊停止启发式(Stop heuristic):连续两个句末字节(`.``!``?`(■)

Trong bài học này, bạn có thể tìm thấy các phương pháp để kiểm tra nhiệt độ và phân tích nhiệt độ.

## 完全匹配评估 (Học đánh giá phù hợp chính xác)

完全匹配是最严格的文本指标――对预测回复字符串做规范化(转小写、除首尾空白、合并双空格),再与按相同方式规范化的参考回复比较── mỗi mẫu có điểm số 1 hoặc 0,汇总值为平均数──

Thực tế SFT 管线会以词元级 F1 (第 41 课) 和裁判模型 (法官模型) 补充完全匹配──完全匹配仍然有用,因为它没有歧义: Nếu kết quả là 0.7,就表示恰恰好70% chỉ thị thử nghiệm đã tạo ra các kết quả phù hợp với tiêu chuẩn lặp lại từng chữ cái──

```figure
cc-sft-loss-mask
```

## Bạn sẽ xây dựng gì (What you will build)

实现包含一个 `main.py`和测试.

1. `InstructionTokenizer`:带预留特殊词元的字节级编码器,编码指令前或完整数据对
2. `make_dataset`: 200 đối với dữ liệu từ 6 loại nhiệm vụ được tạo ra bằng hạt giống cố định
3. `SFTDataset`: cho mỗi mẫu quay lại đã sẵn sàng để che giấu `(input_ids, labels)`
4. `sft_collate`: động thái lấp đầy, xây dựng khối lượng, sẽ chỉ dẫn và lấp đầy vị trí được thiết lập`-100`
5. `TinyGPT`:Transformer 主体加绑定或不绑定权重的语言模型头――
6. `train_sft`:SFT vòng,带逐轮评估子
7. `generate`Từ trước đến trước, tiến hành giải mã kết quả, hỗ trợ tham lam hoặc tham lam,并带停止启发式.
8. `exact_match`:规范化字符串比较, trả lại `[0, 1]`范围的浮点数──
9. `run_demo`: xây dựng dữ liệu, đào tạo, đánh giá, in từng phân loại, thành công khi xuất phát

## Tại sao che giấu quan trọng (Why mask matters)

Không che giấu, mất mát sẽ xem các từ lệnh như mục tiêu, mô hình vì vậy học các lệnh dự đoán. Mục tiêu khác này sẽ làm giảm hiệu suất mô hình từ hai khía cạnh. Thứ nhất, dung lượng mô hình bị lãng phí trong đầu vào cung cấp bởi hội đồng người dùng tái tạo. thứ hai, đa số số số lượng từ lệnh có nhiều hơn các từ lặp lại, do đó, mất mát lặp lại trong tỷ lệ trung bình của gradient tổng cộng nhỏ hơn; hiệu quả học tập trên phần quan tâm thực sự của bạn thấp hơn dự kiến.

## 拓展目标(Tạo ra các mục tiêu)

- 添加学习率预热(Warmup)及后续余弦衰减(Cosine decay) ・SFT đối với tỷ lệ học hơn so với dự án đào tạo hơn。
- 添加词元损失日志并绘制训练损失曲线──注意早期轮次由模板词元(`<RESP>`、常见前) chủ đạo,后期则由实际答案词元主导──
- Thử nghiệm sẽ mở rộng đến BLEU-1 hoặc chrF.
- 添加多轮格式的聊天模板(Chat template), trong đó có bao gồm việc theo dõi các bài học trên các thiết bị.

实现 cho bạn cung cấp các hình thức hợp đồng, ẩn chứa và vòng lặp. Từ mô hình cơ bản đến mô hình theo hướng dẫn, thay đổi mục tiêu chỉ cần một hàm sắp xếp hàng loạt.
