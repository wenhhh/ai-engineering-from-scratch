# 预填充与解码分离(Büyükleştirilmiş Ön doldurun/Kodu çözün):NVIDIA Dynamo ile llm-d

> 预填充(prefill) 接受计算能力限制,解码(decode) 接受内存限制──在同一块 GPU 上运行两块,将其计划者,将其中的一个资源──分离架构将它们放入独立资源池,并通过NIXL──RDMA/InfiniBand,或回归TCP) 传输 KV 缓存──NVIDIA Dynamo GTC 2025 发布,1.0 正式可用;它位于vLLM/SGLang/TRT-LLM 之上,其规划者,其规划者,其规划者,其规划者,其规划者,其规划者,其规划者,其规划者,其规划者,其规划者,其规划者,其规划者,其规划者,其规划者,其规划者,其规划者,其规划者,其规划者,其规划者,其规划者,其规划者,其规划者,其规划者,其规划者,其规划者,其规划者,其规划者,其规划者,其规划者,其规划者,其规划者,其规划者,其规划者,其规划者,其规划者,其规划者,其规划者,其规划者,其规划者,其规划者,其规划者,其规划者,其规划者,其规划,其其其规划者,其其规划,其规划者,其规划,其规划,其其规划,其规划,其规划,其规划,其规划,其规划,其规划,其规划,其规划,其规划,其规划,其规划,其规划,其规划,其规划,其规划,其规划,其规划,其规划,其规划,其规划,其规划,其规划,其$2M 量级的推理支出节省 30–40%，即每年 $600 800K ∙$2M→$600800K sayı, içerikli bir bütünle sonuçlanır, tek bir yayınlanmış durum değil, sadece sayısal bir referans olarak uygulanır, ancak referanslara dayanır.

**Type:** Learn
**Languages:** Python, TypeScript（标准库，简化的分离与混部对比模拟器）
**Prerequisites:** 阶段 17 · 04（服务引擎内部机制），阶段 17 · 08（推理指标）
**Time:** ~75 分钟

## 学习目标(Eğitim hedefleri)

- Bunun neden önceden doldurma ve çözme işlemlerinin farklı GPU dağıtım ve karışımların neden olduğu hasarları ölçmek için gerekliliğini açıklayın.
- 绘制分离架构:预填充池、解码池、通过NIXL 传输 KV 的链路,以及路由器──
- 指出分离架构不划算的条件,即短提示词和短输出──
- 区分 NVIDIA Dynamo (NVIDIA Dynamo) 位于服务之上) ile llm-d (Kubernetes 原生),并将两者匹配到适当运维环境──

## 问题(Problem)

Llama 3.3 70B. Llama 3.3 H100'de yüklenir. Llama 3.3 H100'de yüklenir. Llama 3.3 H100'de yüklenir.

Bütçeye olan etkisi ise, GPU'nun %20'nin zaman kaybı eşleşmeyen kaynaklara dayanmaktadır. H100'in hesaplama yeteneğini satın alırken, akışın kısıtlı olduğu çözümü kullanıyorsunuz.

Bölünmüş yapı, ön doldurma ve kodun bağımsız kaynak kümesinde yerleştirileceği, kendi şişelerine göre ölçüleneceği belirlenir.

## 概念(Konsep)

### Neden boğazlar farklıdır?

**预填充（prefill）**Transformer──矩阵乘法占主导,因此受计算能力限制──H100 FP8 可提供约2000 TFLOPS的有效吞吐量──批处理效率较好,因为一次前向传播会处理许多词元──

**解码（decode）**Her bir kez bir sözcüğ üretilir, her bir kez tüm ağırlığı okur. Bu nedenle, HBM3 yaklaşık 3 TB / s'lik bir miktarda verilebilir.

İki bölümün bir araya gelmesi, her ikisinin GPU'larına aynı anda uymayı ifade eder. H100'in iki yönü de yanlış değildir. Ama hangi yönde kullanıldığına bakılmaksızın, fiyat aynıdır.

### 架构(Mimarlık)

```
            ┌──────────────┐
  请求 →    │    路由器    │ ───────────────────────┐
            └──────┬───────┘                        │
                   │                                │
                   ▼（仅提示词）                    │
            ┌──────────────┐    KV 缓存     ┌───────▼──────┐
            │   预填充池   │ ─── NIXL ────► │    解码池    │
            │ （计算密集） │                │ （内存密集） │
            └──────────────┘                └──────┬───────┘
                                                   │ 词元
                                                   ▼
                                                 客户端
```

NIXL NVIDIA'nın nodot 间传输 mekanizmasıdır. RDMA/InfiniBand 时使用它们,否则回归TCP──传输延迟不可忽视:对于70B FP8 模型、4K 词元提示词的KV 缓存,通常需要2080ms──这是短提示词不适合分离架构的原因:传输开销超过节省──

### Dinamo vs llm-d(Dynamo vs llm-d)

**NVIDIA Dynamo**(GTC 2025 发布,1.0 官方可用):
- 作为编排器运行在 vLLM、SGLang 和 TRT-LLM 之上──
- Planlayıcı Profiler  ölçüm çalışma yük, SLA Planlayıcı Otomatik yapılandırma önceden doldurma ve çözme oranı
- 核心使用 Rust,并支持 Python 扩展──
- 吞吐量增益:NVIDIA 報告 DeepSeek-R1 MoE 在 GB200 NVL72 + Dynamo 上、中等延迟区间内提升 6 倍(developer.nvidia.com,2025-06);社区关于完整的Blackwell + Dynamo + DeepSeek-R1 服务最高30 倍報告缺少单一一手来源,应视为趋势性描述──
- GB300 NVL72 + Dynamo: According to Dynamo 产品页面(developer.nvidia.com,未注明期),MoE 吞吐量相比 Hopper 最高提升 50 倍。

**llm-d**(Red Hat + AWS,Kubernetes 原生):
- 预填充、解码和路由器分别作为独立 Kubernetes Service──
- 按角色配置 HPA,预填充使用队列深度信号,解码使用 KV利用率信号──
- `topologyConstraint packDomain: rack`Yüksek genişlikli KV                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                       
- İllm-d 0.5(2026):分层 KV 卸载、缓存感知 LoRA 路由、UCCL 网络、缩容到零──

Eğer servis üzerinde bulunan bir yönetim düzenleyicisi kullanmak istiyorsanız, Dynamo'yu seçin. Eğer Kubernetes'in temel yaşam kapasitesini kullanmak istiyorsanız, CNCF'yi yaşam tarzına sokmaya karar vermişseniz, seçin.

### 经济性 (Ekonomika)

İçerik genel sonuçlar, tek bir yayınlanmış durum değil, sadece sayısal olarak referans:

- 混部服务 için yıllık 2 milyon dolarlık bir bütçe tasarlanmıştır.
- 切换为使用Dynamo'nun ayrıntılı hizmetleri。
- Lütfen, lütfen.
- Raporlama tasarrufı için yıllık $600K–$800K, %30% %40%
- Yeni bir cihaz yok.

Bu rakam, birçok müşteri tarafından açıklanan bilgi birleştirmesinden kaynaklanmaktadır. Bu rakam, tek bir alıntı olabilecek durum değil. En yakın açık veriler noktaları: Baseten kullanmak Dynamo KV 路由后,TTFT hızlandırmak 2 katı, 吞吐量 61% artış göstermektedir.

### 何时不应分离 (BİR zaman ayırmamak için)

- 提示词少于512词元,且输出少于200词元:传输开销超过收益──
- Küçük gruplar: (<4 blok GPU): yeterince kaynak birikimi oluşturulamıyor.
- 团队无法运维两个角色独立扩缩的GPU 池:Dynamo 有帮助,但并非轻而易举.
- 没有 RDMA 网络:TCP 的传输开销更高──

### 路由器与阶段 17 · 11 的集成(Ruter 17 · 11 EYLE ile entegre olur)

Bölünmüş yolcu cihazı KV 缓存感知能力 (KV 缓存感知能力) 阶段 17 · 11);;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;

### Blackwell'in üstündeki MoE 才能体现显著收益(Blackwell'deki MoE gerçek sayılardaki yer)

GB300 NVL72 + Dynamo 基准, Hopper 基准 ile karşılaştırıldığında MoE 吞吐量 吞吐量 ⋅50 katını gösterdi.

### 应记住的数字(Hatırlamalısın numaralar)

基准数字会变化,NVIDIA 和推理服务 季度都会发布更新结果──引用前应重新核查──

- GB200 NVL72 + Dynamo 上的DeepSeek-R1:中等延迟区间内,相比基准吞吐量约提升6倍(developer.nvidia.com,2025-06);社区对完整Blackwell + Dynamo 服务最高30倍的说法是趋势性汇总,缺少单一手来源──
- GB300 NVL72 + Dynamo:相比Hopper,MoE 吞吐量最高提升 50 倍(developer.nvidia.com,未注明期)
- 省参考值,内部综合结果而非单个案例: SLA değişmeyen durumlarda, her yıl $2M 支出中节省 $600.000.000.000.
- 分离值:提示词 >512 词元,且输出 >200 词元。
- NIXL 传输 KV:70B FP8 模型上,4K 提示词的 KV 传输需要 2080ms──

```figure
prefill-decode-split
```

## 动手使用(Yap)

`code/main.py`模拟混部与分离式服务, rapor吞吐量、每请求成本,以及提示词长度达到何值时分离更有利的――

## 交付成果(Gemiş Yap)

本课产 出 `outputs/skill-disaggregation-decider.md`◊ İş yükü ve gruplara göre, ayrı yapıların kullanılması karar verilmiştir.

## 练习(Eğitimler)

1. 运行  İşlem`code/main.py`                                                                                                                                                                                                                                                              
2. P99 için ön  uzunluğu 8K  300 词元 için çıkış  RAG servis tasarımı ön doldurma池 ve kodlama池。
3. 对于完全使用 Kubernetes、对Python 运行时没有偏好的团队,在Dynamo和 llm-d中选择一个──
4. 计算 KV 传输成本:70B FP8 上的4K 预充充 = 约500 MB KV──RDMA 100 GB/s 下,传输 = 5ms;TCP 10 GB/s 下 = 50ms── Hangi SLA'yı etkileyecek?
5. MoE 专家路由会改变KV 访问模式―― Eğer MoE her bir kelime için farklı uzmanları aktifleştirirse, ayrılılık yapısı nasıl gösterir?

## 关键术语(Key Terms)

| 术语 | 常见说法 | 实际含义 |
|------|----------------|------------------------|
| 分离式服务（Disaggregated serving） | “拆开预填充与解码” | 为两个阶段使用独立 GPU 池 |
| NIXL | “NVIDIA 传输” | Dynamo 的节点间 KV 传输机制（RDMA/TCP） |
| NVIDIA Dynamo | “编排器” | 位于 vLLM/SGLang/TRT-LLM 之上的协调器 |
| llm-d | “Kubernetes 原生” | Red Hat + AWS 的 K8s 分离式服务栈 |
| Planner Profiler | “Dynamo 自动配置” | 测量工作负载，配置资源池比例 |
| SLA Planner | “Dynamo 策略” | 自动匹配预填充与解码速率，以满足 SLO |
| `packDomain: rack` | “llm-d 拓扑” | 将预填充与解码放在同一机架，以加快 KV 传输 |
| UCCL | “统一集合通信” | llm-d 0.5 中支持缩容到零的网络层 |
| MoE 专家路由（MoE expert routing） | “逐词元选择专家” | DeepSeek-V3 的模式，分离架构有助于优化 |

## 延伸阅读(Daha Fazla Okumak)

- [NVIDIA：Dynamo 简介](https://developer.nvidia.com/blog/introducing-nvidia-dynamo-a-low-latency-distributed-inference-framework-for-scaling-reasoning-ai-models/)
- [NVIDIA：在 Kubernetes 上部署分离式 LLM 推理](https://developer.nvidia.com/blog/deploying-disaggregated-llm-inference-workloads-on-kubernetes/)
- [TensorRT-LLM 分离式服务博客](https://nvidia.github.io/TensorRT-LLM/blogs/tech_blog/blog5_Disaggregated_Serving_in_TensorRT-LLM.html)
- [llm-d 的 GitHub 仓库](https://github.com/llm-d/llm-d)
- [llm-d 0.5 发布说明](https://github.com/llm-d/llm-d/releases)
