# DeepSeek-V3 架构详解(DeepSeek-V3 Architecture Walkthrough)

> 阶段 10 第 14 课介绍每个开放模型都会调整的六项架构设计――DeepSeek-V3(12月, 2024 年,总参数 671B、激活参数 37B)调整了全部六项,又增加了四项:多头潜在注意力(多头潜力注意力,MLA)、无助损负载平衡(辅助-loss-free load balancing)、多词元预测(Multi-Token Prediction,MTP) 以及 DualPipe 训练――本课上阅读下阅读DeepSeek-V3 架构,从公开推广导向各种参数量――学完毕后,你能解释为何选择671B/37B 比如,以及在沿线前沿 MLA组合的专家Motion,MLA组合的专家Motion,MLA组合的独家使用,MLA组合的独家优点,MLA组合的独家使用.

**Type:** Learn
**Languages:** Python (stdlib, parameter calculator), Rust
**Prerequisites:** 阶段 10 · 14（开放模型详解）、阶段 10 · 17（NSA）、阶段 10 · 18（MTP）、阶段 10 · 19（DualPipe）
**Time:** 约 75 分钟

## Học tập mục tiêu (Sự học tập mục tiêu)

- Từ trên và dưới đọc DeepSeek-V3 配置, sử dụng 6 cấu trúc điều chỉnh của GPT-2 và 4 thiết kế mới đặc biệt của DeepSeek giải thích từng phần.
- 推导总参数(671B) 、激活参数(37B)及各组成部分的贡献──
- 计算 MLA 在 128k 上下文 下的键值缓存(Key-Value Cache,KV Cache) chiếm, với cùng kích hoạt số lượng kích thước、采用分组查询注意力(Grouped-Query Attention,GQA) của 密模型比较──
- 陈述四项 DeepSeek đặc biệt có sáng tạo (MLA, MTP, không có trợ giúp mất mát đường dẫn, DualPipe), chỉ ra phần nào của cấu trúc hoặc đào tạo riêng cho họ.

## 问题(Vấn đề)

DeepSeek-V3 là cấu trúc đầu tiên có sự khác biệt thực chất với Llama Family. Llama 3 405B là một trong 6 cấu trúc được điều chỉnh trong GPT-2, DeepSeek-V3 cũng điều chỉnh được 6 cấu trúc này, thêm 4 cấu trúc.

Học được những lợi ích của nó là: DeepSeek-V3  mở quyền trọng lượng sau, thay đổi ý nghĩa của mở mô hình  tiền tuyến khả năng.

## 概念(The Concept)

### 再看不变的核心(Tầm lõi không thay đổi, một lần nữa)

DeepSeek-V3 vẫn tự quay trở lại (đặc biệt là tự động) mô hình, vẫn còn được xếp chồng lên các khối mã hóa (đặc biệt là các khối máy tính giải mã) ⋅ mỗi khối vẫn chứa tính chú ý, nhiều tầng cảm nhận (đặc biệt là Multilayer Perceptron,MLP) và hai lần trung bình được xếp vào một trong hai) ⋅ Root Mean Square Normalization,RMSNorm,MLP vẫn sử dụng SwiGLU, vẫn sử dụng quay vị trí ⋅ Rotary Position Embedding,RoPE) ⋅ 前置归归一化 (đặc biệt là Pre-Norm) ⋅权重绑定嵌入 (đặc biệt là các bản cắm có trọng lượng) ⋅ These are the basis with Llama、Mistral 相同之──

### 变化:以 MLA 替代 GQA(The twist: MLA thay vì GQA)

阶段 10 · 14 已说明,GQA 让多组 Q 头共享 K 和 V,从而缩小 KV 缓存――MLA 更进一步:将 K 和 V 压缩为共享低排潜在表示(Low-Rank Latent Representation),维度由`kv_lora_rank`指定,再按头即时解压;; KV 缓存 chỉ lưu trữ tiềm năng biểu hiện, mỗi tầng mỗi từ đơn thường là 512 浮点 số, chứ không phải là 8 x 128 = 1024 个。

Trong 128k 上下文下,DeepSeek-V3 sử dụng MLA: mỗi tầng mỗi từ元 một chia sẻ tiềm năng biểu hiện `c^{KV}`,K và V đều qua các dự án từ trung tâm xuất phát; những dự án trên có thể hấp thụ đến các mô hình mô hình sau:

```
kv_cache = num_layers * kv_lora_rank * max_seq_len * bytes_per_element
         = 61 * 512 * 131072 * 2
         = 7.6 GB
```

假设采用 GQA 基线(Llama 3 70B 的形状,8 个 KV 头、头维度 128),其成本为:

```
kv_cache = 2 * 61 * 8 * 128 * 131072 * 2
         = 30.5 GB
```

Trong 128k 上下文下, MLA 缓存大小是 Llama-3-70B 式 GQA 的四分之一.

代价是 MLA 每次注意力计算、每头都多步解压──额外计算相对节省的带宽较小,对长上下文推理而言净收益为正──

### 路由:无辅助损失负载均衡 (The routing: hỗ trợ-loss-free load balancing)

MoE 路由器 (Mỹ) quyết định mỗi từ từ bởi điểm cao nhất k 个专家处理──朴素路由器将过多工作集中在少数专家,让其他专家空──标准修复是增加惩罚负载不均衡的辅助损失项──辅助损失项──

DeepSeek-V3 引入无辅助损失方案:在路由器的未归化分数 (nói) ]] ]] ]] ]] ]] ]] ]] ]] ]] ]] ]] ]] ]] ]] ]] ]] ]] ]] ]] ]] ]] ]] ]] ]] ]] ]] ]] ]] ]] ]] ]] ]] ]] ]] ]] ]] ]] ]] ]] ]] ]] ]] ]] ]] ]] ]] ]] ]] ]] ]] ]] ]] ]] ]] ]] ]] ]] ]] ]] ]] ]] ]] ]] ]] ]] ]] ]] ]] ]] ]] ]] ]] ]] ]] ]] ]] ]] ]] ]]`e`过载则降低 `bias_e`, tải trọng thiếu hụt là tăng, không cần thêm lỗ, tập trung mục tiêu giữ đơn giản, chuyên gia tải trọng giữ cân bằng.

Ảnh hưởng của tác động đến thiệt hại chính: chưa được kiểm tra.

### MTP:更密集的训练与免费草稿(MTP: đào tạo dày đặc hơn + bản thảo miễn phí)

阶段 10 · 18 已说明,DeepSeek-V3 增加 D=1 MTP 模块,预测后方两个位置的词元──推理时,训练好的模块改作推测解码(Speculative Decoding) 草稿网络, chấp nhận率超过80%;训练时,每个隐藏状态获得D+1 = 2 监督目标,信号更密集──

参数:671B n mô hình chủ yếu tăng 14B, 开销为2.1%

### 训练:DualPipe(The training: DualPipe)

阶段 10 · 19 已说明, DualPipe là hai dòng chảy, sẽ chuyển hướng trước và ngược về các khối lượng công việc với các kết nối toàn cầu.

### 逐字段阅读配置(The config, trường theo trường)

Dưới đây là cấu hình DeepSeek-V3 đơn giản hóa:

```
hidden_size: 7168
intermediate_size: 18432   （稠密 MLP 隐藏维度，用于前几层）
moe_intermediate_size: 2048 （专家 MLP 隐藏维度）
num_hidden_layers: 61
first_k_dense_layers: 3    （前 3 层使用稠密 MLP）
num_attention_heads: 128
num_key_value_heads: 128   （MLA 下形式上等于 num_heads，但
                           真正的压缩由 kv_lora_rank 决定）
kv_lora_rank: 512          （MLA 潜在维度）
num_experts: 256            （每块 MoE 专家数）
num_experts_per_tok: 8      （前 8 路由）
shared_experts: 1           （每块始终启用的共享专家）
max_position_embeddings: 163840
rope_theta: 10000.0
vocab_size: 129280
mtp_module: 1               （深度 1 的一个 MTP 模块）
```

逐项解析:

- `hidden_size=7168`: 嵌入维度──
- `num_hidden_layers=61`:总块深度──
- `first_k_dense_layers=3`: 3 khối sử dụng ẩn số 18432, còn lại 58 khối sử dụng MoE。
- `num_attention_heads=128`:128 个查询头 个查询头 个查询头
- `kv_lora_rank=512`K và V  áp suất đến mức độ tiềm năng này, tái áp suất đầu giải áp suất
- `num_experts=256, num_experts_per_tok=8`Mỗi khối có 256 chuyên gia, đường dẫn chọn trước 8 个.
- `shared_experts=1`Ngoài các chuyên gia, còn có một chuyên gia xử lý từng từ luôn có sẵn.
- `moe_intermediate_size=2048`Mỗi chuyên gia có MLP  ẩn kích thước. Vì chuyên gia có 256 kích thước, vì vậy đơn chuyên gia có kích thước nhỏ hơn MLP 密.

### 参数核算 (tương tự là kế toán các tham số)

完整计算位于 `code/main.py`, kết quả chính là:

- 嵌入:`vocab * hidden = 129280 * 7168 = ~0.93B`
- 前 3 个密块:MLA 注意力(在计算器的简化统计中每块约84M) + 密 SwiGLU MLP(每块 `3 * 7168 * 18432 = ~396M`) + 归一化, tổng计约1.4B。
- 58 个 MoE 块:MLA 注意力(约 84M) + 256 个路由专家(每个 `3 * 7168 * 2048 = ~44M`) + 1 个共享专家(约44M) + 路由器 + 归一化──包含全部专家时每块约11.4B,58块共约661B──
- MTP 模块: công khai 模块为 14B, máy tính sử dụng khoảng 0.8B 密替代模块──

Tổng cộng: máy tính lấy ra mô hình chủ yếu khoảng 664B, mô hình công khai là 671B。Hugging Face  điểm kiểm tra là 685B, vì nó được tính vào 14B MTP 模块 trên 671B。 còn lại khoảng 1% khác biệt từ xử lý đơn giản hóa: máy tính lấy ra giải pháp trong MLA RoPE 维度、未绑定输出头以及少量小张量。

Mỗi lần chuyển động:

- 注意力: mỗi tầng 84M * 61 = ~5.1B, tất cả các tầng đều thực hiện.
- 激活 MLP:前 3层为密(`3 * 396M = ~1.2B`);58 个 MoE 层每层激活 8 个路由专家 + 1 个共享专家(每层 `9 * 44M = ~396M`,共约 23B) ⋅合计约 24B⋅
- 嵌入 + 归一化: khoảng 0.9B。
-  kích hoạt tổng khối lượng: kết quả máy tính là khoảng 30B, công khai là 37B。 phần lớn sự khác biệt trong ý thức: toàn bộ MLA  chứa RoPE  chiều kích và các truy vấn và khóa hơn, so với thống kê đơn giản hơn。 MTP 模块 không tính vào 37B。

### 671B / 37B 比例(Tỷ lệ 671B / 37B)

稀疏比为18倍, kích hoạt参数占总参数5.5%──DeepSeek-V3 là phần mềm có trọng lượng mở đầu tiên MoE 模型中最稀疏──Mixtral 8x7B tỷ lệ là 13/47(28%),密得多;Llama 4 Maverick's 17B/400B(4.25%) gần với nó──DeepSeek's judgment is:

### DeepSeek-V3 的定位(Trong nơi DeepSeek-V3 ngồi)

| 模型 | 总参数 | 激活参数 | 比例 | 注意力 | 创新设计 |
|-------|------|-------|-------|-----------|-------------|
| Llama 3 70B | 70B | 70B | 100% | GQA 64/8 | 无 |
| Llama 4 Maverick | 400B | 17B | 4.25% | GQA | 无 |
| Mixtral 8x22B | 141B | 39B | 27% | GQA | 无 |
| DeepSeek V3 | 671B | 37B | 5.5% | MLA 512 | MLA + MTP + 无辅助损失 + DualPipe |
| Qwen 2.5 72B | 72B | 72B | 100% | GQA 64/8 | YaRN 扩展 |

### 后续:R1、V4(R1 V4

DeepSeek-R1(2025) là một sản phẩm được thực hiện trên v3 骨干 để đào tạo khả năng suy nghĩ. R1 sử dụng cùng cấu trúc, thay đổi là phương pháp đào tạo sau đó.

DeepSeek-V4(Nếu phát hành) dự kiến giữ lại MLA + MoE + MTP,并增加 DeepSeek 稀疏注意力(DeepSeek Sparse Attention,DSA),即阶段 10 · 17 原生稀疏注意力(Native Sparse Attention,NSA)

```figure
moe-routing
```

## 使用方法( Sử dụng nó)

`code/main.py`Đối với DeepSeek-V3 形参数计算器.

重点观察:

- 总参数与公开671B 的对比──
-  active particle số lượng với công khai 37B đối số
- 128k 上下文 下 MLA với GQA của KV 缓存比较──
-  từng tầng, hiểu các yếu tố ngân sách thực tế đang phát triển ở đâu.

## 交付成果(Ship It)

本课产 出 `outputs/skill-deepseek-v3-reader.md`△ được định nghĩa DeepSeek Family Model (V3、R1 或未来变体), nó sẽ phân tích cấu trúc từng bộ phận, giải thích từng phần cấu trúc, theo số lượng các bộ phận,并识别模型采用四个 DeepSeek đặc biệt có sáng tạo nào.

## 练习(Các bài tập)

1. 运行 `code/main.py`                                                                                                                                                                                                                                                              

2. Việc phân bổ MLA  xếp hạng từ 512  đổi thành 256, tính 128k 上下文 下文 KV 缓存大小.

3. So sánh DeepSeek-V3 của(256 chuyên gia  8 路由) với giả tưởng của(512 chuyên gia  8 路由)                                                                                                                                                                                                                                             

4. 阅读 DeepSeek-V3 技术报告(arXiv:2412.19437) 第 2.1 节的 MLA 内容──用三句话解释为何 K、V 解压矩阵可吸收到后续矩阵乘法中,提高推理效率──

5. Phần lớn các hoạt động của DeepSeek-V3 sử dụng 8 位浮点 ((8-Bit Floating Point,FP8) đào tạo.

## 关键术语(Key Terms)

| 术语 | 常见说法 | 实际含义 |
|------|----------------|------------------------|
| 多头潜在注意力（Multi-Head Latent Attention，MLA） | “多头潜在注意力” | 将 K、V 压缩为共享低秩潜在表示（kv_lora_rank，通常 512），按头即时解压；KV 缓存只存潜在表示 |
| kv_lora_rank | “MLA 压缩维度” | K、V 共享潜在表示的大小，DeepSeek-V3 使用 512 |
| 前 k 个稠密层（First k Dense Layers） | “早期层保持稠密” | MoE 模型前几层跳过路由器，使用稠密 MLP 以保持稳定 |
| num_experts_per_tok | “前 k 路由” | 每词元激活的路由专家数，DeepSeek-V3 使用 8 |
| 共享专家（Shared Experts） | “始终启用的专家” | 不论路由结果都处理每个词元的专家，DeepSeek-V3 使用 1 个 |
| 无辅助损失路由（Auxiliary-Loss-Free Routing） | “偏置调整负载均衡” | 训练时调整各专家偏置，平衡负载，无需增加损失项 |
| MTP 模块（MTP Module） | “额外预测头” | 根据 $h^{(1)}$ 和 $E(t+1)$ 预测 $t+2$ 的 Transformer 块，提供更密集训练信号及免费草稿网络 |
| DualPipe | “双向流水线” | 将前向/反向计算与跨节点全互连重叠的训练调度 |
| 激活参数比例（Active Parameter Ratio） | “稀疏度” | active_params / total_params；DeepSeek-V3 为 5.5% |
| FP8 训练（FP8 Training） | “8 位训练” | 存储及许多计算使用 FP8，相比 BF16 内存约减半，付出少量质量代价 |

## 延伸阅读(Vì tiếp tục đọc)

- [DeepSeek-AI：DeepSeek-V3 技术报告（arXiv:2412.19437）](https://arxiv.org/abs/2412.19437):完整架构、训练及结果文档──
- [Hugging Face 上的 DeepSeek-V3 模型卡（Model Card）](https://huggingface.co/deepseek-ai/DeepSeek-V3): cấu hình tài liệu及部署说明
- [DeepSeek-V2 论文（arXiv:2405.04434）](https://arxiv.org/abs/2405.04434):引入 MLA 的前代模型──
- [DeepSeek-R1 论文（arXiv:2501.12948）](https://arxiv.org/abs/2501.12948): trong V3 架构 训练推理能力后继
- [原生稀疏注意力（arXiv:2502.11089）](https://arxiv.org/abs/2502.11089):Depseek 家族注意力未来方向──
- [DualPipe 仓库](https://github.com/deepseek-ai/DualPipe): training调度 để thực hiện:
