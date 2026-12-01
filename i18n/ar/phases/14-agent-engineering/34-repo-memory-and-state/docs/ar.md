# 仓库记忆与持久状态 (وضع الذاكرة والحالة الدائمة)

> 聊天历史易失,仓库持久──工作台将智能体状态存入版本化文件,使下次会议、下次智能体和下位审查者都从同一事实来源读取──

**Type:** Build
**Languages:** Python（标准库，可选 `jsonschema`）, TypeScript
**Prerequisites:** 第 14 阶段 · 32（最小工作台）
**Time:** 约 60 分钟

## 學习目標 (تعليم أهداف)

- تعريف ما ينتمي إلى مخزن الذكريات، ما ينتمي إلى التاريخ.
- لأجل`agent_state.json`和 `task_board.json`编写 JSON 结构定义(منظمة JSON)。
- 构建状态管理器,原子地加载、校验、修改和持久化状态──
- استخدام البنية المحددة (Schema) رفض خطأ الكتابة، تجنب التلف

## مشكلة (المشكلة)

智能体结束会话,聊天关闭――下个会话开开,询问从哪里开始――模型说让我检查文件,读取过时笔记,重复已完成工作――更糟糕的时候,它重写已完成文件,因为没有人告诉它文件已完成――

الحل للعمل هو الذاكرة المخزن: وضع الحالة في المخزن JSON 文件, حسب البنية المحددة (Schema) إدخال, إثبات الذرات, تسهيل في تقارنة الاختلافات في مراجعة الكود.

## مفهوم (المفهوم)

```mermaid
flowchart LR
  Agent[智能体循环] --> Manager[StateManager]
  Manager --> Schema[agent_state.schema.json]
  Schema --> Validate{有效?}
  Validate -- 是 --> Write[agent_state.json]
  Validate -- 否 --> Reject[拒绝并抛出异常]
  Write --> Manager
```

### 什么属于仓库记忆 ((ما ينتمي إلى ذاكرة الاحتفاظ)

| 应包含 | 不应包含 |
|---------|-----------------|
| 活跃任务 ID | 原始聊天记录 |
| 本会话改动文件 | 词元级推理追踪 |
| 智能体所作假设 | “用户似乎不耐烦” |
| 未解决阻塞 | 采样生成内容 |
| 下一步动作 | 厂商特定模型 ID |

判据是持久价值: بعد ثلاثة أشهر هل مازال المعدل المعدل المعدل المعدل المعدل المعدل المعدل المعدل المعدل المعدل المعدل المعدل المعدل المعدل المعدل المعدل المعدل المعدل المعدل المعدل المعدل المعدل المعدل المعدل المعدل المعدل المعدل المعدل المعدل المعدل المعدل المعدل المعدل المعدل المعدل المعدل المعدل المعدل المعدل المعدل المعدل المعدل المعدل المعدل المعدل المعدل المعدل المعدل المعدل المعدل المعدل المعدل المعدل المعدل المعدل المعدل المعدل المعدل المعدل المعدل المعدل المعدل

### 结构定义优先的状态(الوضع الأول من الخطة)

تعريف JSON 结构(JSON Schema) هو اتفاق. لا يوجد هناك، كل جهاز ذكي سوف يضيف نفسه في حلقة جديدة، المراجع يجب أن يعيد فهم هيكل البيانات، يجب أيضا أن يكتب هذا الكتاب للنسخة القديمة إصدارات معالجة خاصة.

结构定义涵盖:

- ضرورة
- 允许的 `status`‬ ‬
- 禁止值,例如数组 cannot为 `null`.
- 模式约束، على سبيل المثال المهام ID 匹配 `T-\d{3,}`.
- استخدام لغة النسخة المتحركة

### 原子写入(كتابة الذرية)

状态写入必须能承受部分失败:先写临时文件,fsync,再命名覆盖目标―― حالة الملف هو حقيقة المصدر، نصف كتابة الملف من دون الملف أسوأ.

### 迁移(الاهجرة)

结构定义变更时,应在升级版本的同时交交迁脚本──状态文件携带 `schema_version`字段;管理器拒绝加载无法迁移的版本──

```figure
wb-state-persist
```

## 动手实现(بنيها)

`code/main.py`实现:

- `agent_state.schema.json`和 `task_board.schema.json`.
- 纯标准库验证器,支持 JSON 结构定义(JSON Schema) 的子集:required、type、enum、pattern、items。
- `StateManager.load`.`StateManager.update`.`StateManager.commit`, باستخدام الملفات المؤقتة加重命名实现原子写入
- 修改、持久化、重载状态并证明往返一致性演示──

运行:

```
python3 code/main.py
npx tsx code/main.ts
```

脚本写入 `workdir/agent_state.json`和 `workdir/task_board.json`, في الجولة اثنين تغييرها, كل خطوة طبعت من خلال حالة تجربة

## نمط الإنتاج في البرية)

أدناه أربعة ممارسات تجعل الحد الأدنى من هذه الدورة قادرة على استخدام مخزن واحد للتعاون متعدد الذكاء.

**临时文件加重命名的原子写入不是可选项。**2026 سنة 3 أشهر حشرة النباتات  المشاريع نقص التقارير واضحة سجل هذا النظام الفاشل: من خلال `write_text()`写入 `state.json`، عادة ما يتم القبض عليها ومُستمتعة في المُنتصف. جزء من الكتابة يؤدي إلى استعادة المحادثة من حالة الفساد.`tempfile.mkstemp`, كتابة ,`fsync`،`os.replace`, الأخير في POSIX و Windows 上原子重命名──本课 `atomic_write`هذا ما تفعله

**每次非幂等工具调用都要有幂等键。**智能体在调用工具后、为结果建立检查点前崩,恢复就会重试调用──读取安全,邮件、数据库插入、文件上传危险──模式是:执行前把每个工具调用 ID 记录到`pending_calls.jsonl` في محاولة أخرى، كان هناك حالة من الانفصال عن استخدام وتسجيل النتائج.

**大型产物与状态分离。**لا تنشر CSV 长对话记录 أو توليد الملفات إلى مخزن `agent_state.json` سيبقون المنتجات لوحدها في الملف أو سيبقونها في مخزن المنتجات، والحالة تبقى فقط في الطريق.

**事件溯源用于审计，快照用于恢复。**كل مرة تغييرات إضافية`state.events.jsonl`), 定期快照到 `state.json` استعادة وقت دراسة                                                                                                                                                                                                                                                           

**迁移结构定义（Schema），否则拒绝加载。**整数 `schema_version`هو اتفاق. المدير يواجه نسخة غير معروفة من الملفات.`tools/migrate_state.py`كل مرة يبدأ فيها

## 实际应用(استعمل ذلك)

生产中:

- **LangGraph 检查点存储器（Checkpointers）。**نفس الفكر، مختلف الاحتفاظ. ستبقى حالة الصورة إلى SQLite. Postgres أو بعد تعريف نفسها. عندما ينفذ معالجة نقطة الاحتفاظ.
- **Letta 记忆块（Memory blocks）。**遵循结构定义 ()                                                                                                                                                                                                                                                            
- **OpenAI Agents SDK 会话存储（Session store）。**يمكن إدخالها ودعمها تعريف الهيكل ((الخطة) في نهاية الظهر.

## 交付成果(شحن ذلك)

`outputs/skill-state-schema.md`لإنتاج المشاريع على JSON 结构定义(JSON Schema) ، بشكل منفصل للاستخدام في حالة و لوحة المهمات ، في نفس الوقت إنتاج إدخال النووي في كتابة Python `StateManager`和迁移脚本骨架,避免下次结构定义升级破坏工作台──

## 练习(تمارين)

1. إضافة`last_human_touch`时间──人工编辑后五秒内拒绝智能体写入──
2. 扩展验证器支持 `oneOf`، بحيث تكون المهمة مهمة بناء أو مهمة مراجعة لها أجزاء مختلفة من الضروري.
3. إضافة`schema_version`, إصدار v1 إلى v2  انتقال ,将 `blockers`重命名为`risks`.
4. سوف نقلها من الملفات المحلية إلى SQLite، للحفاظ على`StateManager`نسبة الإستجابة لا تتغير
5. دع جسمين ذكيين يخلقون 50 ثانية على نفس الملفات

## 关键术语(شروط مفتاح)

| 术语 | 常见说法 | 实际含义 |
|------|----------------|------------------------|
| 仓库记忆（Repo memory） | “笔记文件” | 按结构定义（Schema）存储在仓库跟踪文件中的状态 |
| 结构定义优先（Schema-first） | “校验输入” | 先定义契约，再写入，拒绝漂移 |
| 原子写入（Atomic write） | “重命名就行” | 写临时文件、fsync、重命名，防止部分失败造成损坏 |
| 迁移（Migration） | “结构定义升级” | 将 vN 状态转换为 v(N+1) 状态的脚本 |
| 权威记录系统（System of record） | “事实来源” | 工作台视为权威的产物 |

## 延伸阅读(تعالي القراءة)

- [JSON 结构定义（JSON Schema）规范](https://json-schema.org/specification.html)
- [LangGraph 检查点存储器（Checkpointers）](https://langchain-ai.github.io/langgraph/concepts/persistence/)
- [Letta 记忆块（Memory blocks）](https://docs.letta.com/v1-sdk/memory/memory-blocks)
- [Fast.io《AI 智能体状态检查点实践指南》（AI Agent State Checkpointing: A Practical Guide）](https://fast.io/resources/ai-agent-state-checkpointing/): تحديد الأولوية الهيكل ٬ امتلاك  نقطة فحص
- [Fast.io《AI 智能体工作流状态持久化：2026 最佳实践》（AI Agent Workflow State Persistence: Best Practices 2026）](https://fast.io/resources/ai-agent-workflow-state-persistence/):并发控制、TTL、事件溯源
- [Hive 问题 #6263：非原子 state.json 写入被静默忽略](https://github.com/aden-hive/hive/issues/6263): نموذج الفشل في المشاريع الحقيقية
- [eunomia《检查点/恢复系统：演进、技术、应用》（Checkpoint/Restore Systems: Evolution, Techniques, Applications）](https://eunomia.dev/blog/2025/05/11/checkpointrestore-systems-evolution-techniques-and-applications-in-ai-agents/): ستعمل النظام التشغيلي في تاريخ نقطة فحص/ استعادة التركيبات الأساسية للمستخدمين الذكاء
- [Indium《2026 年长时间运行 AI 智能体的七种状态持久化策略》（7 State Persistence Strategies for Long-Running AI Agents in 2026）](https://www.indium.tech/blog/7-state-persistence-strategies-ai-agents-2026/)
- [Microsoft Agent Framework，压缩（Compaction）](https://learn.microsoft.com/en-us/agent-framework/agents/conversations/compaction):厂商检查点管理器
- 第14 阶段 · 08: حسابات الحياه والنوم
- 第14 阶段 · 32: كتابة البرنامج على الهيكل المحدد
- 第14 阶段 · 40: حسب نفس الهيكل تعريف
