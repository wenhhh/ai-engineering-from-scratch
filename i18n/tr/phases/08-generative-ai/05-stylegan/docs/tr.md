# StyleGAN(StyleGAN)

> Çoğu jeneratör olacak .$z$Aynı zamanda her katı içine karışır.$z$映射成中间变量                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                       $w$AdaIN'den sonra her çözünürlük seviyesinde*$w$ Sadece bu değişim çözülmüştür.

**Type:** Build
**Languages:** Python, TypeScript
**Prerequisites:** 阶段 8 · 03（GAN），阶段 4 · 08（归一化），阶段 3 · 07（卷积神经网络）
**Time:** ~45 分钟

## 问题(Problem)

DCGAN 通过一组转置卷积将 $z$映射为图像──问题是 $z$控制一切:姿态、光照、身份、背景纠一起──沿 $z$Bir aksiyondan hareket ederken, dört kişi değişir.

Karras 等(2019,NVIDIA) önerdi: direkt etme $z$输入卷积层──用恒定的 `4×4×512`张量作为网络输入,学习一个八层多层感知机(Multilayer Perceptron,MLP),将 $z \in Z \to w \in W$△ * öz adaptasyon örnekleri △ Adaptive Instance Normalization, AdaIN) * in her çözünürlük △$w$: önce birleştirmek, sonra tekrar kullanmak$w$Bu nedenle, bu videolar, bir dizi video ve videoları oluşturur.

Sonuç şu:$W$Orta  Yüksek seviye (gestory、身份)  ve 精细风格(光照、颜色) $w$, yüksek çözünürlüklü bir kat B'nin resmini kullanın .$w$Bu, editörlüğe ve genel olarak çalışma yönlerine yol açtı.

## 概念(Konsep)

![StyleGAN：映射网络、AdaIN 与逐层噪声](../assets/stylegan.svg)

**映射网络（Mapping Network）。** $f: Z \to W$,8 kat MLP$Z = \mathcal{N}(0, I)^{512}$- Evet.$W$Yüksek dağılım için zorunlu değil, veri biçimlerine uygun öğrenmek için.

**合成网络（Synthesis Network）。**Öğrenmek için sürekli`4×4×512`開始── her çözünürlük blok:`upsample → conv → AdaIN(w_i) → noise → conv → AdaIN(w_i) → noise`△ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △                                       

**AdaIN。**

```math
\mathop{\mathrm{AdaIN}}(x, y) = y_{\text{scale}} \cdot \frac{x - \mathop{\mathrm{mean}}(x)}{\mathop{\mathrm{std}}(x)} + y_{\text{bias}}
```

İçlerinden $y_{\text{scale}}$ile$y_{\text{bias}}$- Evet .$w$Bu, bir aşama ve ikinci aşama statistikasıdır.

**逐层噪声（Per-layer Noise）。**Tüm özellikler, tek yollu yüksek seslere katılırken, öğrenilebilir bir yollu faktör tarafından küçültülür.

**截断技巧（Truncation Trick）。**推理时采样 $z$,计算 $w = \text{mapping}(z)$,再计算 $w' = \hat{w} + \psi \cdot (w - \hat{w})$, içinden $\hat{w}$Çok sayıda örnek.$w$平均 değer$\psi < 1$以多样性换质量──几乎每个 StyleGAN 演示都使用 $\psi \approx 0.7$- Evet.

## StyleGAN 1 ~ 2 ~ 3 ~ 1 ~ 2 ~ 3 ~ ~ 3 ~ ~ ~ ~

| 版本 | 年份 | 创新 |
|---------|------|------------|
| StyleGAN | 2019 | 映射网络、AdaIN、噪声与渐进增长。 |
| StyleGAN2 | 2020 | 用权重解调（Weight Demodulation）替代 AdaIN（修复水滴伪影）；跳跃／残差架构；路径长度正则化。 |
| StyleGAN3 | 2021 | 无混叠卷积与等变卷积核，消除纹理粘在像素网格上的现象。 |
| StyleGAN-XL | 2022 | 类别条件、1024²、ImageNet。 |
| R3GAN | 2024 | 以更强正则化重塑方案；参数少 20 倍，在 FFHQ-1024 上缩小与扩散的差距。 |

2026 yıl,StyleGAN3  hala aşağıdaki durumların öntanımlı programı: a) Yüksek  oranı dar alanlarda fotoğraf seviyesinin gerçekleşmesi; b) Küçük örnek alanında adaptasyon; c) 结映射网络; c) 反演的编辑; c) 找到重建真实照片的$w$, yeniden edit $w$Açık alanlarda yaşamın oluşması, yayılması ve seçilmesi gerekmez.

```figure
gx-stylegan-mapping
```

## 动手实现(Build It)

`code/main.py`Bir boyutta oyuncaklar  hafif boyut stilini gerçekleştirmek için: MLP : haritalama : alıcı : öğrenilme $w$导出的缩放/偏置进行调制的合成函数,以及逐层噪音──它展示仿射调制注入 $w$Etkisi eşdeğer veya daha iyi olabilir.$z$拼接到生成器输入──

### 第 1 步:映射网络(Adım 1: haritalama ağı)

```python
def mapping(z, M):
    h = z
    for i in range(num_layers):
        h = leaky_relu(add(matmul(M[f"W{i}"], h), M[f"b{i}"]))
    return h
```

### 第 2 步:自适应实例归一化 (Advantage: Adaptive instance normalization)

```python
def adain(x, w_scale, w_bias):
    mu = mean(x)
    sd = std(x)
    x_norm = [(xi - mu) / (sd + 1e-8) for xi in x]
    return [w_scale * xi + w_bias for xi in x_norm]
```

                                                                                                                                                                                                                                                              $w$经线性投影得到──

### 第 3 步: aşamalı gürültü

```python
def add_noise(x, sigma, rng):
    return [xi + sigma * rng.gauss(0, 1) for xi in x]
```

Her yolun sigmaları öğrenilmelidir.

## 常见陷(Şeytanlar)

- **水滴伪影（Droplet Artifacts）。**StyleGAN 1'nin AdaIN'i ortalama değerleri sıfırlayacaktır, bu da karakter çizelgesinde bir takım şekillerini ortaya çıkaracaktır.
- **纹理粘连（Texture Sticking）。**StyleGAN 1、2'nin yapısı, bir nesne yerine bir resim olarak bir resim olarak bir resim olarak bir resim olarak bir resim olarak bir resim olarak bir resim olarak bir resim olarak bir resim olarak bir resim olarak bir resim olarak bir resim olarak bir resim olarak bir resim olarak bir resim olarak bir resim olarak bir resim olarak bir resim olarak bir resim olarak bir resim olarak bir resim olarak bir resim olarak bir resim olarak bir resim olarak bir resim olarak bir resim olarak bir resim olarak bir resim olarak bir resim olarak bir resim olarak bir resim olarak bir resim olarak bir resim olarak bir resim olarak bir resim olarak bir resim olarak bir resim olarak bir resim olarak bir resim olarak bir resim olarak bir resim olarak bir resim olarak bir resim olarak bir resim olarak bir resim olarak bir resim olarak bir resim olarak bir resim olarak bir resim olarak bir resim olarak bir resim olarak bir resim olarak bir resim olarak bir resim olarak bir resim olarak bir resim olarak bir resim olarak bir resim olarak bir resim olarak bir resim olarak bir resim olarak bir resim olarak bir resim olarak bir resim olarak bir resim olarak bir resim olarak bir bir resim olarak gösterilmiştir.
- **模式覆盖（Mode Coverage）。**Kesinlikle .`ψ < 0.7`Görünüşü net, ama sadece dar bir bölge şeklinde; çok çeşitli kullanımı gerekir.`ψ = 1.0`- Evet.
- **反演有损。**Gerçek fotoğrafı izleyeceğim.$W$Genellikle optimizasyon veya kodlayıcı ile yapılır.

## 实际应用(Use It)

| 用途 | 方法 |
|----------|----------|
| 照片级真实人脸（动漫、产品、窄领域） | StyleGAN3 FFHQ／自定义微调 |
| 从照片编辑人脸 | e4e 反演 + StyleSpace／InterFaceGAN 方向 |
| 换脸／表情动作重演 | StyleGAN + 编码器 + 混合 |
| 虚拟形象流水线 | StyleGAN3 配合自适应判别器增强（Adaptive Discriminator Augmentation，ADA）做少数据微调 |
| 少量图像的领域适应 | 冻结映射网络，微调合成网络 |
| 多模态或文本条件生成 | 不用它，改用扩散 |

对于输出就是一张人脸照片的产品级演示,在相同质量门下,StyleGAN在推理成本单次前向传播,4090 上 <10ms) 和清晰度上胜过扩散──

## 交付成果(Gemiş Yap)

保存 `outputs/skill-stylegan-inversion.md`                                                                                                                                                                                                                                                                             $W$Gelişmiş görüntüleri (gelişmiş görüntüleri) ve kullanılabilir edited directions list (sözleşme)

## 练习(Eğitimler)

1. **简单。**Ayrılıklı kullan`adain_on=True`和 `adain_on=False`运行  İşlem`code/main.py`❖ Sıkılıklı değişken ile karıştırıcı değişkenin çıkış dağılımı oranı
2. **中等。**实现混合正则化(Mixing Regularization): 对于训练批次计算 $w_a$- Evet.$w_b$, sintetizasyon ön yarısı $w_a$Son yarı kısım kullanılıyor.$w_b$◊ Çözme makinesi ◊ Çözme biçimi öğrendi mi?
3. **困难。**取预训练 StyleGAN3 FFHQ 模型(ffhq-1024.pkl),在有标签样本上训练支持向量机(Support Vector Machine,SVM),找到控制微笑的$w$方向; rapor 推动多远后身份开始漂移──

## 关键术语(Key Terms)

| 术语 | 常见说法 | 实际含义 |
|------|-----------------|-----------------------|
| 映射网络（Mapping Network） | “那个 MLP” | $f: Z \to W$，八层，将潜空间几何与数据统计解耦。 |
| W 空间（W Space） | “风格空间” | 映射网络的输出，大致解耦。 |
| AdaIN | “自适应实例归一化” | 归一化特征图，再由 $w$ 投影进行缩放和平移。 |
| 截断技巧（Truncation Trick） | “Psi” | $w = \text{mean} + \psi \cdot (w - \text{mean})$，$\psi<1$ 以多样性换质量。 |
| 路径长度正则化（Path-length Regularization） | “PL 正则化” | 惩罚单位 $w$ 变化引起的过大图像变化，使 $W$ 更平滑。 |
| 权重解调（Weight Demodulation） | “StyleGAN2 的修复” | 归一化卷积权重而非激活，消除水滴伪影。 |
| 无混叠（Alias-free） | “StyleGAN3 的技巧” | 加窗 sinc 滤波器，消除纹理粘附像素网格。 |
| 反演（Inversion） | “为真实图像找到 w” | 优化或编码 $x \to w$，使 $G(w) \approx x$。 |

## 生产说明:为何 2026年仍交付 StyleGAN(İstehsal notu: neden StyleGAN hâlâ 2026 yılında gemiye gidiyor)

StyleGAN3 4090 上生成一张 10242 FFHQ 人脸不到10 ms:`num_steps = 1`, hiç VAE  çözümü, hiç交叉注意計算── üretim açısından bakıldığında, bu görüntü üreticisinin gecikme sınırıdır── aynı çözünürlük altında, 50 步 SDXL 加 VAE  çözümü yaklaşık 3 saniye gerektirir, fark **300 倍**◊ Sıkın alan ürünleri için ((Yapay imaj servisleri, ✓ kimlik belgeleri, ✓ Material insan yüzü üretimi), toplam sahiplik maliyeti, TCO) üzerinde kazanılır.

两个运维影响:

- **无需调度器，也无需批处理器。**                                                                                                                                                                                                                                                              
- **截断 `ψ` 是安全调节参数。** `ψ < 0.7`Mapleme ağ değer alanının dar  şekli bölgesel örneği. Bu servis seviyesinin sadece örneği farklılığı kontrol edebilen bir araçtır.`ψ`, üst düzey kullanıcılar ise geliştirirler.

## 延伸阅读(Daha Fazla Okumak)

- [Karras 等（2019）：基于风格的 GAN 生成器架构（A Style-Based Generator Architecture for GANs）](https://arxiv.org/abs/1812.04948)- Şayla.
- [Karras 等（2020）：分析与改进 StyleGAN 图像质量（Analyzing and Improving the Image Quality of StyleGAN）](https://arxiv.org/abs/1912.04958)- Şayla.
- [Karras 等（2021）：无混叠生成对抗网络（Alias-Free Generative Adversarial Networks）](https://arxiv.org/abs/2106.12423)- Şayla.
- [Tov 等（2021）：为 StyleGAN 图像操作设计编码器（Designing an Encoder for StyleGAN Image Manipulation）](https://arxiv.org/abs/2102.02766)- Hayır.
- [Sauer 等（2022）：StyleGAN-XL：将 StyleGAN 扩展到大型多样数据集（StyleGAN-XL: Scaling StyleGAN to Large Diverse Datasets）](https://arxiv.org/abs/2202.00273)- Şayla-XL
- [Huang 等（2024）：R3GAN：GAN 已死，GAN 万岁！（R3GAN: The GAN is dead; long live the GAN!）](https://arxiv.org/abs/2501.05441)Modern Minimum GAN 方案。
