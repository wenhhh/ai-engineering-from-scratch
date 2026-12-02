# 記憶块与休眠时计算(Hotusu Bloks ve Uyku Zamanı Hesaplaması)

> Hatıraları her türlü kullanışlı yollara ayırmak, bir model tarafından doğrudan düzenlenebilen bir hatıra parçası olarak yapılandırmak; ana akıllı vücut boşluğunda, uyku sırasında akıllı vücut farklı bir şekilde bütünleşen bir hatıra olarak; bu iki tasarım, hatıraların tek bir sohbetle sınırlı kalmasına izin verir.

**Type:** Build
**Languages:** Python (stdlib), TypeScript
**Prerequisites:** 阶段 14 · 07（MemGPT）
**Time:** ~75 分钟

## 学习目标(Eğitim hedefleri)

- Letta'nın üç anı seviyesini anlatın: çekirdek (core) 、 hatırlama (recall) 、 arşiv (archival) 、 ve onların rolü
- 解释记忆块模式:用户块(Human block) 角色设定块(Persona block) ve user self definition block = eşdeğer bir 带类型对象──
- 描述什么是休眠时计算 (休眠时计算)                                                                                                                                                                                                                                                        
- 实现脚本化双智能体循环,主智能体响应应用户,休眠时智能体在轮次之间整合记忆块──

## 问题(Problem)

MemGPT (第 07 课) gerçek içi kontrol akışını çözdü, ancak üretim sırasında üç sorun ortaya çıktı:

1. **延迟（Latency）。**Her bir bellek işleminin önemli bir yolu vardır. Eğer kullanıcı beklerken akıllı vücut da kesmek zorunda kalırsa, sonuçta, son gecikme (Tail latency) artacaktır.
2. **记忆腐化（Memory rot）。**写入不断积累,被反驳的事实仍然保留,检索被过时内容淹没──
3. **结构丢失（Structure loss）。**平面归档存储不能表达用户块始终在提示词中;角色设定块始终在提示词中;任务块按会话变换──

Letta(letta.com) orijinal MemGPT projesinin 2024 yılında kullanıldığı platform adı, makalede mode hala MemGPT olarak adlandırılır; 2026 yılında Letta V1 yeniden yazılması ise daha sonra bağımsız bir adımdır.

## 概念(Konsep)

### Üç katlı seviyeler

| 层级 | 范围 | 存放位置 | 写入者 |
|------|-------|----------------|------------|
| 核心（Core） | 始终可见 | 主提示词内部 | 智能体工具调用 + 休眠时重写 |
| 回忆（Recall） | 对话历史 | 可检索 | 自动记录轮次 |
| 归档（Archival） | 任意事实 | 向量 + KV + 图 | 智能体工具调用 + 休眠时摄入 |

MemGPT'nin çekirdek anısı, hatırı aşaması, dialog缓冲区及被驱逐的尾部,归档层是外部储存―― bu bölünme MemGPT'nin iki aşaması olan çoklu sorumluluk taşıma sorunu ortadan kaldırmıştır.

### 记忆块(Hatırlama blokları)

块是核心层中带类型、持久、可编辑的章节──原 MemGPT 论文两个定义:

- **用户块（Human block）**Kullanıcı Hakkında Gerçekler:
- **角色设定块（Persona block）**Bilge bedenin kendi kendine kavramı, örneğin:

Letta tarafından kullanıcının kendi kendini tanımlaması için yayımlandı.`Task`块、保存代码库事实 `Project`块、保存硬约束的 `Safety`块── her blok var `id`- Evet.`label`- Evet.`value`- Evet.`limit`(字符上限)`description`(Let the model know how to edit it)

块可通过工具接口编辑:

- `block_append(label, text)`
- `block_replace(label, old, new)`
- `block_read(label)`
- `block_summarize(label)`: basınç, yukarı sınırına yakın bir blok

### 休眠时计算 (Uyku zamanı hesaplama)

Letta 2025 yılında bu kapasiteyi arttırdı: Key Path dışında ikinci akıllı vücut çalıştırmak.`learned_context`写入共享块,并整合归档记录或使其失效──

Bu durumdan kaynaklanan özellikler şunlardır:

- **没有延迟代价（No latency cost）。**主响应无需等待记忆操作──
- **允许使用更强模型（Stronger model allowed）。**休眠時智能体 daha pahalı, daha yavaş bir model kullanabilir çünkü gecikme kısıtlaması yoktur.
- **自然的整合时机（Natural consolidation window）。**Kullanıcı beklemiyorsa, devam et ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇

Bu biçim insana benzer: önce görev yapın, uykuya dalın, uzun süreli hafızanız geceleri yavaş yavaş güçlenir.

### Doğal düşünce)

Letta V1`letta_v1_agent`2026'da kullanılmadı.`send_message`/ kalp atıp içe bağlan `Thought:`词元,转向原生推理――Responses API(OpenAI) 和带扩展思考的 Messages API(Antropic) in独立通道输出推理,并跨轮次透传;生产环境中跨供应商传递时采用加密――控制循环仍然是 ReAct――思考轨迹成为结构的一部分,而不是提示词形式的文本――

### Bu model nerede çıkabilir?

- **块膨胀（Block bloat）。**无限调用 `block_append` çok yakında üst sınırlara ulaşır.                                                                                                                                                                                                                                                          
- **静默偏移（Silent drift）。**Hucukluk sırasında akıllı ağırlık yazıyor, ana akıllı vücut hiç fark etmiyor.
- **整合投毒（Poisoned consolidation）。**休眠時智能体 saldırganın erişilebilir içeriği işleme sonrasında çekirdek aşama yazır.

```figure
memory-blocks
```

## 动手实现(Build It)

`code/main.py`实现:

- `Block`:id、etiket、değer、 sınır、töküm¬leme¬
- `BlockStore`:增删改查(CRUD) `near_limit(label)`Yardımcı yöntem.
- İki tane akıllı beden:`PrimaryAgent`İşleme sırası,`SleepTimeAgent`Bu arada bir araya geliyoruz.
- 轨迹展示三轮对话及块写入,再展示一次休眠时处理,对块进行总结并使一个过时事实失效──

运行:

```
python3 code/main.py
npx tsx code/main.ts
```

Kayıtlar sorumluluk bölümü gösterir: Başlıca sıralarda hızlı yanıtlama ve orijinal yazım, uyku sırasında işleme ve temizleme sorumluluğu oluşturur.

## 实际应用(Use It)

- **Letta**(letta.com) referans gerçekleştirmek, kullanmak veya kullanmak için kullanılabilir.
- **Claude Agent SDK 技能（Skills）**Görebilme: Bilgi: Bilgi: İsimlendirme, Versiyon, Çekilme, Bilgi: Bilgi: Bilgi: Bilgi: Bilgi: Bilgi: Bilgi: Bilgi: Bilgi: Bilgi: Bilgi: Bilgi: Bilgi: Bilgi: Bilgi: Bilgi: Bilgi: Bilgi: Bilgi: Bilgi: Bilgi: Bilgi: Bilgi: Bilgi: Bilgi: Bilgi: Bilgi: Bilgi: Bilgi: Bilgi: Bilgi: Bilgi: Bilgi: Bilgi: Bilgi: Bilgi: Bilgi: Bilgi: Bilgi: Bilgi: Bilgi: Bilgi: Bilgi: Bilgi: Bilgi: Bilgi: Bilgi: Bilgi: Bilgi: Bilgi: Bilgi: Bilgi: Bilgi: Bilgi: Bilgi: Bilgi: Bilgi: Bilgi: Bilgi: Bilgi: Bilgi: Bilgi: Bilgi: Bilgi: Bilgi: Bilgi: Bilgi: Bilgi: Bilgi: Bilgi: Bilgi: Bilgi: Bilgi: Bilgi: Bilgi: Bilgi: Bilgi: Bilgi: Bilgi: Bilgi: Bilgi: Bilgi: Bilgi: Bilgi: Bilgi: Bilgi: Bilgi: Bilgi: Bilgi: Bilgi: Bilgi: Bilgi: Bilgi: Bilgi: Bilgi: Bilgi: Bilgi: Bilgi: Bilgi: Bilgi: Bilgi: Bilgi: Bilgi: Bilgi: Bilgi: Bilgi: Bilgi: Bilgi: Bilgi: Bilgi: Bilgi: Bilgi: Bilgi: Bilgi: Bilgi: Bilgi: Bilgi: Bilgi: Bilgi: Bilgi: Bilgi: Bilgi: Bilgi: Bilgi: Bilgi: Bilgi: Bilgi: Bilgi: Bilgi: Bilgi: Bilgi: Bilgi: Bilgi: Bilgi: Bilgi: Bilgi: Bilgi: Bilgi: Bilgi: Bilgi: Bilgi: Bilgi: Bilgi: Bilgi: Bilgi: Bilgi: Bilgi: Bilgi: Bilgi: Bilgi: Bilgi: Bilgi: Bilgi: Bilgi: Bilgi: Bilgi: Bilgi: Bilgi: Bilgi: Bilgi: Bilgi: Bilgi:
- **自定义构建（Custom builds）**适合希望掌握后端存储的团队──采用Letta API 契约,方便后迁──

## 交付成果(Gemiş Yap)

`outputs/skill-memory-blocks.md`Letta'nın blok sistemleri, güvenlik kuralları ve bağlantı bağlantıları dahil olmak üzere, istisnasız çalışmalar sırasında üretilen.

## 练习(Eğitimler)

1. 添加 `block_summarize`工具,在 `near_limit`返回 true 时, model üretilen özetin yerine blok değeri kullanın. Hangi 触发值 aynı zamanda özetin kullanımı ve blok özetini en iyi şekilde azaltır?
2. Dosyaların Huyunlama Zamanında Yapılması için:文本词元重叠 >90% の两条记录合并为一条.
3. Çekilme ve farklılıkların kaydedilmesi için`block_history(label)`, Let the people know why forget X🏼
4. Bu nedenle, bu yazılar, bir diğer yazıcıya da ait olabilir.
5. Letta API kullanmak için örneği göç edeceğim`letta_v1_agent`(■) Blokların yapısı tanımı (■) Şema) Ne değişmiştir?

## 关键术语(Key Terms)

| 术语（Term） | 常见说法 | 实际含义 |
|------|----------------|------------------------|
| 记忆块（Memory block） | “可编辑提示词章节” | 核心记忆中带类型、持久、可由 LLM 编辑的片段 |
| 用户块（Human block） | “用户记忆” | 关于用户的事实，固定在核心层 |
| 角色设定块（Persona block） | “智能体身份” | 自我概念、语气、约束，固定在核心层 |
| 休眠时计算（Sleep-time compute） | “异步记忆工作” | 第二个智能体在关键路径之外进行整合 |
| 核心 / 回忆 / 归档（Core / Recall / Archival） | “层级” | 三层记忆划分：始终可见 / 对话 / 外部 |
| 块上限（Block limit） | “容量上限” | 每块的字符限制，会强制触发总结 |
| 原生推理（Native reasoning） | “思考通道” | 提供商级推理输出，不是提示词级 `Thought:` |
| 已学习上下文（Learned context） | “休眠输出” | 休眠时智能体写入共享块的事实 |

## 延伸阅读(Daha Fazla Okumak)

- [Letta，记忆块博客（Memory Blocks）](https://www.letta.com/blog/memory-blocks)Bu da bir şey.
- [Letta，休眠时计算博客（Sleep-time Compute）](https://www.letta.com/blog/sleep-time-compute)Bu da bir şey.
- [Letta，重新设计智能体循环（Rearchitecting the Agent Loop）](https://www.letta.com/blog/letta-v1-agent)Bir de tekrar yazmak için.
- [Packer 等人，MemGPT（arXiv:2310.08560）](https://arxiv.org/abs/2310.08560)Çıkış:
