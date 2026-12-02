# 服务引擎内部机制(Serving Engine Internals):PageAtention、连续批处理与分块预填充

> Modern servis motorunun geçiş gücü tek bir teknik yerine üç birbirini güçlendiren varsayılan mekanizmaya dayanır. PayedAttention 始终开启──连续批处理(Continuous batching) 解码代之间将新请求加入活批次──分块预填充(Chunked prefill) 切分长提示词,防止解码词元长期不能执行──三者同时开启后, H100 SXM5 上的 Llama 3.3 70B FP8 128 发发行后达到 2,200-2,400 tok/s, vLLM LLLL默认配置高约25%,是简单的 PyTorch循环的 3-4 环. 本课阅读`code/main.py`Ortalama basitleştirilmiş sürekli birim işlemci, vLLM biçiminde ayarlama önceden doldurma ve kodlama için.

**Type:** Learn
**Languages:** Python, TypeScript (标准库，简化连续批处理调度器)
**Prerequisites:** 阶段 17 · 01（模型服务，Model Serving）、阶段 11（LLM 工程，LLM Engineering）
**Time:** ~75 分钟

## 学习目标(Eğitim hedefleri)

- KV 缓存分配器, blok 块表, ve neden üretim yükü altında parçacık oranı% 4'ten düşük olduğunu açıklayın.
- 按代绘制连续批处理过程:完成的序列如何离开,新序列如何加入,而无需清空批次──
- Bir cümle kullanarak, bölgeyi önceden doldurmayı tanımlayarak, onu koruma tarama göstergesini belirtti.
- Tüm optimizasyonları etkinleştirmeden önce, kontrol edilen sürümlerin uyumluluğu vLLM'nin işlev bileşeni.

## 问题背景 (Problem)

朴素 PyTorch 服务循环每次运行一个请求:分词、预填充、解码直到EOS,然后返回──一个用户时可行,百个用户时就变成了耐心等待的队列──直观修复是静态批处理 (static batching),但它将每个请求填充到窗口内最长提示词,将每次解码填充到最长期期输出,整个批被最慢序列拖住──你永远为不满的填充费,快请求等待缓缓请求──

vLLM Aynı zamanda üç sorunu çözmektedir. Klasik sürekli bellek dağıtımı KV'nin 缓存碎片'larının GPU'nun 显存,PagedAttention'un %60'ın %80'ini kullanmasını sağlar. Bu şekilde bu harcamaları önler. Sürekli birimle işlem yapılması, her çözümü 代 arasında katılım ve ayrılma taleplerini gerçekleştirmesini sağlar.

2026 yılında üretim standart uygulaması üç tarafta tamamen açık.

## 核心概念(Köncept)

### 将 PagedAttention理解为虚拟内存系统(PagedAttention as a virtual memory system)

Her bir dizi KV'nin büyüklüğü büyüklüğünde .`num_layers × 2 × num_heads × head_dim × seq_len × bytes_per_element`❖ Llama 3.3 70B, BF16 için aşağıdaki sırada yaklaşık 1.25 GB vardır. Eğer her bir talep 8192 个位置预留, ancak ortalama olarak sadece 1500 词元 kullanırsa, bu harcamaların yaklaşık %82'sini karşılıyor.

PagedAttention 借鉴操作系统虚拟内存: her dizi KV 缓存不必连续,而是按固定大小的块分配,默认每块16 词元。每个序列有块表(Block table),将逻辑词元位置映射到物理块 ID。序列超过已分配块时再加一块,完成时将块归归池中。

碎片率 klasik programın %60-80%'inden aşağıya düştü PagedAttention'un %4'e kadar aşağıda.`--gpu-memory-utilization`,默认 0.9, vLLM'e yükleme yükleme ve aktive sonrasında, KV blokları için fazladan HBM'yi bırakın.

### 代级连续批处理(İterasyon düzeyinde sürekli serileme)

旧式动态批处理 bir pencerenin olmasını beklemiş olur. Örneğin 10 ms) 齐批次, sonra tüm süreç tamamlanana kadar prefill ve多轮解码 uygulayacaktır.

连续批处理在每个解码步骤之间运行――运行中的序列集合 olarak adlandırılır `RUNNING`列表──每轮代:

1. - Evet .`RUNNING`移除刚达到 EOS veya max_tokens 序列──
2. 调度器检查等队列; eğer boş bir KV blok varsa, önceden doldurma veya yeniden başlatma işlemleri sırasında yeni bir dizi kabul edilir.
3. Şu anda`RUNNING`Orta sıralar, her sıra yeni bir kelime çıkarır.

批次大小从不填充到固定数――输出进度 序列共享一次融合前向计算――2026 yıl vLLM olarak adlandırılacak`V1 scheduler`❖ Key unchanged condition is:调度器 per fois解码代运行一次,而不是 per request运行一次──

### 分块预填充保护 ITL 尾延迟(Kümüşlü ön doldurma ITL kuyrukunu korur)

预填充受计算限制──一块 H100 上,Llama 3.3 70B 处理 32k 词元提示词,仅预填充就耗时约800 ms──预填运行时,批次中其他序列的解码词元都在等待──在服务循环中,一个长提示词的首词元延迟(TTFT),将变成其他数十位用户的词元间延迟(Inter-token latency,ITL) 尖峰──

Bölüm ön doldurma, sabit büyüklükteki bloklara önceden doldurulacaktır, öntanımlı 512 词元, her blok düzenleme.

### Üç defalama işleminin birbiriyle etkileşimi

Üç fonksiyon birbirine bağımlılık. PayedAttention olarak düzenleyici, ağırlık dağılımını ölçmek için küçük bir parçacık KV resurs sağlar.`RUNNING`Listede yapılan kararlar, bağımsız bir sistem değil, başka bir düzenleme stratejisi.

Siz her parametreyi hatırlamak zorunda değilsiniz, ancak düzenleyiciyi optimize etme hedefini anlamanız gerekir: KV blok büdcesi içinde, bölük bölükleri önceden doldurarak, etkili bir yığınlıktı optimize etmek için.

### 核查兼容性矩阵

Aynı zamanda birçok işlev etkinleştirilmeden önce, her bir kişi belirli vLLM  sürümlerinin uyumluluk matrası kontrol gruplarını kontrol eder, çünkü farklı sürümlerin desteklenen bir kombinasyon değişir. v0.18.0'un işlev matrası, çözümü ile bölük ön doldurma  ön kassalama işaretini uyumluluk olarak belirleyecektir.`"method": "eagle3"`),详见阶段 17 · 05。

### 应记住的数值 (Hatırlamalısın)

- Llama 3.3 70B FP8、H100 SXM5、128 并发, 三项全开:2,200-2,400 tok/s。
- Aynı model,默认 vLLM(无分块预填充): Yaklaşık 1.800 tok/s。
- Aynı model, basit PyTorch ön yön döngüsü: yaklaşık 600 tok/s
- 生产负载下 PagedAttention 的 KV 碎片浪费:<4%──
- 混合负载 P99 ITL: %blc ön doldurma 15 ms, %50 ms henüz etkinleştirilmedi

### 调度器的样子(Sistemci nasıl görünüyor)

```
while True:
    finished = [s for s in RUNNING if s.is_done()]
    for s in finished: release_blocks(s); RUNNING.remove(s)

    while WAITING and have_free_blocks_for(WAITING[0]):
        s = WAITING.pop(0)
        allocate_initial_blocks(s)
        RUNNING.append(s)

    # schedule prefill chunks + decode in one batch
    batch = []
    for s in RUNNING:
        if s.in_prefill:
            batch.append(next_prefill_chunk(s))   # e.g. 512 tokens
        else:
            batch.append(decode_one_token(s))     # 1 token

    run_forward(batch)                            # one fused GPU call
```

`code/main.py`Python standard library'i gerçekleştirmek için bu döngü, simülasyon kelimelerinin sayısını ve önye doğru hesaplama gecikmesini kullanmakla gerçekleşmiştir.

```figure
tensor-parallel
```

## 实际应用(Use It)

`code/main.py`模拟支持功能开关的 vLLM 式调度器──运行它,观察:

- `NAIVE`模式: bir kere bir istek, hiçbir miktarda işlem yapılmamıştır.
- `STATIC`模式: fill fill并等待,即经典批处理──
- `CONTINUOUS`Mod: Her dönem gerçekleştirilen kabul ve serbest bırakma
- `CONTINUOUS + CHUNKED`模式:预填充片段与解码交错执行──

输出展示总吞吐量(每虚拟秒词元数) 、平均 TTFT 和 P99 ITL──混合流量下,`CONTINUOUS + CHUNKED`Bu bir yol olmalı.

## 交付成果(Gemiş Yap)

本课产 出 `outputs/skill-vllm-scheduler-reader.md` Giriş hizmetleri konumu, tıklama büyüklüğü, KV ı açık depolama oranı, önceden doldurma büyüklüğü ve tahmin çözme kod konumu, yani düzenleyici teşhis elde edilebilir, üç öntanımlı mekanizmanın hangi bir parçası olduğunu belirlemek ve neyi düzenlemesi gerektiğini belirtmek.

## 练习(Eğitimler)

1. 运行  İşlem`code/main.py`◊                                                                                                                                                                                                                                                              `STATIC`ile`CONTINUOUS`◊ Yüklenme oranı farkı, prefill efficiency, decode efficiency, or final delay?
2. 修改简化调度器,增加 `--max-num-batched-tokens` H100 上运行 Llama 3.3 70B FP8 时,正确值是多少?提示: KV 块大小和空块数,而非原始 HBM 容量而取决于 KV 块大小和空块数,而非原始 HBM 容量。
3. 重读 vLLM v0.18.0 发行说明,列出互斥参数组合──
4. 1000 个请求的轨迹计算 KV 缓存碎片浪费:平均输出 1,500 词元,标准差 600 词元――比较(a) maksimum 8192 连续分配按每请求,(b) PageedAttention 每块 16 词元――
5. Neden P99 ITL'yi geliştirdiğini, ancak tek başına kullanmak toplama oranını arttırmadı.

## 关键术语(Key Terms)

| 术语 | 常见说法 | 实际含义 |
|------|----------------|------------------------|
| PagedAttention | “KV 技巧” | KV 缓存固定大小块分配器，碎片率 <4% |
| 块表（Block table） | “页表” | 每序列从逻辑词元位置到物理 KV 块的映射 |
| 连续批处理（Continuous batching） | “正确的动态批处理” | 每次解码迭代都做出接纳与释放决策 |
| 分块预填充（Chunked prefill） | “拆分预填充” | 将长预填充分成 512 词元片段，与解码交错执行 |
| 首词元延迟（TTFT） | “首个词元时间” | 预填充、排队与网络耗时之和，长提示词下由预填充主导 |
| 词元间延迟（ITL） | “词元之间的延迟” | 相邻解码词元的时间间隔，主要受批次大小影响 |
| 有效吞吐量（Goodput） | “满足 SLO 的吞吐量” | 仍能达到 TTFT 和 ITL 目标的请求/秒（阶段 17 · 08 将其报告为满足要求的请求占比） |
| V1 调度器 | “新调度器” | vLLM 在 2026 年使用的调度器；通过分块预填充执行连续批处理 |
| `--gpu-memory-utilization` | “显存旋钮” | 加载权重和激活后，为 KV 块预留的 HBM 比例 |

## 延伸阅读(Daha Fazla Okumak)

- [vLLM 文档：推测解码](https://docs.vllm.ai/en/latest/features/spec_decode/):分块预填充与推测解码兼容性的官方资料──
- [vLLM 发行说明（NVIDIA）](https://docs.nvidia.com/deeplearning/frameworks/vllm-release-notes/index.html):2026 yılın yayın ritmu ve versiyon belirli davranışları
- [vLLM 博客：PagedAttention](https://blog.vllm.ai/2023/06/20/vllm.html)İlk olarak, bu dağıtımcıyı anlama yöntemini bugün bile tanımlamıştır.
- [PagedAttention 论文（arXiv:2309.06180）](https://arxiv.org/abs/2309.06180): parça analiz ve düzenleme cihazı tasarım
- [Aleksa Gordic：深入 vLLM](https://www.aleksagordic.com/blog/vllm)V1 调度器详解:
