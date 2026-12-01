# O valor da reserva de recursos e da prestação de serviços (Train-Service偏差)

> Uma característica deve ser definida apenas por um conjunto, mas há dois modos de leitura: o treinamento lê-la em cada momento de histórico de cada etiqueta, o serviço lê-la em seu valor mais recente. Quando os dois métodos de leitura não são de acordo, o modelo online é o que ele nunca treinou para entrar.

**Type:** Build
**Languages:** Python, TypeScript
**Prerequisites:** 阶段 2，第 08 课（特征工程）、第 13 课（机器学习流水线）、第 15 课（时间序列）与第 19 课（机器学习系统设计）
**Time:** ~100 分钟

## Objectivos de aprendizagem)

- 说明离线存储(Offline Store) 、在线存储(Online Store) 、实体(Entidade) 、事件时间(Event Timestamp) 及生存时间(TTL) 的作用
- 实现时间点正确连接(Point-in-time Correct Join),并展示朴素连接如何把未来数值复制进训练数据
- 列举造成训练-服务偏差 (训练-服务偏差) 列举造成训练-服务偏差 (训练-服务偏差) 列举造成训练-服务偏差 (训练-服务偏差) 列举造成训练-服务偏差 (训服务偏差) 列举造成训练-服务偏差 (训服务偏差) 列举造成训练-服务偏差 (训服务偏差) 列举造成训练-服务偏差 (训服务偏差) 列举造成训练偏差 (训服务偏差) 列举导致训练偏差 (训服务偏差) 列举导致训练偏差 (训服务偏差) 列举导致训练偏差) 列举导致训练偏差 (训服务偏差) 列举导致训练偏差 (训偏差) 列不一致与时间穿越的原因) 列列列列列列列列列举导致训练偏差 (因因因因因因因因因因因因因因因因因因因因因因因因因因因因因因因因因因因因因因因因因因因因因因因因因因因因因因因因因因因因因因因因因因因因因因因因因因因因因因因因因因因因因因因因因因因因因因因因因因因因因因因因因因因因因因因因因因因因因因因因因因因因因因因因因因因因因因因因因因因因因因因因因因因因因因因因因因因因因因因因因因因因因因因因因因因因因因因因因因因因因因因因因因因因因因因因因因因因因因因因因因因因因因因因因因因因因因因因因因因因因因因因因因因因因因因因因因因因因因因因因因因因因因因因因因因因因因因因因因因因因因因因因因因因因因因因因
- 构建特征注册表(Feature Registry), deixe definir a mesma característica ao mesmo tempo que fornece treinamento e serviço
- Em não leitura de dados futuros, em base a data histórica, um novo recurso é preenchido.
-  através da comparação entre o mesmo corpo no mesmo ponto de tempo, características e trajetórias de treinamento produzem características, teste de treinamento-serviço diferença

## 问题(O problema)

Uma equipe desenvolveu um modelo de previsão de vendas.`user_id`Colocar o tag e o user characteristics link up, não usar `days_since_last_purchase`訓練出一条規則,離線准确率高达0.948──

Mas no fluxo real de lançamento online, o desempenho dele não é como uma versão antiga mais antiga e mais simples. Originalmente, o recurso do usuário permanece com o valor de lançamento mais recente de cada usuário, proveniente do dia de tag, algumas semanas depois. Um usuário que fez a última encomenda no 115o dia, no 175o dia, o recurso mostrou que já havia 60 dias inativos, então o recurso divulgou a resposta diretamente ao modelo. Ao mesmo tempo, outra equipe reescreveu um recurso do serviço em outra linha: suas janelas de 30 dias mais de um dia, e preencheram o valor padrão para os novos usuários como -1 e não 365..

Estas duas falhas surgem da mesma fonte: treinamento e serviço utilizam dois conjuntos diferentes de métodos para calcular o mesmo recurso. Este curso irá começar do zero para construir o recurso de armazenamento de componentes principais: redação de registro de características, histórico de reabastecimento, tempo de ponto de ligação, armazenamento on-line de TTL e detector de desvios, e utilizar o código de demonstração para o valor específico de re-realização.

## 概念(O conceito)

### Duas partes do mesmo traço

A formação e o serviço on-line são muito diferentes dos recursos de informação:

| 特性 | 训练（离线） | 服务（在线） |
|---|---|---|
| 核心问题 | “这 1000 万个 (entity, time) 对在各自时刻的特征值分别是什么？” | “这一个实体此刻的特征值是什么？” |
| 时间维度 | 过去大量的历史时间点 | 当前时刻 |
| 数据规模 | 每次作业数百万行 | 每次请求一行 |
| 延迟要求 | 几分钟内完成即可 | 几毫秒内返回 |
| 存储介质 | 离线存储：带时间戳的完整历史，存放于列式文件或数据仓库 | 在线存储：每个实体的最新值，存放于键值数据库 |

O Feature Store (em inglês: Feature Store) depende do mesmo conjunto de características definidas para manter simultaneamente estas duas classes de armazenamento.

```mermaid
flowchart LR
    R[原始事件] --> D[注册表中的<br/>特征定义]
    D --> O[离线存储<br/>带时间戳的历史数据]
    O --> J[与标签做<br/>时间点连接]
    J --> T[训练集]
    O --> M[物化同步]
    M --> N[在线存储<br/>每个实体的最新值]
    N --> S[线上服务请求]
    S --> L[记录的服务特征日志]
    L --> K[偏差检测]
    J --> K
```

### 实体、时间 与 TTL

Cada linha de registro de características pode ser desenhada com quatro conceitos:

- **实体（Entity）。**Características descritas`user_id`Ou `card_id`- Não.
- **事件时间戳（Event timestamp）。**O valor da característica é o ponto de tempo de criação do negócio. Por exemplo, até 14 dias, o tempo de compra é 14 dias.
- **创建时间戳（Created timestamp）。**O sistema coloca esta linha no arquivo de tempo. O tempo de execução de hoje será muito cedo.
- **生存时间（TTL）。**O valor de características mais válido do que o TTL será considerado como ausente, alterando assim o valor padrão.

Compartilhar o mesmo corpo, fonte de dados e TTL é um conjunto de características, geralmente chamado de características.

### 时间点正确连接 ((Ponto em tempo Corretas articulações)

Uma prova de treino precisa associar o valor das características existentes no momento em que o tag já existia.

1. Encontrar todas as características do mesmo corpo.
2.                                                                                                                                                                                                                                                               
3. Da parte de cima da linha.
4. Se o tempo de tag  redução do tempo do evento  exceder o TTL, será abandonado

A seguir, por exemplo, um usuário, o tag aconteceu no dia 16, característico de cada semana:

| 特征行日期 | `purchases_30d` | 时间点连接 | 仅按 `user_id` 的朴素连接 |
|---|---|---|---|
| 7 | 4 | | |
| 14 | 3 | 选中 | |
| 21 | 1 | 未来数据 | |
| 28 | 0 | 未来数据 | 选中 |

O tag examinou se o usuário não tinha consumo entre os 17 dias e os 46 dias. A linha de características do 28 dias já foi registada no período de quietude após o tag.

Nós também nos contamos com a mesma razão na sequência de tempo por dados de divisão de tempo.

### 訓練-服務偏差的因因因

O Google  regras de aprendizagem de máquina                                                                                                                                                                                                                                                          

| 成因 | 实际发生的事情 | 演示程序中的例子 |
|---|---|---|
| 双套代码路径 | 训练与服务用两套不同代码计算特征 | 服务窗口多算了 `now - 30` 那一天，而训练窗口没有 |
| 过期特征 | 服务读到的特征与训练所用特征的时效年龄不同 | 训练读取按周快照，而新服务现算实时值 |
| 默认值不一致 | 两条路径用不同的数值填补缺失值 | 训练对“尚无购买”填 365，服务却填 -1 |
| 时间穿越 | 训练读到了标签时刻之后的未来特征值 | 朴素连接对每条标签都取最新快照 |

O artigo 32o do mesmo regulamento exige que o mesmo código seja usado tanto quanto possível entre a linha de treinamento e a linha de serviço.

### Lista de inscrições

Registro é um registro único definido por um registro. Cada registro contém um nome, um corpo, uma fonte de dados, uma mudança de lógica, uma janela de tempo, um valor de referência, um TTL, um responsável, uma versão e um documento de instrução.

两条规则保证 não surge perturbado:

- O treinamento e o serviço são dois caminhos diretamente do registro.
-  Modificar a definição deve ser construída uma nova versão, a versão antiga continua a ser mantida, deixando o modelo antigo ainda em funcionamento continuar a usar as mesmas características de qualidade que ele exerceu.

### 历史回填(Backfills)

As novas características de Rangoon não têm registro histórico, mas o treinamento de modelo requer que ele seja definido em cada um dos momentos de cada marca histórica.

O custo de cálculo de reabastecimento aumenta com o número de fatores multiplicados pelo número de dias, e também tem uma fuga oculta: hoje em dia, o reabastecimento escreve o tempo do evento anterior, mas os dados de origem que ele lê podem conter registros adiantados ou modificados posteriormente.

### 检测偏差

O artigo 29o da mesma orientação recomenda: registar o valor das características utilizadas na prática durante o serviço, e depois reutilizar ou avaliá-las durante o treinamento.

Para identificar os elementos específicos, é necessário apenas comparar os três componentes:

1. Em geral, o sistema de armazenamento é um sistema de armazenamento de dados.
2. 实时现算 vs 训练连接──这把时效差异 ( 效差) 单独隔离出来──
3. Segundo conjunto de código de rotação versus real-time actual calculação.

```figure
mlprod-pit-join
```

## 动手实现(Construir)

`code/main.py`O código do meio usa apenas Python 標準庫── tempo com número de dias inteiros, a bateria de trabalho de uma vez por semana será no 7、14...... até no 175 図書 快照──

### 1o passo: Características definidas e registro

`FeatureDefinition`Transformar a lógica para escrever dados estruturados: modo de aglutinação, janela de tempo e valor em default.`compute`Não vou ficar mais tarde .`as_of`O que aconteceu?

```python
@dataclass(frozen=True)
class FeatureDefinition:
    name: str
    entity: str
    aggregate: str
    window_days: int | None
    default: float
    version: int = 1
    owner: str = "growth-team"
    description: str = ""

    def compute(self, events: list[Event], as_of: int) -> float:
        visible = [e for e in events if e.day <= as_of]
        if self.window_days is not None:
            visible = [e for e in visible if e.day > as_of - self.window_days]
        if self.aggregate == "count":
            return float(len(visible))
        if self.aggregate == "sum":
            return round(sum(e.amount for e in visible), 2)
        if self.aggregate == "days_since_last":
            return float(as_of - max(e.day for e in visible)) if visible else self.default
        raise ValueError(f"unknown aggregate {self.aggregate!r}")
```

`FeatureRegistry.register`Permitir reinscrição de identidade, mas se o mesmo nome e a mesma versão definirem de forma diferente, o relatório será rejeitado.`fill_defaults` assegurar que os dois caminhos utilizem o mesmo valor padrão em caso de falta de características

Modelo através de similar`spend_30d@1`O que é o "Fixed Feature Version"?`compute`和 `fill_defaults`会解析这种带版本的引用,不带 `@`É um dos mais importantes livros de ficção científica.`@`Mas falta a versão número de citações directamente lançado`ValueError`, prevê a redação do texto perder silêncio read into latest version.

### Segundo passo: Reemplenho de armazenamento

```python
def backfill(registry: FeatureRegistry, names: list[str], events: list[Event], days: list[int]) -> list[FeatureRow]:
    rows = []
    for entity, entity_events in sorted(group_events(events).items()):
        for day in days:
            rows.append(FeatureRow(entity, day, registry.compute(names, entity_events, day)))
    return rows
```

O programa de demonstração foi realizado por 299 usuários em 25 个快照日回填 3 个特征,共生成 7475 行特征记录──

### 第 3 步: tempo ponto de ligação

Primeiro, vamos ordenar as características de cada objeto por dia; depois, para cada rótulo, usamos`bisect_right`找到不晚于标签日的最晚一行;最后再通过 TTL 检查丢弃过陈旧的行──

```python
def point_in_time_join(labels: list[LabelRow], rows: list[FeatureRow], ttl_days: int | None = None) -> list[JoinedRow]:
    by_entity: dict[str, list[FeatureRow]] = defaultdict(list)
    for row in rows:
        by_entity[row.entity].append(row)
    days_index = {}
    for entity, entity_rows in by_entity.items():
        entity_rows.sort(key=lambda r: r.day)
        days_index[entity] = [r.day for r in entity_rows]
    joined = []
    for label in labels:
        days = days_index.get(label.entity, [])
        pos = bisect.bisect_right(days, label.day) - 1
        match = by_entity[label.entity][pos] if pos >= 0 else None
        if match is not None and ttl_days is not None and label.day - match.day > ttl_days:
            match = None
        joined.append(JoinedRow(
            label.entity, label.day, label.label,
            match.day if match else None, match.values if match else None,
        ))
    return joined
```

### 4o passo: quantificar as vazões de dados causadas por ligações simples

`naive_latest_join`Apenas por ligação física, portanto, para cada rótulo são retiradas as características mais recentes. O programa de demonstração construiu o rótulo em 100、120 e 140 dias e aprovou as regras de características individuais em dois conjuntos de treinamento, seguindo-se por duas regras de teste em novos rótulos no rótulo de 145 dias:

```console
  naive join used a snapshot from after the label day for 100% of rows
  offline accuracy, naive join: 0.948 (rule: idle > 53 days)
  offline accuracy, PIT join:   0.893 (rule: idle > 19 days)
  accuracy on day 145, trained with naive join: 0.763
  accuracy on day 145, trained with PIT join:   0.876
```

O resultado foi um aumento de 0,948 em relação a 0,893, mas foi muito menor em relação a 0,876.

### 5o passo: Simulância entre armazenamento e realização

O armazém online para cada entidade só retém uma linha de registro mais recente, e recusa-se a retornar mais do que a data passada do TTL.`materialize`Apenas escrever o dia não é mais tarde do que o tempo de operação.

```python
class OnlineStore:
    def __init__(self, ttl_days: int):
        self.ttl_days = ttl_days
        self._latest: dict[str, FeatureRow] = {}

    def write(self, row: FeatureRow) -> None:
        current = self._latest.get(row.entity)
        if current is None or row.day >= current.day:
            self._latest[row.entity] = row

    def read(self, entity: str, now: int) -> dict[str, float] | None:
        row = self._latest.get(entity)
        if row is None or row.day > now or now - row.day > self.ttl_days:
            return None
        return dict(row.values)
```

Quando o TTL é 10 天时, em 145 天读取会返回第140 天的特征行; se não houver um novo materialismo, alcançar o 160 天再读就会改变默认值, pois o 140 天的行已经过期20 天了。

### 第 6 步:偏差检测

`detect_skew`Em comparação com os dois`(entity, day)`Para a visão de características principais, o relatório de características incongruência com a diferença absoluta média, e quando o valor de mais de 1% é diferente, a diferença é marcada.`ValueError`Porque o erro de solicitação oculta a diferença, e sem o erro de solicitação, nada também não é verificado.

```python
def detect_skew(
    training: dict[tuple[str, int], dict[str, float]],
    serving: dict[tuple[str, int], dict[str, float]],
    features: list[str],
    tolerance: float = 1e-6,
    max_mismatch_rate: float = 0.01,
) -> list[SkewReport]:
    if set(training) != set(serving):
        raise ValueError(f"{len(set(training) ^ set(serving))} keys are in only one view: log and compare the same requests")
    if not training:
        raise ValueError("no requests to compare")
    keys = sorted(training)
    reports = []
    for feature in features:
        diffs = [abs(training[k][feature] - serving[k][feature]) for k in keys]
        mismatches = sum(1 for d in diffs if d > tolerance)
        rate = mismatches / len(keys)
        mean_diff = sum(diffs) / len(keys)
        reports.append(SkewReport(feature, len(keys), rate, mean_diff, rate > max_mismatch_rate))
    return reports
```

O programa de demonstração registrou os pedidos entre os 141 e os 150 dias (incluindo 20 novos usuários sem nenhum registro histórico), e o conceito de execução mencionou o seguinte:

```bash
python3 code/main.py
npx tsx code/main.ts
```

```console
=== Skew checks on 383 logged requests, days 141 to 150 ===
  online store read  vs  training join (one definition, same snapshots)
    ok   days_since_last_purchase   mismatch   0.0%  mean |diff|    0.00
    ok   purchases_30d              mismatch   0.0%  mean |diff|    0.00
    ok   spend_30d                  mismatch   0.0%  mean |diff|    0.00
  fresh compute      vs  training join (staleness only)
    SKEW days_since_last_purchase   mismatch  83.0%  mean |diff|    2.77
    SKEW purchases_30d              mismatch  30.5%  mean |diff|    0.38
    SKEW spend_30d                  mismatch  37.1%  mean |diff|   16.77
  second code path   vs  fresh compute (code differences only)
    SKEW days_since_last_purchase   mismatch   5.5%  mean |diff|   20.07
    SKEW purchases_30d              mismatch  12.5%  mean |diff|    0.13
    SKEW spend_30d                  mismatch  12.5%  mean |diff|    5.09
```

按顺序解读 这三组输出:

- **同一定义、同一快照。**O armazenamento online e a formação ligam-se ao mesmo volume de material, por isso a diferença é de zero.
- **数据时效差异。**O valor real em tempo real é diferente da taxa de rápido de cada semana na maioria das solicitações; aqui os dados atualizados não são necessariamente melhores, pois o modelo aprendido durante o treino é o valor de rápido de seis dias mais atrasado.
- **代码实现差异。**O segundo conjunto de código de rotas tem 12,5% de contato de janelas, porque ele mais conta um dia; e`days_since_last_purchase`Embora apenas os novos usuários tenham feito erros, o número de erros foi de 5,5% (mais de 1 a 3), mas a amplitude de erro é de -1, 365 a 55.

## 实际应用(Use It)

A festa é um recurso de armazenamento aberto. Todos os componentes que temos de escrever desde zero têm um conceito de resposta:

| 从零实现组件 | Feast 对应物 |
|---|---|
| `FeatureDefinition`, `FeatureRegistry` | 特征仓库中的 `Entity`、`FeatureView` 与 `Field`，通过 `feast apply` 注册 |
| `FeatureRow` 历史表 | 离线存储，例如基于 Parquet 文件或数仓表的 `FileSource` |
| 带 TTL 的 `point_in_time_join` | `store.get_historical_features(entity_df=..., features=[...])` |
| `materialize` | `feast materialize-incremental <end time>` |
| `OnlineStore.read` | `store.get_online_features(features=[...], entity_rows=[...])` |
| 创建时间戳校验 | 数据源上的 `created_timestamp_column` 与 `filter_by_created_timestamp=True` |

Feast 中的特征定义大致如下(代码 快速入门示例,运行本课不需要安装它):

```python
from datetime import timedelta

from feast import Entity, FeatureView, Field, FileSource
from feast.types import Float32, Int64

user = Entity(name="user", join_keys=["user_id"])

user_activity_source = FileSource(
    name="user_activity_source",
    path="data/user_activity.parquet",
    timestamp_field="event_timestamp",
    created_timestamp_column="created",
)

user_activity = FeatureView(
    name="user_activity",
    entities=[user],
    ttl=timedelta(days=10),
    schema=[
        Field(name="purchases_30d", dtype=Int64),
        Field(name="spend_30d", dtype=Float32),
        Field(name="days_since_last_purchase", dtype=Int64),
    ],
    source=user_activity_source,
)
```

Em seguida, o treinamento e o serviço percorreram o mesmo caminho:

```python
from feast import FeatureStore

store = FeatureStore(repo_path=".")

training_df = store.get_historical_features(
    entity_df=labels_df,
    features=["user_activity:purchases_30d", "user_activity:days_since_last_purchase"],
    filter_by_created_timestamp=True,
).to_df()

online = store.get_online_features(
    features=["user_activity:purchases_30d", "user_activity:days_since_last_purchase"],
    entity_rows=[{"user_id": 42}],
).to_dict()
```

`labels_df`Cada vez que guardamos um rótulo e o seu`user_id`- Não.`event_timestamp`O TTL aqui é calculado em relação ao tempo de cada linha no quadro de dados físicos, e não em relação ao tempo actual da criação de consultas.`point_in_time_join`O TTL 校验完全一致──`filter_by_created_timestamp=True`Para evitar a reabastecimento de dados em um conjunto de treinamentos; não todos os bancos de dados offline apoiam esta opção, não apoiam o reabastecimento de dados.

Tecton、Hopsworks e as características de aprendizagem de máquina em todas as plataformas de nuvem adotaram a mesma separação de dois armazéns offline/online.

## 交付物(Enviá-lo)

本课交付物为 `outputs/skill-feature-skew-audit.md` A competência de cada programa de auditoria de características fluidas de água, a existência de diferença de tempo entre a formação e o serviço, a forma de ligação de verificação de características, a definição de características, o valor de referência, a novidade dos dois caminhos e o mecanismo de registro necessário para a verificação de diferença.

## 练习(Exercícios)

1. 将快照间隔将7天改为1天,重新运行数据时效对比并解释结果变化──
2. Colocar o TTL em 3 dias, estando há muito treinamento para usar o valor padrão em função do tempo de expiração e de volta.
3. - Não .`FeatureRow`Adicionar criar um dia-tempo, alterar a lógica de ligação para ignorar o tempo de inscrição do dia-tempo.
4. - Não .`spend_7d`Registrar para`spend_30d`Edição 2, executada e preenchida simultaneamente em duas versões do registro.
5. 修复 `legacy_serving_features`A questão é que até que o terceiro grupo de revisão de diferença seja aprovado, cada uma das alterações é feita na lista.

## 核心术语(Condimentos-chave)

| 术语 | 通俗说法 | 准确含义 |
|------|----------------|----------------------|
| 特征存储（Feature store） | “特征数据库” | 基于同一套特征定义计算特征并同时服务于训练与线上推理的系统 |
| 离线存储（Offline store） | “训练数据仓库” | 保存带事件时间戳的完整特征历史，供训练作业与回填读取 |
| 在线存储（Online store） | “特征缓存” | 保存每个实体的最新特征值，供线上服务以毫秒级延迟读取 |
| 实体（Entity） | “主键 ID” | 特征所描述的对象键，例如用户或银行卡 |
| 事件时间戳（Event timestamp） | “事情什么时候发生” | 该特征值在真实业务中生效的时间点 |
| 时间点连接（Point-in-time join） | “截至时刻关联” | 为每条标签匹配事件时间戳不晚于标签时刻的最新特征行的连接操作 |
| TTL | “过期时间” | 特征值在被读取方视作缺失之前的最大允许有效年龄 |
| 物化（Materialization） | “同步到线上” | 把离线存储中的最新特征值复制到在线存储中的作业 |
| 回填（Backfill） | “补算历史特征” | 在历史日期上运行特征定义以补齐过往特征记录 |
| 训练-服务偏差（Training-serving skew） | “离线挺好、上线就崩” | 训练时与线上服务时的特征分布或计算行为不一致 |

## 延伸阅读(Ler mais)

- [Feast：时间点连接](https://docs.feast.dev/getting-started/concepts/point-in-time-joins)TTL 语义与创建时间过说明
- [Feast 官方文档](https://docs.feast.dev/)As características:
- [Google，Rules of Machine Learning](https://developers.google.com/machine-learning/guides/rules-of-ml)• formação-serviço
- [Breck 等，Data Validation for Machine Learning (SysML 2019)](https://research.google/pubs/data-validation-for-machine-learning/)Google: Sistema de verificação de dados e treinamento de serviço de análise de diferença
- [TensorFlow Data Validation 指南](https://www.tensorflow.org/tfx/guide/tfdv)Modelo de avaliação, análise de diferença e análise de deslocamento
- [Sculley 等，Hidden Technical Debt in Machine Learning Systems (NeurIPS 2015)](https://papers.nips.cc/paper/2015/hash/86df7dcfd896fcaf2674f757a2463eba-Abstract.html)A estrutura de dados em torno do modelo depende da tecnologia de fluxo de água
