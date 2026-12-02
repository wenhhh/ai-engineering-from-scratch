# 混合专家(Büyük uzmanlar karışımı,Büyük Müdürlük)

> 密 70B Transformer için her kelime tüm parametreleri aktive eder;671B MoE Her kelime sadece 37B aktive eder, ancak çeşitli temel testlerde başarılı olmuştur.

**Type:** Build
**Languages:** Python, Rust
**Prerequisites:** 阶段 7 · 05（完整 Transformer），阶段 7 · 07（GPT）
**Time:** ~45 分钟

## 问题(Problem)

密 密 密 密 密 密 密 密 密 密 密 密 密 密 密 密 密 密 密 密 密 密 密 密 密 密 密 密 密 密 密 密 密 密 密 密 密 密 密 密 密 密 密 密 密 密 密 密 密 密 密 密 密 密 密 密 密 密 密 密 密 密 密 密 密 密  密  密  密  密   密                                                                                                                                               

混合专家打破这个关联──将每个FFN 替换为 $E$个独立专家,加一个为每词元选择 $k$个专家的路由器──总参数 = $E \times \text{FFN size}$,每词元激活参数 = $k \times \text{FFN size}$◊2026 Yıllık Tipik Konut$E=256$- Evet.$k=8$❖ Depolama$E$扩展,计算随 $k$扩展──

2026 yıl ön kenar modeli neredeyse tamamı MoE:DeepSeek-V3( toplam sayı 671B / 激活 37B) ✓ Mixtral 8×22B、Qwen2.5-MoE、Llama 4、Kimi K2、gpt-oss。Yapay Analiz 独立排行榜前 10 名开源模型全部是 MoE。

## 概念(Konsep)

![MoE 层：路由器为每词元从 E 个专家中选择 k 个](../assets/moe.svg)

### 替换 FFN(FFN değişimi)

密 Transformer 模块:

```
h = x + attn(norm(x))
h = h + FFN(norm(h))
```

MoE 模块:

```
h = x + attn(norm(x))
scores = router(norm(h))              # (N_tokens, E)
top_k = argmax_k(scores)              # 每词元从 E 个专家中选择 k 个
h = h + sum_{e in top_k}(
        gate(scores[e]) * Expert_e(norm(h))
    )
```

Her uzman bağımsız FFN, genellikle SwiGLU olarak adlandırılır.`k`个专家,获得其输出门控混合──

### 负载均衡问题 (Yük denge problemi)

Eğer bir yolcu, sözcüklerin %90'ını uzmanlara gönderirse, diğer uzmanlar aç kalır.

1. **辅助负载均衡损失（Auxiliary load-balancing loss）**(Switch Transformer、Mixtral) ◊ Ekle, ancak bir süperparametre ve ikinci derecede sinyal ekle.
2. **专家容量与词元丢弃（Expert capacity + token dropping）**(早期 Switch) ◊ her uzmanın en çok işlediği$C \times N/E$Bu aşamada atlamak için bir şey yapıyorum.
3. **无辅助损失均衡（Auxiliary-loss-free balancing）**(DeepSeek-V3)──增加可学习的每专家偏置,改变路由器 top-k 选择──偏置在训练损失之外更新,不惩罚主目标,是2024年的重大突破──

DeepSeek-V3'ün uygulaması: Her antrenman aşamasından sonra, kontrol alanındaki uzmanların kullanım oranı hedefden yüksek veya düşük olarak ayarlanacak.`±γ`△ △ △ △ △ △ △ △`scores + bias`, kapı kontrolü uzmanı olasılığı hala değişmeyen orijinal kullanılır`scores`❖ Yollar ve ifadeler

### 共享专家(Bağışlanmış uzmanlar)

DeepSeek-V2/V3 ayrıca uzmanları* paylaşım* ve* yollardan* iki sınıf olarak ayırır.

### 细粒度专家(Düz tohum uzmanları)

经典 MoE(GShard、Switch) 中,每个专家与完整FFN 同宽──`E`较小(864),`k`较小(12)。

现代细粒度 MoE(DeepSeek-V3、Qwen-MoE) 中,每个专家更狭,为FFN 大小的1/8──$E$较大(256+),$k$Ayrıca daha büyük, her kelime daha hızlı büyüyor.$\binom{256}{8} \approx 400$Milyarlarca kişilik bir eğitim programı yaparak,

### 成本概况(Kost profili)

Her kelimesi, her katı:

| 配置 | 每词元激活参数 | 总参数 |
|--------|-----------------------|--------------|
| Mixtral 8×22B | ~39B | 141B |
| Llama 3 70B（稠密） | 70B | 70B |
| DeepSeek-V3 | 37B | 671B |
| Kimi K2（MoE） | ~32B | 1T |

DeepSeek-V3 neredeyse tüm testlerde gizli Llama 3'yi 70B'yi yendi.**每词元实际激活 FLOPs 更少**◊ Parametr daha fazla bilgi daha fazla, FLOP'ları aktifleştirmek ◊ FLOP'ları daha fazla, her kelime için daha fazla hesaplama anlamına gelir.

### 代价:内存(Kalan: hafıza)

Ne olursa olsun uzmanlar aktif, tüm uzmanlar GPU­larda bulunuyor.

```figure
expert-routing
```

## 动手实现(Build It)

参见 `code/main.py` Temiz standartlar ile inşa edilmiş, aşağıdakileri içerir:

- `n_experts=8`个类 SwiGLU 专家(演示, her sadece bir 线性层)
- Üst-k=2 路由
- softmax 归一化门控权重
- 通过每专家偏置实现无助损失均衡

`code/main.rs`Rust 移植 versiyonu, sadece standart kütüphanesi kullanılarak Python ile aynı işlevi içerir.

```bash
python3 code/main.py
rustc --edition 2021 -O code/main.rs -o /tmp/lesson && /tmp/lesson
```

### 第 1 步:路由器(Adım 1: yönlendiricisi)

```python
def route(hidden, W_router, top_k, bias):
    scores = [sum(h * w for h, w in zip(hidden, W_router[e])) for e in range(len(W_router))]
    biased = [s + b for s, b in zip(scores, bias)]
    top_idx = sorted(range(len(biased)), key=lambda i: -biased[i])[:top_k]
    # softmax over ORIGINAL scores of the chosen experts
    chosen = [scores[i] for i in top_idx]
    m = max(chosen)
    exps = [math.exp(c - m) for c in chosen]
    s = sum(exps)
    gates = [e / s for e in exps]
    return top_idx, gates
```

偏置影响选择,不影响门控制权重――这是DeepSeek-V3'ün teknikası:偏置纠正负载不均,却不改变模型预测方向――

### 第 2 步: 让 100 个词元通过路由器(Adım 2: 100 token'i yönlendiriciden çalıştırın)

Diğer uzmanların aktif sıklığı. Hiç bir tercih yokken, kullanım oranı eğilip;`-γ`, utiliz不足专家为 `+γ`), 代内使用率收到均分布──

### 第 3 步:比较参数量(Adım 3: parametre sayısını karşılaştır)

印 MOE 配置的密等效应参数──模仿DeepSeek-V3:256 个路由专家、1 个共享专家、8 个激活专家,d_model=7168──总参数惊人,激活数是密 Llama 3 70B 的七分之一──

## 实际应用(Use It)

Öğünmek Yüzü Üstü Üstü Üstü Üstü Üstü Üstü Üstü Üstü Üstü Üstü Üstü Üstü Üstü Üstü Üstü Üstü Üstü Üstü Üstü Üstü Üstü Üstü Üstü Üstü Üstü Üstü Üstü Üstü Üstü Üstü Üstü Üstü Üstü Üstü Üstü Üstü Üstü Üstü Üstü Üstü Üstü Üstü Üstü Üstü Üstü Üstü Üstü Üstü Üstü Üstü Üstü Üstü Üstü Üstü Üstü Üstü Üstü Üstü Üstü Üstü Üstü Üstü Üstü Üstü Üstü Üstü Üstü Üstü Üstü Üstü Üstü Üstü Üstü Üstü Üstü Üstü Üstü Üstü Üstü Üstü Üstü Üstü Üstü Üstü Üstü Üstü Üstü Üstü Üstü Üstü Üstü Üstü Üstü Üstü Üstü Üstü Üstü Üstü Üstü Üstü Üstü Üstü Üstü Üstü Üstü Üstü Üstü Üstü Üstü Üstü Üstü Üstü Üstü Üstü Üstü Üstü Üstü Üstü Üstü Üstü Üstü Üstü Üstü Üstü Üstü Üstü Üstü Üstü Üstü Üstü Üstü Üstü Üstü Üstü Üstü Üstü Üstü Üstü Üstü Üstü Üstü Üstü Üstü Üstü Üstü Üstü Üstü Üstü Üstü Üstü Üstü Üstü Üstü Üstü Üstü Üstü Üstü Üstü Üstü Üstü Üstü Üstü Üstü Üstü Üstü Üstü Üstü Üstü

```python
from transformers import AutoModelForCausalLM, AutoTokenizer
model = AutoModelForCausalLM.from_pretrained("mistralai/Mixtral-8x22B-v0.1")
```

2026 yılının üretim önerileri içinde, vLLM 原生支持 MoE 路由, SGLang 提供最快的专家并行路径──两者均自动处理 top-k 选择与专家并行──

**何时选择 MoE：**
- Ümidim daha düşük bir kelime fiyatı ile önde gelen kalite elde etmek.
- Yeterince açık ve uzman ve iş yapısı altyapısı var.
- 工作负载侧重词元生成(聊天、代码),而非长上下文(长文档) 』

**何时不选 MoE：**
- 边缘部署:不管激活多少FLOP,全部存储成本を支付しなければならない。
- 延迟关键的单用户服务:专家路由增加开销──
- 小模型(<7B):MoE'nin kalitesi avantajı sadece yaklaşık 6B  aktivasyon parametrelerinin hesaplama değerinden sonra ortaya çıkar.

## 交付成果(Gemiş Yap)

参见 `outputs/skill-moe-configurator.md`◊ Bu beceri, ◊ Bu beceri, ◊ Bu beceri, ◊ Bu beceri, ◊ Bu beceri, ◊ Bu beceri, ◊ Bu beceri, ◊ Bu beceri, ◊ Bu beceri, ◊ Bu beceri, ◊ Bu beceri, ◊ Bu beceri, ◊ Bu beceri, ◊ Bu beceri, ◊ Bu beceri, ◊ Bu beceri, ◊ Bu beceri, ◊ Bu beceri, ◊ Bu beceri, ◊ Bu beceri, ◊ Bu beceri, ◊ Bu beceri, ◊ Bu beceri, ◊ Bu beceri, ◊ Bu beceri, ◊ Bu beceri, ◊ Bu beceri, ◊ Bu beceri, ◊ Bu beceri, ◊ Bu beceri, ◊ Bu beceri, ◊ Bu beceri, bu beceri, bu beceri, bu beceri, bu beceri, bu beceri, bu beceri, bu beceri, bu beceri ve bu beceri, bu beceri, bu beceri, bu beceri, bu beceri ve bu beceri, bu beceri, bu beceri, bu beceri ve bu beceri, bu beceri,

## 练习(Eğitimler)

1. **简单。**运行  İşlem`code/main.py`, observe unassisted loss bias update nasıl 50 defa                                                                                                                                                                                                                                                         
2. **中等。**Hashi'ye dayalı bir yolcu değiştirmek için öğrenme yolcuları kullanmak için,                                                                                                                                                                                                                                                     
3. **困难。**实现组对策略优化 (Group Relative Policy Optimization, GRPO)式轨迹匹配路由(DeepSeek-V3.2 技巧): kayıt önerme sırasında aktif uzmanlar, 梯度计算时强制使用相同路由──

## 关键术语(Key Terms)

| 术语 | 常见说法 | 实际含义 |
|------|-----------------|-----------------------|
| 专家（Expert） | “许多 FFN 之一” | 独立前馈网络，其参数专用于 FFN 计算的稀疏部分。 |
| 路由器（Router） | “门控” | 为每词元对各专家打分的小型线性层，再做 top-k 选择。 |
| Top-k 路由（Top-k routing） | “每词元 k 个激活专家” | 每词元的 FFN 计算恰好经过 k 个专家，按门控加权。 |
| 辅助损失（Auxiliary loss） | “负载均衡惩罚” | 惩罚专家使用率倾斜的额外损失项。 |
| 无辅助损失（Auxiliary-loss-free） | “DeepSeek-V3 的技巧” | 只在路由器选择上使用每专家偏置实现均衡，不增加梯度。 |
| 共享专家（Shared expert） | “始终启用” | 所有词元都经过的额外专家，用于捕捉共同知识。 |
| 专家并行（Expert parallelism） | “按专家分片” | 将不同专家分布到不同 GPU，经网络路由词元。 |
| 稀疏性（Sparsity） | “激活参数小于总参数” | 比值 $k \times \text{expert size} / (E \times \text{expert size})$；DeepSeek-V3 为 37/671 ≈ 5.5%。 |

## 延伸阅读(Daha Fazla Okumak)

- [Shazeer 等（2017）：超大规模神经网络：稀疏门控混合专家层（Outrageously Large Neural Networks: The Sparsely-Gated Mixture-of-Experts Layer）](https://arxiv.org/abs/1701.06538)Düşünce kaynağı:
- [Fedus、Zoph、Shazeer（2022）：Switch Transformer：用简单高效的稀疏性扩展至万亿参数模型（Switch Transformer: Scaling to Trillion Parameter Models with Simple and Efficient Sparsity）](https://arxiv.org/abs/2101.03961)Klasik MoE,Switch,
- [Jiang 等（2024）：Mixtral 专家混合（Mixtral of Experts）](https://arxiv.org/abs/2401.04088): 8×7B karışımı
- [DeepSeek-AI（2024）：DeepSeek-V3 技术报告（DeepSeek-V3 Technical Report）](https://arxiv.org/abs/2412.19437):MLA、無辅助损失 MoE 与多词元预测(Multi-Token Prediction,MTP) ⋅
- [Wang 等（2024）：混合专家的无辅助损失负载均衡策略（Auxiliary-Loss-Free Load Balancing Strategy for Mixture-of-Experts）](https://arxiv.org/abs/2408.15664): Değişken Düzeltme Teorisine dayalı
- [Dai 等（2024）：DeepSeekMoE：迈向混合专家语言模型的极致专家专门化（DeepSeekMoE: Towards Ultimate Expert Specialization in Mixture-of-Experts Language Models）](https://arxiv.org/abs/2401.06066)Bu ders: Routerlerin kullanımının ayrıntılılığı ve paylaşım uzmanı bölünmesi
- [Kim 等（2022）：DeepSpeed-MoE：推进混合专家推理与训练（DeepSpeed-MoE: Advancing Mixture-of-Experts Inference and Training）](https://arxiv.org/abs/2201.05596):原始共享专家论文。
