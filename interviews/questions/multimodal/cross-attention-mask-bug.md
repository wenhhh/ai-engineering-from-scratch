---
id: cross-attention-mask-bug
title: 把掩码接反了的图像描述解码器
card: multimodal
kind: code-reading
level: 2
roles: [applied-ai-engineer]
rounds: [coding, debugging]
tags: [cross-attention, causal-mask, kv-cache, code-reading]
minutes: 12
lessons: [phases/19-capstone-projects/61-cross-attention-fusion, phases/12-multimodal-ai/04-flamingo-gated-cross-attention]
manuals: []
practice: []
cheatsheet: [vlm-from-scratch]
related: [multimodal/perceiver-fixed-tokens]
updated: 2026-11-03
---

一位队友实现的视觉语言解码器在训练阶段表现良好，但到了推理阶段生成的图像描述从第二个词元开始就完全跑偏，而且在输入包含 197 个图像词元的测试样本时会直接因形状错误而崩溃。请阅读下面的解码器模块和生成循环，找出其中的问题。

```python
def causal_mask(n):
    return torch.tril(torch.ones(n, n, dtype=torch.bool))


class DecoderBlock(nn.Module):
    def forward(self, text, image, mask):
        text = text + self.self_attn(self.ln1(text), mask=None)
        text = text + self.cross_attn(self.ln2(text), image, mask=mask)
        text = text + self.ffn(self.ln3(text))
        return text


def generate(model, image, prompt_ids, steps):
    ids = prompt_ids
    for _ in range(steps):
        memory = model.encode_image(image)
        mask = causal_mask(ids.shape[1])
        logits = model.decode(ids, memory, mask)
        ids = torch.cat([ids, logits[:, -1].argmax(-1, keepdim=True)], dim=1)
    return ids
```

## Short answer

两个注意力的掩码接反了。文本自注意力在运行时没有传入掩码，导致训练期间每个位置都能偷看到未来词元，模型学到的是直接抄写下一个词元而非预测，一旦进入自回归生成就会立刻崩溃。而交叉注意力反而拿到了文本因果掩码，该掩码是按文本长度构造的方阵，无法套用在形状为「文本长度乘以图像长度」的注意力分数上，因此遇到 197 个图像词元时便报形状错误。此外，生成循环每一步都在重复编码图像，应当只编码一次并将图像的键和值缓存下来复用。

## Full answer

### 掩码使用规范

| 注意力层 | 查询（Query） | 键（Key） | 掩码要求 |
|---|---|---|---|
| 文本自注意力 | 文本，长度 Nt | 文本，长度 Nt | 因果下三角掩码，形状 Nt 乘 Nt |
| 面向图像的交叉注意力 | 文本，长度 Nt | 图像，长度 Nv | 无掩码 |

在自回归过程中，文本绝不能偷看未来的位置。而图像在任何文本生成之前就已经完整观测完毕，图像块之间也不存在先后因果顺序，因此每个文本位置都可以关注所有图像块。

### 缺陷 1：自注意力缺少掩码

传入 `mask=None` 后，位置 i 可以直接关注它后面的位置。在教师强制（Teacher Forcing）训练下，位置 i 的预测目标正好就是输入序列里 i 加一位置的词元，如今目标就在眼皮底下，损失迅速下降，模型学会的只是查表抄答案。到了推理阶段未来词元根本不存在，生成从第二个词元起便彻底瓦解，这正是问题报告中的症状。

### 缺陷 2：把因果掩码用在了交叉注意力上

交叉注意力的分数矩阵形状是 Nt 乘 Nv。形状为 Nt 乘 Nt 的因果掩码只有在 Nv 恰好等于 Nt 时才勉强不报错，即便那时也会悄悄把图像的一部分遮挡在早期文本词元之外。当遇到 197 个图像词元与更短的文本序列时，张量形状无法广播，前向传播直接抛出异常。综合项目专门为此增加了一个形状校验函数，让此类接错掩码的失误第一时间报错，而不是悄悄污染损失曲线。

### 问题 3：没有缓存图像的键和值

解码期间图像自始至终不会变化。每生成一个词元就重新对图像编码并重新投影键和值，相当于把原本最沉重的视觉编码器开销乘以生成词元数。正确做法是只编码一次、只投影一次，把图像的键和值缓存起来传给每一步解码。综合项目的测试会校验走缓存路径与不走缓存路径得到的 logits 完全一致。

### 修复后的模块

```python
def forward(self, text, image_kv, text_mask):
    text = text + self.self_attn(self.ln1(text), mask=text_mask)
    text = text + self.cross_attn(self.ln2(text), image_kv, mask=None)
    text = text + self.ffn(self.ln3(text))
    return text
```

## Follow-ups

- **Level 2:** 为什么存在第一个缺陷时训练损失看起来依然很正常？ Expected: 因为教师强制把目标词元放在了输入序列的后一位，未加掩码的自注意力可以直接读取它，此时损失衡量的是查表抄写而不是预测。
- **Level 2:** 交叉注意力在什么情况下才需要掩码？ Expected: 当多张图像与多段文本交织输入时，需要掩码限制每段文本只能关注排在它前面的图像；对于单张图像配一段描述，不需要掩码。
- **Level 3:** Flamingo 设计在这个模块上额外加了什么门控机制，为什么？ Expected: 在交叉注意力残差上乘以一个经过双曲正切激活的可学习标量门控，初始化为零，从而让冻结的语言模型在训练初期保持原有文本能力，再平缓融入视觉信息。
- **Level 3:** 如何测试图像键值缓存路径的正确性？ Expected: 用同一段提示词分别运行带缓存与不带缓存的解码路径，断言两者的输出 logits 在浮点误差容限内完全一致，综合项目中就包含该测试。

## Wrong answers

- "为了稳妥，两个注意力都加上因果掩码。" 交叉注意力分数的形状是文本长度乘以图像长度，方阵形状的文本因果掩码要么直接报错，要么遮住部分图像，图像侧不需要掩码。
- "图像描述写错是因为图像编码器太弱。" 一个首词元正确、从第二个词元开始全错的模型，根源在于训练时泄露了未来信息，问题出在掩码。
- "每步重算一次图像编码器无所谓，编码器很小。" 视觉编码器往往是单次推理中最沉重的模块，而且图像全程不变，缓存才是让图像描述推理变快的关键。

## Taught in

[交叉注意力融合课程](../../../phases/19-capstone-projects/61-cross-attention-fusion/)确立了掩码形状规范与键值缓存机制，[Flamingo 与用于少样本 VLM 的门控交叉注意力课程](../../../phases/12-multimodal-ai/04-flamingo-gated-cross-attention/)则补充了门控标量与多图交织掩码。
