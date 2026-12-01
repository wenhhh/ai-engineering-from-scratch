# उपयोग लोरा के साथ QLoRA 微调(फाइन-ट्यूनिंग लोरा और QLoRA के साथ)

> 7 बी मॉडल के लिए पूर्ण मात्रा में सूक्ष्म समायोजन करने के लिए 56GB की आवश्यकता होती है 显存――आप इतने में सूक्ष्म भंडारण नहीं करते हैं, अधिकांश कंपनियों में भी नहीं है ⋅ लोरा केवल 1% के पैरामीटर से कम का प्रशिक्षण देता है, 6GB 显存 में एक मॉडल के साथ सूक्ष्म समायोजन कर सकता है ⋅ यह समझौता नहीं हैः अधिकांश कार्यों में, इसकी गुणवत्ता पूर्ण मात्रा के साथ सूक्ष्म समायोजन के बराबर है ⋅ पूरी ओपन सोर्स सूक्ष्म समायोजन प्रणाली इस तकनीक पर निर्भर करती है ⋅

**Type:** Build
**Languages:** Python
**Prerequisites:** 阶段 10，第 06 课（指令微调 / SFT）
**Time:** 约 75 分钟
**相关内容（Related）：**阶段 10 से शून्य से SFT/DPO 循环 को प्राप्त करने हेतु।

## 学习目标 (शिक्षा उद्देश्य)

- ️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️
- 计算 LoRA 相比全量微调节省的参数:维度为 $d_{\text{model}}$、秩为 $r$时, प्रशिक्षण $2 \cdot r \cdot d$个参数, बजाय $d^2$个──
- प्रयोग QLoRA(4 位量化基座 + LoRA 适配器) लघु调模型,使其能装入消费级 GPU 显存──
- लोरा को तैनात करने के लिए मूलभूत मॉडल को पुनः संयोजित करने के लिए, और बिना एडाप्टर के समय अनुमानित गति की तुलना करने के लिए।

## 问题(प्रश्न)

आपके पास एक आधारभूत मॉडल है Llama 3 8B, आशा है कि यह कंपनी के गाने के साथ काम करेगा।

कुल मात्रा में प्रत्येक पैरामीटर में परिवर्तन किया गया है। कुल मात्रा में परिवर्तन किया गया है। कुल मात्रा में परिवर्तन किया गया है। कुल मात्रा में परिवर्तन किया गया है। कुल मात्रा में परिवर्तन किया गया है। कुल मात्रा में परिवर्तन किया गया है। कुल मात्रा में परिवर्तन किया गया है। कुल मात्रा में परिवर्तन किया गया है। कुल मात्रा में परिवर्तन किया गया है। कुल मात्रा में परिवर्तन किया गया है। कुल मात्रा में परिवर्तन किया गया है। कुल मात्रा में परिवर्तन किया गया है। कुल मात्रा में परिवर्तन किया गया है। कुल मात्रा में परिवर्तन किया गया है। कुल मात्रा में परिवर्तन किया गया है। कुल मात्रा में परिवर्तन किया गया है। कुल मात्रा में परिवर्तन किया गया है। कुल मात्रा में परिवर्तन किया गया है। कुल मात्रा में परिवर्तन किया गया है। कुल मात्रा में परिवर्तन किया गया है। कुल मात्रा में परिवर्तन किया गया है। कुल मात्रा में परिवर्तन किया गया है। कुल मात्रा में परिवर्तन किया गया है। कुल मात्रा में परिवर्तन किया गया है। कुल मात्रा में परिवर्तन किया गया है। कुल मात्रा में परिवर्तन किया गया है। कुल मात्रा में परिवर्तन किया गया है। कुल मात्रा में परिवर्तन किया गया है। कुल मात्रा में परिवर्तन किया गया है। कुल मात्रा में परिवर्तन किया गया है। कुल मात्रा में परिवर्तन किया गया है। कुल मात्रा में परिवर्तन किया गया है। कुल मात्रा में परिवर्तन किया गया है। कुल मात्रा में सक्रियण किया गया है। कुल मात्रा में सक्रियण किया गया है। कुल मात्रा में वृद्धिः कुल मात्रा में वृद्धिः कुल मात्रा में वृद्धिः 8B मॉडल के लगभग 56GB के लिए 56GB के लिए 56GB के लिए आवश्यक है।

एक चक्कर में एक हजार 80GB के एक चक्कर में एक चक्कर में एक चक्कर में एक चक्कर में एक चक्कर में एक चक्कर में एक चक्कर में एक चक्कर में एक चक्कर में एक चक्कर में एक चक्कर में एक चक्कर में एक चक्कर में एक चक्कर में एक चक्कर में एक चक्कर में एक चक्कर में एक चक्कर में एक चक्कर में एक चक्कर में एक चक्कर में एक चक्कर में एक चक्कर में एक चक्कर में एक चक्कर में एक चक्कर में एक चक्कर में एक चक्कर में एक चक्कर में एक चक्कर में एक चक्कर में एक चक्कर में एक चक्कर में एक चक्कर में एक चक्कर में एक चक्कर में एक चक्कर में एक चक्कर में एक चक्कर में एक चक्कर में एक चक्कर में एक चक्कर में एक चक्कर में एक चक्कर में एक चक्कर में एक चक्कर में एक चक्कर में एक चक्कर में एक चक्कर में एक चक्कर में एक चक्कर में एक चक्कर में एक चक्कर में एक चक्कर में एक चक्कर में एक चक्कर में एक चक्कर में एक चक्कर में एक चक्कर में एक चक्कर में एक चक्कर में एक चक्कर में एक चक्कर में एक चक्कर में एक चक्कर में एक चक्कर में एक चक्कर में एक चक्कर में एक चक्कर में एक चक्कर में एक चक्कर में एक चक्कर में एक चक्कर में एक चक्कर में एक चक्कर में एक चक्कर में एक$3-4。在 50,000 个样本上训练 3 个轮次（epoch）需要 6-10 小时，每次实验花费 $30-40:- 10 बार प्रयोग करने के लिए, कुछ भी तैनात नहीं किया गया है, $400 खर्च किया गया है।

扩展到Llama 3 70B 后,数字更惊人: केवल权重占据140GB──你需要一个集群,每次实验花费超过100美元──

इसके अलावा, एक और गहरी समस्या है। कुल मात्रा में लघु संशोधन मॉडल के स्वामित्व का भार; यदि ग्राहक सहायता डेटा लघु संशोधन का उपयोग किया जाता है, तो मॉडल की सामान्य क्षमता घट सकती है। इसे आपदाजनक भूलना कहा जाता है।

आपको एक प्रशिक्षण पैरामीटर की आवश्यकता है कम, कम मेमोरी का उपयोग, और मॉडल को नष्ट नहीं करेगा पहले से ही ज्ञान विधि।

## 概念(कन्सेप्ट)

### लोरा: निम्न क्रमबद्ध अनुकूलन)

Microsoft के एडवर्ड हू और उनके सहयोगियों ने LoRA को जून 2021 में प्रकाशित किया।

गणित का प्रदर्शन निम्नानुसार हैः

```math
y = Wx
```

उनमें से $W$$d_{\text{out}} \times d_{\text{in}}$矩阵── 4096x4096 के ध्यान परित्याग के लिए, कुल 16,777,216 个参数──

लोरा 结 $W$,并加入一个低排分解:

```math
y = Wx + BAx
```

उनमें से $B$$(d_{\text{out}} \times r)$,$A$$(r \times d_{\text{in}})$◯ ◯ ◯$r$远小于 $d$, आमतौर पर 8 ̊16 या 32 ̊

 के लिए $r=16$ 4096x4096 层:
- मूल तत्व:4096 x 4096 = 16,777,216
- LoRA 参数:(4096 x 16) + (16 x 4096) = 65,536 + 65,536 = 131,072
- 缩减后比例:131,072 / 16,777,216 = 0.78%

केवल 0.78% के गुणों का अभ्यास करके ही 95-100% की गुणवत्ता प्राप्त कर पाएंगे।

```mermaid
graph LR
    X["输入 x"] --> W["冻结的 W (d x d)"]
    X --> A["A (r x d)"]
    A --> B["B (d x r)"]
    W --> Plus["+（合并）"]
    B --> Plus
    Plus --> Y["输出 y"]

    style W fill:#1a1a2e,stroke:#e94560,color:#fff
    style A fill:#0f3460,stroke:#16213e,color:#fff
    style B fill:#0f3460,stroke:#16213e,color:#fff
```

एक प्रयोग高斯随机分布初始化,B初始化为零―― अतः लोरा का मूल योगदान शून्य है, मॉडल मूल व्यवहार से प्रशिक्षण शुरू करता है, धीरे-धीरे अनुकूलन सीखता है――

### 缩放因子:अल्फा(स्केलिंग फैक्टर:अल्फा)

लोरा 引入缩放因子 $\alpha$, नियंत्रण निम्न स्तर पर अद्यतन पर आउटपुट प्रभाव की डिग्रीः

```math
y = Wx + \frac{\alpha}{r} \cdot BAx
```

$\alpha = r$时, संकुचित गुणांक 1x──当 $\alpha = 2r$(常见默认值) में, गुणांक को 2x में संकुचित करना। यह सुपरपरमाउंट बुनियादी सीखने की दर से स्वतंत्र है, लोरा मार्ग की सीखने की दर को नियंत्रित करता है।

实践建议:
- $\alpha = 2 \cdot \text{rank}$है समुदाय常见约定(原论文多数实验使用 $\alpha = \text{rank}$)。
- $\alpha = \text{rank}$提供1x 缩放,保守但稳定──
- अधिक ऊंचा $\alpha$अर्थ प्रत्येक कदम में सुधार और बड़ा हो सकता है, तेजी से प्राप्ति, या यह भी हो सकता है अस्थिरता पैदा कर सकता है।

### 哪些层应用 LoRA(कहां लागू करें LoRA)

ट्रांसफार्मर में कई लाइनर लेयर हैं, जरूरी नहीं कि वे सभी लोरा जोड़ें।

| 目标层（Target Layers） | 可训练参数（7B） | 质量 |
|--------------|----------------------|---------|
| 仅 q_proj | 4.7M | 好 |
| q_proj + v_proj | 9.4M | 更好 |
| q_proj + k_proj + v_proj + o_proj | 18.9M | 注意力层中最好 |
| 所有线性层（注意力 + MLP） | 37.7M | 收益有限，参数翻倍 |

बहुसंख्यक कार्य का सर्वोत्तम संतुलन बिंदु q_proj + v_proj है। यह स्वयं-ध्यान में पूछताछ और मूल्य परिकल्पना, नियंत्रण मॉडल ध्यान क्या है और क्या जानकारी प्राप्त करना है। एमएलपी परत में शामिल होने से कोड उत्पन्न करने जैसे जटिल कार्य में मदद मिलती है, लेकिन घटक संख्या दोगुनी हो जाती है, सरल कार्य पर लाभ में कमी आती है।

### 秩的选择(रैंक चयन)

秩 $r$控制适配的表达能力:

| 秩（Rank） | 每层可训练参数 | 最适合 |
|------|---------------------------|----------|
| 4 | 32,768 | 简单分类、情感分析 |
| 8 | 65,536 | 单领域问答、摘要 |
| 16 | 131,072 | 多领域任务、指令遵循 |
| 32 | 262,144 | 复杂推理、代码生成 |
| 64 | 524,288 | 多数任务收益递减 |
| 128 | 1,048,576 | 很少有充分理由使用 |

हु ् ु ु ु ु ु ु ु ु ु ु ु ु ु ु ु ु ु ु ु ु ु ु ु ु ु ु ु ु ु ु ु ु ु ु ु ु ु ु ु ु ु ु ु ु ु ु ु ु ु ु ु ु ु ु ु ु ु ु ु ु ु ु ु ु ु ु ु ु ु ु ु ु ु ु ु ु ु ु ु ु ु ु ु ु ु ु ु ु ु ु ु ु ु ु ु ु ु ु ु ु ु ु ु ु ु ु ु ु ु ु ु ु ु ु ु ु ु ु ु ु ु$r=4$已能捕获大部分适配──实践中最常选 $r=8$和 $r=16$ से अधिक $r=64$ बहुत कम गुणवत्ता में सुधार, और लोरा के内存 लाभ खोना शुरू हो गया।

### QLoRA:4 位量化 + LoRA(4-बिट क्वांटिज़ेशन + LoRA)

वाशिंगटन विश्वविद्यालय के टिम डेटमर और उनके सहयोगियों ने QLoRA को मई 2023 में प्रकाशित किया। उनका विचार यह है कि मूलभूत मॉडल को 4 बिट्स सटीकता तक मापकर, FP16 के LoRA को पुनः स्थापित किया जाए।

यह काफी बदल गया है स्मृति की मांगः

| 方法 | 权重内存（7B） | 训练内存（7B） | 所需 GPU |
|--------|-------------------|---------------------|-------------|
| 全量微调（fp16） | 14GB | ~56GB | 1x A100 80GB |
| LoRA（fp16 基座） | 14GB | ~18GB | 1x A100 40GB |
| QLoRA（4 位基座） | 3.5GB | ~6GB | 1x RTX 3090 24GB |

QLoRA के पास तीन तकनीकी योगदान हैंः

**NF4（正态浮点 4 位，Normal Float 4-bit）**: विशेष रूप से तंत्रिका नेटवर्क के लिए नए डेटा प्रकारों के लिए डिज़ाइन किया गया है। तंत्रिका नेटवर्क के अधिकारों को उचित वितरण के लिए महत्वपूर्ण माना जाता है। एनएफ 4 16 मात्रात्मक स्तरों को मानक सामान्य वितरण के विभाजन बिंदुओं पर रखेगा, सूचनात्मक दृष्टिकोण से, सामान्य वितरण डेटा के लिए सबसे अच्छा है।

**双重量化（Double quantization）**:आकृतिगत वज़न खुद भी内存 में है। प्रत्येक समूह में 64 个权重需要一个 fp32 缩放因子(4 字节),7B 模型因此额外占用0.4GB──双重量化将这些常数量化为 fp8,把开销降至0.1GB──单项虽然小,累积起来也可观──

**分页优化器（Paged optimizers）**: प्रशिक्षण लंबी क्रम में, अनुकूलक राज्य में (आदम के गति और अनुपात में अंतर) GPU 显存 से अधिक हो सकता है।

### 质量问题 (गुणवत्ता प्रश्न)

 घटित घटक या मात्रात्मक आधारभूत संरचनाओं की गुणवत्ता को नुकसान पहुंचाएगा?多篇论文的结果如下:

| 方法 | MMLU（5 样本） | MT-Bench | HumanEval |
|--------|--------------|----------|-----------|
| 全量微调（Llama 2 7B） | 48.3 | 6.72 | 14.6 |
| LoRA r=16 | 47.9 | 6.68 | 14.0 |
| QLoRA r=16 (NF4) | 47.5 | 6.61 | 13.4 |
| QLoRA r=64 (NF4) | 48.1 | 6.70 | 14.2 |

$r=16$अधिकांश आधारभूत संरचनाओं पर लोरा 1% से भिन्न होता है।$r=16$QLoRA फिर से नुकसान एक सौ से अधिक नहीं है।$r=64$के QLoRA 基本追平全量微调, साथ ही 90%内存占用を減少します

### 实际成本(वास्तविक दुनिया की लागत)

                                                                                                                                                                                                                                                              

| 方法 | GPU | 时间 | 成本 |
|--------|-----|------|------|
| 全量微调 | 2x A100 80GB | 8 小时 | ~$32 |
| LoRA r=16 | 1x A100 40GB | 4 小时 | ~$8 |
| QLoRA r=16 | 1x RTX 4090 24GB | 6 小时 | ~$5 |
| QLoRA r=16（Unsloth） | 1x RTX 4090 24GB | 2.5 小时 | ~$2 |
| QLoRA r=16 | 1x T4 16GB | 12 小时 | ~$4 |

单张消费级 GPU上QLoRA व्यय एक顿午餐比还低―― यह स्पष्ट करता है कि ओपनवेट微调社区 क्यों 2023 में विस्फोट हुआ, यह भी स्पष्ट करता है कि नीचे दिए गए प्रत्येक प्रशिक्षण ढांचे में 2026 में QLoRA प्रदान करने के लिए स्वीकृत किया गया है―

### 2026 साल PEFT 技术(2026 PEFT स्टैक)

| 框架 | 定义 | 选择时机 |
|-----------|-----------|-----------|
| **Hugging Face PEFT** | 标准的 LoRA/QLoRA/DoRA/IA3 库 | 希望直接控制细节，且训练循环已使用 `transformers.Trainer` |
| **TRL** | HF 基于反馈的强化训练器（SFT、DPO、GRPO、PPO、ORPO） | SFT 后还需要 DPO/GRPO；构建于 PEFT 之上 |
| **Unsloth** | 以 Triton 内核重写前向/反向传播 | 希望速度提高 2-5 倍、显存减半且不损失准确率；适用 Llama/Mistral/Qwen 系列 |
| **Axolotl** | PEFT + TRL + DeepSpeed + Unsloth 的 YAML 配置封装 | 需要可复现、受版本控制的训练运行 |
| **LLaMA-Factory** | PEFT + TRL 之上的 GUI/CLI/API | 希望零代码微调；支持 100 多个模型系列 |
| **torchtune** | 原生 PyTorch 配方，无 `transformers` 依赖 | 希望依赖最少，且组织已统一使用 PyTorch |

经验法则:研究或一次性实验 → PEFT──可重复的生产流水线 → 启用 Unsloth 内核的 Axolotl──临时原型 → LLaMA-Factory──

### 合并适配器(मिलन एडाप्टर)

प्रशिक्षण के बाद दो भागों को प्राप्त किया जाएगाः एक छोटे से लोरा एडिटर और एक छोटे से लोरा एडिटर।

1. **保持分离**: पहले आधार मॉडल लोड करें, फिर से एडाप्टर लोड करें।

2. **永久合并**: गणना $W' = W + (\alpha/r) \cdot BA$, परिणाम को नए पूर्ण मॉडल के लिए सहेजें, न तो कोई अनुमान लगाया गया है और न ही किसी एडिटर की आवश्यकता है।

服务多个任务(客服适配器、代码适配器、翻译适配器) जब अलग रहें;部署单一专用模型时合并──

组合多个适配器的高级合并技术:

- **TIES-Merging**(Yadav 等,2023): कट कट幅值小的参数, हल符号冲突, पुनः合并, कम करने के लिए अनुकूलक के बीच गड़बड़ी
- **DARE**(यू 等,2023): संयुक्त संयुक्त रूप से पहले से ही भागों को छोड़ दिया गया है, और फिर से शेष तत्वों को संकुचित किया गया है।
- **任务算术（Task arithmetic）** कोड एडाप्टर गणित एडाप्टर के साथ  कोड एडाप्टर के वजन में प्रत्यक्ष वृद्धि, हमेशा दोनों में से एक अच्छा मॉडल प्राप्त कर सकते हैं

### 何时不应微调(जब नहीं करने के लिए ठीक-ट्यून)

微调是第三选择,而不是第一选择──

**第一：提示词工程（prompt engineering）。**写更好的系统提示词,添加少样本示例,使用思维链──这不花钱,几分钟就能完成──如果提示词已经满足了80%的需求,你很可能不需要微调──

**第二：检索增强生成（RAG）。**यदि मॉडल को आपके विशिष्ट डेटा को समझने की आवश्यकता है, तो इसे अधिक सुविधाजनक बनाने के लिए अधिक सुविधाजनक है।

**第三：微调（fine-tuning）。**जब आपको मॉडल के लिए सुझाव शब्द का उपयोग करने की आवश्यकता होती है तो विशिष्ट शैली, प्रारूप या विचारशील मॉडल का उपयोग करना असंभव है; जब आप एक संगत संरचनात्मक आउटपुट का उपयोग करना चाहते हैं; जब आप छोटे मॉडल के लिए बड़े मॉडल को विकसित करना चाहते हैं; जब आप उपयोग करते हैं तो देरी महत्वपूर्ण है और कम नमूना सुझावों का उपयोग कर सकते हैं।

```mermaid
graph TD
    Start["需要改善模型行为？"] --> PE["尝试提示词工程"]
    PE -->|"有效"| Done["交付"]
    PE -->|"还不够"| RAG["需要外部知识？"]
    RAG -->|"是"| RAGBuild["构建 RAG 流水线"]
    RAG -->|"否，需要改变风格/格式"| FT["使用 LoRA/QLoRA 微调"]
    RAGBuild -->|"有效"| Done
    RAGBuild -->|"还需要改变风格"| FT
    FT --> Done

    style Start fill:#1a1a2e,stroke:#e94560,color:#fff
    style Done fill:#0f3460,stroke:#16213e,color:#fff
```

```figure
lora-params
```

## 动手构建(इसे बनाएं)

हम शुद्ध पिटॉर्च का उपयोग LoRA को शून्य से प्राप्त करने के लिए करते हैं, अतिरिक्त भंडार पर निर्भर नहीं करते हैं, न ही कोई जादू है।

### 第 1 步: लोरा 层 (लोरा परत)

```python
import torch
import torch.nn as nn
import math

class LoRALayer(nn.Module):
    def __init__(self, in_features, out_features, rank=8, alpha=16):
        super().__init__()
        self.rank = rank
        self.alpha = alpha
        self.scaling = alpha / rank

        self.A = nn.Parameter(torch.randn(in_features, rank) * (1 / math.sqrt(rank)))
        self.B = nn.Parameter(torch.zeros(rank, out_features))

    def forward(self, x):
        return (x @ self.A @ self.B) * self.scaling
```

उपयोग संकुचित के बाद के क्रमशः मूल्य प्रारम्भिकरण, B प्रारम्भिकरण शून्य है।

### 第 2 步:LoRA 包装的线性层(LoRA-Wrapped Linear Layer)

```python
class LinearWithLoRA(nn.Module):
    def __init__(self, linear, rank=8, alpha=16):
        super().__init__()
        self.linear = linear
        self.lora = LoRALayer(
            linear.in_features, linear.out_features, rank, alpha
        )

        for param in self.linear.parameters():
            param.requires_grad = False

    def forward(self, x):
        return self.linear(x) + self.lora(x)
```

मूलभूत लाइनर स्तर 结, केवल लोरा 参数(A 和 B) प्रशिक्षण योग्य──

### 第 3 步:向模型注入 LoRA (मोडेल में लोरा इंजेक्ट करें)

```python
def inject_lora(model, target_modules, rank=8, alpha=16):
    for param in model.parameters():
        param.requires_grad = False

    lora_layers = {}
    for name, module in model.named_modules():
        if isinstance(module, nn.Linear):
            if any(t in name for t in target_modules):
                parent_name = ".".join(name.split(".")[:-1])
                child_name = name.split(".")[-1]
                parent = dict(model.named_modules())[parent_name]
                lora_linear = LinearWithLoRA(module, rank, alpha)
                setattr(parent, child_name, lora_linear)
                lora_layers[name] = lora_linear
    return lora_layers
```

पहले 结模型 में प्रत्येक तत्व, फिर से मॉडल पेड़ को फिर से पार करें, नाम मिलान लक्ष्य के 线性层 को खोजें, LoRA 包装 संस्करण के साथ प्रतिस्थापित करें── पूरे मॉडल में केवल LoRA के A、B 矩阵 को प्रशिक्षित किया जा सकता है──

### 第 4 步:统计参数(गणना पैरामीटर)

```python
def count_parameters(model):
    total = sum(p.numel() for p in model.parameters())
    trainable = sum(p.numel() for p in model.parameters() if p.requires_grad)
    frozen = total - trainable
    return {
        "total": total,
        "trainable": trainable,
        "frozen": frozen,
        "trainable_pct": 100 * trainable / total if total > 0 else 0
    }
```

### 第 5 步:合并回权重(Merge Weights वापस)

```python
def merge_lora_weights(model):
    for name, module in model.named_modules():
        if isinstance(module, LinearWithLoRA):
            with torch.no_grad():
                merged = (
                    module.lora.A @ module.lora.B
                ) * module.lora.scaling
                module.linear.weight.data += merged.T
            parent_name = ".".join(name.split(".")[:-1])
            child_name = name.split(".")[-1]
            if parent_name:
                parent = dict(model.named_modules())[parent_name]
            else:
                parent = model
            setattr(parent, child_name, module.linear)
```

合并后 LoRA 层消失,适配已融入权重,模型大小与原来相同,没有推理开销──

### 第 6 步:模拟 QLoRA 量化(अनुकरण QLoRA मात्रा)

```python
def quantize_to_nf4(tensor, block_size=64):
    blocks = tensor.reshape(-1, block_size)
    scales = blocks.abs().max(dim=1, keepdim=True).values / 7.0
    scales = torch.clamp(scales, min=1e-8)
    quantized = torch.round(blocks / scales).clamp(-8, 7).to(torch.int8)
    return quantized, scales

def dequantize_from_nf4(quantized, scales, original_shape):
    dequantized = quantized.float() * scales
    return dequantized.reshape(original_shape)
```

इस प्रकार प्रत्येक समूह में 64 权重映射 16 离散级别 तक किया जाएगा ताकि 4 位量化 को साकार किया जा सके। उत्पादन में QLoRA बिट्स एंड बाइट्स का उपयोग करके GPU पर वास्तविक NF4 निष्पादित किया जा सके।

### 第7 步: प्रशिक्षण चक्र (प्रशिक्षण लूप)

```python
def train_lora(model, data, epochs=5, lr=1e-3, batch_size=4):
    optimizer = torch.optim.AdamW(
        [p for p in model.parameters() if p.requires_grad], lr=lr
    )
    criterion = nn.MSELoss()

    losses = []
    for epoch in range(epochs):
        epoch_loss = 0.0
        n_batches = 0
        indices = torch.randperm(len(data["inputs"]))

        for i in range(0, len(indices), batch_size):
            batch_idx = indices[i:i + batch_size]
            x = data["inputs"][batch_idx]
            y = data["targets"][batch_idx]

            output = model(x)
            loss = criterion(output, y)

            optimizer.zero_grad()
            loss.backward()
            optimizer.step()

            epoch_loss += loss.item()
            n_batches += 1

        avg_loss = epoch_loss / n_batches
        losses.append(avg_loss)

    return losses
```

### 第 8 步:完整演示(पूर्ण डेमो)

```python
def demo():
    torch.manual_seed(42)
    d_model = 256
    n_classes = 10

    model = nn.Sequential(
        nn.Linear(d_model, 512),
        nn.ReLU(),
        nn.Linear(512, 512),
        nn.ReLU(),
        nn.Linear(512, n_classes),
    )

    n_samples = 500
    x = torch.randn(n_samples, d_model)
    y = torch.randint(0, n_classes, (n_samples,))
    y_onehot = torch.zeros(n_samples, n_classes).scatter_(1, y.unsqueeze(1), 1.0)

    data = {"inputs": x, "targets": y_onehot}

    params_before = count_parameters(model)

    lora_layers = inject_lora(
        model, target_modules=["0", "2"], rank=8, alpha=16
    )

    params_after = count_parameters(model)

    losses = train_lora(model, data, epochs=20, lr=1e-3)

    merge_lora_weights(model)
    params_merged = count_parameters(model)

    return {
        "params_before": params_before,
        "params_after": params_after,
        "params_merged": params_merged,
        "losses": losses,
    }
```

演示 एक छोटा मॉडल बनाएं, दो स्तरों में लोरा डालें, प्रशिक्षण के बाद वजन को जोड़ें और वापस जाएं।

## 实际使用(इसे उपयोग करें)

借助 Hugging Face 生态, वास्तविक मॉडल पर लागू LoRA 约需 20 行代码:

```python
from transformers import AutoModelForCausalLM, AutoTokenizer
from peft import LoraConfig, get_peft_model, TaskType

model = AutoModelForCausalLM.from_pretrained("meta-llama/Llama-3.1-8B")
tokenizer = AutoTokenizer.from_pretrained("meta-llama/Llama-3.1-8B")

lora_config = LoraConfig(
    task_type=TaskType.CAUSAL_LM,
    r=16,
    lora_alpha=32,
    lora_dropout=0.05,
    target_modules=["q_proj", "v_proj"],
)

model = get_peft_model(model, lora_config)
model.print_trainable_parameters()
```

QLoRA के लिए, बिट्स और बाइट्स 量化 जोड़ेंः

```python
from transformers import BitsAndBytesConfig

bnb_config = BitsAndBytesConfig(
    load_in_4bit=True,
    bnb_4bit_quant_type="nf4",
    bnb_4bit_compute_dtype=torch.bfloat16,
    bnb_4bit_use_double_quant=True,
)

model = AutoModelForCausalLM.from_pretrained(
    "meta-llama/Llama-3.1-8B",
    quantization_config=bnb_config,
    device_map="auto",
)

model = get_peft_model(model, lora_config)
```

यही है। प्रशिक्षण चक्र और डेटा प्रवाह में परिवर्तन नहीं होता है।

उपयोग गले लगाने चेहरे प्रशिक्षक 训练:

```python
from transformers import TrainingArguments, Trainer
from datasets import load_dataset

dataset = load_dataset("tatsu-lab/alpaca", split="train[:5000]")

training_args = TrainingArguments(
    output_dir="./lora-llama",
    num_train_epochs=3,
    per_device_train_batch_size=4,
    gradient_accumulation_steps=4,
    learning_rate=2e-4,
    fp16=True,
    logging_steps=10,
    save_strategy="epoch",
    optim="paged_adamw_8bit",
)

trainer = Trainer(
    model=model,
    args=training_args,
    train_dataset=dataset,
)

trainer.train()

model.save_pretrained("./lora-adapter")
```

保存的适配器大小为10-100MB,基座模型不变── आप Hugging Face Hub में 适配器 का वितरण कर सकते हैं, पूर्ण मॉडल को पुनः वितरण करने की आवश्यकता नहीं──

## 交付产物(जहाज यह)

本课产出:
- `outputs/prompt-lora-advisor.md`: आपको विशिष्ट कार्य के लिए निर्णय लेने में मदद करना LoRA 秩、 लक्ष्य模块及超参数的提示词──
- `outputs/skill-fine-tuning-guide.md`: बुद्धिमान शरीर को निर्णय लेने के द्वारा निर्णय लेने के लिए कौशल कैसे और कब सिखाएं

## 练习(अनुশীলन)

1. **秩消融研究（Rank ablation study）。**क्रमशः क्रमशः 2、4、8、16、32、64 运行演示, क्रमशः क्रमशः रैंक के साथ अंतिम हानि का चित्रण करें।

2. **目标模块比较（Target module comparison）。** सुधार इंजेक्ट_लोरा, अलग-अलग केवल स्तर "0"  केवल स्तर "2"  केवल स्तर "4" तथा सभी तीन स्तरों पर  प्रत्येक परिवर्तन प्रशिक्षण 20 राउंड, तुलना  गति और अंतिम हानि

3. **量化误差分析（Quantization error analysis）。**获取训练后模型在 quantize_to_nf4 / dequantize_from_nf4 前后的权重矩阵,计算平均差、最大绝对差以及原始与重建权重的相关性──尝试 block_size 为 32、64、128、256──

4. **多适配器服务（Multi-adapter serving）。**विभिन्न डेटा घटकों में (अल्पसंख्यक सूचकांक और अनूठा सूचकांक) पर दो लोरा 适配器并保存── केवल एक बार आधार मॉडल लोड करें, फिर आधार मॉडल को स्विच करें, सत्यापित करें कि एक ही इनपुट पर दो अलग-अलग आउटपुट उत्पन्न होते हैं── उत्पादन प्रणाली यह है कि एक आधार के साथ कई सूक्ष्म मॉडलों को प्रदान किया जाता है──

5. **合并与未合并推理（Merge vs. unmerged inference）。**एक ही 100 输入 के लिए, LoRA 模型在 merge_lora_weights 前后的输出,验证它们一致(浮点容差 1e-5内) ⋅ पुनः परीक्षण दोनो का अनुमानित गति:合并后应略快, क्योंकि केवल एक矩阵乘法 की आवश्यकता होती है, न कि दो बार──

## 关键术语(की शर्तें)

| 术语 | 常见说法 | 实际含义 |
|------|----------------|----------------------|
| 低秩适配（LoRA） | “高效微调” | 冻结基座权重，训练两个小矩阵 A、B，其乘积近似完整权重更新 |
| 量化 LoRA（QLoRA） | “在笔记本上微调” | 以 4 位 NF4 加载基座，在其上以 fp16 训练 LoRA 适配器，使 7B 微调可在 6GB 显存内完成 |
| 秩（Rank，r） | “模型能学多少” | A、B 矩阵的内维度；控制表达能力与参数量的权衡 |
| Alpha | “LoRA 学习率” | 应用于 LoRA 输出的缩放因子；$\alpha/r$ 缩放适配对最终输出的贡献 |
| 正态浮点 4 位（NF4） | “4 位量化” | 量化级别位于正态分布分位点的 4 位数据类型，对神经网络权重最优 |
| 适配器（Adapter） | “训练得到的小部分” | 独立保存为文件（10-100MB）的 LoRA A、B 矩阵，可加载到基座模型的任意副本上 |
| 目标模块（Target modules） | “在哪些层使用 LoRA” | 注入 LoRA 适配器的特定线性层（q_proj、v_proj 等） |
| 合并（Merging） | “融入进去” | 计算 $W + (\alpha/r) \cdot BA$ 并替换原始权重，消除推理时适配器开销 |
| 分页优化器（Paged optimizers） | “训练别 OOM” | GPU 显存耗尽时，将优化器状态（Adam 动量、方差）卸载到 CPU |
| 灾难性遗忘（Catastrophic forgetting） | “微调破坏了其他一切” | 更新全部权重导致模型失去先前学会的能力 |

## 延伸阅读( आगे पढ़ना)

- Hu 等,LoRA:大语言模型的低秩适配(LoRA: लार्ज लैंग्वेज मॉडल के निम्न-रैंक अनुकूलन)(2021): low秩分解方法 के मूल निबंध का प्रस्तावित, GPT-3 175B 上以低至4 的秩测试──
- Dettmers 等,QLoRA:量化语言模型的高效微调(QLoRA: क्वांटिज़ेड लैंग्वेज मॉडल का कुशल फाइनट्यूनिंग)(2023): NF4 、双重量化、分页优化器,使单张 48GB GPU 可以微调 65B 模型──
- PEFT 库文档(huggingface.co/docs/peft):Hugging Face 生态中 LoRA、QLoRA 及其他参数高效方法的标准库──
- यादव 等,TIES-Merging: resolver模型合并中的干扰(TIES-Merging: हल करने के लिए हस्तक्षेप जब विलय मॉडल)(2023):
- [Rafailov 等，《直接偏好优化：你的语言模型其实是奖励模型（Direct Preference Optimization: Your Language Model is Secretly a Reward Model）》（NeurIPS 2023）](https://arxiv.org/abs/2305.18290): डीपीओ 推导;SFT 后的偏好微调阶段,无需奖励模型──
- [TRL 文档](https://huggingface.co/docs/trl/):`SFTTrainer``DPOTrainer``KTOTrainer`及与 PEFT/bitsandbytes/Unsloth 集成接口的官方参考──
- [Unsloth 文档](https://docs.unsloth.ai/): 让微调吞吐量翻倍、内存减半的融合内核;TRL 底层的性能层──
- [Axolotl 文档](https://axolotl-ai-cloud.github.io/axolotl/):YAML 配置的多 GPU SFT/DPO/QLoRA 训练器;以配置即代码替代手写脚本──
