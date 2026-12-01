# 模型演示界面  फ़ंक्शन से साझा करने योग्य अनुप्रयोग तक

> 模型演示 केवल एक ही चश्मा हैः एक बार इनपुट, एक बार मॉडेल调用, और एक बार आउटपुट।

**Type:** Build
**Languages:** Python, TypeScript
**Prerequisites:** Phase 11 · 13（构建生产级 LLM 应用）、Phase 17 · 08（推理指标）、Phase 17 · 19（AI 网关）
**Time:** ~90 minutes

## 学习目标

- 写出模型演示的输入、模型调用与输出契约,并为每部分设置上限──
- उपयोग मानक पुस्तकालय निर्माण में एकल HTML पृष्ठ शामिल हैं, एक JSON 端点 और एक सेवा端推送事件 (SSE) के HTTP 端点 अनुप्रयोगों 
- 按开销从低到高的顺序校验输入,并返回能够告诉用户下一步动作的JSON 错误──
- ग्राहक आदेश के अनुसार उपयोग करें, दैनिक उपयोग की सीमा और चयन योग्य यात्रा आदेश संरक्षण सार्वजनिक प्रदर्शन
- 编写既不保留输入文本也记录客户端地址的请求日志──
- दो फ्रेमवर्क संस्करणों के साथ मानक पुस्तकालय प्रदर्शन की तुलना में, प्रदर्शन को औपचारिक उत्पाद के रूप में उन्नत किया जाना चाहिए।

## 问题背景

आपका मॉडल नोटबुक में चल चुका है। अब समीक्षक 10 लेख लिखने की कोशिश कर रहे हैं, ग्राहक भी मोबाइल पर एक परिणाम देखना चाहते हैं, लेकिन वे सभी आपके नोटबुक को नहीं खोलेंगे।

नोटबुक 单元格 ने न तो कोई इनपुट प्रतिबंध है और न ही कोई प्रगति प्रदर्शन है। इसका रिपोर्ट केवल आपके द्वारा देखे जाने वाले ढेरों का पता लगाने का एक ढेर है, और आप इसे अपने प्रमाण पत्र और बजट के साथ सीधे उपयोग करते हैं।

- उपयोगकर्ता ने एक 40,000 वर्णों का दस्तावेज चिपकाया, मॉडल का उपयोग एक मिनट के बाद चला गया और एक असामान्य संग्रह प्राप्त किया।
- एक मिनट में 500 अनुरोधों के साथ एक स्क्रिप्ट भेज दी जाती है, हर बार मैं आपके भुगतान मॉडल को बदल देता हूँ।
- 页面卡住八秒没有任何提示,于是用户又连续点了四次提交按──
- 服务端日志 ने प्रत्येक प्रविष्टि को नीचे रखा है, जिसमें एक ग्राहक का खाता शामिल है।

演示界面 बहुत कम कोड के साथ इन दोषों पर बसने में सक्षम है। यह पहले पायथन 标准库 का उपयोग करता है जो शून्य से एक संस्करण को लागू करता है, जिससे आप प्रत्येक कड़ी को स्पष्ट कर सकते हैं; फिर दो सामान्य रूप से उपयोग किए जाने वाले फ्रेमवर्क का उपयोग करके एक ही प्रदर्शन को लागू कर सकते हैं, जो उनके विपरीत डिफ़ॉल्ट व्यवहार में भिन्नता है।

## 核心概念

### प्रदर्शन एक समझौता है

प्रत्येक मॉडल प्रदर्शन में तीन भाग होते हैंः इनपुट उपयोगकर्ता द्वारा भेजे जाने की अनुमति देने वाली सामग्री है, मॉडल इनपुट को आउटपुट में परिवर्तित करने के लिए उपयोग करता है, आउटपुट उपयोगकर्ता द्वारा देखे गए परिणाम हैं। इनमें गलत जानकारी भी शामिल है।

पृष्ठ लिखने से पहले, पहले इस अनुबंध को स्पष्ट रूप से लिखेंः

| 部分 | 需要回答的问题 | 本课的答案 |
|------|--------------------|-----------------------|
| 输入 | 什么类型、多大尺寸、允许哪些字符？ | 1 到 500 个字符的字符串，且不含控制字符 |
| 模型调用 | 单次调用耗时多久、成本多少？ | 毫秒内完成、零成本的玩具关键词模型 |
| 输出 | 成功和失败时用户分别看到什么？ | 标签、分数与回复内容，或带操作提示的 JSON 错误 |

नोटबुक इन तीनों भागों के लिए कोई सीमा नहीं है; प्रदर्शन सेवा प्रत्येक भाग के लिए एक सीमा निर्धारित करती है, और सभी ग्राहक के लिए एक साथ निष्पादित करती है।

```mermaid
flowchart LR
  Page[HTML form] --> Size[Body size check]
  Size --> Token[Access token check]
  Token --> Bucket[Token bucket per client]
  Bucket --> Valid[Input validation]
  Valid --> Cap[Daily usage cap]
  Cap --> Model[Model call]
  Model --> Reply[JSON reply or token events]
  Size -.->|413| Err[JSON error with a hint]
  Token -.->|401| Err
  Bucket -.->|429| Err
  Valid -.->|422| Err
  Cap -.->|503| Err
```

सभी जांचें कम से कम से अधिक के अनुसार निष्पादित होती हैं। गैरकानूनी अनुरोधों को पहले अप्रत्याशित जांच में रोक दिया जाता है, लगभग सेवा संसाधनों का उपभोग नहीं करता है; मॉडल को अंतिम रूप में रखा जाता है, क्योंकि यह एकमात्र खर्च करने वाला कदम है।

### मॉडेल运行前完成校验

浏览器 发文域上 发文域前前前做检查──`maxlength`和 `required`属性无需网络往返就能给用户反, लेकिन ये जांचें केवल वास्तविक उपयोगकर्ता के लिए ही मान्य हैं। किसी भी ग्राहक को सीधे पृष्ठ पर अनुरोध भेजने की अनुमति है, इसलिए सर्विस टर्मिनल को प्रत्येक परीक्षण को दोहराना होगा।

按开销顺序编排服务端检查:

1. 读取 `Content-Length`अनुरोध में, अनुरोध में से पहले सीधे अति-सीमित सामग्री से इनकार करें।
2. 解析 JSON अनुरोध, अस्वीकार नहीं JSON वस्तु के अनुरोध के अनुरोध ⋅
3. 校验字段,拒绝空文本、超长文本以及包含控制字符的输入──
4. केवल एक बार एक मॉडल का उपयोग करके सभी जांच के अनुरोध का उपयोग किया जाता है।

| 未通过的检查 | HTTP 状态码 | 错误码 |
|--------------|-------------|------------|
| 缺少 `Content-Length` 请求头 | 411 Length Required | `length_required` |
| `Content-Length` 不是数字 | 400 Bad Request | `bad_length` |
| 请求体超过 4,096 字节 | 413 Content Too Large | `body_too_large` |
| 请求体未读满 `Content-Length` 字节即中断 | 408 Request Timeout | `request_timeout` |
| 内容类型不是 JSON | 415 Unsupported Media Type | `unsupported_media_type` |
| 请求体不是 JSON 对象 | 400 Bad Request | `bad_json` |
| 文本缺失、为空、超长或含控制字符 | 422 Unprocessable Content | `missing_text`、`empty_text`、`text_too_long`、`control_characters` |

आरएफसी 9110 इन स्टेट कोड और उनके मानक नामों को परिभाषित करता है।

उदाहरण इनपुट भी इनपुट डिजाइन का हिस्सा है। उदाहरण उपयोगकर्ता को तर्कसंगत इनपुट का वर्णन कर सकता है, यह भी समीक्षक को एक महत्वपूर्ण परीक्षण करने में सक्षम बनाता है। प्रत्येक आउटपुट श्रेणी के लिए एक उदाहरण चुनना सबसे अच्छा है।

### 让用户看到模型正在工作

模型调用可能需要几秒钟. यदि पृष्ठ में कोई प्रतिक्रिया नहीं है, तो उपयोगकर्ता मूलतः स्पष्ट नहीं है कि मॉडल धीमा है या पृष्ठ लटका हुआ है.

इस वर्ग के पृष्ठ में चार प्रकार के प्रतिवाद दिए गए हैंः

- अनुरोध निष्पादन के दौरान禁用提交按──
- 显示已耗时,并每100毫秒更新一次──
- 收到首个代币 时显示首字时间(TTFT) ⋅
- कृपया समाप्ति समय दिखाएँ

में सीखना [推理指标](../../08-inference-metrics-goodput/)时,首字时间(TTFT) एक सेवा端 सूचक है; जबकि प्रदर्शन पृष्ठ ब्राउज़र में माप और उपयोगकर्ता को समान संख्या प्रदर्शित करता है।

### उपयोग में आने वाले तरीके से भेजने और निकालने

语言模型 एक बार केवल एक टोकन उत्पन्न करता है। यदि सेवा के अंत तक समाप्त हो गया है तो उपयोगकर्ता वापस आ जाता है।

 इस बिंदु को प्राप्त करने के लिए मानक प्रारूप  सेवा端推送事件 (SSE)  प्रतिक्रिया के प्रकार `text/event-stream`, प्रत्येक घटना से कई`event:`和 `data:`行组成,以空行结束──WHATWG HTML 标准 ने इस सेट प्रारूप को परिभाषित किया──

```text
event: token
data: {"index":0,"text":"Label:"}

event: token
data: {"index":1,"text":" positive."}

event: done
data: {"label":"positive","score":1.0,"tokens":11}
```

浏览器内置用于SSE 的 `EventSource`接口, लेकिन यह केवल भेजने का समर्थन करता है GET अनुरोध.GET अनुरोध को URL में सम्मिलित करता है, जबकि वेब  सर्वर और एजेंट सभी URL को Visit log में लिखेंगे।`fetch()`和 `response.body.getReader()`读取响应并自行解析事件格式──

流式响应 एक एकल JSON 响应 响应 响应 响应 响应 响应 响应 响应 响应 响应 响应 响应 响应 响应 响应 响应 响应 响应 响应 响应 响应 响应 响应 响应 响应 响应 响应 响应 响应 响应 响应 响应 响应 响应 响应 响应 响应 响应 响应 响应 响应 响应 响应 响应 响应 响应 响应 响应 响应 响应 响应 响应 响应 响应 响应 响应 响应 响应 响应 响应 响应 响应 响应 响应 响应 响应 响应 响应 响应 响应 响应 响应 响应 响应 响应 响应 响应 响应 响应 响应 响应 响应 响应 响应 响应 响 响 响 响 响 响 响 响 响 响 响 响 响 响 响 响 响 响 响 响 响 响 响 响 响 响 响 响 响 响 响 响 响 响 响 响 响 响 响 响 响 响 响 响 响 响 响 响 响 响 响 响 响 响 响 响 响 响 响 响 响 响 响 响 响 响 响 响 响 响 响 响 响 响 响 响 响 响 响 响 响 响 响 响 响 响 响 响 响 响 响 响 响 响 响 响 响 响 响 响 响 响 响 响 响 响 响 响 响 响 响 响 响 响 响 响 响 响 响 响 响 响 响`error`事件, पुनः द्वारा पृष्ठ इसे गलत संकेत के रूप में प्रस्तुत किया जाएगा

                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                             [生产级 LLM 应用](../../../11-llm-engineering/13-production-app/)时, द्वारा फ्रेमवर्क द्वारा आप के माध्यम से SSE 发送 टोकन; इस कोर्स में इस संकुल को स्वयं लागू करने के लिए, आप को सेवा के द्वारा जारी किए गए प्रत्येक डेटा लाइन को देखने के लिए अनुमति दी जाती है।

###  लिखने के लिए उपयोगकर्ता कार्रवाई कर सकते हैं की त्रुटि

错误消息 के दो दायित्व हैंः उपयोगकर्ता को बताएं कि क्या हुआ है, और उपयोगकर्ता को बताएं कि अगला कदम क्या करना है।

इस प्रदर्शन में प्रत्येक त्रुटि एक ही JSON  संरचना का उपयोग कर रहे हैंः

```json
{
  "error": {
    "code": "text_too_long",
    "message": "The text has 812 characters. The limit is 500.",
    "hint": "Shorten the text to 500 characters or fewer.",
    "request_id": "a8f3c2b435e3"
  }
}
```

- `code`यह एक स्थिर अपरिवर्तित पहचान है, ग्राहक कोड और परीक्षण सभी गलत प्रकार के लिए इस प्रकार के अनुसार हैं।
- `message`陈述事实,并给出用户需要看到的具体数字──
- `hint`उपयोगकर्ता को एक निष्पादित करने योग्य अगले चरण के संचालन को निर्दिष्ट करने के लिए।
- `request_id`एक विशिष्ट जियो की रिकॉर्ड से जुड़े उपयोगकर्ता की रिपोर्ट को जोड़ें

RFC 9457 के रूप में HTTP API को नाम दिया गया है समस्या विवरण का मानक त्रुटि प्रारूप। यह प्रस्तुति शिक्षण उद्देश्यों के लिए अधिक परिष्कृत संरचना का उपयोग करने के लिए है; जब अन्य टीमों को आपके API को अनुकूलित करना है, तो RFC 9457 को अपनाएं।

### सुरक्षित भूमि साझा सार्वजनिक कड़ी

सार्वजनिक लिंक में सेवा के लिए अनुरोध करने वाले सभी लोगों को पूरी तरह से बदलने के लिए एक रक्षा लाइन की आवश्यकता हैः

| 风险 | 本演示的控制措施 | 面向更大受众的控制措施 |
|------|----------------------|-------------------------------|
| 单个客户端发送过多请求 | 按客户端令牌桶，超限返回 429 与 `Retry-After` | 登录后按用户配额限流 |
| 陌生人拿到链接直接访问 | 在 `Authorization` 请求头中校验可选访问令牌 | 接入身份提供商的单点登录（SSO） |
| 总成本无限制增长 | 每日用量上限，达限返回 503 与 `Retry-After` | 在模型提供商侧设置消费上限与告警 |
| 超大或异常字符输入 | 请求体大小限制、文本长度限制、控制字符检查 | 对输入与输出接入内容审核 |
| 日志中留存私密输入 | 仅记录输入长度与客户端地址的带密钥哈希 | 为日志配置保留期限与访问权限控制 |

यह दो मानों से तय होता हैः क्षमता (कapacity) का प्रतिनिधित्व करता है अधिकतम突发请求 संख्या, भरने की दर (refill rate) का प्रतिनिधित्व करता है दीर्घकालिक औसत अनुरोध दर (long term average request rate)). प्रत्येक अनुरोध पर खपत 1 令牌, समय के अनुसार लगातार भरने तक क्षमता की सीमा तक पहुंचनाः

```text
tokens = min(capacity, tokens + refill_rate * seconds_since_last_request)
accept the request if tokens >= 1, then subtract 1
```

ताकि बटोरें खाली हो जाएं, सेवाएं वापस आ जाएंगी।`429 Too Many Requests`◊RFC 6585  ने 429  स्टेट कोड को परिभाषित किया,并允许服务端附带 `Retry-After`响应头── इस प्रस्तुति में प्रत्येक सीमा प्रवाह इस प्रतिक्रिया शीर्षक पर जोड़ा जाएगा, अगले आदेश पर तैयार होने के सेकंड की दूरी प्रदान करेगा; पृष्ठ पढ़ने के बाद इस मूल्य को उत्तर समय के भीतर निष्क्रिय किया जाएगा।

इस प्रस्तुति में ग्राहक IP पता एक आदेश के रूप में रखा गया है. यदि सेवा तैनात करने के बाद, सभी अनुरोध एक ही बैरल में साझा किए गए हैं, तो सभी उपयोगकर्ता एक ही बैरल में साझा किए गए हैं। इस समय वास्तविक ग्राहक पता एक ही बैरल में से पढ़ा जाना चाहिए, लेकिन किसी भी प्रकार के अनुरोध के शीर्षक पर भरोसा नहीं करना चाहिए, क्योंकि ग्राहक किसी भी तरह से उस मूल्य को गलत बना सकता है।

में सीखना [AI 网关](../../19-ai-gateways/)时,网关会按租户施施加限流;演示服务也需要小规模的同类控制.                                                                                                                                                                                                                                                  

दिन भी इनपुट की तरह सावधानी से व्यवहार करना चाहिए।`http.server`इस प्रदर्शन ने डिफ़ॉल्ट डिफ़ॉल्ट डिफ़ॉल्ट डिफ़ॉल्ट डिफ़ॉल्ट डिफ़ॉल्ट डिफ़ॉल्ट डिफ़ॉल्ट डिफ़ॉल्ट डिफ़ॉल्ट डिफ़ॉल्ट डिफ़ॉल्ट डिफ़ॉल्ट डिफ़ॉल्ट डिफ़ॉल्ट डिफ़ॉल्ट डिफ़ॉल्ट डिफ़ॉल्ट डिफ़ॉल्ट डिफ़ॉल्ट डिफ़ॉल्ट डिफ़ॉल्ट डिफ़ॉल्ट डिफ़ॉल्ट डिफ़ॉल्ट डिफ़ॉल्ट डिफ़ॉल्ट डिफ़ॉल्ट डिफ़ॉल्ट डिफ़ॉल्ट डिफ़ॉल्ट डिफ़ॉल्ट डिफ़ॉल्ट डिफ़ॉल्ट डिफ़ॉल्ट डिफ़ॉल्ट डिफ़ॉल्ट डिफ़ॉल्ट डिफ़ॉल्ट डिफ़ॉल्ट डिफ़ॉल्ट डिफ़ॉल्ट डिफ़ॉल्ट डिफ़ॉल्ट डिफ़ॉल्ट डिफ़ॉल्ट डिफ़ॉल्ट डिफ़ॉल्ट डिफ़ॉल्ट डिफ़ॉल्ट डिफ़ॉल्ट डिफ़ॉल्ट डिफ़ॉल्ट डिफ़ॉल्ट डिफ़ॉल्ट डिफ़ॉल्ट डिफ़ॉल्ट डिफ़ॉल्ट डिफ़ॉल्ट डिफ़ॉल्ट डिफ़ॉल्ट डिफ़ॉल्ट डिफ़ॉल्ट डिफ़ॉल्ट डिफ़ॉल्ट डिफ़ॉल्ट डिफ़ॉल्ट डिफ़ॉल्ट डिफ़ॉल्ट डिफ़ॉल्ट डिफ़ॉल्ट डिफ़ॉल्ट डिफ़ॉल्ट डिफ़ॉल्ट डिफ़ॉल्ट डिफ़ॉल्ट डिफ़ॉल्ट डिफ़ॉल्ट डिफ़ॉल्ट डिफ़ॉल्ट डिफ़ॉल्ट डिफ़ॉल्ट डिफ़ॉल्ट डिफ़ॉल्ट डिफ़ॉल्ट डिफ़ॉल्ट डिफ़ॉल्ट डिफ़ॉल्ट डिफ़ॉल्ट डिफ़ॉल्ट डिफ़ॉल्ट डिफ़ॉल्ट डिफ़ॉल्ट डिफ़ॉल्ट डिफ़ॉल्ट डिफ़ॉल्ट डिफ़ॉल्ट डिफ़ॉल्ट डिफ़ॉल्ट डिफ़ॉल्ट डिफ़ॉल्ट डिफ़ॉल्ट डिफ़ॉल्ट डिफ़ॉल्ट डिफ़ॉल्ट डिफ़ॉल्ट डिफ़ॉल्ट डिफ़ॉल्ट डिफ़ॉल्ट डिफ़ॉल्ट डिफ़ॉल्ट डिफ़ॉल्ट डिफ़ॉल्ट डिफ़ॉल्ट डिफ़ॉल्ट डिफ़ॉल्ट डिफ़ॉल्ट डिफ़ॉल्ट डिफ़ॉल्ट डिफ़ॉल्ट डिफ़ॉल्ट डिफ़ॉल्ट डिफ़ॉल्ट डिफ़ॉल्ट डिफ़ॉल्ट डिफ़ॉल्ट डिफ़ॉल

कृपया जानकारी को साफ़ से बताएं।

### 演示何时演变为正式产品

演示面向熟人、在短会话中运行于单进程内── निम्नलिखित संकेतों के उद्भव पर, प्रदर्शन उत्पाद बन गया है:

- टीम के बाहर के लोग हर हफ्ते इसका इस्तेमाल करते हैं।
- किसी ने पूछना शुरू किया कि क्या यह सेवाएं उपलब्ध हैं?
- उपयोगकर्ता खाता पंजीकरण करना चाहता है, परिणाम सहेजें या इतिहास देखें।
- प्रति सप्ताह के मॉडल अनुसूचित व्यय को बजट में स्वतंत्र अनुच्छेद में बदल दिया गया है।
- 输入开始包含受合同或法律约束的数据──

| 属性 | 演示（Demo） | 产品（Product） |
|----------|------|---------|
| 用户群 | 熟人、短时试用 | 陌生用户、日常使用 |
| 状态存储 | 无 | 账号体系、历史记录、结果持久化 |
| 可用性 | 尽力而为、单进程 | 书面 SLA 目标、多副本、值班负责人 |
| 成本控制 | 单个每日用量上限 | 按用户配额与计费体系 |
| 可观测性 | 每请求一条日志 | 链路追踪、指标监控与告警 |

इन संकेतों को देखते हुए, हमें प्रदर्शन को उत्पादन स्तर पर स्थानांतरित करना चाहिए LLM  अनुप्रयोग  अनुभाग  निर्माण उत्पादन तकनीक  ऊपर  जहां वास्तविक पहचान प्रमाण पत्र  भंडारण मॉडल गिरावट  लिंक ट्रैकिंग और उपयोगकर्ता लागत अनुक्रमण 

```figure
demo-token-bucket
```

## 动手实现

核心代码 एकांत फ़ाइल पर केंद्रित `code/main.py`मध्य, किसी भी मानक पुस्तकालय के बाहर के तृतीय पक्ष के पैकेज पर निर्भर नहीं करते हैं।

```bash
python3 code/main.py
npx tsx code/main.ts
```

स्व-परीक्षण एक बार में प्रवेश परीक्षक, एक बार में एक बार में एक पूर्ण स्थानीय HTTP 往返: यह एक खाली पोर्ट पर सेवा शुरू करता है, तीन अनुरोध भेजता है, सेवा बंद करता है और वापस आता है। केवल जब आपको ब्राउज़र के माध्यम से बातचीत करने की आवश्यकता होती है, तो आप स्थायी सेवा को पुनः आरंभ कर सकते हैंः

```bash
python3 code/main.py --serve
npx tsx code/main.ts --serve
```

ब्राउज़र खोलें`http://127.0.0.1:8000` Ctrl+C 即可停止服务

### 第 1 步: मॉडल调用

यहाँ मॉडल एक खेल कीट कीवर्ड कैलकुलेटर हैः यह पाठ को सही, नकारात्मक या मध्यम के लिए चिह्नित करेगा, और प्रत्येक टोकन का उत्पादन करेगा।

```python
def classify(text):
    words = WORD_RE.findall(text.lower())
    positive = sum(1 for word in words if word in POSITIVE)
    negative = sum(1 for word in words if word in NEGATIVE)
    score = (positive - negative) / max(1, positive + negative)
    if score > 0:
        label = "positive"
    elif score < 0:
        label = "negative"
    else:
        label = "neutral"
    return {"label": label, "score": round(score, 3), "positive_cues": positive,
            "negative_cues": negative, "words": len(words)}


def generate(text):
    result = classify(text)
    reply = (
        f"Label: {result['label']}. Positive cues: {result['positive_cues']}. "
        f"Negative cues: {result['negative_cues']}. Words read: {result['words']}."
    )
    parts = reply.split(" ")
    yield parts[0]
    for part in parts[1:]:
        yield " " + part
```

接入真实模型时只需换换 `generate`, शेष भाग एक अनुमानित गति नहीं है। फ़ंक्शन के अंदर दूरस्थ एपीआई या स्थानीय मॉडल का उपयोग करें, इंटरफ़ेस हस्ताक्षर को बनाए रखें।

### द्वितीय चरण: परीक्षा एवं त्रुटि प्रतिक्रिया

उपयोग एक ही असामान्य वर्ग सभी त्रुटियों को संभाल, आंतरिक रूप से HTTP  स्टेट कोड 稳定错误码 消息正文 操作提示及可选响应头

```python
class DemoError(Exception):
    def __init__(self, status, code, message, hint, headers=None):
        super().__init__(message)
        self.status = status
        self.code = code
        self.message = message
        self.hint = hint
        self.headers = dict(headers or {})


def validate_text(payload, max_chars=MAX_CHARS):
    if "text" not in payload:
        raise DemoError(422, "missing_text", 'The field "text" is missing.', 'Add a "text" field with your input.')
    text = payload["text"]
    if not isinstance(text, str):
        raise DemoError(422, "text_not_string", 'The field "text" is not a string.', "Send the input as a string.")
    text = text.strip()
    if not text:
        raise DemoError(422, "empty_text", "The text is empty.", "Type a sentence or pick an example.")
    if len(text) > max_chars:
        raise DemoError(422, "text_too_long", f"The text has {len(text)} characters. The limit is {max_chars}.",
                        f"Shorten the text to {max_chars} characters or fewer.")
    if CONTROL_RE.search(text):
        raise DemoError(422, "control_characters", "The text contains control characters.",
                        "Remove the hidden characters, then send the text again.")
    return text
```

校验器 पहले首尾空白字符 को हटा देता है, इसलिए केवल空空的输入将被判定为空文本,并提示用户填写内容──`check_body_size``parse_json_body` 411、413、415 和 400  त्रुटि को उसी प्रकार से संसाधित करना;`error_body`则把任意 `DemoError`转换为核心概念一节约定的 JSON 形式──

### 第 3 步:令牌桶

```python
class TokenBucket:
    def __init__(self, capacity, refill_per_second, now):
        if capacity < 1:
            raise ValueError("capacity must be at least 1")
        if refill_per_second <= 0:
            raise ValueError("refill_per_second must be positive")
        self.capacity = float(capacity)
        self.refill_per_second = float(refill_per_second)
        self.tokens = float(capacity)
        self.updated = now

    def take(self, now, cost=1.0):
        elapsed = max(0.0, now - self.updated)
        self.tokens = min(self.capacity, self.tokens + elapsed * self.refill_per_second)
        self.updated = now
        if self.tokens >= cost:
            self.tokens -= cost
            return 0.0
        return (cost - self.tokens) / self.refill_per_second
```

`take` अनुमति अनुरोध पर 0.0 लौटाएं, अन्यथा बैरल के अंदर से  पर्याप्त आदेश कार्ड की आवश्यकता से सेकंड संख्या वापस करें; सेवा टर्मिनल इस मूल्य को ऊपर ले जाने के बाद लिखेंगे `Retry-After`响应头――

`RateLimiter`उपयोग `OrderedDict`प्रत्येक ग्राहक के लिए एक आदेश का रखरखाव, और एक लॉक संरक्षण लिपि का उपयोग, क्योंकि `ThreadingHTTPServer`प्रत्येक अनुरोध को स्वतंत्र रूप से संसाधित किया जाएगा।`max_clients`时,限流器淘汰最长未发送请求的客户端条目被淘汰的客户端下次访问时将重新获得满桶令牌──请将`max_clients`设为高于预期活跃客户端数值──

限流器接收一个 `clock`参数,测试代码会传入 `FakeClock`, तो बिना वास्तव में प्रतीक्षा करने के लिए समय को जल्दी से 10 सेकंड में कर सकते हैं।`UsageCap`यह 86,400 सेकंड के निश्चित समय खिड़की गणना के अनुसार है, और गणना नीचे खिड़की खोलने से दूरी पर वापस लौटने की अधिकतम सीमा तक पहुँचने पर शेष सेकंडों की संख्या है।

### 第4 步:流式输出

```python
def sse_event(event, data):
    payload = json.dumps(data, separators=(",", ":"), ensure_ascii=False)
    return f"event: {event}\ndata: {payload}\n\n".encode("utf-8")


def stream_events(text, generate_fn=generate, delay=0.0, sleep=time.sleep):
    count = 0
    try:
        for token in generate_fn(text):
            yield sse_event("token", {"index": count, "text": token})
            count += 1
            if delay:
                sleep(delay)
    except Exception:
        yield sse_event("error", MODEL_ERROR)
        return
    result = classify(text)
    yield sse_event("done", {"label": result["label"], "score": result["score"], "tokens": count})
```

`json.dumps`                                                                                                                                                                                                                                                              `\n` दो अक्षर, इसलिए प्रत्येक घटना केवल एक पंक्ति `data:`, 杂原始变行符破坏事件形式──

生成器内部捕获模型异常并发送 `error`事件, क्योंकि सेवा के पहले ही HTTP  स्टेटस लाइन जारी कर दिया गया है।`delay``sleep`参数 का उपयोग ब्राउज़र प्रदर्शन में धीमी गति से आउटपुट लय में किया जाता है, जबकि एक एकल परीक्षण को बहुत तेजी से चलाने में मदद करता है।

### 第5 步: अनुरोध प्रसंस्करण

`DemoHandler`继承自`BaseHTTPRequestHandler`, जिसमें से POST 处理逻辑 कड़ाई से पूर्व में वर्णित के अनुसार के लिए बिक्री क्रम में निष्पादन जांचः

```python
def do_POST(self):
    app = self.server.app
    request_id = uuid.uuid4().hex[:12]
    client_id = self.client_address[0]
    started = time.perf_counter()
    route = self.path if self.path in self.routes else "other"
    status, code, chars = 200, None, 0
    try:
        declared = self.headers.get("Content-Length")
        try:
            if route == "other":
                raise DemoError(404, "not_found", "This endpoint does not exist.",
                                "Send requests to /api/predict or /api/stream.")
            size = check_body_size(declared, app.config.max_body_bytes)
        except DemoError:
            self.drain(int(declared) if declared and declared.isdigit() else 0)
            raise
        try:
            body = self.rfile.read(size)
        except TimeoutError:
            self.close_connection = True
            raise DemoError(408, "request_timeout", "The request body did not arrive in time.",
                            "Send the request again with the full body.") from None
        app.admit(client_id, self.headers.get("Authorization"))
        text = app.read_text(self.headers.get("Content-Type"), body)
        chars = len(text)
        app.charge()
        if route == "/api/predict":
            self.send_json(200, predict(text), request_id)
        else:
            code = self.send_stream(text, request_id)
    except DemoError as err:
        status, code = err.status, err.code
        self.send_error_json(err, request_id)
    except TimeoutError:
        status, code = 408, "request_timeout"
        self.close_connection = True
    except Exception:
        status, code = 500, "internal_error"
        self.send_error_json(DemoError(500, "internal_error", "The server failed on this request.",
                                       "Try again. Quote the request id if you report the problem."), request_id)
    finally:
        latency_ms = (time.perf_counter() - started) * 1000
        app.log.record(request_id, route, client_id, status, chars, latency_ms, code)
```

`admit`负责校验访问令牌与令牌桶;`charge` प्रति दिन अधिकतम सीमा की जांच करने और अंतिम रूप से निष्पादन करने के लिए जिम्मेदार, सुनिश्चित करें कि केवल वैध अनुरोध ही राशि का उपभोग करेगा`finally`块中写入一条日志记录──日志只有记录 `route`और गैर-मूल मार्ग, क्योंकि मार्ग में उपयोगी उपयोगकर्ता पाठ के साथ प्रश्न पत्र शामिल हो सकते हैं।

चार महत्वपूर्ण विवरण हैं जो आसानी से भूल जाते हैंः

- प्रसंस्करण वर्ग पर सेट करें`timeout = 10`: जब ग्राहक मध्य मार्ग में डेटा भेजना बंद कर देता है, तो कनेक्शन बंद कर देता है, अन्यथा 100 字节 का कथन करता है, लेकिन केवल 10 字节 का ग्राहक एक सेवा लाइन पर स्थायी रूप से कब्जा कर लेता है। प्रसंस्करणकर्ता अनुरोध आईडी के साथ वापस आ जाएगा 408 JSON  त्रुटि और कनेक्शन बंद; प्रवाह शुरू होने के बाद यदि ओवरटाइम होता है, क्योंकि स्थिति लाइन जारी की गई है, तो केवल सीधे कनेक्शन बंद करने की आवश्यकता होती है।
- 覆写 `log_message`且不输出任何内容: 删除标准库自带的包含客户端 IP 和请求行的默认日志行──
- `drain`RFC 1122  ने कहा कि जब होस्टिंग डिवाइस में सेटअप में अभी तक अनपढ़ डेटा होता है तो सीधे कनेक्शन बंद हो जाता है, टीसीपी आरएसटी भेजता है, जिससे ग्राहक को 413 तक त्रुटि प्रतिक्रिया नहीं मिल सकती है।
- `send_stream` पकड़े `BrokenPipeError`और बंद जनरेटरः जब उपयोगकर्ता ब्राउज़र टैग पृष्ठ बंद करता है, तो मॉडल तुरंत उत्पन्न करना बंद कर देता है, और अतिरिक्त बिक्री नहीं होती है।

`BaseHTTPRequestHandler`默认使用HTTP/1.0, इसलिए सेवा端关闭连接即标志着流式响应体结束; समर्थन HTTP/1.1 के सर्वर则将改用分块传输编码(分块转码编码) समान प्रभाव प्राप्त करने हेतु

### 第 6 步:前端页面

`render_page`返回单个包含内联样式和内联脚本的HTML文档,不加载任何外部脚本、字体或图片──页面脚本如下方式读取事件流:

```javascript
const reader = response.body.getReader();
const decoder = new TextDecoder();
let buffer = "";
while (true) {
  const chunk = await reader.read();
  if (chunk.done) { break; }
  buffer += decoder.decode(chunk.value, { stream: true });
  let cut = buffer.indexOf("\n\n");
  while (cut >= 0) {
    const frame = parseFrame(buffer.slice(0, cut));
    buffer = buffer.slice(cut + 2);
    cut = buffer.indexOf("\n\n");
    if (frame.event === "token") { output.textContent += frame.data.text; }
  }
}
```

网络分片                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                          `buffer`मध्य, जब तक कि विभाजन के बाद फिर से हल नहीं होता।

页面使用 `textContent`और `innerHTML`写入模型输出──模型输出属于不可信文本:假设页面把它当作HTML插入,而回复中恰好带带 `onerror`属性元素, इस गुण को उपयोगकर्ता ब्राउज़र में निष्पादित किया जा सकता है

 सेवा端 भी होगा भेज `Content-Security-Policy`响应头,设为 `default-src 'none'`, केवल SHA-256 哈希放行 इस खंड के अंदर से लिपि और इस खंड के अंदर से लिपि के अनुसार।

```python
def csp_hash(source):
    digest = hashlib.sha256(source.encode("utf-8")).digest()
    return "'sha256-" + base64.b64encode(digest).decode("ascii") + "'"
```

### 第7 步:运行并尝试击穿它

पहले सेवा शुरू करें, फिर दूसरे टर्मिनल में उपयोग करें।`curl`सेवा के लिए सात बार अनुरोध भेजा गया।

```bash
for i in 1 2 3 4 5 6 7; do
  curl -s -o /dev/null -w '%{http_code} ' -X POST http://127.0.0.1:8000/api/predict \
    -H 'Content-Type: application/json' -d '{"text": "ok"}'
done
```

```text
200 200 200 200 200 429 429
```

प्रतीक्षा10 सेकंड आदेश वापस आ जाने के बाद, भेज एक रिक्त लेखः

```bash
curl -s -X POST http://127.0.0.1:8000/api/predict \
  -H 'Content-Type: application/json' -d '{"text": ""}'
```

```json
{"error": {"code": "empty_text", "message": "The text is empty.", "hint": "Type a sentence or pick an example.", "request_id": "e3e3599feaea"}}
```

उपयोग करना बंद करें`curl -N`实时观察事件流:

```bash
curl -N -X POST http://127.0.0.1:8000/api/stream \
  -H 'Content-Type: application/json' -d '{"text": "The screen is bright."}'
```

यदि आवश्यक हो तो प्रवेश आदेश प्राप्त करें, प्रारंभ सेवा से पहले सेट करें।`DEMO_ACCESS_TOKEN`, पृष्ठ स्वचालित रूप से प्रति应 के आदेश का रंग डालेगा

```bash
export DEMO_ACCESS_TOKEN="$(python3 -c 'import secrets; print(secrets.token_urlsafe(24))')"
echo "$DEMO_ACCESS_TOKEN"
python3 code/main.py --serve
npx tsx code/main.ts --serve
```

运行单元测试:

```bash
python3 -m unittest discover -s code/tests -v
```

HTTP 测会在端口 0 上启动服务, ऑपरेटिंग सिस्टम द्वारा स्वचालित रूप से रिक्त  पोर्ट वितरित;`tearDown`会停止服务并确认其工作线程已退出──

## 实际应用

वहाँ दो पायथन  फ्रेमवर्क हैं जिनसे कम कोड के साथ एक ही प्रदर्शन बनाया जा सकता हैः ग्रेडियो और स्ट्रीमलाइट।`main.py`导入契约, अतः इनपुट परीक्षक एवं मॉडल फ़ंक्शन पूरी तरह से संगत हैं;运行 `main.py`या एक परीक्षण इन दोनों ढांचे को स्थापित करने की आवश्यकता नहीं है।

### 周围单个函数拼装组件

ग्रेडियो  एक पायथन  फ़ंक्शन के आसपास निर्माण वेब  फ़ेसबुकः इनपुट और आउटपुट घटक विवरण समझौते के माध्यम से, पुनः जनरेटर फ़ंक्शन का उपयोग करके चरणबद्ध रूप से आउटपुट भाग परिणामों में से एक है।

```python
import os

import gradio as gr

from main import EXAMPLES, MAX_CHARS, DemoError, classify, generate, validate_text


def label_text(text):
    try:
        clean = validate_text({"text": text})
    except DemoError as err:
        raise gr.Error(f"{err.message} {err.hint}")
    label = classify(clean)["label"]
    reply = ""
    for token in generate(clean):
        reply += token
        yield reply, label


demo = gr.Interface(
    fn=label_text,
    inputs=gr.Textbox(label="Text to label", lines=5, max_length=MAX_CHARS),
    outputs=[gr.Textbox(label="Reply"), gr.Textbox(label="Label")],
    examples=list(EXAMPLES),
    flagging_mode="never",
)

if __name__ == "__main__":
    demo.queue(max_size=20).launch(auth=("demo", os.environ["DEMO_PASSWORD"]))
```

हर बार`yield`शहर में संपूर्ण वर्तमान के आउटपुट मूल्य को प्रतिस्थापित करता है, इसलिए कार्य को प्रत्येक चरण में वर्तमान संचित के पूर्ण पुनः प्राप्ति तक उत्पन्न होना चाहिए।

सार्वजनिक साझा करना `flagging_mode`◊默认模式会显示一个标记(旗) ,用户点击后 Gradio 会把输入和输出写入服务端磁盘上的 CSV 文件;设为 `"never"`即可移除该按──

`queue(max_size=20)`लाइन प्रतीक्षा अनुरोधों की संख्या को सीमित करने के लिए उपयोग किया जाता है। डिफ़ॉल्ट और अपलोड अपलोड की सीमा प्रत्येक घटना के साथ एक बार कॉल चलती है, जिसका अर्थ है कि धीमी मॉडल एक उपयोगकर्ता को केवल एक बार सेवा कर सकती है। इसके अलावा, ग्राडियो शुरू होने पर एपीआई के अंत बिंदुओं को भी स्वचालित रूप से उजागर किया जाता है, स्क्रिप्ट सीधे वेब पेज को पार कर सकती है, इसलिए आपके सीमा प्रवाह तंत्र को भी इन अंत बिंदुओं को कवर करना होगा।

### प्रत्येक प्रविष्टि में एक पूरा पृष्ठ पुनः चलाने के लिए स्क्रिप्ट होगा

प्रत्येक बार जब उपयोगकर्ता किसी भी नियंत्रण को बदलता है, तो स्ट्रीमलिट एक बार फिर से पूरे स्क्रिप्ट को समाप्त करने के लिए शुरू होता है; एक एकल रूप का उपयोग करके, कई नियंत्रणों के मूल्य को एक साथ रखा जा सकता है, जैसे उपयोगकर्ता क्लिक करें प्रस्तुत करें, फिर से पूरा करें।

```python
import streamlit as st

from main import EXAMPLES, MAX_CHARS, DemoError, classify, generate, validate_text

st.title("Toy sentiment demo")
st.caption("Do not paste private data.")

example = st.selectbox("Start from an example", ["", *EXAMPLES])
with st.form("demo"):
    text = st.text_area("Text to label", value=example, max_chars=MAX_CHARS)
    submitted = st.form_submit_button("Run model")

if submitted:
    try:
        clean = validate_text({"text": text})
    except DemoError as err:
        st.error(f"{err.message} {err.hint}")
    else:
        st.write_stream(generate(clean))
        st.write(f"Label: {classify(clean)['label']}")
```

`st.write_stream`आप सीधे जनरेटर को प्राप्त कर सकते हैं और प्रत्येक टुकड़े को वास्तविक समय में लिख सकते हैं।`@st.cache_resource` क्योंकि प्रत्येक प्रस्तुत करने पर एक बार फिर से एक स्क्रिप्ट चलाने के लिए, यह सजावट यंत्र सुनिश्चित कर सकता है कि सभी बैठकें एक ही मॉडल उदाहरण साझा करें

### विभिन्न योजनाओं के प्रति स्वीकृत व्यवहार

| 需求 | 标准库（本课实现） | Gradio | Streamlit |
|------|--------------------------------|--------|-----------|
| 表单、示例与结果区 | 自行编写 HTML | `Interface` 根据组件与 `examples` 自动生成 | 通过 `st.text_area`、`st.selectbox` 等控件组合 |
| 输入长度上限 | 页面 `maxlength` 与服务端校验 | `Textbox` 的 `max_length` | `st.text_area` 的 `max_chars` |
| 分段流式输出 | 手写 SSE 与流式读取器 | 生成器函数，每次 `yield` 替换输出 | 将块生成器传给 `st.write_stream` |
| 进度展示 | 手写计时器 | 由 `show_progress` 控制输出区进度条 | `st.write_stream` 随块到达即时显示 |
| 面向用户的错误 | 包含 `code`、`message`、`hint`、`request_id` 的 JSON | `raise gr.Error(...)` 展示错误提示 | `st.error(...)` 展示错误提示 |
| 并发模型 | 每请求一个线程，无上限 | 请求队列，默认每事件并发 1 | 每个会话每次交互重跑一次脚本 |
| 公开分享链接 | 自行部署服务端与域名 | `launch(share=True)` 生成一周过期的链接 | 自行部署应用到服务器 |
| 登录鉴权 | Bearer 访问令牌校验 | `launch(auth=...)` 用户名密码认证 | `st.login()` 接入 OpenID Connect 提供商 |
| 限流与费用上限 | 令牌桶与每日用量上限 | 自行编写，从请求中提取客户端地址 | 自行编写 |
| 框架落盘的输入 | 日志只记输入长度 | 标记样本写入 CSV（除非设置 `flagging_mode="never"`） | 由你的代码决定 |

框架省力 सबसे अधिक पृष्ठ स्तर हैः表单, उदाहरण, प्रगति प्रदर्शन और प्रवाहात्मक प्रस्तुति; जबकि सार्वजनिक लिंक के जोखिम से निपटने में, framework आपकी सहायता करने के लिए नीचे का हिस्सा बहुत कम है।

## 交付物

本课交付 `outputs/skill-demo-interface-checklist.md` मॉडल के प्रदर्शन का विवरण या कोड उसे सौंपें, यह अनुबंध                                                                                                                                                                                                                                                       

## अभ्यास

1. `BUCKET_CAPACITY`设为2 、把 `REFILL_PER_SECOND`设为 1,先预测七连发请求循环的输出状态码,再实际运行并核对──
2.                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                              `language`字段, केवल स्वीकार `"en"`;传入其他任何值时返回带操作提示的 422 错误,并补充两个单元测试――
3. 找一句玩具模型会误判的句子(उदाहरण के लिए "स्क्रीन अच्छी नहीं है."), इसे चौथे उदाहरण में जोड़ें, और पृष्ठ पर एक विवरण जोड़ें इस मॉडल की सीमाओं को समझाएं。
4. इस शो में भाग लेने के लिए, नए`trust_proxy`选项, make it only from the agent address信任并读取 `X-Forwarded-For`;编写测试证明客户端无法自行伪造流程键──
5. `generate`流式模型 एपीआई 调用, मूल विद्यमान क्वेरी परीक्षक 限流上限与事件形式, पृष्ठ पक्ष पर परीक्षण के लिए 首字时间 (TTFT) के साथ सेवा端日志 में देरी के लिए 调用

## 关键术语

| 术语 | 常见说法 | 实际含义 |
|------|-----------------|------------------------|
| 演示契约（Demo contract） | “前端界面” | 输入限制、模型调用以及包含错误在内的完整输出格式约定 |
| 令牌桶（Token bucket） | “限流器” | 按固定速率补充、上限为容量的按客户端计数器，每次请求消耗 1 个令牌 |
| Retry-After | “稍后再试” | 响应头，告知客户端多少秒后（或具体日期之后）可以重新发起请求 |
| 服务端推送事件（SSE） | “流式输出” | `text/event-stream` 格式响应，由 `event:` 与 data: 行及事件后的空行组成 |
| 首字时间（TTFT） | “响应延迟” | 从发起请求到用户屏幕上出现第一个 token 所经过的时间 |
| 用量上限（Usage cap） | “预算限制” | 针对全部客户端在单个时间窗口内模型调用总次数的硬性上限 |
| 带密钥哈希（Keyed hash） | “匿名 ID” | 使用秘密盐值对客户端地址计算的 HMAC；它只是假名，拿到盐值的人仍可验证已知地址 |
| 内容安全策略（CSP） | “CSP 头” | 告诉浏览器页面允许加载或执行哪些脚本、样式与连接的响应头 |

## 延伸阅读

- [Python `http.server` documentation](https://docs.python.org/3/library/http.server.html): मानक库 सर्वर类、HTTP/1.0 默认行为、默认日志行以及不适用于生产环境 के आधिकारिक चेतावनी
- [WHATWG HTML Standard, server-sent events](https://html.spec.whatwg.org/multipage/server-sent-events.html)घटनाक्रम के लिए विनियमन`EventSource`接口定义──
- [MDN, Using server-sent events](https://developer.mozilla.org/en-US/docs/Web/API/Server-sent_events/Using_server-sent_events): घटनाक्रम प्रारूप उदाहरण तथा ब्राउज़र端 एपीआई उपयोग विधि
- [MDN, Using readable streams](https://developer.mozilla.org/en-US/docs/Web/API/Streams_API/Using_readable_streams): कैसे एक एक से दूसरे से सीखें `fetch()`                                                                                                                                                                                                                                                              
- [MDN, Using the Fetch API](https://developer.mozilla.org/en-US/docs/Web/API/Fetch_API/Using_Fetch): भेजने JSON अनुरोधों के साथ HTTP 响应
- [MDN, 429 Too Many Requests](https://developer.mozilla.org/en-US/docs/Web/HTTP/Reference/Status/429)[MDN, Retry-After](https://developer.mozilla.org/en-US/docs/Web/HTTP/Reference/Headers/Retry-After):सीमित प्रवाह राज्य कोड तथा उसके अनुरूप
- [MDN, Content Security Policy](https://developer.mozilla.org/en-US/docs/Web/HTTP/Guides/CSP):内联脚本哈希与 `default-src`निर्देश विवरण
- [RFC 6585](https://www.rfc-editor.org/rfc/rfc6585.html): विस्तार HTTP 状态码规范(包含 429) 👇
- [RFC 9110](https://www.rfc-editor.org/rfc/rfc9110.html):HTTP 语义标准(包含 413、415 与 422)
- [RFC 9457](https://www.rfc-editor.org/rfc/rfc9457.html):प्रश्न विवरण,HTTP एपीआई का मानक JSON 错误格式──
- [RFC 1122](https://www.rfc-editor.org/rfc/rfc1122.html): मुख्य机通信需求, जिसमें अपठित डेटा के समय कनेक्शन बंद करने के संबंध में TCP RST के प्रावधान शामिल हैं
- [Gradio, Sharing your app](https://gradio.app/guides/sharing-your-app): साझा करें लिंक, पहचान, एपीआई पृष्ठ और सीमित प्रवाह नियंत्रण
- [Gradio, Streaming outputs](https://gradio.app/guides/streaming-outputs): उपयोग जनरेटर फ़ंक्शन实现流式部分输出──
- [Gradio, Interface](https://gradio.app/docs/gradio/interface):`examples``flagging_mode``concurrency_limit`参数说明。
- [Gradio, Using flagging](https://gradio.app/guides/using-flagging):标记样本磁盘上存储位置
- [Streamlit, Basic concepts](https://docs.streamlit.io/get-started/fundamentals/main-concepts):脚本重跑(ररन) डाटा流模型──
- [Streamlit, st.write_stream](https://docs.streamlit.io/develop/api-reference/write-magic/st.write_stream)[Streamlit, Caching](https://docs.streamlit.io/develop/concepts/architecture/caching): प्रवाहात्मक आउटपुट और मॉडल को केवल एक बार लोड करने का कैशिंग तंत्र
- [Streamlit, st.login](https://docs.streamlit.io/develop/api-reference/user/st.login): संपर्क OpenID Connect  प्रदाता का प्रवेश प्रमाण पत्र
