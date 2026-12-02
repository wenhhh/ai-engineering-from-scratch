# 上下文工程:窗口、预算、记忆与检索(Kontext Mühendisliği: Windows, Budjetler, Hatıra ve İzleme)

> 提示词工程只是子集,上下文工程(Context Engineering)才是全局──提示词是你输入的字符串,上下文则是进入模型窗口的全部内容:系统指令、检索文档、工具定义、对话历史、少样本示例和提示词本身──2026 yılının en优秀的AI 工程师也是上下文工程师──他们决定放入什么、排除什么,以及如何排序──

**Type:** Build
**Languages:** Python
**Prerequisites:** 阶段 10（从零构建大语言模型，LLMs from Scratch），阶段 11 第 01-02 课
**Time:** ~90 分钟
**相关课程（Related）:**阶段 11 · 15(提示词缓存,Prompt Caching):缓存友好布局是上下文工程的扩展──阶段 5 · 28(长上下文评估,Long-Context Evaluation)讲解如何使用NIAH/RULER 测量中间信息丢失──

## 学习目标(Eğitim hedefleri)

- 計算上下文窗口各组件的词元预算(Token budget): sistem提示词、工具、历史、检索文档和生成余量
- 实现上下文 pencerenin yönetim stratejisi: dialog historical cutting、 abstract and slide window(Sliding window)
- Aşağıdaki konularda öncelik ve sıralama ayarları yaparak, model mümkün olduğunca ilgili bilgilere odaklanmalıdır.
- 构建根据查询类型和可用窗口空间动态分配词元的上下文组装器(Kontext assembler)

## 问题(Problem)

Claude Opus 4.7 200K 词元窗口(测试版 1M),GPT-5 400K,Gemini 3 Pro 2M,Llama 4 宣称 10M──在把它们填满之前,这些数字听起来很大──

Aşağıda bir programlama asistanının gerçek çözümü: sistem提示词 500 词元; 50 个工具的定义 8,000 词元;检索文档 4,000 词元;对话历史(10轮) 6,000 词元;当前用户查询 200 词元;生成预算(最大输出) 4,000 词元── 22,700 词元, 128K 窗口的仅占 18%──

Ancak dikkatli olmak için, maliyet aşağıdaki metin uzunluğunda 線性成長---128K 词元上下文のモデルが二次注意力コストを承担する必要がある.$O(n^2)$, çoğu üretim modeli yüksek verimlilik dikkat değişikliği kullansa da daha önemli olan, kontrol kontrol doğrulama oranı düşüyor. Haystack'taki İğne)  testleri, modelin uzun yazının orta bölümünde bilgi bulmakta zor olduğunu göstermektedir. Liu ve diğerleri (2023) araştırması, LLM 检索长上下文开头和结尾信息时,准确率近完美,但对中部信息上下文 40-70% 位置) 准确率下降 10-20%;;

实践结论是:有200K可用词元,不意味满200K就有效──精心选的10K词元上下文,往往胜过直接堆入的100K 上下文──上下文工程研究如何最大化窗口内的信噪比(Signal-to-noise ratio)──

 Pencereye yerleştirilen her kelime, daha fazla ilgili bilgi taşıyabilme konumunu ele alıyor.                                                                                                                                                                                                                                                  

## 概念(Konsep)

### 上下文窗口是稀缺资源 (Kontext Pencere Kıt Bir Kaynak)

Disk yerine内存 RAM olarak düşünülmelidir.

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

Yapılan çalışmaların bir kısmı olarak, daha fazla araç tanımlaması, sohbet tarihine daha az alan bırakmak anlamına gelir.

### Orta bilgi kayboluyor.

Bu, üst üst yazılımcılığın en önemli pratik bulgularıdır. Model daha fazla aşağı yazının başlangıcı ve sonu ile ilgili bilgilere odaklanır.

Liu 等(2023) sistemli testler yaptı. Bir ilgili dosya 20 ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒    ⇒ ⇒      ⇒                       ⇒                                                                               

Bu doğrudan tasarımını etkiledi:

- En önemli bilgileri en önde koyun (system提示词、关键指令)
- Son soruları ve en ilgilileri en son soruları yerleştirmek yardımcı olur.
- Üst ve aşağıdaki bölümleri en düşük öncelikli bölge olarak görme
- Önemli olan, bu bilgiyi içe sokmak.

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

### 上下文组件(Kontext Komponentleri)

**系统提示词（System prompt）**: role ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞

**工具定义（Tool definitions）**Her bir araç 50-200 词元 (name, tanım, parametre) ⋅ 50 工具、 her 150 词元, konuşma başlamadan önce 7.500 词元 (name, tanım, parametre) oluşturuyor.

**检索上下文（Retrieved context）**Bu nedenle, bu sistem, bir sistemdeki tüm sistemleri kontrol ederken, bir sistemdeki tüm sistemleri kontrol ederken, bir sistemdeki tüm sistemleri kontrol ederken, bir sistemdeki tüm sistemleri kontrol ederken, bir sistemdeki tüm sistemleri kontrol ederken, bir sistemdeki tüm sistemleri kontrol ederken, bir sistemdeki tüm sistemleri kontrol ederken, bir sistemdeki tüm sistemleri kontrol ederken, bir sistemdeki tüm sistemleri kontrol ederken, bir sistemdeki tüm sistemleri kontrol ederken, bir sistemdeki tüm sistemleri kontrol ederken, bir sistemdeki tüm sistemleri kontrol ederken, bir sistemdeki tüm sistemleri kontrol ederken, bir sistemdeki tüm sistemleri kontrol ederken, bir sistemdeki tüm sistemleri kontrol ederken, bir sistemin kontrolü yapılırken, bir sistemin kontrolü yapılırken, bir sistemin kontrolü yapılırken, bir sistemin kontrolü yapılırken, bir sistemin kontrolü yapılırken, bir sistemin kontrolü yapılırken, bir sistemin kontrolü yapılır.

**对话历史（Conversation history）**Önceki kullanıcı mesajları ve yardımcı cevapları, konuşma uzunluğu ile linear büyüme.

**少样本示例（Few-shot examples）**İki üç seçkin örnek, genellikle binlerce kelime yönlendirmesinden daha fazla, ancak bunlar da boşluk kapsamaktadır.

**生成预算（Generation budget）**Model: için cevap pre留的词元── pencereler dolduğunda, modelde cevap boşluğu yok── en az 2.000-4.000 词元 kullanılmaktadır──

### 上下文 压缩策略(Kontext Sıkıştırma Stratejileri)

**历史摘要（History summarization）**Bu nedenle, bu konuyla ilgili olarak, bu konuyla ilgili olarak, bu konuyla ilgili olarak, bu konuyla ilgili olarak, bu konuyla ilgili olarak, bu konuyla ilgili olarak, bu konuyla ilgili olarak, bu konuyla ilgili olarak, bu konuyla ilgili olarak, bu konuyla ilgili olarak, bu konuyla ilgili olarak, bu konuyla ilgili olarak, bu konuyla ilgili olarak, bu konuyla ilgili olarak, bu konuyla ilgili olarak, bu konuyla ilgili olarak, bu konuyla ilgili olarak, bu konuyla ilgili olarak, bu konuyla ilgili olarak, bu konuyla ilgili olarak, bu konuyla ilgili olarak, bu konuyla ilgili olarak, bu konuyla ilgili olarak, bu konuyla ilgili olarak, bu konuyla ilgili olarak, bu konuyla ilgili olarak, bu konuyla ilgili olarak, bu konuyla ilgili olarak, bu konuyla ilgili olarak, bu konuyla ilgili olarak, bu konuyla ilgili olarak, bu konuyla ilgili olarak, bu konuyla ilgili olarak, bu konuyla ilgili olarak, bu konuyla ilgili olarak, bu konuyla ilgili olarak, bu konuyla ilgili olarak, bu konuyla ilgili olarak, bu konuyla ilgili olarak, bu konuyla ilgili olarak, bu konuyla ilgili olarak, "İf.

**相关性过滤（Relevance filtering）**: Geçmişte yapılan sorguya göre, her sorguya ilişkin bir arşiv değerinin altında bırakılmış arşivler vardır. Eğer 10 blok aralıksız, ancak sadece 3 blok aralıksız ise, 7 blok daha aralıksız bırakılır.

**工具裁剪（Tool pruning）**: 分类用户查询意图, yalnızca ilgili araçları içerir.

**递归摘要（Recursive summarization）**Bu kısımlar için 50 sayfalık bir makale değişikliği vardır.

### 记忆系统(Hoturum Sistemleri)

Ünün Ünün Ünün Ünün Ünün Ünün Ünün Ünün Ünün Ünün Ünün Ünün Ünün Ünün Ünün Ünün Ünün Ünün Ünün Ünün Ünün Ünün Ünün Ünün Ünün Ünün Ünün Ünün Ünün Ünün Ünün Ünün Ünün Ünün Ünün Ünün Ünün Ünün Ünün Ünün Ünün Ünün Ünün Ünün Ünün Ünün Ünün Ünün Ünün Ünün Ünün Ünün Ünün Ünün Ünün Ünün Ünün Ünün Ünün Ünün Ünün Ünün Ünün Ünün Ünün Ünün Ünün Ünün Ünün Ünün Ünün Ünün Ünün Ünün Ünün Ünün Ünün Ünün Ünün Ünün Ünün Ünün Ünün Ünün Ünün Ünün Ünün Ünün Ünün Ünün Ünün Ünün Ünün Ünün Ünün Ünün Ünün Ünün Ünün Ünün Ünün Ünün Ünün Ünün Ünün Ünün Ünün Ünün Ünün Ünün Ünün Ünün Ünün Ünün Ünün Ünün Ünün Ünün Ünün Ünün Ünün Ünün Ünün Ünün Ünün Ünün Ünün Ünün Ünün Ünün Ünün Ünün Ünün Ünün Ünün Ünün Ünün Ünün Ünün Ünün Ünün Ünün Ünün Ünün Ünün Ün Ünün Ünün Ünün Ünün Ün Ünün Ünün Ünün Ünün Ünün Ünün Ün Ünün Ünün Ünün Ü Ü Ünün Ü Ü Ü Ü Ünün Ü Ü Ü Ü Ünün Ünün Ü Ü Ü Ü Ü Ünün

**短期记忆（Short-term memory）**: Current dialog, direct存入上下文窗口, her seferinde büyüme, özet ve kesim yönetimi yoluyla

**长期记忆（Long-term memory）**Bu nedenle, bu programın kullanımı için kullanılabilir. Bu programın kullanımı için kullanılabilir.

**情景记忆（Episodic memory）**Bu nedenle, bu konularda, bir önceki durumla ilgili konuşmalarda, geçmişte olan durumlarla uyumlu olarak, bir önceki durumla ilgili konuşmalarda, bir önceki durumla ilgili kayıtlarda, bir önceki durumla ilgili olarak, bir önceki durumla ilgili olarak, bir önceki durumla ilgili olarak, bir önceki durumla ilgili olarak, bir önceki durumla ilgili olarak, bir önceki durumla ilgili olarak, bir önceki durumla ilgili olarak, bir önceki durumla ilgili olarak, bir önceki durumla ilgili olarak, bir önceki durumla ilgili olarak, bir önceki durumla ilgili olarak, bir önceki durumla ilgili olarak, bir önceki durumla ilgili olarak, bir önceki durumla ilgili olarak, bir önceki durumla ilgili olarak, bir önceki durumla ilgili olarak, bir önceki durumla ilgili olarak, bir önceki durumla ilgili olarak, bir önceki durumla ilgili olarak, bir önceki durumla ilgili olarak, bir önceki durumla ilgili olarak, bir önceki durumla ilgili olarak, bir önceki durumla ilgili olarak, bir önceki durumla ilgili olarak, bir diğer durumla ilgili olarak, bir diğer durumla ilgili olarak, bir diğer durumla ilgili olarak, bir diğer durumla ilgili olarak, bir diğer durumla ilgili olarak, bir diğer durumla ilgili olarak, bir diğer durumla ilgili olarak, bir diğer durumla ilgili olarak, bir diğer durumla ilgili olarak, bir şekilde, bir diğer durumla ilgili olarak, bir diğer durumla ilgili olarak, bir şekilde, bir diğer durumla ilgili olarak, bir şekilde, bir diğer durumla, bir şekilde, bir diğer durumla, bir şekilde, bir şekilde, diğer diğer diğer diğer diğer diğer durumla, diğer diğer diğer diğer diğer diğer diğer diğer diğer durumla, diğer diğer diğer diğer durumla, diğer diğer diğer diğer diğer diğer diğer diğer diğer diğer durumla, diğer diğer diğer diğer diğer diğer diğer diğer diğer diğerine, diğer diğer diğerine, diğerine, diğer diğer diğer diğer diğerine, diğer diğerine, diğer diğer diğerine, diğerine, diğer diğerine, diğerine de, diğer diğer diğer diğer diğer diğerine de, diğer diğer diğer diğerine de, diğer diğerine de, diğer diğer diğer diğer diğer diğerine de, diğer diğerine de, diğer diğerine de, diğer diğerine de, diğer diğerine de, diğer diğer diğer diğer diğerine de de de de de de de de de de de de de de de de de de de de de de de de de de de de de de de de de de de de de de de de de de de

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

### 动态上下文组装(Dynamic Context Assembly)

关键洞见是:不同查询需要不同上下文──静态系统提示词 + 静态工具 + 静态历史会造成浪费──最好的系统按查询动态组装上下文──

1. Sorgulama İstihbaratı
2. 选择相关工具(不是全部工具)
3. 检索相关文档(不是固定集合)
4. 包含相关历史轮次(不是全部历史)
5. 添加匹配任务类型的少样本示例
6. 按重要性排序全部内容:关键的在最前,重要的在最后,可选的在中间

Bu iyi bir AI uygulaması ile üstün uygulama arasındaki farkı.

```figure
lost-in-the-middle
```

## 动手实现(Build It)

### 第 1 步:词元计数器(Adım 1: Token Counter)

无法测量就无法制定预算――构建简单词元计计器(空白切分近似估算, çünkü kesin hesaplama分词器'a bağlıdır)。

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

### 第2 步:上下文预算管理器(Adım 2: Kontekst bütçe yöneticisi)

Bu, çekirdek çekirdektir.Büdçe yöneticisi, her bir bileşenin kullandığı kelimelerin sayısını takip eder ve bu sınırları zorla yerine getirir.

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

### 第 3 步: Orta bilgi kaybının ağırlığı için

实现重排策略: en önemli条条最前和最后,最不重要在中间放置──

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

### 第 4 步:对话历史压缩器(Adım 4: Konuşma Tarihi Kompresörü)

总结旧对话轮次,释放词元预算。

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

### 第 5 步:动态工具选择器(Adım 5: Dinamik Araç Seçicisi)

Sadece mevcut sorgu ile ilgili araçlar içerir.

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

### 第 6 步:完整上下文组装流水线(Adım 6: Tam Konteks Toplantı boru hattı)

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

## 实际应用(Use It)

### 运行框架管理的上下文(Harness-Managed Context)

Claude Code 分层管理上下文──系统提示词包含行为规则和工具定义──约6K词元)──打开文件时,其内容被注入上下文;搜索时,结果被加入;旧对话轮次被总结──CLAUDE.md 提供跨会话持久保存的长期记忆──

Key Engineering Decision Making: Claude Code tüm kod kutularını aşağıdaki metinlere değil, ihtiyaç üzerine arama ile ilgili dosyalara yerleştirir.

### 动态上下文加载(Dynamic Context Loading)

Cursor, tüm kod kutubu için yerleştirilmiş indeksler oluşturur. Giriş sorgularından sonra, en ilgili dosya ve kod bloklarını ve sadece bu parçaları aşağıdaki pencerede giren, en ilgili 5-10 kod bloklarına sıkıştırılır.

模式是: tüm içeriği, talep doğrultusunda, sadece önemli içeriği yerleştirmek.

### 助手长期记忆 (Yardımcı Uzunmüddet Hatırlama)

ChatGPT, kullanıcı tercihlerini ve gerçeklerini uzun süreli hafızalar için kaydetir. Her konuşma başladığında, ilgili hafızaları kontrol ederek sistem öneri kelimelerine yerleştirir. Python'u tercih eden kullanıcıların 5 kelime harcaması, ancak konuşma sırasında tekrar tekrar talimatların gerekli yüz kelimeyi tasarruf edebilir.

### 作为上下文工程的RAG(RAG as Context Engineering)

检索增强生成(Retrieval-Augmented Generation,RAG) formelleştirilmiş上下文工程──不把知识塞入模型权重(训练) 或系统提示词(静态上下文),而是在查询时检索相关文档,注入上下文窗口──整个RAG 流水线(分块、嵌入、检索、重排序) 都为解决一个问题而存在:把正确信息放入上下文窗口──

## 交付成果(Gemiş Yap)

本课产 出 `outputs/prompt-context-optimizer.md`: kullanılabilir ipuçları kelimesi, kullanılabilir denetim için aşağıdaki metin yapılandırma stratejisi ve öneriler optimize edilmesi;

Ürünler de çıkacak.`outputs/skill-context-engineering.md`Görev türüne göre, yukarıdaki pencerenin büyüklüğü ve gecikme bütçe tasarımı üzerine aşağıdaki çerçeve kararlar çerçevesini oluşturur.

## 练习(Eğitimler)

1. Bu nedenle, bu programın başlıklı programı, bu programın başlıklı programı ve programı oluşturmak için kullanılır.

2. Bu nedenle, bu iki inceleme dosyasının benzerliği %80'den fazlasa, sadece daha yüksek bir payı koruyarak, daha fazla sayı elde eder.

3. 构建上下文回放 (Context Replay) 工具──给定对话记录,通过 ContextEngine 回放,展示预算分配如何逐轮变化──绘制各组件词元使用量随时间曲线,找出开始压缩上下文的轮次──

4. Önemli bir araç seçeneği gerçekleştirmek için; sadece iki seçenek içermek veya çıkarmak için değil, her bir araç için mevcut sorgu ile ilişki oranlarını hesaplamak için; bütçe bitene kadar, ilişki oranını azaltarak araçlara dahil edilmek için; 5、10、20、50 araçlar için görevler gerçekleştirmek için.

5. 构建多策略上下文压缩机. 实现三种压缩策略. 截断,摘要,关键句抽取) 基准测试, 20 份文件 üzerinde yapılır. 测量压缩率与信息保留之间的权衡. 压缩版是否仍含查询答案?

## 关键术语(Key Terms)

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

## 延伸阅读(Daha Fazla Okumak)

- [Liu 等，2023：《迷失在中间：语言模型如何使用长上下文》（Lost in the Middle: How Language Models Use Long Contexts）](https://arxiv.org/abs/2307.03172)Konumlara dayalı bilgiyi ele almak için yapılan araştırma, modelin işleme zorluğunu göstermektedir.
- [Anthropic 上下文检索博文（Contextual Retrieval）](https://www.anthropic.com/news/contextual-retrieval)Antropik  nasıl yapılır                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                       
- [Simon Willison 的《上下文工程》（Context Engineering）](https://simonwillison.net/2025/Jun/27/context-engineering/)Bu bilimsel alanın adı ve öneriler ile teknik arasındaki farkı belirler.
- [LangChain 的 RAG 文档（Documentation on RAG）](https://python.langchain.com/docs/tutorials/rag/): Çekşeme güçlendirme üretimi üst aşağı inşere modelinin uygulamasını gerçekleştirmek olarak
- [Greg Kamradt 的大海捞针测试（Needle in a Haystack test）](https://github.com/gkamradt/LLMTest_NeedleInAHaystack): Tüm ana modellerin varlığını ortaya çıkarmak için bir yere güvenmek
- [Pope 等：《高效扩展 Transformer 推理》（Efficiently Scaling Transformer Inference，2022）](https://arxiv.org/abs/2211.05102)Ünlü yazılar: 上下文长度为何推高内存和延迟, KV 缓存、MQA 和 GQA 如何改变预算计算──
- [Agrawal 等：《SARATHI：通过分块预填充搭载解码实现高效 LLM 推理》（SARATHI: Efficient LLM Inference by Piggybacking Decodes with Chunked Prefills，2023）](https://arxiv.org/abs/2308.16369)Bu, bir süre sonra bir süre sonra bir süre sonra bir süre sonra bir süre sonra bir süre sonra bir süre sonra bir süre sonra bir süre sonra bir süre sonra bir süre sonra bir süre sonra bir süre sonra bir süre sonra bir süre sonra bir süre sonra bir süre sonra bir süre sonra bir süre sonra bir süre sonra bir süre sonra bir süre sonra bir süre sonra bir süre sonra bir süre sonra bir süre sonra bir süre sonra bir süre sonra bir süre sonra bir süre sonra bir süre sonra bir süre sonra bir süre sonra bir süre sonra bir süre sonra bir süre sonra bir süre sonra bir süre sonra bir süre sonra bir süre sonra bir süre sonra bir süre sonra bir süre sonra bir süre sonra bir süre sonra bir süre sonra bir süre sonra bir süre sonra bir süre sonra bir süre sonra bir süre sonra bir süre sonra bir süre sonra bir süre sonra bir süre sonra bir süre sonra bir süre sonra bir süre sonra bir süre sonra bir süre sonra bir süre sonra bir süre sonra bir süre sonra bir süre sonra bir süre sonra bir süre sonra bir süre sonra bir süre sonra bir süre sonra bir süre sonra bir süre sonra bir süre sonra bir süre sonra bir süre sonra bir süre sonra bir süre sonra bir süre sonra bir süre sonra bir süre sonra bir süre sonra bir süre sonra bir süre sonra bir süre sonra bir süre sonra bir süre sonra bir süre sonra bir süre sonra bir süre sonra bir süre sonra bir süre sonra bir süre sonra bir süre sonra bir süre sonra bir süre sonra bir süre sonra bir süre sonra bir süre sonra bir süre sonra bir süre sonra bir süre sonra bir süre sonra bir süre sonra bir süre sonra bir süre sonra bir süre sonra bir süre sonra bir sürece bir sürece bir sürece bir sürece bir sürece bir sürece bir sürece bir sürece bir sürece bir sürece bir sürece bir sürece bir sürece bir sürece bir sürece bir sürececececececececececececececececececececececececececececececececececececececececececececececececececececececececececececececececececececececececececececececececececececececececececececececececececececececececececececececececececececececececececececececececececececececececececececececece
- [Ainslie 等：《GQA：从多头检查点训练广义多查询 Transformer 模型》（GQA: Training Generalized Multi-Query Transformer Models from Multi-Head Checkpoints，EMNLP 2023）](https://arxiv.org/abs/2305.13245)Bu nedenle, bir bilgisayarın üretimi için kullanılan bir sistemin değerleri, değerleri ve değerleri, değerleri ve değerleri ile ilgili olarak, bir sistemin değerleri ve değerleri ile ilgili olarak, bir sistemin değerleri ile ilgili olarak, bir sistemin değerleri ile ilgili olarak, bir sistemin değerleri ile ilgili olarak, bir sistemin değerleri ile ilgili olarak, bir sistemin değerleri ile ilgili olarak, bir sistemin değerleri ile ilgili olarak, bir sistemin değerleri ile ilgili olarak, bir sistemin değerleri ile ilgili olarak, bir sistemin değerleri ile ilgili olarak, bir sistemin değerleri ile ilgili olarak, bir sistemin değerleri ile ilgili olarak, bir sistemin değerleri ile ilgili olarak, bir sistemin değerlendirme yapılır.
