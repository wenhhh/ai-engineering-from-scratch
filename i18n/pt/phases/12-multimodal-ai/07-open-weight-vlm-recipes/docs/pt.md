# 开放权重 VLM 方案:真正重要的因素(Recetas de VLM de peso aberto: o que realmente importa)

> 20242026  Open Weight VLM Literature Full of Dispensation Table。 A MM1 da Apple testou 13 conjuntos de codificadores de imagens, conectores e dados misturados; A Molmo de Allen AI prova detalhes da descrição artificial melhor do que o GPT-4V 蒸; Cambrian-1 realiza 20+ tipos de codificadores comparados; Idefics2 明确了五维设计空间; Prismatic VLMs comparados em base controlada 27 tipos de treinamento.

**Type:** Learn + lab
**Languages:** Python, TypeScript（标准库，消融表解析器 + 方案选择器）
**Prerequisites:** 阶段 12 · 05（LLaVA 基线）
**Time:** ~180 分钟

## Objectivos de aprendizagem)

- Explicar VLM 五维设计空间: imagem editora, conector, LLM, data mix, resolução de configuração.
- 阅读 MM1 / Idefics2 / Cambrian-1 消融表,预测哪个调节项影响给定基准──
-  Baseado no orçamento e no conjunto de tarefas de cálculo, para o novo programa de seleção de VLM 编码器、连接器、数据、分辨率) 
- 解释相同词元数下,为什么详细人工描述优于GPT-4V 蒸──

## 问题(O problema)

Já existem centenas de VLMs com peso aberto. A maior parte das diferenças entre os mais avançados e os mais avançados não são estruturais, mas dados, resolução e seleção de codificadores.

2023 Este modelo de ano ((LLaVA-1.5、InstructBLIP、MiniGPT-4) Use description对预训+LLaVA-Instruct-150k──作为基线不错,但MMMU上限约为35%──

O modelo de 2024 (MM1、Idefics2、Molmo、Cambrian-1、Prismatic VLMs) realizou o fim da sua forma de dissipação.

## 概念(O conceito)

### 五维设计空间 ((O espaço de design de cinco eixos)

Idefics2(Laurençon  et al., 2024) listou estas dimensões:

1. 图像编码器(Image encoder) ――CLIP ViT-L/14、SigLIP SO400m/14、DINOv2 ViT-g/14、InternViT-6B── diferentes blocos de imagem do codificador
2. 连接器(Connector) ――MLP(2-4 层)、Q-Former(32 查询 + 交叉注意力)、Perceptor 重采样器(64 查询)、C-Abstractor(卷积 + 双线性池化)。
3. 语言模型 (Language Model) ⋅ Llama-3 8B / 70B、Mistral 7B、Phi-3、Gemma-2、Qwen2.5──LLM ⋅ Llama-3 8B / 70B、Mistral 7B、Phi-3、Gemma-2、Qwen2.5──LLM ⋅Llama-3 8B / 70B
4. 训练数据 (Training data)  description对(CC3M、LAION) 、交错数据 (OBELICS、MMC4)  instrução data (LLaVA-Instruct、ShareGPT4V、PixMo、Cauldron) 
5. A resolução é de um nível de resolução de um nível de resolução de um nível de resolução de um nível de resolução de um nível de resolução de um nível de resolução de um nível de resolução de um nível de resolução de um nível de resolução de um nível de resolução de um nível de resolução de um nível de resolução de um nível de resolução de um nível de resolução de um nível de resolução de um nível de resolução de um nível de resolução de um nível de resolução de um nível de resolução de um nível de resolução de um nível de resolução de um nível de resolução de um nível de resolução de um nível de resolução de um nível de resolução de um nível de resolução de um nível de resolução de um nível de resolução de um nível de resolução de um nível de resolução de um nível de resolução de um nível de resolução de um nível de resolução de um nível de resolução de um nível de resolução de um nível de uma altura de um nível de uma altura de uma altura de uma altura de uma altura de uma altura de uma altura de uma altura de uma altura de uma altura de uma altura de uma altura de uma altura de uma altura de uma altura de uma altura de uma altura de uma altura de uma altura de uma altura de uma altura de uma altura de uma altura de uma altura de uma altura de uma altura de uma altura de uma altura de uma altura de uma altura de uma altura de uma altura de uma altura de uma altura de uma altura de uma altura de uma altura de uma altura de uma altura de uma altura de uma altura de uma altura de uma altura de uma altura de uma altura de uma altura de uma altura de uma altura de uma altura de uma altura de uma altura de uma altura de uma altura de uma altura de uma altura de uma altura de uma altura de uma altura de uma altura de uma altura de uma altura de uma altura de uma altura de uma altura de uma altura de uma altura de uma altura de uma altura de uma altura de uma altura de uma altura de uma altura de uma altura de uma altura de uma altura de uma altura de uma altura de uma altura de uma altura de uma altura de uma altura de uma altura de uma altura de uma altura de uma altura de uma altura de uma altura de uma altura de uma altura de uma altura de uma altura de uma altura de uma altura de uma altura de uma altura de uma altura de uma

Cada produção de VLM é feita em cada dimensão. A maioria das diferenças no número de MMMU são explicadas pela dimensão 1⁄4,5 , e não pela escolha do conector.

### 维度 1:编码器优于连接器(Axis 1: encoder > conector)

MM1 第 3.2 节 表示: 从 CLIP ViT-L/14 换为 SigLIP SO400m/14,MMMU 提升 3+ 个百分点;连接器 从 MLP 换为 Perceiver 重采样器,提升不到 1 个百分点──Idefics2 复现结果:SigLIP > CLIP;相同词元数下,Q-Former ≈ MLP ≈ Perceiver──

Cambrian-1 Cambrian 视觉编码器对决(Cambrian Vision Encoders Match-Up) (Tong 等人,2024) 在视觉中心基准(CV-Bench) 运行了20+ 个编码器──榜首混合了DINOv2 和 SigLIP,CLIP 位居中游,ImageBind 和 ViT-MAE 较低──CLIP ViT-L 与 DINOv2 ViT-g/14 在CV-Bench 上相差约 5-7个百分点──

O codificador padrão do VLM foi o SigLIP 2 SO400m/14, usado para expressão e características densas, às vezes com DINOv2 ViT-g/14 características.

### 维度 2: design de conector diferença não grande ((Axis 2: design de conector é uma lavagem)

MM1、Idefics2、Prismatic 和 MM-Interleaved todos obtiveram a mesma conclusão: número de componentes de visão fixa, a arquitetura do conector quase não afeta os resultados.

O que realmente importa é o número de palavras. Mais palavras de visão.

Q-Former comparado com MLP é um problema de custo, e não de qualidade: independentemente de como a resolução de imagem, Q-Former vai limitar o valor para 32-64; MLP 输出全部图像块词元――高分辨率输入下, Q-Former 省 LLM 上下文;低分辨率下,差异可视为噪音――

### 维度 3:LLM 规模决定上限(Axis 3: tamanho do LLM fixa o limite)

Em cada artigo de VLM, vai LLM de 7B 倍倍至13B, tudo está firmemente trazendo MMMU 2-4 个百分点提升──到70B 时, a maioria dos基准 tendem a和──VLM 多模态推理的上限就是 LLM 文本推理的上限; visual编码器只能提供信息,不能替代它推理──

É por isso que o Qwen2.5-VL-72B e o Claude Opus 4.7 em MMMU-Pro e ScreenSpot-Pro apresentaram uma grande quantidade de recursos.

### 维度 4: dados,详细人工描述优于蒸(Axis 4: dados  detalhes de legendas humanas sobre a destilação)

Molmo + PixMo(Deitke 等人,2024) é um dos resultados de 2024 que todos devem ler. Allen AI 让人工标注者使用 1-3 分钟的密集语音描述图像,再转换为文本,得到 712K 张带密集描述的图像──训练数据完全不使用GPT-4V 蒸──

Molmo-72B em todos os 11 pilares venceu Llama-3.2-90B-Vision. A diferença é a qualidade da descrição, e não a estrutura.

ShareGPT4V(Chen 等人,2023)和 Cauldron(Idefics2) também segue este pensamento,混合人工与GPT-4V 描述──趋势明确:面向 2026年前沿,描述密度 > 描述数量 > 蒸便利性──

### 维度 5:分辨率及其调度(Axis 5: resolução e seu cronograma)

Idefics2 消融结果:384 -> 448 提升 1-2 个百分点;通过图像分分分 ((AnyRes) de 448 -> 980, na OCR 基准再提升 3-5 个百分点── training fixed resolution 定分辨率 在中等准确率处进入平台期; gradualmente aumentar a resolução(de 224 开始,以 448 或原生分辨率结束) treinamento mais rápido, desempenho final mais alto──

Cambrian-1 pesquisou o peso da resolução e das palavras: sob quantidade fixa de cálculo, pode-se escolher mais palavras de resolução mais baixa, ou menos palavras de resolução mais alta.

2026 ano Programa de produção: fase 1 em treinamento de resolução fixa de 384; fase 2 em missões de OCR com resolução de 1280 movimentos.

### Prismático 受控比较 (A comparação controlada prismática)

Os VLMs prismáticos ((Karamcheti 等人,2024) controlam todas as dimensões.

- Cada imagem de um número de palavras explica cerca de 60% da diferença.
- 编码器选择解释 编码器选择解释 编码器选择解释 编码器选择解释 编码器选择解释 编码器选择解释 编码器选择解释 编码器选择解释 编码器选择解释 编码器选择解释 编码器选择解释 编码器选择解释 编码器选择解释 编码器选择解释 编码器选择解释 编码器选择解释 编码器选择解释 编码器选择解释 编码器选择解释 编码器选择解释 编码器选择解释 编码器选择 编码器选择解释 编码器选择 编码器解释 编码器选择 编码器解释 编码器解释 编码器解释 编码器解释 编码器解释 编码器解释 编码器解释 编码器 编码器 编码器 编码器 编码器 编码器 编码器 编码器 编码 编码器 编码 编译 编译 编译 编译 编译 编译 编译 编译 编译 编译 编译 编译 编译 编译 编译 编译 编译 编译 译 译 译 译 译 译 译 译 译 译 译 译 译 译 译 译 译 译 译 译 译 译 译 译 译 译 译 译 译 译 译 译 译 译 译 译 译 译 译 译 译 译 译 译 译 译 译 译 译 译 译 译 译 译 译 译 译 译 译 译 译 译 译 译 译 译 译 译 译 译 译 译 译 译 译 译 译 译 译 译 译 译 译 译 译 译 译 译 译 译 译 译 译 译 译 译 译 译 译                             
- 连接器架构解释约 5%──
- 其他所有因素 (数据混合、调度器、学习率) explicação do restante 15%:

É apenas uma descomposição grosseira, mas é a resposta mais clara da literatura para o que se deve antes de se consumir.

### 2026 年の選択方案 (Um selector para 2026)

De acordo com as evidências, o programa de VLM de 2026 para novos projectos está aberto em termos de:

- 编码器:带 NaFlex 的原生分辨率 SigLIP 2 SO400m/14;若需要分割/依据关联(Grounding),与DINOv2 ViT-g/14 拼接以获取密集特征──
- 连接器:作用于图像块词元的两层 MLP──除非词元受限,否则跳过Q-Former──
- LLM: Qwen2.5 / Llama-3.1 / Gemma 2, segundo o objetivo延迟选择;重成本选 7B,重质量选 70B。
- Data:PixMo + ShareGPT4V + Cauldron, re-reemplenha de tarefas específicas instruções dados.
- 分辨率:动态 ((长边最小256、最多1280 像素) ⋅
- 调度: fase 1 em relação a um só projector), fase 2 全量微调, fase 3 任务特定微调──

Cada um dos métodos de seleção pode ser traçado até o final do curso.

```figure
l5-vlm-recipe-knobs
```

## 实际应用(Use It)

`code/main.py`É um sistema de análise e seleção de soluções. É codificado em MM1 e Idefics2

-  Determinar o orçamento X e as tarefas Y, qual é o programa que vai resultar?
-  Em 7B Llama 上将 SigLIP 换成 CLIP,预期 MMMU 差异是多少?
- Para obter uma confiança de 80% na resposta, qual a dimensão que deve ser consumida primeiro?

output é uma lista de programas de diferença de base prevista, bem como as recomendações de que os primeiros termos de financiamento são utilizados.

## 交付成果(Enviá-lo)

本课交付 `outputs/skill-vlm-recipe-picker.md` Foram definidos os objetivos de conjunto de tarefas  orçamento de cálculo e atraso de objetivos, que produz um programa completo  codificador  conector  LLM  data mix  resolução de regulação), e para cada seleção de citação correspondente   evitar que os engenheiros re-interrogem sobre os ideias                                                                                                                                                                                                                       

## 练习(Exercícios)

1. 阅读MM1 第 3.2 节──Fixado 2B LLM、 orçamento de 50M 图像时, qual codificador vence?

2. Cambrian-1 发现,拼音 DINOv2 + SigLIP 在视觉中心基准上优于单独使用任一,但在MMMU上没有增加信号――预测哪些基准升升,哪些保持不变――

3. objectivo é baseado em 2B LLM de UI móvel 智能体── escolha de editores, conectadores, resolução e mistura de dados── usando um estudo específico de cada escolha──

4. Molmo  fornecer 4B 和 72B 模型──4B 能与闭源 7B VLM 竞争,72B em 11/11 个基准上击败Llama-3.2-90B-Vision──

5.  desenhar um gráfico de absorção, em 7B VLM, que irá separar o impacto da qualidade de dados mistos com a qualidade do programador.

## 关键术语(Condimentos-chave)

| 术语（Term） | 常见说法 | 准确含义 |
|------|-----------------|------------------------|
| 消融（Ablation） | “调整一个旋钮” | 多次训练仅在设计空间的一个维度上不同，其他所有因素保持不变 |
| 连接器（Connector） | “桥接器” / “投影器” | 将视觉编码器输出映射到 LLM 词元空间的可训练模块（MLP、Q-Former、Perceiver） |
| 详细人工描述（Detailed human caption） | “密集描述” | 多句人工撰写的描述（通常 80-300 词元），比网页替代文字更丰富 |
| 蒸馏（Distillation） | “GPT-4V 描述” | 由更强专有 VLM 生成的训练数据；方便，但容易继承幻觉 |
| AnyRes / 动态分辨率（dynamic res） | “高分辨率路径” | 通过分块或 M-RoPE 输入大于编码器原生分辨率的图像 |
| 分辨率渐增（Resolution ramp） | “课程式训练” | 从低分辨率开始并逐渐提高的训练调度，加快对齐学习 |
| 视觉中心基准（Vision-centric bench） | “CV-Bench / BLINK” | 强调细粒度视觉感知，而非语言密集推理的评估 |
| PixMo | “Molmo 的数据” | Allen AI 的 712K 张密集描述图像数据集；将人工语音转录为密集描述 |

## 延伸阅读(Ler mais)

- [McKinzie 等人：MM1（arXiv:2403.09611）](https://arxiv.org/abs/2403.09611)
- [Laurençon 等人：Idefics2 /《构建 VLM 时的重要因素（What matters building VLMs）》（arXiv:2405.02246）](https://arxiv.org/abs/2405.02246)
- [Deitke 等人：Molmo 与 PixMo（arXiv:2409.17146）](https://arxiv.org/abs/2409.17146)
- [Tong 等人：Cambrian-1（arXiv:2406.16860）](https://arxiv.org/abs/2406.16860)
- [Karamcheti 等人：Prismatic VLMs（arXiv:2402.07865）](https://arxiv.org/abs/2402.07865)
