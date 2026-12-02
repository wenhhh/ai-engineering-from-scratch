# OpenAI Ajanları SDK:交接、护与追踪(Handffs, Guardrails, Tracing)

> OpenAI Ajanlar SDK, cevap API'nin hafif bir dizi zekiye sahip bir çerçevesine dayanmaktadır.`transfer_to_<agent>`Bu, bir diğer araç olarak kullanılabilir.

**Type:** Learn + Build
**Languages:** Python（标准库）, TypeScript
**Prerequisites:** 第 14 阶段 · 01（智能体循环），第 14 阶段 · 06（工具使用）
**Time:** 约 75 分钟

## 学习目标(Eğitim hedefleri)

- 列出 OpenAI Agents SDK'ın beş temel bileşenleri:
- 解释交接:为何将它建模为工具、模型看的名称形式,以及上下文如何转移──
- 区分输入护、输出护和工具护; açıklama `run_in_parallel`- Bu bir engel.
- Sınıflar kullanılarak, bağlantı, gözetim ve geçiş yapımı ile ilgili uygulamaları gerçekleştirmek için kullanılır.

## 问题(Problem)

无法清晰委派工作的智能体,最终将所有内容塞进一个提示词――缺少护的智能体可能泄露个人身份信息――PII) ‧输出违反策略的内容,或陷入无限循环――OpenAI'nin SDK'sı, çok sayıda智能体工作'u kontrol edilebilir hale getirecek üç temel bileşen düzenlemesini oluşturur.

## 概念(Konsep)

### 五种基本构件 (Biş primitif)

1. **智能体（Agent）。**Büyük dil modeli(LLM) + 指令 + 工具 + 交接。
2. **交接（Handoff）。**Görevleri başka bir akıllı vücuda göndermek.`transfer_to_<agent_name>`- Evet.
3. **护栏（Guardrail）。**校验输入 (), 输出 (), 输出 (), 输出 (), 输出 (), 输出 (), 输出 (), 输入 (), 输入 (), 输出 (), 输出 (), 输出 (), 输出 (), 输出 (), 输出 (), 输出 (), 输出 (), 输出 (), 输出 (), 输出 (), 输入 (), 输出 (), 输出 (), 输出 (), 输出 (), 输出 (), 输出 (), 输出 (), 输出 (), 输出 (), 输出 (), 输出 (), 输出 (), 输出 (), 输出 (), 输出 (), 输出 (), 输出 (), 输出 (), 输出 (), 输出 (), 输出 (), 输出 (), 输出) 输出 (), 输出 (), 输出) 输出 (), 输出 (), 输入) 输出 (), 输入) 输入 (), 输入) 输入 (), 输入) 输入) 输入 (), 输入) 输入 (), 输入) 输入) 输入 (), 输入) 输入) 输入 (
4. **会话（Session）。**Önemli bir konu.
5. **追踪（Tracing）。**LLM için                                                                                                                                                                                                                                                              

### 作为工具的交接 (Yol olarak teslimat)

Modeller listede görülecek .`transfer_to_billing_agent`❖ Onu kullanmak için aşağıdaki işlemleri gerçekleştirmek için uyarı yapılacaktır:

1. 複製对话上下文 (Düşünme) `nest_handoff_history`Onu yığalım.
2. Kullanın hedef akıllı vücut için talimat başlangıç bu akıllı vücut için.
3. Yörüngede, "Sözlü" ve "İşçi" olarak adlandırılan bir grup grup var.

Bu, 13. sınıfın / 28. sınıfın) ürünleşme gerçekleştirilmesidir.

### 护(Gardrails)

Üç çeşit:

- **输入护栏（Input guardrails）。**İlk akıllı bedenin girişine etki eder.
- **输出护栏（Output guardrails）。**作用在最后的智能体的输出――捕获 PII 泄漏、策略违规和格式错误的响应──
- **工具护栏（Tool guardrails）。**Her fonksiyon aracı için çalışma, sınav parametreleri, kontrol yetkisi ve denetim yürütme süreci.

运行模式:

- **并行（Parallel）**(默认) 护 LLM ile Master LLM 同时运行,尾延迟更低.
- **阻塞（Blocking）**(`run_in_parallel=False`)。 Önceden yürütülür.

触发拦截时会抛出 `InputGuardrailTripwireTriggered`- Ne ?`OutputGuardrailTripwireTriggered`- Evet.

### 追踪(Traking)

默认开启──每次 LLM 生成、工具调用、交接和护执行都发发出一个跨度──设置`OPENAI_AGENTS_DISABLE_TRACING=1`- Çıkışın sonuna kadar.`add_trace_processor(processor)`Bu süreci kendi sonuna ve OpenAI'nin sonuna kadar aynı anda dağıtacağız.

### 会话(Sessiyonlar)

`Session`Bu, bir diğer deyişle, bir diğer deyişle, bir diğer deyişle, bir diğer deyişle, bir diğer deyişle, bir diğer deyişle, bir diğer deyişle, bir diğer deyişle, bir diğer deyişle, bir diğer deyişle, bir diğer deyişle, bir diğer deyişle, bir diğer deyişle, bir diğer deyişle, bir diğer deyişle, bir diğer deyişle, bir diğer deyişle, bir deyişle, bir deyişle, bir deyişle, bir deyişle, bir deyişle, bir deyişle, bir deyişle, bir deyişle, bir deyişle, bir deyişle, bir deyişle, bir deyişle, bir deyişle, bir deyişle, bir deyişle, bir deyişle, bir deyişle, bir deyişle, bir deyişle, bir deyişle, bir deyişle, bir deyişle, bir deyişle, bir deyişle, bir deyişle, bir deyişle, bir deyişle, bir deyişle, bir deyişle, bir deyişle, bir deyişle, bir deyişle, bir deyişle, bir deyişle, bir deyişle, bir deyişle, bir deyişle, bir şekilde, bir deyişle, bir deyişle, bir de, bir deyişle, bir de, bir deyişle, bir de, bir de, bir de, bir de, bir de, bir de, bir de, bir de, bir de, bir de, bir de, bir de, bir de, bir de, bir de, bir de, bir de, bir de, bir de, bir de, bir de, bir de, de, bir de, bir de, de, bir de, bir de, bir de, de, de, bir de, de, bir de, bir de, bir de, bir de, de, bir de, de, de, de, bir de, de, de, bir de, de, de, de, de, de, de, de, de, de, de, de, de, de, de, de, de, de, de, de, de, de, de, de, de, de, de, de, de, de, de, de, de, de`Runner.run(agent, input, session=session)`会自动加载历史并添加新内容──

### 模式的失效点(Bu kalıp yanlış gittiğinde)

- **交接漂移（Handoff drift）。**智能体 A 交给 B,B 又交回 A──应添加跳数计器──
- **护栏绕过（Guardrail bypass）。**工具护 yalnızca işlevi araçları için;内置工具(文件读取、网页获取) ayrı bir strateji gerektirir。
- **过度追踪（Over-tracing）。**跨度可能包含敏感内容──应结合 OTel GenAI 内容采集规则 (第 23 课), 内容存到外部,通过 ID 引用──

```figure
ae-agent-handoff
```

## 动手实现(Build It)

`code/main.py`Standard Kütüp kullanılarak SDK'nin temel biçimini gerçekleştirdi:

- `Agent`- Evet.`FunctionTool`- Evet.`Handoff`(具有转移语义的函数工具)
- 包含输入,输出及工具护,交接分派和跳数计器 `Runner`- Evet.
- Takip yapısını göstermek için kullanılır.
- Kullanıcı sorgularına göre hesap verilebilir veya destek akıllı bedenin ayırmacılık akıllı beden; bunların biri giriş yaparak 触发护拦截──

运行:

```
python3 code/main.py
npx tsx code/main.ts
```

                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                             

## 实际应用(Use It)

- **OpenAI Agents SDK**OpenAI'nin ana ürünleri için kullanılır.
- **Claude Agent SDK**(第 17 课): Claude için kullanılan ürünler
- **LangGraph**(第 13 课): Açık durum ve kalıcılık durumunun yeniden kurulması için kullanılır.
- **自定义实现（Custom）**Bu, belirli bir kontrol gerektiren durumlarda kullanılır:

## 交付成果(Gemiş Yap)

`outputs/skill-agents-sdk-scaffold.md`Bu, bir grup kişi tarafından oluşturulan bir sistemle ilgili olarak kullanılır.

## 练习(Eğitimler)

1. 添加交接跳数计器:转移 N 次后拒绝继续── takip etmesi──
2. - Ben de .`nest_handoff_history`实现为可选配置,在转移之前把此前消息折叠为一条摘要──
3. 编写一个阻塞式输出护──比较触发拦截和通过检查的提示词各自的延迟──
4. - Ben de .`add_trace_processor`JSON Günlük Kayıtlayıcıya ulaşmak için, her bir geçit çıkışı için ne yapılıyor?
5. 阅读 SDK 文档──将标准库实验程序移植到 `openai-agents-python`Hangi bölümler daha önce yapılmış?

## 关键术语(Key Terms)

| 术语 | 常见说法 | 实际含义 |
|------|----------------|------------------------|
| 智能体（Agent） | “LLM + 指令” | SDK 中的智能体类型，拥有工具和交接 |
| 交接（Handoff） | “转移” | 模型调用的工具，用于委派给另一个智能体 |
| 护栏（Guardrail） | “策略检查” | 对输入、输出或工具调用进行校验 |
| 触发线（Tripwire） | “护栏触发拦截” | 护栏拒绝时抛出的异常 |
| 会话（Session） | “历史存储” | 在运行之间持久保存的对话记忆 |
| 追踪（Tracing） | “跨度” | 对 LLM、工具、交接和护栏提供内置可观测性 |
| 阻塞式护栏（Blocking guardrail） | “顺序检查” | 先运行护栏；拦截时不浪费词元 |
| 并行式护栏（Parallel guardrail） | “并发检查” | 护栏同时运行；延迟更低，但拦截时会浪费词元 |

## 延伸阅读(Daha Fazla Okumak)

- [OpenAI Agents SDK 文档](https://openai.github.io/openai-agents-python/)Temel bileşenler, iletişim, bakım ve takip
- [Claude Agent SDK 概览](https://platform.claude.com/docs/en/agent-sdk/overview)Claude'un karşılaşma programı:
- [Anthropic《构建有效的智能体》（Building Effective Agents）](https://www.anthropic.com/research/building-effective-agents)Nasıl kullanılır ?
- [OpenTelemetry GenAI 语义约定](https://opentelemetry.io/docs/specs/semconv/gen-ai/):Agentler SDK 跨度所映射的标准
