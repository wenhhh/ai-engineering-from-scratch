# 生产智能体运行时:快速实例化与类型化工作流(Production Agent Runtimes  Hızlı Kural ve Tiplenen Çalışma Akışları)

> 生产智能体运行时优化原型框架忽略问题:实例化成本、类型化工作流接口和可直接提供服务的后端──2026 yılının iki seçeneği:Agno(Python) mikro saniyelik seviyede akıllı体实例化和无状态的追求 FastAPI 后端;Mastra  Vercel AI SDK'ya dayalı 提供智能体、工具、工作流、统一模型路由和组合存储──

**Type:** Learn
**Languages:** Python, TypeScript
**Prerequisites:** 第 14 阶段 · 01（智能体循环），第 14 阶段 · 13（LangGraph）
**Time:** 约 45 分钟

## 学习目标(Eğitim hedefleri)

- 识别 Agno'nun performans hedefleri ve uygulanabilir ortamı
- 列出 Mastra'nın üç temel bileşenleri:智能体 (Agentler) 、工具 (Yöntemler) 、工作流 (iş akışları) ),以及支持的服务器适配器──
- 解释为什么Agno 推在生产中采用按会话组织的无状态 快API 后端──
- 根据技术选择 Agno 或 Mastra:以 Python为主,还是以 TypeScript为主.

## 问题(Problem)

LangGraph、AutoGen、CrewAI daha ağır bir çerçeveye bağlıdır. Bu çerçeve kendi çalışmasında, bir hızlı akıllı vücut döngüsünün bir takımının Agno (Python) veya Mastra (TypeScript)  seçmesini ister.

## 概念(Konsep)

### Agno(Agno)

- Python 运行时,前身为 Phi-data──
- Çizgi ya da karmaşık bir model yok, sadece saf Python.
- Dosya verilmiş performans hedefi: akıllı vücut örneklemesi yaklaşık 2 mikrosekundu, her akıllı vücut yaklaşık 3.75 KiB 内存, yaklaşık 23 model sağlayıcısını destekledi.
- 生产路径: according meeting talk organized's stateless FastAPI 后端── her istek yeni bir akıllı vücut başlatılır; meeting status is stored in the database──
- Çeviri: Çeviri: Çeviri: Çeviri: Çeviri: Çeviri: Çeviri: Çeviri: Çeviri: Çeviri: Çeviri: Çeviri: Çeviri: Çeviri: Çeviri: Çeviri: Çeviri: Çeviri: Çeviri: Çeviri: Çeviri: Çeviri: Çeviri: Çeviri: Çeviri: Çeviri: Çeviri: Çeviri: Çeviri: Çeviri: Çeviri: Çeviri: Çeviri: Çeviri: Çeviri: Çeviri: Çeviri: Çeviri: Çeviri: Çeviri: Çeviri: Çeviri: Çeviri: Çeviri: Çeviri: Çeviri: Çeviri: Çeviri: Çeviri: Çeviri: Çeviri: Çeviri: Çeviri: Çeviri: Çeviri: Çeviri: Çeviri: Çeviri: Çeviri: Çeviri: Çeviri: Çeviri: Çeviri: Çeviri: Çeviri: Çeviri: Çeviri: Çeviri: Çeviri: Çeviri: Çeviri: Çeviri: Çeviri: Çeviri: Çeviri: Çeviri: Çeviri: Çeviri: Çeviri: Çeviri: Çeviri: Çeviri: Çeviri: Çeviri: Çeviri: Çeviri: Çeviri: Çeviri: Çeviri: Çeviri: Çeviri: Çeviri: Çeviri: Çeviri: Çeviri: Çeviri: Çeviri: Çeviri: Çeviri: Çeviri: Çeviri: Ç Ç Ç Ç Ç Ç Ç Ç Ç Çeviri: Ç Ç Ç Ç Ç Ç Ç Ç Ç Ç Ç Ç Ç Ç Ç Ç Ç Ç Ç Ç Ç Ç Ç Ç Ç Ç Ç Ç Ç Ç Ç Ç Ç Ç Ç Ç Ç Ç Ç Ç Ç Ç Ç Ç Ç Ç Ç Ç Ç Ç Ç Ç Ç Ç Ç Ç Ç Ç Ç Ç Ç Ç Ç Ç Ç Ç Ç Ç Ç Ç Ç Ç Ç Ç Ç Ç Ç Ç Ç Ç Ç Ç Ç Ç Ç Ç Ç Ç Ç Ç Ç Ç Ç

Her saniye binlerce kısa yaşam döngüsü akıllı varken, bu hız hedefleri önemli değildir, örneğin sohbet istekleri bir araya gelmesi veya akışını değerlendirmek gibi.

### Mastra

- TypeScript, Vercel AI SDK'ye dayalı.
- Üç temel bileşen:**智能体（Agents）**- Evet.**工具（Tools）**(Zod tarafından tanımlanmış)**工作流（Workflows）**- Evet.
- 统一模型路由器(Yedined Model Router): 94 家提供商的 3,300 多个模型(2026 年 3 月) ⋅
- 组合存储(Yüklü depolama): hatırlıklar、工作流和可观测性; büyük ölçekte可观测性场景推 ClickHouse。
- Apache 2.0 Lisansı kullanıyorum ama`ee/`Şu anda kullanılıyor.
- 提供 Express、Hono、Fastify、Koa 服务器适配器;对Next.js 和 Astro 提供一等集成支持──
- 提供用于调试的Mastra Studio (Mastra Studio)
- 1.0 版本发布时(2026年1月),GitHub 星标超过22,000,npm 每周下载量超过300,000──

### 定位(Mekan)

两者都不打算成为 LangGraph──它们竞争的方面包括:

- **语言适配（Language fit）。**Agno Python'un yöneticisi takımına, Master'ın da TypeScript'in yöneticisi takımına yöneldi.
- **运行时易用性（Runtime ergonomics）。**Agno 追求接近零开销;Mastra 融入 Vercel 生态。
- **可观测性（Observability）。**两者都集成 Langfuse/Phoenix/Opik (第 24 课), fakat Mastra Studio is官方自带工具──

### Her birini ne zaman seçmek için)

- **Agno**Python 后端、大量短生命周期智能体、严格性能要求、 FastAPI'nin takımını kullanmak
- **Mastra**:TypeScript 后端、Next.js / Vercel 部署、统一的多供应商模型路由、Zod 类型化工具──
- **LangGraph**(第13 课): Sürekli durum ve açık görünüm, basit hızdan daha önemlidir.
- **OpenAI / Claude Agent SDK**Bu nedenle, bu konuda bir çözüm bulunması gerekir.

### 模式的失效点(Bu kalıp yanlış gittiğinde)

- **为性能而性能（Perf-for-perf's-sake）。**Her istek sadece bir kere yavaş bir akıllı beden ayarlaması, ama çünkü 2 微秒                                                                                                                                                                                                                                                    
- **生态锁定（Ecosystem lock-in）。**Vercel'de birleştirilen Mastra  yönlü Vercel'de birleştirilen Vercel'de birleştirilen Mastra  yönlü Vercel'de birleştirilen Vercel'de birleştirilen Vercel'de birleştirilen Mastra  yönlü Vercel'de birleştirilen Vercel'de birleştirilen Vercel'de birleştirilen Vercel'de birleştirilen Mastra  yönlü Vercel'de birleştirilen Vercel'de birleştirilen Mestra  yönlü Vercel'de birleştirilen Vercel'de birleştirilen Vercel'de birleştirilen Vercel'de birleştirilen Vercel'de birleştirilen Vercel'de birleştirilen Vercel'de birleştirilen Vercel'de birleştirilen Vercel'de birleştirilen Vercel'de birleştirilen Vercel'de birleştirilen Vercel'de birleştirilen Vercel'de birleştirilen Vercel'de birleştirilen Vercel'de birleştirilen Vercel'de birleştirilen Vercel'de birleştirilen Vercel'de birleştirilen Vercel'de birleştirilen Vercel'de birleştirilen Vercel'de birleştirilen birleştirilen Vercel'de birleştiren Vercel'de birleştiren
- **企业许可证混淆（Enterprise license confusion）。**Mastra'nın `ee/`Şimdi sadece kaynak kod görünmektedir, Apache 2.0 değil.

```figure
wb-runtime-spawn
```

## 动手实现(Build It)

Bu ders, tek kodlu ürünlerin iki çerçeveyi tam olarak ifade edemediğini karşılaştırır.`code/main.py`Orta sıralama deney: Aynı en küçük süreç 运行智能体、流式输出、持久化会话实现两次,一次采用Aggno 式结构,一次采用Mastra 式结构──

运行:

```
python3 code/main.py
```

                                                                                                                                                                                                                                                              

## 实际应用(Use It)

- **Agno**: needs speed and FastAPI struktur's Python 后端──
- **Mastra**: çok sayıda tedarikçi ve çalışma akımının temel bileşenlerinin TypeScript'in ırk ucuna ihtiyacı vardır.
- 两者都提供官方可观测性子,也都集成 Langfuse。

## 交付成果(Gemiş Yap)

`outputs/skill-runtime-picker.md`技术、延迟预算和运维形态, Agno、Mastra、LangGraph veya sağlayıcı SDK arasında seçim yapılması

## 练习(Eğitimler)

1. 阅读 Agno 文档――将标准库 ReAct 循环(第 01 课) Agno'ya aktarıldı── hangi bölümler kayboldu? hangi bölümler kalıyor?
2. 阅读Mastra 文档――将同一个循环移植到Mastra――工具类型定义有什么变化: Zod kullanımı ile tanımlanmamış类型 arasındaki fark nedir?
3. 基准测试: 基准测试: 基准测试: 基准测试: 基准测试: 基准测试: 基准测试: 基准测试: 基准测试: 基准测试: 基准测试: 基准测试: 基准测试: 基准测试: 基准测试: 基准测试: 基准测试: 基准测试: 基准测试: 基准测试: 基准测试: 基准测试: 基准测试: 基准测试: 基准测试: 基准测试: 基准测试: 基准测试: 基准测试: 基准测试: 基准测试: 基准测试: 基准测试: 基准测试: 基准测试: 基准测试: 基准测试: 基准测试: 基准测试: 基准测试: 基准测试: 基准测试: 基准测试: 基准测试: 基准测试: 基准测试: 基准测试: 基准测试: 基准测试: 基准测试: 基准测试: 基准测试: 基准测试: 基准测试: 基准测试: 基准测ch
4. 设计迁移: Eğer Python'da CrewAI çalışıyorsanız, Agno'ya göç ederek neyi yok edeceksiniz?
5. 阅读 Mastra'nın `ee/`许可条款── Hangi kısıtlamalar açık kaynaklı versiyonları etkileyebilir?

## 关键术语(Key Terms)

| 术语 | 常见说法 | 实际含义 |
|------|----------------|------------------------|
| Agno | “快速 Python 智能体” | 按会话组织的无状态智能体运行时 |
| Mastra | “Vercel AI SDK 上的 TypeScript 智能体” | 智能体 + 工具 + 工作流 + 模型路由器 |
| 统一模型路由器（Unified Model Router） | “多提供商访问” | 通过单个客户端访问 94 家提供商的 3,300 多个模型 |
| 组合存储（Composite storage） | “多个后端” | 记忆、工作流、可观测性分别写入不同存储 |
| Mastra Studio | “本地调试器” | 在 localhost:4111 提供用于检查智能体内部状态的界面 |
| 源码可见（Source-available） | “不是开源软件” | 许可证允许阅读源码，但限制商业使用 |

## 延伸阅读(Daha Fazla Okumak)

- [Agno Agent Framework 文档](https://www.agno.com/agent-framework): Performance Objective、FastAPI 集成
- [Mastra 文档](https://mastra.ai/docs): temel bileşenleri, servis cihazları, model yolcuları
- [LangGraph 概览](https://docs.langchain.com/oss/python/langgraph/overview): Şirketin bir alternatif sistemi var
- [Comet Opik](https://www.comet.com/site/products/opik/):Mastra 集成所引用的可观测性比较
