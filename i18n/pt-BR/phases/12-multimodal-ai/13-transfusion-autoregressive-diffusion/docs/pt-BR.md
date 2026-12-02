# Transfusão: um transformador em um texto autoregressivo + imagem de difusão)

> Chameleon 和 Emu3 全面押注离散词元──它们有效,但量化瓶可见:图像质量在低于连续空间扩散模型的水平进入平台期──Transfusion(Meta,Zhou 等人,2024年8月) fazer uma opção oposta: manter a imagem连续, eliminar completamente VQ-VAE, usar dois tipos de perda para treinar um transformador──文本词元采用下一词元预测, imagem bloco采用流匹配(Flow matching) /扩散失失── dois objetivos para otimizar o mesmo conjunto de peso──Stable Diffusion 3层架构MMDiT é seu próximo──本阅读Transfusion论点, construção de brinquedos, construção de dois tipos de perda de treinador, acompanhamento e execução dos mesmos mecanismos de mudança de tarefas 掩码──

**Type:** Build
**Languages:** Python, TypeScript（标准库，MNIST 规模玩具问题上的双损失训练器）
**Prerequisites:** 阶段 12 · 11（Chameleon）、阶段 8（生成式 AI，Generative AI）
**Time:** ~180 分钟

## Objectivos de aprendizagem)

-  Conexão em uma rede de bonecos em duas formas de perda de transformador: NTP do texto e erro de média de difusão do bloco de imagem (MSE) 
- Explicação de por que o bloco de imagem entre dois direções de atenção, o texto entre palavras é um verdadeiro conceito de escolha.
- Comparar imagens continuas com perda de difusão em transfusão, bem como imagens separadas com NTP em camaleão.
- Explicar contribuições da MMDiT: cada bloco utiliza um modelo de peso específico, para realizar uma atenção conjunta no fluxo de residuos.

## 问题(O problema)

离散与连续图像词元的争论比 LLM 更早──连续表示(原始像素、VAE 潜在表示)保留细节;离散词元(VQ 索引) conforme a mudança de máquina

Camelão / Emu3 选择离散: um tipo de perda, um tipo de arquitetura, mas imag imagem保真度受分词器质量限制──

扩散模型选择连续:图像质量出色, mas com LLM é um modelo independente, requer um engenho de regulação de ruído complexo, também não consegue integrar o texto gerado.

Transfusão 问:能否兼得? manter imagem连续, ainda apenas treinar um modelo, vai haver duas perdas juntas para o mesmo grau de passos.

## 概念(O conceito)

### 双损失架构 (A arquitetura de duas perdas)

单单单解码器变换器处理的序列包含:

- 文本词元:离散, 来源: BPE 词表──
- 图像块:连续的16x16 像素块, através de linear embutidos projeto até dimensão oculta, com ViT 编码器输入相同──
- `<image>`和 `</image>`标签,标记连续图像块所在位置──

Antes de divulgar executar uma vez, perdas por palavras escolher dois resultados:

- 文本词元:在词表未归归一化分数(Logits)头上计算标准交叉──
- 图像块: 图像块连续图像块计算扩散损失,预测每块被加入的噪音──

梯度流过共享变换器主体,两种损失同时改进共享权重――

### Nota: mascaras de atenção: texto causal + imagem bidirecional)

文本词元必须保持因果性,不能关注未来文本,否则教师强制 (教师强制) 将失效;;图像块则代表一个快照,应在同一图像区域内相互双向关注;;

掩码如下:

```
M[i, j] = 1 if:
  (i is text and j is text and j <= i)   # causal for text
  OR (i is image and j is image and same_image_block(i, j))   # bidirectional within image
  OR (i is text and j is image and j < i)   # text attends to images that closed before it
  OR (i is image and j is text and j < i_image_start)   # image attends to preceding text
```

訓練與推理時实现為块三角掩码 (mascara triangular de bloco)

### 变换器内部的扩散损失(perda de difusão dentro do transformador)

扩散损失是标准做法:给图像块加噪音,要求模型预测噪音(或等价地预测干净图像块) ――Transfusion version adopta流匹配,预测从带噪到干净的速度场 (Band of noise to speed field) ―Velocity field (Velocity field) ―

訓練時:
1. Para cada bloco de imagem$x_0$, Como o tempo passa .$t$- Não.
2. 采样噪音                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                         $\epsilon$, calcular $x_t = (1-t) \cdot x_0 + t \cdot \epsilon$, é o valor de inserção linear correspondente.
3. 变换器预测  mudança de aparelho$v_\theta(x_t, t)$O artigo 2.o$\text{loss} = \mathop{\mathrm{MSE}}(v_\theta(x_t, t), \epsilon - x_0)$- Não.
4. Com o texto da mesma sequência, a perda de NTP é reversa em propagação.

推理时生成方式为:
- 文本词元:标准自归采样──
- 图像块: 之前面的文本词元为条件,执行扩散采样循环,典型为10-30 步──

### MMDiT:Difusão estável 3 的变体(MMDiT: Variante da Difusão estável 3)

Estabilidade de difusão 3 ((Esser 等人,2024 年 3 月) e Transfusion 前后相近地推出多模态扩散变换器 ((Multimodal Diffusion Transformer, MMDiT) ⋅两种架构是近亲──

MMDiT principal distinção:

- Cada bloco de modelo tem um peso específico. Cada bloco de mudança é dividido em blocos de texto e imagem.
- 整流流(Retido fluxo) 訓練──一种具体流匹配变体,采样方法明确,数学比DDPM 简单──
- △MMDiT é a rede de base do SD3, tem 2B e 8B 参数版本; Transfusion 论文扩展到7B。

 ambos tendem a uma mesma ideia central: um transformador em texto em execução NTP, em imagens continuas em execução expansão

### Por que é melhor que o Camelão?

 Continual expansão e separação NTP em produção de imagens pode ser medida.

- 7B 参数时,FID Comparado ao tamanho do Camelão 式模型好 3-5 点──
- 无需训练分词器,图像编码器更简单:线性投影到隐藏维度,与ViT 输入层相同──
- 推理可并行去噪图像块,而自归图像词元不行──

缺点是输血为双损失模型,训练动态更难控制;; perda de peso precisa ser ajustada; NTP não se corresponde com a regulação da difusão, pode levar a uma saída de carga dominante;;

### 后续发展(O que fica para baixo do rio)

Janus-Pro (→ 12.15 课) 通过解理解与生成的视觉编码器来改进转移的思想: um usando SigLIP, outro usando VQ,共享变换器主体――Show-o (→ 12.14 课) 将扩散换成离散扩散 (→ 掩码预测) ─ Transfusão 后,统一生成家族迅速分化──

O modelo de produção de fonte fechada de imagens que podem produzir imagens originárias pode adotar algum tipo de registo posterior da família, mas sua estrutura não é pública, portanto, qualquer tal afirmação é apenas uma suposição.

```figure
cfg-guidance-scale
```

## 实际应用(Use It)

`code/main.py`Em micro tipo MNIST  problemas de construção de brinquedos Transfusão:

- 文本描述是描述数字 0-9 的短整数序列──
- A imagem é 4x4
- Um dos principais aspectos da política de desenvolvimento de projetos é a de um sistema de transferência de dados.
- O ciclo de treinamento em troca de cálculos de perdas, concentração de concentração é evidente.
- Uma demonstração de coberto será feita em texto, imagem, texto, sequência de impressão de blocos.

O transformador é um brinquedo, o verdadeiro objeto de entrega é um duplo modo de ligação de perda, a atenção para a construção e o ciclo de conclusão.

## 交付成果(Enviá-lo)

本课交付 `outputs/skill-two-loss-trainer-designer.md`◊ deu-lhe um novo modo de treinar tarefa ((文本 + 图像、文本 + 音频、文本 + 视频), que desenhou duas perdas de ar: perda de peso, forma de mascarada, partilha com um determinado bloco de ar, e marca a realização do risco。

## 练习(Exercícios)

1. 70% dos dados de treinamento de modelo de transfusão são para o texto, 30% para o bloco de imagem.

2. Por ordem`[T, T, <image>, P, P, P, P, </image>, T]`实现块三角掩码,将每项标为0或1──

3. MMDiT 具有模态特定QKV 权重── em relação à Transfusão 完全共享的变换器, isso aumenta quanto parâmetros?

4. 生成时,给定文本提示词,模型先运行 NTP 生成 50 词元,遇到 `<image>`后,对 256 图像块运行 20 个去噪步骤――总共需要多少次前向传播?

5. 阅读 SD3 论文第 3 节──descrever todo o fluxo, bem como por que ele usa menos de sugestões que o DDPM ──

## 关键术语(Condimentos-chave)

| 术语（Term） | 常见说法 | 准确含义 |
|------|-----------------|------------------------|
| 双损失训练（Two-loss training） | “NTP + 扩散” | 同一变换器在同一梯度步骤中优化文本词元交叉熵和连续图像块 MSE |
| 流匹配（Flow matching） | “整流流” | 预测从噪声到干净数据速度场的扩散变体，数学比 DDPM 简单 |
| MMDiT | “多模态 DiT” | Stable Diffusion 3 架构：联合注意力、模态特定 MLP 与归一化 |
| 块三角掩码（Block-triangular mask） | “因果文本 + 双向图像” | 文本之间保持因果性、图像区域内部双向的注意力掩码 |
| 连续图像表示（Continuous image representation） | “无 VQ” | 图像块表示为实值向量，而非整数码本索引 |
| 速度预测（Velocity prediction） | “v 参数化” | 网络输出噪声与数据之间的速度场，而非噪声本身 |

## 延伸阅读(Ler mais)

- [Zhou 等人：Transfusion（arXiv:2408.11039）](https://arxiv.org/abs/2408.11039)
- [Esser 等人：Stable Diffusion 3 / MMDiT（arXiv:2403.03206）](https://arxiv.org/abs/2403.03206)
- [Peebles 与 Xie：DiT（arXiv:2212.09748）](https://arxiv.org/abs/2212.09748)
- [Zhao 等人：MonoFormer（arXiv:2409.16280）](https://arxiv.org/abs/2409.16280)
- [Xie 等人：Show-o（arXiv:2408.12528）](https://arxiv.org/abs/2408.12528)
