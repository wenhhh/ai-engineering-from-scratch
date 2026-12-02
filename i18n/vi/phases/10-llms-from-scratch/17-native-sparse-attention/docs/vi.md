# 原生稀疏注意力(Native Sparse Attention,DeepSeek NSA)

> Trong 64k 词元, sự chú ý chiếm 70-80% của sự chậm trễ giải mã. Mỗi phòng thí nghiệm mô hình mở có giải pháp. NSA của DeepSeek (ACL 2025) có thể lưu trữ: ba phân đoạn tập trung đồng bộ, phân biệt xử lý các phân đoạn tập trung 粗粒度 词元, chọn lọc 保留细粒度 词元, cũng như cung cấp cửa sổ trượt trên văn bản địa phương, tái thông qua tập hợp kiểm soát cửa sổ. Nó phù hợp với phần cứng tốt, thân thiết, đào tạo nguyên thủy, tức là sẵn sàng sử dụng trong thời gian đào tạo, chứ không phải được khuyến khích.

**Type:** Build
**Languages:** Python (stdlib), Rust
**Prerequisites:** 阶段 7 第 12 课（键值缓存、FlashAttention）、阶段 7 第 15 课（注意力变体）、阶段 10 第 16 课（差分注意力）
**Time:** ~60 分钟

## Học tập mục tiêu (Sự học tập mục tiêu)

- Nói rõ ba chi nhánh của NSA, cũng như những thông tin nào họ bắt được.
- Giải thích NSA tại sao có thể thực tập sinh học, trong khi phương pháp tập trung ít tập trung chỉ được sử dụng để đưa ra ý kiến.
- Với khối lượng nén và chọn top-k như biến thể, tính toán NSA trong 64k trên trên dưới đây tương đối với toàn bộ tính toán tiết kiệm tập trung.
- Sử dụng Python 标准库 để thực hiện bộ sưu tập 3 bộ trên chuỗi tổng hợp ngắn, kiểm chứng kiểm soát quyền hành vi.

## 问题(Vấn đề)

序列长度为N 时, toàn bộ sự chú ý mỗi tầng cần `O(N^2)`时间与 `O(N)`键值缓存──64k词元时,计算和内存带宽需求极大──NSA 论文给出的实测理论估计是:64k 时,注意力占总解码延迟的 70-80%──下游的首词元时间(TTFT)、每秒词元数和每百万词元成本,都由注意力成本主导──

稀疏注意力(Sparse Attention) là một câu trả lời rõ ràng. Các thử nghiệm trước đây được chia thành hai loại.

Native Sparse Attention,NSA,Yuan等,DeepSeek、北京大学、华盛顿大学,ACL 2025 最佳论文,arXiv:2502.11089)兼顾两者:模型在预训期间学习稀疏模式,再以适应内核算法实现,在推理时真正节省计算――

## 概念(The Concept)

### 三个并行分支 (Ba nhánh song song)

Đối với mỗi truy vấn, NSA hướng tới lưu trữ giá trị khóa 3 video hoạt động 3 lần:

1. **压缩分支（Compressed Branch）。**词元按大小 `l`分块, thường là 32 hoặc 64 ⋅ mỗi khối thông qua MLP nhỏ có thể học được 压缩 thành một từ vựng.

2. **选择分支（Selected Branch）。**Sử dụng số lượng chú ý của các phân tử nén, nhận dạng các khối top-k liên quan nhất với các truy vấn hiện tại.

3. **滑动窗口分支（Sliding-window Branch）。**查询关注 gần đây `W`个词元, thường là 512, lấy địa phương trên 下文──该分支捕获其他两支可能遗漏的结构性短程模式, ví dụ语法和局部共指──

3 bộ phận của các kết quả thông qua có thể học được của từng vị trí

```math
\text{out} = g_{\text{cmp}} \cdot \text{out}_{\text{cmp}} + g_{\text{sel}} \cdot \text{out}_{\text{sel}} + g_{\text{win}} \cdot \text{out}_{\text{win}}
```

`g_cmp, g_sel, g_win`Các MLP nhỏ được đặt vào để truy vấn được đặt vào để kiểm soát trọng lượng của các MLP nhỏ được đặt ra để kiểm soát trọng lượng của các MLP nhỏ.

### Tại sao đây là "đáng tạo được")

选择 top-k块是离散步骤,离散操作会中断梯度流 (gradient flow) ⋅往往稀疏注意力研究 或跳过选择操作的反向传播,从而限制训练; 或使用连续松,却无法在推理时得到真正稀疏性──

NSA bỏ qua vấn đề này: phân tử nén tự nó là hướng tới chuỗi hoàn chỉnh n có thể nhỏ gọn sự chú ý. n chỉ sử dụng các phân tử nén cao nhất trong phân tử nén, chọn tải vào những phân tử nén nào. n thông qua phân tử nén tự nó sẽ truyền đến phân tử nén, thay vì thông qua phân tử chọn truyền quá khứ.`top_k`Chỉ số chọn tự nó không có thang: nó chỉ kiểm soát từ nội dung vào những khối nào.

Đó là lý do NSA có thể sử dụng các bài tập dự kiến từ đầu đến cuối.

### 硬件适配内核 (tự nhiên của bộ máy)

NSA 内核针对现代 GPU 内存层次设计――外层循环根据GQA 组载入查询,内层循环为每组获取对应稀疏KV块,再在静态随机存储存储器(Static Random-access Memory,SRAM) 中计算注意力――每个查询组看到相同的选区块,因为选择按查询而不是查询头进行,所以KV 载入成本在组内摊销,算术强度保持较高――

论文报告 Triton 内核在 64k 解码时比 FlashAttention 快9倍,并加速随序列长度增长──前向和反向内核均已提供──

### 计算预算 (Budget tính toán)

Làm cho`N`为序列长度,`l`Để nén khối lớn,`k`为 top-k  chọn số lượng,`w`Vì cửa sổ trượt,`b`Vì được chọn khối lớn, thường bằng `l`

- 压缩分支: mỗi truy vấn `O(N/l)`个键, tổng计 `O(N * N / l)`
- 选择分支: mỗi truy vấn `O(k * b)`个键, tổng计 `O(N * k * b)`
- 滑动分支: mỗi truy vấn `O(w)`个键, tổng计 `O(N * w)`

总计:`O(N * (N/l + k*b + w))`

Khi đó`N = 64k, l = 64, k = 16, b = 64, w = 512`, mỗi chi phí truy vấn`1000 + 1024 + 512 = 2536 keys`, 完整注意力为 `64000 keys`,计算量缩小 25 倍──

Khi đó`N = 128k, l = 64, k = 16, b = 64, w = 512`, mỗi chi phí truy vấn`2000 + 1024 + 512 = 3536 keys`, 完整注意力为 `128000 keys`, giảm 36 lần, lợi ích tăng trưởng chiều dài của chuỗi, đó chính là mục đích cốt lõi.

### Comparison với các phương pháp khác (How does it compare)

| 方法 | 可微 | 真实推理加速 | 远距离召回 |
|--------|---------------|----------------------|-------------------|
| 仅滑动窗口 | 是 | 是 | 失败 |
| 跨步 / 块稀疏 | 是 | 是 | 部分 |
| KV 剪枝（H2O、StreamingLLM） | 不适用，推理时方法 | 是 | 部分 |
| MoBA（Moonshot） | 部分 | 是 | 良好 |
| NSA | 是，原生可微 | 是，64k 时 9 倍 | 与完整注意力相当 |

Đồng thời phát hành MoBA(Moonshot,arXiv:2502.13189) sử dụng các tư tưởng tương tự như ba đường vượt qua một đường, sẽ sử dụng nguyên tắc MoE để tập trung vào các khối.

```figure
sliding-window-attention
```

## 动手实现(Construit It)

`code/main.py`Trong chuỗi tổng hợp ngắn thực hiện ba phân tử,并 hiển thị:

- 压缩 MLP:为教学清晰,使用简单平均值池化(Mean Pooling)基线;真实 NSA 使用可学习 MLP。
- Do số lượng phân tử được thúc đẩy bởi áp suất phân支分数
- Gần đây`w`个词元上的滑窗注意力──
- 门控组合──
- Tăng lượng in tính so với sự chú ý hoàn toàn.

### 第 1 步:将词元压缩为块(Bước 1: nén các mã thông báo thành khối)

```python
def compress(K, l):
    n = len(K)
    n_blocks = (n + l - 1) // l
    out = []
    for b in range(n_blocks):
        start, end = b * l, min((b + 1) * l, n)
        block = K[start:end]
        summary = [sum(row[d] for row in block) / len(block) for d in range(len(K[0]))]
        out.append(summary)
    return out
```

### 第 2 步: 压缩分支注意力(Bước 2: 压缩-branch attention)

Để truy vấn và áp suất khóa vận hành softmax chú ý.

### 第 3 步:top-k 块选择(Step 3: top-k block selection)

选择分数最高的 `k`个压缩块的索引,载入其原始未压缩词元,再计算注意力──

### 第 4 步:滑动窗口注意力(Bước 4: chú ý cửa sổ trượt)

取最近 `w`个词元, đối với chúng vận hành tiêu chuẩn chú ý.

### 第 5 步:门控与组合(Bước 5: cổng + kết hợp)

Trong khi đó, các sản phẩm được sản xuất bằng cách sử dụng các loại hình khác nhau.

### 第 6 步:计算量计数(Step 6: tính toán)

Bài in các phân đoạn của mỗi truy vấn quan tâm số khóa và tổng số, với sự chú ý đầy đủ `N`比较──1024 词元合成序列,`l = 32, k = 4, w = 128`时,NSA Mỗi truy vấn关注 `32 + 128 + 128 = 288`个键, còn toàn bộ tập trung là 1024, giảm 3,5 lần.

## 实际应用( Sử dụng nó)

NSA đã được sử dụng để tìm kiếm sâu 自身长上下文预训流水线──截至 2026 年 4 月, công khai推理集成状态为:

- **DeepSeek 内部**:原生支持,公开权重使用 NSA 或后继 DeepSeek 稀疏注意力(Deepseek Sparse Attention,DSA)
- **vLLM**: đang được hỗ trợ bởi NSA để phát triển thực nghiệm cho DeepSeek-V3.x
- **SGLang**: đã xuất bản NSA 基准, sản xuất đường dẫn theo đuổi vLLM
- **llama.cpp / CPU**: không hỗ trợ; với khối lượng CPU, chia tách hạt nhân không đáng.

适合 sử dụng NSA:

- 目标上下文超过64k,且计算预算充足的预训或持续训练――
- 部署 DeepSeek 自身长上下文检查点,其权重原生支持 NSA。

Không phù hợp:

- 部署 đã có mô hình tập luyện tập trung mật, không có tập luyện liên tục thì không thể cải tiến NSA.
- 上下文 dưới 16k, 三分支开销超过省量.
- Nhóm 1 交互聊天──延迟敏感解码会受益, nhưng chỉ có长上下文时才成立──

## 交付成果(Ship It)

本课产 出 `outputs/skill-nsa-integrator.md` Định nghĩa các quy tắc đào tạo trước, tạo ra các chương trình tích hợp NSA: khối cục bộ cục bộ cục bộ cục bộ cục bộ cục bộ cục bộ cục bộ cục bộ cục bộ cục bộ cục bộ cục bộ cục bộ cục bộ cục bộ cục bộ cục bộ cục bộ cục bộ cục bộ cục bộ cục bộ cục bộ cục bộ cục bộ cục bộ cục bộ cục bộ cục bộ cục bộ cục bộ cục bộ cục bộ cục bộ cục bộ cục bộ cục bộ cục bộ cục bộ cục bộ cục bộ cục bộ cục bộ cục bộ cục bộ cục bộ cục bộ cục bộ cục bộ cục bộ cục bộ cục bộ cục bộ cục bộ cục bộ cục bộ cục bộ cục bộ cục bộ cục bộ cục bộ cục bộ cục bộ cục bộ cục bộ cục bộ cục bộ cục bộ cục bộ cục bộ cục bộ cục bộ cục bộ cục bộ cục bộ cục bộ cục bộ cục bộ cục bộ cục bộ cục bộ cục bộ cục bộ cục bộ cục bộ cục bộ cục bộ cục bộ cục bộ cục bộ cục bộ cục bộ cục bộ cục bộ cục bộ cục bộ cục bộ cục bộ cục bộ cục bộ cục bộ cục bộ cục bộ cục bộ cục bộ cục bộ cục bộ cục bộ cục bộ cục bộ cục bộ cục bộ cục bộ cục bộ cục bộ cục bộ cục bộ cục bộ cục bộ cục bộ cục bộ cục bộ cục bộ cục bộ cục bộ cục bộ cục bộ cục bộ cục bộ cục bộ cục bộ cục bộ cục bộ cục bộ cục bộ cục bộ cục bộ cục bộ cục bộ cục bộ cục bộ cục bộ cục bộ cục bộ cục bộ cục bộ cục bộ cục bộ cục bộ cục bộ cục bộ cục bộ cục bộ cục bộ cục bộ cục bộ cục bộ cục bộ cục bộ cục bộ cục bộ cục

## 练习(Các bài tập)

1. Trong 1024 词元合成序列运行 `code/main.py` sử dụng 3组预设扫描 `(l, k, w)`, ấn số lượng tính toán. Tìm ra số lượng khóa truy vấn tối thiểu, đồng thời trong các bài kiểm tra mũi biển đại dương giữ cho sự chú ý tương đối hoàn chỉnh 95% đối với tỷ lệ gọi lại.

2. Thay thế máy nén phân tử trung bình bằng MLP nhỏ có thể học được, hai tầng ∞ ẩn chiều 32∞ trong việc đào tạo trên nhiệm vụ tổng hợp của một khối trung bình, đo lường khoảng cách khó hiểu của đường cơ bản phân tử trung bình đối với dữ liệu.

3. Thực hiện MLP kiểm soát cửa, để hỏi để nhập, xuất ba tiêu chuẩn.

4. 计算支持 NSA 70B 模型在 128k 上下文的键值缓存预算,8 KV 头、头维度 128、BF16──与完整注意力和MLA相比,第10阶段第14课已显示MLA 数值──找出 NSA 细粒度分支键值缓存等于完整注意力时序列长度──

5. 阅读 NSA 论文(arXiv:2502.11089) 第 4 节, sử dụng 3 câu giải thích tại sao lại sử dụng áp suất分支注意力分数 để làm top-k 选择, chứ không phải đơn độc tính toán đường từ分数──答案须联系梯度流──

## 关键术语(Key Terms)

| 术语 | 常见说法 | 实际含义 |
|------|----------------|------------------------|
| 压缩分支（Compressed Branch） | “粗粒度视图” | 对块平均键计算注意力，每查询 $O(N/l)$ 个键，提供全局上下文 |
| 选择分支（Selected Branch） | “Top-k 块” | 对压缩分支分数最高的 `k` 个块进行细粒度注意力 |
| 滑动窗口（Sliding Window） | “局部上下文” | 对最近 `W` 个词元计算注意力，捕获短程模式 |
| 原生可训练性（Native Trainability） | “开着稀疏做预训练” | 稀疏模式在预训练中学习，而非推理时外挂 |
| 压缩块大小 l（Compression Block Size l） | “粗粒度视图的组大小” | 合成一个摘要的词元数，通常 32-64 |
| Top-k | “保留哪些块” | 读取原始词元的压缩块数量，通常 16 |
| 滑动窗口 W（Sliding Window W） | “局部注意力半径” | 通常 512，更短损害局部连贯性，更长浪费计算 |
| 分支门控（Branch Gate） | “如何混合三路” | 逐位置 MLP 输出，为三个分支贡献加权 |
| 硬件适配（Hardware Alignment） | “内核友好的稀疏” | 选择使实际 GPU 内核能兑现理论加速的稀疏模式 |
| DeepSeek 稀疏注意力（DSA） | “NSA 后继” | Deepseek Sparse Attention，DeepSeek 技术谱系中 NSA 之后的架构 |

## 延伸阅读(Vì tiếp tục đọc)

- [Yuan 等：《原生稀疏注意力：适配硬件且可原生训练的稀疏注意力》（arXiv:2502.11089，ACL 2025 最佳论文）](https://arxiv.org/abs/2502.11089):原论文
- [《DeepSeek-V3 技术报告》（arXiv:2412.19437）](https://arxiv.org/abs/2412.19437)NSA 面向的架构家族
- [Moonshot AI：《MoBA：面向长上下文大语言模型的混合块注意力》（arXiv:2502.13189）](https://arxiv.org/abs/2502.13189):同期研究, tập trung vào việc áp dụng các khối
- [Beltagy 等：《Longformer：长文档 Transformer》（arXiv:2004.05150）](https://arxiv.org/abs/2004.05150):滑动窗口的起源
- [Xiao 等：《StreamingLLM：使用注意力汇聚点的高效流式语言模型》（arXiv:2309.17453）](https://arxiv.org/abs/2309.17453)NSA 改进的推理时稀疏基线
- [Dao 等：《FlashAttention-2》（arXiv:2307.08691）](https://arxiv.org/abs/2307.08691)NSA 内核在 64k 时超的完整注意力基线
