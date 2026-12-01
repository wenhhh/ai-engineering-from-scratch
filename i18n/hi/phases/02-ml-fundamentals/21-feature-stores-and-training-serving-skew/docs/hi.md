# विशेषता भंडारण एवं प्रशिक्षण सेवा (विशेषता भंडारण और प्रशिक्षण सेवा)

> एक विशेषता केवल एक सेट की परिभाषा होनी चाहिए, लेकिन दो रीडर हैंः ट्रेनिंग रीडर इसे प्रत्येक टैग के समय के ऐतिहासिक मूल्य में पढ़ता है, सेवा रीडर इसका नवीनतम मूल्य है।

**Type:** Build
**Languages:** Python, TypeScript
**Prerequisites:** 阶段 2，第 08 课（特征工程）、第 13 课（机器学习流水线）、第 15 课（时间序列）与第 19 课（机器学习系统设计）
**Time:** ~100 分钟

## 学习目标 (शिक्षा उद्देश्य)

- 说明离线存储(ऑफलाइन स्टोर) 、在线存储(ऑनलाइन स्टोर) 、实体(Entity) 、事件时间(Event Timestamp) 及生存时间TTL) के प्रभाव
- 实现时间点正确连接(Point-in-time Correct Join),并展示朴素连接如何把未来数值复制进训练数据
- 列举造成训练-服务偏差的四类原因:双套代码路径、过期特征、默认值不符合时间穿越
- 构建特征注册表(Feature Registry), एक ही विशेषता को परिभाषित करें एक ही समय में प्रशिक्षण मार्ग और सेवा मार्ग प्रदान करें
- में不读取未来日期数据的前提下, ऐतिहासिक दिनांक पर पुनः भरा (Refill) एक नया विशेषता
- एक ही समय बिंदु पर एक ही इकाई के तुलना में सेवा दिवस की विशेषताएं और प्रशिक्षण मार्ग के द्वारा विशेषताएं उत्पन्न होती हैं, परीक्षण प्रशिक्षण-सेवा अंतर

## 问题(प्रश्न)

एक टीम विकसित हुई प्रलय पूर्वानुमान मॉडल── प्रत्येक टैग रिकॉर्ड किसी उपयोगकर्ता ने टैगिंग के दिन के बाद 30 दिनों के भीतर कोई खरीद व्यवहार नहीं किया है।`user_id`टैग और उपयोगकर्ता विशेषताएँ जोड़ें, उपयोग करें`days_since_last_purchase` प्रशिक्षण  एक नियम, अप-लाइन सटीकता दर 0.948  तक

लेकिन एक बार ऑनलाइन वास्तविक प्रवाह में, इसका प्रदर्शन वास्तव में पुराने पुराने संस्करणों की तरह नहीं है। मूल रूप से, उपयोगकर्ता विशेषता सूची में प्रत्येक उपयोगकर्ता का नवीनतम त्वरित फ़ोटो मूल्य है, जो टैगिंग दिन से कुछ हफ्तों बाद आया था। एक उपयोगकर्ता ने 115वें दिन अंतिम बार आदेश दिया था, 175वें दिन की त्वरित फ़ोटो में 60वें दिन का प्रदर्शन किया गया था, इसलिए विशेषता सीधे उत्तर को मॉडल को लीक कर दी। साथ ही, एक अन्य टीम ने एक अन्य सेवा में एक संपूर्ण ऑनलाइन सेवा विशेषता को फिर से लिखाः उनकी 30वें विंडो में एक दिन की गणना की गई थी, और नए उपयोगकर्ताओं के लिए डिफ़ॉल्ट मान -1 था, 365 के बजाय नहीं।

ये दो कमियां एक ही स्रोत से उत्पन्न हुईं: प्रशिक्षण और सेवा के दो अलग-अलग सेटों के साथ एक ही विशेषता का गणना किया गया है। यह पाठ्यक्रम विशेषता भंडारण के मूल घटकों को शून्य से बनाएगाः विशेषता रजिस्ट्री लिखने, इतिहास भरने, समय बिंदु कनेक्शन, TTL के ऑनलाइन भंडारण और विकृति परीक्षक के साथ, और प्रदर्शन कोड के साथ विशिष्ट संख्यात्मक भार वास्तविकता में दो कमियों का उपयोग करेगा।

## 概念(कन्सेप्ट)

### एक ही विशेषता के दो पठन

प्रशिक्षण और ऑनलाइन सेवा के लिए विशेषताएं डेटा मांगने के रूप में अलग-अलग हैंः

| 特性 | 训练（离线） | 服务（在线） |
|---|---|---|
| 核心问题 | “这 1000 万个 (entity, time) 对在各自时刻的特征值分别是什么？” | “这一个实体此刻的特征值是什么？” |
| 时间维度 | 过去大量的历史时间点 | 当前时刻 |
| 数据规模 | 每次作业数百万行 | 每次请求一行 |
| 延迟要求 | 几分钟内完成即可 | 几毫秒内返回 |
| 存储介质 | 离线存储：带时间戳的完整历史，存放于列式文件或数据仓库 | 在线存储：每个实体的最新值，存放于键值数据库 |

विशेषता भंडारण (Feature Store) एक ही विशेषता सेट पर निर्भर करता है जो इन दोनों प्रकार के भंडारण को बनाए रखने के साथ-साथ बनाए रखता है।

```mermaid
flowchart LR
    R[原始事件] --> D[注册表中的<br/>特征定义]
    D --> O[离线存储<br/>带时间戳的历史数据]
    O --> J[与标签做<br/>时间点连接]
    J --> T[训练集]
    O --> M[物化同步]
    M --> N[在线存储<br/>每个实体的最新值]
    N --> S[线上服务请求]
    S --> L[记录的服务特征日志]
    L --> K[偏差检测]
    J --> K
```

### 实体、时间与TTL

प्रत्येक विशेषता का रिकॉर्ड चार अवधारणाओं के साथ बनाया जा सकता हैः

- **实体（Entity）。**विशेषताएं वर्णित मुख्य तत्व, उदाहरण के लिए `user_id`या `card_id`
- **事件时间戳（Event timestamp）。**इस विशेषता का मूल्य व्यवसाय पर स्थापित समय बिंदु है। उदाहरण के लिए, 14 दिन तक खरीद के अवसरों की संख्या है।
- **创建时间戳（Created timestamp）。**系统把这个行写入存储的时间点―― आज चल रहे पुनः填写任务将写出事件时间很早,但创建时间是今天的新行――
- **生存时间（TTL）。**विशेषता मूल्य की अधिकतम वैध आयु  TTL से अधिक विशेषता मूल्य को अनुपस्थिति के साथ माना जाता है, जिससे डिफ़ॉल्ट मूल्य को बदला जाता है

साझा एक ही इकाई, डेटा स्रोत और टीटीएल के एक समूह को आमतौर पर विशेषता दृश्य (Feature View) कहा जाता है।

### 时间点正确连接(समय में सही जोड़ों)

एक प्रशिक्षण नमूना को एक समय में पहले से मौजूद लक्षणों के साथ एक साथ लेबल करना चाहिए।

1. एक ही वस्तु के सभी लक्षणों को ढूंढें
2.  केवल घटना समय  छोटा या बराबर है  के निशान समय  के लिए 
3. से मध्य ले लेटर्स्ट (अधिकतम निकटतम) से
4. यदि टैग समय घटाने के लिए इस घटना के समय TTL से अधिक हो तो इसे त्याग दिया जाएगा।

निम्नलिखित उदाहरण के अनुसार, एक उपयोगकर्ता के लिए, एक टैग 16 दिनों में दिखाई देता है, प्रति सप्ताह एक रिकॉर्ड उत्पन्न होता हैः

| 特征行日期 | `purchases_30d` | 时间点连接 | 仅按 `user_id` 的朴素连接 |
|---|---|---|---|
| 7 | 4 | | |
| 14 | 3 | 选中 | |
| 21 | 1 | 未来数据 | |
| 28 | 0 | 未来数据 | 选中 |

टैग का परीक्षण करने वाले उपयोगकर्ता 17 दिन से 46 दिन के बीच कोई खपत नहीं करते हैं। 28 दिन के लक्षणों की सूची टैग के दिन के बाद की एक मौन अवधि में दर्ज की गई है। यह खरीदारी की संख्या को 0 पर दिखाता है, क्योंकि उपयोगकर्ता ने खरीदारी बंद कर दी है, और यह टैग के लिए भविष्यवाणी करने के लिए घटना है। सरल लिंक उत्तर सीधे प्रविष्टि में प्रतिलिपिबद्ध है।

हम समय अनुक्रम में एक वर्ग में भी समय से विभाजित डेटा के अनुसार इसी कारण हैं। समय बिंदु कनेक्ट करना प्रत्येक पंक्ति के नमूने में उस नियम को बढ़ावा देने के बराबर है, न कि केवल एक एकल समग्र विभाजन बिंदु।

### प्रशिक्षण- सेवा विकार का कारण

Google मशीन सीखने के नियम प्रशिक्षण-सेवा विकृति प्रशिक्षण-सेवा Skew) को प्रशिक्षण अवधि के प्रदर्शन और ऑनलाइन सेवा अवधि के प्रदर्शन के बीच के अंतर के रूप में परिभाषित किया गया है, और तीन मुख्य मूल स्रोतों की सूची दी गई हैः दो धाराएं जलमार्ग डेटा प्रसंस्करण के तरीके में भिन्नताएँ, प्रशिक्षण और सेवा के बीच डेटा वितरण परिवर्तन, तथा विपरीत बंद चक्र।

| 成因 | 实际发生的事情 | 演示程序中的例子 |
|---|---|---|
| 双套代码路径 | 训练与服务用两套不同代码计算特征 | 服务窗口多算了 `now - 30` 那一天，而训练窗口没有 |
| 过期特征 | 服务读到的特征与训练所用特征的时效年龄不同 | 训练读取按周快照，而新服务现算实时值 |
| 默认值不一致 | 两条路径用不同的数值填补缺失值 | 训练对“尚无购买”填 365，服务却填 -1 |
| 时间穿越 | 训练读到了标签时刻之后的未来特征值 | 朴素连接对每条标签都取最新快照 |

उसी दिशा के अनुच्छेद 32 में स्पष्ट आवश्यकता हैः प्रशिक्षण प्रवाह और सेवा प्रवाह के बीच एक ही कोड का यथासंभव पुनः उपयोग करना।

### विशेषता पंजीकृत

पंजी表(रजिस्ट्री) एक विशिष्ट सूची है। प्रत्येक पंजीकरण में नाम, वस्तु, डेटा स्रोत, परिवर्तन तर्क, समय खिड़की, मान, टीटीएल, जिम्मेदार, संस्करण संख्या और विवरण दस्तावेज शामिल हैं।

两条规则保证 यह नहीं निकलता गड़बड़:

- प्रशिक्षण एवं सेवा दोनों मार्ग सीधे पंजीकृत से पढ़ लिया गया है, किसी भी सेवा को स्वयं एक परिवर्तनवादी अनुच्छेद रखना अनिवार्य है।
- परिवर्तन परिभाषा को एक नया संस्करण बनाना होगा, पुराना संस्करण जारी रहेगा, ताकि पुराने मॉडल का उपयोग करना जारी रखा जा सके जो अभी भी चल रहे हैं।

### 历史回填(बैकफिल)

刚上线 के नए लक्षणों का कोई ऐतिहासिक रिकॉर्ड नहीं है, लेकिन मॉडल प्रशिक्षण के लिए प्रत्येक ऐतिहासिक टैग के समय के मूल्य पर इसकी आवश्यकता होती है।

पुनःपूर्ति की गणना लागत वस्तुओं की संख्या के साथ-साथ दिनांक संख्या में वृद्धि होती है, और यह एक छिपी लीक भी रखता हैः आज के रन में पुनःपूर्ति पुराने घटना समय को लिखती है, लेकिन यह पढ़ी गई स्रोत डेटा में देर से तक के लिए या घटनाओं में संशोधन किए गए रिकॉर्ड शामिल हो सकते हैं।

### 检测偏差

उसी दिशा के अनुच्छेद 29 का सुझाव हैः सेवा के दौरान वास्तविक उपयोग किए गए लक्षणों के मूल्य को रिकॉर्ड करें, और प्रशिक्षण के दौरान उनका पुनरावृत्ति या परीक्षण करें। यहां तक कि केवल एक छोटा सा नमूना रिकॉर्ड अनुरोध, संगतता को भी मान्य करने के लिए पर्याप्त हैः प्रत्येक लेख में दर्ज किए गए ऑनलाइन लक्षणों के मूल्य को, एक ही इकाई और एक ही समय के लिए गणना किए गए लक्षणों के मूल्य के साथ एक-एक-एक-एक-एक-वैक तुलना में, फिर विशेषता सांख्यिकीय असंगत अनुपात और औसत निरपेक्ष अंतर मूल्य के अनुसार।

विशिष्ट तत्वों को निर्धारित करने के लिए, केवल तीन समूहों के मुकाबले की आवश्यकता होती हैः

1. ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒                                                                                                                                                
2. 实时现算与 训练连接──这把时效差异 (                                                                                                                                                                                                                                                     
3. दूसरा सेट कोड पथ और वास्तविक समय वर्तमान गणना के विपरीत।

```figure
mlprod-pit-join
```

## 动手实现(यह निर्माण)

`code/main.py`मध्य कोड केवल पायथन का उपयोग करता है 标准库. समय पूरे दिनों के साथ प्रदर्शित करता है, प्रति सप्ताह एक बार की मात्रा 7 ̊14 में काम करेगी।

### चरण 1: विशेषता परिभाषा एवं पंजीकरण पत्र

`FeatureDefinition`इसे संरचनात्मक डेटा में लिखेंः संवर्धन विधि, समय खिड़की और डिफ़ॉल्ट मूल्य।`compute`方法绝不会读取晚于 `as_of`की घटनाएँ

```python
@dataclass(frozen=True)
class FeatureDefinition:
    name: str
    entity: str
    aggregate: str
    window_days: int | None
    default: float
    version: int = 1
    owner: str = "growth-team"
    description: str = ""

    def compute(self, events: list[Event], as_of: int) -> float:
        visible = [e for e in events if e.day <= as_of]
        if self.window_days is not None:
            visible = [e for e in visible if e.day > as_of - self.window_days]
        if self.aggregate == "count":
            return float(len(visible))
        if self.aggregate == "sum":
            return round(sum(e.amount for e in visible), 2)
        if self.aggregate == "days_since_last":
            return float(as_of - max(e.day for e in visible)) if visible else self.default
        raise ValueError(f"unknown aggregate {self.aggregate!r}")
```

`FeatureRegistry.register`允许重复注册完全相同的定义, लेकिन यदि समान नाम के साथ संस्करण अलग परिभाषा है तो सीधे रिपोर्ट अस्वीकार किया जाएगा`fill_defaults` यह सुनिश्चित करना कि दो पथों का उपयोग विशेषताओं की कमी के दौरान पूरी तरह से एक ही डिफ़ॉल्ट मान पर किया जाए

模型通过类似 `spend_30d@1`का संदर्भ स्थिर विशेषता संस्करण`compute`和 `fill_defaults`会解析这种带版本的引用,不带 `@`का नाम है नवीनतम संस्करण;`@`                                                                                                                                                                                                                                                              `ValueError`, prev prev prev written失误静默读成最新版本── यह उद्धरण एक ही समय में भंडारण क्षेत्र में कुंजी नाम के रूप में, पुनः भराव  ऑनलाइन भंडारण एवं सेवा पढ़ने के लिए पूरी प्रक्रिया में एक ही संस्करण को लॉक किया गया है।

### द्वितीय चरण: पुनःपूर्ति

```python
def backfill(registry: FeatureRegistry, names: list[str], events: list[Event], days: list[int]) -> list[FeatureRow]:
    rows = []
    for entity, entity_events in sorted(group_events(events).items()):
        for day in days:
            rows.append(FeatureRow(entity, day, registry.compute(names, entity_events, day)))
    return rows
```

演示程序为299名用户在25个快照日回填3个特征,共生成7475 行特征记录──

### 第3 步: समय点连接

पहले प्रत्येक वस्तु के लक्षणों को दिनांक के अनुसार क्रमबद्ध किया जाएगा; फिर प्रत्येक टैग के लिए, उपयोग करें।`bisect_right`找到不晚于标签日的最晚一行;最后再通过 TTL 检查丢弃过陈旧的行──

```python
def point_in_time_join(labels: list[LabelRow], rows: list[FeatureRow], ttl_days: int | None = None) -> list[JoinedRow]:
    by_entity: dict[str, list[FeatureRow]] = defaultdict(list)
    for row in rows:
        by_entity[row.entity].append(row)
    days_index = {}
    for entity, entity_rows in by_entity.items():
        entity_rows.sort(key=lambda r: r.day)
        days_index[entity] = [r.day for r in entity_rows]
    joined = []
    for label in labels:
        days = days_index.get(label.entity, [])
        pos = bisect.bisect_right(days, label.day) - 1
        match = by_entity[label.entity][pos] if pos >= 0 else None
        if match is not None and ttl_days is not None and label.day - match.day > ttl_days:
            match = None
        joined.append(JoinedRow(
            label.entity, label.day, label.label,
            match.day if match else None, match.values if match else None,
        ))
    return joined
```

### चौथा चरण: सरल कनेक्शन के कारण होने वाले डेटा लीक का माप

`naive_latest_join`केवल भौतिक कुंजी कनेक्शन के आधार पर, इसलिए प्रत्येक टैग पर नवीनतम विशेषताएं वापस ली जाएंगी। प्रदर्शन प्रक्रिया में 100、120 और 140 दिनों में टैग बनाने और दो प्रशिक्षण सेटों पर अलग-अलग एक विशेषताओं के नियमों के अनुरूप होने के लिए, इसके बाद 145 दिनों में नए टैग पर दो नियम का परीक्षण करने के लिए समय बिंदु विशेषताएंः

```console
  naive join used a snapshot from after the label day for 100% of rows
  offline accuracy, naive join: 0.948 (rule: idle > 53 days)
  offline accuracy, PIT join:   0.893 (rule: idle > 19 days)
  accuracy on day 145, trained with naive join: 0.763
  accuracy on day 145, trained with PIT join:   0.876
```

朴连接在离线评估时显得更强(0.948对0.893), पर नए डेटा पर स्पष्ट रूप से बेहतर(0.763对0.876);;

### चरण 5: ऑनलाइन भंडारण और भौतिककरण के साथ संगतता

ऑनलाइन भंडारण प्रत्येक इकाई के लिए केवल एक पंक्ति नवीनतम रिकॉर्ड रखता है, और TTL के पिछले कार्यकाल से अधिक समय तक वापस लौटने से इनकार करता है।`materialize`केवल लिखें दिनांक नहीं देर से कार्य संचालन समय की विशेषता行

```python
class OnlineStore:
    def __init__(self, ttl_days: int):
        self.ttl_days = ttl_days
        self._latest: dict[str, FeatureRow] = {}

    def write(self, row: FeatureRow) -> None:
        current = self._latest.get(row.entity)
        if current is None or row.day >= current.day:
            self._latest[row.entity] = row

    def read(self, entity: str, now: int) -> dict[str, float] | None:
        row = self._latest.get(entity)
        if row is None or row.day > now or now - row.day > self.ttl_days:
            return None
        return dict(row.values)
```

जब टीटीएल 10 天时,145 天读取会返回第140 天的特征行; यदि लगातार कोई नया भौतिकीकरण समक्रमण नहीं रहा है, तो 160 天再读就会改变默认值, चूंकि 140 天的行已经过期20 天了──

### 第6 步:偏差检测

`detect_skew`दो भागों के लिए`(entity, day)`मुख्य विशेषता दृश्य, विशेषता रिपोर्ट के अनुसार औसत पूर्ण अंतर के साथ असंगतता दर, और 1% से अधिक के अंक के मूल्य के साथ अंतर के दौरान विचलन का संकेत देता है।`ValueError`क्योंकि चूक अनुरोध अंतर को छिपाता है, और बिना अनुरोध की जांच कुछ भी नहीं निकले।

```python
def detect_skew(
    training: dict[tuple[str, int], dict[str, float]],
    serving: dict[tuple[str, int], dict[str, float]],
    features: list[str],
    tolerance: float = 1e-6,
    max_mismatch_rate: float = 0.01,
) -> list[SkewReport]:
    if set(training) != set(serving):
        raise ValueError(f"{len(set(training) ^ set(serving))} keys are in only one view: log and compare the same requests")
    if not training:
        raise ValueError("no requests to compare")
    keys = sorted(training)
    reports = []
    for feature in features:
        diffs = [abs(training[k][feature] - serving[k][feature]) for k in keys]
        mismatches = sum(1 for d in diffs if d > tolerance)
        rate = mismatches / len(keys)
        mean_diff = sum(diffs) / len(keys)
        reports.append(SkewReport(feature, len(keys), rate, mean_diff, rate > max_mismatch_rate))
    return reports
```

प्रदर्शन कार्यक्रम में 141 से 150 दिनों के दौरान अनुरोधों को रिकॉर्ड किया गया है, जिसमें 20 नए उपयोगकर्ता शामिल हैं जिनके पास कोई ऐतिहासिक रिकॉर्ड नहीं है), और संचालित अवधारणाओं के तीन समूहों के बीच तुलनाः

```bash
python3 code/main.py
npx tsx code/main.ts
```

```console
=== Skew checks on 383 logged requests, days 141 to 150 ===
  online store read  vs  training join (one definition, same snapshots)
    ok   days_since_last_purchase   mismatch   0.0%  mean |diff|    0.00
    ok   purchases_30d              mismatch   0.0%  mean |diff|    0.00
    ok   spend_30d                  mismatch   0.0%  mean |diff|    0.00
  fresh compute      vs  training join (staleness only)
    SKEW days_since_last_purchase   mismatch  83.0%  mean |diff|    2.77
    SKEW purchases_30d              mismatch  30.5%  mean |diff|    0.38
    SKEW spend_30d                  mismatch  37.1%  mean |diff|   16.77
  second code path   vs  fresh compute (code differences only)
    SKEW days_since_last_purchase   mismatch   5.5%  mean |diff|   20.07
    SKEW purchases_30d              mismatch  12.5%  mean |diff|    0.13
    SKEW spend_30d                  mismatch  12.5%  mean |diff|    5.09
```

按顺序解读 三组输出:

- **同一定义、同一快照。**ऑनलाइन भंडारण और प्रशिक्षण कनेक्शन एक ही बैच में तेजी से प्रकाशित होता है, इसलिए अंतर शून्य है।
- **数据时效差异。**वास्तविक समय का वास्तविक समय प्रति सप्ताह के त्वरित तस्वीरों से भिन्न होता है; यहां पर अद्यतन डेटा बेहतर नहीं होगा, क्योंकि प्रशिक्षण के दौरान मॉडल को सबसे अधिक छह दिनों के त्वरित तस्वीरों का मूल्य प्राप्त होता है।
- **代码实现差异。**दूसरे सेट कोड पथ की खिड़कियों की संख्या 12.5% असंगत है, क्योंकि यह एक दिन से अधिक है; और`days_since_last_purchase` यद्यपि केवल नए उपयोगकर्ताओं पर ही त्रुटि हुई है, लेकिन त्रुटि की मात्रा बहुत बड़ी है  एक तरफ -1, एक तरफ 365 

## 实际应用(इसे उपयोग करें)

उत्सव एक खुला स्रोत है। हम शून्य से लिखते हैं। उत्सव में प्रत्येक घटक में एक प्रतिवाद अवधारणा हैः

| 从零实现组件 | Feast 对应物 |
|---|---|
| `FeatureDefinition`, `FeatureRegistry` | 特征仓库中的 `Entity`、`FeatureView` 与 `Field`，通过 `feast apply` 注册 |
| `FeatureRow` 历史表 | 离线存储，例如基于 Parquet 文件或数仓表的 `FileSource` |
| 带 TTL 的 `point_in_time_join` | `store.get_historical_features(entity_df=..., features=[...])` |
| `materialize` | `feast materialize-incremental <end time>` |
| `OnlineStore.read` | `store.get_online_features(features=[...], entity_rows=[...])` |
| 创建时间戳校验 | 数据源上的 `created_timestamp_column` 与 `filter_by_created_timestamp=True` |

Feast 中的特征定义大致如下(代码遵循 Feast 快速入门示例,运行本课不需要安装它):

```python
from datetime import timedelta

from feast import Entity, FeatureView, Field, FileSource
from feast.types import Float32, Int64

user = Entity(name="user", join_keys=["user_id"])

user_activity_source = FileSource(
    name="user_activity_source",
    path="data/user_activity.parquet",
    timestamp_field="event_timestamp",
    created_timestamp_column="created",
)

user_activity = FeatureView(
    name="user_activity",
    entities=[user],
    ttl=timedelta(days=10),
    schema=[
        Field(name="purchases_30d", dtype=Int64),
        Field(name="spend_30d", dtype=Float32),
        Field(name="days_since_last_purchase", dtype=Int64),
    ],
    source=user_activity_source,
)
```

इसके बाद प्रशिक्षण और सेवा मार्ग का अध्ययन पूरी तरह से समान विशेषताएं प्राप्त करता हैः

```python
from feast import FeatureStore

store = FeatureStore(repo_path=".")

training_df = store.get_historical_features(
    entity_df=labels_df,
    features=["user_activity:purchases_30d", "user_activity:days_since_last_purchase"],
    filter_by_created_timestamp=True,
).to_df()

online = store.get_online_features(
    features=["user_activity:purchases_30d", "user_activity:days_since_last_purchase"],
    entity_rows=[{"user_id": 42}],
).to_dict()
```

`labels_df`प्रत्येक पंक्ति को सहेजें एक टैग और उसके साथ`user_id``event_timestamp`और टैग मूल्य। Feast 文档指出: यहाँ TTL भौतिक डेटा फ्रेम में प्रत्येक पंक्ति के समय के सापेक्ष है, न कि पूछताछ शुरू करने के वर्तमान समय के सापेक्ष है।`point_in_time_join`मध्य TTL 校验完全一致──同一页还说明了 `filter_by_created_timestamp=True`प्रशिक्षण सेट में डेटा रिफिल को रोकने के लिए; सभी ऑफ़लाइन भंडारण के बाद के अंत इस विकल्प का समर्थन नहीं करते हैं, समर्थन नहीं करते हैं।

टेक्टन、 होप्सवर्क्स तथा विभिन्न बड़े क्लाउड प्लेटफार्मों पर मशीन लर्निंग सुविधाओं के भंडारण में एक ही ऑफ़लाइन/ऑनलाइन दोहरी भंडारण विभाजन का उपयोग किया गया है।

## 交付物(जहाज यह)

本课交付物为 `outputs/skill-feature-skew-audit.md` इस कौशल के लिए प्रत्येक परियोजना के लिए एक लेखा परीक्षा है कि क्या समय पार करने और प्रशिक्षण-सेवा में अंतर है, इसके अनुसार एक लेखा परीक्षा के लिए एक कनेक्शन विधि, विशेषता परिभाषा, मान, दो मार्गों की नवीनता और अंतर परीक्षण की आवश्यकता की एक जगेरी तंत्र।

## 练习(अनुশীলन)

1. 将快照间隔从 7 天改为 1 天,重新运行数据时效对比并解释结果变化──
2. TTL को 3 दिनों के लिए सेट करें, क्योंकि विशेषताएं समाप्त हो जाती हैं और डिफ़ॉल्ट मानों का उपयोग करके वापस आती हैं।
3.  दे `FeatureRow`添加创建日期字段,修改连接逻辑使其忽略标签日才写入的特征行──
4. `spend_7d`पंजीकरण के लिए`spend_30d`संस्करण 2, निष्पादन पुनः भरें और दो संस्करणों को एक साथ रजिस्टर से प्रिंट करें।
5. 修复 `legacy_serving_features`मध्य प्रश्न. जब तक तृतीय समूह अंतर जांच पारित नहीं हो जाती, तब तक सूची में किए गए प्रत्येक संशोधनों को ध्यान में रखा जाता है।

## 核心术语(की शर्तें)

| 术语 | 通俗说法 | 准确含义 |
|------|----------------|----------------------|
| 特征存储（Feature store） | “特征数据库” | 基于同一套特征定义计算特征并同时服务于训练与线上推理的系统 |
| 离线存储（Offline store） | “训练数据仓库” | 保存带事件时间戳的完整特征历史，供训练作业与回填读取 |
| 在线存储（Online store） | “特征缓存” | 保存每个实体的最新特征值，供线上服务以毫秒级延迟读取 |
| 实体（Entity） | “主键 ID” | 特征所描述的对象键，例如用户或银行卡 |
| 事件时间戳（Event timestamp） | “事情什么时候发生” | 该特征值在真实业务中生效的时间点 |
| 时间点连接（Point-in-time join） | “截至时刻关联” | 为每条标签匹配事件时间戳不晚于标签时刻的最新特征行的连接操作 |
| TTL | “过期时间” | 特征值在被读取方视作缺失之前的最大允许有效年龄 |
| 物化（Materialization） | “同步到线上” | 把离线存储中的最新特征值复制到在线存储中的作业 |
| 回填（Backfill） | “补算历史特征” | 在历史日期上运行特征定义以补齐过往特征记录 |
| 训练-服务偏差（Training-serving skew） | “离线挺好、上线就崩” | 训练时与线上服务时的特征分布或计算行为不一致 |

## 延伸阅读( आगे पढ़ना)

- [Feast：时间点连接](https://docs.feast.dev/getting-started/concepts/point-in-time-joins):TTL 语义与创建时间过说明
- [Feast 官方文档](https://docs.feast.dev/): विशेषताएँ दृश्य ∞ ऑफ़लाइन भंडारण ∞ ऑनलाइन भंडारण और भौतिककरण के साथ संगतता
- [Google，Rules of Machine Learning](https://developers.google.com/machine-learning/guides/rules-of-ml)प्रशिक्षण- सेवा偏差相关准则 (第 29 से लेकर 37 तक)
- [Breck 等，Data Validation for Machine Learning (SysML 2019)](https://research.google/pubs/data-validation-for-machine-learning/)गूगल का डेटा सत्यापन प्रणाली और प्रशिक्षण सेवा अंतर परीक्षण
- [TensorFlow Data Validation 指南](https://www.tensorflow.org/tfx/guide/tfdv): मोड किक्वेरी、偏差检测与漂移检测
- [Sculley 等，Hidden Technical Debt in Machine Learning Systems (NeurIPS 2015)](https://papers.nips.cc/paper/2015/hash/86df7dcfd896fcaf2674f757a2463eba-Abstract.html)ढाँचाः मॉडल के डेटा पर निर्भरता और प्रवाह लाइन प्रौद्योगिकी ऋण
