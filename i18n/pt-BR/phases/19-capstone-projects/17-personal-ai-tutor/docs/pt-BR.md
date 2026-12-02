# 综合实践 17: pessoal AI 导师(Personal AI Tutor,自适应、多模态、带记忆)

> Khanmigo(Khan Academy)、Duolingo Max、Google LearnLM / Gemini for Education、Quizlet Q-Chat 和 Synthesis Tutor em 2026 já oferece em grande escala de adaptação à modalidade de orientaçãoCommonformato inclui estratégias sucráticasSocratic Policy, não directamente tend tend倒答案)Eachtime interaction Lerner model Learner Model,贝叶斯 knowledge tracking styleLerner Model,贝叶斯 knowledge tracking styleLerner voice and textbook and subject mathematics Template input、 Curriculum diagram Scope Curriculum Graph) Request Interpartation Spaced Repetition) Modulação, bem como requisitos de prática abrangentes para entregar um instrutor específico, K-12                                                                                                                                                                

**Type:** Capstone
**Languages:** Python (backend, learner model), TypeScript (web app, learner model scaffold), SQL (curriculum graph via Postgres + Neo4j)
**Prerequisites:** 阶段 5（自然语言处理，NLP）、阶段 6（语音）、阶段 11（大语言模型工程）、阶段 12（多模态）、阶段 14（智能体）、阶段 17（基础设施）、阶段 18（安全）
**涉及阶段（Phases exercised）:**P5 · P6 · P11 · P12 · P14 · P17 · P18
**Time:** 30 小时

## 问题(Problema)

O Manual de Formação (Manual Active Users, MAU) alcançou milhares de milhões, o Google LearnLM / Gemini for Education forneceu apoio para a formação do Google Classroom, o Quizlet Q-Chat e flashcard, o Tutor de síntese, o produto dos mentores de crianças curiosas, foi amplamente divulgado.

Você vai construir um mentor como este para um grupo específico. O padrão de medida é o efeito real do estudo.

## 概念(Concept)

O sistema tem quatro componentes.**导师策略（Tutor Policy）**É um ciclo de sucklat: quando o aprendiz pede resposta, ele apresenta uma pergunta de orientação, a resposta entra no conceito seguinte, o seu tempo de vida é de fornecer uma dica de orientação.**学习者模型（Learner Model）**采用贝叶斯知识追踪 (BKT) ou简单变体, per次交交交后更新课程节点的掌握概率 (Mastery Probability)**课程图谱（Curriculum Graph）**Em Neo4j, no meio de conceitos de conservação e de construção, estratégias de seleção de conceitos de conservação e de construção.**记忆（Memory）**采用代理记忆 风格的情景与语义存储,保存以往交互、错误和偏好── 采用代理记忆 风格的情景与语义存储,保存以往交互、错误和偏好── 保存以往交互、错误和偏好── 采用代理记忆 风格的情景与语义存储,保存以往交互、错误和偏好──

Username: User Experience is多模态的:文本输入用于键入答案;LiveKit + Whisper 支持语音输入,复用综合实践 03;dots.ocr 或 PaliGemma 2 处理数学题照片;Cartesia Sonic-2 输出语音。安全采用 Llama Guard 4、阻断成人内容、暴力和自伤的适龄过器,以及考虑COPPA的记忆保留策略──

效果研究就是交付物: 10 名学习者,两周,前测与后测――报告学习增益变化及置信区间(Confiança Interval) ――与非自适应基线相比较:内容相同,线性呈现,不使用导师策略――

## Arquitetura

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

- 学科选择:K-12 代数或Python 入门,选择其一深入
- 导师策略:LangGraph 调用 Claude Sonnet 4.7,启用提示词缓存(Prompt Caching)
- O modelo de aprendiz: classical Bayesian knowledge tracking, ou usando FSRS
- 课程图谱:Neo4j 中的概念、先修边与OER 内容
- 记忆:agentmemory 风格持久向量、情景与语义存储
- 语音:LiveKit Agents 1.0 + Cartesia Sonic-2,复用综合实践 03 子技术
- Matemática: ponto.ocr ou PaliGemma 2 识别方程
- Segurança:Llama Guard 4 + 自定义适龄过器
- 评估: according布卢姆层级(Bloom Level) gerar problemas、前后测框架、效果研究工具

```figure
cf-tutor-loop
```

## 动手实现(Construir)

1. **课程图谱（Curriculum Graph）。**Em Neo4j, estabelecer 50150 个概念节点, por exemplo K-12 代数从数轴到求根公式,附先修边.

2. **学习者模型（Learner Model）。**以猜测(Guess)、失误(Slip)、学习率(Learning-Rate) 先验初始化 BKT──每次交互更新逐概念掌握程度,逐学习者持久保存──

3. **导师策略（Tutor Policy）。**LangGraph 节点:`read_signal`判断学习者回答正确、部分正确或卡住;`select_concept`遍历课程图谱选择优先级最高概念;`scaffold`提供苏格拉底式提示词;`update_mastery`- Não. - Não.

4. **记忆（Memory）。**Cada interacção escrita em um arquivo de memória, erro e preferência aumentada para memória de texto.

5. **语音路径（Voice Path）。**Agentes do LiveKit 工作者连接导师策略。Whisper-v3-turbo 进行自动语音识别(Automatic Speech Recognition,ASR),Cartesia Sonic-2 进行文本转语音(Text-to-Speech,TTS)。支持插话打断(Barge-In),复用综合实践 03 机制。

6. **数学题拍照路径（Photo-Math Path）。**上传或拍摄图像,运行 dots.ocr 或 PaliGemma 2 识别方程,作为结构化输入交给导师──

7. **安全（Safety）。**Cada modelo de saída passou por Llama Guard 4 com o seu próprio dispositivo de controle, bloqueia de auto-ferimentos, conteúdo adulto, violência, memória de visita, ID de aluno 限定, fornecimento de familiares, eliminação de entrada,

8. **效果研究（Efficacy Study）。**10 名 学習者, 前测采用标准化 30 题基线,两周导师交互,每周 3 次,随后后测──与学习相同内容的 10 名非自适应基线学习者比较──

9. **每周进度报告（Weekly Progress Reports）。**逐学习者自动生成 PDF,总结涉及主题、掌握轨迹与建议后续步骤──

## 实际应用(Use It)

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

## 交付成果(Enviá-lo)

`outputs/skill-ai-tutor.md`É um dos principais elementos da aprendizagem de um aprendizagem de aprendizagem.

| 权重 | 标准 | 衡量方式 |
|:-:|---|---|
| 25 | 学习增益变化 | 10 学习者两周研究的前后测变化 |
| 20 | 苏格拉底式忠实度（Socratic Fidelity） | 对交互记录样本按标准评分 |
| 20 | 多模态用户体验（UX） | 语音、照片、文本端到端连贯性 |
| 20 | 安全与隐私保障 | Llama Guard 4 通过率 + 考虑 COPPA 的保留策略 |
| 15 | 课程广度与图谱质量 | 概念覆盖 + 先修图一致性 |
| **100** | | |

## 练习(Exercícios)

1. O estudo de resultados do modelo de aprendizagem de auto-adaptação é um estudo de resultados, que é um estudo de resultados de uma determinada área.

2. 增加多模态探测: o mesmo conceito de problema separado através do texto, do idioma e da fotografia apresentação.

3. 构建家长仪表盘: exercício tema 掌握轨迹 后续概念 安全事件, incluindo qualquer proteção de ordem 与 COPPA 要求对齐──

4. 增加语言切换模式:导师接受西班牙语输入并使用西班牙语教学──测量 X-Guard 覆盖──

5. Sobre a privacidade da memória: verificação mesmo através de um vídeo de vídeo, o aluno A também não consegue ver os dados de B.

## 关键术语(Condimentos-chave)

| 术语 | 常见说法 | 实际含义 |
|------|-----------------|------------------------|
| 苏格拉底式策略（Socratic Policy） | “提问，不倾倒答案” | 导师提出引导问题，而非给出答案 |
| 贝叶斯知识追踪（Bayesian Knowledge Tracing，BKT） | “BKT” | 计算逐概念掌握概率的经典学习者模型方程 |
| 自由间隔重复调度器（Free Spaced Repetition Scheduler，FSRS） | “自由间隔重复调度器” | 2024 年间隔重复调度器，优于 SM-2 |
| 课程图谱（Curriculum Graph） | “概念有向无环图（DAG）” | Neo4j 中带先修边的概念图 |
| 情景记忆（Episodic Memory） | “逐交互日志” | 保存每次交互，供后续检索 |
| 语义记忆（Semantic Memory） | “已学模式存储” | 从情景记忆提升的压缩错误与偏好 |
| 儿童在线隐私保护法（Children's Online Privacy Protection Act，COPPA） | “儿童隐私法” | 限制收集 13 岁以下儿童数据的美国法律 |

## 延伸阅读(Ler mais)

- [Khanmigo（Khan Academy）](https://www.khanmigo.ai): consumo K-12 导师参考
- [Duolingo Max](https://blog.duolingo.com/duolingo-max/): linguaje aprendizagem
- [Google LearnLM / Gemini for Education](https://blog.google/products-and-platforms/products/education/google-learnlm-gemini-generative-ai/)O modelo de referência
- [Quizlet Q-Chat](https://quizlet.com): Outra referência
- [Synthesis Tutor](https://www.synthesis.com): empresas iniciativas
- [FSRS 算法](https://github.com/open-spaced-repetition/fsrs4anki):间隔重复调度器
- [贝叶斯知识追踪（Bayesian Knowledge Tracing）](https://en.wikipedia.org/wiki/Bayesian_knowledge_tracing): klasik学习者模型
- [LiveKit Agents](https://github.com/livekit/agents):语音技术
