# 生产环境中的 EAGLE-3 推测解码(EAGLE-3 Üretimdeki Speküel Çözümleme)

> 推测解码(Spekülatör çözme) 快速草稿模型与目标模型配对:草稿提出 K 个词元,目标模型一次前向计算验证,接受的词元不再产生额外成本──2026 yılında, EAGLE-3 üretim sınıfı değişkenidir, hedef model gizli durumuna dayanır ve orijinal olmayan orijinal kelime 训练草稿头, genel sohbet kabul oranını 升级到0.6-0.8──正确问题不是草稿有多快,而是我的流量是多少──若阿尔法 低于0.55,高并发发发解码就不失,因为每次课程需要草稿被拒绝都目标模型再次进行前向计算──本教你测量,重新开关──

**Type:** Learn
**Languages:** Python, TypeScript (标准库，简化接受率模拟器)
**Prerequisites:** 阶段 17 · 04（服务引擎内部机制，Serving Engine Internals）、阶段 10 · 18（多词元预测，Multi-Token Prediction）
**Time:** ~60 分钟

## 学习目标(Eğitim hedefleri)

- Üç nesil öneriler açıklamak, EAGLE-3 karşılaştırması EAGLE-2 和经典草稿模型改变了什么──
- 定義接受率 (Acceptance Rate) alpha, alpha 和草稿長度 K 計算预期加速比,识别目标并发下亏平衡 alpha。
- 2026 yılında vLLM'nin tahmin çözümü neden otomatik olarak değil, aktif olarak başlatılmalı ve neden alfa ölçümünün başlatılmaması üretim karşı model olarak kullanılmalı?
- 编写测量计划,明确基准、提示词分布、并发测试点和门禁标标――

## 问题背景 (Problem)

解码受内存带宽限制──H100 上运行 Llama 3.3 70B FP8 时, her çözüme adım HBM 读取全部约70 GB 权重,并为每个序列输出一个词元──解码期间 GPU 计算单元几乎置,瓶是 HBM 带宽,而不是矩阵乘法吞吐量──

推测解码利用这个空隙──先用低成本草稿模型生成 K 个候选词元,再让目标模型一次前向计算验证全部 K 个──每个通过验证的词元实际上没有额外花费成本,因为成本摊入了目标模型原本应该进行的 K 元批量前向计算──

经典草稿模型方法使用同系列小模型,例如 Llama 3.2 1B 为 Llama 3.3 70B 起草──它有效,但接受率一般,因为小模型分布偏离目标──EAGLE、EAGLE-2、EAGLE-3 直接在目标模型内部状态上训练轻量草稿头,使草稿分布更接近目标,因此, alpha 草稿模型的 0.4 提升到 EAGLE-3 的 0.6-0.8──

限制是:2026年 vLLM'in EAGLE-3  açık bir ayarla başlatılmalıdır`speculative_config`▽ ▽ ▽ ▽ ▽ ▽ ▽ ▽ ▽ ▽ ▽ ▽ ▽ ▽ ▽ ▽ ▽ ▽ ▽ ▽ ▽ ▽ ▽ ▽ ▽ ▽ ▽ ▽ ▽ ▽ ▽ ▽ ▽ ▽ ▽ ▽ ▽ ▽ ▽ ▽ ▽ ▽ ▽ ▽ ▽ ▽ ▽ ▽ ▽ ▽ ▽ ▽ ▽ ▽ ▽ ▽ ▽ ▽ ▽ ▽ ▽ ▽ ▽ ▽ ▽ ▽ ▽ ▽ ▽ ▽ ▽ ▽ ▽ ▽ ▽ ▽ ▽ ▽ ▽ ▽ ▽ ▽ ▽ ▽ ▽ ▽ ▽ ▽ ▽ ▽ ▽ ▽ ▽ ▽ ▽ ▽ ▽ ▽ ▽ ▽ ▽ ▽ ▽ ▽ ▽ ▽ ▽ ▽ ▽ ▽ ▽ ▽ ▽ ▽ ▽ ▽ ▽ ▽ ▽ ▽ ▽ ▽ ▽ ▽ ▽ ▽ ▽ ▽ ▽ ▽ ▽ ▽ ▽ ▽ ▽ ▽ ▽ ▽ ▽ ▽ ▽ ▽ ▽ ▽ ▽ ▽ ▽ ▽ ▽ ▽ ▽ ▽ ▽ ▽ ▽ ▽ ▽ ▽ ▽ ▽ ▽ ▽ ▽ ▽ ▽ ▽ ▽ ▽ ▽ ▽ ▽ ▽ ▽ ▽ ▽ ▽ ▽ ▽ ▽ ▽ ▽ ▽ ▽ ▽ 

## 核心概念(Köncept)

### 推测解码实际带来的收益(Spekülatör çözme aslında ne satın alır)

没有推测解码时,每词元成本为一个目标模型前向计算──草稿长度 K、接受率 alpha 下,每次目标前向的预期词元数为 `1 + K * alpha`◊ hızlandırma`(1 + K * alpha) / (1 + epsilon)`, epsilon is dra dra dra dra dra dra dra dra dra dra dra dra dra dra dra dra dra dra dra dra dra dra dra dra dra dra dra dra dra dra dra dra dra dra dra dra dra dra dra dra dra dra dra dra dra dra dra dra dra dra dra dra dra dra dra dra dra dra dra dra dra dra dra dra dra dra dra dra dra dra dra dra dra dra dra dra dra dra dra dra dra dra dra dra dra dra dra dra dra dra dra dra dra dra dra dra dra dra dra dra dra dra dra dra dra dra dra dra dra dra dra dra dra dra dra dra dra dra dra dra dra dra dra dra dra dra dra dra dra dra dra dra dra dra dra dra dra dra dra dra dra dra dra dra dra dra dra dra dra dra dra dra dra dra dra dra dra dra dra dra dra dra dra dra dra dra dra dra dra dra dra dra dra dra dra dra dra dra dra dra dra dra dra dra dra dra dra dra dra dra dra dra dra dra dra dra dra dra dra dra dra dra dra dra dra dra dra dra dra dra dra dra dra dra dra dra dra dra dra dra dra dra dra dra dra dra dra dra dra dra dra dra dra dra dra dra dra dra dra dra dra dra dra dra dra dra dra dra dra dra dra dra dra dra dra dra dra dra dra dra dra dra dra dra dra dra dra dra dra dra dra dra dra dra dra dra dra dra dra dra dra dra dra dra dra dra dra dra dra dra dra dra dra dra dra dra dra dra dra dra dra dra dra dra dra dra dra dra dra dra dra dra dra dra dra dra dra dra dra dra dra dra dra dra dra dra dra dra dra dra dra dra dra dra dra dra dra dra dra dra dra dra dra dra dra dra dra dra dra dra dra dra dra dra dra dra dra dra dra dra dra dra dra dra dra dra dra dra dra dra dra dra dra dra dra dra dra dra dra dra dra dra dra dra dra dra dra dra dra dra dra dra dra dra dra dra dra dra dra dra dra dra dra dra dra dra dra dra dra dra dra dra dra dra dra dra dra dra dra dra dra dra dra dra dra dra dra dra dra dra dra dra dra dra dra dra dra dra dra dra dra dra dra dra dra dra dra dra dra dra dra dra dra dra dra dra dra dra dra dra dra dra dra dra dra dra dra dra dra dra dra dra dra dra dra dra dra dra dra dra dra dra dra dra dra dra dra dra dra dra dra dra dra dra dra dra dra dra dra dra dra dra dra dra dra`(1 + 5*0.7) / (1 + 0.1) = 4.5 / 1.1 = 4.1x`◊ Gerçek sonuç genellikle 2-3 kat, çünkü üretim akımı alfa  çok az bu kadar yüksek, ve büyük miktarda aşağı epsilon artacaktır ◊

### Neden alfa önemli olan tek gösterge?

拒绝的词元不会随空消失:第一个被拒绝的词元需要目标模型再做一次前向计算──alpha 降至0.4 时,你应承担草稿、验证和再生成的开销──高并发,例如 256 并发时,解码批量已经足够大,仅目标模型与目标模型加验的内存带宽差缩小──在大多数 2026年硬件上,alpha 低于0.55 时推测解码收益为负面.

Alpha 随工作负载变化──在 ShareGPT 式通用聊天,使用 ShareGPT 训练的EAGLE-3 达到0.6-0.8──在代码、医疗、法律等领域流量上,通用数据训练的草稿头将降至0.4-0.6──训练领域专用草稿头可以恢复 alpha; hedef model 微调相比,这是轻量化且快速的训练任务──阶段 7 · 16 和阶段 10 · 15 引用数更高)──那是草稿模型训练数据相匹配的对话基准的每个词元率──规划时请接受本页的区间准,并实测您的流量上 alpha──

### Bir bakışta kartal nesilleri

- **经典草稿模型（Classic draft model）**Bu, bir dizi küçük model, alfa 为 0.3-0.5 ∙ 基础设施简单,加载两个模型,每次目标前向对应 K 次草稿前向──
- **EAGLE-1（2024）**: hedef gizli durumunun son katmanında tek bir taslak başlığı, alfa yaklaşık 0.5-0.6, hedef model üzerinde az miktarda parametreler artırmak
- **EAGLE-2（2025）**Bu nedenle, bir süre sonra, bir süre sonra, bir süre sonra, bir süre sonra, bir süre sonra, bir süre sonra, bir süre sonra, bir süre sonra, bir süre sonra, bir süre sonra, bir süre sonra, bir süre sonra, bir süre sonra, bir süre sonra, bir süre sonra, bir süre sonra, bir süre sonra, bir süre sonra, bir süre sonra, bir süre sonra, bir süre sonra, bir süre sonra, bir süre sonra, bir süre sonra, bir süre sonra, bir süre sonra, bir süre sonra, bir süre sonra, bir süre sonra, bir süre sonra, bir süre sonra, bir süre sonra, bir süre sonra, bir süre sonra, bir süre sonra, bir süre sonra, bir süre sonra, bir süre sonra, bir süre sonra, bir süre sonra, bir süre sonra, bir süre sonra, bir süre sonra, bir süre sonra, bir süre sonra, bir süre sonra, bir süre sonra, bir süre sonra, bir süre sonra, bir süre sonra, bir süre sonra, bir süre sonra, bir süre sonra, bir süre sonra, bir süre sonra, bir süre sonra, bir süre sonra, bir süre sonra, bir süre sonra, bir süre sonra, bir süre sonra, bir süre sonra, bir süre sonra, bir süre sonra, bir süre sonra, bir süre sonra, bir süre sonra, bir süre sonra, bir süre sonra, bir süre sonra, bir süre sonra, bir süre sonra, bir süre sonra, bir süre sonra, bir süre sonra, bir süre sonra, bir süre sonra, bir süre sonra, bir süre sonra, bir süre sonra, bir süre sonra, bir süre sonra, bir süre sonra, bir süre sonra, bir süre sonra, bir süre sonra, bir süre sonra, bir süre sonra, bir süre sonra, bir süre sonra, bir süre sonra, bir süre sonra, bir sürececececececececececececececececececececececececececececececececececececececececececececececececececececececececececececececececececececececececececececececececececececececececececececececececececececececececececececececececececececececececececececececececececececececececece
- **EAGLE-3（2025-2026）**Bu yüzden, bu programın en iyi yönleri, bu programın en iyi yönleri, bu programın en iyi yönleri, bu programın en iyi yönleri, bu programın en iyi yönleri, bu programın en iyi yönleri ve bu programın en iyi yönleri, bu programın en iyi yönleri, bu programın en iyi yönleri ve bu programın en iyi yönleri.

### 2026 yıl üretim uygulaması

1. Önceden, hedef hedef modelini, hedef hedef ve hedef hedef ölçüm tabanı TTFT、ITL 和吞吐量──
2. VLLM ' den geçiyor .`speculative_config`ATAGLE-3 草稿,重跑基准── başlat
3. 记录接受率 alpha──vLLM V1 通过 `spec_decode_metrics.accepted_tokens_per_request`Rapor değerinin, istek edilen eskiz uzunluğu dışında alfa olarak elde edilir.
4. Eğer üretim akım dağılımı alfa < 0.55, kapatma, veya eğitim alanında özel EAGLE-3 草稿
5. Üretim ve yeniden çalıştırma sırasında, P99 ITL'nin değişmediğini onaylayın.

### 生产陷:P99 尾延迟(İşlemenin tuzağı:P99 kuyruğu)

推测解码会降低平均 ITL,但不调优可能使P99 变差──被拒绝的草稿触发双遍执行序列:草稿、验证失败、再生成──满批次时,两次执行会串行化──应观察P99 ITL,而不是P50──

### EAGLE-3 已部署在哪里 (Eagle-3'ün zaten yerleştirildiği yerlerde)

Google, 2025 yılında AI Özetleri'nde aynı kaliteyle daha hızlı cevaplar sağlayacak bir çözümleme programı başlattı.`speculative_config`作为档化接口,其功能矩阵将推测解码与分块预填标记为兼容.

### Bir satırdaki hesaplama.

预期加速比:`S(alpha, K) = (1 + K*alpha) / (1 + verify_overhead)`❖ 令`S = 1`- Al .`alpha_breakeven = verify_overhead / K`❖ tipik verify_overhead ≈ 0.15、K=5 时:`alpha_breakeven = 0.03` Ancak bu sadece orijinal çözümü hesaplama                                                                                                                                                                                                                                                          

### 何时不使用推测解码 (spekülatör çözümü kullanmamak için ne zaman)

- 延迟不重要、批次为 1 的离线生成,纯目标模型的使用──
- 输出很短,少于50 词元时,草稿与验证成本占主导.
- 专业领域没有领域训练的草稿头时,alfa 太低──
- 想当然地认为任意两项功能都能组合──应核查所使用的版本的 vLLM 兼容性矩阵:v0.18.0 将推测解码与分块预填标记为兼容──

```figure
mx-speculative-tree
```

## 实际应用(Use It)

`code/main.py`针对不同 alfa与草稿长度 K,模拟启用和不启用推测解码的解码循环,印打亏平衡 alfa、实测加速比和尾延迟行为──运行多组 (alfa, K),精确观察推测解码何时不再划算──

## 交付成果(Gemiş Yap)

本课产 出 `outputs/skill-eagle3-rollout.md` Görevi model  Akım dağılım açıklaması ve  Görevi, EAGLE-3 上線計画: ölçüm tabanı  yapılandırmayı etkinleştirmek  ölçüm alfa  alfa >= 0.55  giriş  denetim P99 ITL 

## 练习(Eğitimler)

1. 运行  İşlem`code/main.py`◊K=5 时,2 倍和3 倍加速分别需要多少alpha?
2. 假设生产流量为70% 通用聊天、30%代码──ShareGPT 训练的EAGLE-3 在聊天天上 alfa为0.7,代码上 0.4──混合 alfa 是多少?推测解码是否带来正确收益?
3. 阅读 vLLM 的 `speculative_config`文档──列出三种模式(草稿模型、EAGLE、N-gram),并核查您使用的vLLM 版本中,它们分别可以与哪些功能组合──
4. EAGLE-3'den sonra ortalama ITL %25 oranında düştü, ancak P99 ITL %15 oranında yükseldi.
5. 计算 Llama 3.3 70B  EAGLE-3 草稿头显存费,运行 Llama 3.2 1B 作为经典草稿相比如何?

## 关键术语(Key Terms)

| 术语 | 常见说法 | 实际含义 |
|------|----------------|------------------------|
| 推测解码（Speculative decoding） | “草稿加验证” | 低成本模型提出 K 词元，目标模型一次前向验证全部 K 个 |
| 接受率 alpha（Acceptance rate alpha） | “推测接受率” | 目标接受的草稿词元比例，是唯一重要的指标 |
| 草稿长度 K（Draft length K） | “spec k” | 每次目标前向前草稿提出的词元数，典型为 4-8 |
| 验证开销 epsilon（Verify overhead epsilon） | “推测开销” | 验证加重新生成相对纯目标前向的额外成本，随批次增大 |
| EAGLE-3 | “最新 EAGLE” | 2025-2026 年变体，多目标层训练草稿头，聊天 alpha 为 0.6-0.8 |
| `speculative_config` | “vLLM 推测配置” | vLLM V1 的显式启用入口，不默认启用就没有加速 |
| N-gram 推测解码（N-gram spec decode） | “N-gram 草稿” | 在 GPU 上查找提示词 N-gram 起草，兼容分块预填充 |
| 盈亏平衡 alpha（Break-even alpha） | “无收益 alpha” | 推测解码加速收益为零时的 alpha，应在生产并发下观察 |
| 被拒草稿双遍执行（Rejected-draft two-pass） | “重新生成成本” | 草稿被拒后执行两次目标前向，是 P99 尾延迟来源 |

## 延伸阅读(Daha Fazla Okumak)

- [vLLM：推测解码文档](https://docs.vllm.ai/en/latest/features/spec_decode/)- ...`speculative_config`Ve V1 分块预填充兼容性权威资料──
- [vLLM 推测配置 API](https://docs.vllm.ai/en/latest/api/vllm/config/speculative/):精确字段集合──
- [EAGLE 论文（arXiv:2401.15077）](https://arxiv.org/abs/2401.15077): ilk Eagle 草稿头形式化描述──
- [EAGLE-2 论文（arXiv:2406.16858）](https://arxiv.org/abs/2406.16858):自适应草稿和树结构──
- [UC Berkeley EECS-2025-224 技术报告](https://www2.eecs.berkeley.edu/Pubs/TechRpts/2025/EECS-2025-224.html): usage推测解码的高效 LLM 系统──
- [BentoML：推测解码](https://bentoml.com/llm/inference-optimization/speculative-decoding): üretim      
