# Show-o 与离散扩散统一模型 (Módelos Unificados de Show-o e Discreto-Difusão)

> Transfusão 混合连续与离散表示──Show-o(Xie 等人,2024 年 8 月)走另一条路:文本词元采用因果下一词元预测,图像词元采用 MaskGIT 式掩码离散散散散散散散散 (mascarada difusão discreta)── ambas estão localizadas dentro do mesmo câmbio, usando mistura de atenção掩码── Resultando em uma rede de base、 cada modelo um分词器、 uma forma de perda(will expand the following word元 for hiding) 统一 VQA、文图、图像补充混合模生成──本课和理 Show-o design, explica por que o cache de separação pode ser em simultâneo、少步生成图像,并与融合、E3 对照──

**Type:** Learn
**Languages:** Python, TypeScript（标准库，掩码离散扩散采样器）
**Prerequisites:** 阶段 12 · 13（Transfusion）
**Time:** ~120 分钟

## Objectivos de aprendizagem)

- 解释掩码离散扩散:均遮蔽词元,再要求变换器恢复它们的调度──
- Desde velocidade e qualidade comparado e seguido imagens de resolução (Show-o、MaskGIT) e auto-regresso imagens de resolução (Chameleon、Emu3)
- Explicar Show-o usando o mesmo checkpoint processar quatro tarefas: texto gerar, VQA, text life图, T2I, imagem de correção.
- 选择掩码调度 (余弦、线性、截断), raciocinificar o seu impacto sobre a qualidade do modelo.

## 问题(O problema)

Transfusão 双损失训练有效,但动态更难处理: continuous spread loss与离散 NTP 损失的数值尺度不同──平衡损失权重需要超参数搜索──架构有效,却复杂──

A resposta do show-o é manter dois modos de separação como o camaleão, mas usar o escondido separado para expandir e gerar imagens, e não a geração em ordem. O objetivo do treinamento é tornar-se um único escondido.

## 概念(O conceito)

### Masquerada difusão discreta, MasqueGIT)

Chang 等人(2022) Original MaskGIT 技巧很简洁──从完全遮蔽的图像开始,每个词元都是特殊的`<MASK>`ID── por passo e passo, todos os termos de cobertura, manter a máxima de confiança, restante re-cobertura── cerca de 8-16 vezesdepois, todos os termos são preenchidos── por passo e passo, o número de casos de cobertura precisa ser ajustado, o efeito de regulação do resto é bom──

訓練简单: de [0, 1] 均采样遮蔽比例, aplicada à imagem VQ 词元上, training变换器恢复被遮蔽部分──这是BERT对文本所做的事,扩展到图像生成──

### Show-o: um transformador, máscara híbrida)

Show-o vai colocar MaskGIT 放入因果语言模型变换器──注意力掩码为:

- 文本词元:因果,标准 LLM 方式──
- 图像词元: em sua área de imagem, deixe os outros termos de imagem serem vistos durante a previsão.
- 文本与图像之间:文本关注前置图像,图像关注前置文本──

訓練交替進行:
1. 文本序列上的标准 NTP──
2. T2I 样本:文本 → 图像,遮蔽图像词元,采用掩码词元预测损失──
3. VQA 样本:图像 → 文本,遮蔽文本词元, na verdade é NTP。

统一损失是                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                        `<MASK>`词元上交叉,同时覆盖文本 NTP(只遮蔽最后一个词元) 和图像掩码扩散(随机子集被遮蔽)

### 并行采样(Muestragem paralela)

Mostre-o cerca de 16 passos para gerar uma imagem, em vez de cerca de 1000 passos para regressar a um só termo ou 20 passos para expandir-se.

Comparar:
- Camelão / Emu3: para palavras de regresso, necessitam de N_tokens 次前向传播, प्रति图通常1024-4096 次。
- Transfusão: continuidade, aproximadamente 20 passos, cada passos uma vez completo transformador anterior à divulgação.
- Show-o:掩码离散扩散, aproximadamente 16 步, cada passo uma vez completo变换器前向传播──

Em comparação, Show-o 快到Chameleon, o número de passos é quase próximo da Transfusão, mas o custo por passos é menor.

### 同一检查点中的任务(Tasks em um ponto de controlo)

Show-o 推理支持四项任务,由提示词格式选择:

- 文本生成: standar自归文本输出──
- VQA: entrada de imagens, saída de texto.
- T2I:输入文本,通过掩码离散散散散输出图像──
- 图像修补(Inpainting):输入部分词元被遮蔽的图像,填补缺失部分──

图像修复能力自然来自掩码预测训练──遮蔽 VQ 词元网格 一块区域,输入其余部分及文本提示词,预测被遮蔽词元──

### 掩码调度(Agenda de mascaragem)

Cada passo de desligamento de quantidade de palavras influenciará a qualidade.

```math
\text{mask\_ratio}(t) = \cos\left(\frac{\pi t}{2T}\right) \qquad t = 0, \ldots, T
```

第 0 步全部遮蔽, proporção: 1.0;第 $T$步无任何遮蔽──余弦将分布质量集中在预测最有信息量的中比例──线性调度也有效,但更快进入平台期──

### - O2

Show-o2(2025 年后续版本,arXiv 2506.15564)扩展 Show-o:更大 LLM 基座、更好分词器、改进掩码调度──架构模式相同──

### Show-o's posição ((onde o Show-o está sentado)

As seguintes categorias de 2026:

- 离散词元 + NTP:Chameleon、Emu3──简单,但推理慢──
- 离散词元 + 掩码扩散:Show-o、MaskGIT、LlamaGen、Muse。并行采样, ainda está sofrendo por
- 连续 + 扩散:Transfusão, MMDiT, DiT, 质量最高, training更复杂, 训练更复杂, 训练更复杂, 训练更复杂, 训练更复杂, 训练更复杂, 连续, 扩散, 连续, 扩散, 连续, 扩散: Transfusão, MMDiT, 转变, 转变, 转变, 转变, 转变, 转变, 转变, 转变, 转变, 转变, 转变, 转变, 转变, 转变, 转变, 转变, 转变, 转变, 转变, 转变, 转变, 转变, 转变, 转变, 转变, 转变, 转变, 转变, 转变, 转变, 转变, 转变, 转变, 转变, 转变, 转变, 转变, 转变, 转变, 转变, 转变, 转变, 转变, 转变, 转变, 转变, 转变, 转变, 转变, 转变, 转变, 转变, 转变, 转变, 转变, 转变, 转变, 转变, 转变, 转变
- VLM 中的连续表示 + 流匹配:JanusFlow、InternVL-U──最新路线──

按任务选择:需要一个开放模型以合理速度完成T2I + 修复 + VQA,选 Show-o;质量至上且能承担双损失连接复杂度,选转化――

```figure
masked-diffusion-unmask
```

## 实际应用(Use It)

`code/main.py`模拟 Show-o 采样:

- Uma rede de brinquedos contendo 16 palavras VQ.
- Uma simulação de um mudador de dados, segundo o que foi dito em seu artigo.
- 按余弦调度执行 8 步并行掩码采样──
- 打印中间状态 (), e最终词元 (), e

Operá-lo, observar como o escuro desaparece.

## 交付成果(Enviá-lo)

本课交付 `outputs/skill-unified-gen-model-picker.md`△ fornecer necessidades de simultaneidade para entender △ VQA、 descrição) com produção △ T2I、 modificação), △ exigição de livre peso de produtos, △ Show-o família、 Transfusão/MMDiT família、 Emú3 / Camelão família entre escolha, e fornecer peso específico △

## 练习(Exercícios)

1. O que é que se passa quando o escuro se desvanece?

2. 掩码扩散天然支持修补―― propõe um uso real ou falso do produto, fazendo Show-o 修补比专用模型更有优势――

3. 余弦与线性调度: rastrear T=8 时每步未遮蔽词元数── qual é o melhor equilíbrio?

4. 一张 512x512 Show-o 图像包含 1024 词元──词表 $K=16384$时, modelo de saída $1024 \cdot \log_2(16384) = 14{,}336$位数据(cerca de 1,75 KiB) ――Difusão estável 输出 512*512*24 = 6,291,456 位原始像素(cerca de 768 KiB)。 taxa de compressão é quanto, trocando para qual qualidade?

5. 阅读 LlamaGen(arXiv:2406.06525) ―― O que é diferente do método de esconde-o?

## 关键术语(Condimentos-chave)

| 术语（Term） | 常见说法 | 准确含义 |
|------|-----------------|------------------------|
| 掩码离散扩散（Masked discrete diffusion） | “MaskGIT 风格” | 训练时预测被遮蔽词元，推理时迭代解除最有置信度预测的遮蔽 |
| 余弦调度（Cosine schedule） | “解除遮蔽调度” | 遮蔽比例随推理步骤衰减，将置信度增长集中在中间范围 |
| 并行解码（Parallel decoding） | “一次所有词元” | 每步用一次前向传播预测整个被遮蔽词元序列，再确定 top-K |
| 混合注意力（Hybrid attention） | “因果 + 双向” | 文本词元之间因果、图像区域内部双向的掩码 |
| 图像修补（Inpainting） | “填补生成” | 以部分词元被遮蔽的图像为条件，预测缺失词元，天然来自训练目标 |
| 确定速率（Commitment rate） | “每步 top-K” | 每次迭代声明为“完成”的词元数量，控制推理成本与质量权衡 |

## 延伸阅读(Ler mais)

- [Xie 等人：Show-o（arXiv:2408.12528）](https://arxiv.org/abs/2408.12528)
- [Show-o2（arXiv:2506.15564）](https://arxiv.org/abs/2506.15564)
- [Chang 等人：MaskGIT（arXiv:2202.04200）](https://arxiv.org/abs/2202.04200)
- [Sun 等人：LlamaGen（arXiv:2406.06525）](https://arxiv.org/abs/2406.06525)
- [Chang 等人：Muse（arXiv:2301.00704）](https://arxiv.org/abs/2301.00704)
