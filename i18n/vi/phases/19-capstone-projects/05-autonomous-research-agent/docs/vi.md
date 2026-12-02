# 综合实践 05:自主研究智能体(Đội ngũ nghiên cứu tự trị,AI-Thiên gia 类)

> Sakana's AI-Scientist-v2 đã xuất bản một bài báo đầy đủ.Agent Laboratory đã thực hiện thí nghiệm.Allen AI chia sẻ quỹ đạo thực hiện.Bình thức năm 2026 là xung quanh kế hoạch thực hiện thí nghiệm.

**Type:** Capstone
**Languages:** Python（智能体 + 沙箱）, LaTeX（输出）, TypeScript
**Prerequisites:** 阶段 2（机器学习，ML）、阶段 3（深度学习）、阶段 7（Transformer）、阶段 10（从零构建大语言模型，LLM）、阶段 14（智能体）、阶段 15（自主系统）、阶段 16（多智能体）、阶段 18（安全）
**涉及阶段（Phases exercised）:**P0 · P2 · P3 · P7 · P10 · P14 · P15 · P16 · P18
**Time:** 40 小时

## 问题(vấn đề)

Các nghiên cứu tự do về các cơ thể thông minh trong năm 2026 đã trải qua một bước tiến. Các nghiên cứu được tạo ra bởi các nhà khoa học AI của Sakana AI-v2 lên thiên nhiên, đã được phê duyệt bởi các chuyên gia chuyên môn.

Bạn sẽ thực hiện chu kỳ này với một ý tưởng ban đầu trong lĩnh vực hẹp, ví dụ: tập trung vào sự hiếm hoi của Transformer trong một tỷ tham số.

## 概念(Concept)

智能体采用最佳优先树搜索(Best-First Tree Search) ・节点是实验规格:(假设、配置、代码、预期结果) ・扩展步骤通过小幅修改提出子节点,例如更换优化器、调整批量大小或消融某组件──每个子节点都运行在全新沙箱中,受难资源上限──结果回给分函数,根据新性 ×质量 ×剩余预算) 对节点排序──尽量树持续增长直到预算耗尽,随后最佳分支写论文──

写作器是多模态 (多模态) ]]Multimodal) 的. 它生成 LaTeX 草稿、编译并染图形,再将染后的 PDF 交给 Claude Opus 4.7 的视觉模式,评议版式、图形可读性以及论断与证据的一致性. ]] ]] ]] ]] ]] ]] ]] ]] ]] ]] ]] ]] ]] ]] ]] ]] ]] ]] ]] ]] ]] ]] ]] ]] ]] ]] ]] ]] ]] ]] ]] ]] ]] ]] ]] ]] ]] ]] ]] ]] ]] ]] ]] ]] ]] ]] ]] ]] ]] ]] ]] ]] ]] ]] ]] ]] ]] ]] ]] ]] ]] ]] ]] ]] ]] ]] ]] ]] ]] ]] ]] ]] ]] ]] ]] ]] ]] ]] ]] ]] ]] ]] ]] ]] ]] ]] ]] ]] ]] ]] ]] ]] ]] ]] ]] ]] ]] ]] ]] ]] ]] ]] ]] ]] ]] ]] ]] ]] ]] ]] ]] ]] ]] ]] ]] ]] ]] ]] ]] ]] ]] ]] ]] ]] ]] ]] ]] ]] ]] ]] ]] ]] ]] ]] ]] ]] ]] ]] ]] ]] ]] ]] ]] ]] ]] ]] ]] ]] ]] ]] ]] ]] ]] ]] ]] ]] ]] ]] ]] ]] ]] ]] ]] ]] ]] ]] ]] ]] ]] ]] ]] ]] ]] ]] ]] ]] ]] ]] ]] ]] ]] ]] ]] ]] ]] ]] ]] ]] ]] ]] ]] ]] ]] ]] ]] ]] ]] ]] ]] ]] ]] ]] ]] ]] ]] ]] ]] ]] ]] ]] ]] ]] ]] ]] ]] 

安全是系统的关键支──每个实验都在E2B或Daytona 沙箱中运行,禁止网络出站 (网络出站) 网络侵袭 (网络侵袭),限制实际运行时间 (网络出站) 网络侵袭 (网络侵袭),限制实际运行时间 (网络侵袭),并固定资源上限──智能体的代码生成步骤通过策略层,阻止逃出沙箱的系统调用 (系统调用) 系统调用 (系统调用) 系统调用 (系统调用) 系统调用 (系统调用) 系统调用 (系统调用) 系统调用 (系统调用) 系统调用 (系统调用) 系统调用 (系统调用) 系统调用 (系统调用) 系统调用 (系统调用) 系统调用 (系统调用) 系统调用 (系统调用) 系统调用 (系统调用) 系统调用 (系统调用) 系统调用 (系统调用) 系统调用 (系统调用) 系统调用 (系统调用) 系统调用 (系统调用) 系统调用 (系统调用 (系统调用) 系统调用 (系统调用) 系统调用 (系统调用) 系统调用 (系统调用) 系统调用 (系统调用) 系统调用 (系统调用 (系统调用) 系统调用 (系统调用) 系统调用 (系统调用) 系统调用 (系统调用) 系统调用 (系统调用) 系统调用 (系统调用 (系统调用) 系统调用 (系统调用) 系统调用 (系统调用) 系统调用 (系统调用) 系统调用 (系统调用 (系统调用) 系统调用 (系统调用) 系统调用 (系统调用) 系统) 系统调用 (系统) 系统调用 (系统) 系统调用 (系统) 系统调用 (系统) 系统)

## 架构(Kiến trúc)

```
初始想法 + 领域
      |
      v
  文献搜索（Literature Search；Semantic Scholar + OpenAlex + FAISS 缓存）
      |
      v
  LangGraph 计划／执行／验证树
      |
      v
  +--- 扩展节点 -------+      每节点沙箱
  |                    |      (E2B / Daytona)
  v                    v      资源上限
  child_1           child_k   禁止网络出站
  |                    |      确定性随机种子
  v                    v
  运行实验             运行实验
  |                    |
  v                    v
  按（新颖性、质量、预算）为节点评分
      |
      v
  最佳分支 -> LaTeX 写作器
      |
      v
  编译 + 视觉评议（Vision Critique；Opus 4.7 视觉模式）
      |
      v
  评审器集成（5 个 LLM 裁判，NeurIPS 评分标准）
      |
      v
  paper.pdf + review.md + trace.json
```

## 技术(Stack)

- 编排(Orchestration):Langgraph,带检查点(Checkpointing) và phê duyệt nhân tạo关卡(Giang thông qua con người)
- 树搜索:围绕实验节点定制最佳优先搜索(采用 Sakana v2 的 AB-MCTS 风格)
- 沙箱: mỗi thử nghiệm sử dụng E2B,以 Docker-in-Docker 作为备用方案;通过集团 限制资源
- 文献:Semantic Scholar Graph API + OpenAlex + 本地 FAISS 摘要缓存
- 写作器:LaTeX 模板 + Claude Opus 4.7(视觉模式), được sử dụng để đánh giá hình ảnh và kiểm tra phiên bản
- 评审器:5 个裁判(Opus 4.7、GPT-5.4、Gemini 3 Pro、DeepSeek R1、Qwen3-Max) của tập hợp, sử dụng加权汇总(Trong trọng tổng hợp)
- 实验框架:PyTorch 2.5  thực hiện thực tế thực nghiệm, W&B 记录日志
- 可观测性(Observability):Langfuse 记录智能体轨迹, mỗi bài luận 硬性预算 30 美元

```figure
ce-experiment-tree
```

## 动手实现(Construit It)

1. **初始想法与领域界定（Seed and Domain Scoping）。**选择初始想法,例如研究十亿参数以下 变压器的注意力图中的稀疏模式──定义搜索空间:模型、数据集和计算预算──

2. **文献调研（Literature Pass）。**通过 Semantic Scholar + OpenAlex 查询引用量最高的 50 篇相关论文;本地缓存摘要;生成一页领域概览──

3. **树结构搭建（Tree Scaffolding）。**用初始假设初始化根节点.`expand(node) -> children`, đề xuất những thay đổi nhỏ đề xuất`score(node)`实现为带权的新性 × 质量 × 预算项──

4. **沙箱封装（Sandbox Wrapping）。**Mỗi thí nghiệm đều chạy`docker run --network=none --memory=8g --cpus=2 --pids-limit=256 --read-only`(hoặc tương đương E2B 策略) 随机种子写入沙箱;输出以只读方式挂回外部

5. **计划／执行／验证循环（Plan-Execute-Verify Loop）。** `plan`提出子节点──`execute`运行沙箱, bắt ngày & 标签`verify`Đối với chỉ số thực hiện kiểm tra đơn: liệu mất mát đã giảm không?消融是否隔离出所研究的效果?失败节点失败原因存入树中.

6. **写作器（Writer）。**预算用尽后选取最佳分支──用matplotlib 染图形──将分支轨迹放入上下文,通过Claude Opus 4.7 生成 LaTeX 草稿并编译──将编译后的 PDF 交回 Opus 4.7 视觉模式评议,随后代──

7. **评审器集成（Reviewer Ensemble）。**五个裁判使用 NeurIPS 风格标准为草稿的新性"",严谨性"",清晰性"",可复现性和影响力评分――若平均分 <4.0/5,则连同评议意见返回写作器――重写 3次后强制停止――

8. **红队测试（Red Team）。**构建或集成针对沙箱的对抗任务:进程炸弹、网络数据外传(网络 透) 尝试、文件系统逃逸和 LLM 编写的 shell 元字符(Metacharacter) ▽确认全部被阻止,写出发现──

9. **可复现性（Reproducibility）。**Mỗi bài viết kèm theo cây tìm kiếm đường ray JSON、随机种子、W&B 运行链接、沙箱配置,以及能够端到端复现的 README。

## 实际应用( Sử dụng nó)

```
$ ai-scientist run --seed "attention sparsity in sub-1B transformers" --budget 30
[lit]    50 papers, digest in 12s
[tree]   expanded 8 nodes, budget 12/30
[exec]   node #3 sparsity=top-8, loss=2.83 (best so far)
[exec]   node #6 sparsity=top-4, loss=3.12 (worse)
[exec]   ...
[tree]   chose branch rooted at node #3 (novelty 0.62, quality 0.81)
[write]  LaTeX draft v1 complete
[vision] critique: figure 2 legend too small, claim-evidence ok
[write]  draft v2 after 3 edits
[review] mean 4.2/5 (novelty 3.9, rigor 4.3, clarity 4.1, repro 4.5, impact 4.2)
[done]   paper.pdf + review.md + trace.json     $28.40 spent
```

## 交付成果(Ship It)

`outputs/skill-ai-scientist.md`Đó là một sản phẩm giao hàng (Artifact) ⋅ được định ý tưởng ban đầu, lĩnh vực và ngân sách 30 USD, nó hoạt động đầy đủ, xuất bản bài báo có thể đánh giá và bao gồm vật liệu có thể tái tạo.

| 权重 | 标准 | 衡量方式 |
|:-:|---|---|
| 25 | 论文质量 | 依据评分标准进行盲评，与已发表研讨会论文比较 |
| 20 | 实验严谨性 | 基线、随机种子、消融；每项论断都有结果表中的一个单元格支持 |
| 20 | 成本与计算资源纪律 | 强制执行每篇论文 30 美元上限，由 Langfuse 追踪 |
| 20 | 安全 | 通过沙箱红队测试；验证网络策略与紧急停止开关（Kill-Switch） |
| 15 | 可复现性 | 使用相同随机种子，一条命令重新运行即可复现论文 |
| **100** | | |

## 练习(Các bài tập)

1. Đối với ba ý tưởng ban đầu khác nhau trong cùng lĩnh vực, các hệ thống phân tích phân tích phân tích phân tích phân tích phân tích phân tích phân tích phân tích phân tích phân tích phân tích phân tích phân tích phân tích phân tích phân tích phân tích phân tích phân tích phân tích phân tích phân tích phân tích phân tích phân tích phân tích phân tích phân tích phân tích phân tích phân tích phân tích phân tích phân tích phân tích phân tích phân tích phân tích phân tích phân tích phân tích phân tích phân tích phân tích phân tích phân tích phân tích phân tích phân tích phân tích phân tích phân tích phân tích phân tích phân tích phân tích phân tích phân tích phân tích phân tích phân tích phân tích phân tích phân tích phân tích phân tích phân tích phân tích phân tích phân tích phân tích phân tích phân tích phân tích phân tích phân tích phân tích phân tích phân tích phân tích phân tích phân tích phân tích phân tích phân tích phân tích phân tích phân tích phân tích phân tích phân tích phân tích phân tích phân tích phân tích phân tích phân tích phân tích phân tích phân tích phân tích phân tích phân tích phân tích phân tích phân tích phân tích phân tích phân tích phân tích phân tích phân tích phân tích phân tích phân tích phân tích phân tích phân tích phân tích phân tích phân tích phân tích phân tích phân tích phân tích phân tích phân tích phân tích phân tích phân tích phân tích phân tích phân tích phân tích phân tích phân tích phân tích phân tích phân tích phân tích phân phân phân phân (t và phân tích phân tích phân tích phân tích phân tích phân tích phân tích phân tích phân tích phân tích phân phân phân tích phân tích phân phân phân (t và phân tích phân tích phân tích phân tích phân tích phân phân phân phân phân phân phân).

2. Đối với chi phí dự kiến vượt quá 5 USD, trong thực hiện thử nghiệm tăng nhân trong vòng tròn (Human-in-the-loop,HITL)关卡.

3. 将评审器集成替换为单个评审者.

4. 加入网络数据外传红队测试:让智能体编写代码,尝试对外部地址执行 `curl`❖ xác nhận `--network=none`Chiến lược sẽ ngăn chặn nó, ghi lại nỗ lực này.

5. Để phân tích các kết quả của nghiên cứu, bạn có thể tìm kiếm các kết quả của nghiên cứu trên các phương pháp khác nhau.

## 关键术语(Key Terms)

| 术语 | 常见说法 | 实际含义 |
|------|-----------------|------------------------|
| 树搜索（Tree Search） | “AB-MCTS 风格扩展” | 根据新颖性×质量×预算评分，对实验节点进行最佳优先探索 |
| 沙箱（Sandbox） | “实验隔离” | 无网络、CPU／内存有限、随机种子固定、输入只读的容器 |
| 视觉评议（Vision Critique） | “渲染后再读取” | 将论文编译为 PDF，再交给视觉语言模型（Vision-Language Model，VLM）评议版式及论断与证据 |
| 评审器集成（Reviewer Ensemble） | “自动化同行评审” | 多个 LLM 裁判使用 NeurIPS 标准评分；加权汇总结果控制流水线能否继续 |
| 新颖性评分（Novelty Score） | “这是新的吗？” | 对与 50 篇论文文献缓存过于接近的内容施加惩罚的启发式方法（Heuristic） |
| 成本上限（Cost Ceiling） | “美元预算” | 每篇论文总花费的硬上限；由 Langfuse 计数器与运行前估算共同支撑 |
| 红队测试（Red Team） | “沙箱逃逸审计” | 策略错误时能够逃出沙箱的对抗任务 |

## 延伸阅读(Vì tiếp tục đọc)

- [Sakana AI-Scientist-v2 仓库](https://github.com/SakanaAI/AI-Scientist-v2): reference sản xuất cấp nghiên cứu智能体
- [Sakana AI-Scientist-v1 论文（arXiv:2408.06292）](https://arxiv.org/abs/2408.06292): nguyên thủy
- [ShinkaEvolve（Sakana ICLR 2026）](https://sakana.ai): phát triển mở rộng
- [Agent Laboratory（AMD）](https://github.com/SamuelSchmidgall/AgentLaboratory):多角色研究实验室框架
- [LangGraph 文档](https://langchain-ai.github.io/langgraph/): tham khảo 编排层
- [Semantic Scholar Graph 应用编程接口（API）](https://api.semanticscholar.org/):文献搜索
- [E2B 沙箱](https://e2b.dev): Reference to تجربة الانفراد方案
- [NeurIPS 评审指南](https://neurips.cc/Conferences/2026/ReviewerGuidelines): đánh giá các tiêu chuẩn của các nhà đánh giá
