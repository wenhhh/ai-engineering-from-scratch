# 技能库与终身学习(Skill Library and Lifelong Learning,Voyager)

> Voyager(Wang 等人,TMLR 2024) sẽ có thể thực hiện代码视为技能(Skill) ――技能名稱、可检索、可组合,并由环境反推动改进──这是Claude Agent SDK 技能、技能kit 和 2026年技能库模式的参考架构──

**Type:** Build
**Languages:** Python (stdlib), TypeScript
**Prerequisites:** 阶段 14 · 07（MemGPT）、阶段 14 · 08（Letta 记忆块，Letta Blocks）
**Time:** ~75 分钟

## Học tập mục tiêu (Sự học tập mục tiêu)

- Nói ra ba thành phần của Voyager: tự động khóa học (Automatic curriculum) 技能库 (Skill library) 代提示 (Iterative prompting) và các tác dụng riêng rẽ (Role of the Voyager).
- 解释 tại sao Voyager sẽ chuyển động không gian hành động (Action Space) đặt cho mã, chứ không phải là lệnh ban đầu.
- Sử dụng các tiêu chuẩn để thực hiện hỗ trợ đăng ký, kiểm tra, kết hợp và thất bại thúc đẩy cải tiến kỹ năng.
- 将 Voyager 模式映射到2026年Claude Agent SDK 技能和技能kit 生态──

## 问题(Vấn đề)

Mỗi lần gặp gỡ, từ đầu xây dựng lại khả năng của mình, sẽ phạm 3 sai lầm:

1. **浪费词元（Waste tokens）。**Mỗi nhiệm vụ đều được đưa ra lại cùng một lý thuyết.
2. **丢失进展（Lose progress）。**会话 A 学到的纠正不能转移到会话 B.
3. **无法完成长时程组合（Fail on long-horizon composition）。**复杂 nhiệm vụ cần trình độ năng lực, đơn giản chỉ đơn không thể thể hiện được.

Câu trả lời của Voyager là: sẽ xem mỗi năng lực có thể sử dụng được như một đoạn mã tên, lưu trữ trong bộ bưu trữ, theo tìm kiếm tương đồng, với các tập hợp kỹ năng khác, và dựa trên thực hiện cải tiến.

## 概念(The Concept)

### 三个组件 (Ba thành phần)

Voyager ((arXiv:2305.16291) xung quanh các bộ phận sau:

1. **自动课程（Automatic curriculum）。**Ưu tiên của một người có thể tìm hiểu về các vấn đề về sự phát triển của một người có thể tìm hiểu về các vấn đề về sự phát triển của một người có thể tìm hiểu về các vấn đề về sự phát triển của một người có thể tìm hiểu về các vấn đề về sự phát triển của một người có thể tìm hiểu về các vấn đề về sự phát triển của một người có thể tìm hiểu về các vấn đề về sự phát triển của một người có thể tìm hiểu về các vấn đề về sự phát triển của một người có thể tìm hiểu về các vấn đề về sự phát triển của một người có thể tìm hiểu về các vấn đề về sự phát triển của một người có thể tìm hiểu về các vấn đề về sự phát triển của một người có thể tìm hiểu về các vấn đề về sự phát triển của một người có thể tìm hiểu về các vấn đề về sự phát triển của một người có thể tìm hiểu về các vấn đề về sự phát triển của một người có thể tìm hiểu về các vấn đề về sự phát triển của một người có thể.
2. **技能库（Skill library）。**Mỗi kỹ năng đều có thể thực hiện được. Khi thành công trong nhiệm vụ, bạn có thể thêm kỹ năng mới, theo yêu cầu và mô tả.
3. **迭代提示机制（Iterative prompting mechanism）。**Khi thất bại, cơ thể thông minh nhận được thực hiện sai lầm, môi trường phản và tự kiểm chứng xuất, tái cải tiến kỹ năng.

Minecraft 评估(Wang 等人,2024) cho thấy, so với các dòng, số lượng vật phẩm độc đáo là 3,3 lần, đạt tốc độ công cụ làm bằng đá là 8,5 lần, công cụ làm bằng sắt là 6,4 lần, địa lý khám phá khoảng cách là 2,3 lần.

### 行动空间 = 代码(Trong không gian hành động = mã)

大多数智能体输出原始命令,Voyager 输出 JavaScript 函数──一项技能如下:

```
async function craftIronPickaxe(bot) {
  await mineIron(bot, 3);
  await mineStick(bot, 2);
  await placeCraftingTable(bot);
  await craft(bot, 'iron_pickaxe');
}
```

Nó được tạo thành bởi các kỹ năng, theo mô tả và được đặt trong chỉ mục lưu trữ, tìm kiếm được là các quy trình, chứ không phải là lời khuyên.

Đó là kỹ năng của Claude Agent SDK năm 2026: Naming, có thể truy cập được code.

### 技能检索(Skill lấy lại)

Đối mặt với nhiệm vụ mới  tạo ra một cái kim cương ,智能体:

1. Để mô tả nhiệm vụ tạo ra các cài đặt.
2. 查询技能库中最相似的顶级技能──
3. 检索 `craftIronPickaxe``mineDiamond``placeCraftingTable`Đúng vậy.
4. Sử dụng kỹ năng cơ bản để tìm kiếm thêm các kỹ năng mới.

Đây là mô hình thực hiện các kỹ năng của MCP 资源 (Phase 13) với Agent SDK: trong phạm vi kiến thức và mã hóa,并限于当前任务.

### 代改进 (làm tinh tế lặp đi lặp lại)

Chuyển đổi của Voyager:

1. 智能体编写技能──
2. 技能在环境中运行──
3. Trở lại:`success``error`(带堆轨迹)`self-verification failure`
4. 智能体以信号为上下文重写技能──
5. Chuyển đến thành công hoặc đạt được số lượng vòng lớn nhất.

Đây là sẽ tự tinh chỉnh (第 05 课) ứng dụng đến code generate,并以环境为依据进行验证.

### 课程与探索(Công trình và khám phá)

Các mô hình khóa học của Voyager dựa trên khả năng hiện tại của trí thông minh và công việc chưa hoàn thành, đề xuất các nhiệm vụ như:  ở bờ hồ xây dựng nơi trú ẩn.

Đối với các cơ thể sản xuất thông minh, điều này đối với những hoạt động thiếu sót: cho phép kho thầu kỹ năng hiện tại và một lĩnh vực, những kỹ năng nào chưa được bao gồm? Nhóm thường thực hiện điều này thông qua đánh giá các khóa học nhân tạo.

### Đây là một mô hình sẽ xuất hiện sai lầm ở đâu

- **技能库腐化（Skill library rot）。**Cùng kỹ năng này có mô tả khác nhau thêm 10 lần.
- **组合技能偏移（Composed-skill drift）。**Các kỹ năng phụ thuộc vào kỹ năng của cha được cải tiến.
- **检索质量（Retrieval quality）。**技能库超过几百项后, dựa trên mô tả kiểm tra khối lượng sẽ giảm đi.`category=tooling`︎

```figure
voyager-skills
```

## 动手实现(Construit It)

`code/main.py`实现标准库技能库:

- `Skill`:name、description、code(字符串形式)、version、tags、dependencies。
- `SkillLibrary`:注册、搜索(词元重叠)、组合(依赖拓排序) 和改进(更新时递增版本)
- 脚本化智能体注册三个基础技能、组合出第四个、遇到失败并改进──

运行:

```
python3 code/main.py
npx tsx code/main.ts
```

轨迹展示技能库写入、检索、组合、一次执行失败,以及 v2 改进,端到端呈现 Voyager 循环──

## 实际应用( Sử dụng nó)

- **Claude Agent SDK 技能（Skills）**(Anthropic): năm 2016 để xem xét thực hiện, mỗi kỹ năng có mô tả, mã và chỉ dẫn, được tải theo yêu cầu trong bài nói chuyện của Smart Body.
- **skillkit**(npm: skillkit): Face towards 32+ 个 AI 编码智能体的跨智能体技能管理──
- **自定义技能库（Custom skill libraries）**: dùng trong các lĩnh vực đặc biệt, chẳng hạn như SQL  kỹ năng của dữ liệu thông minh, cơ sở hạ tầng  kỹ năng của Terraform  kỹ năng của cơ sở thông minh.
- **OpenAI Agents SDK `tools`**Trong hình thức đơn giản nhất, mỗi công cụ đều là một kỹ năng nhẹ.

## 交付成果(Ship It)

`outputs/skill-skill-library.md`Để mục tiêu vận hành bất kỳ tạo ra bộ phận kỹ năng của Voyager, nhận được đăng ký, kiểm tra, quản lý và cải tiến phiên bản.

## 练习(Các bài tập)

1. Vì vậy`compose()`添加依赖环检测器. 技能 A依赖 B, còn B依赖 A 时会怎么样?
2. 实现每技能版本固定──父技能组合子技能 `crafting@1`时,改进为 `crafting@2`Không cần nâng cấp kỹ năng của cha.
3. Sử dụng các bộ biến đổi câu 嵌入或标准库 BM25 实现替换词元重叠检索──在含50技能的玩具库上测量 retrieval@5──
4. 添加课程智能体:给定当前技能库和领域描述,提出 5 项缺失技能──每周调用一次──
5. 阅读Anthropic's Claude Agent SDK 技能文档――调整示例技能库,使其符合SDK's技能结构定义(Schema) ――技能的可见性有什么变化?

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

## 延伸阅读(Vì tiếp tục đọc)

- [Wang 等人，Voyager（arXiv:2305.16291）](https://arxiv.org/abs/2305.16291):原始技能库论文──
- [Claude Agent SDK 概览（Overview）](https://platform.claude.com/docs/en/agent-sdk/overview): kỹ năng trong sản phẩm hóa năm 2026
- [Anthropic，用 Claude Agent SDK 构建智能体（Building agents with the Claude Agent SDK）](https://www.anthropic.com/engineering/building-agents-with-the-claude-agent-sdk):技能和子智能体实践。
- [Madaan 等人，Self-Refine（arXiv:2303.17651）](https://arxiv.org/abs/2303.17651): Chuyển đổi vòng lặp của Voyager
