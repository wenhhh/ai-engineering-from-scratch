# 推测解码与EAGLE(Sự giải mã dự đoán vàEAGLE)

> Trước kia mô hình ngôn ngữ lớn (Large Language Model,LLM) tạo ra một từ, cần phải thực hiện hàng tỷ các tham số hoàn toàn trước hướng truyền tải (Forward Pass) ⋅ Khả năng tính toán này là quá quá lớn: hầu hết thời gian, mô hình nhỏ có thể đoán chính xác trung gian tiếp theo 35 个词, mô hình lớn chỉ cần xác minh đoán ⋅ đoán đối với thời gian, bạn có được năm ⋅ giá của một từ. ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅                                                          

**Type:** Build
**Languages:** Python (with numpy)
**Prerequisites:** 阶段 10 第 12 课（推理优化）、阶段 10 第 04 课（预训练 Mini-GPT）
**Time:** 约 75 分钟

## 问题(Vấn đề)

Mô hình cấp 70B trên H100 có dung lượng giải mã điển hình là 4080 từ mỗi giây. Mỗi từ cần phải hoàn chỉnh, từ bộ nhớ băng thông cao, HBM) đọc toàn bộ trọng lượng. Mô hình nhỏ sẽ thay đổi đầu ra, khối lượng lớn và nhỏ không thể vượt quá giới hạn bộ nhớ.

tự quay lại tạo ra dường như tự nhiên:`x_{t+1} = sample(p(· | x_{1:t}))`Nhưng có cơ hội phát triển: Nếu giá rẻ dự đoán nghĩ 接下来 4 个词元大概是 [a, b, c, d],就可以在**大模型的一次前向中**验证全部 5 个位置,接受最长匹配前(Tầm)

Leviathan, Kalai, Matias, 2023  thông qua việc đưa ra các giải mã để thực hiện Transformer 快速推理) thông qua những quy tắc chấp nhận/ từ chối để giữ mục tiêu của mô hình phân phối, để làm cho phương pháp chính xác thành lập.

## 概念(The Concept)

### 双模型配置(The Two-Model Setup)

- **目标模型（Target Model）** `M_p`: bạn thực sự muốn mẫu kiểu lớn hơn, chậm hơn, chất lượng cao mô hình, phân phối cho`p(x)`
- **草稿模型（Draft Model）** `M_q`:小型、快速、质量较低的模型, phân phối为`q(x)`, kích thước nhỏ 530 倍──

Mỗi bước:

1. 草稿模型自归提议 `K`个词元:`x_1, x_2, ..., x_K ~ q`
2. 目标模型一次前向并行处理全部 `K+1`个位置,为各提议词元产生 `p(x_k)`
3. 按下述修正拒绝采样 (Refusal Sampling) quy tắc, từ trái sang phải chấp nhận hoặc từ chối các từ, chấp nhận最长匹配前──
4. Nếu có từ được từ chối, từ sửa đổi phân bố theo kiểu thay thế từ từ không ngừng; nếu không từ `p(· | x_1...x_K)`额外采样一个奖励词元(Bbonus Token)

草稿 hoàn toàn phù hợp với mục tiêu, mỗi mục tiêu trước hướng đạt được K+1 词元; Nếu vị trí đầu tiên là sai, chỉ đạt được 1 个.

### 精确性规则 (Điều lệ chính xác)

推测解码**在分布上可证明等价于从 p 采样**                                                                                                                                                                                                                                                              

```
对每个草稿词元 x_t：
    r ~ Uniform(0, 1)
    if r < p(x_t) / q(x_t):
        接受 x_t
    else:
        从残差分布采样替代词元：(p - q)+ / ||(p - q)+||_1
        停止
```

Trong số đó `(p - q)+`biểu hiện điểm khác biệt giá trị của chính phần.`p ≈ q`(x) khi, chấp nhận tỷ lệ gần 1; không phù hợp, phân bố dư dư (Restable Distribution) cấu trúc đảm bảo toàn bộ mẫu vẫn xác định`p`

**贪心情况（Greedy Case）。**nhiệt độ=0 时, chỉ cần kiểm tra `argmax(p) == x_t`◊相等则接受,否则输出 `argmax(p)`Không dừng lại.

### 预期加速(Tình trạng tăng tốc dự kiến)

Nếu mô hình thảo luận của từ ngữ cấp độ chấp nhận tỷ lệ chấp nhận`α`, số lượng từ dự kiến của mỗi mục tiêu:

```math
\mathbb{E}[\text{tokens}] = \frac{1 - \alpha^{K+1}}{1 - \alpha} \qquad K = \text{draft length}, \ \alpha \in [0, 1]
```

Trong `α = 0.8, K = 4`时, mỗi lần đi trước`(1 - 0.8^5)/(1 - 0.8) = 3.36`个词元──一轮目标前向总成本约为 `cost_q * K + cost_p`,即 K 步草稿加一次目标验证──若 `cost_p >> cost_q * K`, 吞吐量加速比为`3.36× / 1 = 3.36×`

Chỉ có một số chỉ số`α`, hoàn toàn phụ thuộc vào mức độ hoàn thiện của bản thảo và mục tiêu.

### 训练草稿:蒸(Trình bày Dự thảo: Chất cất)

随机小模型不是好草稿──标准方法是从目标模型蒸(Distillation):

1. 选择小架构:70B 目标配约 1B,7B 目标配约 500M。
2. Trong văn bản lớn, các mô hình mục tiêu được sử dụng để phân phối các từ.
3. Sử dụng với mục tiêu phân bố KullbackLeibler 散度(KullbackLeibler Divergence,KL) tập huấn sơ稿,而非对照真实词元训练──

Kết quả:编程任务`α`Thông thường là 0,60.8, ngôn ngữ tự nhiên nói chung là 0,70.85, sản xuất trong tăng tốc 23 lần.

### AGLE:树状草稿与特征复用(AGLE: Cây vẽ + Feature Reuse)

Li、Wei、Zhang、Zhang(2024,EAGLE:

1. 草稿 thực hiện K 个串行步骤, mỗi bước qua toàn bộ mạng. Nhưng nó có thể được sử dụng để tính toán các đặc điểm gần đây nhất của mục tiêu xác định, đó là trạng thái ẩn (Hidden States).
2. 草稿输出线性链──若改为候选树 (每节有多猜测),目标就能用树注意力掩码 (Tree Attention Mask) 在一次前向中并行验证多条路径,选择最长接受分支 (Tree Attention Mask) 在一次前向中并行验证多条路径,选择最长接受分支 (Tree Attention Mask) 在一次前向中并行验证多条路径,选择最长接受分支 (Tree Attention Mask) 在一次前向中并行验证多条路径,选择最长接受分支 (Tree Attention Mask) 在一个前向中并行验证多条路径,选择最长接受分支 (Tree Attention Mask) 在一个前向中,选择最长的分支 (Tree Attention Mask) 在一个前向中,选择最长的分支 (Tree Attention Mask) 在一个前向中,选择最长的分支 (Tree)

Eagle-1 的变化:
- 草稿输入为目标在位置 t 的最终隐藏状态,而不是原始词元──
- 草稿架构为 1层 Transformer 解码器,而非独立小模型──
- 输出为树, mỗi độ sâu K = 48 个候选, độ sâu 46。

EAGLE-2(2024) tăng động thái cây trồng (Dynamic Tree Topology):草稿不确定时树更宽,有信心时保持窄,提升 `α_effective`Và không tăng chi phí chứng minh.

EAGLE-3(Li 等人,2025,EAGLE-3: thông qua bài tập khi thử nghiệm mở rộng mô hình ngôn ngữ luận tăng tốc) loại bỏ các tính chất phụ thuộc ở tầng trên cố định, sử dụng mới bài kiểm tra khi mô phỏng mất mát bài tập sơ稿  bài tập phát ra mục tiêu phù hợp trong việc phân phối thời gian thử nghiệm, chứ không phải là buộc giáo viên bài giảng (Teacher Forcing)  phân bố bài tập ️ tỷ lệ chấp nhận từ 0.75 lên đến 0.82, tỷ lệ chấp nhận trung bình mỗi lần thử nghiệm từ 3.0 lên đến 4.5 ️ số lượng từ một cấu trúc tham chiếu đơn lẻ️ tỷ lệ chấp nhận thực tế phụ thuộc vào mô hình đối với cây thảo và phân bố lưu lượng: giai đoạn 10 · 15 trong các bài thảo luận đã trích dẫn trên mỗi đường chấp nhận từ 0.88 đến 0.92, trong khi giai đoạn 17 · trong các cuộc thảo luận chung được lập kế hoạch từ 0.6 đến 0.8 ️ ước tính.

### 树注意力验证(Trước Tree Attention Verification)

草稿输出树时, mục tiêu dùng**树注意力掩码**Trong một lần trước, trong một lần nữa, sự chứng minh.

```
        根（Root）
       /    \
      a      b
     / \    / \
    c  d   e   f
```

Nếu`a, b`là ứng cử viên đầu tiên của cuộc thi,`c, d, e, f`là thứ hai từ: ứng cử viên, tất cả sáu vị trí một lần trước hướng = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = =

### 何时获益,何时不获益 ((Khi nó thắng, Khi nó không thắng)

**获益：**
- 文本可预测的聊天或补充, ví dụ: mã hóa, thường thấy tiếng Anh, cấu trúc xuất,`α`n cao hơn.
- 解码时 GPU 计算能力置,即内存受限(Memory-Bound)阶段,树状草稿可利用空浮点运算能力(Floating-Point Operations,FLOPs)

**亏损或无收益：**
- Cao tự nhiên xuất, ví dụ: nhiệt độ cao sáng tạo viết,`α``1/|vocab|`Này, xuống đây.
- Không có dịch vụ hàng loạt cao, xử lý hàng hóa đã được sử dụng đầy FLOPs, không gian kiểm tra rất ít.
- 目标模型很小,草稿没有小很多──

Các nhóm sản xuất thường báo cáo: chia sẻ thực tế sử dụng thời gian tăng tốc 23 lần, tạo mã 35 lần, sáng tạo viết gần như không có lợi ích.

```figure
speculative-decoding
```

## 动手实现(Construit It)

`code/main.py`- Có thể là:

- 参考实现 `speculative_decode(target, draft, prompt, K, temperature)`, thực hiện chính xác từ chối quy tắc,并验证 giữ mục tiêu phân phối: tương đối trực tiếp mục tiêu nhận dạng kinh nghiệm KL < 0.01──
- Eagle 式树状草稿生成器,按核采样, 按核采样, 按核采样, 按核采样, 按核采样, 按核采样, 按核采样, 按核采样, 按核采样, 按核采样, 按核采样, 按核采样, 按核采样, 按核采样, 按核采样, 按核采样, 按核采样, 按核采样, 按核采样, 按核采样, 按核采样, 按核采样, 按核采样, 按核采样, 按核采样, 按核采样, 按核采样, 按核采样, 按核采样, 按核采样, 按核采样, 按核采样, 按核采样, 按核采样, 按核采样, 按核采样, 按核采样, 按核采样, 按核采样, 按核采样, 按核采样, 按核采样, 按核采样, 按核采样, 按核采样, 按核采样, 按核采样, 按核采样, 按核采样, 按核采样, 按核采样, 核采样, 按核采样, 核采样, 按核采样, 核采样, 核采样, 核采样, 核采样, 核采样, 核采样, 核采样, 核采样, 核采样, 核采样,
- 树注意力掩码构建器, để chứng minh tạo ra đúng因果模式.
- 接受率测试工具,在微型语言模型 (Language Model,LM) 上运行两种方法: từ GPT-2-medium 目标蒸 GPT-2-small。

```python
def speculative_step(p_target, q_draft, K, temperature=1.0):
    """One round of speculative decoding. Returns list of accepted tokens."""
    # 1. Draft K tokens
    draft_tokens = []
    q_dists = []
    state = draft_state_init()
    for _ in range(K):
        probs = softmax(q_draft(state) / temperature)
        t = np.random.choice(len(probs), p=probs)
        draft_tokens.append(t)
        q_dists.append(probs)
        state = draft_step(state, t)

    # 2. Target computes p at every drafted position + 1 extra
    p_probs_all = target_forward_batched(p_target, draft_tokens, temperature)

    # 3. Accept/reject left-to-right
    accepted = []
    for k, tok in enumerate(draft_tokens):
        r = np.random.uniform()
        if r < p_probs_all[k][tok] / q_dists[k][tok]:
            accepted.append(tok)
        else:
            residual = np.maximum(p_probs_all[k] - q_dists[k], 0)
            residual /= residual.sum()
            accepted.append(np.random.choice(len(residual), p=residual))
            return accepted
    # 4. All K accepted → sample bonus token from target
    accepted.append(np.random.choice(len(p_probs_all[-1]), p=p_probs_all[-1]))
    return accepted
```

## 使用方法( Sử dụng nó)

- **vLLM**和 **SGLang**都将推测解码作为一等功能支持── 在 vLLM 中,向 `--speculative-config`传入包含 `method``model`和 `num_speculative_tokens`của đối tượng JSON; đối tượng Eagle-3 `"method": "eagle3"`
- **NVIDIA TensorRT-LLM**Đáng sinh ủng hộ Medusa và Eagle 树──
- **参考草稿模型：** `Qwen/Qwen3-0.6B`(为 Qwen3-32B 生成草稿)`meta-llama/Llama-3.2-1B-Instruct`(为 Llama 3.x 70B 生成草稿)
- **Medusa 头（Medusa Heads）**(Cai 等人,2024,Medusa: Based on multiple solutions 推理加速框架): không sử dụng mô hình bản thảo, mà là mục tiêu tự tăng K 个并行预测头, triển khai đơn giản hơn, tỷ lệ chấp nhận thấp hơn EAGLE.

## 交付成果(Ship It)

本课产 出 `outputs/skill-speculative-tuning.md`,该技能分析目标模型负载,选择草稿模型、K(草稿长度) 、树宽度、温度,以及何时回归普通解码──

## 练习(Các bài tập)

1. 实现精确拒绝规则并实测验证──分别用 `speculative_decode`和直接目标采样生成 10K样本,计算两个输出分布的总变差距 (Total Variation Distance,TV),应小于0.01──

2. 计算加速公式──给定固定 `α`和 `K`, vẽ số từ dự đoán của mỗi mục tiêu trước, tìm $\alpha \in \lbrace 0.5, 0.7, 0.9 \rbrace$时的最佳 $K$

3. 训练微型草稿──以 124M GPT-2 为目标,在 100M 词元上使用 KL 损失蒸 30M GPT-2 草稿──在留出文本上测量 `α`, dự kiến là 0,60,7

4.  thực hiện EAGLE 式树状草稿──草稿不再输出链, mà là ở mỗi độ sâu输出前 3分支── xây dựng cây chú ý掩码,验证目标接受最长正确分支──

5. 测量失败模式── 在温度=1.5 的高随机性下运行推测解码,显示 α 大幅下降,且因草稿开销导致算法比普通解码慢 hơn──

## 关键术语(Key Terms)

| 术语 | 常见说法 | 实际含义 |
|------|-----------------|------------------------|
| 目标模型（Target Model） | “大模型” | 希望从中采样的慢速高质量模型，服从 p 分布 |
| 草稿模型（Draft Model） | “推测者” | 小型快速预测器，服从 q 分布，规模小 5–30 倍 |
| K / 草稿长度（Draft Length） | “向前看” | 每轮验证所推测的词元数 |
| α / 接受率（Acceptance Rate） | “命中率” | 每词元草稿提议被接受的概率 |
| 精确拒绝规则（Exact Rejection Rule） | “接受测试” | 保持目标分布的 r < p/q 比较 |
| 残差分布（Residual Distribution） | “修正后的 p-q” | (p - q)+ / ||(p - q)+||_1，拒绝时用于采样的分布 |
| 树状草稿（Tree Drafting） | “分支推测” | 草稿输出候选树，用树结构注意力掩码一次验证 |
| 树注意力掩码（Tree Attention Mask） | “拓扑掩码” | 编码树拓扑的因果掩码，各节点只关注祖先 |
| Medusa 头（Medusa Heads） | “并行头” | 在目标本身增加 K 个预测头，不需要独立草稿模型 |
| EAGLE 特征复用（EAGLE Feature Reuse） | “隐藏状态草稿” | 输入为目标最后隐藏状态而非原始词元，从而缩小草稿 |
| 测试时模拟损失（Test-Time Simulation Loss） | “EAGLE-3 训练” | 用匹配目标测试时分布的输出训练草稿，而非教师强制 |

## 延伸阅读(Vì tiếp tục đọc)

- [Leviathan、Kalai、Matias，2023：通过推测解码实现 Transformer 快速推理](https://arxiv.org/abs/2211.17192):精确拒绝规则及理论加速分析──
- [Chen、Borgeaud、Irving 等人，2023：用推测采样加速大语言模型解码](https://arxiv.org/abs/2302.01318): DeepMind 同期推测采样论文──
- [Cai、Li、Geng、Wang、Wang、Zhu、Dao，2024：Medusa，基于多个解码头的简单 LLM 推理加速框架](https://arxiv.org/abs/2401.10774):以并行头替代草稿模型──
- [Li、Wei、Zhang、Zhang，2024：EAGLE，推测采样需要重新思考特征不确定性](https://arxiv.org/abs/2401.15077): đặc điểm tái sử dụng và thảo thảo cây
- [Li 等人，2024：EAGLE-2，通过动态草稿树加速语言模型推理](https://arxiv.org/abs/2406.16858):动态树拓──
- [Li 等人，2025：EAGLE-3，通过训练时测试扩大大语言模型推理加速](https://arxiv.org/abs/2503.01840): training/test phân bố phù hợp
- [Fu、Haotian、Peng 等人，2024：用前瞻解码打破 LLM 推理的顺序依赖](https://arxiv.org/abs/2402.02057):雅可比(Jacobi) /前解码(Lookhead Decoding), không cần phải推测模型的替代方案──
