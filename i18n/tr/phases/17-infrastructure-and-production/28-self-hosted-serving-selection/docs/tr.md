# 自托管服务选型:让引擎匹配硬件与规模(Öz-Hosted Serving Selection  Hardware ve ölçekle eşleşen motor)

> Motor seçimi, bir dizi diziyi değil, bir diziyi belirler.**llama.cpp**CPU'da en hızlı, en geniş, tamamen kontrol edilebilir olan ve en geniş bir sistemle desteklenen bir sistem.**Ollama**适合开发笔记本,一条命令即可安装;由于 Go + CGo + HTTP 序列化, llama.cpp 慢约1530%,类似生产的负载下吞吐量相差 3 倍──**TGI 于 2025 年 12 月 11 日进入维护模式**, sonrasında sadece eksikliği düzeltti; orijinal throughput vLLM'den %10 oranında yavaşladı, ancak tarih boyunca gözlemleyicilik ve HF ortamı entegrasyonunun öncü olduğu için, sürdürülme durumu, yeni projelerin riskli uzun vadeli seçimi, yeni projelerin öntanımlı olarak SGLang veya vLLM daha iyi bir şekilde oluşturdu.**vLLM**Yöntem: 04.12.2021 (Yöntem: 04.12.2026) + PyTorch 2.10  RTX Blackwell SM120 和 H200 优化──**SGLang**专长是多轮智能体与大量前复用,生产使用超过400,000块 GPU,用户包括 xAI、LinkedIn、Cursor、Oracle、GCP、Azure、AWS。硬件约束:CPU 优先 → llama.cpp;AMD 或非 NVIDIA → vLLM 是支持最完善的路径,TRT-LLM 仅限 NVIDIA。2026年流水线模式为开发 Ollama,预发布 llama.cpp,生产用 vLLM 或 SGLang。引擎接受不同权重格式:llama.cpp

**Type:** Learn
**Languages:** Python, TypeScript（标准库，引擎决策树遍历器）
**Prerequisites:** 阶段 17 中所有涉及引擎的课程（04、06、07、09、18）
**Time:** ~45 分钟

## 学习目标(Eğitim hedefleri)

- 根据硬件(CPU、AMD、NVIDIA Hopper、Blackwell) 、规模(1、100、10,000用户) 和工作负载(通用聊天、智能体、长上下文) 选择引擎──
- 指出 2026 yıl TGI'nin维护模式状态,始于2025年12月11日,并解释为什么新项目应倾向于vLLM或SGLang──
- 描述开发、预发布、生产流水线,包括阶段之间 GGUF to safetensors 形式转换的位置──
- CPP priority 指向 llama.cpp,而AMD排除 TRT-LLM──

## 问题(Problem)

团队启动新自托管LLM 项目──一位工程师推 Ollama,另一位推 vLLM,第三位问TGI 不是开箱即用吗?──三者在不同场景下都对,但没有一个适合全部情况──

2026 yılının bir olayı, yani TGI'nin 12 Aralık'ta 11 gün içinde bir koruma modüsüne girdiği yeni projelerin belirlenmiş seçeneğini değiştirdi.

## 概念(Konsep)

### 5 motorlu motorlar

| 引擎 | 最适合 | 说明 |
|--------|----------|-------|
| **llama.cpp** | CPU、边缘、最少依赖、最广模型支持 | CPU 上最快，完全控制 |
| **Ollama** | 开发笔记本、单用户、一条命令安装 | 比 llama.cpp 慢 15–30%，生产吞吐量相差 3 倍 |
| **TGI** | HF 生态、受监管行业 | **2025 年 12 月 11 日进入维护模式** |
| **vLLM** | 通用生产、100 以上用户 | 广泛适用的生产默认项；v0.15.1 于 2026 年 2 月发布 |
| **SGLang** | 多轮智能体、大量前缀复用 | 生产使用超过 400,000 块 GPU |

### Önceki durumlar (hardware-first decision)

**CPU 优先**→ llama.cpp。Ollama da kullanılabilir, ama daha yavaş── diğer motorlar CPU'da hiç rekabet gücü yok──

**AMD GPU**→ vLLM is support the most perfect pathways, support AMD ROCm──SGLang ayrıca kullanılabilir──TRT-LLM 限定 NVIDIA, therefore excluded──

**NVIDIA Hopper（H100 / H200）**→ vLLM、SGLang veya TRT-LLM──三者都处于第一梯队──

**NVIDIA Blackwell（B200 / GB200）**→ TRT-LLM 吞吐量领先(阶段 17 · 07),vLLM 和 SGLang 紧随其后。

**Apple Silicon（M 系列）**→ llama.cpp(Metal) ・ Ollama için封装 edildi。

### Yeniden ölçekli kararlar (İkinci ölçekli kararlar)

**1 名用户或本地开发**→ Ollama。一条命令,几秒内生成首词元。

**10–100 名用户或小团队**→ 单 GPU vLLM。

**100–10k 名用户或生产环境**→ vLLM üretim aşaması ((阶段 17 · 18) veya SGLang。

**10k 以上用户或企业环境**→ vLLM üretim-buğdayı + 分离式服务(阶段 17 · 17) + LMCache(阶段 17 · 18)。

### (Yük)

**通用聊天或问答**→ vLLM 作为广泛适用默认项胜出──

**多轮智能体，包括工具、规划、记忆**→ SGLang'ın RadixAttention(阶段 17 · 06)占优──

**大量前缀复用的 RAG**→ SGLang。

**代码生成**→ vLLM 足够好,SGLang 在缓存方面略优──

**长上下文（128K+）**→ vLLM 加分块预填充,或 SGLang 加分层 KV。

### TGI 维护模式陷(TGI bakım tuzağı)

Hugging Face TGI 2025 yılında, maintenance moduna girdi ve ardından sadece eksiklikleri düzeltti.

2026 yılının yeni projeleri TGI'yi tercih etmemektedir.

### 流水线模式(Bütün boru hattı örneği)

开发(Ollama)→ 预发布(llama.cpp)→ 生产(vLLM)。 her motor farklı权重格式:llama.cpp

### Ollama'nın dikkatleri(Ollama uyarısı)

Ollama  çok gelişmeye uygun, ama paylaşım üretimine uygun değil: Git HTTP 序列化增加开销,并发管理比 vLLM 简单,OpenTelemetry 支持也落后──应在它擅长的单用户、一条命令场景使用它,共享服务则转换到 vLLM──

### 自托管与托管是另一个决策(Özle konutlanan vs. yönetilen ayrı bir karardır)

阶段 17 · 01(托管超大规模云) 和 · 02(推理平台)介绍托管。本课假设你已经决定自托管──理由包括数据留留、自定义微调、规模化后的总拥有成本,以及托管服务没有需要领域模型──

### 应记住的数字(Hatırlamalısın numaralar)

- TGI 维护模式:2025 年 12 月 11 日。
- VLLM v0.15.1:2026 年 2 月,PyTorch 2.10, Blackwell SM120 ̆ destekle
- SGLang 生产规模: 400.000 块 GPU'dan fazla
- Ollama ile llama.cpp'in toplama oranı: yavaş 1530%, üretim yükü altında 3 倍相差──

```figure
data-parallel
```

## 动手使用(Yap)

`code/main.py`Yapılan kararlar: Hardware ̊ SIZE ve çalışma yükü, seçim motorları ̊ açıklama nedenleri ̊

## 交付成果(Gemiş Yap)

本课产 出 `outputs/skill-engine-picker.md`                                                                                                                                                                                                                                                              

## 练习(Eğitimler)

1. Hardware'ın, boyutunun, iş yükünün kullanın.`code/main.py`◊ Dışarı çıkış doğru mu?
2. Altyapı 12 blok H100 ve 8 blok AMD MI300X, hangi motor seçmeli? Neden TRT-LLM seçemezsiniz?
3. 团队因为我们熟悉它而想在2026年使用TGI──论证迁移的理由──
4. Ollama'dan vLLM'ye taşınma süreci, ölçüm, yapılandırma ve gözlemsellik arasında ne değişiklikler oldu?
5. RAG  ürünlerinin P99 ön uzunluğu 8K,跨租户复用率高──选择引擎,并与阶段 17 · 11 和 18 组合──

## 关键术语(Key Terms)

| 术语 | 常见说法 | 实际含义 |
|------|----------------|------------------------|
| llama.cpp | “CPU 上的那个” | 模型支持最广，CPU 上最快 |
| Ollama | “笔记本上的那个” | 一条命令安装，开发级吞吐量 |
| TGI | “HF 的服务引擎” | 自 2025 年 12 月起进入维护模式 |
| vLLM | “默认项” | 2026 年广泛适用的生产基准 |
| SGLang | “智能体专用的那个” | 大量前缀复用、RadixAttention |
| TRT-LLM | “限定 NVIDIA” | Blackwell 吞吐量领先，仅支持 NVIDIA |
| GGUF | “llama.cpp 格式” | 打包的 K-quant 变体 |
| Production-stack | “vLLM K8s” | 阶段 17 · 18 的参考部署 |
| 流水线模式（Pipeline pattern） | “开发→预发布→生产” | Ollama → llama.cpp → vLLM，各引擎权重格式不同 |

## 延伸阅读(Daha Fazla Okumak)

- [AI Made Tools：2026 年 vLLM、Ollama、llama.cpp、TGI 对比](https://www.aimadetools.com/blog/vllm-vs-ollama-vs-llamacpp-vs-tgi/)
- [Morph：2026 年 llama.cpp 与 Ollama 对比](https://www.morphllm.com/comparisons/llama-cpp-vs-ollama)
- [n1n.ai：LLM 推理引擎全面对比](https://explore.n1n.ai/blog/llm-inference-engine-comparison-vllm-tgi-tensorrt-sglang-2026-03-13)
- [PremAI：2026 年十大 vLLM 替代方案](https://blog.premai.io/10-best-vllm-alternatives-for-llm-inference-in-production-2026/)
- [TGI 维护公告](https://github.com/huggingface/text-generation-inference): Yayın açıklaması
- [vLLM v0.15.1 发布说明](https://github.com/vllm-project/vllm/releases)
