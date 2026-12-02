# 张量运算(Tăng lực hoạt động)

> 张量(Tensor) là ngôn ngữ chung giữa dữ liệu và đào tạo sâu (Deep Learning,DL).

**Type:** Build
**Languages:** Python, TypeScript
**Prerequisites:** 阶段 1，第 01 课（线性代数直觉，Linear Algebra Intuition）、第 02 课（向量、矩阵与运算，Vectors, Matrices & Operations）
**Time:** ~90 分钟

## Học tập mục tiêu (Sự học tập mục tiêu)

- Từ zero thực hiện hỗ trợ hình dạng, bước chiều, tái tạo, chuyển đổi và các loại khối lượng của các hoạt động từng yếu tố
- 应用广播(Broadcasting) quy tắc, trong trường hợp không sao chép dữ liệu để thực hiện vận hành đối với lượng của các hình dạng khác nhau
- 编写用于 điểm积、矩阵乘法、外积和批量运算的爱因斯坦求和(Einstein Summation, Einsum) biểu thức
- 追踪多头注意力(Multi-Head Attention) từng bước của hình dạng xác thực张量

## 问题(Vấn đề)

Bạn xây dựng một Transformer, trước hướng truyền tải (Forward Pass) trông không có vấn đề.`RuntimeError: mat1 and mat2 shapes cannot be multiplied (32x768 and 512x768)` Bạn 着这些形状,尝试转置,结果又提示 `Expected 4D input (got 3D input)`✿ Bạn thêm một lần không ép, ở những nơi khác lại xuất hiện sai ✿

形状错误 là những thiếu sót phổ biến nhất trong mã học sâu. Từ khái niệm không khó: mỗi loại vận hành đều có hình dạng ràng buộc (Shape Contract), nhưng vấn đề sẽ nhanh chóng chồng lên. Transformer sẽ được tái tạo, chuyển đặt và phát sóng hàng chục lần, một axes弄错就会引发连锁错误.

Các mô hình RGB của 2 bộ xử lý vật thể có hai quan hệ, nhưng dữ liệu thực không thể được đưa vào cấu trúc hai chiều.`(32, 3, 224, 224)`◊ có 12 đầu tự chú ý (Self-Attention) cũng là 4 chiều:`(batch, heads, seq_len, head_dim)`◊ Bạn cần một cấu trúc dữ liệu có thể được mở rộng đến bất kỳ chiều kích nào, và hoạt động của nó có thể được kết hợp rõ ràng trên tất cả các chiều kích.

## 核心概念 (Phái niệm)

### 什么是张量(What is a tensor)

张量 là một tập hợp số lượng nhiều chiều của các loại dữ liệu thống nhất.**阶（Rank 或 Order）**, mỗi dimension được gọi là**轴（Axis）****形状（Shape）**Đó là một nhóm, có thể được xem như là một nhóm lớn.

```mermaid
graph LR
    S["标量（Scalar）<br/>0 阶<br/>形状: ()"] --> V["向量（Vector）<br/>1 阶<br/>形状: (3,)"]
    V --> M["矩阵（Matrix）<br/>2 阶<br/>形状: (2,3)"]
    M --> T3["三维张量<br/>3 阶<br/>形状: (2,2,2)"]
    T3 --> T4["四维张量<br/>4 阶<br/>形状: (B,C,H,W)"]
```

Tổng số nguyên tố = các kích thước lớn của số lượng.`(2, 3, 4)`包含 $2 \cdot 3 \cdot 4 = 24$个元素.

### 张量形状 trong 深度学习 (tình hình căng thẳng trong học tập sâu)

Theo quy tắc, các loại dữ liệu khác nhau đối phó với hình dạng khối lượng cụ thể.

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

PyTorch sử dụng NCHW (NCHW) (Thanh nhất đường, kênh- Đầu tiên) (TensorFlow) (默认使用 NHWC) (Thanh cuối đường, kênh- Cuối cùng) (布局不匹配会导致不易察觉性能下降或错误)

### 内存布局如何工作(Làm thế nào bộ nhớ bố trí hoạt động)

2D số trong bộ nhớ là một chuỗi các chữ cái.**步幅（Strides）**Nói cho anh biết, mỗi bước di chuyển cần phải nhảy qua bao nhiêu yếu tố.

```mermaid
graph LR
    subgraph "行优先（Row-major，C 顺序）"
        R["a b c d e f<br/>步幅: (3, 1)"]
    end
    subgraph "列优先（Column-major，F 顺序）"
        C["a d b e c f<br/>步幅: (1, 2)"]
    end
```

转置(Transpose) không di chuyển dữ liệu, mà thay vào đó trao đổi bước幅, làm cho张量变为**非连续（Non-contiguous）**: Các yếu tố trong trong trong không còn gần nhau nữa.

### 广播规则(Công tắc phát sóng)

广播让你无需复制数据就能运算对不同形状的张量进行运算.

```text
张量 A:       (8, 1, 6, 1)
张量 B:          (7, 1, 5)
补齐后的 B:   (1, 7, 1, 5)
结果:         (8, 7, 6, 5)
```

### Einsum:通用张量运算 ((Einsum: hoạt động tensor phổ quát)

爱因斯坦求和用字母标记每个轴── xuất hiện trong输入, nhưng chưa xuất hiện trong输出轴会被求和; đồng thời xuất hiện trong输出轴则保留──

```mermaid
graph LR
    subgraph "矩阵乘法（matmul）: ik,kj -> ij"
        A["A(I,K)"] --> |"沿 k 求和"| C["C(I,J)"]
        B["B(K,J)"] --> |"沿 k 求和"| C
    end
```

关键模式:`i,i->`(点积,Dot Product)`i,j->ij`(外积,Sản phẩm bên ngoài)`ii->`(迹, dấu vết)`ij->ji`(đổi đặt)`bij,bjk->bik`(Bản lượng矩阵乘法, Batch Matmul)`bhtd,bhsd->bhts`(注意力分数)

```figure
tensor-broadcast
```

## 动手实现(Construit It)

代码 nằm ở `code/tensors.py` Mỗi bước đều đối phó với sự thực hiện của chúng.`code/tensors.ts`Trong phiên bản TypeScript 移植 sẽ in cùng một đầu ra.

```bash
python3 code/tensors.py
npx tsx code/tensors.ts
```

### 第 1 步:张量存储与步幅(Bước 1: Tăng suất lưu trữ và bước)

张量存储 một danh sách số lượng 平 và hình dạng dữ liệu.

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

Đối với hình dạng`(3, 4)`, bước幅 là `(4, 1)`: trước bước nhảy qua 4 yếu tố, trước bước nhảy qua 1 yếu tố.

### 第 2 步:重塑、压缩和扩维(Bước 2: Tạo lại, nén, nén)

重塑(Reshape) thay đổi hình dạng mà không thay đổi trình tự các nguyên tố.`-1`, có thể tự động xác định kích thước này.

```python
t = Tensor(list(range(12)), shape=(2, 6))
r = t.reshape((3, 4))
r = t.reshape((-1, 3))
```

压缩(Squeeze)移除大小为 1 的轴,扩维(Unsqueeze)则插入一个这样的轴――扩维对广播至关重要:将偏置向量 `(D,)`Tăng đến dữ liệu hàng`(B, T, D)`上, cần phải mở rộng nó cho `(1, 1, D)`

```python
t = Tensor(list(range(6)), shape=(1, 3, 1, 2))
s = t.squeeze()
v = Tensor([1, 2, 3])
u = v.unsqueeze(0)
```

### 第 3 步:转置与轴置换(Bước 3: Chuyển và chuyển giao)

转置交换两个轴──轴置换(Permute) tái排列所有轴──转换 giữa NHWC và NHWC就是这样完成──

```python
mat = Tensor(list(range(6)), shape=(2, 3))
tr = mat.transpose(0, 1)

t4d = Tensor(list(range(24)), shape=(1, 2, 3, 4))
perm = t4d.permute((0, 2, 3, 1))
```

转置或轴置后,张量在内存中不再连续.`view`会失败,应改用 `reshape`hoặc đầu tiên调用`.contiguous()`

### 第 4 步:逐元素运算与归约(Bước 4: Các hoạt động và giảm tính theo các yếu tố)

逐元素运算                                                                                                                                                                                                                                                             

```python
a = Tensor([[1, 2], [3, 4]])
b = Tensor([[10, 20], [30, 40]])
c = a + b
d = a * 2
s = a.sum(axis=0)
```

卷积神经网络 (CNN) trong toàn局平均池化 (Global Average Pooling):`(B, C, H, W).mean(axis=[2, 3])` tạo ra `(B, C)`◊ trình tự trong xử lý ngôn ngữ tự nhiên:`(B, T, D).mean(axis=1)` tạo ra `(B, D)`

### 第 5 步: sử dụng NumPy 广播(Bước 5: Truyền thông với NumPy)

`demo_broadcasting_numpy()`函数 nằm trong `tensors.py`, cho thấy mô hình cốt lõi.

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

通过广播计算两两距离:将 `(M, 2)`重塑为 `(M, 1, 2)`,将 `(N, 2)`重塑为 `(1, N, 2)`, đằng sau phases reduce、平方、 along the last axis of query and、开平方── kết quả hình dạng là`(M, N)`

### 第 6 步:Einsum 运算(Bước 6: Các hoạt động Einsum)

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

Chi phí tính toán của hợp đồng là số lượng lớn của tất cả các chỉ số, bao gồm cả chỉ số dự trữ và yêu cầu.$B=32$$I=128$$J=64$$K=128$của `bij,bjk->bik`, cần $32 \cdot 128 \cdot 64 \cdot 128 = 33{,}554{,}432$Lần thứ hai là...

### 第 7 步: Thông qua một số 实现注意力机制(Bước 7: Cơ chế chú ý thông qua một số)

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

Mỗi bước là张量运算:投影(通过 einsum 进行矩阵乘法) 、拆分注意力头(重塑 + 转置) 、计算注意力分数(通过 einsum 进行批量矩阵乘法) 、加权求和(通过 einsum 进行批量矩阵乘法) 、合并注意力头(转置 + 重塑) 、输出投影(通过 einsum 进行矩阵乘法) ⋅

## 实际应用( Sử dụng nó)

### Từ零实现 với NumPy đối với(Scratch vs NumPy)

| 运算 | 从零实现（Tensor 类） | NumPy |
|---|---|---|
| 创建 | `Tensor([[1,2],[3,4]])` | `np.array([[1,2],[3,4]])` |
| 重塑 | `t.reshape((3,4))` | `a.reshape(3,4)` |
| 转置 | `t.transpose(0,1)` | `a.T` 或 `a.transpose(0,1)` |
| 压缩 | `t.squeeze(0)` | `np.squeeze(a, 0)` |
| 求和 | `t.sum(axis=0)` | `a.sum(axis=0)` |
| 爱因斯坦求和 | 不适用 | `np.einsum("ij,jk->ik", a, b)` |

### Từ零实现 với PyTorch đối với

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

PyTorch  tăng tự động yêu cầu hướng dẫn(Autograd) 、 hình dạng xử lý máy tính (GPU) hỗ trợ, cũng như thông qua được tối ưu hóa cơ bản线性代数子程序(Basis Linear Algebra Subprograms,BLAS) 内核──形状语义完全相同── hiểu từ phiên bản thực hiện零, hình dạng sai lầm của PyTorch cũng có thể nhìn hiểu──

### 将每个神经网络层视为张量运算 (Tất cả các lớp mạng thần kinh như một hoạt động tensor)

| 运算 | 张量形式 | Einsum |
|---|---|---|
| 线性层 | `Y = X @ W.T + b` | `"bd,od->bo"` + 偏置 |
| 注意力 QKV | `Q = X @ W_q` | `"btd,dh->bth"` |
| 注意力分数 | `Q @ K.T / sqrt(d)` | `"bhtd,bhsd->bhts"` |
| 注意力输出 | `softmax(scores) @ V` | `"bhts,bhsd->bhtd"` |
| 批量归一化（Batch Normalization） | `(X - mu) / sigma * gamma` | 逐元素运算 + 广播 |
| Softmax | `exp(x) / sum(exp(x))` | 逐元素运算 + 归约 |

## 交付成果(Ship It)

本课产出两个可复用提示词(Prompt):

1. **`outputs/prompt-tensor-shapes.md`**: dùng để điều tra hệ thống 张量形形不匹配的提示词──包含各类常见运算 ((mathmul,broadcast,cat,linear,Conv2d,BatchNorm,softmax) của bảng quyết định, cũng như sửa chữa các chương trình tìm kiếm表──

2. **`outputs/prompt-tensor-debugger.md`**Khi hình dạng sai cản trở tiến bộ, có thể dán vào bất kỳ AI trợ lý của phân đoạn điều chỉnh lời khuyên.

## 练习(Các bài tập)

1. **简单：重塑往返。**取形为 `(2, 3, 4)`ng lượng, sẽ tái tạo thành `(6, 4)`, tái biến为`(24,)`, cuối cùng biến đổi `(2, 3, 4)`❖ Bác ấn 平 dữ liệu, xác minh từng bước đều giữ nguyên tố theo thứ tự.

2. **中等：实现广播。**Vì vậy`Tensor`类添加 `broadcast_to(shape)`方法,将大小为 1 的维度扩展到目标形状――然后修改 `_elementwise_op`, làm cho nó trong vận hành trước tự động truyền hình.`(3, 1)`和 `(1, 4)`测试, kết quả nên được`(3, 4)`

3. **困难：从零构建 einsum。**实现基础的 `einsum(subscripts, *tensors)`函数, ít nhất ủng hộ điểm积(`i,i->`(i)  矩阵乘法`ij,jk->ik`(),`i,j->ij`) và chuyển`ij->ji`)──解析下标字符串,识别缩并索引,遍历所有索引组合──将结果与 `np.einsum`Đối với...

4. **困难：注意力形状追踪器。**编写一个函数,以 `batch_size``seq_len``embed_dim`和 `num_heads`Để nhập, in nhiều đầu tập trung vào từng bước hình dạng chính xác: nhập,Q/K/V  chiếu, tách ra, phân phân đầu, tập trung vào, trọng lượng, trọng lượng, quyền tăng, cùng đầu, đầu ra, đầu ra, đầu ra.`demo_attention_einsum()`                                                                                                                                                                                                                                                              

### 提示(Công cớ)

**练习 1。**Sử dụng `list(range(24))`Xây dựng 张量, để mỗi yếu tố có thể hiển thị vị trí của nó.`reshape`后,打印 `flatten().to_list()`Và kiểm tra xem nó vẫn theo thứ tự xếp hạng là 0 đến 23.

**练习 2。**Chỉ khi hai chiều kích lớn như vậy hoặc một trong số đó là 1 giờ, chiều kích này có thể được phát sóng, do đó kiểm tra trước quy tắc này, thất bại khi bỏ ra sai lầm.`(3, 1)`和 `(1, 4)`, kiểm tra kết quả của`[i][j]`项是否等于 `a[i][0] + b[0][j]`,并将完整结果与NumPy đối với

**练习 3。**按 `->`拆分下标── xuất hiện trong nhập nhưng không xuất hiện trong xuất hiện trong xuất hiện là tìm kiếm và chỉ mục, do đó qua mỗi chữ cái có giá trị lấy và kết quả sẽ được thêm vào vị trí xuất.`np.allclose(mine, np.einsum(...))`Trong các tập hợp nhỏ tự nhiên kiểm tra bốn tình huống này:

**练习 4。**Từ chú ý`embed_dim // num_heads`开始,并断言 `embed_dim % num_heads == 0`                                                                                                                                                                                                                                                              `(batch_size, num_heads, seq_len, seq_len)`, Xin hãy xem xét hình dạng này và`demo_attention_einsum()`mô hình của bản in để kiểm tra sản xuất của bạn.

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

## 延伸阅读(Vì tiếp tục đọc)

- [NumPy 广播](https://numpy.org/doc/stable/user/basics.broadcasting.html)Có chứa các quy tắc tiêu chuẩn về ví dụ có thể nhìn thấy
- [PyTorch 张量视图](https://pytorch.org/docs/stable/tensor_view.html): Khi nào bạn có thể sử dụng hình ảnh, khi nào bạn sẽ sao chép dữ liệu
- [einops](https://github.com/arogozhnikov/einops): Làm cho lượng tái tạo dễ đọc và an toàn hơn
- [图解 Transformer](https://jalammar.github.io/illustrated-transformer/): hình dạng khối lượng của dòng chảy trong quá trình quan tâm
- [NumPy 中的爱因斯坦求和](https://numpy.org/doc/stable/reference/generated/numpy.einsum.html):完整的 einsum 文档及示例
