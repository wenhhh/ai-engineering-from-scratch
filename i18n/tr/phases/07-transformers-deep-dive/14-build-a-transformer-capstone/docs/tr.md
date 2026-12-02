# 从零构建 Transformer:综合实践(Sıfırdan bir Transformer inşa edin  Capstone)

> 十三课,一个模型,不走捷径──

**Type:** Build
**Languages:** Python
**Prerequisites:** 阶段 7 · 01 至 13，不要跳过。
**Time:** ~120 分钟

## 问题(Problem)

Tüm makaleleri okudunuz, dikkatinizi çektiğiniz, çok fazla ayrıştırdığınız, konum kodlama yapınız, kodlayıcı ve çözücü modülleri, BERT ve GPT  kaybı, MOE, KV  depolama yapın. Şimdi gerçek görevlerde birlikte çalışın.

综合实践(Capstone):字符级语言建模任务上,端到端训练一个小型仅解码器 Transformer──它阅读莎士比亚,生成新的莎士比亚式文字──模型足够小,笔记本上不足10分即可训练;实现足够正确,换用更大的数据集并延长训练就能得到真正的语言模型──

Bu kursun nanoGPT── bu orijinal değil: Karpathy 2023 nanoGPT öğretimi her öğrenci için en az bir kez yazılmış bir referans gerçekleştirmek için.

## 概念(Konsep)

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

### 交付内容(Neyi göndeririz)

- `GPTConfig`: concentra配置全部超参数──
- `MultiHeadAttention`:因果、批量处理,可选闪式路径,即 PyTorch'ın `scaled_dot_product_attention`- Evet.
- `SwiGLUFFN`Modern Modern Web:
- `Block`Önbülde: │残差包裹の注意与FFN。
- `GPT`:嵌入、堆叠模块、语言模型头、生成() ・・・
- 带 AdamW、余弦学习率和梯度剪切的训练循环──
- Shakespeare'in metinlerinde kullanılan bir kelime biçimi.

### 交付的内容(Bizi göndermeyenler)

- RoPE: 第04 课已概念性实现──这里为简单起见可学习位置嵌入,练习要求转换 into RoPE──
- Çeviri: Her aşamada, daha yavaş ama daha basit bir şekilde, tüm önüne dikkat edilmelidir.
- Flash Dikkat:PyTorch 2.0+ 在输入匹配时自动分派;我们使用 `F.scaled_dot_product_attention`- Evet.
- MoE: Her modül bir FFN¬¬第 11 课已介绍 MoE¬¬¬

### 目标指标(Hedef ölçümleri)

Mac M2 笔记本上,4 层、4 头、d_model=128'in GPT `tinyshakespeare.txt`Üncelim 2000 步:

- 訓練損失 約 6 分鐘隨機的 ~4.2 收至 ~1.5──
- 采样输出具有莎士比亚风格:出现古语、换行及 "ROMEO:" 这样专名──
- 验证损失 (%10) ⇒ eğitim kaybı, bu miktar bütçeye uygun değil.

```figure
n5-block-stack
```

## 动手实现(Build It)

本课使用 PyTorch,安装 `torch`Evet, CPU 版也行──参见 `code/main.py`❖ Önemli yazı:

- 缺少 `tinyshakespeare.txt`Çıkartmak, Ya da kendi kitabını okumak.
- 字节级字符分词器──
- 按 90/10 划分训练/验证集──
- Bf16 otomatik tipi dönüşümün desteklenen donanım üzerinde kullanımı eğitim döngüsü
- Eğitim bitince alın.

### 第 1 步:数据(Adım 1: veriler)

```python
text = open("tinyshakespeare.txt").read()
chars = sorted(set(text))
stoi = {c: i for i, c in enumerate(chars)}
itos = {i: c for c, i in stoi.items()}
encode = lambda s: [stoi[c] for c in s]
decode = lambda xs: "".join(itos[x] for x in xs)
```

65 个不同字符,词表很小,vocacab_size 可用 4 字节表示──不用 BPE,也没有分词器复杂问题──

### 第 2 步:模型(Adım 2: model)

参见 `code/main.py`△模块直接采用第 05 课标准结构:前置归归一化、RMSNorm、SwiGLU、因果 MHA──4/4/128 配置参数约800K──

### 第 3 步: eğitim döngüsü

随机取一批长度 256 的词元窗口,前向传播、错位一个词元的交叉、反向传播、AdamW 更新、记录日志,再重复──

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

### 第 4 步:采样(Adım 4: örnek)

给定提示词,反复前向传播, top-p 逻辑值分布采样,追加并继续──500 个词元后停止──

### 第 5 步:阅读输出(Adım 5: çıkışını okuyun)

2000 步后:

```
ROMEO:
Away and mild will not thy friend, that thou shalt wit:
The chief that well shame and hath been his friends,
...
```

Shakespeare'in kendisi değil ama Shakespeare'in şekli var. 800.000'e yakın.

## 实际应用(Use It)

Bu genel uygulama referans yapı­ dır. Üç genişleme onu gerçek uygulamaya dönüştürür:

1. **替换分词器。**Örneğin BPE kullanın.`tiktoken.get_encoding("cl100k_base")`◊ Sözcük sayısı 65'den yaklaşık 50.000'e yükseldi, model kapasitesi de genişlemesi gerekiyor.
2. **用更大语料训练。**Kullanım`OpenWebText`Ya da Yüzü Sarmış`fineweb-edu`△125M 参数 GPT 在单张 A100 上训练 10B 词元约需24小时──
3. **添加 RoPE、KV 缓存与 Flash Attention。**Aşağıdaki uygulamaları takip etmek için:

En sonunda 125M parametr GPT'yi üretebilmek mümkün oldu. Bu önde gelen bir model değil, aynı kod yoludur, sadece daha büyük bir boyut, tam olarak Karpathy、EleutherAI 和 Allen Enstitüsü'nde 2026 yılında eğitim ve araştırma kontrol noktası yöntemidir.

## 交付成果(Gemiş Yap)

参见 `outputs/skill-transformer-review.md`◊ Bu beceriye göre 13 课前 检查从零实现变压器的正确性──

## 练习(Eğitimler)

1. **简单。**运行  İşlem`code/main.py`, test model son adım test kaybı 2.0 azdır.`max_steps`2000'den 5000'e değişmiş, verifi kaybı daha da iyileşmeye devam ediyor mu?
2. **中等。**RoPE'yi kullanın.`MultiHeadAttention`İçinde Q、K  uygulaması dönüm, eğitim ve test test kaybı en az aynı seviyede
3. **中等。**Bu nedenle, bu süreçte, bir süre sonra, bir süre sonra, bir süre sonra, bir süre sonra, bir süre sonra, bir süre sonra, bir süre sonra, bir süre sonra, bir süre sonra, bir süre sonra, bir süre sonra, bir süre sonra, bir süre sonra, bir süre sonra, bir süre sonra, bir süre sonra, bir süre sonra, bir süre sonra, bir süre sonra, bir süre sonra, bir süre sonra, bir süre sonra, bir süre sonra, bir süre sonra, bir süre sonra, bir süre sonra, bir süre sonra, bir süre sonra, bir süre sonra, bir süre sonra, bir süre sonra, bir süre sonra, bir süre sonra, bir süre sonra, bir süre sonra, bir süre sonra, bir süre sonra, bir süre sonra, bir süre sonra, bir süre sonra, bir süre sonra, bir süre sonra, bir süre sonra, bir süre sonra, bir süre sonra, bir süre sonra, bir süre sonra, bir süre sonra, bir süre sonra, bir süre sonra, bir süre sonra, bir süre sonra, bir süre sonra, bir süre sonra, bir süre sonra, bir süre sonra, bir süre sonra, bir süre sonra, bir süre sonra, bir süre sonra, bir süre sonra, bir süre sonra, bir süre sonra, bir süre sonra, bir süre sonra, bir süre sonra, bir süre sonra, bir süre sonra, bir süre sonra, bir süre sonra, bir süre sonra, bir süre sonra, bir süre sonra, bir süre sonra, bir süre sonra, bir süre sonra, bir süre sonra, bir süre sonra, bir süre sonra, bir süre sonra, bir sürece, bir sürece, bir sürece, bir sürececececececececececececececececececececececececececececececececececececececececececececececececececececececececececececececececececececececececececececececececececececececececececececececececececececececececececececececececececececececececececececececececececececececececececececececececececececececececececececececececececececececececece
4. **困难。**Çıktı mı? Bu konuda bir çok şey var mı?
5. **困难。**Her modülün tek FFN'ini 4  uzman MoE'ye değiştirmek, bir yolcu aracı kullanmak ve üst 2 yolcuyu kullanmak. Aynı aktif parametr altında kayıpların değişimini gözlemlemek.

## 关键术语(Key Terms)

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

## 延伸阅读(Daha Fazla Okumak)

- [带注释的 Transformer（The Annotated Transformer，Harvard NLP）](https://nlp.seas.harvard.edu/annotated-transformer/)Klassik bir anlamda gerçekleşmiştir.
