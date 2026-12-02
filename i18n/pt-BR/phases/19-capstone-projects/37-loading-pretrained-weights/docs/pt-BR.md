# 加载预训练权重 (carregando pesos treinados)

> A partir do zero, 1.24 bilhões de modelos de parâmetros precisam pesar o orçamento, o upload já publicado o ponto de inspeção é a operação diária.

**Type:** Build
**Languages:** Python
**Prerequisites:** 阶段 19 第 30 至 36 课
**Time:** ~90 分钟

## Objectivos de aprendizagem)

- Utilização `safetensors`Python 库读取 safetensors 文件,检查张量名称和形状──
- A partir de agora, cada um dos componentes do treinamento será projetado para o modelo GPT.
- 处理已发布 GPT-2 权重与本路线模型的两套不同名称约定:`wte/wpe/h.N.attn.c_attn/c_proj`和 `mlp.c_fc/c_proj`,对应本地 `tok_embed/pos_embed/blocks.N.attn.qkv/out_proj`和 `mlp.fc1/fc2`- Não.
- Antes de qualquer atribuição de peso ocorrer, o teste não rejeita a forma não correspondente, dá um erro claro.
- Utilizando o poder de re-carga gerar um breve período de escrita, confirmar que o termo vem da distribuição de pós-carga, e não da distribuição inicial de azar.

## 问题(O problema)

Os direitos publicados não são para sua estrutura, eles carregam o nome original da realização.`(2304, 768)`de `transformer.h.0.attn.c_attn.weight`E o teu modelo precisa de forma.`(2304, 768)`de `blocks.0.attn.qkv.weight`(o mesmo rectângulo adotando diferentes arranjos), ou modelo usando a forma de armazenamento em formato de transferência.`nn.Linear`O mesmo parâmetro tem três tipos de diferença de identidade: nome, forma, estrutura, carregador deve coordinar os três.

 Copiar o carregador de blocos de imagens de imagens de imagens de imagens de imagens de imagens de imagens de imagens de imagens de imagens de imagens de imagens de imagens de imagens de imagens de imagens de imagens de imagens de imagens de imagens de imagens de imagens de imagens de imagens de imagens de imagens de imagens de imagens de imagens de imagens de imagens de imagens de imagens de imagens de imagens de imagens de imagens de imagens de imagens de imagens de imagens de imagens de imagens de imagens de imagens de imagens de imagens de imagens de imagens de imagens de imagens de imagens de imagens de imagens de imagens de imagens de imagens de imagens de imagens de imagens de imagens de imagens de imagens de imagens de imagens de imagens de imagens de imagens de imagens de imagens de imagens de imagens de imagens de imagens de imagens de imagens de imagens de imagens de imagens de imagens de imagens de imagens de imagens de imagens de imagens de imagens de imagens de imagens de imagens de imagens de imagens de imagens de imagens de imagens de imagens de imagens de imagens de imagens de imagens de imagens de imagens de imagens de imagens de imagens de imagens de imagens de imagens de imagens de imagens de imagens de imagens de imagens de imagens de imagens de imagens de imagens de imagens de imagens de imagens de imagens de imagens de imagens de imagens de imagens de imagens de imagens de imagens de imagens de imagens de imagens de imagens de imagens de imagens de imagens de imagens de imagens de imagens de imagens de imagens de imagens de imagens de imagens de imagens de imagens de imagens de imagens de imagens de imagens de imagens de imagens de imagens de imagens de imagens de imagens de imagens de imagens de imagens de imagens de imagens de imagens de imagens de imagens de imagens de imagens de imagens de imagens`LoadReport`汇总命中、缺失和形状不匹配, deixe acontecer o que pode ser lido.

## 概念(O conceito)

```mermaid
flowchart LR
  SF[safetensors 文件<br/>gpt2-stub.safetensors] --> R[读取器<br/>safe_open]
  R --> N[参数名称迭代器]
  N --> M[名称映射器<br/>预训练 -> 本地]
  M --> S[形状检查]
  S -- 匹配 --> A[赋值张量<br/>在 torch.no_grad 下]
  S -- 不匹配 --> E[记录不匹配<br/>不赋值]
  A --> RP[LoadReport]
  E --> RP
  RP --> G[generate<br/>健全性检查样本]
```

名称映射器只是字符串到字符串的函数──形状检查只需要一个如果──赋值在 `torch.no_grad()`Em seguida, o sistema de controle automático (Autograd) não acompanha a operação de carga.

### GPT-2 命名约定 ((a convenção de nomeamento GPT-2)

已发布 GPT-2 权重使用如下名称:

| 预训练名称 | 形状 | 含义 |
|-----------------|-------|---------|
| `wte.weight` | (50257, 768) | 词元嵌入（Token embedding） |
| `wpe.weight` | (1024, 768) | 位置嵌入（Position embedding） |
| `h.N.ln_1.weight` | (768,) | 块 N 的 LayerNorm 1 缩放 |
| `h.N.ln_1.bias` | (768,) | 块 N 的 LayerNorm 1 平移 |
| `h.N.attn.c_attn.weight` | (768, 2304) | 融合 QKV 线性权重 |
| `h.N.attn.c_attn.bias` | (2304,) | 融合 QKV 线性偏置 |
| `h.N.attn.c_proj.weight` | (768, 768) | 注意力输出投影（Attention output projection） |
| `h.N.attn.c_proj.bias` | (768,) | 注意力输出投影偏置 |
| `h.N.ln_2.weight` | (768,) | LayerNorm 2 缩放 |
| `h.N.ln_2.bias` | (768,) | LayerNorm 2 平移 |
| `h.N.mlp.c_fc.weight` | (768, 3072) | MLP fc1 权重 |
| `h.N.mlp.c_fc.bias` | (3072,) | MLP fc1 偏置 |
| `h.N.mlp.c_proj.weight` | (3072, 768) | MLP fc2 权重 |
| `h.N.mlp.c_proj.bias` | (768,) | MLP fc2 偏置 |
| `ln_f.weight` | (768,) | 最终 LayerNorm 缩放 |
| `ln_f.bias` | (768,) | 最终 LayerNorm 平移 |

Há dois pontos que precisam ser considerados.`c_attn`- Não.`c_proj`- Não.`c_fc`线性层的矩阵存储方式相对于 `nn.Linear.weight`预期形式是转置的,载体在赋值时转置──语言模型头 (LM) 完全不在文件中:模型依赖与`wte`É um problema de peso.`wte`落位后, através de outro nome

### 本地命名约定 (Convenção local de nomeamento)

本路的模型使用描述性名称:

| 本地名称 | 含义 |
|------------|---------|
| `tok_embed.weight` | 词元嵌入 |
| `pos_embed.weight` | 位置嵌入 |
| `blocks.N.ln1.scale` | 块 N 的 LayerNorm 1 缩放 |
| `blocks.N.ln1.shift` | LayerNorm 1 平移 |
| `blocks.N.attn.qkv.weight` | 融合 QKV（Fused QKV） |
| `blocks.N.attn.qkv.bias` | 融合 QKV 偏置 |
| `blocks.N.attn.out_proj.weight` | 注意力输出投影 |
| `blocks.N.attn.out_proj.bias` | 输出投影偏置 |
| `blocks.N.ln2.scale` | LayerNorm 2 缩放 |
| `blocks.N.ln2.shift` | LayerNorm 2 平移 |
| `blocks.N.mlp.fc1.weight` | MLP fc1 |
| `blocks.N.mlp.fc1.bias` | MLP fc1 偏置 |
| `blocks.N.mlp.fc2.weight` | MLP fc2 |
| `blocks.N.mlp.fc2.bias` | MLP fc2 偏置 |
| `final_ln.scale` | 最终 LayerNorm 缩放 |
| `final_ln.shift` | 最终 LayerNorm 平移 |

映射是固定函数──本课以字典形式交付,供加载器代──

### 测试具(O acessório do tronco)

Real GPT-2 权重有0.5 GB──演示不下载它们,而是在第一次运行时生成小型安全感应器 测试具(Fixture): usar completamente o mesmo GPT-2 命名约定,形状适配 12块、d_model为192而非768的模型──具具有正确结构,可覆盖载体所有代码路径──将具换成真文件,载体无需修改即可工作──

```figure
cc-weight-remap
```

## 动手实现(Construir)

`code/main.py`实现:

- 第 35 课 `GPTModel`De pequeno número, fazer o curso independente completo.
- `make_pretrained_to_local(num_layers)`O que é que é o que é?
- `load_safetensors(model, path)`O que é o que é o que é o que é o que é o que é o que é o que é o que é o que é o que é o que é o que é o que é o que é o que é o que é o que é o que é o que é o que é o que é o que é o que é o que é o que é o que é o que é o que é o que é o que é o que é o que é o que é o que é o que é o que é o que é o que é?`torch.no_grad()`Baixa valor, volta.`LoadReport`- Não.
- `make_stub_safetensors(path, cfg)`O que é o que é o que é o que é o que é o que é o que é o que é o que é o que é o que é o que é o que é o que é o que é o que é o que é o que é o que é o que é o que é o que é o que é o que é o que é o que é o que é o que é o que é o que é o que é o que é o que é o que é o que é o que é.
- 演示:首次运行创建 `outputs/gpt2-stub.safetensors`, construir um novo modelo, registar um período de geração de um processo de inicialização, recarregar o documento, registar outro período de renovação, imprimir os dois, e verificar as suas diferenças, confirmar o carregamento real alterou o modelo,

运行:

```bash
python3 code/main.py
```

输出包括具路径、逐名称加载日志、`LoadReport`汇总、加载前后的续写, bem como a forma incompatível resultante de um erro de construção intencional injectado em um dispositivo, para cobrir o caminho de fracasso.

## 技术(Stack)

- `safetensors`提供磁盘格式与流式读取器──
- `torch`提供模型与赋值数学──
- Não uso`transformers`- Não.`huggingface_hub`, não发起网络调用──

## 实际生产模式 (patrões de produção em estado selvagem)

Três modos de fazer com que o carregador possa suportar o peso que você não gerou.

**任何赋值前都先验证文件（Always validate the file before any assignment）。** abrir o arquivo, listar o nome de cada quantidade, tipo de dados e forma, executar o mapeamento completo e a inspeção de forma, tudo começou a ser valorizado apenas após o sucesso.

**每次赋值都记录源名称和目标名称（Log every assignment with the source name and the destination name）。**Quando aparecem as coisas, o diário diz-te qual é a quantidade de quantidade que caiu; senão só podes ler o livro.`LoadReport`Dados de seguimento`loaded`- Não.`missing`- Não.`unexpected`和 `shape_mismatch`Lista, e última impressão

**语言模型头是权重绑定别名，而非独立副本（The LM head is a weight tying alias, not a separate copy）。**Carrega`tok_embed`后设置 `model.lm_head.weight = model.tok_embed.weight`É o padrão.`lm_head.weight`参数,会破坏绑定,并使参数数量翻倍──

## 实际应用(Use It)

- GPT-2 文件(small / medium / large / xl)
- 更新名称映射后,同一模式可扩展至LLaMA、Mistral、Qwen 权重──形检查和报告保持不变──
- A produção saudável após a carga é rápida: se a amostra posterior parece a mesma que antes da carga, a carga é um modelo inalterado, o que significa que a câmara de mapeamento perdeu toda a quantidade de carga.

## 练习(Exercícios)

1. Para carregador adicionado`dtype`参数, em atribuição, cada quantidade será transformada em tipo de dados alvo`bfloat16`- Não.`float16`- Não.`float32`)。 confirmação `float32`O modelo pode ser reduzido para a precisão .`bfloat16`E ainda pode ser produzido.
2. 添加 `expected_layers`参数, rejeitarcarga `h.N`索引与模型 `num_layers`Não é preciso um ponto de verificação.
3. Para o carregador, a função de gerar 35 classes é inserida em dois tipos de função:
4. 添加导出路径:使用预训命名约定,将当前模型状态写入新安全感应器文件──往返加载,确认报告中形状不匹配数为零──
5. 扩展 `NAME_MAP`, processar LLaMA 命名约定(无偏置、RMSNorm、融合 qkv 布局), re-transferir o LLaMA 具上您生成的加载器──

## 关键术语(Condimentos-chave)

| 术语 | 常见说法 | 实际含义 |
|------|-----------------|------------------------|
| 名称映射（Name map） | “键重映射（Key remapping）” | 从预训练张量名称到本地参数名称的函数；通常是字典字面量，通过循环按层索引展开条目 |
| 形状不匹配（Shape mismatch） | “错误形状（Bad shape）” | 映射名称下存在预训练张量，但维度与本地参数不符；加载器拒绝赋值并记录二者 |
| 加载时转置（Transpose-on-load） | “Conv1d 布局（Conv1d layout）” | 已发布 GPT-2 的注意力与 MLP 投影按 nn.Linear 所需形式的转置存储；加载器赋值时转置 |
| 权重绑定别名（Weight tying alias） | “共享模型头（Shared LM head）” | 设置 model.lm_head.weight = model.tok_embed.weight，让模型头与嵌入共享存储；因此文件中没有模型头 |
| 加载报告（Load report） | “覆盖汇总（Coverage summary）” | 跟踪 loaded、missing、unexpected 和 shape_mismatch 列表的小型数据类；打印它可以判断加载是否成功 |

## 延伸阅读(Ler mais)

- 阶段 19 第 35 课: Receber o poder de construir.
- 阶段 19 第 36 课: gerar o mesmo ciclo de treinamento de configuração de pontos de inspecção.
- 阶段 10 第 11 课(量化):内存紧张时如何处理已加载权重──
- 阶段 10 第 13 课(construir um LLM completo 管线): em torno do ciclo de vida completo do carregamento e da sugestão.
