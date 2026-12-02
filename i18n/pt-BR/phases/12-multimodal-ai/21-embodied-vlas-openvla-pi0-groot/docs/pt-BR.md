# 具身视觉语言动作模型:RT-2、OpenVLA、π0、GR00T(VLAs incorporados: RT-2, OpenVLA, π0, GR00T)

> A primeira vez que um modelo foi executado no site para ler o menu e na máquina de cozinha foi RT-2 ((Google DeepMind, 20 de julho de 2023) ⋅ RT-2 vai fazer a operação se descipar em palavras-chave, usando dados de rede e dados de operação de máquina ⋅ VLM), demonstrando que o conhecimento visual de linguagem de escala de rede pode se transferir para o controle de máquinas ⋅ OpenVLA ⋅ 6 de julho de 2024) lançou um modelo de referência 7B aberto ⋅ π0 série de Inteligência Física ⋅ 24-2025) ⋅ Join stream ⋅ Flow matching ⋅ Experts ⋅ NVIDIA GR00T N12025 ⋅ 3 de março de 2025) ⋅ Formalmente fornecido para máquinas humanas ⋅ em grande escala ⋅ Sistema binário ⋅ sistema ⋅ ⋅ sistema ⋅ control ⋅ sistema de linguagem visual ⋅ VLA ⋅ VLA ⋅ Esta operação é uma unidade de energia ⋅ Read module ⋅ Modelo de energia ⋅ Modelo de operação individual ⋅ Sistema de movimentação ⋅ 15 fases de ligação ⋅

**Type:** Learn
**Languages:** Python（标准库，动作分词器 + VLA 推理骨架）, TypeScript
**Prerequisites:** 阶段 12 · 05（LLaVA），阶段 15（自主系统，作为参考）
**Time:** ~180 分钟

## Objectivos de aprendizagem)

- 描述动作词元化:离散分箱编码(RT-2) 、FAST 高效动作词元、连续流匹配动作(π0)。
- Explicar por que a capacidade de manter o conhecimento geral em conjunto na rede e em dados de máquinas para a migração para novas tarefas.
- Em comparação com a mesma máquina, a operação de "OpenVLA" (OpenVLA) (aberta em 7B Llama+VLM) (π0(流匹配) e a operação de "GR00T N1 ((双系统) ") (π0(流匹配)
- 介绍 Open X-Embodiment 数据集, bem como seu papel como RT-X 训练语料──

## 问题(O problema)

Desde os anos 70, o objetivo da pesquisa é a de fazer o trabalho em casa. A resposta dos anos 2020 é o modelo de movimentos de linguagem visual (VLA).

Desafios especiais da VLA:

1. 动作空间连续(关节角度、力) 且高维(7 liberdade de arma do arco + 3 liberdade de arco = 以 30 Hz 输出 10 维空间) ⋅
2. 机器人专属训练数据稀缺――Open X-Embodiment 约有1M 条轨迹;网络图文数据有5B+──
3. Control frequency 30 Hz  Control cycle significa que cada movimento é de apenas 33ms  orçamento 
4. Segurança. O erro de execução pode causar danos a hardware.

## 概念(O conceito)

### 动作词元化(Tocenalização de ação (RT-2))

Técnicas do RT-2: dar a cada um dos seus objetivos em um texto quantificado.

Em dados mistos em conjunto, PaLM-X VLM:

- 网络图文对(描述生成、VQA)
- 机器人示范,以词元表示动作──

模型看拿起红色方块(语言)→ 图像(视觉)→ 10 词元动作序列(离散关节目标)。网络预训练保留了通用知识迁移:即使训练数据中没有快速移动,RT-2 também pode seguir朝快速移动物体移动──

RT-2 论文中的推理频率为 3-5 Hz, limitada ao VLM 自归解码──

### OpenVLA: open 7B 参考模型(OpenVLA  a referência 7B aberta)

OpenVLA(Kim 等人,2024 年 6 月) é um programa de RT-2 em aberto.

Em Open X-Embodiment 上 тренинг(覆盖 22 种机器人 970k 条轨迹) ・・・提供低秩适配(LoRA)

 Sugestão: a quantificação posterior alcança os 4 a 5 Hz na A100, suficiente para realizar uma operação lenta, mas insuficiente para controlar a alta frequência.

### FAST 分词器:更快的动作解码(FAST tokenizer  decodificação de ação mais rápida)

Pertsch 等人(2024) demonstrou baixa eficiência de transformação de palavras em caixas: maioria dos movimentos concentra-se em um pequeno bloco de espaço.

30 步动作轨迹变化为约10 快速词元,而不是300 散分箱词元──推理加速3-5x,且不损质量──

### π0 com movimentos de correspondência

Inteligência Física                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                         

- Por exemplo, o sistema de transferência de dados pode ser usado para transferir dados de dados de dados de um computador.
- 动作头使用流匹配损失训练;VLM 预训练保持不变──
- 推理: cerca de 5 个去噪音步骤输出完整动作序列,实际实现 50 Hz 控制──

π0 的主张: em uma ampla operação, superou o OpenVLA e Octo.

π0.5 和 π0-FAST é um aumento de nível.

### GR00T N1: face向人形机器人的双系统(GR00T N1  sistema duplo para humanoides)

NVIDIA's GR00T N1(2025 年 3 月)面向人形机器人构建(>30自由度,全身):

- Sistema 2: grande VLM 读取场景和指示,以约1 Hz 产生高层子目标──
- Sistema 1: pequeno movimento de cabeça de câmbio, em sua meta para a geração de níveis baixos 50-100 Hz

Esta separação em relação ao rápido pensamento de Kahneman: sistema 2 规划, sistema 1 行动── benefício é: o planejamento lento de escala VLM não vai impedir o controle rápido; sistema 1 manter a pequena escala e reduzir o atraso──

GR00T N1.7 ((2025 anos de fim) - melhorou a escala de dados em expansão.

### O corpo X aberto

É um treino de dados. RT-X (em 2023: 10 月) reuniu 22 conjuntos de dados, contendo 22 espécies de órgãos.

- ALOHA / Bridge V2 / Droid / RT-2 Kitchen / Language Table。
- Cada um deles é um tipo de arma de fogo.
- 訓練数据规范:统一动作空间、归一化关节范围、调整摄像头图像尺寸──

OpenVLA 和 π0 em Open X-Embodiment 上訓練──通過在100-1000 个任务专业示范上进行LoRA 微调,消除与具体机器人领域差距──

### 联合微调与仅机器人训练(Co-fine-tuning versus robô-só)

联合微调将网络 VQA 数据与机器人轨迹混合――比例很重要: VQA 太多,模型会忘动作;机器人数据太多,模型会失去通用知识――

A proporção de RT-2 é de aproximadamente 1:1;. A proporção de dados de rede e de máquina do OpenVLA é de aproximadamente 0,5:1;.

                                                                                                                                                                                                                                                              

### segurança e limitações de acção)

Cada VLA de produção é equipado:

- 硬性关节限制 (o poder não pode exceder a regulamentação)
- - Não, não.
- 工作空间边界(末端执行器 não pode sair da mesa)。
- Para a nova missão de aprobación humana em torno.

Estes como controles de nível existem no VLA externo.

```figure
mm-action-tokens
```

## 动手使用(Use It)

`code/main.py`- Não .

- 实现 256 分箱动作词元化与反词元化──
- 勾勒 baseado em DCT + 量化 FAST 分词器──
- Comparar o número de palavras em cada movimento.
- 打印 RT-2 → OpenVLA → π0 → GR00T 的演进概览──

## 交付成果(Enviá-lo)

本课产 出 `outputs/skill-vla-action-format-picker.md`△ dados dados para o equipamento (→ "operation", "导航"", humanoid")

## 练习(Exercícios)

1. 10 libertude arm mechanical at 30 Hz  control──256 分箱的分散箱词元化每秒输出多少字元?7B VLM 能跟上吗?

2. FAST 词元化将30 步轨迹压缩到约10 词元――如果轨迹包含高频运动 (por exemplo, bater),user会损失什么?

3. A rotação do π0 é de aproximadamente 5 passos para completar o ruído.

4. GR00T's system 1 / 系统 2 拆分对应 Kahneman── propôs um método que poderia ajudar a separar diferentes partes do processo de separação de dois pés.

5. 阅读Open X-Embodiment 第4节关于数据集整理的内容──列出防止领域泄漏的三条整理规则──

## 关键术语(Condimentos-chave)

| 术语 | 常见说法 | 实际含义 |
|------|-----------------|------------------------|
| VLA | “视觉-语言-动作” | 接收图像与指令、输出动作命令的模型 |
| 动作词元化（Action tokenization） | “离散分箱” | 将连续关节目标在每维量化为 256 个分箱，每个对应一个词表 ID |
| FAST 分词器（FAST tokenizer） | “频域动作词元” | DCT + 量化，将 30 步轨迹压缩为约 10 个词元 |
| 联合微调（Co-fine-tune） | “混合网络与机器人数据” | 同时在网络 VQA 数据和机器人示范上训练，以保留通用知识 |
| 流匹配动作头（Flow-matching action head） | “π0 连续输出” | 通过整流流输出 50 步动作序列的小型变换器 |
| 系统 1 / 系统 2（System 1 / System 2） | “双系统控制” | 大型 VLM 慢速规划，小型动作头快速行动；GR00T 模式 |
| Open X-Embodiment | “RT-X 数据集” | 包含 1M 条轨迹的跨机器人数据集，作为训练语料 |

## 延伸阅读(Ler mais)

- [Brohan 等人：RT-2（arXiv:2307.15818）](https://arxiv.org/abs/2307.15818)
- [Kim 等人：OpenVLA（arXiv:2406.09246）](https://arxiv.org/abs/2406.09246)
- [Black 等人：π0（arXiv:2410.24164）](https://arxiv.org/abs/2410.24164)
- [NVIDIA：GR00T N1（arXiv:2503.14734）](https://arxiv.org/abs/2503.14734)
- [Open X-Embodiment 合作组：RT-X（arXiv:2310.08864）](https://arxiv.org/abs/2310.08864)
