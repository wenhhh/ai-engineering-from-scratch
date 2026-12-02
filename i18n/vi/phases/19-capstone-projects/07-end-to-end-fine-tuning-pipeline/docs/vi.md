# 综合实践 07:端到端微调流水线(End-to-End Fine-Tuning Pipeline, từ dữ liệu đến SFT、DPO và dịch vụ)

> Sử dụng tự có dữ liệu đào tạo một mô hình cấp 8B, theo sở thích của mình thực hiện ưu tiên trực tiếp, tối ưu hóa ưu tiên trực tiếp, DPO) đối齐, rồi định lượng hóa, định lượng hóa, định lượng hóa, đầu tư và giải mã dự đoán (Speculative Decoding) và cung cấp dịch vụ, đo lường chi phí USD mỗi triệu từ.

**Type:** Capstone
**Languages:** Python（流水线）, TypeScript, YAML（配置）, Bash（脚本）
**Prerequisites:** 阶段 2（机器学习，ML）、阶段 3（深度学习，DL）、阶段 7（Transformer）、阶段 10（从零构建大语言模型）、阶段 11（大语言模型工程）、阶段 17（基础设施）、阶段 18（安全）
**涉及阶段（Phases exercised）:**P2 · P3 · P7 · P10 · P11 · P17 · P18
**Time:** 35 小时

## 问题(vấn đề)

Năm 2026 mỗi nhóm kỹ thuật AI sẽ có sẵn các điều chỉnh nhỏ sẵn sàng để sử dụng bất cứ lúc nào. Các cơ chế này không phải là các mô hình cơ bản tiên tiến mà là những lợi ích có thể đo lường được từ các lĩnh vực giám sát và điều chỉnh kỹ thuật AI.

Bạn sẽ sử dụng dữ liệu chuyên dụng nhiệm vụ, đối với một mô hình cơ bản 8B đến 14B  Llama 3.1 8B、Qwen3 14B hoặc Gemma 3 12B) trước làm SFT tái làm DPO, định lượng sau đó cung cấp dịch vụ, và sử dụng lm- đánh giá-những lợi ích, RewardBench-2、MT-Bench-v2 和 MMLU-Pro  đo lường lợi ích. Bạn sẽ cũng theo 2026 MOF 生成模型卡──重点是可复现性可复现性可复现性:

## 概念(Concept)

流水线 có 5 giai đoạn.**数据（Data）**:去重(MinHash / Datatrove) 质量过(Nemotron-CC 风格分类器) 个人身份信息(个人识别信息,PII) 清理,以及检查划分卫生以防公共基准污染──**监督微调（SFT）**:Axolotl YAML、8xH100 上的 ZeRO-3、余弦调度(Cosine Schedule)、序列打包(Sequence Packing),训练 23 轮──**DPO 或 GRPO**: TRL 配置、1轮训练, ưu tiên đối với đánh giá bởi các mô hình hoặc đánh giá nhân tạo,并调优 beta。**量化（Quantize）**:GPTQ + AWQ + GGUF, nâng cao năng lực triển khai**服务（Serve）**:vLLM 0.7 配 EAGLE-3 投机头 (hoặc SGLang 配 SpecForge), được triển khai đến K8s, theo hàng chờ thời gian để tiến hành nâng cấp Pod tự động mở rộng容量 (Horizontal Pod Autoscaler, HPA) ⋅

消融实验(Ablation) là giao hàng: trong ba nhiệm vụ chuyên dụng基准上比较仅 SFT、SFT+DPO 与 SFT+GRPO。 chỉ số dịch vụ bao gồm số lượng 1 / 8 / 32 时的每秒词元数、EAGLE-3 接受率(Acceptance Rate) và mỗi triệu词元美元成本──安全评估采用Llama Guard 4 通过率──模型卡包含偏差评估、可复现随机种子以及数据许可──

## 架构(Kiến trúc)

```
原始数据（HF 数据集 + 内部数据）
    |
    v
Datatrove 去重 + Nemotron-CC 质量过滤 + PII 清理
    |
    v
划分卫生（Split Hygiene；MMLU-Pro 污染检查）
    |
    v
Axolotl SFT 配置（YAML）  ---> 8xH100、ZeRO-3
    |
    v
TRL DPO / GRPO 配置        ---> 4xH100、1 轮
    |
    v
GPTQ + AWQ + GGUF 量化
    |
    v
vLLM 0.7 + EAGLE-3 投机解码
    |
    v
K8s 部署，HPA 按队列等待时间扩缩容
    |
    v
lm-eval-harness + RewardBench-2 + MT-Bench-v2 + MMLU-Pro
    |
    v
模型卡（2026 MOF）+ 安全评估（Llama Guard 4）
```

## 技术(Stack)

- Số liệu:Datatrove 去重,Nemotron-CC 分类器评定质量,Presidio 处理 PII
- 基础模型(Base):Llama 3.1 8B、Qwen3 14B hoặc Gemma 3 12B
- SFT:Axolotl v0.8, áp dụng ZeRO-3、Flash Attention 3 和序列打包
- 偏好调优(Tuning ưu tiên):TRL 0.15  thực hiện DPO hoặc GRPO;Unsloth  thực hiện đơn GPU 代
- 量化:GPTQ(Marlin) 、AWQ, cũng như thông qua llama.cpp 生成 GGUF
- 服务:vLLM 0.7 + EAGLE-3 投机解码(或 SGLang 0.4 + SpecForge)
- 评估:lm-evaluation-harness、RewardBench-2、MT-Bench-v2、MMLU-Pro
- 安全评估:Llama Guard 4 ShieldGemma-2
- 基础设施:Kubernetes + NVIDIA 设备插件,HPA 使用队列等候指标
- 可观测性(Observability): huấn luyện bằng W&B,推理用 Langfuse

```figure
ce-finetune-stages
```

## 动手实现(Construit It)

1. **数据流水线（Data Pipeline）。**Đối với các nguyên thủy ngôn ngữ vận hành Datatrove 去重──应用 Nemotron-CC 风格质量分类器──用Presidio 清理 PII──以明确的随机种子写出训练/验证划分──

2. **污染检查（Contamination Check）。**Đối với mỗi thử nghiệm phân chia, tính toán nó với MMLU-Pro、MT-Bench-v2、RewardBench-2 测试集的 MinHash──拒绝任何重叠──

3. **Axolotl 监督微调（SFT）。**YAML 配置 ZeRO-3、FA3、序列打包──在 8xH100 上训练 23 轮──日志写入 W&B──

4. **TRL 偏好优化（DPO / GRPO）。**Từ SFT  kiểm tra điểm xuất phát, trong sự ưu tiên đối với trên chạy một vòng DPO ((( hoặc trong toán học / mã hóa nhiệm vụ sử dụng xác nhận phần thưởng chạy GRPO) 扫描 beta。

5. **量化（Quantize）。**生成三种量化版本:GPTQ-INT4-Marlin、AWQ-INT4,以及供 llama.cpp 使用的 GGUF-Q4_K_M──记录大小与标称吞吐量──

6. **采用投机解码提供服务（Serve with Speculative Decoding）。**Trong vLLM 0.7 配置中使用通过 Red Hat Speculators 训练的EAGLE-3 草稿头 (Draft Head)                                                                                                                                                                                                                                               

7. **评估矩阵（Eval Matrix）。**Trong mô hình cơ bản, chỉ có SFT, SFT+DPO, SFT+GRPO trên hành trình lm-eval-harness, RewardBench-2, MT-Bench-v2 và MMLU-Pro, tạo biểu tượng.

8. **安全评估（Safety Eval）。**Llama Guard trên lăng kính 4 通过率──使用ShieldGemma-2 输出过器──

9. **模型卡（Model Card）。**Sử dụng MOF 2026 模板: dữ liệu, đào tạo, đánh giá, an ninh, giấy phép, cũng như kèm theo YAML và nộp SHA có thể thực hiện các chương.

## 实际应用( Sử dụng nó)

```
$ ./pipeline.sh config/llama3.3-8b-domainX.yaml
[data]    300k deduped, 12k filtered, 280k accepted (seed=7)
[SFT]     3 epochs, 8xH100, 6h12m, val loss 1.42 -> 1.03
[DPO]     1 epoch, beta=0.08, 4xH100, 1h40m
[quant]   GPTQ-INT4 4.6 GB, AWQ-INT4 4.8 GB, GGUF-Q4_K_M 5.1 GB
[serve]   vLLM 0.7, EAGLE-3 acceptance 0.74, p99 126ms @ bs=8
[eval]    MMLU-Pro +3.2, MT-Bench-v2 +0.41, RewardBench-2 +0.08
[card]    model-card.md generated under 2026 MOF
```

## 交付成果(Ship It)

`outputs/skill-finetuning-pipeline.md`Mô tả giao hàng. Một lệnh sau đó hoàn thành dữ liệu, SFT, DPO, định lượng, dịch vụ và đánh giá, và xuất mô hình và kết nối dịch vụ.

| 权重 | 标准 | 衡量方式 |
|:-:|---|---|
| 25 | 相比基础模型的评估变化 | 目标任务上的实测增益（MMLU-Pro、MT-Bench-v2、任务专用基准） |
| 20 | 流水线可复现性 | 一条命令以相同随机种子端到端重跑 |
| 20 | 数据卫生 | 去重率、PII 清理覆盖率、污染检查通过 |
| 20 | 服务效率 | bs=1/8/32 时的词元/秒、EAGLE-3 接受率、每百万词元美元成本 |
| 15 | 模型卡 + 安全评估 | 2026 MOF 完整度 + Llama Guard 4 通过率 |
| **100** | | |

## 练习(Các bài tập)

1. Trong cùng nhiệm vụ chuyên môn cơ sở trên so sánh chỉ SFT、SFT+DPO 和 SFT+GRPO── báo cáo về phương pháp ưu tiên nào để chiến thắng, cũng như mức độ dẫn đầu──

2. Llama 3.1 8B được đổi thành Qwen3 14B.

3. DATA trong lĩnh vực đo lường và tỷ lệ chấp nhận EAGLE-3 trên ShareGPT chung  giá trị chênh lệch báo cáo và ý nghĩa của ngân sách chậm trễ 

4. 注入 1% 污染(将 MMLU-Pro 答案泄露到训练数据),重新运行评估;;观察 MMLU-Pro 准确率不切实际跃升;;构建能捕获该问题的污染检查持续集成;;

5. 增加低秩适配 (Low-Rank Adaptation, LoRA) SFT, như là một thay thế cho các chỉ số nhỏ调.

## 关键术语(Key Terms)

| 术语 | 常见说法 | 实际含义 |
|------|-----------------|------------------------|
| Axolotl | “SFT 训练器” | 由 YAML 驱动的统一训练器，支持 SFT、DPO 与蒸馏（Distillation） |
| TRL | “偏好调优器” | Hugging Face 库，用于对 LLM 进行 DPO、GRPO、近端策略优化（Proximal Policy Optimization，PPO） |
| 组相对策略优化（Group-Relative Policy Optimization，GRPO） | “组相对策略优化” | DeepSeek R1 使用可验证奖励的强化学习（Reinforcement Learning，RL）方案 |
| EAGLE-3 | “投机解码草稿” | 提前预测 N 个词元的草稿头；vLLM 用目标模型验证 |
| 模型开放性框架（Model Openness Framework，MOF） | “模型开放性框架” | 2026 年按数据、代码和许可为模型发布评分的标准 |
| 污染检查（Contamination Check） | “划分卫生” | 基于 MinHash 检测测试集向训练集泄露 |
| 接受率（Acceptance Rate） | “EAGLE / 多词元预测（MTP）指标” | 草拟词元中被目标模型接受的比例 |

## 延伸阅读(Vì tiếp tục đọc)

- [Axolotl 文档](https://axolotl-ai-cloud.github.io/axolotl/): Reference SFT / DPO 训练器
- [TRL 文档](https://huggingface.co/docs/trl): DPO và GRPO 参考实现
- [Unsloth](https://github.com/unslothai/unsloth): đơn GPU 代参考
- [DeepSeek R1 论文（arXiv:2501.12948）](https://arxiv.org/abs/2501.12948):GRPO 方法
- [vLLM + EAGLE-3 文档](https://docs.vllm.ai):参考服务技术
- [SGLang SpecForge](https://github.com/sgl-project/SpecForge): Một loại máy đào tạo khác
- [模型开放性框架（arXiv:2403.13784）](https://arxiv.org/abs/2403.13784): Open Publishing 评分标准
- [lm-evaluation-harness](https://github.com/EleutherAI/lm-evaluation-harness): điển hình đánh giá vận hành
