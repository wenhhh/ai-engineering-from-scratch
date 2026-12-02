# 推测解码与 EAGLE-3(Spekülatör Çözüm ve EAGLE-3)

> 阶段 7 第 16 课已证明数学结论:Leviathan 拒绝规则精确保留验证模型的分布──本课从训练角度解读 2026年生产推测解码──EAGLE-3 草稿 modeli, ucuz yaklaşımlı özel tasarlanmış küçük ağlara dönüştürmek, test modelinin kendi gizli durumunu eğitmek, tekrar katılmak, eğitim sırasında test döngüsünü, eğitim ile teori dağılımını uyumlu hale getirmek. Sonuç olarak, sonuna kadar hızlandırma 3 ila 6.5 katı, sohbet görevleri sözcük tarafından kabul oranı 0.9'dan fazla, ve dağılım doğruluğunu feda etmeyerek değil.

**Type:** Build
**Languages:** Python (stdlib), Rust
**Prerequisites:** 阶段 7 第 16 课（推测解码数学），阶段 10 第 12 课（推理优化）
**Time:** ~75 分钟

## 学习目标(Eğitim hedefleri)

- Bir cümleyle Leviathan teorisi, ve kanıtlama, tahmin döngüsü üretimi örneği ve test modeli ve dağılımını anlatın.
- Risi from the original推测解码 ((Leviathan,2023) to the two-year development of EAGLE、EAGLE-2 and EAGLE-3, pointing out each step eliminating the specific limitations──
- Kabul oranına göre`α`Önemli olan, taslahi ve test modelinin maliyetinin karşılaştırılmasıdır.`c`計算预期加速,并为各区间选择最优草稿长度 `N`- Evet.
- 0'dan tam bir tahmin döngüsünü gerçekleştirmek: 起草、验证、残差分布 拒绝采样、拒绝时回滚键值缓存,以及全部接受时输出奖励词元──

## 问题(Problem)

70B 模型在 H100 上自归归解码,可能每秒只生成35个词元──GPU 远未和,上限来自内存带宽:每个词元从高带宽内存(HBM) 载入70B 权重,执行一步运算,产生一个浮点数──计算单元大多置──

推测解码将其转化为可解决的吞吐量问题――低成本草稿通过 推测解码将其转化为可解决的吞吐量问题――低成本草稿通过 推测解码将其转化为可解决的吞吐量问题――低成本草稿通过 推测解码将其转化为可解决的吞吐量问题――低成本草稿通过 推测解码将其转化为可解决的吞吐量问题――低成本草稿通过`N`Next küçük ön yönlü yayım önerileri`N`个词元──验证模型对前和全部 `N`个草稿只运行一次――如果位置 `i`Yapılan çalışmaların sonuçları, değerlendirme ve değerlendirme yapılarak, değerlendirme yapılarak, değerlendirme yapılarak, değerlendirme yapılarak, değerlendirme yapılarak, değerlendirme yapılarak, değerlendirme yapılarak, değerlendirme yapılarak, değerlendirme yapılarak, değerlendirme yapılarak, değerlendirme yapılarak, değerlendirme yapılarak, değerlendirme yapılarak, değerlendirme yapılarak, değerlendirme yapılarak, değerlendirme yapılarak, değerlendirme yapılarak, değerlendirme yapılarak, değerlendirme yapılarak, değerlendirme yapılarak, değerlendirme yapılarak, değerlendirme yapılarak, değerlendirme yapılarak, değerlendirme yapılarak, değerlendirme yapılarak, değerlendirme yapılarak, değerlendirme yapılarak, değerlendirme yapılarak, değerlendirme yapılarak, değerlendirme yapılarak, değerlendirme yapılarak, değerlendirme yapılarak, değerlendirme yapılarak, değerlendirme yapılarak, yapılarak, yapılarak, yapılarak, yaparlar.`N+1`个接受词元,而非一个──

关键定理由 Leviathan、Kalman、Mathias ICML 2023'te önerdi: Çıkış dağılımı doğrudan test modelinden alınan örnekle tamamen aynı, yakın değil, tamamen uyumlu değildir.

阶段 7 第 16 课提供数学,本课提供训练──优质草稿的加速收益可达到廉价草稿的2倍──EAGLE、EAGLE−2、EAGLE-3;; Li 等,20242025) 草稿等同模型的小版本变成精确的工程方法──2026年生产推理服务器默认采用EAGLE−3──

## 概念(Konsep)

### 不变量:Leviathan 拒绝采样(Invariant: Leviathan reddetme örneği)

Yapmak`p(t)`Bu yüzden, bu konuyla ilgili bir açıklama yapalım.`q(t)`Çeviri: Çeviri: Çeviri: Çeviri: Çeviri: Çeviri: Çeviri: Çeviri: Çeviri: Çeviri: Çeviri: Çeviri: Çeviri: Çeviri: Çeviri: Çeviri: Çeviri: Çeviri: Çeviri: Çeviri: Çeviri: Çeviri: Çeviri: Çeviri: Çeviri: Çeviri: Çeviri: Çeviri: Çeviri: Çeviri: Çeviri: Çeviri: Çeviri: Çeviri: Çeviri: Çeviri: Çeviri: Çeviri: Çeviri: Çeviri: Çeviri: Çeviri: Çeviri: Çeviri: Çeviri: Çeviri: Çeviri: Çeviri: Çeviri: Çeviri: Çeviri: Çeviri: Çeviri: Çeviri: Çeviri: Çeviri: Çeviri: Çeviri: Çeviri: Çeviri: Çeviri: Çeviri: Çeviri: Çeviri: Çeviri: Çeviri: Çeviri: Çeviri: Çeviri: Çeviri: Çeviri: Çeviri: Çeviri: Çeviri: Çeviri: Çeviri: Çeviri: Çeviri: Çeviri Çeviri: Çeviri Çeviri Çeviri Çeviri Çeviri Çeviri Çeviri Çeviri Çeviri Çeviri Çeviri Çeviri Çeviri Çeviri Çeviri Çeviri Çeviri Çeviri Çeviri Çeviri Çeviri Çeviri Çeviri Çeviri Çeviri Çeviri Çeviri Çeviri Çeviri Çeviri Çeviri Çeviri Çeviri Çeviri Çeviri Çeviri Çeviri Çeviri Çeviri Çeviri Çeviri Çeviri Çeviri Çeviri Çeviri Çeviri Çeviri Ç Ç Çeviri Çeviri Ç Ç Ç Çeviri Çeviri Ç Ç Ç Ç Ç Ç Ç Ç Ç Ç Ç Ç Ç Ç Ç Ç Ç Çeviri Ç Ç Ç Ç Ç Ç Ç Ç Ç Ç Ç Ç Ç`d ~ p`,                `min(1, q(d) / p(d))` reddedilme,  geri kalanlar dağılımı `(q - p)_+ / ||(q - p)_+||_1`采样──最终样本服从 `q`Ne olursa olsun.`p`Hay多差,这都成立:越差,拒绝越频繁,但输出仍然精确──

- Ben de .`N`İkinci düzenleme,`prefix + d_1 + ... + d_N`Sadece bir kez test modelini gerçekleştirmek için önüne doğru yayılmak için test modelini aynı anda geri göndermek için.`q_1, q_2, ..., q_{N+1}`                                                                                                                                                                                                                                                              `j`拒绝时,从 `residual(q_j, p_j)`采样并停止──全部接受时,从 `q_{N+1}`采样一个奖励词元(Bonus Token) 』

### 加速由什么决定 (Hızlandırmayı ne belirler)

Yapmak`α`Her bir taslak sözcükünün beklenen kabul oranı,`c = cost(draft) / cost(verifier)`Çekim oranı için, her test modelinin önde gelen yayılması için beklenen kabul sözcük sayısı şunlardır:

```math
\mathbb{E}[\text{accepted}] = \frac{1 - \alpha^{N+1}}{1 - \alpha}
```

Her kabul sözcükün beklenmiş toplam gerçek süresi`(N * c + 1) / E[accepted]`- Evet.`N`En iyi noktayı bulmak için en iyi noktayı bulmak için en iyi noktayı bulmak için en iyi noktayı bulmak için en iyi noktayı bulmak için en iyi noktayı bulmak için en iyi noktayı bulmak için en iyi noktayı bulmak için en iyi noktayı bulmak için en iyi noktayı bulmak için en iyi noktayı bulmak için en iyi noktayı bulmak için en iyi noktayı bulmak için en iyi noktayı bulmak için en iyi noktayı bulmak için en iyi noktayı bulmak için en iyi noktayı bulmak için en iyi noktayı bulmak için en iyi noktayı bulmak için en iyi noktayı bulmak için en iyi noktayı bulmak için en iyi noktayı bulmak için en iyi noktayı bulmak için en iyi noktayı bulmak için en iyi noktayı bulmak için en iyi noktayı bulmak için en iyi noktayı bulmak için en iyi noktayı`α = 0.8, c = 0.05`En iyisi`N`Yaklaşık 57'e, hızlandırma 3,2'e.`α = 0.95, c = 0.02`En iyisi`N`Yaklaşık 810'a yakın hızla 5 katına yaklaştı.

En önemli faktör:`α`❖ Düzeltme`N = 5`时,从 `α = 0.6`(原始草稿) yükseltmek için `α = 0.9`(EAGLE-3), her deney için önde gelen yayılma için beklenen kabul sözcük sayısı 2.2'den 4.1'e yükseldi.

### İki yıllık ilerleme

**原始推测解码（Vanilla Speculative，Leviathan，2023）。**草稿 aynı aile içinde bağımsız eğitimden daha küçük büyük dil modelidir, kolayca bağlanır,`α ≈ 0.6`En iyisi iki kat hızlandırmak.

**EAGLE-1（Li 等，2024）。**Çizgi genellikle sadece iki katlı küçük bir Transformer, verification modelinin son katlı gizli durum için giriş, doğrudan tahmin aşağıdaki sözcük birleştirir.`α`提升到0.70.8──

**EAGLE-2（Li 等，2024）。**增加动态草稿树(Dynamic Draft Tree): artık önerilmiyor `N`个词元的单序列,而不是提出小候选树,验证模型一次前向传播通过树注意力评分,走最高概率路径──每步草稿长度自适应,接受路径上每词元的`α` 0.85'den fazla.

**EAGLE-3（Li 等，2025，NeurIPS）。**İki değişiklik yapalım. Öncelikle, özellik tahmin kaybını tamamen ortadan kaldırın:EAGLE-1/2  eğitim hazırlığı uyum testi modeli gizli durum, artırılmış verileri sınırlamak;EAGLE-3  doğrudan eğitim sözcük tahminleri.

### 键值缓存回滚(KV önbelleği geri dönüş)

验证在一次传播中将验证模型键值缓存扩展 `N`个条目──如果位置 `j`Yabancı, konum.`j-1`后缓存内容就不再正确──常见实现有两种:写入临时缓冲区,接受后提交(vLLM、TensorRT-LLM);或维护物理缓存与逻辑长度,在拒绝时截断──无论哪种,回滚成本都是层次字节操作,相对前向传播可忽略──

EAGLE-2 树搜索中,验证模型, 树拓 树拓 树拓 树拓 树拓 树拓 树拓 树拓 树拓 树拓 树拓 树拓 树拓 树拓 树拓 树拓 树拓 树拓 树拓 树拓 树拓 树拓 树拓 树拓 树拓 树拓 树拓 树拓 树拓 树拓 树拓 树拓 树拓 树拓 树拓 树拓 树拓 树拓 树拓 树拓 树拓 树拓 树拓 树拓 树拓 树拓 树拓 树拓 树拓 树拓 树拓 树拓 树拓 树拓 树拓 树拓 树拓 树拓 树拓 树拓 树拓 树拓 树拓 树拓 树拓 树拓 树拓 树拓 树拓 树拓 树拓 树拓 树拓 树拓 树拓 拓 拓 拓 拓 拓 拓 拓 拓 拓 拓 拓 拓 拓 拓 拓 拓 拓 拓 拓 拓 拓 拓 拓 拓 拓 拓 拓 拓 拓 拓 拓 拓 拓 拓 拓 拓 拓 拓 拓 拓 拓 拓 拓 拓 拓 拓 拓 拓 拓 拓 拓 拓 拓 拓 拓 拓 拓 拓 拓 拓 拓 拓 拓 拓 拓 

### 2026 yıl草稿架构(2026 yılında mimarlık taslağı)

| 策略 | 草稿类型 | `α` | 加速 | 训练成本 |
|----------|-----------|-----|---------|---------------|
| 原始方法（Vanilla） | 独立小型大语言模型 | 0.55-0.70 | 1.8-2.3× | 无（复用已有小模型） |
| Medusa | 验证模型上的额外语言模型头 | 0.65-0.75 | 2-3× | ~1B SFT 词元 |
| EAGLE-1 | 基于隐藏状态的单层 Transformer | 0.70-0.80 | 2.5-3× | ~60B 词元 |
| EAGLE-2 | EAGLE-1 + 动态草稿树 | 0.80-0.88 | 3-4× | ~60B 词元 |
| EAGLE-3 | 多层特征融合 + TTT | 0.88-0.92 | 3.5-6.5× | ~60-200B 词元 |
| 前瞻方法（Lookahead） | 无草稿（雅可比迭代，Jacobi Iteration） | 不适用 | 1.3-1.6× | 无 |

Burada .`α`列是接受路径上每个词元的接受率,测量于聊天基准,且草稿模型在匹配的聊天数据上训练――这是属于上限区间――阶段 10 · 25 在不同实验配置下引用EAGLE-3 的0.82,而阶段 17 · 05 在规划通用聊天生产部署时按0.6至0.8 估算――在选择中.`N`Önce kendi trafiğini test et.`α`- Evet.

2026 yılında üretimde, vLLM ve SGLang'ın kullanılabilir kontrol noktası var EAGLE-3, yoksa EAGLE-2 kullanımı kullanılır.

```figure
l5-spec-decode-eagle
```

## 动手实现(Build It)

Görüyorum .`code/main.py` Bu tam Leviathan 推测 döngüsü, içerir N 词元草稿、验证模型并行传播、逐位置拒绝、残差采样、奖励词元、键值回滚,以及输出分布与直接从 `q`采样一致的经验证──

### 第 1 步: reddetme kuralları

```python
def accept(q_prob, p_prob, u):
    if p_prob <= 0:
        return True
    return u < min(1.0, q_prob / p_prob)
```

### 第 2 步:残差分布 (İkinci adım: kalan dağılım)

```python
def residual(q, p):
    raw = [max(0.0, qi - pi) for qi, pi in zip(q, p)]
    s = sum(raw)
    if s == 0:
        return list(q)
    return [r / s for r in raw]
```

### 第 3 步:完整推测步骤(Adım 3: tam bir spekülatör adım)

`spec_step`- Evet .`p`起草 `N`Bir kez daha, bir kez daha, bir kez daha.`q`评估验证全部草稿──对每个词元应用拒绝规则,首次拒绝时从残差分布采样修正──若全部接受,则从 `q_{N+1}`输出奖励词元。

### 第 4 步:键值回滚记账(Adım 4: KV rollback hesap tutma)

模拟器为每个工作器跟踪逻辑                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                  `kv_length`❖ Kabul et`k`个草稿时,执行 `kv_length += k`❖ Yer`j`拒绝时,缓存已写到 `j`后,但逻辑长度设为 `prefix_length + j + 1`, i.e. düzeltme kelimesi sonrası bir konum.

### 第 5 步:Leviathan 检验(Adım 5: Leviathan kontrolü)

运行 50,000 个推测步骤,统计接受词元的经验分布,与直接从 `q`采样 50,000 个样本比较;;卡方统计量(Chi-square Statistics) 应远低于临界值,在实践中验证定理──

### 第 6 步: hızlanma vs α

Farklı boyutlarda kullanılacak.`p`Çekilme`q`,扫描草稿质量──测量 `α`, yeniden çizim , her deney için kullanılan ön planlı kelimeler sayısını`α`ile`N`Çeviri: ÖZÜLÜK 3 级草稿质量`α ≈ 0.9`) nasıl yapılır?

## 实际应用(Use It)

EAGLE-3'in üretim sınıfını kullan `vllm serve`- ...

```bash
vllm serve meta-llama/Llama-3.3-70B-Instruct \
  --speculative-config '{
    "model": "yuhuili/EAGLE3-LLaMA3.3-Instruct-70B",
    "num_speculative_tokens": 5,
    "method": "eagle3"
  }'
```

EAGLE-3'e göre, H100'de kullanılan EAGLE-3'ün toplama kapasitesi, 64'ün orijinal çözümü olan H100'in 1.38 katı.

适合使用推测解码的场景:

- p50 延迟比峰值吞吐量更重要任何交互聊天负载──
- 代码生成与结构化输出(JSON、SQL) ・・・ hedef dağılım yükseklik öngörülebilir, bu nedenle `α`- 0.9'dan fazla.
- 长文本生成(数千词元) ――摊销后的加速持续产生收益──

Uygunsuz sahne:

- 很小的模型(<3B),草稿ı验证模型便宜多少──
- Küçük boyutlu parti 1 CPU deploym, draıvası modelinin内存开销可能不值得──
- 导致 `α`骤降的超高温度创作采样──

## 交付成果(Gemiş Yap)

本课产 出 `outputs/skill-eagle3-tuner.md`△ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △  △ △                `N`、 、 、 、 、 、 、 、 、 、 、 、 、 、 、 、 、 、 、 、 、 、 、 、 、 、 、 、 、 、 、 、 、 、 、 、 、 、 、 、 、 、 、 、 、 、 、 、 、 、 、 、 、 、 、 、 、 、 、 、 、 、 、 、 、 、 、 、 、 、 、 、 、 、 、 、 、 、 、 、 、 、 、 、 、 、 、 、 、 、 、 、 、 、 、 、 、 、 、 、 、 、 、 、 、 、 、 、 、 、 、 、 、 、 、 、 、 、 、 、 、 、 、 、 、 、 、 、 、 、 、 、 、 、 、 、 、 、 、 、 、 、 、 、 、 、 、 、 、 、 、 、 、 、 、 、 、 、 、 、 、 、 、 、 、 、 、 、 、 、 、 、 、 、 、 、 、 、 、 、 、 、 、 、 、 、 、 、 、 、 、 、 、 、 、 、 、 、 、 、 、 、 、 、 、 、 、 、 、 、 、 、 、 、 、 、 、 、 、 、 、 、 、 、 、 、 、 、 、 、 、 、 、 、 、 、 、 、 、 、 、 、 、 、 、 、 、 、 、 、 、 、 、 、 、

## 练习(Eğitimler)

1. 运行  İşlem`code/main.py`, Leviathan'ın 50 bin numunesinin test edilmesi ile sonuçlanan testlerde, karantinayı 95%'den az değerde bulunduklarını doğruladı.

2.  Düzgün `α`0.9'a.`c`0.04'e,`N`1 扫描到10 绘画每次调用预期词元数与每词元实际时间, 查找实际时间最小的 `N`, açıklayın 曲线形状──

3. 修改代码模拟 EAGLE-2 树搜索: 每步草稿提出形状为 `[2, 2, 2]`Çekilen, yani sekiz 条 ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒   ⇒ ⇒   ⇒ ⇒    ⇒ ⇒    ⇒ ⇒      ⇒      ⇒        ⇒                                                                                                                                                                                                                                                         `α`Her deney için toplam kelime değerleri kullanmak, aynı hesaplama miktarında 線性链推测解码比较──

4. İki işlem dizisi için birim anahtar değerini gerçekleştirmek için birim dizisi A tamamını kabul et, birim dizisi B'yi 2'de reddet.`kv_length`, ve hiç iş kaybı yok.

5. 阅读EAGLE-3 论文第 4 节(训练时测试,Training-Time Test) 用两句解释:没有 TTT 的朴素草稿训练为何存在暴露偏差 (TTT)  Ekspozisyon Bias (TTT) 以及训练时输入自预测为何能修改它──联系序列到序列 (TTT)                                                                                                                                                                                                                     

## 关键术语(Key Terms)

| 术语 | 常见说法 | 实际含义 |
|------|----------------|------------------------|
| Leviathan 规则（Leviathan Rule） | “min(1, q 除以 p)” | 以 `min(1, q(d)/p(d))` 进行伯努利接受或拒绝；拒绝时从残差采样即可精确保留验证分布 |
| 残差分布（Residual Distribution） | “q 减 p 的正部，再归一化” | 将 `(q - p)_+` 截断到非负并重新归一化，是拒绝时应采样的正确分布 |
| 接受率 α（Acceptance Rate α） | “草稿答对的频率” | 拒绝规则下预期的逐词元伯努利成功概率，决定所有加速计算 |
| EAGLE-1 | “隐藏状态草稿” | 以验证模型最后一层隐藏状态为条件的小型 Transformer 草稿（Li 等，2024） |
| EAGLE-2 | “动态草稿树” | EAGLE-1 加候选续接树，通过一次验证传播中的树注意力评分 |
| EAGLE-3 | “训练时测试” | 去掉特征预测损失，直接训练词元预测，训练时向草稿输入自身输出 |
| 训练时测试（Training-time Test，TTT） | “修复暴露偏差” | 训练时自回归运行草稿，使训练与测试输入分布匹配，直接对应计划采样 |
| 键值回滚（KV Rollback） | “撤销拒绝草稿” | 拒绝后将验证模型键值缓存重置到已接受前缀长度的记账操作 |
| 奖励词元（Bonus Token） | “免费那个” | 全部 `N` 个草稿被接受时，从 `q_{N+1}` 额外采样一个，无需额外验证模型成本 |
| 树注意力（Tree Attention） | “一次验证很多候选” | 使用遵循草稿树拓扑的非因果掩码，一次前向传播计算树中每个节点的 `q_i` |

## 延伸阅读(Daha Fazla Okumak)

- [Leviathan、Kalman、Matias：《通过推测解码实现 Transformer 快速推理》（arXiv:2211.17192，ICML 2023）](https://arxiv.org/abs/2211.17192): Fondasyonlar ve eşitlik fiyatları
- [Chen 等：《使用推测采样加速大语言模型解码》（arXiv:2302.01318）](https://arxiv.org/abs/2302.01318)Özgürlük: Özgürlük önerilen yöntem, kanıt net
- [Li 等：《EAGLE：推测采样需要重新思考特征不确定性》（arXiv:2401.15077）](https://arxiv.org/abs/2401.15077):Eagle-1, Gizli Duruma Koyduğu Şartlı Yazı
- [Li 等：《EAGLE-2：通过动态草稿树加速语言模型推理》（arXiv:2406.16858）](https://arxiv.org/abs/2406.16858)Çevre arama
- [Li 等：《EAGLE-3：通过训练时测试扩展推理加速》（arXiv:2503.01840，NeurIPS 2025）](https://arxiv.org/abs/2503.01840):2026 yıl üretim
- [Cai 等：《Medusa：多解码头》（arXiv:2401.10774）](https://arxiv.org/abs/2401.10774):无需草稿模型的替代方法
- [vLLM 推测解码文档](https://docs.vllm.ai/en/latest/features/spec_decode.html): bütün stratejilerin birleştirilmesi standart üretim referansı
