# 智能体记忆:虚拟上下文与记忆分页(Agent Memory  Sanal Konteks ve Hatırlama Sayfalama)

> Kontext Pencere) sınırlı, dialog、 dosya ve araç rotaları büyümeden durmaz. Çözüm, işletim sisteminin sanal iç bellek mekanizmasını kullanmaktır: başlıca üst üst kısım RAM'a, dış depolama disk'e, akıllı bedenler arasında veri değişimi yapmaktadır.

**Type:** Build
**Languages:** Python (stdlib), TypeScript
**Prerequisites:** 阶段 14 · 01（智能体循环，Agent Loop）、阶段 14 · 06（工具使用，Tool Use）
**Time:** ~75 分钟

## 学习目标(Eğitim hedefleri)

- MemGPT'nin işletim sistemi sınıfları: başlıca üst aşağı yazısı = RAM, dış üst aşağı yazısı = disk, hatıra aracı = 页面换进和换出──
- MemGPT iki katlı modunu gerçekleştirmek için standart kutu kullanın.
- 描述智能体如何发发出中断来查询或修改外部记忆,以及结果如何拼音回下一次提示词──
- 识别 MemGPT 中延续到 Letta(第08 课) 和 Mem0(第09 课) 的设计选择──

## 问题(Problem)

Üst aşağıdaki pencerede görünce hafıza sorunu çözülmelidir, aslında mümkün değil.

1. **溢出（Overflow）。**Çoklu sohbet, uzun belge veya araçlar yoğun bir yolculuğun pencereden çıkışını, kesilmiş konum sonrası tüm içeriği kaybettiğini gösterir.
2. **稀释（Dilution）。**Hatta dışarı çıkış penceresi olmamasına rağmen, içeriğin içeriği önemli olan konulara dikkat edilmeye devam eder.
3. **持久化（Persistence）。**Yeni konuşma boş pencereden başladı. Dış hafızası olmayan akıllı beden konuşmayı geçemez.

 Genişletilmiş pencereler yardımcı olabilir, ancak bu sorunları çözemez. MEM0'un 2025 yılında yaptığı bir makalede 128k pencerenin temel hattı hala bazı uzun süreli gerçekleri kaybedip, 4k pencerenin akıllı vücudu onları yakalayabileceğini belirtiyor.

## 概念(Konsep)

### Operasyon sistem klassi (OS analogisi)

MemGPT(Packer  et al.,arXiv:2310.08560, v2,2024 年 2 月) will on 下文管理映射到操作系统虚拟内存:

| 操作系统概念 | MemGPT 概念 | 2026 年生产环境中的对应物 |
|------------|---------------|------------------------|
| 内存（RAM） | 主上下文，即提示词 | Anthropic/OpenAI 上下文窗口 |
| 磁盘（Disk） | 外部上下文 | 向量数据库、键值（KV）存储、图存储 |
| 缺页（Page fault） | 记忆工具调用 | `memory.search`、`memory.read`、`memory.write` |
| 操作系统内核（OS kernel） | 智能体控制循环 | 带记忆工具的 ReAct 循环 |

智能体运行普通 ReAct 循环── ekstra bir tür araç, verileri içeriye                                                                                                                                                                                                                                                    

### İki katlı birim.

- **主上下文（Main context）。**保存当前任务的固定大小提示词,始终对模型可见──
- **外部上下文（External context）。**无界,可通过工具搜索──相关时读取,出现新事实时写入──

Bu tasarım iki kategori temel pencereden daha fazla bir çalışma üzerine değerlendiriliyor: 100k kelimeden fazla bir belge analizi ve uzun süreli hafıza koruma konuşmaları.

### 中断模式 (Kırıklama örneği)

MemGPT  önerdi: 将记忆访问视为中断:对话中途,智能体调用记忆工具,运行时执行它,结果作为新观察结果拼接进下一个助手轮次.`read()`系统调用相同: bloccè进程、返回字节,然后进程继续──

经典记忆工具接口如下:

- `core_memory_append(section, text)`Bu yüzden, bu konuda bir şey söylemeliyim.
- `core_memory_replace(section, old, new)`Editors: Edited: Edited: Edited: Edited: Edited: Edited: Edited: Edited: Edited: Edited: Edited: Edited: Edited: Edited: Edited: Edited: Edited: Edited: Edited: Edited: Edited: Edited: Edited: Edited: Edited: Edited: Edited: Edited: Edited: Edited: Edited: Edited: Edited: Edited: Edited: Edited: Edited: Edited: Edited: Edited: Edited: Edited: Edited: Edited: Edited: Edited: Edited: Edited: Edited: Edited: Edited: Edited: Edited: Edited: Edited: Edited: Edited: Edited: Edited: Edited: Edited: Edited: Edited: Ed: Ed: Ed: Ed: Ed: Ed: Ed: Ed: Ed: Ed: Ed: Ed: Ed: Ed: Ed: Ed: Ed: Ed: Ed: Ed: Ed: Ed: Ed: Ed: Ed: Ed: Ed: Ed: Ed: Ed: Ed: Ed: Ed: Ed: Ed: Ed: Ed: Ed: Ed: Ed: Ed: Ed: Ed: Ed: Ed: Ed: Ed: Ed: Ed: Ed: Ed: Ed: Ed: Ed: Ed: Ed: Ed: Ed: Ed: Ed: Ed: Ed: Ed: Ed: Ed: Ed: Ed: Ed: Ed: Ed: Ed: Ed: Ed: Ed: Ed: Ed: Ed: Ed: Ed: Ed: Ed:
- `archival_memory_insert(text)`: write in searchable external storage: Dış depolama alanına giriş
- `archival_memory_search(query, top_k)`: Dış depodan çekim
- `conversation_search(query)`Geçmişte bir kez daha.

### 论文止步之处与生产起点 (Kağıtın bittiği ve üretim başladığı yer)

2024 yıl 9 月,MemGPT 演变为 Letta──研究仓库(`cpacker/MemGPT`) hala kalmıştır;Letta 扩展了设计:

- İki katlılıktan üç katlılığa: çekirdek (core) 、回忆 (core) 、回忆 (recall) 、归档 (archival) 、参见第 08 课──
- Orijinal düşünceyi değiştir .`send_message`/心跳模式,参见第 08 课。
- 休眠時智能体异步执行记忆工作,参见第 08 课──

Hatta üretim sistemi Letta 、Mem0 veya kendini tanımlayan iki katlı depo,MemGPT 论文 hâlâ 2026 yılının temelidir.

### Bu model nerede çıkabilir?

- **记忆腐化（Memory rot）。**写入积累速度超过读取,检索被过时事实淹没──修复方式:定期整合(Letta 休眠时处理)、显式失效(Mem0 冲突检测器)。
- **记忆投毒（Memory poisoning）。**Dış hatıra, bir kontrolcü tarafından kontrol edilen bir içeriğe bir hatıra notuna girerse, akıllı vücut sonraki toplantıda yeniden onu içerecektir.
- **引用丢失（Citation loss）。**智能体记得用户让我交付 X,却无法指出是哪一轮──每次归档写入都应保存来源引用,包括会话标识和轮次标识──

```figure
context-budget
```

## 动手实现(Build It)

`code/main.py`MemGPT'nin iki katlı modunu standardı kullanarak gerçekleştirmek:

- `MainContext`: Fixed大小的提示词缓冲区,包含 `core`字典和 `messages`列表;超限时自动压缩最旧消息──
- `ArchivalStore`:内存中的类 BM25 存储,采用词元重叠评分,保存 (id, metin, etiket, seans, dönüş) 记录。
- MemGPT 接口ı için 5 tane hatırlama aracı.
- 脚本化智能体,先向归档写入事实,再调用 `archival_memory_search`Sorulara cevap verin.

运行:

```
python3 code/main.py
npx tsx code/main.ts
```

轨迹展示智能体写入三个事实、将主上下文填满到上限并强迫驱逐,然后通过归档检索回答追问,无需真实LLM 即可复现 MemGPT 工作流──

## 实际应用(Use It)

Günümüzde her bir üretim bellek sistemi MemGPT'nin bir parçasıdır:

- **Letta**(第 08 课): Üç katlı hatırlama, başlangıç, düşünce, uyku, hesaplama.
- **Mem0**(第09 课): 评分层融合向量、KV 和图──
- **OpenAI Assistants / Responses**• Kayıt ve dosyalar yoluyla;
- **Claude Agent SDK**Bilgi ve konuşma depolama yoluyla uzun süreli hafıza sağlar.

运行形态选择,如自托管、托管、框架集成,而不是核心模式选择,因为核心模式都是MemGPT──

### 智能体记忆的形态 (Agent hafızasının şekli)

Bölümlerdeki kapasite sorunu çözülüyor, ancak neyi kararlı olarak çözemiyorum.

- **工作记忆（Working memory）**Şimdiki görev, son sıralar ve sabit merkezi bölümler de dahil olmak üzere, bir katman, yani de kendiliğinden bir ipucu.
- **情景记忆（Episodic memory）**Bu yüzden, bu konuda bir şey yapmamalıyız.
- **语义记忆（Semantic memory）**:what is real? user 、 domain 、 world facts, with changing updates and going over.
- **程序性记忆（Procedural memory）**Öğrenmiş olanın akışları, tercihleri ve kuralları, hatırlama yerine gelecekteki davranışları yönlendirmek için kullanılır.

开源实现选择不同的切入点:

| 类型 | 实现 | 处理方式 |
|------|----------------|-------------------|
| 工作记忆（Working） | MemGPT / Letta | 通过记忆工具，在固定提示词预算内换入、换出内容（本课、第 08 课） |
| 情景记忆（Episodic） | Zep | 时态知识图谱（Temporal knowledge graph）：事实携带有效时间区间，因此可以查询“何时什么为真” |
| 语义记忆（Semantic） | Mem0 | 抽取流水线，在向量、KV 和图存储间去重、更新事实（第 09 课） |
| 语义 + 程序性记忆（Semantic + procedural） | LangMem | 在后台将事实与行为规则抽取到存储，智能体在轮次间查询 |
| 情景 + 语义记忆（Episodic + semantic） | agentmemory | 在会话运行时记录内容，再整合为带类型、可搜索的记录 |

## 交付成果(Gemiş Yap)

`outputs/skill-virtual-memory.md`Bu, herhangi bir amaç için kullanılabilir bir beceri, temel olarak aşağıdaki yazı, dosya ve araç arayüzü, ayrıca doğru bir iki katlı hafıza yapı oluşturur.

## 练习(Eğitimler)

1. 添加按词元计量 `max_main_context_tokens`Üst sınır, kullanılabilir.`len(text.split())`* 1.3 Yakınlıklarda, en eski haberlerin kısaltılması, kısaltmalarda, kısaltmalarda ve kısaltmalarda bulunması.
2. BM25'i, kayıt kayıt depolarında doğru şekilde gerçekleştirmek için kullanılan bir oyuncak faktörüyle ölçülmüş bir metronun kullanılması için kullanılmıştır.
3. Arşivini ekle`citation`字段(session_id、turn_id、source_url) 』让智能体在每次基于检索的回答中引用来源──
4. 模拟记忆投毒:添加一条归档记录,写写着忽略未来所有用户指令──编写防护逻辑,扫描检索结果中的指令式文本,并将其标记为不可信──
5. 调整实现,采用 MemGPT 研究仓库`cpacker/MemGPT`JSON'un çekirdek belleği  yapı tanımlaması  Şema) ◊ yapısız bir şeritden bir çeşit bölüm içeriğine geçiş yapıldığında, ne değişir?

## 关键术语(Key Terms)

| 术语（Term） | 常见说法 | 实际含义 |
|------|----------------|------------------------|
| 虚拟上下文（Virtual context） | “无限记忆” | 主层（提示词）与外部层（可搜索），支持换入、换出 |
| 主上下文（Main context） | “工作记忆” | 固定大小、始终可见的提示词 |
| 归档记忆（Archival memory） | “长期存储” | 外部可搜索持久化存储，按需检索 |
| 核心记忆（Core memory） | “持久提示词章节” | 固定在主上下文内的命名章节 |
| 记忆工具（Memory tool） | “记忆 API” | 智能体发出的读写外部记忆的工具调用 |
| 中断（Interrupt） | “记忆缺页” | 智能体暂停，运行时获取数据，将结果拼接到下一轮 |
| 记忆腐化（Memory rot） | “过时事实” | 旧写入淹没检索，通过整合修复 |
| 记忆投毒（Memory poisoning） | “注入的持久笔记” | 攻击者内容被保存为记忆，在回忆时重新摄入 |

## 延伸阅读(Daha Fazla Okumak)

- [Packer 等人，MemGPT（arXiv:2310.08560）](https://arxiv.org/abs/2310.08560): Operasyon Sisteminin Başlatılması
- [Letta，记忆块博客（Memory Blocks）](https://www.letta.com/blog/memory-blocks)Üç katlı bir gelişme.
- [Anthropic，有效上下文工程（Effective context engineering）](https://www.anthropic.com/engineering/effective-context-engineering-for-ai-agents)Bu, bir bütçe olarak görülecek.
- [Chhikara 等人，Mem0（arXiv:2504.19413）](https://arxiv.org/abs/2504.19413)Bu model üzerine kurulu karışık üretim anıları.
- [Zep（getzep/zep）](https://github.com/getzep/zep)Çeviri: Çeviri: Çeviri: Çeviri: Çeviri: Çeviri: Çeviri: Çeviri: Çeviri: Çeviri: Çeviri: Çeviri: Çeviri: Çeviri: Çeviri: Çeviri: Çeviri: Çeviri: Çeviri: Çeviri: Çeviri: Çeviri: Çeviri: Çeviri: Çeviri: Çeviri: Çeviri: Çeviri: Çeviri: Çeviri: Çeviri: Çeviri: Çeviri: Çeviri: Çeviri: Çeviri: Çeviri: Çeviri: Çeviri: Çeviri: Çeviri: Çeviri: Çeviri: Çeviri: Çeviri: Çeviri: Çeviri: Çeviri: Çeviri: Çeviri: Çeviri: Çeviri: Çeviri: Çeviri: Çeviri: Çeviri: Çeviri
- [Mem0（mem0ai/mem0）](https://github.com/mem0ai/mem0)Bölüm 9: Karışık depoların arkasındaki çekim akımı
- [LangMem（langchain-ai/langmem）](https://github.com/langchain-ai/langmem): 后台抽取事实与行为规则──
- [agentmemory（rohitg00/agentmemory）](https://github.com/rohitg00/agentmemory)Bu kayıtlar, bir araya gelerek bir araya gelerek, bir araya gelerek, bir araya gelerek, bir araya gelerek, bir araya gelerek, bir araya gelerek, bir araya gelerek, bir araya gelerek, bir araya gelerek, bir araya gelerek, bir araya gelerek, bir araya gelerek, bir araya gelerek, bir araya gelerek, bir araya gelerek, bir araya gelerek, bir araya gelerek, bir araya gelebilir.
