# 混合记忆:向量 + 图 + KV(Memoria híbrida: Vector + Gráfico + KV)

> 混合记忆 (memoria híbrida)并行运行三种存储:向量用于语义相似度,键值 (KV)用于快速事实查询,图用于实体关系推理,再由评分层在检索时融合结果―― es el modelo de memoria externa de producción de uso extendido;Mem0(Chhikara 等人,2025) es una de las realizaciones de referencia―

**Type:** Build
**Languages:** Python (stdlib), TypeScript
**Prerequisites:** 阶段 14 · 07（MemGPT）、阶段 14 · 08（Letta 记忆块，Letta Blocks）
**Time:** ~75 分钟

## 学习目标 (Objetivos de aprendizaje)

- Explicar por qué un solo almacenamiento, ya sea solo en volumen, solo en imágenes o solo en KV, no es suficiente para satisfacer las necesidades de memoria de un cuerpo inteligente.
- Explicar tres tipos de almacenamiento de Mem0 y cada uno de los objetivos de optimización.
- 描述 Mem0的融合评分(Fusion Scoring): relevancia, importancia, cercanía y por qué es un aumento de la capacidad y no una estructura de nivel―
- Usando el estándar de implementar el sistema de memoria de almacenamiento,`add()`写入全部三种存储,`search()`融合結果──

## 问题(El problema)

Cada tipo de almacenamiento sólo se adapta a una de las tres clases de consultas:

- **语义相似度（Semantic similarity）**La semana pasada hablamos de qué problemas de desplazamiento de los cuerpos inteligentes.
- **事实查询（Fact lookup）**¿Qué es el número de teléfono de usuario?
- **关系推理（Relationship reasoning）**¿Qué clientes comparten el mismo facturador?

El grupo de expertos de la memoria inteligente en la misma reunión emitió este tipo de consultas.`add`- ¿ Qué ?`search`接接后连接三者, reintegrarlas en función de evaluación.

## 概念(El concepto)

### 三种存储并行(Tres tiendas en paralelo)

Mem0(arXiv:2504.19413,2025 年 4 月) ejecutar `add(text, user_id, metadata)`时:

1. El proceso de selección de candidatos es un proceso impulsado por el LLM.
2. Para escribir cada hecho en el almacén de valores, utilizar emplazamiento
3. Para escribir cada hecho en KV  almacenamiento, en (usuary_id, fact_type, entity)$O(1)$¿Qué es lo que está pasando?
4. El proyecto de investigación de la Comisión sobre la seguridad de los datos de la información sobre la información sobre la información sobre la información de la información de la información de la información de la información de la información de la información de la información de la información de la información de la información de la información de la información de la información de la información de la información de la información de la información de la información de la información de la información de la información de la información de la información de la información de la información de la información de la información de la información de la información de la información de la información de la información de la información de la información de la información de la información de la información de la información de la información de la información de la información de la información de la información de la información de la información de la información de la información de la información de la información de la información de la información de la información de la información de la información de la información de la información de la información de la información de la información de la información de la información de la información de la información de la información de la información de la información de la información de la información de la información de la información de la información de la información de la información de la información de la información de la información de la información de la información de la información de la información de la información de la información de la información de la información de la información de la información.

 ejecutar `search(query, user_id)`时:

1. Para el almacenamiento de la cantidad de memoria, regresa a la altura de la memoria.
2. KV 存储按从查询推导出的 (user_id, tipo, entidad) 键返回直接命中──
3. 图存储返回从查询实体可达的子图.
4. 评分层融合三者──

### 融合评分(Puntura de fusión)

```
score = w_relevance * relevance(q, record)
      + w_importance * importance(record)
      + w_recency * recency(record)
```

- **相关性（Relevance）**:                                                                                                                                                                                                                                                               
- **重要性（Importance）**Algunos hechos son más importantes, como el nombre, la identidad, la política.
- **近期性（Recency）**: Se realizará una disminución de índice de datos en función del tiempo de la inscripción o lectura anterior.

权重按产品调整──聊天智能体提高 `w_recency`, 合规智能体提高 `w_importance`,检索智能体提高 `w_relevance`¿Qué es eso?

### Memorandum y el tiempo de la reflexión

Mem0g 增加冲突检测器──新事实与已有边缘矛盾时,已有边缘被标记为无效,但不删除──时态查询,例如用户三月份居住在哪个城市?,遍历指定时间有效的子图──

Este es el comportamiento de la clase de regulación que se promueve en el modelo de Letta 失效处理.

### 基准测试数字(Números de referencia)

Mem0 论文报告了以下结果(2025):

- **LoCoMo**(长对话记忆): 91.6
- **LongMemEval**(长时程情景记忆): 93.4
- **BEAM 1M**(1M 词元记忆基准): 64.1

En comparación con la base de datos, incluyendo la base de 128k LLM, el almacenamiento de masa plana, el KV plano, está a la vuelta de 10 años, quizás.

### 作用域分类(Taxonomía del alcance)

Mem0 按作用域划分记忆:

- **用户记忆（User memory）**La política de la Unión Europea se ha desarrollado de manera eficaz.`user_id`Por qué no?
- **会话记忆（Session memory）**: en un solo trayecto de existencia permanente.
- **智能体记忆（Agent memory）**: Estado de cada ejemplo de inteligencia.

Cada vez que escribe, elige un dominio de acción. Requisitos pueden ser realizados en diferentes dominios de acción.

### Este modelo va a salir de error (donde este patrón va mal)

- **嵌入偏移（Embedding drift）。**Las primeras 100 consultas parecen ser resultados de un tamaño de velocidad correcto, que se vuelven a reinsertar regularmente para el mayor número de veces de uso de los registros anteriores.
- **KV 结构定义无序扩张（KV schema creep）。** `(user_id, type, entity)`Parece simple, pero cada equipo añade su propio.`type`后就不再如此──每季度审计类型集合──
- **图膨胀（Graph explosion）。**Un extractor de ruido por mensaje aumenta 50 条边缘.`add`De la imagen, la cantidad de entrada, el abandono bajo la confianza.

```figure
ae-memory-fusion
```

## 动手实现(Construirlo)

`code/main.py`Utilizando el estándar de almacenamiento:

- `VectorStore`En el caso de los sistemas de configuración, el sistema de configuración de los sistemas de configuración de los sistemas de configuración de los sistemas de configuración de los sistemas de configuración de los sistemas de configuración de configuración de los sistemas de configuración de configuración de configuración de los sistemas de configuración de configuración de configuración de configuración de configuración de configuración de configuración de configuración de configuración de configuración de configuración de configuración de configuración de configuración de configuración de configuración de configuración de configuración de configuración de configuración de configuración de configuración de configuración de configuración de configuración de configuración de configuración de configuración de configuración de configuración de configuración de configuración de configuración de configuración de configuración de configuración de configuración de configuración de configuración de configuración de configuración de configuración de configuración de configuración de configuración de configuración de configuración de configuración de configuración de configuración de configuración de configuración de configuración de configuración de configuración de configuración de configuración de configuración de configuración de configuración de configuración de configuración de configuración de configuración de configuración de configuración de configuración de configuración de configuración de configuración de configuración de configuración de configuración de configuración de configuración de configuración de configuración de configuración de configuración de configuración de configuración de configuración de configuración de configuración de configuración de configuración de configuración de configuración de configuración de configuración de configuración de configuración de configuración de configuración de configuración de configuración de configuración de configuración de configuración de configuración de configuración de configuración de configuración de configuración de configuración de configuración de configuración de configuración de configuración de configuración de configuración de configuración de configuración de configuración de configuración de configuración de configuración de configuración de configuración de configuración de configuración de configuración de configuración de configuración de configuración de configuración de configuración de configuración de configuración de configuración de configuración de configuración de configuración de configuración de configuración de configuración de configuración de configuración de configuración de configuración de configuración de tipo de configuración de tipo de tipo de tipo de tipo de tipo de tipo de tipo de tipo de tipo de
- `KVStore`En el caso de las empresas:`(user_id, fact_type, entity)`Por qué no?
- `GraphStore`:带类型的边 (sujeto, relación, objeto, válido)
- `Mem0`: top层门面(Facada), proporcionada `add()`¿Qué es esto?`search()`、Conservando el campo de la evaluación y la percepción.
- Un ejemplo completo de la trayectoria de un diálogo de muchos usuarios.

运行:

```
python3 code/main.py
npx tsx code/main.ts
```

输出展示三条独立召回路径和融合后的顶点调整 `main()`顶部的评分权重,观察排序变化──

## 实际应用(Use It)

- **Mem0（Apache 2.0）**: se puede utilizar para la producción.
- **Letta**: núcleo 記憶 归档三层;可自带向量和图后端──
- **Zep**El programa de investigación y desarrollo de la tecnología de la información (FAT) incluye:
- **自定义构建（Custom builds）**: adaptarse a la situación de un extractor que necesita un control preciso, como la de la norma, o a la situación de un peso de concentración, como el de un cuerpo inteligente de voz dominante a corto plazo.

## 交付成果(Envío)

`outputs/skill-hybrid-memory.md`El proceso de elaboración de los datos de la memoria de los archivos de memoria, de los archivos de memoria de los archivos de memoria, de los archivos de memoria de los archivos de memoria, de los archivos de memoria de los archivos de memoria, de los archivos de memoria de los archivos de memoria, de los archivos de memoria de los archivos de memoria, de los archivos de memoria de los archivos de memoria, de los archivos de memoria de los archivos de memoria, de los archivos de memoria, de los archivos de memoria de memoria, de los archivos de memoria, de los archivos de memoria, de los archivos de memoria, de los archivos de memoria, de los archivos de memoria, de los archivos de memoria, de los archivos de memoria, de los archivos de memoria, de los archivos de datos, de los archivos de datos y de los archivos de datos de datos, de los archivos de datos y de los archivos de datos.

## 练习(Ejercicios)

1. ¿Es posible que el sistema de análisis de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos
2. 添加时态 consulta:`search(query, as_of=timestamp)` Sólo regresar al tiempo o a los registros vigentes anteriores  ¿Qué tipo de almacenamiento necesita más cambios?
3. 实现冲突检测器:传入事实与图边矛盾时,使旧边失效并记录两者──使用用户居住在柏林 -> 用户居住在里斯本测试──
4. 扩展融合评分器,加入 `user_feedback`¿Cómo evitar que los registros de búsqueda, por ejemplo, el cuerpo inteligente, regresen sólo a los registros que ya le gustan?
5. 阅读 Mem0 文档(`docs.mem0.ai`••••••••••••••••••••••••••••••••••••••••••••••••••••••••••••••••••••••••••••••••••••••••••••••••••••••••••••••••••••••••••••••••••••••••••••••••••••••••••••••••••••••••••••••••••••••••••••••••••••••••••••••••••••••••••••••••••••••••••••••••••••••••••••••••••••••••••••••••••••••••••••••••••••••••••••••••••••••••••••••••••••••••••••••••••••••••••••••••••••••••••••••••••••••••••••••••••••••••••••••••••••••••••••••••••••••••••••••••••••••••••••••••••••••••••••••••••••••••••••••••••••••••••••••••••••••••••••••`mem0`客户端调用, con la misma 20 条测试查询比较检索质量──

## 关键术语(Términos clave)

| 术语（Term） | 常见说法 | 实际含义 |
|------|----------------|------------------------|
| 混合记忆（Hybrid memory） | “向量加图加 KV” | 并行写入三种存储，检索时融合 |
| 事实抽取（Fact extraction） | “记忆摄入” | 用 LLM 将文本分解为 (entity, relation, fact) 元组 |
| 融合评分（Fusion scoring） | “相关性排序” | 相关性、重要性、近期性的加权和 |
| 作用域（Scope） | “记忆命名空间” | user / session / agent，决定谁能看到什么 |
| Mem0g | “记忆图” | 带时态有效性的类型化边，用于关系查询 |
| 时态失效（Temporal invalidation） | “软删除” | 将被反驳的边标记为无效，绝不删除 |
| 嵌入偏移（Embedding drift） | “检索腐化” | 向量质量随语料增长而退化，应定期重新嵌入 |

## 延伸阅读(Lea más)

- [Chhikara 等人，Mem0（arXiv:2504.19413）](https://arxiv.org/abs/2504.19413):原始论文──
- [Mem0 文档（Docs）](https://docs.mem0.ai/platform/overview)El proyecto de investigación de la Comisión sobre la seguridad de los trabajadores
- [Packer 等人，MemGPT（arXiv:2310.08560）](https://arxiv.org/abs/2310.08560):虚拟上下文前身──
- [Letta，记忆块博客（Memory Blocks）](https://www.letta.com/blog/memory-blocks):同源的三层设计──
