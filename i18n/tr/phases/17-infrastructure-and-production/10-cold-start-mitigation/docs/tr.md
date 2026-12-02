# 无服务器 LLM 的冷启动缓解(Serverless LLM için soğuk başlangıç azaltma)

> Büyük model soğuk durumdan hizmet sunma süreci birkaç dakika: Yeni bölümdeki 70B model ilk sözcük üretir.`min_workers=1`)、分层加载(ServerlessLLM'nin NVMe→DRAM→HBM 流水线,延迟降低10-200 倍),外加第六种进阶模式,即传输输输入词元(KB) KV 缓存(GB) 'ın在线迁移。Modal 公布的冷启动下限为 2-4s,Baseten 默认 5-10s,预热后低于一秒──本课教你测量、规划预算并叠加这层五──

**Type:** Learn
**Languages:** Python, TypeScript (标准库，简化冷启动路径模拟器)
**Prerequisites:** 阶段 17 · 02（推理平台经济性，Inference Platform Economics）、阶段 17 · 03（GPU 自动扩缩容，GPU Autoscaling）
**Time:** ~60 分钟

## 学习目标(Eğitim hedefleri)

- 列出冷启动缓解的五层,并为每层出一个工具或模式──
- 70B modelinde, oluşturma noktasına göre, yükleme ve yükleme, HBM'ye yükleme ve motor başlatma süresi hesaplanır.
- 解释在线迁移为何传输输入词元(KB) 缓存(GB) ではなく KV 缓存(GB),以及代价是重新计算──
- Açıklama: ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒  ⇒ ⇒ ⇒   ⇒     ⇒       ⇒                                                                                                                                                                                                                                                                                 `min_workers > 0`SLA  değerı。

## 问题背景 (Problem)

无服务器 LLM 端点夜间缩容容容到零,早晨 8 点流量突增──第一个请求等待下列过程:

1. Karpenter  GPU'yu oluşturmak 节点:45-60s。
2. 容器拉取带权重的30 GB 镜像:120-300s──
3. Motor HBM:45-120'e yüklenecek, model boyutuna ve depolama hızına bağlıdır.
4. VLLM veya TRT-LLM başlangıç CUDA 图、KV 缓存池、分词器:10-30s。

总计 220-510s,约 3-8 分钟,才返回一个词元,而SLA是2s──部署预热池(`min_workers=1`) sonra, sorun kaybolmuş gibi görünüyor, ama şimdi tüm zaman boyunca bir blok boşluk için GPU ödemek zorunda.

Soğuk başlatma hafiflemesi, hizmetsiz ekonomisini korumak ve aynı zamanda sürekli açık hizmetin gecikmesine yaklaşmak için amaçlanmıştır.

## 核心概念(Köncept)

### 第 1 层:预置节点镜像(Layer 1  önceden tohumlanmış düğüm görüntüleri,Bottlerocket)

AWS Bottlerocket 双卷架构将操作系统与数据分开.`EC2NodeClass`Yeni bölümün başlatma sırasında, yeni bölümün başlatma sırasında, ikinci ve üçüncü adımların bir kısmı kayboldu.

GCP karşılama şablonları, bir depolama katmanının kendiliğinden tanımlanmış VM 鏡像, Azure 則相同模式的托管磁盘快照.

### 第2 层:模型流式加载(Layer 2  model akışı,Run:ai Model Streamer)

Tam dosya yüklenmeden önce ilk talebe cevap vermesi gerekir, ancak öncelikle GPU'ya yükleme yüklenir.

### 第 3 層:GPU 显存快照(Layer 3  GPU hafıza anlık görüntüleri,Modal)

Modal ilk yüklenmesinden sonra GPU  durumu için üretim kontrol noktası, ağırlık, CUDA 图、KV 缓存区域ı dahil olmak üzere.

### 第4 层:预热池(Durum 4  sıcak havuzlar,min_workers=1)

En basit çözüm ise, her zaman bir kopyasını hazır tutmak, GPU'nun bir bloku için maliyetli bir işlem yapmak.$0.85-$1.50/小时避免30s Cold start;大模型更划算:花 $4/小时避免5分冷启动──通常70B+ 模型要求 TTFT P99 <60s 时,就必须有预热池──

### 第 5 层:分层加载(Layer 5  katmanlı yükleme,ServerlessLLM)

ServersizLLM depolama bölümü:NVMe 快且容量大,DRAM 中等并承担中层,HBM 小但访问即时――权重预载到DRAM,再按需载入HBM──论文报告,相比简单磁盘到HBM 加载,冷加载延迟降低10-200倍──生产采用仍在早期,但已有vLLM 集成──

### 第 6 层:在线迁移,额外模式(6 层  canlı göç,bonus modeli)

节点因竞价实例回收或排空而不可用时,传统模式是冷启动另副本,并排空请求队列──在线迁移(Live migration) Word元输入,只有数 KB,移至已加载模型的目标节点,再在那里重算 KV 缓存──重算通过网络传输数 GB 的 KV 缓存便宜,适用于分离式部署──

### 预热池计算(Sıcak havuz matematikleri)

P99 TTFT SLA 2s hizmetleri için, soru, ön ısı havuzunu gereklilik olup olmadığı değil, hangi yollara ne kadar ön ısı destek verilmesi ile ilgili değil.

- Yüksek değerli iletişim yolları, örneğin:`min_workers=1-2`- Evet.
- 后台批处理路径,如夜间分类:允许缩到零,可接受 5-10 分冷启动──
- Yüksek sınıf ödeme alanı:`min_workers`, özel kapasite kullanmak

### Önbölüm yeniden iyileştirme (Önemlendirme yapmadan önce ölçme)

Yeni noktada 70B  model soğuk başlatılır parçalanmak, aşağıdaki örnekler için:

| 阶段 | 时间 | 缓解措施 |
|-------|------|-----------|
| 节点创建 | 50s | Bottlerocket + 预置镜像、预热池 |
| 镜像拉取 | 180s | 预置数据卷，可消除 |
| 权重载入 HBM | 75s | 模型流式加载减半；GPU 快照消除 |
| 引擎初始化 | 20s | 持久化 CUDA 图缓存 |
| 首次前向 | 3s | 固有延迟下限 |
| **原始冷启动总计** | **328s** | |
| **缓解后总计** | **~15s** | 降低 22 倍 |

### 应记住的数值 (Hatırlamalısın)

- Modal soğuk başlatma:2-4s, GPU kullan 快照。
- Baseten 默认冷启动:5-10s,预热后低于一秒──
- İlk 70B soğuk başlatma: 3-8 dakika.
- Run:ai Model Streamer:权重加载约加速 2倍──
- ServersizLLM 分层加载:延迟降低 10-200 倍,为论文数值──

```figure
cold-start-pipeline
```

## 实际应用(Use It)

`code/main.py`Açılış ve kapanış sırasında soğuk açılış yollarının oluşturulması, raporlama toplam zaman tüketimi, ısınma havuzlarının maliyetleri ve sonrası ısınma havuzlarının geri kazanma maliyetinin ötesinde  ırmaklık talep oranı için yapılan farklı tedbirler için.

## 交付成果(Gemiş Yap)

本课产 出 `outputs/skill-cold-start-planner.md`SLA 、 model boyutuna ve akım biçimine göre, hangi hafifleme önlemlerini seçmek için bir araya getirilmelidir.

## 练习(Eğitimler)

1. 运行  İşlem`code/main.py`◊ hesaplama talep oranı ne kadar ulaştığında, soğuk başlatma nedeniyle ödenen ekstra SLO                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                     
2. 部署 13B 模型,P99 TTFT SLA 为 3s──选择能达到目标、层数最小的缓解组合──
3. Bottlerocket 预置消除镜像拉取,但权重仍需从快照载入HBM──快照后端 NVMe 读取为7GB/s 时,计算70B 模型实际耗时──
4. 无服务器服务商 Modal 提供 GPU 快照,团队以快照泄露个人身份信息(PII) 为由拒绝──论证
5. 设计分档预热池策略:付费用户、试用用户、批处理负载各需要多少预热副本?展示计算──

## 关键术语(Key Terms)

| 术语 | 常见说法 | 实际含义 |
|------|----------------|------------------------|
| 冷启动（Cold start） | “长时间停顿” | 新副本从请求到首词元的时间 |
| 预热池（Warm pool） | “最少常开实例” | `min_workers >= 1`，至少一个副本就绪 |
| 预置镜像（Pre-seeded image） | “预制 AMI” | 容器权重预先驻留的节点镜像 |
| Bottlerocket | “AWS 节点系统” | AWS 面向容器优化的操作系统，支持双卷快照 |
| 模型流式加载器（Model streamer） | “流式加载” | 重叠权重 I/O 与计算准备 |
| GPU 快照（GPU snapshot） | “恢复检查点到 HBM” | 序列化加载后 GPU 状态，重启时反序列化 |
| 分层加载（Tiered loading） | “NVMe + DRAM + HBM” | 存储层级结构，按需加载 |
| 在线迁移（Live migration） | “移动词元” | 传输 KB 级输入，在目标重算 KV |
| `min_workers` | “预热副本数” | 无服务器最少保活数量 |
| 缩容到零（Scale-to-zero） | “完全无服务器” | 空闲不收费，但承担完整冷启动代价 |

## 延伸阅读(Daha Fazla Okumak)

- [Modal：冷启动性能](https://modal.com/docs/guide/cold-start): açık temel ve kontrol nokta yapı
- [AWS Bottlerocket 仓库](https://github.com/bottlerocket-os/bottlerocket)Önceden belirtilen veriler:
- [NVIDIA Run:ai Model Streamer 仓库](https://github.com/run-ai/runai-model-streamer)Üzerine Üzerine Üzerine Üzerine Üzerine Üzerine Üzerine Üzerine Üzerine Üzerine Üzerine Üzerine Üzerine Üzerine Üzerine Üzerine Üzerine Üzerine Üzerine Üzerine Üzerine Üzerine Üzerine Üzerine Üzerine Üzerine Üzerine Üzerine Üzerine Üzerine Üzerine Üzerine Üzerine Üzerine Üzerine Üzerine Üzerine Üzerine Üzerine Üzerine Üzerine Üzerine Üzerine Üzerine Üzerine Üzerine Üzerine Üzerine Üzerine Üzerine Üzerine Üzerine Üzerine Üzerine Üzerine Üzerine Üzerine Üzerine Üzerine Üzerine Üzerine Üzerine Üzerine Üzerine Üzerine Üzerine Üzerine Üzerine Üzerine Üzerine Üzerine Üzerine Üzerine Üzerine Üzerine Üzerine Üzerine Üzerine Üzerine Üzerine Üzerine Üzerine Üzerine Üzerine Üzerine Üzerine Üzerine Üzerine Üzerine Üzerine Üzerine Üzerine Üzerine Üzerine Üzerine Üzerine Üzerine Üzerine Üzerine Üzer Üzer Üzer Üzer Üzer Üzer Üzer Üzer Üzer Üzer Üzer Üzer Üzer Üzer Üzer Üzer Üzer Üzer Üzer Üzer Üzer Üzer Üzer Üzer Üzer Üzer Üzer Üzer Üzer Üzer Üzer Üzer Üzer Üzer Üzer Üzer Üzer Üzer Üzer Üzer Üzer Üzer Üzer Üzer Üzer Üzer Üzer Üzer Üzer Üzer Üzer Üzer Üzer Üzer Üzer Üzer Üzer Üzer Üzer Üzer Üzer Üzer Üzer Üzer Üzer Üzer Üzer Üzer Üzer Üzer Üzer Üzer Üzer Üzer Üzer Üzer Üzer Üzer Üzer Üzer Üzer Üzer Üzer Üzer Üzer Üzer Üzer Üzer Üzer Üzer Üzer Üzer Üzer Üzer Üzer Üzer Üzer Üzer Üzer Üzer Üzer Üzer Üzer Üzer Üzer Üzer Ü
- [Baseten — 冷启动（Cold starts）](https://docs.baseten.co/deployment/autoscaling/cold-starts) 预热操作指南。
- [ServerlessLLM 论文（USENIX OSDI'24）](https://www.usenix.org/conference/osdi24/presentation/fu):分层加载设计──
- [NVIDIA：Kubernetes 上的分离式 LLM 推理](https://developer.nvidia.com/blog/deploying-disaggregated-llm-inference-workloads-on-kubernetes/): Bölünmüş Birimlerin Çevrimiçi Migrasyonu
