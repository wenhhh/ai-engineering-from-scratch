# DeepSeek-V3 架构详解(DeepSeek-V3 Arquitetura Passagem)

> 阶段 10 第 14 课介绍了每个开放模型都会调整的六项架构设计──DeepSeek-V3(2024年12月,总参数 671B、激活参数 37B)调整了全部六项,又增加了四项:多头潜在注意力(Multi-Head Latent Attention,MLA)、无助损负载均衡(Auxiliary-Loss-Free Load Balancing)、多词元预测(Multi-Token Prediction,MTP) 以及 DualPipe 训练──本课上下阅读DeepSeek-V3 架构,从公开推广导向各种参数量──学完毕后,你能解释为何选择671B/37B 比如,以及在前沿 MLA组合的模组合中,MLA 专家使用了独的优点――MLA 专家使用了独的优点――

**Type:** Learn
**Languages:** Python (stdlib, parameter calculator), Rust
**Prerequisites:** 阶段 10 · 14（开放模型详解）、阶段 10 · 17（NSA）、阶段 10 · 18（MTP）、阶段 10 · 19（DualPipe）
**Time:** 约 75 分钟

## Objectivos de aprendizagem)

- Configuração do DeepSeek-V3, com seis arquiteturas de GPT-2 e quatro novos projetos de DeepSeek específicos para explicar cada um dos seus segmentos.
- 推导总参数(671B) 、激活参数(37B)及各组成部分的贡献──
- 計算 MLA 在 128k 上下文下键值缓存(Key-Value Cache,KV Cache) ocupação, com a mesma atividade paramétrio tamanho、采用分组查询注意力(Grouped-Query Attention,GQA) 密模型比较──
- 陈述四项DeepSeek特有创新 (MLA, MTP,无辅助损失路由, DualPipe), indicando qual parte de cada uma delas é orientada para a sua estrutura ou treinamento.

## 问题(O problema)

DeepSeek-V3 é a primeira estrutura com uma diferença substancial em relação à família Llama. Llama 3 405B é a primeira estrutura que ajudou seis projetos GPT-2, DeepSeek-V3 ajudou estes seis projetos, mais quatro.

Aprender a sua profissão é: DeepSeek-V3  Open Weight After, alterou o significado da capacidade de avanço do modelo aberto. Sua estrutura se tornou um dos principais requisitos para o desenvolvimento do modelo de grandes línguas.

## 概念(O conceito)

### 再看不变的核心(O núcleo invariante, novamente)

DeepSeek-V3  ainda é auto-regregulado  Autoregressivo) Modelo, ainda está empilhado                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                

### 变化:以 MLA 替代 GQA(A reviravolta: MLA em vez de GQA)

阶段 10 · 14 已说明,GQA 让多组 Q 头共享 K 和 V,从而缩小 KV 缓存――MLA 更进一步:将 K 和 V 压缩为共享低排潜在表示(Low-Rank Latent Representation),维度由`kv_lora_rank`指定,再按头即时解压;; KV 缓存只保存潜在表示, cada camada por palavra é normalmente 512 浮点数, em vez de 8 x 128 = 1024 个。

Em 128k 上下文下,DeepSeek-V3 usando MLA: cada nível de cada palavra`c^{KV}`,K e V são emitidos através de projeções; estas projeções podem ser absorvidas através de quadros de matrizes posteriores:

```
kv_cache = num_layers * kv_lora_rank * max_seq_len * bytes_per_element
         = 61 * 512 * 131072 * 2
         = 7.6 GB
```

假设采用 GQA 基线(Llama 3 70B 的形状,8 个 KV 头、头维度 128),其成本为:

```
kv_cache = 2 * 61 * 8 * 128 * 131072 * 2
         = 30.5 GB
```

Em 128k 上下文下, MLA 缓存大小是 Llama-3-70B 式 GQA 的四分之一──

代价是 MLA 每次注意力计算、每头都多步解压──额外计算相对节省的带宽较小,对长上下文推理而言净收益为正──

### 路由:无辅助损失负载均衡 (O roteamento: equilíbrio de carga sem perda auxiliar)

O MOE 路由器 (Router) decide cada palavra em que se obtém o maior resultado.

Profundos-V3  Introdução sem perdas program: em routers de não-registros  Logits)  Entre todos os especialistas `e`过载则降低 `bias_e`, cargas insuficientes aumentam, não há necessidade de perdas extra, o objetivo de treinamento é manter a sua simplicidade, os especialistas em carga mantêm o equilíbrio.

O impacto sobre a estrutura do MoE é mais simples, não precisa de ajustes auxiliares.

### MTP: mais intenso de treinamento com um rascunho gratuito

阶段 10 · 18 已说明,DeepSeek-V3 增加 D=1 个 MTP 模块,预测后方两个位置的词元──推理时,训练好的模块改作推测解码(Speculative Decoding) 草稿网络,接受率超过80%;训练时,每个隐藏状态获得 D+1 = 2 监督目标,信号更密集──

参数:671B                                                                                                                                                                                                                                                            

### 训练:DualPipe(O treinamento: DualPipe)

阶段 10 · 19 已说明,DualPipe é um bloco de fluxo de água em dois direções, que vai avançar e voltar para o trabalho com um bloco de comunicação em todos os pontos.

### 逐字段阅读配置(A configuração, campo por campo)

A configuração do DeepSeek-V3 é simplificada:

```
hidden_size: 7168
intermediate_size: 18432   （稠密 MLP 隐藏维度，用于前几层）
moe_intermediate_size: 2048 （专家 MLP 隐藏维度）
num_hidden_layers: 61
first_k_dense_layers: 3    （前 3 层使用稠密 MLP）
num_attention_heads: 128
num_key_value_heads: 128   （MLA 下形式上等于 num_heads，但
                           真正的压缩由 kv_lora_rank 决定）
kv_lora_rank: 512          （MLA 潜在维度）
num_experts: 256            （每块 MoE 专家数）
num_experts_per_tok: 8      （前 8 路由）
shared_experts: 1           （每块始终启用的共享专家）
max_position_embeddings: 163840
rope_theta: 10000.0
vocab_size: 129280
mtp_module: 1               （深度 1 的一个 MTP 模块）
```

逐项解析:

- `hidden_size=7168`- Não, não.
- `num_hidden_layers=61`- Não, não.
- `first_k_dense_layers=3`O primeiro 3 blocos utilizam a MLP em segredo de 18432, o resto 58 blocos utilizam a MoE。
- `num_attention_heads=128`- Não, não.
- `kv_lora_rank=512`K e V                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                           
- `num_experts=256, num_experts_per_tok=8`Cada bloco tem 256 especialistas, 8 são selecionados.
- `shared_experts=1`Além dos 256 especialistas, há um especialista em tratamento de cada palavra em funcionamento.
- `moe_intermediate_size=2048`Cada especialista tem 256 dimensões ocultas.

### 参数核算 (contabilidade de parâmetros)

完整计算位于 `code/main.py`, os principais resultados são os seguintes:

- 嵌入:`vocab * hidden = 129280 * 7168 = ~0.93B`- Não.
- Pre 3 个密块:MLA 注意力(在计算器的简化统计中每块约84M) + 密 SwiGLU MLP(每块 `3 * 7168 * 18432 = ~396M`) + 归一化,总计约1.4B。
- 58 个 MoE 块:MLA 注意力(cerca de 84M) + 256 个路由专家( cada `3 * 7168 * 2048 = ~44M`) + 1 个共享专家(约44M) + 路由器 + 归一化──包含全部专家时每块约11.4B,58块共约661B──
- MTP 模块:公开模块为14B, calculador utiliza cerca de 0.8B de 密替代模块──

总计: calculador obtê o modelo principal de cerca de 664B, modelo público de 671B。Hugging Face 检查点为 685B, pois ele entra em contato com o módulo 14B MTP 模块。余下约1% de diferença do processo simplificado: calculador略去了 MLA 解 RoPE 维度、未绑定输出头以及少量小张量。

Para cada fase anterior, os parâmetros de atividade:

- Atenção: cada nível 84M * 61 = ~5.1B, todos os níveis são executados。
- 激活 MLP:前 3 层为密(`3 * 396M = ~1.2B`);58 个 MoE 层每层激活 8 个路由专家 + 1 个共享专家(每层 `9 * 44M = ~396M`,共约23B) ⋅合计约24B⋅
- 嵌入 + 归一化: cerca de 0,9B。
-  Activation total: resultado do calculador é de cerca de 30B, o valor público é de 37B. A maior parte do diferencial está em atenção: MLA completo contém RoPE  dimensão bem como uma maior pesquisa e chave, em comparação com a estatística simplificada.

### 671B / 37B 比例(A relação 671B / 37B)

稀疏比为18倍,激活参数占总参数5.5%──DeepSeek-V3 é o mais raro do modelo de MoE 模板. Mista 8x7B é 13/4728%), 密得多; Lama 4 Maverick's 17B/400B4.25%) é próximo do mesmo.

### DeepSeek-V3 的定位(Onde DeepSeek-V3 fica)

| 模型 | 总参数 | 激活参数 | 比例 | 注意力 | 创新设计 |
|-------|------|-------|-------|-----------|-------------|
| Llama 3 70B | 70B | 70B | 100% | GQA 64/8 | 无 |
| Llama 4 Maverick | 400B | 17B | 4.25% | GQA | 无 |
| Mixtral 8x22B | 141B | 39B | 27% | GQA | 无 |
| DeepSeek V3 | 671B | 37B | 5.5% | MLA 512 | MLA + MTP + 无辅助损失 + DualPipe |
| Qwen 2.5 72B | 72B | 72B | 100% | GQA 64/8 | YaRN 扩展 |

### 后续:R1、V4(O seguimento:R1,V4)

DeepSeek-R1(2025) é um produto de treinamento de habilidades de pensamento realizado no V3 骨干. R1 utiliza a mesma estrutura, a variação é o método de treinamento posterior.

DeepSeek-V4(se publicar) prévio reter MLA + MoE + MTP,并增加 DeepSeek 稀疏注意力(DeepSeek Sparse Attention,DSA),即阶段 10 · 17 原生稀疏注意力(Native Sparse Attention,NSA)

```figure
moe-routing
```

## Use It)

`code/main.py`Para DeepSeek-V3 forma de parâmetros calculador.

重点观察:

- 總参数與公开671B 的對比──
-  Relação entre a quantidade de elementos activados e a 37B aberta
- 128k 上下文 下 MLA com GQA de KV 缓存比较──
- 層次明細,了解参数预算实际花在哪里──

## 交付成果(Enviá-lo)

本课产 出 `outputs/skill-deepseek-v3-reader.md` dado DeepSeek família modelo ((V3、R1 ou futuros variações), ele vai por componentes resolver a estrutura, explicar os diferentes componentes, por componentes induzir o número de componentes, e identificar o modelo adotou quatro DeepSeek especial tem inovações.

## 练习(Exercícios)

1. 运行 `code/main.py`                                                                                                                                                                                                                                                              

2. O MLA de 512 será colocado em 256, calculado em 128k, com o KV de baixa em baixa em baixa em volume.

3. Comparar DeepSeek-V3 de ((256 especialistas  8 路由) com falsos pensamentos de ((512 especialistas  8 路由)                                                                                                                                                                                                                                           

4. 阅读DeepSeek-V3 技术报告(arXiv:2412.19437) 节 2.1 节的 MLA 内容──用三句话解释为何 K、V 解压矩阵可吸收到后续矩阵乘法中,提高推理效率──

5. A maioria das operações do DeepSeek-V3 usa 8 bits floating point,FP8) treinamento.

## 关键术语(Condimentos-chave)

| 术语 | 常见说法 | 实际含义 |
|------|----------------|------------------------|
| 多头潜在注意力（Multi-Head Latent Attention，MLA） | “多头潜在注意力” | 将 K、V 压缩为共享低秩潜在表示（kv_lora_rank，通常 512），按头即时解压；KV 缓存只存潜在表示 |
| kv_lora_rank | “MLA 压缩维度” | K、V 共享潜在表示的大小，DeepSeek-V3 使用 512 |
| 前 k 个稠密层（First k Dense Layers） | “早期层保持稠密” | MoE 模型前几层跳过路由器，使用稠密 MLP 以保持稳定 |
| num_experts_per_tok | “前 k 路由” | 每词元激活的路由专家数，DeepSeek-V3 使用 8 |
| 共享专家（Shared Experts） | “始终启用的专家” | 不论路由结果都处理每个词元的专家，DeepSeek-V3 使用 1 个 |
| 无辅助损失路由（Auxiliary-Loss-Free Routing） | “偏置调整负载均衡” | 训练时调整各专家偏置，平衡负载，无需增加损失项 |
| MTP 模块（MTP Module） | “额外预测头” | 根据 $h^{(1)}$ 和 $E(t+1)$ 预测 $t+2$ 的 Transformer 块，提供更密集训练信号及免费草稿网络 |
| DualPipe | “双向流水线” | 将前向/反向计算与跨节点全互连重叠的训练调度 |
| 激活参数比例（Active Parameter Ratio） | “稀疏度” | active_params / total_params；DeepSeek-V3 为 5.5% |
| FP8 训练（FP8 Training） | “8 位训练” | 存储及许多计算使用 FP8，相比 BF16 内存约减半，付出少量质量代价 |

## 延伸阅读(Ler mais)

- [DeepSeek-AI：DeepSeek-V3 技术报告（arXiv:2412.19437）](https://arxiv.org/abs/2412.19437)O que é o resultado?
- [Hugging Face 上的 DeepSeek-V3 模型卡（Model Card）](https://huggingface.co/deepseek-ai/DeepSeek-V3)O documento de informação e de informação é o seguinte:
- [DeepSeek-V2 论文（arXiv:2405.04434）](https://arxiv.org/abs/2405.04434)Introdução: MLA's前代模型──
- [DeepSeek-R1 论文（arXiv:2501.12948）](https://arxiv.org/abs/2501.12948)A formação de competências de avaliação na construção de V3
- [原生稀疏注意力（arXiv:2502.11089）](https://arxiv.org/abs/2502.11089)Profundamente Busque o futuro da família.
- [DualPipe 仓库](https://github.com/deepseek-ai/DualPipe)O que é que é o que se passa?
