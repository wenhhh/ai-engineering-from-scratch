# 推测解码与 EAGLE-3(Sự giải mã giả định và EAGLE-3)

> 阶段 7 第 16 课已证明数学结论:Leviathan 拒绝规则精确保留验证模型的分布──本课从训练角度解读 2026年生产推测解码──EAGLE-3 将草稿模型从廉价近似变成专门设计的小网络,使用验证模型自隐状态训练,再加入训练时测试循环,使训练与推理分布一致──结果是端到端提升速度3到6.5倍,聊天任务逐词接受率超过0.9,且不牺牲分布精度──2026年每一个生产推都默认提供它──

**Type:** Build
**Languages:** Python (stdlib), Rust
**Prerequisites:** 阶段 7 第 16 课（推测解码数学），阶段 10 第 12 课（推理优化）
**Time:** ~75 分钟

## Học tập mục tiêu (Sự học tập mục tiêu)

- Sử dụng một câu nói trình bày Leviathan 定理,并 chứng minh các mô hình và phân phối của các chu kỳ sản xuất thử nghiệm.
-  Lý do từ các phát triển ban đầu của EAGLE, EAGLE-2 và EAGLE-3, chỉ ra từng bước loại bỏ những hạn chế cụ thể.
- Theo tỷ lệ chấp nhận`α`Tương đương với chi phí mô hình sơ đồ và chứng minh`c`计算预期加速,并为各区间选择优优草稿长度 `N`
- Từ zero thực hiện vòng tròn đưa ra hoàn chỉnh:起草、验证、从残差分布拒绝采样、拒绝时回滚键值缓存,以及全部接受时输出奖励词元──

## 问题(Vấn đề)

70B mô hình trên H100 tự quay lại mã giải mã, có thể mỗi giây chỉ tạo ra 35 个词元──GPU 远未和, 限上来自内存带宽: mỗi từ từ高带宽内存(HBM) tải vào 70B 权重, thực hiện vận hành bước, tạo ra một浮点数──计算单元大多置──

推测解码 sẽ chuyển thành vấn đề dung lượng có thể giải quyết.`N`次小型前向传播 được đề xuất`N`个词元──验证模型对前和全部 `N`个草稿 chỉ chạy một lần. Nếu vị trí `i`                                                                                                                                                                                                                                                              `N+1`个接受词元,而非一个──

Leviathan、Kalman、Matias trong ICML 2023 đề xuất: Output Distribution với trực tiếp từ các mô hình thử nghiệm lấy hoàn toàn giống nhau, không gần gũi, nhưng hoàn toàn phù hợp.

阶段 7 第 16 课提供数学,本课提供训练──优质草稿的加速收益可达到廉价草稿的2倍──EAGLE、EAGLE−2、EAGLE-3;;Li 等,20242025) đưa 草稿等于模型的小版本变成精确的工程方法──2026年生产推理服务器默认采用EAGLE−3──

## 概念(The Concept)

### 不变量:Leviathan 拒绝采样(The invariant: Leviathan từ chối lấy mẫu)

Làm cho`p(t)`Để xác định phân bố các từ của mô hình bản thảo,`q(t)`为验证模型分布──采样草稿词元 `d ~ p`, theo tỷ lệ`min(1, q(d) / p(d))`                                                                                                                                                                                                                                                                                                      `(q - p)_+ / ||(q - p)_+||_1`采样──最终样本服从 `q` `p`Có nhiều khác nhau, điều này cũng đúng:

sẽ`N`次调用连续组合, đối với`prefix + d_1 + ... + d_N`Chỉ thực hiện một lần thử nghiệm mô hình trước hướng truyền tải.`q_1, q_2, ..., q_{N+1}` Từ trái sang phải kiểm tra, lần đầu tiên ở vị trí `j`拒绝时, từ `residual(q_j, p_j)`采样并停止──全部接受时,从 `q_{N+1}`采样一个奖励词元(Bonus Token) 』

### 加速由什么决定(Điều gì quyết định tốc độ)

Làm cho`α`Đối với mỗi bản thảo từ giá dự kiến chấp nhận,`c = cost(draft) / cost(verifier)`Đối với chi phí:

```math
\mathbb{E}[\text{accepted}] = \frac{1 - \alpha^{N+1}}{1 - \alpha}
```

Mỗi từ được nhận được dự kiến tổng thời gian thực`(N * c + 1) / E[accepted]` đối với `N`Nhất là tìm được điểm tốt nhất.`α = 0.8, c = 0.05`, ối ốt nhất`N` 57, tăng tốc 3,2 倍.`α = 0.95, c = 0.02`, ối ốt nhất`N`约810, tăng tốc gần 5 倍.

Điều quan trọng nhất là:`α`❖ Đặt `N = 5`时, từ `α = 0.6`(原始草稿) nâng cao đến `α = 0.9`(EAGLE-3), số lượng từ được dự kiến tiếp nhận của mỗi lần thử trước hướng truyền từ 2.2 tăng lên 4.1── mô hình thử nghiệm tương tự, lượng吞吐接近翻倍──

### 两年的演进 (Trong năm tiến bộ)

**原始推测解码（Vanilla Speculative，Leviathan，2023）。**草稿 là mô hình ngôn ngữ nhỏ hơn, dễ dàng kết nối,`α ≈ 0.6`Tốt nhất là tăng tốc gấp 2 lần.

**EAGLE-1（Li 等，2024）。**Bản thảo thường chỉ có một hoặc hai tầng của một bộ biến thể nhỏ, để nhập vào trạng thái ẩn cuối cùng của mô hình xác nhận, trực tiếp dự đoán.`α`提升 lên 0,7 0,8 

**EAGLE-2（Li 等，2024）。**增加动态草稿树(Dynamic Draft Tree):不再提出 `N`个词元的单序列, thay vào đó đưa ra một cây ứng cử viên nhỏ, sử dụng mô hình chứng minh một lần đi trước và truyền thông qua phân tích chú ý của cây, đi theo con đường xác suất cao nhất.`α`超过 0.85。

**EAGLE-3（Li 等，2025，NeurIPS）。**Làm hai thay đổi. Đầu tiên loại bỏ hoàn toàn các tính năng dự đoán mất mát: EAGLE-1/2  đào tạo bản thảo phù hợp với mô hình xác định ẩn tình, hạn chế thu nhập tăng dữ liệu; EAGLE-3  trực tiếp đào tạo từ từ dự đoán. tiếp theo giới thiệu bài tập trong bài kiểm tra.

### 键值缓存回滚(KV cache rollback)

验证在一次传播中将验证模型键值缓存扩展 `N`个条目──如果位置 `j`Được từ chối, vị trí `j-1`后缓存内容就不再正确──常见实现有两种:写入临时缓冲区,接受后提交(vLLM、TensorRT-LLM);或维护物理缓存与逻辑长度,在拒绝时截断──无论如何,回滚成本都是层次的字节操作,相对前向传播可忽略──

Trong tìm kiếm cây EAGLE-2, mô hình xác minh sử dụng các ẩn ẩn không gây ra của cây để thực hiện tính toán chú ý.

### 2026 年草稿架构(Mục thiết kế vào năm 2026)

| 策略 | 草稿类型 | `α` | 加速 | 训练成本 |
|----------|-----------|-----|---------|---------------|
| 原始方法（Vanilla） | 独立小型大语言模型 | 0.55-0.70 | 1.8-2.3× | 无（复用已有小模型） |
| Medusa | 验证模型上的额外语言模型头 | 0.65-0.75 | 2-3× | ~1B SFT 词元 |
| EAGLE-1 | 基于隐藏状态的单层 Transformer | 0.70-0.80 | 2.5-3× | ~60B 词元 |
| EAGLE-2 | EAGLE-1 + 动态草稿树 | 0.80-0.88 | 3-4× | ~60B 词元 |
| EAGLE-3 | 多层特征融合 + TTT | 0.88-0.92 | 3.5-6.5× | ~60-200B 词元 |
| 前瞻方法（Lookahead） | 无草稿（雅可比迭代，Jacobi Iteration） | 不适用 | 1.3-1.6× | 无 |

Ở đây.`α`Lớp là tỷ lệ chấp nhận của mỗi từ trên đường tiếp nhận, được đo lường theo cơ sở thảo luận, và mô hình thảo luận được đào tạo trên dữ liệu thảo luận phù hợp.`N`Trước đây, xin hãy thử nghiệm trên lưu lượng của mình trước đây`α`

Trong sản xuất năm 2026, vLLM và SGLang có điểm kiểm tra có sẵn khi sử dụng EAGLE-3, nếu không sử dụng EAGLE-2.

```figure
l5-spec-decode-eagle
```

## 动手实现(Construit It)

见 `code/main.py`Đây là một vòng lặp đưa ra các tính năng của Leviathan, bao gồm N 词元草稿、验证模型并行传播、 từng vị trí từ chối、残差采样、奖励词元、键值回滚, cũng như phân phối đầu ra và trực tiếp từ `q`采样一致的经验证──

### 第 1 步: từ chối quy tắc

```python
def accept(q_prob, p_prob, u):
    if p_prob <= 0:
        return True
    return u < min(1.0, q_prob / p_prob)
```

### 第 2 步:残差分布 (Phase 2: phân phối dư thừa)

```python
def residual(q, p):
    raw = [max(0.0, qi - pi) for qi, pi in zip(q, p)]
    s = sum(raw)
    if s == 0:
        return list(q)
    return [r / s for r in raw]
```

### 第 3 步:完整推测步骤(Bước 3: một bước đầu cơ đầy đủ)

`spec_step`Từ `p`起草 `N`个词元, qua lại một lần并行 `q`评估验证全部草稿── đối với mỗi từ ngữ ứng dụng từ chối quy tắc, lần đầu tiên từ chối khi từ bỏ phân bố phân bố`q_{N+1}`输出奖励词元。

### 第 4 步:键值回滚记账(Bước 4: KV rollback sổ sách)

模拟器为每个工作器跟踪逻辑 `kv_length`❖ chấp nhận `k`个草稿时,执行 `kv_length += k` Địa điểm`j`拒绝时,缓存已写到 `j`后,但逻辑长度设为 `prefix_length + j + 1`, tức sửa từ元后一个位置──后续读取截截截至逻辑长度──

### 第 5 步: Leviathan 检验(Bước 5: kiểm tra Leviathan)

运行 50,000 个推测步骤, thống kê chấp nhận sự phân bố kinh nghiệm của từ, với trực tiếp từ `q`采样 50,000 个样本比较;;卡方统计量(Chi-quad Statistics) nên thấp hơn giá trị lâm sàng, trong thực tế chứng minh định lý;;

### 第 6 步: tăng tốc với α  步 6: tăng tốc với α)

Với độ lớn khác nhau sẽ `p`                                                                                                                                                                                                                                                              `q`,扫描草稿质量──测量 `α`, tái vẽ mỗi lần kiểm tra được sử dụng dự đoán từ số lượng`α`Với`N`                                                                                                                                                                                                                                                              `α ≈ 0.9`(b) làm thế nào để mỗi lần kiểm tra được sử dụng để có được 45 个词元.

## 实际应用( Sử dụng nó)

Sử dụng cấp sản xuất của EAGLE-3 `vllm serve`- Có thể là:

```bash
vllm serve meta-llama/Llama-3.3-70B-Instruct \
  --speculative-config '{
    "model": "yuhuili/EAGLE3-LLaMA3.3-Instruct-70B",
    "num_speculative_tokens": 5,
    "method": "eagle3"
  }'
```

Theo bài báo của EAGLE-3, trong H100 trên khối lượng 64 时, SGLang sử dụng dung lượng của EAGLE-3 khoảng 1,38 lần so với mã giải mã ban đầu của khối lượng 64 时.

适合使用推测解码的场景:

- p50 延迟比峰值吞吐量更重要任何交互聊天负载──
- 代码生成与结构化输出(JSON、SQL) ―― mục tiêu phân bố cao có thể dự đoán, do đó `α`超过 0.9 ⋅
- 长文本生成(数千词元) ―― tăng tốc sau khi bán hàng tiếp tục tạo ra lợi nhuận。

Không phù hợp với tình huống:

- 很小的模型(< 3B),草稿 không rẻ hơn thử nghiệm模型.
- Bộ phận CPU quy mô nhỏ, dự trữ dự trữ của mô hình bản thảo có thể không đáng giá.
- 导致 `α`骤降的超高温度创作采样──

## 交付成果(Ship It)

本课产 出 `outputs/skill-eagle3-tuner.md`△ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △`N`、 树深度、温度感知切换──

## 练习(Các bài tập)

1. 运行 `code/main.py`, xác nhận trong kiểm tra phân bố 50.000 mẫu Leviathan, số lượng người dùng thấp hơn 95% ốp giới hạn.

2.  Đặt `α`0,9`c`Vì 0,04 sẽ`N`Từ 1 扫描 đến 10 绘制 mỗi lần thử nghiệm sử dụng số lượng từ dự kiến và thời gian thực tế của mỗi từ, tìm ra thời gian thực tế tối thiểu`N`, giải thích hình dạng đường cong

3. 修改代码模拟 EAGLE-2 树搜索: mỗi bước草稿提出形状为 `[2, 2, 2]`                                                                                                                                                                                                                                                              `α`Với mỗi lần thử nghiệm, số lượng từ tổng hợp được sử dụng, trong cùng một số lượng tính toán với các chuỗi tính toán.

4. Để thực hiện hai chuỗi biến đổi để đạt được giá trị khối lượng của các bộ biến đổi.`kv_length`, và không có công việc lãng phí.

5. 阅读EAGLE-3 论文第 4 节(训练时测试,Training-Time Test) ――用两句解释:没有TTT的朴素草稿训练为何存在暴露偏差(Exposure Bias),以及训练时输入自身预测为何能修改它──联系序列到序列(seq2seq) 中的计划采样(Sample 标签) 文献──

## 关键术语(Key Terms)

| 术语 | 常见说法 | 实际含义 |
|------|----------------|------------------------|
| Leviathan 规则（Leviathan Rule） | “min(1, q 除以 p)” | 以 `min(1, q(d)/p(d))` 进行伯努利接受或拒绝；拒绝时从残差采样即可精确保留验证分布 |
| 残差分布（Residual Distribution） | “q 减 p 的正部，再归一化” | 将 `(q - p)_+` 截断到非负并重新归一化，是拒绝时应采样的正确分布 |
| 接受率 α（Acceptance Rate α） | “草稿答对的频率” | 拒绝规则下预期的逐词元伯努利成功概率，决定所有加速计算 |
| EAGLE-1 | “隐藏状态草稿” | 以验证模型最后一层隐藏状态为条件的小型 Transformer 草稿（Li 等，2024） |
| EAGLE-2 | “动态草稿树” | EAGLE-1 加候选续接树，通过一次验证传播中的树注意力评分 |
| EAGLE-3 | “训练时测试” | 去掉特征预测损失，直接训练词元预测，训练时向草稿输入自身输出 |
| 训练时测试（Training-time Test，TTT） | “修复暴露偏差” | 训练时自回归运行草稿，使训练与测试输入分布匹配，直接对应计划采样 |
| 键值回滚（KV Rollback） | “撤销拒绝草稿” | 拒绝后将验证模型键值缓存重置到已接受前缀长度的记账操作 |
| 奖励词元（Bonus Token） | “免费那个” | 全部 `N` 个草稿被接受时，从 `q_{N+1}` 额外采样一个，无需额外验证模型成本 |
| 树注意力（Tree Attention） | “一次验证很多候选” | 使用遵循草稿树拓扑的非因果掩码，一次前向传播计算树中每个节点的 `q_i` |

## 延伸阅读(Vì tiếp tục đọc)

- [Leviathan、Kalman、Matias：《通过推测解码实现 Transformer 快速推理》（arXiv:2211.17192，ICML 2023）](https://arxiv.org/abs/2211.17192): Thảo luận về giá và giá bình đẳng
- [Chen 等：《使用推测采样加速大语言模型解码》（arXiv:2302.01318）](https://arxiv.org/abs/2302.01318):同期独立提出的方法,证明清晰
- [Li 等：《EAGLE：推测采样需要重新思考特征不确定性》（arXiv:2401.15077）](https://arxiv.org/abs/2401.15077):Eagle-1, bản thảo được giấu kín
- [Li 等：《EAGLE-2：通过动态草稿树加速语言模型推理》（arXiv:2406.16858）](https://arxiv.org/abs/2406.16858): động thái tìm kiếm
- [Li 等：《EAGLE-3：通过训练时测试扩展推理加速》（arXiv:2503.01840，NeurIPS 2025）](https://arxiv.org/abs/2503.01840):2026 năm sản xuất
- [Cai 等：《Medusa：多解码头》（arXiv:2401.10774）](https://arxiv.org/abs/2401.10774): không cần thiết mô hình thảo luận
- [vLLM 推测解码文档](https://docs.vllm.ai/en/latest/features/spec_decode.html): tập hợp toàn bộ các chiến lược của tiêu chuẩn sản xuất
