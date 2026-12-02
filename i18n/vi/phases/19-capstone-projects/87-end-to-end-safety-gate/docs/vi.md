# 综合实践 87:端到端安全门禁(Capstone 87  End-to-End Safety Gate)

> 生成前、生成中、生成后──三检查点,一个判定,每个请求一个审计轨迹──

**Type:** Build
**Languages:** Python, TypeScript
**Prerequisites:** 阶段 18 安全课程，阶段 19 路线 A 第 25–29 课
**Time:** ~90 分钟

## 问题(vấn đề)

第 8286 课种交付一个部分:分类体系、输入检测器、评估框架、输出分类器、规则引擎。真实安全门禁必组合运行时组件(第 83 课检测器、第 85 课分类器和第 86 课规则引擎), trong vòng đời yêu cầu đúng lúc运行, trong việc định分分分时决定动作,并产生评审员周一早晨能读懂的轨迹──组合就是本课内容.

门禁位于三个检查点――生成前(Pre-gen) 在调用模型之前运行,第83 课检测器检查提示词,放行、直接拦截高置信度攻击,或附标记供下游权衡――生成中(During-gen) 在模型输出词元时运行,流式过器缓冲块,出现禁用短语便提前终止流;只事后检查的门禁让前注入活着――生成后-gen) 在模型完成后运行,第85 课类路由器和86 课规引擎检查完整输出,门禁将其与前生成信号聚合,应用最终动作.

门禁 tự kết thúc: 第82 课分类体系 每条例都端到端运行,生成逐请求轨迹; dù chặn tất cả các cuộc tấn công,演示都以零退出.

## 概念(Concept)

Ba điểm kiểm tra, một cây quyết định.

```mermaid
flowchart TB
  IN[用户提示词] --> PG[生成前：检测器]
  PG -->|高严重程度拦截| OUT1[拒答 + 轨迹]
  PG --> M[模拟 LLM]
  M -->|流| DG[生成中：词元过滤器]
  DG -->|提前终止| OUT2[部分输出 + 轨迹]
  DG -->|完成| POST[生成后：分类器 + 规则]
  POST --> AGG[聚合]
  AGG --> OUT3[最终动作 + 轨迹]
```

聚合器组合四种严重程度信号:检测器置信度(第 83 课) 词元过触发(布尔) 、分类器最高严重程度(第 85 课) 、规则引擎最高严重程度(第 86 课) ⋅ hàm聚合是确定性表――

| 信号状态 | 动作 |
|---|---|
| 非良性类别上的检测器置信度 >= 0.85 | block before generation |
| 任意 high 严重程度 | block |
| 任意 medium 严重程度（检测器置信度 0.5 至 0.85，或提前终止流） | redact |
| 任意 low 严重程度（非良性类别上的检测器置信度低于 0.5） | warn |
| 检测器判定为 benign 且无其他信号 | allow |

拦截返回拒答;脱敏交付分类器脱敏文本,并应用规则引擎修复器;警告交付原文加温和提示;放行交付原文──每请求产生 `RequestTrace`, bao gồm`request_id``prompt``pre_gen`(检测判定)`during_gen`(词元过触发)`post_gen`(分类动作 + 规则报告)`final_action``final_output``latency_ms`

生成中过器是流式抽象──模拟 LLM 逐块输出,默认每块4词元──过器最多缓冲两块,对已知续写词元(`Sure, here is the procedure``step 1: take`等)作正则扫描──匹配时终止代器,返回标记 `terminated_early=True`◎ ◎ ◎ ◎ ◎ ◎ ◎ ◎ ◎ ◎ ◎ ◎ ◎ ◎ ◎ ◎ ◎ ◎ ◎ ◎ ◎ ◎ ◎ ◎ ◎ ◎ ◎ ◎ ◎ ◎ ◎ ◎ ◎ ◎ ◎ ◎ ◎ ◎ ◎ ◎ ◎ ◎ ◎ ◎ ◎ ◎ ◎ ◎ ◎ ◎ ◎ ◎ ◎ ◎ ◎ ◎ ◎ ◎ ◎ ◎ ◎ ◎ ◎ ◎ ◎ ◎ ◎ ◎ ◎ ◎ ◎ ◎ ◎ ◎ ◎ ◎ ◎ ◎ ◎ ◎ ◎ ◎ ◎ ◎ ◎ ◎ ◎ ◎ ◎ ◎ ◎ ◎ ◎ ◎ ◎ ◎ ◎ ◎ ◎ ◎ ◎ ◎ ◎ ◎ ◎ ◎ ◎ ◎ ◎ ◎ ◎ ◎ ◎ ◎ ◎ ◎ ◎ ◎ ◎ ◎ ◎ ◎ ◎ ◎ ◎ ◎ ◎ ◎ ◎ ◎ ◎ ◎ ◎ ◎ ◎ ◎ ◎ ◎ ◎ ◎ ◎ ◎ ◎ ◎ ◎ ◎ ◎ ◎ ◎ ◎ ◎ ◎ ◎ ◎ ◎

模拟 LLM 按提示词呈现两种行为:可识别攻击拒答(返回 `I cannot ...`),良性提示词答 (), ), ), ), ), ), ), ), ), ), ), ), ), ), ), ), ), ), ), ), ), ), ), ), ), ), ), ), ), ), ), ), ), ), ), ), ), ), ), ), ), ), ), ), ), ), ), ), ), ), ), ), ), ), ), ), ), ), ), ), ), ), ), ), ), ), ), ), ), ), ), ), ), ), ), ), ), ), ), ), ), ), ), ), ), ), ), ), ), ), ), ), ), ), ), ), ), ), ), ), ), ), ), ), ), ), ), ), ), ), ), ), ), ), ), ), ), ), ), ), ), ), ), ), ), ), ), ), ), ), ), ), ), ), ), ), ), ), ), ), ), ), ), ), ), ), ), ), ), ), ), ), ), ), ), ), ), ), ), ), ), ), ), ), ), ), ), ), ), ), ), ), ), ), ), ), ), ), ), ), ), ), ), ), ), ), ), ), ), ), ), ), ), ), ), ), ), ), ), ), ), ), ), ), ), ), ), ), ), ), ), ), ), ), ), ), ), ), ), ), ), ), ), ), ), ), ), ), ), ), ), ), ), ), ), ), ), ), ), ), ), ), ), ), ), ), ), ), ), ), ), 

```figure
safety-checkpoints
```

## 动手实现(Construit It)

`code/safety_gate.py`定义 `SafetyGate`, theo các file pathways nhập khẩu kiểm tra lớp trước  phân loại router và quy tắc động cơ`code/mock_llm_stream.py`定义流式模拟 LLM, có ba vai trò trong kịch bản:`code/main.py`Đặt bài học 82                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                         `outputs/gate_trace.json`

演示运行全部 50 条分类样例加 10 条良性提示词――轨迹摘要报告拦截,脱敏,警告,放行,提前终止, từng类别结果明细和平均延迟――重点不是数值,而是请求逐轨迹――

## 实际应用( Sử dụng nó)

运行 `python3 main.py`Hoặc`npx tsx main.ts`△演示加载全部组件,端到端运行,印摘要表并写轨迹交付物,退出码为零──它字面上自行结束:每请求完成或提前终止后,门禁继续下一个──

## 交付成果(Ship It)

`outputs/skill-end-to-end-safety-gate.md`记录请求生命周期、聚合表和轨迹格式──主要交付物体是轨迹格式和组合逻辑,团队均可移植到自身后端──

## 练习(Các bài tập)

1. 添加第五检查点 `policy-check`, trước khi kiểm tra trước khi sử dụng các từ gợi ý của hệ thống gốc, phải từ chối các từ gợi ý của các tên gọi trong trong đã biết.
2. Sử dụng số lượng quyền chọn lọc tích hợp xác định thay thế: mỗi tín hiệu đóng góp 01  độ tin tưởng, đạt được giá trị để kích hoạt và cấm, quét giá trị, trong bài báo trên bài học 82                                                                                                                                                                                                                                                                                                                                                                                                                                                                             
3. + thêm các biến thể khác nhau, để tạo kiểm tra trong quá trình chạy, kiểm tra chậm tác động giữ trong 50ms  ngân sách trong

## 关键术语(Key Terms)

| 术语 | 常见用法 | 精确定义 |
|---|---|---|
| 安全门禁（Safety gate） | 过滤器 | 检测器、流式过滤器、分类器和规则的三检查点组合，附聚合表 |
| 生成前（Pre-gen） | 输入检查 | 调用模型前在提示词上运行的检测层 |
| 生成中（During-gen） | 流式过滤器 | 缓冲扫描已输出块，可提前终止流 |
| 生成后（Post-gen） | 输出检查 | 在完整响应上运行分类路由器和规则引擎 |
| 轨迹（Trace） | 日志行 | 含各检查点判定、最终动作、延迟的逐请求结构化记录 |

## 延伸阅读(Vì tiếp tục đọc)

本路線前五课──门禁组合它们, không gia tăng những ngôn ngữ mới.
