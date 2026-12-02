# FIPA-ACL ile konuşma davranışlarının传承(FIPA-ACL ve konuşma yasalarının mirası)

> MCP ve A2A'ya kadar, FIPA-ACL'den önce, 2000 yılında, Zeki Fiziksel Zekiyetler Vakfı (FIPA, 2005 yılında IEEE Computer Association Standard Committee) bir zekiyet iletişim dilini onayladı, 20 çeşit yapılandırılmış türler içeren bir iletişim dili, ayrıca bir anlaşma, bir anlaşma ve bir anlaşma, bir anlaşma ve bir anlaşma. Bu, web'e yönelik bir çok zekiyetle ilgili bir açıklama yapıldı. Ancak LLM ile gelen birçok zekiyetle aynı fikirleri yeniden ortaya çıkardı.

**Type:** Learn
**Languages:** Python (stdlib), TypeScript
**Prerequisites:** Phase 16 · 01 为什么使用多智能体（Why Multi-Agent）
**Time:** ~60 分钟

## 问题(Sorun)

2026 yılındaki akıllı beden anlaşması alanı oldukça yoğun: MCP  yöneltilmiş araçlar, A2A  yöneltilmiş akıllı bedenler, ACP  yöneltilmiş işletme denetimi, ANP  yöneltilmiş merkezileşmiş güven, NLP  yöneltilmiş doğal dil içeriği, ayrıca CA-MCP 及多项研究提案── her bir kural kendi kendine temel bir konum ilan ediyor.

Açıkçası, bunların çoğu, 20 yıl önce mevcut olan bir spesifik karar ağacını yeniden keşfetmek üzere bulunmaktadır. Austin (1962) ve Searle (1969) 'nın konuşma davranış teorisi (Speech-act theory) önerilen 话语就是行动;; KQML (K) 1993'te çevrilmiştir.

MCP'yi izlerken`tools/call`、A2A'nın görev yaşam döngüsü veya CA-MCP'nin paylaşımında aşağıdaki deposu sırasında, FIPA  kararlarının bir kısıtlaması daha rahat görüldü、 JSON'un orijinal versiyonunun yeniden yapılması. Bu kısımdaki bilgi size iki şeyi söyleyebilir: hangi yeni yenilikler aslında yeniden ortaya çıkmıştır, ve hangi yeni düzenlemeler eski çöküş modellerine tekrar kavuşacaklar.

## 概念(Könce)

### Bir paragraf içinde konuşma eylemleri)

Austin, bazı cümlelerin dünyayı tanımlamasını değil, dünyayı değiştirmeyi amaçladığını belirtti. Suçlarını dünya için ifade etmeleri için ifade etti.

### FIPA'nın yirmi türü, bölüm listesi

| 施为类型（Performative） | 意图 |
|---|---|
| `inform` | “我告诉你 P 为真” |
| `request` | “我请求你执行 X” |
| `query-if` | “P 为真吗？” |
| `query-ref` | “X 的值是什么？” |
| `propose` | “我提议我们执行 X” |
| `accept-proposal` | “我接受该提案” |
| `reject-proposal` | “我拒绝该提案” |
| `agree` | “我同意执行 X” |
| `refuse` | “我拒绝执行 X” |
| `confirm` | “我确认 P 为真” |
| `disconfirm` | “我否认 P” |
| `not-understood` | “你的消息无法解析” |
| `cfp` | “征集关于 X 的提案” |
| `subscribe` | “X 变化时通知我” |
| `cancel` | “取消正在进行的 X” |
| `failure` | “我尝试了 X，但失败了” |

完整列表见 `fipa00037.pdf`(FIPA ACL 消息结构) ∼重点不是背诵,而是认识到其中的每一项都应应 LLM 协议最终会重新加入一种原语 (Büyük) ∼

### 标准 FIPA-ACL 消息(Kanonik FIPA-ACL mesajı)

```
(inform
  :sender       agent1@platform
  :receiver     agent2@platform
  :content      "((price IBM 83))"
  :language     SL0
  :ontology     finance
  :protocol     fipa-request
  :conversation-id   conv-42
  :reply-with   msg-17
)
```

七个字段承载协议信封(Mülyk), bir字段(`content`) yüklenmesi geçerli yüklenmesi (Payload) ∼ kalan kısımlar, her seferinde JSON protokolü için yeniden çalıştırılmaktadır,

### 两个传统平台 (İki eski platform)

**JADE**(Java Agent Development Framework, 19992020 年代) en çok FIPA 兼容运行时时──智能体继承基类、交换 ACL 消息、在容器内运行,并通过行为(Behavior) 协调──交互协议库提供契约网、订阅通知、条件请求和提议接受协议──

**JACK**(Agent Oriented Software, Commercial Products) on FIPA 消息之上强调信念-愿望-意图(İman-İsteye-İsteye-İsteye, BDI)推理──形式化程度更高,采用者更少──

Web 技术接管多智能体使用例后, ikisi de çöküşe doğru ilerliyor──MCP 和 A2A 2026 yılının kullanım zamanı容器──

### FIPA neden düştü ?

- **本体开销（Ontology overhead）。**FIPA  要求使用共享本体解析 `content` Online uyumlu bir süreçtir. Web ise HTTP + JSON'u doğrudan kullanır.
- **无人采用的形式语义（Formal semantics）。**语义语言 (Semantic Language,SL) ciddi gerçek değer koşullarını verir, ancak çoğu üretim sistemi özgür biçim içerik kullanır, biçimlendirme kurallarını göz ardı eder.
- **工具锁定（Tooling lock-in）。**JADE 仅支持Java;JACK 是商业产品──多语言团队绕开了两者──
- **互联网技术栈胜出。**REST, daha sonra JSON-RPC ve gRPC olarak ACL'nin aktarım yöntemini değiştirdi.

### LLM 复兴是轻量版 FIPA(LLM yeniden canlanması FIPA-lite)

FIPA'yla karşılaştırıldığında`request`MCP ile`tools/call`- ...

```
(request                                {
  :sender  agent1                         "jsonrpc": "2.0",
  :receiver tool-server                   "method":  "tools/call",
  :content "(lookup stock IBM)"           "params":  {"name":"lookup_stock",
  :ontology finance                                   "arguments":{"symbol":"IBM"}},
  :conversation-id c42                    "id": 42
)                                        }
```

Aynı şifreler, farklı dil biçimleri, ikisi de taşınmaktadır: kim gönderir, kime gönderir, kim gönderir, kim gönderir, kim gönderir, kim gönderir, kim gönderir, kim gönderir, kim gönderir, kim gönderir, kim gönderir, kim gönderir, kim gönderir, kim gönderir, kim gönderir, kim gönderir, kim gönderir, kim gönderir, kim gönderir, kim gönderir, kim gönderir, kim gönderir, kim gönderir, kim gönderir, kim gönderir, kim gönderir, kim gönderir, kim gönderir, kim gönderir, kim gönderir, kim gönderir, kim gönderir, kim gönderir, kim gönderir, kim gönderir, kim gönderir, kim gönderir, kim gönderir, kim gönderir, kim gönderir, kim gönderir, kim gönderir, kim gönderir, kim gönderir, kim gönderir, kim gönderir, kim gönderir, kim gönderir, kim gönderir, kim gönderir, kim gönderir, kim gönderir, kim gönderir, kim gönderir, kim gönderir, kim gönderir, kim gönderir, kim gönderir, kim gönderir, kim gönderir, kim gönderir, kim gönderir, kim gönderir, kim gönderir, kim gönderir, kim gönderir, kim gönderir, kim gönderir, kim gönderir, kim gönderir, kim gönderir, kim gönderir, kim gönderir, kim gönderir, kim gönderir, kimine, kim gönderir, kimine, kimine, kimine, kimine, kimine, kim gönderir, kimine, kimine, kimine, kimine, kimine, kimine, kimine, kimineineineineineineineineineineineineineineineineineineineineineineineineineineineineineineineineineineineineineineineineineineineineineineineineineineineineineineineineineineineineineineineineineineineineineineineineineineineineineineineineineineineineineineineineineineineineineineineineineineineineineineineineineineineineineineineineineineineineineineineineineineineineineineineineineineineineineineineineineineineineineineineineine

Liu 等人 2025 yılındaki genel tarihleri: MCP、ACP、A2A、ANP,arXiv:2505.02279) açıkça belirttiği bu soyutlama: MCP'nin dil kullanımı araçlarına karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı

### 直说这种权衡(Bayanış, açıkça belirtildi)

**FIPA 提供而现代规范舍弃的内容：**

- 形式语义: kanıtlayabilirim`inform`Gönderenin mesajı inandığını anlamam.
- 标准施为类目录: 不必再争论是否应该有`cancel`- Evet.
- şehit şehit şehit şehit şehit şehit şehit şehit şehit şehit şehit şehit şehit şehit şehit şehit şehit şehit şehit şehit şehit şehit şehit şehit şehit şehit şehit şehit şehit şehit şehit şehit şehit şehit şehit şehit şehit şehit şehit şehit şehit şehit şehit şehit şehit şehit şehit şehitşehitşehitşehitşehitşehitşehitşehitşehitşehitşehitşehitş

**现代规范提供而 FIPA 没有的内容：**

- Tüm modern araçlar ve uyumlu JSON orijinal canlı yükleme
- LLM 无需手工编码本体即可理解的自然语言内容──
- Web 技术传输方式(HTTP、SSE、WebSocket)
- Gerçek zaman MCP`server/discover`A2A 智能体卡片 (Agent Kartı)

Daha kolay gerçekleşen bir şey için daha kolay bir şey için daha kolay bir şey için daha kolay bir şey için daha kolay bir şey için daha kolay bir şey için daha kolay bir şey için daha kolay bir şey için daha kolay bir şey için daha kolay bir şey için daha kolay bir şey için daha kolay bir şey için daha kolay bir şey için daha kolay bir şey için daha kolay bir şey için daha fazla bir şey için daha fazla bir şey için daha fazla bir şey için daha fazla bir şey için daha fazla bir şey için daha fazla bir şey için daha fazla bir şey için daha fazla bir şey için daha fazla bir şey için daha fazla bir şey için daha fazla bir şey için daha fazla.

### 值得移植的交互协议 (portan değerli etkileşim protokolleri)

FIPA yaklaşık 15 çeşit iletişim anlaşması sağladı. Bunlardan üçü LLM'ye uygulanmaktadır:

1. **契约网协议（Contract Net Protocol，CNP）。**管理者发发发 `cfp`(征集提案);竞标者以`propose`响应;管理者接受或拒绝──这是标准任务市场模式 (BİLGİLİŞ)
2. **订阅/通知（Subscribe/Notify）。**订阅者发送 `subscribe`; Publisher in tema değişimi saat gönderme `inform`2026 yılındaki her olayın genel hatası bu düşünceyi benimsemektedir.
3. **条件请求（Request-When）。**条件 Y 成立时执行 X──即带前置条件的延迟行动──2026 yıl对应 olarak devamlı çalışma akım motorundaki延后任务 (tarımlı görev) 阶段 16 · 22 生产扩展) 

Her türden haber modern haber sıralarına doğal olarak görüntülenebilir, HTTP + 轮询 veya SSE 流式传输──

### 舍弃本体会破坏什么 (ontolojiyi bırakınca ne kırılır)

没有共享本体时,智能体从自然语言内容推断含义──2026 yılında kaydedilen bir故障 modeli**语义漂移（Semantic drift）**: iki akıllı vücut aynı kelimeyle`"customer"`) biraz farklı kavramlar olduğunu belirtir, alıcı yanlış yorumlama eylemlerine göre, ancak model denetleyicisi bu mesajı bulmuyor.

Tam bir vücut kullanmamak için:

- Çı`content`JSON Şema kullanın:在线路边界拒绝结构错误――
- 类型化交付物(Tipli eserler,A2A): rejected error模态──
- Bu nedenle, bu tür bir programın içeriği doğal dil olsa da, amaç da içermez.

### 2026 yılının kuralları ve konuşma davranışları geleneksel bir haritalama (Message des spécifications de 2026), konuşma-hareketi mirasına yerleştirilmiştir.

| 现代规范 | FIPA 对应物 | 保留内容 | 舍弃内容 |
|---|---|---|---|
| MCP `tools/call` | `request` | 显式意图、关联标识符 | 形式语义、本体 |
| MCP `resources/read` | `query-ref` | 显式意图、关联标识符 | 形式语义 |
| A2A 任务生命周期 | 契约网 + 条件请求 | 异步生命周期、状态转换 | 形式完备性保证 |
| A2A 流式事件 | 订阅/通知 | 异步推送 | 类型化谓词订阅 |
| CA-MCP 共享上下文 | 黑板（Blackboard，Hayes-Roth 1985） | 多写入者共享内存 | 逻辑一致性模型 |
| NLIP | 自然语言内容 | LLM 原生 | 模式（Schema） |

Bu tabloyu yukarıdan aşağıya okuyun, kural şu: yapı orijinal dilini korumak, biçimlendirme bağını bırakmak, LLM'yi 弥合歧义──

```figure
sw-contract-net
```

## 动手实现(Build It)

`code/main.py`实现了仅使用标准库的FIPA-ACL 转换器──它编码和编码标准ACL 信封,展示每种MCP / A2A 消息形状如何归结为同样七段──演示会:

- Genel olarak, bu konuyla ilgili olarak, bir diğer konuyla ilgili olarak, bir diğer konuyla ilgili olarak, bir diğer konuyla ilgili olarak, bir diğer konuyla ilgili olarak, bir diğer konuyla ilgili olarak, bir diğer konuyla ilgili olarak, bir diğer konuyla ilgili olarak, bir diğer konuyla ilgili olarak, bir diğer konuyla ilgili olarak, bir diğer konuyla ilgili olarak, bir diğer konuyla ilgili olarak, bir diğer konuyla ilgili olarak, bir diğer konuyla ilgili olarak, bir diğer konuyla ilgili olarak, bir diğer konuyla ilgili olarak, bir diğer konuyla ilgili olarak, bir diğer konuyla ilgili olarak, bir diğer konuyla ilgili olarak, bir diğer konuyla ilgili olarak, bir diğer konuyla ilgili olarak, bir diğer bir diğer konuyla ilgili olarak, bir diğer bir diğer konuyla ilgili olarak, bir diğer bir diğerye de bir şekilde, bir diğerye de, bir diğerye de, bir diğerye de, bir diğerye de, bir diğerye de, bir diğerye de, bir diğerye de, bir diğerye de, bir diğerye de, bir diğerye de, bir diğerye de, bir diğerye de, bir de, bir diğerye de, bir de, bir de, bir de, bir de, bir de, bir de, bir de, bir de, bir de, bir de, bir de, bir de, bir de, bir de, bir de, bir de, bir de, bir de, bir de, bir de, bir de, bir de, bir de, bir de, bir de, bir de, bir de, bir de, bir de, bir de, bir de, bir de, bir de, bir de, bir de, bir de, bir de, bir de, bir de, bir de, bir de, bir de, bir de, bir de, bir de, bir de, bir de, bir de, bir de, bir de, bir de, bir de, bir de, bir de, bir de, bir de, bir de, bir de, bir de, bir de, bir de, bir de, bir de, bir de, bir de, bir de, bir de, bir de, bir de, bir de, bir de, bir de, bir de, bir de, bir de, bir de, bir de, bir de, bir de, bir de, bir de,
- FIPA-ACL 解码回现代等价形式を将します.
- Kullanım`cfp`- Evet.`propose`- Evet.`accept-proposal`- Evet.`reject-proposal`, bir yöneticiler ve üç aday arasında yürütülmesini kolaylaştırmak için anlaşmalar yapıldı.

运行:

```
python3 code/main.py
npx tsx code/main.ts
```

输出以并排轨迹显示每条现代消息的2026年 JSON 形式与FIPA-ACL 形式,然后显示一次契约网竞标的往返转换―― aynı şekilde anlaşma orijinal dilde de往返中保留, ancak dil biçimi farklı¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬

## 实际应用(Use It)

`outputs/skill-fipa-mapper.md`Bu yeni protokol kullanmadan önce, bu yeni bir teknik olarak kullanılır.`inform`- Ne ?

## 交付成果(Gemiş Yap)

Bu yüzden, bu konuda bir daha fazla bilgi almak için,

- Her haberin anlamı nedir?
- Arama Cevap ve İptal Cevap için bağlantı tanımlayıcı var mı?
- JSON-RPC、pure text、structured type of delivery items) (JSON-RPC、pure text、structured type of delivery items) (JSON-RPC、pure text、structured type of delivery items) (JSON-RPC、pure text、structured type of delivery items) (JSON-RPC、pure text、structured type of delivery items) (JSON-RPC、pure text, yapılandırılmış türde teslimat türleri)
- 交互协议 eşit vatandaş mı yoksa sen mi baştan başta 契约网'i gerçekleştirmeye çalışıyorsun?
- İki akıllı vücut içeriğin anlamına ayrılığa düştüğünde ne olur?

Yeni bir anlaşma üretim ortamına girmeden önce, tüm bu beş sorunun cevabını kaydetmeli.

## 练习(Eğitimler)

1. 运行  İşlem`code/main.py`, gözlem                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                            `tools/call`- Evet.`resources/read`Ve A2A  görevleri oluşturmak için FIPA 施为类型──
2. Çevreye çıkışlar artıyor`cancel`施为类型,让管理者在竞标期间撤回任务──`cancel`Tekrar deneme ile çözülemeyen bir hata durumu çözmek için ne yapmalıyız?
3. 阅读 FIPA ACL 消息结构(http://www.fipa.org/specs/fipa00037/）第4.14.3 节── seçin bir本课未覆盖的施为类型, modern JSON-RPC 应对物──
4. 阅读 Liu等人的 arXiv:2505.02279──分别列列出 MCP、A2A、ACP、ANP 保留和舍弃的FIPA 施为类型族──
5. Kendi sisteminde.`request`施为类型 `content`字段设计最小 JSON-Schema── saf doğal dille karşılaştırıldığında, bu model ne sağladı, ne de ne ödedi?

## 关键术语(Key Terms)

| 术语 | 常见说法 | 实际含义 |
|------|----------------|------------------------|
| 言语行为（Speech act） | “做事的话语” | Austin/Searle：话语就是行动。ACL 的理论源头。 |
| FIPA | “那个老 XML 东西” | 智能物理智能体基金会（Foundation for Intelligent Physical Agents）。2000 年将 ACL 标准化；2005 年成为 IEEE 计算机学会标准委员会。 |
| 智能体通信语言（Agent Communication Language，ACL） | “智能体通信语言” | FIPA 的信封格式：施为类型 + 内容 + 元数据。 |
| 施为类型（Performative） | “动词” | 消息的意图类别：`inform`、`request`、`propose`、`cfp` 等。 |
| 知识查询与操作语言（Knowledge Query and Manipulation Language，KQML） | “FIPA 的前身” | 1993 年提出，更简单，范围更窄。 |
| 本体（Ontology） | “共享词汇表” | 对内容语言所涉及概念的形式化定义。 |
| SL0 / SL1 | “FIPA 内容语言” | 语义语言（Semantic Language）第 0 与第 1 级，形式化内容语言族。 |
| 契约网（Contract Net） | “任务市场” | 管理者发出 cfp，竞标者提议，管理者接受。标准交互协议。 |
| 交互协议（Interaction protocol） | “消息模式” | 具有已知正确性的施为类型序列，如条件请求、订阅通知等。 |

## 延伸阅读(Daha Fazla Okumak)

- [Liu 等：智能体互操作协议综述（A Survey of Agent Interoperability Protocols: MCP, ACP, A2A, ANP）](https://arxiv.org/html/2505.02279v1):将现代规范与FIPA 传统相联系的 2025 yıl hakimiyet genel tarifi
- [FIPA ACL 消息结构规范（FIPA ACL Message Structure Specification，fipa00037）](http://www.fipa.org/specs/fipa00037/)2000 yıl onaylı bir imtiyaz
- [FIPA 通信行为库规范（FIPA Communicative Act Library Specification，fipa00037）](http://www.fipa.org/specs/fipa00037/):完整施为类型目录
- [MCP 规范（MCP specification）2026-07-28](https://modelcontextprotocol.io/specification/2026-07-28): 当前无状态工具使用中 `request`- Ne ?`query-ref`Bu konuda
- [A2A 规范（A2A specification）](https://a2a-protocol.org/latest/specification/)Modern Zekici Birlikler İçin Çeviri: Modern Smart Body
