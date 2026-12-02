# 线性方程组 (Linear Systems)

> Çözüm arayın .$Ax = b$Matematikte en eski sorunlardan biridir ve şu ana kadar da sinir ağının işleyişinde bulunmaktadır.

**Type:** Build
**Languages:** Python, TypeScript
**Prerequisites:** 第 1 阶段，第 01 课（线性代数直觉，Linear Algebra Intuition）、第 02 课（向量与矩阵，Vectors & Matrices）、第 03 课（矩阵变换，Matrix Transformations）
**Time:** ~120 分钟

## 学习目标(Eğitim hedefleri)

- kullanım带部分选主元的高斯消元法Gaussian Eliminasyon)$Ax = b$
- LU、QR 和 Cholesky kullanarak, matçları ayrıştırmak için bir biçim ayrıştırmak ve kendi uygulama durumlarını açıklamak
- 推导最小二乘法 (最小二乘法) 最小二乘法 (最小二乘法) 最小二乘法 (最小二乘法) 最小二乘法 (最小二乘法) 最小二乘法 (最小二乘法) 最小二乘法) 最小二乘法 (最小二乘法) 最小二乘法 (最小二乘法) 最小二乘法 (最小二乘法) 最小二乘法 (最小二乘法) 最小二乘法 (最小二乘法) 最小二乘法) 最小二乘法 (最小二乘法) 最小二乘法 (最小二乘法) 最小二乘法 (最小二乘法) 最小二乘法) 
- kullanma şartı sayı) Durum sayısı) teşhis hastalığı yöntemi,并应用正则化 (regularisation) 提高稳定性

## 问题背景 (Problem)

Her antrenman, her bir inceleme, her bir inceleme, her bir inceleme, her bir inceleme, her bir inceleme, her bir inceleme, her bir inceleme, her bir inceleme, her bir inceleme, her bir inceleme, her bir inceleme, her bir inceleme, her bir inceleme, her bir inceleme, her bir inceleme, her bir inceleme, her bir inceleme, her bir inceleme, her bir inceleme, her bir inceleme, her bir inceleme, her bir inceleme, her bir inceleme, her bir inceleme, her bir inceleme, her bir inceleme, her bir inceleme, her bir inceleme, her bir inceleme, her bir inceleme, her bir inceleme, her bir inceleme, her bir inceleme, her bir inceleme ve bir inceleme, her bir inceleme, her bir inceleme, her bir inceleme, her bir inceleme, her bir inceleme, her bir inceleme ve bir inceleme, bir inceleme, bir inceleme, bir inceleme, bir inceleme, bir inceleme, bir inceleme, bir inceleme, bir inceleme, bir inceleme, bir inceleme, bir inceleme, bir inceleme, bir bir bir inceleme, bir bir bir bir bir bir bir birleme, bir bir bir birleme, bir bir bir bir birleme, bir bir bir bir bir bir bir bir bir birleme, bir bir bir bir bir bir, bir, bir bir bir bir, bir, bir bir, bir, bir bir bir, bir, bir bir, bir, bir, bir, bir, bir, bir, bir, bir, bir, bir, bir, bir, bir, bir, bir, bir, bir, bir, bir, bir, bir, bir, bir, bir, bir, bir, bir, bir, bir, bir, bir, bir, bir, bir, bir, bir, bir, bir, bir, bir, bir, bir, bir, bir, bir, bir, bir, bir, bir, bir, bir, bir, bir, bir, bir, bir, bir, bir, bir, bir, bir, bir, bir, bir, bir, bir, bir, bir, bir, bir, bir, bir, bir, bir, bir, bir, bir, bir, bir, bir, bir, bir, bir, bir, bir, bir, bir, bir, bir,`y = Wx + b`, tüm hesaplama liniyel denklem grubunun bir tarafında bulunmaktadır. ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒                                                                                                                                                            

方程                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                           $Ax = b$- Hayır, hayır.$A$Bilinen bir dizi oluşturan bir matron,$b$Bilinen bir çıkış yapılandırma gücü,$x$Bu, beklenen belirsiz devre miktarı.$A$- Evet, evet.$b$- Hedefimiz,$x$Bu modelin tümü, aramak olarak sonuçlanabilir.$x$,使 $Ax$- En yakın olabildiğince .$b$- Evet.

Bu ders, bu denklemin çözümü için sıfırdan başlayan her türlü ana yöntemleri anlayacaktır. Bazı yöntemlerin neden hızlı olduğunu, diğerleri neden sabit olduğunu, bazı yöntemlerin neden sadece denklem denklemini işleyebileceğini, diğerlerinin neden aşırı denklem denklemini işleyebileceğini ve neden matronların koşullarının sayısı çözümün sonuçlarını anlamlı olup olmadığını belirleyeceğini anlayacaksınız.

## 核心概念(Köncept)

### Ax = b'nin几何意义(Ax = b'nin geometrik anlamı nedir)

线性方程组对应的几何解释──每个方程定义一个超平面 (超平面)  (Hyperplane),解就是所有超平面相交的点或点集──)

```
2x + y = 5          二维空间中的两条直线。
x - y  = 1          它们相交于 x=2, y=1。
```

```mermaid
graph LR
    A["2x + y = 5"] --- S["解：(2, 1)"]
    B["x - y = 1"] --- S
```

Üç tür durum ortaya çıkabilir:

```mermaid
graph TD
    subgraph "唯一解"
        A1["直线相交于一点"]
    end
    subgraph "无解"
        A2["直线平行，没有交点"]
    end
    subgraph "无穷多解"
        A3["直线重合，线上每个点都是解"]
    end
```

Bu da tek anlamı.$A$Çözüm: Çözüm: Çözüm: Çözüm: Çözüm: Çözüm: Çözüm: Çözüm: Çözüm: Çözüm: Çözüm: Çözüm: Çözüm: Çözüm: Çözüm: Çözüm: Çözüm: Çözüm: Çözüm: Çözüm: Çözüm: Çözüm: Çözüm: Çözüm: Çözüm: Çözüm: Çözüm: Çözüm: Çözüm: Çözüm: Çözüm: Çözüm: Çözüm: Çözüm: Çözüm: Çözüm: Çözüm: Çözüm: Çözüm: Çözüm: Çözüm: Çözüm: Çözüm: Çözüm: Çözüm: Çözüm: Çözüm: Çözüm: Çözüm: Çözüm: Çözüm: Çözüm: Çözüm: Çözüm: Çözüm: Çözüm: Çözüm: Çözüm: Çözüm: Çözüm: Çözüm: Çözüm: Çözüm: Çözüm: Çözüm: Çözüm: Çözüm: Çözüm: Çözüm: Çözüm: Çözüm: Çözüm: Çözüm: Çözüm: Çözüm: Çözüm: Çözüm: Çözüm: Çözüm: Çözüm: Çözüm: Çözüm: Çözüm: Çözüm: Çözüm: Çözüm: Çözüm: Çözüm: Çözüm: Çözüm: Çözüm: Çözüm: Çözüm: Çözüm: Çözüm: Çözüm: Çözüm: Çözüm: Çözüm: Çözüm: Çözüm: Çözüm: Çözüm: Çözüm: Çözüm: Çözüm: Çözüm: Çözüm: Çözüm: Çözüm: Çözüm: Çözüm: Çözüm: Çözüm: Ç Ç Ç Ç Ç Ç Ç Ç Ç Ç Ç Ç Ç Ç Ç Ç Ç Ç Ç Ç Ç Ç Ç Ç Ç Ç Ç Ç Ç Ç Ç Ç Ç Ç Ç Ç Ç Ç Ç Ç Ç Ç Ç Ç Ç Ç Ç Ç Ç Ç Ç Ç Ç Ç$A$存在零空间 (零空间) ◊Machine Learning,ML) sorunu  has no exact solution 'a aittir, çünkü 方程数 (r) DATA point (r) ∈ {\\displaystyle \mathbb {\\mathbb {\\mathbb {\\mathbb {\\mathbb {\\mathbb {\\mathbb {\\mathbb {mathbb {mathbb {mathbb {mathbb {mathbb {mathbb {mathbb {mathbb {mathbb {mathbb {mathbb}}}} }) }} }} }} }} }} }} }} }} }} }} }} }} }} }} }} }} }} }} }} }} }} }} }} }} }} }} }} }} }} }} }} }} }} }} }} }} }} }} }} }} }} }} }} }} }} }} }} }} }} }} }} }} }} }} }} }} }} }} }} }} }} }} }} }} }} }} }} }} }} }} }} }} }} }} }} }} }} }} }} }} }} }} }} }} }} }} }} }} }} }} }} }} }} }} }} }} }} }} }} }} }} }} }} }} }} }} }} }} }} }} }} }} }} }} }} }} }} }} }} }} }} }} }} }} }} }} }} }} }} }} }} }} }} }} }} }} }} }} }} }} }} }} }} }} }} }} }} }} }} }} }} }} }} }} }} }} }} }} }} }} }} }} }} }} }} }} }} }} }} }} }} }} }} }} }} }} }} }} }} }} }} }} }} }} }} }} }} }} }} }} }} }} }} }}

### 列视角与行视角(Sütun resmi vs satır resmi)

İki açıdan anlayabiliriz.$Ax = b$- Evet.

**行视角（Row Picture）。** $A$Her satır bir denklem tanımlar, her denklem bir süper düzlemle karşı karşıya, çözümü ortak bir arada konumlarıdır.

**列视角（Column Picture）。** $A$Bu sayede, her bir dizi bir yöntemi oluşturur.$A$Nasıl bir yapı elde edebilirsiniz?$b$- Ne ?

```
A = | 2  1 |    b = | 5 |
    | 1 -1 |        | 1 |

行视角：联立求解 2x + y = 5 和 x - y = 1。

列视角：寻找 x1, x2，使得：
  x1 * [2, 1] + x2 * [1, -1] = [5, 1]
  2 * [2, 1] + 1 * [1, -1] = [4+1, 2-1] = [5, 1]   验证成立。
```

列视角更为根本──如果 $b$位于 $A$Çekilme: Çekilme: Çekilme: Çekilme: Çekilme: Çekilme: Çekilme: Çekilme: Çekilme: Çekilme: Çekilme: Çekilme: Çekilme: Çekilme: Çekilme: Çekilme: Çekilme: Çekilme: Çekilme: Çekilme: Çekilme: Çekilme: Çekilme: Çekilme: Çekilme: Çekilme: Çekilme: Çekilme: Çekilme: Çekilme: Çekilme: Çekilme: Çekilme: Çekilme: Çekilme: Çekilme: Çekilme: Çekilme: Çekilme: Çekilme: Çekilme: Çekilme: Çekilme: Çekilme: Çekilme: Çekilme: Çekilme: Çekilme: Çekilme: Çekilme: Çekilme: Çekilme: Çekilme: Çekilme: Çekilme: Çekilme: Çilme: Çilme: Çilme: Çilme: Çilme: Çilme: Çilme: Çilme: Çilme Çilme Çilme Çilme Çilme Çilme Çilme Çilme Çil: Çilme Çilme Çilme Çilme Çil: Çilme Çilme Çilme Çil: Çilme Çilme Çilme Çil: Çilme Çil: Çilme Çilme Çil: Çilme Çilme Çil Çil Çilme Çil Ç Ç Ç Ç Ç Ç Ç Ç Ç Ç Ç Ç Ç Ç Ç Ç Ç Ç Ç Ç Ç Ç Ç Ç Ç Ç Ç Ç Ç Ç Ç Ç Ç Ç Ç Ç Ç Ç Ç Ç Ç Ç Ç Ç Ç Ç Ç Ç Ç Ç Ç Ç Ç Ç Ç Ç Ç Ç Ç Ç Ç Ç Ç Ç Ç Ç Ç Ç Ç Ç Ç Ç Ç Ç Ç Ç Ç Ç Ç Ç Ç Ç Ç Ç Ç Ç Ç Ç Ç Ç Ç Ç Ç Ç Ç Ç Ç Ç Ç Ç Ç Ç$b$Son nokta... son nokta... en az iki katlı çözüme...

### 高斯消元法 (Gaussian ortadan kaldırılması)

Yüksek bir nüfusluk.$Ax = b$转换为上三角方程组 $Ux = c$Bu en doğrudan yöntemdir.

算法如下:

```
1. 对每一列 k（主元列）：
   a. 在第 k 列中，从第 k 行起向下寻找最大的元素（部分选主元）。
   b. 将该行与第 k 行交换。
   c. 对第 k 行下方的每一行 i：
      - 计算乘数 m = A[i][k] / A[k][k]
      - 从第 i 行减去第 k 行的 m 倍。
2. 回代：从最后一个方程开始向上求解。
```

Örnek:

```
原始方程组：
| 2  1  1 | 8 |       R2 = R2 - (2)R1     | 2  1   1 |  8 |
| 4  3  3 |20 |  -->  R3 = R3 - (1)R1 --> | 0  1   1 |  4 |
| 2  3  1 |12 |                            | 0  2   0 |  4 |

                       R3 = R3 - (2)R2     | 2  1   1 |  8 |
                                       --> | 0  1   1 |  4 |
                                           | 0  0  -2 | -4 |

回代：
  -2 * x3 = -4    -->  x3 = 2
  x2 + 2  = 4     -->  x2 = 2
  2*x1 + 2 + 2 = 8 --> x1 = 2
```

Yüksek giderler$O(n^3)$Sonraki işlemler için.$1000 \times 1000$Bu bir uçak için çok hızlı bir hızdır.$A$                                                                                                                                                                                                                                                              

### 部分选主元的重要性(Bölümlü dönüşüm: neden önemli)

Seçimsiz bir başvuruda, yüksek tüketim başarısız olabilir veya anlamsız sonuçlar doğurabilir.

```
不合适的主元：                   使用部分选主元：
| 0.001  1 | 1.001 |            先交换行：
| 1      1 | 2     |            | 1      1 | 2     |
                                 | 0.001  1 | 1.001 |
m = 1/0.001 = 1000              m = 0.001/1 = 0.001
R2 = R2 - 1000*R1               R2 = R2 - 0.001*R1
| 0.001  1     | 1.001   |      | 1      1     | 2     |
| 0     -999   | -999.0  |      | 0      0.999 | 0.999 |

x2 = 1.000（正确）              x2 = 1.000（正确）
x1 = (1.001 - 1)/0.001          x1 = (2 - 1)/1 = 1.000（正确）
   = 0.001/0.001 = 1.000        乘数较小，因此稳定。
```

Sınırlı bir floating point çalışmasında, seçilmeyen mainun versiyonu geçerli bir rakam kaybedebilir. Seçim yapanın bir kısmı her zaman kullanılabilir en büyük mainunu seçer. Bu nedenle hatalar mümkün olduğunca küçüktür.

### LU 分解(LU parçalanması)

- Hayır .$A$Çözüm için aşağı üç köşesi$L$和上三角矩阵 $U$- ...$A = LU$- Evet.$L$存储高斯消元 sürecinde çarpma sayısı,$U$则是消元后的结果──

```
A = L @ U

| 2  1  1 |   | 1  0  0 |   | 2  1   1 |
| 4  3  3 | = | 2  1  0 | @ | 0  1   1 |
| 2  3  1 |   | 1  2  1 |   | 0  0  -2 |
```

Neden dağılıp yok edilmek için?$L$和 $U$后, yeni bir şekilde $b$Çözüm arayın .$Ax = b$Sadece ihtiyacım var.$O(n^2)$- ...

```math
\begin{aligned}
Ax &= b \\
LUx &= b \\
&\text{Let } y = Ux\text{:} \\
Ly &= b \quad \text{(forward substitution, } O(n^2)\text{)} \\
Ux &= y \quad \text{(back substitution, } O(n^2)\text{)}
\end{aligned}
```

$O(n^3)$Bu yüzden, bu da bir kez yapılması gereken bir şey.$O(n^2)$ Eğer bir kişiye ihtiyaç varsa $A$Farklı.$b$求解 1000 个方程组,LU 将总工作量降低1000/3倍

Seçimlerin bir kısmını kullanırken, elde edersin.$PA = LU$, içinden $P$Evet, bu bir değişim.

### QR 分解(QR parçalanması)

QR 分解将 $A$分解为正交矩阵 (Düzgün Matrix)$Q$和上三角矩阵 $R$- ...$A = QR$- Evet.

Doğru bir şekilde karşılayacağım.$Q^T Q = I$, her sırada standart doğru çarpma miktarı vardır.$Q$Uzunluğu ve açısını tutmak için.

```
A = Q @ R

Q 的各列标准正交：Q^T Q = I
R 为上三角矩阵

求解 Ax = b：
  QRx = b
  Rx = Q^T b    （只需乘以 Q^T，无需求逆）
  回代求得 x。
```

                                                                                                                                                                                                                                                              $Q$- ...

```
给定 A 的各列 a1, a2, ...：

q1 = a1 / ||a1||

q2 = a2 - (a2 . q1) * q1        （减去在 q1 上的投影）
q2 = q2 / ||q2||                （归一化）

q3 = a3 - (a3 . q1) * q1 - (a3 . q2) * q2
q3 = q3 / ||q3||

R[i][j] = qi . aj    for i <= j
```

Her adımdan önce her şey kayboldu.$q$Yönlü yönlü yönlü yönlü yönlü yönlü yönlü yönlü yönlü yönlü yönlü yönlü yönlü yönlü yönlü yönlü yönlü yönlü yönlü yönlü yönlü yönlü yönlü yönlü yönlü yönlü yönlü yönlü yönlü yönlü yönlü yönlü yönlü yönlü yönlü yönlü yönlü yönlü yönlü yönlü yönlü yönlü yönlü yönlü yönlü yönlü yönlü yönlü yönlü yönlü yönlü yönlü yönlü yönlü yönlü yönlü yönlü yönlü yönlü yönlü yönlü yönlü yönlü yönlü yönlü yönlü yönlü yönlü yönlü yönlü yönlü yönlü yönlü yönlü yönlü yönlü yönlü yönlü yönlü yönlü yönlü yönlü yönlü yönlü yönlü yönlü yönlü yönlü yönlü yönlü yönlü yönlü yönlü yönü.

### Cholesky 分解(Cholesky parçalanması)

- Evet .$A$"Büyük"$A = A^T$) ve doğruluğu belirlenir (,) tüm özelliklerin değerleri normal olarak doğruluğa ulaşırken, bunları  olarak ayırılabilir.$A = L L^T$, içinden $L$Bu Cholesky'nin çözümü.

```
A = L @ L^T

| 4  2 |   | 2  0 |   | 2  1 |
| 2  5 | = | 1  2 | @ | 0  2 |

L[i][i] = sqrt(A[i][i] - sum(L[i][k]^2 for k < i))
L[i][j] = (A[i][j] - sum(L[i][k]*L[j][k] for k < j)) / L[j][j]    for i > j
```

Cholesky'nin hızı LU'nun iki katıdır, sadece depolama alanının yarısını gerektirir. Sadece düz düz düz matronlar için uygundur, ancak bu tür matronlar sıkça ortaya çıkar:

- 协方差矩阵对称半正定矩阵,正则化后为正定矩阵.
- Yüksek süreçte nükleer matron doğru sabit matron olarak adlandırılır.
- 凸関数在最小值处的海森矩阵 (Hessian) =对称正定矩阵 (正定矩阵)
- $A^T A$始终对称半正定──

Yüksek bir süreçte, önce Cholesky'yi kullanarak nükleer matronları çözdüm.$K$, yeniden çözülmek için$K \alpha = y$Cholesky ∈ Ç Ç Ç Ç Ç Ç Ç Ç Ç Ç Ç Ç Ç Ç Ç Ç Ç Ç Ç Ç Ç Ç Ç Ç Ç Ç Ç Ç Ç Ç Ç Ç Ç Ç Ç Ç Ç Ç Ç Ç Ç Ç Ç Ç Ç Ç Ç Ç Ç Ç Ç Ç Ç Ç Ç Ç Ç Ç Ç Ç Ç Ç Ç Ç Ç Ç Ç Ç Ç Ç Ç Ç Ç Ç Ç Ç Ç Ç Ç Ç Ç Ç Ç Ç Ç Ç Ç Ç Ç Ç Ç Ç Ç Ç Ç Ç Ç Ç Ç Ç Ç Ç Ç Ç Ç Ç Ç Ç Ç Ç Ç Ç Ç Ç Ç Ç Ç Ç Ç Ç Ç Ç Ç Ç Ç Ç Ç Ç Ç Ç Ç Ç Ç Ç Ç Ç Ç Ç Ç Ç Ç Ç Ç Ç Ç Ç Ç Ç Ç Ç Ç Ç Ç Ç Ç Ç Ç Ç Ç Ç Ç Ç Ç Ç Ç Ç Ç Ç Ç Ç Ç Ç Ç Ç Ç Ç Ç Ç Ç Ç Ç Ç Ç Ç Ç Ç Ç Ç Ç Ç Ç Ç Ç Ç Ç Ç Ç Ç Ç Ç Ç Ç Ç Ç Ç Ç Ç Ç Ç Ç Ç Ç Ç Ç Ç Ç Ç Ç Ç Ç Ç Ç Ç Ç Ç Ç Ç Ç Ç Ç Ç Ç Ç Ç Ç Ç Ç Ç Ç Ç Ç Ç Ç Ç Ç Ç Ç Ç Ç Ç Ç Ç Ç Ç Ç Ç Ç Ç Ç Ç Ç Ç Ç Ç Ç Ç Ç Ç Ç Ç Ç Ç Ç Ç Ç Ç Ç Ç Ç Ç Ç Ç Ç Ç Ç Ç Ç Ç Ç Ç Ç Ç Ç Ç Ç Ç Ç Ç Ç Ç Ç Ç Ç Ç Ç Ç Ç Ç Ç Ç Ç Ç Ç Ç Ç Ç Ç Ç Ç Ç Ç Ç Ç Ç Ç Ç Ç Ç Ç Ç Ç Ç Ç Ç Ç Ç Ç Ç Ç Ç Ç Ç Ç Ç Ç Ç Ç Ç Ç Ç Ç Ç Ç Ç Ç Ç Ç Ç Ç Ç Ç Ç Ç Ç Ç Ç Ç Ç Ç Ç Ç Ç Ç Ç Ç Ç Ç Ç Ç Ç Ç Ç Ç Ç Ç Ç Ç Ç Ç Ç Ç Ç Ç Ç Ç Ç Ç Ç Ç Ç Ç Ç Ç Ç Ç Ç Ç Ç Ç Ç Ç Ç Ç Ç Ç Ç Ç Ç Ç Ç Ç Ç Ç Ç Ç Ç Ç Ç Ç Ç Ç Ç Ç Ç Ç Ç Ç Ç Ç Ç Ç Ç Ç Ç Ç Ç Ç Ç Ç Ç Ç Ç Ç Ç Ç Ç Ç Ç Ç Ç Ç Ç Ç Ç Ç Ç Ç Ç Ç Ç Ç Ç Ç Ç Ç Ç Ç Ç Ç Ç Ç Ç Ç Ç Ç Ç Ç Ç Ç Ç Ç Ç Ç Ç Ç Ç Ç Ç Ç Ç Ç Ç Ç Ç Ç$\log \det(K) = 2 \sum \log(\mathop{\mathrm{diag}}(L))$- Evet.

### 最小二乘:Ax = b 没有精确解时(En az kare: Ax = b'nin tam çözümü olmadığı zaman)

Eğer $A$Çı$m \times n$Ve$m > n$(eğlence sayısı bilinmeyen sayıdan fazla), bu eğlence grubu çok kesin bir şekilde belirlenmiştir, kesin bir çözüm yok.

```
最小化 ||Ax - b||^2

这是残差的平方和：
  sum((A[i,:] @ x - b[i])^2 for i in range(m))
```

En küçük değer, normal yöntemi yerine getirmek için:

```math
A^T A x = A^T b
```

推导:展开 $\lVert Ax - b \rVert^2 = (Ax - b)^T (Ax - b) = x^T A^T A x - 2 x^T A^T b + b^T b$- Evet.$x$求梯度并令其为零:$2 A^T A x - 2 A^T b = 0$- Evet.

```
原始方程组（超定，4 个方程、2 个未知量）：
| 1  1 |         | 3 |
| 1  2 | x     = | 5 |       不存在同时满足全部 4 个方程的精确 x。
| 1  3 |         | 6 |
| 1  4 |         | 8 |

正规方程：
A^T A = | 4  10 |    A^T b = | 22 |
        | 10 30 |            | 63 |

求解：x = [1.5, 1.7]

这就是线性回归。x[0] 是截距，x[1] 是斜率。
```

### 正规方程就是线性回归 (normal denklemler = doğrusal geri dönüş)

 İkisinin karşılığı kesin                                                                                                                                                                                                                                                             $X$Bu, bir örnekle karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı$y$Her elementin bir örneğe göre yüklemesi ve ağırlığı var.$w$满足:

```math
\begin{aligned}
X^T X w &= X^T y \\
w &= (X^T X)^{-1} X^T y
\end{aligned}
```

İşte bu, bir bağlantı yoluyla dönüşümün kapalı çözümü.`sklearn.linear_model.LinearRegression.fit()`Singular Value Decomposition,SVD) hesaplama fiyatı sonuçları

给矩阵加上正则项 $\lambda I$,就得到回归 (Ridge Geri dönüşü):

```math
\begin{aligned}
(X^T X + \lambda I) w &= X^T y \\
w &= (X^T X + \lambda I)^{-1} X^T y
\end{aligned}
```

Normalleşme, matronun koşullarını iyileştirdi, tersine daha kolay bir şekilde daha yüksek bir hassaslığa ulaştı ve ağırlığı sıfıra küçültmek için aşırı uyumlu olmaktan kaçındı.$\lambda > 0$时,矩阵 $X^T X + \lambda I$始终对称正定, bu yüzden Cholesky'yi kullanmak için çözüm bulabiliriz.

### - Yalancı tersine.

伪逆                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                           $A^+$Bu, bir diğer yönlü yönlü yönlü yönlü yönlü yönlü yönlü yönlü yönlü yönlü yönlü yönlü yönlü yönlü yönlü yönlü yönlü yönlü yönlü yönlü yönlü yönlü yönlü yönlü yönlü yönlü yönlü yönlü yönlü yönlü yönlü yönlü yönlü yönlü yönlü yönlü yönlü yönlü yönlü yönlü yönlü yönlü yönlü yönlü yönlü yönlü yönlü yönlü yönlü yönlü yönlü yönlü yönlü yönlü yönlü yönlü yönlü yönlü yönlü yönlü yönlü yönlü yönlü yönlü yönlü yönlü yönlü yönlü yönlü yönlü yönlü yönlü yönlü yönlü yönlü yönlü yönlü yönlü yönlü yönlü yönlü yönlü yönlü yönlü yönlü yönlü yönlü yönlü yönlü yönlü yönlü yönlü yönlü yönlü yönlü yönlü yönlü yönlü yönlü yönlü yönlü yönlü yönlü yönlü yönlü yönlü yönlü yönlü yönlü yönlü yönlü yönlü yönlü yönü yönlü yönü yönü yönü yönü yönü yönü yönü yönü yönü yönü yönü yönü yönü yönü yönü yönü yönü yönü yönü yönü yönü yönü yönü yönü yönü yönü yönü yönü yönü yönü yönü yönü yönü yönü yönü yönü yönü yönü yönü yönü yönü yönü yönü yönü yönü yönü yönü yönü yönü yönü yönü yönü yönü yönü yönü yönü yönü yönü yönü yönü yönü yönü yönü yönü yönü yönü yönü yönü yönü yönü yönü yönü yönü yönü yönü yönü yönü yönü yönü yönü yönü yönü yönü yönü yönü yönü yönü yönü yönü yönü yönü yönü yönü yönü yönü yönü yönü yönü yönü yönü yönü yönü yönü yönü yönü yönü yönü yönü yönü yönü yönü yönü yönü yönü yönü yönü yönü yönü yönü yönü yönü yönü yönü yönü yönü yönü yönü yönü yönü yönü yönü yönü yönü yönü yönü yönü yönü yönü$A$- ...

```math
\begin{aligned}
x &= A^+ b \\[4pt]
\text{where } A^+ &= V \Sigma^+ U^T \quad \text{(computed via SVD)}
\end{aligned}
```

Her bitkin değerini bir daha değiştirmek, sonuçları yeniden değiştirmek, elde etmek.$\Sigma^+$若 $A = U \Sigma V^T$,则 $A^+ = V \Sigma^+ U^T$- Evet.

```
A = U Sigma V^T        (SVD)

Sigma = | 5  0 |       Sigma+ = | 1/5  0  0 |
        | 0  2 |                | 0  1/2  0 |
        | 0  0 |

A+ = V Sigma+ U^T
```

伪逆给出最小范数的最小二乘解──:
- 唯一解:$A^+ b$- Çözümünü söyle.
- Çözüm:$A^+ b$En az iki katı çözün.
- 无穷多解:$A^+ b$- Ver .$\lVert x \rVert$En küçük çözüm.

NumPy'nin `np.linalg.lstsq`和 `np.linalg.pinv`İçeride hep SVD kullanıyoruz.

### 条件数(Şartlık numarası)

条件数 输入微小变化 karşı hassasiyetini ölçmek 矩阵$A$Şartları:

```math
\kappa(A) = \lVert A \rVert \cdot \lVert A^{-1} \rVert = \frac{\sigma_{\max}}{\sigma_{\min}}
```

İçlerinden $\sigma_{\max}$和 $\sigma_{\min}$                                                                                                                                                                                                                                                              

```
良态（kappa ~ 1）：                  病态（kappa ~ 10^15）：
b 的微小变化 -->                     b 的微小变化 -->
x 的微小变化                         x 的巨大变化

| 2  0 |   kappa = 2/1 = 2          | 1   1          |   kappa ~ 10^15
| 0  1 |   可以可靠求解             | 1   1+10^(-15) |   解毫无意义
```

经验法则:
- $\kappa < 100$Bu konuda güvenilir bir çözüm bulunur.
- $\kappa \approx 10^k$Bu da bir büyük kayıp .$k$位精度──
- $\kappa \approx 10^{16}$(Float64):解無意,矩阵实际上已近似奇异──

Makineler öğrenirken, özellikler neredeyse ortak bir şekilde ortaya çıkıyor.$\lambda I$)                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                             $\sigma_{\max} / \sigma_{\min}$                                                                      $(\sigma_{\max} + \lambda) / (\sigma_{\min} + \lambda)$- Evet.

### 代方法:共梯度法 (Iteratif yöntemler: konjugat gradient)

代法 çok büyük bir nadirluk biriminin (数百万未知量),LU veya Cholesky gibi doğrudan yasal maliyetleri çok yüksek.

共梯度法(Conjugate Gradient,CG) için kullanılır$A$Doğru zamanlama için.$Ax = b$                                                                                                                                                                                                                                                              $n$Sonra da bir çözüm buluruz.$A$Özellikleri toplanır, genellikle daha hızlı kazanılır.

```
算法概要：
  x0 = 初始猜测（通常为零）
  r0 = b - A x0           （残差）
  p0 = r0                 （搜索方向）

  对 k = 0, 1, 2, ...：
    alpha = (rk . rk) / (pk . A pk)
    x_{k+1} = xk + alpha * pk
    r_{k+1} = rk - alpha * A pk
    beta = (r_{k+1} . r_{k+1}) / (rk . rk)
    p_{k+1} = r_{k+1} + beta * pk
    若 ||r_{k+1}|| < tolerance：停止
```

CG'nin uygulamaları şunları içerir:
- Büyük ölçekli optimization (Newton-CG  metodu)
- 求解偏微分方程 (PDE) 离散得到的方程组
- 核矩阵太大、无法分解的核方法
- 其他代求解器的预条件处理(Ön koşullandırma)

                                                                                                                                                                                                                                                              

### 总览:何时选择哪种方法 (Bütün resim: hangi yöntem ne zaman)

| 方法 | 要求 | 成本 | 使用场景 |
|--------|-------------|------|----------|
| 高斯消元法 | 非奇异方阵 $A$ | $O(n^3)$ | 一次性求解方阵方程组 |
| LU 分解 | 非奇异方阵 $A$ | $O(n^3)$ 分解 + $O(n^2)$ 求解 | 对同一个 $A$ 多次求解 |
| QR 分解 | 任意 $A$（$m \ge n$） | $O(mn^2)$ | 最小二乘，数值稳定 |
| Cholesky | 对称正定 $A$ | $O(n^3/3)$ | 协方差矩阵、高斯过程、岭回归 |
| 正规方程 | 超定（$m > n$） | $O(mn^2 + n^3)$ | 线性回归（$n$ 较小） |
| SVD / 伪逆 | 任意 $A$ | $O(mn^2)$ | 秩亏方程组、最小范数解 |
| 共轭梯度法 | 对称正定且稀疏 $A$ | $O(n \cdot k \cdot \text{nnz})$ | 大型稀疏方程组，$k$ = 迭代次数 |

### Çevre ile bağlantı

Bu dersin her yöntemi üretim ortamının makinelerle öğrenilmesinde ortaya çıkar:

**线性回归（Linear Regression）。**闭式解通过求解正规方程 $X^T X w = X^T y$Cholesky'yi kullanabilirim.$n$较小时)、QR(关注数值稳定性时) 或 SVD(矩阵可能秩亏时)

**岭回归。**- Evet .$X^T X$Üstüne$\lambda I$◊                                                                                                                                                                                                                                                              $(X^T X + \lambda I) w = X^T y$Cholesky'den geçebilirim.$\lambda > 0$时,$X^T X + \lambda I$"Düzgün"

**高斯过程。**计算预测  ortalama değer$K \alpha = y$, içinden $K$Çevreyi açmak için standart bir yöntem.$K$Çolesky'yi çözmek için.$\log \det(K) = 2 \sum \log(\mathop{\mathrm{diag}}(L))$- Evet.

**神经网络初始化。**Çeviri: Çeviri: Çeviri: Çeviri: Çeviri: Çeviri: Çeviri: Çeviri: Çeviri: Çeviri: Çeviri: Çeviri: Çeviri: Çeviri: Çeviri: Çeviri: Çeviri: Çeviri: Çeviri: Çeviri: Çeviri: Çeviri: Çeviri: Çeviri: Çeviri: Çeviri: Çeviri: Çeviri: Çeviri: Çeviri: Çeviri: Çeviri: Çeviri: Çeviri: Çeviri: Çeviri: Çeviri: Çeviri: Çeviri: Çeviri: Çeviri: Çeviri: Çeviri: Çeviri: Çeviri: Çeviri: Çeviri: Çeviri: Çeviri: Çeviri: Çeviri: Çeviri: Çeviri: Çeviri: Çeviri: Çeviri: Çeviri: Çeviri: Çeviri: Çeviri: Çeviri: Çeviri: Çeviri: Çeviri: Çeviri: Çeviri: Çeviri: Çeviri: Çeviri: Çeviri: Çeviri: Çeviri: Çeviri: Çeviri: Çeviri: Çeviri: Çeviri: Çeviri: Çeviri: Çeviri: Çeviri: Çeviri: Çeviri: Çeviri: Çeviri: Çeviri: Çeviri: Çeviri: Çeviri: Çeviri: Çeviri: Çeviri: Çeviri: Çeviri: Çeviri: Çeviri: Çeviri: Çeviri: Çeviri: Çeviri: Çeviri: Çeviri: Çeviri: Çeviri: Çeviri: Çeviri: Çeviri: Çeviri: Çeviri: Çeviri: Ç Ç Ç Ç Ç Çeviri: Ç Ç Ç Ç Ç Ç Ç Ç Ç Ç Ç Ç Ç Ç Ç Ç Ç Ç Ç Ç Ç Ç Ç Ç Ç Ç Ç Ç Ç Ç Ç Ç Ç Ç Ç Ç Ç Ç Ç Ç Ç Ç Ç Ç Ç Ç Ç Ç Ç Ç Ç Ç Ç Ç Ç Ç Ç Ç Ç Ç Ç

**预条件处理。**Büyük ölçekli optimizer kullanımı tamamıyla Cholesky veya tamamıyla LU  olarak ortak derecede arama çözücü ön koşullayıcı olarak değil.

**特征工程（Feature Engineering）。** $X^T X$Bu özelliklerin birbiriyle bağlantılı olup olmadığını ifade edebilir.$\kappa$Çok büyük, sadece bir özellik kaldırmak veya düzeltmek için.

```figure
linear-system-conditioning
```

## 动手实现(Build It)

### 第 1 步:带部分选主元的高斯消元法(Adım 1: Gaussian elimination with partial pivoting)

```python
import numpy as np

def gaussian_elimination(A, b):
    n = len(b)
    Ab = np.hstack([A.astype(float), b.reshape(-1, 1).astype(float)])

    for k in range(n):
        max_row = k + np.argmax(np.abs(Ab[k:, k]))
        Ab[[k, max_row]] = Ab[[max_row, k]]

        if abs(Ab[k, k]) < 1e-12:
            raise ValueError(f"Matrix is singular or nearly singular at pivot {k}")

        for i in range(k + 1, n):
            m = Ab[i, k] / Ab[k, k]
            Ab[i, k:] -= m * Ab[k, k:]

    x = np.zeros(n)
    for i in range(n - 1, -1, -1):
        x[i] = (Ab[i, -1] - Ab[i, i+1:n] @ x[i+1:n]) / Ab[i, i]

    return x
```

### 第 2 步:LU 分解(Adım 2: LU parçalanması)

```python
def lu_decompose(A):
    n = A.shape[0]
    L = np.eye(n)
    U = A.astype(float).copy()
    P = np.eye(n)

    for k in range(n):
        max_row = k + np.argmax(np.abs(U[k:, k]))
        if max_row != k:
            U[[k, max_row]] = U[[max_row, k]]
            P[[k, max_row]] = P[[max_row, k]]
            if k > 0:
                L[[k, max_row], :k] = L[[max_row, k], :k]

        for i in range(k + 1, n):
            L[i, k] = U[i, k] / U[k, k]
            U[i, k:] -= L[i, k] * U[k, k:]

    return P, L, U

def lu_solve(P, L, U, b):
    n = len(b)
    Pb = P @ b.astype(float)

    y = np.zeros(n)
    for i in range(n):
        y[i] = Pb[i] - L[i, :i] @ y[:i]

    x = np.zeros(n)
    for i in range(n - 1, -1, -1):
        x[i] = (y[i] - U[i, i+1:] @ x[i+1:]) / U[i, i]

    return x
```

### 第 3 步:Cholesky 分解(Hatım 3: Cholesky parçalanması)

```python
def cholesky(A):
    n = A.shape[0]
    L = np.zeros_like(A, dtype=float)

    for i in range(n):
        for j in range(i + 1):
            s = A[i, j] - L[i, :j] @ L[j, :j]
            if i == j:
                if s <= 0:
                    raise ValueError("Matrix is not positive definite")
                L[i, j] = np.sqrt(s)
            else:
                L[i, j] = s / L[j, j]

    return L
```

### 第 4 步: 通過正规方程求最小二乘解 (Adım 4: Normal denklemler üzerinden en az kare)

```python
def least_squares_normal(A, b):
    AtA = A.T @ A
    Atb = A.T @ b
    return gaussian_elimination(AtA, Atb)

def ridge_regression(A, b, lam):
    n = A.shape[1]
    AtA = A.T @ A + lam * np.eye(n)
    Atb = A.T @ b
    L = cholesky(AtA)
    y = np.zeros(n)
    for i in range(n):
        y[i] = (Atb[i] - L[i, :i] @ y[:i]) / L[i, i]
    x = np.zeros(n)
    for i in range(n - 1, -1, -1):
        x[i] = (y[i] - L.T[i, i+1:] @ x[i+1:]) / L.T[i, i]
    return x
```

### 第 5 步:条件数(Adım 5: Şart numarası)

```python
def condition_number(A):
    U, S, Vt = np.linalg.svd(A)
    return S[0] / S[-1]
```

## 实际应用(Use It)

Bu bileşenleri bir araya getirmek ve gerçek veriler üzerinde linear geri dönüş ve geri dönüş yapmak için:

```python
np.random.seed(42)
X_raw = np.random.randn(100, 3)
w_true = np.array([2.0, -1.0, 0.5])
y = X_raw @ w_true + np.random.randn(100) * 0.1

X = np.column_stack([np.ones(100), X_raw])

w_ols = least_squares_normal(X, y)
print(f"OLS weights (ours):    {w_ols}")

w_np = np.linalg.lstsq(X, y, rcond=None)[0]
print(f"OLS weights (numpy):   {w_np}")
print(f"Max difference: {np.max(np.abs(w_ols - w_np)):.2e}")

w_ridge = ridge_regression(X, y, lam=1.0)
print(f"Ridge weights (ours):  {w_ridge}")

from sklearn.linear_model import Ridge
ridge_sk = Ridge(alpha=1.0, fit_intercept=False)
ridge_sk.fit(X, y)
print(f"Ridge weights (sklearn): {ridge_sk.coef_}")
```

## 交付成果(Gemiş Yap)

本课产 出:
- `code/linear_systems.py`, sıfırdan gerçekleşen yüksek giderek giderek giderek giderek giderek giderek giderek giderek giderek giderek giderek giderek giderek giderek giderek giderek giderek giderek giderek giderek giderek giderek giderek giderek giderek giderek giderek giderek giderek giderek giderek giderek giderek giderek giderek giderek giderek giderek giderek giderek giderek giderek giderek giderek giderek giderek giderek giderek giderek giderek giderek giderek giderek giderek giderek giderek giderek giderek giderek giderek giderek giderek giderek giderek giderek giderek giderek giderek giderek giderek giderek giderek giderek giderek giderek giderek giderek giderek giderek giderek giderek giderek giderek giderek giderek giderek giderek giderek giderek giderek giderek giderek giderek giderek giderek giderek giderek artan giderek giderek giderek artan giderek giderek giderek giderek giderek giderek giderek giderek giderek artan giderek giderek giderek giderek giderek giderek giderek artırak giderek giderek giderek giderek giderek giderek giderek artırek giderek giderek giderek giderek artırek giderek giderek giderek artırek giderek giderek artırek giderek giderek artırek giderek artırek giderek giderek artı giderek artı giderek artı giderek artı giderek artı giderek artı artı.
- `code/linear_systems.ts`, aynı dosyanın TypeScript 移植 versiyonu.
- Çekilme ve Çekilme  Aynı ağırlık elde etmek

## 练习(Eğitimler)

1. Kullanın, gerçekleştirdiğiniz yüksek giderler, LU  çözücü ve `np.linalg.solve`, Çözüm için bir eşleme`[[1,2,3],[4,5,6],[7,8,10]] x = [6, 15, 27]`❖ Testing ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊   ◊ ◊    ◊       ◊                                                                                                                                                                                                                                   

2. 生成一个50x5 的随机矩阵 X 和目标 y = X @ w_true + noise──分别使用正规方程、QR(通过 `np.linalg.qr`)、SVD( geçişi`np.linalg.svd`) ve `np.linalg.lstsq`求解 w──比较四种解,测量 $X^T X$Bu, farklı yöntemlere olan güveninizi nasıl etkilediğini açıklıyor.

3. 让两列几乎相同,构建近似奇异矩阵,例如第2列 =第1列 + 1e-10 * noise──计算条件数,分别在不使用正则化和使用正则化(加上$0.01 I$) Zaman aramak$Ax = b$                                                                                                                                                                                                                                                              

4.  100 x 100 ′ ′ ′ ′ ′ ′ ′ ′ ′ ′ ′ ′ ′ ′ ′ ′ ′ ′ ′ ′ ′ ′ ′ ′ ′ ′ ′ ′ ′ ′ ′ ′ ′ ′ ′ ′ ′ ′ ′ ′ ′ ′ ′ ′ ′ ′ ′ ′ ′ ′ ′ ′ ′ ′ ′ ′ ′ ′ ′ ′ ′ ′ ′ ′ ′ ′ ′ ′ ′ ′ ′ ′ ′ ′ ′ ′ ′ ′ ′ ′ ′ ′ ′ ′ ′ ′ ′ ′ ′ ′ ′ ′ ′ ′ ′ ′ ′ ′ ′ ′ ′ ′ ′ ′ ′ ′ ′ ′ ′ ′ ′ ′ ′ ′ ′ ′ ′ ′ ′ ′ ′ ′ ′ ′ ′ ′ ′ ′ ′ ′ ′ ′ ′ ′ ′ ′ ′ ′ ′ ′ ′ ′ ′ ′ ′ ′ ′ ′ ′ ′ ′ ′ ′ ′ ′ ′ ′ ′ ′ ′ ′ ′ ′ ′ ′ ′ ′ ′ ′ ′ ′ ′ ′ ′ ′ ′ ′ ′ ′ ′ ′ ′ ′ ′ ′ ′ ′ ′ ′ ′ ′ ′ ′ ′ ′ ′ ′ ′ ′ ′ ′ ′ ′ ′ ′ ′ ′ ′ ′ ′   ′ ′ ′ ′  ′ ′                                                                       $n$Bir sonraki karşılaştırma.

5. 10 ̊50 ̊200 ̊500'lik bir ölçekte, gerçekleştirdiğiniz Cholesky  solucents  LU  solucents  ile ölçün.`np.linalg.solve`Çolesky'nin hızının LU'nun 2 katı olduğunu kanıtladı.

### 提示(İşaretler)

**练习 1。**调用 `gaussian_elimination(A, b)`Sonra da kullan .`lu_decompose(A)`和 `lu_solve(P, L, U, b)`, yeniden kullanmak`np.linalg.solve(A, b)`。 kullan `np.allclose(A @ x, b)`Her sonuç kontrol edilsin.`np.allclose`Üç yanıtla karşılaştırın.

**练习 2。**Kullanım`least_squares_normal`求解正规方程,并使用三个 NumPy 函数完成其余方法──四个结果都应接近 `w_true` `condition_number(X.T @ X)`ile`condition_number(X)`: Önceki kişi sonuncunun kare, bu nedenle normal denklemin kaybı en fazla hassaslık sağlar.

**练习 3。**预期条件数会超过 $10^{9}$△分別使用`np.linalg.solve`和 `ridge_regression(A, b, 0.01)` çözün, sonra kendi çözünürlüklerini karşılaştır `np.linalg.norm(x)`İki kişinin de farkı çok küçük olabilir, ancak normal olmayan çözümler genellikle çok büyük bir bölüme sahip olur.

**练习 4。**Kullanım`B @ B.T + n * np.eye(n)`构建对称正定矩阵,使每个特征值都为正――在你的`conjugate_gradient`副本回転中加入计計器, sonra son残差范数 1e-8'den düşük olup olmadığını ve 100'e kadar olduğunu kontrol eder.

**练习 5。**Üç farklı arama makinesi için aynı.`B @ B.T + n * np.eye(n)`矩阵,并用 `time.perf_counter`计时每次求解,取多次运行的最佳结果――Cholesky'nin gerektirdiği hesaplama çalışmalarının toplamı LU'nun yarısını oluşturuyor, bu nedenle boyut oranı giderek daha belirgin hale geliyor――

## 关键术语(Key Terms)

| 术语 | 常见说法 | 实际含义 |
|------|----------------|----------------------|
| 线性方程组（Linear System） | “求 x” | 一组线性方程 $Ax = b$。求 $x$ 就是寻找经过变换 $A$ 后产生输出 $b$ 的输入。 |
| 高斯消元法（Gaussian Elimination） | “行化简” | 使用行运算系统地消去对角线下方的元素，得到可通过回代求解的上三角方程组。$O(n^3)$。 |
| 部分选主元（Partial Pivoting） | “交换行以保持稳定” | 对第 $k$ 列消元前，将该列绝对值最大的元素所在行交换到主元位置，避免除以很小的数。 |
| LU 分解（LU Decomposition） | “分解为三角矩阵” | 写成 $A = LU$，其中 $L$ 为下三角矩阵（存储乘数），$U$ 为上三角矩阵（消元后的矩阵）。将 $O(n^3)$ 的成本分摊到多次求解。 |
| QR 分解（QR Decomposition） | “正交分解” | 写成 $A = QR$，其中 $Q$ 的列标准正交，$R$ 为上三角矩阵。求解最小二乘时比 LU 更稳定。 |
| Cholesky 分解（Cholesky Decomposition） | “矩阵的平方根” | 对于对称正定的 $A$，写成 $A = LL^T$。成本为 LU 的一半，用于协方差矩阵、核矩阵和岭回归。 |
| 最小二乘法（Least Squares） | “无法精确求解时的最佳拟合” | 方程组超定（方程数多于未知量数）时，最小化残差平方和 $\lVert Ax - b \rVert^2$。 |
| 正规方程（Normal Equations） | “微积分捷径” | $A^T A x = A^T b$。令 $\lVert Ax - b \rVert^2$ 的梯度为零，这正是线性回归的闭式解。 |
| 伪逆（Pseudoinverse） | “非方阵的求逆” | 通过 SVD 得到 $A^+ = V \Sigma^+ U^T$。为任意矩阵提供最小范数的最小二乘解，无论方阵或矩形矩阵、奇异与否。 |
| 条件数（Condition Number） | “答案有多可信” | $\kappa = \sigma_{\max} / \sigma_{\min}$。衡量对输入扰动的敏感度，大约损失 $\log_{10}(\kappa)$ 位精度。 |
| 岭回归（Ridge Regression） | “正则化最小二乘” | 求解 $(X^T X + \lambda I) w = X^T y$。加上 $\lambda I$ 改善条件性并使权重向零收缩，防止过拟合。 |
| 共轭梯度法（Conjugate Gradient） | “大矩阵的迭代 Ax=b” | 对称正定方程组的迭代求解器，至多 $n$ 步收敛。适用于因式分解成本过高的大型稀疏方程组。 |
| 超定方程组（Overdetermined System） | “数据比参数多” | $m\text{-by-}n$ 方程组中 $m > n$，不存在精确解。最小二乘法寻找最佳近似，每个回归问题都是这种情况。 |
| 回代法（Back Substitution） | “从下往上求解” | 对上三角方程组，先求解最后一个方程，再向前代入。$O(n^2)$。 |
| 前代法（Forward Substitution） | “从上往下求解” | 对下三角方程组，先求解第一个方程，再向后代入。$O(n^2)$。用于 LU 求解的 L 步骤。 |

## 延伸阅读(Daha Fazla Okumak)

- [MIT 18.06：线性代数（Linear Algebra）](https://ocw.mit.edu/courses/18-06-linear-algebra-spring-2010/)(Gilbert Strang): anlatım linear denklem ve rektör parçalanma otoritesinin dersleri
- [数值线性代数（Numerical Linear Algebra）](https://people.maths.ox.ac.uk/trefethen/text.html)(Trefethen & Bau): Anlamak Numeral Değerleri Kararlılık  Şartlılık  Algoritme Başarısızlığı Nedenleri
- [矩阵计算（Matrix Computations）](https://www.press.jhu.edu/books/title/10678/matrix-computations)(Golub & Van Loan): kapsamlı her tür矩阵算法百科全书式参考书
- [3Blue1Brown：逆矩阵（Inverse Matrices）](https://www.3blue1brown.com/lessons/inverse-matrices):直观展示求解 $Ax = b$Bu anlamı
