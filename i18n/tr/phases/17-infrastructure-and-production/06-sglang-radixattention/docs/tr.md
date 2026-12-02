# Ön缓存服务(Prefix-Cache Serving):RadixAttention 与 KV 复用

> KV 缓存'yı bir temel sayı ağacında depolamak için kullanılan ilk tekrar kullanılabilir kaynak olarak düzenleme biçimi de değişmiştir:缓存感知调度器 vLLM'nin ön ön hizmetini kullanmaz, ilk gelen, ilk hizmetlenen,FCFS), öncelikli olarak paylaşım ön ön ön ön ön ön ön ön ön ön ön ön ön ön ön ön ön ön ön ön ön ön ön ön ön ön ön ön ön ön ön ön ön ön ön ön ön ön ön ön ön ön ön ön ön ön ön ön ön ön ön ön ön ön ön ön ön ön ön ön ön ön ön ön ön ön ön ön ön ön ön ön ön ön ön ön ön ön ön ön ön ön ön ön ön ön ön ön ön ön ön ön ön ön ön ön ön ön ön ön ön ön ön ön ön ön ön ön ön ön ön ön ön ön ön ön ön ön ön ön ön ön ön ön ön ön ön ön ön ön ön ön ön ön ön ön ön ön ön ön ön ön ön ön ön ön ön ön ön ön ön ön ön ön ön ön ön ön ön ön ön ön ön ön ön ön ön ön ön ön ön ön ön ön ön ön ön ön ön ön ön ön ön ön ön ön ön ön ön ön ön ön ön ön ön ön ön ön ön ön ön ön ön ön ön ön ön ön ön ön ön ön ön ön ön ön ön ön ön ön ön ön ön ön ön ön ön ön ön ön ön ön ön ön ön ön ön ön ön ön ön ön ön ön ön ön ön ön ön ön ön ön ön ön ön ön ön ön ön ön ön ön ön ön ön ön ön ön ön ön ön ön ön ön ön ön ön ön ön ön ön ön ön ön ön ön ön ön ön ön ön ön ön ön ön ön ön ön ön ön ön ön ön ön ön ön ön ön ön ön ön ön ön ön ön ön ön ön ön ön ön ön ön ön ön ön ön ön ön ön ön ön ön ön ön ön ön ön ön ön ön ön ön ön ön ön ön ön ön ön ön ön ön ön ön ön ön ön ön ön ön ön ön ön ön ön ön ön ön ön ön ön ön ön ön ön ön ön ön ön ön ön ön ön ön ön ön ön ön ön ön ön ön ön ön ön ön ön ön ön ön ön ön ön ön ön ön ön ön ön ön ön ön ön ön ön ön ön ön ön ön ön ön ön ön ön ön ön ön ön ön ön ön ön ön ön ön ön ön ön ön ön ön ön ön ön

**Type:** Learn
**Languages:** Python, TypeScript (标准库，简化基数树缓存与缓存感知调度器)
**Prerequisites:** 阶段 17 · 04（服务引擎内部机制，Serving Engine Internals）、阶段 14（智能体式 RAG，Agentic RAG）
**Time:** ~75 分钟

## 学习目标(Eğitim hedefleri)

- 図書 図書 図書 図書 図書 図書 図書 図書 図書 図書 図書 図書 図書 図書 図書 図書 図書 図書 図書 図書 図書 図書 図書 図書 図書 図書 図書 図書 図書 図書 図書 図書 図書 図書 図書 図書 図書 図書 図書 図書 図書 図書 図書 図書 図書 図書 図書 図書 図書 図書 図書 図書 図書 図書 図書 図書 図書 図書 図書 図書 図書 図書 図書 図書 図書 図書 図書 図書 図書 図書 図書 図書 図書 図書 図書 図書 図書 図書 図書 図書 図書 図書 図書 図書 図書 図書 図書 図書 図書 図書 図書 図書 図書 図書 図書 図書 図書 図書 図書 図書 図書 図書 図書 図書 図書 図書 図書 図書 図書 図書 図書 図書 図書 図書
- 解释缓存感知调度 (Cache-aware scheduling),以及为什么FCFS 不适合前密集流量──
-  Kaşınma ve kalınlık oranı ve uzunluk dağılımına göre, hesaplama çalışma yükünün öngörülen hızlanma oranı──
- 6.4 倍 收益落地未落空的提示词排序规范──

## 问题背景 (Problem)

经典服务将每个请求的提示词当作不透明内容──即使5000 RAG 请求都以同样2000 词元系统提示词和检查前导内容开头,vLLM 仍将这2,000 词元前预填充5000次──GPU 反复做同样工作──

关键观察是:智能体和RAG 工作负载的提示词几乎总是有长共享前──系统提示词、工具模式、少样本示例、检索头、对话历史都会跨请求重复──若将该前的KV 缓存存存一次后复用,就无需再预填──

RadixAttention 正如如此──词元基数树索引, her nodut kökten bu node yoluna kadar KV 块leri vardır──新请求遍历树,词元匹配的节点就就复用其 KV 块──预填成本变为与新增后成正比,而不是与完整提示词成正比──

难点在调度── eğer iki istek ortak olursa 2.000 词元前, üçüncü ise sadece 200 词元, sen birlikte ikiyi işlemek istersin,让长前留在HBM──FCFS 只是看谁先来,可能在下一个长前请求到来之前就淘汰热门分支──

## 核心概念(Köncept)

### 基数树作为 KV 索引(KV indeksi olarak kök ağacı)

基数树也称压缩字典树(Compact trie), deposu sözcüğü序列── her bir noktadan sözcüğün bir bölümü vardır.

```
根节点
 |- "你是一位乐于助人的助手……"      （2,000 词元，124 个 KV 块）
      |- "上下文：<doc A>……"        （500 词元，31 块）
           |- "问题：Alice……"       （80 词元，5 块）
           |- "问题：Bob……"         （95 词元，6 块）
      |- "上下文：<doc B>……"        （520 词元，33 块）
```

Yeni istek içerir sistem önerisi kelimesi、上下文:<doc A>和问题:Carol──调度器遍历树:系统前匹配,复用124块;doc-A 分支匹配,复用31块; sadece为问题:Carol新分配4块──预填充只需处理4块新词元,而没有树时需要160块,预填充开销约节省40倍──

### 缓存感知调度(Kase bilincili programlama)

Eğer kaydı tekrar tekrar değiştirmek için kullanılırsa, bir de bir kez kullanmak anlamsızdır.

1. **深度优先派发（Depth-first dispatch）**: Bir istek sırasında, öncelikli seçim, mevcut çalışmalar topluluğuyla aynı bölümdeki isteklerde bulunur, böylece sıcak bölümler kalır.
2. **分支级 LRU，而非块级 LRU（LRU at branch level, not block level）**Bu da, bir parça yerine kullanımı süresi en kısa yapraklardan başlayarak, kayıp şeklini temel sayı ağaçlarına uyumlu hale getirir.

FCFS 违反两者──共享2000 词元的请求排在仅共享50 词元的请求后,接受后者,2,000 词元分支被淘汰──

### 应记住的基准数值 (bunu akılda tutmanız gereken değerli değerler)

- Llama 3.1 8B、H100、ShareGPT 1K 提示词:SGLang 约16,200 tok/s,vLLM 约12,500,领先约29%──
- Ön密集 RAG:相同系统提示词和文档、不同问题,SGLang en fazla 6.4 倍に ulaşmaktadır
- 语音克隆工作负载: 前缓存命中中率 86.4%──
- SGLang 客户生产命中率 ise %50-99'dur,
- 2026 yılında 400.000+ blok GPU'ya dağıtıldı.

### 顺序陷(Sunuç alındı)

6.4 倍依赖一致的提示词模板顺序――如果客户端部分请求使用 `[system, tools, context, history, question]`, diğer istekler kullanmak `[system, context, tools, history, question]`, ağaçlarda paylaşım yapılması mümkün değil.

工程师能控制的是:提示词模板就是缓存键──固定顺序,把系统提示词、工具、模式等不变内容放最前,然后放检索上下文,用户问题最后──不要把动态内容穿插到前中──

Araştırmalarda gerçek örnek: Bir kez hareketli içerik kaydedilebilir bir değişimden geçince, bir görev için kaydedilebilir bir kaydedilme oranı %7'ten %74'e yükseltilsin.

### RadixAttention'ın üstünlükleri ve sınırları

Yararlı bir sahne:
- RAG: Aynı inceleme öncü içeriği, farklı sorunlar.
- 智能体: Aynı araç modusu, farklı sorular..
- 带长系统提示词的聊天──
- Ön导内容重复的语音和视觉工作负载──

无优势、吞吐量 VLLM 水平's منظر'a geri dönmek:
- 提示词的独特单次生成,如代码补全、无系统提示词的开放聊天──
- Her dileğin önündeki benzersiz içerikli hareketli ipuçları vardır.

### Neden bu bir düzenleyici sorunu, sadece bir çekirdek sorunu değil?

KV 复用可实现为内核技巧──SGLang'ın görüşü şudur: Sadece düzenleyici sıcaklık bölümü kalmak için, tekrar kullanmak sadece yararlıdır──sadece  复用策略混合负荷下缓存动化──基数树索引的调度器,才将内核技巧变成29% 的生产优势──

### VLLM ile ilişki

两者并非严格对立──2026年,vLLM 增加前缓存(`--enable-prefix-caching`) ve缓存感知路由器,即 Rust 实现的 vLLM Router。差距缩小而未完全消失:SGLang 整个技术以基数树为先,vLLM 则是后加──在前复用主导工作负载中,SGLang 仍然默认选择;没有明显前模式的通用服务中,vLLM 仍相当或更好──

```figure
roofline
```

## 实际应用(Use It)

`code/main.py`实现简化基数树 KV 缓存与两种调度策略:FCFS 和缓存感知──; 报告前缓存命中率及吞吐量差,再运行顺序打乱的负载,展示6.4倍优势如何崩──;

[Inside an LLM Serving GPU](https://aiengineeringfromscratch.com/inside-an-llm-serving-gpu?workload=shared&shared=4096)交互例, gerçek L4 运行中的基数缓存的示范――四分组各自拥有4,096 词的系统提示词――每个组的第一请求会计算其提示词;当该提示词仍然留在缓存中时,同组后续请求只需计算128 词的问题――关闭基数缓存后,中位首词的延迟会从479 ms 跃升至 14,706 ms――

## 交付成果(Gemiş Yap)

本课产 出 `outputs/skill-radix-scheduler-advisor.md` İş yükü açıklamasına göre, şu cümleden: 提示词模板形态、检索模式、并发租户数, 提示词排序方案, SGLang'ın kabul edilmesinin yanı sıra sonuçlar.

## 练习(Eğitimler)

1. 运行  İşlem`code/main.py`◊ Aynı yük üzerinde FCFS ile kassa algılama karşılaştırıldığında, fark ön doldurma tasarrufu ̊ çözme tasarrufu ̊ veya sıra gecikmesi?
2. 修改负载,随机打乱提示词中 `[system, tools, context]`Ne zaman değişecek? Neden?
3. 计算 Llama 3.1 8B 2000 词元系统提示词作为基数树一个分支持长期存在的HBM 成本,与不复用前的16 序列批次比较──
4. 阅读 SGLang RadixAttention 论文,用三句话解释前密集负载下,树状 LRU 淘汰为何优于块状 LRU。
5. Müşteri raporunda, yaşam beklentisi oranı sadece %8'dir.

## 关键术语(Key Terms)

| 术语 | 常见说法 | 实际含义 |
|------|----------------|------------------------|
| RadixAttention | “SGLang 那个机制” | 用基数树索引 KV 缓存，共享前缀复用块 |
| 基数树（Radix tree） | “压缩字典树” | 每节点拥有词元范围及其 KV 块的树 |
| 缓存感知调度器（Cache-aware scheduler） | “热门分支优先” | 优先处理共享驻留分支的请求 |
| 前缀缓存命中率（Prefix-cache hit rate） | “提示词有多少免费” | 由复用 KV 块提供的提示词词元比例 |
| 先来先服务（FCFS） | “先到先服务” | 会破坏前缀局部性的默认调度 |
| 分支级 LRU（Branch-level LRU） | “淘汰叶子” | 与基数树形状匹配的淘汰策略 |
| 提示词模板顺序（Prompt template ordering） | “缓存键” | 提示词组成部分的顺序决定树能共享什么 |
| 系统提示词固定驻留（System prompt pinning） | “驻留前缀” | 固定不变系统部分，避免反复淘汰抖动 |

## 延伸阅读(Daha Fazla Okumak)

- [SGLang GitHub 仓库](https://github.com/sgl-project/sglang): Source code & documentation:
- [SGLang 文档](https://sgl-project.github.io/)Radiks Dikkat ile düzenleme detayları
- [SGLang 论文：高效编程大语言模型（arXiv:2312.07104）](https://arxiv.org/abs/2312.07104): tasarım referansı
- [LMSYS 博客：带 RadixAttention 的 SGLang](https://www.lmsys.org/blog/2024-01-17-sglang/):基准数值与调度依据──
- [vLLM：前缀缓存](https://docs.vllm.ai/en/latest/features/automatic_prefix_caching/):vLLM  kendini de bir kök sayı ağacının gerçekleşmesi, karşılaştırmak için
