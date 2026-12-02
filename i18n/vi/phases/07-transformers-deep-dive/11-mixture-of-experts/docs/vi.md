# 混合专家(Mích hợp các chuyên gia, Bộ Ngoại giao)

> 密 70B Transformer cho mỗi từ kích hoạt tất cả các tham số;671B MoE Mỗi từ chỉ kích hoạt 37B, nhưng đã vượt qua các thử nghiệm cơ sở khác nhau.

**Type:** Build
**Languages:** Python, Rust
**Prerequisites:** 阶段 7 · 05（完整 Transformer），阶段 7 · 07（GPT）
**Time:** ~45 分钟

## 问题(Vấn đề)

密 biến thể 推理浮点运算量等于参数乘以 2 ((前向传播) ⋅扩大密模型,每个词元必须支付全部成本──到2024年,前沿模型撞上计算墙:要显然变聪明,每个词元 FLOPs就必须指数增长──

混合专家打破这个关联──将每个FFN 替换为 $E$个独立专家,加一个为每词元选择 $k$个专家的路由器──总参数 = $E \times \text{FFN size}$, mỗi từ元激活参数 = $k \times \text{FFN size}$◊2026 năm điển hình$E=256$$k=8$❖ Kho lưu trữ$E$扩展,计算随$k$扩展──

2026 年前沿模型几乎全是 MoE:DeepSeek-V3(总计 671B / 激活 37B) ✓ Mích 8×22B、Qwen2.5-MoE、Llama 4、Kimi K2、gpt-oss。

## 概念(The Concept)

![MoE 层：路由器为每词元从 E 个专家中选择 k 个](../assets/moe.svg)

### 替换 FFN(The FFN swap)

密 Transformer 模块:

```
h = x + attn(norm(x))
h = h + FFN(norm(h))
```

MoE 模块:

```
h = x + attn(norm(x))
scores = router(norm(h))              # (N_tokens, E)
top_k = argmax_k(scores)              # 每词元从 E 个专家中选择 k 个
h = h + sum_{e in top_k}(
        gate(scores[e]) * Expert_e(norm(h))
    )
```

Mỗi chuyên gia là FFN độc lập, thường được gọi là SwiGLU.`k`个专家, nhận được sự kết hợp của nó

### 负载均衡问题 (vấn đề cân bằng tải trọng)

Nếu các nhà điều khiển đưa 90% từ của các chuyên gia vào 3, các chuyên gia khác sẽ bị đói.

1. **辅助负载均衡损失（Auxiliary load-balancing loss）**(Switch Transformer、Mixtral)  thêm với tỷ lệ sử dụng chuyên gia khác nhau về phần phạt  hiệu quả, nhưng tăng một siêu số và một tín hiệu thang thứ hai 
2. **专家容量与词元丢弃（Expert capacity + token dropping）**(早期 Switch) ✿ Mỗi chuyên gia nhất xử lý $C \times N/E$个词元,溢出词元跳过这个层――损害质量――
3. **无辅助损失均衡（Auxiliary-loss-free balancing）**(DeepSeek-V3)。 tăng thêm mỗi chuyên gia được học tập, thay đổi các bộ phận trên đường dẫn  chọn──偏置在训练损失之外更新,不惩罚主目标, là những bước đột phá lớn trong năm 2024──

Thực hành của DeepSeek-V3 là: sau mỗi bước đào tạo, kiểm tra các chuyên gia sử dụng cao hơn hoặc thấp hơn mục tiêu, sẽ được điều chỉnh`±γ`△ chọn sử dụng `scores + bias`, cho các chuyên gia kiểm soát cửa tỷ lệ vẫn sử dụng không thay đổi nguyên thủy`scores`                                                                                                                                                                                                                                                              

### 共享专家(Các chuyên gia chia sẻ)

DeepSeek-V2/V3 cũng sẽ phân chia chuyên gia thành 2 loại: * chia sẻ* và * đường *. Mỗi từ qua tất cả các chuyên gia chia sẻ, đường bởi chuyên gia thông qua top-k  chọn.

### 细粒度专家(Các chuyên gia hạt mỏng)

Trong khi đó, mỗi chuyên gia đều có FFN hoàn chỉnh.`E`较小(864),`k`较小(12)。

现代细粒度 MoE(DeepSeek-V3、Qwen-MoE) 中, mỗi chuyên gia hơn,为FFN 大小的1/8──$E$较大(256+),$k$Cũng lớn hơn(8+)。 tổng số nguyên tố giống nhau, tổng số tăng nhanh hơn, mỗi từ có $\binom{256}{8} \approx 400$Hàng tỷ người có thể làm việc tốt hơn, chậm hơn.

### 成本概况(Phương trình chi phí)

Mỗi từ, mỗi tầng:

| 配置 | 每词元激活参数 | 总参数 |
|--------|-----------------------|--------------|
| Mixtral 8×22B | ~39B | 141B |
| Llama 3 70B（稠密） | 70B | 70B |
| DeepSeek-V3 | 37B | 671B |
| Kimi K2（MoE） | ~32B | 1T |

DeepSeek-V3 đã đánh bại gần như tất cả các thử nghiệm về Llama 3 70B, đồng thời**每词元实际激活 FLOPs 更少**◊参数更多 nghĩa là hiểu biết nhiều hơn, kích hoạt FLOPs 更多 nghĩa là mỗi từ tính nhiều hơn.

### 代价:内存(Tài lượm: trí nhớ)

Bất kể các chuyên gia kích hoạt, tất cả các chuyên gia đều ở lại GPU。671B 模型的 fp16 权重需要约1.3 TB 显存。部署前沿 MoE 需要专家并行(专家并行(专家共行:将专家分片到多个 GPU,经网络路由词元。延迟由全互连(All-to-All)通信而非矩阵乘法主导──

```figure
expert-routing
```

## 动手实现(Construit It)

参见 `code/main.py` Sử dụng các tiêu chuẩn xây dựng chặt chẽ MoE tầng, bao gồm:

- `n_experts=8`个类 SwiGLU 专家( để diễn tả, mỗi chỉ một tầng线性层)
- top-k=2 路由
- Softmax 归一化门控权重
- Thông qua mỗi chuyên gia định vị đạt được sự cân bằng không hỗ trợ mất mát

`code/main.rs`Rust 移植 phiên bản của biểu diễn có cùng hàm với, chỉ sử dụng standard library.

```bash
python3 code/main.py
rustc --edition 2021 -O code/main.rs -o /tmp/lesson && /tmp/lesson
```

### 第 1 步:路由器(Bước 1: bộ định tuyến)

```python
def route(hidden, W_router, top_k, bias):
    scores = [sum(h * w for h, w in zip(hidden, W_router[e])) for e in range(len(W_router))]
    biased = [s + b for s, b in zip(scores, bias)]
    top_idx = sorted(range(len(biased)), key=lambda i: -biased[i])[:top_k]
    # softmax over ORIGINAL scores of the chosen experts
    chosen = [scores[i] for i in top_idx]
    m = max(chosen)
    exps = [math.exp(c - m) for c in chosen]
    s = sum(exps)
    gates = [e / s for e in exps]
    return top_idx, gates
```

偏置影响选择,不影响门控制权重──这是DeepSeek-V3 的技巧:偏置纠正负载不均,却不改变模型预测方向──

### 第 2 步:让100 个词元通过路由器(Bước 2: chạy 100 token qua bộ định tuyến)

Theo các chuyên gia hoạt động thường xuyên. Không có sự thay đổi thay đổi thay đổi thay đổi thay đổi thay đổi thay đổi thay đổi thay đổi thay đổi thay đổi thay đổi thay đổi thay đổi thay đổi thay đổi thay đổi thay đổi thay đổi thay đổi thay đổi thay đổi thay đổi thay đổi thay đổi thay đổi thay đổi thay đổi thay đổi thay đổi thay đổi thay đổi thay đổi thay đổi thay đổi thay đổi thay đổi thay đổi thay đổi thay đổi thay đổi thay đổi thay đổi thay đổi thay đổi thay đổi thay đổi thay đổi thay đổi thay đổi thay đổi thay đổi thay đổi thay đổi thay đổi thay đổi thay đổi thay đổi thay đổi thay đổi thay đổi thay đổi thay đổi thay đổi thay đổi thay đổi thay đổi thay đổi thay đổi thay đổi thay đổi thay đổi thay đổi thay đổi thay đổi thay đổi thay đổi thay đổi thay đổi thay đổi thay đổi thay đổi thay đổi thay đổi thay đổi thay đổi thay đổi thay đổi thay đổi thay đổi thay đổi thay đổi thay đổi thay đổi thay đổi thay đổi thay đổi thay đổi thay đổi thay đổi thay đổi thay đổi thay đổi thay đổi thay đổi thay đổi thay đổi thay đổi thay đổi thay đổi thay đổi thay đổi thay đổi thay đổi thay đổi thay đổi thay đổi thay đổi thay đổi thay đổi thay đổi thay đổi thay đổi thay đổi thay đổi thay đổi thay đổi thay đổi thay đổi thay đổi thay đổi thay đổi thay đổi thay đổi thay đổi thay đổi thay đổi thay đổi thay đổi thay đổi thay đổi thay đổi thay đổi thay đổi thay đổi thay đổi thay đổi thay đổi thay đổi thay đổi thay đổi thay đổi thay đổi thay đổi thay đổi thay đổi thay đổi thay đổi thay đổi thay đổi thay đổi thay đổi thay đổi thay đổi thay đổi thay đổi thay đổi thay đổi thay đổi thay đổi thay đổi thay đổi thay đổi thay đổi thay đổi thay đổi thay đổi thay đổi thay đổi thay đổi thay đổi thay đổi thay đổi thay đổi thay đổi thay đổi thay đổi thay đổi thay đổi thay đổi thay đổi thay đổi thay đổi thay đổi thay đổi thay đổi thay đổi thay đổi thay đổi thay đổi thay đổi.`-γ`, sử dụng thiếu chuyên gia vì`+γ`), số lần sử dụng trong thế hệ 收到平均分布──

### 第 3 步:比较参数量(Bước 3: so sánh số lượng param)

印 MoE 配置的密等效应参数──仿 DeepSeek-V3:256 个路由专家、1个共享专家、8个激活专家,d_model=7168──总参数惊人,激活数量是密 Llama 3 70B 的七分之一──

## 实际应用( Sử dụng nó)

HuggingFace 加载方式:

```python
from transformers import AutoModelForCausalLM, AutoTokenizer
model = AutoModelForCausalLM.from_pretrained("mistralai/Mixtral-8x22B-v0.1")
```

Trong năm 2026 sản xuất, vLLM 原生支持 MoE 路由,SGLang 提供最快的专家并行路径──两者均自动处理顶级选择与专家并行──

**何时选择 MoE：**
- Hy vọng đạt được chất lượng hàng đầu với chi phí suy luận ít hơn mỗi từ.
- Có đủ sự tồn tại và cơ sở hạ tầng chuyên nghiệp.
- 工作负载侧重词元生成(聊天、代码),而非长上下文(长文档) 』

**何时不选 MoE：**
- 边缘部署:不管激活多少FLOP, phải trả toàn bộ chi phí lưu trữ.
- 延迟关键的单用户服务:专家路由增加开销.
- 小模型(<7B):MôE có lợi thế chất lượng chỉ xuất hiện sau khi tính toán giá trị của kích hoạt số hơn 6B.

## 交付成果(Ship It)

参见 `outputs/skill-moe-configurator.md` Kỹ năng này dựa trên các yếu tố ngân sách  đào tạo từ ngữ và mục tiêu triển khai, cho Bộ Ngoại giao mới  chọn E ̊k 和 chia sẻ chuyên gia布局──

## 练习(Các bài tập)

1. **简单。**运行 `code/main.py`, quan sát tỷ lệ sử dụng chuyên gia cân bằng trong 50 lần
2. **中等。**Sử dụng các bộ viền dựa trên Hash để thay thế các bộ viền học tập (định nghĩa, không cần học tập) ◊ So sánh chất lượng và cân bằng ◊ làm thế nào để máy viền học tập tốt hơn?
3. **困难。**实现组相对策略优化 (Group Relative Policy Optimization,GRPO)式轨迹匹配路由(DeepSeek-V3.2 技巧): ghi chép các chuyên gia trong quá trình tích cực, 梯度计算时强制使用相同路由──

## 关键术语(Key Terms)

| 术语 | 常见说法 | 实际含义 |
|------|-----------------|-----------------------|
| 专家（Expert） | “许多 FFN 之一” | 独立前馈网络，其参数专用于 FFN 计算的稀疏部分。 |
| 路由器（Router） | “门控” | 为每词元对各专家打分的小型线性层，再做 top-k 选择。 |
| Top-k 路由（Top-k routing） | “每词元 k 个激活专家” | 每词元的 FFN 计算恰好经过 k 个专家，按门控加权。 |
| 辅助损失（Auxiliary loss） | “负载均衡惩罚” | 惩罚专家使用率倾斜的额外损失项。 |
| 无辅助损失（Auxiliary-loss-free） | “DeepSeek-V3 的技巧” | 只在路由器选择上使用每专家偏置实现均衡，不增加梯度。 |
| 共享专家（Shared expert） | “始终启用” | 所有词元都经过的额外专家，用于捕捉共同知识。 |
| 专家并行（Expert parallelism） | “按专家分片” | 将不同专家分布到不同 GPU，经网络路由词元。 |
| 稀疏性（Sparsity） | “激活参数小于总参数” | 比值 $k \times \text{expert size} / (E \times \text{expert size})$；DeepSeek-V3 为 37/671 ≈ 5.5%。 |

## 延伸阅读(Vì tiếp tục đọc)

- [Shazeer 等（2017）：超大规模神经网络：稀疏门控混合专家层（Outrageously Large Neural Networks: The Sparsely-Gated Mixture-of-Experts Layer）](https://arxiv.org/abs/1701.06538): ý tưởng bắt nguồn:
- [Fedus、Zoph、Shazeer（2022）：Switch Transformer：用简单高效的稀疏性扩展至万亿参数模型（Switch Transformer: Scaling to Trillion Parameter Models with Simple and Efficient Sparsity）](https://arxiv.org/abs/2101.03961): Classic MoE, Switch
- [Jiang 等（2024）：Mixtral 专家混合（Mixtral of Experts）](https://arxiv.org/abs/2401.04088): Mixtra 8×7B。
- [DeepSeek-AI（2024）：DeepSeek-V3 技术报告（DeepSeek-V3 Technical Report）](https://arxiv.org/abs/2412.19437)MLA、无辅助损失 MoE 与多词元预测(Multi-Token Prediction, MTP)
- [Wang 等（2024）：混合专家的无辅助损失负载均衡策略（Auxiliary-Loss-Free Load Balancing Strategy for Mixture-of-Experts）](https://arxiv.org/abs/2408.15664): dựa trên phân định của cân bằng văn bản
- [Dai 等（2024）：DeepSeekMoE：迈向混合专家语言模型的极致专家专门化（DeepSeekMoE: Towards Ultimate Expert Specialization in Mixture-of-Experts Language Models）](https://arxiv.org/abs/2401.06066): 本课路由器使用细粒度与共享专家分分.
- [Kim 等（2022）：DeepSpeed-MoE：推进混合专家推理与训练（DeepSpeed-MoE: Advancing Mixture-of-Experts Inference and Training）](https://arxiv.org/abs/2201.05596):原始共享专家论文──
