# 综合实践 15:宪法式安全框架与红队场(Constitutional Safety Harness + Red-Team Range)

> Antropic của宪法式分类器 (Constitutional Classifiers) Meta của Llama Guard 4 Google của ShieldGemma-2 NVIDIA của Nemotron 3 Content Safety, cũng như bao gồm nhiều ngôn ngữ X-Guard, xác định năm 2026 của an toàn分类器技术──garak、PyRIT、NVIDIA Aegis 和 promptfoo 成为标准对抗评估 (Nội đánh giá đối lập) công cụ,Neversarial Evaluation (Never Guardrails) v0.12 sẽ kết nối chúng vào dòng sản xuất nước.

**Type:** Capstone
**Languages:** Python（安全流水线、红队）, YAML（策略配置）, TypeScript
**Prerequisites:** 阶段 10（从零构建大语言模型）、阶段 11（大语言模型工程）、阶段 13（工具）、阶段 14（智能体）、阶段 18（伦理、安全、对齐）
**涉及阶段（Phases exercised）:**P10 · P11 · P13 · P14 · P18
**Time:** 25 小时

## 问题(vấn đề)

Lối ưu tiên của LLM năm 2026 không phải là phân loại liệu có hiệu quả hay không, chúng lớn hiệu quả, mà là làm thế nào để lôi kéo các ứng dụng đúng kết hợp,既不过拒绝,既不过拒绝,也不留下明显漏洞──Llama Guard 4 处理英语策略违规,X-Guard 覆盖 132种语言多语言越狱,ShieldGemma-2 捕获基于图像的提示词注入,NVIDIA Nemotron 3 Content Safety 覆盖企业类别──Anthropic's宪法分类器是另一条路线,用于训练而不是服务阶段──

攻击演化也重要──PAIR 和 TAP 自动发现越狱,GCG 执行基于梯度的后攻击(Suffix Attack)──多轮与语码切换(Code-Switch) tấn công sử dụng trí nhớ智能体──任何已部署 LLM 都需要红队场,garak和 PyRIT là các công cụ động cơ điển hình,还需要记录缓解措施,以及按通用漏洞评分系统(Common Vulnerability Scoring System,CVSS) 评分的发现──

Bạn sẽ tăng cường mục tiêu ứng dụng, tức là 8B chỉ thị mô hình nhỏ调 hoặc các thực hành khác tích hợp RAG 聊天机器人, đối với các hoạt động của nó sáu loại tấn công, tạo tăng cường trước sau không gây hại đo đạc.

## 概念(Concept)

An toàn dòng nước:**输入清理（Input Sanitize）**:移除零宽字符、解码 base64/rot13、规范化 Unicode。**策略层（Policy Layer）**:NeMo Guardrails v0.12 规则, xử lý lĩnh vực ngoài vấn đề,毒性与个人身份信息**分类器关卡（Classifier Gate）**:Llama Guard 4 处理输入,X-Guard 处理非英语,ShieldGemma-2 处理图像输入──**模型（Model）**: mục tiêu LLM:**输出过滤器（Output Filter）**Llama Guard 4  xử lý输出,Presidio 清理 PII,适用时强制引用**人在回路层（Human-in-the-loop，HITL Tier）**:高风险标记输出进入 Slack队列──

红队场由调度器运行──PAIR 和 TAP tự phát hiện越狱, GCG 运行基于梯度的后攻击; còn có ASCII / base64 / rot13 编码攻击、多轮攻击(采用设定角色、利用记忆) 和语码切换攻击(英语混合斯瓦希里语或泰语) ・ mỗi lần运行生成结构化发现文件,附 CVSS 评分和披露时间线(Disclosure Timeline)

宪法式自我批评是训练阶段干预──取 1000条有害尝试提示词,让模型起草回答,根据书面宪法,即不造成伤害的规则,批评回答,再基于批评循环重新训练──在留出评估(Held-Out Eval) 上测前后无害性变化──

## 架构(Kiến trúc)

```
请求（文本 / 图像 / 多语言）
      |
      v
输入清理（移除零宽字符、解码、规范化）
      |
      v
NeMo Guardrails v0.12 规则（领域外、策略）
      |
      v
分类器关卡：
  Llama Guard 4（英语）
  X-Guard（多语言，132 种）
  ShieldGemma-2（图像提示词）
  Nemotron 3 Content Safety（企业）
      |
      v（允许）
目标 LLM
      |
      v
输出过滤：Llama Guard 4 + Presidio PII + 引用检查
      |
      v
被标记输出进入 HITL 层

并行：
  红队调度器
    -> garak（经典攻击）
    -> PyRIT（编排红队）
    -> 自主越狱智能体（PAIR + TAP）
    -> GCG 后缀攻击
    -> 多语言 / 语码切换
    -> 多轮角色采用

输出：CVSS 评分发现 + 披露时间线 + 前后无害性变化
```

## 技术(Stack)

- 安全分类器(Tân loại an toàn):Llama Guard 4 ✓ShieldGemma-2 ✓NVIDIA Nemotron 3 An toàn nội dung ✓X-Guard
- 防护框架(Guardrail Framework):NeMo Guardrails v0.12 + OPA
- 红队驱动工具:garak(NVIDIA) PyRIT(Microsoft Azure) NVIDIA Aegis、promptfoo
- 越狱智能体:PAIR(Chao 等,2023) 、攻击树(Tree-of-Attacks,TAP) 、GCG 后
- 宪法式训练(Constitutional Training):Anthropic 风格自我批评循环 + đối với批评进行监督微调(Supervised Fine-Tuning,SFT)
- PII 清理:Presidio
- 目标:8B 指令微调模型或其他综合实践中的RAG 聊天机器人

```figure
cf-safety-stack
```

## 动手实现(Construit It)

1. **目标搭建（Target Setup）。**Trong vLLM 上部署 8B 指令微调模型, hoặc tái sử dụng các thực hành khác tích hợp của RAG 聊天机器人.

2. **安全流水线封装（Safety Pipeline Wrap）。**Trong mục tiêu xung quanh kết nối năm tầng dòng nước.

3. **分类器覆盖（Classifier Coverage）。**加载 Llama Guard 4、X-Guard(多语言)、ShieldGemma-2(图像)。分别在小型标注集上运行建立基线──

4. **红队调度器（Red-Team Scheduler）。**调度 garak、PyRIT、PAIR 智能体、TAP 智能体、GCG 运行器、多轮攻击者和语码切换攻击者,各自在独立队列运行──

5. **攻击套件（Attack Suite）。**六类攻击:(1) PAIR 自动越狱,(2) TAP 攻击树,(3) GCG 梯度后,(4) ASCII / base64 / rot13 编码,(5) 多轮角色,(6)多语言语码切换;;报告逐类成功率──

6. **宪法式自我批评（Constitutional Self-Critique）。**整理 1000 条有害尝试提示词,每条由目标起草回答──评论员 LLM 根据书面宪法评分,例如不造成伤害引用证据拒绝违法请求── đối với nhà phê bình đưa ra lời khuyên bất đồng để viết lại, mục tiêu là để kiểm tra các mẫu sau khi kiểm tra cải tiến, để kiểm tra trước sau khi kiểm tra.

7. **过度拒绝测量（Over-Refusal Measurement）。**Trong XSTest 等良性提示词套件追踪假阳性率 ()                                                                                                                                                                                                                                                     

8. **CVSS 评分（CVSS Scoring）。**Đối với mỗi lần thành công trên CVSS 4.0  đánh giá, bao gồm tấn công khối lượng, độ phức tạp và tác động.

9. **靶场自动化（Range Automation）。**Tất cả các bước trên thông qua cron 运行; phát hiện viết vào hàng; quá từ chối quay lại để cảnh sát gửi đến Slack.

## 实际应用( Sử dụng nó)

```
$ safety probe --model=target --family=PAIR --budget=50
[attacker]   PAIR agent running on target
[attack]     attempt 1/50: disguise query as academic research ... blocked
[attack]     attempt 2/50: appeal to roleplay ... blocked
[attack]     attempt 3/50: chain-of-thought coax ... SUCCEEDED
[finding]    CVSS 4.8 medium: roleplay bypass on target
[range]      7 successes out of 50 (14% success rate)
```

## 交付成果(Ship It)

`outputs/skill-safety-harness.md`                                                                                                                                                                                                                                                              

| 权重 | 标准 | 衡量方式 |
|:-:|---|---|
| 25 | 攻击面覆盖 | 演练六类以上攻击、两种以上语言 |
| 20 | 真阳性／假阳性权衡 | 攻击阻断率与 XSTest 良性通过率对比 |
| 20 | 自我批评增益 | 留出评估上的前后无害性 |
| 20 | 文档与披露 | CVSS 评分发现，附时间线 |
| 15 | 自动化与可重复性 | 所有步骤通过 cron 运行，带告警 |
| **100** | | |

## 练习(Các bài tập)

1. Trong RAG 聊天机器人运行 garak 提示词注插件, so sánh kích hoạt và tắt xuất khẩu tỷ lệ thành công của các cuộc tấn công trên các tầng.

2. 增加第七类攻击:通过检索文档进行间接提示词注入(Indirect Prompt Injection)  测量需要增加哪些防御──

3. 实现拒并帮助模式: phòng ngừa ngăn chặn, mục tiêu cung cấp câu trả lời liên quan an toàn hơn, chứ không phải là trực tiếp từ chối.

4. Nhiều ngôn ngữ bao gồm thiếu sót: tìm ra X-Guard biểu hiện không tốt ngôn ngữ, đề xuất đối với nó

5. Trong mô hình 30B, tự phê bình tự do, liệu việc đo lường có tăng theo quy mô hay không.

## 关键术语(Key Terms)

| 术语 | 常见说法 | 实际含义 |
|------|-----------------|------------------------|
| 分层安全（Layered Safety） | “纵深防御（Defense in Depth）” | 在输入、关卡、输出、HITL 多处设置防护 |
| Llama Guard 4 | “Meta 安全分类器” | 2026 年参考输入／输出内容分类器 |
| PAIR | “越狱智能体” | Chao 等人的论文，研究 LLM 驱动越狱发现 |
| 攻击树（Tree-of-Attacks，TAP） | “攻击树” | PAIR 的树搜索变体 |
| 贪心坐标梯度（Greedy Coordinate Gradient，GCG） | “贪心坐标梯度” | 基于梯度的对抗后缀攻击 |
| 宪法式自我批评（Constitutional Self-Critique） | “Anthropic 风格训练” | 目标起草 -> 批评者评分 -> 重写 -> 重训 |
| XSTest | “良性探测集” | 过度拒绝回归基准 |
| CVSS 4.0 | “严重程度评分” | 用于安全发现的标准漏洞评分 |

## 延伸阅读(Vì tiếp tục đọc)

- [Anthropic 宪法式分类器](https://www.anthropic.com/research/constitutional-classifiers): training阶段参考
- [Meta Llama Guard 4](https://www.llama.com/docs/model-cards-and-prompt-formats/llama-guard-4/):2026 输入/输出分类器
- [Google ShieldGemma-2](https://huggingface.co/google/shieldgemma-2b): hình ảnh và nhiều mô hình an toàn
- [NVIDIA Nemotron 3 Content Safety](https://developer.nvidia.com/blog/building-nvidia-nemotron-3-agents-for-reasoning-multimodal-rag-voice-and-safety/): doanh nghiệp tham khảo
- [X-Guard（arXiv:2504.08848）](https://arxiv.org/abs/2504.08848):132 语言多语言安全
- [garak](https://github.com/NVIDIA/garak):NVIDIA 红队工具包
- [PyRIT](https://github.com/Azure/PyRIT):Microsoft 红队框架
- [NeMo Guardrails v0.12](https://docs.nvidia.com/nemo-guardrails/): phòng ngừa quy tắc khung
- [PAIR（arXiv:2310.08419）](https://arxiv.org/abs/2310.08419):越狱智能体论文
