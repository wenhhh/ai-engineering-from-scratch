# 推测解码:起草、验证、重复(Spekülatör Çözüm  Özetleme, Doğrulama, Tekrarlama)

> Öz geri dönüş çözümü bir dizi, her kelime birini bekliyor. Bu bağımlılık zincirini kırmak için: düşük maliyetli model başlat N 个 kelime, yüksek maliyetli model bir kez önce doğrulamayı tamamladı N 个──草稿 doğru zaman, bir kez büyük model önce doğrulamayı tamamladı N 次生成──

**Type:** Build
**Languages:** Python, Rust
**Prerequisites:** 阶段 7 · 07（GPT 因果语言模型），阶段 7 · 12（KV 缓存与 Flash Attention）
**Time:** ~60 分钟

## 问题(Problem)

70B Büyük Dil Modelı H100'de Ünlü Sözcüğü 30 ms, 3B Çizgibi Model 3 ms, Eğer 3B'nin 5  sözcüğü kullanmasını istese, 70B * bir kez * tekrar kullanın.$5 \times 3 + 30 = 45$ms, en fazla 5 个词元 kabul; doğrudan üretmek için `5×30 = 150 ms`️ ️ ️ ️ ️ ️ ️ ️ ️ ️ ️ ️ ️ ️ ️ ️ ️ ️ ️ ️ ️ ️ ️ ️ ️ ️ ️ ️ ️ ️ ️ ️ ️ ️ ️ ️ ️ ️ ️ ️ ️ ️ ️ ️ ️ ️ ️ ️ ️ ️ ️ ️ ️ ️ ️ ️ ️ ️ ️ ️ ️ ️ ️ ️ ️ ️ ️ ️ ️ ️ ️ ️ ️ ️ ️ ️ ️ ️ ️ ️ ️ ️ ️ ️ ️ ️ ️ ️ ️ ️ ️ ️ ️ ️ ️ ️ ️ ️ ️ ️ ️ ️ ️ ️ ️ ️ ️ ️ ️ ️ ️ ️ ️ ️ ️ ️ ️ ️ ️ ️ ️ ️ ️ ️ ️ ️ ️ ️ ️ ️ ️ ️ ️ ️ ️ ️ ️ ️ ️ ️ ️ ️ ️ ️ ️ ️ ️ ️ ️ ️ ️  ️ ️ ️ ️ ️ ️ ️ ️ ️ ️ ️ ️  ️ ️   ️ ️ 

Bu teknik dağıtımlı bir şekilde sürdürülmelidir. Leviathan vb.2023) ve aynı dönemde Chen vb. tarafından önerilen öneriler, çıkış dizisi ile büyük model bağımsız üretilen dizisi garanti altına almak için önerilen öneriler.**分布完全相同**- Ne kadar hızlı?

4 sınıf taslağının hazırlanması

1. **标准推测解码（Vanilla speculative，Leviathan，2023）。**独立草稿模型,如 Llama 3 1B,加验证模型,如 Llama 3 70B──
2. **Medusa（Cai，2024）。**验证 modelinde birden fazla çözünürlük ve tahmin pozisyonu `t+1..t+k`, bağımsız bir taslak modeli gerekmiyor.
3. **EAGLE 家族（Li，2024、2025）。**轻量草稿复用验证模型隐藏状态, standart programlardan daha yüksek kabul oranı vardır, genellikle 34 倍
4. **前瞻解码（Lookahead decoding，Fu，2024）。**Jacobi 代,完全不需要草稿模型──自我推测,较小众但无需依赖──

2026 yılında tüm üretim önerisi teknikleri 默认提供推测解码──vLLM、TensorRT-LLM、SGLang、llama.cpp

## 概念(Konsep)

### 核心算法 (Közel algoritma)

给定验证模型 $M_q$Daha ucuz bir taslak modeli ile.$M_p$- ...

1. 设 $x_1 \ldots x_k$Çözülmüş.
2. **起草**:用 $M_p$Özgürlük önerisi$d_{k+1}, d_{k+2}, \ldots, d_{k+N}$,草稿概率为 $p_1 \ldots p_N$- Evet.
3. **并行验证**: $x_1 \ldots x_k, d_{k+1}, \ldots, d_{k+N}$Bir kere çalışıyorum.$M_q$, konumunuzu bul .$k+1 \ldots k+N+1$                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                             $q_1 \ldots q_{N+1}$- Evet.
4. **从左至右接受或拒绝草稿词元**Herkese:$i$,                $\min(1, q_i(d_i) / p_i(d_i))$Kabul ediyorum.
5. Yerinde$j$İlk reddedilme sırasında, geri kalanın dağılmasından$(q_j - p_j)_+$采样 $t_j$- İptal edildi.$j$之后所有草稿──
6. Tüm bunlar$N$- Evet, kabul ediyorum.$q_{N+1}$额外采样一个 $t_{N+1}$,即免费奖励词元──

Geride kalan fark dağılım teknikleri, çıkış dağılımının doğru olduğu gibi, önemli bir matematiksel açıdan görülür.$M_q$- Evet.

### 什么决定加速比 (Hızlanma ne anlama gelir)

设 $\alpha$"Hepsi bir taslak sözcükü için beklenen kabul oranı"$c$Çekim ve test maliyetleri için:

- 朴素生成每词元调用一次大模型──
- $\alpha$较高时,推测解码每 $(1 - \alpha^{N+1}) / (1 - \alpha) \approx 1/(1-\alpha)$个词元调用一次大模型──

Tipik deneyim:$\alpha = 0.75$- Evet.$N = 5$时,大模型调用减少3倍──草稿成本是5倍低调用成本,总实际耗时间约减少2.5倍──

**$\alpha$ 取决于：**

- 草稿近近验证模型程度──同家族、同訓練データ 显著提高可$\alpha$- Evet.
- 解码策略──贪心草稿对贪心验证模型时 $\alpha$Yüksek sıcaklık daha zor uyuşturulur, kabul oranı düşer.
- 任务类型──代码和结构化输出更可预测,接受率更高;自由创作接受率更低──

### Medusa:没有草稿模型的草稿(Medusa  taslaklar taslak modeli olmadan)

Medusa, test modelindeki ekstraoutput başlıklı bir alternatif taslak modeli kullanıyor.`t`- ...

```
共享主干 → 隐藏状态 h_t
    ├── head_0：预测 t+1 的词元（标准语言模型头）
    ├── head_1：预测 t+2 的词元
    ├── head_2：预测 t+3 的词元
    ├── head_3：预测 t+4 的词元
```

Her baş kendi mantıksal değerini çıkarır. Önerilerde, adaylık dizisini oluşturmak için, bir kez daha ön yönlü bir deneme programını kullanırken, tüm adaylık yazısını da göz önünde bulundurur.

优点是没有第二模型──缺点是增加可训练参数,需要约1B词元的监督微调阶段,接受率略低于具有优质草稿模型的标准推测解码──

### KİÇİN: tekrar kullanın gizli durum daha iyi bir taslak elde edin

EAGLE-1/2/3 ((Li 等,20242025) genellikle 1 katlı, kabul onay modeli son aşamasında gizli durum kullanır.

EAGLE-3(2025) artırılmış kandidat续写树搜索──vLLM 和 SGLang EAGLE-2/3 作为 Llama 3/4 与 Qwen 3 的默认推测路径──

### KV 缓存的协调(KV önbelleği dansı)

验证把 $N$个草稿词元一次前向送入验证模型,其 KV 缓存增长 $N$ Eğer bir kısım tasarıyı reddedilirse, kabul edilmiş önceye kadar devam etmesi gerekir.

生产实现(vLLM 的 `--speculative-config`、TensorRT-LLM'nin LookaheadDecoder) kullanmak için geçici KV 缓冲区

```figure
draft-verify-tokens
```

## 动手实现(Build It)

参见 `code/main.py` Kütleci önerme biçiminin, yani geri kalanlık dağılımıyla atılan adımların reddedilmesi algoritmasını gerçekleştirmek:

- 大模型: 手写分布执行确定性 softmax, easy to solve验证 接受概率数学──
- 草稿模型: büyük model dağılımına ilişkin rahatsızlıkları gerçekleştirmek
- 接受/拒绝循环, doğrudan örnekle aynı kenar dağılım oluşur.

`code/main.rs`Rust 移植 versiyonu, sadece standart kütüphanesi kullanılarak Python ile aynı işlevi içerir.

```bash
python3 code/main.py
rustc --edition 2021 -O code/main.rs -o /tmp/lesson && /tmp/lesson
```

### 第 1 步: reddetme 步骤(Adım 1: reddetme adımı)

```python
def accept_or_reject(q_prob, p_prob, draft_token, u):
    ratio = q_prob / p_prob if p_prob > 0 else float("inf")
    return u < min(1.0, ratio)
```

`u`-Yöntemli sayı`q_prob`Yapılan çalışmaların sonuçları,`p_prob`Leviathan 定理说明, bu 伯努利 kararı, reddedildikten sonra kalan farkın örneklenmesi, 精保留验证模型分布──

### 第 2 步:残差分布 (İkinci adım: kalan dağılım)

```python
def residual_dist(q, p):
    raw = [max(0.0, qi - pi) for qi, pi in zip(q, p)]
    s = sum(raw)
    return [r / s for r in raw]
```

                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                             `q`- Yeter .`p`, negatif değer kesintiye göre sıfır, yeniden birleştirme, bu dağılımdan reddedilme, yeniden birleştirme, yeniden birleştirme, yeniden birleştirme, yeniden birleştirme, yeniden birleştirme, yeniden birleştirme, yeniden birleştirme, yeniden birleştirme, yeniden birleştirme, yeniden birleştirme, yeniden birleştirme, yeniden birleştirme, yeniden birleştirme, yeniden birleştirme, yeniden birleştirme, yeniden birleştirme, yeniden birleştirme, yeniden birleştirme, yeniden birleştirme, yeniden birleştirme, yeniden birleştirme, yeniden birleştirme ve yeniden birleştirme, yeniden birleştirme, yeniden birleştirme ve yeniden birleştirme.

### 第 3 步:一次推测步骤(Adım 3: Bir spekülatif adım)

```python
def spec_step(prefix, q_model, p_model, N, rng):
    drafts = []
    p_probs = []
    ctx = list(prefix)
    for _ in range(N):
        p_dist = p_model(ctx)
        d = sample(p_dist, rng)
        drafts.append(d)
        p_probs.append(p_dist[d])
        ctx.append(d)

    q_dists = [q_model(prefix + drafts[:i]) for i in range(N + 1)]

    for i, d in enumerate(drafts):
        u = rng.random()
        q_prob = q_dists[i][d]
        p_prob = p_probs[i]
        if u < min(1.0, q_prob / p_prob if p_prob > 0 else float("inf")):
            prefix = prefix + [d]
        else:
            res = residual_dist(q_dists[i], p_model(prefix))
            prefix = prefix + [sample(res, rng)]
            return prefix
    prefix = prefix + [sample(q_dists[N], rng)]
    return prefix
```

接受五个,加一个奖励词元,一次验证前向产生六个词元──

### 第 4 步:测量接受率 (İsteği 4: ölçmek için kabul oranı)

Bu nedenle, bu konuyla ilgili olarak, bir tek düzenleme yapılması gerektiği belirlenmiş bir ilişkiyi görmeli.

### 第5 adım:验证分布等价性 (Büyük 5: dağıtım eşdeğerliğini doğrula)

实测推测循环生成词元的直方图,应与直接从验证模型采样的直方图一致── Leviathan 定理的实践体现,卡方检验可确认差在采样差内──

## 实际应用(Use It)

生产部署:

```bash
# vLLM with EAGLE
vllm serve meta-llama/Llama-3.1-70B-Instruct \
    --speculative-config '{"method": "eagle", "model": "/models/llama-3.1-eagle-70b", "draft_tensor_parallel_size": 1, "num_speculative_tokens": 5}'

# vLLM with vanilla draft model
vllm serve meta-llama/Llama-3.1-70B-Instruct \
    --speculative-config '{"method": "draft_model", "model": "meta-llama/Llama-3.2-1B-Instruct", "num_speculative_tokens": 5}'
```

2026 yılına kadar, TensorRT-LLM en hızlı Medusa yollarını sunmaktadır.`faster-whisper`Şapşır-büyük bir çerçeveye küçük bir çizgi çizgi çizgi çizgi çizgi çizgi çizgi çizgi çizgi çizgi çizgi çizgi çizgi çizgi çizgi çizgi çizgi çizgi çizgi çizgi çizgi çizgi çizgi çizgi çizgi çizgi çizgi çizgi çizgi çizgi çizgi çizgi çizgi çizgi çizgi çizgi çizgi çizgi çizgi çizgi çizgi çizgi çizgi çizgi çizgi çizgi çizgi çizgi çizgi çizgi çizgi çizgi çizgi çizgi çizgi çizgi çizgi çizgi çizgi çizgi çizgi çizgi çizgi çizgi çizgi çizgi çizgi çizgi çizgi çizgi çizgi çizgi çizgi çizgi çizgi çizgi çizgi çizgi çizgi çizgi çizgi çizgi çizgi çizgi çizgi çizgi çizgi çizgi çizgi

**选择草稿方案：**

| 策略 | 何时选择 | 加速比 |
|----------|--------------|---------|
| 标准草稿（1B/3B Llama 家族） | 快速原型，无需训练 | 1.8–2.3× |
| Medusa 头 | 可以微调验证模型 | 2–3× |
| EAGLE-2 / 3 | 生产环境，追求最高速度 | 3–4× |
| 前瞻解码 | 无草稿、无训练、无额外参数 | 1.3–1.6× |

**何时不使用推测解码：**

- 单序列只生成15个词元,额外开销占主导──
- Yüksek yaratıcılık veya yüksek sıcaklık,$\alpha$İzleyip düşecek.
- İç Kayıt Sınırlama Bakanlığı, Çizgi Yazı Modelli Kayıt Gelişir.

## 交付成果(Gemiş Yap)

参见 `outputs/skill-spec-decode-picker.md`△ bu beceri için yeni düşünceler yükleme seçme ◎ ◎ ◎ ◎ ◎ ◎ ◎ ◎ ◎ ◎ ◎ ◎ ◎ ◎ ◎ ◎ ◎ ◎ ◎ ◎ ◎ ◎ ◎ ◎ ◎ ◎ ◎ ◎ ◎ ◎ ◎ ◎ ◎ ◎ ◎ ◎ ◎ ◎ ◎ ◎ ◎ ◎ ◎ ◎ ◎ ◎ ◎ ◎ ◎ ◎ ◎ ◎ ◎ ◎ ◎ ◎ ◎ ◎ ◎ ◎ ◎ ◎ ◎ ◎ ◎ ◎ ◎ ◎ ◎ ◎ ◎ ◎ ◎ ◎ ◎ ◎ ◎ ◎ ◎ ◎ ◎ ◎ ◎ ◎ ◎ ◎ ◎ ◎ ◎ ◎ ◎ ◎ ◎ ◎ ◎ ◎ ◎ ◎ ◎ ◎ ◎ ◎ ◎ ◎ ◎ ◎ ◎ ◎ ◎ ◎ ◎ ◎ ◎ ◎ ◎ ◎ ◎ ◎ ◎ ◎ ◎ ◎ ◎ ◎ ◎ ◎ ◎ ◎ ◎ ◎ ◎ ◎ ◎ ◎ ◎ ◎ ◎ ◎ ◎ ◎ ◎ ◎ ◎ ◎ ◎ ◎ ◎ ◎ ◎ ◎ ◎ ◎ ◎ ◎ ◎ ◎ ◎ ◎ ◎ ◎ ◎ ◎ ◎ ◎ ◎ ◎ ◎ ◎ ◎ ◎ ◎ ◎ ◎ ◎ ◎ ◎ ◎ ◎ ◎ ◎ ◎ ◎ ◎ ◎ ◎ ◎ ◎ ◎ ◎ ◎ ◎ ◎ ◎ ◎ ◎ ◎ ◎ ◎ ◎ ◎ ◎ ◎ ◎ ◎ ◎ ◎ ◎ ◎ ◎ ◎ ◎ ◎ ◎ ◎ ◎ ◎ ◎ ◎ ◎ ◎ ◎ ◎ ◎ ◎ ◎ ◎ ◎ ◎ ◎ ◎ ◎ ◎ ◎ ◎ ◎ ◎ ◎ ◎ ◎ ◎ ◎ ◎ ◎ ◎ ◎ ◎ ◎

## 练习(Eğitimler)

1. **简单。**运行  İşlem`code/main.py`, 50,000 词元 üzerinde doğrulamak için tahmin dağılımı test modelinin doğrudan örneği dağılımıyla uyumludur, karın test p > 0.05。
2. **中等。**- Evet .$\alpha = 0.5, 0.7, 0.85$Aşağı çizim hızlandırma oranı (→$N$Çekilen işlevler$\alpha$En iyisi$N$△ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ $(1 - \alpha^{N+1}) / (1 - \alpha)$◊)
3. **困难。**实现微型 Medusa:取第14 课综合实践 GPT,添加3 额外语言模型头,预测 t+2、t+3、t+4──
4. **困难。**实现回滚:从 10 词元前 KV 缓存开始,输入 5 草稿,模拟在位置 3 拒绝──验证下次代读取缓存正确对应前加前 2 已接受草稿──

## 关键术语(Key Terms)

| 术语 | 常见说法 | 实际含义 |
|------|-----------------|-----------------------|
| 草稿模型（Draft model） | “便宜的那个” | 提出候选词元的较小模型，通常比验证模型便宜 10–50 倍。 |
| 验证模型（Verifier） | “大的那个” | 我们要保持其分布的目标模型，每推测步骤运行一次。 |
| 接受率（Acceptance rate，$\alpha$） | “草稿多常正确” | 验证模型接受草稿的逐词元概率，通常 0.7–0.9。 |
| 残差分布（Residual distribution） | “拒绝后的备用分布” | 归一化的 `(q - p)_+`，拒绝时从中采样可保留验证模型分布。 |
| 奖励词元（Bonus token） | “免费的那个” | 全部 N 个草稿被接受时，再从验证模型下一步分布采样一个。 |
| Medusa | “无独立草稿的推测” | 验证模型上的多个语言模型头并行预测 t+1..t+k。 |
| EAGLE | “隐藏状态草稿” | 以验证模型最后一层隐藏状态为条件的微型 Transformer 草稿。 |
| 前瞻解码（Lookahead decoding） | “Jacobi 迭代” | 通过不动点迭代自我推测，无需草稿模型。 |
| 树注意力（Tree attention） | “同时验证多个候选” | 同时考虑多条草稿续写的分支验证。 |
| KV 回滚（KV rollback） | “撤销拒绝的草稿” | 临时 KV 缓冲区，接受时提交，拒绝时丢弃。 |

## 延伸阅读(Daha Fazla Okumak)

- [Leviathan、Kalman、Matias（2023）：通过推测解码实现 Transformer 快速推理（Fast Inference from Transformers via Speculative Decoding）](https://arxiv.org/abs/2211.17192): çekirdek algoritma ve eşitlik fiyatı belirleme
- [Chen 等（2023）：用推测采样加速大语言模型解码（Accelerating Large Language Model Decoding with Speculative Sampling）](https://arxiv.org/abs/2302.01318)Aynı dönem önerildi, Bernuli açık kanıtlamak reddetti.
- [Cai 等（2024）：Medusa：具有多个解码头的简易大语言模型推理加速框架（Medusa: Simple LLM Inference Acceleration Framework with Multiple Decoding Heads）](https://arxiv.org/abs/2401.10774)Medusa 论文与树注意力验证。
- [Li 等（2024）：EAGLE：推测采样需要重新思考特征不确定性（EAGLE: Speculative Sampling Requires Rethinking Feature Uncertainty）](https://arxiv.org/abs/2401.15077):Eagle-1, Hid Hidden Status Conditions草稿
- [Li 等（2024）：EAGLE-2：用动态草稿树加速语言模型推理（EAGLE-2: Faster Inference of Language Models with Dynamic Draft Trees）](https://arxiv.org/abs/2406.16858):Eagle-2,动态树深度──
- [Li 等（2025）：EAGLE-3：通过训练时测试扩大大语言模型推理加速（EAGLE-3: Scaling up Inference Acceleration of Large Language Models via Training-Time Test）](https://arxiv.org/abs/2503.01840)- Ne? - Evet.
- [Fu 等（2024）：用前瞻解码打破大语言模型推理的串行依赖（Break the Sequential Dependency of LLM Inference Using Lookahead Decoding）](https://arxiv.org/abs/2402.02057):无草稿的前方案──
- [vLLM 文档：推测解码（Speculative Decoding）](https://docs.vllm.ai/en/latest/features/spec_decode.html)Bu nedenle, bu yöntemin en iyi yöntemi,
- [SafeAILab / EAGLE 参考实现](https://github.com/SafeAILab/EAGLE):Eagle-1/2/3 参考代码──
