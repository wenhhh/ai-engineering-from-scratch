# Chameleon e modelos multimodal de tokens de fusão precoce)

> Até agora, cada VLM tem dividido imagens e textos. Os dados de imagem são provenientes de um programador de imagem, através de um projetor, e são encontrados novamente no LLM. O resultado é que os modelos podem gerar modelos mistos de saída, em um momento de troca de dados e imagens de fusão.

**Type:** Build
**Languages:** Python, TypeScript（标准库，VQ-VAE 分词器 + 交错解码器）
**Prerequisites:** 阶段 12 · 05、阶段 8（生成式 AI，Generative AI）
**Time:** ~180 分钟

## Objectivos de aprendizagem)

- 解释为何共享词表 + 单一损失会改变模型的能力──
- 描述 VQ-VAE 如何将图像分词为兼容变换器下一词元目标的离散序列──
- Dizer que o camelo é um camelo.
- Comparar o método Q-Former do Camelão com o BLIP-2, descreva a sua situação de aplicação.

## 问题(O problema)

Baseado em VLM (LLaVA, BLIP-2, Qwen-VL) vai ver o texto e imagem como diferentes coisas.`embed(text_token)`, imagens passadas`visual_encoder(image) → projector → ... pseudo_tokens` Modelo tem dois modos de entrada, intermediários 

Isso traz três resultados:

1. LLM só pode receber imagens, não pode exportar imagens.
2. 混合模态文档 (ex.: 文章中交替出现的段落和图像) é difícil de processar, é necessário que o modelo seja extra-desenvolvido para a entrada de vários modelos, ou seja, gerado várias vezes.
3. Distribuição não correspondente: → → → → → → → → → → → → → → → → → → → → → → → → → → → → → → → → → → → → → → → → → → → → → → → → → → → → → → → → → → → → → → → → → → → → → → → → → → → → → → → → → → → → → → → → → → → → → → → → → → → → → → → → → → → → → → → → → → → → → → → → → → → → → → → → → → → → → → → → → → → → → → → → → → → → → → → → → → → → → → → → → → → → → → → → → → → → → → → → → → → → → → → → → → → → → → → → → → → → → → → → → → → → → → → → → → → → → → → → → → → → → → → → → → → → → → → → → → → → → → → → → → → → → → → → → → → → → → → → → → → → → → → → → → → → → → → → → → → → → → → → → → → → → → → → → → → → → → → → → → → → → → → → → → → → → → → → → → → → → → → → → → → → → → → → → → → → → → → → → → → → → → → → → → → → → → → → → → → → → → → → → → → → → → → → → → → → → → → → → → → → → → → → → → → → → → → → → → → → → → → → → → → → → → → → → → → → → → → → → → → → → → → → → → → → → → → → → → → → → → → → → → → → → → → → → → → → → → → → → → → → → → → → → → → → → → → → → → → → → → → → → → → → → → → → → → → → → → → → → → → → → → →

Camelão  rejeitou esta premissa: imagem é um conjunto de palavras em conjunto.

## 概念(O conceito)

### 作为图像分词器的 VQ-VAE(VQ-VAE como tokenizador de imagem)

分词器是向量量化变分自编码器(Vector-quantized variational autoencoder)

- 编码器:CNN + ViT,将图像映射为空间特征图,例如 32x32 个 256 维特征──
- 码本(Codebook): contém K 个向量的可学习词表(Chameleon 使用 8192), igual para 256 维──
- 量化(Quantização): para cada característica espacial, em L2 距离查找最近码本条目, usando inteiros índices para substituir características continuas。
- 解码器:将量化特征转换回像素的CNN.

訓練采用 VAE 重建损失 + 承诺损失(Compromiso perda) + 码本损失──码本索引构成图像的离散字母表──

Em chameleão, um único gráfico de imagens varia para 32*32 = 1024 palavras, tirando-se de um tamanho pequeno para 8192 palavras.

### 共享词表(O vocabulário compartilhado)

Chameleon 词表结合文本词元、图像词元和模态分隔符── cada palavra tem um único ID──输入嵌层将每个 ID 映射到 D 维隐藏向量;输出投影将隐藏向量映射回词表的未归化分数(Logits)──Softmax 选择下一词元,不论模态──

É muito importante:`<image>`Com`</image>`标签包围图像词元序列──生成时,如果模型输出 `<image>`, Download Software já sabe então 1024 个词元是VQ 索引,应发到解码器 染像素──

### 混合模态生成(Geração de modalidade mista)

推理就是共享词表中的下一词元预测──提示词示例:画一只猫并描述它──Chameleon 输出:

```
<image> 4821 1029 2891 ...（1024 个图像词元）</image>
猫是橘色的，坐在窗台上……
```

模型自选择序列:可能先图像后文本、先文本后图像,或交错输出── usar o mesmo decodificador e a mesma perda──

Em comparação, o adaptador VLM só pode gerar texto.

### 训练稳定性:QK-Norm、随机失活、LayerNorm 顺序(Estabilidade de treinamento  QK-Norm, desistência, LayerNorm ordenamento)

O estudo de Chameleon descreve três técnicas:

- QK-Norm: 在注意力内部、点积之前,对查询和键投影应用层归归化 (QK-Norm) 防止深层未归归化分幅度爆炸──2024年后多个大型模型使用它──
- 随时失活位置──每次残差相加后都应用随时失活, não apenas atenção e MLP 后──图像词元梯度可能占主导,需要更强正则化──
- LayerNorm 顺序──残差分支采用标准的 Pre-LN,并在最后一块的跳跃连接上额外增加 LN,稳定最终层梯度流──

 sem estas habilidades,34B 参数 Chameleon 训练曾在多检查点发散;加入后才收── treinamento programa e estrutura também são partes importantes da contribuição──

### 分词器重建上限 ((o teto de reconstrução do tokenizer)

VQ-VAE é um problema. 8192 条目、每张 512x512 图像 1024 词元时,重建峰值信噪比 (PSNR) limite superior é de 26-28 dB.

分词器是瓶──更好的分词器(MAGVIT-v2、IBQ、SBER-MoVQGAN) aumentar a limite superior。Emu3(第 12.12 课) Apenas através de melhor分词器, alcançar a produção de qualidade SDXL。

### Camelão vs BLIP-2 / LLaVA

Camelão ((早期融合,共享词表):
- Uma perda, um desmantelador.
- Produção de produtos de qualidade
- O que é que se passa?
- 成本高: Força de desenho de imagens em cada um dos seus módulos.

BLIP-2 / LLaVA(晚期融合,独立双塔):
- 输入视觉, apenas输出文本.
- 复用预训练 LLM。
- Não é possível entender o que é preciso.
- 成本低:单次前向传播──

按任务选择──需要图像生成时,选择Chameleon 家族;只需理解时,适配器 VLM 更简单,也复用更多预训计算──

### Fuyu e AnyGPT

Fuyu(Adept,2023) é um método relacionado: completamente saltar o código de vídeo independente, colocar o bloco de imagem original como um bloco de palavras, através do LLM 输入投影送入, não usar分词器──比 马里昂 简单, mas perdeu a capacidade de expressão de expressão comum──

AnyGPT(Zhan 等人,2024) vai ampliar o Camelão para quatro modalidades: texto, imagem, voz, música, cada modalidade de uso do mesmo VQ-VAE 技巧,

```figure
vq-codebook
```

## 实际应用(Use It)

`code/main.py`构建玩具端到端早期融合模型:

- 微型 VQ-VAE 式量化器,将 8x8 图像块映射为码本索引(K=16)。
- 共享词表:文本 ID 0..31 + 图像 ID 32..47 + 分隔符 48、49。
- 玩具自归解码器 (二元组表), em síntese descrição + 图像词元序列上训练──
- 采样循环,根据提示词交替输出文本与图像词元──

O código está pronto para manter o câmbio muito pequeno, para que você possa rastrear o sinal de um grupo.

## 交付成果(Enviá-lo)

本课交付 `outputs/skill-tokenizer-vs-adapter-picker.md`◊ dado determinado produto especificações ((só entender, ou entender + 生成) 、 necessária qualidade de imagem e orçamento de custos, ele escolheu entre família Chameleon                                                                                                                                                                                                                                          

## 练习(Exercícios)

1. Camelão utiliza K=8192 个码本条目,每张 512x512 图像 1024 词元──estimation relative to 24 bits RGB 图像的压缩率──有损吗?损失多少?

2. 4K 图像(3840x2160) Em mesma densidade VQ-VAE 密度 produzir quantas imagens 词元?

3. Usar Python puro  implementar QK-Norma 给定 64 维查询和键, mostrar LayerNorm 前后的点积──为什么深层幅度控制很重要?

4. 阅读Chameleon 第 2.3 节 练习稳定性内容――描述论文 没有QK-Norm 时观察到的具体失败模式――范数爆炸的特征是什么?

5. 扩展玩具解码器, baseada em puro texto de sugestões palavras gerar mixed模态回答──在训练数据 60% 先文本、40% 先图像的分布下,测量模型选择先图像与先文本的频率──

## 关键术语(Condimentos-chave)

| 术语（Term） | 常见说法 | 准确含义 |
|------|-----------------|------------------------|
| 早期融合（Early fusion） | “统一词元” | 从第一步起，图像转换为与变换器共享词表的离散词元 |
| VQ-VAE | “图像分词器” | CNN + ViT + 码本，将图像映射为变换器可以预测的整数索引 |
| 共享词表（Shared vocabulary） | “一本词典” | 覆盖文本 + 图像 + 模态分隔符的统一词元 ID 空间 |
| QK-Norm | “注意力稳定器” | 在查询和键点积前应用 LayerNorm，防止范数爆炸 |
| 混合模态生成（Mixed-modality generation） | “文本 + 图像输出” | 在一次过程中自主生成交错文本和图像词元的推理 |
| 码本大小（Codebook size） | “K 个条目” | VQ-VAE 可量化到的离散向量数量，权衡压缩与保真度 |
| 分词器上限（Tokenizer ceiling） | “重建极限” | 解码 VQ 词元能达到的最佳 PSNR，限制模型图像质量 |

## 延伸阅读(Ler mais)

- [Chameleon 团队：《Chameleon：混合模态早期融合基础模型（Mixed-Modal Early-Fusion Foundation Models）》（arXiv:2405.09818）](https://arxiv.org/abs/2405.09818)
- [Aghajanyan 等人：CM3（arXiv:2201.07520）](https://arxiv.org/abs/2201.07520)
- [Yu 等人：CM3Leon（arXiv:2309.02591）](https://arxiv.org/abs/2309.02591)
- [Zhan 等人：AnyGPT（arXiv:2402.12226）](https://arxiv.org/abs/2402.12226)
- [Adept：Fuyu-8B 博客（adept.ai）](https://www.adept.ai/blog/fuyu-8b)
