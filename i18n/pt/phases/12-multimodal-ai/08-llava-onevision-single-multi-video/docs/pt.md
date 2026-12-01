# LLaVA-OneVision: um modelo de tratamento de um único quadro, um único vídeo em um modelo)

> LLaVA-OneVision (Li 等人, 2024 ao mês de agosto) antes de abrir, VLM mundo tem uma gama independente: processar modelos de imagens únicas LLaVA-1.5, Mantis、VILA etc., bem como modelos de vídeo Video-LLaVA、Video-LLaMA etc. Cada modelo vence em sua própria base, mas não consegue vencer em outros cenários. LLaVA-OneVision 主张, através de um programa de treinamento (Curriculum), permite que um modelo liderar em três cenários; a migração de tarefas emergentes, incluindo a migração de imagens únicas para vídeos, até mesmo a migração de imagens para gráficos únicos, melhor do que o resumo de modelos especializados.

**Type:** Build
**Languages:** Python, TypeScript（标准库，词元预算求解器 + 课程规划器）
**Prerequisites:** 阶段 12 · 05（LLaVA）、阶段 12 · 06（任意分辨率）
**Time:** ~180 分钟

## Objectivos de aprendizagem)

- design                                                                                                                                                                                                                                                              
- An排 单图向视频迁移技能的训练课程,避免灾难性遗忘 (em inglês: catastrophic forgetting)
- Explicar, no programa de instrução, por que o modelo unificado de parâmetros semelhantes é melhor do que o modelo especial.
- Exposição de LLaVA-OneVision  relatório de três surgências:多摄像头推理、标记集提示(Set-of-mark prompting)、iPhone 截图智能体──

## 问题(O problema)

单图、多图和视频分别提出不同要求对模型的不同要求──

单图需要高分辨率词元 (AnyRes,约2880个视觉词元), para identificar OCR 和细节──

O quadro requer várias imagens de resolução média (cerca de 576 palavras por dia), para que a ideia possa ser colocada no texto seguinte.

视频需要许多低分辨率(池化后每约196 词元),以捕捉时间动态──每样本预算:8-32 ,每 196 词元,总计1600-6200 词元──

Quando se exercita um modelo independente, pode-se escolher um orçamento.

OneVision 之前,默认答案是训练一个场景,忽略其他场景──视频-LLaVA 通过额外训练阶段为图像模型补充视频能力──LLaVA-Next 通过分块加入多图支持──没有哪个能妥善处理全部三种场景──

## 概念(O conceito)

### OneVision 词元预算(O orçamento de tokens OneVision)

LLaVA-OneVision não fixa um número de palavras precisas, mas equilibra o maior número de palavras visuais de cada amostra, fazendo com que três cenários se encontrem na mesma área entre cerca de 6.000 a 9.000 palavras e sejam distribuídos de acordo com a cena:

- 单图:AnyRes-Max-9(máximo 9 个块加 1 个基础视图), cada 384x384 视图经 SigLIP SO400M 产生 729 个词元──上限:729 * (1 + 9) = 7290 个词元──
- 多图: 每张图像分辨率为 384(不分块),不池化,729 词元──最多 12 张图像 → 8748 词元──
- 视频: maximum 32 , resolução 384, adoção 2x2 双线性池化 → 每 196 词元──总计:32 * 196 = 6272 词元──

Esta distribuição manterá o maior volume total na mesma escala, evitando uma situação dominada por um cenário ou gradiente.`code/main.py`规划器 utiliza um orçamento escolar menor de 4096 para demonstrar o mesmo equilíbrio lógico.

### 三阶段课程 (O currículo em três etapas)

LLaVA-OneVision 分三阶段训练:

1. 单图监督微调(SFT,SI 阶段) ⋅ Todos os dados são单图加文本, em alta resolução AnyRes 输入上训练,教授感知、OCR 和细粒度理解──使用LLaVA-NeXT 数据及 OneVision 专用单图数据──
2. OneVision SFT(OV 阶段) ――混合单图 + 多图 + 视频(均采样), de acordo com o treinamento de orçamento, igreja modelo de tratamento de diferentes formatos de loteamento.
3. 任务迁移 (Task transfer,TT 阶段) ;; continua a utilizar o conjunto de tarefas-alvo, normalmente dependendo do produto e do seu peso em relação a um gráfico ou vídeo.

O que é importante é que o programa seja bem organizado.

### Por que o currículo funciona?

单图训练建立感觉基础――图像块词元携带细粒度视觉特征,LLM 学习将其与文本整合――多图和视频引入结构挑战,例如哪张图是哪张、什么先发生;没有扎实感觉基础,这些很难学会――

Se todos os cenários se juntarem a partir de zero, o modelo ficará em falta de adaptação no sentido, mas a compreensão visual é muito baixa.

O programa permite que o modelo obtenha a capacidade de percepção primeiro na fase SI, e, em seguida, a capacidade de combinação com o tempo na fase OV, mantendo ambos.

### 跨场景涌现技能 (habilidades emergentes em cenários cruzados)

LLaVA-OneVision 论文报告三项涌现能力:

1. O modelo ainda pode ser integrado correctamente em diferentes aspectos.
2. 标记集提示──用户使用编号标记图中对象,模型推理标记3 相对标记7 正在做什么──训练中既没有标记也没有标记,而是通过空间依据关联与多图引用的组合学会──
3. iPhone 截图智能体── usuário fornece iPhone 屏幕截图,要求规划下一次点击── modelo treinado sobre UI 截图、 usuário trabalho流视频和多图前后对照, portanto, generalizado para uso do corpo inteligente──

Estas não são tarefas treinadas diretamente, mas surgem da estrutura composta do curso.

### 视觉词元池化(Juntação de tokens visuais)

词元预算要求池化. OneVision 在二维图像块网格上使用双线性插值. Interpolação bilínea.

Cada cenário é um elemento de hiperparâmetro.

### LLaVA-OneVision-1.5

A versão posterior de 2025 LLaVA-OneVision-1.5 ((arXiv 2509.23661) está totalmente aberta em dados de treinamento, peso e código do modelo.

### Com Qwen2.5-VL 对照(Em contraste com Qwen2.5-VL)

Qwen2.5-VL(第 12.09 课)选择不同──它使用M-RoPE 和动态 FPS,取代固定池化──预算随输入扩展:1 分钟视频比 5 秒视频使用更多词元──LLaVA-OneVision 固定预算,调整池化──两者都有效,在可配置性和可预测性之间作出不同权衡──

```figure
l5-onevision-budget
```

## 实际应用(Use It)

`code/main.py`Para um plano de programação e orçamento de VLM, "OneVision" é um programa de programação e orçamento.

- Para cada cenário, distribuição de resolução, fator e número de elementos.
- Chequear cada cenário pode ser colocado no orçamento comum.
- 報告预期词元数、LLM 浮点运算量(FLOPs), bem como quais são os casos em que os termos são insuficientes。
- 打印逐阶段训练调度──

Usá-lo para planejar a OneVision 微调, ou verificar se o custo de cada pedido da VLM 部署 é razoável.

## 交付成果(Enviá-lo)

本课交付 `outputs/skill-onevision-budget-planner.md` Dado o objetivo de distribuição de tarefas e orçamento de cada amostra, ele produz qualquer elemento, de forma gradual, o número de vídeos e o peso de cada fase do curso.

## 练习(Exercícios)

1. 产品支持 80% 单图、10% 多图(2-4 张图像) 、10% 视频(8-16 ) ・・・ design词元预算──不做重度多图处理节省所出的额外预算,应放在哪里?

2. 阅读 LLaVA-OneVision 第 4.3 节(涌现能力) ⋅ propõe um curso possivelmente desencadeado, mas o artigo não relata o quarto item emergência habilidades ⋅

3. 交换课程顺序:先多图,再单图,最后视频──预测哪些基准会下降,以及原因──

4. O estudo de estudo de vídeo base de treinamento por amostra usa apenas 8 . Pode-se generalizar para 30 segundos de vídeo de tempo de avaliação?

5. Para que o número de imagens seja reduzido em dois quadros, é necessário que o número de imagens seja reduzido em dois quadros.

## 关键术语(Condimentos-chave)

| 术语（Term） | 常见说法 | 准确含义 |
|------|-----------------|------------------------|
| OneVision 场景（OneVision scenario） | “单图、多图或视频” | 统一 VLM 处理的三种输入形状之一；跨场景保持预算平衡 |
| 词元预算（Token budget） | “每样本多少词元” | LLM 在每个训练/推理样本中看到的视觉词元总数，LLaVA-OneVision 中上限约为 6k 到 9k |
| 课程（Curriculum） | “训练顺序” | 为涌现迁移而选择的阶段顺序：单图 → 多图 → 视频 |
| 双线性池化（Bilinear pooling） | “缩减词元” | 对二维图像块网格应用双线性插值，在保留局部性的同时减少词元数 |
| 涌现技能（Emergent skill） | “没训练过，仍能做到” | 由于课程组合而在推理时出现、没有匹配训练数据的能力 |
| AnyRes-k | “k 图块设置” | k 个固定分辨率子图块加一张缩略图，典型 $k \in \lbrace 4, 9 \rbrace$ |
| 任务迁移（Task transfer） | “跨场景泛化” | 通过共享骨干网络，将单图学到的技能应用于视频，反之亦然 |

## 延伸阅读(Ler mais)

- [Li 等人：LLaVA-OneVision（arXiv:2408.03326）](https://arxiv.org/abs/2408.03326)
- [LLaVA-OneVision-1.5：完全开放框架（Fully Open Framework）（arXiv:2509.23661）](https://arxiv.org/abs/2509.23661)
- [Lin 等人：Video-LLaVA（arXiv:2311.10122）](https://arxiv.org/abs/2311.10122)
- [Lin 等人：VILA（arXiv:2312.07533）](https://arxiv.org/abs/2312.07533)
- [Wang 等人：Qwen2-VL（arXiv:2409.12191）](https://arxiv.org/abs/2409.12191)
