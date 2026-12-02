# 技能库与终身学习(İşsel Kitaplık ve Hayat boyu öğrenme,Gemiş)

> Voyager(Wang 等人,TMLR 2024) olacak executable kodı gör görme becerisi(Skil) 』技能名稱、可检索、可组合,并由环境反推动改进──这是Claude Agent SDK 技能、技能kit 和 2026 yıl技能库模式的参考架构──

**Type:** Build
**Languages:** Python (stdlib), TypeScript
**Prerequisites:** 阶段 14 · 07（MemGPT）、阶段 14 · 08（Letta 记忆块，Letta Blocks）
**Time:** ~75 分钟

## 学习目标(Eğitim hedefleri)

- Voyager'ın üç bileşeni anlatın: otomatik dersler, otomatik dersler, beceriler, beceriler, beceriler, beceriler, beceriler, beceriler, beceriler, beceriler, beceriler, beceriler, beceriler, beceriler, beceriler, beceriler, beceriler, beceriler, beceriler, beceriler, beceriler, beceriler, beceriler, beceriler, beceriler, beceriler, beceriler, beceriler, beceriler, beceriler, beceriler, beceriler, beceriler, beceriler, beceriler, beceriler, beceriler, beceriler, beceriler, beceriler, beceriler, beceriler, beceriler, beceriler, beceriler ve beceriler.
- Voyager'ın neden başlangıç emri yerine kod olarak ayarlandığını açıklayın.
- Standartlar Kütüphanesi ile kayıt, arama, birleştirme ve başarısızlık yönlendirme geliştirme becerileri desteklemeyi gerçekleştirmek.
- "Voyager" modelini 2026 yılına kadar görüntülemek için Claude Agent SDK  beceri ve beceri kit 生态。

## 问题(Problem)

Her konuşma, tüm zekâlı bedenlerin yeniden inşa yeteneğini baştan başlatacak ve üç hata yapacaktır:

1. **浪费词元（Waste tokens）。**Her görev aynı düşünceyi yeniden ortaya çıkarır.
2. **丢失进展（Lose progress）。**A öğrendiğimiz düzeltme B konuşmaya geçemez.
3. **无法完成长时程组合（Fail on long-horizon composition）。**karmaşık görevler yetenek seviyesine ihtiyaç duyar, tek bir öneride bulunamaz.

Voyager'ın cevabı: Her bir tekrarlanabilir kapasiteyi isimlendirme kod parçası olarak görerek, deposeye, benzerlik araştırmasına göre, diğer beceri kitlesine göre, ve uygulamaya göre karşı geliştirmeye göre,

## 概念(Konsep)

### Üç parça)

Voyager ((arXiv:2305.16291) etrafında aşağıdaki bileşenler organizasyon

1. **自动课程（Automatic curriculum）。**Bu nedenle, bu konuda bir araştırma yaparak, bir sonraki görev seçmek için, bir sonraki görev seçmek için, bir sonraki görev seçmek için, bir sonraki görev seçmek için, bir sonraki görev seçmek için, bir sonraki görev seçmek için, bir sonraki görev seçmek için, bir sonraki görev seçmek için, bir sonraki görev seçmek için, bir sonraki görev seçmek için, bir sonraki görev seçmek için, bir sonraki görev seçmek için, bir sonraki görev seçmek için, bir sonraki görev seçmek için, bir sonraki görev seçmek için, bir sonraki görev seçmek için, bir sonraki görev seçmek için, bir sonraki görev seçmek için, bir sonraki görev seçmek için, bir sonraki görev seçmek için, bir sonraki görev yapmak için, bir sonraki görev yapmak için, bir sonraki görev yapmak için, bir sonraki görev yapmak için, bir sonraki görev yapmak için, bir sonraki görev yapmak için, bir sonraki görev yapmak için, bir sonraki görev yapmak için, bir başlı bir görev yapmak için, bir başlı bir görev yapmak için, bir başlı bir görev yapmak için, bir başlı bir görev yapmak için,
2. **技能库（Skill library）。**Her bir beceri, bir görev başarısı sırasında yeni beceri eklemek, sorgu ve açıklama arasındaki benzerlik arayışı beceri.
3. **迭代提示机制（Iterative prompting mechanism）。**失败时,智能体接收执行错误、环境反和自我验证输出,再改进技能──

Minecraft 评估(Wang 等人,2024) gösterir ki, 基线 ile karşılaştırıldığında, benzersiz eşya sayısı 3.3 kat, taş yapımcılık hızı 8.5 kat, demir yapımcılık hızı 6.4 kat, harita keşif mesafesinin 2.3 katı.

### 行动空间 = 代码(Etkinlik alanı = kod)

Büyük çoğunluk akıllı vücut output original order,Voyager 输出 JavaScript 函数──

```
async function craftIronPickaxe(bot) {
  await mineIron(bot, 3);
  await mineStick(bot, 2);
  await placeCraftingTable(bot);
  await craft(bot, 'iron_pickaxe');
}
```

Bu bilgi, bir bilgi ve bilgi kaynağı olarak tanımlanır ve bir bilgi kaynağı olarak tanımlanır.

İşte 2026 yılında Claude Agent SDK'ın becerileri: Naming, can-can-can kod parçaları,

### 技能检索(İş becerisi)

Yeni bir görevle karşı karşıya kalmak için bir elmas üretmek için, akıllı beden:

1. Görev tanımlama için yerleştirme oluşturmak.
2. 查询技能库中最相似的顶级技能──
3. 检索   检索`craftIronPickaxe`- Evet.`mineDiamond`- Evet.`placeCraftingTable`- Evet.
4. Araştırma yapılmış temel becerileri yeni bir mantık yapımıyla yeni beceriler geliştirmek için kullanın.

İşte MCP  ресурс (Sınıf 13) ve Agent SDK  becerileri gerçekleştirme modeli: Bilgi ve kod aralığında arama, ve mevcut görevlere sınırlı değildir.

### 代改进 (İteratif gelişme)

Voyager'ın karşı döngüsü:

1. 智能体编写技能──
2. 技能在环境中运行──
3. 返回三种信号之一:`success`- Evet.`error`(带堆轨迹)`self-verification failure`- Evet.
4. 智能体以信号为上下文重写技能──
5. 循环 until success or reach the maximum number of rounds. Başarılılığa ulaşana kadar döngü.

Bu, kendi kendini geliştirmek için kod üretmeye uygulanır ve çevreye dayalı olarak test edilir.

### 课程与探索 (Kürükulum ve araştırma)

Voyager'ın program modülü, akıllı bedenin mevcut yeteneklerine ve henüz tamamlanmamış çalışmalarına göre,  göl kenarında inşaat sığınağı  gibi görevler önerilmektedir.

Bu, akıllı üreticiler için neyi eksik bırakıyor: mevcut beceri kitlesini ve bir alanı belirleyerek, hangi beceri henüz kapsamalanmamıştır?

### Bu model nerede çıkabilir?

- **技能库腐化（Skill library rot）。**Aynı beceri biraz farklı bir açıklama ile ekleyin 10 kez.
- **组合技能偏移（Composed-skill drift）。**Baba becerilerine bağlı olan çocuk becerileri geliştirilmiştir.
- **检索质量（Retrieval quality）。**技能库 birkaç yüzden fazla nesnen sonra, tanımlanan vektör kontrolü üzerinde giderek azalır.`category=tooling`Bu bir beceridir.

```figure
voyager-skills
```

## 动手实现(Build It)

`code/main.py`实现标准库技能库:

- `Skill`:name、description、code(字符串形式)、version、tags、dependencies。
- `SkillLibrary`:注册、搜索(词元重叠)、组合(依赖拓排序) 和改进(更新时递增版本) ・・・
- 脚本化智能体注册三个基础技能、组合出第四、遇到失败并改进──

运行:

```
python3 code/main.py
npx tsx code/main.ts
```

轨迹展示技能库写入、检索、组合、一次执行失败,以及 v2 改进,端到端呈现波耶ジャー 循环──

## 实际应用(Use It)

- **Claude Agent SDK 技能（Skills）**(Antropik):2026 Reference realization, each skill has a description, code and instruction, in smart body talk
- **skillkit**(npm: skillkit): Face towards 32+ 个 AI 编码智能体的跨智能体技能管理──
- **自定义技能库（Custom skill libraries）**Bu yöntemler, özel alanlarda kullanılır: Data Smart Body's SQL Skills, Infrastructure Smart Body's Terraform Skills, ve küçük ölçekli gerçekleştirmeler için de uygundur.
- **OpenAI Agents SDK `tools`**En basit biçim: Her alet hafif bir beceri.

## 交付成果(Gemiş Yap)

`outputs/skill-skill-library.md`Bu amaçla, Voyager'ın becerileri oluşturulur ve kayıt, kontrol, sürüm yönetimi ve geliştirme yapılır.

## 练习(Eğitimler)

1. Çı`compose()`Üstelik A'nın B'ye bağlılığı var. B'nin de A'ya bağlılığı var.
2. 实现每技能版本固定──父技能组合子技能 `crafting@1`时,改进为 `crafting@2`- Yetişkinlik.
3. Sohbet-transformers 嵌入或标准库 BM25 实现替换词元重叠检索──在含50技能的玩具库上测量 retrieval@5──
4. 添加课程智能体:给定当前技能库和领域描述,提出 5 项缺失技能──每周调用一次──
5. 阅读Anthropic's Claude Agent SDK 技能文档。调整示例技能库,使其符合SDK'nın becerik yapısı tanımlaması(Schema)。技能的可见性有何变化?

## 关键术语(Key Terms)

| 术语（Term） | 常见说法 | 实际含义 |
|------|----------------|------------------------|
| 技能（Skill） | “可复用能力” | 命名代码片段 + 描述，可按相似度检索 |
| 技能库（Skill library） | “智能体的操作经验记忆” | 技能的持久存储，可搜索、可组合 |
| 课程（Curriculum） | “任务提议器” | 由当前能力差距驱动、自底向上的目标生成器 |
| 组合（Composition） | “技能 DAG” | 技能调用技能，执行时按拓扑排序 |
| 迭代改进（Iterative refinement） | “自我纠错循环” | 环境反馈、错误、自我验证被纳入下一版本 |
| 代码即行动空间（Action-space-as-code） | “程序化行动” | 输出函数而不是原始命令，以支持跨时间延展的行为 |
| 写入去重（Dedup on write） | “技能合并” | 将近似重复描述合并为一个规范技能 |

## 延伸阅读(Daha Fazla Okumak)

- [Wang 等人，Voyager（arXiv:2305.16291）](https://arxiv.org/abs/2305.16291):原始技能库论文──
- [Claude Agent SDK 概览（Overview）](https://platform.claude.com/docs/en/agent-sdk/overview):技能在2026年产品化──
- [Anthropic，用 Claude Agent SDK 构建智能体（Building agents with the Claude Agent SDK）](https://www.anthropic.com/engineering/building-agents-with-the-claude-agent-sdk):技能和子智能体实践。
- [Madaan 等人，Self-Refine（arXiv:2303.17651）](https://arxiv.org/abs/2303.17651)Yolcuların alt katındaki iyileşme döngüsü
