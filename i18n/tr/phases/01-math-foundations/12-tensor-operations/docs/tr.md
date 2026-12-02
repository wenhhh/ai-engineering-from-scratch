# 张量运算 (Tensor Operasyonları)

> 张量(Tensor) 张量 (D) 张量 (D) 张量 (D) 张量流 (D) 张量流 (D) 张量流 (D) 张量流 (D) 张量流 (D) 张量流 (D) 张量 (D) 张量 (D) 张量 (D) 张量 (D) 张量 (D) 张量 (D) 张量流 (D) 张量流 (D) 张量流 (D) 张量流 (D) 张量流 (D) 张量流 (D) 张量流 (D) 张量流 (D) 张量流 (D) 张量流 (D) 张量流 (D) 张量流 (D) 张量流 (D) 张量流 (D) 张量流 (D) 张量流 (D) 张量流 (D) 张量流 (D) 张量流) 张量流 (D) 张量流 (D) 张量流 (D) 张量流) 张量流 (D) 张量流 (D) 张量流 (D)  D)  Dikilik)  Diki)  Diki)  Diki)

**Type:** Build
**Languages:** Python, TypeScript
**Prerequisites:** 阶段 1，第 01 课（线性代数直觉，Linear Algebra Intuition）、第 02 课（向量、矩阵与运算，Vectors, Matrices & Operations）
**Time:** ~90 分钟

## 学习目标(Eğitim hedefleri)

- 0'dan destek biçimleri, adımları, yeniden şekillemeleri, dönüşümleri ve elementler halinde işlemlerin -quantity sınıfları
- 应用广播(Broadcasting) kuralları, kopyalanmamış veriler halinde farklı şekillerdeki büyüklükte işlem yapılması
- 编写用于点积、矩阵乘法、外积和批量运算的爱因斯坦求和(Einstein Summation, Einsum) ifadesi
- 追踪多头注意力(Multi-Head Attention) Her adımın kesin 张量形状

## 问题(Problem)

Bir Transformer inşa ettin, önüne geçtin.`RuntimeError: mat1 and mat2 shapes cannot be multiplied (32x768 and 512x768)`Bu şekillerde, değiştirmeye çalış, sonuç tekrar göster.`Expected 4D input (got 3D input)`Bir kere sıkışmadan başka yerlerde de hata yaparsın.

形状誤差, derin öğrenme kodunda en yaygın kusurlardır. Konsep açısından bakmak zor değildir: Her tür işlem şekillidir. Şekil Sözleşmesi, ancak sorunlar hızla üstlenir. Transformer onlarca kez yeniden şekillenecek, dönüştürülecek ve yayınacaktır.

矩阵处理 iki grup nesne arasındaki iki ilişki, ancak gerçek veriler iki boyutlu bir yapı içine yerleştirilmez.`(32, 3, 224, 224)`❖ 12 başlı kendi kendine dikkat etmesi (Self-Attention) aynı şekilde dört yönlüdür:`(batch, heads, seq_len, head_dim)`◊ size herhangi bir boyutlu veri yapısı için genişletilmesi gereken bir yapı gerekir ve tüm boyutlarda açık bir şekilde bir araya gelebilir.

## 核心概念(Köncept)

### 什么是张量(Tensör nedir)

张量 is a data type unified of multi-dimensional numeric array. 张量, bir boyut sayısı olarak adlandırılır.**阶（Rank 或 Order）**, her boyut olarak adlandırılır**轴（Axis）**- Evet.**形状（Shape）**Bir grup, her bir büyüklükte bir grup.

```mermaid
graph LR
    S["标量（Scalar）<br/>0 阶<br/>形状: ()"] --> V["向量（Vector）<br/>1 阶<br/>形状: (3,)"]
    V --> M["矩阵（Matrix）<br/>2 阶<br/>形状: (2,3)"]
    M --> T3["三维张量<br/>3 阶<br/>形状: (2,2,2)"]
    T3 --> T4["四维张量<br/>4 阶<br/>形状: (B,C,H,W)"]
```

Element toplamı = farklı boyutların büyüklüğü çarpı ⋅ şekil `(2, 3, 4)`包含 $2 \cdot 3 \cdot 4 = 24$个元素──

### 深度学习中张量形状 (Dep learning'de tenzor şekilleri)

Geleneksel olarak, farklı türlerdeki veriler belirli bir miktar şekline uygular.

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

PyTorch kullan NCHW (NCHW) (Hızlı bir şekilde kullanılır) (TensorFlow) (Hızlı bir şekilde kullanılır) (Hızlı bir şekilde kullanılır) (Hızlı bir şekilde kullanılır) (Hızlı bir şekilde kullanılır) (Hızlı bir şekilde kullanılır) (Hızlı bir şekilde kullanılır) (Hızlı bir şekilde kullanılır) (Hızlı bir şekilde kullanılır) (Hızlı bir şekilde kullanılır) (Hızlı bir şekilde kullanılır) (Hızlı bir şekilde kullanılır) (Hızlı bir şekilde kullanılır) (Hızlı bir şekilde kullanılır) (Hızlı bir şekilde kullanılır) (Hızlı bir şekilde kullanılır) (Hızlı bir şekilde kullanılır) (Hızlı bir şekilde kullanılır) (Hızlı bir şekilde kullanılır) (Hızlı bir şekilde kullanılır) (Hızlı bir şekilde kullanılır) (Hızlı bir şekilde kullanılır) (Hızlı bir şekilde kullanılır) (Hızlı bir şekilde kullanılır) (Hızlı bir şekilde yanlışlık veya yanlışlıkla kullanılır)

### 内存布局如何工作(Hatırlama düzenlemesi nasıl çalışır)

İki boyutlu bir sayı, bir boyutlu bir dizi.**步幅（Strides）**Sana söyle, her bir hareketin bir adım boyunca kaç element atlamak gerekir.

```mermaid
graph LR
    subgraph "行优先（Row-major，C 顺序）"
        R["a b c d e f<br/>步幅: (3, 1)"]
    end
    subgraph "列优先（Column-major，F 顺序）"
        C["a d b e c f<br/>步幅: (1, 2)"]
    end
```

转置(Transpose) 转置) 转移数据,而交换步幅,使张量变为**非连续（Non-contiguous）**: Aynı yolun elementleri içi kayda artık birbirine yakın değil.

### 广播规则(Geleştirme kuralları)

广播让你无需复制数据就能对不同形的张量进行运算――形状将形状对齐: iki boyut büyüklüğü fazesi等, veya birinden 1 时,它们就兼容――维数较小的形状在左侧补充 1――

```text
张量 A:       (8, 1, 6, 1)
张量 B:          (7, 1, 5)
补齐后的 B:   (1, 7, 1, 5)
结果:         (8, 7, 6, 5)
```

### Einsum:通用张量运算(Einsum: evrensel tensor işlevi)

爱因斯坦求和字母标记每个轴──出现在输入中,但未出现在输出中轴会被求和;同时出现在输入中和输出中轴则保留──

```mermaid
graph LR
    subgraph "矩阵乘法（matmul）: ik,kj -> ij"
        A["A(I,K)"] --> |"沿 k 求和"| C["C(I,J)"]
        B["B(K,J)"] --> |"沿 k 求和"| C
    end
```

关键模式:`i,i->`(Büyük ürün)`i,j->ij`( dış积, Dış Ürün)`ii->`(Mey, İz)`ij->ji`(Dönüştürülme)`bij,bjk->bik`(Botantluk Matmul, Batçası Matmul)`bhtd,bhsd->bhts`(注意力分数)

```figure
tensor-broadcast
```

## 动手实现(Build It)

代码位于 `code/tensors.py`❖ Her adımın gerçekleşmesi için gereken bir şey vardır.`code/tensors.ts`İçinde TypeScript 移植 sürümü aynı çıkışları yazdıracaktır.

```bash
python3 code/tensors.py
npx tsx code/tensors.ts
```

### 第 1 步:张量存储与步幅(Adım 1: Tensiyon depolama ve adımlar)

张量存储一个平数值列表以及形状元数据──步幅告诉索引逻辑多维索引如何将多维索引映射为平位置──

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

对于形状 `(3, 4)`, step幅 `(4, 1)`Önceki bir sırada 4 element atladı, önceki bir sırada 1 element atladı.

### 第2 步:重塑、压缩和扩维(Adım 2: Yeniden şekillendir, sıkıştır, çıkart)

重塑(Reshape) değişken unsurların sırasını değiştirmek yerine şeklini değiştirmek.`-1`Bu boyuttan otomatik olarak hesaplanabilir.

```python
t = Tensor(list(range(12)), shape=(2, 6))
r = t.reshape((3, 4))
r = t.reshape((-1, 3))
```

压缩(Squeeze)移除大小为 1 的轴,扩维(Unsqueeze)则插入一个这样的轴──扩维对广播至关重要:将偏置向量 `(D,)`Toplu verilere eklenir`(B, T, D)`Üst, genişletmesi gerekiyor.`(1, 1, D)`- Evet.

```python
t = Tensor(list(range(6)), shape=(1, 3, 1, 2))
s = t.squeeze()
v = Tensor([1, 2, 3])
u = v.unsqueeze(0)
```

### 第 3 步:转置与轴置换(Adım 3: Transpose and permute)

转置交换两个轴──轴置换(Permute) yeniden排列所有轴──NCHW ve NHWC 之间的转换就是这样完成的──

```python
mat = Tensor(list(range(6)), shape=(2, 3))
tr = mat.transpose(0, 1)

t4d = Tensor(list(range(24)), shape=(1, 2, 3, 4))
perm = t4d.permute((0, 2, 3, 1))
```

转置或轴置后,张量在内存中不再连续.`view`会失败,应改用 `reshape`Ya da önce kullanın.`.contiguous()`- Evet.

### 第 4 步:逐元素运算与归约(Adım 4: Element-wise işlemler ve azaltmalar)

逐元素运算 (Element-wise Operations) ⇒加、乘、减) ⇒独立作用于每个元素,并保持形状不变──归约 (Büyük değer) ⇒求和、平均值、最大值 (Büyük değer) ⇒集合并一个或多个轴──

```python
a = Tensor([[1, 2], [3, 4]])
b = Tensor([[10, 20], [30, 40]])
c = a + b
d = a * 2
s = a.sum(axis=0)
```

卷积神经网络 (CNN) içinde tüm bölümler:`(B, C, H, W).mean(axis=[2, 3])` oluşuyor`(B, C)`◊ doğal dil işleme içindeki sıralamalar ortalama değerleri:`(B, T, D).mean(axis=1)` oluşuyor`(B, D)`- Evet.

### 第 5 步: kullan NumPy 广播(Adım 5: NumPy ile yayınlama)

`demo_broadcasting_numpy()`函数位于 `tensors.py`, çekirdek modelini gösterdi.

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

通过广播计算两两距离:将 `(M, 2)`Şıklık`(M, 1, 2)`,将 `(N, 2)`Şıklık`(1, N, 2)`,                                                                                                                                                                                                                                                               `(M, N)`- Evet.

### 第 6 步:Einsum 运算(Adım 6: Einsum işlemleri)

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

缩并(sıkıştırma) hesaplama maliyeti, tutma ve talep ≠ ∞ dahil tüm indekslerin büyüklüğünün çarpıktır.$B=32$- Evet.$I=128$- Evet.$J=64$- Evet.$K=128$`bij,bjk->bik`, needs $32 \cdot 128 \cdot 64 \cdot 128 = 33{,}554{,}432$Bir daha da yüklenir.

### 第 7 步: genom 实现注意力机制 (Sat 7: Sistemle dikkat etme mekanizması)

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

Her adım 张量运算:投影(通过 einsum 进行矩阵乘法) 、拆分注意力头(重塑 + 转置) 、计算注意力分数(通过 einsum 进行批量矩阵乘法) 、加权求和(通过 einsum 进行批量矩阵乘法) 、合并注意力头(转置 + 重塑) 、输出投影(通过 einsum 进行矩阵乘法) 、

## 实际应用(Use It)

### 0'dan 0'ya karşı karşılaştırma (Scratch vs. NumPy)

| 运算 | 从零实现（Tensor 类） | NumPy |
|---|---|---|
| 创建 | `Tensor([[1,2],[3,4]])` | `np.array([[1,2],[3,4]])` |
| 重塑 | `t.reshape((3,4))` | `a.reshape(3,4)` |
| 转置 | `t.transpose(0,1)` | `a.T` 或 `a.transpose(0,1)` |
| 压缩 | `t.squeeze(0)` | `np.squeeze(a, 0)` |
| 求和 | `t.sum(axis=0)` | `a.sum(axis=0)` |
| 爱因斯坦求和 | 不适用 | `np.einsum("ij,jk->ik", a, b)` |

### Çıkarıcı vs PyTorch karşılaştırması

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

PyTorch                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                          

### Bu sayede her sinir ağını bir tensor işlevi olarak görebilirsiniz.

| 运算 | 张量形式 | Einsum |
|---|---|---|
| 线性层 | `Y = X @ W.T + b` | `"bd,od->bo"` + 偏置 |
| 注意力 QKV | `Q = X @ W_q` | `"btd,dh->bth"` |
| 注意力分数 | `Q @ K.T / sqrt(d)` | `"bhtd,bhsd->bhts"` |
| 注意力输出 | `softmax(scores) @ V` | `"bhts,bhsd->bhtd"` |
| 批量归一化（Batch Normalization） | `(X - mu) / sigma * gamma` | 逐元素运算 + 广播 |
| Softmax | `exp(x) / sum(exp(x))` | 逐元素运算 + 归约 |

## 交付成果(Gemiş Yap)

Bu ders iki tekrarlanabilir ipucu sözcükten oluşur:

1. **`outputs/prompt-tensor-shapes.md`**Sistem için kullanılan:                                                                                                                                                                                                                                                             

2. **`outputs/prompt-tensor-debugger.md`**Şekil hatası ilerlemeyi engellediğinde, herhangi bir AI yardımcılarının ayrıntılı bir şekilde yapıştırılabilir.

## 练习(Eğitimler)

1. **简单：重塑往返。**取形为 `(2, 3, 4)`Çangşöy, yeniden şekillenecek.`(6, 4)`, re变为 `(24,)`Son değişim .`(2, 3, 4)`❖ 印平数据,验证 △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △  △ △      △     △                                                                                              

2. **中等：实现广播。**Çı`Tensor`类添加 `broadcast_to(shape)`方法,将大小为 1'in boyutunun hedef şekline yayılması ve sonra değiştirilmesi`_elementwise_op`, onu 运算前自动广播──用形状 `(3, 1)`和 `(1, 4)`测试,结果应为 `(3, 4)`- Evet.

3. **困难：从零构建 einsum。**实现基础的 `einsum(subscripts, *tensors)`函数, en azından destek nokta`i,i->`)、矩阵乘法`ij,jk->ik`)、外积(`i,j->ij`) ve dönüştürülmesi`ij->ji`)──解析下标字符串,识别缩并索引,遍历所有索引组合──将结果与 `np.einsum`- Karşılaştırmak için.

4. **困难：注意力形状追踪器。**编写一个函数,以 `batch_size`- Evet.`seq_len`- Evet.`embed_dim`和 `num_heads`İçeri girmek, basmak çoklu dikkat her adımın kesin şekli: giriş, Q/K/V 投影、拆分头、注意力分数、softmax 权重、加权求和、合并头、输出投影──对照`demo_attention_einsum()`Çıkış testi:

### 提示(İşaretler)

**练习 1。**Kullanım`list(range(24))`                                                                                                                                                                                                                                                              `reshape`后,打印 `flatten().to_list()`Ve 0 ila 23 arasında sırayla sıralanıp olmadığını kontrol et.

**练习 2。**Sadece iki boyuttan büyük bir kısmı veya bir tanesi 1'de yayılabilir, bu nedenle önce bu kuralları kontrol edin, başarısız olduğunda hatalar ortaya çıkarın.`(3, 1)`和 `(1, 4)`, kontrol sonuçları `[i][j]`项是否等于 `a[i][0] + b[0][j]`, , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , ,

**练习 3。**按 `->`拆分下标── 出現入中但未出現出中文字は求和索引, bu nedenle her bir harfın sahip olduğu değerlerin tümü sonuç olarak çıkış konumuna eklenir──使用`np.allclose(mine, np.einsum(...))`Küçük bir sıralama gruplarında test bu dört durum.

**练习 4。**Dikkatli baştan büyük`embed_dim // num_heads`Başlayın,并断言`embed_dim % num_heads == 0`                                                                                                                                                                                                                                                              `(batch_size, num_heads, seq_len, seq_len)`Bu şekli ve `demo_attention_einsum()`Çaplama şeklini kontrol etmek için.

## 关键术语(Key Terms)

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

## 延伸阅读(Daha Fazla Okumak)

- [NumPy 广播](https://numpy.org/doc/stable/user/basics.broadcasting.html): Görünen örnekteki standart kuralları içerir
- [PyTorch 张量视图](https://pytorch.org/docs/stable/tensor_view.html)Görüşleri ne zaman kullanabilirim, verileri ne zaman kopyalayabilirim
- [einops](https://github.com/arogozhnikov/einops): Make the volume of re-forming easier to read and safer of the library
- [图解 Transformer](https://jalammar.github.io/illustrated-transformer/): Görünen Dikkat sürecinde hareket eden ng-volume şekli
- [NumPy 中的爱因斯坦求和](https://numpy.org/doc/stable/reference/generated/numpy.einsum.html):完整的 einsum 文档及示例
