# 构建有证支的执行计划(Evidence-Based Execution Plan oluşturun)

> Plan daha güzel bir bekleme listesi değil, bir değişim çizgisidir: Her değişimin bir sebebi vardır, her son noktasının bir sonucu vardır.

**Type:** Learn + Build
**Languages:** Python（标准库）, TypeScript
**Prerequisites:** 阶段 14 第 43 课
**Time:** 约 65 分钟

## 学习目标(Eğitim hedefleri)

- Görev çerçevesini, temel ve tamamlama kanıtına sahip çalışma projelerine dönüştürmek.
- Bu, bir ilişkiyi anlatmak yerine bir anlatımdır.
- 编辑前检测缺失事实、未知依赖和环路──
- 区分可同时运行与必须等待的步骤──

## 智能体计划为何失败 (Agent Planları Neden Başarısız Oldu)

薄弱计划只是用未来时重复请求:

1. 更新API♪
2. 添加测试──
3. Yeni bir makale.

Bu liste, araştırmaların bu dosyaları neden değiştirilmesi gerektiğini, hangi anlaşmaların önce değişmesi gerektiğini ve hangi işlerin başlatabileceğini belirtmez.

Güvenilir bir plan her bir çalışma için beş şeyi belirlemeli:

| 承诺 | 用途 |
|---|---|
| 标识符（Identifier） | 依赖与交接中的稳定引用 |
| 变更（Change） | 最小行为或契约变更 |
| 依据（Evidence） | 支持变更的仓库事实 |
| 依赖（Dependencies） | 必须先成立的工作 |
| 证明（Proof） | 关闭工作项的确切检查 |

## Önceden planlama, yeniden planlama gerçekleşmesi)

Birçok bölüm aynı davranışa bağlı olduğunda, önce bu davranışı tanımlamalıdır. Böylece, test, gerçekleştirim, dosya ve entegrasyon bir anlaşmayı paylaşır, kendi aralarında çatışmaların oluşmasını önler.

```mermaid
flowchart LR
  C[契约] --> I[实现]
  C --> D[文档]
  I --> G[集成关卡]
  D --> G
```

Bu, birleştirilen ve yapıldığı bir anlaşmanın ardından, birleştirilen ve yapılmış bir anlaşmanın ardından, birleştirilen ve yapılmış bir anlaşmanın ardından, birleştirilen bir anlaşmanın gerçekleşmesi ve yapılması ile birlikte ilerlemesi, birleştirilme ve beklenme şeklinde bir süreçtir.

## 证据改变计划 (Evidence Changes the Plan)

仓库证据不是装饰,应能改变工作:

- 现有辅助函数使计划中的新抽象不再需要──
- 兼容性测试迫使计划增加迁移步骤──
- 部署约束使数据模式 (Şema) 变更) başka bir görevden geçmek zorunda.
- Açık cevap türü değişimleri gerçekleştirmek ve dosyaların sırasıyla

Eğer kanıt planı değiştiremezse, bu kararın temeli olmayabilir.

## 为中断设计 (Kırıklama için tasarlanmıştır)

编程智能体会话会意外结束――可恢复计划的工作项足够小,让另一次会话能判断:

- 哪项已完成;
- 哪项证明已运行;
- 哪些产品改变了;
- 哪些依赖现已解除阻塞;
- Son güvenlik işi ne?

Sadece sohbette bir çizgi çerçeveye kodlama durumu koyma.

## 计划验证(Plan Validasyonu)

Aşağıdaki durumlar ortaya çıktı:

- 标识符重复;
- 工作项没有依据;
- 工作项未完成证明;
- Bilinmeyen çalışmalara dayalı;
- 图中存在环路;
- Önemsizliği çözmeden önce, ilk geri dönüşü olmayan hareketi gerçekleştirdik.

Önceki beş şey mekanik inceleme. Son bir şey karar vermesi gerekiyor.

## 动手实现(Build It)

`code/main.py`Bu nedenle, bu işlerin yapılması için, işlerin yapılması için, işlerin yapılması için, işlerin yapılması için, işlerin yapılması için, işlerin yapılması için, işlerin yapılması için, işlerin yapılması için, işlerin yapılması için, işlerin yapılması için, işlerin yapılması için, işlerin yapılması için, işlerin yapılması için, işlerin yapılması için, işlerin yapılması için, işlerin yapılması için, işlerin yapılması için, işlerin yapılması için, işlerin yapılması için, işlerin yapılması için, işlerin yapılması için, işlerin yapılması için, işlerin yapılması için, işlerin yapılması için, işlerin yapılması için, işlerin yapılması için, işlerin yapılması için, işlerin yapılması için, işlerin yapılması için, işlerin yapılması için, işlerin yapılması için, işlerin yapılması için, işlerin yapılması için, işlerin yapılması için, işlerin yapılması için, işlerin yapılması için, işlerin yapılması için, işlerin yapılması için, işlerin yapılması için, yapılması için, yapılması için, yapılması gereken, yapılması gereken, yapılması gereken, yapılması gereken, yapılması gereken, yapılması gereken, yapılması,`outputs/evidence-plan.json`- Evet.

运行:

```bash
python3 code/main.py
npx tsx code/main.ts
python3 -m unittest discover code/tests -v
```

Örneğin üç dalga oluşur. Öncelikle anlaşmayı tanımlar, sonra da anlaşmayı gerçekleştirir, sonra da birleştirilmiş bir bağlantı kurar.

## Programlama akıllı vücut ile birlikte kullanın

让智能体在修改文件前产出计划──审查三件事:

1. Her yol ve davranışın bir depo tanıtımı vardır.
2. Her iş için bir kesin bir sonuç vardır.
3. Bu, bağımlılık belirsizliği çözülene kadar pahalı veya geri dönüşü olmayan bir iş olarak devam edecektir.

批准的是计划,而非会小心的含糊承诺──

## 练习(Eğitimler)

1. İsmancı olarak onaylanmış bir göç işi ekle­
2. 创建环路,并解释其背后隐藏的产品分歧──
3. 拆分一个包含两条证明命令的工作项──
4. İkinci dalga çalışması için bir tane ekle­le­bilir ve mevcut iki bölümün çalışmalarına değinmez.
5. Planı Markdown için yaptırırken JSON'u gerçek kaynak olarak saklarız.

## 延伸阅读(Daha Fazla Okumak)

- [Nuseibeh 与 Easterbrook：需求工程路线图（Requirements Engineering: A Roadmap）](https://www.cs.toronto.edu/~sme/papers/2000/ICSE2000.pdf), hedefleri, düzenleri, anlaşma ve gelişme arasındaki generasyon ilişkileri tartışmak.
- [Barry Boehm：软件开发与改进的螺旋模型（A Spiral Model of Software Development and Enhancement）](https://dl.acm.org/doi/10.1145/12944.12948), risk giderme ve sabit olmayan linear sırayla düzenleme geliştirme etrafında tartışmak.

## 保留产物(Neyi saklarsınız)

Kalmak`outputs/evidence-plan.json`Bu, bir sonraki derslerde bir komisyon anlaşması olacak.
