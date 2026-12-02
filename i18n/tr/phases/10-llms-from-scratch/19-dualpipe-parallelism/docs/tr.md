# DualPipe 并行(DualPipe Paralelism)

> DeepSeek-V3 2,048 blok H800 grafik işlemcisi (GPU) üzerinde eğitim, karışık uzmanlar, MoE) farklı noktalar üzerinde dağıtılmış.

**Type:** Learn
**Languages:** Python (stdlib, schedule simulator), Rust
**Prerequisites:** 阶段 10 · 05（分布式训练、FSDP、DeepSpeed）、阶段 10 · 14（开放模型架构与 MoE）
**Time:** 约 60 分钟

## 学习目标(Eğitim hedefleri)

- DualPipe'nin ön yönlü/ön yönlü çalışma blokunun dört bileşenini ve neden farklı şekilde bir üst üste pencere düzenlediğini anlatın.
- 解释大规模流水线气泡问题,区分实际工程与宣传语中的无气泡──
- Hand工追踪 8 个流水线并行(Pipeline Parallelism,PP) süreç、16 个微批次(Micro-Batch) DualPipe 调度, doğru doğru doğru akış birbirinin boşluklarını doldurmak için doğru doğru doğru doğru doğru doğru 流
- 陈述 DualPipeV(Sea AI Lab,2025) ʎevage: eliminate dupleparameter duplication, in unenabled expert并行时以稍大气泡为代价──

## 问题(Problem)

Yaklaşık 2k blok H800 GPU'da 671B MoE modelinde, birbirine aşılmış üç şişeyle karşılaşırız:

1. **内存压力（Memory Pressure）。**Her GPU'nun bir parçası. 8k'da 61 katı, 128 katı, çok büyük.
2. **流水线气泡（Pipeline Bubbles）。**传统流水线并行(GPipe、1F1B) GPU'yu bu aşamada giriş veya 梯度时空🏼 beklemesine izin verin.
3. **跨节点全互连（Cross-Node All-to-All）。**带专家并行的MOE将专家分散在各节点中──每次前向都触发一次全互连,将词元分发给专家,再触发一次通信来合并结果──在2k 块 GPU下,计算与通信比率容易达到 1:1──

Her sorunun ayrı bir çözümü vardır: 梯度检查点 (Büyük kontrol noktası) 解决内存,Zero Bubble (Zero Bubble) 解决水线气泡,专家并行通信内核 (Kernel) 解决全互连;; DualPipe onları bir araya getirir:

Rapor sonuçları: 流水线气泡几乎消除,DeepSeek-V3'in 14.8T 词元训练中 GPU kullanım oranı %95'ten fazla.

## 概念(Konsep)

### 流水线并行回顾(Pipeline paralelliği yenilenmesi)

N 层模型ı P 个设备――设备  olarak dağıtın.`i`保存层 `i * N/P .. (i+1) * N/P - 1` Küçük bölümler, cihazın 0'dan önüne doğru akışına kadar P-1'ye kadar, sonra P-1'den önüne doğru akışına kadar 0'ye kadar.

GPipe(Huang 等人,2019) bir kez bir mikrotatlama, GPU  zamanının büyük kısmını harcadı.1.F1B(Narayanan 等人,2021) Bir çok mikrotatlama ön ve geri yönlü ve geri yönlü bir çok mikrotatlama gerçekleştirmek için bir kez mi geri yönlü bir şekilde ayrılır.

DualPipe daha da ileri, bu temel üzerinde iki düşünce artıran:

### 思路 1:工作块分解(İdeya 1: parça parçalanması)

Her önde gelen çalışma parçası dört bölümde ayrılır:

- **注意力（Attention）。**S/K/V 投影、注意力和输出投影──
- **全互连分发（All-to-All Dispatch）。**跨节点通信,将词元送往对应专家──
- **多层感知机（Multilayer Perceptron，MLP）。**MoE 专家计算。
- **全互连合并（All-to-All Combine）。**跨节点通信,将专家输出送回──

Karşı yönlü çalışma blokları bu işlemlerin kendi dereceleri olarak artırılmasını sağlar. DualPipe, tüm bağlantılarını bir sonraki çalışma blokunun dikkat hesaplama işlemine ayırır.

### Fikir 2: iki yönlü programlama)

Çoğu su akışı hattı düzenleme, aşama 0'dan küçük döngülere girdi, aşama P-1'ye doğru akıştı. Çift boru, iki ucundan aynı anda girdi.

Bu yüzden, cihazlar.`i`                                                                                                                                                                                                                                                              `i`Ve arka tarafı `P - 1 - i`DüalPipe'nin anlamı budur: Her cihazın ihtiyaç duyulan model katının iki kopyasını, her yönde bir kopyasını koruduğu için. DeepSeek-V3'ün büyüklüğünde, parametre kopyaslama maliyeti iki katına çıkmıştır.

Önemli olan, bir yönün ön yönlü akışı ve diğer yönlü geri yönlü akışı, tek yönlü düzenlemede, bu şekilde biriktirilen bir balon oluştuğunda, balonların yerini birbiri üzerine takar.

### 手工追踪调度 (Elden izlenen bir program)

考虑 P = 4 个进程(Rank) 、8 个微批次,分为 4 个正向和 4 个逆向──时间从左向右推进,各行为设备进程──

```
           时间（Time）→
进程 0:  F1 F2 F3 F4  F5R F6R F7R F8R  B1 B2 B3 B4  ...
进程 1:     F1 F2 F3  F4/F5R F6R F7R   B1 B2 ...
进程 2:        F1 F2  F3/F5R F4/F6R    B1 ...
进程 3:           F1  F2/F5R F3/F6R    ...
```

F4/F5R ifade eder: süreç 1 aynı zaman aralığında, aynı zamanda 双向                                                                                                                                                                                                                                                   

交叉流在进程 2 早期重叠,在进程 0 和 P-1 最晚重叠──调度中的稳定阶段,每个进程都将 X 方向的前向与 Y 方向的反向重叠──计算持续繁忙,前向所需的全部互连分发藏在反向计算内,全互连合并藏在前向计算内,气泡挤出──

### 气泡核算 (Bubble muhasebe)

标准 1F1B 流水线气泡, yani her sürecin kaybı zamanı:

```
bubble_1F1B = (P - 1) * forward_chunk_time
```

Zero Bubble'in gelişimi, buhurları düşürdü, ancak hiç de yok oldu. DualPipe, sabit aşamada, küçük topuların sayısı su hattının derinliğinden iki kat daha fazla sıfırlanırken, buhurlar sıfırlandı.

宣傳說是無氣泡;技術含义是氣泡不随微批次增长──Sea AI Lab'ın sonraki analizleri(DualPipeV / Cut-in-half) sadece uzmanların ve işyerlerinin tamamen buharsız olmadığını belirtti.

### DualPipeV 改进(DualPipeV  rafine)

Sea AI Lab(2025) bulgu, bir üzerinde değil EP 通信 için, duble parameter kopyalanması bir kaybıdır. DualPipeV iki yönlü bir şekilde şişirilmiş bir şekilde V 形调度, sadece bir parametre副本, 气泡 DualPipe 略大,但显著省内存.

权衡如下:

| 特性 | DualPipe | DualPipeV | 1F1B | Zero Bubble |
|---------|---------|-----------|------|------------|
| 每设备参数副本数 | 2 | 1 | 1 | 1 |
| 气泡随微批次数的变化 | 恒定 | 小幅增长 | 增长 | 增长 |
| 计算与通信重叠 | 完全 | 部分 | 极少 | 部分 |
| 适用情形 | EP 密集的 MoE | 稠密模型或轻量 EP | 基线 | 任意流水线 |

### 14.8T 词元训练的意义 ( 14.8T-token run için ne anlama gelir)

DeepSeek-V3 2,048 blok H800 GPU'da 14.8T 词元, yaklaşık 2.8M GPU 时时. kullanımı basit 1F1B 时,1215% 会损失于流水线气泡,即 340420K GPU 小时,足够训练一个完整的70B 模型──DualPipe 收获其中大部分──没有内部日志很难直接量化贡献,但论文声称整个训练的平均 GPU 利用率超过95%──

Daha küçük bir boyutta eğitim için( 1k blok GPU'dan az),DualPipe  Çok karmaşık: tüm maliyetlere göre buhar oranı daha küçük, 密模型 training ︎ çok nadiren tüm bağlantı botilağı ︎-︎-︎-︎-︎-︎-︎-︎-︎-︎-︎-︎-︎-︎-︎-︎-︎-︎-︎-︎-︎-︎-︎-︎-︎-︎-︎-︎-︎-︎-︎-︎-︎-︎-︎-︎-︎-︎-︎-︎-︎-︎-︎-︎-︎-︎-︎-︎-︎-︎-︎-︎-︎-︎-︎-︎-︎-︎-︎-︎-︎-︎-︎-︎-︎-︎-︎-︎-︎-︎-︎-︎-︎-︎-︎-︎-︎-︎-︎-︎-︎-︎-︎-︎-︎-︎-︎-︎-︎-︎-︎-︎-︎-︎-︎-︎-︎-︎-︎-︎-︎-︎-︎-

### 在技术中的位置 (Satırda oturduğu yer)

- ile**完全分片数据并行（Fully Sharded Data Parallel，FSDP）**互补(阶段 10 · 05) ・・・FSDP 将模型参数分片到各进程,DualPipe 调度跨进程计算,两者可以组合──
- 兼容 **ZeRO-3**梯度分片──双副复制的状态记录必须与 ZeRO'nun 梯度分片协同──
- 需要针对集群拓调优的**自定义全互连内核（Custom All-to-All Kernels）**❖ DeepSeek'in açık kaynaklı çekirdeği, bir başvuru olarak gerçekleştirilmektedir.

```figure
expert-capacity
```

## 使用方法(Yap)

`code/main.py`Yağmur hattı düzenleme, alım`(P, n_micro_batches, schedule)`, 1F1B、Zero Bubble、DualPipe 和 DualPipeV her türlü sabit aşama kullanım oranı── bu bir öğretim aracıdır, sayısal değerler için çalışmalarda belirsiz sonuçlar, üretim çevre gerçekleşimi hızlandırmayı temsil etmez──

模拟器'ın değeri: P ve küçük döşek sayısını değiştirmek, 1F1B'nin buhur oranının nasıl büyüdüğünü gözlemlemek, DualPipe'nin nasıl büyüdüğünü görmektir.

Gerçek eğitimdeki bütünleşme dikkatleri:

- 选择能整除微批次的流水线并行深度──
- 确保专家并行网格(Mesh) 支持双向全互连──DeepSeek 内核可作为参考──
- İlk kez kullanmak beklenir.
- ∆ Process Monitoring GPU utilization rate, sadece görmezden gelmek değil.

## 交付成果(Gemiş Yap)

本课产 出 `outputs/skill-dualpipe-planner.md`❖ GPU sayısı, topon, bağlantı ve model şekli belirlenmiş olarak, akış hattı ve birliktelik stratejisi, düzenleme algoritması ve hedef ölçek altında beklenen kabarcık oranı önerilmektedir.

## 练习(Eğitimler)

1. Kullanım`(P=8, micro_batches=16, schedule=dualpipe)`和 `(P=8, micro_batches=16, schedule=1f1b)`运行  İşlem`code/main.py`◊ GPU kullanım oranı farkı hesaplamak, bunu her eğitime milyonlarca sözcük alınan GPU'ların küçük saat sayısı olarak ifade etmek.

2. Çizim yapımı`(P=4, micro_batches=8, schedule=dualpipe)`Bu nedenle, bu durumun bir sonraki döneminde, bu süre içinde, bu süre içinde, bu süre içinde, bu süre içinde, bu süre içinde, bu süre içinde, bu süre içinde, bu süre içinde, bu süre içinde, bu süre içinde, bu süre içinde, bu süre içinde, bu süre içinde, bu süre içinde, bu süre içinde, bu süre içinde, bu süre içinde, bu süre içinde, bu süre içinde, bu süre içinde, bu süre içinde, bu süre içinde, bu süre içinde, bu süre içinde, bu süre içinde, bu süre içinde, bu süre içinde, bu süre içinde, bu süre içinde, bu süre içinde, bu süre içinde, bu süre içinde, bu süre içinde, bu süre içinde, bu süre içinde, bu süre içinde, bu süre içinde, bu süre içinde, bu süre içinde, bu süre içinde, bu süre içinde, bu süre içinde, bu süre içinde, bu süre içinde, bu süre içinde, bu süre içinde, bu süre içinde, bu süre içinde, bu süre içinde, bu süre içinde, bu süreye kadar, bu süreye kadar, bu süreye kadar, bu süreye kadar, bu süreye kadar, bu süreye kadar, bu süreye kadar, bu süreye kadar, bir süreye kadar, bir süreye kadar, bir süreye kadar, bir süre, bir süreye kadar, bir süre, bir süre, bir süre, bir süre, bir süre, bir süre, bir süre, bir süre, bir süre, bir süre, bir süre, bir süre, bir süre, bir süre, bir süre, bir süre, bir süre, bir süre, bir süre, bir süre, bir süre, bir süre, bir süre, bir süre, bir süre, bir süre, bir süre, bir süre, bir süre, bir süre, bir süre, bir süre, bir süre, bir süre, bir süre, bir süre, bir süre, bir süre, bir süre, bir süre, bir süre, bir süre, bir süre, bir süre, bir süre, bir süre, bir süre, bir süre, bir süre, bir süre, bir süre, bir süre, bir süre, bir süre, bir süre, bir süre, bir süre, bir süre, bir süre, bir süre, bir süre, bir süre, bir süre, bir süre, bir süre, bir süre, bir süre, bir süre, bir süre, bir süre, bir süre, bir süre, bir süre, bir süre, bir süre, bir süre, bir süre, bir süre, bir süre

3. 阅读DeepSeek-V3 技术报告(arXiv:2412.19437) 图 5──找出DualPipe 前向工作块内全互连分发的重叠窗口,解释计算调度如何隐藏它──

4. Bölüm hesaplama DualPipe'de 70B 密模型、P=8 流水线阶段, yanı sıra 671B MoE 模型、P=16 阶段 sırasında iki katı parametreler açıklama.

5. Bu nedenle, bu iki tür düzenleme cihazı, iki tür bir düzenleme cihazı olarak kullanılır.

## 关键术语(Key Terms)

| 术语 | 常见说法 | 实际含义 |
|------|----------------|------------------------|
| 流水线气泡（Pipeline Bubble） | “各进程空闲时间” | 流水线阶段等待输入或梯度而浪费的 GPU 周期 |
| 一前向一反向（One Forward One Backward，1F1B） | “默认流水线调度” | 交错执行一次前向和一次反向，是 DualPipe 对比的基线 |
| Zero Bubble | “Sea AI Lab 2023” | 将反向拆为 B（输入梯度）和 W（权重梯度），几乎填满流水线 |
| DualPipe | “DeepSeek-V3 调度” | 双向流水线加计算通信重叠，气泡不随微批次数增长 |
| DualPipeV | “减半” | V 形改进，去掉两倍参数复制，代价是气泡稍大 |
| 工作块（Chunk） | “流水线工作单元” | 一个微批次经过一个流水线阶段的一次前向或反向 |
| 全互连分发（All-to-All Dispatch） | “把词元送给专家” | 将词元路由到指定 MoE 专家的跨节点通信 |
| 全互连合并（All-to-All Combine） | “取回专家输出” | MLP 后收集专家输出的跨节点通信 |
| 专家并行（Expert Parallelism，EP） | “专家分布在各 GPU” | 将 MoE 专家分片到各进程，让不同 GPU 保存不同专家 |
| 流水线并行（Pipeline Parallelism，PP） | “层分布在各 GPU” | 将模型层分片到各进程，是 DualPipe 调度的维度 |
| 气泡比例（Bubble Fraction） | “浪费的 GPU 时间” | (bubble_time / total_time)，DualPipe 将其推向零 |

## 延伸阅读(Daha Fazla Okumak)

- [DeepSeek-AI：DeepSeek-V3 技术报告（arXiv:2412.19437），第 3.3.2 节和图 5](https://arxiv.org/abs/2412.19437)DualPipe'nin temel referansı:
- [DeepSeek：DualPipe GitHub 仓库](https://github.com/deepseek-ai/DualPipe): Open Source Reference Implementation, DualPipeV (Yarı kesinti) Modu içerir
- [Qi 等人：零气泡流水线并行（arXiv:2401.10241，Sea AI Lab 2023）](https://arxiv.org/abs/2401.10241)Önceki: Zero Bubble
- [Sea AI Lab：去掉 Dual 后，DualPipe 可以更好](https://sail.sea.com/blog/articles/63): promote DeepSeek 关闭 EP 模式设计的 DualPipeV 分析──
- [Narayanan 等人：PipeDream / 1F1B（arXiv:1806.03377，2018–2021）](https://arxiv.org/abs/1806.03377)DualPipe karşılaştırması 1F1B 调度
- [Huang 等人：GPipe（arXiv:1811.06965，2018）](https://arxiv.org/abs/1811.06965)İlk su akışı:
