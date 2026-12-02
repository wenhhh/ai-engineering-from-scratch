# Kubernetes GPU Özür genişleme容量(GPU Otoscaling on Kubernetes):Karpentör、KAI Scheduler 与成组调度

> Kendiliğinden genişleme kapasitesi bir katman yerine üç katman vardır. Karpentre 动态创建节点,耗时不到一分,比 Cluster Autoscaler 快 40%。KAI Scheduler 负责组调调度 (Gang scheduling) 拓感知 (Topoloji farkındalığı) 及分层队列 (hierarşik kuyruklar) ), 8 缺1  部分分配陷 防止:七节点等待缺1 块 GPU,而持续产生费用──应用层扩容器NVIDIA Dynamo Planner、llm-d Workload Variant Autoscaler) 根据队列深度、KV 存储利用率 缓缓容信号扩容,而非 DCGM 空──典型 HPA  陷 占用等`DCGM_FI_DEV_GPU_UTIL` ölçüm: %100 既可能对应 10 个请求,也可能对应 100 个.`WhenEmptyOrUnderutilized`策略在推理途中终止 GPU 作业──

**Type:** Learn
**Languages:** Python, TypeScript (标准库，队列深度扩缩容器的简化模拟器)
**Prerequisites:** 阶段 17 · 02（推理平台经济性，Inference Platform Economics）、阶段 17 · 04（服务引擎内部机制，Serving Engine Internals）
**Time:** ~75 分钟

## 学习目标(Eğitim hedefleri)

- 図書 図書 図書 図書 図書 図書 図書 図書 図書 図書 図書 図書 図書 図書 図書 図書 図書 図書 図書 図書 図書 図書 図書 図書 図書 図書 図書 図書 図書 図書 図書 図書 図書 図書 図書 図書 図書 図書 図書 図書 図書 図書 図書 図書 図書 図書 図書 図書 図書 図書 図書 図書 図書 図書 図書 図書 図書 図書 図書 図書 図書 図書 図書 図書 図書 図書 図書 図書 図書 図書 図書 図書 図書 図書 図書 図書 図書 図書 図書 図書 図書 図書 図書
- Neden açıkladın ?`DCGM_FI_DEV_GPU_UTIL`Not: HPA  sinyal, ve iki alternatif sinyal ortaya çıkar: Koteylere derinlik ve KV 缓存利用率──
- 描述成组调度,以及 KAI Scheduler 防止的部分分配故障:8 块 GPU'da 7 块空等等
- İşlemin tamamlanması için bir süre önce`WhenEmptyOrUnderutilized`),并说明2026 yılının güvenlik alternatif ayarları

## 问题背景 (Problem)

团队在 Kubernetes 上交付了LLM 服务,配置 HPA 以`DCGM_FI_DEV_GPU_UTIL`Bu sinyal sizi yanıltıyor. Bu sinyal sizi yanlış yönlendiriyor.

Diğer bir sorun ise, Cluster Autoscaler'ı kullanmak için bir bölüm oluşturmak.

Bir sorun daha var: You Deployment needs to cross 2 节 using 8 block GPU's 70B model。集群 has 7 block empty GPU's spread over 3 节, also needs to add 1 more block。 Cluster Autoscaler for missing 1 block GPU's  Create 节──Kubernetes  Start the last block GPU ⋅ clock, that 7 block has been reserved ⋅ clock ⋅ clock ⋅ clock ⋅ clock ⋅ clock ⋅ clock ⋅ clock ⋅ clock ⋅ clock ⋅ clock ⋅ clock ⋅ clock ⋅ clock ⋅ clock ⋅ clock ⋅ clock ⋅ clock ⋅ clock ⋅ clock ⋅ clock ⋅ clock ⋅ clock ⋅ clock ⋅ clock ⋅ clock ⋅ clock ⋅ clock ⋅ clock ⋅ clock ⋅ clock ⋅ clock ⋅ clock ⋅ clock ⋅ clock ⋅ clock ⋅ clock ⋅ clock ⋅ clock ⋅ clock ⋅ clock ⋅ clock ⋅ clock ⋅ clock ⋅ clock ⋅ clock ⋅ clock ⋅ clock ⋅ clock ⋅ clock ⋅ clock ⋅ clock ⋅ clock ⋅ clock ⋅ clock ⋅ clock ⋅ clock ⋅ clock ⋅ clock ⋅ clock ⋅ clock ⋅ clock ⋅ clock ⋅ clock ⋅ clock ⋅ clock ⋅ clock ⋅ clock ⋅ clock ⋅ clock ⋅ clock ⋅ clock ⋅ clock ⋅ clock ⋅ clock ⋅ clock ⋅ clock ⋅ clock ⋅ clock                                                                                                              

Üç katman üç türlü hata modüsü. 2026 yılının GPU  algılama genişleme kapasitesi HPA  açmak değil, fakat bir yapı noktası oluşturmak  yapı düzenleme ve uygulama sinyallerine dayalı genişleme kapasitesi 

## 核心概念(Köncept)

### 第 1 层:节点创建(Layer 1  node provisioning,Karpenter)

Karpenter 监视等待中的 Pod, yaklaşık 45-60 saniye içinde oluşturma noktası; Cluster Autoscaler  GPU oluşturma noktası genellikle 90-120 saniye sürer. Buna göre `NodePool`约束动态选择实例类型──pod 需要8块H100,而集群没有匹配节点,Karpenter 会直接创建一个,而不是扩展现有节点组──

**整合陷阱（The consolidation trap）**Karpenter 默认的`consolidationPolicy: WhenEmptyOrUnderutilized`GPU'da 池 çok tehlikelidir. Bu işlem, çalışmakta olan GPU'nun 节点ini sona erdirecek, Pod'u daha ucuz ətə geçirecek, 规格 daha uygun örneklere ٬ 规格 daha uygun örneklere ٬ 规格 daha uygun 则 则 则 则 则 则 则 则 则 则 则 则 则 则 则 则 则 则 则 则 则 则 则 则 则 则 则 则 则 则 则 则 则 则 则 则 则 则 则 则 则 则 则 则 则 则 则 则 则 则 则 则 则 则 则 则 则 则 则 则 则 则 则 则 则 则 则 则 则 则 则 则 则 则 则 则 则 则 则 则 则 则 则 则 则 则 则 则 则 则 则 则 则 则 则 则 则 则 则 则 则 则 则 则 则 则 则 则 则 则 则 则 则 则 则 则 则 则 则 则 则 则 则 则 则 则 则 则 则 则 则 则 则 则 则 则 则 则 则 则 则 则 则 则 则 则 则 则 则 则 则 则 则 则 则 则 则 则 则 则 则 则 则 则 则 则 则 则 则 则 则 则 则 则 则 则 则 则 则 则 则 则 则 则 则 则 则 则 则 则 则 则 则 则 则 则 则 则 则 则 则 则 则 则 则 则 则 则 则 则 则 则 则 则 则 则 则 则 则 则 则 则 则 则 

GPU 池's güvenlik ayarları:

```yaml
disruption:
  consolidationPolicy: WhenEmpty
  consolidateAfter: 1h
```

Karpenter'ın bir saat sonra gerçek boşluk noktasını birleştirmesine izin verir, ancak çalışmaları ortadan kaldırmaz.

### 第2 層:成组调度(2  çete planlaması,KAI planlaması)

KAI Scheduler (başlangıç adı: Karp,后更名)

**成组调度（Gang scheduling）**Ya da 8 blokun birlikte başlaması, ya da hepsi başlamaması, yoksa bir bölük dağıtım tuzağı oluşur.

**拓扑感知（Topology awareness）**Bu nedenle, bu işlemler, aynı NVLink alanında, KAI Programlayıcı tarafından yapılması gereken bir yük olarak yapılır.

**分层队列（Hierarchical queues）**Bir çok ekip öncelik ve pay oranları ile aynı GPU'da yarışır. Sadece öncelik kuralları izin verdiğinde, B takımının eğitim çalışmaları A takımının yoğun üretim kaynaklarını ele geçirebilir.

KAI 助助调度器与 kube-scheduler并列部署, 工作负载注解选择使用它──Ray与 vLLM üretim-stack 都提供集成──

### 第 3 kat: uygulama seviyesi sinyalleri

**HPA 陷阱（The HPA trap）**- ...`DCGM_FI_DEV_GPU_UTIL`%100 kullanım oranı hem 10 ve 100 istek anlamına gelebilir hem de 100 anlamına gelebilir; iki durumda GPU'lar çok meşgullerdir.

Daha da kötüsü, VLLM ve diğer motorlar KV'yi önceden dağıtacak.`--gpu-memory-utilization`Bir istek bile olsa, açık varlık oranı %90'da kalır.

**2026 年的替代信号（2026 replacement signals）**- ...

- 队列深度(Kuyruk derinliği): waiting预填充(Prefill) of request numbers。
- KV 缓存利用率(KV cache kullanımı): aktif diziye dağıtılmış bloklar oranı。
- Her bir SLA sinyalini karşılamak için.
- 有效吞吐量: % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % %

NVIDIA Dynamo Planner 和 llm-d Workload Variant Autoscaler kullanın

### 何時使用哪种工具 (Ne zaman ne kullanmak)

| 扩缩容决策 | 工具 |
|----------------|------|
| 增删节点 | Karpenter |
| 调度多 GPU 作业 | KAI Scheduler |
| 增删副本 | Dynamo Planner / llm-d WVA，或基于队列深度的自定义 HPA |
| 选择 GPU 类型 | Karpenter NodePool |
| 抢占低优先级资源 | KAI Scheduler 队列 |

### 预填充与解码分离会增加复杂性(Büyükçe ayrıştırılmış prefill/decode her şeyi karmaşıklaştırır)

Eğer önceden doldurma ve çözme bölünmesi kullanılırsa, iki tür Pod ve farklı uyarı sinyalleri vardır: önceden doldurma Pod, sıra derinliği genişleme kapasitesine göre, çözme Pod, KV'ye göre 缓存压缩容量――llm-d olarak bağımsız olarak ortaya çıkarılır.`Services`HPA'yı aynı HPA'yı yönetmeye çalışmayın.

### Burada soğuk başlama da önemli.

节点创建耗时会在冷启动缓解(阶段 17 · 10) 中变成用户可感知延迟──Karpentre 需要45-60秒预热,再加上加载20GB 模型和初始化引擎,从零启动的请求需要2-5分──对SLO 关键路保留预热池(`min_workers=1`), veya uygulamada Modal'a benzer bir kontrol nokta mekanizması kullanmakla birlikte kontrol noktaları kullanmakla birlikte.

### 应记住的数值 (Hatırlamalısın)

- GPU 节点创建:Karpentre 约45-60s,Cluster Autoscaler 约90-120s──
- KAI Programcı 防止部分分配浪费,即8 缺1陷──
- `DCGM_FI_DEV_GPU_UTIL`HPA  sinyal için uygun olmayan çalışma, kuvvet derinliği veya KV kullanım oranı kullanılması gerekir.
- Karpenter `WhenEmptyOrUnderutilized`Çekilme süreci aşamada,`WhenEmpty + consolidateAfter: 1h`- Evet.

```figure
autoscaling
```

## 实际应用(Use It)

`code/main.py`HPA'nın basit HPA'ya göre, HPA'nın derinliği ve KAI'nın oluşturduğu grup düzenlemesi, ödemelerinin sayısı, boşluklar, GPU'ların saat sayısı ve genel puanlar.

## 交付成果(Gemiş Yap)

本课产 出 `outputs/skill-gpu-autoscaler-plan.md`❖ Koleksiyon genişleme ve çalışma yük biçimi ve SLO'ya göre üç katlı otomatik genişleme sistemi tasarlanmaktadır.

## 练习(Eğitimler)

1. 运行  İşlem`code/main.py`◊突发负载下, sıradan olarak HPA 丢弃 ≠ sırada HPA 处理深度 求量有多少?
2. H100 SXM5 上运行 Llama 3.3 70B FP8 集群设计 Karpenter NodePool──指定 `capacity-type`- Evet.`disruption.consolidationPolicy`- Evet.`consolidateAfter`Bu noktalardaki                                                                                                                                                                                                                                                             
3. 团队报告部署卡在等待中, çünkü  GPU kullanılabilir, fakat  Pod 无法调度── teşhis sorunu Karpenter  Kube-Scheduler veya KAI Scheduler'e aittir; hangi göstergeler doğrulanabilir?
4. Bölünmüş Bölümler Bölümler Bölümler Bölümler Bölümler Bölümler Bölümler Bölümler Bölümler Bölümler Bölümler Bölümler Bölümler Bölümler Bölümler Bölümler Bölümler Bölümler Bölümler Bölümler Bölümler Bölümler Bölümler Bölümler Bölümler Bölümler Bölümler Bölümler Bölümler Bölümler Bölümler Bölümler Bölümler Bölümler Bölümler Bölümler Bölümler Bölümler Bölümler Bölümler Bölümler Bölümler Bölümler Bölümler Bölümler Bölümler Bölümler Bölümler Bölümler Bölümler Bölümler Bölümler Bölümler Bölümler Bölümler Bölümler Bölümler Bölümler Bölümler Bölümler Bölümler Bölümler Bölümler Bölümler Bölümler Bölümler Bölümler Bölümler Bölümler Bölümler Bölümler Bölümler Bölümler Bölümler Bölümler Bölümler Bölümler Bölümler Bölümler Bölümler Bölümler Bölümler Bölümler Bölümler Bölümler Bölümler Bölümler Bölümler Bölümler Bölümler Bölümler Bölümler Bölümler Bölümler Bölümler Bölümler Bölümler Bölümler Bölümler Bölümler Bölümler Bölümler Bölümler Bölümler Bölümler Bölümler Bölümler Bölümler Bölümler Bölümler Bölümler Bölümler Bölümler Bölümler Bölümler Bölümler Bölümler Bölümler Bölümler Bölümler Bölümler Bölümler Bölümler Bölüm Bölümler Bölüm Bölüm Bölüm Bölüm Bölüm Bölüm Bölüm Bölüm Bölüm Bölüm Böller Bölüm Bölüm Bölüm Bölüm Bölüm Bölüm Bölüm Bölüm Bölüm Bölüm Bölüm Bölüm Bölüm Bölüm Bölüm Bölüm Bölüm Bölüm Bölüm Bölüm Bölüm Bölüm Bölüm Bölüm Bölüm Bölüm Bölüm Bölüm Bölüm Bölüm Bölüm Bölüm Bölüm Bölüm Bölüm Bölüm Bölüm Bölüm Bölüm Bölüm Bölüm Bölüm Bölüm Bölüm Bölüm Bölüm Bölüm Bölüm Bölüm Bölüm Bölüm Bölüm Bölüm Bölüm Bölüm Böl
5. Bir 24x7 üretim hizmet ortalama günde 60 kez kaybolma istek olayı oluşur, P99 TTFT > 10s 計算`WhenEmptyOrUnderutilized`整合陷带来的成本──

## 关键术语(Key Terms)

| 术语 | 常见说法 | 实际含义 |
|------|----------------|------------------------|
| Karpenter | “节点创建器” | Kubernetes 节点扩缩容器，创建耗时不到一分钟 |
| Cluster Autoscaler | “旧扩缩容器” | 较早的 Kubernetes 节点扩缩容器，按组扩容且较慢 |
| KAI Scheduler | “GPU 调度器” | 提供成组调度、拓扑和队列的辅助调度器 |
| 成组调度（Gang scheduling） | “全有或全无” | 原子调度 N 个 Pod，或全部延后 |
| 拓扑感知（Topology awareness） | “机架感知” | 依据 NVLink、IB 和机架位置放置 Pod |
| `DCGM_FI_DEV_GPU_UTIL` | “GPU 利用率” | 占空比指标，不适合作为 LLM 扩缩容信号 |
| 队列深度（Queue depth） | “等待的请求” | 预填充受限扩缩容的正确 HPA 信号 |
| KV 缓存利用率（KV cache utilization） | “显存压力” | 解码受限扩缩容的正确 HPA 信号 |
| 节点整合（Consolidation） | “Karpenter 整合” | 终止节点，迁往更便宜的实例类型 |
| `WhenEmpty + 1h` | “安全整合” | 不驱逐运行中 GPU 作业的策略 |

## 延伸阅读(Daha Fazla Okumak)

- [KAI Scheduler GitHub 仓库](https://github.com/kai-scheduler/KAI-Scheduler): tasarım dosyası ve yapılandırma örnekleri
- [Karpenter 中断控制](https://karpenter.sh/docs/concepts/disruption/): 整合策略语义和 GPU Güvenli Gizli Yapılandırma
- [NVIDIA：Kubernetes 上的分离式 LLM 推理](https://developer.nvidia.com/blog/deploying-disaggregated-llm-inference-workloads-on-kubernetes/)Dinamo Planı 扩缩容信号。
- [Ray 文档：RayClusters 的 KAI Scheduler](https://docs.ray.io/en/latest/cluster/kubernetes/k8s-ecosystem/kai-scheduler.html)Ray'in bir parçası.
- [AWS EKS 计算与扩缩容最佳实践](https://docs.aws.amazon.com/eks/latest/best-practices/aiml-compute.html):托管 Kubernetes 专项指南。
- [llm-d GitHub 仓库](https://github.com/llm-d/llm-d): İş yükü Variant Autoscaler デザイン。
