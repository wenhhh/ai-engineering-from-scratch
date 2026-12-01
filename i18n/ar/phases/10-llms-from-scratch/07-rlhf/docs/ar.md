# 基于人类反的强化学习:奖励模型与PPO(RLHF:奖励模型 +PPO)

> 监督微调(Supervised Fine-Tuning,SFT) تدريس النموذج يتبع التعليمات، ولكن لا تدريسها أي نوع من الإجابات أفضل.

**Type:** Build
**Languages:** Python (with numpy)
**Prerequisites:** 阶段 10，第 06 课（指令微调 / SFT）
**Time:** ~90 分钟

## 學习目標 (تعليم أهداف)

- 构建奖励模型(奖励模型),从人类偏好对,即被选中与被拒绝回答,学习为回答质量打分
- 实现近端策略优化(Proximal Policy Optimization,PPO) دورة تدريبية، حسب نموذج المكافأة并结合 KL 惩罚优化语言模型策略
-  شرح لماذا RLHF  بحاجة SFT 奖励 策略 三模型, وكذلك كيفية منع الاحتمالات
- مقارنة أفضل تحسينات الردود الاخيرة

## مشكلة (المشكلة)

رجاءً شرح النموذج الكمي الحساب، قد يعطي:

**回答 A：** الحساب الكمي يستخدم في حالة التكليف (بالإنجليزية: Quantum computing can be used in superposition)  كمية البيت (Qubit) ، أي يمكن أن تكون في حالة 0 、1 أو في وقت واحد من اثنين من التكليف.

**回答 B：** الحساب الكمي هو نوع من الحسابات التي تستخدم ظاهرة الكمية. تم طرحه في أوائل العشرينات من القرن العشرين. ريتشارد فيينمان أوصى بتطبيق الحاسوب الكمي على النظام الكمي. بعد ذلك، تم تطوير هذا المجال بشكل كبير.

两个回答事实正确、语法通顺,也都遵循指令──但 A 明显更好,更简洁、信息更多、结构更清楚──人类每次都会选择 A──

لا يمكن لـ SFT أن يلتقط هذا الفرق. فإنه يستخدم تدريبات الإجابة الصحيحة، لكنه لم يظهر هذا الإجابة أفضل من آلية أخرى، ويعتبر كل نموذج مثالي.

حل RLHF هذا النقطة. تم تدريب نموذج مكافأة على التنبؤ بتفضيلات الإنسان، واستخدام إشارات مكافأة مرة أخرى لدفع نموذج اللغة إلى إنتاج نتائج عالية الجودة.

## مفهوم (المفهوم)

### ثلاث مراحل (المراحل الثلاثة)

RLHF ليس تدريب واحد، ولكن ثلاث مراحل تسلسل تتكون من خطوط التدفق، كل مرحلة تم بناؤها على المرحلة الأولى.

**阶段 1：SFT。**في التعليمات والإجابات على النموذج الأساسي للتدريب العلوي، انظر الصف 06 ‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬

**阶段 2：奖励模型。**جمع بيانات التفضيلات البشرية: إلى المشاركين عرض اثنين من الإجابات نفس النصيحة الكلمة، سؤال من الأفضل؟ تدريب نموذج التنبؤ هذه التفضيلات‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬

**阶段 3：PPO。**استخدام الموديل المكافأة للنموذج اللغوي تقديم تدريبات الإشارة.

```mermaid
graph TD
    subgraph Stage1["阶段 1：SFT"]
        B["基础模型"] --> S["SFT 模型"]
        D["指令数据\n(27K 个样例)"] --> S
    end

    subgraph Stage2["阶段 2：奖励模型"]
        S --> |"生成回答"| P["偏好对\n(prompt, winner, loser)"]
        H["人工标注员"] --> P
        P --> R["奖励模型\nR(prompt, response) → score"]
    end

    subgraph Stage3["阶段 3：PPO"]
        S --> |"初始化策略"| PI["策略模型\n（正在优化）"]
        S --> |"冻结为参考"| REF["参考模型\n（冻结的 SFT）"]
        PI --> |"生成"| RESP["回答"]
        RESP --> R
        R --> |"奖励信号"| PPO["PPO 更新"]
        REF --> |"KL 惩罚"| PPO
        PPO --> |"更新"| PI
    end

    style S fill:#1a1a2e,stroke:#51cf66,color:#fff
    style R fill:#1a1a2e,stroke:#e94560,color:#fff
    style PI fill:#1a1a2e,stroke:#0f3460,color:#fff
    style REF fill:#1a1a2e,stroke:#0f3460,color:#fff
    style PPO fill:#1a1a2e,stroke:#e94560,color:#fff
```

### 奖励模型 ((نموذج الجائزة)

نموذج المكافأة هو نموذج لغوي للمؤشر. يأخذ نموذج SFT، سوف ينتج نموذج لغوي من خلال تقسيم الكلمات، ويتم استبدالها بمثابة نموذج من خلال نموذج واحد من الأرقام. حتى المستوى النهائي، فإن البنية هي نفسها تماما.

输入是提示词与答案的拼音,输出是单个标题量奖励分数──

訓練資料是人類偏好對──每提示词向标注员展示两个回答并选择较好,形成訓練三元组:(快, 首选_响应, 拒绝_响应)──

损失函数 اعتمدت على أفضل برادلي-تيري 模型:

```math
\text{loss} = -\log\big(\mathop{\mathrm{sigmoid}}(\text{reward}(\text{preferred}) - \text{reward}(\text{rejected}))\big)
```

هذا هو الرقم الرئيسي`sigmoid(reward(A) - reward(B))`عطاء الإجابة A على B احتمالية الحصول على أفضل تعزيزات  فقدان دفع نموذج مكافأة

لماذا تستخدم مقارنة بدلاً من النتائج المطلقة؟ البشر لا يتقنوا في الحكم 满分 10 分، والجواب يجب أن يكون 7.3 أو 7.5 ، ولكن يتقنوا في المقارنة A أو لا مقارنة ب 好🏼

**InstructGPT 数字：**جمع OpenAI من 40 مؤشرًا من المشتركين 33000 مقارنة.

### 近端策略优化 ((PPO: تحسين السياسة القريبة)

PPO هو强化学习,Rl)算法,RlHF 中,环境是奖励模型,智能体(代理) هو نموذج لغوي,动作是生成词元。

目标:

```math
\text{maximize:} \quad \mathbb{E}[R(\text{prompt}, \text{response})] - \beta \cdot \mathrm{KL}(\text{policy} \,\|\, \text{reference})
```

الأول: دفع النموذج إلى إنتاج مكافأة عالية، والثاني: KL 散度惩罚، منع النموذج من الابتعاد عن SFT 检查点太远──

لماذا تحتاج إلى KL 惩罚؟ بدونها، سوف تجد نموذج إعادة التأهيل. نموذج المكافأة يتم تدريبها فقط على بيانات تحفيزات البشر المحدودة، هناك منطقة أعمى.

- رد: أنا مفيدة جداً، ومتفردة جداً!
- 输出冗长、 رسميا ولكن فارغة الإجابة، فقط في شكل توازن عالية الجودة
- استخدام العبارات المحددة المتعلقة بالصدفة والمكافأة العالية في بيانات التدريب

ك.ل. 惩罚 = قواعد: يمكن التقدم، ولكن لا يمكن أن تصبح مختلفة تماما عن النموذج.

**InstructGPT 数字：**تدريبات PPO استخدام lr=1.5e-5$\beta=0.02$、256K 个回合(Episode),即提示词与回答对,每批次训练 4轮PPO──整个RLHF 流水线在GPU 集群上耗时数天──

```mermaid
graph LR
    subgraph PPO["PPO 训练循环"]
        direction TB
        PROMPT["抽取提示词\n来自数据集"] --> GEN["策略生成\n回答"]
        GEN --> SCORE["奖励模型\n为回答打分"]
        GEN --> KL["计算 KL 散度\n与参考模型比较"]
        SCORE --> OBJ["目标：\nreward - beta * KL"]
        KL --> OBJ
        OBJ --> UPDATE["PPO 梯度更新\n（裁剪替代损失）"]
        UPDATE --> |"重复"| PROMPT
    end

    style PROMPT fill:#1a1a2e,stroke:#0f3460,color:#fff
    style SCORE fill:#1a1a2e,stroke:#51cf66,color:#fff
    style KL fill:#1a1a2e,stroke:#e94560,color:#fff
    style OBJ fill:#1a1a2e,stroke:#e94560,color:#fff
```

### (مستهدف المشاركة في المشاركة)

استخدام PPO استخدام قص قص قص قص قص قص قص قص قص قص قص قص قص قص قص قص قص قص قص قص قص قص قص قص قص قص قص قص قص قص قص قص قص قص قص قص قص قص قص قص قص قص قص قص قص قص قص قص قص قص قص قص قص قص قص قص قص قص قص قص قص قص قص قص قص قص قص قص قص قص قص قص قص قص قص قص قص قص قص قص قص قص قص قص قص قص قص قص قص قص قص قص قص قص قص قص قص قص قص قص قص قص قص قص قص قص قص قص قص قص قص قص قص قص قص قص قص قص قص قص قص قص قص قص قص قص قص قص قص قص قص قص قص قص قص قص قص قص قص قص قص قص قص قص قص قص قص قص قص قص قص قص قص قص قص قص قص قص قص قص قص قص قص قص قص قص قص قص قص قص قص قص قص قص قص قص قص قص قص قص قص قص قص قص قص قص قص قص قص قص قص قص قص قص قص قص قص قص قص قص قص قص قص قص قص قص قص قص قص قص قص قص قص قص قص قص قص قص قص قص قص قص قص قص قص قص قص قص قص قص قص قص قص قص قص قص قص قص قص قص قص قص قص قص قص قص قص قص قص قص قص قص قص قص قص قص قص قص قص قص قص قص قص قص قص قص قص قص قص قص قص قص قص قص قص قص قص قص قص قص قص قص قص قص قص قص قص قص قص قص قص قص قص قص قص قص قص قص قص قص قص قص قص قص قص قص قص قص قص قص قص قص قص قص قص قص قص قص قص قص قص قص قص قص قص قص قص قص قص قص قص قص قص قص قص قص قص قص قص قص قص قص قص قص قص قص قص قص قص قص قص قص قص قص قص قص قص قص قص قص قص قص قص قص قص قص قص قص قص قص قص قص قص قص قص قص قص قص قص قص قص قص قص قص قص قص قص قص قص قص قص قص قص قص قص قص قص قص قص قص قص قص قص قص قص قص قص قص قص قص قص قص قص قص قص قص قص قص قص قص قص قص قص قص قص قص قص قص قص قص قص قص قص قص قص قص قص قص قص قص قص قص قص قص قص قص قص قص قص قص قص قص قص قص قص قص قص قص قص قص قص قص قص قص قص قص قص قص قص قص قص قص قص قص قص قص قص قص قص قص قص قص قص قص قص قص قص قص قص قص قص قص قص قص قص قص قص قص قص قص قص قص قص قص قص قص$[1 - \epsilon, 1 + \epsilon]$، من بينهم$\epsilon$عادةً 0.2

```math
\begin{aligned}
\text{ratio} &= \pi_{\text{new}}(\text{action} \mid \text{state}) / \pi_{\text{old}}(\text{action} \mid \text{state}) \\
\text{clipped\_ratio} &= \mathop{\mathrm{clip}}(\text{ratio}, 1 - \epsilon, 1 + \epsilon) \\
\text{loss} &= -\min(\text{ratio} \cdot \text{advantage}, \text{clipped\_ratio} \cdot \text{advantage})
\end{aligned}
```

优势函数(فعالية الميزة) تقديرات الردود الراهنة أقل بكثير من المتوقع

```
advantage = reward(prompt, response) - baseline
```

基线(بنيسة) عادة ما تكون متوسط مكافأة الإجابة الأخيرة.

剪剪防止灾难性更新──若 يتلقى جواب واحد مكافأة عالية بشكل غير عادي، فإن احتمال عدم قطع المواد يكون أكبر من المحتمل، مما يؤدي إلى تحول النموذج إلى هذه الإجابة──剪剪限制更新幅度,保持训练稳──

### 奖励投机(الجزاءات المكافأة)

هذا هو مشكلة RLHF. نموذج اللغة يستهدف تحسين نموذج الجائزة، ولكن نموذج الجائزة هو مجرد وكيل غير كامل لتحديدات البشر.

常见失败模式:

| 失败模式 | 表现 | 原因 |
|---------|-------------|-----|
| 冗长（Verbosity） | 回答越来越长 | 人类标注员常偏好更长、更详细的回答，奖励模型因而对长度给高分 |
| 迎合（Sycophancy） | 用户说什么都同意 | 标注员偏好赞同问题前提的回答 |
| 含糊回避（Hedging） | 不愿给出明确答案 | “这是一个有许多视角的复杂话题……”等含糊回答很少被判错 |
| 格式投机（Format gaming） | 过度使用列表和标题 | 格式化回答在标注员眼里显得更精致 |

تتضمن استراتيجيات التخفيف: زيادة KL  العقاب، تجنب تحرك النموذج إلى حد كاف للاستفادة من ضعف الدرجة؛ استخدام نموذج معاكس (مثال عدائي) نموذج مكافأة التدريب، إصلاح نموذج الفشل المعروف؛ استخدام نموذج مكافأة من العديد من البنية المختلفة، زيادة صعوبة الاستفادة في نفس الوقت من جميع الثغرات في النموذج.

### حقيقة خطوط الأنابيب (RLHF)

| 模型 | 比较对数 | 标注员数 | 奖励模型规模 | PPO 步数 | KL 系数 |
|-------|-----------------|------------|---------|-----------|----------|
| InstructGPT | 33K | 40 | 6B | 256K | 0.02 |
| Llama 2 Chat | ~1M | 未披露 | 70B | 未披露 | 0.01 |
| Claude | 未披露 | 未披露 | 未披露 | 未披露 | 未披露 |
| Anthropic RLHF 论文 | 22K | 20 | 52B | 50K | 0.001 |

مقال Anthropic لعام 2022 يستخدم 22000 مقال على التدريب المقارن 52B  نموذج مكافأة  إشارات نموذج مكافأة أكبر أعطى أكثر موثوقية، جعل PPO أكثر استقرار  استخدام نموذج مكافأة صغيرة تدريب نموذج لغة كبيرة لديه مخاطر، لأن قدرة قصيرة لا يمكن أن تسلم بين الردود السيئة جيدة 

```figure
rlhf-pipeline
```

## 动手实现(بنيها)

### 步骤 1: sintet prefer prefer preference dados(خطوة 1: بيانات تفضيلات اصطناعية)

بيئة الإنتاج التي يخلقها المُعَرِّفُونَ الإصطناعيونَ البيانات المُفضَّلة. هنا يُبنيُونَ المُصَنَّعَاتَ، لِيُجِبَ عَلَى المُفضَّلِينَ الإجابةَ على الموضوعِ أفضل، أي أبسطَ، صَحيحَ، ومُساعدَة.

```python
import numpy as np

PREFERENCE_DATA = [
    {
        "prompt": "What is the capital of France?",
        "preferred": "The capital of France is Paris.",
        "rejected": "France is a country in Europe. It has many cities. The capital is Paris. Paris is known for the Eiffel Tower.",
    },
    {
        "prompt": "Explain gravity in one sentence.",
        "preferred": "Gravity is the force that attracts objects with mass toward each other.",
        "rejected": "Gravity is something that makes things fall down when you drop them.",
    },
    {
        "prompt": "What is 15 times 7?",
        "preferred": "15 times 7 is 105.",
        "rejected": "Let me think about this. 15 times 7. Well, 10 times 7 is 70, and 5 times 7 is 35, so the answer might be around 105.",
    },
    {
        "prompt": "Name three programming languages.",
        "preferred": "Python, Rust, and TypeScript.",
        "rejected": "There are many programming languages. Some popular ones include various languages like Python and others.",
    },
    {
        "prompt": "What year did World War II end?",
        "preferred": "World War II ended in 1945.",
        "rejected": "World War II was a major global conflict. It involved many countries. The war ended in the mid-1940s, specifically in 1945.",
    },
    {
        "prompt": "Define machine learning.",
        "preferred": "Machine learning is a field where algorithms learn patterns from data to make predictions without being explicitly programmed.",
        "rejected": "Machine learning is a type of AI. AI stands for artificial intelligence. Machine learning uses data to learn.",
    },
]
```

الجواب المفضل بسيطاً مباشرةً، الجواب المرفوض إذا كان هناك عدم الحاجة إلى ملءها، والتفكير في التجنب، والإفصاح الزائد، وغير المحدد وغيرها من المشكلة العائمة.

### 步骤 2: تحفيز النموذج架构(خطوة 2: تحفيز النموذج العمارة)

奖励模型复用迷你GPT的变压器架构,但将词表大小的输出头换成单个标量投影──

```python
import sys
import os
sys.path.insert(0, os.path.join(os.path.dirname(__file__), "..", "..", "04-pre-training-mini-gpt", "code"))
from main import MiniGPT, LayerNorm, Embedding, TransformerBlock


class RewardModel:
    def __init__(self, vocab_size=256, embed_dim=128, num_heads=4,
                 num_layers=4, max_seq_len=128, ff_dim=512):
        self.embedding = Embedding(vocab_size, embed_dim, max_seq_len)
        self.blocks = [
            TransformerBlock(embed_dim, num_heads, ff_dim)
            for _ in range(num_layers)
        ]
        self.ln_f = LayerNorm(embed_dim)
        self.reward_head = np.random.randn(embed_dim) * 0.02

    def forward(self, token_ids):
        seq_len = token_ids.shape[-1]
        mask = np.triu(np.full((seq_len, seq_len), -1e9), k=1)

        x = self.embedding.forward(token_ids)
        for block in self.blocks:
            x = block.forward(x, mask)
        x = self.ln_f.forward(x)

        last_hidden = x[:, -1, :]
        reward = last_hidden @ self.reward_head

        return reward
```

奖励模型取*最后*一个词元位置的隐藏状态(隐藏状态),投影为标量──为什么是最后?因果注意掩码使最后位置已经关注所有前词元,拥有整个提示词和回答序列最完整的表示──

### الخطوة الثالثة: برادلي تيري  خسارة

استخدام برادلي تيري 成 مقابل الخسارة، في المفضلة على التدريب على نموذج مكافأة

```python
def tokenize_for_reward(prompt, response, vocab_size=256):
    prompt_tokens = [min(t, vocab_size - 1) for t in list(prompt.encode("utf-8"))]
    response_tokens = [min(t, vocab_size - 1) for t in list(response.encode("utf-8"))]
    return prompt_tokens + [0] + response_tokens


def sigmoid(x):
    return np.where(
        x >= 0,
        1.0 / (1.0 + np.exp(-x)),
        np.exp(x) / (1.0 + np.exp(x))
    )


def bradley_terry_loss(reward_preferred, reward_rejected):
    diff = reward_preferred - reward_rejected
    loss = -np.log(sigmoid(diff) + 1e-8)
    return loss


def train_reward_model(rm, preference_data, num_epochs=10, lr=1e-4, max_seq_len=128):
    print(f"Training Reward Model: {len(preference_data)} preference pairs, {num_epochs} epochs")
    print()

    losses = []
    accuracies = []

    for epoch in range(num_epochs):
        epoch_loss = 0.0
        epoch_correct = 0
        num_pairs = 0

        indices = np.random.permutation(len(preference_data))

        for idx in indices:
            pair = preference_data[idx]

            preferred_tokens = tokenize_for_reward(pair["prompt"], pair["preferred"])
            rejected_tokens = tokenize_for_reward(pair["prompt"], pair["rejected"])

            preferred_tokens = preferred_tokens[:max_seq_len]
            rejected_tokens = rejected_tokens[:max_seq_len]

            preferred_ids = np.array(preferred_tokens).reshape(1, -1)
            rejected_ids = np.array(rejected_tokens).reshape(1, -1)

            r_preferred = rm.forward(preferred_ids)[0]
            r_rejected = rm.forward(rejected_ids)[0]

            loss = bradley_terry_loss(r_preferred, r_rejected)

            if r_preferred > r_rejected:
                epoch_correct += 1

            diff = r_preferred - r_rejected
            grad = sigmoid(diff) - 1.0

            rm.reward_head -= lr * grad * rm.ln_f.forward(
                rm.embedding.forward(preferred_ids)
            )[:, -1, :].flatten()

            epoch_loss += loss
            num_pairs += 1

        avg_loss = epoch_loss / max(num_pairs, 1)
        accuracy = epoch_correct / max(num_pairs, 1)
        losses.append(avg_loss)
        accuracies.append(accuracy)

        if epoch % 2 == 0:
            print(f"  Epoch {epoch + 1:3d} | Loss: {avg_loss:.4f} | Accuracy: {accuracy:.1%}")

    return rm, losses, accuracies
```

准确率很直接: ما هو المفضلة في نموذج الجائزة؟ ما هو المفضلة في نموذج الجائزة؟ ما هو المفضلة في نموذج الجائزة؟ ما هو المفضلة في نموذج الجائزة؟ ما هو المفضلة في نموذج الجائزة؟ ما هو المفضلة في نموذج الجائزة؟ ما هو المفضلة في نموذج الجائزة؟ ما هو المفضلة في نموذج الجائزة؟ ما هو المفضلة في نموذج الجائزة؟ ما هو المفضلة في نموذج الجائزة؟ ما هو المفضلة في نموذج الجائزة؟ ما هو المفضلة في نموذج الجائزة؟ ما هو المفضلة في نموذج الجائزة؟ ما هو المفضلة في نموذج الجائزة؟ ما هو المفضلة في نموذج الجائزة؟ ما هو المفضلة في نموذج الجائزة؟ ما هو المفضلة في نموذج الجائزة؟ ما هو المفضلة في نموذج الجائزة؟ ما هو المفضلة في نموذج الجائزة؟ ما هو المفضلة في نموذج، ما هو المفضلة في نموذج، ما هو المفضلة في نموذج بين الموضوحات الموضوحات، ما هو الموضوحة، ما هو المرجح 73٪.

### الخطوة 4: simplification PPO 循环(خطوة 4: حلقة PPO مبسطة)

完整 PPO 很复杂── هنا体现核心机制:生成回答、评分、计算优势,再带 KL 惩罚更新策略──

```python
def compute_kl_divergence(policy_logits, reference_logits):
    policy_probs = np.exp(policy_logits - policy_logits.max(axis=-1, keepdims=True))
    policy_probs = policy_probs / policy_probs.sum(axis=-1, keepdims=True)
    policy_probs = np.clip(policy_probs, 1e-10, 1.0)

    ref_probs = np.exp(reference_logits - reference_logits.max(axis=-1, keepdims=True))
    ref_probs = ref_probs / ref_probs.sum(axis=-1, keepdims=True)
    ref_probs = np.clip(ref_probs, 1e-10, 1.0)

    kl = np.sum(policy_probs * np.log(policy_probs / ref_probs), axis=-1)
    return kl.mean()


def generate_response(model, prompt_tokens, max_new_tokens=30, temperature=0.8, max_seq_len=128):
    tokens = list(prompt_tokens)

    for _ in range(max_new_tokens):
        context = np.array(tokens[-max_seq_len:]).reshape(1, -1)
        logits = model.forward(context)
        next_logits = logits[0, -1, :]

        next_logits = next_logits / max(temperature, 1e-8)
        probs = np.exp(next_logits - next_logits.max())
        probs = probs / probs.sum()
        probs = np.clip(probs, 1e-10, 1.0)
        probs = probs / probs.sum()

        next_token = np.random.choice(len(probs), p=probs)
        tokens.append(int(next_token))

    return tokens


def copy_model_weights(source, target):
    target.embedding.token_embed = source.embedding.token_embed.copy()
    target.embedding.pos_embed = source.embedding.pos_embed.copy()
    target.ln_f.gamma = source.ln_f.gamma.copy()
    target.ln_f.beta = source.ln_f.beta.copy()
    for s_block, t_block in zip(source.blocks, target.blocks):
        t_block.attn.W_q = s_block.attn.W_q.copy()
        t_block.attn.W_k = s_block.attn.W_k.copy()
        t_block.attn.W_v = s_block.attn.W_v.copy()
        t_block.attn.W_out = s_block.attn.W_out.copy()
        t_block.ffn.W1 = s_block.ffn.W1.copy()
        t_block.ffn.W2 = s_block.ffn.W2.copy()
        t_block.ffn.b1 = s_block.ffn.b1.copy()
        t_block.ffn.b2 = s_block.ffn.b2.copy()
        t_block.ln1.gamma = s_block.ln1.gamma.copy()
        t_block.ln1.beta = s_block.ln1.beta.copy()
        t_block.ln2.gamma = s_block.ln2.gamma.copy()
        t_block.ln2.beta = s_block.ln2.beta.copy()


def ppo_training(policy_model, reference_model, reward_model, prompts,
                 num_episodes=20, lr=1.5e-5, kl_coeff=0.02, max_seq_len=128):
    print(f"PPO Training: {num_episodes} episodes, lr={lr}, KL coeff={kl_coeff}")
    print()

    rewards_history = []
    kl_history = []

    for episode in range(num_episodes):
        prompt_text = prompts[episode % len(prompts)]
        prompt_tokens = [min(t, 252) for t in list(prompt_text.encode("utf-8"))]

        response_tokens = generate_response(
            policy_model, prompt_tokens,
            max_new_tokens=20, temperature=0.8, max_seq_len=max_seq_len
        )

        response_ids = np.array(response_tokens[:max_seq_len]).reshape(1, -1)
        reward = reward_model.forward(response_ids)[0]

        policy_logits = policy_model.forward(response_ids)
        ref_logits = reference_model.forward(response_ids)
        kl = compute_kl_divergence(policy_logits, ref_logits)

        total_reward = reward - kl_coeff * kl

        rewards_history.append(float(reward))
        kl_history.append(float(kl))

        for block in policy_model.blocks:
            update_scale = lr * total_reward
            block.ffn.W1 += update_scale * np.random.randn(*block.ffn.W1.shape) * 0.01
            block.ffn.W2 += update_scale * np.random.randn(*block.ffn.W2.shape) * 0.01

        if episode % 5 == 0:
            avg_reward = np.mean(rewards_history[-5:]) if rewards_history else 0
            avg_kl = np.mean(kl_history[-5:]) if kl_history else 0
            print(f"  Episode {episode:3d} | Reward: {reward:.4f} | KL: {kl:.4f} | "
                  f"Avg Reward: {avg_reward:.4f}")

    return policy_model, rewards_history, kl_history
```

الحلقة الأساسية: 1) 抽取提示词,(2) 生成回答,(3) 用奖励模型打分,(4) 与结参考模型计算 KL 散度,(5) 计算调整后奖励,即奖励减 KL 惩罚,(6) 更新策略──策略越偏离参考,KL 惩罚越大,从而自动防止奖励投机──

### 步骤 5: مقارنة الجوائز 分数(خطوة 5: مقارنة درجات الجوائز)

بعد RLHF , تستجيب نموذج الاستراتيجية على نموذج الجوائز 

```python
def compare_models(sft_model, rlhf_model, reward_model, prompts, max_seq_len=128):
    print("Model Comparison (reward scores)")
    print("-" * 60)
    print(f"  {'Prompt':<35} {'SFT':>10} {'RLHF':>10}")
    print("  " + "-" * 55)

    sft_total = 0.0
    rlhf_total = 0.0

    for prompt in prompts:
        prompt_tokens = [min(t, 252) for t in list(prompt.encode("utf-8"))]

        sft_response = generate_response(
            sft_model, prompt_tokens,
            max_new_tokens=20, temperature=0.6, max_seq_len=max_seq_len
        )
        rlhf_response = generate_response(
            rlhf_model, prompt_tokens,
            max_new_tokens=20, temperature=0.6, max_seq_len=max_seq_len
        )

        sft_ids = np.array(sft_response[:max_seq_len]).reshape(1, -1)
        rlhf_ids = np.array(rlhf_response[:max_seq_len]).reshape(1, -1)

        sft_reward = reward_model.forward(sft_ids)[0]
        rlhf_reward = reward_model.forward(rlhf_ids)[0]

        sft_total += sft_reward
        rlhf_total += rlhf_reward

        truncated_prompt = prompt[:33] + ".." if len(prompt) > 35 else prompt
        print(f"  {truncated_prompt:<35} {sft_reward:>10.4f} {rlhf_reward:>10.4f}")

    n = len(prompts)
    print("  " + "-" * 55)
    print(f"  {'Average':<35} {sft_total/n:>10.4f} {rlhf_total/n:>10.4f}")

    return sft_total / n, rlhf_total / n
```

## 实际应用(استعمل ذلك)

### 完整 RLHF 流水线演示(مكتمل RLHF خط أنابيب Demo)

```python
if __name__ == "__main__":
    np.random.seed(42)

    print("=" * 70)
    print("RLHF PIPELINE: REWARD MODEL + PPO")
    print("=" * 70)
    print()

    print("STAGE 1: SFT Model (from Lesson 06)")
    print("-" * 40)
    sft_model = MiniGPT(
        vocab_size=256, embed_dim=128, num_heads=4,
        num_layers=4, max_seq_len=128, ff_dim=512
    )
    print(f"  Parameters: {sft_model.count_parameters():,}")
    print()

    print("STAGE 2: Train Reward Model")
    print("-" * 40)
    rm = RewardModel(
        vocab_size=256, embed_dim=128, num_heads=4,
        num_layers=4, max_seq_len=128, ff_dim=512
    )

    rm, rm_losses, rm_accuracies = train_reward_model(rm, PREFERENCE_DATA, num_epochs=10, lr=1e-4)
    print()

    print("Reward Model Evaluation:")
    print("-" * 40)
    correct = 0
    for pair in PREFERENCE_DATA:
        pref_tokens = tokenize_for_reward(pair["prompt"], pair["preferred"])[:128]
        rej_tokens = tokenize_for_reward(pair["prompt"], pair["rejected"])[:128]

        r_pref = rm.forward(np.array(pref_tokens).reshape(1, -1))[0]
        r_rej = rm.forward(np.array(rej_tokens).reshape(1, -1))[0]

        if r_pref > r_rej:
            correct += 1
        print(f"  Preferred: {r_pref:+.4f} | Rejected: {r_rej:+.4f} | {'Correct' if r_pref > r_rej else 'Wrong'}")

    print(f"\n  Accuracy: {correct}/{len(PREFERENCE_DATA)} = {correct/len(PREFERENCE_DATA):.1%}")
    print()

    print("STAGE 3: PPO Training")
    print("-" * 40)

    policy_model = MiniGPT(
        vocab_size=256, embed_dim=128, num_heads=4,
        num_layers=4, max_seq_len=128, ff_dim=512
    )
    reference_model = MiniGPT(
        vocab_size=256, embed_dim=128, num_heads=4,
        num_layers=4, max_seq_len=128, ff_dim=512
    )

    copy_model_weights(sft_model, policy_model)
    copy_model_weights(sft_model, reference_model)

    train_prompts = [pair["prompt"] for pair in PREFERENCE_DATA]

    policy_model, rewards, kls = ppo_training(
        policy_model, reference_model, rm,
        train_prompts, num_episodes=20, lr=1.5e-5, kl_coeff=0.02
    )
    print()

    print("=" * 70)
    print("COMPARISON: SFT vs RLHF")
    print("=" * 70)
    print()

    eval_prompts = [
        "What is the capital of France?",
        "Explain gravity.",
        "Name three programming languages.",
    ]

    sft_avg, rlhf_avg = compare_models(sft_model, policy_model, rm, eval_prompts)
    print()

    print("=" * 70)
    print("KL DIVERGENCE ANALYSIS")
    print("=" * 70)
    print()

    if kls:
        print(f"  Initial KL: {kls[0]:.4f}")
        print(f"  Final KL:   {kls[-1]:.4f}")
        print(f"  Max KL:     {max(kls):.4f}")
        kl_threshold = 0.1
        print(f"  KL > {kl_threshold}: {'Yes (model drifted significantly)' if max(kls) > kl_threshold else 'No (model stayed close to reference)'}")
```

## 交付成果(شحن ذلك)

本课产出 `outputs/prompt-reward-model-designer.md`، لتصميم نموذج مكافأة تدريب تدريبات المياه. لتعطيل المفيدية والقدرة على البرمجة والسلامة والسلوكيات المستهدفة، فإنه يخلق قواعد جمع البيانات والإرشادات للمسجلين ومعايير تقييم نموذج مكافأة.

## 练习(تمارين)

1. 修改 النموذج المكافأة، باستخدام متوسط القيمة الكاملة للحالة المخفية، وليس فقط الموقع الأخير، مقارنة معدل التأكد.

2. 实现奖励模型校准(校准) ――训练后运行全部偏好对,计算:(a) 偏好回答平均奖励,(b) 拒绝回答平均奖励,(c) 间隔(Margin),即前者减后者──校准良好的模型应有明显间隔──再加 4对新数据,检查间隔是否在未见数据上保持──

3. 模拟奖励投机──创建偏爱长答的奖励模型,reward = len(response) / 100── باستخدام هذا النموذج ذو نقص في تشغيل PPO,观察策略生成越来越长、重复的输出──再加入 0.1 的 KL 惩罚,展示它如何阻止退化行为──

4. 实现多目标奖励 (مجموعة من الجوائز المتعددة الأهداف)  تدريب نموذجين من الجوائز المفيدة والبسيطة،$R = 0.7 \cdot R_{\text{helpful}} + 0.3 \cdot R_{\text{concise}}$组合―― عرض كيفية تحقيق الأهداف المجموعة التي تُساعد على إعطاء إجابات بسيطة ومفيدة، لتجنب حدوث عجز مفيد واحد.

5. مقارنة KL في العدد.$\beta=0.001$,أقل من إمكانية الحصول على مكافأة$\beta=0.02$, القيمة المعيارية$\beta=0.5$,过高导致不学习,运行PPO── رسم مكافآتهم مع KL 曲线──$\beta=0.02$يجب أن يكون هناك حد لتحسين مكافأة

## 关键术语(شروط مفتاح)

| 术语 | 常见说法 | 实际含义 |
|------|----------------|----------------------|
| 基于人类反馈的强化学习（Reinforcement Learning from Human Feedback，RLHF） | “用人类反馈训练” | SFT、奖励模型、PPO 三阶段流水线，利用人类偏好信号优化语言模型输出 |
| 奖励模型（Reward model） | “给回答打分的模型” | 带标量输出头的 Transformer，使用 Bradley-Terry 损失在人类成对偏好上训练 |
| Bradley-Terry 模型 | “比较模型” | 概率模型 $P(A > B) = \mathop{\mathrm{sigmoid}}(\text{score}(A) - \text{score}(B))$，将成对偏好转为一致评分函数 |
| 近端策略优化（Proximal Policy Optimization，PPO） | “强化学习算法” | 更新策略以最大化奖励，同时裁剪更新幅度以防不稳定 |
| 相对熵（KL divergence） | “两个分布差多少” | 衡量策略与参考模型词元分布差异，用作防止奖励投机的惩罚 |
| KL 惩罚（KL penalty） | “模型的约束绳” | 从奖励中减去 $\beta \cdot \mathrm{KL}(\text{policy} \Vert \text{reference})$，防止策略偏离 SFT 检查点太远 |
| 奖励投机（Reward hacking） | “钻奖励空子” | 策略利用奖励模型弱点，找到退化的高奖励输出，而非真正改进 |
| 偏好对（Preference pair） | “A 和 B 哪个更好？” | 由 (prompt, preferred_response, rejected_response) 构成的样例，是 RLHF 数据的基本单位 |
| 参考模型（Reference model） | “冻结的 SFT 检查点” | 权重永不改变的 SFT 副本，用作 KL 散度计算的参照 |

## 延伸阅读(تعالي القراءة)

- [Ouyang 等，2022：《利用人类反馈训练语言模型遵循指令》（InstructGPT）](https://arxiv.org/abs/2203.02155)-- 让RLHF در در ماڈل لغوي كبير
- [Schulman 等，2017：《近端策略优化算法》](https://arxiv.org/abs/1707.06347)-- OpenAI أول مقال PPO
- [Bai 等，2022：《利用基于人类反馈的强化学习训练有帮助且无害的助手》](https://arxiv.org/abs/2204.05862)-- مقال RLHF الأنثروپي ، تحليل مكافأة
- [Stiennon 等，2020：《利用人类反馈学习摘要》](https://arxiv.org/abs/2009.01325)-- استخدام RLHF لتمهيد، عرض نموذج مكافأة يمكن التقاط الحكم الجوهري
- [Christiano 等，2017：《从人类偏好进行深度强化学习》](https://arxiv.org/abs/1706.03741)-- العمل على أساس وظيفة مكافأة التعلم المقارنة مع البشر
