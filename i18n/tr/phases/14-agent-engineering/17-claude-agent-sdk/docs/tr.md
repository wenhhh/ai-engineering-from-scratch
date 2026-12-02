# 库形式的执行框架:子智能体与会话存储(Kütüphane olarak Harness  Subbagents and Session Store)

> Bu nedenle, bu programın bir parçası olarak, bir diğer olarak, bir diğer olarak, bir diğer olarak, bir diğer olarak, bir diğer olarak, bir diğer olarak, bir diğer olarak, bir diğer olarak, bir diğer olarak, bir diğer olarak, bir diğer olarak, bir diğer olarak, bir diğer olarak, bir diğer olarak, bir diğer bir şekilde, bir diğer bir şekilde, bir diğer bir şekilde, bir diğer bir şekilde, bir diğer bir şekilde, bir diğer bir şekilde, bir diğer bir şekilde, bir diğer bir şekilde, bir diğer bir şekilde, bir diğer bir şekilde, bir diğer bir şekilde, bir diğer bir şekilde, bir diğer bir şekilde, bir diğer bir şekilde, bir diğer bir şekilde, bir diğer bir şekilde, bir diğer bir şekilde, bir diğer bir şekilde, bir diğer bir şekilde, bir diğer bir şekilde, bir diğer bir şekilde, bir diğer bir şekilde, bir diğer bir şekilde, bir diğer bir şekilde, bir diğer bir şekilde, bir diğer bir şekilde, bir diğer bir şekilde, bir diğer bir şekilde, bir diğer bir şekilde, bir diğer bir şekilde, bir diğer bir şekilde, bir diğer bir şekilde, bir diğer bir şekilde, bir diğer bir şekilde, bir diğer bir şekilde, bir diğer bir şekilde, bir şekilde, bir başka bir şekilde, bir şekilde, bir şekilde, bir şekilde, bir şekilde, bir başka bir şekilde, bir şekilde, bir şekilde, bir şekilde, bir şekilde, bir şekilde, bir şekilde, bir şekilde, bir şekilde, bir şekilde, bir şekilde, bir şekilde, bir şekilde, bir şekilde, bir şekilde, bir şekilde, bir şekilde, bir şekilde, bir şekilde, bir şekilde, bir şekilde, bir şekilde, bir şekilde, bir şekilde, bir şekilde, bir şekilde, bir şekilde, bir şekilde, bir şekilde, bir şekilde, bir şekilde, bir şekilde, bir şekilde, bir şekilde, bir şekilde, bir şekilde, bir şekilde, bir şekilde, bir şekilde, bir şekilde, bir şekilde, bir şekilde, bir şekilde, bir şekilde, bir şekilde, bir şekilde, bir şekilde, bir şekilde, bir şekilde, bir şekilde, bir şekilde, bir şekilde, bir şekilde, bir şekilde, bir şekilde, bir şekilde, bir şekilde, bir şekilde, bir şekilde, ve bir şekilde, bir şekilde, bir şekilde, bir şekilde, bir şekilde, bir şekilde, bir şekilde, bir şekilde, bir şekilde, bir şekilde, bir şekilde, bir şekilde, ve, bir şekilde, bir şekilde, bir şekilde, bir şekilde, bir şekilde, bir şekilde, bir şekilde, ve, bir şekilde,

**Type:** Learn + Build
**Languages:** Python（标准库）, TypeScript
**Prerequisites:** 第 14 阶段 · 01（智能体循环），第 14 阶段 · 10（技能库）
**Time:** 约 75 分钟

## 学习目标(Eğitim hedefleri)

- Antropik Client SDK (origin API) ile Claude Agent SDK (execu framework form) arasındaki farkı açıklayın.
- 描述子智能体 (Sübagent) 的并行化与上下文隔离作用,以及何时使用它们──
- Python SDK'ın 列出会话存储接口(`append`- Evet.`load`- Evet.`list_sessions`- Evet.`delete`- Evet.`list_subkeys`), açıklama `--session-mirror`Etkisi:
- Standart Kütüphanesi, içerikli araçlar içeren bir uygulama çerçevesini gerçekleştirmek için kullanılır.

## 问题(Problem)

İlk LLM API sadece bir sıra istek ve yanıt sağlar. Üretim akıllı vücut da araç gerektirir. MCP  servisör; yaşam döngüsü 子、子 akıllı vücut oluşturur, toplantı sürdürür ve takip yayılır.

## 概念(Konsep)

### 客户端 SDK vs.智能体 SDK(Müşteri SDK vs. Ajan SDK)

- **客户端 SDK（Client SDK，`anthropic`）。**İlk Mesajlar API── döngü、 araç ve durum sizin sorumluluğunuz¬¬¬¬
- **智能体 SDK（Agent SDK，`claude-agent-sdk`）。**İçeride araçlar yürütmek, MCP  bağlantı, 子, 子智能体 oluşturma ve toplantı depolama.

### İçinde yerleştirilmiş araçlar)

SDK 开箱即用地提供10多种工具,包括文件读写、Shell、grep、glob、网页获取等──自定义工具通过标准的工具结构定义(Schema) 接口注册──

### 子智能体(Subagents)

Antropik 文档说明了两种用途:

1. **并行化（Parallelization）。**Ve bağımsız çalışmaları yürütmek için 20 modülün birer birer test dosyası bulunması ve 20 birer akıllı görev olarak parçalanması gerekir.
2. **上下文隔离（Context isolation）。**子智能体, kendi üst üst üst pencerelerini kullanır, ancak sonuçlar düzenleyicisine geri döner, düzenleyicinin üst üst üst bütçesini korur.

Python SDK recent期增加了 `list_subagents()`- Evet.`get_subagent_messages()`, Akıllı çocukların konuşma kayıtlarını okumak için kullanılır.

### 会话存储(Sessiyon mağazası)

协议与TypeScript对齐:

- `append(session_id, message)`Bir haber ekle.
- `load(session_id)`: yeniden başlatmak için konuşma
- `list_sessions()`Bu bir konuşma.
- `delete(session_id)`: 删除会话,并级联 删除子智能体会话。
- `list_subkeys(session_id)`:列出子智能体键──

`--session-mirror`(CLI 标志) Dialog kayıt akışı oluşurken, görüntülerini dış dosyalara aktarmak için, düzenlenmek için.

### 子(Kökler)

Kayıtlı yaşam döngüsü:

- `PreToolUse`- Evet.`PostToolUse`: 关或审计工具调用──
- `SessionStart`- Evet.`SessionEnd`Başlangıç: Başlangıç: Başlangıç: Başlangıç: Başlangıç: Başlangıç: Başlangıç: Başlangıç: Başlangıç: Başlangıç: Başlangıç: Başlangıç: Başlangıç: Başlangıç: Başlangıç: Başlangıç: Başlangıç: Başlangıç: Başlangıç: Başlangıç: Başlangıç: Başlangıç: Başlangıç: Başlangıç: Başlangıç: Başlangıç: Başlangıç: Başlangıç: başlangıç: başlangıç: başlangıç: başlangıç: başlangıç: başlangıç: başlangıç: başlangıç: başlangıç: başlangıç: başlangıç: başlangıç: başlangıç: başlangıç: başlangıç: başlangıç: başlangıç: başlangıç: başlangıç: başlangıç: başlangıç: başlangıç: başlangıç: başlangıç: başlangıç: başlangıç: başlangıç: başlangıç: başlangıç: başlangıç: başlangı: başlangılık: başlangı: başlangı: başlangı: başlangıı: başlangı
- `UserPromptSubmit`: in model see user input önce işlem 該输入。
- `PreCompact`:在上下文缩写之前运行。
- `Stop`Akıllı beden geri döner.
- `Notification`::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::

İş akışı için (第 14 阶段课程中的参考项目)

### W3C 追踪上下文(W3C iz bağlamı)

调用方当前活跃的OTel 跨度通过W3C 追踪上下文头传播到CLI 子进程──全多进程执行过程在后端呈现为同一条追踪──

### Claude Yönetim Ajanları

托管替代方案  测试版                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                  `managed-agents-2026-04-01`)■ destek uzun süreli değişim çalışma­ları, içinde bulunduğu konutların kaydedilmesi ve içinde bulunduğu konutların sıkıştırılması, bir kısmını kontrol altına almak ve bakım altyapısına geçmek üzere.

### 模式的失效点(Bu kalıp yanlış gittiğinde)

- **子智能体过量创建（Subagent over-spawn）。**100 küçük görev için 100 küçük akıllı vücut oluşturmak, satış ve üretim yönlendirmesi, toplama için değişim yapılması,
- **钩子膨胀（Hook creep）。**Her takımın sayısı artıyor, başlangıç süresi de artıyor.
- **会话膨胀（Session bloat）。**Toplantı sürekli toplanıyor, toplantı büyüyor.`list_sessions`Geçmişte bir strateji var.

```figure
ae-subagent-isolation
```

## 动手实现(Build It)

`code/main.py`Standard Kütüp kullanılarak SDK'nin temel biçimini gerçekleştirdi:

- `Tool`- Evet.`ToolRegistry`,内置 `read_file`- Evet.`write_file`- Evet.`list_dir`- Evet.
- `Subagent`:私有上下文、隔离运行、返回结果──
- `SessionStore`Ekle, yükle, listede, kaldır, listede, anahtarlı.
- `Hooks`- ...`pre_tool_use`- Evet.`post_tool_use`- Evet.`session_start`- Evet.`session_end`- Evet.
- 演示: 主智能体并行创建 3 个相互隔离的子智能体,汇总结果并持久化会话──

运行:

```
python3 code/main.py
npx tsx code/main.ts
```

追踪展示子智能体的上下文隔离(编排器上下文大小保持有界) 子执行和会话持久化──

## 实际应用(Use It)

- **Claude Agent SDK**Claude Code'u uygulamak için kullanmak için kullanılır.
- **Claude Managed Agents**:适合托管的长时间异步工作.
- **OpenAI Agents SDK**(第16 课): OpenAI'nin sahibi olan benzer ürünlere yöneliktir.
- **LangGraph + 自定义工具**Bu durum, daha çok bir sitematik durum için uygun.

## 交付成果(Gemiş Yap)

`outputs/skill-claude-agent-scaffold.md`Claude Agent SDK  uygulama yapı yapı, içerir子智能体、子、会话存储、MCP 服务器挂载和W3C 追踪传播──

## 练习(Eğitimler)

1. 添加子智能体创建器,将20 任务分批处理,每批并行运行5 个智能体──与每个任务创建一个子智能体相比,测量编排器上下文大小──
2.  gerçekleştirmek `PreToolUse`子,对 `write_file`调用限速: 每会话每分 5 次──追踪这一行为──
3. 接入 `list_subkeys`Ne biçim bir derinlik gömülü?
4. Bu deney gerçek bir şekilde gerçekleştirilecektir.`claude-agent-sdk`Python 包──工具注册 hangi değişiklikler var?
5. Claude Yönetim Ajanları 文档... ne durumda kendiliğinden yönetimden yönetimden geçecek?

## 关键术语(Key Terms)

| 术语 | 常见说法 | 实际含义 |
|------|----------------|------------------------|
| 智能体 SDK（Agent SDK） | “库形式的 Claude Code” | 执行框架（Harness）的组成：工具、MCP、钩子、子智能体和会话存储 |
| 子智能体（Subagent） | “子代理” | 独立上下文、独立预算；结果逐层返回 |
| 会话存储（Session store） | “对话数据库” | 持久化、加载、列出、删除对话轮次，并级联处理子智能体 |
| 钩子（Hook） | “生命周期回调” | 覆盖工具前后、会话、提示词提交、压缩及停止 |
| W3C 追踪上下文（W3C trace context） | “跨进程追踪” | 父跨度传播到 CLI 子进程 |
| Managed Agents | “托管执行框架（Harness）” | 由 Anthropic 托管的长时间异步工作 |
| `--session-mirror` | “对话记录镜像” | 将流式产生的会话轮次写入外部文件 |
| MCP 服务器（MCP server） | “工具接口” | 挂载到智能体的外部工具或资源来源 |

## 延伸阅读(Daha Fazla Okumak)

- [Claude Agent SDK 概览](https://platform.claude.com/docs/en/agent-sdk/overview)Claude Code'nın kitlesine
- [Anthropic《使用 Claude Agent SDK 构建智能体》（Building agents with the Claude Agent SDK）](https://www.anthropic.com/engineering/building-agents-with-the-claude-agent-sdk): üretim modüsü
- [Claude Managed Agents 概览](https://platform.claude.com/docs/en/managed-agents/overview):托管替方案
- [OpenAI Agents SDK](https://openai.github.io/openai-agents-python/)Çözüm:
