# 多区域 LLM 服务与 KV 缓存局部性(Multi-Region LLM Serving ve KV Cache Location)

> 轮询负载均衡(Round-robin yük denge) doğrudan zarar görecektir缓存的LLM 推理──请求未落到持有其前的节点,应付完整预充成本:长提示词的P50 约800 ms,缓存命中则约80 ms──2026 yılının üretim biçimi缓存感知路由器(Rust 实现的VLLM Router、llm-d router),消费 KV 缓存事件,前哈希配路──近期研究 GORGO,跨区域网络延迟显式纳纳路由的目标──商业跨区域推理, Bed-跨区域推断、GKE 多群网,将视为黑色,可用性而非TJTP, TPMT 处理等.

**Type:** Learn
**Languages:** Python, TypeScript (标准库，简化前缀缓存感知路由模拟器)
**Prerequisites:** 阶段 17 · 04（vLLM 服务，vLLM Serving）、阶段 17 · 06（SGLang RadixAttention）
**Time:** ~60 分钟

## 学习目标(Eğitim hedefleri)

- 解释轮询均衡为何破坏缓存推理,并量化 TTFT 代价──
- Kaseşimi algılama yolucu:输入 KV 缓存事件, algoritma için ön哈希匹配,平局时按GPU利用率选择──
- Bu nedenle, bu durumun nedenini belirten bir grup, bu konuda bir çok şey ifade etmektedir.
- 区分商业跨区域服务(Bedrock CRI、GKE Multi-Cluster Gateway) ve KV 感知路由──

## 问题背景 (Problem)

服务运行于美国东-1、美国西-2、欧西-1,前面放放轮询 ALB──生产前缓存命中率降至8%,TTFT P50 增至三倍,vLLM 日志显示每请求都承担完整预填成本──

轮询适合无状态服务,但LLM 推理天生有状态,KV 缓存编码了模型见过的内容――盲目路由就是路由到错误缓存――

另一个问题是灾备计划──团队将模型权重跨区域备份到S3,区域故障后尝试切换,副本拒绝启动──你忘了tokenizer.json、量化配置和RoPE 缩放配置在另一个未同步的桶中──

Çok Bölgelik LLM  servis sadece yük dengeleyici sorun değil, kayıp, yol ve felaket hazırlığı bütünlüğü sorunu.

## 核心概念(Köncept)

### 缓存感知路由(Kase-alınan yönlendirme)

带提示词的请求到来后,路由器对前,例如前512词元,计算哈希,并询问副本是否缓存该前──副本在分配、淘汰块时通过发布/订阅通道发布 KV 缓存事件──路由器选匹配副本;无人匹配则根据GPU利用率决定──

**vLLM Router**(Rust,2026 üretim aşaması): 订阅 `kv.cache.block_added`事件,维护前哈希到副本的索引, $O(1)$查找路由;未命中则选择最短队列──

**llm-d router**Bu yüzden, Kubernetes, ControlPlane API'si üzerinden yayımlanmıştı.

**SGLang RadixAttention**(阶段 17 · 06) is a vice本内部的应对机制,跨副本路由严格位于其上游──

### Numaralar

H100 上 Llama 3.3 70B FP8,2K 词元提示词的 TTFT P50:
- 缓存命中,同副本且前驻留: yaklaşık 80 ms。
- 缓存未命中, soğuk prefill: yaklaşık 800 ms。

√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√

### 跨区域的新约束:网络延迟(Ayrıca bölgeye yeni bir kısıtlama  ağ gecikmesi)

Bölge arası dönme zamanı:
- US-East-1  US-West-2: yaklaşık 65 ms。
- ABD-Doğu-1  Avrupa-Batı-1: yaklaşık 75 ms。
- ABD Doğu-1  Ap-Güney Doğu-1: yaklaşık 220 ms。

Eğer bizler doğu-1 rica yoluyla ap-güneydoğu-1 热门前,节省的预填充时间(800 → 80 ms,即 720 ms) 后便缩水至500 ms; ve bir kez uzak uç bölgelerinde排队发生或已淘汰该前, bu miktarı yok olacaktır.`prefill_time + network_latency`, sadece önceden doldurulmayı en aza indirmek yerine, genellikle önceden doldurulmanın sayı MB'ye ulaşmadıkça, bölge içi yolları tutmalıdır.

### 商业跨区域推理无法解决这个问题(Tirkedeki "bölge çapındaki sonuçlar" burada yardımcı değildir)

AWS Bedrock bölgesel kesinti, kapasiteden daha fazla bir alanın diğer alanlarına yönlendirilmesini, TTFT yerine kullanılabilirliği optimize ederek, bir kara kutu olarak düşünülür.

Bu hizmetleri kullanmak bile, hala aşamaları üzerinde çalışmak gerekir.

### 灾备完整性: %32 缺文件问题(DR hijyenı  %32 eksik dosya sorunu)

2026 yılında yaygın olarak alıntılanan bir statü:

- `tokenizer.json`Ya da`tokenizer.model`- Evet.
- 量化配置:`quantize_config.json`、AWQ 缩放因子、GPTQ 零点──
- 模型专专配置:RoPE 缩放、注意力掩码、聊天模板──
- Motoru yapılandırması:`vllm_config.yaml`、采样默认值、LoRA 适配器清单──

修复是至少包含三项的灾备文件清单:

1. HF 模型仓库全部文件:权重、配置、分词器──
2. Motoru özel servis yapılandırması
3. K8s YAML, Dockerfile, Depende deck dosyaları

Ayrıca her sezon felaket hazırlık antrenmanları yapılıyor. JPMorgan 2024 yılının 11 ayında ABD-Doğu-1 antrenmanları 22 dakika içinde geri dönecek.

### 数据驻留是独立约束 (Bilgi oturum ortogonal)

欧盟客户受保护健康信息 (PHI) AB'den ayrılamaz.

### 应记住的数值 (Hatırlamalısın)

- 2K 提示词缓存命中与未命中的 TTFT 差约10倍:80 ms vs 800 ms──
- 美国与欧盟区域间 RTT:约75 ms──
- %32 灾备失败缺少分词器或量化配置──
- JPMorgan 2024 yıl 11 月 us-east-1 故障转移:22 分钟,SLA 为 30 分钟──

```figure
cache-aware-router
```

## 实际应用(Use It)

`code/main.py`Bölge içi depolama algısı, tüm bölge depolama algısı üç yol, raporlama oranı, TTFT P50/P99 ve bölge çapındaki hesaplar.

## 交付成果(Gemiş Yap)

本课产 出 `outputs/skill-multi-region-router.md` Bölge 、 SLA                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                      

## 练习(Eğitimler)

1. 运行  İşlem`code/main.py`◊RTT 75 ms 时,提示词多长,跨区域路由才优于仅本地路由?
2. 缓存命中率 %70'ten %12'e düştü, üç olası neden teşhis edildi, ve çeşitli nedenlerin doğrulanmasını sağlayan gözlemler listelendi.
3. VLLM için 5 LoRA  Adaptörünün 70B AWQ  Model Design Catastrophe List, listede her dosya ve konutlu­ nun bulunması
4. TTFT SLO Strict Financial and Technological Services,Bedrock 跨区域推理是否足够?
5. Paris istekleri bizimle uyumlu mu?

## 关键术语(Key Terms)

| 术语 | 常见说法 | 实际含义 |
|------|----------------|------------------------|
| 缓存感知路由（Cache-aware routing） | “智能负载均衡” | 按前缀哈希匹配，路由到持有 KV 缓存的副本 |
| KV 缓存事件（KV-cache events） | “缓存发布订阅” | 副本发布块增加/淘汰事件，路由器建立索引 |
| 前缀哈希（Prefix hash） | “缓存键” | 前 N 词元的哈希，供路由器查找 |
| GORGO | “跨区域路由研究” | arXiv 2602.11688，将网络延迟显式纳入目标 |
| 跨区域推理（Cross-region inference） | “Bedrock CRI” | AWS 产品，处理可用性故障转移，不感知 TTFT |
| 灾备清单（DR manifest） | “备份列表” | 恢复所需全部文件，而不只是权重 |
| 数据驻留（Data residency） | “GDPR 边界” | 哪些区域可看到用户数据的法律约束 |
| 往返时间（RTT） | “来回耗时” | 网络延迟，美国至欧盟 75 ms，至亚太 220 ms |
| LLM 感知负载均衡（LLM-aware LB） | “缓存命中负载均衡” | 作为产品类别的缓存感知路由器 |

## 延伸阅读(Daha Fazla Okumak)

- [BentoML：多云与跨区域推理](https://bentoml.com/llm/infrastructure-and-operations/multi-cloud-and-cross-region-inference)
- [arXiv：GORGO 论文（2602.11688）](https://arxiv.org/html/2602.11688v1):包含网络延迟项的跨区域 KV 缓存复用──
- [TianPan：多区域 LLM 服务的缓存局部性](https://tianpan.co/blog/2026-04-17-multi-region-llm-serving-data-residency-routing)
- [AWS Bedrock 跨区域推理](https://docs.aws.amazon.com/bedrock/latest/userguide/cross-region-inference.html):可用性故障转移文档──
- [vLLM Production Stack 路由器](https://github.com/vllm-project/production-stack)Bu da bir şey.
