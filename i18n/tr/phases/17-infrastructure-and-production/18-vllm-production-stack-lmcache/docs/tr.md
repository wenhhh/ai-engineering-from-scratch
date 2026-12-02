# 生产服务:KV 卸载与缓存感知路由(Production Serving Stack  KV Offloading and Cache-Aware Routing)

> Üretim hizmetleri aynı kübernetler setiye yönlendiriciler, motorlar ve gözlemlenebilir bağlantılar ile bağlanacak. KV 缓存 olarak GPU kaynaklarını taşıyabilecek 缓存 olarak KV 缓存 olarak görecek 缓存 olarak GPU 缓存ından çıkarılacak 缓存 olarak KV 缓存 olarak GPU 缓存 olarak çıkarılacak 缓存 olarak GPU 缓存 olarak GPU 缓存 olarak GPU 缓存 olarak 缓存 olarak 缓存 olarak GPU 缓存 olarak 缓存 olarak 缓存 olarak 缓存 olarak 缓存 olarak 缓存 olarak 缓存 olarak 缓存 olarak 缓存 olarak 缓存 olarak 缓存 olarak 缓存 olarak 缓存 olarak 缓存 olarak 缓存 olarak 缓存 olarak 缓存 olarak 缓存 olarak 缓存 olarak 缓存 olarak 缓存 olarak 缓存 olarak 缓存 olarak 缓存 olarak 缓存 olarak 缓存 olarak 缓存 olarak 缓存 olarak 缓存 olarak 缓存 olarak 缓存 olarak 缓存 olarak 缓存 olarak 缓存 olarak 缓存 olarak 缓存 olarak 缓存 olarak 缓存 olarak 缓存 olarak 缓存 olarak 缓存 olarak 缓存 olarak 缓存 olarak 缓存 olarak 缓存 olarak 缓存 olarak 缓存 olarak 缓存 olarak 缓存 olarak 缓存 olarak 缓存 olarak 缓存 olarak 缓存 olarak 缓存 olarak 缓存 olarak 缓存 olarak 缓存 olarak 缓存 olarak 缓存 olarak 缓存 olarak 缓存 olarak 缓存 olarak 缓存 olarak 缓存 olarak 缓存 olarak 缓存 olarak 缓存 olarak 缓存 olarak 缓存 olarak 缓存 olarak 缓存 olarak 缓存 olarak 缓存 olarak 缓存 olarak 缓存 olarak 缓存 olarak 缓存 olarak 缓存 olarak 缓存 olarak 缓存 olarak 缓存 olarak 缓存 olarak 缓存 olarak 缓存 olarak 缓存 olarak 缓存 olarak 缓存 olarak 缓存 olarak 缓存 olarak 缓存 olarak 缓存 olarak 缓存 olarak 缓存 olarak 缓存 olarak 缓存 olarak 缓存 olarak 缓存 olarak 缓存 olarak 缓存 olarak 缓存

**Type:** Learn
**Languages:** Python, TypeScript（标准库，简化的 KV 溢出模拟器）
**Prerequisites:** 阶段 17 · 04（服务引擎内部机制），阶段 17 · 06（SGLang/RadixAttention）
**Time:** ~60 分钟

## 学习目标(Eğitim hedefleri)

- VLLM üretim-buğazının her katını çizmek: 路由器、エンジン、KV 卸载和可观测性。
- KV Çıkarma Bağlantısı API ((v0.9.0+), ve 0.11.0'un farklı yolları nasıl gizlenir
- 量化 LMCache CPU-DRAM 何時有幫助(KV > HBM),何時只增加开销(KV 足够小,能放入HBM) ⋅
- Deployment 约束, vLLM CPU 卸载 ve LMCache 连接器 arasında seçim yapılır.

## 问题(Problem)

Yapılan işlemler, GPU'nun HBM's'inin yükselişinin artması ve hırsızlanma olaylarının ortaya çıkması ile sonuçlanır. Bu durum, aynı 2K 词元提示词的1分内四次再预充的原因.

 GPU'yu artırmak, maliyetin linear olarak artmasına neden olur.  mevcut GPU'ların HBM kapasitesini artırmak ise yapılmaz.  Ancak CPU DRAM  ucuz: tek bir yuvarlak 512 GB'dan fazla kayda sunar, geciktirir. HBM'den daha yüksek miktarlı seviyeye sahip olsa da,  geçici olarak  sıcaklık  KV 缓存  tutmak için yeterli olacaktır.

LMCache KV 缓存提提取到CPU DRAM,让被抢占的请求快速恢复,并让不同引擎的重复前共享缓存,无需每个引擎都重新预充――

## 概念(Konsep)

### VLLM 生产服务(vLLM üretim-buçuk)

`github.com/vllm-project/production-stack`Bu konuda Kubernetes'in Başkanlığı:

- **路由器（router）**Bu nedenle, bu durumun bir parçası olarak, bir diğerinin de bir parçası olarak, bir diğerinin de bir parçası olarak, bir diğerinin de bir parçası olarak, bir diğerinin de bir parçası olarak, bir diğerinin de bir parçası olarak, bir diğerinin de bir parçası olarak, bir diğerinin de bir parçası olarak, bir diğerinin de bir parçası olarak, bir diğerinin de bir parçası olarak, bir diğerinin de bir parçası olarak, bir diğerinin de bir parçası olarak, bir diğerinin de bir parçası olarak, bir diğerinin de bir diğerinin de bir parçası olarak, bir diğerinin de bir diğerinin de bir parçası olarak, bir diğerinin de bir diğerinin de birinden daha, bir diğerinin de birinden daha, bir diğerinin de birinden daha, bir diğerinin de birinden daha, bir diğerinin de birinden daha, bir diğerine de birinden daha, bir diğerine de bir daha, bir diğerine de bir daha, bir diğerine de bir daha, bir daha daha daha daha daha, bir daha daha daha daha daha daha daha daha daha, bir daha daha daha daha daha daha daha daha daha daha daha daha daha daha daha daha daha daha daha daha daha daha daha daha daha daha daha daha daha daha daha daha daha daha daha daha daha daha daha daha daha daha daha daha daha daha daha daha daha daha daha daha daha daha daha daha daha daha daha daha daha daha daha daha daha daha daha daha daha daha daha daha daha daha daha daha daha daha daha daha daha daha daha daha daha daha daha daha daha daha daha daha daha daha daha daha daha daha daha daha daha daha daha daha daha daha daha daha daha daha daha daha daha daha daha daha daha daha daha daha daha daha daha daha daha daha daha daha daha daha daha daha daha daha daha daha daha daha daha daha daha daha daha daha daha daha daha daha daha daha daha daha daha daha daha daha daha daha daha daha daha daha daha daha daha daha daha daha daha daha daha daha daha daha daha daha daha daha daha daha daha daha daha daha daha daha daha daha daha daha daha daha daha daha daha daha daha daha daha daha daha daha daha daha daha daha daha daha daha daha daha daha daha daha daha daha daha daha daha daha daha daha daha daha daha daha daha daha daha daha daha daha daha daha daha daha daha daha daha daha daha daha daha daha daha daha daha daha daha daha daha daha daha daha daha daha daha daha daha daha daha daha daha daha daha daha daha daha daha daha daha daha daha daha daha daha daha daha daha daha daha daha daha daha daha daha daha daha
- **引擎（engines）**:vLLM 工作进程,每块 GPU 或每一个TP/PP组对应一个──
- **KV 缓存卸载（KV cache offload）**:LMCache 部署 veya orijinal yaşam bağlantı cihazı
- **可观测性（observability）**Prometheus 抓取、Grafana 仪表盘、OTel 链路追踪。
- **控制平面（control plane）**: servis keşfetmek, yapılandırmak ve yenilemeler yapmak.

以 Helm chart + operator'ın biçimi 交付。

### KV 卸载连接器 API(KV İndirme Bağlantısı API, v0.9.0+)

vLLM 0.9.0  Bağlantı API'si, çıkarılabilir KV 缓存后端 için kullanılır. Motör blokları bağlantı cihazına yükleyecek, bağlantı cihazı onları depolamaya sorumludur, RAM, disk, nesne depolama veya LMCache kullanılabilir.

vLLM 0.11.0 ((2026 yıl 1 月) farklı çekim yollarını arttırdı: çekim arka tabanda yapılabilir, bu nedenle genellikle motorları engellemez.

### 原生 CPU 卸载与LMCache(Native CPU offload vs LMCache)

**原生 vLLM CPU 卸载（native vLLM CPU offload）**KV'nin bir kısmı, oturumda bir şekilde kullanılır.

**LMCache 连接器（LMCache connector）**Bu bloklara erişmek için herhangi bir motor kullanılabilir.

单个引擎有HBM 压力时选择原生卸载──多个引擎共享前时,例如使用共同系统提示词的RAG或共享模板的多租户服务,选择LMCache──

### 基准表现(Benchmark davranış)

测试使用分布在 4 个a3-highgpu-4g 实例上的 16块 H100(80 GB HBM):

- KV 占用低,提示词短、并发低:各配置与基准相当,LMCache 增约35% 开销──
- 占用中等:LMCache 開始通過跨引擎前复用带来收益──
- KV  HBM  HBM  HMCHE  KV  HBM  HMCHE  HMCHE  HMCHE  HMCHE  HMCHE  HMCHE  HMCHE  HMCHE  HMCHE  HMCHE  HMCHE  HMCHE  HMCHE  HMCHE  HMCHE  HMCHE  HMCHE  HMCHE  HMCHE  HMCHE  HMCHE  HMCHE  HMCHE  HMCHE  HMCHE  HMCHE  HMCHE  HMCHE  HMCHE  HMCHE  HMCHE  HMCHE  HMCHE  HMCHE  HMCHE  HMCHE  HMCHE  HMCHE  HMCHE  HMCHE  HMCHE  HMCHE  HMCHE 

### LMCache 何時起決定性作用 (LMCache kararlı olduğunda)

- Çok kiracı hizmetlerde, farklı kiracı paylaşım sistemi
- RAG içinde, farklı sorgular
- Aynı temel model üzerinde küçük değişiklikler (LoRA), temel model KV 复用减少重复工作──
- 频繁抢占工作负荷: CPU 恢复比重新预充更便宜──

### 何时不应启用 (Yapmamayı istedikçe)

- HBM 压力小: Sadece satış, hiçbir kazanç yok.
- 上下文短(<1K 词元):传输时间超过重新预填时间──
- 单租户、单提示词工作负载: hiç kullanılabilir tekrar kullanma fırsatı yok。

### 与分离式服务集成 (Açıklama servisi ile birleştirilmek)

阶段 17 · 17'nin ayrılmış hizmetleri LMCache ile üst üste gelirler: önceden doldurulan depodan KV'ye aktarılabilir, eğer geçici olarak kullanılmıyorsa, LMCache'ye kaydolun; sonraki sorgular LMCache'den yeniden alınmaktadır.

### 应记住的数字(Hatırlamalısın numaralar)

- vLLM 0.9.0: Connector API yayınlanmaktadır.
- vLLM 0.11.0(2026年 1月):异步卸载路径;端到端延迟的影响取决于工作负载、KV命中率和系统压力,并非绝对保证──
- 16 blok H100'in temel seviyesi: KV'yi HBM'den fazla kullanıyor, LMCache'nin yardımı var.
- HBM 压力小时: %3 5% 开销, fakat hiçbir kazanç yok.

```figure
zero-sharding
```

## 动手使用(Yap)

`code/main.py`模拟频繁抢占工作负载, LMCache kullanım ve kullanılmaması karşılaştırıldığında durumlar.

## 交付成果(Gemiş Yap)

本课产 出 `outputs/skill-vllm-stack-decider.md` Bu, çalışma yük biçimi ve vLLM 部署ına göre, orijinal yükleme ve yükleme ◦ LM Cache kullanımı ile karar verilmiştir.

## 练习(Eğitimler)

1. 运行  İşlem`code/main.py`HBM kullanım oranı ne kadar oldu?
2. 某租户每小时 200次查询共享一个6K 词元系统提示词――计算 LMCache 预计能为每租户节省多少──
3. LMCache  server is single point故障──design高可用──HA) stratejisi, yanıt ve geri dönüşü içerir.
4. LMCache, 70B FP8'e göre 4K 词元 KV(500 MB) için, okuma süresi ile yeniden doldurma arasındaki farkı nasıl gösterecek?
5. 论证 vLLM 0.11.0 的异步路径是否免费:开销藏在哪里?

## 关键术语(Key Terms)

| 术语 | 常见说法 | 实际含义 |
|------|----------------|------------------------|
| Production-stack | “参考部署” | vLLM 的 Kubernetes Helm chart + operator |
| Connector API | “KV 后端接口” | vLLM 0.9.0+ 的可插拔 KV 存储接口 |
| 原生 CPU 卸载（Native CPU offload） | “引擎本地溢出” | 将 KV 存入同一引擎的宿主机 RAM |
| LMCache | “集群 KV 缓存” | 基于 CPU DRAM 与磁盘的跨引擎 KV 缓存服务器 |
| 0.11.0 异步路径（0.11.0 async） | “非阻塞卸载” | 将卸载隐藏在引擎执行流之后 |
| 抢占（Preemption） | “驱逐以腾出空间” | HBM 满时调整 KV 缓存存放位置 |
| 前缀复用（Prefix reuse） | “相同系统提示词” | 多个查询共享开头，从而命中缓存 |
| Ceph 层（Ceph tier） | “磁盘层” | 缓存层级中位于 DRAM 之下的持久化存储 |

## 延伸阅读(Daha Fazla Okumak)

- [vLLM 博客：KV 卸载连接器（2026 年 1 月）](https://blog.vllm.ai/2026/01/08/kv-offloading-connector.html)
- [vLLM Production Stack 的 GitHub 仓库](https://github.com/vllm-project/production-stack): Helm kartı + operatör。
- [用于企业级 LLM 推理的 LMCache（arXiv:2510.09665）](https://arxiv.org/html/2510.09665v2)
- [LMCache 的 GitHub 仓库](https://github.com/LMCache/LMCache): bağlantı makinesi gerçekleştirmek
- [vLLM 0.11.0 发布说明](https://github.com/vllm-project/vllm/releases):异步路径细节──
