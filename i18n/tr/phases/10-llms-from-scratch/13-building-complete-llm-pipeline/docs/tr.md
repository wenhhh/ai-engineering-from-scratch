# 构建完整大语言模型流水线 (Bütün LLM boru hattı inşa etmek)

> Bölüm 1-12'deki içerikler aynı su akımının aşamalarıdır. Bu dersler yapı sağlayacak ve onları bir sonun ardından bir araya getirecek.

**Type:** Build
**Languages:** Python (stdlib), Rust
**Prerequisites:** 阶段 10 的全部第 01-12 课
**Time:** ~120 分钟

## 学习目标(Eğitim hedefleri)

- Önceki 12 ders içeriğini birleştirmek için iki bölüm bölge sözcükleri ders, veriler, önceden eğitim, genişleme, SFT, RLHF, DPO, CAI, değerlendirme, ölçüm, önerme)
- 定义阶段间的交付物契约(Artifact Contract): Her aşamada ne tüketilir, ne üretilir ve sonraki aşamada nasıl giriş yapılır
- 构建编排器(Orchestrator),跟踪实验、计算交付物哈希,并依据评估值控制发布决策
- 设计回滚方案(Rollback Plan): hangi teslimatlar ucuz, hangilar pahalı ve hangi kontrol noktaları bozuldu

## 问题(Problem)

Önceki bölümler bağımsız çalışmalar yapabilir:分词器已训练,小型 GPT 已训练,SFT 数据集已组装,奖励模型已训练,DPO 已运行,评估已测量,量化权重已导出,推理服务器已启动── ama bunların her biri kendi bir not defteridir, her birinin kendi belirleme, çıkış yolu ve随机种子──

Ön kenar model eğitimi bir not defteri değil. Llama 3 405B yaklaşık 54 günde 3000 milyon H100 小时, DeepSeek-V3 yaklaşık 280 milyon H800 小时を使い, bu süre içinde, bir kontrol noktası bozuldu, bir veri kirliliği veya bir değerlendirme bozuldu, tüm bunlar takımın bir hafta gerçek zaman ve bir ay GPU 予算 ekibi'nin kurallara bağlı olduğunu gösterir.

Bu, genel bir uygulama. Bütün sistemleri bir notda bir kenara kadar çalıştırmak yerine, koordinasyon düzenleyicisini yazmak, çalışmaların açıklanmasını tanımlamak, karar vermeyi kontrol etmek ve üçüncü tarafın sadece bir dosya ile çalışmanızı yeniden başlatmasını sağlamak.

Bu model 100M'den 1T'ye kadar genişletildi. Parametrler değişmez. Aynı şekilde dört bileşeme vardır: Çekim, düzenleyici, değerlendirme kapısı ve teslimat malzeme depoları, zaten Llama 3'yi kullanabilir, ayrıca geri kalan GPT'lerinizi kullanabilir.

## 概念(Konsep)

### 十二个阶段 (On iki aşama)

阶段 10'un her sınıfı 流水线阶段に対応します.

```mermaid
graph TD
    S1["01 分词器词表（Tokenizer Vocab）"] --> S2["02 已训练分词器"]
    S2 --> S3["03 分片数据集"]
    S3 --> S4["04 基座模型检查点"]
    S4 --> S5["05 扩展训练配方"]
    S5 --> S6["06 SFT 检查点"]
    S6 --> S7["07 奖励模型 + PPO 策略"]
    S6 --> S8["08 DPO 策略"]
    S7 --> S9["09 CAI / GRPO 改进策略"]
    S8 --> S9
    S9 --> S10["10 评估报告"]
    S9 --> S11["11 量化权重"]
    S11 --> S12["12 推理服务器"]
    S10 --> GATE["发布门槛（Ship Gate）"]
    S12 --> GATE

    style S1 fill:#1a1a2e,stroke:#e94560,color:#fff
    style S4 fill:#1a1a2e,stroke:#0f3460,color:#fff
    style S9 fill:#1a1a2e,stroke:#0f3460,color:#fff
    style GATE fill:#1a1a2e,stroke:#51cf66,color:#fff
```

阶段 07 和 08 步行运行,其它都是硬依赖. 修改阶段 02 的分词器将所有下游交付物失效; 修改阶段 10 的评估,将发行决策失效.

### 运行清单(Manifest)

运行清单(Manifest) bir dosyadır, bir kez yapılan bir işlemin tam olarak anlatılması, yeterli olarak yeniden düzenlenmesi, 流水线产出的任何内容,都不应依赖未记录在清单中的状态──这些字段普通但不可缺少──

```
pipeline_version: 1.2.3
seed: 42
git_commit: a1b2c3d4
stages:
  01_tokenizer:
    recipe: bpe_32k
    input_hash: sha256:...
    output_hash: sha256:...
    wall_clock_sec: 3600
    cost_usd: 12
```

阶段 N'in çıkışı 哈希就是阶段 N+1'in giriş 哈希── herhangi bir fark su akışını durdurur, bu nedenle daha erken bir zamanda veri bozukluğu tespit eder.

 Praktiki olarak, ekip, küçük YAML  modeli ve temizlik kontrolcüsü kullanarak, önceki başarılı çalışmanın farkı karşılaştırmak için kullanmaktadır.

### 交付物类型(Messap Tipleme)

Her aşamada çıkan ürünler, bir çeşit teslimat türüdür.

| 阶段 | 交付物类型 | 关键字段 |
|-------|--------------|-----------|
| 01-02 | 分词器（Tokenizer） | vocab.json、merges.txt、config.json、哈希 |
| 03 | 数据集（Dataset） | shards[]、行数、词元数、去重统计 |
| 04-05 | 检查点（Checkpoint） | weights.safetensors、config.json、优化器状态、步数 |
| 06 | 监督微调模型（SFT Model） | 检查点 + SFT 配方 + 数据混合比例 |
| 07 | 奖励模型（Reward Model） | RM 检查点 + 偏好数据哈希 |
| 08-09 | 策略（Policy） | 检查点 + 参考哈希 + beta + 已消耗 KL 预算 |
| 10 | 评估报告（Eval Report） | 基准分数 + 回归差异 + 评估数据哈希 |
| 11 | 量化模型（Quantized Model） | 量化权重 + 校准数据 + 相对 FP16 的准确性差值 |
| 12 | 服务器规格（Server Spec） | 端点 + 模型哈希 + 配置 + 可观测性挂钩 |

Tip mekanizması en yaygın hata modelini önler: Staj 08'ün çıkışını Staj 06'un girişini oluşturarak, DPO'nun eğitim modelini SFT yolları boyunca yayınlar.

### Evall Kapısı

                                                                                                                                                                                                                                                              

```
gates:
  mmlu:      >= baseline + 0.5   # 不得退化
  humaneval: >= baseline + 1.0
  truthfulqa: >= baseline         # 不得下降
  safety_refusal_rate: <= 0.05
  kl_from_reference: <= 25.0
  cost_total_usd: <= 50000
```

Her bir giriş, sayısal değerdir, yanlış görünemez, aynı zamanda bir başvuru imzası da olamaz. Eğer tüm girişler geçerse, teslimatın yayınlanacak olarak belirlenmesi gerekir.

两门能阻止多数灾难――*归归) *门要求新模型在核心基准上至少不低于旧模型,用于捕获训练缺陷――*KL 预算(KL Budget) *门要求对齐后策略对参考模型的漂移不超过X,用于发现过度对齐――每条生产流水线都有两者──

### 编排器(Orkeströr)

编排器 bir kod parçasıdır, temizleme, düzenleme aşamasını okumaktan sorumludur, teslimatları takip eder ve herhangi bir anlaşmayı ihlal ederken durdurur.

编排器职责很集中:

1. Çekilmez bir çerçeveye doğru yönlendirilmiş siklik grafik, DAG)
2. Her aşamada, kontrol beklenmiş çıkışın var olup olmadığını ve doğru olup olmadığını kontrol ederek, eğer geçerse atlatılmaktadır.
3. 运行阶段, catch stdout/stderr, measures actual time and cost──
4. 验证输出哈希是否符合下游阶段的预期输入哈希──
5. 失败时写出部分清单,记录确切失败阶段,并以非零状态退出──

Bu yaklaşık 200 Python'a benziyor.`code/main.py`◊ Gerçek su akımının alt katı kullanımı `torchrun`Ya da`ray`Koleksiyon üzerinde her aşama gerçekleştirilmektedir, fakat düzenleyici kendiliğinden tek bir makinede çalışır.

### 实验跟踪与交付物存储(Deneyim Takip ve Sanatlı Sanatlı Depolama)

Diki dış sistem su akımı için temel destek sağlar.

**实验跟踪器（Experiment Tracker，wandb、neptune、mlflow）。**阶段记录损失曲线、评估标标标和系统遥测──三周后需要比较运行A与B,就去跟踪器中查看──团队几乎总是使用托管跟踪器,因为自编编写会占用本应投入训练的时间──

**交付物存储（Artifact Store，S3、R2、GCS）。**Veri kümesi, yazılım ve değerlendirme raporlarının değişmez nesneler depolaması için kullanılır.`latest.pt`Bu tür dosyaları kullanmak kolay.`ckpt-7b-step-20000-sha256:abc123.safetensors`Sadece bir anlaşma.

编排器向两者写入──跟踪器供应人查看图表,交付物存储供下一阶段查找输入──

### 成本核算 (Kostlama)

Bir öncü eğitiminde kesin miktarda, bütçe kuralı iki tarafta.

**运行前估算（Pre-run Estimate）。**Çekim hesaplama yapılır. Önemli olan ise, bu işlemin başlatılmasını reddeder.

**运行中跟踪（In-run Tracking）。** aşamalar gerçek zaman ve maliyet kayıtlarını listeye koyacaktır.  aşamaların sonundan sonra, kalan bütçe kontrolü yapılacaktır.  Eğer bir aşama ödemek yapılırsa, yeni bir aşama için yeni kalan bütçe değerlendirmesi yapılacaktır. 

Llama 3  rapor maliyeti$61M，DeepSeek-V3 报告的主要预训练成本为 $5.6M: fark, temel olarak hardware efficiency ve hybrid expert (Mixure-of-Experts, MoE) 'den gelir.

### 可复现性与确定性 (Kötürülebilirlik vs. Determinizm)

两者不相同──*可复现(*Reproducible) *指同样清单、代码和基础设施,产生下游指标等价的检查点──*确定性(Deterministik) *指输出逐位相同──

Modern büyük dil model eğitimi tekrarlanabilir, ancak kesin değildir. Yayınlanmış eğitimlerin kısımlandırma sırası, GPU 内核的不确定性 (cuBLAS、flash-attn) ve karışık kesinlik 舍入, birlikte farklı işleyişlerdeki浮点数 1e-5 级差 oluşmasını sağlıyor. Bu değişmeyen son göstergeye hiçbir etkisi yoktur, ancak adım adım farklılık testini yapamaz.

```mermaid
graph LR
    M["运行清单（Manifest）v1.2.3"] --> O["编排器（Orchestrator）"]
    O --> S["阶段 01 → 12"]
    S --> AS["交付物存储（Artifact Store）\n（内容寻址）"]
    S --> ET["实验跟踪器（Experiment Tracker）\n（指标、曲线）"]
    AS --> GATE["评估门槛（Eval Gate）"]
    ET --> GATE
    GATE -->|通过| SHIP["发布（Ship）"]
    GATE -->|失败| ROLL["回滚方案（Rollback Plan）"]

    style M fill:#1a1a2e,stroke:#0f3460,color:#fff
    style GATE fill:#1a1a2e,stroke:#e94560,color:#fff
    style SHIP fill:#1a1a2e,stroke:#51cf66,color:#fff
    style ROLL fill:#1a1a2e,stroke:#c0392b,color:#fff
```

### Çekilme Planı

İşlem başlamasından önce, her aşamada başarısızlık sonrası işlem yazılsın, üç sınıf olarak bölünür.

- **重跑便宜**(数小时):分词器、评估、量化、推理服务器,直重跑──
- **中等成本**(数天):SFT、DPO、CAI,基座模型, sadece yeniden koşmaya hazırlıklı olarak devam et.
- **昂贵**Bu programda tekrar çalışmak için bir tane daha kullanmak gerekmez.

阶段依赖有类型和哈希,因此编排器可自动计算回滚集合:让失败阶段及其全部后代失效.

### 2026 yıl gözlemlenmiş üretim配方 (Yükleme Reçepleri 2026 yılında gözlemlenmiştir)

Çoğu grup aynı kemikleri buldu.

- 分词器:带字节回退 (Byte Fallback) 的 128k 字节对编码 (BPE),在小型、均衡的多语言切片上训练──
- 预训练:10-20T 词元,主要是网页、代码和合成数据──采用 Muon 或 AdamW 优化器,FSDP2 或 DeepSpeed ZeRO-3,梯度检查点(Gradient Checkpointing),BF16 权重与FP32 主副本──
- 监督微调(SFT) 500k-2M 指令对,混合人工与合成数据,对评估集严格去重――
- DPO veya CAI + GRPO── sadece RLHF kullanırken, DPO'nun işlenmesi zor.
- 评估:MMLU-Pro、MATH、HumanEval+、GPQA、SWE-Bench Verified、LiveBench, yanı sıra kamuoyunun hiç görmediği özel bir eserler
- 量化: servis kullanımı 4 位 GPTQ veya AWQ;准确性差值 önemli güvenlik değerlendirmesi kullanımı 8 位。
- Servis:vLLM、TensorRT-LLM veya kendiliğinden geliştirme motoru, sürekli birimleme, önerme ve anahtar değerleri depolama seçimi kullanımı

Sayı her altı ayda bir değişir, kalıntı değişmez.

```figure
beam-search
```

## 动手实现(Build It)

Bu ders kodu, düzenleyici ve temizleme denetleyicisi, 12 adet eğitim kitabı değil. Her aşamada, simülasyon, oluşturma şekli ve doğru çıkış ve teslimat eşyaları ile yerleşim yapılır.

完整实现见 `code/main.py`❖ Key bölüm:

- `Manifest`Görevi: 流水线版本、随机种子、 Git 提交、阶段、门。
- `Stage`Görevi sınıfı: adı, tipi, giriş, çıkış, çıkış, gerçek zaman, maliyet.
- `Orchestrator.run()`:解析 DAG、调度阶段、验证哈希、更新清单──
- `EvalGate.check()`: read取值, compared with the latest assessment report, return through or fail.
- `ArtifactStore`(内存实现): 按哈希存取,模拟 S3。
- `CostTracker`: aşama aşama ve toplam takip, aşama aşama süre durdurmak

`main.py`Orta akım hattı 12 pozisyon aşamasında çalışarak, bir liste oluşturur ve başarısız bir değerlendirme kapısını tetikler.

## 实际应用(Use It)

標準工作流程有三条命令──

```bash
python code/main.py plan    # 验证清单、估算成本、打印 DAG
python code/main.py run     # 执行阶段，写入 manifest.out.yaml
python code/main.py gate    # 读取 manifest.out.yaml，应用评估门槛，决定发布或暂缓
```

Rust 版本运行相同 `plan`步骤:

```bash
rustc --edition 2021 -O code/main.rs -o /tmp/lesson && /tmp/lesson plan
```

Her seferinde.`plan`◊ çoğu su akımının eksikliği planlama aşamasında ortaya çıkar, örneğin kapı değer eksikliği ◊ zaman ve bütçe ödemesi ◊ çalışmalar ◊`plan`没有成本,运行 `run`则贵──应在便宜的一侧发现缺陷来节省费用──

`gate`输出为 `SHIP`Ya da`HOLD: <reason>`                                                                                                                                                                                                                                                              

## 交付成果(Gemiş Yap)

本课产 出 `outputs/skill-llm-pipeline-reviewer.md` Giriş önerilen su hattı liste, tüm anlaşmaları kontrol eder: aşama tipi, haşlı zincir, kapı, dönüşüm programı, maliyet tahminleri,

## 练习(Eğitimler)

1. 扩展编排器,支持阶段 07 与 08 并行执行,使用标准库 `concurrent.futures`模块──确认最终清单记录两阶段的输出,且阶段09 的输入哈希是两阶段的输入的确定性组合──

2. 添加污染检查) 门──给定评估数据集哈希与训练数据集分片,计算重叠(精确字符串匹配或13 元语法匹配) 重叠超过0.1% 时失败──输入被污染的训练集,确认门会暂缓运行结果发布──

3. İlk olarak, maliyet tahmincisi gerçekleştirmek için bir çalışma yapıldı. İlk olarak, H100'in BF16 算力 989 TFLOP'u, Model浮点运算利用率ı (Model FLOPs Utilisation, MFU) %40'u, GPU'ya karşı 2.50 dolarlık bir çalışma yapıldı.

4. 实现部分回滚──模拟阶段 09(CAI) başarısız, sonra tekrar koş 09 to 12,保留 01-08 缓存──编排器应通过哈希识别缓存交付物并跳过它们──测量对完整重跑节省的实际时间──

5. 添加可观测性(Observability) ―― OpenTelemetry 跨度(Span) her aşamada yayınlanır, özellikler parametre 已见元数、损失和成本── 跨度 olarak gönderilmektedir.

## 关键术语(Key Terms)

| 术语 | 常见说法 | 实际含义 |
|------|----------------|----------------------|
| 运行清单（Manifest） | “配方文件” | 描述流水线版本、种子、逐阶段配置和门槛阈值的 YAML 或 JSON，足以重放一次运行 |
| 内容寻址（Content-addressed） | “按哈希而非名称” | 按内容 SHA-256 存储交付物，避免混淆版本 A 和 B |
| 评估门槛（Eval Gate） | “发布标准” | 基准指标和安全分数的数值阈值，通过后才能将交付物标为可发布 |
| KL 预算（KL Budget） | “对齐漂移多远” | 对齐阶段累计 $\mathrm{KL}(\text{policy} \Vert \text{reference})$ 的上限，以门槛强制执行 |
| 模型浮点运算利用率（Model FLOPs Utilization，MFU） | “用了多少 GPU” | 实际 FLOPs 除以理论峰值，70B 规模通常为 40%，7B 为 55% |
| 回滚方案（Rollback Plan） | “坏了怎么办” | 预先为各阶段写好的失败动作：重跑、回退、修改输入后重训 |
| 编排器（Orchestrator） | “指挥者” | 读取清单、调度阶段、验证哈希，并在任何契约违反时停止的进程 |
| 交付物存储（Artifact Store） | “权重的版本化 S3” | 不可变、内容寻址的对象存储，是检查点、数据集和评估报告的唯一事实来源 |
| 可复现（Reproducible） | “重放得到相同指标” | 权重逐位不同但下游指标等价，是分布式大语言模型训练的现实目标 |
| 成本门槛（Cost Gate） | “不能超过 X” | 运行前成本估算与运行中跟踪器；估算超预算时流水线拒绝启动 |

## 延伸阅读(Daha Fazla Okumak)

- [Dubey 等，2024：《Llama 3 模型家族》](https://arxiv.org/abs/2407.21783)En detaylı açık ön kenar su hattı açıklaması, kapsamlı veriler, eğitim, uyum ve değerlendirme
- [DeepSeek-AI，2024：《DeepSeek-V3 技术报告》](https://arxiv.org/abs/2412.19437)Verimlilik öncelikli akış yolu, maliyet yaklaşık olarak Llama 3 seviyesinin eğitiminin onunda biri
- [Kaplan 等，2020：《神经语言模型的缩放定律》](https://arxiv.org/abs/2001.08361)İlk hesaplama: Veriler ve parametre ile ilişki
- [Hoffmann 等，2022：《训练计算最优的大语言模型（Chinchilla）》](https://arxiv.org/abs/2203.15556)Kaplan'ın düzeltmeleri, yeniden kurulması
- [PyTorch FSDP2 文档](https://pytorch.org/docs/stable/fsdp.html): PyTorch 2.4+ 中替代 FSDP1 的分布式训练原语
- [Weights & Biases 大语言模型报告](https://wandb.ai/site/solutions/llms/)Açık kaynaklı dil modelinin işleyişinin gerçek bir liste ve deney takip çıkışı, doğrudan alınan bir şablon kullanılabilir
