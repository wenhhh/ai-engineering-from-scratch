# 量化:让模型装得下(Quantização: Fazer os modelos se encaixarem)

> Um modelo 70B  modelo adotando FP16  precisa de 140GB, apenas o peso é ocupado em dois A100 ⋅ quantização ⋅ quantização) para FP8: ⋅ 80GB GPU; quantização para INT4: ⋅ MacBook ⋅

**Type:** Build
**Languages:** Python (with numpy)
**Prerequisites:** 阶段 10，第 01-10 课（从零构建大语言模型，LLMs from Scratch）
**Time:** ~120 分钟

## Objectivos de aprendizagem)

- 实现 de FP16 a INT8 e INT4 de quantização em quantização (Quantização simétrica)
- 计算量化节省的内存,并判断给定 GPU 显存能容纳的精度
- 解释训练后量化(Post-training Quantization,PTQ) com quantização 感知训练(Quantization-aware Training,QAT)
- Usar GPTQ ou AWQ quantificar o modelo real, e medir o peso entre a precisão e a memória no teste de base

## 问题(O problema)

Llama 3 70B tem 700 bilhões de parâmetros, cada parâmetro é de 16 bits floating points, um total de 1400 bilhões de bits, ou seja, 140 GB。 uma A100 tem 80 GB 显存储(Video RAM, VRAM)。

Mas cada parâmetro usar 16 bits é um desperdício. A maioria dos poderes de carga na rede nervosa se agrupam em zero.

Quantificar com um valor de baixa precisão para substituir um valor de alta precisão. FP16 转 FP8 将内存减半, FP16 转 INT4 将降低至四分之一. FP16 转 INT4 将降低至四分之一. FP16 转FP4 转换至四分之一. FP16 转换至四分之一. FP16 转换至四分之一. FP16 转换至四分之一. FP16 转换至四分之一. FP16 转换至四分之一. FP16 转换至四分之一. FP16 转换至四分之一. FP16 转换至四分之一. FP16 转换至四分之一. FP16 转换至四分之一. FP16 转换至四分之一. FP16 转换至四分之一. FP16 转换至四分之一. FP16 转换至四分之一. FP16 转换至四分之一. FP.P.16 转换至四分之一. FP.转换至四分之一.转换至四分之一. FP.转换至两位量化.

O problema é a perda de quantidade de precisão, bem como em quais aspectos a perda. O bom modelo INT4 em maioria dos modelos de base pode manter a qualidade do modelo original de 95 a 99%, mas a quantificação simples do INT4 pode destruir completamente o modelo. A diferença é no método técnico.

社区 using GPTQ will Llama 3 量化 into INT4 后,在 WikiText 上约损失 1-2 困惑度点──Mistral 发布了Mixtral 8x22B 的 FP8 检查点,在MMLU 上没有可测量的质量损失──GGUF 格式支着 llama.cpp,使70B 模型能够在M 系列芯片的MacBook 上运行──量化不是权宜计,而是每个7B 模型的标准部署途径──

## 概念(O conceito)

### Número de formatos: O que cada bit faz)

Cada floating point number tem três partes: símbolo (s) ∞ (s) ∞ (s) ∞ (s) ∞ (s) ∞ (s) ∞ (s) ∞ (s) ∞ (s) ∞ (s) ∞ (s) ∞ (s) ∞ (s) ∞ (s) ∞ (s) ∞ (s) ∞ (s) ∞ (s) ∞ (s) ∞ (s) ∞ (s) ∞ (s) ∞ (s) ∞ (s) ∞ (s) ∞ (s) ∞ (s) ∞ (s) ∞ (s) ∞ (s) ∞ (s) ∞ (s) ∞ (s) ∞ (s) ∞ (s) ∞ (s) ∞ (s) ∞ (s) ∞ (s) ∞ (s) ∞ (s) ∞ (s) ∞ (s) ∞ (s) ∞ (s) ∞ (s) ∞ (s) ∞ (−−−−−−−−−−−−−−−−−−−−−−−−−−−−−−−−−−−−−−−−−−−−−−−−−−−−−−−−−−−−−−−−−−−−−−−−−−−−−−−−−−−−−−−−−−−−−−−−−−−−−−−−−−−−−−−−−−−−−−−−−−−−−−−−−−−−−−−−−−−−−−−−−−−−−−−−−−−−−−−−−−−−−−−−−−−−−−−−−−−−−−−−−−−−−−−−−−−−−−−−−−−−−−−−−−−−−−−−−−−−−−−−−−−−−−−−−−−−−−−−−−−−−−−−−−−−−−−−−−−−−−−

```
FP32:  [1 符号] [8 指数] [23 尾数]  = 32 位
FP16:  [1 符号] [5 指数] [10 尾数]  = 16 位
BF16:  [1 符号] [8 指数] [7  尾数]  = 16 位
FP8:   [1 符号] [4 指数] [3  尾数]  = 8  位 (E4M3)
FP8:   [1 符号] [5 指数] [2  尾数]  = 8  位 (E5M2)
INT8:  [1 符号] [7 数值]            = 8  位（等间距）
INT4:  [1 符号] [3 数值]            = 4  位（共 16 个等级）
```

**FP32**É total de precisão. 23 números de final fornecem cerca de 7 números válidos, o alcance é de aproximadamente $1.2 \times 10^{-38}$Até$3.4 \times 10^{38}$△过去训练全部采用FP32──累加(矩阵乘法中持续求和) Agora ainda o usa──

**FP16**A redução do peso em torno de 0,005 não é um problema, mas o aumento do peso em torno de 0,005 pode ocorrer no treino.

**BF16**(Brain Float 16) retém o índice de 8 pontos do FP32, mas reduzirá o número de pontos para 7 pontos. Seu alcance é igual ao FP32, precisão é menor que o FP16.$10^{-20}$O peso de 0,07342 em BF16 em CFR é de 0,0734, já está suficientemente próximo.

**FP8**Há duas formas: E4M3 (Index de 4 pontos, 3 pontos) para a avaliação do peso e do valor de ativação. E5M2 (Index de 5 pontos, 2 pontos) para a avaliação da graduação no treino.

**INT8**É um formato de números inteiros, sem índice e número final, apenas de -128 a 127 de 256 个等间距数值. É necessário diminuir o fator de escala.

**INT4**Além disso, apenas 16 valores possíveis, o factor de envelhecimento assume um papel fundamental. A qualidade depende completamente de como escolher o factor de envelhecimento, bem como quais pesos quantificar. O método INT4 mais avançado (GPTQ、AWQ) pode manter o modelo original 95% de qualidade acima.

```mermaid
graph LR
    subgraph Formats["数值格式全景（Number Format Landscape）"]
        direction TB
        FP32["FP32\n32 位\n4 字节/参数\n训练金标准"]
        BF16["BF16\n16 位\n2 字节/参数\n训练默认格式"]
        FP16["FP16\n16 位\n2 字节/参数\n推理基线"]
        FP8["FP8\n8 位\n1 字节/参数\n提速 30-50%"]
        INT8["INT8\n8 位\n1 字节/参数\n2 倍吞吐量"]
        INT4["INT4\n4 位\n0.5 字节/参数\n4 倍压缩"]
    end

    FP32 -->|"训练"| BF16
    BF16 -->|"推理"| FP16
    FP16 -->|"H100 原生支持"| FP8
    FP16 -->|"服务器部署"| INT8
    FP16 -->|"边缘设备/笔记本"| INT4

    style FP32 fill:#1a1a2e,stroke:#0f3460,color:#fff
    style BF16 fill:#1a1a2e,stroke:#0f3460,color:#fff
    style FP16 fill:#1a1a2e,stroke:#ffa500,color:#fff
    style FP8 fill:#1a1a2e,stroke:#51cf66,color:#fff
    style INT8 fill:#1a1a2e,stroke:#51cf66,color:#fff
    style INT4 fill:#1a1a2e,stroke:#e94560,color:#fff
```

### 量化如何工作 (Como funciona a quantização)

核心操作很简单: obter um浮点张量 (tensor), encontrar o factor de enriquecimento, enriquecer posteriormente para o número inteiro mais próximo, e então armazenar o inteiro com o factor de enriquecimento。

**量化（Quantize）：**
```
scale = max(abs(tensor)) / max_int_value
quantized = round(tensor / scale)
```

**反量化（Dequantize）：**
```
reconstructed = quantized * scale
```

对于对称范围 ((-127 até 127) de INT8:
```
scale = max(abs(tensor)) / 127
quantized = clamp(round(tensor / scale), -128, 127)
```

误差来自舍入──每个值最偏离 `scale / 2` A diferença total de nível depende da quantidade de peso e da sensibilidade do modelo a estas perturbações de peso.

**逐张量与逐通道量化（Per-tensor vs Per-channel Quantization）。**张量化对整个权重矩阵使用一个缩缩因子,简单但有损: se uma coluna de valores é grande e outra coluna de valores é pequena, o menor valor perderá a maior parte da precisão. 张量化对每条输出通道,即权重矩阵的每条或每列,使用单独缩缩因子.                                                                                                                                                                                                                     

**非对称量化（Asymmetric Quantization）**增加零点(Ponto zero)`quantized = round(tensor / scale) + zero_point` Pode lidar com distribuição não centrada em zero. Por exemplo, o valor ativo da RELU é sempre não negativo.

### 敏感性层次(Sensitividade Hierarquia)

Os modelos não têm a mesma tolerância à quantificação, mas têm níveis claros.

**权重（Weights，最稳健）。**O peso do modelo varia lentamente no treinamento, de forma aproximada, seguindo a distribuição de altitude em torno de zero, mas também é possível.

**激活值（Activations，中等敏感）。**O valor ativo é o valor médio de uma rede em movimento, maior do que o alcance do peso e do movimento, e contém um valor de desagregação (outlier) ⋅ um cabeçalho de atenção pode produzir um valor de desagregação superior a 100 vezes o valor médio ⋅ estes valores de desagregação são essenciais para a qualidade do modelo, a simplificação da quantificação irá prejudicar a informação ⋅ solução: fazer com que o canal de desagregação mantenha alta precisão ⋅ LLM.int8 ⋅) ⋅ ou adotar um aceleração de cada canal ⋅

**键值缓存（Key-value Cache，KV Cache，高敏感）。**O estado de atenção de todos os anteriores elementos do cache de dados. Durante a fase seguinte, o cache de dados dominou a utilização de dados. Em 32K, o cache de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados

**注意力逻辑值（Attention Logits，最敏感）。**O softmax na atenção é muito sensível às pequenas variações da entrada. O softmax é um erro de quantificação de 0,01 no valor lógico anterior, o que pode alterar significativamente a distribuição da atenção.

```mermaid
graph TD
    subgraph Sensitivity["量化敏感性（Quantization Sensitivity，从低到高）"]
        direction LR
        W["权重（Weights）\n高斯分布、接近零\nINT4 效果良好"]
        A["激活值（Activations）\n范围更宽、有离群值\n谨慎采用 INT8"]
        KV["键值缓存（KV Cache）\n误差累积\nFP8 或 INT8"]
        ATT["注意力逻辑值（Attention Logits）\nSoftmax 放大误差\n保持 FP16"]
    end

    W -->|"安全"| A
    A -->|"谨慎"| KV
    KV -->|"危险"| ATT

    style W fill:#1a1a2e,stroke:#51cf66,color:#fff
    style A fill:#1a1a2e,stroke:#ffa500,color:#fff
    style KV fill:#1a1a2e,stroke:#e94560,color:#fff
    style ATT fill:#1a1a2e,stroke:#ff0000,color:#fff
```

###                                                                                                                                                                                                                                                               

**训练后量化（Post-Training Quantization，PTQ）**Quantificar um bom modelo treinado, não precisa de novo treinamento.  obter FP16 权重, calcular encrementar 因子、舍入,然后部署──速度快(数分钟到数小时)  custos baixos, adequados para INT8 和 FP8── mas, em relação ao INT4, simples PTQ 往往因舍入差累积而严重失效──高级 PTQ 方法(GPTQ、AWQ) use校准数据(Calibration Data) minimizar quantificar os erros──

**量化感知训练（Quantization-Aware Training，QAT）**Em um treinamento, a equipe de pesquisa de pesquisa de pesquisa de pesquisa de pesquisa de pesquisa de pesquisa de pesquisa de pesquisa de pesquisa de pesquisa de pesquisa de pesquisa de pesquisa de pesquisa de pesquisa de pesquisa de pesquisa de pesquisa de pesquisa de pesquisa de pesquisa de pesquisa de pesquisa de pesquisa de pesquisa de pesquisa de pesquisa de pesquisa de pesquisa de pesquisa de pesquisa de pesquisa de pesquisa de pesquisa de pesquisa de pesquisa de pesquisa de pesquisa de pesquisa de pesquisa de pesquisa de pesquisa de pesquisa de pesquisa de pesquisa de pesquisa de pesquisa de pesquisa de pesquisa de pesquisa de pesquisa de pesquisa de pesquisa de pesquisa de pesquisa de pesquisa de pesquisa de pesquisa de pesquisa de pesquisa de pesquisa de pesquisa de pesquisa de pesquisa de pesquisa de pesquisa de pesquisa de pesquisa de pesquisa de pesquisa de pesquisa de pesquisa de pesquisa de pesquisa de pesquisa de pesquisa de pesquisa de pesquisa de pesquisa de pesquisa de pesquisa de pesquisa de pesquisa de pesquisa de pesquisa de pesquisa de pesquisa de pesquisa de pesquisa de pesquisa de pesquisa de pesquisa de pesquisa de pesquisa de pesquisa de pesquisa de pesquisa de pesquisa de pesquisa de pesquisa de pesquisa de pesquisa de pesquisa de pesquisa de pesquisa de pesquisa de pesquisa de pesquisa de pesquisa de pesquisa de pesquisa de pesquisa de pesquisa de pesquisa de pesquisa de pesquisa de pesquisa de pesquisa de pesquisa de pesquisa de pesquisa de pesquisa de pesquisa de pesquisa de pesquisa de pesquisa de pesquisa de pesquisa de pesquisa de pesquisa de pesquisa de pesquisa de pesquisa de pesquisa de pesquisa de pesquisa de pesquisa de pesquisa de pesquisa de pesquisa de pesquisa de pesquisa de pesquisa de pesquisa de pesquisa de pesquisa de pesquisa de pesquisa de pesquisa de pesquisa de pesquisa de pesquisa de pesquisa de pesquisa de pesquisa de pesquisa de pesquisa de pesquisa de pesquisa de pesquisa de pesquisa de pesquisa de pesquisa de pesquisa de pesquisa de pesquisa de

| 方面 | PTQ | QAT |
|--------|-----|-----|
| 成本 | 数分钟到数小时 | 一次完整训练 |
| INT8 质量 | 优秀（损失 < 0.1%） | 优秀 |
| INT4 质量 | GPTQ/AWQ 效果良好（损失 1-3%） | 更好（损失 < 1%） |
| INT2 质量 | 差 | 对部分任务可用 |
| 校准数据 | 128-1024 个样本 | 完整训练数据集 |
| 使用时机 | 部署、迭代 | 在低位宽下追求最高质量 |

### GPTQ, AWQ, GGUF

**GPT 量化（GPT Quantization，GPTQ）**É um método PTQ ⋅ é um método de quantificação de peso por camadas, usando pequenos conjuntos de dados de calibração (normalmente 128 个样本) estimation 海森矩阵 (Hessian), ou seja, saída de informações de segunda fase de sensibilidade a cada peso.

**激活感知权重量化（Activation-Aware Weight Quantization，AWQ）**发现,少部分权重 (约1%) 由于较大激活值相乘而特别重要──AWQ使用校准数据识别这些显著权重 (Salient Weights),在量化前将其放大,再将相应激活值缩小──这使得重重重处在INT4 量化更准确的范围──AWQs de qualidade geralmente permanecem iguais ou ligeiramente superiores a GPTQs, a velocidade de aplicação é rápida de 1,5-2 vezes──

**GPT 生成统一格式（GPT-Generated Unified Format，GGUF）**É o formato de arquivo usado em llama.cpp e seu ambiente. Ele suporta a medição de quantificação, em diferentes níveis, em diferentes níveis. Primeiro e último nível, isto é, emplacamento (emplacamento) e saída (emputing) (emputing) (emputing) (emputing) (emputing) (emputing) (emputing) (emputing) (emputing) (emputing) (emputing) (emputing) (emputing) (emputing) (emputing) (emputing) (emputing) (emputing) (emputing) (emputing) (emputing) (emputing) (emputing) (emputing) (emputing) (emputing) (emputing) (emputing) (emputing) (emputing) (emputing) (emputing) (emputing) (emputing) (emputing) (emputing) (emputing) (emputing) (emputing) (emputing) (out) (emputing) (out) (outputing) (em) head) (outputing head) (em) (emputing head), normalmente mantém-se-high precision; meio-level (emputing) (em) (emputing) (em) (em) (emputing) (em) (em) (emputing) (em) (em) (emputing) (em) (em) (em) (emputing head) (em) (em) (em) (emputing head) (em) (em) (emputing) (em) (em) (em) (emputing head) (em) (em) (emputing) (em) (em) (em) (emputing head) (em) (em) (em) (em) (emputing) (em) (em) (em) (em) (em) (em) (em) (em) (em) (em) (em) (em) (em) (em) (em) (em) (em) (em) (em) (em)

```mermaid
graph TD
    subgraph Methods["量化方法（Quantization Methods）"]
        direction TB
        GPTQ_["GPTQ\n海森矩阵引导\n逐层优化\n流行于 HuggingFace"]
        AWQ_["AWQ\n激活感知\n显著权重缩放\n比 GPTQ 快 1.5-2 倍"]
        GGUF_["GGUF\n混合精度\n为 CPU + Metal 优化\nllama.cpp 生态"]
    end

    subgraph Use["最适用场景（Best For）"]
        GPU["GPU 推理\n(CUDA, ROCm)"]
        EDGE["边缘设备 / 笔记本\n(CPU, Metal)"]
    end

    GPTQ_ --> GPU
    AWQ_ --> GPU
    GGUF_ --> EDGE

    style GPTQ_ fill:#1a1a2e,stroke:#ffa500,color:#fff
    style AWQ_ fill:#1a1a2e,stroke:#51cf66,color:#fff
    style GGUF_ fill:#1a1a2e,stroke:#0f3460,color:#fff
```

### 质量测量 (Messura da qualidade)

Como saber se o modelo posterior à quantificação ainda está a funcionar bem?

**困惑度（Perplexity）。**O indicador de utilização mais habitual,越低越好──在留出数据集 (normalmente usado no WikiText-2) é a confusão entre o modelo original de cálculo e o modelo quantificado, o diferencial indica que a quantificação perdeu muita informação── regras de experiência: diferencial < 0.5 为优秀,0.5-1.0 为好,1.0-2.0 para a maioria das tarefas aceitáveis,> 2.0 Explicação do problema──

**任务专用基准测试（Task-specific Benchmarks）。**Em MMLU、HumanEval、GSM8K ou em seu conjunto de avaliação de auto-definção, o impacto da quantificação sobre as diferentes capacidades não é uniforme, mas as tarefas matemáticas e de código são mais fáceis de serem afectadas por perda de precisão do que o conhecimento geral.

**输出比较（Output Comparison）。**让两个模型对相同提示词生成答并比较. 第 10 课 大语言模型裁判 (LLM-as-judge) 很适用. 计算胜率:量化模型在多少比例的提示词上持平或优于原模型?

**延迟与吞吐量（Latency and Throughput）。**O objetivo da quantificação é fazer o modelo mais rápido, mais barato, medir o tempo de cada segundo (Time to First Token, TFT) e o uso de memória.

| 模型 | 格式 | 大小 | 困惑度（WikiText-2） | MMLU | 词元/秒（A100） |
|-------|--------|------|------------------------|------|-------------------|
| Llama 3 70B | FP16 | 140GB | 3.12 | 79.5% | 38 |
| Llama 3 70B | FP8 | 70GB | 3.14 | 79.3% | 55 |
| Llama 3 70B | GPTQ INT4 | 35GB | 4.32 | 77.8% | 72 |
| Llama 3 70B | AWQ INT4 | 35GB | 4.18 | 78.1% | 75 |
| Llama 3 70B | GGUF Q4_K_M | 40GB | 4.25 | 77.9% | 28 (CPU) |

规则是:FP8 几乎没有质量成本――INT4 损失 1-2 MMLU 分,却让吞吐量翻倍、内存降至四分之一――对几乎所有部署,这个权衡都值――

### 实际数值 (números reais)

H100 上 FP16 转 FP8: Recomendação de 30% - 50% de aumento, perda de qualidade < 0,1%── é uma escolha quantitativa, cada H100 部署都应采用──

FP16 转 INT8(LLM.int8()):内存降至1/2,质量损失 < 0.5%──这种混合精度(Mixed Precision) método fazer离群特征保持FP16,其余全部量化为INT8──

FP16 转 INT4(GPTQ/AWQ):内存降至1/4,质量损失因模型和方法而异,为1-3%──使70B 模型能够运行在单张48GB GPU 上──

FP16 转 INT4(GGUF Q4_K_M): μ μ μ μ μ μ μ μ μ μ μ μ μ μ μ μ μ μ μ μ μ μ μ μ μ μ μ μ μ μ μ μ μ μ μ μ μ μ μ μ μ μ μ μ μ μ μ μ μ μ μ μ μ μ μ μ μ μ μ μ μ μ μ μ μ μ μ μ μ μ μ μ μ μ μ μ μ μ μ μ μ μ μ μ μ μ μ μ μ μ μ μ μ μ μ μ μ μ μ μ μ μ μ μ μ μ μ μ μ μ μ μ μ μ μ μ μ μ μ μ μ μ μ μ μ μ μ μ μ μ μ μ μ μ μ μ μ μ μ μ μ μ μ μ μ μ μ μ μ μ μ μ μ μ μ μ μ μ μ μ μ μ μ μ μ μ μ μ μ μ μ μ μ μ μ μ μ μ μ μ μ μ μ μ μ μ μ μ μ μ μ μ μ μ μ μ μ μ μ μ μ μ μ μ μ μ μ μ μ μ μ μ μ μ μ μ μ μ μ μ μ μ μ μ μ μ μ μ μ μ μ μ μ μ μ μ μ μ μ μ μ μ μ μ μ μ μ μ μ μ μ μ μ μ μ μ μ μ μ μ μ μ μ μ μ μ μ μ μ μ μ μ μ μ μ μ μ μ μ μ μ μ μ μ μ μ μ μ μ μ μ μ μ μ μ μ μ μ μ μ μ μ μ μ μ μ μ μ μ μ μ μ μ μ μ μ μ μ μ μ μ μ μ μ μ μ μ μ μ μ μ μ μ μ μ μ μ μ μ μ μ μ μ μ μ μ μ μ μ μ μ μ μ μ μ μ μ μ μ μ μ μ μ μ μ μ μ μ μ μ μ μ μ μ μ μ μ μ μ μ μ μ μ μ μ μ μ μ μ μ μ μ μ μ μ μ μ μ μ μ μ μ μ μ μ μ μ μ μ μ μ μ μ μ μ μ μ μ μ μ μ μ μ μ μ μ μ μ μ μ μ μ μ μ μ μ μ μ μ μ μ μ μ μ μ μ μ μ μ μ μ μ μ μ μ μ μ μ μ μ μ μ μ μ μ μ μ μ μ μ μ μ μ μ μ μ μ μ μ μ μ μ μ μ μ μ μ μ μ μ μ

FP16 转 INT2:内存降至1/8,质量损失5-15%── apenas aplicável a determinadas tarefas de degradação tolerável── pertence à linha de frente do estudo, não alcançou os requisitos gerais de produção.

```figure
quantization
```

## 动手实现(Construir)

### 第 1 步:数值格式表示(Passo 1: Representações de formato numérico)

Construir representações de classes de cada tipo, observar de forma precisa o papel dos símbolos, índices e números finais.

```python
import numpy as np


def float_to_fp32_bits(value):
    bits = np.float32(value).view(np.uint32)
    sign = (bits >> 31) & 1
    exponent = (bits >> 23) & 0xFF
    mantissa = bits & 0x7FFFFF
    return {"sign": int(sign), "exponent": int(exponent), "mantissa": int(mantissa),
            "exponent_bits": format(int(exponent), '08b'),
            "mantissa_bits": format(int(mantissa), '023b'),
            "value": float(value),
            "actual_exponent": int(exponent) - 127}


def float_to_fp16_bits(value):
    fp16 = np.float16(value)
    bits = fp16.view(np.uint16)
    sign = (bits >> 15) & 1
    exponent = (bits >> 10) & 0x1F
    mantissa = bits & 0x3FF
    return {"sign": int(sign), "exponent": int(exponent), "mantissa": int(mantissa),
            "exponent_bits": format(int(exponent), '05b'),
            "mantissa_bits": format(int(mantissa), '010b'),
            "value": float(fp16),
            "actual_exponent": int(exponent) - 15}


def float_to_bf16_bits(value):
    fp32_bits = np.float32(value).view(np.uint32)
    bf16_bits = (fp32_bits >> 16).astype(np.uint16)
    sign = (bf16_bits >> 15) & 1
    exponent = (bf16_bits >> 7) & 0xFF
    mantissa = bf16_bits & 0x7F
    reconstructed = np.uint32(bf16_bits.astype(np.uint32) << 16).view(np.float32)
    return {"sign": int(sign), "exponent": int(exponent), "mantissa": int(mantissa),
            "exponent_bits": format(int(exponent), '08b'),
            "mantissa_bits": format(int(mantissa), '07b'),
            "value": float(reconstructed),
            "actual_exponent": int(exponent) - 127}


def simulate_fp8_e4m3(value):
    sign = 1 if value < 0 else 0
    abs_val = abs(value)
    max_val = 448.0
    abs_val = min(abs_val, max_val)
    if abs_val == 0:
        return {"sign": sign, "exponent": 0, "mantissa": 0, "value": 0.0,
                "exponent_bits": "0000", "mantissa_bits": "000"}
    exp = int(np.floor(np.log2(abs_val)))
    exp = max(-6, min(8, exp))
    mantissa_val = abs_val / (2.0 ** exp) - 1.0
    mantissa_quant = round(mantissa_val * 8) / 8
    mantissa_quant = max(0, min(0.875, mantissa_quant))
    reconstructed = (1.0 + mantissa_quant) * (2.0 ** exp)
    if sign:
        reconstructed = -reconstructed
    mantissa_int = int(round(mantissa_quant * 8))
    return {"sign": sign, "exponent": exp + 7, "mantissa": mantissa_int,
            "exponent_bits": format(exp + 7, '04b'),
            "mantissa_bits": format(mantissa_int, '03b'),
            "value": float(reconstructed),
            "actual_exponent": exp}


def display_format_comparison(value):
    fp32 = float_to_fp32_bits(value)
    fp16 = float_to_fp16_bits(value)
    bf16 = float_to_bf16_bits(value)
    fp8 = simulate_fp8_e4m3(value)

    print(f"\n  Value: {value}")
    print(f"  {'Format':<8} {'Stored Value':>14} {'Error':>12} {'Sign':>5} {'Exp Bits':>10} {'Man Bits':>25}")
    print(f"  {'-'*76}")
    print(f"  {'FP32':<8} {fp32['value']:>14.6f} {abs(fp32['value'] - value):>12.8f} {fp32['sign']:>5} {fp32['exponent_bits']:>10} {fp32['mantissa_bits']:>25}")
    print(f"  {'FP16':<8} {fp16['value']:>14.6f} {abs(fp16['value'] - value):>12.8f} {fp16['sign']:>5} {fp16['exponent_bits']:>10} {fp16['mantissa_bits']:>25}")
    print(f"  {'BF16':<8} {bf16['value']:>14.6f} {abs(bf16['value'] - value):>12.8f} {bf16['sign']:>5} {bf16['exponent_bits']:>10} {bf16['mantissa_bits']:>25}")
    print(f"  {'FP8e4m3':<8} {fp8['value']:>14.6f} {abs(fp8['value'] - value):>12.8f} {fp8['sign']:>5} {fp8['exponent_bits']:>10} {fp8['mantissa_bits']:>25}")
```

### 第 2 步:对称量化,逐张量与逐通道(Passo 2: Quantização simétrica (Por tensor e por canal))

实现 básica quantificação operação.                                                                                                                                                                                                                                                           

```python
def quantize_symmetric(tensor, num_bits=8):
    qmin = -(2 ** (num_bits - 1))
    qmax = 2 ** (num_bits - 1) - 1
    abs_max = np.max(np.abs(tensor))
    if abs_max == 0:
        return np.zeros_like(tensor, dtype=np.int32), 1.0
    scale = abs_max / qmax
    quantized = np.clip(np.round(tensor / scale), qmin, qmax).astype(np.int32)
    return quantized, float(scale)


def dequantize_symmetric(quantized, scale):
    return quantized.astype(np.float64) * scale


def quantize_per_channel(tensor, num_bits=8, axis=0):
    qmin = -(2 ** (num_bits - 1))
    qmax = 2 ** (num_bits - 1) - 1

    if axis == 0:
        abs_max = np.max(np.abs(tensor), axis=1, keepdims=True)
    else:
        abs_max = np.max(np.abs(tensor), axis=0, keepdims=True)

    abs_max = np.where(abs_max == 0, 1.0, abs_max)
    scales = abs_max / qmax
    quantized = np.clip(np.round(tensor / scales), qmin, qmax).astype(np.int32)
    return quantized, scales.squeeze()


def dequantize_per_channel(quantized, scales, axis=0):
    if axis == 0:
        return quantized.astype(np.float64) * scales.reshape(-1, 1)
    else:
        return quantized.astype(np.float64) * scales.reshape(1, -1)


def quantize_asymmetric(tensor, num_bits=8):
    qmin = 0
    qmax = 2 ** num_bits - 1
    t_min = np.min(tensor)
    t_max = np.max(tensor)
    if t_max == t_min:
        return np.zeros_like(tensor, dtype=np.int32), 1.0, 0
    scale = (t_max - t_min) / (qmax - qmin)
    zero_point = int(np.round(qmin - t_min / scale))
    zero_point = max(qmin, min(qmax, zero_point))
    quantized = np.clip(np.round(tensor / scale + zero_point), qmin, qmax).astype(np.int32)
    return quantized, float(scale), int(zero_point)


def dequantize_asymmetric(quantized, scale, zero_point):
    return (quantized.astype(np.float64) - zero_point) * scale
```

### 第 3 步:质量测量(Passo 3: Medida da Qualidade)

衡量量化丢失多少信息:计算原张量与重建张量之间的均方差(Mean Square Error,MSE)、信噪比(Signal-to-Noise Ratio,SNR)和余弦相似度(Cosine Similarity)。

```python
def quantization_error(original, reconstructed):
    diff = original - reconstructed
    mse = float(np.mean(diff ** 2))
    rmse = float(np.sqrt(mse))
    max_error = float(np.max(np.abs(diff)))
    signal_power = float(np.mean(original ** 2))
    snr_db = 10 * np.log10(signal_power / max(mse, 1e-20))

    orig_flat = original.flatten()
    recon_flat = reconstructed.flatten()
    norm_orig = np.linalg.norm(orig_flat)
    norm_recon = np.linalg.norm(recon_flat)
    if norm_orig == 0 or norm_recon == 0:
        cosine_sim = 0.0
    else:
        cosine_sim = float(np.dot(orig_flat, recon_flat) / (norm_orig * norm_recon))

    return {"mse": mse, "rmse": rmse, "max_error": max_error,
            "snr_db": float(snr_db), "cosine_similarity": cosine_sim}


def compare_quantization_methods(tensor, num_bits=8):
    q_pt, s_pt = quantize_symmetric(tensor, num_bits)
    recon_pt = dequantize_symmetric(q_pt, s_pt)
    err_pt = quantization_error(tensor, recon_pt)

    q_pc, s_pc = quantize_per_channel(tensor, num_bits, axis=0)
    recon_pc = dequantize_per_channel(q_pc, s_pc, axis=0)
    err_pc = quantization_error(tensor, recon_pc)

    q_asym, s_asym, zp = quantize_asymmetric(tensor, num_bits)
    recon_asym = dequantize_asymmetric(q_asym, s_asym, zp)
    err_asym = quantization_error(tensor, recon_asym)

    print(f"\n  Quantization Comparison ({num_bits}-bit, tensor shape {tensor.shape}):")
    print(f"  {'Method':<20} {'MSE':>12} {'SNR (dB)':>10} {'Cosine Sim':>12} {'Max Error':>12}")
    print(f"  {'-'*68}")
    print(f"  {'Per-tensor sym':<20} {err_pt['mse']:>12.8f} {err_pt['snr_db']:>10.2f} {err_pt['cosine_similarity']:>12.8f} {err_pt['max_error']:>12.8f}")
    print(f"  {'Per-channel sym':<20} {err_pc['mse']:>12.8f} {err_pc['snr_db']:>10.2f} {err_pc['cosine_similarity']:>12.8f} {err_pc['max_error']:>12.8f}")
    print(f"  {'Asymmetric':<20} {err_asym['mse']:>12.8f} {err_asym['snr_db']:>10.2f} {err_asym['cosine_similarity']:>12.8f} {err_asym['max_error']:>12.8f}")

    return {"per_tensor": err_pt, "per_channel": err_pc, "asymmetric": err_asym}
```

### 第 4 步:扫描位宽(Passo 4: Esvaziamento de largura de bits)

Para diferentes níveis de largura (2,3,4,8,16) quantificar a mesma quantidade, e medir a qualidade de cada nível, para determinar a posição da queda da qualidade.

```python
def bit_width_sweep(tensor):
    print(f"\n  Bit-Width Sweep (tensor shape {tensor.shape}):")
    print(f"  {'Bits':>6} {'Levels':>8} {'MSE':>14} {'SNR (dB)':>10} {'Cosine Sim':>12} {'Compression':>12}")
    print(f"  {'-'*64}")

    results = []
    for bits in [2, 3, 4, 8, 16]:
        q, s = quantize_per_channel(tensor, bits, axis=0)
        recon = dequantize_per_channel(q, s, axis=0)
        err = quantization_error(tensor, recon)
        levels = 2 ** bits
        compression = 32.0 / bits

        print(f"  {bits:>6} {levels:>8} {err['mse']:>14.8f} {err['snr_db']:>10.2f} {err['cosine_similarity']:>12.8f} {compression:>11.1f}x")
        results.append({"bits": bits, "levels": levels, "error": err, "compression": compression})

    return results
```

### 第 5 步: sensibilidade实验(Étodo 5: Experimento de sensibilidade)

模拟量化 Transformer's different parts, measure which components are most sensitive. 模拟量化变压器的不同部分,衡量哪些组件最敏感. 模拟量化变压器的不同部分,衡量哪些组件最敏感.

```python
def simulate_transformer_layer(input_data, weights, kv_scale=1.0):
    hidden = input_data @ weights["qkv"]
    seq_len = hidden.shape[1]
    d_model = weights["qkv"].shape[1] // 3
    q, k, v = hidden[:, :, :d_model], hidden[:, :, d_model:2*d_model], hidden[:, :, 2*d_model:]

    attn_scores = (q @ k.transpose(0, 2, 1)) / np.sqrt(d_model) * kv_scale
    attn_max = np.max(attn_scores, axis=-1, keepdims=True)
    attn_exp = np.exp(attn_scores - attn_max)
    attn_weights = attn_exp / np.sum(attn_exp, axis=-1, keepdims=True)

    attn_output = attn_weights @ v
    output = attn_output @ weights["out"]
    return output, {"q": q, "k": k, "v": v, "attn_scores": attn_scores,
                    "attn_weights": attn_weights, "attn_output": attn_output}


def sensitivity_experiment(batch_size=2, seq_len=16, d_model=64, num_bits=8):
    np.random.seed(42)
    input_data = np.random.randn(batch_size, seq_len, d_model) * 0.1

    weights = {
        "qkv": np.random.randn(d_model, 3 * d_model) * (2.0 / d_model) ** 0.5,
        "out": np.random.randn(d_model, d_model) * (2.0 / d_model) ** 0.5,
    }

    baseline_output, baseline_internals = simulate_transformer_layer(input_data, weights)

    experiments = {}

    q_qkv, s_qkv = quantize_per_channel(weights["qkv"], num_bits, axis=0)
    q_out, s_out = quantize_per_channel(weights["out"], num_bits, axis=0)
    quantized_weights = {
        "qkv": dequantize_per_channel(q_qkv, s_qkv, axis=0),
        "out": dequantize_per_channel(q_out, s_out, axis=0),
    }
    weight_quant_output, _ = simulate_transformer_layer(input_data, quantized_weights)
    experiments["Weights only"] = quantization_error(baseline_output, weight_quant_output)

    _, fresh_internals = simulate_transformer_layer(input_data, weights)
    q_act, s_act = quantize_per_channel(
        fresh_internals["attn_output"].reshape(-1, d_model), num_bits, axis=0
    )
    quant_attn_out = dequantize_per_channel(q_act, s_act, axis=0).reshape(batch_size, seq_len, d_model)
    act_quant_output = quant_attn_out @ weights["out"]
    experiments["Activations only"] = quantization_error(baseline_output, act_quant_output)

    q_k, s_k = quantize_per_channel(fresh_internals["k"].reshape(-1, d_model), num_bits, axis=0)
    q_v, s_v = quantize_per_channel(fresh_internals["v"].reshape(-1, d_model), num_bits, axis=0)
    quant_k = dequantize_per_channel(q_k, s_k, axis=0).reshape(batch_size, seq_len, d_model)
    quant_v = dequantize_per_channel(q_v, s_v, axis=0).reshape(batch_size, seq_len, d_model)
    attn_scores_kv = (fresh_internals["q"] @ quant_k.transpose(0, 2, 1)) / np.sqrt(d_model)
    attn_max_kv = np.max(attn_scores_kv, axis=-1, keepdims=True)
    attn_exp_kv = np.exp(attn_scores_kv - attn_max_kv)
    attn_weights_kv = attn_exp_kv / np.sum(attn_exp_kv, axis=-1, keepdims=True)
    kv_quant_output = (attn_weights_kv @ quant_v) @ weights["out"]
    experiments["KV cache only"] = quantization_error(baseline_output, kv_quant_output)

    noise_scale = np.std(fresh_internals["attn_scores"]) * 0.05
    noisy_scores = fresh_internals["attn_scores"] + np.random.randn(*fresh_internals["attn_scores"].shape) * noise_scale
    noisy_max = np.max(noisy_scores, axis=-1, keepdims=True)
    noisy_exp = np.exp(noisy_scores - noisy_max)
    noisy_weights = noisy_exp / np.sum(noisy_exp, axis=-1, keepdims=True)
    attn_quant_output = (noisy_weights @ fresh_internals["v"]) @ weights["out"]
    experiments["Attention logits (5% noise)"] = quantization_error(baseline_output, attn_quant_output)

    print(f"\n  Sensitivity Experiment ({num_bits}-bit quantization):")
    print(f"  {'Component':<30} {'MSE':>14} {'SNR (dB)':>10} {'Cosine Sim':>12}")
    print(f"  {'-'*68}")
    for name, err in sorted(experiments.items(), key=lambda x: x[1]["mse"]):
        print(f"  {name:<30} {err['mse']:>14.8f} {err['snr_db']:>10.2f} {err['cosine_similarity']:>12.8f}")

    return experiments
```

### 第 6 步:模拟 GPTQ(Passo 6: Simulação de GPTQ)

GPTQ Cada vez que quantificar uma linha, e usar o oceano em sua matriz para decidir como distribuir os erros.

```python
def simulated_gptq(weight_matrix, calibration_inputs, num_bits=4):
    n_in, n_out = weight_matrix.shape
    qmin = -(2 ** (num_bits - 1))
    qmax = 2 ** (num_bits - 1) - 1

    H = np.zeros((n_in, n_in))
    for x in calibration_inputs:
        x = x.reshape(-1, 1) if x.ndim == 1 else x
        for row in range(x.shape[0]):
            xi = x[row].reshape(-1, 1)
            H += xi @ xi.T
    H /= len(calibration_inputs)
    H += np.eye(n_in) * 1e-4

    weight_importance = np.diag(H)

    quantized = np.zeros_like(weight_matrix, dtype=np.int32)
    scales = np.zeros(n_out)
    errors = np.zeros(n_out)

    W = weight_matrix.copy()

    for col in range(n_out):
        w_col = W[:, col]
        abs_max = np.max(np.abs(w_col))
        if abs_max == 0:
            scales[col] = 1.0
            continue
        scale = abs_max / qmax
        scales[col] = scale

        q_col = np.clip(np.round(w_col / scale), qmin, qmax).astype(np.int32)
        quantized[:, col] = q_col

        quant_error = w_col - q_col * scale
        errors[col] = np.sqrt(np.mean(quant_error ** 2))

        if col < n_out - 1:
            importance_weights = weight_importance / (np.max(weight_importance) + 1e-10)
            for next_col in range(col + 1, min(col + 4, n_out)):
                compensation = quant_error * importance_weights * 0.1
                W[:, next_col] += compensation

    return quantized, scales, {"column_errors": errors,
                               "mean_error": float(np.mean(errors)),
                               "max_error": float(np.max(errors))}


def dequantize_gptq(quantized, scales):
    result = np.zeros_like(quantized, dtype=np.float64)
    for col in range(quantized.shape[1]):
        result[:, col] = quantized[:, col] * scales[col]
    return result
```

### 第 7 步:模拟 AWQ(Passo 7: Simulação de AWQ)

AWQ                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                            

```python
def simulated_awq(weight_matrix, calibration_inputs, num_bits=4, salient_fraction=0.01):
    n_in, n_out = weight_matrix.shape
    qmin = -(2 ** (num_bits - 1))
    qmax = 2 ** (num_bits - 1) - 1

    activation_magnitudes = np.zeros(n_in)
    for x in calibration_inputs:
        if x.ndim == 1:
            activation_magnitudes += np.abs(x)
        else:
            activation_magnitudes += np.mean(np.abs(x), axis=0)
    activation_magnitudes /= len(calibration_inputs)

    n_salient = max(1, int(n_in * salient_fraction))
    salient_indices = np.argsort(activation_magnitudes)[-n_salient:]

    scale_factors = np.ones(n_in)
    for idx in salient_indices:
        col_max = np.max(np.abs(weight_matrix[idx, :]))
        if col_max > 0:
            scale_factors[idx] = min(4.0, 1.0 / (col_max + 1e-8) * np.mean(np.abs(weight_matrix)))

    scaled_weights = weight_matrix * scale_factors.reshape(-1, 1)

    quantized, scales = quantize_per_channel(scaled_weights, num_bits, axis=0)
    dequantized = dequantize_per_channel(quantized, scales, axis=0)

    result = dequantized / scale_factors.reshape(-1, 1)

    err = quantization_error(weight_matrix, result)

    return result, {"salient_indices": salient_indices,
                    "scale_factors": scale_factors[salient_indices],
                    "error": err,
                    "n_salient": n_salient}
```

### 第 8 步:完整流水线(Passo 8: Pipeline completa)

 Conectar todos os componentes, em uma mesma massa de peso em comparação com a simples quantificação  por via quantificação  GPTQ e AWQ

```python
def full_quantization_comparison(d_in=256, d_out=512, num_bits=4, n_calibration=32):
    np.random.seed(42)

    weight = np.random.randn(d_in, d_out) * 0.02
    outlier_rows = np.random.choice(d_in, size=5, replace=False)
    weight[outlier_rows] *= 10

    calibration = [np.random.randn(8, d_in) * 0.1 for _ in range(n_calibration)]

    q_naive, s_naive = quantize_symmetric(weight, num_bits)
    recon_naive = dequantize_symmetric(q_naive, s_naive)
    err_naive = quantization_error(weight, recon_naive)

    q_pc, s_pc = quantize_per_channel(weight, num_bits, axis=0)
    recon_pc = dequantize_per_channel(q_pc, s_pc, axis=0)
    err_pc = quantization_error(weight, recon_pc)

    q_gptq, s_gptq, gptq_info = simulated_gptq(weight, calibration, num_bits)
    recon_gptq = dequantize_gptq(q_gptq, s_gptq)
    err_gptq = quantization_error(weight, recon_gptq)

    recon_awq, awq_info = simulated_awq(weight, calibration, num_bits)
    err_awq = awq_info["error"]

    print(f"\n  Full Quantization Comparison ({num_bits}-bit, {d_in}x{d_out} matrix)")
    print(f"  Matrix has {len(outlier_rows)} outlier rows (10x scale)")
    print()
    print(f"  {'Method':<20} {'MSE':>14} {'SNR (dB)':>10} {'Cosine Sim':>12}")
    print(f"  {'-'*58}")
    print(f"  {'Naive per-tensor':<20} {err_naive['mse']:>14.8f} {err_naive['snr_db']:>10.2f} {err_naive['cosine_similarity']:>12.8f}")
    print(f"  {'Per-channel':<20} {err_pc['mse']:>14.8f} {err_pc['snr_db']:>10.2f} {err_pc['cosine_similarity']:>12.8f}")
    print(f"  {'Simulated GPTQ':<20} {err_gptq['mse']:>14.8f} {err_gptq['snr_db']:>10.2f} {err_gptq['cosine_similarity']:>12.8f}")
    print(f"  {'Simulated AWQ':<20} {err_awq['mse']:>14.8f} {err_awq['snr_db']:>10.2f} {err_awq['cosine_similarity']:>12.8f}")

    test_input = np.random.randn(4, d_in) * 0.1
    baseline = test_input @ weight
    output_naive = test_input @ recon_naive
    output_pc = test_input @ recon_pc
    output_gptq = test_input @ recon_gptq
    output_awq = test_input @ recon_awq

    print(f"\n  End-to-End Output Error (matmul with test input):")
    print(f"  {'Method':<20} {'Output MSE':>14} {'Output Cosine':>14}")
    print(f"  {'-'*50}")
    for name, output in [("Naive", output_naive), ("Per-channel", output_pc),
                          ("GPTQ", output_gptq), ("AWQ", output_awq)]:
        out_err = quantization_error(baseline, output)
        print(f"  {name:<20} {out_err['mse']:>14.8f} {out_err['cosine_similarity']:>14.8f}")

    return {"naive": err_naive, "per_channel": err_pc, "gptq": err_gptq, "awq": err_awq}


def memory_calculator(num_params_billions, bits_per_param):
    bytes_per_param = bits_per_param / 8
    total_bytes = num_params_billions * 1e9 * bytes_per_param
    total_gb = total_bytes / (1024 ** 3)
    return total_gb


def print_memory_table():
    print("\n  Memory Requirements by Model and Precision:")
    print(f"  {'Model':<15} {'FP32':>8} {'FP16':>8} {'FP8':>8} {'INT8':>8} {'INT4':>8} {'INT2':>8}")
    print(f"  {'-'*64}")
    for name, params in [("7B", 7), ("13B", 13), ("34B", 34), ("70B", 70), ("405B", 405)]:
        fp32 = memory_calculator(params, 32)
        fp16 = memory_calculator(params, 16)
        fp8 = memory_calculator(params, 8)
        int8 = memory_calculator(params, 8)
        int4 = memory_calculator(params, 4)
        int2 = memory_calculator(params, 2)
        print(f"  {name:<15} {fp32:>7.1f}G {fp16:>7.1f}G {fp8:>7.1f}G {int8:>7.1f}G {int4:>7.1f}G {int2:>7.1f}G")


if __name__ == "__main__":
    np.random.seed(42)

    print("=" * 70)
    print("QUANTIZATION: MAKING MODELS FIT")
    print("=" * 70)

    print("\nSTEP 1: Number Format Comparison")
    print("-" * 50)
    for val in [0.1, 3.14159, -0.00073, 42.5, 0.0000012]:
        display_format_comparison(val)

    print("\n\nSTEP 2: Memory Requirements")
    print("-" * 50)
    print_memory_table()

    print("\n\nSTEP 3: Quantization Methods Comparison")
    print("-" * 50)
    weight_matrix = np.random.randn(128, 256) * 0.02
    weight_matrix[0] *= 15
    weight_matrix[42] *= 8
    compare_quantization_methods(weight_matrix, num_bits=8)
    compare_quantization_methods(weight_matrix, num_bits=4)

    print("\n\nSTEP 4: Bit-Width Sweep")
    print("-" * 50)
    sweep_tensor = np.random.randn(64, 128) * 0.05
    bit_width_sweep(sweep_tensor)

    print("\n\nSTEP 5: Sensitivity Experiment")
    print("-" * 50)
    print("\n  INT8:")
    sensitivity_experiment(num_bits=8)
    print("\n  INT4:")
    sensitivity_experiment(num_bits=4)

    print("\n\nSTEP 6: GPTQ vs AWQ vs Naive (INT4)")
    print("-" * 50)
    full_quantization_comparison(d_in=256, d_out=512, num_bits=4)

    print("\n\nSTEP 7: Distribution Analysis")
    print("-" * 50)
    np.random.seed(0)
    simulated_weights = np.random.randn(1000) * 0.02
    abs_vals = np.abs(simulated_weights)
    pct_in_range = np.mean(abs_vals < 0.1) * 100
    print(f"\n  Simulated weight distribution (1000 params, std=0.02):")
    print(f"  Weights in [-0.1, 0.1]: {pct_in_range:.1f}%")
    print(f"  Weights in [-0.05, 0.05]: {np.mean(abs_vals < 0.05) * 100:.1f}%")
    print(f"  Weights in [-0.01, 0.01]: {np.mean(abs_vals < 0.01) * 100:.1f}%")
    print(f"  Max absolute value: {np.max(abs_vals):.6f}")
    print(f"  Mean absolute value: {np.mean(abs_vals):.6f}")

    histogram = np.histogram(simulated_weights, bins=20)
    print(f"\n  Weight histogram:")
    max_count = max(histogram[0])
    for i in range(len(histogram[0])):
        bar_len = int(histogram[0][i] / max_count * 40)
        lo = histogram[1][i]
        hi = histogram[1][i + 1]
        print(f"  [{lo:>7.4f}, {hi:>7.4f}] {'#' * bar_len} ({histogram[0][i]})")

    print("\n\n" + "=" * 70)
    print("DONE")
    print("=" * 70)
```

## 实际应用(Use It)

### GPTQModel 量化

```python
# pip install gptqmodel
# from gptqmodel import GPTQConfig, GPTQModel
#
# model_id = "meta-llama/Llama-3.1-8B"
# quant_config = GPTQConfig(bits=4, group_size=128)
#
# model = GPTQModel.load(model_id, quant_config)
# model.quantize(calibration_texts[:128], batch_size=1)
# model.save("llama-8b-gptq-int4")
```

### Utilize LLM Compressor 量化为 AWQ 格式

```python
# pip install llmcompressor
# from transformers import AutoModelForCausalLM, AutoTokenizer
# from llmcompressor import oneshot
# from llmcompressor.modifiers.quantization import QuantizationModifier
# from llmcompressor.modifiers.transform.awq import AWQModifier
#
# model_id = "meta-llama/Llama-3.1-8B"
# model = AutoModelForCausalLM.from_pretrained(model_id)
# tokenizer = AutoTokenizer.from_pretrained(model_id)
#
# recipe = [
#     AWQModifier(duo_scaling="both"),
#     QuantizationModifier(ignore=["lm_head"], scheme="W4A16_ASYM", targets=["Linear"]),
# ]
# oneshot(
#     model=model,
#     dataset="perfectblend",
#     splits="train[:512]",
#     recipe=recipe,
#     max_seq_length=512,
#     num_calibration_samples=256,
# )
# model.save_pretrained("llama-8b-awq-int4", save_compressed=True)
# tokenizer.save_pretrained("llama-8b-awq-int4")
```

Os dois métodos utilizados inicialmente são os instrumentos AutoGPTQ e AutoAWQ  já foram arquivados; o GPTQModel e o Compressor LLM são ainda instrumentos de manutenção posteriores.

### 转换为 GGUF(Converter para GGUF)

```bash
# git clone https://github.com/ggml-org/llama.cpp
# cmake -S llama.cpp -B llama.cpp/build && cmake --build llama.cpp/build --config Release
# pip install -r llama.cpp/requirements.txt
# hf download meta-llama/Llama-3.1-8B --local-dir Llama-3.1-8B
# python llama.cpp/convert_hf_to_gguf.py Llama-3.1-8B --outtype f16 --outfile llama-8b-f16.gguf
# llama.cpp/build/bin/llama-quantize llama-8b-f16.gguf llama-8b-q4km.gguf Q4_K_M
# llama.cpp/build/bin/llama-server -m llama-8b-q4km.gguf -c 4096 -ngl 99
```

转换器不提供 K-quant 输出(`--outtype` aceitar `f32`- Não.`f16`- Não.`bf16`- Não.`q8_0`- Não.`tq1_0`- Não.`tq2_0`Ou `auto`), portanto, é necessário utilizar `llama-quantize`生成 Q4_K_M 文件。

### 部署量化模型服务 (Servir modelos quantizados)

```python
# pip install vllm
# vllm serve llama-8b-awq-int4 --max-model-len 8192
```

VLLM Orig生 suport AWQ 和 GPTQ 模型,并从检查点配置中读取量化方法,因此无需传入 `--quantization`参数── é executado em um processo de rectangular multiplicação, e em KV 缓存使用分页注意力── em H100 上使用 FP8 时,添加 `--quantization fp8_per_tensor`, que pode ser quantificada durante a carga em relação ao peso do ponto de inspecção de 16 pontos.

## 交付成果(Enviá-lo)

本课产 出 `outputs/skill-quantization.md`, é um quadro de decisão para a estratégia de seleção de quantificação adequada.

## 练习(Exercícios)

1. 实现分组量化 (分组量化) ∼ Não em cada canal é usado um fator de aglutinação, mas em cada canal é usado um fator de aglutinação de 128 fator de aglutinação, cada um com um fator de aglutinação ∼ é o método de adoção real de GPTQ e AWQ ∼ em uma mesma massa de aglutinação de 32、64、128 和 256 ∼ é usado em um grupo de aglutinação de massa, mas o volume é maior, mas o volume de aglutinação também é maior ∼

2. Construir um mediador de precisão mistura. Forçará a primeira e última camadas de uma rede de várias camadas, que serão mediadas para INT4 e INT4 e INT8 em comparação com a qualidade de saída de um terminal para outro.

3. Para quantificar o treinamento de percepção realizar uma estimadora direta (STE) ⋅ em uma simples rede de dois níveis de rede para ser utilizada para regressão de missões de propagação inserir a manipulação de quantificação e a operação de anti- quantificação ⋅ comparar o treinamento comum após a reformulação do modelo PTQ para o INT4, com a perda final do modelo QAT desde o início ⋅

4. 参考 LLM.int8() 构建离群值感知量化器──检测激活幅度超过平均值 6倍的通道,使这些通道保持FP16,其余量化为INT8──在第五步的变压器层上,使用不同离群值(3 倍、6 倍、10 倍) 测量端到端质量──

5. 实现量化质量仪表板──给定权重矩阵,计算并显示权重分布直方图、量化差分布、逐通缩因子、量化最差通道(重建差最大),以及在100 随机输入上原始与量化输出间的余弦相似性──识别哪些通道应保留更高精度──

## 关键术语(Condimentos-chave)

| 术语 | 常见说法 | 实际含义 |
|------|----------------|----------------------|
| FP16 | “半精度（Half Precision）” | 16 位浮点数，5 位指数、10 位尾数，最大值 65,504，标准推理格式 |
| BF16 | “Brain 浮点数” | 16 位浮点数，8 位指数（范围与 FP32 相同）、7 位尾数，由 Google 为训练设计 |
| FP8 | “8 位浮点数” | 两个变体：E4M3（推理，精度更高）与 E5M2（训练，范围更大），H100 原生支持 |
| INT8 | “8 位整数” | 从 -128 到 127 的 256 个等间距值，需要缩放因子从浮点数映射 |
| INT4 | “4 位整数” | 共 16 个等级，需要复杂方法（GPTQ、AWQ）维持质量 |
| 逐通道量化（Per-channel Quantization） | “每行一个缩放因子” | 每个输出通道单独使用缩放因子，而非整个张量共用一个，大幅降低误差 |
| GPTQ | “海森矩阵方法” | 利用二阶信息最小化输出误差的训练后量化，一次处理一层 |
| AWQ | “激活感知” | 量化前缩放显著权重（与较大激活值相乘的权重），以保护它们 |
| GGUF | “llama.cpp 格式” | 含混合精度层的自包含模型文件，为 CPU 和 Apple Silicon 推理优化 |
| 训练后量化（PTQ） | “训练完再量化” | 无需重训，将已训练模型的权重转为低精度；速度快，但极限压缩时受限 |
| 量化感知训练（QAT） | “边训练边量化” | 在前向传播中插入伪量化，使模型学会容忍舍入，在 INT4/INT2 下更好 |
| 校准数据（Calibration Data） | “那 128 个样本” | 用于运行模型并计算激活统计的小型数据集，以设定缩放因子 |
| 缩放因子（Scale Factor） | “乘数” | 在浮点范围与整数范围间转换：`float_val = int_val * scale` |
| 困惑度差值（Perplexity Delta） | “差了多少” | 原模型与量化模型的困惑度差，< 0.5 为优秀，> 2.0 表示有问题 |

## 延伸阅读(Ler mais)

- [Frantar 等，2022：《GPTQ：生成式预训练 Transformer 的精确训练后量化》](https://arxiv.org/abs/2210.17323): através da ajuda do ocean矩阵 para orientar o peso, tornar a quantificação e a implementação do modelo de linguagem INT4
- [Lin 等，2023：《AWQ：用于大语言模型压缩与加速的激活感知权重量化》](https://arxiv.org/abs/2306.00978)A quantificação anterior através da redução de peso protege significativamente, o efeito é igual ou superior ao GPTQ
- [Dettmers 等，2022：《LLM.int8()：大规模 Transformer 的 8 位矩阵乘法》](https://arxiv.org/abs/2208.07339): Deixar o grupo característico manter a precisão misturada do FP16 INT8, alcançar a perda de qualidade do INT8  Recomendação
- [Xiao 等，2023：《SmoothQuant：大语言模型精确且高效的训练后量化》](https://arxiv.org/abs/2211.10438)A quantificação da dificuldade de transferir do valor de ativação para o peso, para realizar a implementação do W8A8
- [Micikevicius 等，2022：《深度学习的 FP8 格式》](https://arxiv.org/abs/2209.05433)NVIDIA、ARM e Intel  definição E4M3 e E5M2  Formatos de artigos, estes formatos já obtiveram H100 original support
