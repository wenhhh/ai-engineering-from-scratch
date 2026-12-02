# Çözüm: Çözüm: Çözüm: Çözüm: Çözüm: Çözüm: Çözüm: Çözüm: Çözüm: Çözüm: Çözüm: Çözüm: Çözüm: Çözüm: Çözüm: Çözüm: Çözüm: Çözüm: Çözüm: Çözüm: Çözüm: Çözüm: Çözüm: Çözüm: Çözüm: Çözüm: Çözüm: Çözüm: Çözüm: Çözüm: Çözüm: Çözüm: Çözüm: Çözüm: Çözüm: Çözüm: Çözüm: Çözüm: Çözüm: Çözüm: Çözüm: Çözüm: Çözüm: Çözüm: Çözüm: Çözüm: Çözüm: Çözüm: Çözüm: Çözüm: Çözüm: Çözüm: Çözüm: Çözüm: Çözüm: Çözüm: Çözüm: Çözüm: Çözüm: Çözüm: Çözüm: Çözüm: Çözüm: Çözüm: Çözüm: Çözüm: Çözüm: Çözüm: Çözüm: Çözüm: Çözüm: Çözüm: Çözüm: Çözüm: Çözüm: Çözüm: Çözüm: Çözüm: Çözüm: Çözüm: Çözüm: Çözüm: Çözüm: Çözüm: Çözüm: Çözüm: Çözüm: Çözüm: Çözüm: Çözüm: Çözüm: Çözüm: Çözüm: Çözüm: Çözüm: Çözüm: Çözüm: Çözüm: Çözüm: Çözüm: Çözüm: Çözüm: Çözüm: Çözüm: Çözüm: Çözüm: Çüzüzüzüzüzüzüzüzüzüzüzüzüzüzüzüzüzüzüzüzüzüzüzüzüzüzüzüzüzüzüzüzüzüzüzüzüzüzüzüzüzüzüzüzüzüzüzüzüzüzüzüzüzüzüzüzüzüzüzüzüzüzüzüzüzüzüzüzüzüzüzüzüzüzüzüzüzüzüzüzüzüzüzüzüz

> 编程智能体能快速实现清晰任务,也能快速实现含糊任务──速度相同,成本不同──

**Type:** Learn + Build
**Languages:** Python（标准库）, TypeScript
**Prerequisites:** 阶段 14 第 31、36 课
**Time:** 约 60 分钟

## 学习目标(Eğitim hedefleri)

- Editörün önüne gelen istek, sınırlı görev çerçevesine dönüştürülmüştür.
- 区分仓库事实、假设与待遇问题──
- 定義允许路径、禁止路径与验证──
- Ne zaman yeterli bilgi varsa, çalışmaya başlayabiliriz.

## 代价高昂的失败 (Çok pahalı bir başarısızlık)

添加重复邮箱保护 听起来具体,实际上否──唯一性属于API、领域服务还是数据库?

Bu tehlikeli durum sadece: tümüyle temizlenebilir, test yapılır, ancak sistemle uyumsuzluğa sahip olmayabilir.

Bu nedenle, programlama akıllı vücut çalışmalarının ilk birimi editör değil, depo kanıtlarının desteklenmesiyle görev çerçevesidir.

## 任务框架 (Task Frame)

Kullanılabilir çerçeve altı bölüm içerir:

| 字段 | 问题 |
|---|---|
| 目标（Goal） | 哪种可观察行为必须改变？ |
| 仓库事实（Repository Facts） | 你在代码、测试、配置或历史中验证了什么？ |
| 允许路径（Allowed Paths） | 变更可以落在哪里？ |
| 禁止路径（Forbidden Paths） | 哪些内容必须保持不动？ |
| 验收证据（Acceptance Evidence） | 哪些命令或观察能够证明目标？ |
| 未知项（Unknowns） | 哪些决定仍需证据或人工判断？ |

Gerçekler kanıt gerektirir. API'nin tekrarlama durumlarına yönelik kullanımı sadece mevcut test veya işleme cihazına yönlendirebilir.

```mermaid
flowchart LR
  R[请求] --> I[检查仓库]
  I --> F[有证据的事实]
  F --> B[有边界的任务框架]
  B --> D{未知项阻碍设计?}
  D -->|是| Q[询问或调查]
  D -->|否| P[规划变更]
```

## 侦察就是寻找约束 (Recognition is a Search for Constraints)

Tüm depoyu okumak zorunda değilsiniz, ancak bu değişimin ilgili bölümlerini bulmalısınız:

1. Bu, bir diğer yöntemdir.
2. En yakın test var.
3. Açık anlaşma veya sıralama biçimi
4. 管理该路径的项目目标命令──
5. 构建与验证命令──
6. 揭示本地模式的相似已完成变更──

Her bir kararın belirgin bir şekilde onaylanmış veya çözülmesi için belirlenmiş bir bilinmeyen projenin olduğu kanıtları varsa, araştırmayı durdurulabilir.

## 未知项不是失败 (Bilmeyenler Başarısızlık değildir)

Bilinmeyen konular, zaten tanımlanmış ve yönetimde yer alan bilgi eksiklikleridir; varsayılanlar, doğrulanmamış durumlarda, bu eksikliği doğrudan yerine cevaplar ile doldurulur.

Her bilinmeyen bölüm için:

- **可发现（Discoverable）：**Depo veya işletim sistemleri cevaplayabilir.
- **可决定（Decidable）：**任务契约授权智能体选择──
- **需人工（Human）：**选择会改变产品行为、成本、风险或公开兼容性──
- **延期（Deferred）：**选择在当前切片外,应纳入非目标──

智能体应继续解决可发现和授权的未知项目── 智能体应继续解决可发现和授权的未知项目── 智能体应继续解决已发现和授权的未知项目── 智能体应继续解决可发现和授权的未知项目── 智能体应继续解决可发现和授权的未知项目── 智能体应继续解决可发现和授权的未知项目── 智能体应继续解决可发现和授权的未知项目── 智能体应继续解决可发现的未知项目── 智能体应继续解决可发现的未知项目── 智能体应继续解决可发现的未知项目── 智能体应暂停的未知项目──

## 实现前定义验收 (İşlenmeden önce kabul)

Önceden yazılmış kanıt programı, yeniden yazılmış değişiklikler.

- 聚焦的单元或集成测试命令;
- 指定视口与预期状态的浏览器操作流程;
- 网络请求与确切响应契约;
- 带值'nın performans ölçümü;
- 确认未改动无关文件的范围检查──

测试通过不是证据计划──应指明权威测试及其支持的主张──

## 动手实现(Build It)

实验创建 `TaskFrame`, verification its boundaries with evidence,并写入 `outputs/task-frame.md`- Evet.

Bu ders başlıklı:

```bash
python3 code/main.py
npx tsx code/main.ts
python3 -m unittest discover code/tests -v
```

Örnekleri dört şekilde bozabilirsiniz: hedefleri kaldırmak, bir gerçekliğin kanıtlarını kaldırmak, yolların üstesinden gelmesini yasaklamak, onaylama emirlerini kaldırmak, onaylayıcıların her çerçeveyi farklı nedenlerle reddetmeleri gerekir.

## "Bu gerçek deposturada kullanın "

要求智能体编辑前:

1. Amacını yazma, değil, bir davranış haline getirmek.
2. 记录两三项带确实证据的事实――
3. 指定最小允许路径集合──
4. Yasak yazılar mı yazıyor?
5. 写出能关闭任务的命令或观察──
6. Yapılan kararlara göre henüz yeterli bir karar verilmedi.

Çerçeve bir ekran içine yerleştirilmelidir. Eğer yerleştirilmezse, görevler birçok bağımsız olarak doğrulanabilir değişim içerebilir.

## 练习(Eğitimler)

1. Kendi depolarında gerçek bir hata tanımlama görevi için, ama çözüm önermiyor.
2. 找出框架中实际上是假设的一个主张,证据的替代之而用.
3. Bir yapay cevap ekle ve cevap açık anlaşmanın bilinmeyen yönlerini değiştirecektir.
4. Bir geniş yolun en küçük güvenlik topluluğuna ayrılması için izin verilmesini sağlar.
5. On accept proof in­cluding the scope of credentials:

## 延伸阅读(Daha Fazla Okumak)

- [Nuseibeh 与 Easterbrook：需求工程路线图（Requirements Engineering: A Roadmap）](https://www.cs.toronto.edu/~sme/papers/2000/ICSE2000.pdf), belirlenmiş gerçeklik hedeflerinin ve sürekli değişen bağların nasıl gerçekleştirileceğini tartışmak.
- [Yang 等：SWE-agent，智能体与计算机接口实现自动化软件工程（SWE-agent: Agent-Computer Interfaces Enable Automated Software Engineering）](https://arxiv.org/abs/2405.15793)Programlama akıllı vücut çevresindeki arayüzün etkinliğini değiştirdiğine dair kanıtlar sunar.

## 保留产物(Neyi saklarsınız)

Kalmak`outputs/task-frame.md`Bu, bir sonraki sınıfın girişidir, ve zaman çerçevesinin bir kanıtlı destekleme planı haline gelecektir.
