## 提示 1

将隐藏层激活值 $a_1$ 和输出 $a_2$ 保存在缓存中。反向传播需要用到它们，且 Sigmoid 的导数仅依赖其输出：$\sigma'(z) = \sigma(z)(1 - \sigma(z))$。

## 提示 2

从损失开始。由于均值是对输出的每一个元素求取的，因此 $\partial L / \partial a_2 = 2 (a_2 - y) / (N \cdot n_{out})$。可以用 `a2.size` 表示总元素数。

## 提示 3

乘以局部导数从 $a_2$ 回传到 $z_2$。随后 $\partial L / \partial W_2 = a_1^T \, \partial L / \partial z_2$。偏置加到了批次中的每一行上，因此它的梯度是 $\partial L / \partial z_2$ 沿批次轴求和。

## 提示 4

通过 $\partial L / \partial a_1 = (\partial L / \partial z_2) W_2^T$ 将梯度传回隐藏层输出。接着用 $x$ 代替 $a_1$，对隐藏层重复同样的三个步骤。

## 提示 5

对极小的负数求 Sigmoid 时，直接调用 `np.exp` 会计算一个极大正数的指数。在传给 `np.exp` 之前，把预激活值截断到类似 $[-500, 500]$ 的范围，避免产生溢出警告。
