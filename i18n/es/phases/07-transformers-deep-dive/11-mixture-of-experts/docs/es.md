# 混合专家(Mixura de expertos, Ministerio de Economía)

> 密 70B Transformer para cada palabra activa todos los parámetros;671B MoE Cada palabra activa sólo 37B, pero gana en los diferentes criterios de prueba.

**Type:** Build
**Languages:** Python, Rust
**Prerequisites:** 阶段 7 · 05（完整 Transformer），阶段 7 · 07（GPT）
**Time:** ~45 分钟

## 问题(El problema)

密 推理浮点运算量等于参数乘以 2 (前向传播) ∼扩大密模型, cada palabra tiene que pagar todo el costo── para 2024 años, el modelo de primera línea se encuentra en la pared de cálculo: para ser claramente inteligente, por palabra FLOPs es necesario que el índice crezca──

混合专家打破这个关联──将每个FFN 替换为 $E$个独立专家,加一个为每词元选择 $k$个专家的路由器──总参数 = $E \times \text{FFN size}$, cada palabra activa = $k \times \text{FFN size}$◊2026 año típico$E=256$¿Qué es esto?$k=8$ Almacenamiento$E$扩展,计算随 $k$扩展──

2026 年前沿模型几乎全是MoE:DeepSeek-V3(总计 671B / 激活 37B) ✓ Mixtra 8×22B、Qwen2.5-MoE、Llama 4、Kimi K2、gpt-oss──Artificial Analysis 独立排行榜前 10 名开源模型全部是MoE──

## 概念(El concepto)

![MoE 层：路由器为每词元从 E 个专家中选择 k 个](../assets/moe.svg)

### 替换 FFN(El intercambio de FFN)

密 Transformer 模块:

```
h = x + attn(norm(x))
h = h + FFN(norm(h))
```

MoE 模块:

```
h = x + attn(norm(x))
scores = router(norm(h))              # (N_tokens, E)
top_k = argmax_k(scores)              # 每词元从 E 个专家中选择 k 个
h = h + sum_{e in top_k}(
        gate(scores[e]) * Expert_e(norm(h))
    )
```

Cada especialista es FFN independiente, normalmente para SwiGLU.`k`个专家, obtener su salida y control de la mezcla.

### 负载均衡问题 (problema de equilibrio de carga)

Si el router envía el 90% de los comentarios a los expertos, otros expertos se sienten hambrientos.

1. **辅助负载均衡损失（Auxiliary load-balancing loss）**(Switch Transformer、Mixtral)── Añadir a la tasa de uso de los expertos en la proporción de la pena── efectiva, pero añadir un superparámetro y una segunda clase de señal de gradiente──
2. **专家容量与词元丢弃（Expert capacity + token dropping）**(Epiquio temprano) ◊ Cada especialista más$C \times N/E$个词元,溢出词元跳过这个层――损害质量――
3. **无辅助损失均衡（Auxiliary-loss-free balancing）**(DeepSeek-V3)── aumentar cada especialidad que pueda aprender, cambiar el camino de la selección──── cambiar el camino de la formación, no castigar el objetivo, es un gran avance en el año 2024.

La práctica de DeepSeek-V3 es: después de cada paso de entrenamiento, el uso de los especialistas de inspección es alto o bajo en el objetivo, se desplazará a ajustar.`±γ`△ seleccionar `scores + bias`, para el control de la entrada de los expertos probabilidad sigue utilizando`scores`❖ Ruta y expresión ❖

### 共享专家(expertos compartidos)

DeepSeek-V2/V3 también se dividirá el especialista en dos clases: * compartido* y * ruta*. Cada palabra pasó por todos los compartidos, vía +k  seleccionar.

### 细粒度专家(expertos en granos finos)

经典 MoE(GShard、Switch) entre, cada especialista con FFN completo 同宽──`E`较小(864),`k`较小(12)。

现代细粒度 MoE(DeepSeek-V3、Qwen-MoE) entre, cada especialista más estrecho, para FFN$E$较大(256+),$k$También más grande ((8+) ◦ Los números de los componentes son los mismos, pero el número de los componentes crece más rápido, cada palabra tiene$\binom{256}{8} \approx 400$Mil millones de millones de millones de millones de millones de millones de millones de millones de millones de millones de millones de millones de millones de millones de millones de millones de millones de millones de millones de millones de millones de millones de millones de millones de millones de millones de millones de millones de millones de millones de millones de millones de millones de millones de millones de millones de millones de millones de millones de millones de millones de millones de millones de millones de millones de millones de millones de millones de millones de millones de millones de millones de millones de millones de millones de millones de millones de millones de millones de millones de millones de millones de millones de millones de millones de millones de millones de millones de millones de millones de millones de millones de millones de millones de millones de millones de millones de millones de millones de millones de millones de millones de millones de millones de millones de millones de millones de millones de millones de millones de millones de millones de millones de millones de millones de millones de millones de millones de millones de millones de millones de millones de millones de millones de millones de millones de millones de millones de millones de millones de millones de millones de millones de millones de millones de millones de millones de millones de millones de millones de millones de millones de millones de millones de millones de millones de millones de millones de millones de millones de millones de millones de millones de millones de millones de millones de millones de millones de millones de millones de millones de millones de millones de millones de millones de millones de millones de millones de millones de millones de millones de millones de millones de millones de millones de millones de millones de millones de millones de millones de millones de millones de millones de millones de millones de millones de millones de millones de millones de millones de millones de millones de millones de millones de millones de millones de millones de millones de millones de millones de millones de millones de millones de millones de millones de millones de millones de millones de millones de millones de millones de millones de millones de millones de millones de millones de millones de millones de millones de millones de millones de millones de millones de millones de millones de millones de millones de millones de millones de millones de millones de millones de millones de millones de millones de millones de millones de millones de millones de millones de millones de millones de millones de millones de millones de millones de millones de millones de millones de millones de millones de millones de millones de millones de millones de millones de millones de millones de millones de millones de millones de millones de millones de millones de millones de millones de millones de millones de millones de millones de millones de millones de millones de millones de millones

### 成本概况(El perfil de costes)

Cada palabra, cada nivel:

| 配置 | 每词元激活参数 | 总参数 |
|--------|-----------------------|--------------|
| Mixtral 8×22B | ~39B | 141B |
| Llama 3 70B（稠密） | 70B | 70B |
| DeepSeek-V3 | 37B | 671B |
| Kimi K2（MoE） | ~32B | 1T |

DeepSeek-V3 ha superado casi todos los ensayos de base de los Llama 3 70B, al mismo tiempo.**每词元实际激活 FLOPs 更少**◊ Parámento más significa conocimiento más, activa FLOPs ◊ Más significa cada palabra en el cálculo más.

### 代价:内存(La captura: memoria)

No importa qué expertos activen, todos los expertos están en la GPU.

```figure
expert-routing
```

## 动手实现(Construirlo)

参见 `code/main.py` Con una base de normas de construcción de la capa de la UE, incluidos:

- `n_experts=8`个类 SwiGLU 专家(para la demostración, cada uno sólo una capa lineal)
- Top-k=2 路由
- softmax 归一化门控权重
-  a través de cada especialista para lograr el equilibrio sin pérdida de ayuda

`code/main.rs`Rust 移植 version de la misma función y la misma versión de la demostración, sólo se utiliza la base de datos estándar.

```bash
python3 code/main.py
rustc --edition 2021 -O code/main.rs -o /tmp/lesson && /tmp/lesson
```

### Paso 1: el router)

```python
def route(hidden, W_router, top_k, bias):
    scores = [sum(h * w for h, w in zip(hidden, W_router[e])) for e in range(len(W_router))]
    biased = [s + b for s, b in zip(scores, bias)]
    top_idx = sorted(range(len(biased)), key=lambda i: -biased[i])[:top_k]
    # softmax over ORIGINAL scores of the chosen experts
    chosen = [scores[i] for i in top_idx]
    m = max(chosen)
    exps = [math.exp(c - m) for c in chosen]
    s = sum(exps)
    gates = [e / s for e in exps]
    return top_idx, gates
```

偏置影响选择,不影响门控制权重──这是DeepSeek-V3的技巧:偏置纠正负载不均,却不改变模型预测方向──

### Paso 2: ejecuta 100 tokens a través del router)

Seguir los expertos activar frecuencias. No hay cambios de los expertos, el uso tiende a cambiar.`-γ`, utilizó insuficientes especialistas`+γ`), número de veces                                                                                                                                                                                                                                                             

### Paso 3: Comparación del número de parámetros)

印印 MoE 配置的密等效参数──仿 DeepSeek-V3:256 个路由专家、1个共享专家、8个激活专家,d_model=7168──总参数惊人,激活数是密 Llama 3 70B 的七分之一──

## 实际应用(Use It)

Abrazar la cara 加载方式:

```python
from transformers import AutoModelForCausalLM, AutoTokenizer
model = AutoModelForCausalLM.from_pretrained("mistralai/Mixtral-8x22B-v0.1")
```

En el marco de la producción de 2026 años, VLLM originalmente apoyó a la MoE 路由, SGLang 提供最快的专家并行路径──两者均自动处理顶级选择与专家并行──

**何时选择 MoE：**
- Esperamos obtener una calidad de vanguardia en un costo de cálculo por palabra más bajo.
- Hay suficiente evidencia de que existen y los expertos y la infraestructura de la empresa.
- 工作负载侧重词元生成(聊天、代码),而非长上下文(长文档) 』

**何时不选 MoE：**
- 边缘部署:不管激活多少FLOP, tienes que pagar todos los costes de almacenamiento。
- 延迟关键的单用户服务:专家路由增加开销.
- 小模型(<7B):La calidad de MoE sólo aparece después de superar aproximadamente 6B  activar el cálculo de los parámetros valores.

## 交付成果(Envío)

参见 `outputs/skill-moe-configurator.md` Esta habilidad se basa en el presupuesto de los parámetros  entrenamiento de la palabra y la implementación de objetivos, para el nuevo Ministerio de Educación  seleccionar E ̊k 和 compartir los diseños de los expertos 

## 练习(Ejercicios)

1. **简单。**运行                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                           `code/main.py`, observar cómo se ha actualizado el uso de los expertos en el equilibrio entre las 50 generaciones.
2. **中等。**Usar un router basado en hash para reemplazar un router de aprendizaje (definitividad, no necesita aprender)
3. **困难。**实现组相对策略优化 (Group Relative Policy Optimization, GRPO)式轨迹匹配路由(DeepSeek-V3.2 技巧): registro de expertos en la evaluación, escalado en el cálculo, uso forzoso de la misma ruta.

## 关键术语(Términos clave)

| 术语 | 常见说法 | 实际含义 |
|------|-----------------|-----------------------|
| 专家（Expert） | “许多 FFN 之一” | 独立前馈网络，其参数专用于 FFN 计算的稀疏部分。 |
| 路由器（Router） | “门控” | 为每词元对各专家打分的小型线性层，再做 top-k 选择。 |
| Top-k 路由（Top-k routing） | “每词元 k 个激活专家” | 每词元的 FFN 计算恰好经过 k 个专家，按门控加权。 |
| 辅助损失（Auxiliary loss） | “负载均衡惩罚” | 惩罚专家使用率倾斜的额外损失项。 |
| 无辅助损失（Auxiliary-loss-free） | “DeepSeek-V3 的技巧” | 只在路由器选择上使用每专家偏置实现均衡，不增加梯度。 |
| 共享专家（Shared expert） | “始终启用” | 所有词元都经过的额外专家，用于捕捉共同知识。 |
| 专家并行（Expert parallelism） | “按专家分片” | 将不同专家分布到不同 GPU，经网络路由词元。 |
| 稀疏性（Sparsity） | “激活参数小于总参数” | 比值 $k \times \text{expert size} / (E \times \text{expert size})$；DeepSeek-V3 为 37/671 ≈ 5.5%。 |

## 延伸阅读(Lea más)

- [Shazeer 等（2017）：超大规模神经网络：稀疏门控混合专家层（Outrageously Large Neural Networks: The Sparsely-Gated Mixture-of-Experts Layer）](https://arxiv.org/abs/1701.06538)El pensamiento se originó.
- [Fedus、Zoph、Shazeer（2022）：Switch Transformer：用简单高效的稀疏性扩展至万亿参数模型（Switch Transformer: Scaling to Trillion Parameter Models with Simple and Efficient Sparsity）](https://arxiv.org/abs/2101.03961)El nuevo modelo de la tecnología de la información.
- [Jiang 等（2024）：Mixtral 专家混合（Mixtral of Experts）](https://arxiv.org/abs/2401.04088):Mixtral 8×7B。
- [DeepSeek-AI（2024）：DeepSeek-V3 技术报告（DeepSeek-V3 Technical Report）](https://arxiv.org/abs/2412.19437)MLA、无辅助损失 MoE 与多词元预测(Multi-Token Prediction, MTP) ⋅
- [Wang 等（2024）：混合专家的无辅助损失负载均衡策略（Auxiliary-Loss-Free Load Balancing Strategy for Mixture-of-Experts）](https://arxiv.org/abs/2408.15664)El análisis de la situación de los Estados miembros en el sector de la energía
- [Dai 等（2024）：DeepSeekMoE：迈向混合专家语言模型的极致专家专门化（DeepSeekMoE: Towards Ultimate Expert Specialization in Mixture-of-Experts Language Models）](https://arxiv.org/abs/2401.06066)El estudio de la información sobre el uso de los módulos de trabajo en el mundo del trabajo
- [Kim 等（2022）：DeepSpeed-MoE：推进混合专家推理与训练（DeepSpeed-MoE: Advancing Mixture-of-Experts Inference and Training）](https://arxiv.org/abs/2201.05596)El artículo de la Comisión de Asuntos Exteriores de la Unión Europea
