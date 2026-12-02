# LLaVA 与视觉指令微调(LLaVA e sintonização de instruções visuais)

> LLaVA(4 de abril de 2023) é a mais duplicada estrutura multimodelo em todo o mundo. Utilizou duas camadas de MLP para substituir o BLIP-2 em Q-Former, usando simples palavras para substituir o Flamingo por um controle de intervalo de atenção, e usou GPT-4 em um treino de dados de 158k rotas de instruções de visão gerado em texto puro.

**Type:** Build
**Languages:** Python, TypeScript（标准库，投影器 + 指令模板构建器）
**Prerequisites:** 阶段 12 · 02（CLIP）、阶段 11（LLM 工程，LLM Engineering：指令微调）
**Time:** ~180 分钟

## Objectivos de aprendizagem)

- 构建两层多层感知机(MLP)投影机,将 ViT 图像块嵌入(1024 维)映射到LLM 嵌入维度(4096 维)。
- 理 LLaVA 两阶段方案:(1) em 558k 描述对上对齐投影机;(2) em 158k 轮数据 GPT-4 生成进行视觉指令微调) 视觉指令微调) 视觉指令调整) 视觉指令微调
- 构构包含图像词元占位符、系统提示词和用户/assistente轮次的 LLaVA 形式提示词──
- 解释为何尽管Q-Former 在词元预算上占优,社区仍从Q-Former 转向MLP──

## 问题(O problema)

Q-Former (BIP-2) (第 12.03 课) vai comprimir imagens para 32 个词元―― estrutura clara、 eficiência alta、基准表现好, mas há duas questões――

Primeiro, Q-Former pode ser treinado, mas sua perda não é a tarefa final.

Em segundo lugar, Q-Former  necessita de 188M paramontes; na escala de 2023 do LLaVA, deve estar em conformidade com o objetivo LLM 协同设计;; mudança LLM, deve ser re-treinado Q-Former; mudança de visual editor, também deve ser re-treinado;; cada conjunto são projetos de pesquisa e desenvolvimento individuais;;

LLaVA's Answer Simple is Surprising: Get ViT's 576 个图像块词元,让每个经过两层 MLP(`1024 → 4096 → 4096`), re-envio total de 576 个入 LLM 输入序列──没有瓶,没有针对特殊目标的阶段 1 预训,只使用直接的LM 损失训练MLP──

O segundo ponto de vista da LLaVA é o de usar dados de instruções de produção em texto puro GPT-4  O quadro de dados de entrada em GPT-4, requer a sua geração de diálogo, descrição e raciocínio complexo  O acesso gratuito a 158 mil instruções  Responde aos dados, sem marcas artificiais 

O resultado foi um lançamento de 8 A100 em um dia, derrotando o VLM do Flamingo no MMMU, e entregando um ponto de verificação aberto para a comunidade expandível. Até o final de 2023, já havia sido criado mais de 50 unidades.

## 概念(O conceito)

### 架构(A arquitetura)

LLaVA-1.5 de dimensão 7B:
- 视觉编码器:CLIP ViT-L/14 @ 336(阶段 1 结,阶段 2 可选解)
- 投影器(Projector): adoção de GELU 激活的两层 MLP,`1024 → 4096 → 4096`- Não.
- LLM:Vicuna-7B v1.5(13B 变体使用Vicuna-13B;后来的分支转向Llama-3.1-8B)

图像 + 文本提示词的前向传播:

```
img -> ViT -> 576 个 1024 维图像块
patches -> MLP -> 576 个 4096 维词元
prompt: system + "<image>" 占位符 + 用户问题
用 576 个投影后的词元替换 <image> 词元
将完整序列输入 LLM
解码响应
```

图像占据 LLM 上下文的 576 个词元──上下文为 2048 时,留给文本 1472 个词元; 上下文为 32k 时,这一点占用几乎可以忽视──

### 阶段 1:投影器对齐(Étape 1: alinhamento do projector)

结 ViT,结 LLM, 结, 训练两层 MLP──数据集是558k 个图像描述对LAION-CC-SBU)──损失在投影后的图像词元条件下,对描述进行语言建模──

O volume é de 128 ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ 

### 阶段 2:视觉指令微调(Éfase 2: sintonização de instruções visuais)

解投影器 (still可训练) ――解 LLM (通常全量,有时使用LoRA) 』 (Use 158k 轮视觉指令数据训练) 』

 в в указание данные──Liu 等人 através do seguinte modo gerado:
1. - Não, não.
2. 提取文本描述(5 条人工描述 + 边界框列表) 』
3. Usar três dicas para GPT-4:
   - Para:  gerar uma sessão de diálogo entre usuário e assistente em torno desta imagem.
   - 详细描述:对图像做丰富、详细的描述──
   - 复杂推理: apresentar uma questão que precisa ser analisada em relação à imagem, e depois responder a ela.
4. 将 GPT-4 输出解析为(指令、回答) 对。

O processo não é diretamente relacionado com imagens, apenas usando a descrição do texto.

### Por que a comunidade copiou este esquema?

- 无需调节阶段 1 Perda especial, uso total de LM 损失──
- O treino do projector só leva algumas horas, não dias.
- Só preciso re-treinar o projector, vamos poder substituir o LLM (((LLaVA-Llama2、LLaVA-Mistral、LLaVA-Llama3)
- 视觉指令数据流水线 GPT-4, para novos domínios reproduzir dados custo baixo.

### LLaVA-1.5 Com LLaVA-NeXT

LLaVA-1.5(2023 年 10 月) 新增:
- O que é um "computador de dados" de um computador?
- Melhor sistema de sugestões.
- Usou duas camadas MLP 投影器 substituir o primeiro plano único lineal, e usou 336px de CLIP ViT-L/14(576 个词元) substituir 224px(256 个词元) ―― treinamento sequência de longo prazo ainda manter para 2048 个词元。
- 论文中的一种网格切分高清(HD)变体, mais tarde lançado por LLaVA-NeXT 作为 AnyRes 推出──

LLaVA-NEXT(2024 年 1 月) 新增:
- AnyRes: vai cortar imagens de alta resolução em 336x336  cortar blocos compostos por 2x2 ou 1x3 网格, mais uma vez um 张全局低分辨率缩略图.
- 混合 ShareGPT4V(高质量 GPT-4V 描述) 的更好指令数据──
- 更强基础 LLM(Mistral-7B、Yi-34B)

### LLaVA-OneVision

Seção 12.08 课将深入讨论 OneVision──简而言之,它使用相同投影机,但通过课程训练课程) 让单个模型覆盖单图、多图和视频,共享视觉词元预算──

### Comparar com Q-Former

| | Q-Former（BLIP-2） | MLP（LLaVA） |
|---|---|---|
| 每张图像的视觉词元 | 32 | 576（基础）或约 2880（AnyRes，2x2 网格） |
| 可训练参数 | 188M + LM | ~22M（7B）+ LM |
| 阶段 1 损失 | ITC+ITM+ITG | 仅 LM |
| LLM 替换 | 需要重新训练 | 最少量重新训练即可替换 |
| 多图像 | 不便 | 自然支持（拼接） |
| 视频 | 不便 | 自然支持（逐帧拼接） |
| 词元预算 | 小 | 大 |

MLP 胜在简单和词元灵活性,Q-Former 胜在词元预算── até o final de 2023, o orçamento dos termos já não é mais um grande fator.

### 提示词格式 (o formato de prompt)

```
一个好奇的人类与人工智能助手之间的对话。助手会对人类的问题给出有帮助、详细且礼貌的回答。USER: <image> 详细描述这张图像。ASSISTANT: 图像展示了……
```

`<image>`É o que significa que o sistema de ensino superior pode ser substituído por 576 palavras de visão.

### 参数经济性 (economia de parâmetros)

LLaVA-1.5-7B 参数明细:
- CLIP ViT-L/14 @ 336:303M(阶段 1 结,阶段 2 常解)
- 投影器(2 个线性层): cerca de 22M 可训练参数──
- Llama-7B:7B:
- 总计:7.3B 参数──阶段 2 可训练部分:完整 7B + 22M 投影器──

阶段 2 训练成本:8xA100 上约 20 小时──这是关键数字:一天、一个节点、可复现──这是LLaVA 广泛传播的原因──

```figure
mm-llava-projector
```

## 实际应用(Use It)

`code/main.py`实现:

1. Pure Python 两层 MLP 投影器(玩具规模维度为 16 → 32 → 32)。
2. 提示词构建流水线:系统提示词 + 将 `<image>`替换为 N 个投影词元 + 用户轮次 + 助手生成占位符──
3. 可视化 576 词元视觉块在LLM 上下文中的占占占占占占占占占占占占占占占占占占占占占占占占占占占占占占占占占占占占占占占占占占占占占占占占占占占占占占占占占占占占占占占占占占占占占占占占占占占占占占占占占占占占占占占占占占占占占占占占占占占占占占占占占占占占占占占占占占占占占占占占占占占占占占占占占占占占占占占占占占占占占占占占占占占占占占占占占占占占占占占占占占占占占占占占占占占占占占占占占占占占占占占占占占占占占占占占占占占占占占占占占占占占占占占占占占占占占占占占占占占占占占占占占占占占占占占占占占占占占占占占占占占占占占占占占占占占占占占占占占占占占占占占占占占占占占占占占占占占占占占占占占占占占占占占占占占占占占占占占占占占占占占占占占占占占占占占占占占占占占占占占占占占占占占占占占占占占占占占占占占占占占占占占占占占占占占占占占占占占占占占占占占占占占占占占占占占占占占占占占占占占占占占占占占占占占占占占占占占占占占占占占占占占占占占占占占占占占占占占占占占占占占占占占占占占占占占占占占占占占占占占占占占占占占占占占占占占占占占占占占占占占占占占占占占占占占占占占占占占占占占占占占占占占占占占占占占

## 交付成果(Enviá-lo)

本课交付 `outputs/skill-llava-vibes-eval.md` dado LLaVA Family Checkpoint, ele executa contém 10 条提示词的直观评估 (Vibes-eval) 条描述 (三条描述) 条 VQA、2条推理、2条拒绝,并报告便于人类阅读的评分表── não é um teste de基准, mas sim uma prova de que o projetor está bem ligado ao LLM 烟雾测试 (Smoke test) ⋅

## 练习(Exercícios)

1. 计算 `1024 → 4096 → 4096` 2 Layer MLP  Projector                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                    

2.  Construir um  rejeitar  cenário de LLaVA 提示词:图像包含私人个体──写出预期助手回答──为什么LLaVA 应在零样本情况下拒绝,又需要什么训练数据强化这种拒绝?

3. 阅读 LLaVA-NeXT 博客的 AnyRes 部分──计算 1344x672 图像在 AnyRes 下的视觉词元数,与 336x336 时的基础 576 词元比较──

4. LLaVA 阶段 1 投影器使用描述上的 LM 损失训练──如果跳过阶段 1,直接进入阶段 2(视觉指令微调),会怎样?引用Prismatic VLMs 消融实验(arXiv:2402.07865)

5. LLaVA-Instruir-150k usando GPT-4 e COCO  descrição de instruções de geração.

## 关键术语(Condimentos-chave)

| 术语（Term） | 常见说法 | 准确含义 |
|------|----------------|------------------------|
| 投影器（Projector） | “MLP 桥接器” | 采用 GELU 的两层 MLP，将 ViT 维度映射为 LLM 维度 |
| 图像词元（Image token） | “<image> 占位符” | 推理前被 N 个投影视觉词元替换的提示词标记 |
| 视觉指令微调（Visual instruction tuning） | “LLaVA 阶段 2” | 使用 GPT-4 生成的（图像、指令、回答）三元组训练 |
| 阶段 1 对齐（Stage 1 alignment） | “投影器预训练” | 冻结 ViT 和 LLM，使用描述上的 LM 损失训练投影器 |
| AnyRes | “多裁剪分块” | 将高分辨率图像切成瓦片网格，并拼接每块的视觉词元 |
| LLaVA-Instruct | “GPT-4 生成” | 使用 COCO 描述 + GPT-4 合成的 158k 个指令—回答对 |
| 视觉编码器冻结（Vision encoder freeze） | “锁定骨干网络” | CLIP 权重在阶段 1 不更新，有时阶段 2 也不更新 |
| ShareGPT4V | “更好的描述” | GPT-4V 生成的 1M 条密集描述，用于更高质量对齐 |
| 视觉问答（VQA） | “Visual question answering” | 回答关于图像的自由形式问题的任务 |
| Prismatic VLMs | “设计空间论文” | Karamcheti 2024 年的消融实验，系统测试投影器和数据选择 |

## 延伸阅读(Ler mais)

- [Liu 等人：《视觉指令微调（Visual Instruction Tuning）》（arXiv:2304.08485）](https://arxiv.org/abs/2304.08485)O que é que é que é?
- [Liu 等人：《通过视觉指令微调改进基线（Improved Baselines with Visual Instruction Tuning）》（arXiv:2310.03744）](https://arxiv.org/abs/2310.03744):LLaVA-1.5
- [Chen 等人：ShareGPT4V（arXiv:2311.12793）](https://arxiv.org/abs/2311.12793):密集描述数据集──
- [Karamcheti 等人：Prismatic VLMs（arXiv:2402.07865）](https://arxiv.org/abs/2402.07865)O design espaço é o que é o design espaço.
- [Li 等人：LLaVA-OneVision（arXiv:2408.03326）](https://arxiv.org/abs/2408.03326)O que é que é o que é?
