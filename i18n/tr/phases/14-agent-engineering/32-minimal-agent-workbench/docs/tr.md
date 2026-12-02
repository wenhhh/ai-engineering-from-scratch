# 最小智能体工作台(Minimal Ajan Çalışma Masa)

> En küçük kullanışlı çalışma tabanı üç dosyadan oluşur: Root instruction router, status file, task board, tüm diğer şeyler üzerinde yerleştirilmiştir.

**Type:** Build
**Languages:** Python（标准库）, TypeScript
**Prerequisites:** 第 14 阶段 · 31（有能力的模型为什么仍然失败）
**Time:** 约 45 分钟

## 学习目标(Eğitim hedefleri)

- 定义构成最小可行工作台的三个文件──
-  açıklayın basit kök yönlendiricisi neden uzun tek bir yoldan daha iyidir `AGENTS.md`- Evet.
- 构建智能体每轮可读、结束时可写的状态文件──
- Yapımcılık yapımı, yapımcılık yapımı, yapımcılık yapımı, yapımcılık yapımı, yapımcılık yapımı, yapımcılık yapımı, yapımcılık yapımı, yapımcılık yapımı, yapımcılık yapımı, yapımcılık yapımı, yapımcılık yapımı, yapımcılık yapımı, yapımcılık yapımı, yapımcılık yapımı, yapımcılık yapımı, yapımcılık yapımı, yapımcılık yapımı, yapımcılık yapımı, yapımcılık yapımı, yapımcılık yapımı, yapımcılık yapımı, yapımcılık yapımı, yapımcılık yapımı, yapımcılık yapımı, yapımcılık yapımı yapımı, yapımcılık yapımı yapımı, yapımcılık yapımı yapımı yapımı yapımı yapımı yapımı yapma.

## 问题(Problem)

Bir takım 3000 taneyle.`AGENTS.md`搭建工作台,并宣告完成──模型加载后忽略无法概括的部分,过去缺失工作台支能力(Workbench Surfaces) hâlâ tam olarak tamamlanmamış, başarısızlık da eskiden oluşmuş──

Siz de geri dönüp yapmanız gerekir. Küçük kök dosyaları sadece ilgili olarak akıllı vücut yolundan derin düzeyde dosyalara geçmelidir. Akıllı vücut hareketinden önce okuma, hareket sonrası yazma süreci.

Üç dosya, her bir iş. Her biri yeterli bir makine tarafından okunur.

## 概念(Konsep)

```mermaid
flowchart LR
  Agent[智能体循环] --> Router[AGENTS.md]
  Router --> State[agent_state.json]
  Router --> Board[task_board.json]
  State --> Agent
  Board --> Agent
```

### AGENTS.md 是路由器,不是手册(AGENTS.md bir yönlendiricidir, bir el kitabı değil)

- İyi .`AGENTS.md`Kısaca, "将智能体指向"

- Sen neredeydin?
- 任务板: 還剩什麼──
- derin seviyede kural:`docs/agent-rules.md`- Evet.
- 验证命令:如何知道工作有效── nasıl öğrenmek için çalışmak gerekir?

Daha uzun içeriği derinlikteki dosyalarda yerleştirilir, sadece yüklenme zamanı için.

### agent_state.json is the authorized record system (agent_state.json kayıt sistemidir)

状态包含活跃任务 ID、改动文件、所作假设、阻塞和下一步动作──智能体每轮读取它,下次会话也读取它,而不是重放聊天──

状态文件里, çünkü sohbet tarihi güvenilir değildir.

### task_board.json 是队列(task_board.json sırada)

任务板承载所有任务,状态为 `todo | in_progress | done | blocked`◊ durum boş zaman, akıllı beden bu sıralardan işe alıyor; akıllı bedenin planına göre ilerlediğini bilmek istiyorsan, bu sıraları da kontrol et.

任务板中的任务有ID、目标、负责人(`builder`- Evet.`reviewer`Ya da`human`) ve kabul standartları. görev panelleri küçük ölçekte kalmaya hazır: bir ekranın üzerinde, sorunlar planlanmaktadır, görev panelleri sorunlar ortaya çıkarmaktadır.

### Üç dosya ise tavan değil zemin.

后续课程增加范围契约、反运行器、验证门禁、审查者清单和交接包──它们都基于这里的三个文件──

```figure
wb-three-files
```

## 动手实现(Build It)

`code/main.py`En az çalışma standasını yazıp boş depoya, gösterme akıllı beden tek seferinde gerçekleştirmek:

1. 读取 `agent_state.json`- Evet.
2. 状态为空时,从 `task_board.json`领取下个任务――
3. 修改范围内的 bir dosya。
4. 写回更新状态――

运行:

```
python3 code/main.py
npx tsx code/main.ts
```

脚本在自身旁边创建 `workdir/`, yazın üç dosya, yürüyüş bir tur ve basın farkı.

## 实际应用(Use It)

生产智能体产品, aynı şekilde üç dosya farklı isimlerle ortaya çıktı:

- **Claude Code：** `AGENTS.md`Ya da`CLAUDE.md`Bir yolcu olarak,`.claude/state.json`式存储保存状态, 子承担任务板作用──
- **Codex / Cursor：**工作区规则作为路由器,会话记忆作为状态,聊天侧的排队任务作为任务板──
- **自定义 Python 智能体：**İşte yeni yazdığın belge.

名称会变,结构不变──

## Gerçek üretim modeli (Yabancı üretim biçimleri)

En az çalışma tabanında üç farklı modüyle uyum sağlanarak gerçek tek depolar oluşturulur.

**嵌套 `AGENTS.md`，最近者优先。**AçıkAİ Ana depo 88'e dağıtıldı.`AGENTS.md`文件,每个子组件一个;;Codex、Cursor、Claude Code、Copilot 工作文件 থেকে 仓库根目录遍历,拼接沿途找到的每一段 `AGENTS.md`◊子目录文件扩展根文件──Codex 增加 `AGENTS.override.md`Bu kapsamlı mekanizma sadece Kodeks,跨工具工作应避免──Augment Code'un ölçümleri en iyi değerlendirilmektedir:`AGENTS.md`带来等于从海库 升级到Opus 质量升级;最差的则比完全没有文件更糟──

**看似覆盖全面也必须拒绝的反模式。**冲突指示会让智能体静默地从交互模式转转到贪心模式(ICLR 2026 AMBIG-SWE:解决率从48.8% 降至28%);编号定义优先级,而不是平铺堆叠――没有执行命令的不可验证风格规则,如遵循 Google Python 风格指南,会让智能体编制合规结论;每条风格规则都应配准准确的检查命令――先讲风格而不是命令,会埋没验证路径;命令优先,风格最后――人为而非智能体写作浪费下文预算;会简洁本身就是功能――

**跨工具符号链接。**单个根文件加符号链接(`ln -s AGENTS.md CLAUDE.md`- Evet.`ln -s AGENTS.md .github/copilot-instructions.md`- Evet.`ln -s AGENTS.md .cursorrules`), her kodlu akıllı bedenin aynı gerçeği kullanmasına izin ver.`nx ai-setup`Bir ayar otomatik olarak Claude Code,Cursor,Copilot,Gemini,Codex,OpenCode için tamamlanmak için ayarlanmıştır.

## 交付成果(Gemiş Yap)

`outputs/skill-minimal-workbench.md`Yeni depo için üç dosya oluşturmak:`AGENTS.md`Yolcu 带正确键的`agent_state.json`, ve mevcut görevlerin başlangıcı.`task_board.json`- Evet.

## 练习(Eğitimler)

1. Çı`agent_state.json`添加 `last_run`Zamanı: Eğer dosya 24 saatten fazla ise, eğer taşımacı tarafından onaylanmamışsa, işlemi reddetmiştir.
2. Görev panelini ekle`priority`字段, modifiye领取器,始终选择最高优先级的 `todo`- Evet.
3. - Ben de .`task_board.json`迁移到JSON Lines,每个任务一行,使版本控制差异清晰──
4. 编写 `lint_workbench.py`- Ne ?`AGENTS.md`80'den fazla yazı yazılmamış dosya başarısızlık
5. 判断失失三文件中最大伤害的文件是哪个,并论证──

## 关键术语(Key Terms)

| 术语 | 常见说法 | 实际含义 |
|------|----------------|------------------------|
| 路由器（Router） | `AGENTS.md` | 将智能体指向深层文档和文件的简短根文件 |
| 状态文件（State file） | “笔记” | 机器可读的当前位置记录，每轮写入 |
| 任务板（Task board） | “待办清单” | 带状态、负责人、验收标准的 JSON 工作队列 |
| 权威记录系统（System of record） | “事实来源” | 聊天消失后，工作台视为权威的文件 |

## 延伸阅读(Daha Fazla Okumak)

- [agents.md：开放规范（The open spec）](https://agents.md/):被Cursor、Code、Claude Code、Copilot、Gemini、OpenCode 采用
- [Augment Code《好的 AGENTS.md 相当于模型升级，坏的比没有文档还糟》（A good AGENTS.md is a model upgrade. A bad one is worse than no docs at all）](https://www.augmentcode.com/blog/how-to-write-good-agents-dot-md-files):质量提升测量
- [Blake Crosley《AGENTS.md 模式：什么真正改变智能体行为》（AGENTS.md Patterns: What Actually Changes Agent Behavior）](https://blakecrosley.com/blog/agents-md-patterns)Gerçekte ne işe yarıyor ne işe yaramadı
- [Datadog Frontend《用 AGENTS.md 引导单体仓库中的 AI 智能体》（Steering AI Agents in Monorepos with AGENTS.md）](https://dev.to/datadog-frontend-dev/steering-ai-agents-in-monorepos-with-agentsmd-13g0):嵌套 öncelikli uygulama
- [Nx 博客《教 AI 智能体如何在单体仓库中工作》（Teach Your AI Agent How to Work in a Monorepo）](https://nx.dev/blog/nx-ai-agent-skills)Bir kaynaktan altı araç oluşturma yapılandırması
- [The Prompt Shelf《AGENTS.md 最佳实践：结构、范围和真实示例》（AGENTS.md Best Practices: Structure, Scope, and Real Examples）](https://thepromptshelf.dev/blog/agents-md-best-practices/)Sınavın bölümleri:
- [Anthropic，Claude Code 子智能体（Subagents）](https://code.claude.com/docs/en/sub-agents)
- Bölüm 14 · 31: Bu en küçük çözümün başarısızlık modüsü
- 第 14 阶段 · 34: 本课预先介绍的持久状态结构定义(Schema)
