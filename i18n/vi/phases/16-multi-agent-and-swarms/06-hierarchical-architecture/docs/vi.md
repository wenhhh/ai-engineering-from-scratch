# 层级架构及其故障模式 (Phương pháp kiến trúc hàng đầu và chế độ thất bại của nó)

> 层级结构 (级别结构) là một hệ thống quản lý, quản lý, quản lý, quản lý, quản lý, quản lý, quản lý, quản lý, quản lý, quản lý, quản lý, quản lý, quản lý, quản lý, quản lý, quản lý, quản lý, quản lý, quản lý, quản lý, quản lý, quản lý, quản lý, quản lý, quản lý, quản lý, quản lý, quản lý, quản lý, quản lý, quản lý, quản lý, quản lý, quản lý, quản lý, quản lý, quản lý, quản lý, quản lý, quản lý, quản lý, quản lý, quản lý, quản lý, quản lý, quản lý, quản lý, quản lý, quản lý, quản lý, quản lý, quản lý, quản lý, quản lý, quản lý, quản lý, quản lý, quản lý, quản lý, quản lý, quản lý, quản lý, quản lý, quản lý, quản lý, quản lý, quản lý, quản lý, quản lý, quản lý, quản lý, quản lý, quản lý, quản lý, quản lý, quản lý, quản lý, quản lý, quản lý, quản lý, quản lý, quản lý, quản lý, quản lý, quản lý, quản lý, quản lý, quản lý, quản lý, quản lý, quản lý, quản lý, quản lý, quản lý, quản lý, quản lý, quản lý, quản lý, quản lý, quản lý, quản lý, quản lý, quản lý, quản lý, quản lý, quản lý, quản lý, quản lý, quản lý, và quản lý, và quản lý`Process.hierarchical`                                                                                                                                                                                                                                                              `manager_llm`动态委派任务并验证输出──LangGraph đối phó hình thức`create_supervisor(create_supervisor(...))`Khi nhiệm vụ thực sự xuất hiện trong cấu trúc tổ chức, mô hình này rất tự nhiên. Nhưng nó cũng dễ bị rơi vào vòng quản lý: quản lý phân phối sai lầm của các công việc, sai phân loại sản xuất hoặc không thể đạt được sự đồng thuận.

**Type:** Learn + Build
**Languages:** Python (stdlib), TypeScript
**Prerequisites:** Phase 16 · 05 监督者模式（Supervisor Pattern）
**Time:** ~60 分钟

## 问题(vấn đề)

 Nếu người làm việc cũng là người giám sát thì sao?                                                                                                                                                                                                                                                        

 vấn đề là, LLM  quản lý không bằng với người quản lý. Người dưới biết những gì có được ổn định.

## 概念(Concept)

### 结构(Tình hình)

```
                 管理者
                 ┌─────┐
                 └──┬──┘
           ┌────────┴────────┐
           ▼                 ▼
       子管理者 A        子管理者 B
       ┌─────┐           ┌─────┐
       └──┬──┘           └──┬──┘
         ┌┴──┬──┐          ┌┴──┐
         ▼   ▼  ▼          ▼   ▼
       W1  W2  W3         W4  W5
```

Mỗi nội bộ có trách nhiệm lập kế hoạch, ủy ban và tổng hợp, chỉ có các nội bộ thực hiện công việc.

### 适用优势(Trong nơi nó tỏa sáng)

- **明确的组织映射。**Nếu thực tế nhiệm vụ phân chia theo các bộ phận, các văn bản đánh giá pháp lý, tài chính, kỹ thuật, tái汇总给高管, các mối quan hệ cấp là rõ ràng.
- **局部汇总（Local summarization）。**Mỗi nhà quản lý đầu tiên tổng hợp đội ngũ xuất phát, chuyển giao lại cho nhà quản lý cấp trên.

### 失效之处 (nơi nó bị vỡ)

2026 年复盘反复发现三种故障模式:

1. **任务分配错误（Task assignment error）。**管理者读目标时臆造分解方案,把任务交给错误子管理者──子管理者忠实执行收到的任务,错误直到顶层综合才显现,已经离人类原本可发现错误的位置远一层──
2. **输出误解（Output misinterpretation）。**子管理者返回无法验证断言 X,顶层概括为断言 X未获确认──含义在每层漂移──
3. **共识循环（Consensus loops）。**两个子管理者意见不一;顶层要求协调;它们重新向下委派;工作者重跑;子管理者回归有稍有不同的答案;如此循环──CrewAI的`Process.hierarchical`Sử dụng số bước giới hạn phòng ngừa, nhưng giới hạn tự nó trở thành siêu số.

### quyết định性问题 (The decisive question)

串行 (线性流水线) là cấp: nhiệm vụ thực sự có một nhóm độc lập, còn là một quá trình线性 biến thành cây? Nếu là sau, sử dụng串行; nếu là trước, sử dụng cấp, nhưng phải cho rõ ràng quy tắc phối hợp dự trữ ngân sách.

### 角色框架实现 (tạm dịch:

Đội ngũ của `Process.hierarchical`Trong chuyên nghiệp nhóm trên thiết lập quản lý LLM── quản lý:

- 接收顶层任务,
- Đưa nhiệm vụ cho đội,
- 评估团队输出,
- quyết định chấp nhận ‧ tái ủy nhiệm hay 代‧

文档:https://docs.crewai.com/en/introduction（在核心概念Các khái niệm cốt lõi 下查找层级流程Tuyên tắc cấp bậc)

### 图框架实现 (phục vụ thực hiện khung đồ thị)

LangGraph sử dụng các bộ `create_supervisor`调用──内层监督者拥有自己的图,外层把内层图视为不透明节点──调试时比 CrewAI更清晰,因为可以分别单步检查每张图;但更难表达树结构的动态重塑──

参考:https://reference.langchain.com/python/langgraph-supervisor。

```figure
swarm-hierarchy-token
```

## 动手实现(Construit It)

`code/main.py`运行一个3层结构:

- 顶层管理员:把任务拆为工程和法务分支,
- 工程子管理者:拆为前端和后端工作者,
- 法务子管理者:一个工作者。

演示对比正常路径 (nước đường bình thường)**扰动路径（Perturbed path）**: top level breakdown time will 法务误标为财务,观察错级联传播──子管理员忠实执行财务工作, top level综合器报告财务发现, nguyên thủy pháp lý vấn đề không ai trả lời──

运行:

```
python3 code/main.py
npx tsx code/main.ts
```

输出并排展示 两条路径中提出了什么要求与交付了什么──

## 实际应用( Sử dụng nó)

`outputs/skill-hierarchy-fitness.md`评估 given tasks should be used level level 串行还是平监督者──输入: nhiệm vụ mô tả、 tổ chức cấu trúc、协调预算──输出:模式建议及需要防范的具体故障模式──输出:模式建议及需要防范的具体故障模式──输入:

## 交付成果(Ship It)

交付层级模式时:

- **树深度上限设为 2。**Ba tầng sẽ khiến hầu hết các lỗi thoát khỏi phạm vi quan sát.
- **明确协调预算。**设置 cấp trên quản lý phải đưa ra quyết định cuối cùng trước số lượng lớn nhất của vòng, thường là 2。
- **每次综合保留来源（Provenance）。**Các đoạn trích của mỗi nút phải được trích dẫn để tạo ra các nút của nó.
- **分解漂移告警。**Mỗi bước quản lý hồ sơ phân tích kết quả, so sánh với truy vấn của người dùng.

## 练习(Các bài tập)

1. 运行 `code/main.py`, đối với các đường bình thường và rối loạn.
2. 增加第三层(顶层 → 子层 → 子子层 → 工作者) ―― đo lường độ sâu tăng lên, làm rối loạn đường tự khắc phục với tần suất xảy ra sự lệch hoàn toàn.
3. Trong mỗi con người quản lý, người lao động, luôn luôn nguyên thủy nhận được câu hỏi người dùng ban đầu.
4. 阅读 CrewAI của `Process.hierarchical`文档, chỉ ra một cơ chế phòng ngừa cụ thể (步数限制, manager_llm 约束), mô tả nó nhắm vào các故障模式.
5. So sánh các mô hình cấp độ LangGraph  giám sát viên và CrewAI.

## 关键术语(Key Terms)

| 术语 | 常见说法 | 实际含义 |
|------|----------------|------------------------|
| 层级结构（Hierarchical） | “组织结构图模式” | 监督者之上还有监督者，只有叶节点执行工作。 |
| 管理者 LLM（Manager LLM） | “老板” | 在内部节点负责分解、分配和验证的 LLM。 |
| 分解漂移（Decomposition drift） | “老板偏离了主题” | 顶层管理者的拆分不再覆盖原始问题。 |
| 协调循环（Reconciliation loop） | “无休止开会” | 子管理者有分歧，顶层重新委派，工作者重跑，循环到预算耗尽。 |
| 深度 2 上限（Depth-2 ceiling） | “别超过 2 层” | 经验防护机制：3 层及以上会摧毁可观测性。 |
| 金丝雀问题（Canary question） | “每层都有真实基准” | 始终原样接收原始查询、用于检测漂移的工作者。 |
| 来源链（Provenance chain） | “谁说了什么” | 从每次综合追溯到生成它的叶节点输出。 |

## 延伸阅读(Vì tiếp tục đọc)

- [CrewAI 简介：Process.hierarchical（CrewAI introduction）](https://docs.crewai.com/en/introduction):带管理者 LLM 
- [LangGraph 监督者参考（LangGraph supervisor reference）](https://reference.langchain.com/python/langgraph-supervisor): qua `create_supervisor`嵌套监督者
- [Anthropic 工程：Research 系统（Research system）](https://www.anthropic.com/engineering/multi-agent-research-system): Anthropic 为何有意选择平监督者而非层级模式
- [Cemri 等：多智能体 LLM 系统为何失败（Why Do Multi-Agent LLM Systems Fail?）](https://arxiv.org/abs/2503.13657)MAST 分类法;协调故障章节记录了分解漂移
