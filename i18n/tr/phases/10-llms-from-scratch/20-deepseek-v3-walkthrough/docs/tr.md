# DeepSeek-V3 架构详解(DeepSeek-V3 Arsitektur Yürüyüş)

> 阶段 10 第 14 课介绍了每个开放模型都会调整的六项架构设计──DeepSeek-V3(2024年12月,总参数 671B、激活参数 37B) 调整了全部六项,又增加了四项:多头潜在注意力(多头潜力注意,MLA)、无助损负载均衡(辅助-loss-free load balancing)、多词元预测(Multi-Token Prediction,MTP) 以及 DualPipe 训练──本课上下阅读DeepSeek-V3 架构,公开推广导各种参数量──学完毕后,你能解释为何选择671B/37B 比如,以及在前沿的MLA组合的专家组合中,MoMoE 专家组合中,独创使用的优点──

**Type:** Learn
**Languages:** Python (stdlib, parameter calculator), Rust
**Prerequisites:** 阶段 10 · 14（开放模型详解）、阶段 10 · 17（NSA）、阶段 10 · 18（MTP）、阶段 10 · 19（DualPipe）
**Time:** 约 75 分钟

## 学习目标(Eğitim hedefleri)

- DeepSeek-V3'ün yapılandırması, GPT-2'nin altı yapılandırma düzenlemesini ve DeepSeek'in özel dört yeni tasarımını kullanarak her bölümünü açıklamak.
- 推导总参数(671B) 、激活参数(37B)及各组成部分的贡献──
- 計算 MLA 在 128k 上下文 下的键值缓存(Key-Value Cache,KV Cache) 占用,与相同激活参数规模、采用分组查询注意力(Grouped-Query Attention,GQA) 的密模型比较──
- 陈述四项DeepSeek特有创新 (MLA、MTP、无辅助损路由、DualPipe), kendi yapı veya eğitimlerine yönelik hangi bölümleri belirtiyor.

## 问题(Problem)

DeepSeek-V3 ilk yapı olup Llama ailesinin ön kenar açık modeline benzer bir açılış farklılığı vardır. Llama 3 405B, GPT-2, DeepSeek-V3'e göre altı tasarım düzenlemesini gerçekleştirdi.

Örgütü: DeepSeek-V3  Open Weight After, Changed the Meaning of Open Model  Frontline Capability  ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅                                                                                                                                                           

## 概念(Konsep)

### Yeniden değişmeyen çekirdek

DeepSeek-V3  hâlâ kendi kendine geri dönüyor  Autoregressive) model, hala堆叠解码器块  Decoder Blocks  ♂️ ♂️ ♂️ ♂️ ♂️ ♂️ ♂️ ♂️ ♂️ ♂️ ♂️ ♂️ ♂️ ♂️ ♂️ ♂️ ♂️ ♂️ ♂️ ♂️ ♂️ ♂️ ♂️ ♂️ ♂️ ♂️ ♂️ ♂️ ♂️ ♂️ ♂️ ♂️ ♂️ ♂️ ♂️ ♂️ ♂️ ♂️ ♂️ ♂️ ♂️ ♂️ ♂️ ♂️ ♂️ ♂️ ♂️ ♂️ ♂️ ♂️ ♂️ ♂️ ♂️ ♂️ ♂️ ♂️ ♂️ ♂️ ♂️ ♂️ ♂️ ♂️ ♂️ ♂️ ♂️ ♂️ ♂️ ♂️ ♂️ ♂️ ♂️ ♂️ ♂️ ♂️ ♂️ ♂️ ♂️ ♂️ ♂️ ♂️ ♂️ ♂️ ♂️ ♂️ ♂️ ♀️ ♀️ ♀️ ♀️ ♀️ ♀️ ♀️ ♀️ ♀️ ♀️ ♀️ ♀️ ♀️ ♀️ ♀️ ♀️ ♀️ ♀️ ♀️ ♀️ ♀️ ♀️ ♀️ ♀️ ♀️ ♀️ ♀️ ♀️ ♀️ ♀️ ♀️ ♀️ ♀️ ♀️ ♀️ ♀️ ♀️ ♀️ ♀️ ♀️ ♀️ ♀️ ♀️ ♀️ ♀️ ♀️ ♀️ ♀️ ♀️ ♀️ ♀️ ♀️ ♀️ ♀️ ♀️ ♀️ ♀️ ♀️ ♀️ ♀️ ♀️ ♀️ ♀️ ♀️ ♀️ ♀️ ♀️ ♀️ ♀️ ♀️ ♀️ ♀️ ♀️

### 变化:以 MLA 替代 GQA(Twiz: GQA yerine MLA)

阶段 10 · 14 已说明,GQA 让多组 Q 头共享 K 和 V,从而缩小 KV 缓存――MLA 更进一步:将 K 和 V 压缩为共享低排潜在表示(Low-Rank Latent Representation),维度由`kv_lora_rank`指定,再按头即时解压;; KV 缓存 yalnızca potansiyel ifadeyi saklar, her katman her kelime genellikle 512 浮点数, 8 x 128 = 1024 个 değil.

128k 上下文下,DeepSeek-V3 Kullanım MLA: her katı her kelime için bir ortak potansiyel ifade `c^{KV}`,K ve V, projeyi orta çıkıştan geçiyor; bunlar sonraki matron çarpmalarında alınabilir:

```
kv_cache = num_layers * kv_lora_rank * max_seq_len * bytes_per_element
         = 61 * 512 * 131072 * 2
         = 7.6 GB
```

假设采用GQA 基线(Llama 3 70B 的形状,8 个 KV 头、头维度 128),其成本为:

```
kv_cache = 2 * 61 * 8 * 128 * 131072 * 2
         = 30.5 GB
```

128k 上下文下,MLA 缓存大小是 Llama-3-70B 式 GQA 的四分之一──

代价是 MLA 每次注意力计算、每头都多步解压──额外计算对节省的带宽较小,对长上下文推理而言净收益为正──

### 路由:无辅助损失负载均衡 (Ruting: yardımcı kayıpsız yük dengeleme)

MoE 路由器 (Router) her kelimenin en yüksek puanı elde eder. 个专家处理──朴素路由器将过多工作集中在少数专家,让其他专家空──标准修复是增加惩罚负载不均衡的辅助损失项──辅助损失项──

DeepSeek-V3  girişsiz kaybı programı: on route 器的未归化分数 (lar) ]] Logits) ]]`e`过载则降低 `bias_e`, yük eksikliği artırmak, ek kaybı gerektirmek, eğitim hedefleri basit tutmak, uzman yük dengesini korumak,

Başlıca Kayıp Etkisi: 未测出影响── MoE 架构的影响:更简洁,无需调节辅助损失超参数(Hyperparameter)──

### MTP: daha yoğun trenler ile ücretsiz hazırlık

阶段 10 · 18 已说明,DeepSeek-V3 增加 D=1 个 MTP 模块,预测后方两个位置的词元──推理时,训练好的模块改作推测解码(Spekülatür Çözümleme)

参数:671B 主模型 dışında 14B artış, 2.1% olarak satış

### 訓練:DualPipe

阶段 10 · 19 已说明,DualPipe is a bi-向流水线,将前向和反向工作块与跨节点全互连通信(All-to-All Communication) 重叠── DeepSeek-V3'in 2,048 blok H800 规模 altında, yaklaşık 245k GPU 小时,否则这些时间将被 1F1B'nin流水线气泡消耗──

### 逐字段阅读配置(Konfigürleme, alanlar arasından alanlar)

Aşağıda basitleştirilmiş DeepSeek-V3 yapılandırması yer almaktadır:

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

- `hidden_size=7168`: 嵌入维度──
- `num_hidden_layers=61`- Evet.
- `first_k_dense_layers=3`Önceki 3 blok kullanıyor gizli ölçü 18432'nin 密 MLP, kalan 58 blok kullanıyor MoE。
- `num_attention_heads=128`- Evet. - Evet.
- `kv_lora_rank=512`K ve V ı ı ı ı ı ı ı ı ı ı ı ı ı ı ı ı ı ı ı ı ı ı ı ı ı ı ı ı ı ı ı ı ı ı ı ı ı ı ı ı ı ı ı ı ı ı ı ı ı ı ı ı ı ı ı ı ı ı ı ı ı ı ı ı ı ı ı ı ı ı ı ı ı ı ı ı ı ı ı ı ı ı ı ı ı ı ı ı ı ı ı ı ı ı ı ı ı ı ı ı ı ı ı ı ı ı ı ı ı ı ı ı ı ı ı ı ı ı ı ı ı ı ı ı ı ı ı ı ı ı ı ı ı ı ı ı ı ı ı ı ı ı ı ı ı ı ı ı ı ı ı ı ı ı ı ı ı ı ı ı ı ı ı ı ı ı ı ı ı ı ı ı ı ı ı ı ı ı ı ı ı ı ı ı ı ı ı ı ı ı ı ı ı ı ı ı ı ı ı ı ı ı ı ı ı ı ı ı ı ı ı ı ı ı ı ı ı ı ı ı ı ı ı ı ı ı ı ı ı ı ı ı ı ı ı ı ı ı ı ı ı ı ı ı ı ı ı ı ı ı ı ı ı 
- `num_experts=256, num_experts_per_tok=8`Her bir MOE bloğunda 256 uzman vardır, yollardan seçiliyor.
- `shared_experts=1`266 路由专家 dışında, her kelimeyi işleyen bir uzman vardır.
- `moe_intermediate_size=2048`Her uzmanın MLP'si 256'si olduğundan, tek uzmanın boyutu daha küçüktür.

### 参数核算 (parametre muhasebe)

完整计算位于 `code/main.py`, aşağıdaki sonuçlar:

- 嵌入:`vocab * hidden = 129280 * 7168 = ~0.93B`- Evet.
- Ön 3 个密块:MLA 注意力(在计算器的简化统计中每块约84M) + 密 SwiGLU MLP(每块 `3 * 7168 * 18432 = ~396M`) + 归一化,总计约1.4B。
- 58 个 MoE 块:MLA 注意力(約 84M) + 256 个路由专家( her `3 * 7168 * 2048 = ~44M`) + 1 个共享专家(约44M) + 路由器 + 归一化──包含全部专家时每块约11.4B,58 块共约661B──
- MTP 模块:公开模块为14B,计算器使用约0.8B 的密替代模块──

总计:计算器获取主模型约664B,公开主模型为671B──Hugging Face 检查点为685B,因为它在671B 之上计入了14B MTP 模块──余下约1%差距来自简化处理:计算器略去了 MLA 中的解 RoPE 维度、未绑定输出头以及少量小张量──

Her bir önceki hareketli etkinleştirme parametri:

- Dikkat: Her kat 84M * 61 = ~5.1B, tüm katlar tamamlanmaktadır。
- 激活 MLP:前 3 层为密(`3 * 396M = ~1.2B`);58 个 MoE 层 层 激活 8 个路由专家 + 1 个共享专家( her 层 `9 * 44M = ~396M`,共约23B) ⋅合计约24B⋅
- 嵌入 + 归一化: yaklaşık 0.9B。
- 激活总量:计算器结果为约30B,公开值为37B──大部分差值在注意中:完整 MLA 包含 RoPE 维度以及更宽的查询和键头,比简化统计更大──MTP 模块不计入这37B──

### 671B / 37B 比例(671B / 37B oranı)

稀疏比为18倍,激活参数占总参数5.5%──DeepSeek-V3 已开权重前沿 MoE 模型中最稀疏的──Mixtral 8x7B oranı 13/47(28%),密得多;Llama 4 Maverick'in 17B/400B(4.25%) 接近与其相比──DeepSeek'in yargılaması:前沿单位规模下,更多专家更低激活比例能带来更高激活点浮运算(Float-Point Operation,FLOP)质量──

### DeepSeek-V3'ün yerleşimi

| 模型 | 总参数 | 激活参数 | 比例 | 注意力 | 创新设计 |
|-------|------|-------|-------|-----------|-------------|
| Llama 3 70B | 70B | 70B | 100% | GQA 64/8 | 无 |
| Llama 4 Maverick | 400B | 17B | 4.25% | GQA | 无 |
| Mixtral 8x22B | 141B | 39B | 27% | GQA | 无 |
| DeepSeek V3 | 671B | 37B | 5.5% | MLA 512 | MLA + MTP + 无辅助损失 + DualPipe |
| Qwen 2.5 72B | 72B | 72B | 100% | GQA 64/8 | YaRN 扩展 |

### 后续:R1、V4(Durumu:R1,V4)

DeepSeek-R1(2025) V3 骨干 üzerinde düşünme yeteneği eğitimi ürünleri olarak kullanılır. R1 aynı yapı kullanır, değişim ise sonraki eğitim yöntemidir.

DeepSeek-V4(( eğer yayınlanırsa)预计保留 MLA + MoE + MTP,并增加 DeepSeek 稀疏注意力(DeepSeek Sparse Attention,DSA),即阶段 10 · 17 原生稀疏注意力(Native Sparse Attention,NSA) 的后继──沿革保持稳定:架构创新逐步累积,每个版本增加新调整──

```figure
moe-routing
```

## 使用方法(Yap)

`code/main.py`DeepSeek-V3 biçimindeki parametre hesaplayıcı için çalıştırıldı.

重点观察:

- 总参数与公开671B 的对比──
- 活性参数 ve açık 37B karşılığı
- 128k 上下文 下 MLA ile GQA'nın KV 缓存比较──
- 層明細, anlamı parametre bütçe gerçekçi çiçek nerede

## 交付成果(Gemiş Yap)

本课产 出 `outputs/skill-deepseek-v3-reader.md`△ DeepSeek ailesinin modelini belirlemiş, her yapılandırma bölümünü, yapılandırma bölümlerini, yapılandırma bölümlerini, ve tanımlama modelini dört DeepSeek özel yeniliklerinden hangisini kullanmıştır.

## 练习(Eğitimler)

1. 运行  İşlem`code/main.py`                                                                                                                                                                                                                                                              

2. Toplamda 512'den 256'e değişecek, hesaplama 128k'ye çıkacak.

3. DeepSeek-V3'ün ((256 uzman 、 8 路由) ile sahte düşünceler  512 uzman 、 8 路由)  Genel parametreler büyümüştür, aktifleştirme parametreleri değişmez  Ekstra uzman kapasitesi teoride ne kazanç getirir, önerme sırasında ne maliyet var?

4. 阅读DeepSeek-V3 技术报告(arXiv:2412.19437) 第 2.1 节的 MLA 内容──用三句话解释为何 K、V 解压矩阵可吸收到后续矩阵乘法中,提高推理效率──

5. DeepSeek-V3'ün çoğu işlevi 8 bit浮点 ((8-Bit Floating Point,FP8) eğitimi kullanıyor.

## 关键术语(Key Terms)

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

## 延伸阅读(Daha Fazla Okumak)

- [DeepSeek-AI：DeepSeek-V3 技术报告（arXiv:2412.19437）](https://arxiv.org/abs/2412.19437):完整架构、训练及结果文档──
- [Hugging Face 上的 DeepSeek-V3 模型卡（Model Card）](https://huggingface.co/deepseek-ai/DeepSeek-V3):配置文件及部署说明──
- [DeepSeek-V2 论文（arXiv:2405.04434）](https://arxiv.org/abs/2405.04434)MLA'nın önceden modelini:
- [DeepSeek-R1 论文（arXiv:2501.12948）](https://arxiv.org/abs/2501.12948)V3 yapısı üzerinde eğitim ve düşünme yeteneğinin ardından
- [原生稀疏注意力（arXiv:2502.11089）](https://arxiv.org/abs/2502.11089)Aile dikkatinin geleceği için derin bir araştırma yapın.
- [DualPipe 仓库](https://github.com/deepseek-ai/DualPipe)Bu, bir eğitim programı.
