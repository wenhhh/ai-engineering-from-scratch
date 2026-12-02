# 生产环境中的 EAGLE-3 推测解码(EAGLE-3 Khóa giải định tính trong sản xuất)

> 推测解码(Sự giải mã giả định) sẽ tăng tốc độ mô hình sơ đồ với mô hình mục tiêu: sơ đồ đề xuất K 个词元, mô hình mục tiêu một lần tiến lên tính toán, các từ được chấp nhận không còn tạo ra chi phí phụ hơn. Năm 2026, EAGLE-3 là biến thể cấp sản xuất, nó dựa trên mô hình mục tiêu ẩn trạng thái thay vì mô hình đào tạo sơ đồ nguyên thủy, sẽ nâng cao tỷ lệ chấp nhận Alpha của cuộc trò chuyện chung lên 0.6-0.8。 Vấn đề chính xác không phải là  sơ đồ có nhiều 快, mà là  dòng chảy của tôi là 🏻 Nếu alpha 低于 0.55, cao并并发 解码就不失, vì mỗi lần cần sơ đồ được từ chối tất cả mô hình mục tiêu được thực hiện một lần nữa trước tiên tính toán.

**Type:** Learn
**Languages:** Python, TypeScript (标准库，简化接受率模拟器)
**Prerequisites:** 阶段 17 · 04（服务引擎内部机制，Serving Engine Internals）、阶段 10 · 18（多词元预测，Multi-Token Prediction）
**Time:** ~60 分钟

## Học tập mục tiêu (Sự học tập mục tiêu)

- Nói ra 3 thế hệ, giải thích EAGLE-3 相比 EAGLE-2 和经典草稿模型改变了什么──
- 定义接受率 (tỷ lệ chấp nhận) alpha,根据 alpha 和草稿长度 K 计算预期加速比,识别目标并发下亏平衡 alpha。
- 解释 tại sao 2026 năm vLLM của các dự đoán giải mã cần phải chủ động khởi động, chứ không phải là mặc định khởi động, và tại sao không đo alpha 就 khởi động là sản xuất phản mô hình.
- 编写测量计划,明确基准、提示词分布、并发测试点和门禁指标──

## 问题背景 (vấn đề)

解码受内存带宽限制──H100 上运行 Llama 3.3 70B FP8 时, mỗi bước giải mã phải được đọc từ HBM 读取全部约70 GB 权重,并输出一个词元──解码期间 GPU 计算单元几乎置,瓶是 HBM 带宽,而不是矩阵乘法吞吐量──

推测解码利用这个空隙――先使用低成本草稿模型生成 K 个候选词元,再让目标模型一次前向计算验证全部 K 个――每个通过验证的词元实际上没有额外花费成本,因为成本摊摊进目标模型原本应该进行的 K 元批量前向计算――

经典草稿模型方法使用同系列小模型,例如 Llama 3.2 1B 为 Llama 3.3 70B 起草──它有效, nhưng chấp nhận率一般,因为小模型分布偏离目标──EAGLE、EAGLE-2、EAGLE-3 直接在目标模型内部状态上训练轻量草稿头,使草稿分布更接近目标,因此 alpha 从草稿模型的 0.4 提升到EAGLE-3 的 0.6-0.8──

限制是:2026 năm vLLM của EAGLE-3  phải được kích hoạt, thiết lập rõ ràng `speculative_config`Không thiết lập không tăng tốc. Không trước khi đo lường alpha trên lưu lượng thực tế.

## 核心概念 (Phái niệm)

### 推测解码 thực tế带来的收益(What speculative decoding actually buys)

Không có tính toán, mỗi từ giá trị cho một mô hình mục tiêu trước hướng tính toán.`1 + K * alpha`◊ tăng tốc hơn`(1 + K * alpha) / (1 + epsilon)`, trong đó epsilon là bản thảo加验证开销.`(1 + 5*0.7) / (1 + 0.1) = 4.5 / 1.1 = 4.1x`Kết quả thực tế thường là 2-3 lần, vì lượng sản xuất alpha  rất ít cao, và lượng lớn sau epsilon sẽ tăng lớn.

### Tại sao alpha là chỉ số quan trọng duy nhất (Why alpha is the only metric that matters)

拒绝的词元不会随空消失: thứ nhất被拒绝的词元需要目标模型再做一次前向计算――alpha 降至 0.4 时, bạn phải chịu trách nhiệm về bản thảo、验证和重新生成的开销――高并发, ví dụ 256 并发时,解码批量已经足够大,仅目标模型与目标模型加验的内存带宽差距缩小――在大多数 2026 年硬件上,alpha 低于 0.55 时推测解码收益为负.

Alpha 随工作负载变化──在 ShareGPT 式通用聊天,使用 ShareGPT 训练的 EAGLE-3 达到0.6-0.8──在代码,医疗,法律等领域流动上,通用数据训练的草稿头将降至0.4-0.6──在训练领域专业草稿头可以恢复 alpha;相对于目标模型微调,这是轻量和快速的训练任务──阶段 7 · 16 和阶段 10 · 15 引用数更高) ─那是与草稿模型训练数据相匹配的对话基准的每个词元率──计划时请接受本页的区间准,并实验您的流动的 Alpha──

### Vàng khác nhau 概览

- **经典草稿模型（Classic draft model）**:同系列小模型,alpha 为 0.3-0.5──基础设施简单,加载两个模型,每次目标前向对应 K 次草稿前向──
- **EAGLE-1（2024）**: trong lớp cuối cùng của các tập thể hiện các mô hình ẩn mục tiêu, Alpha khoảng 0.5-0.6, tăng số lượng nhỏ các tham số trên mô hình mục tiêu.
- **EAGLE-2（2025）**Bản thảo tự thích ứng: bản thảo dài và hình cây, một lần mục tiêu trước tiến hành kiểm tra nhiều dòng phân nhánh, alpha khoảng 0.6-0.7, bản thảo调度器更复杂──
- **EAGLE-3（2025-2026）**: trong mục tiêu đa tầng chứ không chỉ là lớp cuối cùng, đối với Zhi Zhi Better, chung chat alpha khoảng 0.6-0.8。

### 2026 年生产实施步骤 (Phác thức sản xuất năm 2026)

1. Trước triển khai mô hình mục tiêu hoàn toàn, trên mục tiêu并发下测量基线 TTFT、ITL 和吞吐量──
2.  Thông qua VLLM `speculative_config`启动 EAGLE-3 草稿,重跑基准──
3. 记录接受率 alpha──vLLM V1 通过 `spec_decode_metrics.accepted_tokens_per_request`报告此值, ngoại trừ yêu cầu dài bản thảo được alpha.
4. Nếu phân bố lưu lượng sản xuất trên alpha < 0.55,关闭推测解码, hoặc đào tạo lĩnh vực chuyên ngành EAGLE-3 草稿
5. Trong sản xuất并发下重跑, xác nhận P99 ITL không thay đổi.

### 生产陷:P99 尾延迟(Thạm bẫy sản xuất:P99 đuôi)

推测解码会降低平均 ITL, nhưng không调优可能使 P99 变差──被拒绝的草稿触发双遍执行序列:草稿、验证失败、重新生成──满批次时,两次执行会串行化──应观察 P99 ITL,而不是 P50──

### EAGLE-3 已部署在哪里 (nơi EAGLE-3 đã được triển khai)

Google đã triển khai mã hóa AI vào năm 2025 để cung cấp phản ứng nhanh hơn với chất lượng tương tự.`speculative_config`作为档档化接口,其功能矩阵将推测解码与分块预填标记为兼容. Đối với khối lượng lớn chia sẻ trước công việc tải,SGLang 支持并推 sử dụng EAGLE-3 作为草稿方案.

### Một行亏平衡计算(Break-even toán trong một dòng)

预期加速比:`S(alpha, K) = (1 + K*alpha) / (1 + verify_overhead)`❖令`S = 1`, nhận được`alpha_breakeven = verify_overhead / K`❖ điển hình xác minh_overhead 约 0.15、K=5 时:`alpha_breakeven = 0.03`Nhưng đây chỉ là tính toán gốc. Cao并发下验证开销上升, giải mã批次也已在序列间摊薄内存读取成本, do đó thực tế hiệu quả alpha_breakeven sẽ tăng lên khoảng 0.45-0.55。

### 何时不使用推测解码 (Khi không sử dụng mã hóa giả định)

- 延迟不重要、批次为 1 的离线生成, sử dụng mô hình mục tiêu tinh khiết.
- 输出 rất ngắn, ít hơn 50 词元时, sơ稿 và chi phí kiểm tra chiếm chủ yếu.
- 专业领域没有领域训练的草稿头时,alpha 太低――
- 想当然地认为任意两项功能都能组合──应核查所使用的版本的vLLM 兼容性矩阵:v0.18.0 sẽ 推测解码与分块预填标记为兼容──

```figure
mx-speculative-tree
```

## 实际应用( Sử dụng nó)

`code/main.py`针对不同 alfa与草稿长度 K,模拟启用和不启用推测解码的解码循环,印亏平衡 alpha、实测加速比和尾延迟行为──运行多组 (alpha, K),精确观察推测解码何时不再划算──

## 交付成果(Ship It)

本课产 出 `outputs/skill-eagle3-rollout.md` Theo mô hình mục tiêu  Phân bố lưu lượng mô tả và phát triển mục tiêu, lập ra giai đoạn phân đoạn EAGLE-3 上线计划: đo cơ sở đường  kích hoạt cấu hình  đo alpha  alpha >= 0.55 为门禁  giám sát P99 ITL 

## 练习(Các bài tập)

1. 运行 `code/main.py`◊K=5 时,2 倍和3 倍加速分别需要多少alpha?
2. 假设 sản xuất lưu lượng là 70% 通用聊天、30% 代码──ShareGPT 训练的EAGLE-3 在聊天天天上 alpha 为 0.7,代码上 0.4──混合 alpha 是多少? 推测解码是否带来正确收益?
3. 阅读 vLLM của `speculative_config`文档──列出三种模式(草稿模型、EAGLE、N-gram),并核查您使用的vLLM 版本中,它们分别可以与哪些功能组合──
4.  Khởi động EAGLE-3  sau đó, trung bình ITL giảm 25%, nhưng P99 ITL tăng 15%── chẩn đoán và đưa ra biện pháp giảm thiểu──
5. 计算 Llama 3.3 70B của EAGLE-3 草稿头显存成本, so với vận hành Llama 3.2 1B  như một bản thảo cổ điển tương đương như thế nào?

## 关键术语(Key Terms)

| 术语 | 常见说法 | 实际含义 |
|------|----------------|------------------------|
| 推测解码（Speculative decoding） | “草稿加验证” | 低成本模型提出 K 词元，目标模型一次前向验证全部 K 个 |
| 接受率 alpha（Acceptance rate alpha） | “推测接受率” | 目标接受的草稿词元比例，是唯一重要的指标 |
| 草稿长度 K（Draft length K） | “spec k” | 每次目标前向前草稿提出的词元数，典型为 4-8 |
| 验证开销 epsilon（Verify overhead epsilon） | “推测开销” | 验证加重新生成相对纯目标前向的额外成本，随批次增大 |
| EAGLE-3 | “最新 EAGLE” | 2025-2026 年变体，多目标层训练草稿头，聊天 alpha 为 0.6-0.8 |
| `speculative_config` | “vLLM 推测配置” | vLLM V1 的显式启用入口，不默认启用就没有加速 |
| N-gram 推测解码（N-gram spec decode） | “N-gram 草稿” | 在 GPU 上查找提示词 N-gram 起草，兼容分块预填充 |
| 盈亏平衡 alpha（Break-even alpha） | “无收益 alpha” | 推测解码加速收益为零时的 alpha，应在生产并发下观察 |
| 被拒草稿双遍执行（Rejected-draft two-pass） | “重新生成成本” | 草稿被拒后执行两次目标前向，是 P99 尾延迟来源 |

## 延伸阅读(Vì tiếp tục đọc)

- [vLLM：推测解码文档](https://docs.vllm.ai/en/latest/features/spec_decode/)- Có thể là:`speculative_config`Và V1 分块预填兼容性权威资料──
- [vLLM 推测配置 API](https://docs.vllm.ai/en/latest/api/vllm/config/speculative/):精确字段集合──
- [EAGLE 论文（arXiv:2401.15077）](https://arxiv.org/abs/2401.15077): sơ khai của Eagle 草稿头形式化描述──
- [EAGLE-2 论文（arXiv:2406.16858）](https://arxiv.org/abs/2406.16858): tự thích ứng bản thảo và cấu trúc cây
- [UC Berkeley EECS-2025-224 技术报告](https://www2.eecs.berkeley.edu/Pubs/TechRpts/2025/EECS-2025-224.html): 使用推测解码的高效 LLM 系统──
- [BentoML：推测解码](https://bentoml.com/llm/inference-optimization/speculative-decoding): sản xuất trên đường dây thanh sạch:.
