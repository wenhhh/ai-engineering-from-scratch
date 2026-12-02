# 构建完整大语言模型流水线 (Construction of a Complete LLM Pipeline)

> Chương 01 đến 12   Nội dung của các lớp, là các giai đoạn trong dòng chảy này. Bài học này cung cấp cơ cấu, sẽ kết nối chúng một lần đến cuối vận hành:分词、预训,扩展、监督微调、对齐、评估、量化、提供服务. Bạn sẽ không tập luyện 70B 模型 trên sổ tay, mà sẽ ra khỏi 2026 沿团队 quyết định phát hành các lớp sắp xếp, vận hành, kiểm toán, đánh giá và quay lại chương trình. Đây là thực hành tổng thể của Capstone.

**Type:** Build
**Languages:** Python (stdlib), Rust
**Prerequisites:** 阶段 10 的全部第 01-12 课
**Time:** ~120 分钟

## Học tập mục tiêu (Sự học tập mục tiêu)

- Để phân tích nội dung của 12 bài học trước đây (để kết hợp thành một quy tắc dòng chảy có thể được lặp lại)
- 定义阶段间的交付物契约(Contrakt đồ tạo vật): mỗi giai đoạn tiêu thụ gì, sản xuất gì, cũng như giai đoạn tiếp theo làm thế nào để xác nhận nhập khẩu
- 构建编排器(Orchestrator), theo dõi thực nghiệm、计算交付物哈希,并根据评估值控制发布决策
- 设计回滚方案(Rollback Plan): những gì giao hàng trở nên rẻ, những gì đắt tiền, cũng như chi phí kiểm tra điểm bị hư hỏng

## 问题(Vấn đề)

Trước đây từng lớp đều có thể làm việc độc lập:分词器已训练,小型 GPT已训练,SFT 数据集已组装,奖励模型已训练,DPO已运行,评估已测量,量化权重已导出,推理服务器已启动―― nhưng chúng đều có một sổ cái, mỗi có quy định riêng, lối ra và các giống随机.

Llama 3 405B trong khoảng 54 ngày đã tiêu tốn khoảng 3000 triệu H100 小时, DeepSeek-V3 sử dụng khoảng 280 triệu H800 小时. Trong thời gian này, một lần kiểm tra điểm bị hư hỏng, một lần làm hỏng dữ liệu hoặc một lần đánh giá bị hỏng, tất cả có thể khiến đội mất một tuần thời gian thực tế và một tháng GPU.

Đây là một thực hành tổng thể. Bạn sẽ không làm việc trên máy tính để bàn, mà viết các trình xếp hạng của các giai đoạn, mô tả các trình xếp hạng, kiểm soát các quyết định và cho phép bên thứ ba chỉ có một tài liệu để làm việc.

Mô hình này mở rộng từ 100M  mở rộng đến 1T  tham số vẫn không thay đổi. Cũng có bốn thành phần: thanh toán, sắp xếp, đánh giá, và lưu trữ vật liệu, đã có thể vận hành Llama 3, cũng có thể vận hành các GPT dư thừa của bạn.

## 概念(The Concept)

### 十二个阶段 (The Twelve Stages)

Mỗi lớp học của giai đoạn 10 đối phó với một giai đoạn dòng nước.

```mermaid
graph TD
    S1["01 分词器词表（Tokenizer Vocab）"] --> S2["02 已训练分词器"]
    S2 --> S3["03 分片数据集"]
    S3 --> S4["04 基座模型检查点"]
    S4 --> S5["05 扩展训练配方"]
    S5 --> S6["06 SFT 检查点"]
    S6 --> S7["07 奖励模型 + PPO 策略"]
    S6 --> S8["08 DPO 策略"]
    S7 --> S9["09 CAI / GRPO 改进策略"]
    S8 --> S9
    S9 --> S10["10 评估报告"]
    S9 --> S11["11 量化权重"]
    S11 --> S12["12 推理服务器"]
    S10 --> GATE["发布门槛（Ship Gate）"]
    S12 --> GATE

    style S1 fill:#1a1a2e,stroke:#e94560,color:#fff
    style S4 fill:#1a1a2e,stroke:#0f3460,color:#fff
    style S9 fill:#1a1a2e,stroke:#0f3460,color:#fff
    style GATE fill:#1a1a2e,stroke:#51cf66,color:#fff
```

阶段 07 和 08 có thể được thực hiện, tất cả các khác đều phụ thuộc rất nhiều. 阶段 02 của sửa đổi các phân từ sẽ khiến tất cả các giao dịch dưới đây thất bại;

### 运行清单(The Manifest)

运行清单(Manifest) là một tài liệu, mô tả đầy đủ một lần chạy,足以根据此重放──流水线产生的任何内容,都不应依赖未记录在清单中的状态──这些字段普通但不可缺少──

```
pipeline_version: 1.2.3
seed: 42
git_commit: a1b2c3d4
stages:
  01_tokenizer:
    recipe: bpe_32k
    input_hash: sha256:...
    output_hash: sha256:...
    wall_clock_sec: 3600
    cost_usd: 12
```

阶段 N 的输出哈希就是阶段 N+1 的输入哈希── bất kỳ sự phân biệt nào cũng sẽ dừng dòng chảy, do đó sớm nhất có thể phát hiện ra dữ liệu bị hỏng── đồng nghiệp ở một lục địa khác cũng có thể dùng cách tương tự để kiểm tra xem việc đặt trọng lượng của nó vào giai đoạn xác định có tạo ra các giao dịch tương tự như bạn không──

Trong thực tế, đội ngũ sử dụng mô hình YAML nhỏ và kiểm tra đơn giản, để so sánh sự khác biệt với lần chạy thành công trước đó.

### 交付物类型(Tài đồ tạo vật)

Mỗi giai đoạn xuất đều có một loại giao hàng không phải là một danh mục không rõ ràng, cũng không là mốc, mà có một kiểu tên gọi được biết đến.

| 阶段 | 交付物类型 | 关键字段 |
|-------|--------------|-----------|
| 01-02 | 分词器（Tokenizer） | vocab.json、merges.txt、config.json、哈希 |
| 03 | 数据集（Dataset） | shards[]、行数、词元数、去重统计 |
| 04-05 | 检查点（Checkpoint） | weights.safetensors、config.json、优化器状态、步数 |
| 06 | 监督微调模型（SFT Model） | 检查点 + SFT 配方 + 数据混合比例 |
| 07 | 奖励模型（Reward Model） | RM 检查点 + 偏好数据哈希 |
| 08-09 | 策略（Policy） | 检查点 + 参考哈希 + beta + 已消耗 KL 预算 |
| 10 | 评估报告（Eval Report） | 基准分数 + 回归差异 + 评估数据哈希 |
| 11 | 量化模型（Quantized Model） | 量化权重 + 校准数据 + 相对 FP16 的准确性差值 |
| 12 | 服务器规格（Server Spec） | 端点 + 模型哈希 + 配置 + 可观测性挂钩 |

类型机制防止最常见故障模式:把阶段08的输出当成阶段06的输入,使 DPO 训练模型沿SFT 路径发布;;有类型交付物品和阶段签名,让这些错误在编译期暴露,而不是运行到第五天才失败;;

### 评估门(Bổng Eval)

发布 không phải là 训练完成, mà 训练完成并通过评估门──门在运行开始前应定义──

```
gates:
  mmlu:      >= baseline + 0.5   # 不得退化
  humaneval: >= baseline + 1.0
  truthfulqa: >= baseline         # 不得下降
  safety_refusal_rate: <= 0.05
  kl_from_reference: <= 25.0
  cost_total_usd: <= 50000
```

Mỗi mục tiêu đều là giá trị số, không thể là  trông không sai, cũng không thể là chữ ký chủ quan. Nếu tất cả các mục tiêu được thông qua, giao hàng được đánh dấu là có thể phát hành; nếu thất bại, thì tạm dừng phát hành kết quả, chờ cho người kiểm toán được chỉ định xác định miễn trừ, miễn trừ tự nó cũng ghi lại trong danh sách.

两门能阻止多数灾难――*回归) *门要求新模型在核心基准上至少不低于旧模型,用来捕捉训练缺陷――*KL 预算(KL 预算) *门要求对齐后策略相对参考模型漂移不超过X,用于发现过度对齐――每条生产流水线都有两者――

### 编排器(The Orchestrator)

编排器 là một đoạn mã, chịu trách nhiệm đọc清单,调度阶段, theo dõi giao hàng, và bất kỳ thỏa thuận nào trái ngược thời gian dừng lại. Nó không phải là Airflow, cũng không phải là Kubeflow.

编排器职责 rất tập trung:

1. Từ phân tích đơn giản có hướng không vòng
2. Đối với mỗi giai đoạn, kiểm tra dự đoán xuất hiện có đã tồn tại và có đúng, nếu là đã nhảy.
3. 运行阶段, bắt đầu/được, đo lường thời gian thực tế và chi phí
4. 验证输出哈希是否符合下游阶段的预期输入哈希──
5. 失败时写出部分清单,记录确切失败阶段,并以非零状态退出──

Chúng tôi cần khoảng 200 Python, giống như bài học này.`code/main.py`◊ thực sự sử dụng tầng dưới của dòng nước `torchrun`Hoặc`ray`Trong tập thể thực hiện từng giai đoạn, nhưng trình lập trình tự vận hành trên một máy đơn.

### 实验跟踪与交付物存储 (Tài nghiệm theo dõi và lưu trữ đồ tạo vật)

Hai hệ thống bên ngoài cho dòng nước cung cấp hỗ trợ cơ bản.

**实验跟踪器（Experiment Tracker，wandb、neptune、mlflow）。**按阶段记录损失曲线、评估标标标和系统遥测──三周后需要比较运行A与B,就去跟踪器中查看──团队几乎总是使用托管跟踪器,因为自编写会占用本应投入训练的时间──

**交付物存储（Artifact Store，S3、R2、GCS）。**Sử dụng để kiểm tra điểm, tập hợp dữ liệu, phân từ và báo cáo đánh giá lưu trữ đối tượng không thể thay đổi.`latest.pt`Tên tập tin này dễ bị nhầm lẫn,`ckpt-7b-step-20000-sha256:abc123.safetensors`才是契约.

编排器向两者写入──跟踪器供应人查看图表,交付物存储供下一阶段查找输入──

### 成本核算 (đánh giá)

Một cuộc tập luyện trước mặt có số tiền xác định, ngân sách có thể hiện tại ở hai nơi.

**运行前估算（Pre-run Estimate）。**Từ清单计算预期浮点运算量 (预训:6 x params x tokens) 、预期 GPU 小时 (FLOPs / pinh độ thông qua / sử dụng),再按当前租价格计算金额―― Nếu ước tính vượt quá ngân sách门,流水线拒绝启动――

**运行中跟踪（In-run Tracking）。**Mỗi giai đoạn sẽ ghi lại thời gian thực tế và chi phí vào danh sách. Sau mỗi giai đoạn kết thúc, kiểm tra ngân sách dư thừa. Nếu một giai đoạn nào đó vượt quá mức, hãy đánh giá ngân sách dư thừa mới vào giai đoạn tiếp theo.

Llama 3  báo cáo chi phí$61M，DeepSeek-V3 报告的主要预训练成本为 $5.6M── chênh lệch chủ yếu đến từ hiệu quả phần cứng và chuyên gia hỗn hợp (Mixure-of-Experts, MoE); nhưng vì vậy có thể thấy chi phí cụ thể, là vì hai đội theo dõi theo giai đoạn, chứ không chỉ theo toàn bộ lần vận hành theo dõi──

### 可复现性与确定性 (có khả năng tái tạo so với quyết định)

两者不相同──*可复现(*可复现) *指同样清单、代码和基础设施,产生下游指标等价的检查点──*确定性(Deterministic) *指输出逐位相同──

现代大语言模型训练可复现,但没有确定性―― phân tán训练的归约顺序,GPU内核的不确定性 (cuBLAS,flash-attn) 和混合精度舍入,共同使不同运行浮点数出现 1e-5 级差异――这对不变的最终指标没有影响,但会让逐位差调试无法进行――应对方式是记录每个阶段的输入哈希输出哈希和主要指标――在重播时,只有数据处理和分词的哈希组合;训练阶段会写出新权,因此输出哈希会重变――对于这些阶段,只要主要指标组合,即使重匹不匹配逐位,该权也已运行

```mermaid
graph LR
    M["运行清单（Manifest）v1.2.3"] --> O["编排器（Orchestrator）"]
    O --> S["阶段 01 → 12"]
    S --> AS["交付物存储（Artifact Store）\n（内容寻址）"]
    S --> ET["实验跟踪器（Experiment Tracker）\n（指标、曲线）"]
    AS --> GATE["评估门槛（Eval Gate）"]
    ET --> GATE
    GATE -->|通过| SHIP["发布（Ship）"]
    GATE -->|失败| ROLL["回滚方案（Rollback Plan）"]

    style M fill:#1a1a2e,stroke:#0f3460,color:#fff
    style GATE fill:#1a1a2e,stroke:#e94560,color:#fff
    style SHIP fill:#1a1a2e,stroke:#51cf66,color:#fff
    style ROLL fill:#1a1a2e,stroke:#c0392b,color:#fff
```

### 回滚方案(Rollback Plan)

运行开始前,写清每阶段失败后的处理,分为三类──

- **重跑便宜**(数小时):分词器、评估、量化、推理服务器, trực tiếp重跑──
- **中等成本**(数天):SFT、DPO、CAI, giữ nguyên mô hình基座, chỉ chạy lại đối với giai đoạn 齐.
- **昂贵**(数周、数百万美元):预训练── đây là chương trình quay lại không phải là chạy lại, mà là sử dụng điểm kiểm tra hiệu quả cuối cùng, và sửa đổi dữ liệu chạy lại rẻ hơn trong giai đoạn dưới.

阶段依赖有类型和哈希, do đó,编排器 có thể tự động tính toán quay lại tập hợp:让失败阶段及其全部后代失效.

### 2026 年观察到的生产配方(Phác thức sản xuất được quan sát vào năm 2026)

Nhiều đội đội đã nhận được cùng một xương.

- 分词器:带字节回退 (Byte Fallback) 的 128k 字节对编码 (BPE), trong小型、均衡的多语言切片上训练──
- 预训练:10-20T 词元, chủ yếu là 网页、代码和合成数据──采用 Muon hoặc AdamW 优化器,FSDP2 hoặc DeepSpeed ZeRO-3,梯度检查点(Gradient Checkpointing),BF16 权重与 FP32 主副本──
- 监督微调(Supervised Fine-tuning,SFT):500k-2M 指令对,混合人工与合成数据,对评估集严格去重――
- Đối với các kết nối: DPO hoặc CAI + GRPO。 chỉ khi có nhiều tín hiệu ∆度过多、DPO 难处理时才使用RLHF。
- 评估:MMLU-Pro、MATH、HumanEval+、GPQA、SWE-Bench Verified、LiveBench, cũng như những tập hợp tư nhân chưa từng được công chúng thấy
- 量化: dịch vụ sử dụng 4 位 GPTQ hoặc AWQ;准确性差值 quan trọng
- 服务:vLLM、TensorRT-LLM hoặc tự phát triển động cơ, sử dụng tiếp tục xử lý批量、推测解码和键值缓存淘汰──

Số giá trị mỗi 6 tháng thay đổi một lần, xương không thay đổi.

```figure
beam-search
```

## 动手实现(Construit It)

Khóa học này là bộ điều chỉnh và kiểm tra đơn, chứ không phải là 12 phần tập luyện. Mỗi giai đoạn sử dụng vị trí để thực hiện mô hình, tạo hình dạng và phân phối đầu ra đúng.

完整实现见 `code/main.py`❖ Phần quan trọng:

- `Manifest`数据类:流水线版本、随机种子、Git 提交、阶段、门。
- `Stage`Các loại dữ liệu: tên, loại, nhập khúc, xuất khúc, thời gian thực tế, chi phí.
- `Orchestrator.run()`: phân tích DAG,调度阶段,验证, 哈希,更新清单.
- `EvalGate.check()`Đọc: Đánh giá, so sánh với báo cáo đánh giá mới nhất, trả lại thông qua hoặc thất bại.
- `ArtifactStore`(内存实现):按哈希存取,模拟 S3。
- `CostTracker`: từng giai đoạn và tích lũy theo dõi, vượt quá giới hạn dừng lại.

`main.py`Trung dòng nước chạy 12 giai đoạn, tạo ra một đơn sơ, và kích hoạt một cánh cửa đánh giá thất bại, hiển thị việc chạy tạm thời xuất bản.

## 实际应用( Sử dụng nó)

标准工作流程 có 3条命令.

```bash
python code/main.py plan    # 验证清单、估算成本、打印 DAG
python code/main.py run     # 执行阶段，写入 manifest.out.yaml
python code/main.py gate    # 读取 manifest.out.yaml，应用评估门槛，决定发布或暂缓
```

Rust 版本运行相同 `plan`步骤:

```bash
rustc --edition 2021 -O code/main.rs -o /tmp/lesson && /tmp/lesson plan
```

Mỗi lần đi đầu`plan` Phần lớn các thiếu hụt trong giai đoạn lập kế hoạch sẽ xuất hiện, ví dụ như thiếu giá trị cửa                                                                                                                                                                                                                                                   `plan`Không có chi phí,运行`run`则贵──应在便宜的一侧发现缺陷以节省费用──

`gate`输出为 `SHIP`Hoặc`HOLD: <reason>`                                                                                                                                                                                                                                                              

## 交付成果(Ship It)

本课产 出 `outputs/skill-llm-pipeline-reviewer.md` nhập vào danh sách dòng chảy dự kiến, nó sẽ kiểm tra tất cả các hợp đồng: loại giai đoạn                                                                                                                                                                                                                                                   

## 练习(Các bài tập)

1. 扩展编排器,支持阶段 07 与 08 并行执行,使用标准库 `concurrent.futures`模块── xác nhận thanh toán cuối cùng ghi lại hai giai đoạn đầu ra, và giai đoạn 09 của đầu vào 哈希是两者的确定性组合──

2. 添加污染检查) 门──给定评估数据集哈希与训练数据集分片,计算重叠(精确字符串匹配或13 元语法匹配) ⋅重叠超过0.1% 时失败──输入被污染的训练集,确认门会暂缓运行结果发布──

3. Từ nguyên tắc đầu tiên để thực hiện ước tính chi phí. giai đoạn 04 (pre training) ước tính số lượng vận hành là 6 x param x token, giả định H100 của BF16 算力 là 989 TFLOPs,模型浮点运算利用率 là 40%, mỗi GPU 小时 $2.50 (MFU) 报告 7B 模型训练 2T 词元的估算,并与公开的 Llama 2 数值比较.

4. 实现部分回滚──模拟阶段 09(CAI) thất bại, sau đó chạy lại 09 đến 12, giữ 01-08 缓存──编排器应通过哈希识别缓存交付物品并跳过它们──测量对整体重跑节省的实际时间──

5. 添加可观测性(Observability) ―― phát hành OpenTelemetry 跨度(Span) cho mỗi giai đoạn, thuộc tính bao gồm số lượng参数、已见词元数、损失和成本── sẽ được gửi đến bộ sưu tập địa phương──重点 không phải là bảng thiết bị, mà là sử dụng một thẻ theo dõi 追溯 từng giai đoạn  sức khỏe ⋅

## 关键术语(Key Terms)

| 术语 | 常见说法 | 实际含义 |
|------|----------------|----------------------|
| 运行清单（Manifest） | “配方文件” | 描述流水线版本、种子、逐阶段配置和门槛阈值的 YAML 或 JSON，足以重放一次运行 |
| 内容寻址（Content-addressed） | “按哈希而非名称” | 按内容 SHA-256 存储交付物，避免混淆版本 A 和 B |
| 评估门槛（Eval Gate） | “发布标准” | 基准指标和安全分数的数值阈值，通过后才能将交付物标为可发布 |
| KL 预算（KL Budget） | “对齐漂移多远” | 对齐阶段累计 $\mathrm{KL}(\text{policy} \Vert \text{reference})$ 的上限，以门槛强制执行 |
| 模型浮点运算利用率（Model FLOPs Utilization，MFU） | “用了多少 GPU” | 实际 FLOPs 除以理论峰值，70B 规模通常为 40%，7B 为 55% |
| 回滚方案（Rollback Plan） | “坏了怎么办” | 预先为各阶段写好的失败动作：重跑、回退、修改输入后重训 |
| 编排器（Orchestrator） | “指挥者” | 读取清单、调度阶段、验证哈希，并在任何契约违反时停止的进程 |
| 交付物存储（Artifact Store） | “权重的版本化 S3” | 不可变、内容寻址的对象存储，是检查点、数据集和评估报告的唯一事实来源 |
| 可复现（Reproducible） | “重放得到相同指标” | 权重逐位不同但下游指标等价，是分布式大语言模型训练的现实目标 |
| 成本门槛（Cost Gate） | “不能超过 X” | 运行前成本估算与运行中跟踪器；估算超预算时流水线拒绝启动 |

## 延伸阅读(Vì tiếp tục đọc)

- [Dubey 等，2024：《Llama 3 模型家族》](https://arxiv.org/abs/2407.21783): chi tiết nhất công khai dẫn đường dòng nước, bao gồm dữ liệu, đào tạo, chuẩn bị và đánh giá
- [DeepSeek-AI，2024：《DeepSeek-V3 技术报告》](https://arxiv.org/abs/2412.19437): hiệu quả ưu tiên dòng chảy, chi phí khoảng một phần mười trong các bài tập Llama 3 cấp
- [Kaplan 等，2020：《神经语言模型的缩放定律》](https://arxiv.org/abs/2001.08361): Hình toán ban đầu, dữ liệu và quan hệ thu nhỏ các tham số
- [Hoffmann 等，2022：《训练计算最优的大语言模型（Chinchilla）》](https://arxiv.org/abs/2203.15556)Đổi sửa của Kaplan, tái lập lập lập kế hoạch dữ liệu hiện đại
- [PyTorch FSDP2 文档](https://pytorch.org/docs/stable/fsdp.html): trong PyTorch 2.4+ 中替代 FSDP1 的分布式训练原语
- [Weights & Biases 大语言模型报告](https://wandb.ai/site/solutions/llms/): Open Source: thực tế thực tế và thực nghiệm theo dõi xuất, có thể sử dụng để lấy trực tiếp mô hình
