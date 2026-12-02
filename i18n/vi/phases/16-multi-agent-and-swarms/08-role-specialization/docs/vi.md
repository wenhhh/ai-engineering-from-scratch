# 角色专门化:规划者,批评者,执行者,验证者 (Phát nghề chuyên môn, lập kế hoạch, phê bình, thực thi, xác minh)

> 2026 năm phổ biến nhất đa năng thông minh: một lập kế hoạch, một thực hiện, một phê bình hoặc xác nhận.`Code = SOP(Team)` ChatDev (ArXiv:2307.07924) thông qua 聊天链 (ArXiv:2503.13657) 串联设计师,程序员,评审员,测试员,并采用沟通式去幻觉 (沟通式去幻觉) ,即智能体明确索取缺失细节 (),即智能体明确索取缺失细节 () ,即智能体明确索取缺失细节 (),即智能体明确索取缺失细节 ().

**Type:** Learn + Build
**Languages:** Python (stdlib), TypeScript
**Prerequisites:** Phase 16 · 04 原语模型（Primitive Model）, Phase 16 · 05 监督者（Supervisor）
**Time:** ~60 分钟

## 问题(vấn đề)

Thường có nhiều hệ thống thông minh xuất hiện kết quả chung. Trong nhóm thảo luận, ba nhà biên tập đã viết ba phiên bản của cùng một hệ thống thông minh.

 Giải pháp không phải là nhiều cơ thể thông minh hơn, mà là các cơ thể thông minh khác nhau.  Phân bổ các vai trò khác nhau, cho các nhà phê bình lập kế hoạch không có công cụ, cho các nhà kiểm chứng các bộ thử nghiệm khách quan.

## 概念(Concept)

### 四种标准角色 (Những vai trò của bốn vị thần)

**规划者（Planner）。**读取目标,产出步骤列表或规范──工具:知识检索、文档──输出: cấu trúc kế hoạch──

**执行者（Executor）。**Mỗi bước trong kế hoạch đọc, sản xuất giao dịch vật dụng.

**批评者（Critic）。**Theo kế hoạch định ý định xem xét người thực hiện xuất khẩu.

**验证者（Verifier）。**读取交付物,运行确定性检查──工具:测试运行器、类型检查器、模式校验器──输出:通过/失败及证据──

 quan điểm của nhà phê bình, có lập trường, thường dựa trên LLM; quan điểm của nhà chứng minh, thường dựa trên mã.

### MetaGPT's SOP 模式(Mét đồ SOP của MetaGPT)

MetaGPT(arXiv:2308.00352)将软件工程 SOP 编码为角色提示词:

- **产品经理（Product Manager）**编写产品需求文档(PRD) 』
- **架构师（Architect）**产出系统设计――
- **项目经理（Project Manager）**拆分任务──
- **工程师（Engineer）**实现──
- **质量保证工程师（QA Engineer）**运行测试──

Mỗi vai trò có một mô hình nhập và ra nghiêm ngặt.`Code = SOP(Team)`n trình bày có nghĩa là: SOP xác định sẽ LLM 团队 biến thành có thể dự đoán dòng chảy.

### ChatDev 的沟通式去幻觉(ChatDev của giao tiếp ảo giác)

ChatDev 增加一个关键动作: khi người thực hiện cần các chi tiết cụ thể trong kế hoạch, trước tiên xác định hỏi nhà thiết kế tiếp tục.

实现方式:角色提示词包含需要未提供具体信息时,先按角色名称询问相关角色,再产出结果──

### 验证者为何最重要 (Tại sao người xác minh quan trọng nhất)

Cemri 等人(MAST) đã theo dõi 1642 lần nhiều cơ thể thông minh thực hiện thất bại──21.3% là thiếu hụt chứng minh (verification gap), đó là hệ thống đã giao trả lời cho các cuộc kiểm tra không người.

Pháo cáo của PwC (CrewAI) năm 2025, tăng chu kỳ kiểm tra cấu trúc, tỷ lệ xác thực tăng từ 10% lên 70%― một vai trò mang lại 7 lần lợi nhuận―

### 批评者与验证者(Critic vs verifier)

- 评审者 là đánh giá giao hàng chất lượng LLM.
- 验证人 là một quy trình xác định được thực hiện trên vật chất giao hàng.

两者都用──批评者发现验证者无法表达品味问题;验证者发现只有在运行时出现、批评者看不到的缺陷──

### 反模式(Đối với mô hình)

Mỗi vai trò trong hệ thống là LLM, mỗi vai trò có kết quả là我看没问题── đây là mô hình MAST cố障.

### 框架映射(quang khung bản đồ)

- **CrewAI**- Có thể là:`Agent(role, goal, backstory)`Đó là một bài học chuyên môn.
- **LangGraph**:节点可有专门提示词,边强执行流水线――
- **AutoGen**:GroupChat 中使用单词名称、面向特定角色的可交谈的代理──
- **OpenAI Agents SDK**:角色专门化 交接工具

```figure
swarm-roles
```

## 动手实现(Construit It)

`code/main.py`实现构建简单 Python 函数的4 角色流水线:

- **规划者（Planner）**产出规范──
- **执行者（Executor）**生成代码字符串──
- **批评者（Critic）**模拟 LLM, chỉ ra các vấn đề rõ ràng:
- **验证者（Verifier）**Trong hộp`exec`) trong运行生成代码, dùng test用例检验──

演示运行两次: một lần người thực hiện tạo ra mã chính xác, người phê bình và người chứng minh đều thông qua; một lần khác tạo ra mã lệch khỏi quy tắc, người phê bình vì mã có vẻ hợp lý và bỏ lỡ thiếu sót, người chứng minh vì thử nghiệm thất bại và phát hiện ra.

运行:

```
python3 code/main.py
npx tsx code/main.ts
```

## 实际应用( Sử dụng nó)

`outputs/skill-role-designer.md`接收任务,产出角色名单(3-5 个角色) 、 mỗi角色的输入输出模式和验证人检查──在将智能体接入框架前使用──

## 交付成果(Ship It)

检查清单:

- **至少一个确定性验证者。**绝不全部使用 LLM。
- **每个角色明确输入输出模式。**规划者返回规范而非散文;执行者读取该模式──
- **沟通式去幻觉。**信息缺失时执行者必须询问规划者,绝不编造――
- **批评者/验证者顺序。**Trước đây, người phê bình đã tìm thấy những vấn đề về thiết kế, sau đó, người kiểm tra đã tìm thấy những thiếu sót.
- **循环预算。**评评员/执行者最多修改 2轮,再升级交由人类──

## 练习(Các bài tập)

1. 运行 `code/main.py`, quan sát viên làm thế nào để phát hiện ra những thiếu sót của những người phê bình.`return`Các lần kiểm tra phân tích tĩnh số như một kiểm tra viên phụ. Nó có thể phát hiện ra những vấn đề gì khi kiểm tra bị bỏ lỡ?
2. 增加第五个角色需求分析员,将用户愿望转换为可交付规范的规范──
3. 阅读 MetaGPT 第 3 节智能体 (Agent) ,列出其 5角色的输入输出模式──
4. 阅读 ChatDev 聊天链图(arXiv:2307.07924 图 3), chỉ ra giao tiếp theo ảo giác ở đâu phá vỡ vòng lặp vô hạn ban đầu.
5. Phòng kiểm tra chính xác của PwC được tăng 7 lần từ vòng kiểm tra.

## 关键术语(Key Terms)

| 术语 | 常见说法 | 实际含义 |
|------|----------------|------------------------|
| 角色专门化（Role specialization） | “不同智能体，不同工作” | 为规划者/执行者/批评者/验证者调校不同系统提示词。 |
| SOP 模式（SOP pattern） | “编码的标准操作规程” | MetaGPT 思路：每个角色严格的输入输出模式把团队变成流水线。 |
| 沟通式去幻觉（Communicative dehallucination） | “先问，别编” | ChatDev 模式：缺细节时执行者问规划者，而非编造。 |
| 批评者（Critic） | “LLM 评审员” | 主观、有立场的评审者，发现品味问题，但可能被合理文字蒙蔽。 |
| 验证者（Verifier） | “确定性检查” | 基于代码判定通过/失败，如测试运行器、类型检查器、模式校验器，不会被蒙蔽。 |
| 验证缺口（Verification gap） | “没人检查” | 占 MAST 失败的 21.3%。交付答案时未运行本能发现缺陷的检查。 |
| 修改循环（Revision loop） | “批评者退回” | 批评者拒绝后，执行者根据反馈重跑，需要预算。 |
| 全 LLM 反模式（All-LLM anti-pattern） | “我看没问题” | 每个角色都是 LLM，没有确定性检查，是典型 MAST 故障。 |

## 延伸阅读(Vì tiếp tục đọc)

- [Hong 等：MetaGPT，多智能体协作元编程（MetaGPT: Meta Programming for Multi-Agent Collaboration）](https://arxiv.org/abs/2308.00352):SOP 作为角色提示词的参考文献
- [Qian 等：软件开发沟通智能体（Communicative Agents for Software Development，ChatDev）](https://arxiv.org/abs/2307.07924): Chatting链 + 沟通式去幻觉
- [Cemri 等：多智能体 LLM 系统为何失败（Why Do Multi-Agent LLM Systems Fail?）](https://arxiv.org/abs/2503.13657)MAST 分类法, chứng nhận thiếu hụt chiếm 21,3% thất bại
- [CrewAI 文档：智能体角色（Agent roles）](https://docs.crewai.com/en/introduction):生产角色定义接口
