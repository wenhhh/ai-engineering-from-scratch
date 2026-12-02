# 综合实践 17: cá nhân AI 导师( cá nhân AI Tutor,自适应、多模态、带记忆)

> Khanmigo(Khan Academy)、Duolingo Max、Google LearnLM / Gemini for Education、Quizlet Q-Chat 和 Synthesis Tutor trong năm 2026 đã cung cấp một số phương pháp huấn luyện theo quy mô lớn.

**Type:** Capstone
**Languages:** Python (backend, learner model), TypeScript (web app, learner model scaffold), SQL (curriculum graph via Postgres + Neo4j)
**Prerequisites:** 阶段 5（自然语言处理，NLP）、阶段 6（语音）、阶段 11（大语言模型工程）、阶段 12（多模态）、阶段 14（智能体）、阶段 17（基础设施）、阶段 18（安全）
**涉及阶段（Phases exercised）:**P5 · P6 · P11 · P12 · P14 · P17 · P18
**Time:** 30 小时

## 问题(vấn đề)

自适应辅导(Adaptive Tutoring) từng là một phương tiện nhỏ trong nghiên cứu khoa học và khoa học giáo dục, đến năm 2026 đã trở thành một sản phẩm tiêu dùng.

Bạn sẽ xây dựng một nhóm cụ thể như vậy. Các tiêu chuẩn đo lường là nghiên cứu hiệu quả thực tế: 10 người học, kéo dài hai tuần, so sánh trước và sau thử nghiệm.

## 概念(Concept)

Hệ thống có 4 thành phần.**导师策略（Tutor Policy）**Đây là chu kỳ cơ bản: học viên yêu cầu câu trả lời khi đưa ra câu hỏi hướng dẫn, câu trả lời khi bước vào khái niệm sau,卡住时提供支架式提示(Scaffolded Hint)**学习者模型（Learner Model）**采用贝叶斯知识追踪 (BKT) hoặc简单变体, mỗi lần giao tiếp sau khi cập nhật các khóa học**课程图谱（Curriculum Graph）**Trong Neo4j, các khái niệm được bảo tồn và cải tạo trong các phương pháp khác nhau.**记忆（Memory）**采用代理记忆 风格的情景与语义存储, lưu trữ trước giao tiếp、错误和偏好──

User experience is多模态的:文本输入用于键入答案;LiveKit + Whisper 支持语音输入,复用综合实践 03;dots.ocr 或 PaliGemma 2 处理数学题照片;Cartesia Sonic-2 输出语音。安全采用Llama Guard 4、阻断成人内容、暴力和自伤的适龄过器,以及考虑COPPA 记忆保留策略。

效果研究就是交付物: 10 名学习者,两周,前测与后测――报告学习增益变化及置信区间(Confidence Interval) ・与非自适应基线相比较:内容相同,线性呈现,不使用导师策略――

## 架构(Kiến trúc)

```
学习者设备
  |
  +-- 文本         -> 网页应用
  +-- 语音         -> LiveKit Agents（ASR + TTS）
  +-- 数学题拍照   -> dots.ocr / PaliGemma 2
       |
       v
  导师策略（LangGraph）
       - 苏格拉底式决策头（Decision Head）
       - 下一概念选择器（课程图谱遍历）
       - 提示支架构建器（Hint Scaffolder）
       - 掌握程度更新
       |
       v
  学习者模型（BKT / 项目反应理论（Item-Response Theory））
       - 逐概念掌握概率
       - 间隔重复调度器（SM-2 或 FSRS）
       |
       v
  记忆（agentmemory 风格）
       - 情景记忆：每次交互
       - 语义记忆：归纳的错误与偏好
       - 保留策略：考虑 COPPA / GDPR
       |
       v
  课程图谱（Neo4j）
       - 先修关系边
       - 附开放教育资源（Open Educational Resources，OER）内容
       |
       v
  安全：
    Llama Guard 4 + 适龄过滤器
    记忆访问由学习者 ID 范围保护
```

## 技术(Stack)

- Học科选择:K-12 代数或Python vào, chọn其一深入
- 导师策略:LangGraph 调用 Claude Sonnet 4.7,启用提示词缓存(Prompt Caching)
- Học viên mô hình: kinh điển Bayesian kiến thức theo dõi, hoặc sử dụng FSRS 安排复习间隔
- 课程图谱:Neo4j 中的概念、先修边与OER 内容
- 记忆:agentmemory 风格持久向量、情景与语义存储
- 语音:LiveKit Agents 1.0 + Cartesia Sonic-2,复用综合实践 03 子技术
- 数学题拍照:dots.ocr hoặc PaliGemma 2 识别方程
- 安全:Llama Guard 4 + 自定义适龄过器
- 评估:按布卢姆层级(Bộ hoa) tạo vấn đề、前后测框架、效果研究工具

```figure
cf-tutor-loop
```

## 动手实现(Construit It)

1. **课程图谱（Curriculum Graph）。**Trong Neo4j xây dựng 50150 个概念节点, ví dụ K-12 代数 từ 数轴 đến 求根公式,附先修边── mỗi节点附 OER 内容,来源如Open Textbook、OpenStax──

2. **学习者模型（Learner Model）。**以猜测(Guess)、失误(Slip)、学习率(Learn-Rate) 先验初始化 BKT──每次交互更新逐概念掌握程度,逐学习者持久保存──

3. **导师策略（Tutor Policy）。**LangGraph 节点:`read_signal`判断学习者 trả lời đúng 部分正确或卡住;`select_concept`遍历课程图谱选择优先级最高概念;`scaffold`提供苏格拉底式提示词;`update_mastery`更新掌握程度──

4. **记忆（Memory）。**Mỗi lần giao tiếp ghi vào kho lưu trữ tình huống, lỗi và sự lựa chọn nâng cao để ghi nhớ ngữ nghĩa.

5. **语音路径（Voice Path）。**LiveKit Agents 工作者连接导师策略。Whisper-v3-turbo  tiến hành tự động语音识别(Automatic Speech Recognition,ASR),Cartesia Sonic-2  tiến hành文本转语音(Text-to-Speech,TTS)。支持插话打断(Barge-In),复用综合实践 03 机制。

6. **数学题拍照路径（Photo-Math Path）。**上传或拍摄图像,运行 dots.ocr 或 PaliGemma 2 识别方程,作为结构化输入交给导师──

7. **安全（Safety）。**Mỗi mô hình xuất hiện đều qua Llama Guard 4 với thích hợp 器, ngăn chặn tự thương, nội dung người lớn, bạo lực, kỷ niệm truy cập theo học viên ID 限定, cung cấp gia đình xóa nhập,...

8. **效果研究（Efficacy Study）。**10 người học, trước bài thi sử dụng tiêu chuẩn hóa 30 bài học cơ sở, hai tuần hướng dẫn viên giao tiếp, mỗi tuần 3 lần, sau đó bài học sau.

9. **每周进度报告（Weekly Progress Reports）。**逐学习者自动生成 PDF,总结涉及主题、掌握轨迹与建议后续步骤──

## 实际应用( Sử dụng nó)

```
learner: "I don't understand why 3x + 6 = 12 means x = 2"
[signal]   stuck
[concept]  'isolating variables' (prerequisite: addition-subtraction-equality)
[scaffold] "what number would you subtract from both sides to start?"
learner: "6"
[signal]   correct
[mastery]  addition-subtraction-equality: 0.62 -> 0.77
[concept]  continue 'isolating variables'
[scaffold] "great. now what is 3x / 3 equal to?"
```

## 交付成果(Ship It)

`outputs/skill-ai-tutor.md`là giao hàng: chuyên ngành tự thích ứng hướng dẫn viên, có nhiều mô hình nhập, mô hình học viên, ký ức, an toàn và thực nghiệm hiệu quả.

| 权重 | 标准 | 衡量方式 |
|:-:|---|---|
| 25 | 学习增益变化 | 10 学习者两周研究的前后测变化 |
| 20 | 苏格拉底式忠实度（Socratic Fidelity） | 对交互记录样本按标准评分 |
| 20 | 多模态用户体验（UX） | 语音、照片、文本端到端连贯性 |
| 20 | 安全与隐私保障 | Llama Guard 4 通过率 + 考虑 COPPA 的保留策略 |
| 15 | 课程广度与图谱质量 | 概念覆盖 + 先修图一致性 |
| **100** | | |

## 练习(Các bài tập)

1. 分别启用和禁用自适应学习者模型运行效果研究,禁用时随机安排概念顺序――报告差值――预期自适应胜出,但增幅度才值得关注――

2. 增加多模态探测: cùng khái niệm vấn đề phân biệt thông qua văn bản、语音和照片呈现──测量学习者使用偏好模态时是否更快掌握──

3. 构建家长仪表盘: tập luyện chủ đề, nắm bắt quỹ đạo, kế hoạch, khái niệm, sự kiện an toàn, bao gồm bất kỳ dự án phòng ngừa nào.

4. 增加语言切换模式:导师接受西班牙语输入并使用西班牙语教学──测量 X-Guard 覆盖──

5. Đối với bản ghi nhớ áp lực: chứng minh ngay cả qua đoạn văn ngữ tái chụp lại tấn công, học viên A cũng không thể nhìn thấy dữ liệu của B.

## 关键术语(Key Terms)

| 术语 | 常见说法 | 实际含义 |
|------|-----------------|------------------------|
| 苏格拉底式策略（Socratic Policy） | “提问，不倾倒答案” | 导师提出引导问题，而非给出答案 |
| 贝叶斯知识追踪（Bayesian Knowledge Tracing，BKT） | “BKT” | 计算逐概念掌握概率的经典学习者模型方程 |
| 自由间隔重复调度器（Free Spaced Repetition Scheduler，FSRS） | “自由间隔重复调度器” | 2024 年间隔重复调度器，优于 SM-2 |
| 课程图谱（Curriculum Graph） | “概念有向无环图（DAG）” | Neo4j 中带先修边的概念图 |
| 情景记忆（Episodic Memory） | “逐交互日志” | 保存每次交互，供后续检索 |
| 语义记忆（Semantic Memory） | “已学模式存储” | 从情景记忆提升的压缩错误与偏好 |
| 儿童在线隐私保护法（Children's Online Privacy Protection Act，COPPA） | “儿童隐私法” | 限制收集 13 岁以下儿童数据的美国法律 |

## 延伸阅读(Vì tiếp tục đọc)

- [Khanmigo（Khan Academy）](https://www.khanmigo.ai): tiêu dùng cấp K-12 导师参考
- [Duolingo Max](https://blog.duolingo.com/duolingo-max/): ngôn ngữ học tập导师参考
- [Google LearnLM / Gemini for Education](https://blog.google/products-and-platforms/products/education/google-learnlm-gemini-generative-ai/):托管参考模型
- [Quizlet Q-Chat](https://quizlet.com): Một tài liệu tham khảo khác
- [Synthesis Tutor](https://www.synthesis.com):初创公司 tham khảo
- [FSRS 算法](https://github.com/open-spaced-repetition/fsrs4anki):间隔重复调度器
- [贝叶斯知识追踪（Bayesian Knowledge Tracing）](https://en.wikipedia.org/wiki/Bayesian_knowledge_tracing):经典学习者模型
- [LiveKit Agents](https://github.com/livekit/agents):语音技术
