# GPT 模型组装(GPT Model Assembly)

> 12 khối đồi lên, từ ngữ đồi vào, có thể học vị trí đồi vào, LayerNorm cuối cùng, cũng như các đầu mô hình ngôn ngữ có trọng lượng bị ràng buộc, tạo thành một mô hình GPT toàn bộ 1.24 tỷ tham số.

**Type:** Build
**Languages:** Python
**Prerequisites:** 阶段 19 第 30 至 34 课
**Time:** ~90 分钟

## Học tập mục tiêu (Sự học tập mục tiêu)

- 将第 34 课的 Transformer 块组装为完整 GPT:词元嵌入(Token嵌入) 、位置嵌入 (位置嵌入) 、N 个块、最终 LayerNorm 和语言模型头 (LM head) ⋅
- 复现 1.24 tỷ tham số配置:词汇表 50257、上下文 1024、嵌入 768、十二头、十二层。
- Để đưa trọng lượng của mô hình ngôn ngữ vào các từ, giải thích tại sao có thể tiết kiệm khoảng 38 triệu tham số ở quy mô này.
- Từ提示词(Prompt) 出发,以多项式采样(Multinomial sampling) 温度缩放 (温度缩放) 温度缩放 (温度缩放) 和 top-k 截断生成文本,并用滑动窗口维持上下文长度──
- Đối với 124M  mục tiêu đo số lượng các tham số và chi phí truyền tải trước.

## 问题(Vấn đề)

Các khối biến thể tự mình không thể hoàn thành công việc độc lập. Bạn cần phải chuyển từ ID  chuyển thành chuyển向量,混入位置信息,让它们经过堆叠,重新投投影回词汇表上的逻辑值.

模型的配置也很重要──参考GPT-2 small 在上述精确配置下有1.24亿参数──这些数字不神秘:词汇表 50257 乘以嵌入 768是词汇表,位置 1024 乘以 768是位置表,十二块每块约700万参数,合计 8400万──最终模型头通过权重绑定(重量绑定)复用词汇表──各部分相加得到1.24亿──如果构建的模型参数与参考不符数,往往意味着某处连接错误──

## 概念(The Concept)

```mermaid
flowchart TB
  T[词元 ID<br/>形状 B, T] --> E[词元嵌入<br/>50257, 768]
  T --> P[位置查找<br/>0 到 T-1]
  P --> PE[位置嵌入<br/>1024, 768]
  E --> A[相加]
  PE --> A
  A --> D[嵌入随机失活]
  D --> B1[块 1]
  B1 --> B2[块 2]
  B2 --> Bk[...]
  Bk --> B12[块 12]
  B12 --> L[最终 LayerNorm]
  L --> H[语言模型头<br/>绑定到词元嵌入]
  H --> O[逻辑值<br/>形状 B, T, 50257]
```

词元 ID 变成词元向量,位置 ID 变成位置向量──两者相加后进入堆叠──最终 LayerNorm là các loại khối ngoài thành phần của các biến thể hiện đại.

### 权重绑定(Tắt trọng lượng)

词元嵌入形状为 `(vocab, d_model)`, ngôn ngữ mô hình cần thiết từ `d_model`投影回 `vocab`, hai thứ hai được chuyển đổi. Binding có nghĩa là cùng một số liệu được thực sự sử dụng hai lần. Từ điển biểu đồ là 50257 ̊d_model 768 ̊, mô hình này có 3800.000 ̊d các tham số.

### 位置嵌入是可学习的,而非正弦的(Position embedding được học, không phải là sinus)

GPT-2 使用可学习位置嵌入.`(1024, 768)`Các mô hình được sử dụng để tạo ra các mô hình khác nhau, trong đó có các mô hình có thể được sử dụng để tạo ra các mô hình khác nhau.

### 生成: temperatur、top-k、多项式采样(Tình thế hệ: nhiệt độ, top-k, đa số)

生成是自归归 (自归) 的──每步模型都返回每个位置覆盖整个词汇表的逻辑值──只取最后一个位置,除以温度,可选地将最高的 k 项外的逻辑值设为负无穷,通过软max 得到概率,再从所得分布采样一个词──

```mermaid
flowchart LR
  P[提示词词元] --> M[模型前向传播]
  M --> Last[取最后位置的逻辑值]
  Last --> T[除以温度]
  T --> K[掩码仅保留最高 k 项]
  K --> S[Softmax]
  S --> MN[多项式采样]
  MN --> A[追加到上下文]
  A --> Slide[若 > ctx_len 则滑动上下文]
  Slide --> M
```

Ba điều chỉnh đã mang lại ba hành vi khác nhau. Nhiệt độ gần như không giờ giảm xuống vì tham lam. Nhiệt độ một giờ phù hợp với mô hình phân bố tự nhiên.

```figure
cc-gpt-assembly
```

## 动手实现(Construit It)

`code/main.py`实现:

- `class GPTConfig`数据类, sử dụng 124M 默认值:`vocab_size=50257``context_length=1024``d_model=768``num_heads=12``num_layers=12``mlp_expansion=4``dropout=0.1``use_bias=True``weight_tying=True`
- `class GPTModel`:包含词元嵌入,位置嵌入,嵌入随机失活,Dropout,十二个`TransformerBlock`、 cuối cùng LayerNorm, cũng như được gắn vào từ khóa được đặt trong khi mã hóa được bật `lm_head`
- `count_parameters`Phụ trợ: quay lại số lượng các tham số sau khi bị trục trặc, để thống kê chính xác phản ánh quyền lực bị trục trặc.
- `generate`函数:实现温度, top-k,多项式采样和滑动窗口上下文.
- 演示:构建模型,对照 124M 参考印参数数,并从固定提示词生成短序列,展示端到端管线──

运行:

```bash
python3 code/main.py
```

输出 bao gồm số lượng các tham số được hiển thị với 124M  tham khảo và xếp hạng  từ các từ được tạo từ các từ cố định, cũng như thông tin xác nhận của các từ được đặt trong kho lưu trữ chung.

Để tăng tốc trình diễn, script còn kết thúc đến kết thúc vận hành cấu hình nhỏ`d_model=64``num_layers=2`),并直接印生成的词元序列──124M 配置会被构建,但只统计参数并执行一次前向传播──

## 技术(Stack)

- `torch`提供张量数学、自动微分(Autograd) và cơ sở hạ tầng mô-đun
- `code/main.py`Trong bản địa tái thực hiện mô hình tương tự của bài học 34.

## 实际生产模式(Phương pháp sản xuất trong tự nhiên)

Có 3 mô hình phân biệt mô hình có thể hoạt động và mô hình có thể giao.

**以较小值初始化残差投影（Initialize the residual projections small）。**Các lớp đường dẫn thứ hai của dự án và MLP đều trực tiếp tiếp tiếp nối với các lớp đường dẫn khác. Nếu sử dụng cùng một chuẩn khác nhau, dòng phân biệt sẽ tăng theo chiều sâu, khiến LayerNorm cuối cùng bước vào trạng thái giá trị cao. Đối với hai loại dự án này, các tiêu chuẩn khác biệt sẽ được nhân lên.`1 / sqrt(2 * num_layers)`, sự khác biệt qua 12 tầng vẫn có thể duy trì phạm vi hợp lý.

**缓存位置 ID 张量，不要重复计算（Cache the position id tensor, do not recompute）。** `torch.arange(T)`Mỗi lần phát tán đều được phân phối bộ nhớ mới.`__init__`Trung按最大上下文分配一次,每次调用切取前T 项,免去反复请求分配器──

**在参数层面绑定权重，而非仅复制（Tie weights at parameter level, not just by copying）。**设置 `lm_head.weight = token_embedding.weight`才会共享张量,复制不会. 优化器 cần cập nhật một参数, tự động phân tích cần thực hiện một lần cộng lại.

## 实际应用( Sử dụng nó)

- Các mô hình của lớp này cũng giống như mô hình của lớp tiếp theo.
- Để có thể học vị trí nhúng thay vì RoPE, không cần phải thay đổi khối hoặc đầu mô hình, bạn có được LLaMA 系列.
- Để thay đổi GELU thành SiLU、LayerNorm thay đổi thành RMSNorm, bạn sẽ có được các biến thể còn lại của LLaMA 系列.
- Các hàm thành lập có thể được sử dụng để có được giá trị logic bất kỳ nguồn nào, không giới hạn trong mô hình này.

## 练习(Các bài tập)

1. 解除语言模型头与词元嵌入的绑定,重新统计参数,验证差值为 50257 乘 768,约3800万.
2. Việc cài đặt vị trí học tập thay thế cho biểu đồ sợi chính trong quá trình xây dựng, xác nhận mô hình vẫn có thể truyền bá, và số lượng tham số giảm 786,432。
3. Để tạo thêm `greedy=True`标志,跳过采样、选择 argmax, xác nhận các chuỗi khác nhau hoạt động phù hợp.
4. 添加 `repetition_penalty`调节项, trong softmax 前将提示词或生成历史中任何词元的逻辑值除常数――使用固定提示词展示大于一的值如何减少输出重复次数――
5. Trong `top_k`之外添加 `top_p`核采样 (核采样) ⋅ sử dụng hai dòng kiểm tra xác nhận dự đoán và vượt quá `top_p`

## 关键术语(Key Terms)

| 术语 | 常见说法 | 实际含义 |
|------|-----------------|------------------------|
| 权重绑定（Weight tying） | “绑定嵌入（Tied embeddings）” | 语言模型头与词元嵌入共享同一参数张量；节省 vocab 乘以 d_model 个参数，与 GPT-2 参考一致 |
| 位置嵌入（Position embedding） | “可学习位置（Learned positions）” | 形状为（上下文长度，d_model）的独立表，加到词元向量上，端到端学习 |
| 滑动窗口上下文（Sliding window context） | “上下文上限（Context cap）” | 提示词加生成词元超过上下文长度时，丢弃最旧词元，使活动窗口能够容纳 |
| top-k 采样（Top-k sampling） | “K 截断（K truncation）” | 保留值最高的 K 个逻辑值，将其余设为负无穷，对剩余项执行 softmax |
| 温度（Temperature） | “采样温度（Sampling temperature）” | softmax 前将逻辑值除以 T；T 小于 1 时分布变尖，等于 1 时保留自然分布，大于 1 时变平 |

## 延伸阅读(Vì tiếp tục đọc)

- 阶段 19 第 34 课:本模型堆叠的块──
- 阶段 19 第 36 课:以交叉(Cross-entropy) mất mát thúc đẩy mô hình này vòng tròn tập luyện.
- 阶段 19 第 37 课:将预训练 GPT-2 权重加载到此架构──
- 阶段 7 第 07 课(GPT 因果语言建模): 下一词元预测的数学──
- 阶段 10 第 04 课(预训微型 GPT): 阶段 10 第 04 课(
