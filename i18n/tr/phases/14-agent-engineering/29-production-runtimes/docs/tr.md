# 生产运行时:队列、事件与定时任务(Production Runtimes: Queue, Event, Cron)

> 生产智能体运行在六种形式:请求响应、流式、持久执行、队列式后台、事件驱动、定时运行──先选形,再选框架──各形都离不开可观测性──

**Type:** Learn
**Languages:** Python（标准库）, TypeScript
**Prerequisites:** 第 14 阶段 · 13（LangGraph），第 14 阶段 · 22（语音）
**Time:** 约 60 分钟

## 学习目标(Eğitim hedefleri)

- 列出六种生产运行时形态,并为每种匹配框架或产品模式──
- Longgraph) neden uzun döngü görevleri için önemlidir.
- 描述事件驱动运行时及 Claude Managed Agents 的适用场景──
-  açıklayın neden gözlemsellik çok adımlı akıllı bedenin eksiksiz bir temelidir.

## 问题(Problem)

生产智能体会遇到木星 笔记本难暴露故障:第37 步网络超时"",user in语音通话中途挂断"",定时任务因机器重启而终止"",后台工作者内存耗尽"",运行时形态决定哪些失败可以恢复"",

## 概念(Konsep)

### Lütfen cevap ver.

- HTTP'ye devam edin, kullanıcı tamamlanmayı bekliyor.
- Sadece kısa görev için uygundur, <30 saniye.
- 技术:Agno(Python + FastAPI)、Mastra(TypeScript + Express/Hono/Fastify/Koa)。
- 可观测性: стандарт HTTP 访问日志与 OTel 跨度。

### 流式(Streaming)

- SSE veya WebSocket üzerinden 逐步输出──
- LiveKit, WebRTC'nin ses ve video yönünde genişletilmesini sağlayacak.
- 技术:任意支持流式输出框架,加上能处理 SSE/WS 的前端──
- 可观测性:逐块计时、首词元延迟、尾延迟。

### 持久执行(Gemgin bir şekilde yürütülür)

- Her adımdan sonra kontrol noktası oluşturulur, başarısızlıktan sonra otomatik olarak geri kazanılır.
- AutoGen v0.4  katılımcı model başarısız olacak ayrı ayrı tek akıllı vücutlara (第 14 课)
- LangGraph'in çekirdek farklılıklama yeteneği (第 13 课)
- 步骤数未知且恢复成本高时不可缺少──

### 队列式 / 后台(Sıraya dayalı / arka plan)

- 作业进入队列,工作者领取,通过Webhook或发布订阅返回结果──
- Uzun döngü akıllı bedenler için eksik değildir; Anthropic  bilgisayar kullanım ilanına göre, her görev onlardan yüzlerce adım arasında olabilir.
- 技术:Celery(Python)、BullMQ(Node)、SQS + Lambda(AWS)、自定义实现──
- Gözetim: Koordinasyon derinliği, çalışmaların geçliği, dağılım, ölüm, dizi sayısı, büyüklükteki sayı,

### 事件驱动(Haliden kaynaklı)

- 智能体订阅触发条件: 新邮件、PR 创建、定时任务触发。
- Claude Yönetim Agents 开箱即用地覆盖此场景 (İş 17 课)
- CrewAI Akışları (第 15 课) Organizasyon olayları yönlendirici kesinleşme çalışma akışı
- 可观测性:触发来源、事件到启动的延迟、智能体延迟──

### 定时运行(Sözleşme)

- 周期运行的 Cron 式智能体──
- Sürekli bir şekilde, başarısızlığın gece çalışmasını sürdürmek için devam et.
- 技术:Kubernetes CronJob + 持久框架;托管服务如Render cron、Vercel cron。

### 2026 yıl部署模式(2026 dağıtım kalıpları)

- **CrewAI Flows**Bu olayların üretimi için kullanılır.
- **Agno**: 无状态 FastAPI 服务 Python 微服务。
- **Mastra**: Express 、Hono 、Fastify 、Koa  servisörnekli cihaz 嵌入──
- **Pipecat Cloud / LiveKit Cloud**:托管语音(第 22 课) 』
- **Claude Managed Agents**:托管长时间异步工作。

### 可观测性是必要基础 (Körülebilirlik yük taşıyıcıdır)

无OpenTelemetry GenAI 跨度(第 23 课) ve Langfuse/Phoenix/Opik 后端(第 24 课),就无法调试在第 40 步骤失败的多步骤智能体──生产中这不是可选项──它决定你是快速调试,还是增加日志后从头重放──

### 生产运行时的失效点 (Üretim süresi başarısız olduğu yerlerde)

- **形态选择错误（Wrong shape choice）。**5 dakika görev seçme isteği cevap. Kullanıcı bağlantıyı keser, işçi sürekli toplanır, yükünü tekrar yüklemeye çalışır.
- **没有死信队列（No DLQ）。**队列工作者没有死信机,失败作业就消失──
- **不透明的后台工作（Opaque background work）。**后台智能体运行 ancak kullanıcı raporları başarısız olduğunu öğrenene kadar takip edilmez.
- **跳过持久状态（Skipping durable state）。**30 saniyelik ve daha fazla süren ve yeniden başlatma masrafını karşılayamayacak olan herhangi bir işlem, uzun süreli bir şekilde gerçekleştirilmelidir.

```figure
wb-runtime-shapes
```

## 动手实现(Build It)

`code/main.py`Y standard库多形态演示:

- Lütfen cevaplama noktasını kullanın.
- 流式处理器,使用生成器──
- 带死信队列的队列式工作者──
- 事件触发器注册表──
- Cron 式调度器──

运行:

```bash
python3 code/main.py
npx tsx code/main.ts
```

输出:五条 追踪展示不同形态处理相同任务的行为──同样智能体逻辑,不同外──第六种形态持久执行,特意放在第13 课用 LangGraph 检查点讲解──

## 实际应用(Use It)

- **请求响应（Request-response）**: Chatting式 User Experience。
- **流式（Streaming）**: adım adım cevap
- **持久执行（Durable）**Çeng周期 görevleri
- **队列（Queue）**: Satı                                                                                                                                                                                                                                                              
- **事件（Event）**Akıllı beden: 智能体响应外部事件──
- **定时任务（Cron）**Bu nedenle, bu çalışmaların bir parçası olarak, bir diğerinden daha fazla bilgi almak için, bir diğerinden daha fazla bilgi edinmek için,

## 交付成果(Gemiş Yap)

`outputs/skill-runtime-shape.md`Görev seçimi, çalışma biçimi, ve gerekli gözlemsellik için bağlantı.

## 练习(Eğitimler)

1. Kendi teknolojilerinde, ReAct döngüsü tüm altı biçime aktarılır.
2. %10'luk bir iş başarısızlığı gösterim gösterim gösterim gösterim gösterim gösterim gösterim gösterim gösterim gösterim gösterim gösterim gösterim gösterim gösterim gösterim gösterim gösterim gösterim gösterim gösterim gösterim gösterim gösterim gösterim gösterim gösterim gösterim gösterim gösterim gösterim gösterim gösterim gösterim gösterim gösterim gösterim gösterim gösterim gösterim gösterim gösterim gösterim gösterim gösterim gösterim gösterim gösterim gösterim gösterim gösterim gösterim gösterim gösterim gösterim gösterim gösterim gösterim gösterim gösterim gösterim gösterim gösterim gösterim gösterim gösterim gösterim gösterim gösterim gösterim gösterim gösterim gösterim gösterim gösterim gösterim gösterim gösterim gösterim gösterim gösterim gösterim gösterim gösterim gösterim gösterim gösterim gösterim gösterim gösterim gösterim gösterim gösterim gösterim gösterim gösterim gösterim gösterim gösterim gösterim gösterim gösterim gösterim gösterim gösterim gösterim gösterim gösterim gösterim gösterim gösterim gösterim gösterim gösterim gösterim gösterim gösterim gösterim gösterim gösterim gösterim gösterim gösterim gösterim gösterim gösterim gösterim gösterim gösterim gösterim gösterim gösterim gösterim gösterim gösterim gösterim gösterim gösterim gösterim gösterim gösterim gösterim gösterim gösterim gösterim gösterim gösterim gösterim gösterim gösterim gösterim gösterim gösterim gösterim gösterim gösterim gösterim gösterim gösterim gösterim gösterim gösterim gösterim gösterim gösterim gösterim gösterim gösterim gösterim gösterim gösterim gösterim gösterim gösterim gösterim gösterim gösterim gösterim gösterim gösterim gösterim gösterim gösterim gösterim gösterim gösterim gösterim gösterim gösterim gösterim gösterim gösterim gösterim gösterim gösterim gösterim gösterim gösterim gösterim gösterim gösterim gösterim gösterim gösterim gösterim gösterim gösterim gösterim gösterim gösterim gösterim gösterim gösterim gösterim gösterim gösterim gösterim gösterim gösterim gösterim gösterim gösterim gösterim gösterim gösterim gösterim gösterim gösterim gösterim gösterim gösterim gösterim gösterim gösterim gösterim gösterim gösterim gösterim gösterim gösterim gösterim gösterim gösterim gösterim gösterim gösterim gösterim gösterim gösterim gösterim göster
3. 编写定时触发的评估智能体,每晚评估当天最重要20条追踪──
4. 实现带背压(Backpressure) 流式输出:客户端缓慢时暂停智能体―― bu nasıl bir sırada bütçeyi etkileyecek?
5. 阅读Claude Managed Agents 文档──何時会自托管长周期智能体转移到托管服务?

## 关键术语(Key Terms)

| 术语 | 常见说法 | 实际含义 |
|------|----------------|------------------------|
| 请求响应（Request-response） | “同步” | 用户等待，仅用于短任务 |
| 流式（Streaming） | “SSE / WS” | 逐步输出，改善体验，可按块观测延迟 |
| 持久执行（Durable execution） | “失败后恢复” | 对状态建立检查点，从最后一步重启 |
| 队列式（Queue-based） | “后台作业” | 生产者 / 工作者池 / 死信队列 |
| 事件驱动（Event-driven） | “基于触发器” | 智能体响应外部事件 |
| DLQ | “死信队列（Dead-letter queue）” | 暂存失败作业的位置 |
| Claude Managed Agents | “托管执行框架（Harness）” | Anthropic 托管的长时间异步工作，带缓存与压缩 |

## 延伸阅读(Daha Fazla Okumak)

- [LangGraph 概览](https://docs.langchain.com/oss/python/langgraph/overview):持久执行细节
- [Claude Managed Agents 概览](https://platform.claude.com/docs/en/managed-agents/overview):托管长时间异步
- [Anthropic《引入计算机使用能力》（Introducing computer use）](https://www.anthropic.com/news/3-5-models-and-computer-use)Her görev on- yüz adımdan.
- [AutoGen v0.4（Microsoft Research）](https://www.microsoft.com/en-us/research/articles/autogen-v0-4-reimagining-the-foundation-of-agentic-ai-for-scale-extensibility-and-robustness/): katılımcı model故障隔离
