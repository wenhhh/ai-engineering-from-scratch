# 上下文工程:窗口、预算、记忆与检索(सामग्री इंजीनियरिंगः विंडोज, बजट, मेमोरी और पुनर्प्राप्ति)

> 提示词工程只是子集,上下文工程(Context Engineering)才是全局──提示词是你输入的字符串,上下文则是进入模型窗口的全部内容:系统指令、检索文档、工具定义、对话历史、少样本示例和提示词本身──2026 के सर्वश्रेष्ठ एआई 工程师也是上下文工程师──他们决定放入什么、排除什么,以及如何排序──

**Type:** Build
**Languages:** Python
**Prerequisites:** 阶段 10（从零构建大语言模型，LLMs from Scratch），阶段 11 第 01-02 课
**Time:** ~90 分钟
**相关课程（Related）:**阶段 11 · 15(提示词缓存,Prompt Caching):缓存友好布局是上下文工程的扩展──阶段 5 · 28(长上下文评估,长文文评估,长文文文评价)讲解如何使用NIAH/RULER 测量中间信息丢失──

## 学习目标 (शिक्षा उद्देश्य)

- 计算上下文窗口各组件的词元预算(टोकन बजट): सिस्टम提示词、工具、历史、检索文档和生成余量
- 实现上下文窗口管理策略:对话历史截断、摘要和滑动窗口(झलक स्लाइडिंग)
- उपरोक्त घटकों को प्राथमिकता और क्रमबद्ध करने के लिए, मॉडल को यथासंभव संबंधित जानकारी पर ध्यान केंद्रित करने के लिए
-  संरचना के आधार पर पूछताछ प्रकार और उपलब्ध खिड़की अंतरिक्ष गतिशील वितरण शब्दवंशों के ऊपर नीचे संरचना संयंत्र

## 问题(प्रश्न)

क्लाउड ओपस 4.7 में 200K शब्द हैं, 1M, GPT-5 में 400K, Gemini 3 Pro में 2M, Llama 4 में 10M का दावा है।

नीचे एक प्रोग्रामिंग सहायक का वास्तविक विवरण हैः सिस्टम提示词 500 词元; 50 个工具的定义 8,000 词元;检索文档 4,000 词元;对话历史(10轮) 6,000 词元;当前用户查询 200 词元;生成预算(最大输出) 4,000 词元── 22,700 词元, केवल 128K खिड़की का 18% है──

ध्यान (ध्यान) लागत निम्नानुसार नहीं है।$O(n^2)$, हालांकि अधिकांश उत्पादन मॉडल उच्च कुशल ध्यान परिवर्तन का उपयोग करते हैं) ∙ अधिक महत्वपूर्ण बात यह है कि जांच सटीकता दर घट जाएगी ∙ बड़े समुद्र निकासी सुई में एक Haystack  परीक्षण से पता चलता है कि मॉडल को खोजने में मुश्किल है ∙  मध्य में खोई गई जानकारी ∙  2023 के अध्ययन से पता चलता है कि LLM 检索长上下文开头和结尾信息时,准确率 लगभग परिपूर्ण है, लेकिन मध्य में जानकारी   40 से 70% 位置  सटीकता दर 10-20% नीचे है  इस प्रकार की  मध्य में खोई गई जानकारी   प्रभाव मॉडल से अलग है, लेकिन सभी पूर्व संरचनाओं पर प्रभाव डालता है 

实践结论是:有200K可用词元,不意味满200K就有效──精心选的10K 词元上下文,往往胜过直接堆入的100K 上下文──上下文工程研究如何最大化窗口内的信噪比(信号-噪音比)。

 खिड़की में डालने वाले प्रत्येक शब्द में, सभी ले जाने योग्य अधिक प्रासंगिक जानकारी के स्थान पर हैं।  प्रत्येक अनावश्यक उपकरण परिभाषाएँ, प्रत्येक दौर के दौरान बातचीत, प्रत्येक खंड प्रश्न का उत्तर नहीं दे सकता है।

## 概念(कन्सेप्ट)

### 上下文窗口是稀缺资源 (परमार्थ विंडो एक दुर्लभ संसाधन है)

इसे डिस्क के बजाय内存 रैम के रूप में मानें।

```mermaid
graph TD
    subgraph Window["上下文窗口（128K 词元）"]
        direction TB
        S["系统提示词\n约 500 词元"] --> T["工具定义\n约 2K-8K 词元"]
        T --> R["检索上下文\n约 2K-10K 词元"]
        R --> H["对话历史\n约 2K-20K 词元"]
        H --> F["少样本示例\n约 1K-3K 词元"]
        F --> Q["用户查询\n约 100-500 词元"]
        Q --> G["生成预算\n约 2K-8K 词元"]
    end

    style S fill:#1a1a2e,stroke:#e94560,color:#fff
    style T fill:#1a1a2e,stroke:#0f3460,color:#fff
    style R fill:#1a1a2e,stroke:#ffa500,color:#fff
    style H fill:#1a1a2e,stroke:#51cf66,color:#fff
    style F fill:#1a1a2e,stroke:#9b59b6,color:#fff
    style Q fill:#1a1a2e,stroke:#e94560,color:#fff
    style G fill:#1a1a2e,stroke:#0f3460,color:#fff
```

विभिन्न घटकों में प्रतिस्पर्धा अंतरिक्ष। अतिरिक्त उपकरण परिभाषा का अर्थ है कि वार्तालाप इतिहास के लिए कम स्थान छोड़ा जाए; अतिरिक्त खोजों का अर्थ है कि उदाहरण के लिए कम स्थान।

### 中间信息丢失 (मध्य में खो गया)

यह उपरोक्त में सबसे महत्वपूर्ण व्यावहारिक खोज है। मॉडल उपरोक्त में शुरू और अंत की जानकारी पर अधिक ध्यान केंद्रित करता है। मध्य में सूचना का ध्यान कम होता है, और इसे अधिक आसानी से अनदेखा किया जाता है।

लीउ 等(2023) ने सिस्टम परीक्षण किया। उन्होंने एक संबंधित दस्तावेज को 20                                                                                                                                                                                                                                                      

यह सीधे इंजीनियरिंग डिजाइन को प्रभावित करता हैः

- सबसे महत्वपूर्ण जानकारी को सबसे पहले रखना (प्रणाली संकेत शब्द, महत्वपूर्ण निर्देश)
- वर्तमान पूछताछ और सबसे संबंधित ऊपर नीचे दिए गए लेख को अंतिम में रखना (अभी के कारण अंतर मददगार है)
- निम्न में निम्न में निम्न में निम्न में निम्न में निम्न में निम्न में निम्न में निम्न में निम्न में निम्न में निम्न में निम्न में निम्न में निम्न में निम्न में निम्न में निम्न में निम्न में निम्न में निम्न में निम्न में निम्न में निम्न में निम्न में निम्न में निम्न में निम्न में निम्न में निम्न में निम्न में निम्न में निम्न में निम्न में निम्न में निम्न में निम्न में से निम्न में निम्न में निम्न में निम्न में निम्न में निम्न में निम्न में निम्न में निम्न में निम्न में निम्न में से निम्न में निम्न में निम्न में निम्न में निम्न में निम्न में निम्न में से निम्न में निम्न में निम्न में निम्न में निम्न में से निम्न में से एक में निम्न में निम्न में निम्न में निम्न में निम्न में निम्न में से एक में निम्न में निम्न में निम्न में से एक में निम्न में निम्न में निम्न में निम्न में से एक में निम्न में निम्न में निम्न में से एक को निम्न में से एक में निम्न में निम्न में निम्न में निम्न में निम्न में से एक को निम्न में निम्न में से एक को निम्न में निम्न में से एक को दर्ज़े)
-                                                                                                                                                                                                                                                               

```mermaid
graph LR
    subgraph Attention["上下文中的注意力分布（Attention Distribution Across Context）"]
        direction LR
        P1["位置 0-20%\n高注意力\n（系统提示词）"]
        P2["位置 20-40%\n中等"]
        P3["位置 40-70%\n低注意力\n（中间信息丢失）"]
        P4["位置 70-90%\n中等"]
        P5["位置 90-100%\n高注意力\n（当前查询）"]
    end

    style P1 fill:#51cf66,color:#000
    style P2 fill:#ffa500,color:#000
    style P3 fill:#ff6b6b,color:#fff
    style P4 fill:#ffa500,color:#000
    style P5 fill:#51cf66,color:#000
```

### 上下文组件(संदर्भ घटक)

**系统提示词（System prompt）**: सेट रोल、约束和行为规则── स्थित सबसे पहले,跨轮次保持不变──Claude Code का सिस्टम提示词 लगभग 6,000 词元 का उपयोग करता है, जिसमें उपकरण परिभाषा और व्यवहार निर्देश शामिल हैं── इसे सरल बनाया जाना चाहिए, क्योंकि सिस्टम提示词 में प्रत्येक शब्द प्रत्येक बार एपीआई में पुनः प्रयोग किया जाता है──

**工具定义（Tool definitions）**: प्रत्येक उपकरण में 50-200 शब्द जोड़ें (नाम, विवरण, पैरामीटर) ⋅50 ⋅ उपकरण, प्रत्येक 150 शब्द, बातचीत शुरू होने से पहले लगभग 7,500 शब्द शामिल हैं ⋅ गतिशील उपकरण चयन (केवल वर्तमान पूछताछ से संबंधित उपकरण शामिल हैं) इसे 60-80% कम किया जा सकता है ⋅

**检索上下文（Retrieved context）**: से आयाम डेटाबेस के दस्तावेज़, खोज परिणाम, फ़ाइल सामग्री से प्राप्त है।

**对话历史（Conversation history）**: पहले के प्रत्येक उपयोगकर्ता संदेश और सहायक उत्तर, बातचीत की लंबाई के साथ-साथ लाइनर वृद्धि।

**少样本示例（Few-shot examples）**इनपुट/आउटपुट के लिए आवश्यक व्यवहारों को प्रदर्शित करनाः दो तीन चयनित उदाहरणों में आउटपुट की गुणवत्ता में वृद्धि, अक्सर हजारों शब्द से अधिक है, लेकिन वे भी स्थान को कवर करते हैं।

**生成预算（Generation budget）**: लिए मॉडल उत्तर पूर्ववर्ती शब्दों में से एक है।

### 上下文 संपीड़न रणनीति(सामग्री संपीड़न रणनीतियाँ)

**历史摘要（History summarization）**: नियमित总结对话, बजाय एक शब्द में पहले सभी दौरों को बरकरार रखने के लिए। 100 शब्द के साथ हमने X पर चर्चा की, Y का निर्णय लिया, उपयोगकर्ता चाहते हैं Z, 2,000 शब्द के 10 दौरों में बातचीत के लिए प्रतिस्थापन करना। इतिहास से अधिक हैमूल्य।

**相关性过滤（Relevance filtering）**: वर्तमान प्रश्न के अनुसार प्रत्येक प्रश्न के लिए जांच दस्तावेज रेटिंग, मूल्य से कम के लिए त्याग दिया गया लेखों  यदि प्रश्न 10 खंड हैं लेकिन केवल 3 खंड संबंधित हैं, तो एक और 7 खंड  3 खंड उच्चता से संबंधित सामग्री 10 खंड से बेहतर है  सामग्री 

**工具裁剪（Tool pruning）**: 分类用户查询意图, केवल संबंधित उपकरण शामिल हैं।

**递归摘要（Recursive summarization）**: पर लम्बा के दस्तावेज़ के विभाजन के लिए एक वाक्य में एक वाक्य में एक वाक्य में एक वाक्य में एक वाक्य में एक वाक्य में एक वाक्य में एक वाक्य में एक वाक्य में एक वाक्य में एक वाक्य में एक वाक्य में एक वाक्य में एक वाक्य में एक वाक्य में एक वाक्य में एक वाक्य में एक वाक्य में एक वाक्य में एक वाक्य में एक वाक्य में एक वाक्य में एक वाक्य में एक वाक्य में एक वाक्य में एक वाक्य में एक वाक्य में एक वाक्य में एक वाक्य में एक वाक्य में एक वाक्य में एक वाक्य में एक वाक्य में एक वाक्य में एक वाक्य में एक वाक्य में एक वाक्य में एक वाक्य में एक वाक्य में एक वाक्य में एक वाक्य में एक वाक्य में एक वाक्य में एक वाक्य में एक वाक्य में एक वाक्य में एक वाक्य में एक वाक्य में एक वाक्य में एक वाक्य में एक वाक्य में एक वाक्य में एक वाक्य में एक वाक्य में एक वाक्य में एक वाक्य में एक वाक्य में एक वाक्य में एक वाक्य में एक वाक्य में एक वाक्य में एक वाक्य में एक वाक्य में एक वाक्य में एक वाक्य में एक वाक्य में एक वाक्य में एक वाक्य में एक वाक्य में एक वाक्य में एक वाक्य में एक वाक्य में एक वाक्य में एक वाक्य में एक वाक्य में एक वाक्य में एक वाक्य में एक वाक्य में एक वाक्य में एक वाक्य में एक वाक्य में एक वाक्य में एक वाक्य में एक वाक्य में एक वाक्य में एक वाक्य में एक वाक्य में एक वाक्य में एक वाक्य में एक वाक्य में एक वाक्य में एक वाक्य में एक वाक्य में एक वाक्य में एक वाक्य में एक वाक्य में एक वाक्य में एक वाक्य में एक वाक्य में एक वाक्य में एक वाक्य में एक वाक्य में एक वाक्य में एक वाक्य में एक वाक्य में एक वाक्य में एक वाक्य में एक वाक्य में एक वाक्य में एक वाक्य में एक वाक्य में एक वाक्य में एक वाक्य में एक वाक्य में एक वाक्य में एक वाक्य में एक वाक्य में एक वाक्य में एक वाक्य में एक वाक्य में एक वाक्य में एक वाक्य में एक वाक्य में एक वाक्य में एक वाक्य में एक वाक्य में एक वाक्य में एक वाक्य में एक वाक्य में एक वाक्य में एक वाक्य में एक वाक्य में एक वाक्य में एक वाक्य में एक वाक्य में एक वाक्य में एक वाक्य में एक वाक्य में एक वाक्य में एक वाक्य में एक वाक्य में एक वाक्य में एक वाक्य में एक वाक्य में एक वाक्य में एक वाक्य में एक वाक्य में एक वाक्य में एक वाक्य में एक वाक्य में एक वाक्य में एक वाक्य में एक वाक्य में एक वाक्य में एक वाक्य में एक वाक्य में एक वाक्य में एक वाक्य में एक वाक्य में एक वाक्य में एक वाक्य में एक वाक्य में एक वाक्य में एक वाक्य में एक वाक्य में एक वाक्य में एक वाक्य

### 记忆系统(स्मृति प्रणाली)

上下文工程跨越三时间尺度──

**短期记忆（Short-term memory）**: वर्तमान वार्ता, सीधे ऊपर नीचे दर्ज करें, प्रत्येक दौर में वृद्धि, संक्षेप और कटौती प्रबंधन के माध्यम से

**长期记忆（Long-term memory）**:跨对话保留的事实和偏好──例如用户偏好TypeScript项目使用PostgreSQL──存储数据库,在会话开始时检查──Claude Code将其存储在CLAUDE.md 文件,ChatGPT则存储在记忆功能──

**情景记忆（Episodic memory）**उदाहरण:  पिछले दोपहर, हमने पहचान मॉड्यूल में इसी तरह के प्रश्नों का परीक्षण किया                                                                                                                                                                                                                                                    

```mermaid
graph TD
    subgraph Memory["记忆架构（Memory Architecture）"]
        direction TB
        STM["短期记忆（Short-term Memory）\n（当前对话）\n直接放入上下文窗口"]
        LTM["长期记忆（Long-term Memory）\n（事实、偏好）\n数据库 -> 会话开始时检索"]
        EM["情景记忆（Episodic Memory）\n（历史交互）\n嵌入 -> 按相似度检索"]
    end

    Q["当前查询"] --> STM
    Q --> LTM
    Q --> EM

    STM --> CW["上下文窗口"]
    LTM --> CW
    EM --> CW

    style STM fill:#1a1a2e,stroke:#51cf66,color:#fff
    style LTM fill:#1a1a2e,stroke:#0f3460,color:#fff
    style EM fill:#1a1a2e,stroke:#e94560,color:#fff
    style CW fill:#1a1a2e,stroke:#ffa500,color:#fff
```

### 动态上下文组装(गतिशील संदर्भ विधानसभा)

关键洞见是:不同查询需要不同上下文──静态系统提示词 + 静态工具 + 静态历史会造成浪费──最好系统按查询动态组装上下文──

1. श्रेणी पूछताछ
2. 选择相关工具(不是全部工具)
3. 检索相关文档(नहीं स्थिर集合)
4. 包含相关历史轮次(不是全部历史)
5. 添加匹配任务类型 के छोटे नमूना उदाहरण
6. 按重要性排序全部内容:关键的在最前,重要的在最后,可选的在中间

यह ठीक है कि अच्छे एआई अनुप्रयोगों और उत्कृष्ट अनुप्रयोगों में अंतर है। मॉडल एक ही है, ऊपर और नीचे केवल अंतर है।

```figure
lost-in-the-middle
```

## 动手实现(यह निर्माण)

### 第 1 步:词元计数器(चरण 1: टोकन काउंटर)

无法测量就无法制定预算――构建简单词元计计器(空白切分近似估计,因为精确计数取决于分词器) ⋅

```python
import json
import numpy as np
from collections import OrderedDict

def count_tokens(text):
    if not text:
        return 0
    return int(len(text.split()) * 1.3)

def count_tokens_json(obj):
    return count_tokens(json.dumps(obj))
```

### 第2 步:上下文 बजट管理器(चरण 2: संदर्भ बजट प्रबंधक)

यह मूल सार है। बजट प्रबंधक प्रत्येक घटक के उपयोग की गई शब्दों की संख्या का पता लगाता है।

```python
class ContextBudget:
    def __init__(self, max_tokens=128000, generation_reserve=4000):
        self.max_tokens = max_tokens
        self.generation_reserve = generation_reserve
        self.available = max_tokens - generation_reserve
        self.allocations = OrderedDict()

    def allocate(self, component, content, max_tokens=None):
        tokens = count_tokens(content)
        if max_tokens and tokens > max_tokens:
            words = content.split()
            target_words = int(max_tokens / 1.3)
            content = " ".join(words[:target_words])
            tokens = count_tokens(content)

        used = sum(self.allocations.values())
        if used + tokens > self.available:
            allowed = self.available - used
            if allowed <= 0:
                return None, 0
            words = content.split()
            target_words = int(allowed / 1.3)
            content = " ".join(words[:target_words])
            tokens = count_tokens(content)

        self.allocations[component] = tokens
        return content, tokens

    def remaining(self):
        used = sum(self.allocations.values())
        return self.available - used

    def utilization(self):
        used = sum(self.allocations.values())
        return used / self.max_tokens

    def report(self):
        total_used = sum(self.allocations.values())
        lines = []
        lines.append(f"Context Budget Report ({self.max_tokens:,} token window)")
        lines.append("-" * 50)
        for component, tokens in self.allocations.items():
            pct = tokens / self.max_tokens * 100
            bar = "#" * int(pct / 2)
            lines.append(f"  {component:<25} {tokens:>6} tokens ({pct:>5.1f}%) {bar}")
        lines.append("-" * 50)
        lines.append(f"  {'Used':<25} {total_used:>6} tokens ({total_used/self.max_tokens*100:.1f}%)")
        lines.append(f"  {'Generation reserve':<25} {self.generation_reserve:>6} tokens")
        lines.append(f"  {'Remaining':<25} {self.remaining():>6} tokens")
        return "\n".join(lines)
```

### 第 3 步: मध्य में जानकारी खोने के लिए重排(चरण 3: मध्य में खोया-पुनर्गमन)

实现重排策略: सबसे महत्वपूर्ण条目最前和最后, सबसे महत्वपूर्ण नहीं बीच में रखा गया

```python
def reorder_lost_in_middle(items, scores):
    paired = sorted(zip(scores, items), reverse=True)
    sorted_items = [item for _, item in paired]

    if len(sorted_items) <= 2:
        return sorted_items

    first_half = sorted_items[::2]
    second_half = sorted_items[1::2]
    second_half.reverse()

    return first_half + second_half

def score_relevance(query, documents):
    query_words = set(query.lower().split())
    scores = []
    for doc in documents:
        doc_words = set(doc.lower().split())
        if not query_words:
            scores.append(0.0)
            continue
        overlap = len(query_words & doc_words) / len(query_words)
        scores.append(round(overlap, 3))
    return scores
```

### 第 4 步:对话历史压缩器(चरण 4: वार्तालाप इतिहास कंप्रेसर)

总结旧对话轮次,释放词元预算──

```python
class ConversationManager:
    def __init__(self, max_history_tokens=5000):
        self.turns = []
        self.summaries = []
        self.max_history_tokens = max_history_tokens

    def add_turn(self, role, content):
        self.turns.append({"role": role, "content": content})
        self._compress_if_needed()

    def _compress_if_needed(self):
        total = sum(count_tokens(t["content"]) for t in self.turns)
        if total <= self.max_history_tokens:
            return

        while total > self.max_history_tokens and len(self.turns) > 4:
            old_turns = self.turns[:2]
            summary = self._summarize_turns(old_turns)
            self.summaries.append(summary)
            self.turns = self.turns[2:]
            total = sum(count_tokens(t["content"]) for t in self.turns)

    def _summarize_turns(self, turns):
        parts = []
        for t in turns:
            content = t["content"]
            if len(content) > 100:
                content = content[:100] + "..."
            parts.append(f"{t['role']}: {content}")
        return "Previous: " + " | ".join(parts)

    def get_context(self):
        parts = []
        if self.summaries:
            parts.append("[Conversation Summary]")
            for s in self.summaries:
                parts.append(s)
        parts.append("[Recent Conversation]")
        for t in self.turns:
            parts.append(f"{t['role']}: {t['content']}")
        return "\n".join(parts)

    def token_count(self):
        return count_tokens(self.get_context())
```

### 第 5 步:动态工具选择器(चरण 5: गतिशील उपकरण चयनकर्ता)

केवल वर्तमान पूछताछ से संबंधित उपकरण शामिल हैं।

```python
TOOL_REGISTRY = {
    "read_file": {
        "description": "Read contents of a file",
        "tokens": 120,
        "categories": ["code", "files"],
    },
    "write_file": {
        "description": "Write content to a file",
        "tokens": 150,
        "categories": ["code", "files"],
    },
    "search_code": {
        "description": "Search for patterns in codebase",
        "tokens": 130,
        "categories": ["code"],
    },
    "run_command": {
        "description": "Execute a shell command",
        "tokens": 140,
        "categories": ["code", "system"],
    },
    "create_calendar_event": {
        "description": "Create a new calendar event",
        "tokens": 180,
        "categories": ["calendar"],
    },
    "list_emails": {
        "description": "List recent emails",
        "tokens": 160,
        "categories": ["email"],
    },
    "send_email": {
        "description": "Send an email message",
        "tokens": 200,
        "categories": ["email"],
    },
    "web_search": {
        "description": "Search the web for information",
        "tokens": 140,
        "categories": ["research"],
    },
    "query_database": {
        "description": "Run a SQL query on the database",
        "tokens": 170,
        "categories": ["code", "data"],
    },
    "generate_chart": {
        "description": "Generate a chart from data",
        "tokens": 190,
        "categories": ["data", "visualization"],
    },
}

def classify_intent(query):
    query_lower = query.lower()

    intent_keywords = {
        "code": ["code", "function", "bug", "error", "file", "implement", "refactor", "debug", "test"],
        "calendar": ["meeting", "schedule", "calendar", "appointment", "event"],
        "email": ["email", "mail", "send", "inbox", "message"],
        "research": ["search", "find", "what is", "how does", "explain", "look up"],
        "data": ["data", "query", "database", "chart", "graph", "analytics", "sql"],
    }

    scores = {}
    for intent, keywords in intent_keywords.items():
        score = sum(1 for kw in keywords if kw in query_lower)
        if score > 0:
            scores[intent] = score

    if not scores:
        return ["code"]

    max_score = max(scores.values())
    return [intent for intent, score in scores.items() if score >= max_score * 0.5]

def select_tools(query, token_budget=2000):
    intents = classify_intent(query)
    relevant = {}
    total_tokens = 0

    for name, tool in TOOL_REGISTRY.items():
        if any(cat in intents for cat in tool["categories"]):
            if total_tokens + tool["tokens"] <= token_budget:
                relevant[name] = tool
                total_tokens += tool["tokens"]

    return relevant, total_tokens
```

### 第 6 步:完整上下文组装流水线(चरण 6: पूर्ण संदर्भ विधानसभा पाइपलाइन)

连接所有组件──给定查询,动态组装最佳上下文──

```python
class ContextEngine:
    def __init__(self, max_tokens=128000, generation_reserve=4000):
        self.budget = ContextBudget(max_tokens, generation_reserve)
        self.conversation = ConversationManager(max_history_tokens=5000)
        self.system_prompt = (
            "You are a helpful AI assistant. You have access to tools for "
            "code editing, file management, web search, and data analysis. "
            "Use the appropriate tools for each task. Be concise and accurate."
        )
        self.knowledge_base = [
            "Python 3.12 introduced type parameter syntax for generic classes using bracket notation.",
            "The project uses PostgreSQL 16 with pgvector for embedding storage.",
            "Authentication is handled by Supabase Auth with JWT tokens.",
            "The frontend is built with Next.js 15 using the App Router.",
            "API rate limits are set to 100 requests per minute per user.",
            "The deployment pipeline uses GitHub Actions with Docker multi-stage builds.",
            "Test coverage must be above 80% for all new modules.",
            "The codebase follows the repository pattern for data access.",
        ]

    def assemble(self, query):
        self.budget = ContextBudget(self.budget.max_tokens, self.budget.generation_reserve)

        system_content, _ = self.budget.allocate("system_prompt", self.system_prompt, max_tokens=1000)

        tools, tool_tokens = select_tools(query, token_budget=2000)
        tool_text = json.dumps(list(tools.keys()))
        tool_content, _ = self.budget.allocate("tools", tool_text, max_tokens=2000)

        relevance = score_relevance(query, self.knowledge_base)
        threshold = 0.1
        relevant_docs = [
            doc for doc, score in zip(self.knowledge_base, relevance)
            if score >= threshold
        ]

        if relevant_docs:
            doc_scores = [s for s in relevance if s >= threshold]
            reordered = reorder_lost_in_middle(relevant_docs, doc_scores)
            doc_text = "\n".join(reordered)
            doc_content, _ = self.budget.allocate("retrieved_context", doc_text, max_tokens=3000)

        history_text = self.conversation.get_context()
        if history_text.strip():
            history_content, _ = self.budget.allocate("conversation_history", history_text, max_tokens=5000)

        query_content, _ = self.budget.allocate("user_query", query, max_tokens=500)

        return self.budget

    def chat(self, query):
        self.conversation.add_turn("user", query)
        budget = self.assemble(query)
        response = f"[Response to: {query[:50]}...]"
        self.conversation.add_turn("assistant", response)
        return budget


def run_demo():
    print("=" * 60)
    print("  Context Engineering Pipeline Demo")
    print("=" * 60)

    engine = ContextEngine(max_tokens=128000, generation_reserve=4000)

    print("\n--- Query 1: Code task ---")
    budget = engine.chat("Fix the bug in the authentication module where JWT tokens expire too early")
    print(budget.report())

    print("\n--- Query 2: Research task ---")
    budget = engine.chat("What is the best approach for implementing vector search in PostgreSQL?")
    print(budget.report())

    print("\n--- Query 3: After conversation history builds up ---")
    for i in range(8):
        engine.conversation.add_turn("user", f"Follow-up question number {i+1} about the implementation details of the system")
        engine.conversation.add_turn("assistant", f"Here is the response to follow-up {i+1} with technical details about the architecture")

    budget = engine.chat("Now implement the changes we discussed")
    print(budget.report())

    print("\n--- Tool Selection Examples ---")
    test_queries = [
        "Fix the bug in auth.py",
        "Schedule a meeting with the team for Tuesday",
        "Show me the database query performance stats",
        "Search for best practices on error handling",
    ]

    for q in test_queries:
        tools, tokens = select_tools(q)
        intents = classify_intent(q)
        print(f"\n  Query: {q}")
        print(f"  Intents: {intents}")
        print(f"  Tools: {list(tools.keys())} ({tokens} tokens)")

    print("\n--- Lost-in-the-Middle Reordering ---")
    docs = ["Doc A (most relevant)", "Doc B (somewhat relevant)", "Doc C (least relevant)",
            "Doc D (relevant)", "Doc E (moderately relevant)"]
    scores = [0.95, 0.60, 0.20, 0.80, 0.50]
    reordered = reorder_lost_in_middle(docs, scores)
    print(f"  Original order: {docs}")
    print(f"  Scores:         {scores}")
    print(f"  Reordered:      {reordered}")
    print(f"  (Most relevant at start and end, least relevant in middle)")
```

## 实际应用(इसे उपयोग करें)

### 运行框架管理的上下文(उपयोग-प्रबंधित संदर्भ)

क्लाउड कोड 分层管理上下文──系统提示词包含行为规则和工具定义(约6K 词元)──打开文件时,其内容被注入上下文;搜索时,结果被加入;旧对话轮次被总结── क्लाउड.md 提供跨会话持久保存的长期记忆──

关键工程决策是:क्लाउड कोड पूरे कोड库 को नीचे वाले में नहीं रखता है, बल्कि आवश्यकता पर खोज संबंधित दस्तावेजों को रखता है।

### 动态上下文加载(गतिशील संदर्भ लोड)

कर्सर पूरे कोडबेस के लिए एम्बेड्ड सूचकांक उत्पन्न करता है। इनपुट क्वेरी के बाद, यह सबसे संबंधित फ़ाइलों और कोडब्लॉक की खोज करने के लिए वेट्यूम समानता का उपयोग करता है, केवल ये टुकड़े उपरोक्त विंडो में प्रवेश करते हैं।

模式是: सभी सामग्री में सम्मिलित, आवश्यकता पर जांच, केवल महत्वपूर्ण सामग्री में सम्मिलित

### 助手长期记忆 (लंबे समय तक याद रखने वाला सहायक)

ChatGPT उपयोगकर्ता वरीयताओं और तथ्यों को दीर्घकालिक स्मृति के लिए बनाए रखता है। प्रत्येक वार्तालाप शुरू होने पर, संबंधित स्मृति का पता लगाएं और सिस्टम में सुझाव शब्द डालें।

### 作为上下文工程的RAG(RAG as Context Engineering)

检索增强生成(Retrieval-Augmented Generation,RAG) है औपचारिककृत上下文工程──不把知识塞入模型权重(训练) या系统提示词(静态上下文), बल्कि पूछताछ के दौरान जांच संबंधित दस्तावेज,注入上下文窗口── पूरे RAG 流水线(分块、嵌入、检索、重排序) सभी एक समस्या को हल करने के लिए मौजूद हैंः सही जानकारी डाल ऊपर下文窗口──

## 交付成果(जहाज यह)

本课产 出 `outputs/prompt-context-optimizer.md`: दोहराया जा सकता सुझाव शब्द, प्रयोग में आडिट पर निम्नलिखित संरचना रणनीति और सुझाव अनुकूलन।

और पैदा होगा `outputs/skill-context-engineering.md`: कार्य प्रकार के आधार पर, उपर्युक्त विंडो आकार और देरी बजट डिजाइन पर नीचे्युक्त संरचना प्रवाह लाइन के निर्णय ढांचे

## 练习(अनुশীলन)

1.                                                                                                                                                                                                                                                               

2. यदि दो खोज दस्तावेजों की समानता 80% से अधिक है, तो केवल एक उच्चतर अंश को बनाए रखें।

3. 构建上下文回放) 文本重播) 工具──给定对话记录,通过 ContextEngine 回放, प्रदर्शित बजट वितरण कैसे चरणबद्ध रूप से बदलती है──

4.  प्राथमिकता आधारित उपकरण चयनक  न केवल समाहित/ बहिष्कृत द्विआधारी विकल्प, बल्कि प्रत्येक उपकरण के लिए वर्तमान पूछताछ के साथ संबंधिता अनुपात का गणना  से संबंधितता के अनुसार घटकर उपकरण में प्रवेश करें, जब तक बजट समाप्त न हो जाए  तुलनात्मक रूप से 5、10、20、50  उपकरण में प्रवेश करें 

5. 构建多策略上下文压缩机――实现三种压缩策略(截断、摘要、关键句抽取), 20 份文件上进行基准测试――测量压缩率与信息保留之间的权衡――压缩版本是否仍含查询答案?)――

## 关键术语(की शर्तें)

| 术语 | 常见说法 | 实际含义 |
|------|----------------|----------------------|
| 上下文窗口（Context window） | “模型能读多少” | 模型单次前向传播处理的最大词元数（输入 + 输出）；GPT-5 为 400K，Claude Opus 4.7 为 200K（测试版 1M），Gemini 3 Pro 为 2M |
| 上下文工程（Context engineering） | “高级提示词工程” | 决定上下文窗口放什么、按什么顺序和优先级放置的学科，涵盖检索、压缩、工具选择和记忆管理 |
| 中间信息丢失（Lost-in-the-middle） | “模型忘记中间的内容” | 实证发现：LLM 更关注上下文开头和结尾，中部信息的准确率下降 10-20% |
| 词元预算（Token budget） | “还剩多少词元” | 在组件（系统提示词、工具、历史、检索、生成）间明确分配窗口容量，并设置组件上限 |
| 动态上下文（Dynamic context） | “即时加载内容” | 根据意图分类、相关工具选择和检索结果，为每个查询以不同方式组装上下文窗口 |
| 历史摘要（History summarization） | “压缩对话” | 用简洁摘要替换旧对话原文，在保留关键信息的同时减少词元成本 |
| 工具裁剪（Tool pruning） | “只放相关工具” | 分类查询意图，仅包含匹配的工具定义，降低 60-80% 工具词元成本 |
| 长期记忆（Long-term memory） | “跨会话记住” | 存入数据库、在会话开始时检索的事实和偏好，如 CLAUDE.md、ChatGPT Memory 及类似系统 |
| 情景记忆（Episodic memory） | “记住特定历史事件” | 将历史交互存为嵌入，在当前查询与过去对话相似时检索 |
| 生成预算（Generation budget） | “留给答案的空间” | 为模型输出预留的词元；上下文占满窗口后，模型就没有回答空间 |

## 延伸阅读( आगे पढ़ना)

- [Liu 等，2023：《迷失在中间：语言模型如何使用长上下文》（Lost in the Middle: How Language Models Use Long Contexts）](https://arxiv.org/abs/2307.03172): स्थान निर्भरता ध्यान के अधिकार अध्ययन, जो दिखाता है कि मॉडल में जानकारी को संभालना मुश्किल है
- [Anthropic 上下文检索博文（Contextual Retrieval）](https://www.anthropic.com/news/contextual-retrieval)मानव विज्ञान के अनुसार, अवलोकन विफलता में 49% की कमी होगी।
- [Simon Willison 的《上下文工程》（Context Engineering）](https://simonwillison.net/2025/Jun/27/context-engineering/)इस विषय के लिए इसका नामकरण और इसके लिए सुझाव शब्द इंजीनियरिंग से भिन्नता के लिए किया गया है।
- [LangChain 的 RAG 文档（Documentation on RAG）](https://python.langchain.com/docs/tutorials/rag/): ऊपर नीचे परियोजना मोड के अभ्यास के रूप में वृद्धि वृद्धि वृद्धि उत्पन्न करेगा
- [Greg Kamradt 的大海捞针测试（Needle in a Haystack test）](https://github.com/gkamradt/LLMTest_NeedleInAHaystack): सभी मुख्य मॉडल की स्थिति का पता लगाने के लिए परीक्षण विफलता के आधार पर
- [Pope 等：《高效扩展 Transformer 推理》（Efficiently Scaling Transformer Inference，2022）](https://arxiv.org/abs/2211.05102): 上下文长度为何推高内存和延迟,以及 KV 缓存、MQA和 GQA 如何改变预算计算──
- [Agrawal 等：《SARATHI：通过分块预填充搭载解码实现高效 LLM 推理》（SARATHI: Efficient LLM Inference by Piggybacking Decodes with Chunked Prefills，2023）](https://arxiv.org/abs/2308.16369):推理 के दो चरणों में दीर्घ提示词在首词元时间 (TTFT) पर महंगा, प्रत्येक输出词元时间 (TPOT) पर सस्ता होता है, यह ऊपर के नीचे के लिए एक वास्तविक तंत्र है।
- [Ainslie 等：《GQA：从多头检查点训练广义多查询 Transformer 模型》（GQA: Training Generalized Multi-Query Transformer Models from Multi-Head Checkpoints，EMNLP 2023）](https://arxiv.org/abs/2305.13245):分组查询注意力(ग्रुप-क्वेरी ध्यान) परिक्षण, में बिना गुणवत्ता हानि के मामले में उत्पादन क्वेरी का भंडारण 8 गुना कम होगा
