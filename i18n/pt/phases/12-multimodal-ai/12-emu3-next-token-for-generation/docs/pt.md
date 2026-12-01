# Emu3: para imagens e vídeos gerados (Emu3: Próxima previsão para geração de imagens e vídeos)

> Em seu livro "Emu3(Wang 等人,2024 ano 9 月) é o resultado de 2024 da disseminação e da discussão de auto-regressão. Em seu livro "Emu3(Wang 等人,2024 ano 9 月) é um resultado de 2024: um único Llama 式仅解码器变换器,在统一文本+VQ 图像词元+三维 VQ 视频词表上,仅使用下一词元预测 (previsão de eventos próximos) O objetivo é treinar, a geração de imagens supera o SDXL, o sentido de LLaVA-1.6── sem CLIP 损失, sem disseminação.

**Type:** Learn
**Languages:** Python, TypeScript（标准库，3D视频分词器数学 + 自回归采样器框架）
**Prerequisites:** 阶段 12 · 11（Chameleon）
**Time:** ~120 分钟

## Objectivos de aprendizagem)

- 解释为什么Emu3的单损失下一词元目标有效, embora por muito tempo as pessoas considerem que a qualidade da imagem deve depender da expansão.
- 描述三维视频分词器:时空 VQ码本是什么样子,为什么图像块跨越时间──
- A partir do treinamento, a quantidade de cálculo, a estimativa de custos, a quantidade de quantidade superior comparada com a Emu3 e a Diffusão Estabilizada XL.
- Dizer que o mesmo Emu3 模型的三个角色:Emu3-Gen(图像生成)、Emu3-Chat(感知)、Emu3-Stage2(视频生成)。

## 问题(O problema)

Até 2024, a tradição de opinião ainda acredita que a geração de imagens precisa ser difundida.

Emu3 正面挑战这个论文──其主张是: Better视觉分词器 + 足够规模 + 下一词元损失 = 超越扩散的图像生成,而且同样模型还能感知──

发表时,这个判断有争议――两年后,开放源码统一一生成家族 (Emu3、Show-o、Janus-Pro、Transfusion) tornou-se um caminho de estudo padrão; o modelo de produção da vanguarda parecia também adotar algum tipo de variação―).

## 概念(O conceito)

### Emu3 分词器(O tokenizer Emu3)

关键是视觉分词器──Emu3 训练定制 IBQ 类分词器(逆瓶量化器,Inverse Bottleneck Quantizer, pertence ao SBER-MoVQGAN 家族), cada palavra vai diminuir a resolução 8x8──512×512 图像变成64x64 = 4096 词元,码本大小为 32768──

Este é maior em duas dimensões: o número de palavras alcança 4 vezes, a escala de código também alcança 4 vezes. O volume extra é substituído por um volume de reconstrução mais elevado. O indicador chave é a reconstrução do PSNR, atingindo 30,5 dB, com uma difusão estável.

视频方面,三维 VQ 分词器将将一个时空图像块(4  x 8 x 8 像素)编码为一个整数──4s、8 FPS 片段有 32 ;256x256、空间缩减 8 倍、时间缩减 4 倍时,词元数为 (256/8) * (256/8) * (32/4) = 32 * 32 * 8 = 8,192──

A contribuição do Emu3 está em que treinamos muito bem o seu modo de expressão.

### 单损失训练 (formação com perda única)

Emu3 utiliza um objetivo: em transexual palavras-algo, duas dimensões imagem-algo, três dimensões vídeo palavras-algo, três dimensões vídeo palavras-algo, três dimensões, três dimensões, três dimensões, três dimensões, três dimensões, três dimensões, três dimensões, três dimensões, três dimensões, três dimensões, três dimensões, três dimensões, três dimensões, três dimensões, três dimensões, três dimensões, três dimensões, três dimensões, três dimensões, três dimensões, três dimensões, três dimensões, três dimensões, três dimensões, três dimensões, três dimensões, três dimensões, três dimensões, três dimensões, três dimensões, três dimensões, três dimensões, três dimensões, três dimensões, três dimensões, três dimensões, três dimensões, três dimensões, três dimensões, três dimensões, três dimensões, três dimensões, três dimensões, três dimensões, três dimensões, três dimensões, três dimensões, três dimensões, três dimensões, três dimensões, três dimensões, três dimensões, três dimensões, três dimensões, três dimensões, três dimensões, três dimensões, três dimensões, três dimensões, três dimensões, ou três dimensões, ou três dimensões, ou três dimensões, ou três dimensões, ou três dimensões, ou três dimensões, ou três dimensões, ou três dimensões, ou três dimensões, ou três dimensões, ou mais mais mais, ou mais, ou mais mais mais, ou menos, ou menos, ou menos, ou menos, ou menos, ou menos, ou menos, ou menos, ou menos, ou menos, ou menos, ou menos, ou menos, ou menos, ou menos, ou menos, ou menos, ou menos, ou menos, ou menos, ou menos, ou menos, ou menos, ou menos, ou menos, ou menos, ou menos, ou menos, ou menos, ou menos, ou menos, ou menos, ou menos, ou menos, ou menos, ou menos, ou menos, ou menos, ou menos, ou menos, ou menos, ou menos, ou menos, ou menos, ou menos, ou menos, ou menos, ou menos, ou menos, ou menos, ou menos, ou menos, ou menos, ou menos, ou menos,

訓練混合以下数据:
- Imagem gerada:`<text caption> <image> image_tokens </image>`
- 图像感知:`<image> image_tokens </image> <question> text_tokens`
- 视频生成:`<text caption> <video> video_tokens </video>`
- 视频感知: similar──
- 纯文本:标准下一词元预测(NTP)。

模型 from data distribution 學習何時出口图像词元、何時出口文本词元──在 `<image>`Logo após a criação da imagem, a capacidade de produção é gerada.

### 无分类器引导与温度 (Guia e temperatura sem classificador)

推理时使用无分类器引导(CFG), auto-regreso图像生成会好很多──Emu3 采用它:生成两次,一次使用完整描述,一次使用空描述,再通过引导权重混合未归化分数(Logits,典型 3.0-7.0)──这是扩散使用相同的CFG技巧,被借用到自归场景──

Temperatura) É importante: muito alta para produzir falsas sombras, muito baixa para causar um desabamento.

### 三个角色,一个模型(Três papéis, um modelo)

Emu3  fornece três funções diferentes API, mas o nível inferior é um conjunto de peso:

- Emu3-Gen: gerar imagens, fazer entrada em texto, fazer saída de imagens.
- Emu3-Chat:VQA 和描述,输入图像词元,输出文本──
- Emu3-Etape 2: Vídeo gerado com Vídeo VQA,输入文本或视频,输出文本或视频──

Não há tarefas específicas, apenas um tipo de teste diferente.

### 基准(Bensmarks)

根据 Emu3 论文(2024 年 9 月):

- 图像生成:MJHQ-30K FID 超越 SDXL(5.4对5.6),GenEval 总体(0.54对0.55,统计上持平),Deep-Eval 综合指标相当──
- 图像感知:在 VQAv2(75.1对 81.8) e MMMU(31.6对 35.1) 上落后于 LLaVA-1.6,但在 SEED-Bench、OCRBench 和 ChartQA 上胜出──
- 视频生成:4 秒片段在 FVD 上可与 Sora 时期公开测试的模型竞争──

Estes números não são os principais, em diferentes projectos, todos têm seus resultados; mas a previsão é a base de todas as necessidades, e em todos os modelos há uma base de defesa.

### 计算成本 (Costos de cálculo)

Emu3 é um modelo de 8B 参数. O estudo não divulgou o número total de GPUs; como referência de nível, a Llama-2-7B 预训练 utilizou cerca de 184k A100 GPUs 小时, cerca de 21 GPUs.

推理时,Emu3 Cada图慢于SDXL:4096 个图像词元、30 tok/s, produzir um张 512x512 图像约需要2分钟,而SDXL为2-5秒──推测解码(Speculative decoding)

### 重要性(Por que é importante)

Contribuição profunda do Emu3 em conceito. Se a previsão de baixo termo pode se expandir para a geração de imagens correspondentes à expansão, então um modelo unificado, ou seja, uma perda, uma rede de troncos, um modelo arbitrário, é possível.

Show-o、Janus-Pro 和 InternVL-U 都在延续或挑战这一论点──直到2025年,中国实验室(BAAI、DeepSeek)

```figure
l5-emu3-next-token
```

## 实际应用(Use It)

`code/main.py`Construir dois componentes de brinquedo:

- 2 dimensões e 3 dimensões VQ
- 带无分类器引导、按温度采样自归图像词元采样器──

O CFG                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                           

## 交付成果(Enviá-lo)

本课交付 `outputs/skill-token-gen-cost-analyzer.md` dado a produção de produtos especificados (图像或视频、目标分辨率、质量等级、延迟预算), ele calcula o número de palavras ‧ estimar custos,并选择 Emu3 家族或扩散──

## 练习(Exercícios)

1. Emu3 em 8x8  redução, por张 512x512 图像生成 4096 词元──计算 1024x1024 和 2048x2048 的对应值──推理延迟会如何变?

2. 阅读 Emu3 第 3.3 节的视频分词器内容──描述三维 VQ 图像块形,以及为什么它跨越 4  x 8x8 像素,而不是单──

3. 无分类器引导权重 5.0 e 3.0  Há alguma diferença visual?`code/main.py`Processo matemático.

4. 計算 Emu3(8B) em hipóteses 300B 词元 训练浮点运算量, comparado com Stable Diffusion 3 比较──?

5. Emu3 em FID superior a SDXL, mas VQAv2 não é como VLM especializado.

## 关键术语(Condimentos-chave)

| 术语（Term） | 常见说法 | 准确含义 |
|------|-----------------|------------------------|
| 下一词元预测（Next-token prediction） | “NTP” | 标准自回归损失：给定 token[0..i] 预测 token[i+1]；分词后适用于每种模态 |
| IBQ 分词器（IBQ tokenizer） | “逆瓶颈量化器” | 一类码本更大（32768+）、重建优于 Chameleon 的 VQ-VAE |
| 三维 VQ（3D VQ） | “时空量化器” | 按时间、行、列索引的码本；一个词元覆盖 4 帧 x 8x8 像素 |
| 无分类器引导（Classifier-free guidance） | “CFG” | 用 gamma 权重混合有条件与无条件的未归一化分数，提升推理图像质量 |
| 统一词表（Unified vocabulary） | “共享词元” | 文本 + 图像 + 视频都来自同一整数空间，模型预测接下来任意模态的词元 |
| MJHQ-30K | “图像生成基准” | 包含 30k 提示词的 Midjourney 质量基准，Emu3 在此报告 FID |

## 延伸阅读(Ler mais)

- [Wang 等人：《Emu3：下一词元预测就是全部所需（Next-Token Prediction is All You Need）》（arXiv:2409.18869）](https://arxiv.org/abs/2409.18869)
- [Sun 等人：《Emu：多模态生成式预训练（Generative Pretraining in Multimodality）》（arXiv:2307.05222）](https://arxiv.org/abs/2307.05222)
- [Liu 等人：LWM（arXiv:2402.08268）](https://arxiv.org/abs/2402.08268)
- [Yu 等人：MAGVIT-v2（arXiv:2310.05737）](https://arxiv.org/abs/2310.05737)
- [Tian 等人：VAR（arXiv:2404.02905）](https://arxiv.org/abs/2404.02905)
