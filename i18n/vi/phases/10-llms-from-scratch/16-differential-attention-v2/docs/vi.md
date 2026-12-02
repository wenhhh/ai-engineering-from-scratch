# 差分注意力 V2(Đối quan khác biệt (V2))

> Softmax chú ý sẽ phân phối ít lượng xác suất cho mỗi từ không phù hợp. Sau khi vượt qua 100k từ, tiếng ồn tích lũy và lội đi tín hiệu.

**Type:** Build
**Languages:** Python (stdlib), Rust
**Prerequisites:** 阶段 7 第 02 课（自注意力）、阶段 7 第 15 课（注意力变体）、阶段 10 第 14 课（架构详解）
**Time:** ~60 分钟

## Học tập mục tiêu (Sự học tập mục tiêu)

- 准确说明 softmax 注意力为什么存在噪音底下 (声地)),以及为什么它随着下文长度增长而而而而而而而而而而而而而而而而而而而而而而而而而而而而而而而而而而而而而而而而而而而而而而而而而而而而而而而而而而而而而而而而而而而而而而而而而而而而而而而而而而而而而而而而而而而而而而而而而而而而而而而而而而而而而而而而而而而而而而而而而而而而而而而而而而而而而而而而而而而而而而而而而而而而而而而而而而而而而而而而而而而而而而而而而而而而而而而而而而而而而而而而而而而而而而而而而而而而而而而而而而而而而而而而而而而而而而而而而而而而而而而而而而而而而而而而而而而而而而而而而而而而而而而而而而而而而而而而而而而而而而而而而而而而而而而而而而而而而而而而而而而而而而而而而而而而而而而而而而而而而而而而而而而而而而而而而而而而而而而而而而而而而而而而而而而而而而而而而而而而而而而而而而而而而而而而而而而而而而而而而而而而而而而而而而而而而而而而而而而而而而而而而而而而而而而而而而而而而而而而而而而而而而而而而而而而而而而而而而而而而而而而而而而而而而而而而而而而而而而而而而而而而而而而而而而而而而而而而而而而而而而而而而而而而而而而而而而而而
- 推导差分注意力公式,解释减法为什么能抵消共享噪音分量,同时保留信号──
- Sự khác biệt giữa V1 và V2: những gì nhanh hơn, đơn giản hơn, ổn định hơn, và những thay đổi khác nhau là gì cần thiết để sản xuất đào tạo trước.
- Sử dụng Python tinh khiết từ zero thực hiện sự phân biệt sự chú ý, và tạo ra tín hiệu tăng tiếng ồn trên kiểm tra tiếng ồn抵消性质.

## 问题(Vấn đề)

标准 softmax chú ý một tính chất toán học, quy mô lớn được chuyển thành câu hỏi khó chạy.`q`, chú ý quyền trọng`softmax(qK^T / sqrt(d))` Softmax 永远不能产生精确零值: mỗi không phù hợp từ元都会获得正概率质量──这些残余概率质量是噪音,随着下文长度增加── 在 128k 词元下, ngay cả khi mỗi không phù hợp từ元只占 0.0001% 概率,127.999 相加也占总量的13%.

Thực nghiệm biểu hiện để chú ý đầu干扰:长上下文检索增强生成(RAG) trong 幻觉引用,100k 词元检索任务中的中间信息丢失(Lost in the Middle), cũng như hơn 32k 后大海捞针(Nàng-in-haystack) trên基准微准准准准准准准准准准准准准准准准准准准准准准准准准准准准准准准准准准准准准准准准准准准准准准准准准准准准准准准准准准准准准准准准准准准准准准准准准准准准准准准准准准准准准准准准准准准准准准准准准准准准准准准准准准准准准准准准准准准准准准准准准准准准准准准准准准准准准准准准准准准准准准准准准准准准准准准准准准准准准准准准差差差差差差差差:相对对对对对对对对对对对对对对对对对对对对对对对对对对对对对对对对对对对对对对对对对对对对对对对对对对对对对对对对对对对对对对对对对对对对对对对对对对对对对对对对对对对对对对对对对对对对对对对对对对对对对对对对对对对对对对对对对对对对对对对对对对对对对对对对对对对对对对对对对对对对对对对对对对对对对对对对对对对对对对对对对对对对对对对对对对对对对对对对对对对对对对对对对对对对对对对对对对对对对对对对对对对对对对对对对对对对对对对对对对对对对对对对对对对对对对对对对对对对对对对对对对对对对对对对对对对对对对对对对对对对对对对对对对

Ba vấn đề của DIFF V1 khiến nó không thể vào trong dòng chảy đào tạo trước: mỗi giải mã bước cần tải vào hai lần lưu trữ giá trị; yêu cầu tự xác định CUDA 内核, phá vỡ FlashAttention 兼容性; từng đầu RMSNorm 使 70B trên quy mô đào tạo dài không ổn định.

## 概念(The Concept)

### Softmax 的噪音底 (Đối độ tiếng ồn của softmax)

 Đối với các câu hỏi `q`Với Key`K = [k_1, ..., k_N]`,注意力权重为:

```math
w_i = \frac{\exp(q \cdot k_i / \sqrt{d})}{\sum_j \exp(q \cdot k_j / \sqrt{d})}
```

Không có gì cả.`w_i`会为零. Nếu.`k_i`Với`q`完全无关,分数 `q . k_i`Cũng không phải 0, nhưng là gần 0 , biến động , tỷ lệ khác nhau `||q||^2 / d`softmax 归结后, mỗi không liên quan từ vẫn đối với quyền tăng và đóng góp `O(1/N)`△无关词元总贡献为 `O((N-1)/N) = O(1)`,并不是小量──

模型想要类似硬顶-k 的行为:匹配词元权重高,其他位置接近零──Softmax 太平滑,无法直接做到──

### 差分思想 (Điều khác biệt)

Để phân chia mỗi đầu của Q và K 投影分成两个部分:$Q = (Q_1, Q_2)$- Tôi không biết.$K = (K_1, K_2)$△计算两个注意力图:

```math
\begin{aligned}
A_1 &= \mathop{\mathrm{softmax}}(Q_1 K_1^T / \sqrt{d}) \\
A_2 &= \mathop{\mathrm{softmax}}(Q_2 K_2^T / \sqrt{d})
\end{aligned}
```

输出:

```math
\mathop{\mathrm{DiffAttn}} = (A_1 - \lambda \cdot A_2) V
```

减法抵消两个图共享的噪音分布―― Nếu hai图 có trọng lượng gần như bình đẳng trên 127k 无关词元,随时初始化就这样,这些权重就会抵消――信号, tức là trọng lượng đỉnh trên một số ít thực sự liên quan từ, chỉ có thể抵消 trên hai图中度相; mô hình đào tạo sau sẽ không xảy ra như vậy――

`lambda`là từng đầu có thể học được, số hóa là`lambda = exp(lambda_q1 dot lambda_k1) - exp(lambda_q2 dot lambda_k2) + lambda_init`Nó có thể là một thứ xấu.`lambda_init`默认是0.8 这样小正数.

### Tại sao giống như分头降噪(Tại sao điều này phù hợp đầu tiếng ồn-bấm)

Hãy tưởng tượng hai máy ghi âm có tiếng ồn cùng một âm thanh, cả hai đều thu thập tiếng nói với tiếng ồn bối cảnh liên quan.`lambda`Học tập là sự cân bằng như thế này.

### V1 vs V2 的差异(V1 vs V2: sự khác biệt)

V1  giữ các tham số tương tự với bộ chuyển đổi đường gốc. Để làm cho mỗi đầu có hai truy vấn, nó sẽ giảm chiều kích của đầu một nửa, khả năng biểu hiện của đầu bị tổn hại, nghiêm trọng hơn là mỗi đầu có giá trị dự trữ cũng giảm một nửa.

V2 sẽ tăng gấp đôi số đầu truy vấn, giữ KV 头不变, từ đầu chiếu lấy các tham số.$O_W$投影──三件事情同时发生:

1. 解码速度与基线相当, key value缓存 chỉ được tải vào một lần.
2. FlashAttention 无需修改,不用自定义内核──
3. 解码算术强度(Arithmetic Intensity) nâng cao, mỗi từ HBM 载入一字节,执行更多计算──

V2 cũng di chuyển V1 được sử dụng để giảm ổn định RMSNorm.70B lớp dự phòng đào tạo, như vậy RMSNorm sử dụng đào tạo giai đoạn sau không ổn định. V2 sử dụng đơn giản hơn khởi tạo kế hoạch thay thế, không cần thêm các mô-đun khác cũng có thể giữ ổn định.

### 适用时机(Khi nào để đạt được nó)

| 工作负载 | 收益 |
|----------|---------|
| 长上下文 RAG（64k 以上） | 更干净的注意力图，更少幻觉引用 |
| 大海捞针基准 | 超过 32k 后准确性明显提升 |
| 多文档问答（Multi-document QA） | 减少跨文档干扰 |
| 8k 代码补全 | 收益很小，不值得修改架构 |
| 短对话（< 4k） | 与基线基本无法区分 |

Giá trị tăng lên theo chiều dài của văn bản: 4k 词元时, tiếng ồn dưới đủ nhỏ, tiêu chuẩn chú ý là rất tốt; 128k 时, nó sẽ mang lại thiệt hại:

### Với 2026 năm khác thiết kế của组合(Làm thế nào nó xếp chồng với các nút khác 2026)

| 特性 | 是否兼容 DIFF V2？ |
|---------|------------------------|
| GQA | 是，V2 增加 Q 头而非 KV 头 |
| MLA（DeepSeek） | 原理上可以，但尚无将两者结合的公开论文 |
| MoE | 是，注意力独立于 MLP 块 |
| RoPE | 是，无变化 |
| YaRN / 长上下文缩放 | 是，正是 DIFF 最有帮助的场景 |
| FlashAttention | V2 兼容，V1 不兼容 |
| 推测解码（Speculative Decoding） | 是，注意力变化对推测解码循环不可见 |

```figure
differential-attention
```

## 动手实现(Construit It)

`code/main.py`Sử dụng Python để thực hiện sự phân biệt sự chú ý.

### 第 1 步: tiêu chuẩn softmax 注意力(Bước 1: tiêu chuẩn softmax chú ý)

Sử dụng quy tắc: quy tắc: quy tắc: quy tắc: quy tắc: quy tắc: quy tắc: quy tắc: quy tắc: quy tắc: quy tắc: quy tắc: quy tắc: quy tắc: quy tắc: quy tắc: quy tắc: quy tắc: quy tắc: quy tắc: quy tắc: quy tắc: quy tắc: quy tắc: quy tắc: quy tắc: quy tắc: quy tắc: quy tắc: quy tắc: quy tắc: quy tắc: quy tắc: quy tắc: quy tắc: quy tắc: quy tắc: quy tắc: quy tắc: quy tắc: quy tắc: quy tắc: quy tắc: quy tắc: quy tắc: quy tắc: quy tắc: quy tắc: quy tắc: quy tắc: quy tắc: quy tắc: quy tắc: quy tắc: quy tắc: quy tắc: quy tắc: quy tắc: quy tắc: quy tắc: quy tắc: quy tắc: quy định: quy định: quy định: quy định: quy định: quy định: quy định: quy định: quy định: quy định: quy định: quy định: quy định: quy định: quy định: quy định: quy định: quy định: quy định: quy định: quy định: quy định: quy định: quy định: quy định: quy định: quy định: quy định: quy định: quy định: quy định: quy định: quy định: quy định: quy định: quy định: quy định: quy định: quy định: quy định: quy định: quy định: quy định: quy định: quy định: quy định: quy định: quy định: quy định: quy định: quy định: quy định: quy định: quy định: quy định: quy định: quy định: quy định: quy định: quy định: quy định: quy định: quy định: quy định: quy định: quy định: quy định: quy định: quy định: quy định: quy định: quy định: quy định: quy định: quy định: quy định: quy định: quy định: quy định: quy định: quy định: quy định: quy định: quy định: quy định: quy định: quy định: quy định: quy định: quy định: quy định: quy định: quy định: quy định: quy định: quy định: quy định: quy định: quy định: quy định: quy định: quy định: quy định: quy định: quy định: quy định: quy định:

```python
def softmax(row):
    m = max(row)
    exps = [math.exp(x - m) for x in row]
    s = sum(exps)
    return [e / s for e in exps]
```

### 第 2 步:将 Q、K 拆为两半(Step 2: chia Q, K thành hai nửa)

V1 方式是头维度减半; V2 方式是保持头维度、头数翻倍;;教学实现为清晰起见采用V1,数学完全相同,只是维度管理不同──

### 第 3 步: hai Softmax 分支再相减(Bước 3: hai Softmax nhánh + trừ)

```python
A1 = [softmax([dot(q1, k) / scale for k in K1]) for q1 in Q1]
A2 = [softmax([dot(q2, k) / scale for k in K2]) for q2 in Q2]
diff_weights = [[a1 - lam * a2 for a1, a2 in zip(r1, r2)] for r1, r2 in zip(A1, A2)]
out = [[sum(w * v[j] for w, v in zip(row, V)) for j in range(d_v)] for row in diff_weights]
```

Lưu ý: Xuất lượng trọng lượng có thể được chuyển đổi sang tiêu cực.

### 第 4 步:测量噪声抵消(Bước 4: đo âm thanh hủy âm thanh)

构建长度为1024的合成序列,将信号词元放置已知位置,其余填充噪音――分别计算信号位置上的标准软max 注意力权重与差分注意力权重,测量两者信噪比(Signal-to-noise Ratio,SNR) ――根据训练使两支产生差异程度,DIFF 注意力可稳定获得3-10倍信噪比――

### 第 5 步: V1 vs V2 参数核算(Bước 5: V1 vs V2 tính toán tham số)

给定配置 ((hidden=4096  heads=32  heads=128), 打印:

- 基线 biến thể: Q、K、V 大小均为 `hidden * hidden`, MLP vì 4 * ẩn
- DIFF V1:Q、K `hidden * hidden`, V vì `hidden * hidden`,不变; nội bộ kích thước giảm một nửa, tăng dần`lambda`参数 $(O(\text{heads} \cdot d_{\text{head}}))$
- DIFF V2:Q`2 * hidden * hidden`, K vì `hidden * hidden`, V vì `hidden * hidden`                                                                                                                                                                                                                                                              $O_W$前投影回低维, tăng cùng `lambda`参数。

Học tập thực hiện đo lường và in V2 chi phí phụ tham số, mỗi tập trung khối tăng khoảng `hidden * hidden`

## 实际应用( Sử dụng nó)

截至 2026 年 4 月, DIFF V2  chưa xuất hiện trong tất cả các máy chủ sản xuất, nhưng vLLM và SGLang đang tập hợp.

- Microsoft 内部长上下文生产模型──
- Nhiều dự án hướng tới 256k trên trên mô hình mở đào tạo nghiên cứu tái hiện.
- Trong giao lưu lớp hợp DIFF chú ý và trượt cửa sổ chú ý cấu trúc hỗn hợp.

2026:

- Từ Zero Training New Model, mục tiêu hiệu quả trên văn bản dưới đây là hơn 64k.
- 微调长上下文模型,且评估失败主要来自中间信息丢失.

Không phù hợp với trường hợp sử dụng:

- Trong khi đó, các nhà sản xuất đã được trang bị các sản phẩm khác nhau.
-                                                                                                                                                                                                                                                               

## 交付成果(Ship It)

本课产 出 `outputs/skill-diff-attention-integrator.md` Được định cấu trúc mô hình, mục tiêu, chiều dài, hình ảnh và ngân sách đào tạo, nó sẽ tạo ra sự phân biệt sự chú ý vào các chương trình tập hợp mới của dự kiến đào tạo hoặc LoRA 微调.

## 练习(Các bài tập)

1. 运行 `code/main.py` Thử nghiệm tổng hợp truy vấn trên phân biệt chú ý báo cáo của tiếng ồn cao hơn tiêu chuẩn mềmmax chú ý.

2. Đối với mô hình cấp 7B (họp=4096、 đầu=32、d_head=128、32 层), tính toán các phân tích từ DIFF V1、基线 đến DIFF V2, cho thấy các thành phần nào tăng các phân tích, những thành phần nào không thay đổi―

3. 阅读 DIFF V1 论文(arXiv:2410.05258) 节 3 với DIFF V2 Hugging Face 博客第 2 节。用两句解释 V1's逐头 RMSNorm为何必要,以及 V2为何能够移除它而不导致训练发散──

4. 实现消融实验(Ablation): sử dụng `lambda = 0`(纯第一个软max) với`lambda = 1`(Complete phase reduction) tính toán phân biệt sự chú ý. Trong các truy vấn tổng hợp quét và đo lường sự thay đổi về tiếng ồn, tìm ra những gì làm cho tiếng ồn lớn nhất.`lambda`

5. 将教学实现扩展为 GQA + DIFF V2,选用8 KV 头和32 Q 头――展示键值缓存大小与同样 (8, 32) 配置的基线 GQA 模型一致――

## 关键术语(Key Terms)

| 术语 | 常见说法 | 实际含义 |
|------|----------------|------------------------|
| 差分注意力（Differential Attention） | “两个 softmax 相减” | 将 Q、K 各拆成两半，计算两个 softmax 图，从第一个中减去经 $\lambda$ 缩放的第二个，再乘 V |
| 噪声底（Noise Floor） | “softmax 非零尾部” | softmax 为每个无关词元分配 $O(1/N)$ 权重，在长上下文中总和为 $O(1)$ |
| lambda | “相减缩放量” | 逐头可学习标量，参数化为 `exp(lq1.lk1) - exp(lq2.lk2) + lambda_init`，可为负 |
| DIFF V1 | “ICLR 2025 版本” | 原始差分 Transformer，为保持参数量而将头维度减半，需要自定义内核，解码较慢 |
| DIFF V2 | “2026 年 1 月修正版” | Q 头翻倍、KV 头不变，解码速度与基线相当，兼容 FlashAttention |
| 逐头 RMSNorm（Per-head RMSNorm） | “V1 稳定器” | V1 在相减后应用的额外归一化，V2 为防止训练后期不稳定而移除 |
| 信噪比（Signal-to-noise Ratio） | “多少注意力被浪费” | 真实信号位置权重与无关位置平均权重之比 |
| 中间信息丢失（Lost in the Middle） | “长上下文故障模式” | 长上下文中间文档的检索准确性下降的经验现象，DIFF 可缓解 |
| 算术强度（Arithmetic Intensity） | “每载入字节的 FLOPs” | V2 通过每次 KV 载入处理双倍查询，提高解码算术强度，对内存受限解码很重要 |

## 延伸阅读(Vì tiếp tục đọc)

- [Ye 等：《差分 Transformer》（arXiv:2410.05258，ICLR 2025）](https://arxiv.org/abs/2410.05258): bài viết ban đầu, chứa âm thanh抵消理论和长上下文消融实验
- [Microsoft unilm：《差分 Transformer V2》（Hugging Face 博客，2026 年 1 月）](https://huggingface.co/blog/microsoft/diff-attn-v2): sản xuất重写,解码与基线相当,兼容 FlashAttention
- [《理解差分 Transformer 如何释放预训练自注意力》（arXiv:2505.16333）](https://arxiv.org/abs/2505.16333): phân tích giảm法 làm thế nào có thể phục hồi tập luyện tập trung
- [《共享 DIFF Transformer》（arXiv:2501.17900）](https://arxiv.org/html/2501.17900):参数共享变体
- [Vaswani 等：《注意力就是你所需要的一切》（arXiv:1706.03762）](https://arxiv.org/abs/1706.03762)DIFF dựa trên Transformer 基线
- [Liu 等：《迷失在中间》（arXiv:2307.03172）](https://arxiv.org/abs/2307.03172)DIFF chú ý nhắm vào dài trên dưới
