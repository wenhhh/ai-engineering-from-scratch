# 张量运算(टेन्सर ऑपरेशन)

> 张量(Tensor) डाटा और गहन सीखने के बीच एक सामान्य भाषा है। प्रत्येक छवि, प्रत्येक वाक्य, प्रत्येक डिग्री के माध्यम से 张量流动,

**Type:** Build
**Languages:** Python, TypeScript
**Prerequisites:** 阶段 1，第 01 课（线性代数直觉，Linear Algebra Intuition）、第 02 课（向量、矩阵与运算，Vectors, Matrices & Operations）
**Time:** ~90 分钟

## 学习目标 (शिक्षा उद्देश्य)

- शून्य से समर्थन आकार, पैमाना, पुनः आकार, परिवर्तन और तत्वों के लिए परिचालन के चंग-वॉल्यूम वर्ग
- 应用广播( प्रसारण) नियम, अनकपीकृत डेटा के मामले में विभिन्न आकारों के चेंगूम के लिए संचालन
- 编写用于点积、矩阵乘法、外积和批量运算的爱因斯坦求和(爱因斯坦总结,总数) अभिव्यक्ति
- 追踪多头注意力(बहु-Head Attention) प्रत्येक चरण का सटीक张量形状

## 问题(प्रश्न)

आप एक ट्रांसफार्मर का निर्माण करते हैं, आगे बढ़ते हुए पास करते हैं।`RuntimeError: mat1 and mat2 shapes cannot be multiplied (32x768 and 512x768)`आप इन आकारों पर, प्रयास करें, परिणाम फिर से सुझाव `Expected 4D input (got 3D input)`आप एक बार अनस्प्रेस जोड़ते हैं, अन्य जगह फिर से बाहर निकल जाते हैं

形状誤差 गहन सीखने के कोड में सबसे आम दोषों में से एक है। अवधारणा से यह देखना मुश्किल नहीं हैः प्रत्येक प्रकार के ऑपरेटिंग में आकार के बंधन होते हैं। 形状合同), लेकिन समस्याएं तेजी से प्रतीत होती हैं। 形状誤差 एक बार दोहराया जाएगा, एक अक्ष बनाकर एक साथ जोड़ा जाएगा, जो एक श्रृंखला त्रुटि को जन्म देगा।

矩阵处理 दो समूहों के बीच दो संबंध हैं, लेकिन वास्तविक डेटा को दो आयामी संरचना में नहीं रखा जा सकता है।`(32, 3, 224, 224)`️ 12                                                                                                                                                                                                                                                             `(batch, heads, seq_len, head_dim)` आपको एक ऐसी संरचना की आवश्यकता है जो किसी भी आयाम के डेटा संरचना में फैल सकती है, और इसका परिचालन सभी आयामों पर स्पष्ट रूप से संयोजित किया जा सकता है इस संरचना में मात्रा है इसका परिचालन, आकार त्रुटि पर आसानी से अनुकूलन करना

## 核心概念 (कन्सेप्ट)

### 什么是张量(क्या एक tensor है)

张量是数据类型统一的多维数值数组── आयाम संख्या को कहा जाता है**阶（Rank 或 Order）**, प्रत्येक आयाम कहा जाता है**轴（Axis）****形状（Shape）**एक समूह है, प्रत्येक अक्ष के आकार में से एक है।

```mermaid
graph LR
    S["标量（Scalar）<br/>0 阶<br/>形状: ()"] --> V["向量（Vector）<br/>1 阶<br/>形状: (3,)"]
    V --> M["矩阵（Matrix）<br/>2 阶<br/>形状: (2,3)"]
    M --> T3["三维张量<br/>3 阶<br/>形状: (2,2,2)"]
    T3 --> T4["四维张量<br/>4 阶<br/>形状: (B,C,H,W)"]
```

तत्वों की कुल संख्या = विभिन्न आयामों के आकारों का गुणांक।`(2, 3, 4)`包含 $2 \cdot 3 \cdot 4 = 24$个元素──

### गहन सीखने में 张量形状 (अग्रणी सीखने में टेन्सर आकार)

सामान्यतः विभिन्न प्रकार के डेटा विशिष्ट मात्रा के आकार के अनुरूप होते हैं।

```mermaid
graph TD
    subgraph Vision["视觉（Vision）"]
        V1["(B, C, H, W)<br/>32, 3, 224, 224"]
    end
    subgraph NLP["自然语言处理（Natural Language Processing，NLP）"]
        N1["(B, T, D)<br/>16, 128, 768"]
    end
    subgraph Attention["注意力（Attention）"]
        A1["(B, H, T, D)<br/>16, 12, 128, 64"]
    end
    subgraph Weights["权重（Weights）"]
        W1["线性层（Linear）: (out, in)<br/>二维卷积（Conv2D）: (out_c, in_c, kH, kW)<br/>嵌入（Embedding）: (vocab, dim)"]
    end
```

PyTorch उपयोग NCHW(通道优先, चैनल-पहला) ・TensorFlow 默认使用 NHWC(通道最后, चैनल-শেষ) ・布局不匹配会导致不易察觉的性能下降或错误──

### 内存布局如何工作(स्मृति लेआउट कैसे काम करता है)

दो आयाम संख्याएँ मेन्यू में एक आयाम संख्याएँ हैं।**步幅（Strides）**आपको बता दें, प्रत्येक अक्ष के साथ कदम बढ़ने के लिए कितने तत्वों को कूदने की आवश्यकता होती है।

```mermaid
graph LR
    subgraph "行优先（Row-major，C 顺序）"
        R["a b c d e f<br/>步幅: (3, 1)"]
    end
    subgraph "列优先（Column-major，F 顺序）"
        C["a d b e c f<br/>步幅: (1, 2)"]
    end
```

转置(Transpose) नहीं स्थानांतरित डेटा, बल्कि आदान-प्रदान कदम आयाम, जो张量变为**非连续（Non-contiguous）**: एक ही पंक्ति के तत्व में内存 में कोई आसन्न नहीं है।

### 广播规则(प्रसारण नियम)

广播让你无需复制数据就能对不同形状的张量进行运算. 形状将对齐: दो आयाम बड़े आकार等, या उनमें से एक 1 时, वे兼容.

```text
张量 A:       (8, 1, 6, 1)
张量 B:          (7, 1, 5)
补齐后的 B:   (1, 7, 1, 5)
结果:         (8, 7, 6, 5)
```

### एंसम:通用张量运算(एंसम: सार्वभौमिक Tensor ऑपरेशन)

爱因斯坦求和用字母标记每个轴──出现在输入中,但未出现在输出中轴会被求和;同时出现在输入中和输出中轴则保留──

```mermaid
graph LR
    subgraph "矩阵乘法（matmul）: ik,kj -> ij"
        A["A(I,K)"] --> |"沿 k 求和"| C["C(I,J)"]
        B["B(K,J)"] --> |"沿 k 求和"| C
    end
```

关键模式:`i,i->`(点积,Dot Product)`i,j->ij`(बाहरी उत्पाद)`ii->`(迹,ट्रेस)`ij->ji`(परिवर्तन)`bij,bjk->bik`(वैक़्यक्रम矩阵乘法, बैच मत्मुल)`bhtd,bhsd->bhts`(注意力分数)

```figure
tensor-broadcast
```

## 动手实现(यह निर्माण)

代码位于 `code/tensors.py` प्रत्येक कदम उन सभी के कार्यान्वयन का सामना करता है`code/tensors.ts`मध्य टाइपस्क्रिप्ट 移植 संस्करण ∞ समान आउटपुट प्रिंट करेगा

```bash
python3 code/tensors.py
npx tsx code/tensors.ts
```

### 第 1 步:张量存储与步幅(चरण 1: टेंसर भंडारण और कदम)

张量存储一个平数值列表以及形状元数据──步幅告诉索引逻辑如何将多维索引映射为平位置──

```python
class Tensor:
    def __init__(self, data, shape=None):
        if isinstance(data, (list, tuple)):
            self._data, self._shape = self._flatten_nested(data)
        elif isinstance(data, np.ndarray):
            self._data = data.flatten().tolist()
            self._shape = tuple(data.shape)
        else:
            self._data = [data]
            self._shape = ()

        if shape is not None:
            total = reduce(lambda a, b: a * b, shape, 1)
            if total != len(self._data):
                raise ValueError(
                    f"Cannot reshape {len(self._data)} elements into shape {shape}"
                )
            self._shape = tuple(shape)

        self._strides = self._compute_strides(self._shape)

    @staticmethod
    def _compute_strides(shape):
        if len(shape) == 0:
            return ()
        strides = [1] * len(shape)
        for i in range(len(shape) - 2, -1, -1):
            strides[i] = strides[i + 1] * shape[i + 1]
        return tuple(strides)
```

对于形状 `(3, 4)`, कदम है `(4, 1)`: अग्रिम में एक पंक्ति 4 तत्वों से कूदती है, अग्रिम में एक पंक्ति 1 तत्वों से कूदती है।

### 第 2 步:重塑、压缩和扩维(चरण 2: रीशॉप, स्क््रेस, अनस्क््रेस)

重塑(रूपांतरण) परिवर्तन रूप में नहीं परिवर्तन तत्व क्रम में। तत्वों की कुल संख्या अपरिवर्तित रहना चाहिए।`-1`, इस आयाम का आकार स्वचालित रूप से निर्धारित कर सकता है

```python
t = Tensor(list(range(12)), shape=(2, 6))
r = t.reshape((3, 4))
r = t.reshape((-1, 3))
```

压缩(Squeeze)移除大小为 1 的轴,扩维(Unsqueeze)则插入一个这样的轴──扩维对广播至关重要:将偏置向量 `(D,)`थोक डेटा तक`(B, T, D)`ऊपर, इसे विस्तारित करने की आवश्यकता है`(1, 1, D)`

```python
t = Tensor(list(range(6)), shape=(1, 3, 1, 2))
s = t.squeeze()
v = Tensor([1, 2, 3])
u = v.unsqueeze(0)
```

### 第 3 步:转置与轴置换(चरण 3: ट्रांसपोज और परमुट)

转置交换两个轴──轴置换(Permute) पुनः排列所有轴──NCHW और NHWC के बीच का转换就是这样完成的──

```python
mat = Tensor(list(range(6)), shape=(2, 3))
tr = mat.transpose(0, 1)

t4d = Tensor(list(range(24)), shape=(1, 2, 3, 4))
perm = t4d.permute((0, 2, 3, 1))
```

转置或轴置后,张量在内存中不再连续.`view`会失败,应改用 `reshape`या पहले调用`.contiguous()`

### 第 4 步:逐元素运算与归约(चरण 4: तत्व-बुद्धिमान संचालन और घटाव)

逐元素运算  तत्व-बुद्धिमान संचालन, जैसे加、乘、减) प्रत्येक तत्व पर स्वतंत्र प्रभाव,并保持形状不变──归约

```python
a = Tensor([[1, 2], [3, 4]])
b = Tensor([[10, 20], [30, 40]])
c = a + b
d = a * 2
s = a.sum(axis=0)
```

卷积神经网络 (CNN) में कुल परिमाण औसत池化 (Global Average Pooling):`(B, C, H, W).mean(axis=[2, 3])` उत्पन्न `(B, C)`◊ प्राकृतिक भाषा प्रसंस्करण में क्रमशः`(B, T, D).mean(axis=1)` उत्पन्न `(B, D)`

### 第 5 步:使用NumPy 广播(चरण 5:NumPy के साथ प्रसारण)

`demo_broadcasting_numpy()`函数位于 `tensors.py`, कोर मोड दिखाया गया है।

```python
activations = np.random.randn(4, 3)
bias = np.array([0.1, 0.2, 0.3])
result = activations + bias

images = np.random.randn(2, 3, 4, 4)
scale = np.array([0.5, 1.0, 1.5]).reshape(1, 3, 1, 1)
result = images * scale

a = np.array([1, 2, 3]).reshape(-1, 1)
b = np.array([10, 20, 30, 40]).reshape(1, -1)
outer = a * b
```

通过广播计算两两距离:将 `(M, 2)`重塑为 `(M, 1, 2)`,将 `(N, 2)`重塑为 `(1, N, 2)`, इसके बाद घट ̊ वर्ग ̊ अंत में एक अक्ष के साथ ̊ खुला वर्ग ̊ ̊ ̊ ̊ ̊ ̊ ̊ ̊ ̊ ̊ ̊ ̊ ̊ ̊ ̊ ̊ ̊ ̊ ̊ ̊ ̊ ̊ ̊ ̊ ̊ ̊ ̊ ̊ ̊ ̊ ̊ ̊ ̊ ̊ ̊ ̊ ̊ ̊ ̊ ̊ ̊ ̊ ̊ ̊ ̊ ̊ ̊ ̊ ̊ ̊ ̊ ̊ ̊ ̊ ̊ ̊ ̊ ̊ ̊ ̊ ̊ ̊ ̊ ̊ ̊ ̊ ̊ ̊ ̊ ̊ ̊ ̊ ̊ ̊ ̊ ̊ ̊ ̊ ̊ ̊ ̊ ̊ ̊ ̊ ̊ ̊ ̊ ̊ ̊ ̊ ̊ ̊ ̊ ̊ ̊ ̊ ̊ ̊ ̊ ̊ ̊ ̊ ̊ ̊ ̊ ̊ ̊ ̊ ̊ ̊ ̊ ̊ ̊ ̊ ̊ ̊ ̊ ̊ ̊ ̊ ̊ ̊ ̊ ̊ ̊ ̊ ̊ ̊ ̊ ̊ ̊   ̊                                                                                                                                                                                                                                 `(M, N)`

### 第 6 步:असमान 运算(चरण 6:असमान संचालन)

`demo_einsum()`和 `demo_einsum_gallery()`函数逐一演示所有常见模式──

```python
a = np.array([1.0, 2.0, 3.0])
b = np.array([4.0, 5.0, 6.0])
dot = np.einsum("i,i->", a, b)

A = np.array([[1, 2], [3, 4], [5, 6]], dtype=float)
B = np.array([[7, 8, 9], [10, 11, 12]], dtype=float)
matmul = np.einsum("ik,kj->ij", A, B)

batch_A = np.random.randn(4, 3, 5)
batch_B = np.random.randn(4, 5, 2)
batch_mm = np.einsum("bij,bjk->bik", batch_A, batch_B)
```

संकुचित और संकुचित) की गणना की लागत सभी सूचकांकों के आकार का गुणा है, जिसमें आरक्षित और मांग और सूचकांक शामिल हैं।$B=32$$I=128$$J=64$$K=128$`bij,bjk->bik`, आवश्यकता $32 \cdot 128 \cdot 64 \cdot 128 = 33{,}554{,}432$अगला गुणा अतिरिक्त परिचालन

### 第7 步: एकसम के माध्यम से ध्यान केंद्रित तंत्र को प्राप्त करना

`demo_attention_einsum()`函数端到端实现多头注意力──

```python
B, H, T, D = 2, 4, 8, 16
E = H * D

X = np.random.randn(B, T, E)
W_q = np.random.randn(E, E) * 0.02

Q = np.einsum("bte,ek->btk", X, W_q)
Q = Q.reshape(B, T, H, D).transpose(0, 2, 1, 3)

scores = np.einsum("bhtd,bhsd->bhts", Q, K) / np.sqrt(D)
weights = softmax(scores, axis=-1)
attn_output = np.einsum("bhts,bhsd->bhtd", weights, V)

concat = attn_output.transpose(0, 2, 1, 3).reshape(B, T, E)
output = np.einsum("bte,ek->btk", concat, W_o)
```

प्रत्येक चरण में चयावधि संचालित होती हैः投影(एकतन 进行矩阵乘法) 、拆分注意力头(重塑 + 转置) 、计算注意力分数(एकतन 进行批量矩阵乘法) 、加权求和(एकतन 进行批量矩阵乘法) 、合并注意力头(转置 + 重塑) 、输出投影(एकतन 进行矩阵乘法) ⋅

## 实际应用(इसे उपयोग करें)

### शून्य से प्राप्त करने के लिए संख्या के लिए तुलना (स्क्रैच बनाम संख्या)

| 运算 | 从零实现（Tensor 类） | NumPy |
|---|---|---|
| 创建 | `Tensor([[1,2],[3,4]])` | `np.array([[1,2],[3,4]])` |
| 重塑 | `t.reshape((3,4))` | `a.reshape(3,4)` |
| 转置 | `t.transpose(0,1)` | `a.T` 或 `a.transpose(0,1)` |
| 压缩 | `t.squeeze(0)` | `np.squeeze(a, 0)` |
| 求和 | `t.sum(axis=0)` | `a.sum(axis=0)` |
| 爱因斯坦求和 | 不适用 | `np.einsum("ij,jk->ik", a, b)` |

### शून्य से प्राप्त करने के लिए PyTorch के मुकाबले

```python
import torch

t = torch.tensor([[1, 2, 3], [4, 5, 6]], dtype=torch.float32)
t.shape
t.stride()
t.is_contiguous()

t.reshape(3, 2)
t.unsqueeze(0)
t.transpose(0, 1)
t.transpose(0, 1).contiguous()

torch.einsum("ik,kj->ij", A, B)
```

PyTorch  बढ़ाया स्वचालित अनुरोध मार्गदर्शन(ऑटोग्राड) 图形处理器(ग्राफिक्स प्रोसेसिंग यूनिट,GPU) समर्थन, तथा सुधारित आधारभूत लाइनर代数子程序(Basic Linear Algebra Subprograms,BLAS)内核──形状语义完全相同── समझ से शून्य实现 संस्करण के बाद, PyTorch के आकार त्रुटि भी बस देख सकते हैं समझ गया──

### प्रत्येक तंत्रिका नेटवर्क स्तर को एक tensor ऑपरेशन के रूप में प्रत्येक तंत्रिका नेटवर्क परत को गणना करने के लिए

| 运算 | 张量形式 | Einsum |
|---|---|---|
| 线性层 | `Y = X @ W.T + b` | `"bd,od->bo"` + 偏置 |
| 注意力 QKV | `Q = X @ W_q` | `"btd,dh->bth"` |
| 注意力分数 | `Q @ K.T / sqrt(d)` | `"bhtd,bhsd->bhts"` |
| 注意力输出 | `softmax(scores) @ V` | `"bhts,bhsd->bhtd"` |
| 批量归一化（Batch Normalization） | `(X - mu) / sigma * gamma` | 逐元素运算 + 广播 |
| Softmax | `exp(x) / sum(exp(x))` | 逐元素运算 + 归约 |

## 交付成果(जहाज यह)

本课产出两个可复用提示词(Prompt):

1. **`outputs/prompt-tensor-shapes.md`**: प्रयोग में लाया जाता है प्रणाली में ताजा मात्रा के आकार के लिए असंगत सुझाव शब्द। इसमें विभिन्न प्रकार के सामान्य परिचालन गणनाएँ शामिल हैं।

2. **`outputs/prompt-tensor-debugger.md`**: जब आकृति त्रुटि प्रगति को रोकती है, तो किसी भी एआई सहायक के विभाजन को चिपकाया जा सकता है।

## 练习(अनुশীলन)

1. **简单：重塑往返。**取形为 `(2, 3, 4)`                                                                                                                                                                                                                                                              `(6, 4)`, पुनः परिवर्तन के लिए `(24,)`, अंतिम परिवर्तन `(2, 3, 4)`                                                                                                                                                                                                                                                              

2. **中等：实现广播。**`Tensor`类添加 `broadcast_to(shape)`方法,将大小为 1 के आयाम का विस्तार लक्ष्य आकार तक कर देगा.`_elementwise_op`, इसे संचालित करने से पहले स्वचालित प्रसारण हेतु उपयोग करें`(3, 1)`和 `(1, 4)`测试, परिणाम应为 `(3, 4)`

3. **困难：从零构建 einsum。**实现基础 `einsum(subscripts, *tensors)`函数, कम से कम समर्थन点积(`i,i->`)、矩阵乘法`ij,jk->ik`)、外积(`i,j->ij`) और स्थानांतरण`ij->ji`)――解析下标字符串,识别缩并索引,遍历所有索引组合──将结果与 `np.einsum`तुलना में

4. **困难：注意力形状追踪器。**编写一个函数,以 `batch_size``seq_len``embed_dim`和 `num_heads`इनपुट, प्रिंट मल्टी हेड ध्यान प्रत्येक चरण का सटीक आकारः इनपुट, क्यू/के/वी 投影, डिलीट分头, ध्यान分数, सॉफ्टमैक्स 权重,加权求和,合并头,输出投影,对照`demo_attention_einsum()`का आउटपुट सत्यापन

### 提示(सूझाव)

**练习 1。**उपयोग `list(range(24))`                                                                                                                                                                                                                                                              `reshape`后,打印 `flatten().to_list()`और जांचें कि क्या यह अभी भी 0 से 23 के क्रम में क्रमबद्ध है।

**练习 2。**केवल दो आयामों में से एक में से एक में 1 है, तो आयाम प्रसारित हो सकता है, इसलिए पहले इस नियम की जांच करें, असफल होने पर त्रुटि डाल दें।`(3, 1)`和 `(1, 4)`, जांच परिणाम के `[i][j]`项是否等于 `a[i][0] + b[0][j]`,并将完整结果与NumPy对比

**练习 3。**按 `->`拆分下标── अब इनपुट में दिखाई देने वाली लेकिन अब न दिखाई देने वाली इनपुट में वर्णमालाएँ हैं, अतः प्रत्येक अक्षर के सभी प्राप्त मूल्य और परिणाम में वृद्धि हुई है।`np.allclose(mine, np.einsum(...))`इन चार प्रकार के परीक्षण छोटे आकस्मिक संचयनों पर किये गये हैं।

**练习 4。**ध्यान से ध्यान में`embed_dim // num_heads`开始,并断言 `embed_dim % num_heads == 0` ध्यान分数 का आकार `(batch_size, num_heads, seq_len, seq_len)`,कृपया इस आकार और`demo_attention_einsum()`प्रिंट की आकृति आपके आउटपुट की जांच करने के लिए

## 关键术语(की शर्तें)

| 术语 | 常见说法 | 实际含义 |
|---|---|---|
| 张量（Tensor） | “维度更多的矩阵” | 类型统一，并定义了形状、步幅及运算的多维数组 |
| 阶（Rank） | “维度的数量” | 轴的数量。矩阵作为张量是 2 阶，这并不等于它在线性代数意义下的矩阵秩 |
| 形状（Shape） | “张量的大小” | 列出各轴大小的元组。`(2, 3)` 表示 2 行、3 列 |
| 步幅（Stride） | “内存如何布局” | 沿各轴前进一个位置需要跳过的元素数量 |
| 广播（Broadcasting） | “形状不同也能直接算” | 一组严格规则：从右对齐，维度大小必须相等或其中一个为 1 |
| 连续（Contiguous） | “张量处于正常状态” | 元素依照逻辑布局顺序存储在内存中，没有间隙或重排 |
| 爱因斯坦求和（Einsum） | “矩阵乘法的花式写法” | 通用记法，一行即可表达张量缩并、外积、迹或转置 |
| 视图（View） | “和重塑一样” | 共享同一内存缓冲区、但形状或步幅元数据不同的张量；对非连续数据会失败 |
| 缩并（Contraction） | “沿一个索引求和” | 对张量之间的共享索引相乘并求和、产生低阶结果的一般运算 |
| NCHW / NHWC | “PyTorch 与 TensorFlow 的格式” | 图像张量的内存布局惯例。NCHW 将通道放在空间维度之前，NHWC 则放在之后 |

## 延伸阅读( आगे पढ़ना)

- [NumPy 广播](https://numpy.org/doc/stable/user/basics.broadcasting.html): समाहित दृश्यमान उदाहरणों के मानक नियम
- [PyTorch 张量视图](https://pytorch.org/docs/stable/tensor_view.html): कब आप वीडियो का उपयोग कर सकते हैं, कब आप डेटा को कॉपी कर सकते हैं
- [einops](https://github.com/arogozhnikov/einops): 张量重塑更容易读和更安全的库
- [图解 Transformer](https://jalammar.github.io/illustrated-transformer/)दृश्यता ध्यान की प्रक्रिया में प्रवाह का चेंगवॉल्यूम आकार
- [NumPy 中的爱因斯坦求和](https://numpy.org/doc/stable/reference/generated/numpy.einsum.html): पूर्ण एकूण 文档及示例
