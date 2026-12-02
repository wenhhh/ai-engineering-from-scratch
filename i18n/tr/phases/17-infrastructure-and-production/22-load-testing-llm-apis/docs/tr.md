# LLM API 负载测试:为什么 k6 和 Locust 会误导你(Koru Testing LLM API  Neden k6 ve Locust yalan)

> 傳統負載測試工具并非為流式响應、可變輸出長度、词元級指标或 GPU 和設計的──大部分團隊會遇到兩陷──GIL 陷:Locust'ın 词元級測量在 Python GIL 下執行分詞,高并发時與要求生成爭議;分詞积压抬高的報告的词元间延迟,瓶其实是客户端,不是服务端──提示词单一化陷:循环使用相同提示词,只测试词元分布中的一个点;真流量长度和LL匹配情况不同──MPerf 用`--mean-input-tokens`+ `--stddev-input-tokens`解決 this problem──2026 yıl 工具选择如下:LLM 专用工具 GenAI-Perf、LLMPerf、LLM-Locust、guidellm 适合准确测量词元级指标;**k6 v2026.1.0**+ **k6 Operator 1.0 GA（2025 年 9 月）**支持流式响应,通过 TestRun/PrivateLoadZone CRD 实现 Kubernetes 原生分布式测试,最适合CI/CD 门禁;Vegeta 是 Go 实现恒定速率和测试工具;Locust 2.43.3 只有搭配 LLM-Locust 扩展才适合流式测试――负载模式包括稳态、爬升、尖峰(测试自动扩缩) 和浸泡检测(内存泄漏)

**Type:** Build
**Languages:** Python, TypeScript（标准库，简化的真实提示词生成器与延迟采集器）
**Prerequisites:** 阶段 17 · 08（推理指标），阶段 17 · 03（GPU 自动扩缩）
**Time:** ~75 分钟

## 学习目标(Eğitim hedefleri)

- 解释两种让通用负载工具误报 LLM API 性能的反模式:GIL 陷和提示词单一化陷──
- 按目标选择工具:LLMPerf için基准运行,k6 加流式扩展 için CI 门禁,guidellm için büyük ölçekli sente test,GenAI-Perf için NVIDIA için 参考测试。
- Dört yüklem modüsünü tasarladı: sabit durum, tırmanış, zirve, şişme ve kendi başarısızlık modellerini belirledi.
- Kullanılan metin sayısının ortalama değeri standart farkı ile, sabit uzunluk yerine, yapılandırılır.

## 问题(Problem)

Bu nedenle, bu programın tüm kullanıcıları için bir çözüm olarak kullanılması gerekir.

İlk olarak, k6 500 aynı tip kelimeyi gönderdi, istek birleşimi ve öncesinde bir arşiv, 500 ısıtılan çözümü işlettiğini görmenizi sağladı, aslında sadece birisini işletti.

LLM 负载测试 bağımsız bir mühendislik uygulamasıdır.

## 概念(Konsep)

### GIL Tuzakı, Locust

Locust Python kullanıyor, müşteri GIL 下分词──高并发时,分词器排在请求生成后──报告的词元间延迟包含客户端分词积压──你以为服务端慢,实际上慢的是测试框架──

修复方式: LLM-Locust kullanmak 扩展将分词移至独立进程, veya k6 gibi bir编译型语言测试框架 kullanmak, veya tokenizers.rs'ın LLMPerf kullanmak

### 提示词单一化陷(Hızlı-birliği tuzağı)

Tüm bilinen yükleme test araçları bir ipucu sözcüğü ayarlamalarına izin verir. 10.000 kez yapılan test döngüsünde, her gönderme tamamen aynı ipucu sözcüğü görüyor.

修复方式: 提示词分布抽样──LLMPerf 使用 `--mean-input-tokens 500 --stddev-input-tokens 150`, uzunluğu ve içeriği her türlü çeşitliliğe sahip olmalarını sağlar.

### 四种负载模式 (Dört yük örneği)

1. **稳态（steady-state）**: Hızlı RPS 运行 30~60 分钟,基准 performans çöküşü tespit edilmiştir.
2. **爬升（ramp）**15 dakika içinde RPS'nin 0'dan hedefe yükselmesi, kapasitelerin dönüş noktasını ve sıcaklık değişikliğini tespit etmesi.
3. **尖峰（spike）**: birden RPS'i 310 katına yükseltecek, 2 dakika sonra geri dönecek, otomatik olarak genişletilmiş, gecikmiş, sıralar 和 寒启动影响¬
4. **浸泡（soak）**Sistemi: 4  8 saat, kayda sızıntılar, bağlantı çekim makinesi ve gözlem sistemi

### 2026 yıl araç seçimi (Yönetim Kurulu)

**LLMPerf**(Anyscale): Python kullanır, ancak Rust tarafından 支──支持提示词均值与标准差、流式响应,性能测试的最佳默认选择──

**NVIDIA GenAI-Perf**:NVIDIA 参考工具, Triton 客户端, 标标覆盖全面――注意其 ITL TTFT içermez, LLMPerf'in ise içerir―― iki araç aynı sunucu raporları için farklı TPOT¬lar oluşturur――

**LLM-Locust**(TrueFoundry):修复 GIL 陷的 Locust 扩展,提供熟悉的 Locust DSL 和流式指标──

**guidellm**: Büyük çapta yapılan temel testlere yöneliktir.

**k6 v2026.1.0**+ **k6 Operator 1.0 GA（2025 年 9 月）**- ...
- k6 本身使用 Go,编译执行,没有GIL,并增加流式感知标标――
- k6 Operator 使用 TestRun / PrivateLoadZone CRD,提供 Kubernetes 原生分布式测试──
- En uygun CI/CD 门禁和 SLA 测试──

**Vegeta**Bu nedenle, bu testlerin en iyi şekilde yapılması için, bu testlerin en iyi şekilde yapılması gerekir.

**原版 Locust 2.43.3**LLM için GIL tuzağı vardır, ancak LLM-Locust ile birlikte kullanılabilir  genişletilmiş kullanım

### CI 中的SLA 门禁(CI'deki SLA kapısı)

6'da bir iş var:

- Her grup temel RPS 运行 3050 次代。
- 门禁:P50/P95 TTFT、5xx <5%、TPOT 低于值──
- 违规时让构建失败──

### Gerçek提示词分布 (realist hızlı dağıtım)

Eğer gerçek bir akış örneği varsa, onu oluşturma dağılımına göre; yoksa açık dağılım kullanın, örneğin Chatting ile ShareGPT 提示词、代码用 HumanEval──, ortalama değer ve standart farkı LLMPerf──

### 应记住的数字(Hatırlamalısın numaralar)

- k6 Operator 1.0 GA:2025 年 9 月。
- k6 v2026.1.0: support流式感知指标──
- 典型 LLMPerf 运行:并发 X 下执行 1001000 个请求──
- 典型 CI 门禁:每个 PR 运行 3050 次代。
- Dört çeşit: sabit durum, tırmanış, zirve, üşümüşlük.

```figure
load-pattern-waves
```

## 动手使用(Yap)

`code/main.py`模拟使用真实提示词分布的负载测试,测量有效 TPOT,并展示单一提示词陷──

## 交付成果(Gemiş Yap)

本课产 出 `outputs/skill-load-test-plan.md`◊ İş yükü ve SLA  Seçim Aracı'na göre, dört yük modüsü tasarlandı.

## 练习(Eğitimler)

1. 运行  İşlem`code/main.py`❖ Tek dağılım ile gerçek dağılım karşılaştırıldığında fark nerede?
2. 编写用于 CI 门禁的 k6 脚本:100 并发下 TTFT P95 <800ms,运行 5 分钟──
3. 浸泡测试 gösterir内存 her saatte 50 MB büyüyor. Üç neden ve bunları ayırt etmek için gerekli gözlem araçlarını listede yer almaktadır.
4. 10 RPS'den 100 RPS'e kadar yükseldi. Eğer Karpenter + vLLM üretim-buçuk aşaması yerleştirilmişse, 17 · 03 + 18 aşaması, beklenen iyileşme süresi ne kadar?
5. Aynı sunucu üzerinde,GenAI-Perf  rapor TPOT=6ms,LLMPerf  rapor TPOT=11ms;; açıklama nedenleri;;

## 关键术语(Key Terms)

| 术语 | 常见说法 | 实际含义 |
|------|----------------|------------------------|
| LLMPerf | “LLM 测试框架” | Anyscale 基准工具，支持流式响应 |
| GenAI-Perf | “NVIDIA 工具” | NVIDIA 参考测试框架 |
| LLM-Locust | “LLM 版 Locust” | 修复 GIL 陷阱的 Locust 扩展 |
| guidellm | “合成基准” | 大规模合成测试工具 |
| k6 Operator | “K8s k6” | 基于 CRD 的分布式 k6 |
| GIL 陷阱（GIL trap） | “Python 客户端开销” | 分词积压抬高报告延迟 |
| 提示词单一化陷阱（Prompt-uniformity trap） | “单提示词假象” | 相同提示词循环命中缓存，抬高吞吐量 |
| 稳态（Steady-state） | “恒定负载” | 保持固定 RPS，运行 N 分钟 |
| 爬升（Ramp） | “线性增加” | 在指定时间内从 0 增加到目标 |
| 尖峰（Spike） | “突发测试” | 突然增加数倍，然后恢复 |
| 浸泡（Soak） | “长时间测试” | 运行数小时以检测泄漏 |

## 延伸阅读(Daha Fazla Okumak)

- [TianPan：LLM 应用负载测试](https://tianpan.co/blog/2026-03-19-load-testing-llm-applications)
- [PremAI：2026 年 LLM 负载测试](https://blog.premai.io/load-testing-llms-tools-metrics-realistic-traffic-simulation-2026/)
- [NVIDIA NIM：LLM 推理基准测试简介](https://docs.nvidia.com/nim/large-language-models/1.0.0/benchmarking.html)
- [TrueFoundry：LLM-Locust](https://www.truefoundry.com/blog/llm-locust-a-tool-for-benchmarking-llm-performance)
- [LLMPerf 仓库](https://github.com/ray-project/llmperf)
- [k6 Operator 仓库](https://github.com/grafana/k6-operator)
