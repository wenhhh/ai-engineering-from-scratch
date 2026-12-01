## 每种归一化各自消除什么

LayerNorm 同时消除了每个向量的均值和尺度，RMSNorm 只消除尺度。在实践中，Transformer 残差流的均值接近于 0，因此中心化带来的收益很小。RMSNorm 省去了一次对向量的归约求和，也省去了对每个元素的减法运算。

## 为什么 eps 放在平方根内部

$\sqrt{\sigma^2 + \epsilon}$ 至少为 $\sqrt{\epsilon}$，因此常数向量不会导致除以 0。常数向量经 LayerNorm 后得到 $\beta$，全零向量经 RMSNorm 后得到 0。

## 与 BatchNorm 的区别

BatchNorm 沿批次轴对每个特征进行归一化；LayerNorm 和 RMSNorm 则沿特征轴对每个样本进行归一化。它们不需要维护运行期统计量，在训练和推理时行为完全一致，也同样适用于只有单个词元的批次（生成阶段正是这种情况）。

## 后续延伸

完整 Transformer 课程采用前置归一化（pre-norm）模块：`x + attention(norm(x))` 和 `x + ffn(norm(x))`。Llama、Mistral 和 Qwen 使用 eps 在 1e-6 到 1e-5 之间的 RMSNorm。项目实战课程会进一步构建带可学习 `weight` 的 RMSNorm 模块。
