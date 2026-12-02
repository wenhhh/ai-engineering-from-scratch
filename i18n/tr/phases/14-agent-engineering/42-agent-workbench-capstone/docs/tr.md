# 综合项目:交付可复用智能体工作台包(Capstone: Bir Yeniden Kullanılabilir Ajan Çalışma Masa Paketi Gönder)

> Bu küçük öğrenme yolu, herhangi bir depoya yerleştirilebilir bir paket olarak oluşturulur.`cp -r`Bu programın başarısı için bir proje yapıldı.

**Type:** Build
**Languages:** Python（标准库）, TypeScript
**Prerequisites:** 阶段 14 · 31 至 14 · 41
**Time:** 约 75 分钟

## 学习目标(Eğitim hedefleri)

- 将七项工作台支能力 (Yükleme Yüzeyleri) 打包进一个即插即用目录──
- 固定结构定义(Schema) 、脚本与模板,让新仓库获得已知良好基线──
- 添加一个以等方式安装工作台包的安装脚本──
- Hangi içeriği içerdiğini, hangi içermediğini belirlerken, ayrıntılı bir şekilde belirler.
- ✓ Bir kez akıllı bedenin yardımıyla depo değişimlerini göstermek, ayrıca denetçinin geri dönüşü sağlayabileceği kanıtları eklemek.

## 问题(Problem)

散落在Google Doc、聊天历史和三份只记得一半脚本里的工作台,每季都重建──解决办法是版本化工作台包:一个包含支能力、结构定义(Schema) 、脚本和单命令安装器的仓库或目录──

Bu ders bitince, disk üzerinde olacak.`outputs/agent-workbench-pack/`Ve onu istediğin depoya koy.`bin/install.sh`- Evet.

## 概念(Konsep)

```mermaid
flowchart TD
  Pack[agent-workbench-pack/] --> Docs[AGENTS.md + docs/]
  Pack --> Schemas[schemas/]
  Pack --> Scripts[scripts/]
  Pack --> Bin[bin/install.sh]
  Bin --> Repo[目标仓库]
  Repo --> Surfaces[七项工作台支撑能力（Workbench Surfaces）全部接通]
```

### Paket düzenini)

```
outputs/agent-workbench-pack/
├── AGENTS.md
├── docs/
│   ├── agent-rules.md
│   ├── reliability-policy.md
│   ├── handoff-protocol.md
│   └── reviewer-rubric.md
├── schemas/
│   ├── agent_state.schema.json
│   ├── task_board.schema.json
│   └── scope_contract.schema.json
├── scripts/
│   ├── init_agent.py
│   ├── run_with_feedback.py
│   ├── verify_agent.py
│   └── generate_handoff.py
├── bin/
│   └── install.sh
└── README.md
```

### 纳入与排除(Ne kalır, ne kalır)

纳入:

- 支能力的结构定义 (Skeması) 它们就是契约──
- Bu dört yazı.
- Dört dosya. Bunlar kural ve değerlendirme standartları.

排除:

- 项目专属任务──任务属于目标仓库看板,不属于工作台包──
- 厂商 SDK 调用──工作台包不依赖框架──
- Giriş açıklaması: Paket, ekip içinde yer almadan, mevcut giriş malzemelerinin yanında yerleştirilir.

### 安装器 (Satıcı)

Bir kısaca.`bin/install.sh`(Yada `bin/install.py`):

1. Hiç .`--force`时拒绝覆盖已有工作台包──
2. Bu paketleri hedef depoya nakledeceğim.
3. Eğer varsa`.github/workflows/`- Evet.
4. 打印后续步骤:填写看板、设置验收命令、运行初始化脚本──

### 版本管理(Versioning)

Çekip götür .`VERSION`文件── needs to be moved 结构定义升级与脚本变更提升主版本; 仅文档变更提升补丁版本──目标仓库的 文件── 文件── 文件── 文件── 文件── 文件── 文件── 文件── 文件── 文件── 文件── 文件── 文件── 文件── 文件── 文件── 文件── 文件── 文件── 文件── 文件── 文件── 文件── 文件── 文件── 文件── 文件── 文件── 文件── 文件── 文件── 文件── 文件── 文件── 文件── 文件── 文件── 文件── 文件── 文件── 文件── 文件── 文件── 文件── 文件── 文件── 文件── 文件── 文件── 文件── 文件── 文件── 文件── 文件── 文件── 文件── 文件── 文件── 文件── 文件── 文件── 文件── 文件── 文件── 文件── 文件── 文件── 文件── 文件── 文件── 文件── 文件── 文件── 文件── 文件── 文件── 文件── 文件── 文件── 文件── 文件── 文件──  文件──   文件`agent_state.json`记录初始化时使用的包版本──

```figure
wb-pack-install
```

## 动手实现(Build It)

`code/main.py`Dersin yanında bir araya gelmek`outputs/agent-workbench-pack/`,Bugün yolun önündeki derslerin yapısal tanımını, baskı içeriği olarak senaryo ve hazırlanmış belgeyi oluşturur.

运行:

```
python3 code/main.py
npx tsx code/main.ts
```

脚本复制各支能力所需文件并固定其版本,写入 README,印包目录树,并以退出码 0 退出──重跑具有等性──

## 实际生产中的模式 (Bölümdeki üretim biçimleri)

工作台包 sadece 分叉 更新 更新 更新 更新 更新 更新 更新 更新 更新 更新 更新 更新 更新 更新 更新 更新 更新 更新 更新 更新 更新 更新 更新 更新 更新 更新 更新 更新 更新 更新 更新 更新 更新 更新 更新 更新 更新 更新 更新 更新 更新 更新 更新 更新 更新 更新 更新 更新 更新 更新 更新 更新 更新 更新 更新 更新 更新 更新 更新 更新 更新 更新 更新 更新 更新 更新 更新 更新 更新 更新 更新 更新 更新 更新 更新 更新 更新 更新 更新 更新 更新 更新 更新 更新 更新 更新 更新 更新 更新 更新 更新 更新 更新 更新 更新 更新 更新 更新 更新 更新 更新 更新 更新 更新 更新 更新 更新 更新 更新 更新 更新 更新 更新 更新 更新 更新 更新 更新 更新 更新 更新 更新 更新 更新 更新 更新 更新 更新 更新 更新 更新 更新 更新 更新 更新 更新 更新 更新 更新   更新  更新      更新  更新    更新         更新           更新                                                                                                                                                                                    

**`VERSION` 是契约，不是营销。**Başlıklı: Başlıklı: Başlıklı: Başlıklı: Başlıklı: Başlıklı: Başlıklı: Başlıklı: Başlıklı: Başlıklı: Başlıklı: Başlıklı: Başlıklı: Başlıklı: Başlıklı: Başlıklı: Başlıklı: Başlıklı: Başlıklı: Başlıklı: Başlıklı: Başlıklı: Başlıklı: Başlıklı: Başlıklı: Başlıklı: Başlıklı: Başlıklı: Başlıklı: Başlıklı: Başlıklı: Başlıklı: Başlıklı: Başlıklı: Başlıklı: Başlıklı: Başlıklı: Başlıklı: Başlıklı: Başlıklı: Başlıklı: Başlıklı: Başlıklı: Başlıklı: Başlıklı: Başlıklı: Başlıklı: Başlıklı: Başlıklı: Başlıklı: Başlık: Başlıklı: Başlık: Başlık: Başlık: Başlık: Başlık: Başlık: Başlık: Başlık: Başlık: Başlık: Başlık: Başlık: Başlık: Başlık: Başlık: Başlık: Başlık: Başlık: Başlık: Başlık: Başlık: Başlık: Başlık: Başlık: Başlık: Başlık: Başlık: başlık: başlık: başlık: başlık: başlık: başlık: başlık: başlık: başlık: başlık: başlık: başlık: başlık: başlık: başlık: başlık: başlık: başlık: başlık: başlık: başlık: başlık: başlık: başlık: başlık: başlık: başlık: başlık: başlık: başlık: başlık: başlık: başlık: başlık: başlık: başlık: başlık: başlık: başlık: başlık: başlık: başlık: başlık: başlık: başlık: başlık: başlık: başlık: başlık: başlık: başlık: başlık: başlık: başlık: başlık: başlık: başlık: başlık: başlık:`.workbench-version`; hedef: Kilitleme ve paketleme`VERSION`- Hayır.`lint_pack.py`- Bu doğru.`npm`- Evet.`Cargo`和 `pyproject.toml`经受十年变化的方式;智能体没有改变这些规则──

**跨工具分发采用单一来源（Single Source）。**Bir tane kullan .`nx ai-setup`Tek bir yapılandırma oluşturuldu`AGENTS.md`- Evet.`CLAUDE.md`- Evet.`.cursor/rules/`- Evet.`.github/copilot-instructions.md`和 MCP 服务器──包也应如此;安装器生成符号链接(`ln -s AGENTS.md CLAUDE.md`), ), ), ), ), ), ), ), ), ), ), ), ), ), ), ), ), ), ), ), ), ), ), ), ), ), ), ), ), ), ), ), ), ), ), ), ), ), ), ), ), ), ), ), ), ), ), ), ), ), ), ), ), ), ), ), ), ), ), ), ), ), ), ), ), ), ), ), ), ), ), ), ), ), ), ), ), ), ), ), ), ), ), ), ), ), ), ), ), ), ), ), ), ), ), ), ), ), ), ), ), ), ), ), ), ), ), ), ), ), ), ), ), ), ), ), ), ), ), ), ), ), ), ), ), ), ), ), ), ), ), ), ), ), ), ), ), ), ), ), ), ), ), ), ), ), ), ), ), ), ), ), ), ), ), ), ), ), ), ), ), ), ), ), ), ), ), ), ), ), ), ), ), ), ), ), ), ), ), ), ), ), ), ), ), ), ), ), ), ), ), ), ), ), ), ), ), ), ), ), ), ), ), ), ), ), ), ), ), ), ), ), ), ), ), ), ), ), ), ), ), ), ), ), ), ), ), ), ), ), ), ), ), ), ), ), ), ), ), ), ), ), ), ), ), ), ), ), ), ), ), ), ), ), ),

**`uninstall.sh` 遇到不可忽略状态时拒绝执行。**卸载不得删除用户的 `agent_state.json`- Evet.`task_board.json`Ya da`outputs/` Çıkarıcı kaldırma yapı tanımı, yazı, belge ve `AGENTS.md`(Kolay kullanılabilir)`--keep-agents-md`保留); eğer durum dosyası herhangi bir gönderilmemiş değişiklik varsa, ise devam etmekten kaçınır.

**技能作为可发布产物（Skill-as-publishable），采用 SkillKit 风格分发。**工作台包以 SkillKit 技能发布:`skillkit install agent-workbench-pack`Tek bir kaynaktan 32 智能体 智能体 智能体 智能体 智能体 智能体 智能体 智能体 智能体 智能体 智能体 智能体 智能体 智能体 智能体 智能体 智能体 智能体 智能体 智能体 智能体 智能体 智能体 智能体 智能体 智能体 智能体 智能体 智能体 智能体 智能体 智能体 智能体 智能体 智能体 智能体 智能体 智能体 智能体 智能体 智能体 智能体 智能体 智能体 智能体 智能体 智能体 智能体 智能体 智能体 智能体 智能体 智能体 智能体 智能体 智能体 智能体 智能体 智能体 智能体 智能体 智能体 智能体 智能体 智能体 智能体 智能体 智能体 智能体 智能体 智能体 智能 智能体 智能 智能 智能体 智能体 智能 智能 智能 智能体 智能 智能 智能 智能 智能 智能体 智能 智能 智能 智能 智能 智能 智能 智能 智能 智能 智能 智能 智能 智能 智能 智能 智能 智能 智能 智能 智能 智能 智能 智能 智能 智能 智能 智 智 智 智 智 智 智 智 智 能 智 智 智 智 智 智 能 智 智 智 智 智 智 智 智 智 智 智 智 智 智 智 智 智 智 智 智 智 智 智 智 智 智 

## 实际应用(Use It)

包的三种交付形式:

- **放入仓库的目录。** `cp -r outputs/agent-workbench-pack /path/to/repo`- Evet.
- **公开模板仓库。**Bölümleşme, geçiş`VERSION`Kontrol et.
- **SkillKit 技能。**接入智能体产品,用一条命令安装──

Paket bir taslama, her monte bir taslama olarak yapılmış bir ürün.

## 交付成果(Gemiş Yap)

`outputs/skill-workbench-pack.md`生成项目定制包:团队历史明确规则,让范围通配模式匹配仓库,并为评分标准增加一个领域专属维度――

## 练习(Eğitimler)

1. Seçilebilir beşinci dosya hangi dosyaların kural paketine dahil edilmesi gerektiği konusunda karar vererek, bunun temelini açıklamaktadır.
2. Python kullanılarak yeniden yazım ve yükleme cihazı ekle`--dry-run`❖ Şarkı kullanımı deneyimi ile karşılaştırın.
3. 添加 `bin/uninstall.sh`, güvenli taşınma çalışma tabanı; eğer devlet dosyalarının ihmal edilemez bir geçmişi varsa, bunu gerçekleştirmeyi reddeder.
4. 添加 `lint_pack.py`,包与 `VERSION`Şimdiki durumlar, bir süreliğine daha fazla bir süreliğine daha fazla bir süreliğine daha fazla bir süreliğine daha fazla bir süreliğine daha fazla bir süreliğine daha fazla bir süreliğine daha fazla bir süreliğine daha fazla bir süreliğine daha fazla bir süreliğine daha fazla süreliğine daha fazla bir süreliğine daha daha daha daha daha daha fazla süreliğine daha fazla süreliğine daha fazla süreliğine daha fazla süreliğine daha fazla süreliğine daha fazla süreliğine daha fazla süreliğine daha fazla süreliğine daha fazla süreliğine daha fazla süreliğine daha fazla süreliğine daha fazla süreliğine daha fazla süreliğine daha fazla süreliğine kadar.
5. 编写从手工工作台迁移到该包的操作手册── hangi işlem sırası, duruma zamanını en aza indirgenir?

## 职业实践:证明一次仓库变更(Kariyer Pratikası: Bir Depolama Değişimi kanıtlayın)

Bu, sadece bir kitleme yazısı çalışıp dosya üretebildiğini gösterir, yeni görevleri tamamlayabileceğini göstermez, üretilen kontroller görevleri doğrulayabilir, ve görevli sistemlerin normal çalıştığını göstermez.

Kendi sahip olduğunuz veya değiştirme hakkı olan bir depoda, bir küçük gerçek görev seçin ve bu uygulamayı gerçekleştirmek için erişim hakkına sahip olduğunuz programlama akıllı bir organizmayı kullanın.

Bu yüzden, bu testlerin tümü, kendi çalışma süresini oluşturur.`learning-artifacts/`Kayıtlarda, depoda imzalanan modeller ve araç paketlerini referans malzemesi olarak saklayın.

### 1. 界定任务并选择自主度 ((1. Görev çerçevesini oluştur ve özerk seçin)

43 Sınıfın görev çerçevesini ve 44 Sınıfın kanıt planını kullanmak. Başlangıç sürümünü kaydetmek, gözlemlenebilir hedefler, amaçsızlar, değişikliklerin yollarını ve kabul kanıtlarını kabul etmek ve bu davranışın gerçek kullanıcı veya operatörünü belirlemek için gerekli olan bir araç oluşturmak.

 İş modelini seçin: yönlendirme biçiminde adım adım ilerleme  kontrol noktasının gerçekleştirilmesi, veya sınırların kendiliğinden yürütülmesi  açıklama görevlerin belirsizliği  sonuçların ciddiyetinin ve tersine geçişinin nedenini desteklemek  bir kez yerel küçük ağırlıkların ihtiyaç duyduğu kontrol noktası genellikle kontrol kontrol değişimlerinden daha azdır.

Settings hang clock time budget; if intelligent body supports exposure consumption data, reset Token or cost up limits;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;

### 2. 准备最小有效环境(2. En küçük yararlı ortamı hazırlayın)

检索相关实现代码、调用方、测试以及本地指令──记录每一个来源为何应进入上下文,以及当前证据能够推翻过时笔记──不要默认加载整个仓库──

Her bir genişleme ile ilgili kesin bir seçim yapılır: beceri, tekrarlanabilir bir süreç sağlamak, MCP araçları, erişim yeteneği, 子, Hook, kesinlik kontrolü, eklentiler, eklentiler, Plugin, 打包复用能力── yalnızca görevlerin gerçekten ihtiyaç duyduğu zaman genişlemeyi korumak, ve çalışmalarını mümkün kılmak için en az yetkiyi sağlamak.

记录 a you decide to reject the expansion proposal brought on below or maintenance costs;; bir geçmiş anısı veya talimatını yeniden incelemek; kanıt desteklediğinde, kendi koruma konumu içinde geri çekilmesini veya değiştirilmesini, ardından yeniden çalıştırılmasını ve etkilenenleri kontrol etmesini, gerekli bağları kaybetmeyeceğini doğrulayan bir şekilde kaldırılmasını;

### 3. 捕获基线并实施(3. Ana çizgiyi yakalayıp uygula)

Değişiklik öncesi çalışmanın en yakın mevcut kontrolü, ve istenen davranışların mevcut durumunu, emirleri, sürümleri, sonuçları ve kanıt konumlarını gösterir.

让智能体在契约边界内实现──维护一个干预日志,记录每次人工纠正、权限变更或计划调整的原因──委派(Delegation) 为可选项; eğer gerçekten yararlı ise, başka bir işçinin girişinden önce 45 课的所有权与集成契约──

### 4. 质疑并检验证 ((4. Kanıtlara meydan okuyun)

选择能够直接观察变更表面的证明方式── UI için, yeniden yapılandırılmış ve ilgili açı genişliği altında tam kullanıcı yolu kontrol edilmiştir; API için, kontrol istekleri ve sıralama sonrası yanıt; CLI için, çalıştırılmış yapılandırılmış olan emirler ve çıkış kodları ve çıkışları onaylanmıştır── görevlere göre seçilen kontrol yöntemi sınırlarını açıklamıştır──

独立于智能体实现,任务契约根据写出一个预期结果――, bir kez kopya çekip, bir kez yanlış sonuçlar oluşturmak için, örneğin, yanlış değerlerin terk edilmesi veya kaçınması gibi belirli bir hata sonucu oluşturmak için, aynı kabul kontrolü gerçekleştirmek için, bu kontrol başarısız olmalıdır.

Eğer kontrol hala geçerse, önce kesinleşme veya gözlem aracı yeniden kabul edilir; sonra doğru gerçekleştirilmesini ve tekrar çalışmasını sağlayan iki uygulama sertifikasını korumak için geçerlidir.

İlk hedeflerin değişim yollarının kontrol edilmesi ile yapılan değişikliklerin sonucunda yapılan değişikliklerin farkı da dahil olmak üzere testler yapılmaktadır.

### 5. 演练运行与恢复 (Deneyim ve geri kazanma)

Bir kezlik bir yerel veya önceden yayımlanan (staging) ortamda yürürlüğe giren değişen ürünler.`local`- Evet.`staging`Ya da`live`,并附上精确版本号或产品标识;;本地演练只能支持本地结论;本实习不要求生产环境部署;;

 görev ile ilgili bir hata sinyali seçin                                                                                                                                                                                                                                                          

演练回滚到已知良好产品,并验证此前行为是否恢复──如果涉及持久化数据,需一并纳入考量仅取代二进制文件未必能逆转数据变──记录任何未能验证的恢复步骤──

### 6. 改进下次运行并交接(6. Bir sonraki koşuyu iyileştirin ve teslim edin)

Son sonuçları, zaman tüketimi, kullanılabilir kullanım miktarı verileri ve yapay müdahale süreleri dahil olmak üzere temel çizgi ile karşılaştırmak. Tek görev yalnızca görevdeki gerçek durumları açıklayabilir, genel olarak akıllı bir vücut için daha hızlı veya daha güvenilir bir şekilde kanıtlanamaz.

46'ın yöntemini alınarak, bir kez gözlemlenen düzeltmeleri test için yükleyecek, daha küçük yetki sınırları, otomatik süreçler veya daha net örnekler, ve etkilenen kontrolleri yeniden yürütmek için geçerli olacaktır.

### 人工审查评分标准(El yazılı inceleme rubrikası)

Lütfen denetçi, en zayıf olanı en az tekrarla.`demonstrated`- Evet.`needs revision`Ya da`unverified`Bu gerçek gözlemleri sadece form doldurmak veya bir çalışma kitabı ile değiştiremez.

| 维度 | 审查者应质疑的证据 |
|---|---|
| 任务与自主度 | 起始行为、有边界的目标、有依据的权限、预算以及可用的停止规则 |
| 上下文与环境 | 相关来源、有依据的工具访问权限以及经重新核查的退役决策 |
| 验证 | 真实的变更前/后行为，以及同一检查能够拒绝的刻意错误结果 |
| 审查与运行 | 经检查的 diff、独立质疑、带标签的运行时观察以及演练过的恢复过程 |
| 迭代与交接 | 一项经验证的改进、诚实的局限说明、干净的最终状态以及可复现的下一步行动 |

Görevlerin tamamlanmasından önce önce hepsini çözmek için işaretler.`needs revision`Sorun; elde edilemeyecek kanıtlar saklanmaktadır.`unverified`Bu çalışma kitlesinde, iş başvurusu veya üst düzey görevlerin güvencesi yerine, sınırlı görevler üzerinde iş yargı yeteneğini göstermektedir.

## 交付产物(Geleştirilmiş Sanatlı)

Değişkin iş paketleri ve tamamlanmış yazılar[career-agent-evidence.md](https://github.com/rohitg00/ai-engineering-from-scratch/blob/main/phases/14-agent-engineering/42-agent-workbench-capstone/outputs/career-agent-evidence.md)Bu modül görev çerçevesini, planı, planı, çalışma süresini, inceleme kayıtlarını, geri dönüşüm egzersizlerini ve bağlantıları incelemeye uygun bir örnek araştırmasına bağlayacaktır.

## 关键术语(Key Terms)

| 术语 | 常见说法 | 实际含义 |
|------|----------------|------------------------|
| 工作台包（Workbench Pack） | “启动套件” | 携带全部七项支撑能力的版本化目录 |
| 安装器（Installer） | “设置脚本” | 以幂等方式安装包的 `bin/install.sh` |
| 包版本（Pack Version） | “VERSION” | 结构定义（Schema）／脚本变更提升主版本，仅文档变更提升补丁版本 |
| 即插即用包（Drop-in Pack） | “cp -r 就能用” | 第一天无需逐仓库定制即可工作 |
| 可分叉模板（Forkable Template） | “GitHub 模板” | 可通过 GitHub“使用此模板（Use this template）”克隆的公开仓库 |

## 延伸阅读(Daha Fazla Okumak)

- 阶段 14 · 31 to 14 · 41  包中包含的每项支能力
- [SkillKit](https://github.com/rohitg00/skillkit) 32 çeşit akıllı AI'de bu beceriyi kur
- [Nx Blog：教 AI 智能体如何在单仓库中工作（Teach Your AI Agent How to Work in a Monorepo）](https://nx.dev/blog/nx-ai-agent-skills) 面向六种工具的单一来源生成器
- [agents.md：开放规格（The Open Spec）](https://agents.md/) 包的路由入口  包的路由入口  包的路由入口  包的路由入口  包的路由入口  包的路由入口  包的路由入口  包的路由入口  包的路由入口 包的路由入口 包的路由入口 包的路由入口 包的路由入口 包的路由入口 包的路由入口 包的路由入口 包的路由入口 包的路由入口 包的路由入口 包的路由入口 包的路由入口 包的路由入口 包的路由入口 包的路由入口 包的路由入口 包的路由入口 包的路由入口 包的路由入口 包的路由入口 包的路由入口 包的路由入口 包的路由入口 包的路由入口 包的路由入口 包的路由入口 包的路由入口 包的路由入口 包的路由入口 包的路由入口 包的路由入口 包的路由入口 包的路由入口 包的路由入口 包的路由入口
- [HKUDS/OpenHarness](https://github.com/HKUDS/OpenHarness) 等效工作台包'ın başvuru gerçekleşmesi
- [Augment Code：好的 AGENTS.md 就是模型升级（A Good AGENTS.md Is a Model Upgrade）](https://www.augmentcode.com/blog/how-to-write-good-agents-dot-md-files) 包文档的质量标准
- [Anthropic：长时间运行智能体的有效执行框架（Effective Harnesses for Long-running Agents）](https://www.anthropic.com/engineering/effective-harnesses-for-long-running-agents)
- [Anthropic：长时间应用开发的执行框架设计（Harness Design for Long-running Application Development）](https://www.anthropic.com/engineering/harness-design-long-running-apps)
- 阶段 14 · 30  消费包中验证关卡的评估驱动智能体开发
- 阶段 14 · 41  Bu paketlerin gelişmelerinin önüne karşı
