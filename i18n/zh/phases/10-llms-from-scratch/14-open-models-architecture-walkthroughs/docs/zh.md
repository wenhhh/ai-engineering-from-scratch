# 开放模型:架构详解(开放模型:建筑步行)

> 第四课,你从零构建了GPT-2小――2026年前沿开放模型仍然属于同一家族,只是做了五六项具体改动:使用RMSNorm 替代LayerNorm,SwiGLU 替代GELU,RoPE 替代学习式位置编码,GQA或MLA 替代完整MHA,并大规模采用混合专家 (混合专家,MoE) ─你已经掌握了数学覆盖率的95%──本课并列阅读L3、DeepSeek-V3、Mixtral、Qwen 和 Gemma,指出各个结构在哪里产生差异.

**Type:** Learn
**Languages:** Python (stdlib), Rust
**Prerequisites:** 阶段 10，第 04、05、12 课（预训练、扩展、推理）
**Time:** ~45 分钟

## 学习目标 (学习目标)

- 阅读Llama 3、Mistral、Mixtral、Gemma 2、Qwen 2.5 和DeepSeek-V3 的配置.
- 指出各模型对GPT-2小的具体结构变化,并从第一性原理说明理由
- 根据配置,计算任意开放模型的参数,关键值缓存大小和激活内存
- 根据延迟,内存和能力约束, 部署目标选择恰当的开放模型

## 问题问题问题

第四课,你用350行编译写了GPT-2形态模型――Llama 3 405B却有200页的技术报告,你直觉觉觉觉觉得两者完全不同,实际上不是. 这200页描述的是相同的结构,加上五六项理由充分修改,以及关于大量扩展的实现细节.

本课就是一个差异比较. 对每个主要开放模型家族,我们确实列出了对 GPT-2 变化的什么,为什么变化的什么,价格是什么.

实际收益是:当Meta发布Llama 5或DeepSeek发布V4,你不必重新建立认知模型――查看配置,知道哪些熟悉的设计选项发生变化,就能理解下游影响――2026年的架构由有限的工具组成,每个新模型只是选择不同的子集――

## 概念:概念

### 不变的核心 (不变的核心)

所有自归开放模型都共享以下结构:

- 词元嵌入矩阵(Token 嵌入矩阵,语音_尺寸 x 隐藏_dim) 』
- 解码器块堆叠:归一化、自注意力、残差、归一化、MLP、残差──
- 最终归纳与投影到语音大小的线性输出头,通常与嵌入共享权重.
- 原因掩码 (因果掩码) 和下一词元交叉损失 (因果掩码)

结构就是这些,其余都是可调整的设计选项.

### 真正变化的六个设计选项 (六个实际移动的节点)

每个前沿开放模型的2024-2026年,都在反复选择相同的六项设计:

1. **归一化（Normalization）。**层规则 -> RMS规则──
2. **位置编码（Positional Encoding）。**学习式绝对位置 -> RoPE,以及 YaRN、NTK等变体──
3. **激活函数（Activation）。** (GELU) ->  (SwiGLU)  (GELU)
4. **注意力头共享（Attention Head Sharing）。**美国国家安全局 -> GQA -> MQA -> MLA。
5. **稠密与稀疏 MLP（Dense vs Sparse MLP）。**密 -> 混合专家──
6. **预归一化位置（Pre-norm Placement）。**保留预归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归

其他内容,例如学习率调度,数据混合比例,批量大小和上下文长度,都在训练配置中,而不是架构中.

### 选项 1:均方根归归一化(Knob 1: RMSNorm)

层归归一化 (RMSNorm) 次减减平均值,除以标准差,缩放并平移.均方根归一化 (Rot Mean Square Normalization,RMSNorm) 仅保留缩放:

```math
\mathop{\mathrm{RMSNorm}}(x) = \frac{x}{\sqrt{\mathop{\mathrm{mean}}(x^2) + \epsilon}} \cdot \gamma
```

不减平均值,没有偏置,每个词元少一次矩阵乘法── 和 森里克 (Zhang 和 Sennrich) 认为它在机器翻译中效果与LayerNorm相当,却快 10%──现代开放模型都使用它──

代价:无――收益:少量吞吐量提升,代码更简单――

### 选项 2:旋转位置嵌入(Knob 2: RoPE)

模块无法推出到训练长度之外.

旋转位置嵌入 ([[旋转位置嵌入]] ,[[RoPE]],Su等,2021) 在注意点积之前,将每个Q和K向量按二维对旋转来注入位置信息。旋转角度是位置的确定性函数,因此无需学习,也没有表的使用完整问题。借缩技巧(NTK感知插值、YaRN),在8k 上下文上训练模型,可推理扩展到128k,只损失少量准确性。

```
q_rotated = rotate(q, angle(pos))
k_rotated = rotate(k, angle(pos))
score = q_rotated . k_rotated
```

石石石石石石石石石石石石石石石石石石石石石石石石石石石石石石石石石石石石石石石石石石石石石石石石石石石石石石石石石石石石石石石石石石石石石石石石石石石石石石石石石石石石石石石石石石石石石石石石石石石石石石石石石石石石石石石石石石石石石石石石石石石石石石石石石石石石石石石

### 选项 3: 瑞士 门控线性单元(Knob 3: SwiGLU)

 GPT-2 的 MLP 为`x -> gelu(xW1 + b1) -> (...)W2 + b2`〔Swish 门控线性单元〕 (Swish Gated Linear Unit,SwiGLU,Shazeer,2020) 将激活为门控乘积:

```math
\mathop{\mathrm{SwiGLU}}(x) = (xW_1) \cdot \mathop{\mathrm{sigmoid}}(xW_1) \cdot xV
```

以两个并行投影替换一个投影,由Swiss 激活进行门控――实测在单位参数困惑表现上更强――Llama 2 采用后,其他模型纷纷进步――MLP 隐藏维度通常设置为使总参数与原密MLP 匹配:GPT-2 使用若`ff_dim = 4 * hidden`快速使用`ff_dim = (2/3) * 4 * hidden = 8/3 * hidden`,我知道.

### 选项 4:注意力头共享(Knob 4:注意力头共享)

 GPT-2 使用**多头注意力（Multi-Head Attention，MHA）**每个头脑都有自己的Q、K、V投影.

**多查询注意力（Multi-Query Attention，MQA，Shazeer，2019）**让所有头发共享一个K和一个V――键值缓存缩小数_头倍,典型模型可缩小12到32倍――困难基准上的准确性略有下降――

**分组查询注意力（Grouped-Query Attention，GQA，Ainslie 等，2023）**是折中方案:Q 头划分为$G$组,组内共享一个K 和一个V──Llama 3 8B 使用 32 个Q头和 8 个KV头($G=8$),因此关键值缓存相对完整MHA缩小4倍.

**多头潜在注意力（Multi-Head Latent Attention，MLA，DeepSeek，2024）**为了实现高清的实现,将K和V 缩小为共享低级潜力表示,再按头投影回原.

| 方案 | KV 头 | 键值缓存 | 准确性 |
|--------|----------|----------|----------|
| MHA | num_heads | 完整 | 最好 |
| GQA | num_groups (G < num_heads) | 缩小 num_heads / G 倍 | 接近 MHA |
| MQA | 1 | 缩小 num_heads 倍 | 略有损失 |
| MLA | 潜在表示，逐头解压 | 小于 MQA | 接近 MHA |

对于超过13B参数的模型,GQA或MLA实际上已经成为必选项.

### 选项 5:混合专家(Knob 5:专家混合)

密密 MLP对每个词元激活全部参数――MOE MLP 每块包含K个专家,以及为每个词元选择顶-k专家 (通常是顶-2) 的路由器 (路由器) 只有所选专家的权力参与该词元的前向传播――

```
router_logits = xW_r
indices, weights = top_k(router_logits, k=2)
output = sum_i weights[i] * expert[indices[i]](x)
```

吸引力在于:可以拥有64个为7B的专家,总参数很大,但每个词元只运行其中2个,因此每个词元计算量与密7B模型相当――混合8x7B总参数为47B,每个词元仅激活13B;深度搜索V3总参数为671B,每个词元仅激活37B――

```mermaid
graph LR
    I["词元隐藏状态（Hidden State）"] --> R["路由器（Router）\n(linear -> softmax)"]
    R --> T["Top-k 选择"]
    T --> E1["专家 1\n(MLP)"]
    T --> E2["专家 2\n(MLP)"]
    T --> EN["专家 64\n(MLP，未使用)"]
    E1 --> S["加权求和（Weighted Sum）"]
    E2 --> S
    S --> O["输出（Output）"]

    style EN fill:#eeeeee,stroke:#999,color:#999
    style E1 fill:#1a1a2e,stroke:#51cf66,color:#fff
    style E2 fill:#1a1a2e,stroke:#51cf66,color:#fff
    style R fill:#1a1a2e,stroke:#e94560,color:#fff
```

优点:相同的计算量,更多参数,更大的容量──缺点:专家权重仍需要存储,所以服务需要显存高于等效密模型;路由器负载平衡困难;对齐时微调路由器本身就是一个研究领域──

### 选项 6:保留预归一化(Knob 6: 预规留)

原始变压器 在每个子层后应用层归化――从GPT-2起,每个开放模型都将其放在子层之前*――预归化――在深层网络中确实更容易训练,没有争议――

### 逐模型差异比较(模型对模型差异)

下表让这些差异具体化.

| 模型 | 年份 | 总参数 | 活跃参数 | 归一化 | 激活 | 位置 | 注意力 | MoE | 上下文 |
|-------|------|-------------|---------------|------|-----------|----------|-----------|-----|---------|
| GPT-2 Small | 2019 | 124M | 124M | LayerNorm | GELU | 学习式 | MHA (12 头) | 否 | 1k |
| Llama 3 8B | 2024 | 8B | 8B | RMSNorm | SwiGLU | RoPE | GQA (32/8) | 否 | 128k |
| Llama 3 70B | 2024 | 70B | 70B | RMSNorm | SwiGLU | RoPE | GQA (64/8) | 否 | 128k |
| Llama 3 405B | 2024 | 405B | 405B | RMSNorm | SwiGLU | RoPE | GQA (128/16) | 否 | 128k |
| Mistral 7B | 2023 | 7.2B | 7.2B | RMSNorm | SwiGLU | RoPE | GQA | 否 | 32k |
| Mixtral 8x7B | 2023 | 47B | 13B | RMSNorm | SwiGLU | RoPE | GQA | 是（8 个专家，top-2） | 32k |
| Gemma 2 9B | 2024 | 9B | 9B | RMSNorm (前置+后置) | GeGLU | RoPE + 滑动窗口 | GQA | 否 | 8k |
| Qwen 2.5 72B | 2024 | 72B | 72B | RMSNorm | SwiGLU | RoPE (YaRN) | GQA (64/8) | 否 | 128k |
| DeepSeek V2 236B | 2024 | 236B | 21B | RMSNorm | SwiGLU | RoPE | MLA | 是（160 个专家，top-6） | 128k |
| DeepSeek V3 | 2024 | 671B | 37B | RMSNorm | SwiGLU | RoPE | MLA | 是（256 个专家，top-8） | 128k |
| Spark-X2.5 4B | 2026 | 4.1B | 4.1B | RMSNorm | GeGLU | RoPE + 滑动窗口（3:1） | GQA（16/4），门控输出 | 否 | 1M |

逐列查看:RMSNorm 已普遍使用;SwiGLU或近亲GeGLU 已普遍使用;RoPE 已普遍使用;7B以上普遍使用GQA,除非由MLA 替代──高端模型的差异在于MoE──

### 阅读config.json(阅读一个config.json)

配置:

```
{
  "hidden_size": 4096,
  "intermediate_size": 14336,
  "num_hidden_layers": 32,
  "num_attention_heads": 32,
  "num_key_value_heads": 8,
  "max_position_embeddings": 131072,
  "rope_theta": 500000.0,
  "rms_norm_eps": 1e-5,
  "vocab_size": 128256
}
```

每个段落都应对你已经实现的内容.
较新的配置增加了几个会改变计算结果的字段,因此计算器在存在这些字段时会读取它们:

- `head_dim`没有什么比较.`hidden_size / num_attention_heads`时显式设置──Gemma 2 9B 的隐藏维度为 3584、头号为 16,但`head_dim`为256,因此它的Q投影是3584 x4096,而不是方阵.
- `tie_word_embeddings`语言建模头是否复用嵌入矩阵――Llama 3 8B 不共享权重,如果只计算一次嵌入,就会丢失525M个参数――
- `layer_types`与`sliding_window`哪些层关注完整上下文,哪些层关注最近的W 个词元――

- `hidden_size`入维度.
- `intermediate_size`密码:MLP 隐藏维度,为隐藏的3.5倍,来自SwiGLU 的计算.
- `num_hidden_layers`的深度.
- `num_attention_heads`们都在着.
- `num_key_value_heads` 头数  号
- `max_position_embeddings`训练上下文长度――
- `rope_theta`果:RoPE 基频──Meta 为长上下文外推,将它从默认 10k 扩大到 500k──
- `rms_norm_eps`值稳定性参数
- `vocab_size`词元数量

仅凭这些字段,就能计算总参数,关键值缓存和峰值激活内存.`code/main.py`,我知道.

### 激活内存预算 (激活内存预算)

参数超过数十亿后,激活值主导训练内存――使用梯度检查点 (度检查点) 时,预训练的经验公式为:

```
activation_mem ~ batch_size * seq_len * hidden_size * num_layers * bytes_per_element
```

拉马3 8B,批大小 1,序列长度 8192,BF16,32层,隐藏维度 4096:使用检查点时仅激活值约占8GB,不使用则为40GB──这是FlashAttention与环形注意力(环形注意力) 重要原因:它们改写注意力计算,使激活值装下来──

### 键值缓存预算(KV缓存预算)

最上下文 下推理:

```
kv_cache = 2 * num_layers * num_kv_heads * head_dim * max_seq_len * bytes_per_element
```

子,子,子,子,子,子,子,子,子,子,子,子,子,子,子,子,子,子,子,子,子,子,子,子,子,子,子,子,子,子,子,子,子,子,子,子,子,子,子,子,子,子,子,子,子,子,子,子,子,子,子,子,子,子,子,子,子,子,子,子,子,子,子,子,子,子,子,子,子,子,子,子,子,子,子,子,子,子,子,子,子,子,子,子,子,子,子,子,子,子,子,子,子,子,子,子,子,子,子,子,子,子,子,子,子,子,子,子,子,子,子,子,子,子,子,子,子,子,子,子,子,子,子,子,子,子,子,子,子,子,子,子,子
每个序列都是为`2 * 32 * 8 * 128 * 131072 * 2 = 17.2 GB`,我知道.

8B权重采用BF16为16GB──单个128k序列的键值缓存量大于权重──这种内存压力推动了GQA、MLA和键值缓存量化的研究──

这个公式假设每个层都会缓存整个序列.滑动窗口层只需要保存最近的W个词元,因此对于混合模型,总和按层加加加:

```
kv_cache = 2 * num_kv_heads * head_dim * bytes_per_element
           * (full_layers * max_seq_len + sliding_layers * min(W, max_seq_len))
```

光X2.5 4B 每一个全注意力层就搭配三个滑动窗口层$W = 512$):36层中有9个全注意层和27个滑动窗口层. 在其1M词元上下文下,每个序列在BF16中约为38.7GB(36GiB) ⋅如果所有36层都存储完整下文,则需要154.6GB(144GiB) ⋅几乎所有开销都来自全注意层,因此在看长上下文模型时,全注意层与滑动窗口的比例是最先读的数字.

### 各模型的优势场景 ((当每个模型赢得时)

- **单张 80GB GPU，不用 MoE**                                                                                                                                              
- **单节点（8 张 80GB），大容量**密开放模型中最高能力.
- **最强开放能力，接受 MoE 复杂度**查V3、混合8x22B──单位活跃浮点运算能力最佳──
- **长上下文需求**                                                                                                                                                                                                                                                              
- **低延迟服务**                                                                                                                                                                                                                                                  
- **小内存预算下的长上下文**只有四分之一层需要为完整的下文付费.

```figure
rmsnorm-vs-layernorm
```

## 动手实现(建立它)

本课代码是一个计算器.给定任意的配置.json,打印各组件参数量,最大上下文的键值缓存,SwiGLU MLP 比如,以及架构的简短判断.

```python
config = {
    "hidden_size": 4096, "intermediate_size": 14336,
    "num_hidden_layers": 32, "num_attention_heads": 32,
    "num_key_value_heads": 8, "vocab_size": 128256,
    "max_position_embeddings": 131072,
}
```

脚本逐字段遍历架构,计算嵌入、注意力(考虑GQA 缩小,并配置指定时使用显式 `head_dim`MLP (考虑SwiGLU或GeGLU 扩展) 层归纳以及未与嵌入共享权重时的语言建模头参数数.

对于密模型,总参数和公布的参数计数完全一致:Llama 3 8B为 8,030,261,248,Gemma 2 9B为 9,241,705,984,Spark-X2.5 4B为 4,112,079,360──Qwen 2.5 72B 相差 819,200,这是实践1──

实现见`code/main.py`,我知道.

## 实际应用 (使用它)

使用脚本自带的Llama 3 8B、Mistral 7B、Mixtral 8x7B 和 DeepSeek V3 配置运行计算器,比较参数分布──注意 MoE 模型总参数远超密模型,活跃参数却往往更小──注意,DeepSeek V3 总参数更多,键值缓存却小于Llama 3 405B,这就是MLA的作用──

接下来比较Gemma 2 9B与Spark-X2.5 4B──对于这两者,脚本都会打印实际需要的键值缓存,以及假设每个层均为全注意时需要的键值缓存──Gemma 2 在 8k 上下文下以 1:1 交换,因此节省有限;Spark-X2.5 在 1M 上下文下采用 3:1 配比和 512 词元窗口,因此可节省 4倍内存──

然后输入任何本地模型的配置,阅读汇总,判断你的GPU能否容纳它.

## 交付成果(发送它)

本课产出发 `outputs/skill-open-model-picker.md`◎给定部署目标 (GPU类型,显存,上下文长度,延迟预算) 和任务图片 (聊天,代码,推理过程,长上下文),它将推开放模型,第11课量化方案以及第12课推,并明确说明六项结构选择的基础.

## 练习(练习)

1. 从 HuggingFace 阅读 Qwen 2.5 72B 配置,从零计算总参数量──与 HF 报告值比较,找出差值来源,例如头维度取整、KV共享系数等──

2. 根据"深度搜索"的数据,使用256个专家,最顶级8个路由.

3. 计算 Llama 3 405B 在 128k 上下文下 FP8 和 BF16 键值缓存――FP8 为 BF16 的一半――单个 8张 H100 节点(每张 80GB,共 640GB,减权重内存) 可以并行服务多少序列?

4. 马2 交换使用完整注意力与滑动窗口注意力层――如果一半层使用4096 词元滑动窗口而不是完整上下文,写出键值缓存公式――总上下文为8k时能节省多少内存?

5. 找一个在本课程编写后发布的近期前沿开放模型,识别它选择了哪些六项设计,是否引入第七项.

## 关键术语(关键条款)

| 术语 | 常见说法 | 实际含义 |
|------|----------------|----------------------|
| 均方根归一化（RMSNorm） | “不减均值的 LayerNorm” | 仅按均方根归一化，带可学习缩放，成本更低、效果与 LayerNorm 相当 |
| 旋转位置嵌入（RoPE） | “旋转位置” | 按依赖位置的角度，成对旋转 Q 与 K 向量的二维分量；借助缩放技巧可外推到训练长度之外 |
| Swish 门控线性单元（SwiGLU） | “新的 MLP 激活” | 带 Swish 的门控线性单元：`(xW1) * sigmoid(xW1) * xV`，2024 年后开放模型的标准 |
| 分组查询注意力（GQA） | “折中注意力” | Q 头分为 G 组，每组共享一个 K 和一个 V 头；缩小键值缓存，避免 MQA 的准确性损失 |
| 多头潜在注意力（MLA） | “DeepSeek 的注意力” | 将 K/V 压缩为共享低秩潜在表示，逐头解压，为大型模型提供最小键值缓存 |
| 混合专家（MoE） | “稀疏专家” | 每块 N 个 MLP，路由器逐词元选择 top-k，总参数巨大，活跃参数少 |
| Top-k 路由（Top-k Routing） | “每词元选 k 个专家” | 路由器为每个专家评分，激活最高的 k 个；典型 k 从 2（Mixtral）到 8（DeepSeek） |
| 又一种 RoPE 扩展（Yet another RoPE extension，YaRN） | “拉伸 RoPE” | 插值旋转角，在推理时将上下文从 8k 扩展到 128k 以上 |
| 滑动窗口注意力（Sliding-window Attention） | “不关注全部内容” | 每个词元仅关注最近 $W$ 个词元，将每词元注意力成本限制为 $O(W)$，Gemma 2 与早期 Mistral 使用 |
| 活跃参数（Active Params） | “每词元运行的部分” | MoE 模型中参与每个词元前向传播的参数量，远小于总参数量，决定每词元 FLOPs |

## 延伸阅读(进一步阅读)

- [Dubey 等，2024：《Llama 3 模型家族》](https://arxiv.org/abs/2407.21783)密拉玛3家族的结构与训练参考
- [DeepSeek-AI，2024：《DeepSeek-V3 技术报告》](https://arxiv.org/abs/2412.19437)无助损负载平衡及671B MOE
- [Jiang 等，2024：《Mixtral 专家模型》](https://arxiv.org/abs/2401.04088)经典的"中文"开放模型论文
- [Su 等，2021：《RoFormer：以旋转位置嵌入增强 Transformer》](https://arxiv.org/abs/2104.09864)论文:
- [Shazeer，2020：《GLU 变体改进 Transformer》](https://arxiv.org/abs/2002.05202),等变体
- [Ainslie 等，2023：《GQA：训练广义多查询 Transformer 模型》](https://arxiv.org/abs/2305.13245)论文:
- [Gemma 2 Team，2024：《Gemma 2：以实用规模改进开放语言模型》](https://arxiv.org/abs/2408.00118)完整与滑动注意力混合,预归结与后归结
- [Qwen Team，2024：《Qwen 2.5 技术报告》](https://arxiv.org/abs/2412.15115) 长上下文培训配方
