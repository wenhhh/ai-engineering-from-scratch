# 混合记忆:向量 + 图 + KV(Yabancı hafıza: vektör + grafik + KV)

> 混合记忆 (Yabanlı bellek)并行运行三种存储:向量用于语义相似度,键值 (KV) için hızlı gerçek sorguları,图用于实体关系推理,再由评分层在检索时融合结果──这是广泛使用的生产外部记忆模式;Mem0(Chhikara 等人,2025) 参考实现之一──

**Type:** Build
**Languages:** Python (stdlib), TypeScript
**Prerequisites:** 阶段 14 · 07（MemGPT）、阶段 14 · 08（Letta 记忆块，Letta Blocks）
**Time:** ~75 分钟

## 学习目标(Eğitim hedefleri)

- 解释为什么单一存储,无论仅向量、仅图还是仅KV,都不足以满足智能体记忆需求――
- Memorandum'un üç çeşit birleştirilmiş depolama ve her türlü optimizasyon hedefi belirlenmiştir.
- Mem0'nun birleşim değerlendirmesini tanımlayın: ilişki, önem, yakınlık ve neden bu bir katılımcı ve bir seviye yapısı değil.
- Oyuncaklar için standart bir kayıt sistemi.`add()`写入全部三种储存,`search()`融合 sonuçları

## 问题(Problem)

Her depolama türü sadece üç sorgudan birine uygundur:

- **语义相似度（Semantic similarity）**Geçen hafta, akıllı bedenlerin hareket etmesi ile ilgili hangi sorunları tartıştık?
- **事实查询（Fact lookup）** User Phone Number is what? KV 优, 量浪费资源,图则过于复杂──
- **关系推理（Relationship reasoning）**Hangi müşteri ortak bir hesaplama kuruluşu?

生产智能体会 aynı toplantıda üç sorgu sormuştur.`add`- Ne ?`search`接接后连接三者, yeniden değerlendirme işlevi onları birleştirmek.

## 概念(Konsep)

### 三种存储并行(Üç tane paralel mağazada)

Mem0(arXiv:2504.19413,2025 年 4 月) 执行`add(text, user_id, metadata)`时:

1. Bu, LLM tarafından yönlendirilmiş bir adımdır.
2. Bu yüzden, her şeyi depolama için kullanın.
3. KV  depoya yazmak,                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                      $O(1)$Sorgulamak.
4. Her olayı bir türden bir kenar yazma depoya yerleştirmek, ilişki sorgularını desteklemek.

执行 `search(query, user_id)`时:

1. K-ge-ge-ge-ge-ge-ge-ge-ge-ge-ge-ge-ge-ge-ge-ge-ge-ge-ge-ge-ge-ge-ge-ge-ge-ge-ge-ge-ge-ge-ge-ge-ge-ge-ge-ge-ge-ge-ge-ge-ge-ge-ge-ge-ge-ge-ge-ge-ge-ge-ge-ge-ge-ge-ge-ge-ge-ge-ge-ge-ge-ge-ge-ge-ge-ge-ge-ge-ge-ge-ge-ge-ge-ge-ge-ge-ge-ge-ge-ge-ge-ge-ge-ge-ge-ge-ge-ge-ge-ge-ge-ge-ge-ge-ge-ge-ge-ge-ge-ge-ge-ge-ge-ge-ge-ge-ge-ge-ge-ge-ge-ge-ge-ge-ge-ge-ge-ge-ge-ge-ge-ge-ge-ge-ge-ge-ge-ge-ge-ge-ge-ge-ge-ge-ge-ge-ge-ge-ge-ge-ge-ge-ge-ge-ge-ge-ge-ge-ge-ge-ge-ge-ge-ge-ge-ge-ge-ge-ge-ge-ge-ge-ge-ge-ge-ge-ge-ge-ge-ge-ge-ge-ge-ge-ge-ge-ge-ge-ge-ge-ge-ge-ge-ge-ge-ge-ge-ge-ge-ge-ge-ge-ge-ge-ge-ge-ge-ge-ge-ge-ge-ge-ge-ge-ge-ge-ge-ge-ge-ge-ge-ge-ge-ge-ge-ge-ge-ge-ge-ge-ge-ge-ge-ge-ge-ge-ge-ge-ge-ge-ge-ge-ge-ge-ge-ge-ge-ge-ge-ge-ge-ge-ge-ge-ge-ge-ge-ge-ge-ge-ge-ge-ge-ge-ge-
2. KV 存储按从查询推导出的 (user_id, type, entity) 键返回直接命中──
3. Arama kurumundan gelen bir depolama.
4. 评分层融合三者──

### 融合评分(Fusion puanlaması)

```
score = w_relevance * relevance(q, record)
      + w_importance * importance(record)
      + w_recency * recency(record)
```

- **相关性（Relevance）**: 量余弦相似度、KV 精确匹配、图路径权重──
- **重要性（Importance）**Yazış sırasında işaret veya öğrenme yoluyla elde edilmek için bazı gerçekler daha önemlidir, örneğin isim, işaret, politika.
- **近期性（Recency）**: Yukarıdaki yazma veya okuma süresine göre indeks düşüşü gerçekleştirmek.

权重按产品调整──聊天智能体提高 `w_recency`, 合规智能体提高 `w_importance`,检索智能体提高 `w_relevance`- Evet.

### Memorandum ve zamanlı düşünce

Mem0g 增加冲突检测器──新事事与已有边矛盾时,已有边标记为无效,但不删除──时态查询,例如用户三月份居住在哪个城市?,遍历指定时间有效的子图──

Bu Letta'nın 失效处理模式 tarafından yaygın olarak yayımlanan bir uyumlu davranış.

### 基准测试数字(Benchmark numaraları)

Mem0 论文报告了以下结果(2025):

- **LoCoMo**(长对话记忆): 91.6
- **LongMemEval**(长时程情景记忆): 93.4
- **BEAM 1M**(1M 词元记忆基准): 64.1

Basitliklere göre, 128k LLM ≠ düzçekim kütle depolama ≠ düzçekim KV ≠ 10 ̊ belki de ∞ sadece basitlik yetersizliği ile seçilen, iş biçimi sadece bir temel olarak; ancak bu rakamlar, birleşim tasarımının kazançlarının küçük bir hata olmadığını göstermektedir.

### 作用域分类(Scope taksonomisi)

Mem0 作用域划分记忆:

- **用户记忆（User memory）**:跨会话持久化, `user_id`- Ne demek istiyorsun?
- **会话记忆（Session memory）**: tek bir yol içinde devamlı varlık
- **智能体记忆（Agent memory）**: Her akıllı vücut örneğinin durumu

Her yazışımda bir etki alanı seçebilirsiniz. Araştırma, her etki alanının ağırlığını ayarlayabilir.

### Bu model nerede çıkabilir?

- **嵌入偏移（Embedding drift）。**Ön yüz kez sorgu doğru bir vektor sonucu gibi görünür, sözcük malzemesi büyüme ve geri dönüşe gider.
- **KV 结构定义无序扩张（KV schema creep）。** `(user_id, type, entity)`Basit görünüyor ama her takım kendi takımını ekliyor.`type`后就不再如此──每季度审计类型集合──
- **图膨胀（Graph explosion）。**Bir gürültülü çekicisi her mesajı 50 条边 限制每次 `add`Bu yüzden, bu kadar çok şey var.

```figure
ae-memory-fusion
```

## 动手实现(Build It)

`code/main.py`Standart库 üç depolama modunu gerçekleştirmek için:

- `VectorStore`:以简单词元重叠相似度代替嵌入──
- `KVStore`: `(user_id, fact_type, entity)`Kısmetli bir kitaptır.
- `GraphStore`:带类型的边 (subject, relation, object, valid)
- `Mem0`:顶层门面(Facade),提供 `add()`- Evet.`search()`、 、 、 、 、 、 、 、 、 、 、 、 、 、 、 、 、 、 、 、 、 、 、 、 、 、 、 、 、 、 、 、 、 、 、 、 、 、 、 、 、 、 、 、 、 、 、 、 、 、 、 、 、 、 、 、 、 、 、 、 、 、 、 、 、 、 、 、 、 、 、 、 、 、 、 、 、 、 、 、 、 、 、 、 、 、 、 、 、 、 、 、 、 、 、 、 、 、 、 、 、 、 、 、 、 、 、 、 、 、 、 、 、 、 、 、 、 、 、 、 、 、 、 、 、 、 、 、 、 、 、 、 、 、 、 、 、 、 、 、 、 、 、     、      、 、      、              、                                                                                                                                                                                           
- Bir çok kullanıcı, bir çok konuşma sohbetinin tam bir örneği

运行:

```
python3 code/main.py
npx tsx code/main.ts
```

输出展示三条独立召回路径和融合后的顶-k---调整 `main()`顶部的评分权重,观察排序变化──

## 实际应用(Use It)

- **Mem0（Apache 2.0）**: kullanılabilir üretim için: Postgres + Qdrant + Neo4j kendiliğinden, veya kullanımı
- **Letta**: çekirdek, hatırı, dosya üç kat;
- **Zep**Bu, bir diğer deyişle, bir diğer deyişle, bir diğer deyişle, bir diğer deyişle, bir diğer deyişle, bir diğer deyişle, bir diğer deyişle, bir diğer deyişle, bir diğer deyişle, bir diğer deyişle, bir diğer deyişle, bir diğer deyişle, bir diğer deyişle, bir diğer deyişle, bir diğer deyişle, bir diğer deyişle, bir diğer deyişle, bir deyişle, bir deyişle, bir deyişle, bir deyişle, bir deyişle, bir deyişle, bir deyişle, bir deyişle, bir deyişle, bir deyişle, bir deyişle, bir deyişle, bir deyişle, bir deyişle, bir deyişle, bir deyişle, bir deyişle, bir deyişle, bir deyişle, bir deyişle, bir deyişle, bir deyişle, bir deyişle, bir deyişle, bir deyişle, bir deyişle, bir deyişle, bir deyişle, bir deyişle, bir deyişle, bir deyişle, bir deyişle, bir deyişle, bir deyişle, bir deyişle, bir deyişle, bir deyişle, bir deyişle, bir de, bir deyişle, bir de, bir deyişle, bir de, bir deyişle, bir de, bir de, bir de, bir de, bir de, bir de, bir de, bir de, bir de, de, de, bir de, de, de, de, de, de, de, de, de, de, de, de, de, de, de, de, de, de, de, de, de, de, de, de, de, de, de, de, de, de, de, de, de, de, de, de, de, de, de, de, de, de, de, de, de, de, de, de, de, de, de, de, de, de, de, de, de, de, de, de, de, de, de, de, de, de, de, de, de, de, de, de, de, de, de, de, de, de, de, de,
- **自定义构建（Custom builds）**Bu durum, bir çekme makinesi gibi kesin bir kontrol gerektiren veya yakın dönemli bir konuşma akıllı vücut gibi bir yükleme ağırlığı kontrol gerektiren bir durum için uygun olacaktır.

## 交付成果(Gemiş Yap)

`outputs/skill-hybrid-memory.md`Ürünler: Hızlılık, Hızlılık, Hızlılık, Hızlılık, Hızlılık, Hızlılık, Hızlılık, Hızlılık, Hızlılık, Hızlılık, Hızlılık, Hızlılık, Hızlılık, Hızlılık, Hızlılık, Hızlılık, Hızlılık, Hızlılık, Hızlılık, Hızlılık, Hızlılık, Hızlılık, Hızlılık, Hızlılık, Hızlılık, Hızlılık, Hızlılık, Hızlılık, Hızlılık, Hızlılık, Hızlılık, Hızlılık, Hızlılık, Hızlılık, Hızlılık, Hızlılık, Hızlılık, Hızlılık, Hızlılık, Hızlılık, Hızlılık, Hızlılık, Hızlılık, Hızlılık, Hızlılık, Hızlılık, Hızlılık, Hızlılık, Hızlılık, Hızlılık, Hızlılık, Hızlılık, Hızlılık

## 练习(Eğitimler)

1. Bu, bir oyuncakın oyuncakların birbiriyle benzerlik göstermesi için kullanılması gereken bir yöntemdir.
2. 添加时态查询:`search(query, as_of=timestamp)` Sadece bu zamana veya daha önce geçerli olan kayıtlara geri dön.
3. 实现冲突检测器:传入事实与图边矛盾时,使旧边失效并记录两者──使用用户居住在柏林 -> 用户居住在柏林测试──
4. 扩展融合评分器,加入 `user_feedback`维度, yani kontrol kayıtları için onay. Nasıl bir akıllı vücut gibi boşlukları nasıl önleyebilir?
5. Mem0 文档(`docs.mem0.ai`Oyuncakların taşınmasını sağlayacak.`mem0`客户端调用, aynı 20 条测试查询比较检索质量──

## 关键术语(Key Terms)

| 术语（Term） | 常见说法 | 实际含义 |
|------|----------------|------------------------|
| 混合记忆（Hybrid memory） | “向量加图加 KV” | 并行写入三种存储，检索时融合 |
| 事实抽取（Fact extraction） | “记忆摄入” | 用 LLM 将文本分解为 (entity, relation, fact) 元组 |
| 融合评分（Fusion scoring） | “相关性排序” | 相关性、重要性、近期性的加权和 |
| 作用域（Scope） | “记忆命名空间” | user / session / agent，决定谁能看到什么 |
| Mem0g | “记忆图” | 带时态有效性的类型化边，用于关系查询 |
| 时态失效（Temporal invalidation） | “软删除” | 将被反驳的边标记为无效，绝不删除 |
| 嵌入偏移（Embedding drift） | “检索腐化” | 向量质量随语料增长而退化，应定期重新嵌入 |

## 延伸阅读(Daha Fazla Okumak)

- [Chhikara 等人，Mem0（arXiv:2504.19413）](https://arxiv.org/abs/2504.19413):原始论文。
- [Mem0 文档（Docs）](https://docs.mem0.ai/platform/overview): üretimi API、SDK、托管云。
- [Packer 等人，MemGPT（arXiv:2310.08560）](https://arxiv.org/abs/2310.08560)Şöyle diyor:
- [Letta，记忆块博客（Memory Blocks）](https://www.letta.com/blog/memory-blocks):同源的三层设计──
