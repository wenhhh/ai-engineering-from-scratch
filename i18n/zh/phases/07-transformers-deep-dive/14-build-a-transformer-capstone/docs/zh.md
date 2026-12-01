# 从零构建变压器:综合实践(从零构建变压器  石头)

> 十三课,一个模型,不走捷径――

**Type:** Build
**Languages:** Python
**Prerequisites:** 阶段 7 · 01 至 13，不要跳过。
**Time:** ~120 分钟

## 问题问题问题

你已经阅读了所有论文,实现了注意力,多头分拆,位置编码,编码器和解码器模块,BERT和GPT 损失,MoE,KV 缓存.现在让它们在真实任务上协同工作.

综合实践(Capstone):在字符级语言建模任务上,端到端训练一个小型仅解码器变压器──它阅读莎士比亚,生成新的莎士比亚式文字──模型足够小,笔记本上不足10分钟即可训练;实现足够正确,用更大的数据集并延长训练就能得到真正的语言模型──

这是本课程的nanoGPT──它不是原创:卡帕蒂 2023年纳诺GPT教程是每个学生至少写一次的参考实现──我们借用它的形式,再围绕已学到的内容重新调整──

## 概念:概念

![从零构建 Transformer 的模块图](../assets/capstone.svg)

带注释的架构如下:

```
输入词元 (B, N)
   │
   ▼
词元嵌入 + 位置嵌入                     ◀── 第 04 课（RoPE 可选）
   │
   ▼
┌──── 模块 × L ────────────────────┐
│  RMSNorm                          │  ◀── 第 05 课
│  MultiHeadAttention（因果）        │  ◀── 第 03 + 07 课（因果掩码）
│  残差连接                         │
│  RMSNorm                          │
│  SwiGLU FFN                       │  ◀── 第 05 课
│  残差连接                         │
└────────────────────────────────── ┘
   │
   ▼
最终 RMSNorm
   │
   ▼
lm_head（与词元嵌入绑定）
   │
   ▼
逻辑值 (B, N, V)
   │
   ▼
错位一个词元的交叉熵                  ◀── 第 07 课
```

### 交付内容(我们运送的东西)

- `GPTConfig`集中配置全部超参数――
- `MultiHeadAttention`结果,批量处理,可选的闪光方式,即 PyTorch 的`scaled_dot_product_attention`,我知道.
- `SwiGLUFFN`现代前网络――
- `Block`后置归结,残差包裹的注意与FFN──
- `GPT`编辑: 编辑: 编辑: 编辑: 编辑: 编辑: 编辑: 编辑: 编辑: 编辑: 编辑: 编辑: 编辑: 编辑: 编辑: 编辑: 编辑: 编辑: 编辑: 编辑: 编辑: 编辑: 编辑: 编辑: 编辑: 编辑: 编辑: 编辑: 编辑: 编辑: 编辑: 编辑: 编辑: 编辑: 编辑: 编辑: 编辑: 编辑: 编辑: 编辑: 编辑: 编辑: 编辑: 编辑: 编辑: 编辑: 编辑: 编辑: 编辑: 编辑: 编辑: 编辑: 编辑: 编辑: 编辑: 编辑: 编辑: 编辑: 编辑: 编辑: 编辑: 编辑: 编辑: 编辑: 编辑: 编辑: 编辑: 编辑: 编辑: 编辑: 编辑: 编辑: 编辑: 编辑: 编辑: 编辑: 编辑: 编辑: 编辑: 编辑: 编辑: 编辑: 编辑: 编辑: 编辑: 编辑: 编辑: 编辑:
- 带亚当W、余弦学习率和梯度剪切的训练循环.
- 用于莎士比亚文本的字符级分词器.

### 不交付的内容(我们不运送的东西)

- :第4 课已概念性实现──这里为简单起见可学习位置嵌入,练习要求转换为.
- 生成时的KV缓存:每步都对完整前重算注意力,慢慢但更简单――练习要求添加KV缓存――
- 闪光注意:PyTorch 2.0+ 在输入匹配时自动分派;我们使用 `F.scaled_dot_product_attention`,我知道.
- 课程已介绍 课程已介绍

### 目标指标 (目标指标)

马克 M2 笔记本上,4层、4头、d_model=128的GPT 在 `tinyshakespeare.txt`上训练2000步:

- 训练损失约6分钟从随机的 ~4.2 收到 ~1.5 ⋅
- 采样输出具有莎士比亚风格:出现古语、换行及"ROMEO:" 这样专名──
- 验证损失 (留出文本末尾10%) 紧随训练损失,规模与预算不太适合.

```figure
n5-block-stack
```

## 动手实现(建立它)

本课使用 PyTorch,安装 `torch`即可,CPU版也行.`code/main.py`◎ 脚本负责:

- 缺少`tinyshakespeare.txt`时下载,或读取本地副本.
- 字节级字符分词器──
- 按90/10 划分训练/验证集──
- 在支持硬件上使用bf16自动类型转换的训练循环.
- 训练结束后采样.

### 第1步:数据(第一步:数据)

```python
text = open("tinyshakespeare.txt").read()
chars = sorted(set(text))
stoi = {c: i for i, c in enumerate(chars)}
itos = {i: c for c, i in stoi.items()}
encode = lambda s: [stoi[c] for c in s]
decode = lambda xs: "".join(itos[x] for x in xs)
```

字符的表格很小,字体大小可用4字节表示──不用BPE,也没有分词器复杂问题──

### 第2步:模型(步骤2:模型)

参见`code/main.py`模块直接采用第05 课标准结构:前置归归一化、RMSNorm、SwiGLU、因果MHA──4/4/128 配置参数约800K──

### 第3步:训练循环

随时取一批长度 256 的词元窗口,前向传播、错位一个词元的交叉、反向传播、AdamW 更新、记录日志,再重复──

```python
for step in range(max_steps):
    x, y = get_batch("train")
    logits = model(x)
    loss = F.cross_entropy(logits.view(-1, vocab_size), y.view(-1))
    loss.backward()
    torch.nn.utils.clip_grad_norm_(model.parameters(), 1.0)
    opt.step()
    opt.zero_grad()
```

### 第4步:采样 (步骤4)

给定提示词,反复前向传播,从顶部p 逻辑值分布采样,追加并继续──500个词元后停止──

### 第5步:阅读输出(第5步:阅读输出)

两千步后:

```
ROMEO:
Away and mild will not thy friend, that thou shalt wit:
The chief that well shame and hath been his friends,
...
```

莎士比亚的形象,但她有莎士比亚的形象.

## 实际应用 (使用它)

这种综合实践是参考架构.

1. **替换分词器。**使用BPE,例如`tiktoken.get_encoding("cl100k_base")`△词表从65跃升到约5万,模型容量也需要相应扩大.
2. **用更大语料训练。**使用 `OpenWebText`或拥抱脸的`fineweb-edu`△125M 参数 GPT 在单张A100 上训练 10B 词元约需24小时──
3. **添加 RoPE、KV 缓存与 Flash Attention。**下方练习逐项引导──

最终能产生流英语的125M参数GPT──它不是前沿模型,但同一个代码路径,只是规模更大,正是卡帕蒂,电路AI和艾伦研究所在2026年训练研究检查点的方式──

## 交付成果(发送它)

参见`outputs/skill-transformer-review.md`△该技能根据前13课检查从零实现变压器的正确性──

## 练习(练习)

1. **简单。**运行`code/main.py`验证模型最后一步验证损失低于2.0――将`max_steps`证据损失是否继续改善?
2. **中等。**用RoPE 换可学习位置嵌入.`MultiHeadAttention`对于Q、K 应用转换,训练并验证验证损失至少同样低.
3. **中等。**在采样循环实现KV缓存方面,有缓存和没有缓存的产生500个词元,笔记本实际耗时应提高520倍.
4. **困难。**为模型添加第二个头,预测下下个词元,即DeepSeek-V3 的多词元预测(Multi-Token预测,MTP) ⋅联合训练,有没有帮助?
5. **困难。**通过使用路由器和前2路由器,将每个模块单个FFN替换为4个专家MOE,在相同的激活参数下观察证损失变化.

## 关键术语(关键条款)

| 术语 | 常见说法 | 实际含义 |
|------|-----------------|-----------------------|
| nanoGPT | “Karpathy 的教程仓库” | 约 300 行的极简仅解码器 Transformer 训练代码，是典型参考实现。 |
| tinyshakespeare | “标准玩具语料” | 约 1.1 MB 文本，2015 年以来字符语言模型教程都使用它。 |
| 绑定嵌入（Tied embeddings） | “共享输入/输出矩阵” | 语言模型头权重等于词元嵌入矩阵的转置，节省参数、改善质量。 |
| bf16 自动类型转换（bf16 autocast） | “训练精度技巧” | 前向/反向用 bf16，优化器状态保留 fp32；2021 年以来的标准。 |
| 梯度裁剪（Gradient clipping） | “阻止尖峰” | 将全局梯度范数上限设为 1.0，防止训练爆炸。 |
| 余弦学习率调度（Cosine LR schedule） | “2020 年后的默认方案” | 学习率先线性预热，再按余弦衰减到峰值的 10%。 |
| 模型 FLOPs 利用率（Model FLOP Utilization，MFU） | “模型计算利用率” | 实际 FLOPs / 理论峰值；2026 年稠密 40%、MoE 30% 已很出色。 |
| 验证损失（Val loss） | “留出集损失” | 模型未见数据上的交叉熵，用来检测过拟合。 |

## 延伸阅读(进一步阅读)

- [带注释的 Transformer（The Annotated Transformer，Harvard NLP）](https://nlp.seas.harvard.edu/annotated-transformer/)经典带注释实现.
