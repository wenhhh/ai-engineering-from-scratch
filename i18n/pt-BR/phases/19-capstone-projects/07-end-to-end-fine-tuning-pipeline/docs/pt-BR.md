# 综合实践 07:端到端微调流水线(End-to-End Fine-Tuning Pipeline, de dados a SFT、DPO 与服务)

> Usar dados próprios para treinar um modelo de nível 8B, realizar otimizamento de preferências diretas de acordo com suas preferências. Otimizar Preferências Direitas, ODP) para齐, então quantificar, Quantização, lançamento e resolução de dados. Descodagem especulativa) e fornecer serviços, medir o custo de dólares de cada milhão de palavras. Tecnologia aberta para 2026 inclui Axolotl v0.8 ≈ TRL 0.15 ≈ para a geração de Unsloth ≈ para o GPTQ / AWQ / GGUF, bem como para o serviço vLLM 0.7 + EAGLE-3 ≈ B.

**Type:** Capstone
**Languages:** Python（流水线）, TypeScript, YAML（配置）, Bash（脚本）
**Prerequisites:** 阶段 2（机器学习，ML）、阶段 3（深度学习，DL）、阶段 7（Transformer）、阶段 10（从零构建大语言模型）、阶段 11（大语言模型工程）、阶段 17（基础设施）、阶段 18（安全）
**涉及阶段（Phases exercised）:**P2 · P3 · P7 · P10 · P11 · P17 · P18
**Time:** 35 小时

## 问题(Problema)

Em 2026 cada equipe de engenharia de IA será preparada para realizar micro-module de execução em qualquer momento, não para entregar modelos básicos de vanguarda, mas para obter benefícios mensuráveis: supervisionar micro-module Supervisado de Tunificação Fina, SFT) baseado em DPO previamente selecionado, para usar em projetos de código de cálculo, bem como para utilizar o serviço EAGLE-3, AXolotl v0.8 processando várias GPUs SFT, TRL 0.15 processando DPO e GROUP-Relative Policy Optimization, GRPO), além de apoiar o rápido processo de produção de dados, vM 0.7 combinado com EAGLE-3, em condições de perda de qualidade, e de utilizar o sistema de dados para aumentar a capacidade de utilização de ferramentas de engenharia, e já foram avaliados.

Você vai usar dados especiais de tarefas, para um modelo base de 8B a 14B ((Llama 3.1 8B、Qwen3 14B ou Gemma 3 12B) Primeiro fazer SFT, fazer DPO, quantificar e fornecer serviços, e usar o recurso de avaliação-rewardBench-2、MT-Bench-v2 和 MMLU-Pro para medir os benefícios. Você também vai medir os benefícios em 2026 MOF 生成模型卡──重点是可复现性Reproducibility:

## 概念(Concept)

A linha de água tem cinco etapas.**数据（Data）**O processo de gestão da informação e da informação sobre os dados (MinHash/Datatrove) 、质量过(Nemotron-CC 风格分类器) 、 pessoal identificação informação (PII) limpeza, bem como inspecção e organização de saúde para prevenir a contaminação pública.**监督微调（SFT）**Axiomato YAML、8xH100 上 上的 ZeRO-3、余弦调度(Cosine Schedule)、序列打包(Sequence Packing), treinamento 23 轮──**DPO 或 GRPO**TRL 配置、1 轮训练, preferência a julgamento por etiquetas ou modelos artificiais,并调优 beta──**量化（Quantize）**:GPTQ + AWQ + GGUF, melhorar a sua flexibilidade.**服务（Serve）**:vLLM 0,7 配 EAGLE-3 投机头 (或 SGLang 配 SpecForge), deploído até os K8, em fila de espera para realizar um plano de expansão automática (HPA)

消融实验(Ablation) é um produto: em três missões em especial, em comparação com apenas SFT、SFT+DPO e SFT+GRPO。 índice de serviço inclui lote 1 / 8 / 32 时的每秒词元数、EAGLE-3 接受率 (Acceptance Rate) 及每百万词元美元成本── segurança avaliação adotada Llama Guard 4 通过率──模型卡包含偏差评估、可复现随机种子以及数据许可──

## Arquitetura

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

- Data:Datatrove 去重,Nemotron-CC 分类器评定质量,Presidio 处理 PII
- 基础模型(Base):Llama 3.1 8B、Qwen3 14B ou Gemma 3 12B
- SFT:Axolotl v0.8, adoção ZeRO-3、Flash Attention 3 和序列打包
- 偏好调优(Preferência Tuning):TRL 0,15  executa DPO ou GRPO;Unsloth  executa um único GPU 代
- 量化:GPTQ(Marlin) 、AWQ, bem como através de llama.cpp 生成 GGUF
- 服务:vLLM 0,7 + EAGLE-3 投机解码(或 SGLang 0,4 + SpecForge)
- 评估:lm-evaluation-harness、RewardBench-2、MT-Bench-v2、MMLU-Pro
- segurança avaliação:Llama Guard 4  щитGemma-2
-  infraestrutura:Kubernetes + NVIDIA  dispositivo插件,HPA 使用队列等标
- 可观测性(Observabilidade): treinamento com W&B, recomendação com Langfuse

```figure
ce-finetune-stages
```

## 动手实现(Construir)

1. **数据流水线（Data Pipeline）。**Para o material original de linguagem, o datatrove vai pesar.

2. **污染检查（Contamination Check）。**Para cada teste, divide-se, calcula-se com MMLU-Pro、MT-Bench-v2、RewardBench-2 测试集的 MinHash── rejeitar qualquer sobreposição──

3. **Axolotl 监督微调（SFT）。**YAML 配置 ZeRO-3、FA3、序列打包──在 8xH100 上训练 23 轮──日志写入 W&B──

4. **TRL 偏好优化（DPO / GRPO）。**A partir de SFT  checkpoint é emitido, em preferência em relação ao DPO de um ciclo de execução superior, ou em tarefas matemáticas/código, usando o GRPO de recompensa de validação) 扫描beta。

5. **量化（Quantize）。**生成三种量化版本:GPTQ-INT4-Marlin、AWQ-INT4,以及供 llama.cpp 使用的GGUF-Q4_K_M──记录大小与标称吞吐量──

6. **采用投机解码提供服务（Serve with Speculative Decoding）。**Em vLLM 0.7  Configuração utilizada através de Red Hat Speculators  treino EAGLE-3  Draft Head)  Tópico de Messação 1 / 8 / 32 时的接受率与尾部延迟 (尾部延迟)  Tail Latency (尾尾延迟)  Em mesma avaliação, o relatório sobre o custo por milhão de dólares,并与人类 / OpenAI比较──

7. **评估矩阵（Eval Matrix）。**Em base modelo、 apenas SFT、SFT+DPO、SFT+GRPO 上运行 lm-eval-harness、RewardBench-2、MT-Bench-v2 和 MMLU-Pro──生成表格──

8. **安全评估（Safety Eval）。**测量开发集上的 Llama Guard 4 通过率──使用ShieldGemma-2 输出过器──

9. **模型卡（Model Card）。**Utilize MOF 2026 模板: dados、 treinamento、 avaliação、 segurança、 permissão, bem como anexo ao capítulo de YAML e submissão do SHA.

## 实际应用(Use It)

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

## 交付成果(Enviá-lo)

`outputs/skill-finetuning-pipeline.md`描述交付物──一条命令依次完成数据、SFT、DPO、量化、服务与评估,并输出模型卡和服务端点──

| 权重 | 标准 | 衡量方式 |
|:-:|---|---|
| 25 | 相比基础模型的评估变化 | 目标任务上的实测增益（MMLU-Pro、MT-Bench-v2、任务专用基准） |
| 20 | 流水线可复现性 | 一条命令以相同随机种子端到端重跑 |
| 20 | 数据卫生 | 去重率、PII 清理覆盖率、污染检查通过 |
| 20 | 服务效率 | bs=1/8/32 时的词元/秒、EAGLE-3 接受率、每百万词元美元成本 |
| 15 | 模型卡 + 安全评估 | 2026 MOF 完整度 + Llama Guard 4 通过率 |
| **100** | | |

## 练习(Exercícios)

1. Em comparação com a mesma tarefa, a base de referência é apenas a SFT, SFT+DPO e SFT+GRPO, e a maior parte dos resultados são de acordo com o relatório.

2. Em termos de qualidade, a quantidade de Llama 3.1 8B foi de US$ 3 mil milhões.

3. DATA no domínio da medição e ATAGLE-3                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                 

4. Introdução a 1% de contaminação (→ Informações sobre a MMLU-Pro), re-apertura de avaliação, observação da MMLU-Pro                                                                                                                                                                                                                                                                                                                                                                                                                                                                                             

5. 增加低秩适配 (Low-Rank Adaptation, LoRA) SFT, como alternativa ao todo o parâmetro de menor regularidade.

## 关键术语(Condimentos-chave)

| 术语 | 常见说法 | 实际含义 |
|------|-----------------|------------------------|
| Axolotl | “SFT 训练器” | 由 YAML 驱动的统一训练器，支持 SFT、DPO 与蒸馏（Distillation） |
| TRL | “偏好调优器” | Hugging Face 库，用于对 LLM 进行 DPO、GRPO、近端策略优化（Proximal Policy Optimization，PPO） |
| 组相对策略优化（Group-Relative Policy Optimization，GRPO） | “组相对策略优化” | DeepSeek R1 使用可验证奖励的强化学习（Reinforcement Learning，RL）方案 |
| EAGLE-3 | “投机解码草稿” | 提前预测 N 个词元的草稿头；vLLM 用目标模型验证 |
| 模型开放性框架（Model Openness Framework，MOF） | “模型开放性框架” | 2026 年按数据、代码和许可为模型发布评分的标准 |
| 污染检查（Contamination Check） | “划分卫生” | 基于 MinHash 检测测试集向训练集泄露 |
| 接受率（Acceptance Rate） | “EAGLE / 多词元预测（MTP）指标” | 草拟词元中被目标模型接受的比例 |

## 延伸阅读(Ler mais)

- [Axolotl 文档](https://axolotl-ai-cloud.github.io/axolotl/): referência SFT / DPO 訓練器
- [TRL 文档](https://huggingface.co/docs/trl)O DPO e o GRPO    Referência à realização
- [Unsloth](https://github.com/unslothai/unsloth): Single GPU 代参考
- [DeepSeek R1 论文（arXiv:2501.12948）](https://arxiv.org/abs/2501.12948): GRPO 方法
- [vLLM + EAGLE-3 文档](https://docs.vllm.ai): referência serviços técnicos
- [SGLang SpecForge](https://github.com/sgl-project/SpecForge): outro tipo de treinador de
- [模型开放性框架（arXiv:2403.13784）](https://arxiv.org/abs/2403.13784): Open Publishing
- [lm-evaluation-harness](https://github.com/EleutherAI/lm-evaluation-harness)Tipo de avaliação de operações
